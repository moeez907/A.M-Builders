from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
import os

# Support both Docker and venv execution
try:
    from database import get_db
    from schemas import TestimonialCreate, TestimonialOut
    from crud import create_testimonial, get_testimonials
except ImportError:
    from backend.database import get_db
    from backend.schemas import TestimonialCreate, TestimonialOut
    from backend.crud import create_testimonial, get_testimonials

router = APIRouter(prefix="/testimonials", tags=["testimonials"])

MEDIA_DIR = "media/testimonials"
os.makedirs(MEDIA_DIR, exist_ok=True)

@router.get("/", response_model=List[TestimonialOut])
async def list_testimonials(db: AsyncSession = Depends(get_db)):
    return await get_testimonials(db)

@router.post("/", response_model=TestimonialOut)
async def add_testimonial(
    name: str = Form(...),
    rating: int = Form(...),
    review: str = Form(...),
    file: UploadFile = File(None),
    db: AsyncSession = Depends(get_db)
):
    photo_url = None
    if file:
        ext = os.path.splitext(file.filename)[1]
        filename = f"{name}_{file.filename}"
        file_path = os.path.join(MEDIA_DIR, filename)
        with open(file_path, "wb") as f:
            f.write(await file.read())
        photo_url = f"/media/testimonials/{filename}"
    testimonial = TestimonialCreate(name=name, rating=rating, review=review, photo=photo_url)
    return await create_testimonial(db, testimonial)
