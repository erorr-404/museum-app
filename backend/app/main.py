from fastapi import FastAPI

from app.routers import auth, exhibitions, files, halls, positions, ticket, workers

app = FastAPI(title="Museum API", docs_url="/api/docs", openapi_url="/api/openapi.json")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(exhibitions.router)
app.include_router(auth.router)
app.include_router(positions.router)
app.include_router(halls.router)
app.include_router(workers.router)
app.include_router(ticket.router)
app.include_router(files.router)
