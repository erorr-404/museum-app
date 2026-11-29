from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    String,
    UniqueConstraint,
    text,
)
from sqlalchemy.dialects.mysql import INTEGER, VARCHAR
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .files import File
    from .sessions import Session
    from .workers import Worker


class Account(Base):
    __tablename__ = "Accounts"
    __table_args__ = (
        UniqueConstraint("login", name="uq_accounts_login"),
        CheckConstraint("is_active IN (0, 1)", name="chk_is_active"),
        CheckConstraint(
            "can_manage_workers IN (0, 1) "
            "AND can_manage_positions IN (0, 1) "
            "AND can_manage_accounts IN (0, 1) "
            "AND can_manage_halls IN (0, 1) "
            "AND can_manage_exhibits IN (0, 1) "
            "AND can_manage_exhibitions IN (0, 1) "
            "AND can_manage_tickets IN (0, 1) "
            "AND can_manage_files IN (0, 1)",
            name="chk_accounts_permissions",
        ),
        *Base.__table_args__,
    )

    id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True), primary_key=True, autoincrement=True
    )
    login: Mapped[str] = mapped_column(String(32), nullable=False)
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("TRUE")
    )
    password_hash: Mapped[str | None] = mapped_column(
        VARCHAR(255, charset="ascii", collation="ascii_bin"), nullable=True
    )
    worker_id: Mapped[int] = mapped_column(
        ForeignKey("Workers.id", name="fk_accounts_worker", ondelete="RESTRICT"),
        nullable=False,
    )
    can_manage_workers: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_positions: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_accounts: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_halls: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_exhibits: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_exhibitions: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_tickets: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )
    can_manage_files: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("FALSE")
    )

    files: Mapped[list[File]] = relationship(back_populates="uploader", lazy="raise")
    sessions: Mapped[list[Session]] = relationship(
        back_populates="account", lazy="raise", passive_deletes="all"
    )
    worker: Mapped[Worker] = relationship(back_populates="accounts", lazy="raise")
