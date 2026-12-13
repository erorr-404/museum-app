from __future__ import annotations

from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, Date, ForeignKey, String
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .exhibits import Exhibit
    from .files import File
    from .tickets import Ticket
    from .workers import Worker


class Exhibition(Base):
    __tablename__ = "Exhibitions"
    __table_args__ = (
        CheckConstraint("end_date >= start_date", name="chk_exhibitions_date_range"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id",
            name="fk_exhibitions_photo",
            ondelete="RESTRICT",
            onupdate="RESTRICT",
        ),
        nullable=True,
    )
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(
        String(500), nullable=False, default="", server_default=""
    )
    start_date: Mapped[date] = mapped_column(Date(), nullable=False)
    end_date: Mapped[date] = mapped_column(Date(), nullable=False)
    responsible_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Workers.id", name="fk_exhibitions_responsible", ondelete="SET NULL"
        ),
        nullable=True,
    )

    exhibits: Mapped[list[Exhibit]] = relationship(
        back_populates="exhibitions",
        secondary="Exhibition_exhibits",
        order_by="Exhibit.id",
        lazy="raise",
        viewonly=True,
    )
    photo: Mapped[File | None] = relationship(lazy="raise")
    responsible: Mapped[Worker | None] = relationship(
        back_populates="responsible_exhibitions", lazy="raise"
    )
    tickets: Mapped[list[Ticket]] = relationship(
        back_populates="exhibition", lazy="raise", passive_deletes="all"
    )
