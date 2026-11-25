from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.exc import IntegrityError, OperationalError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.core.exhibits import list_exhibits
from app.db import get_db
from app.models.exhibits import ExhibitCreate, ExhibitPage, ExhibitQuery, ExhibitRead
from app.routers.helpers import validate_token_from_cookies
from app.schemas.exhibits import Exhibit

router = APIRouter(
    prefix="/api/staff/exhibits",
    tags=["exhibits"],
    responses={404: {"description": "Not found"}},
)


@router.get("/", status_code=200, response_model=ExhibitPage)
async def get_exhibits(
    request: Request,
    query: Annotated[ExhibitQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitPage:
    validate_token_from_cookies(request)

    try:
        items, total = await list_exhibits(db, query)
        return ExhibitPage(
            items=[ExhibitRead.model_validate(item) for item in items],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except ValueError:
        raise HTTPException(500, "Error during output validation.")

    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(500, "SQLAlchemy error.")


@router.post("/", status_code=201)
async def create_exhibit(
    request: Request,
    payload: ExhibitCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:
    token: str = validate_token_from_cookies(request)

    has_permission: bool = await auth.require_permission(
        db, token, auth.PERMISSIONS.EXHIBITS
    )

    if not has_permission:
        raise HTTPException(403, "You do not have permission to add exhibits.")

    try:
        new_exhibit = Exhibit(
            photo=payload.photo,
            name=payload.name,
            period=payload.period,
            condition=payload.condition,
            hall_id=payload.hall_id,
            responsible_id=payload.responsible_id,
        )

        db.add(new_exhibit)
        await db.flush()

        exhibit_model = ExhibitRead.model_validate(new_exhibit)

        await db.commit()
        return exhibit_model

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


@router.get("/{id}", status_code=200)
async def get_exhibit(
    id: int,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitRead:
    if id < 0:
        raise HTTPException(400, "Invalid id.")

    validate_token_from_cookies(request)

    stmt = select(Exhibit).where(Exhibit.id == id)
    result = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Exhibit with this id was not found.")

    return ExhibitRead.model_validate(result)


@router.put("/{id}")
async def update_exhibit():
    raise HTTPException(501, "Not implemented.")  # TODO: implement put


@router.delete("/{id}")
async def remove_exhibit(
    id: int,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    if id < 0:
        raise HTTPException(400, "Invalid id.")

    token: str = validate_token_from_cookies(request)

    has_permission = auth.require_permission(db, token, auth.PERMISSIONS.EXHIBITS)

    if not has_permission:
        raise HTTPException(403, "You are not allowed to delete exhibits.")

    try:
        stmt = delete(Exhibit).where(Exhibit.id == id)
        result = cast(
            CursorResult, await db.execute(stmt)
        )  # cast тут просто аби лінтер не сварився, бо rowcount оголошений у його підкласі

        await db.commit()

    except IntegrityError:
        raise HTTPException(409, "The position could not be deleted.")

    if result.rowcount == 0:
        raise HTTPException(404, "Position not found.")

    return Response(status_code=204)
