"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface CouponItem {
  id: number; name: string; type: number; money: number; minPrice: number;
  total: number; used: number; received: number;
  startTime: string | null; endTime: string | null;
  isPermanent: boolean; status: boolean; createdAt: string;
}

export default function CouponsPage() {
  const table = useDataTable<CouponItem>({ endpoint: "/api/admin/marketing/coupons" });
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    name: "", type: 1, money: 0, minPrice: 0, total: 0,
    isPermanent: false, status: true, startTime: "", endTime: "",
  });

  useEffect(() => { table.fetchData(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSave() {
    await adminApi.post("/api/admin/marketing/coupons", {
      ...form,
      startTime: form.startTime || undefined,
      endTime: form.endTime || undefined,
    });
    setShowDialog(false);
    table.fetchData(1);
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/marketing/coupons/${id}`);
    table.fetchData(table.page);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">优惠券管理</h1>
        <Button onClick={() => { setForm({ name: "", type: 1, money: 0, minPrice: 0, total: 0, isPermanent: false, status: true, startTime: "", endTime: "" }); setShowDialog(true); }}>
          <Plus className="h-4 w-4 mr-1" /> 添加优惠券
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>优惠券名称</TableHead>
                <TableHead>面值</TableHead>
                <TableHead>最低消费</TableHead>
                <TableHead>已领/总量</TableHead>
                <TableHead>已使用</TableHead>
                <TableHead>有效期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.id}</TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{formatMoney(c.money)}</TableCell>
                  <TableCell>{formatMoney(c.minPrice)}</TableCell>
                  <TableCell>{c.received}/{c.total || "∞"}</TableCell>
                  <TableCell>{c.used}</TableCell>
                  <TableCell className="text-sm">
                    {c.isPermanent ? "永久" : c.endTime ? `至 ${formatDate(c.endTime)}` : "-"}
                  </TableCell>
                  <TableCell><Badge variant={c.status ? "default" : "secondary"}>{c.status ? "启用" : "停用"}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {table.data.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          <DataTablePagination page={table.page} totalPages={table.totalPages} total={table.total} onPageChange={(p) => table.fetchData(p)} />
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>添加优惠券</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>优惠券名称</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>面值 (分)</Label><Input type="number" value={form.money} onChange={(e) => setForm({ ...form, money: Number(e.target.value) })} /></div>
              <div><Label>最低消费 (分)</Label><Input type="number" value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: Number(e.target.value) })} /></div>
            </div>
            <div><Label>发放总量 (0=不限)</Label><Input type="number" value={form.total} onChange={(e) => setForm({ ...form, total: Number(e.target.value) })} /></div>
            <div className="flex items-center gap-2"><Label>永久有效</Label><Switch checked={form.isPermanent} onCheckedChange={(v) => setForm({ ...form, isPermanent: v })} /></div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
