from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute, selectinload

from app.core.files import load_photo
from app.models.exhibit_query import ExhibitQuery
from app.schemas.exhibits import Exhibit
from app.schemas.halls import Hall
from app.schemas.workers import Worker

# Словник відповідностей значень сортування до полів схеми
SORT_COLUMNS: dict[str, InstrumentedAttribute] = {
    "name": Exhibit.name,
    "period": Exhibit.period,
    "condition": Exhibit.condition,
    "hall_id": Exhibit.hall_id,
}


def load_exhibit_details():
    """Loads the relations required by the ExhibitRead response model."""
    return (
        load_photo(Exhibit.photo),
        selectinload(Exhibit.hall).options(load_photo(Hall.photo)),
        selectinload(Exhibit.responsible).selectinload(Worker.position),
    )


async def list_exhibits(
    db: AsyncSession, query: ExhibitQuery, *, include_details: bool = False
) -> tuple[list[Exhibit], int]:
    """Конструює набір фільтрів із запиту. Звертається до SQLAlchemy за файлами."""
    filters = []

    if query.name is not None:
        filters.append(Exhibit.name.contains(query.name, autoescape=True))
    if query.description is not None:
        filters.append(Exhibit.description.contains(query.description, autoescape=True))
    if query.period is not None:
        filters.append(Exhibit.period.contains(query.period, autoescape=True))
    if query.condition is not None:
        filters.append(Exhibit.condition == query.condition)
    if query.hall_id is not None:
        filters.append(Exhibit.hall_id == query.hall_id)
    if query.responsible_id is not None:
        filters.append(Exhibit.responsible_id == query.responsible_id)

    sort_column = SORT_COLUMNS[query.sort]
    order = sort_column.asc() if query.direction == "asc" else sort_column.desc()
    options = (
        load_exhibit_details() if include_details else (load_photo(Exhibit.photo),)
    )

    stmt = (
        select(Exhibit)
        .options(*options)
        .where(*filters)
        .order_by(order, Exhibit.id.asc())
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )

    count_stmt = select(func.count()).select_from(Exhibit).where(*filters)

    items = list((await db.scalars(stmt)).all())
    total = (await db.scalar(count_stmt)) or 0

    return items, total
