# ONETECH 电商平台 — Next.js 全栈项目计划

## 一、需求来源分析

### 1.1 项目概述
ONETECH 是一个面向中小商家的全功能电商平台，提供从商品上架、订单处理到营销推广的一站式解决方案。采用 Next.js 14 + TypeScript 全栈技术构建，覆盖管理后台与 PC 商城两大端。

> 全部代码独立编写，使用 Next.js + TypeScript 全栈技术构建。

### 1.2 系统功能模块拆解

| 序号 | 模块 | 子功能 | 优先级 |
|------|------|--------|--------|
| M0 | **基础设施** | 项目脚手架、Auth认证、RBAC权限、系统配置 | P0 |
| M1 | **用户管理** | 用户统计、用户CRUD、用户分组、用户标签、用户等级、用户配置 | P0 |
| M2 | **商品管理** | 商品类型、商品统计、商品CRUD、商品分类、商品规格(SKU)、商品评论、运费模板 | P0 |
| M3 | **订单管理** | 订单统计、订单CRUD、售后订单、收银订单、核销记录、订单配置 | P0 |
| M4 | **营销中心** | 优惠券、积分管理、砍价、拼团、秒杀、付费会员、用户充值、每日签到、渠道码、新人礼 | P1 |
| M5 | **分销管理** | 分销规则、分销配置、分销等级、分销员管理 | P1 |
| M6 | **财务管理** | 资金流水、提现管理、账单管理、充值记录 | P1 |
| M7 | **内容管理** | 文章分类、文章管理 | P2 |
| M8 | **客服系统** | 客服管理、客服工作台(WebSocket聊天)、话术管理、用户反馈 | P2 |
| M9 | **装修系统** | 首页DIY拖拽装修、页面模板、主题管理 | P2 |
| M10 | **应用设置** | 公众号配置、小程序配置、支付配置、三方接口(短信/物流/云存储) | P2 |
| M11 | **系统维护** | 操作日志、文件管理、数据备份、定时任务、系统升级 | P2 |

### 1.3 核心页面清单 (Admin后台 - 优先实现)

```
Admin 后台 (约 60+ 页面)
├── 控制台 Dashboard（数据概览、图表统计）
├── 用户模块
│   ├── 用户列表（搜索/筛选/标签/分组/详情弹窗）
│   ├── 用户详情（消费记录/积分/余额/优惠券/订单）
│   ├── 用户等级管理
│   ├── 用户分组管理
│   └── 用户标签管理
├── 商品模块
│   ├── 商品列表（多tabs状态切换：出售中/仓库/已售罄/回收站）
│   ├── 商品添加/编辑（多步表单：基本信息/规格SKU/详情/其他）
│   ├── 商品分类管理（树形结构）
│   ├── 商品评论管理
│   └── 运费模板管理
├── 订单模块
│   ├── 订单列表（多tabs状态：待付款/待发货/待收货/已收货/已完成/已退款）
│   ├── 订单详情（完整信息+操作按钮：发货/备注/退款/改价）
│   ├── 售后订单列表
│   └── 核销订单管理
├── 营销模块
│   ├── 优惠券列表/添加/发放
│   ├── 积分配置/日志
│   ├── 砍价活动管理
│   ├── 拼团活动管理
│   ├── 秒杀活动管理
│   ├── 充值方案管理
│   └── 签到配置
├── 分销模块
│   ├── 分销配置
│   ├── 分销员列表
│   └── 分销等级管理
├── 财务模块
│   ├── 资金流水
│   ├── 提现申请列表
│   └── 充值记录
├── 内容模块
│   ├── 文章列表/添加
│   └── 文章分类管理
├── 客服模块
│   ├── 客服列表管理
│   └── 客服聊天工作台
├── 装修模块
│   ├── 页面装修 DIY 编辑器
│   └── 页面列表
├── 设置模块
│   ├── 系统配置（站点/存储/支付/短信等多tab配置）
│   ├── 权限管理（管理员/角色/菜单）
│   ├── 微信公众号配置
│   └── 小程序配置
└── 维护模块
    ├── 系统日志
    ├── 文件管理
    └── 数据备份
```

```
PC商城前端 (约 20+ 页面)
├── 首页（轮播/分类/推荐商品/活动入口）
├── 商品分类页
├── 商品列表页（筛选/排序/分页）
├── 商品详情页（SKU选择/评论/加购/立即购买）
├── 购物车页
├── 结算页（地址/优惠券/支付方式选择）
├── 支付结果页
├── 用户中心
│   ├── 个人信息
│   ├── 我的订单（列表/详情/物流跟踪）
│   ├── 我的优惠券
│   ├── 收货地址管理
│   ├── 我的收藏
│   ├── 我的积分
│   ├── 我的余额
│   └── 账户安全
├── 登录/注册页
├── 搜索结果页
└── 文章/资讯页
```

