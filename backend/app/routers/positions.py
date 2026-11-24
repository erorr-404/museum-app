from fastapi import APIRouter, HTTPException

from ..models.positions import PositionCreate

router = APIRouter(
    prefix="/api/positions",
    tags=["positions"],
    responses={404: {"description": "Not found"}},
)


@router.get("/")
async def get_all_positions():
    return HTTPException(501, "Not implemented.")


@router.get("/{id}")
async def get_position(id: int):
    return HTTPException(501, "Not implemented.")


@router.post("/")
async def create_position(payload: PositionCreate):
    return HTTPException(501, "Not implemented.")
