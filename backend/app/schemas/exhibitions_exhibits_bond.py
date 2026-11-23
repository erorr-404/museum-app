from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from . import Base


class ExhibitionToExhibitBond(Base):
    __tablename__ = "Exhibition_exhibits"

    exhibit_id: Mapped[int] = mapped_column(
        ForeignKey(
            "Exhibits.id", name="fk_exhibition_exhibits_exhibit", ondelete="CASCADE"
        ),
        primary_key=True,
        nullable=False,
    )
    exhibition_id: Mapped[int] = mapped_column(
        ForeignKey(
            "Exhibitions.id", name="fk_exhibition_exhibits_exhibition", ondelete="CASCADE"
        ),
        primary_key=True,
        nullable=False,
    )
