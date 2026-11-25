from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import ALLOWED_ORIGINS
from app.core import auth
from app.db import get_db
from app.models.accounts import AccountRead
from app.models.auth import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])

SESSION_COOKIE_NAME = "museum_session"
SESSION_COOKIE_PATH = "/api"


def verify_origin(request: Request) -> bool:
    origin: str = request.headers.get("Origin", "")
    return origin in ALLOWED_ORIGINS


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

    if not verify_origin(request):
        raise HTTPException(403, "Origin not allowed.")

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
    if not verify_origin(request):
        raise HTTPException(403, "Origin not allowed.")  # TODO: винести в verify_origin

    token = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is not None and token.isascii():
        await auth.logout(db, token)

    response = Response(status_code=204)
    response.delete_cookie(key=SESSION_COOKIE_NAME, path=SESSION_COOKIE_PATH)
    return response


@router.get("/me", status_code=200)
async def get_my_profile(
    request: Request, db: Annotated[AsyncSession, Depends(get_db)]
) -> AccountRead:
    if not verify_origin(request):
        raise HTTPException(403, "Origin not allowed.")

    token: str | None = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is None or not token.isascii():
        raise HTTPException(400, "Invalid token.")

    account = await auth.get_current_account(db, token)

    if account is None:
        raise HTTPException(401, "Session is not created.")

    # TODO: робити JOIN Account з Worker аби отримувати всі дані
    try:
        return AccountRead.model_validate(account)
    except ValidationError as exc:
        raise HTTPException(500, "Failed to read account from db.") from exc
