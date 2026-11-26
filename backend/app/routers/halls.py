from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.db import get_db
from app.models.halls import HallCreate, HallRead
from app.routers.helpers import NonNegativeInt, db_write, require_staff_session
from app.schemas.halls import Hall

router = APIRouter(
    prefix="/api/staff/halls",
    tags=["halls", "staff"],
    responses={404: {"description": "Not found"}},
)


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
    except ValidationError as exc:
        raise HTTPException(500, "Error during output validation.") from exc


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_halls(db: Annotated[AsyncSession, Depends(get_db)]) -> list[HallRead]:
    halls = await db.scalars(select(Hall).order_by(Hall.id))
    return [read_hall(hall) for hall in halls.all()]


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_hall(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> HallRead:
    hall = await db.get(Hall, id)
    if hall is None:
        raise HTTPException(404, "Hall not found.")
    return read_hall(hall)


@router.post("/", status_code=201, dependencies=[Depends(require_hall_permission)])
async def create_hall(
    payload: HallCreate, db: Annotated[AsyncSession, Depends(get_db)]
) -> HallRead:
    async with db_write(db):
        hall = Hall(**payload.model_dump())
        db.add(hall)
        await db.flush()
        return read_hall(hall)


@router.put("/{id}", status_code=200, dependencies=[Depends(require_hall_permission)])
async def update_hall(
    id: NonNegativeInt,
    payload: HallCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> HallRead:
    async with db_write(db):
        hall = await db.get(Hall, id, with_for_update=True)
        if hall is None:
            raise HTTPException(404, "Hall not found.")

        for field, value in payload.model_dump().items():
            setattr(hall, field, value)

        await db.flush()
        return read_hall(hall)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_hall_permission)]
)
async def remove_hall(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    async with db_write(db):
        stmt = delete(Hall).where(Hall.id == id)
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Hall not found.")
    return Response(status_code=204)
