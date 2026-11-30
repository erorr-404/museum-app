from logging import INFO, getLogger
from typing import Annotated, Literal

from fastapi import Depends
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from app.config import TICKET_PRICES
from app.core import auth
from app.db import get_db
from app.models.tickets import TicketCreate, TicketQuery, TicketRead
from app.routers.helpers import NonNegativeInt, db_write
from app.schemas.accounts import Account
from app.schemas.tickets import Ticket
from app.schemas.workers import Worker


class TicketNotFound(Exception):
    pass


logger = getLogger(__name__)

logger.setLevel(INFO)


SORT_COLUMNS: dict[
    Literal[
        "exhibition_id", "category", "issued_by", "price", "purchased_at", "status"
    ],
    InstrumentedAttribute,
] = {
    "exhibition_id": Ticket.exhibition_id,
    "category": Ticket.category,
    "issued_by": Ticket.issued_by,
    "price": Ticket.price,
    "purchased_at": Ticket.purchased_at,
    "status": Ticket.status,
}


async def issue_ticket(
    ticket_model: TicketCreate, token: str, db: Annotated[AsyncSession, Depends(get_db)]
) -> TicketRead:
    account: Account | None = await auth.get_current_account(db, token)

    if account is None:
        raise auth.InvalidCredentials("You need to authenticated.")

    worker: Worker | None = await db.scalar(
        select(Worker).where(Worker.id == account.worker_id)
    )

    if worker is None:
        raise ValueError("Account has invalid worker_id.")

    ticket = Ticket(
        exhibition_id=ticket_model.exhibition_id,
        category=ticket_model.category,
        issued_by=worker.id,
        price=TICKET_PRICES[ticket_model.category],
        status="purchased",
    )

    async with db_write(db):
        db.add(ticket)
        await db.flush()
        await db.refresh(ticket)

        logger.warning("So, ticket now looks like this:")
        logger.warning(str(ticket))

        result = TicketRead.model_validate(ticket)
        return result


async def list_tickets(
    db: AsyncSession, query: TicketQuery
) -> tuple[list[Ticket], int]:
    filters = []

    if len(query.exhibition_ids) > 0:
        filters.append(Ticket.exhibition_id.in_(query.exhibition_ids))
    if len(query.categories) > 0:
        filters.append(Ticket.category.in_(query.categories))
    if len(query.issued_by_ids) > 0:
        filters.append(Ticket.issued_by.in_(query.issued_by_ids))
    if len(query.statuses) > 0:
        filters.append(Ticket.status.in_(query.statuses))

    if query.min_price is not None:
        filters.append(Ticket.price >= query.min_price)
    if query.max_price is not None:
        filters.append(Ticket.price <= query.max_price)

    if query.purchased_from is not None:
        filters.append(Ticket.purchased_at >= query.purchased_from)
    if query.purchased_to is not None:
        filters.append(Ticket.purchased_at <= query.purchased_to)

    sort_column = SORT_COLUMNS[query.sort]
    order = sort_column.asc() if query.direction == "asc" else sort_column.desc()

    stmt = (
        select(Ticket)
        .where(*filters)
        .order_by(order)
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )

    count_stmt = select(func.count()).select_from(Ticket).where(*filters)

    items = list((await db.scalars(stmt)).all())
    total = (await db.scalar(count_stmt)) or 0

    return items, total


async def activate_ticket(
    ticket_id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> bool:

    async with db_write(db):
        try:
            ticket = await db.get(Ticket, ticket_id, with_for_update=True)

            if ticket is None:
                raise TicketNotFound()

            if ticket.status != "purchased":
                raise ValueError("Used or refunded ticket can not be activated.")

            ticket.status = "used"
            ticket.activated_at = func.current_timestamp()

            await db.flush()
            return True

        except IntegrityError:
            return False

        except SQLAlchemyError:
            return False


async def refund_ticket(
    ticket_id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
):
    async with db_write(db):
        try:
            ticket = await db.get(Ticket, ticket_id, with_for_update=True)

            if ticket is None:
                raise TicketNotFound()

            if ticket.status != "purchased":
                raise ValueError("Used or refunded ticket can not be refund.")

            ticket.status = "refunded"
            ticket.refunded_at = func.current_timestamp()

            await db.flush()
            return True

        except IntegrityError:
            return False

        except SQLAlchemyError:
            return False
