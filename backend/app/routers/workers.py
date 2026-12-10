import logging
from typing import Annotated, cast

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import ValidationError
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer, selectinload

from app.core import auth
from app.core.files import get_photo
from app.db import get_db
from app.models.files import PublicFileBrief
from app.models.positions import PositionRead
from app.models.workers import WorkerAccountRead, WorkerCreate, WorkerRead
from app.routers.helpers import NonNegativeInt, db_write, get_login_from_nullable_account, require_staff_session
from app.schemas.accounts import Account
from app.schemas.files import File
from app.schemas.workers import Worker

router = APIRouter(
    prefix="/api/staff/workers",
    tags=["workers", "staff"],
)

logger = logging.getLogger(__name__)


async def require_worker_permission(
    token: Annotated[str, Depends(require_staff_session)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    if not await auth.require_permission(db, token, auth.PERMISSIONS.WORKERS):
        raise HTTPException(403, "You do not have permission to manage workers.")


def select_workers_with_accounts_and_positions():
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
        .options(
            defer(Account.password_hash, raiseload=True),
            selectinload(Worker.position),
            selectinload(Worker.photo).load_only(File.id, File.uploaded_at),
        )
    )


def read_worker(worker: Worker, account: Account | None) -> WorkerRead:
    try:
        photo = (
            PublicFileBrief.model_validate(worker.photo)
            if worker.photo is not None
            else None
        )
        account_read = (
            WorkerAccountRead.model_validate(account) if account is not None else None
        )

        position_read = (
            PositionRead.model_validate(worker.position)
            if worker.position is not None
            else None
        )

        return WorkerRead(
            id=worker.id,
            photo=photo,
            first_name=worker.first_name,
            second_name=worker.second_name,
            fathers_name=worker.fathers_name,
            date_of_birth=worker.date_of_birth,
            number=worker.number,
            position_id=worker.position_id,
            account=account_read,
            position=position_read,
        )
    except ValidationError as exc:
        logger.error(exc)
        raise HTTPException(500, "Error during output validation.") from exc


@router.get("/", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_workers(db: Annotated[AsyncSession, Depends(get_db)]) -> list[WorkerRead]:
    result = await db.execute(
        select_workers_with_accounts_and_positions().order_by(Worker.id)
    )
    return [read_worker(worker, account) for worker, account in result.all()]


@router.get("/{id}", status_code=200, dependencies=[Depends(require_staff_session)])
async def get_worker(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)]
) -> WorkerRead:
    result = await db.execute(
        select_workers_with_accounts_and_positions().where(Worker.id == id)
    )
    row = result.one_or_none()
    if row is None:
        raise HTTPException(404, "Worker not found.")
    return read_worker(*row)


@router.post("/", status_code=201, dependencies=[Depends(require_worker_permission)])
async def create_worker(
    payload: WorkerCreate, db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> WorkerRead:
    async with db_write(db):
        photo = await get_photo(db, payload.photo)
        worker = Worker(**payload.model_dump(exclude={"photo"}), photo=photo)
        db.add(worker)
        await db.flush()
        await db.refresh(worker, attribute_names=["position"])
        actor = await auth.get_current_account(db, token)
        logger.info("User %s added worker %s %s.", get_login_from_nullable_account(actor), worker.first_name, worker.second_name)
        return read_worker(worker, None)


@router.put("/{id}", status_code=200, dependencies=[Depends(require_worker_permission)])
async def update_worker(
    id: NonNegativeInt,
    payload: WorkerCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> WorkerRead:
    async with db_write(db):
        stmt = (
            select_workers_with_accounts_and_positions()
            .where(Worker.id == id)
            .with_for_update()
        )
        result = await db.execute(stmt)
        row = result.one_or_none()
        if row is None:
            raise HTTPException(404, "Worker not found.")

        worker, account = row
        worker.photo = await get_photo(db, payload.photo)
        for field, value in payload.model_dump(exclude={"photo"}).items():
            setattr(worker, field, value)

        await db.flush()
        await db.refresh(worker, attribute_names=["position"])
        actor = await auth.get_current_account(db, token)
        logger.info("User %s updated worker %s %s.", get_login_from_nullable_account(actor), worker.first_name, worker.second_name)
        return read_worker(worker, account)


@router.delete(
    "/{id}", status_code=204, dependencies=[Depends(require_worker_permission)]
)
async def remove_worker(
    id: NonNegativeInt, db: Annotated[AsyncSession, Depends(get_db)],
    token: Annotated[str, Depends(require_staff_session)],
) -> Response:
    async with db_write(db):
        stmt = delete(Worker).where(Worker.id == id)
        result = cast(CursorResult, await db.execute(stmt))
        if result.rowcount == 0:
            raise HTTPException(404, "Worker not found.")
        actor = await auth.get_current_account(db, token)
        logger.info("User %s deleted worker %s.", get_login_from_nullable_account(actor), id)
    return Response(status_code=204)
