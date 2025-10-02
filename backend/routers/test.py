from fastapi import APIRouter, Depends

# Support both Docker and venv execution
try:
    from auth import get_current_admin
    from models import Admin
except ImportError:
    from backend.auth import get_current_admin
    from backend.models import Admin

router = APIRouter(prefix="/test", tags=["test"])

@router.get("/auth")
async def test_auth(admin: Admin = Depends(get_current_admin)):
    return {"message": "Authentication successful", "admin": admin.username}

@router.get("/public")
async def test_public():
    return {"message": "Public endpoint works"}