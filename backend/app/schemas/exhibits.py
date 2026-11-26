import enum

from sqlalchemy import Enum, ForeignKey, String
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column

from . import Base


class ExhibitCondition(enum.StrEnum):
    needs_care = "Потребує реставрації"
    satisfactory = "Задовільний"
    good = "Хороший"
    perfect = "Відмінний"


class Exhibit(Base):
    __tablename__ = "Exhibits"

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    photo: Mapped[int | None] = mapped_column(
        ForeignKey(
            "Files.id", name="fk_exhibits_photo", ondelete="RESTRICT", onupdate="RESTRICT"
        ),
        nullable=True,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    period: Mapped[str] = mapped_column(String(100), nullable=False)

    condition: Mapped[ExhibitCondition] = mapped_column(
        Enum(
            ExhibitCondition,
            values_callable=lambda cls: [member.value for member in cls],
        ),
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
