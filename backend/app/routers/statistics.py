import logging  # noqa: I001
from typing import Literal, Annotated

from pydantic import ValidationError
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.routers.helpers import require_staff_session
from app.models.statistics import *
from app.core.statistics import finance
from app.db import get_db

router = APIRouter(
    prefix="/api/staff/statistics",
    tags=["statistics", "staff"],
    dependencies=[Depends(require_staff_session)],
)

logger = logging.getLogger(__name__)

# ? === ФІНАНСОВА СТАТИСТИКА ===


@router.get("/finance/general", response_model=FinanceStatistics)
async def finance_statistics(
    query: Annotated[FinanceStatisticsQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    try:
        statistics = await finance.get_finance_statistics(query, db)
        resp = FinanceStatistics.model_validate(statistics)
        return resp

    except ValidationError as e:
        logger.exception("Error during FinanceStatistics output validation.")
        raise HTTPException(500, "Error during output validation.") from e


@router.get("/finance/dynamics", response_model=SalesDynamics)
async def sells_dynamics(
    query: Annotated[SellsDynamicsQuery, Query()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    return await finance.sales_dynamics(query, db)


# ? === ВІДВІДУВАНІСТЬ ===


async def attendance_statistics():
    pass  # Найпопулярніші дні тижня, Відвідуваність за категоріями квитків, Середню кількість відвідувачів на день


async def attendance_dynamics(frequency: Literal["day", "week", "month", "year"]):
    pass  # Динаміку відвідуваності


# ? === ВИСТАВКИ ===


async def exhibitions_statistics():
    pass  # Найпопулярніша виставка, Виставки з найменшою відвідуваністю, Виставки з найбільшим доходом, Виставка з найменшим доходом


# ? === ЕКСПОНАТИ ===


async def exhibits_statistics():
    pass  # Кругова діаграма зі станом експонатів, Експонати, які не входять до жодної виставки


# ? === ПРАЦІВНИКИ ===


async def workers_statistics():
    pass
