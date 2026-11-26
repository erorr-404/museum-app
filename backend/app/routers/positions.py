from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import IntegrityError, OperationalError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.db import get_db
from app.models.positions import PositionCreate, PositionRead
from app.routers.helpers import db_write, require_staff_session, NonNegativeInt
from app.schemas.positions import Position

# TODO: implement put
router = APIRouter(
    prefix="/api/staff/positions",
    tags=["positions"],
    responses={404: {"description": "Not found"}},
)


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
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    async with db_write(db):
        stmt = delete(Position).where(Position.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі

        if result.rowcount == 0:
            raise HTTPException(404, "Position not found.")

        return Response(status_code=204)


# TODO: continue here
@router.post("/", status_code=201, dependencies=[Depends(require_positions_permission)])
async def create_position(
    request: Request,
    payload: PositionCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> PositionRead:
    token: str = await require_staff_session(request, db)

    has_permission: bool = await auth.require_permission(
        db, token, auth.PERMISSIONS.POSITIONS
    )

    if not has_permission:
        raise HTTPException(403, "You do not have permission to create positions.")

    try:
        new_position = Position(title=payload.title)
        db.add(new_position)
        await db.flush()  # INSERT виконується, і new_position.id вже доступний

        position_model = PositionRead.model_validate(new_position)

        await db.commit()
        return position_model

    except IntegrityError:
        await db.rollback()
        raise HTTPException(409, "Insert failed due to a constraint violation.")

    except OperationalError:
        await db.rollback()
        raise HTTPException(500, "Insert failed.")

    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(500, "SQLAlchemy error.")

    except ValueError:
        raise HTTPException(500, "Error during output validation.")
