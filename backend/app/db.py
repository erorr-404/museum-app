import os
from collections.abc import AsyncIterator
from dataclasses import dataclass

from sqlalchemy import URL, create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker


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
    port: int = int(os.getenv("DB_PORT", "3306"))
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


def construct_url(creds: DBCredentials) -> URL:
    url = URL.create(
        drivername="mysql+asyncmy",
        username=creds.username,
        password=creds.password,
        host=creds.host,
        port=creds.port,
        database=creds.db_name,
        query={"charset": "utf8mb4"},
    )

    return url


def get_engine(creds: DBCredentials):
    engine = create_async_engine(
        construct_url(creds),
        echo=True,
        pool_pre_ping=True,
        pool_recycle=3600,
    )
    return engine


engine = get_engine(get_credentials())

AsyncSessionLocal = async_sessionmaker(
    bind=engine, class_=AsyncSession, expire_on_commit=False
)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with AsyncSessionLocal() as session:
        yield session
