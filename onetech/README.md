# ONETECH 电商平台

全功能电商管理平台，面向中小商家提供从商品上架、订单处理到营销推广的一站式解决方案。

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 14 (App Router) |
| 语言 | TypeScript (strict) |
| 样式 | Tailwind CSS + Shadcn/UI |
| 验证 | Zod |
| 数据库 | PostgreSQL + Prisma ORM |
| 缓存 | Redis (ioredis) |
| 认证 | JWT (jose) |
| 状态管理 | Zustand |
| 数据请求 | TanStack Query + TanStack Table |
| 测试 | Playwright |

## 目录地图

```
src/
├── app/                 # Next.js App Router 路由
│   ├── admin/           # 管理后台页面
│   └── api/             # RESTful API 端点
├── components/          # UI 组件
│   ├── ui/              # Shadcn/UI 基础组件
│   └── admin/           # Admin 专用组件
├── hooks/               # 自定义 React Hooks
├── lib/                 # 核心库 (db, redis, auth, api-helpers)
├── services/            # 业务逻辑服务层
├── schemas/             # Zod 验证 Schema
├── types/               # TypeScript 类型定义
├── stores/              # Zustand 状态管理
└── constants/           # 常量定义
prisma/                  # 数据库 Schema + 迁移 + 种子数据
tests/                   # Playwright E2E 测试
docs/                    # PRD + 模块设计文档
```

## 快速开始

```bash
# 安装依赖
npm install

# 配置环境变量 (编辑 DATABASE_URL 等)
# 见 .env 文件

# 初始化数据库
npx prisma migrate dev
npx prisma db seed

# 启动开发服务器
npm run dev

# 访问后台: http://localhost:3000/admin/login
# 默认账号: admin / onetech123
```

## 开发规范

- 单文件 ≤ 500 行（400 行预警）
- 单函数 ≤ 40 行
- 每个文件只做一件事 (SRP)
- 视图与业务逻辑分离
- 命名必须揭示意图
- 重复逻辑提取为 Hooks / Utils / Service

## 分形文档规则

每个有意义的目录维护 README.md：
- **L1** (根目录): 系统总览 + 目录地图
- **L2** (模块目录): 模块职责 + 文件清单
- **L3** (文件头注释): [INPUT] / [OUTPUT] / [POS] / [PROTOCOLS]

> 任何 GUI、API 改动 → 先更新文档 → 再改代码
