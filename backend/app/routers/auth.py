"""
认证路由 — 登录、个人信息、修改密码
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, Log
from ..schemas import LoginRequest, TokenResponse, PasswordChange, UserOut
from ..auth import hash_password, verify_password, create_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Auth"])


def _log(db: Session, user_id: int, action: str, ip: str):
    db.add(Log(user_id=user_id, action=action, ip=ip))
    db.commit()


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == body.username).first()
    if not user or not verify_password(body.password, user.password):
        raise HTTPException(status_code=401, detail="用户名或密码错误")
    _log(db, user.id, f"用户登录", request.client.host if request.client else "")
    return TokenResponse(access_token=create_token(user.id), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@router.put("/password")
def change_password(
    body: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(body.old_password, current_user.password):
        raise HTTPException(status_code=400, detail="原密码错误")
    current_user.password = hash_password(body.new_password)
    db.commit()
    return {"message": "密码修改成功"}
