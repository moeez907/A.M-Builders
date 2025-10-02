from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

# Support both Docker and venv execution
try:
    from database import get_db
    import crud, schemas
    from auth import get_current_admin
except ImportError:
    from backend.database import get_db
    from backend import crud, schemas
    from backend.auth import get_current_admin

router = APIRouter(prefix="/faqs", tags=["faqs"])

@router.get("/", response_model=List[schemas.FAQOut])
async def list_faqs(db: AsyncSession = Depends(get_db)):
    return await crud.get_faqs(db)

@router.post("/", response_model=schemas.FAQOut, status_code=status.HTTP_201_CREATED)
async def add_faq(faq: schemas.FAQCreate, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    return await crud.create_faq(db, faq)

@router.put("/{faq_id}", response_model=schemas.FAQOut)
async def update_faq(faq_id: int, faq: schemas.FAQCreate, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    updated_faq = await crud.update_faq(db, faq_id, faq)
    if not updated_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return updated_faq

@router.delete("/{faq_id}")
async def delete_faq(faq_id: int, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    deleted = await crud.delete_faq(db, faq_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return {"message": "FAQ deleted successfully"}
