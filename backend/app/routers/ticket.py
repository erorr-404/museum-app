import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import TICKET_PRICES
from app.core import auth
from app.core.tickets import (
    TicketNotFound,
    activate_ticket,
    issue_ticket,
    list_tickets,
    refund_ticket,
)
from app.db import get_db
from app.models.tickets import (
    TicketCreate,
    TicketPriceModel,
    TicketQuery,
    TicketRead,
    TicketsPage,
)
from app.routers.helpers import (
    NonNegativeInt,
    get_host_from_request,
    get_login_from_nullable_account,
    require_staff_session,
)
from app.schemas.tickets import Ticket

router = APIRouter(
    prefix="/api/staff/tickets",
    tags=["tickets", "staff"],
)

logger = logging.getLogger(__name__)


async def require_tickets_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """
    Checks if user account, associated with this token has permission to manage tickets.
    """
    if not await auth.require_permission(db, token, auth.PERMISSIONS.TICKETS):
        raise HTTPException(403, "You do not have permission to manage tickets.")


@router.get(
    "/",
    status_code=200,
    dependencies=[Depends(require_tickets_permission)],
    response_model=TicketsPage,
)
async def get_tickets(
    query: Annotated[TicketQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TicketsPage:

    try:
        tickets, total = await list_tickets(db, query)

        return TicketsPage(
            items=[TicketRead.model_validate(item) for item in tickets],
            page=query.page,
            page_size=query.page_size,
            total=total,
        )

    except ValidationError as e:
        raise HTTPException(500, "Error during output validation.") from e

    except SQLAlchemyError as e:
        raise HTTPException(500, "SQLAlchemy error.") from e


@router.get("/price", status_code=200, response_model=TicketPriceModel)
async def get_ticket_price(
    query: Annotated[TicketCreate, Query()],
):
    price: float = TICKET_PRICES[query.category]
    return TicketPriceModel(price=price)


@router.get(
    "/{id}",
    status_code=200,
    dependencies=[Depends(require_tickets_permission)],
    response_model=TicketRead,
)
async def get_ticket_by_id(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> TicketRead:
    stmt = select(Ticket).where(Ticket.id == id)
    result = await db.scalar(stmt)

    if result is None:
        raise HTTPException(404, "Ticket not found")

    return TicketRead.model_validate(result)


@router.post(
    "/",
    status_code=201,
    dependencies=[Depends(require_tickets_permission)],
    response_model=TicketRead,
)
async def post_ticket(
    payload: TicketCreate,
    request: Request,
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Issue a ticket. Must have permission to do that."""
    try:
        ticket: TicketRead = await issue_ticket(payload, token, db)

        account = await auth.get_current_account(db, token)
        logger.info(
            f"User {get_login_from_nullable_account(account)} issued a ticket from {get_host_from_request(request)}"
        )

        return ticket

    except (ValidationError, ValueError) as e:
        logger.exception("Failed to issue a ticket, due to output validation.")
        raise HTTPException(500, "Output validation error.") from e

    except SQLAlchemyError as e:
        logger.exception("Failed to issue a ticket, due to SQLAlchemy exception.")
        raise HTTPException(500, "Internal SQLAlchemy exception") from e


@router.post(
    "/{id}/activate",
    status_code=204,
    dependencies=[Depends(require_tickets_permission)],
)
async def activate_ticket_by_id(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    request: Request,
    token: Annotated[str, Depends(require_staff_session)],
):

    try:
        await activate_ticket(id, db)

        account = await auth.get_current_account(db, token)
        logger.info(
            f"User {get_login_from_nullable_account(account)} activated ticket from {get_host_from_request(request)}."
        )

    except ValueError as e:
        raise HTTPException(409, "Used or refunded ticket can not be activated.") from e

    except TicketNotFound as e:
        raise HTTPException(404, "Ticket not found.") from e


@router.post(
    "/{id}/refund",
    status_code=204,
    dependencies=[Depends(require_tickets_permission)],
)
async def refund_ticket_by_id(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    request: Request,
    token: Annotated[str, Depends(require_staff_session)],
):
    try:
        await refund_ticket(id, db)

        account = await auth.get_current_account(db, token)
        logger.info(
            f"User {get_login_from_nullable_account(account)} refunded ticket from {get_host_from_request(request)}."
        )

    except ValueError as e:
        raise HTTPException(409, "Used or refunded ticket can not be refunded.") from e

    except TicketNotFound as e:
        raise HTTPException(404, "Ticket not found.") from e
