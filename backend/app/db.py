from dataclasses import dataclass
from typing import Literal

from sqlalchemy.orm import *
from sqlalchemy import ForeignKey, String, create_engine
import os


@dataclass
class DBCredentials:
    username: str
    password: str
    db_name: str
    host: str = "127.0.0.1"
    port: int = 3306


class CredentialsException(Exception):
    pass


def get_credentials() -> DBCredentials:
    host: str = os.getenv("DB_HOST", "127.0.0.1")
    port: int = int(os.getenv("DB_PORT", 3306))
    db_name: str | None = os.getenv("DB_NAME", None)
    username: str | None = os.getenv("DB_USER", None)
    password: str | None = os.getenv("DB_PASSWORD", None)

    if not password:
        raise CredentialsException("DB_PASSWORD must be specified.")

    if not username:
        raise CredentialsException("DB_USER must be specified.")

    if not db_name:
        raise CredentialsException("DB_NAME must be specified.")

    return DBCredentials(username, password, db_name, host, port)


def get_engine(creds: DBCredentials):
    engine = create_engine(f"mysql+pymysql://{creds.username}:{creds.password}@{creds.host}:{creds.port}/{creds.db_name}?charset=utf8mb4", echo=True, pool_pre_ping=True, pool_recycle=3600)
    return engine

class Base(DeclarativeBase):
    pass


class Files(Base):
    __tablename__ = "Files"

    id: Mapped[int] = mapped_column(primary_key=True)
    mime: Mapped[str] = mapped_column(String(24), nullable=False)
    file_path: Mapped[str] = mapped_column(String(100), nullable=False)
    original_name: Mapped[str] = mapped_column(String(50), nullable=False)
    size_bytes: Mapped[int] = mapped_column(nullable=False) # TODO: fix
    uploaded_at: Mapped[str] = mapped_column(nullable=False) # TODO: fix


class Position(Base):
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)