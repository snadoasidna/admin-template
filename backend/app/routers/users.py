"""
用户管理路由 — 列表、新增、编辑、删除（需管理员权限）
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, Log
from ..schemas import UserCreate, UserUpdate, UserOut
from ..auth import hash_password, get_current_user, require_admin

router = APIRouter(prefix="/api/users", tags=["Users"])


def _log(db: Session, user_id: int, action: str, ip: str):
    db.add(Log(user_id=user_id, action=action, ip=ip))
    db.commit()


@router.get("", response_model=list[UserOut])
def list_users(
    keyword: str = "",
    page: int = 1,
    size: int = 10,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    q = db.query(User)
    if keyword:
        q = q.filter(User.username.contains(keyword) | User.email.contains(keyword))
    total = q.count()
    users = q.order_by(User.id.asc()).offset((page - 1) * size).limit(size).all()
    # return extra pagination info via headers (handled on frontend)
    return [UserOut.model_validate(u) for u in users]


@router.post("", response_model=UserOut, status_code=201)
def create_user(
    body: UserCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=400, detail="用户名已存在")
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="邮箱已存在")
    user = User(
        username=body.username,
        email=body.email,
        password=hash_password(body.password),
        role=body.role,
    )
    db.add(user)
    _log(db, current_user.id, f"创建用户: {body.username}", request.client.host if request.client else "")
    db.refresh(user)
    return UserOut.model_validate(user)


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    if body.email is not None:
        user.email = body.email
    if body.role is not None:
        user.role = body.role
    if body.avatar is not None:
        user.avatar = body.avatar
    _log(db, current_user.id, f"编辑用户: {user.username}", request.client.host if request.client else "")
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="不能删除自己")
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    _log(db, current_user.id, f"删除用户: {user.username}", request.client.host if request.client else "")
    db.delete(user)
    db.commit()
    return {"message": "删除成功"}
