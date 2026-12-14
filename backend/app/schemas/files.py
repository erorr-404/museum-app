from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, false, text
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.config import MAX_ORIGINAL_FILENAME_LENGTH

from . import Base

if TYPE_CHECKING:
    from .accounts import Account


class File(Base):
    __tablename__ = "Files"
    __table_args__ = (
        CheckConstraint("size_bytes > 0", name="chk_files_size_positive"),
        CheckConstraint("is_public IN (0, 1)", name="chk_files_is_public"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, nullable=False
    )
    mime: Mapped[str] = mapped_column(
        String(24, collation="utf8mb4_0900_bin"), nullable=False
    )
    file_path: Mapped[str] = mapped_column(String(100), nullable=False)
    original_name: Mapped[str] = mapped_column(
        String(MAX_ORIGINAL_FILENAME_LENGTH), nullable=False
    )
    size_bytes: Mapped[int] = mapped_column(nullable=False)
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, server_default=text("CURRENT_TIMESTAMP")
    )
    # я так подумав, і зрозумів, шо дозволяти користувачам анонімно завантажувати файли це якось не дуже безпечно
    # тому додав це поле
    uploaded_by: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("Accounts.id", name="fk_files_uploaded_by", ondelete="RESTRICT"),
    )
    # ну і всі файли робити публічними теж так собі
    # тому я додав ше одне поле
    is_public: Mapped[bool] = mapped_column(server_default=false())
    # все-таки на кібербезпеці вчусь

    hash: Mapped[str | None] = mapped_column(String(255), nullable=True)

    uploader: Mapped[Account] = relationship(back_populates="files", lazy="raise")
