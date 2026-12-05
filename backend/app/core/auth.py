import enum
import hashlib
import secrets
from datetime import UTC, datetime, timedelta

from pwdlib import PasswordHash
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from starlette.concurrency import run_in_threadpool

from app.schemas.accounts import Account
from app.schemas.sessions import Session
from app.schemas.workers import Worker

SESSION_TTL_SECONDS = 12 * 60 * 60
password_hasher = PasswordHash.recommended()
dummy_hash = password_hasher.hash(secrets.token_urlsafe(32))


class InvalidCredentials(Exception):
    pass


class PERMISSIONS(enum.Enum):
    WORKERS = "can_manage_workers"
    POSITIONS = "can_manage_positions"
    ACCOUNTS = "can_manage_accounts"
    HALLS = "can_manage_halls"
    EXHIBITS = "can_manage_exhibits"
    EXHIBITIONS = "can_manage_exhibitions"
    TICKETS = "can_manage_tickets"
    FILES = "can_manage_files"


def hash_token(token: str) -> bytes:
    return hashlib.sha256(token.encode("ascii")).digest()


async def hash_password(password: str) -> str:
    # хешування пароля за доп. Argon2id це тривалий процес
    # тому ми запускаємо його у thread pool, а не event loop
    return await run_in_threadpool(password_hasher.hash, password)


async def verify_password(password: str, hash: str):
    return await run_in_threadpool(
        password_hasher.verify,
        password,
        hash,
    )


async def login(db: AsyncSession, login: str, password: str) -> str:
    """Creates new session for account and store it in DB. Returns token."""
    account = await db.scalar(select(Account).where(Account.login == login))
    stored_hash = account.password_hash if account is not None else None

    password_ok = await verify_password(password, stored_hash or dummy_hash)

    if account is None or not account.is_active or not stored_hash or not password_ok:
        raise InvalidCredentials

    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(UTC) + timedelta(seconds=SESSION_TTL_SECONDS)

    db.add(
        Session(
            token_hash=hash_token(token),
            account_id=account.id,
            expires_at=expires_at.replace(tzinfo=None),
        )
    )

    await db.commit()
    return token


async def logout(db: AsyncSession, token: str):
    """Removes current session from DB."""
    token_hash = hash_token(token)
    await db.execute(delete(Session).where(Session.token_hash == token_hash))
    await db.commit()


async def session_valid(db: AsyncSession, token: str) -> bool:
    """Checks if session is not expired and account is active."""
    if not token or not token.isascii():
        return False

    now = datetime.now(UTC).replace(tzinfo=None)
    token_hash = hash_token(token)

    stmt = (
        select(Session.account_id)
        .join(Account, Account.id == Session.account_id)
        .where(
            Session.token_hash == token_hash,
            Session.expires_at > now,
            Account.is_active.is_(True),
        )
    )

    result = await db.scalar(stmt)
    return result is not None


async def get_current_account(db: AsyncSession, token: str) -> Account | None:
    if not token or not token.isascii():
        return None

    token_hash = hash_token(token)

    stmt = (
        select(Account)
        .options(selectinload(Account.worker).selectinload(Worker.position))
        .join(Session, Account.id == Session.account_id)
        .where(Session.token_hash == token_hash)
    )

    return await db.scalar(stmt)


async def require_permission(
    db: AsyncSession, token: str, permission: PERMISSIONS
) -> bool:
    """Checks if Account, connected to this token has specific permission."""
    if not token or not token.isascii():
        return False

    account: Account | None = await get_current_account(db, token)

    if account is None:
        return False

    has_permission = getattr(account, permission.value)

    if isinstance(has_permission, bool):
        return has_permission

    return False
