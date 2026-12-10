import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import delete, func, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer, selectinload

from app.core import auth
from app.core.auth import hash_password, verify_password
from app.db import get_db
from app.models.accounts import (
    AccountCreate,
    AccountPage,
    AccountPasswordChange,
    AccountQuery,
    AccountRead,
    AccountUpdate,
)
from app.routers.helpers import (
    NonNegativeInt,
    db_write,
    get_login_from_nullable_account,
    require_staff_session,
)
from app.schemas.accounts import Account
from app.schemas.workers import Worker

router = APIRouter(prefix="/api/staff/accounts", tags=["accounts", "staff"])

logger = logging.getLogger(__name__)

BOOLEAN_COLUMNS = {
    "is_active": Account.is_active,
    **{
        # проходимось по полях enum auth.PERMISSIONS і робимо словник
        # ключі тут, це значення enum, а значення це атрибути Account
        permission.value: getattr(Account, permission.value)
        for permission in auth.PERMISSIONS
    },
}


async def require_accounts_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    if not await auth.require_permission(db, token, auth.PERMISSIONS.ACCOUNTS):
        raise HTTPException(403, "You do not have permission to manage accounts.")


@router.get("/", dependencies=[Depends(require_staff_session)])
async def get_accounts(
    query: Annotated[AccountQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AccountPage:

    # визначаємо за якими атрибутами будемо фільтрувати
    filters = []
    if query.login is not None:
        filters.append(Account.login.contains(query.login, autoescape=True))
    if query.worker_id is not None:
        filters.append(Account.worker_id == query.worker_id)
    for field, column in BOOLEAN_COLUMNS.items():
        value = getattr(query, field)
        if value is not None:
            filters.append(column == value)

    # визначення сортування
    sort_column = BOOLEAN_COLUMNS[query.sort]
    order = sort_column.asc() if query.direction == "asc" else sort_column.desc()

    # підготовка виразу
    stmt = (
        select(Account)
        .options(
            defer(Account.password_hash, raiseload=True),
            selectinload(Account.worker).selectinload(Worker.position),
        )
        .where(*filters)
        .order_by(order, Account.id)
        .offset((query.page - 1) * query.page_size)
        .limit(query.page_size)
    )

    # отримання значень
    accounts = (await db.scalars(stmt)).all()
    total = await db.scalar(select(func.count()).select_from(Account).where(*filters))

    # валідація виходу
    return AccountPage(
        items=[AccountRead.model_validate(account) for account in accounts],
        page=query.page,
        page_size=query.page_size,
        total=total or 0,
    )


@router.post("/", status_code=201, dependencies=[Depends(require_accounts_permission)])
async def create_account(
    payload: AccountCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> AccountRead:
    password_hash = await hash_password(payload.password.get_secret_value())
    account = Account(
        **payload.model_dump(exclude={"password"}), password_hash=password_hash
    )

    async with db_write(db):
        db.add(account)
        await db.flush()

        stmt = (
            select(Account)
            .options(selectinload(Account.worker).selectinload(Worker.position))
            .where(Account.id == account.id)
        )
        account_with_worker = (await db.scalars(stmt)).one()

        creator = await auth.get_current_account(db, token)

        logger.info(
            f"User {get_login_from_nullable_account(creator)} created account {account_with_worker.login} for {account_with_worker.worker.first_name} {account_with_worker.worker.second_name}."
        )

        return AccountRead.model_validate(account_with_worker)


@router.put("/me/password", status_code=204)
async def change_my_password(
    payload: AccountPasswordChange,
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    async with db_write(db):
        current_account = await auth.get_current_account(db, token)
        if current_account is None:
            raise HTTPException(403, "Invalid or expired session.")

        # with_for_updates тут додає до SQL запиту FOR UPDATE
        # FOR UPDATE блокує записи в бд для запису, аби не було стану race condition
        account = await db.get(
            Account, current_account.id, populate_existing=True, with_for_update=True
        )
        if account is None or not account.is_active:
            raise HTTPException(403, "Invalid or expired session.")

        stored_hash = account.password_hash

        if not stored_hash or not await verify_password(
            payload.current_password.get_secret_value(),
            stored_hash,
        ):
            raise HTTPException(403, "Incorrect current password.")

        # змінюємо старий хеш на новий
        account.password_hash = await hash_password(
            payload.new_password.get_secret_value()
        )

        logger.info(f"User {account.login} changed his password.")

    return Response(status_code=204)


@router.put("/{id}", dependencies=[Depends(require_accounts_permission)])
async def update_account(
    id: NonNegativeInt,
    payload: AccountUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AccountRead:
    password_hash = (
        await hash_password(payload.password.get_secret_value())
        if payload.password is not None
        else None
    )
    async with db_write(db):
        account = await db.get(
            Account, id, populate_existing=True, with_for_update=True
        )
        if account is None:
            raise HTTPException(404, "Account not found.")

        for field, value in payload.model_dump(exclude={"password"}).items():
            setattr(account, field, value)

        # оновлюємо пароль тільки якщо його передали
        if password_hash is not None:
            account.password_hash = password_hash

        await db.flush()
        stmt = (
            select(Account)
            .options(selectinload(Account.worker).selectinload(Worker.position))
            .where(Account.id == account.id)
            .execution_options(populate_existing=True)
        )
        account_with_worker = (await db.scalars(stmt)).one()
        return AccountRead.model_validate(account_with_worker)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_accounts_permission)]
)
async def remove_account(
    id: NonNegativeInt,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        stmt = delete(Account).where(Account.id == id)
        result = cast(CursorResult, await db.execute(stmt))

        if result.rowcount == 0:
            raise HTTPException(404, "Account not found.")

        deleter = await auth.get_current_account(db, token)
        logger.warning(
            f"User {get_login_from_nullable_account(deleter)} removed account with id={id}."
        )

    return Response(status_code=204)
