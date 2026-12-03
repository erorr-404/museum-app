from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exhibitions import list_exhibitions, read_exhibition
from app.core.exhibits import list_exhibits
from app.db import get_db
from app.models.exhibitions import (
    ExhibitionPage,
    ExhibitionQuery,
)
from app.models.exhibits import ExhibitQuery, PublicExhibitBrief, PublicExhibitPage

router = APIRouter(prefix="/api", tags=["public"])


@router.get(
    "/exhibits", status_code=200, response_model=PublicExhibitPage, tags=["exhibits"]
)
async def get_exhibits(
    query: Annotated[ExhibitQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    try:
        items, total = await list_exhibits(db, query)
        return PublicExhibitPage(
            items=[PublicExhibitBrief.model_validate(item) for item in items],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except ValueError as e:
        raise HTTPException(500, "Error during output validation.") from e

    except SQLAlchemyError as e:
        raise HTTPException(500, "SQLAlchemy error.") from e


@router.get("/exhibitions", status_code=200, tags=["exhibitions"])
async def get_exhibitions(
    query: Annotated[ExhibitionQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ExhibitionPage:
    exhibitions, total = await list_exhibitions(query, db)

    return ExhibitionPage(
        items=[read_exhibition(exhibition) for exhibition in exhibitions],
        page=query.page,
        page_size=query.page_size,
        total=total or 0,
    )


# TODO: в планах імплементувати онлайн покупку квитків
