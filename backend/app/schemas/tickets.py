import enum
from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, text
from sqlalchemy.dialects.mysql import DECIMAL, INTEGER
from sqlalchemy.orm import Mapped, mapped_column

from . import Base


class TicketCategory(enum.StrEnum):
    regular = "Дорослий"
    student = "Студент"
    child = "Дитячий"
    pilga = "Пільговий"


class TicketStatus(enum.StrEnum):
    purchased = "purchased"
    used = "used"
    refunded = "refunded"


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
        Enum(
            TicketCategory, values_callable=lambda cls: [member.value for member in cls]
        ),
        nullable=False,
    )

    price: Mapped[Decimal] = mapped_column(DECIMAL(10, 2), nullable=False)
    purchased_at: Mapped[datetime] = mapped_column(
        DateTime(), server_default=text("CURRENT_TIMESTAMP")
    )

    status: Mapped[TicketStatus] = mapped_column(
        Enum(
            TicketStatus, values_callable=lambda cls: [member.value for member in cls]
        ),
        nullable=False,
    )

    def __str__(self) -> str:
        return f"Ticket: id={self.id} exhibition_id={self.exhibition_id} issued_by={self.issued_by} category={self.category} price={self.price} purchased_at={self.purchased_at} status={self.status}"
