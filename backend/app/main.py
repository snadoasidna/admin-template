"""
应用入口 —— 挂载路由、初始化数据库、CORS 配置
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import auth, users, articles, dashboard

# 创建所有表
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Admin Template API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(articles.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"message": "Admin Template API is running"}
