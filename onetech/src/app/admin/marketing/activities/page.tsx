"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface ActivityItem {
  id: number; title: string; price: number;
  startTime: string; endTime: string; status: boolean;
  quota?: number; used?: number; peopleNum?: number;
}

const ACTIVITY_TYPES = [
  { label: "砍价活动", value: "bargain" },
  { label: "拼团活动", value: "groupbuy" },
  { label: "秒杀活动", value: "flashsale" },
];

export default function ActivitiesPage() {
  const [activeType, setActiveType] = useState("bargain");
  const table = useDataTable<ActivityItem>({ endpoint: "/api/admin/marketing/activities" });

  useEffect(() => {
    table.fetchData(1, { type: activeType });
  }, [activeType]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/marketing/activities?type=${activeType}&id=${id}`);
    table.fetchData(table.page, { type: activeType });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">营销活动</h1>

      <Tabs value={activeType} onValueChange={setActiveType}>
        <TabsList>
          {ACTIVITY_TYPES.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>活动名称</TableHead>
                <TableHead>活动价格</TableHead>
                <TableHead>名额</TableHead>
                <TableHead>开始时间</TableHead>
                <TableHead>结束时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>{a.id}</TableCell>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>{formatMoney(a.price)}</TableCell>
                  <TableCell>{a.used ?? 0}/{a.quota || "∞"}</TableCell>
                  <TableCell>{formatDate(a.startTime)}</TableCell>
                  <TableCell>{formatDate(a.endTime)}</TableCell>
                  <TableCell><Badge variant={a.status ? "default" : "secondary"}>{a.status ? "进行中" : "已结束"}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(a.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {table.data.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          <DataTablePagination page={table.page} totalPages={table.totalPages} total={table.total} onPageChange={(p) => table.fetchData(p, { type: activeType })} />
        </CardContent>
      </Card>
    </div>
  );
}
