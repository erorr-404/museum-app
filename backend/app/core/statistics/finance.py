from datetime import date, datetime, time, timedelta
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.statistics import (
    FinanceStatistics,
    FinanceStatisticsQuery,
    IncomePerCategory,
    SalesDynamics,
    SalesDynamicsPoint,
    SellsDynamicsQuery,
    TicketsPerCategory,
)
from app.schemas.tickets import Ticket

Categories = Literal["Дорослий", "Студент", "Дитячий", "Пільговий"]
categories: list[Categories] = ["Дорослий", "Студент", "Дитячий", "Пільговий"]


async def get_finance_statistics(
    query: FinanceStatisticsQuery, db: AsyncSession
) -> FinanceStatistics:
    start_at = datetime.combine(query.start, time.min)
    end_at = datetime.combine(query.end + timedelta(days=1), time.min)
    date_filter = (Ticket.purchased_at >= start_at, Ticket.purchased_at < end_at)

    sales_stmt: Select = (
        select(Ticket.category, func.count(Ticket.id), func.sum(Ticket.price))
        .where(*date_filter)
        .where(Ticket.status.in_(("purchased", "used")))
        .group_by(Ticket.category)
    )
    sales_rows = (await db.execute(sales_stmt)).all()

    category_counts: dict[Categories, int] = {category: 0 for category in categories}
    category_income: dict[Categories, Decimal] = {
        category: Decimal("0.00") for category in categories
    }
    total_income = Decimal("0.00")
    sold_tickets = 0
    for category, count, income in sales_rows:
        category_counts[category] = count
        sold_tickets += count
        category_income[category] = income or Decimal("0.00")
        total_income += category_income[category]

    refunded_stmt: Select = select(
        func.count(Ticket.id), func.coalesce(func.sum(Ticket.price), Decimal("0.00"))
    ).where(
        Ticket.refunded_at >= start_at,
        Ticket.refunded_at < end_at,
        Ticket.status == "refunded",
    )
    refunded_count, refunded_price = (await db.execute(refunded_stmt)).one()

    per_category = TicketsPerCategory(
        adult=category_counts["Дорослий"],
        student=category_counts["Студент"],
        child=category_counts["Дитячий"],
        pilga=category_counts["Пільговий"],
    )
    income_per_category = IncomePerCategory(
        adult=category_income["Дорослий"],
        student=category_income["Студент"],
        child=category_income["Дитячий"],
        pilga=category_income["Пільговий"],
    )
    average_ticket_cost = (
        (total_income / sold_tickets).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        if sold_tickets
        else Decimal("0.00")
    )

    return FinanceStatistics(
        start=query.start,
        end=query.end,
        sold_tickets=sold_tickets,
        per_category=per_category,
        income_per_category=income_per_category,
        total_income=total_income,
        refunded_count=refunded_count,
        refunded_price=refunded_price,
        average_ticket_cost=average_ticket_cost,
    )


def _period_start(value: date, sampling: str) -> date:
    if sampling == "week":
        return value - timedelta(days=value.weekday())
    if sampling == "month":
        return value.replace(day=1)
    if sampling == "year":
        return value.replace(month=1, day=1)
    return value


def _next_period(value: date, sampling: str) -> date:
    if sampling == "week":
        return value + timedelta(days=7)
    if sampling == "month":
        return (value.replace(day=28) + timedelta(days=4)).replace(day=1)
    if sampling == "year":
        return value.replace(year=value.year + 1)
    return value + timedelta(days=1)


async def sales_dynamics(query: SellsDynamicsQuery, db: AsyncSession) -> SalesDynamics:
    start_at = datetime.combine(query.start, time.min)
    end_at = datetime.combine(query.end + timedelta(days=1), time.min)

    if query.sampling == "day":
        period_expr = func.date(Ticket.purchased_at)

    elif query.sampling == "week":
        # Mode 3 uses ISO weeks (Monday start, first week has at least four days).
        period_expr = func.yearweek(Ticket.purchased_at, 3)

    elif query.sampling == "month":
        period_expr = func.date_format(Ticket.purchased_at, "%Y-%m-01")

    else:
        period_expr = func.date_format(Ticket.purchased_at, "%Y-01-01")

    stmt: Select = (
        select(period_expr, func.count(Ticket.id), func.sum(Ticket.price))
        .where(
            Ticket.purchased_at >= start_at,
            Ticket.purchased_at < end_at,
            Ticket.status.in_(("purchased", "used")),
        )
        .group_by(period_expr)
    )
    rows = (await db.execute(stmt)).all()

    totals: dict[date, tuple[int, Decimal]] = {}
    for key, count, income in rows:
        if query.sampling == "week":
            # YEARWEEK(..., 3) returns YYYYWW; convert to that ISO week's Monday.
            year, week = divmod(int(key), 100)
            period = date.fromisocalendar(year, week, 1)

        elif isinstance(key, datetime):
            period = key.date()

        elif isinstance(key, date):
            period = key

        else:
            period = date.fromisoformat(key)

        totals[period] = (count, income or Decimal("0.00"))

    periods: list[SalesDynamicsPoint] = []

    period = _period_start(query.start, query.sampling)
    last_period = _period_start(query.end, query.sampling)

    while period <= last_period:
        count, income = totals.get(period, (0, Decimal("0.00")))
        periods.append(
            SalesDynamicsPoint(
                period=period,
                sold_tickets=count,
                total_income=income,
            )
        )
        period = _next_period(period, query.sampling)

    return SalesDynamics(
        start=query.start,
        end=query.end,
        sampling=query.sampling,
        data=periods,
    )
