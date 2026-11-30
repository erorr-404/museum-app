from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Literal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, text
from sqlalchemy.dialects.mysql import DECIMAL, INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .exhibitions import Exhibition
    from .workers import Worker

TicketCategory = Literal["Дорослий", "Студент", "Дитячий", "Пільговий"]

TicketStatus = Literal["purchased", "used", "refunded"]


class Ticket(Base):
    __tablename__ = "Tickets"
    __table_args__ = (
        CheckConstraint("price >= 0", name="chk_tickets_price_nonnegative"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    exhibition_id: Mapped[int | None] = mapped_column(
        ForeignKey("Exhibitions.id", name="fk_tickets_exhibition", ondelete="RESTRICT"),
        nullable=True,
    )
    issued_by: Mapped[int] = mapped_column(
        ForeignKey("Workers.id", name="fk_tickets_issued_by", ondelete="RESTRICT")
    )

    category: Mapped[TicketCategory] = mapped_column(
        nullable=False,
    )

    price: Mapped[Decimal] = mapped_column(DECIMAL(10, 2), nullable=False)
    purchased_at: Mapped[datetime] = mapped_column(
        DateTime(), server_default=text("CURRENT_TIMESTAMP")
    )
    activated_at: Mapped[datetime | None] = mapped_column(DateTime(), nullable=True)
    refunded_at: Mapped[datetime | None] = mapped_column(DateTime(), nullable=True)

    status: Mapped[TicketStatus] = mapped_column(
        nullable=False,
    )

    exhibition: Mapped[Exhibition | None] = relationship(
        back_populates="tickets", lazy="raise"
    )
    issuer: Mapped[Worker] = relationship(back_populates="issued_tickets", lazy="raise")

    def __str__(self) -> str:
        return f"Ticket: id={self.id} exhibition_id={self.exhibition_id} issued_by={self.issued_by} category={self.category} price={self.price} purchased_at={self.purchased_at} status={self.status}"
