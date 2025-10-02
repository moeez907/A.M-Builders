import os
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

"""Database configuration.

Security Hardening Changes:
 - Removed all hardcoded fallback credentials.
 - Require DATABASE_URL to be explicitly provided via environment.
 - Optional SQL echo controlled by SQLALCHEMY_ECHO env var (set to 'true' to enable).
"""

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL environment variable is required but not set. "
        "Define it in your environment or in a .env file (see .env.example)."
    )

echo_flag = os.getenv("SQLALCHEMY_ECHO", "false").lower() == "true"
engine = create_async_engine(DATABASE_URL, echo=echo_flag, future=True)
SessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
Base = declarative_base()

async def get_db():
    async with SessionLocal() as session:
        yield session
