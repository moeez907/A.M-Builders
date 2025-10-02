from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from fastapi.staticfiles import StaticFiles
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from database import get_db
from models import Admin
from crud import create_admin

# Import routers (Docker container execution with relative imports)
from routers import admin, projects, messages, testimonials, faq, test, services
from chat_routes_simple import router as chat_router

app = FastAPI(title="AM Builders Backend")

# CORS for frontend integration
cors_origins_env = os.getenv("CORS_ALLOW_ORIGINS")
if cors_origins_env:
    allowed_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]
else:
    # Default explicit list (avoid '*'+credentials which suppresses CORS headers)
    allowed_origins = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(admin.router)
app.include_router(projects.router)
app.include_router(messages.router)
app.include_router(testimonials.router)
app.include_router(services.router)
app.include_router(faq.router)
app.include_router(test.router)
app.include_router(chat_router)

# Static file serving for uploaded media
os.makedirs("media/projects", exist_ok=True)
os.makedirs("media/testimonials", exist_ok=True)
app.mount("/media", StaticFiles(directory="media"), name="media")

@app.on_event("startup")
async def startup_seed_admin():
    """Ensure at least one admin exists.

    Reads ADMIN_USERNAME and ADMIN_PASSWORD environment variables.
    If no admins present, creates one. Logs a warning if the password
    appears to be a placeholder (e.g., still set to the example value).
    """
    admin_username = os.getenv("ADMIN_USERNAME")
    admin_password = os.getenv("ADMIN_PASSWORD")

    if not admin_username or not admin_password:
        # Do not proceed without explicit credentials; avoids silently creating weak accounts.
        print("[startup] ADMIN_USERNAME or ADMIN_PASSWORD not set. Skipping admin seeding.")
        return

    # Open a session manually since dependency injection isn't available here
    async for session in get_db():
        result = await session.execute(select(Admin))
        existing = result.scalars().first()
        if existing:
            return  # At least one admin already present
        await create_admin(session, admin_username, admin_password)
        weak_marker = {"your_secure_password_here", "change_me", "password", "admin123"}
        if admin_password in weak_marker or len(admin_password) < 8:
            print("[startup][SECURITY WARNING] Admin created with a weak/default password. CHANGE IT IMMEDIATELY.")
        else:
            print(f"[startup] Initial admin '{admin_username}' created.")
