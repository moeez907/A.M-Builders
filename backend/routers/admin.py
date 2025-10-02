# Admin Authentication Router
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

# Docker container execution with relative imports
from auth import authenticate_admin, create_access_token, get_current_admin
from models import Admin
from database import get_db
from schemas import AdminCreate, AdminOut
from crud import create_admin

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    admin = await authenticate_admin(db, form_data.username, form_data.password)
    if not admin:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    access_token = create_access_token({"sub": admin.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=AdminOut)
async def register(admin: AdminCreate, db: AsyncSession = Depends(get_db)):
    return await create_admin(db, admin.username, admin.password)
