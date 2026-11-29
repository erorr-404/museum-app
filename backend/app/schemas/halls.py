from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .exhibits import Exhibit
    from .files import File
    from .workers import Worker


class Hall(Base):
    __tablename__ = "Halls"
    __table_args__ = (
        UniqueConstraint("name", name="uq_halls_name"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id", name="fk_halls_photo", ondelete="RESTRICT", onupdate="RESTRICT"
        ),
        nullable=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(String(500), nullable=False)
    responsible_id: Mapped[int | None] = mapped_column(
        ForeignKey("Workers.id", name="fk_halls_responsible", ondelete="SET NULL"),
        nullable=True,
    )

    exhibits: Mapped[list[Exhibit]] = relationship(back_populates="hall", lazy="raise")
    responsible: Mapped[Worker | None] = relationship(
        back_populates="responsible_halls", lazy="raise"
    )
    photo: Mapped[File | None] = relationship(lazy="raise")
