"""
初始化种子数据 —— 创建默认管理员 + 示例文章
    运行方式: python -m app.seed
"""
from .database import SessionLocal, engine, Base
from .models import User, Article
from .auth import hash_password

Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()

    if db.query(User).filter(User.username == "admin").first():
        print("种子数据已存在，跳过")
        db.close()
        return

    admin = User(
        username="admin",
        email="admin@example.com",
        password=hash_password("admin123"),
        role="admin",
    )
    editor = User(
        username="editor",
        email="editor@example.com",
        password=hash_password("editor123"),
        role="editor",
    )
    db.add_all([admin, editor])
    db.flush()

    articles = [
        Article(title="项目启动公告", content="# 项目启动\n\n欢迎使用后台管理系统模板。\n\n## 功能特性\n- 用户管理\n- 文章管理\n- 数据仪表盘", status="published", author_id=admin.id),
        Article(title="使用 Markdown 写文档", content="## Markdown 指南\n\n这是一篇**Markdown**格式的文章。\n\n```python\nprint('Hello World')\n```\n\n> 后台支持完整的 Markdown 语法。", status="published", author_id=editor.id),
        Article(title="草稿：功能规划", content="待补充...", status="draft", author_id=admin.id),
    ]
    db.add_all(articles)
    db.commit()
    db.close()
    print("种子数据创建完成！")


if __name__ == "__main__":
    seed()
