from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

# Support both Docker and venv execution
try:
    from database import get_db
    from schemas import UserMessageCreate, UserMessageOut, QuoteRequestCreate, QuoteRequestOut
    from crud import create_user_message, get_user_messages, create_quote_request, get_quote_requests
    from auth import get_current_admin
    from models import Admin
except ImportError:
    from backend.database import get_db
    from backend.schemas import UserMessageCreate, UserMessageOut, QuoteRequestCreate, QuoteRequestOut
    from backend.crud import create_user_message, get_user_messages, create_quote_request, get_quote_requests
    from backend.auth import get_current_admin
    from backend.models import Admin

router = APIRouter(prefix="/messages", tags=["messages"])

@router.post("/contact", response_model=UserMessageOut)
async def submit_contact(message: UserMessageCreate, db: AsyncSession = Depends(get_db)):
    return await create_user_message(db, message)

@router.get("/contact", response_model=List[UserMessageOut])
async def list_contacts(db: AsyncSession = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    return await get_user_messages(db)

@router.post("/quote", response_model=QuoteRequestOut)
async def submit_quote(quote: QuoteRequestCreate, db: AsyncSession = Depends(get_db)):
    return await create_quote_request(db, quote)

@router.get("/quote", response_model=List[QuoteRequestOut])
async def list_quotes(db: AsyncSession = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    return await get_quote_requests(db)
