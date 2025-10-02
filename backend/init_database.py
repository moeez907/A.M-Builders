#!/usr/bin/env python3
"""
Database Initialization Script
Creates all tables and sample data for AM Builders
"""

import asyncio
import os
import sys
from sqlalchemy import text

# Support both Docker and venv execution
try:
    from database import engine, Base, get_db
    from models import *
    from chat_models import *
    from crud import create_admin
    from auth import get_password_hash
except ImportError:
    from backend.database import engine, Base, get_db
    from backend.models import *
    from backend.chat_models import *
    from backend.crud import create_admin
    from backend.auth import get_password_hash

async def create_tables():
    """Create all database tables"""
    print("🗃️ Creating database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created successfully!")

async def create_sample_data():
    """Create sample data for the application"""
    print("📋 Creating sample data...")
    
    async for db in get_db():
        try:
            # Create admin user
            admin_username = os.getenv('ADMIN_USERNAME')
            admin_password = os.getenv('ADMIN_PASSWORD')
            if not admin_username or not admin_password:
                print("[init] Skipping admin creation; ADMIN_USERNAME or ADMIN_PASSWORD not set.")
            else:
            
            # Check if admin exists
                existing_admin = await db.execute(
                    text("SELECT id FROM admins WHERE username = :username"), 
                    {"username": admin_username}
                )
            
                if not existing_admin.first():
                    await create_admin(db, admin_username, admin_password)
                    print(f"✅ Admin user created: {admin_username}")
                else:
                    print(f"ℹ️  Admin user already exists: {admin_username}")
            
            # Create sample services
            services_data = [
                {
                    "title": "House Construction",
                    "description": "Complete residential construction services from foundation to finishing",
                    "svg_icon": "🏠",
                    "display_order": 1
                },
                {
                    "title": "Commercial Building", 
                    "description": "Office buildings, shops, and commercial spaces construction",
                    "svg_icon": "🏢",
                    "display_order": 2
                },
                {
                    "title": "Renovation & Remodeling",
                    "description": "Home improvement and renovation services",
                    "svg_icon": "🔨",
                    "display_order": 3
                },
                {
                    "title": "Interior Design",
                    "description": "Professional interior design and decoration",
                    "svg_icon": "🎨",
                    "display_order": 4
                }
            ]
            
            # Check if services exist
            existing_services = await db.execute(text("SELECT COUNT(*) FROM services"))
            service_count = existing_services.scalar()
            
            if service_count == 0:
                for service_data in services_data:
                    service = Service(**service_data, is_active="active")
                    db.add(service)
                await db.commit()
                print("✅ Sample services created")
            else:
                print("ℹ️  Services already exist")
            
            # Create sample projects
            projects_data = [
                {
                    "title": "Modern Villa Construction",
                    "description": "5-bedroom luxury villa with modern amenities",
                    "status": "completed"
                },
                {
                    "title": "Office Complex Building",
                    "description": "3-story office complex in commercial area", 
                    "status": "in_progress"
                },
                {
                    "title": "Home Renovation Project",
                    "description": "Complete renovation of 10-year old house",
                    "status": "completed"
                }
            ]
            
            # Check if projects exist
            existing_projects = await db.execute(text("SELECT COUNT(*) FROM projects"))
            project_count = existing_projects.scalar()
            
            if project_count == 0:
                for project_data in projects_data:
                    project = Project(**project_data)
                    db.add(project)
                await db.commit()
                print("✅ Sample projects created")
            else:
                print("ℹ️  Projects already exist")
                
            # Create sample FAQs
            faqs_data = [
                {
                    "question": "How long does house construction take?",
                    "answer": "Typically 6-12 months depending on size and complexity of the project."
                },
                {
                    "question": "Do you provide free estimates?", 
                    "answer": "Yes, we provide free consultation and detailed cost estimates for all projects."
                },
                {
                    "question": "What areas do you serve?",
                    "answer": "We serve Lahore, Islamabad, Karachi and surrounding areas."
                }
            ]
            
            # Check if FAQs exist
            existing_faqs = await db.execute(text("SELECT COUNT(*) FROM faqs"))
            faq_count = existing_faqs.scalar()
            
            if faq_count == 0:
                for faq_data in faqs_data:
                    faq = FAQ(**faq_data)
                    db.add(faq)
                await db.commit()
                print("✅ Sample FAQs created")
            else:
                print("ℹ️  FAQs already exist")
                
            # Create sample testimonials
            testimonials_data = [
                {
                    "name": "Ahmed Hassan",
                    "message": "Excellent work quality and professional team. Highly recommended!",
                    "rating": 5
                },
                {
                    "name": "Fatima Khan",
                    "message": "AM Builders completed our home renovation on time and within budget.",
                    "rating": 5
                },
                {
                    "name": "Muhammad Ali",
                    "message": "Very satisfied with the commercial building construction. Great job!",
                    "rating": 4
                }
            ]
            
            # Check if testimonials exist
            existing_testimonials = await db.execute(text("SELECT COUNT(*) FROM testimonials"))
            testimonial_count = existing_testimonials.scalar()
            
            if testimonial_count == 0:
                for testimonial_data in testimonials_data:
                    testimonial = Testimonial(**testimonial_data)
                    db.add(testimonial)
                await db.commit()
                print("✅ Sample testimonials created")
            else:
                print("ℹ️  Testimonials already exist")
            
            break  # Exit the async generator loop
            
        except Exception as e:
            print(f"❌ Error creating sample data: {e}")
            await db.rollback()
            raise

async def main():
    """Main initialization function"""
    print("🚀 Starting AM Builders Database Initialization...")
    
    try:
        # Create tables
        await create_tables()

        # Create sample data
        await create_sample_data()

        print("🎉 Database initialization completed successfully!")
        print("🌐 You can now access:")
        print("   Frontend: http://localhost:5173")
        print("   Admin: http://localhost:5173/admin/login")
        print("   (Set ADMIN_USERNAME / ADMIN_PASSWORD env vars for initial admin seeding if none exist)")

    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    # Add required imports for standalone execution
    from sqlalchemy import text
    asyncio.run(main())