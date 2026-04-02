# ONETECH 电商系统

全栈电商平台，包含 Web 端（管理后台 + 商城前台）和 Taro 跨端移动应用。

## 项目结构

```
onetech-workspace/
├── onetech/          # Next.js 全栈 Web 应用（管理后台 + 商城）
├── onetech-taro/     # Taro 跨端应用（微信小程序 + H5）
└── README.md
```

## 技术栈

### Web 端 (`onetech/`)

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 14 (App Router) + React 18 + TypeScript 5 |
| 样式 | Tailwind CSS 3.4 + Shadcn/UI |
| 状态 | Zustand + TanStack React Query |
| 表单/验证 | Zod + React Hook Form |
| 数据库 | PostgreSQL 16 + Prisma 7（46 个模型） |
| 缓存 | Redis 7 + ioredis |
| 认证 | JWT (jose) + bcryptjs |
| 图表 | Recharts |
| 测试 | Playwright |

### 移动端 (`onetech-taro/`)

| 层级 | 技术 |
|------|------|
| 框架 | Taro 4.x + React 18 + TypeScript |
| UI 库 | NutUI React Taro 3 |
| 样式 | Sass |
| 构建 | Webpack 5 |
| 目标平台 | 微信小程序、H5 |

## 功能模块

### 商城前台（16 个页面）

- **商品** — 首页推荐、分类浏览、商品搜索、商品详情
- **交易** — 购物车、确认订单、模拟支付（微信/支付宝/余额）
- **用户** — 登录注册、个人中心、收货地址管理
- **订单** — 订单列表（状态筛选）、订单详情、商品评价
- **营销** — 优惠券领取/使用、商品收藏
- **内容** — 资讯文章列表/详情

### 管理后台

- **商品管理** — 分类、商品 CRUD、SKU/属性、评论管理
- **订单管理** — 订单列表、发货、退款处理
- **用户管理** — 用户列表、分组、标签、等级
- **营销管理** — 优惠券、秒杀活动、拼团、砍价
- **内容管理** — 文章分类、文章发布
- **财务管理** — 充值记录、提现审核、资金流水
- **分销管理** — 分销配置、等级设置
- **系统设置** — 管理员、角色权限、菜单、系统配置、操作日志

### API 路由

| 模块 | 端点前缀 | 主要功能 |
|------|----------|----------|
| 商城认证 | `/api/shop/auth` | 手机号登录/注册 |
| 商品 | `/api/shop/products` `/api/shop/categories` | 商品列表/详情/分类 |
| 购物车 | `/api/shop/cart` | 增删改查 |
| 订单 | `/api/shop/orders` | 创建/列表/详情/取消/确认 |
| 支付 | `/api/shop/pay` | 模拟支付 |
| 用户 | `/api/shop/user` | 个人信息/地址管理 |
| 收藏 | `/api/shop/favorites` | 收藏/取消 |
| 优惠券 | `/api/shop/coupons` | 领取/我的优惠券 |
| 资讯 | `/api/shop/articles` | 文章列表/详情 |
| 评价 | `/api/shop/products/[id]/reviews` | 提交评价 |
| 管理后台 | `/api/admin/*` | 全部后台管理接口 |

## 快速开始

### 环境要求

- Node.js 18+
- Docker & Docker Compose
- 微信开发者工具（如需调试小程序）

### 1. 启动数据库

```bash
cd onetech
docker compose up db redis -d
```

### 2. 配置环境变量

```bash
cd onetech
cp .env.example .env
# 编辑 .env 配置数据库连接等信息
```

主要变量：

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | PostgreSQL 连接串 |
| `REDIS_URL` | Redis 连接串 |
| `JWT_SECRET` | JWT 签名密钥 |
| `NEXT_PUBLIC_APP_NAME` | 应用名称 |

### 3. 初始化数据库

```bash
cd onetech
npx prisma migrate deploy
npx prisma db seed          # 基础数据
node scripts/seed-demo.js   # 导入演示商品数据（可选）
```

### 4. 启动 Web 开发服务器

```bash
cd onetech
npm run dev
```

默认访问：
- 商城前台：`http://localhost:3000/shop`
- 管理后台：`http://localhost:3000/admin`
- 管理员账号：`admin / onetech123`

### 5. 启动 Taro 移动端

```bash
cd onetech-taro
npm install

# H5 模式
npm run dev:h5

# 微信小程序（需微信开发者工具）
npm run dev:weapp
```

> Taro 应用连接同一个 Next.js 后端 API，默认地址 `http://localhost:3000`。

## 数据库模型（46 个）

| 领域 | 模型数 | 说明 |
|------|--------|------|
| 系统管理 | 9 | 管理员、角色、菜单、配置、日志、附件 |
| 用户体系 | 8 | 用户、分组、标签、等级、地址、余额/积分流水 |
| 商品 | 5 | 分类、商品、属性、SKU、评价 |
| 订单 | 4 | 订单、订单项、状态日志、退款 |
| 营销 | 8 | 优惠券、秒杀、拼团、砍价、签到 |
| 财务 | 4 | 签到记录、充值、提现、分销日志 |
| 分销 | 2 | 分销配置、等级 |
| 内容 | 2 | 文章分类、文章 |
| 交易 | 2 | 购物车、收藏 |
| 物流 | 2 | 运费模板、区域规则 |

## 项目构建

```bash
# Web 端生产构建
cd onetech
npm run build

# Taro H5 生产构建
cd onetech-taro
npm run build:h5

# Taro 小程序生产构建
cd onetech-taro
npm run build:weapp
```

## Docker 部署

```bash
cd onetech
docker compose up -d
```

包含 4 个服务：`app`（Next.js）、`db`（PostgreSQL 16）、`redis`（Redis 7）、`migrate`（数据库迁移）。
