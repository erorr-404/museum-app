from datetime import date
from typing import Literal, Self

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt, model_validator

from .exhibits import ExhibitRead
from .files import FileRead
from .worker_brief import WorkerBrief


class ExhibitionsCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: NonNegativeInt | None
    title: str = Field(max_length=150)
    description: str = Field(default="", max_length=500)
    start_date: date
    end_date: date
    responsible_id: NonNegativeInt | None

    @model_validator(mode="after")
    def validate_date_range(self) -> Self:
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date.")
        return self


class ExhibitionRead(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    photo: FileRead | None
    title: str = Field(max_length=150)
    description: str = Field(max_length=500)
    start_date: date
    end_date: date
    responsible_id: NonNegativeInt | None

    exhibits: list[ExhibitRead]
    responsible: WorkerBrief | None


class ExhibitionQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, min_length=1, max_length=500)
    start_date: date | None = None
    end_date: date | None = None
    responsible_id: NonNegativeInt | None = None

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: Literal["title", "start_date", "end_date", "responsible_id"] = "title"
    direction: Literal["asc", "desc"] = "asc"


class ExhibitionPage(BaseModel):
    items: list[ExhibitionRead]
    page: int
    page_size: int
    total: int
