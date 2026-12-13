import logging

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.exhibits import load_exhibit_details
from app.core.files import load_photo
from app.models.exhibitions import (
    ExhibitionQuery,
    ExhibitionRead,
)
from app.schemas.exhibitions import Exhibition
from app.schemas.workers import Worker

SORT_COLUMNS = {
    "title": Exhibition.title,
    "start_date": Exhibition.start_date,
    "end_date": Exhibition.end_date,
    "responsible_id": Exhibition.responsible_id,
}

logger = logging.getLogger(__name__)


def read_exhibition(exhibition: Exhibition) -> ExhibitionRead:
    """Validates Exhibition using ExhibitionRead Pydantic model."""
    try:
        return ExhibitionRead.model_validate(exhibition)
    except ValidationError as e:
        logger.exception(
            "Failed to validate exhibition response (id=%s)", exhibition.id
        )
        raise HTTPException(500, "Error during output validation.") from e


def load_exhibition_details():
    return (
        load_photo(Exhibition.photo),
        selectinload(Exhibition.exhibits).options(*load_exhibit_details()),
        selectinload(Exhibition.responsible).selectinload(Worker.position),
    )


async def list_exhibitions(
    query: ExhibitionQuery, db: AsyncSession
) -> tuple[list[Exhibition], int]:
    filters = []
    if query.title is not None:
        filters.append(Exhibition.title.contains(query.title, autoescape=True))
    if query.description is not None:
        filters.append(
            Exhibition.description.contains(query.description, autoescape=True)
        )
    if query.start_date is not None:
        filters.append(Exhibition.start_date == query.start_date)
    if query.end_date is not None:
        filters.append(Exhibition.end_date == query.end_date)
    if query.responsible_id is not None:
        filters.append(Exhibition.responsible_id == query.responsible_id)

    sort_column = SORT_COLUMNS[query.sort]
    order = sort_column.asc() if query.direction == "asc" else sort_column.desc()

    stmt = (
        select(Exhibition)
        .options(*load_exhibition_details())
        .where(*filters)
        .order_by(order, Exhibition.id)
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )  # selectionload дозволяє отримати не тільки виставки, але й експонати, які в них входять

    exhibitions = (await db.scalars(stmt)).all()

    count_stmt = select(func.count()).select_from(Exhibition).where(*filters)
    total = await db.scalar(count_stmt)

    return list(exhibitions), total or 0
