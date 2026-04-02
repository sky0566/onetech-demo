/**
 * [INPUT]:  None
 * [OUTPUT]: Typed constant values
 * [POS]:    Application-wide constants — sidebar menu definitions, status maps
 */

export const APP_NAME = "ONETECH";

export const ADMIN_SIDEBAR_MENUS = [
  {
    key: "dashboard",
    label: "控制台",
    icon: "LayoutDashboard",
    path: "/admin",
  },
  {
    key: "users",
    label: "用户管理",
    icon: "Users",
    path: "/admin/users",
  },
  {
    key: "products",
    label: "商品管理",
    icon: "Package",
    path: "/admin/products",
    children: [
      { key: "product-list", label: "商品列表", path: "/admin/products" },
      { key: "product-category", label: "商品分类", path: "/admin/products/category" },
      { key: "product-comment", label: "商品评论", path: "/admin/products/comments" },
      { key: "product-shipping", label: "运费模板", path: "/admin/products/shipping" },
    ],
  },
  {
    key: "orders",
    label: "订单管理",
    icon: "ShoppingCart",
    path: "/admin/orders",
  },
  {
    key: "marketing",
    label: "营销管理",
    icon: "Megaphone",
    path: "/admin/marketing",
    children: [
      { key: "coupon", label: "优惠券", path: "/admin/marketing/coupons" },
      { key: "points", label: "积分管理", path: "/admin/marketing/points" },
      { key: "bargain", label: "砍价活动", path: "/admin/marketing/bargain" },
      { key: "group-buy", label: "拼团活动", path: "/admin/marketing/group-buy" },
      { key: "flash-sale", label: "秒杀活动", path: "/admin/marketing/flash-sale" },
      { key: "recharge", label: "充值方案", path: "/admin/marketing/recharge" },
      { key: "sign-in", label: "签到配置", path: "/admin/marketing/sign-in" },
    ],
  },
  {
    key: "distribution",
    label: "分销管理",
    icon: "Share2",
    path: "/admin/distribution",
  },
  {
    key: "finance",
    label: "财务管理",
    icon: "Wallet",
    path: "/admin/finance",
  },
  {
    key: "content",
    label: "内容管理",
    icon: "FileText",
    path: "/admin/content",
  },
  {
    key: "service",
    label: "客服管理",
    icon: "Headphones",
    path: "/admin/service",
  },
  {
    key: "decoration",
    label: "装修管理",
    icon: "Paintbrush",
    path: "/admin/decoration",
  },
  {
    key: "settings",
    label: "系统设置",
    icon: "Settings",
    path: "/admin/settings",
    children: [
      { key: "sys-config", label: "系统配置", path: "/admin/settings/config" },
      { key: "sys-admins", label: "管理员", path: "/admin/settings/admins" },
      { key: "sys-roles", label: "角色管理", path: "/admin/settings/roles" },
      { key: "sys-menus", label: "菜单管理", path: "/admin/settings/menus" },
    ],
  },
  {
    key: "maintenance",
    label: "系统维护",
    icon: "Wrench",
    path: "/admin/maintenance",
    children: [
      { key: "sys-log", label: "操作日志", path: "/admin/maintenance/logs" },
      { key: "sys-files", label: "文件管理", path: "/admin/maintenance/files" },
    ],
  },
] as const;

export type SidebarMenuKey = (typeof ADMIN_SIDEBAR_MENUS)[number]["key"];
