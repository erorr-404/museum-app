from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, text
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column

from . import Base


class Files(Base):
    __tablename__ = "Files"
    __table_args__ = (
        CheckConstraint("size_bytes > 0", name="chk_files_size_positive"),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, nullable=False
    )
    mime: Mapped[str] = mapped_column(
        String(24, collation="utf8mb4_0900_bin"), nullable=False
    )
    file_path: Mapped[str] = mapped_column(String(100), nullable=False)
    original_name: Mapped[str] = mapped_column(String(50), nullable=False)
    size_bytes: Mapped[int] = mapped_column(nullable=False)
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, server_default=text("CURRENT_TIMESTAMP")
    )
