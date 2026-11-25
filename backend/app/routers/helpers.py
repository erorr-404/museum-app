from fastapi import HTTPException, Request

from app.routers.auth import SESSION_COOKIE_NAME


def validate_token_from_cookies(request: Request) -> str:
    """Returns token from cookies. If token is None, raises HTTPException with code 401."""
    token: str | None = request.cookies.get(SESSION_COOKIE_NAME, None)

    if token is None:
        raise HTTPException(401, "You have to be authorized.")

    return token
