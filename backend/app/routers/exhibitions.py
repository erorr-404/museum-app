from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import ValidationError
from sqlalchemy import delete, func, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core import auth
from app.core.files import get_photo, load_photo
from app.db import get_db
from app.models.exhibitions import (
    ExhibitionPage,
    ExhibitionQuery,
    ExhibitionRead,
    ExhibitionsCreate,
)
from app.routers.helpers import NonNegativeInt, db_write, require_staff_session
from app.schemas.exhibitions import Exhibition
from app.schemas.exhibitions_exhibits_bond import ExhibitionToExhibitBond
from app.schemas.exhibits import Exhibit

router = APIRouter(
    prefix="/api/staff/exhibitions",
    tags=["exhibitions", "staff"],
    responses={404: {"description": "Not found"}},
)

SORT_COLUMNS = {
    "title": Exhibition.title,
    "start_date": Exhibition.start_date,
    "end_date": Exhibition.end_date,
    "responsible_id": Exhibition.responsible_id,
}


def load_exhibition_details():
    return (
        load_photo(Exhibition.photo),
        selectinload(Exhibition.exhibits).options(load_photo(Exhibit.photo)),
    )


async def require_exhibition_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """
    Checks if user account, associated with this token has permission to manage exhibitions.
    """
    if not await auth.require_permission(db, token, auth.PERMISSIONS.EXHIBITIONS):
        raise HTTPException(403, "You do not have permission to manage exhibitions.")


def read_exhibition(exhibition: Exhibition) -> ExhibitionRead:
    """Validates Exhibition using ExhibitionRead Pydantic model."""
    try:
        return ExhibitionRead.model_validate(exhibition)
    except ValidationError as e:
        raise HTTPException(500, "Error during output validation.") from e


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_exhibitions(
    query: Annotated[ExhibitionQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitionPage:
    filters = []
    if query.title is not None:
        filters.append(Exhibition.title.contains(query.title, autoescape=True))
    if query.start_date is not None:
        filters.append(Exhibition.start_date == query.start_date)
    if query.end_date is not None:
        filters.append(Exhibition.end_date == query.end_date)
    if query.responsible_id is not None:
        filters.append(Exhibition.responsible_id == query.responsible_id)

    sort_column = SORT_COLUMNS[query.sort]
    order = sort_column.asc() if query.direction == "asc" else sort_column.desc()

    stmt = (
        select(Exhibition)
        .options(*load_exhibition_details())
        .where(*filters)
        .order_by(order, Exhibition.id)
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )  # selectionload дозволяє отримати не тільки виставки, але й експонати, які в них входять

    exhibitions = (await db.scalars(stmt)).all()

    count_stmt = select(func.count()).select_from(Exhibition).where(*filters)
    total = await db.scalar(count_stmt)

    return ExhibitionPage(
        items=[read_exhibition(exhibition) for exhibition in exhibitions],
        page=query.page,
        page_size=query.page_size,
        total=total or 0,
    )


@router.post(
    "/", status_code=201, dependencies=[Depends(require_exhibition_permission)]
)
async def create_exhibition(
    payload: ExhibitionsCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitionRead:
    async with db_write(db):
        photo = await get_photo(db, payload.photo)
        exhibition = Exhibition(
            **payload.model_dump(exclude={"photo"}), photo=photo, exhibits=[]
        )
        db.add(exhibition)
        await db.flush()
        result = read_exhibition(exhibition)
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
    return result


@router.post(
    "/{exhibition_id}/exhibits/{exhibit_id}",
    status_code=204,
    dependencies=[Depends(require_exhibition_permission)],
)
async def add_exhibit_to_exhibition(
    exhibition_id: NonNegativeInt,
    exhibit_id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    async with db_write(db):
        if await db.get(Exhibition, exhibition_id) is None:
            raise HTTPException(404, "Exhibition not found.")
        if await db.get(Exhibit, exhibit_id) is None:
            raise HTTPException(404, "Exhibit not found.")
        db.add(
            ExhibitionToExhibitBond(exhibition_id=exhibition_id, exhibit_id=exhibit_id)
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
) -> Response:
    stmt = delete(ExhibitionToExhibitBond).where(
        ExhibitionToExhibitBond.exhibition_id == exhibition_id,
        ExhibitionToExhibitBond.exhibit_id == exhibit_id,
    )
    async with db_write(db):
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Exhibit link not found.")
    return Response(status_code=204)
