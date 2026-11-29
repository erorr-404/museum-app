from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.core.exhibits import list_exhibits
from app.core.files import get_photo, load_photo
from app.db import get_db
from app.models.exhibits import ExhibitCreate, ExhibitPage, ExhibitQuery, ExhibitRead
from app.routers.helpers import NonNegativeInt, db_write, require_staff_session
from app.schemas.exhibits import Exhibit

router = APIRouter(
    prefix="/api/staff/exhibits",
    tags=["exhibits", "staff"],
    responses={404: {"description": "Not found"}},
)


async def require_exhibit_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """Raises 403 Forbidden HTTP exception if user account does not have permission to manage exhibits."""
    if not await auth.require_permission(db, token, auth.PERMISSIONS.EXHIBITS):
        raise HTTPException(403, "You do not have permission to manage exhibits.")


def exhibit_scheme_to_model(exhibit: Exhibit):
    """Converts Exhibit SQLALchemy scheme to Pydantic model. Raises HTTPException if validation fails."""
    try:
        return ExhibitRead.model_validate(exhibit)
    except ValueError as e:
        raise HTTPException(500, "Error during output validation.") from e


@router.get(
    "/",
    status_code=200,
    response_model=ExhibitPage,
    dependencies=[Depends(require_staff_session)],
)
async def get_exhibits(
    query: Annotated[ExhibitQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitPage:

    try:
        items, total = await list_exhibits(db, query)
        return ExhibitPage(
            items=[ExhibitRead.model_validate(item) for item in items],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except ValueError as e:
        raise HTTPException(500, "Error during output validation.") from e

    except SQLAlchemyError as e:
        raise HTTPException(500, "SQLAlchemy error.") from e


@router.post("/", status_code=201, dependencies=[Depends(require_exhibit_permission)])
async def create_exhibit(
    payload: ExhibitCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:
    async with db_write(db):
        new_exhibit = Exhibit(
            photo=await get_photo(db, payload.photo),
            name=payload.name,
            period=payload.period,
            condition=payload.condition,
            hall_id=payload.hall_id,
            responsible_id=payload.responsible_id,
        )

        db.add(new_exhibit)
        await db.flush()

        return exhibit_scheme_to_model(new_exhibit)


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_exhibit_by_id(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:

    stmt = select(Exhibit).options(load_photo(Exhibit.photo)).where(Exhibit.id == id)
    result = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Exhibit with this id was not found.")

    return exhibit_scheme_to_model(result)


@router.put(
    "/{id}", status_code=200, dependencies=[Depends(require_exhibit_permission)]
)
async def update_exhibit(
    id: NonNegativeInt,
    payload: ExhibitCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:
    async with db_write(db):
        exhibit = await db.scalar(select(Exhibit).where(Exhibit.id == id))

        if exhibit is None:
            raise HTTPException(404, "Exhibit not found.")

        #  саме тут ми змінюємо значення полів
        exhibit.photo = await get_photo(db, payload.photo)
        for field, value in payload.model_dump(exclude={"photo"}).items():
            setattr(exhibit, field, value)

        await db.flush()
        return exhibit_scheme_to_model(exhibit)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_exhibit_permission)]
)
async def remove_exhibit(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    async with db_write(db):
        stmt = delete(Exhibit).where(Exhibit.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі

        if result.rowcount == 0:
            raise HTTPException(404, "Position not found.")

    return Response(status_code=204)
