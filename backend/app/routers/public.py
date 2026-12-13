import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import ValidationError
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exhibitions import list_exhibitions, read_exhibition
from app.core.exhibits import list_exhibits
from app.db import get_db
from app.models.exhibit_query import ExhibitQuery
from app.models.exhibitions import (
    ExhibitionPage,
    ExhibitionQuery,
)
from app.models.exhibits import PublicExhibitBrief, PublicExhibitPage

router = APIRouter(prefix="/api", tags=["public"])

logger = logging.getLogger(__name__)


@router.get(
    "/exhibits", status_code=200, response_model=PublicExhibitPage, tags=["exhibits"]
)
async def get_exhibits(
    query: Annotated[ExhibitQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Публічно доступний запит для пошуку експонатів."""
    try:
        items, total = await list_exhibits(db, query)

        return PublicExhibitPage(
            items=[
                PublicExhibitBrief.model_validate(
                    {
                        "id": item.id,
                        "photo": (
                            item.photo
                            if item.photo is None or item.photo.is_public
                            else None
                        ),
                        "name": item.name,
                        "description": item.description,
                        "period": item.period,
                        "condition": item.condition,
                        "hall_id": item.hall_id,
                    }
                )
                for item in items
            ],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except (ValidationError, ValueError) as e:
        logger.error(e)
        raise HTTPException(500, "Error during output validation.") from e

    except SQLAlchemyError as e:
        logger.error(e)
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
