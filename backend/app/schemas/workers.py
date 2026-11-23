from datetime import date

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import Date

from . import Base


class Worker(Base):
    __tablename__ = "Workers"
    __table_args__ = (
        UniqueConstraint("number", name="uq_workers_number"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id", name="fk_workers_photo", ondelete="RESTRICT", onupdate="RESTRICT"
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
