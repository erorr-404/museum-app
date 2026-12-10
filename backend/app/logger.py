import logging
import logging.config
import os


def setup_logging() -> None:
    log_level = os.getenv("LOG_LEVEL", "INFO").upper()

    config = {
        "version": 1,
        "disable_existing_loggers": False,
        "formatters": {
            "standard": {
                "format": ("%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"),
                "datefmt": "%Y-%m-%d %H:%M:%S",
            },
        },
        "handlers": {
            "console": {
                "class": "logging.StreamHandler",
                "level": log_level,
                "formatter": "standard",
                "stream": "ext://sys.stdout",
            },
        },
        "root": {
            "level": log_level,
            "handlers": ["console"],
        },
        "loggers": {
            # Логи Uvicorn
            "uvicorn": {
                "level": log_level,
                "propagate": True,
            },
            "uvicorn.error": {
                "level": log_level,
                "propagate": True,
            },
            "uvicorn.access": {
                "level": "WARNING",
                "propagate": True,
            },
            # SQLAlchemy
            "sqlalchemy.engine": {
                "level": "WARNING",
                "propagate": True,
            },
            "sqlalchemy.pool": {
                "level": "WARNING",
                "propagate": True,
            },
        },
    }

    logging.config.dictConfig(config)
