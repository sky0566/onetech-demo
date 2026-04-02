"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Users,
  ShoppingCart,
  Package,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const STAT_CARDS = [
  {
    title: "今日订单",
    value: "0",
    change: "+0%",
    trend: "up" as const,
    icon: ShoppingCart,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "今日营业额",
    value: "¥0.00",
    change: "+0%",
    trend: "up" as const,
    icon: DollarSign,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "新增用户",
    value: "0",
    change: "+0%",
    trend: "up" as const,
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "在售商品",
    value: "0",
    change: "0",
    trend: "down" as const,
    icon: Package,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
];

function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  color,
  bg,
}: (typeof STAT_CARDS)[number]) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`rounded-lg p-2 ${bg}`}>
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
          {trend === "up" ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span>较昨日 {change}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">控制台</h1>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      {/* Quick Actions + Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: "添加商品", icon: "📦" },
                { label: "订单列表", icon: "📋" },
                { label: "用户列表", icon: "👥" },
                { label: "优惠券", icon: "🎫" },
                { label: "充值方案", icon: "💰" },
                { label: "分销管理", icon: "🔗" },
                { label: "系统设置", icon: "⚙️" },
                { label: "数据备份", icon: "💾" },
              ].map((item) => (
                <button
                  key={item.label}
                  className="flex flex-col items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent transition-colors"
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">最近订单</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground text-sm">
              暂无订单数据
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Placeholder charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">营业额趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              图表将在接入数据后展示
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">订单统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              图表将在接入数据后展示
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
