from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

from .files import FileRead


class HallBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    photo: FileRead | None
    name: str = Field(max_length=100)
