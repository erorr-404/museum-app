from datetime import UTC, datetime
from typing import Any, Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    NonNegativeInt,
    field_serializer,
    field_validator,
    model_validator,
)

from app.config import MAX_FILE_SIZE
from app.models.accounts import AccountBrief
from app.schemas.files import File


def normalize_utc_datetime(value: datetime | str) -> datetime:
    """Нормалізує датачас, бо фронтенд очікує трохи інший формат."""
    if isinstance(value, str):
        value = datetime.fromisoformat(value.replace("Z", "+00:00"))  # noqa: FURB162
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def serialize_utc_datetime(value: datetime) -> str:
    """Серіалізує датачас, перед тим нормалізувавши його для фронтенду."""
    return normalize_utc_datetime(value).isoformat().replace("+00:00", "Z")


class PublicFileBrief(BaseModel):
    """Обрізана модель файлу, яка має використовуватись у публічних маршрутах."""

    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    url: str
    uploaded_at: AwareDatetime

    # Нормалізує датачас для фронтенду
    @field_validator("uploaded_at", mode="before")
    @classmethod
    def normalize_uploaded_at(cls, value: datetime | str) -> datetime:
        """Нормалізує датачас для фронтенду"""
        return normalize_utc_datetime(value)

    # Серіалізує датачас у правильному форматі для фронтенду
    @field_serializer("uploaded_at")
    def serialize_uploaded_at(self, value: datetime) -> str:
        """Серіалізує датачас у правильному форматі для фронтенду"""
        return serialize_utc_datetime(value)

    # Якщо файл передається як File, то його треба перетворити на нормальний формат
    @model_validator(mode="before")
    @classmethod
    def read_file(cls, value: Any) -> Any:
        if isinstance(value, File):
            return {
                "id": value.id,
                "url": f"/api/files/{value.id}",
                "uploaded_at": value.uploaded_at,
            }
        return value


class FileCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    mime: str
    original_name: str
    size_bytes: int = Field(gt=0, le=MAX_FILE_SIZE)


class FileRead(FileCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    url: str
    uploaded_at: AwareDatetime
    uploaded_by: AccountBrief
    is_public: bool

    # Нормалізує датачас для фронтенду
    @field_validator("uploaded_at", mode="before")
    @classmethod
    def normalize_uploaded_at(cls, value: datetime | str) -> datetime:
        """Нормалізує датачас для фронтенду"""
        return normalize_utc_datetime(value)

    # Серіалізує датачас у правильному форматі для фронтенду
    @field_serializer("uploaded_at")
    def serialize_uploaded_at(self, value: datetime) -> str:
        """Серіалізує датачас у правильному форматі для фронтенду"""
        return serialize_utc_datetime(value)

    # Якщо файл переданий як File, то його треба вручну перетворити.
    @model_validator(mode="before")
    def read_file(cls, value: Any) -> Any:
        """Якщо файл переданий як File, то його треба вручну перетворити."""
        if isinstance(value, File):
            return {
                "id": value.id,
                "url": f"/api/files/{value.id}",
                "mime": value.mime,
                "original_name": value.original_name,
                "size_bytes": value.size_bytes,
                "uploaded_at": value.uploaded_at,
                "uploaded_by": value.uploader,
                "is_public": value.is_public,
            }
        return value


class FileVisibilityUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    is_public: bool


class FileQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    mime: list[str] = Field(default_factory=list)
    uploaded_by: list[NonNegativeInt] = Field(default_factory=list)

    original_name: str | None = None
    is_public: bool | None = None

    size_bytes_min: NonNegativeInt | None = None
    size_bytes_max: NonNegativeInt | None = None

    uploaded_at_min: AwareDatetime | None = None
    uploaded_at_max: AwareDatetime | None = None

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: Literal["id", "name", "size", "uploaded_at"] = "uploaded_at"
    direction: Literal["asc", "desc"] = "desc"

    # Перевіряє діапазон дат та розміру
    @model_validator(mode="after")
    def validate_ranges(self) -> Self:
        """Перевіряє діапазон дат та розміру."""
        if (
            self.size_bytes_min is not None
            and self.size_bytes_max is not None
            and self.size_bytes_min > self.size_bytes_max
        ):
            raise ValueError("size_bytes_min must be less than size_bytes_max.")

        if (
            self.uploaded_at_min is not None
            and self.uploaded_at_max is not None
            and self.uploaded_at_min > self.uploaded_at_max
        ):
            raise ValueError("uploaded_at_min must be less than uploaded_at_max.")

        return self


class FilesPage(BaseModel):
    items: list[FileRead]
    page: int
    page_size: int
    total: int
