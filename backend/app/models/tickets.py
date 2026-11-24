from datetime import datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

TicketCategory = Literal["Дорослий", "Студент", "Дитячий", "Пільговий"]
TicketStatus = Literal["purchased", "used", "refunded"]
TicketPrice = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]


class TicketCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exhibition_id: NonNegativeInt | None = None
    category: TicketCategory


class TicketRead(TicketCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    issued_by: NonNegativeInt
    price: TicketPrice  # у TS це має бути string
    purchased_at: datetime
    status: TicketStatus
