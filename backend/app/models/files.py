from datetime import datetime

from pydantic import BaseModel, ConfigDict, NonNegativeInt


class FileGet(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    mime: str
    url: str
    original_name: str
    size_bytes: NonNegativeInt
    uploaded_at: datetime
