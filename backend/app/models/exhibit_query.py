from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

ExhibitCondition = Literal[
    "Потребує реставрації", "Задовільний", "Хороший", "Відмінний"
]


# ExhibitQuery винесений в окремий файл, бо був конфлікт імпортів
class ExhibitQuery(BaseModel):
    """Модель запиту для пошуку експонатів."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, min_length=1, max_length=500)
    period: str | None = Field(default=None, min_length=1, max_length=100)
    condition: ExhibitCondition | None = None
    hall_id: NonNegativeInt | None = None
    responsible_id: NonNegativeInt | None = None

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: Literal["name", "period", "condition", "hall_id"] = "name"
    direction: Literal["asc", "desc"] = "asc"
