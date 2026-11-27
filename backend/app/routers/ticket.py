from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.core.tickets import issue_ticket, list_tickets
from app.db import get_db
from app.models.tickets import TicketCreate, TicketQuery, TicketRead, TicketsPage
from app.routers.helpers import NonNegativeInt, require_staff_session
from app.schemas.tickets import Ticket

router = APIRouter(
    prefix="/api/staff/tickets",
    tags=["tickets", "staff"],
    responses={404: {"description": "Not found"}},
)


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
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    try:
        ticket: TicketRead = await issue_ticket(payload, token, db)
        return ticket

    except (ValidationError, ValueError) as e:
        raise HTTPException(500, "Output validation error.") from e

    except SQLAlchemyError as e:
        raise HTTPException(500, "Internal SQLAlchemy exception") from e
