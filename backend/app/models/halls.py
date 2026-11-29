from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from .files import FileRead


class HallCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    photo: FileRead | None
    name: str = Field(max_length=100)
    description: str = Field(max_length=500)
    responsible_id: NonNegativeInt | None


class HallRead(HallCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