---

## 二、新技术栈架构设计

### 2.1 技术选型

| 层级 | 技术 | 用途 |
|------|------|------|
| **框架** | Next.js 14 (App Router) | 全栈框架，SSR/SSG/API Routes |
| **语言** | TypeScript (strict) | 类型安全 |
| **样式** | Tailwind CSS 3.x | 原子化 CSS |
| **UI组件** | Shadcn/UI | 可定制组件库 |
| **表单验证** | Zod | Schema 验证 |
| **数据库** | PostgreSQL + Prisma ORM | 关系型数据库 + 类型安全 ORM |
| **缓存** | Redis (ioredis) | 缓存/会话/队列 |
| **认证** | NextAuth.js / 自研 JWT | 认证授权 |
| **状态管理** | Zustand | 轻量级全局状态 |
| **数据请求** | TanStack Query (React Query) | 服务端状态管理 |
| **表格** | TanStack Table | 高级数据表格 |
| **图表** | Recharts | Dashboard 图表 |
| **富文本** | Tiptap | 文本编辑器 |
| **文件上传** | uploadthing / 自研 | 文件/图片上传 |
| **WebSocket** | socket.io | 客服即时通讯 |
| **测试** | Playwright | E2E 测试 |
| **部署** | Docker + Docker Compose | 容器化部署 |

### 2.2 项目目录结构

```
onetech/
├── README.md                          # L1: 根目录主控文档
├── docs/                              # PRD 和设计文档
│   ├── PRD.md                         # 完整PRD文档
│   ├── modules/                       # 各模块详细设计
│   └── api/                           # API 设计文档
├── prisma/
│   ├── schema.prisma                  # 数据库 Schema
│   ├── migrations/                    # 迁移文件
│   └── seed.ts                        # 种子数据
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── (admin)/                   # Admin 后台路由组
│   │   │   ├── admin/
│   │   │   │   ├── layout.tsx         # Admin 布局（侧边栏+顶栏）
│   │   │   │   ├── page.tsx           # Dashboard
│   │   │   │   ├── users/             # 用户管理
│   │   │   │   ├── products/          # 商品管理
│   │   │   │   ├── orders/            # 订单管理
│   │   │   │   ├── marketing/         # 营销管理
│   │   │   │   ├── distribution/      # 分销管理
│   │   │   │   ├── finance/           # 财务管理
│   │   │   │   ├── content/           # 内容管理
│   │   │   │   ├── service/           # 客服管理
│   │   │   │   ├── decoration/        # 装修管理
│   │   │   │   ├── settings/          # 系统设置
│   │   │   │   └── maintenance/       # 系统维护
│   │   │   └── login/                 # Admin 登录
│   │   ├── (shop)/                    # PC商城路由组
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx               # 商城首页
│   │   │   ├── products/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── user/
│   │   │   └── auth/
│   │   └── api/                       # API Routes
│   │       ├── admin/                 # Admin后台API
│   │       ├── shop/                  # 商城前台API
│   │       └── common/                # 公共API(上传/验证码等)
│   ├── components/                    # 共享组件
│   │   ├── ui/                        # Shadcn/UI 组件
│   │   ├── admin/                     # Admin 专用组件
│   │   └── shop/                      # 商城专用组件
│   ├── hooks/                         # 自定义 Hooks
│   ├── lib/                           # 核心库
│   │   ├── db.ts                      # Prisma 客户端
│   │   ├── redis.ts                   # Redis 客户端
│   │   ├── auth.ts                    # 认证逻辑
│   │   └── utils.ts                   # 通用工具
│   ├── services/                      # 业务服务层
│   │   ├── user.service.ts
│   │   ├── product.service.ts
│   │   ├── order.service.ts
│   │   └── ...
│   ├── schemas/                       # Zod 验证 Schema
│   │   ├── user.schema.ts
│   │   ├── product.schema.ts
│   │   └── ...
│   ├── types/                         # TypeScript 类型定义
│   │   ├── user.types.ts
│   │   ├── product.types.ts
│   │   └── ...
│   ├── stores/                        # Zustand Stores
│   └── constants/                     # 常量定义
├── tests/                             # Playwright E2E 测试
│   ├── admin/
│   └── shop/
├── public/                            # 静态资源
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

---

## 三、模块开发顺序与依赖关系

```
开发顺序（按依赖拓扑排序）：

Phase 0: 基础设施层                    [所有模块的前置依赖]
  └─ M0: 项目脚手架 + Auth + RBAC + 系统配置

