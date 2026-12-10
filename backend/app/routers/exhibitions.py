import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.core.exhibitions import (
    list_exhibitions,
    load_exhibition_details,
    read_exhibition,
)
from app.core.files import get_photo
from app.db import get_db
from app.models.exhibitions import (
    ExhibitionPage,
    ExhibitionQuery,
    ExhibitionRead,
    ExhibitionsCreate,
)
from app.routers.helpers import (
    NonNegativeInt,
    db_write,
    get_login_from_nullable_account,
    require_staff_session,
)
from app.schemas.exhibitions import Exhibition
from app.schemas.exhibitions_exhibits_bond import ExhibitionToExhibitBond
from app.schemas.exhibits import Exhibit

router = APIRouter(
    prefix="/api/staff/exhibitions",
    tags=["exhibitions", "staff"],
)

logger = logging.getLogger(__name__)


async def require_exhibition_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """
    Checks if user account, associated with this token has permission to manage exhibitions.
    """
    if not await auth.require_permission(db, token, auth.PERMISSIONS.EXHIBITIONS):
        raise HTTPException(403, "You do not have permission to manage exhibitions.")


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_exhibitions(
    query: Annotated[ExhibitionQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitionPage:
    try:
        exhibitions, total = await list_exhibitions(query, db)
        return ExhibitionPage(
            items=[read_exhibition(exhibition) for exhibition in exhibitions],
            page=query.page,
            page_size=query.page_size,
            total=total or 0,
        )

    except ValidationError as e:
        logger.exception("Failed to build exhibitions response")
        raise HTTPException(500, "Output validation error.") from e

    except SQLAlchemyError as e:
        logger.exception("Database error while listing exhibitions")
        raise HTTPException(500, "Internal server error.") from e


@router.post(
    "/", status_code=201, dependencies=[Depends(require_exhibition_permission)]
)
async def create_exhibition(
    payload: ExhibitionsCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> ExhibitionRead:
    async with db_write(db):
        photo = await get_photo(db, payload.photo)
        exhibition = Exhibition(
            **payload.model_dump(exclude={"photo"}), photo=photo, exhibits=[]
        )
        db.add(exhibition)
        await db.flush()
        created_exhibition = await db.scalars(
            select(Exhibition)
            .where(Exhibition.id == exhibition.id)
            .options(*load_exhibition_details())
        )
        result = read_exhibition(created_exhibition.one())

        creator = await auth.get_current_account(db, token)
        logger.info(
            f"User {get_login_from_nullable_account(creator)} added exhibition {result.title}."
        )

    return result


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_exhibition_by_id(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitionRead:
    exhibition = await db.get(Exhibition, id, options=load_exhibition_details())
    if exhibition is None:
        raise HTTPException(404, "Exhibition not found.")
    return read_exhibition(exhibition)


@router.put(
    "/{id}", status_code=200, dependencies=[Depends(require_exhibition_permission)]
)
async def edit_exhibition(
    id: NonNegativeInt,
    payload: ExhibitionsCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> ExhibitionRead:
    async with db_write(db):
        exhibition = await db.get(
            Exhibition,
            id,
            options=load_exhibition_details(),
            with_for_update=True,
        )

        if exhibition is None:
            raise HTTPException(404, "Exhibition not found.")

        #  саме тут ми змінюємо значення полів
        exhibition.photo = await get_photo(db, payload.photo)
        for field, value in payload.model_dump(exclude={"photo"}).items():
            setattr(exhibition, field, value)

        await db.flush()
        result = read_exhibition(exhibition)
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s updated exhibition %s.",
            get_login_from_nullable_account(actor),
            result.title,
        )
    return result


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_exhibition_permission)]
)
async def remove_exhibition(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        result = cast(
            CursorResult,
            await db.execute(delete(Exhibition).where(Exhibition.id == id)),
        )
        if result.rowcount == 0:
            raise HTTPException(404, "Exhibition not found.")
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s deleted exhibition %s.", get_login_from_nullable_account(actor), id
        )
    return Response(status_code=204)


@router.post(
    "/{exhibition_id}/exhibits/{exhibit_id}",
    status_code=204,
    dependencies=[Depends(require_exhibition_permission)],
)
async def add_exhibit_to_exhibition(
    exhibition_id: NonNegativeInt,
    exhibit_id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        if await db.get(Exhibition, exhibition_id) is None:
            raise HTTPException(404, "Exhibition not found.")
        if await db.get(Exhibit, exhibit_id) is None:
            raise HTTPException(404, "Exhibit not found.")
        db.add(
            ExhibitionToExhibitBond(exhibition_id=exhibition_id, exhibit_id=exhibit_id)
        )
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s added exhibit %s to exhibition %s.",
            get_login_from_nullable_account(actor),
            exhibit_id,
            exhibition_id,
        )
    return Response(status_code=204)


@router.delete(
    "/{exhibition_id}/exhibits/{exhibit_id}",
    status_code=204,
    dependencies=[Depends(require_exhibition_permission)],
)
async def remove_exhibit_from_exhibition(
    exhibition_id: NonNegativeInt,
    exhibit_id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    stmt = delete(ExhibitionToExhibitBond).where(
        ExhibitionToExhibitBond.exhibition_id == exhibition_id,
        ExhibitionToExhibitBond.exhibit_id == exhibit_id,
    )
    async with db_write(db):
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Exhibit link not found.")
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s removed exhibit %s from exhibition %s.",
            get_login_from_nullable_account(actor),
            exhibit_id,
            exhibition_id,
        )
    return Response(status_code=204)
