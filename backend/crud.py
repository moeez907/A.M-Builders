from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

# Support both Docker and venv execution
try:
    from models import FAQ, Admin, Project, ProjectMedia, UserMessage, QuoteRequest, Testimonial, Service
    from auth import get_password_hash
except ImportError:
    from backend.models import FAQ, Admin, Project, ProjectMedia, UserMessage, QuoteRequest, Testimonial, Service
    from backend.auth import get_password_hash

# FAQ CRUD
async def get_faqs(db: AsyncSession):
    result = await db.execute(select(FAQ).order_by(FAQ.created_at.desc()))
    return result.scalars().all()

async def create_faq(db: AsyncSession, faq):
    db_faq = FAQ(**faq.dict())
    db.add(db_faq)
    await db.commit()
    await db.refresh(db_faq)
    return db_faq

async def update_faq(db: AsyncSession, faq_id: int, faq):
    result = await db.execute(select(FAQ).where(FAQ.id == faq_id))
    db_faq = result.scalar_one_or_none()
    if db_faq:
        db_faq.question = faq.question
        db_faq.answer = faq.answer
        await db.commit()
        await db.refresh(db_faq)
        return db_faq
    return None

async def delete_faq(db: AsyncSession, faq_id: int):
    result = await db.execute(select(FAQ).where(FAQ.id == faq_id))
    db_faq = result.scalar_one_or_none()
    if db_faq:
        await db.delete(db_faq)
        await db.commit()
        return True
    return False

# Admin
async def create_admin(db: AsyncSession, username: str, password: str):
    db_admin = Admin(username=username, password_hash=get_password_hash(password))
    db.add(db_admin)
    await db.commit()
    await db.refresh(db_admin)
    return db_admin

# Project
async def get_projects(db: AsyncSession):
    result = await db.execute(select(Project).options(selectinload(Project.media)))
    return result.scalars().all()

async def get_project(db: AsyncSession, project_id: int):
    result = await db.execute(select(Project).where(Project.id == project_id).options(selectinload(Project.media)))
    return result.scalars().first()

async def create_project(db: AsyncSession, project):
    db_project = Project(**project.dict())
    db.add(db_project)
    await db.commit()
    await db.refresh(db_project)
    # Re-fetch with media loaded
    result = await db.execute(
        select(Project).options(selectinload(Project.media)).where(Project.id == db_project.id)
    )
    return result.scalars().first()

async def update_project(db: AsyncSession, project_id: int, project):
    db_project = await get_project(db, project_id)
    if not db_project:
        return None
    update_data = project.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_project, key, value)
    await db.commit()
    await db.refresh(db_project)
    # Re-fetch with media relationship loaded
    result = await db.execute(
        select(Project).options(selectinload(Project.media)).where(Project.id == db_project.id)
    )
    return result.scalars().first()

async def delete_project(db: AsyncSession, project_id: int):
    db_project = await get_project(db, project_id)
    await db.delete(db_project)
    await db.commit()

# ProjectMedia
async def add_project_media(db: AsyncSession, project_id: int, media_type: str, url: str):
    db_media = ProjectMedia(project_id=project_id, media_type=media_type, url=url)
    db.add(db_media)
    await db.commit()
    await db.refresh(db_media)
    return db_media

async def delete_all_project_media(db: AsyncSession, project_id: int):
    result = await db.execute(select(ProjectMedia).where(ProjectMedia.project_id == project_id))
    media_items = result.scalars().all()
    for m in media_items:
        await db.delete(m)
    await db.commit()
    return len(media_items)

async def delete_project_media_item(db: AsyncSession, project_id: int, media_id: int):
    result = await db.execute(select(ProjectMedia).where(ProjectMedia.id == media_id, ProjectMedia.project_id == project_id))
    media_obj = result.scalar_one_or_none()
    if not media_obj:
        return False
    await db.delete(media_obj)
    await db.commit()
    return True

# UserMessage
async def create_user_message(db: AsyncSession, message):
    db_message = UserMessage(**message.dict())
    db.add(db_message)
    await db.commit()
    await db.refresh(db_message)
    return db_message

async def get_user_messages(db: AsyncSession):
    result = await db.execute(select(UserMessage))
    return result.scalars().all()

# QuoteRequest
async def create_quote_request(db: AsyncSession, quote):
    db_quote = QuoteRequest(**quote.dict())
    db.add(db_quote)
    await db.commit()
    await db.refresh(db_quote)
    return db_quote

async def get_quote_requests(db: AsyncSession):
    result = await db.execute(select(QuoteRequest))
    return result.scalars().all()

# Testimonial
async def create_testimonial(db: AsyncSession, testimonial):
    db_testimonial = Testimonial(**testimonial.dict())
    db.add(db_testimonial)
    await db.commit()
    await db.refresh(db_testimonial)
    return db_testimonial

async def get_testimonials(db: AsyncSession):
    result = await db.execute(select(Testimonial))
    return result.scalars().all()

# Service CRUD
async def get_services(db: AsyncSession, active_only: bool = False):
    query = select(Service).order_by(Service.display_order, Service.created_at)
    if active_only:
        query = query.where(Service.is_active == "active")
    result = await db.execute(query)
    return result.scalars().all()

async def create_service(db: AsyncSession, service):
    db_service = Service(**service.dict())
    db.add(db_service)
    await db.commit()
    await db.refresh(db_service)
    return db_service

async def update_service(db: AsyncSession, service_id: int, service_update):
    result = await db.execute(select(Service).where(Service.id == service_id))
    db_service = result.scalar_one_or_none()
    if db_service:
        update_data = service_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_service, field, value)
        await db.commit()
        await db.refresh(db_service)
        return db_service
    return None

async def delete_service(db: AsyncSession, service_id: int):
    result = await db.execute(select(Service).where(Service.id == service_id))
    db_service = result.scalar_one_or_none()
    if db_service:
        await db.delete(db_service)
        await db.commit()
        return True
    return False
