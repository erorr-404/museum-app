from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, HTTPException, Path, Request
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import SESSION_COOKIE_NAME
from app.core import auth
from app.db import get_db
from app.schemas.accounts import Account

DEFAULT_RESPONSES: dict[int | str, dict[str, str]] = {
    404: {"description": "Not found"},
    403: {"description": "Forbidden"},
    409: {"description": "Conflict"},
    500: {"description": "Internal server error"},
}


def get_host_from_request(req: Request) -> str:
    return req.client.host if req.client is not None else "?.?.?.?"


def get_login_from_nullable_account(account: Account | None) -> str:
    return account.login if account is not None else ""


def validate_token_from_cookies(request: Request) -> str:
    """Returns token from cookies. If token is None, raises HTTPException with code 401."""
    token: str | None = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is None:
        raise HTTPException(401, "You have to be authorized.")

    return token


async def require_staff_session(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> str:
    """Returns session token. If session is not valid, raises HTTPException."""
    token = validate_token_from_cookies(request)
    if not await auth.session_valid(db, token):
        raise HTTPException(401, "Invalid or expired session.")
    return token


@asynccontextmanager
async def db_write(db: AsyncSession) -> AsyncIterator[None]:
    """Async context manager, that handles DB exceptions correctly and discards changes if any occurs."""
    try:
        yield
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(409, "Changes violates a database constraint.") from exc
    except SQLAlchemyError as exc:
        await db.rollback()
        raise HTTPException(500, "Could not save change.") from exc
    except HTTPException:
        await db.rollback()
        raise


NonNegativeInt = Annotated[int, Path(ge=0)]
