from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from .files import FileRead, PublicFileBrief

ExhibitCondition = Literal[
    "Потребує реставрації", "Задовільний", "Хороший", "Відмінний"
]


class ExhibitCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: FileRead | None
    name: str = Field(max_length=150)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt
    responsible_id: NonNegativeInt | None


class ExhibitRead(ExhibitCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt


class PublicExhibitBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    photo: PublicFileBrief | None
    name: str = Field(max_length=150)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt


class ExhibitQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=1, max_length=150)
    period: str | None = Field(default=None, min_length=1, max_length=100)
    condition: ExhibitCondition | None = Field(default=None)
    hall_id: NonNegativeInt | None = Field(default=None)
    responsible_id: NonNegativeInt | None = Field(default=None)

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: Literal["name", "period", "condition", "hall_id"] = "name"
    direction: Literal["asc", "desc"] = "asc"


class ExhibitPage(BaseModel):
    items: list[ExhibitRead]
    page: int
    page_size: int
    total: int


class PublicExhibitPage(BaseModel):
    model_config = ConfigDict(extra="forbid")
    items: list[PublicExhibitBrief]
    page: int
    page_size: int
    total: int
