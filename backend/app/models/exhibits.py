from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from . import PhotoURL

ExhibitCondition = Literal[
    "Потребує реставрації", "Задовільний", "Хороший", "Відмінний"
]


class ExhibitCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: PhotoURL
    name: str = Field(max_length=150)
    period: str = Field(max_length=100)
    condition: ExhibitCondition
    hall_id: NonNegativeInt
    responsible_id: NonNegativeInt | None


class ExhibitRead(ExhibitCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
