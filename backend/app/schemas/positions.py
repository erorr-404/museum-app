from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import String, UniqueConstraint
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .workers import Worker


class Position(Base):
    __tablename__ = "Positions"
    __table_args__ = (
        UniqueConstraint("title", name="uq_positions_title"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    title: Mapped[str] = mapped_column(String(40), nullable=False)

    workers: Mapped[list[Worker]] = relationship(back_populates="position", lazy="raise")
