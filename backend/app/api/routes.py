from fastapi import APIRouter

router = APIRouter()


@router.get("/")
def placeholder():
    return {"message": "vIbeT API - routes coming soon"}
