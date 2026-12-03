from datetime import datetime
from typing import Any, Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    NonNegativeInt,
    model_validator,
)

from app.config import MAX_FILE_SIZE
from app.models.accounts import AccountBrief
from app.schemas.files import File


class PublicFileBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    url: str
    uploaded_at: datetime


class FileCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    mime: str
    original_name: str
    size_bytes: int = Field(gt=0, le=MAX_FILE_SIZE)


class FileRead(FileCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    url: str
    uploaded_at: datetime
    uploaded_by: AccountBrief
    is_public: bool

    @model_validator(mode="before")
    def read_file(cls, value: Any) -> Any:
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

    @model_validator(mode="after")
    def validate_ranges(self) -> Self:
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