Phase 1: 核心业务实体                  [电商核心三角]
  ├─ M1: 用户管理                      [依赖 M0]
  ├─ M2: 商品管理                      [依赖 M0]
  └─ M3: 订单管理                      [依赖 M0, M1, M2]

Phase 2: 营销与增长                    [依赖核心实体]
  ├─ M4: 营销中心                      [依赖 M1, M2, M3]
  ├─ M5: 分销管理                      [依赖 M1, M3]
  └─ M6: 财务管理                      [依赖 M1, M3]

Phase 3: 辅助系统                      [增强体验]
  ├─ M7: 内容管理                      [依赖 M0]
  ├─ M8: 客服系统                      [依赖 M0, M1]
  ├─ M9: 装修系统                      [依赖 M0, M2]
  └─ M10: 应用设置                     [依赖 M0]

Phase 4: 运维与前端                    [最终阶段]
  ├─ M11: 系统维护                     [依赖 M0]
  └─ M12: PC商城前端                   [依赖 M1~M6]
```

---

## 四、每个模块的开发流程（标准化）

每个模块严格按以下 6 步执行：

```
Step 1: 📐 数据库设计
  → 设计 Prisma Schema (表结构、关系、索引)
  → 执行 prisma migrate dev 生成迁移
  → 编写 seed 数据

Step 2: 🔧 后端开发
  → 编写 Zod 验证 Schema
  → 编写 Service 层 (业务逻辑)
  → 编写 API Route Handlers (Next.js Route Handlers)
  → 错误处理 + 鉴权中间件

Step 3: 🧪 API 测试
  → 使用 HTTP 客户端/脚本测试所有 API 端点
  → 验证 CRUD + 边界条件 + 权限控制

Step 4: 🎨 UI 风格确认
  → V1 版本参照原版 Admin UI 布局与交互还原
  → 用 Shadcn/UI + Tailwind 实现，保持一致的视觉风格
  → 确认页面布局、交互模式和操作流程

Step 5: 💻 前端页面开发
  → 页面组件开发 (列表/表单/详情)
  → 接入 API (TanStack Query)
  → 表格/筛选/分页/弹窗等交互逻辑

Step 6: 🧪 Playwright E2E 测试
  → 编写覆盖 PRD 中所有交互逻辑的测试用例
  → 测试通过后模块完结，进入下一模块
```

---

## 五、M0 基础设施模块 — 详细设计

### 5.1 数据库表设计 (第一批)

```
核心基础表:
├── system_admin          # 管理员表 (id, account, password, name, phone, role_ids, status, last_ip, last_time)
├── system_role           # 角色表 (id, name, rules, status)
├── system_menu           # 菜单表 (id, pid, name, icon, path, component, sort, is_show, status)
├── system_config         # 系统配置表 (id, key, value, type, group, desc)
├── system_config_tab     # 配置分类表 (id, pid, title, type, sort, status)
├── system_log            # 操作日志表 (id, admin_id, admin_name, path, method, ip, ua, created_at)
├── system_attachment     # 附件表 (id, name, path, type, size, category_id)
└── system_attachment_category # 附件分类表 (id, pid, name)
```

### 5.2 API 端点设计

```
Auth:
  POST   /api/admin/auth/login          # 管理员登录
  POST   /api/admin/auth/logout         # 退出登录
  GET    /api/admin/auth/info           # 获取当前管理员信息+菜单

Admin 管理员:
  GET    /api/admin/admins              # 管理员列表
  POST   /api/admin/admins              # 添加管理员
  PUT    /api/admin/admins/:id          # 编辑管理员
  DELETE /api/admin/admins/:id          # 删除管理员

Role 角色:
  GET    /api/admin/roles               # 角色列表
  POST   /api/admin/roles               # 添加角色
  PUT    /api/admin/roles/:id           # 编辑角色
  DELETE /api/admin/roles/:id           # 删除角色

Menu 菜单:
  GET    /api/admin/menus               # 菜单树
  POST   /api/admin/menus               # 添加菜单
  PUT    /api/admin/menus/:id           # 编辑菜单
  DELETE /api/admin/menus/:id           # 删除菜单

Config 配置:
  GET    /api/admin/config/:key         # 获取配置
  POST   /api/admin/config/save         # 保存配置

Upload:
  POST   /api/common/upload             # 文件上传
