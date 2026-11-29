from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index
from sqlalchemy.dialects.mysql import BINARY, DATETIME
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

if TYPE_CHECKING:
    from .accounts import Account


class Session(Base):
    __tablename__ = "Sessions"
    __table_args__ = (
        Index("ix_sessions_expiry", "expires_at"),
        {"mysql_engine": "InnoDB"},
    )

    token_hash: Mapped[bytes] = mapped_column(BINARY(32), primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("Accounts.id", name="fk_sessions_account", ondelete="CASCADE"),
        nullable=False,
    )
    expires_at: Mapped[datetime] = mapped_column(DATETIME(fsp=6), nullable=False)

    account: Mapped[Account] = relationship(back_populates="sessions", lazy="raise")
