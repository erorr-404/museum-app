import os
import socket
from typing import Literal

# ? === LOGGING ===


def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Connects to a public DNS IP without actually sending data
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
    except Exception:  # noqa: BLE001
        local_ip = "127.0.0.1"
    finally:
        s.close()
    return local_ip


LOG_SQL_STATEMENTS: bool = False

# ? === NETWORKING ===


ALLOWED_ORIGINS = {
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://192.168.0.208:8080",
    f"http://{get_local_ip()}:8080",
}

SESSION_COOKIE_NAME = "museum_session"
SESSION_COOKIE_PATH = "/api"

# ? === TICKETS ===

TICKET_PRICES: dict[Literal["Дорослий", "Студент", "Дитячий", "Пільговий"], float] = {
    "Дорослий": 100.0,
    "Студент": 50.0,
    "Дитячий": 30.0,
    "Пільговий": 0.0,
}

# ? === FILES ===

MAX_FILE_SIZE = 8 * 1024 * 1024
MAX_ORIGINAL_FILENAME_LENGTH = 50

PHOTO_FORMATS = {
    "JPEG": (".jpg", "image/jpeg"),
    "PNG": (".png", "image/png"),
    "WEBP": (".webp", "image/webp"),
}
MAX_DIMENSION = 4096

UPLOAD_DIR = os.getenv("UPLOAD_DIR", None)

if UPLOAD_DIR is None:
    raise ValueError("UPLOAD_DIR is None.")
