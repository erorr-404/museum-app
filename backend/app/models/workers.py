from datetime import date

from pydantic import BaseModel, ConfigDict, NonNegativeInt

from . import PhotoURL


class WorkerCreate(BaseModel):
    photo: PhotoURL
    first_name: str
    second_name: str
    fathers_name: set | None
    date_of_birth: date
    number: str
    position_id: NonNegativeInt | None


class WorkerRead(WorkerCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt


# TODO: implement WorkerRemove
