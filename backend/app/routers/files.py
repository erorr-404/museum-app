import hashlib
import logging
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.config import MAX_ORIGINAL_FILENAME_LENGTH, SESSION_COOKIE_NAME
from app.core import auth
from app.core.files import (
    ImageProcessingError,
    delete_photo,
    list_files,
    load_file_details,
    save_photo,
)
from app.db import get_db
from app.models.files import FileQuery, FileRead, FilesPage, FileVisibilityUpdate
from app.routers.helpers import NonNegativeInt, db_write, require_staff_session
from app.schemas.accounts import Account
from app.schemas.files import File

logger = logging.getLogger(__name__)

# цей заголовок забороняє браузерам кешувати відповідь
# якшо кеш зберіг публічну відповідь 200, він міг би віддати її без перевірки сесії на сервері.
# якшо кеш зберіг попередню відповідь 404, він міг би й далі показувати її, хоча файл уже доступний.
FILE_CACHE_HEADERS = {"Cache-Control": "no-store"}


router = APIRouter(
    prefix="/api",
    tags=["files", "staff"],
)


def get_file_hash(file_path: str | Path) -> str:
    """Обчислює хеш файлу."""
    digest = hashlib.sha256()

    # Читаємо бінарний файл частинами, щоб не завантажувати його весь у пам'ять.
    with open(file_path, "rb") as f:
        while chunk := f.read(1024 * 1024):
            digest.update(chunk)
    return digest.hexdigest()


async def add_files_hashes(db: AsyncSession):
    """Використовувалась для міграції, після додавання атрибуту `hash` до таблиці `Files`."""
    files = (await db.scalars(select(File))).all()

    # Спочатку читаємо всі файли, щоб помилка доступу не залишила часткових змін.
    hashes = []
    for file in files:
        file_hash = await run_in_threadpool(get_file_hash, file.file_path)
        hashes.append((file, file_hash))

    for file, file_hash in hashes:
        file.hash = file_hash
    await db.flush()


async def require_files_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Account:
    account = await auth.get_current_account(db, token)
    if account is None or not account.can_manage_files:
        raise HTTPException(403, "You do not have permission to manage files.")
    return account


