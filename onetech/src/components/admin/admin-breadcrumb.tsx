"use client";

import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Fragment } from "react";

const BREADCRUMB_MAP: Record<string, string> = {
  admin: "控制台",
  users: "用户管理",
  products: "商品管理",
  category: "商品分类",
  comments: "商品评论",
  shipping: "运费模板",
  orders: "订单管理",
  marketing: "营销管理",
  coupons: "优惠券",
  points: "积分管理",
  bargain: "砍价活动",
  "group-buy": "拼团活动",
  "flash-sale": "秒杀活动",
  recharge: "充值方案",
  "sign-in": "签到配置",
  distribution: "分销管理",
  finance: "财务管理",
  content: "内容管理",
  service: "客服管理",
  decoration: "装修管理",
  settings: "系统设置",
  config: "系统配置",
  admins: "管理员",
  roles: "角色管理",
  menus: "菜单管理",
  maintenance: "系统维护",
  logs: "操作日志",
  files: "文件管理",
};

export function AdminBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length <= 1) return null;

  const crumbs = segments.map((seg, idx) => ({
    label: BREADCRUMB_MAP[seg] || seg,
    path: "/" + segments.slice(0, idx + 1).join("/"),
    isLast: idx === segments.length - 1,
  }));

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb) => (
          <Fragment key={crumb.path}>
            <BreadcrumbItem>
              {crumb.isLast ? (
                <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={crumb.path}>
                  {crumb.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {!crumb.isLast && <BreadcrumbSeparator />}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
