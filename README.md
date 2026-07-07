# Admin Template — 企业后台管理系统模板

全栈 Web 后台管理系统模板，React + FastAPI + SQLite。

## 技术栈

| 层 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Ant Design 5 + ECharts |
| 后端 | Python FastAPI + SQLAlchemy + JWT |
| 数据库 | SQLite |

## 功能

- 🔐 登录/注册 — JWT 鉴权，角色权限（admin / editor）
- 📊 仪表盘 — 统计卡片 + 近7天趋势图 + 角色分布饼图
- 👥 用户管理 — 表格 + 搜索 + CRUD + 角色分配
- 📝 文章管理 — Markdown 编辑 + 实时预览 + 草稿/发布状态
- ⚙️ 个人设置 — 修改资料 + 修改密码
- 📋 操作日志 — 后台自动记录所有操作

## 效果预览

| 仪表盘 | 文章管理 |
|--------|----------|
| ![仪表盘](docs/screenshots/dashboard.png) | ![文章管理](docs/screenshots/articles.png) |

## 快速启动

### 1. 启动后端

```bash
cd backend
pip install -r requirements.txt
python -m app.seed          # 初始化种子数据
uvicorn app.main:app --reload
```

后端运行在 http://localhost:8000

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:5173

### 3. 登录

- 管理员: `admin` / `admin123`
- 编辑: `editor` / `editor123`

### Docker 一键启动

```bash
docker compose up -d
```

## API 文档

启动后端后访问: http://localhost:8000/docs (Swagger UI)

## 项目结构

```
admin-template/
├── backend/           # FastAPI 后端
│   ├── app/
│   │   ├── main.py        # 入口
│   │   ├── database.py    # 数据库连接
│   │   ├── models.py      # ORM 模型
│   │   ├── schemas.py     # Pydantic 模型
│   │   ├── auth.py        # JWT 鉴权
│   │   ├── seed.py        # 种子数据
│   │   └── routers/       # 路由模块
│   └── requirements.txt
├── frontend/          # React 前端
│   └── src/
│       ├── pages/         # 5 个页面
│       ├── components/    # 通用组件
│       └── api/           # Axios 封装
└── docker-compose.yml
```

## License

MIT
