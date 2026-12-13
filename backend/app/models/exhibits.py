from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from .files import FileRead, PublicFileBrief
from .hall_brief import HallBrief
from .worker_brief import WorkerBrief

ExhibitCondition = Literal[
    "Потребує реставрації", "Задовільний", "Хороший", "Відмінний"
]


class ExhibitCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: NonNegativeInt | None = Field(default=None)
    name: str = Field(max_length=150)
    description: str = Field(default="", max_length=500)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt
    responsible_id: NonNegativeInt | None


class ExhibitRead(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    photo: FileRead | None
    name: str = Field(max_length=150)
    description: str = Field(max_length=500)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt
    responsible_id: NonNegativeInt | None

    responsible: WorkerBrief | None
    hall: HallBrief


class PublicExhibitBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    photo: PublicFileBrief | None
    name: str = Field(max_length=150)
    description: str = Field(max_length=500)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt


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
