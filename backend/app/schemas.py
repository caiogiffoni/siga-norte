from datetime import datetime
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, computed_field


class Role(str, Enum):
    USER = "USER"
    ADMIN = "ADMIN"


class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: Role
    active: bool


class UserOut(UserBase):
    id: UUID
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: Role = Role.USER


class UserToggle(BaseModel):
    active: bool


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class DocumentBase(BaseModel):
    label: str
    filename: str
    content_type: str
    size_bytes: int


class DocumentCreate(BaseModel):
    label: str
    filename: str
    size_bytes: int
    recipient_ids: list[UUID]


class DocumentRecipientOut(BaseModel):
    user: UserOut
    model_config = ConfigDict(from_attributes=True)


class DocumentOut(DocumentBase):
    id: UUID
    uploaded_at: datetime
    expires_at: datetime
    recipients: list[DocumentRecipientOut]

    model_config = ConfigDict(from_attributes=True)

    @computed_field
    @property
    def users(self) -> list[UserOut]:
        return [recipient.user for recipient in self.recipients]


class PresignedUpload(BaseModel):
    document: DocumentOut
    upload_url: str


class PresignedDownload(BaseModel):
    download_url: str
