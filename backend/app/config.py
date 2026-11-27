from typing import Literal

ALLOWED_ORIGINS = {"http://localhost:8080", "http://127.0.0.1:8080"}

SESSION_COOKIE_NAME = "museum_session"
SESSION_COOKIE_PATH = "/api"

TICKET_PRICES: dict[Literal["Дорослий", "Студент", "Дитячий", "Пільговий"], float] = {
    "Дорослий": 100.0,
    "Студент": 50.0,
    "Дитячий": 30.0,
    "Пільговий": 0.0,
}
