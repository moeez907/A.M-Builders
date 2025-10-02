from database import engine, Base
from models import FAQ
import os
from sqlalchemy import create_engine
from dotenv import load_dotenv

load_dotenv()

# Use sync SQLAlchemy engine for table creation
DATABASE_URL = os.getenv("DATABASE_URL").replace("+asyncpg", "")
sync_engine = create_engine(DATABASE_URL, echo=True, future=True)

if __name__ == "__main__":
    Base.metadata.create_all(bind=sync_engine)
    print("FAQ table created.")
