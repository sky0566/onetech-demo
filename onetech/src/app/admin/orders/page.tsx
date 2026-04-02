"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTableToolbar, DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { formatMoney, formatDate } from "@/lib/utils";
import { Eye } from "lucide-react";
import Link from "next/link";

interface OrderItem {
  id: number;
  orderNo: string;
  userId: number;
  totalPrice: number;
  payPrice: number;
  payPostage: number;
  status: number;
  refundStatus: number;
  realName: string;
  phone: string;
  createdAt: string;
  user: { id: number; nickname: string; avatarUrl: string | null };
  items: { id: number; productName: string; quantity: number; price: number }[];
}

const STATUS_MAP: Record<number, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  0: { label: "待付款", variant: "secondary" },
  1: { label: "已付款", variant: "default" },
  2: { label: "已发货", variant: "outline" },
  3: { label: "已收货", variant: "outline" },
  4: { label: "已完成", variant: "default" },
  5: { label: "已取消", variant: "destructive" },
};

const STATUS_TABS = [
  { label: "全部", value: "all" },
  { label: "待付款", value: "0" },
  { label: "待发货", value: "1" },
  { label: "待收货", value: "2" },
  { label: "已收货", value: "3" },
  { label: "已完成", value: "4" },
];

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("all");
  const table = useDataTable<OrderItem>({ endpoint: "/api/admin/orders" });

  useEffect(() => {
    const extra: Record<string, string> = {};
    if (activeTab !== "all") extra.status = activeTab;
    table.fetchData(1, extra);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSearch() {
    const extra: Record<string, string> = {};
    if (activeTab !== "all") extra.status = activeTab;
    table.fetchData(1, extra);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">订单管理</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader>
          <DataTableToolbar keyword={table.keyword} onKeywordChange={table.setKeyword} onSearch={handleSearch} loading={table.loading} />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>用户</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>实付金额</TableHead>
                <TableHead>收货人</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>下单时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((order) => {
                const st = STATUS_MAP[order.status] || { label: "未知", variant: "secondary" as const };
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm">{order.orderNo}</TableCell>
                    <TableCell>{order.user.nickname}</TableCell>
                    <TableCell className="max-w-xs">
                      {order.items.map((item) => (
                        <div key={item.id} className="text-sm truncate">{item.productName} x{item.quantity}</div>
                      ))}
                    </TableCell>
                    <TableCell className="font-medium">{formatMoney(order.payPrice)}</TableCell>
                    <TableCell>{order.realName}</TableCell>
                    <TableCell>
                      <Badge variant={st.variant}>{st.label}</Badge>
                      {order.refundStatus > 0 && <Badge variant="destructive" className="ml-1">退款</Badge>}
                    </TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                    <TableCell>
                      <Link href={`/admin/orders/${order.id}`} className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-7 px-2.5">
                        <Eye className="h-4 w-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
              {table.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">暂无数据</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <DataTablePagination page={table.page} totalPages={table.totalPages} total={table.total} onPageChange={(p) => table.fetchData(p)} />
        </CardContent>
      </Card>
    </div>
  );
}
