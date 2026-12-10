import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.core.exhibits import list_exhibits, load_exhibit_details
from app.core.files import get_photo
from app.db import get_db
from app.models.exhibit_query import ExhibitQuery
from app.models.exhibits import ExhibitCreate, ExhibitPage, ExhibitRead
from app.routers.helpers import (
    NonNegativeInt,
    db_write,
    get_login_from_nullable_account,
    require_staff_session,
)
from app.schemas.exhibits import Exhibit
from app.schemas.halls import Hall
from app.schemas.workers import Worker

router = APIRouter(
    prefix="/api/staff/exhibits",
    tags=["exhibits", "staff"],
)

logger = logging.getLogger(__name__)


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
    except ValidationError as e:
        logger.error(e)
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
        items, total = await list_exhibits(db, query, include_details=True)
        return ExhibitPage(
            items=[ExhibitRead.model_validate(item) for item in items],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except ValueError as e:
        logger.error(e)
        raise HTTPException(500, "Error during output validation.") from e

    except SQLAlchemyError as e:
        logger.error(e)
        raise HTTPException(500, "SQLAlchemy error.") from e


@router.post(
    "/",
    status_code=201,
    response_model=ExhibitRead,
    dependencies=[Depends(require_exhibit_permission)],
)
async def create_exhibit(
    payload: ExhibitCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> ExhibitRead:
    async with db_write(db):
        photo = await get_photo(db, payload.photo)
        if await db.get(Hall, payload.hall_id) is None:
            raise HTTPException(404, "Hall not found.")
        if (
            payload.responsible_id is not None
            and await db.get(Worker, payload.responsible_id) is None
        ):
            raise HTTPException(404, "Responsible worker not found.")

        new_exhibit = Exhibit(
            photo_id=photo.id if photo is not None else None,
            name=payload.name,
            period=payload.period,
            condition=payload.condition,
            hall_id=payload.hall_id,
            responsible_id=payload.responsible_id,
        )

        db.add(new_exhibit)
        await db.flush()

        exhibit = await db.scalar(
            select(Exhibit)
            .options(*load_exhibit_details())
            .where(Exhibit.id == new_exhibit.id)
            .execution_options(populate_existing=True)
        )
        assert exhibit is not None
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s added exhibit %s.",
            get_login_from_nullable_account(actor),
            exhibit.name,
        )
        return exhibit_scheme_to_model(exhibit)


@router.get(
    "/{id}",
    status_code=200,
    response_model=ExhibitRead,
    dependencies=[Depends(require_staff_session)],
)
async def get_exhibit_by_id(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:

    stmt = (
        select(Exhibit)
        .options(*load_exhibit_details())
        .where(Exhibit.id == id)
    )
    result = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Exhibit with this id was not found.")

    return exhibit_scheme_to_model(result)


@router.put(
    "/{id}",
    status_code=200,
    response_model=ExhibitRead,
    dependencies=[Depends(require_exhibit_permission)],
)
async def update_exhibit(
    id: NonNegativeInt,
    payload: ExhibitCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> ExhibitRead:
    async with db_write(db):
        exhibit = await db.scalar(select(Exhibit).where(Exhibit.id == id))

        if exhibit is None:
            raise HTTPException(404, "Exhibit not found.")

        photo = await get_photo(db, payload.photo)
        if await db.get(Hall, payload.hall_id) is None:
            raise HTTPException(404, "Hall not found.")
        if (
            payload.responsible_id is not None
            and await db.get(Worker, payload.responsible_id) is None
        ):
            raise HTTPException(404, "Responsible worker not found.")

        exhibit.photo_id = photo.id if photo is not None else None
        for field, value in payload.model_dump(exclude={"photo"}).items():
            setattr(exhibit, field, value)

        await db.flush()
        exhibit = await db.scalar(
            select(Exhibit)
            .options(*load_exhibit_details())
            .where(Exhibit.id == id)
            .execution_options(populate_existing=True)
        )
        assert exhibit is not None
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s updated exhibit %s.",
            get_login_from_nullable_account(actor),
            exhibit.name,
        )
        return exhibit_scheme_to_model(exhibit)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_exhibit_permission)]
)
async def remove_exhibit(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
):
    async with db_write(db):
        stmt = delete(Exhibit).where(Exhibit.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі

        if result.rowcount == 0:
            raise HTTPException(404, "Exhibit not found.")
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s deleted exhibit %s.", get_login_from_nullable_account(actor), id
        )

    return Response(status_code=204)
