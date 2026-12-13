from __future__ import annotations

from typing import TYPE_CHECKING, Literal

from sqlalchemy import ForeignKey, String
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .exhibitions import Exhibition
    from .files import File
    from .halls import Hall
    from .workers import Worker

ExhibitCondition = Literal[
    "Потребує реставрації", "Задовільний", "Хороший", "Відмінний"
]


class Exhibit(Base):
    __tablename__ = "Exhibits"

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id",
            name="fk_exhibits_photo",
            ondelete="RESTRICT",
            onupdate="RESTRICT",
        ),
        nullable=True,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(
        String(500), nullable=False, default="", server_default=""
    )
    period: Mapped[str] = mapped_column(String(100), nullable=False)

    condition: Mapped[ExhibitCondition] = mapped_column(
        nullable=False,
    )

    hall_id: Mapped[int] = mapped_column(
        ForeignKey("Halls.id", name="fk_exhibits_hall", ondelete="RESTRICT"),
        nullable=False,
    )
    responsible_id: Mapped[int | None] = mapped_column(
        ForeignKey("Workers.id", name="fk_exhibits_responsible", ondelete="SET NULL"),
        nullable=True,
    )

    photo: Mapped[File | None] = relationship(lazy="raise")
    hall: Mapped[Hall] = relationship(lazy="raise", back_populates="exhibits")
    responsible: Mapped[Worker | None] = relationship(
        back_populates="responsible_exhibits", lazy="raise"
    )
    exhibitions: Mapped[list[Exhibition]] = relationship(
        back_populates="exhibits",
        secondary="Exhibition_exhibits",
        order_by="Exhibition.id",
        lazy="raise",
        viewonly=True,
    )
