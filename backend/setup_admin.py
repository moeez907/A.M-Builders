"""
Script to create admin user and check database connection
"""
import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from database import get_db, engine
from models import Admin  
from auth import get_password_hash, get_admin_by_username

async def create_default_admin():
    """Create default admin user"""
    
    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as db:
        try:
            # Check if admin already exists
            existing_admin = await get_admin_by_username(db, "admin")
            
            if existing_admin:
                print("✅ Admin user already exists!")
                print(f"Username: {existing_admin.username}")
                return existing_admin
            
            # Create new admin - Use environment variables
            print("🔨 Creating new admin user...")
            admin_username = os.getenv('ADMIN_USERNAME', 'admin')
            admin_password = os.getenv('ADMIN_PASSWORD')
            
            if not admin_password:
                print("❌ ADMIN_PASSWORD environment variable not set!")
                print("Set ADMIN_PASSWORD environment variable and try again.")
                return None
                
            admin_data = {
                "username": admin_username,
                "password": admin_password
            }
            
            # Hash the password
            hashed_password = get_password_hash(admin_data["password"])
            
            # Create admin object
            new_admin = Admin(
                username=admin_data["username"],
                password_hash=hashed_password
            )
            
            db.add(new_admin)
            await db.commit()
            await db.refresh(new_admin)
            
            print("✅ Admin user created successfully!")
            print(f"Username: {admin_username}")
            print("Password: [HIDDEN FOR SECURITY]")
            
            return new_admin
            
        except Exception as e:
            print(f"❌ Error creating admin: {e}")
            await db.rollback()
            return None

async def test_database_connection():
    """Test database connection and show table data"""
    
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as db:
        try:
            # Test connection
            await db.execute("SELECT 1")
            print("✅ Database connection successful!")
            
            # Count records in each table
            from sqlalchemy import text
            
            tables = ['admins', 'user_messages', 'quote_requests', 'projects', 'testimonials']
            
            for table in tables:
                try:
                    result = await db.execute(text(f"SELECT COUNT(*) FROM {table}"))
                    count = result.scalar()
                    print(f"📊 {table}: {count} records")
                except Exception as e:
                    print(f"❌ Error counting {table}: {e}")
            
        except Exception as e:
            print(f"❌ Database connection failed: {e}")

if __name__ == "__main__":
    print("🚀 Starting admin setup and database check...")
    asyncio.run(create_default_admin())
    asyncio.run(test_database_connection())