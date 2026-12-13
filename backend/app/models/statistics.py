from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

BasicSampling = Literal["day", "week", "month", "year"]


class TicketsPerCategory(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    adult: int
    student: int
    child: int
    pilga: int


class IncomePerCategory(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    adult: Decimal
    student: Decimal
    child: Decimal
    pilga: Decimal


class FinanceStatistics(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    start: date
    end: date
    sold_tickets: int
    per_category: TicketsPerCategory
    income_per_category: IncomePerCategory
    total_income: Decimal
    refunded_count: int
    refunded_price: Decimal = Field(description="Total price of refunded tickets.")
    average_ticket_cost: Decimal


class SalesDynamicsPoint(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    period: date
    sold_tickets: int
    total_income: Decimal


class SalesDynamics(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    start: date
    end: date
    sampling: BasicSampling
    data: list[SalesDynamicsPoint]


class FinanceStatisticsQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    start: date
    end: date


class SellsDynamicsQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    start: date
    end: date
    sampling: BasicSampling
