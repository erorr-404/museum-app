from pydantic import (
    AliasChoices,
    BaseModel,
    ConfigDict,
    Field,
    NonNegativeInt,
    field_validator,
)

from app.models.positions import PositionRead


class WorkerBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    position: PositionRead | None
    photo_url: str | None = Field(
        validation_alias=AliasChoices("photo_url", "photo_id")
    )
    first_name: str = Field(max_length=20)
    second_name: str = Field(max_length=20)
    fathers_name: str | None = Field(default=None, max_length=20)

    @field_validator("photo_url", mode="before")
    @classmethod
    def read_photo_url(cls, value: str | int | None) -> str | None:
        if isinstance(value, int):
            return f"/api/files/{value}"
        return value
