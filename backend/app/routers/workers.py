from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer

from app.core import auth
from app.db import get_db
from app.models.accounts import AccountRead
from app.models.workers import WorkerCreate, WorkerRead
from app.routers.helpers import NonNegativeInt, db_write, require_staff_session
from app.schemas.accounts import Account
from app.schemas.workers import Worker

router = APIRouter(
    prefix="/api/staff/workers",
    tags=["workers", "staff"],
    responses={404: {"description": "Not found"}},
)


async def require_worker_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    if not await auth.require_permission(db, token, auth.PERMISSIONS.WORKERS):
        raise HTTPException(403, "You do not have permission to manage workers.")


def select_workers_with_accounts():
    # Accounts.worker_id can repeat. Use the account with the lowest ID.
    account_id = (
        select(Account.id)
        .where(Account.worker_id == Worker.id)
        .order_by(Account.id)
        .limit(1)
        .correlate(Worker)
        .scalar_subquery()
    )
    return (
        select(Worker, Account)
        .outerjoin(Account, Account.id == account_id)
        .options(defer(Account.password_hash, raiseload=True))
    )


def read_worker(worker: Worker, account: Account | None) -> WorkerRead:
    try:
        details = WorkerCreate.model_validate(worker, from_attributes=True)
        account_read = (
            AccountRead.model_validate(account) if account is not None else None
        )
        return WorkerRead(id=worker.id, account=account_read, **details.model_dump())
    except ValidationError as exc:
        raise HTTPException(500, "Error during output validation.") from exc


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_workers(db: Annotated[AsyncSession, Depends(get_db)]) -> list[WorkerRead]:
    result = await db.execute(select_workers_with_accounts().order_by(Worker.id))
    return [read_worker(worker, account) for worker, account in result.all()]


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_worker(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> WorkerRead:
    result = await db.execute(select_workers_with_accounts().where(Worker.id == id))
    row = result.one_or_none()
    if row is None:
        raise HTTPException(404, "Worker not found.")
    return read_worker(*row)


@router.post("/", status_code=201, dependencies=[Depends(require_worker_permission)])
async def create_worker(
    payload: WorkerCreate, db: Annotated[AsyncSession, Depends(get_db)]
) -> WorkerRead:
    async with db_write(db):
        worker = Worker(**payload.model_dump())
        db.add(worker)
        await db.flush()
        return read_worker(worker, None)


@router.put("/{id}", status_code=200, dependencies=[Depends(require_worker_permission)])
async def update_worker(
    id: NonNegativeInt,
    payload: WorkerCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> WorkerRead:
    async with db_write(db):
        stmt = select_workers_with_accounts().where(Worker.id == id).with_for_update()
        result = await db.execute(stmt)
        row = result.one_or_none()
        if row is None:
            raise HTTPException(404, "Worker not found.")

        worker, account = row
        for field, value in payload.model_dump().items():
            setattr(worker, field, value)

        await db.flush()
        return read_worker(worker, account)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_worker_permission)]
)
async def remove_worker(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> Response:
    async with db_write(db):
        stmt = delete(Worker).where(Worker.id == id)
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Worker not found.")
    return Response(status_code=204)
