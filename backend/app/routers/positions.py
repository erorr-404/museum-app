import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.db import get_db
from app.models.positions import PositionCreate, PositionRead
from app.routers.helpers import (
    NonNegativeInt,
    db_write,
    get_login_from_nullable_account,
    require_staff_session,
)
from app.schemas.positions import Position

router = APIRouter(
    prefix="/api/staff/positions",
    tags=["positions", "staff"],
)

logger = logging.getLogger(__name__)


async def require_positions_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """Raises 403 Forbidden HTTP exception if user account does not have permission to manage positions."""
    if not await auth.require_permission(db, token, auth.PERMISSIONS.POSITIONS):
        raise HTTPException(403, "You do not have permission to manage positions.")


def position_scheme_to_model(position: Position):
    """Converts Position SQLALchemy scheme to Pydantic model. Raises HTTPException if validation fails."""
    try:
        return PositionRead.model_validate(position)
    except ValueError as e:
        raise HTTPException(500, "Error during output validation.") from e


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_all_positions(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> list[PositionRead]:

    stmt = select(Position)
    result = await db.scalars(stmt)
    positions = [position_scheme_to_model(pos) for pos in result.all()]

    return positions


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_position(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> PositionRead:

    stmt = select(Position).where(Position.id == id)
    result: Position | None = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Position not found.")

    return position_scheme_to_model(result)


@router.delete(
    "/{id}", status_code=202, dependencies=[Depends(require_positions_permission)]
)
async def remove_position(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        stmt = delete(Position).where(Position.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі

        if result.rowcount == 0:
            raise HTTPException(404, "Position not found.")

        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s deleted position %s.", get_login_from_nullable_account(actor), id
        )

        return Response(status_code=204)


@router.put(
    "/{id}", status_code=200, dependencies=[Depends(require_positions_permission)]
)
async def update_position(
    id: NonNegativeInt,
    payload: PositionCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> PositionRead:
    async with db_write(db):
        position = await db.scalar(select(Position).where(Position.id == id))

        if position is None:
            raise HTTPException(404, "Position not found.")

        position.title = payload.title

        await db.flush()
        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s updated position %s.",
            get_login_from_nullable_account(actor),
            position.title,
        )
        return position_scheme_to_model(position)


@router.post("/", status_code=201, dependencies=[Depends(require_positions_permission)])
async def create_position(
    payload: PositionCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> PositionRead:
    async with db_write(db):
        new_position = Position(title=payload.title)
        db.add(new_position)
        await db.flush()  # INSERT виконується, і new_position.id вже доступний

        position_model = position_scheme_to_model(new_position)

        actor = await auth.get_current_account(db, token)
        logger.info(
            "User %s added position %s.",
            get_login_from_nullable_account(actor),
            new_position.title,
        )

        return position_model
