from datetime import date

from sqlalchemy import CheckConstraint, Date, ForeignKey, String
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column

from . import Base


class Exhibition(Base):
    __tablename__ = "Exhibitions"
    __table_args__ = (
        CheckConstraint("end_date >= start_date", name="chk_exhibitions_date_range"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id",
            name="fk_exhibitions_photo",
            ondelete="RESTRICT",
            onupdate="RESTRICT",
        ),
        nullable=True,
    )
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    start_date: Mapped[date] = mapped_column(Date(), nullable=False)
    end_date: Mapped[date] = mapped_column(Date(), nullable=False)
    responsible_id: Mapped[int | None] = mapped_column(
        ForeignKey("Workers.id", name="fk_exhibitions_responsible", ondelete="SET NULL"),
        nullable=True,
    )
