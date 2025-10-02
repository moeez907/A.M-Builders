from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

# Support both Docker and venv execution
try:
    from database import get_db
    import crud, schemas
    from auth import verify_admin
except ImportError:
    from backend.database import get_db
    from backend import crud, schemas
    from backend.auth import verify_admin

router = APIRouter(prefix="/services", tags=["services"])

@router.get("/", response_model=List[schemas.ServiceOut])
async def get_services(
    active_only: bool = False,
    db: AsyncSession = Depends(get_db)
):
    """Get all services (public endpoint)"""
    return await crud.get_services(db, active_only=active_only)

@router.post("/", response_model=schemas.ServiceOut)
async def create_service(
    service: schemas.ServiceCreate,
    db: AsyncSession = Depends(get_db),
    admin = Depends(verify_admin)
):
    """Create a new service (admin only)"""
    return await crud.create_service(db, service)

@router.put("/{service_id}", response_model=schemas.ServiceOut)
async def update_service(
    service_id: int,
    service_update: schemas.ServiceUpdate,
    db: AsyncSession = Depends(get_db),
    admin = Depends(verify_admin)
):
    """Update a service (admin only)"""
    updated_service = await crud.update_service(db, service_id, service_update)
    if not updated_service:
        raise HTTPException(status_code=404, detail="Service not found")
    return updated_service

@router.delete("/{service_id}")
async def delete_service(
    service_id: int,
    db: AsyncSession = Depends(get_db),
    admin = Depends(verify_admin)
):
    """Delete a service (admin only)"""
    success = await crud.delete_service(db, service_id)
    if not success:
        raise HTTPException(status_code=404, detail="Service not found")
    return {"message": "Service deleted successfully"}