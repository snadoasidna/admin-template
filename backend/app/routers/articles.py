"""
文章管理路由 — 列表、新增、编辑、删除
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, Article, Log
from ..schemas import ArticleCreate, ArticleUpdate, ArticleOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/articles", tags=["Articles"])


def _log(db: Session, user_id: int, action: str, ip: str):
    db.add(Log(user_id=user_id, action=action, ip=ip))
    db.commit()


@router.get("", response_model=list[ArticleOut])
def list_articles(
    keyword: str = "",
    status: str = "",
    page: int = 1,
    size: int = 10,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(Article)
    if keyword:
        q = q.filter(Article.title.contains(keyword))
    if status:
        q = q.filter(Article.status == status)
    return [ArticleOut.model_validate(a) for a in q.order_by(Article.id.desc()).offset((page - 1) * size).limit(size).all()]


@router.post("", response_model=ArticleOut, status_code=201)
def create_article(
    body: ArticleCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = Article(**body.model_dump(), author_id=current_user.id)
    db.add(article)
    _log(db, current_user.id, f"创建文章: {body.title}", request.client.host if request.client else "")
    db.commit()
    db.refresh(article)
    return ArticleOut.model_validate(article)


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(
    article_id: int,
    body: ArticleUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = db.query(Article).get(article_id)
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if body.title is not None:
        article.title = body.title
    if body.content is not None:
        article.content = body.content
    if body.status is not None:
        article.status = body.status
    _log(db, current_user.id, f"编辑文章: {article.title}", request.client.host if request.client else "")
    db.commit()
    db.refresh(article)
    return ArticleOut.model_validate(article)


@router.delete("/{article_id}")
def delete_article(
    article_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = db.query(Article).get(article_id)
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    _log(db, current_user.id, f"删除文章: {article.title}", request.client.host if request.client else "")
    db.delete(article)
    db.commit()
    return {"message": "删除成功"}
