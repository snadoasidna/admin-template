"""
仪表盘路由 — 统计数据，无需管理员权限，登录即可看
"""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models import User, Article
from ..schemas import DashboardStats
from ..auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    total_users = db.query(User).count()
    total_articles = db.query(Article).count()
    today_articles = db.query(Article).filter(Article.created_at >= today).count()

    # 近7天文章趋势
    daily_trend: list[dict] = []
    for i in range(6, -1, -1):
        day_start = today - timedelta(days=i)
        day_end = day_start + timedelta(days=1)
        count = db.query(Article).filter(Article.created_at >= day_start, Article.created_at < day_end).count()
        daily_trend.append({"date": day_start.strftime("%m-%d"), "count": count})

    # 用户角色分布
    role_dist = (
        db.query(User.role, func.count(User.id))
        .group_by(User.role)
        .all()
    )
    role_distribution = [{"name": r, "value": c} for r, c in role_dist]

    return DashboardStats(
        total_users=total_users,
        total_articles=total_articles,
        today_articles=today_articles,
        daily_trend=daily_trend,
        role_distribution=role_distribution,
    )
