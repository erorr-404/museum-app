from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

PositionTitle = Annotated[str, Field(max_length=40)]


class PositionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: PositionTitle


class PositionRead(PositionCreate):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
