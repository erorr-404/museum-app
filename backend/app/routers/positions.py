from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import IntegrityError, OperationalError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.db import get_db
from app.models.positions import PositionCreate, PositionRead
from app.routers.helpers import validate_token_from_cookies
from app.schemas.positions import Position

# TODO: implement put
router = APIRouter(
    prefix="/api/staff/positions",
    tags=["positions"],
    responses={404: {"description": "Not found"}},
)


@router.get("/", status_code=200)
async def get_all_positions(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> list[PositionRead]:
    validate_token_from_cookies(request)

    stmt = select(Position)
    result = await db.scalars(stmt)
    positions = [PositionRead.model_validate(pos) for pos in result.all()]

    return positions


@router.get("/{id}", status_code=200)
async def get_position(
    id: int, request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> PositionRead:
    validate_token_from_cookies(request)

    stmt = select(Position).where(Position.id == id)
    result: Position | None = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Position not found.")

    try:
        position = PositionRead.model_validate(result)
    except ValueError:
        raise HTTPException(500, "Error during output validation.")

    return position


@router.delete("/{id}", status_code=202)
async def remove_position(
    id: int, request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    token: str = validate_token_from_cookies(request)
    has_permission = await auth.require_permission(
        db, token, auth.PERMISSIONS.POSITIONS
    )

    if not has_permission:
        raise HTTPException(403, "You do not have permission for this.")

    try:
        stmt = delete(Position).where(Position.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі
        await db.commit()

    except IntegrityError:
        raise HTTPException(409, "The position could not be deleted.")

    if result.rowcount == 0:
        raise HTTPException(404, "Position not found.")

    return Response(status_code=204)


@router.post("/", status_code=201)
async def create_position(
    request: Request,
    payload: PositionCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> PositionRead:
    token: str = validate_token_from_cookies(request)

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
