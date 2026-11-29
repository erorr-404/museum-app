import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute, selectinload

from app.config import MAX_DIMENSION, MAX_FILE_SIZE, PHOTO_FORMATS, UPLOAD_DIR
from app.models.files import FileQuery, FileRead
from app.schemas.accounts import Account
from app.schemas.files import File
from app.schemas.workers import Worker

# TODO: delete file, when nothing refers to it

SORT_COLUMNS: dict[
    Literal["id", "name", "size", "uploaded_at"], InstrumentedAttribute
] = {
    "id": File.id,
    "name": File.original_name,
    "size": File.size_bytes,
    "uploaded_at": File.uploaded_at,
}


class ImageProcessingError(Exception):
    pass


@dataclass
class SavedFile:
    path: Path
    mime: str
    original_name: str
    size_bytes: int


def save_photo(file: UploadFile) -> SavedFile:

    # ідентифікує файл, проте не декодує його
    try:
        im = Image.open(file.file, formats=list(PHOTO_FORMATS))
    except UnidentifiedImageError as e:
        raise ImageProcessingError() from e
    except Image.DecompressionBombError as e:
        raise ImageProcessingError("Image has too many pixels.") from e

    with im:
        width, height = im.size

        # обмежуємо максимальну висоту і ширину зображення
        if not (1 <= width <= MAX_DIMENSION and 1 <= height <= MAX_DIMENSION):
            raise ImageProcessingError(
                f"Image height or width must be within [1, {MAX_DIMENSION}]"
            )

        # навряд зображення експонатів має бути анімоване
        if getattr(im, "is_animated", False):
            raise ImageProcessingError("Image must not be animated.")

        # пробуємо декодувати зображення
        try:
            im.load()
        except OSError as e:
            raise ImageProcessingError("Can not decode image.") from e

        image_format = im.format
        extension, mime = PHOTO_FORMATS[image_format or ""]

        # забезпечуємо існування директорії для збереження файлів
        if UPLOAD_DIR is None:
            raise ValueError("Upload path is None.")
        upload_dir = Path(UPLOAD_DIR)
        upload_dir.mkdir(parents=True, exist_ok=True)

        filename = f"{uuid.uuid4().hex}{extension}"
        destination = upload_dir / filename

        # тимчасовий файл
        temp = destination.with_suffix(".tmp")

        try:
            # зберігаємо файл на диску як тимчасовий
            im.save(temp, format=image_format)

            # обмеження на розмір
            size_bytes = temp.stat().st_size
            if size_bytes > MAX_FILE_SIZE:
                raise ImageProcessingError("File too large.")

            # якщо фото успішно збереглося, то ми перейменовуємо його
            temp.replace(destination)

        # тимчасовий файл в будь-якому разі видаляється
        finally:
            temp.unlink(missing_ok=True)

        return SavedFile(destination, mime, file.filename or "No name", size_bytes)


def delete_photo(file: SavedFile | Path | str):
    if isinstance(file, SavedFile):
        path = Path(file.path)
    elif isinstance(file, str):
        path = Path(file)
    else:
        path = file

    path.unlink(missing_ok=True)


def load_file_details():
    """Дозавантажує Account, Worker і Position."""
    return (
        selectinload(File.uploader)
        .defer(
            Account.password_hash, raiseload=True
        )  # хеш пароля точно не треба для файлу))
        .selectinload(Account.worker)
        .selectinload(Worker.position)
    )


def load_photo(photo: InstrumentedAttribute[File | None]):
    """Дозавантажує фото за допомогою додаткового SELECT-запиту з умовою IN по первинних ключах батьківських записів."""
    return selectinload(photo).options(load_file_details())


async def get_photo(db: AsyncSession, photo: FileRead | None) -> File | None:
    if photo is None:
        return None
    file = await db.get(
        File, photo.id, options=[load_file_details()], populate_existing=True
    )
    if file is None:
        raise HTTPException(404, "Photo not found.")
    return file


async def list_files(q: FileQuery, db: AsyncSession) -> tuple[list[File], int]:
    filters = []

    if len(q.mime) > 0:
        filters.append(File.mime.in_(q.mime))
    if len(q.uploaded_by) > 0:
        filters.append(File.uploaded_by.in_(q.uploaded_by))

    if q.original_name is not None:
        filters.append(File.original_name.contains(q.original_name))
    if q.is_public is not None:
        filters.append(File.is_public == q.is_public)

    if q.size_bytes_min is not None:
        filters.append(File.size_bytes >= q.size_bytes_min)
    if q.size_bytes_max is not None:
        filters.append(File.size_bytes <= q.size_bytes_max)

    if q.uploaded_at_min is not None:
        filters.append(File.uploaded_at > q.uploaded_at_min)
    if q.uploaded_at_max is not None:
        filters.append(File.uploaded_at < q.uploaded_at_max)

    sort_column = SORT_COLUMNS[q.sort]
    order = sort_column.asc() if q.direction == "asc" else sort_column.desc()

    stmt = (
        select(File)
        .options(load_file_details())
        .where(*filters)
        .order_by(order)
        .offset((q.page - 1) * q.page_size)
        .limit(q.page_size)
    )

    count_stmt = select(func.count()).select_from(File).where(*filters)

    items = list((await db.scalars(stmt)).all())
    total = (await db.scalar(count_stmt)) or 0

    return items, total
