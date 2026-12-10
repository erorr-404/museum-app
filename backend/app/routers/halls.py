import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core import auth
from app.core.exhibits import load_exhibit_details
from app.core.files import get_photo, load_photo
from app.db import get_db
from app.models.halls import HallCreate, HallRead
from app.routers.helpers import NonNegativeInt, db_write, get_login_from_nullable_account, require_staff_session
from app.schemas.halls import Hall
from app.schemas.workers import Worker

router = APIRouter(
    prefix="/api/staff/halls",
    tags=["halls", "staff"],
)

logger = logging.getLogger(__name__)


async def require_hall_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """Raises 403 Forbidden HTTP exception if user account does not have permission to manage halls."""
    if not await auth.require_permission(db, token, auth.PERMISSIONS.HALLS):
        raise HTTPException(403, "You do not have permission to manage halls.")


def read_hall(hall: Hall) -> HallRead:
    try:
        return HallRead.model_validate(hall)
    except ValidationError as e:
        logger.error(e)
        raise HTTPException(500, "Error during output validation.") from e


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_halls(db: Annotated[AsyncSession, Depends(get_db)]) -> list[HallRead]:
    halls = await db.scalars(
        select(Hall)
        .options(
            load_photo(Hall.photo),
            selectinload(Hall.responsible).selectinload(Worker.position),
            selectinload(Hall.exhibits).options(*load_exhibit_details()),
        )
        .order_by(Hall.id)
    )
    return [read_hall(hall) for hall in halls.all()]


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_hall(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> HallRead:
    hall = await db.get(
        Hall,
        id,
        options=[
            load_photo(Hall.photo),
            selectinload(Hall.responsible).selectinload(Worker.position),
            selectinload(Hall.exhibits).options(*load_exhibit_details()),
        ],
    )
    if hall is None:
        raise HTTPException(404, "Hall not found.")
    return read_hall(hall)


@router.post("/", status_code=201, dependencies=[Depends(require_hall_permission)])
async def create_hall(
    payload: HallCreate, db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> HallRead:
    async with db_write(db):
        photo = await get_photo(db, payload.photo)
        hall = Hall(**payload.model_dump(exclude={"photo"}), photo=photo)
        db.add(hall)
        await db.flush()
        result = await db.scalars(
            select(Hall)
            .where(Hall.id == hall.id)
            .options(
                load_photo(Hall.photo),
                selectinload(Hall.responsible).selectinload(Worker.position),
                selectinload(Hall.exhibits).options(*load_exhibit_details()),
            )
        )
        hall_read = read_hall(result.one())
        actor = await auth.get_current_account(db, token)
        logger.info("User %s added hall %s.", get_login_from_nullable_account(actor), hall_read.name)
        return hall_read


@router.put("/{id}", status_code=200, dependencies=[Depends(require_hall_permission)])
async def update_hall(
    id: NonNegativeInt,
    payload: HallCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> HallRead:
    async with db_write(db):
        hall = await db.get(
            Hall,
            id,
            with_for_update=True,
            options=[
                load_photo(Hall.photo),
                selectinload(Hall.responsible).selectinload(Worker.position),
                selectinload(Hall.exhibits).options(*load_exhibit_details()),
            ],
        )
        if hall is None:
            raise HTTPException(404, "Hall not found.")

        hall.photo = await get_photo(db, payload.photo)
        for field, value in payload.model_dump(exclude={"photo"}).items():
            setattr(hall, field, value)

        await db.flush()
        hall_read = read_hall(hall)
        actor = await auth.get_current_account(db, token)
        logger.info("User %s updated hall %s.", get_login_from_nullable_account(actor), hall_read.name)
        return hall_read


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_hall_permission)]
)
async def remove_hall(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        stmt = delete(Hall).where(Hall.id == id)
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Hall not found.")
        actor = await auth.get_current_account(db, token)
        logger.info("User %s deleted hall %s.", get_login_from_nullable_account(actor), id)
    return Response(status_code=204)
