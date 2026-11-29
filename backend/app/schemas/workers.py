from __future__ import annotations

from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Date

from . import Base

if TYPE_CHECKING:
    from .accounts import Account
    from .exhibitions import Exhibition
    from .exhibits import Exhibit
    from .files import File
    from .halls import Hall
    from .positions import Position
    from .tickets import Ticket


class Worker(Base):
    __tablename__ = "Workers"
    __table_args__ = (
        UniqueConstraint("number", name="uq_workers_number"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id",
            name="fk_workers_photo",
            ondelete="RESTRICT",
            onupdate="RESTRICT",
        )
    )
    first_name: Mapped[str] = mapped_column(String(20), nullable=False)
    second_name: Mapped[str] = mapped_column(String(20), nullable=False)
    fathers_name: Mapped[str | None] = mapped_column(String(20), nullable=True)
    date_of_birth: Mapped[date] = mapped_column(Date(), nullable=False)
    number: Mapped[str] = mapped_column(String(20), nullable=False)
    position_id: Mapped[int | None] = mapped_column(
        ForeignKey("Positions.id", name="fk_workers_position", ondelete="SET NULL")
    )

    accounts: Mapped[list[Account]] = relationship(
        back_populates="worker", order_by="Account.id", lazy="raise", passive_deletes="all"
    )
    photo: Mapped[File | None] = relationship(lazy="raise")
    responsible_halls: Mapped[list[Hall]] = relationship(
        back_populates="responsible", lazy="raise"
    )
    responsible_exhibits: Mapped[list[Exhibit]] = relationship(
        back_populates="responsible", lazy="raise"
    )
    responsible_exhibitions: Mapped[list[Exhibition]] = relationship(
        back_populates="responsible", lazy="raise"
    )
    position: Mapped[Position | None] = relationship(
        back_populates="workers", lazy="raise"
    )
    issued_tickets: Mapped[list[Ticket]] = relationship(
        back_populates="issuer", lazy="raise", passive_deletes="all"
    )
