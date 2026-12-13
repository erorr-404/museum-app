import logging

from fastapi import FastAPI

from app.logger import setup_logging
from app.routers import (
    accounts,
    auth,
    exhibitions,
    exhibits,
    files,
    halls,
    helpers,
    positions,
    public,
    statistics,
    ticket,
    workers,
)

setup_logging()

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Museum API",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    responses=helpers.DEFAULT_RESPONSES,
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(exhibitions.router)
app.include_router(auth.router)
app.include_router(exhibits.router)
app.include_router(accounts.router)
app.include_router(positions.router)
app.include_router(halls.router)
app.include_router(workers.router)
app.include_router(ticket.router)
app.include_router(files.router)
app.include_router(public.router)
app.include_router(statistics.router)
