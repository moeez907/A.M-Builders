
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum
# FAQ schemas

class FAQBase(BaseModel):
    question: str
    answer: str

class FAQCreate(FAQBase):
    pass

class FAQOut(FAQBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class ProjectStatus(str, Enum):
    completed = "completed"
    in_progress = "in_progress"
    for_sale = "for_sale"

class MediaType(str, Enum):
    image = "image"
    video = "video"

class AdminBase(BaseModel):
    username: str

class AdminCreate(AdminBase):
    password: str

class AdminOut(AdminBase):
    id: int
    class Config:
        orm_mode = True

class ProjectMediaBase(BaseModel):
    media_type: MediaType
    url: str

class ProjectMediaCreate(ProjectMediaBase):
    pass

class ProjectMediaOut(ProjectMediaBase):
    id: int
    uploaded_at: datetime
    class Config:
        orm_mode = True

class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: ProjectStatus = ProjectStatus.in_progress

class ProjectCreate(ProjectBase):
    pass

class ProjectOut(ProjectBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime]
    media: List[ProjectMediaOut] = []
    status: ProjectStatus
    class Config:
        orm_mode = True

class UserMessageBase(BaseModel):
    name: str
    email: EmailStr
    message: str
    location_name: Optional[str] = None
    location_latitude: Optional[float] = None
    location_longitude: Optional[float] = None

class UserMessageCreate(UserMessageBase):
    pass

class UserMessageOut(UserMessageBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True

class QuoteRequestBase(BaseModel):
    name: str
    phone: str
    service_type: str
    area: Optional[str]
    budget: Optional[str]

class QuoteRequestCreate(QuoteRequestBase):
    pass

class QuoteRequestOut(QuoteRequestBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True

class TestimonialBase(BaseModel):
    name: str
    photo: Optional[str]
    rating: int = Field(..., ge=1, le=5)
    review: str

class TestimonialCreate(TestimonialBase):
    pass

class TestimonialOut(TestimonialBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True

class ServiceBase(BaseModel):
    title: str
    description: str
    svg_icon: Optional[str] = None
    is_active: str = "active"
    display_order: int = 1

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    svg_icon: Optional[str] = None
    is_active: Optional[str] = None
    display_order: Optional[int] = None

class ServiceOut(ServiceBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime]
    class Config:
        orm_mode = True
