from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    __table_args__ = (
        {
            "mysql_engine": "InnoDB",
            "mysql_charset": "utf8mb4",
            "mysql_collate": "utf8mb4_0900_ai_ci",
        },
    )


# Register all mapped classes before SQLAlchemy resolves relationship targets.
from . import (  # noqa: E402,F401
    accounts,
    exhibitions,
    exhibitions_exhibits_bond,
    exhibits,
    files,
    halls,
    positions,
    sessions,
    tickets,
    workers,
)
