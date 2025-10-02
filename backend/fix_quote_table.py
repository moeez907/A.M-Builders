import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, String, DateTime, func, text
from dotenv import load_dotenv

load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

engine = create_async_engine(DATABASE_URL, echo=True)
Base = declarative_base()

class QuoteRequest(Base):
    __tablename__ = "quote_requests"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    service_type = Column(String(100), nullable=False)
    area = Column(String(50))
    budget = Column(String(50))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

async def fix_quote_table():
    print("🔧 Fixing quote_requests table...")
    async with engine.begin() as conn:
        # Drop and recreate the table to ensure correct schema
        await conn.execute(text("DROP TABLE IF EXISTS quote_requests CASCADE;"))
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Quote table fixed successfully!")

if __name__ == '__main__':
    asyncio.run(fix_quote_table())