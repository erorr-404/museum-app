from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/api/exhibitions",
    tags=["exhibitions"],
    responses={404: {"description": "Not found"}},
)


@router.get("/")
async def get_exhibitions():
    return HTTPException(501, "Not implemented.")


@router.post("/")
async def create_exhibition():
    # TODO: check can_manage_exhibitions permission
    return HTTPException(501, "Not implemented.")


@router.get("/{id}")
async def get_exhibition_by_id(id: int):
    return HTTPException(501, "Not implemented.")


@router.put("/{id}")
async def edit_exhibition(id: int):
    # TODO: check can_manage_exhibitions permission
    return HTTPException(501, "Not implemented.")


@router.put("/{exhibition_id}/exhibits/{exhibit_id}")
async def add_exhibit_to_exhibition(exhibition_id: int, exhibit_id: int):
    # TODO: check can_manage_exhibitions permission
    return HTTPException(501, "Not implemented.")


@router.delete("/{exhibition_id}/exhibits/{exhibit_id}")
async def remove_exhibit_from_exhibition(exhibition_id: int, exhibit_id: int):
    # TODO: check can_manage_exhibitions permission
    return HTTPException(501, "Not implemented.")
