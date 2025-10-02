"""
Add location fields to user_messages table
"""
import asyncio
from sqlalchemy import text
from backend.database import engine

async def add_location_fields():
    """Add location fields to user_messages table"""
    try:
        async with engine.begin() as conn:
            # Add location_name column
            await conn.execute(text("""
                ALTER TABLE user_messages 
                ADD COLUMN IF NOT EXISTS location_name VARCHAR(200)
            """))
            
            # Add location_latitude column
            await conn.execute(text("""
                ALTER TABLE user_messages 
                ADD COLUMN IF NOT EXISTS location_latitude FLOAT
            """))
            
            # Add location_longitude column
            await conn.execute(text("""
                ALTER TABLE user_messages 
                ADD COLUMN IF NOT EXISTS location_longitude FLOAT
            """))
            
            print("✅ Successfully added location fields to user_messages table")
            
    except Exception as e:
        print(f"❌ Error adding location fields: {e}")

if __name__ == "__main__":
    asyncio.run(add_location_fields())