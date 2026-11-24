from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import auth
from app.db import get_db
from app.models.accounts import AccountRead
from app.models.auth import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])

SESSION_COOKIE_NAME = "museum_session"
SESSION_COOKIE_PATH = "/api"


@router.post("/login", status_code=204)
async def login(
    payload: LoginRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    # * перевіряє пароль по хешу
    # * якщо хеші збігаються
    # * в бд Sessions записується токен
    # * в Cookies зберігається токен сесії

    # TODO: додати перевірку origin
    try:
        token = await auth.login(db, payload.login, payload.password.get_secret_value())

    except auth.InvalidCredentials as exc:
        raise HTTPException(401, "Invalid login or password") from exc

    response = Response(status_code=204)
    response.set_cookie(
        SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=False,  # TODO: змінити це пізніше
        samesite="lax",
        max_age=auth.SESSION_TTL_SECONDS,
        path=SESSION_COOKIE_PATH,
    )

    return response


@router.post("/logout", status_code=204)
async def logout(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    # * видаляє з Cookies токен
    # * видаляє з БД Sessions запис про цей токен
    # TODO: додати перевірку origin
    token = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is not None and token.isascii():
        await auth.logout(db, token)

    response = Response(status_code=204)
    response.delete_cookie(key=SESSION_COOKIE_NAME, path=SESSION_COOKIE_PATH)
    return response


@router.get("/me", status_code=200)
async def get_my_profile(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> AccountRead | HTTPException:
    # TODO: додати перевірку origin
    token: str | None = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is None or not token.isascii():
        return HTTPException(400, "Invalid token.")

    account = await auth.get_current_account(db, token)

    if account is None:
        return HTTPException(401, "Session is not created.")

    try:
        account_model = AccountRead(
            id=account.id,
            login=account.login,
            worker_id=account.worker_id,
            can_manage_workers=account.can_manage_workers,
            can_manage_positions=account.can_manage_positions,
            can_manage_accounts=account.can_manage_accounts,
            can_manage_halls=account.can_manage_halls,
            can_manage_exhibits=account.can_manage_exhibits,
            can_manage_exhibitions=account.can_manage_exhibitions,
            can_manage_tickets=account.can_manage_tickets,
            can_manage_files=account.can_manage_files,
        )

    except ValueError:
        return HTTPException(500, "Failed to read account from db.")

    return account_model
