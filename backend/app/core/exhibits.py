from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from app.core.files import load_photo
from app.models.exhibit_query import ExhibitQuery
from app.schemas.exhibits import Exhibit

# Словник відповідностей значень сортування до полів схеми
SORT_COLUMNS: dict[str, InstrumentedAttribute] = {
    "name": Exhibit.name,
    "period": Exhibit.period,
    "condition": Exhibit.condition,
    "hall_id": Exhibit.hall_id,
}


async def list_exhibits(
    db: AsyncSession, query: ExhibitQuery
) -> tuple[list[Exhibit], int]:
    """Конструює набір фільтрів із запиту. Звертається до SQLAlchemy за файлами."""
    filters = []

    if query.name is not None:
        filters.append(Exhibit.name.contains(query.name, autoescape=True))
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

    stmt = (
        select(Exhibit)
        .options(load_photo(Exhibit.photo))
        .where(*filters)
        .order_by(order, Exhibit.id.asc())
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )

    count_stmt = select(func.count()).select_from(Exhibit).where(*filters)

    items = list((await db.scalars(stmt)).all())
    total = (await db.scalar(count_stmt)) or 0

    return items, total