```

### 5.3 Admin 布局框架

```
┌─────────────────────────────────────────────────┐
│  顶部导航栏 (Logo / 搜索 / 通知 / 管理员头像)    │
├──────────┬──────────────────────────────────────┤
│          │                                      │
│  侧边栏   │         主内容区域                    │
│  菜单导航  │    ┌──────────────────────────┐     │
│          │    │  面包屑导航                │     │
│  - 控制台  │    ├──────────────────────────┤     │
│  - 用户   │    │                          │     │
│  - 商品   │    │    页面内容               │     │
│  - 订单   │    │                          │     │
│  - 营销   │    │                          │     │
│  - 分销   │    │                          │     │
│  - 财务   │    │                          │     │
│  - 内容   │    └──────────────────────────┘     │
│  - 客服   │                                      │
│  - 装修   │                                      │
│  - 设置   │                                      │
│  - 维护   │                                      │
│          │                                      │
└──────────┴──────────────────────────────────────┘
```

---

## 六、代码质量约束 (贯穿全项目)

| 规则 | 阈值 |
|------|------|
| 单文件行数 | ≤ 500 行 (400行预警, 1000行禁止) |
| 单函数行数 | ≤ 40 行 |
| 单组件行数 | > 200 行评估拆分 |
| 文件职责 | 一个文件只做一件事 (SRP) |
| 视图/逻辑分离 | 禁止 God Component，业务逻辑抽取到 hooks/services |
| 命名 | 必须揭示意图，禁止 data/info/helper/temp 作唯一名称 |
| 重复代码 | 提取为 Hooks / Utils / Service |

---

## 七、分形文档规则 (贯穿全项目)

```
每个有意义的目录自动维护 README.md:

L1 (根目录 README.md):     系统宪法 + 目录地图
L2 (模块目录 README.md):   模块职责 + 文件清单 + 关键观察
L3 (文件头注释):           [INPUT] / [OUTPUT] / [POS] / [PROTOCOLS]

任何 GUI、API 改动 → 先更新文档 → 再改代码
```

---

## 八、开发里程碑时间线

| 里程碑 | 内容 | 交付物 |
|--------|------|--------|
| **MS-0** | 项目初始化 + PRD 文档 | 脚手架 + PRD.md |
| **MS-1** | M0: Auth + RBAC + Layout + 配置 | Admin 可登录 + 侧边栏导航 |
| **MS-2** | M1: 用户管理 (完整闭环) | 用户 CRUD + E2E 测试通过 |
| **MS-3** | M2: 商品管理 (含 SKU) | 商品管理全流程 + E2E |
| **MS-4** | M3: 订单管理 | 订单状态流转全闭环 + E2E |
| **MS-5** | M4: 营销中心 (优惠券+积分优先) | 核心营销功能 + E2E |
| **MS-6** | M5+M6: 分销+财务 | 分销体系+财务报表 + E2E |
| **MS-7** | M7~M11: 辅助系统 | 内容/客服/装修/设置/维护 |
| **MS-8** | M12: PC 商城前端 | 完整购物流程 + E2E |
| **MS-9** | Docker 部署 + 全量测试 | 一键部署 + 全通过 |

---

## 九、风险与决策记录

| 决策点 | 选择 | 理由 |
|--------|------|------|
| ORM | Prisma | TypeScript 原生支持, 自动生成类型, 迁移工具完善 |
| 数据库 | PostgreSQL | 功能更强大, JSON 支持好, 适合复杂查询 |
| 认证方案 | 自研 JWT (jose库) | Admin后台+商城前台双端隔离, 比 NextAuth 更灵活 |
| 状态管理 | Zustand | 轻量, 无 Provider 嵌套, 适合中等复杂度 |
| DIY装修 | 分阶段实现 | 拖拽编辑器复杂度高, 放到 Phase 3 |
| 支付集成 | Mock 先行 | 先用模拟支付, 后续接入真实支付渠道 |
| 微信相关 | 暂缓 | Web 端优先, 微信公众号/小程序对接放最后 |

---

## 十、下一步行动

确认此计划后，立即开始 **MS-0: 项目初始化**：

1. `npx create-next-app@14` 初始化项目
2. 配置 TypeScript strict mode、Tailwind、Shadcn/UI
3. 配置 Prisma + PostgreSQL + Redis
4. 配置 Playwright
5. 搭建 M0 基础设施 (Auth + RBAC + Admin Layout)
6. 生成初始 PRD 文档
7. 建立分形文档体系

> **请确认此计划是否满足需求，或需要调整哪些部分，然后我们开始实施。**

---

## 附录：版权与合规说明

| 项目 | 策略 |
|------|------|
| 项目名称 | ONETECH |
| 功能需求 | 自主设计的功能架构，PRD 文档自主编写 |
| 代码实现 | 100% 独立重写，技术栈完全不同（PHP→TS, Vue→React） |
| UI 设计 | V1 版本参照原版布局还原，后续迭代形成自有风格 |
| 素材资源 | 所有图片/图标/文案均自行制作或使用开源素材 |
| 开源协议 | 原项目 Apache-2.0 允许参考；本项目独立选择协议 |
