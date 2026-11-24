from datetime import date

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from . import PhotoURL


class ExhibitionsCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: PhotoURL
    title: str = Field(max_length=150)
    start_date: date
    end_date: date
    responsible_id: NonNegativeInt | None


class ExhibitionRead(ExhibitionsCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
