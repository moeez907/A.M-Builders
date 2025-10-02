from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
import os

# Support both Docker and venv execution
try:
    from database import get_db
    from schemas import ProjectCreate, ProjectOut, ProjectMediaOut
    from crud import get_projects, get_project, create_project, update_project, delete_project, add_project_media, delete_all_project_media, delete_project_media_item
    from auth import get_current_admin
except ImportError:
    from backend.database import get_db
    from backend.schemas import ProjectCreate, ProjectOut, ProjectMediaOut
    from backend.crud import get_projects, get_project, create_project, update_project, delete_project, add_project_media, delete_all_project_media, delete_project_media_item
    from backend.auth import get_current_admin

router = APIRouter(prefix="/projects", tags=["projects"])

MEDIA_DIR = "media/projects"
os.makedirs(MEDIA_DIR, exist_ok=True)

@router.get("/", response_model=List[ProjectOut])
async def list_projects(db: AsyncSession = Depends(get_db)):
    return await get_projects(db)

@router.get("/{project_id}", response_model=ProjectOut)
async def get_project_detail(project_id: int, db: AsyncSession = Depends(get_db)):
    project = await get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/", response_model=ProjectOut, dependencies=[Depends(get_current_admin)])
async def create_new_project(project: ProjectCreate, db: AsyncSession = Depends(get_db)):
    return await create_project(db, project)

@router.put("/{project_id}", response_model=ProjectOut, dependencies=[Depends(get_current_admin)])
async def update_existing_project(project_id: int, project: ProjectCreate, db: AsyncSession = Depends(get_db)):
    updated = await update_project(db, project_id, project)
    if not updated:
        raise HTTPException(status_code=404, detail="Project not found")
    return updated

@router.delete("/{project_id}", status_code=204, dependencies=[Depends(get_current_admin)])
async def delete_existing_project(project_id: int, db: AsyncSession = Depends(get_db)):
    await delete_project(db, project_id)
    return

@router.post("/{project_id}/media", response_model=ProjectMediaOut, dependencies=[Depends(get_current_admin)])
async def upload_project_media(project_id: int, media_type: str = Form(None), file: UploadFile = File(None), files: List[UploadFile] = File(None), db: AsyncSession = Depends(get_db)):
    """Accept single file (file) or multiple (files). Infer media_type automatically if not provided."""
    upload_list: List[UploadFile] = []
    if files:
        upload_list.extend(files)
    if file:
        upload_list.append(file)
    if not upload_list:
        raise HTTPException(status_code=422, detail="No file uploaded. Use 'file' or 'files'.")

    last_media_obj = None
    for f in upload_list:
        inferred_type = media_type
        if not inferred_type:
            inferred_type = 'video' if f.content_type and f.content_type.startswith('video') else 'image'
        ext = os.path.splitext(f.filename)[1]
        safe_name = f.filename.replace(' ', '_')
        filename = f"{project_id}_{safe_name}"
        file_path = os.path.join(MEDIA_DIR, filename)
        with open(file_path, "wb") as out:
            out.write(await f.read())
        url = f"/media/projects/{filename}"
        last_media_obj = await add_project_media(db, project_id, inferred_type, url)
    # Return last uploaded (API contract previously single). Frontend loops anyway.
    return last_media_obj

@router.delete("/{project_id}/media", dependencies=[Depends(get_current_admin)])
async def delete_project_media(project_id: int, db: AsyncSession = Depends(get_db)):
    deleted_count = await delete_all_project_media(db, project_id)
    return {"deleted": deleted_count}

@router.delete("/{project_id}/media/{media_id}", dependencies=[Depends(get_current_admin)])
async def delete_single_media(project_id: int, media_id: int, db: AsyncSession = Depends(get_db)):
    success = await delete_project_media_item(db, project_id, media_id)
    if not success:
        raise HTTPException(status_code=404, detail="Media not found")
    return {"deleted": media_id}
