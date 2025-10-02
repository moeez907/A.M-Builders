import asyncio
import os
import asyncpg
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL not set. Provide it via environment before running check_db.py")

async def setup_admin():
    try:
        # Connect to database
        conn = await asyncpg.connect(DATABASE_URL)
        
        # Check if admin table exists
        tables = await conn.fetch("""
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = 'public'
        """)
        
        print("📋 Available tables:")
        for table in tables:
            print(f"  - {table['table_name']}")
        
        # Check if admin user exists
        if any(table['table_name'] == 'admins' for table in tables):
            admin_count = await conn.fetchval("SELECT COUNT(*) FROM admins")
            print(f"👤 Admin users in database: {admin_count}")
            
            if admin_count == 0:
                # Create admin user from environment variables
                admin_username = os.getenv('ADMIN_USERNAME', 'admin')
                admin_password = os.getenv('ADMIN_PASSWORD')
                
                if not admin_password:
                    print("❌ ADMIN_PASSWORD environment variable not set!")
                    return
                    
                hashed_password = pwd_context.hash(admin_password)
                await conn.execute("""
                    INSERT INTO admins (username, password_hash) 
                    VALUES ($1, $2)
                """, admin_username, hashed_password)
                print(f"✅ Admin user created: username={admin_username}, password=[HIDDEN]")
            else:
                print("✅ Admin user already exists")
        else:
            print("❌ Admins table doesn't exist")
        
        # Show data counts
        if any(table['table_name'] == 'user_messages' for table in tables):
            message_count = await conn.fetchval("SELECT COUNT(*) FROM user_messages")
            print(f"📨 Messages: {message_count}")
        
        if any(table['table_name'] == 'quote_requests' for table in tables):
            quote_count = await conn.fetchval("SELECT COUNT(*) FROM quote_requests")
            print(f"💰 Quotes: {quote_count}")
            
        if any(table['table_name'] == 'projects' for table in tables):
            project_count = await conn.fetchval("SELECT COUNT(*) FROM projects")
            print(f"🏗️ Projects: {project_count}")
            
        if any(table['table_name'] == 'testimonials' for table in tables):
            testimonial_count = await conn.fetchval("SELECT COUNT(*) FROM testimonials")
            print(f"⭐ Testimonials: {testimonial_count}")
        
        await conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    asyncio.run(setup_admin())