@router.get(
    "/staff/files", status_code=200, dependencies=[Depends(require_staff_session)]
)
async def get_files(
    query: Annotated[FileQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> FilesPage:
    files, total = await list_files(query, db)

    return FilesPage(
        items=[FileRead.model_validate(file) for file in files],
        page=query.page,
        page_size=query.page_size,
        total=total,
    )


@router.post(
    "/staff/files/image",
    status_code=201,
)
async def create_upload_file(
    file: UploadFile,
    db: Annotated[AsyncSession, Depends(get_db)],
    account: Annotated[Account, Depends(require_files_permission)],
    is_public: Annotated[bool, Form()] = False,
    title: Annotated[str | None, Form()] = None,
) -> FileRead:

    filename = title or file.filename
    account_login = account.login

    # в БД в нас поле original_name це varchar(50), тому перевіряємо це перед тим, як турбувати бд
    if filename and len(filename) > MAX_ORIGINAL_FILENAME_LENGTH:
        raise HTTPException(
            422,
            f"File name must be at most {MAX_ORIGINAL_FILENAME_LENGTH} characters.",
        )

    try:
        # обробка файлу та збереження його на диску це довгі I/O операції, тому в event loop краще їх не виконувати,
        # бо всі інші асинхронні функції будуть чекати
        photo = await run_in_threadpool(save_photo, file)

    except ImageProcessingError as e:
        raise HTTPException(
            422, "Image processing error. Please upload another one."
        ) from e

    # ця помилка сигналізує, що хтось в налаштування не вказав директорію для збереження файлів
    except ValueError as e:
        logger.error("Failed to save file. Maybe UPLOAD_DIR is no specified?")
        raise HTTPException(500, "Server failed to save your image.") from e

    try:
        try:
            # Хешуємо саме збережене зображення, так само як add_files_hashes.
            file_hash = await run_in_threadpool(get_file_hash, photo.path)
        except OSError as e:
            raise HTTPException(500, "Server failed to hash your image.") from e

        logger.info("File hash: %s", file_hash)

        async with db_write(db):
            # пошук у бд
            existing_file_id = await db.scalar(
                select(File.id).where(File.hash == file_hash).limit(1)
            )

            if existing_file_id is not None:
                logger.warning("Uploaded file is a duplicate of %s", existing_file_id)
                raise HTTPException(409, "File hash must be unique.")

            new_file = File(
                mime=photo.mime,
                file_path=str(photo.path),
                original_name=filename,
                size_bytes=photo.size_bytes,
                uploaded_by=account.id,
                is_public=is_public,
                hash=file_hash,
            )

            # зберігаємо метадані у бд
            db.add(new_file)
            await db.flush()
            loaded_file = await db.get(
                File, new_file.id, options=[load_file_details()], populate_existing=True
            )

            # валідуємо вихід і повертаємо його
            try:
                file_model = FileRead.model_validate(loaded_file)
                logger.info("User %s uploaded file %s.", account_login, filename)

            except ValidationError as e:
                logger.exception("Error during output validation.")
                raise HTTPException(500, "Error during output validation.") from e

    # якщо під час обробки фото чи збереження метаданих в бд виникла помилка, то її треба видалити з диску
    except HTTPException:
        try:
            await run_in_threadpool(delete_photo, photo)
            logger.warning(
                "User %s failed to upload a file %s.", account_login, filename
            )

        except OSError:
            logger.exception(
                f"Could not remove image after failed upload: {photo.path}"
            )
        raise

    return file_model


@router.patch(
    "/staff/files/{id}/visibility",
)
async def update_file_visibility(
    id: NonNegativeInt,
    visibility: FileVisibilityUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    account: Annotated[Account, Depends(require_files_permission)],
) -> FileVisibilityUpdate:
    """This route allows authenticated users to change file visibility."""
    async with db_write(db):
        file = await db.get(File, id)
        if file is None:
            raise HTTPException(404, "File not found.")
        file.is_public = visibility.is_public

        logger.info(
            f"User {account.login} changed visibility of file '{file.original_name}' to {'public' if visibility.is_public else 'private'}."
        )

    return visibility


@router.get("/files/{id}", status_code=200)
async def get_file(
    id: NonNegativeInt,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> FileResponse:
    """Everyone can access file, if it is public. But not all files are public..."""
    file = await db.get(File, id)

    if file is None:
        raise HTTPException(404, "File not found.", headers=FILE_CACHE_HEADERS)

    if not file.is_public:
        token = request.cookies.get(SESSION_COOKIE_NAME, "")
        if not await auth.session_valid(db, token):
            raise HTTPException(404, "File not found.", headers=FILE_CACHE_HEADERS)

    file_path = Path(file.file_path)

    if not file_path.is_file():
        raise HTTPException(404, "File not found.", headers=FILE_CACHE_HEADERS)

    return FileResponse(file_path, media_type=file.mime, headers=FILE_CACHE_HEADERS)


@router.delete(
    "/staff/files/{id}",
    status_code=204,
)
async def delete_file(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    account: Annotated[Account, Depends(require_files_permission)],
):
    file = await db.scalar(select(File).where(File.id == id))

    if file is None:
        raise HTTPException(404, "File not found.")

    file_path = file.file_path
    original_filename = file.original_name
    async with db_write(db):
        await db.delete(file)
        await db.flush()
        logger.info(f"User {account.login} deleted file {original_filename}.")

    try:
        delete_photo(file_path)
        logger.info(
            f"Deleted file {file_path} (original name: {original_filename}) from disk."
        )

    except OSError:
        logger.exception(f"Could not remove file {file_path} from disk.")
        raise HTTPException(500, "File metadata was deleted, but image cleanup failed.")
