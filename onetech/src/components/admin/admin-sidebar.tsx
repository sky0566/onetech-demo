"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Megaphone,
  Share2,
  Wallet,
  FileText,
  Headphones,
  Paintbrush,
  Settings,
  Wrench,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Megaphone,
  Share2,
  Wallet,
  FileText,
  Headphones,
  Paintbrush,
  Settings,
  Wrench,
};

interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  path: string;
  children?: { key: string; label: string; path: string }[];
}

const MENUS: MenuItem[] = [
  { key: "dashboard", label: "控制台", icon: "LayoutDashboard", path: "/admin" },
  { key: "users", label: "用户管理", icon: "Users", path: "/admin/users" },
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
  { key: "orders", label: "订单管理", icon: "ShoppingCart", path: "/admin/orders" },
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
  { key: "distribution", label: "分销管理", icon: "Share2", path: "/admin/distribution" },
  { key: "finance", label: "财务管理", icon: "Wallet", path: "/admin/finance" },
  { key: "content", label: "内容管理", icon: "FileText", path: "/admin/content" },
  { key: "service", label: "客服管理", icon: "Headphones", path: "/admin/service" },
  { key: "decoration", label: "装修管理", icon: "Paintbrush", path: "/admin/decoration" },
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
];

interface AdminSidebarProps {
  collapsed: boolean;
}

export function AdminSidebar({ collapsed }: AdminSidebarProps) {
  const pathname = usePathname();
  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    const active = MENUS.find(
      (m) =>
        m.children?.some((c) => pathname.startsWith(c.path)) ||
        pathname === m.path
    );
    return active?.children ? [active.key] : [];
  });

  function toggleSubmenu(key: string) {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function isActive(path: string, exact = false): boolean {
    if (exact) return pathname === path;
    return pathname === path || pathname.startsWith(path + "/");
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r bg-white transition-all duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            O
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight">ONETECH</span>
          )}
        </Link>
      </div>

      {/* Menu */}
      <ScrollArea className="h-[calc(100vh-3.5rem)]">
        <nav className="p-2">
          {MENUS.map((menu) => {
            const Icon = menu.icon ? iconMap[menu.icon] : null;
            const hasChildren = !!menu.children?.length;
            const isOpen = openKeys.includes(menu.key);
            const active = hasChildren
              ? menu.children!.some((c) => isActive(c.path))
              : isActive(menu.path, menu.key === "dashboard");

            if (hasChildren) {
              return (
                <div key={menu.key}>
                  <button
                    onClick={() => toggleSubmenu(menu.key)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                      active
                        ? "text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{menu.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform",
                            isOpen && "rotate-180"
                          )}
                        />
                      </>
                    )}
                  </button>
                  {!collapsed && isOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l pl-4">
                      {menu.children!.map((child) => (
                        <Link
                          key={child.key}
                          href={child.path}
                          className={cn(
                            "block rounded-md px-3 py-1.5 text-sm transition-colors",
                            isActive(child.path)
                              ? "bg-primary/10 text-primary font-medium"
                              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                          )}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={menu.key}
                href={menu.path}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" />}
                {!collapsed && <span>{menu.label}</span>}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
    </aside>
  );
}
