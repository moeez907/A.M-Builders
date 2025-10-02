"""
Migration script to change email field to phone field in quote_requests table
"""

import asyncio
import os
from sqlalchemy import create_engine, text
from sqlalchemy.ext.asyncio import create_async_engine
import sys
import os

# Add parent directory to path to import database
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Use environment variable for database URL (required)
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL not set. Please configure it before running migration.")

async def migrate_quote_requests():
    """Migrate quote_requests table to change email to phone"""
    
    engine = create_async_engine(DATABASE_URL)
    
    try:
        async with engine.begin() as conn:
            # Check if phone column already exists
            result = await conn.execute(text("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = 'quote_requests' AND column_name = 'phone'
            """))
            
            phone_exists = result.fetchone() is not None
            
            if not phone_exists:
                print("Adding phone column to quote_requests table...")
                
                # Add phone column
                await conn.execute(text("""
                    ALTER TABLE quote_requests 
                    ADD COLUMN phone VARCHAR(20)
                """))
                
                # Copy email data to phone (temporary - you might want to clear this)
                await conn.execute(text("""
                    UPDATE quote_requests 
                    SET phone = 'Phone not provided'
                    WHERE phone IS NULL
                """))
                
                # Make phone column NOT NULL
                await conn.execute(text("""
                    ALTER TABLE quote_requests 
                    ALTER COLUMN phone SET NOT NULL
                """))
                
                # Drop email column
                await conn.execute(text("""
                    ALTER TABLE quote_requests 
                    DROP COLUMN email
                """))
                
                print("Migration completed successfully!")
            else:
                print("Phone column already exists. Migration already completed.")
                
    except Exception as e:
        print(f"Migration failed: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(migrate_quote_requests())