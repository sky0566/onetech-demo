"use client";

import { useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableToolbar, DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";

interface RefundItem {
  id: number; refundNo: string; reason: string; refundPrice: number;
  status: number; createdAt: string;
  order: { orderNo: string; userId: number; totalPrice: number };
}

const REFUND_STATUS: Record<number, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  0: { label: "待处理", variant: "secondary" },
  1: { label: "已同意", variant: "default" },
  2: { label: "已拒绝", variant: "destructive" },
  3: { label: "已退款", variant: "outline" },
};

export default function RefundsPage() {
  const table = useDataTable<RefundItem>({ endpoint: "/api/admin/orders/refunds" });

  useEffect(() => { table.fetchData(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleAction(id: number, status: number) {
    const msg = status === 1 ? "确定同意退款？" : status === 2 ? "确定拒绝退款？" : "确定执行退款？";
    if (!confirm(msg)) return;
    await adminApi.post("/api/admin/orders/refunds", { id, status });
    table.fetchData(table.page);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">售后订单</h1>

      <Card>
        <CardHeader>
          <DataTableToolbar keyword={table.keyword} onKeywordChange={table.setKeyword} onSearch={() => table.fetchData(1)} loading={table.loading} />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>退款单号</TableHead>
                <TableHead>订单号</TableHead>
                <TableHead>退款原因</TableHead>
                <TableHead>退款金额</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((r) => {
                const st = REFUND_STATUS[r.status] || { label: "未知", variant: "secondary" as const };
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-sm">{r.refundNo}</TableCell>
                    <TableCell className="font-mono text-sm">{r.order.orderNo}</TableCell>
                    <TableCell className="max-w-xs truncate">{r.reason}</TableCell>
                    <TableCell className="font-medium">{formatMoney(r.refundPrice)}</TableCell>
                    <TableCell><Badge variant={st.variant}>{st.label}</Badge></TableCell>
                    <TableCell>{formatDate(r.createdAt)}</TableCell>
                    <TableCell>
                      {r.status === 0 && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="default" onClick={() => handleAction(r.id, 1)}>同意</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleAction(r.id, 2)}>拒绝</Button>
                        </div>
                      )}
                      {r.status === 1 && (
                        <Button size="sm" onClick={() => handleAction(r.id, 3)}>执行退款</Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {table.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">暂无数据</TableCell>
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
