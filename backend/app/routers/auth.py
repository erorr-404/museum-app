import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import (
    ALLOWED_ORIGINS,
    SESSION_COOKIE_NAME,
    SESSION_COOKIE_PATH,
    VERIFY_ORIGIN,
)
from app.core import auth
from app.db import get_db
from app.models.accounts import AccountRead
from app.models.auth import LoginRequest
from app.routers.helpers import (
    get_host_from_request,
    get_login_from_nullable_account,
    require_staff_session,
    validate_token_from_cookies,
)

router = APIRouter(prefix="/api/staff/auth", tags=["auth", "staff"])

logger = logging.getLogger(__name__)


def verify_origin(request: Request):
    origin = request.headers.get("Origin", "")
    if VERIFY_ORIGIN and (origin not in ALLOWED_ORIGINS):
        raise HTTPException(403, "Origin not allowed.")


@router.post("/login", status_code=204, dependencies=[Depends(verify_origin)])
async def login(
    payload: LoginRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    # * перевіряє пароль по хешу
    # * якщо хеші збігаються:
    # *     в бд Sessions записується токен
    # *     в Cookies зберігається токен сесії

    try:
        token = await auth.login(db, payload.login, payload.password.get_secret_value())

    except auth.InvalidCredentials as exc:
        logger.warning(
            f"Failed login for username: {payload.login} from {get_host_from_request(request)}."
        )
        raise HTTPException(401, "Invalid login or password.") from exc

    response = Response(status_code=204)
    response.set_cookie(
        SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=False,  # TODO: make secure in the future
        samesite="lax",
        max_age=auth.SESSION_TTL_SECONDS,
        path=SESSION_COOKIE_PATH,
    )

    logger.info(
        f"Successful login for {payload.login} from {get_host_from_request(request)}."
    )

    return response


@router.post("/logout", status_code=204, dependencies=[Depends(verify_origin)])
async def logout(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    # * видаляє з Cookies токен
    # * видаляє з БД Sessions запис про цей токен

    token = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is not None and token.isascii():
        account = await auth.get_current_account(db, token)
        logger.info(
            f"User {get_login_from_nullable_account(account)} logged out from {get_host_from_request(request)}."
        )
        await auth.logout(db, token)

    response = Response(status_code=204)
    response.delete_cookie(key=SESSION_COOKIE_NAME, path=SESSION_COOKIE_PATH)

    return response


@router.get("/validate", status_code=204, dependencies=[Depends(require_staff_session)])
async def check_session():
    """Тут можна перевірити, чи дійсна у вас сесія."""
    return Response(None, 204)


@router.get("/me", status_code=200, dependencies=[Depends(verify_origin)])
async def get_my_profile(
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(validate_token_from_cookies)],
) -> AccountRead:
    account = await auth.get_current_account(db, token)

    if account is None:
        raise HTTPException(401, "Session is not created.")

    try:
        return AccountRead.model_validate(account)
    except ValidationError as exc:
        logger.error(exc)
        raise HTTPException(500, "Failed to read account from db.") from exc
