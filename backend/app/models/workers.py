from datetime import date

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from app.models.positions import PositionRead

from .files import PublicFileBrief


class WorkerAccountRead(BaseModel):
    """Account summary included with a worker, without repeating the worker."""

    model_config = ConfigDict(from_attributes=True)

    id: NonNegativeInt
    login: str
    is_active: bool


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
    first_name: str = Field(max_length=20)
    second_name: str = Field(max_length=20)
    fathers_name: str | None = Field(max_length=20)
    date_of_birth: date
    number: str = Field(max_length=20)
    position_id: NonNegativeInt | None

    photo: PublicFileBrief | None
    account: WorkerAccountRead | None
    position: PositionRead | None
    # TODO: add responsible exhibits, exhibitions and halls
