from datetime import UTC, datetime
from decimal import Decimal
from typing import Annotated, Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    PositiveInt,
    field_serializer,
    field_validator,
    model_validator,
)

TicketCategory = Literal["Дорослий", "Студент", "Дитячий", "Пільговий"]
TicketStatus = Literal["purchased", "used", "refunded"]
TicketPrice = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]


class TicketCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exhibition_id: PositiveInt | None = None
    category: TicketCategory


class TicketRead(TicketCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: PositiveInt
    issued_by: PositiveInt
    price: TicketPrice  # у TS це має бути string
    purchased_at: AwareDatetime
    activated_at: AwareDatetime | None = None
    refunded_at: AwareDatetime | None = None
    status: TicketStatus

    @field_validator("purchased_at", "activated_at", "refunded_at", mode="before")
    @classmethod
    def assume_utc_for_naive_timestamps(cls, value: datetime | None) -> datetime | None:
        if value is not None and value.tzinfo is None:
            return value.replace(tzinfo=UTC)
        return value

    @field_serializer("purchased_at", "activated_at", "refunded_at")
    def serialize_timestamps(self, value: datetime | None) -> str | None:
        if value is None:
            return None
        if value.tzinfo is None:
            value = value.replace(tzinfo=UTC)
        return value.astimezone(UTC).isoformat().replace("+00:00", "Z")


class TicketPriceModel(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    price: float


class TicketQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exhibition_ids: list[PositiveInt] = Field(default_factory=list)
    categories: list[TicketCategory] = Field(default_factory=list)
    issued_by_ids: list[PositiveInt] = Field(default_factory=list)
    statuses: list[TicketStatus] = Field(default_factory=list)

    min_price: TicketPrice | None = None
    max_price: TicketPrice | None = None
    purchased_from: AwareDatetime | None = None
    purchased_to: AwareDatetime | None = None

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: Literal[
        "exhibition_id", "category", "issued_by", "price", "purchased_at", "status"
    ] = "purchased_at"
    direction: Literal["asc", "desc"] = "asc"

    @model_validator(mode="after")
    def validate_ranges(self) -> Self:
        if (
            self.min_price is not None
            and self.max_price is not None
            and self.min_price > self.max_price
        ):
            raise ValueError("min_price must be less than or equal to max_price.")

        if (
            self.purchased_from is not None
            and self.purchased_to is not None
            and self.purchased_from > self.purchased_to
        ):
            raise ValueError("purchased_from must be before or equal to purchased_to.")

        return self


class TicketsPage(BaseModel):
    items: list[TicketRead]
    page: int
    page_size: int
    total: int
