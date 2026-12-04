from datetime import date

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from app.models.accounts import AccountRead
from app.models.worker_brief import WorkerBrief

from .files import FileRead


class WorkerCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: NonNegativeInt | None
    first_name: str = Field(max_length=20)
    second_name: str = Field(max_length=20)
    fathers_name: str | None = Field(max_length=20)
    date_of_birth: date
    number: str = Field(max_length=20)
    position_id: NonNegativeInt | None


class WorkerRead(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    photo: FileRead | None
    first_name: str = Field(max_length=20)
    second_name: str = Field(max_length=20)
    fathers_name: str | None = Field(max_length=20)
    date_of_birth: date
    number: str = Field(max_length=20)
    position_id: NonNegativeInt | None
    account: AccountRead | None
