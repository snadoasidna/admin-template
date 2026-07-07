"""
Pydantic 请求/响应模型
"""
from datetime import datetime
from pydantic import BaseModel, EmailStr


# ─── Auth ──────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class PasswordChange(BaseModel):
    old_password: str
    new_password: str


# ─── User ──────────────────────────────────
class UserBase(BaseModel):
    username: str
    email: str
    role: str = "editor"


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    email: str | None = None
    role: str | None = None
    avatar: str | None = None


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    role: str
    avatar: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Article ───────────────────────────────
class ArticleCreate(BaseModel):
    title: str
    content: str = ""
    status: str = "draft"


class ArticleUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    status: str | None = None


class ArticleOut(BaseModel):
    id: int
    title: str
    content: str
    status: str
    author_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ─── Dashboard ─────────────────────────────
class DashboardStats(BaseModel):
    total_users: int
    total_articles: int
    today_articles: int
    daily_trend: list[dict]
    role_distribution: list[dict]
