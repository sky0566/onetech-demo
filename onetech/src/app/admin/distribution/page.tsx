"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";

interface DistLogItem {
  id: number; userId: number; orderId: number; orderAmount: number;
  level: number; rate: number; amount: number; status: number; createdAt: string;
}

interface DistLevelItem {
  id: number; name: string; grade: number; oneRate: number; twoRate: number;
  orderCount: number; orderAmount: number; status: boolean;
}

export default function DistributionPage() {
  const [activeTab, setActiveTab] = useState("logs");
  const table = useDataTable<DistLogItem>({ endpoint: "/api/admin/finance" });
  const [levels, setLevels] = useState<DistLevelItem[]>([]);

  useEffect(() => {
    if (activeTab === "logs") {
      table.fetchData(1, { type: "distribution" });
    } else {
      adminApi.get<DistLevelItem[]>("/api/admin/finance?type=distribution-levels").then((res) => setLevels(res.data));
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">分销管理</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="logs">分销记录</TabsTrigger>
          <TabsTrigger value="levels">分销等级</TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === "logs" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>推广人ID</TableHead>
                  <TableHead>订单ID</TableHead>
                  <TableHead>订单金额</TableHead>
                  <TableHead>级别</TableHead>
                  <TableHead>佣金比例</TableHead>
                  <TableHead>佣金金额</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.data.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.id}</TableCell>
                    <TableCell>{d.userId}</TableCell>
                    <TableCell>{d.orderId}</TableCell>
                    <TableCell>{formatMoney(d.orderAmount)}</TableCell>
                    <TableCell>{d.level === 1 ? "一级" : "二级"}</TableCell>
                    <TableCell>{d.rate / 10}%</TableCell>
                    <TableCell className="font-medium">{formatMoney(d.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={d.status === 1 ? "default" : d.status === 2 ? "destructive" : "secondary"}>
                        {d.status === 1 ? "已结算" : d.status === 2 ? "已取消" : "待结算"}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(d.createdAt)}</TableCell>
                  </TableRow>
                ))}
                {table.data.length === 0 && (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <DataTablePagination page={table.page} totalPages={table.totalPages} total={table.total} onPageChange={(p) => table.fetchData(p, { type: "distribution" })} />
          </CardContent>
        </Card>
      )}

      {activeTab === "levels" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>等级</TableHead>
                  <TableHead>名称</TableHead>
                  <TableHead>一级佣金</TableHead>
                  <TableHead>二级佣金</TableHead>
                  <TableHead>升级所需订单</TableHead>
                  <TableHead>升级所需金额</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {levels.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>Lv.{l.grade}</TableCell>
                    <TableCell className="font-medium">{l.name}</TableCell>
                    <TableCell>{l.oneRate / 10}%</TableCell>
                    <TableCell>{l.twoRate / 10}%</TableCell>
                    <TableCell>{l.orderCount}</TableCell>
                    <TableCell>{formatMoney(l.orderAmount)}</TableCell>
                    <TableCell><Badge variant={l.status ? "default" : "secondary"}>{l.status ? "启用" : "禁用"}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
