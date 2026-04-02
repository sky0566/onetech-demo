"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTableToolbar, DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney } from "@/lib/utils";
import { Plus, Edit, Trash2, RotateCcw } from "lucide-react";
import Link from "next/link";

interface ProductItem {
  id: number;
  name: string;
  image: string;
  price: number;
  otPrice: number;
  stock: number;
  sales: number;
  status: number;
  isRecycle: boolean;
  sort: number;
  createdAt: string;
  category: { id: number; name: string } | null;
}

const STATUS_TABS = [
  { label: "出售中", value: "1" },
  { label: "仓库中", value: "0" },
  { label: "已售罄", value: "2" },
  { label: "回收站", value: "recycle" },
];

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState("1");
  const isRecycle = activeTab === "recycle";
  const status = isRecycle ? undefined : Number(activeTab);
  const table = useDataTable<ProductItem>({ endpoint: "/api/admin/products" });

  useEffect(() => {
    const extra: Record<string, string> = {};
    if (isRecycle) extra.isRecycle = "true";
    else if (status !== undefined) extra.status = String(status);
    table.fetchData(1, extra);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSearch() {
    const extra: Record<string, string> = {};
    if (isRecycle) extra.isRecycle = "true";
    else if (status !== undefined) extra.status = String(status);
    table.fetchData(1, extra);
  }

  async function handleDelete(id: number) {
    if (!confirm(isRecycle ? "确定彻底删除？" : "确定移入回收站？")) return;
    const url = isRecycle ? `/api/admin/products/${id}?force=true` : `/api/admin/products/${id}`;
    await adminApi.delete(url);
    handleSearch();
  }

  async function handleRestore(id: number) {
    await adminApi.put(`/api/admin/products/${id}`, { _action: "restore" });
    handleSearch();
  }

  const statusBadge = (s: number) => {
    if (s === 1) return <Badge>出售中</Badge>;
    if (s === 0) return <Badge variant="secondary">仓库中</Badge>;
    return <Badge variant="destructive">已售罄</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Link href="/admin/products/create" className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-8 px-2.5 text-sm font-medium"><Plus className="h-4 w-4 mr-1" /> 添加商品</Link>
      </div>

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
                <TableHead>ID</TableHead>
                <TableHead>商品图</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>价格</TableHead>
                <TableHead>库存</TableHead>
                <TableHead>销量</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-muted-foreground">
                      {p.image ? "IMG" : "无图"}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium max-w-xs truncate">{p.name}</TableCell>
                  <TableCell>{p.category?.name || "-"}</TableCell>
                  <TableCell>{formatMoney(p.price)}</TableCell>
                  <TableCell>{p.stock}</TableCell>
                  <TableCell>{p.sales}</TableCell>
                  <TableCell>{statusBadge(p.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {isRecycle ? (
                        <Button variant="ghost" size="sm" onClick={() => handleRestore(p.id)}><RotateCcw className="h-4 w-4" /></Button>
                      ) : (
                        <Link href={`/admin/products/${p.id}`} className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-7 px-2.5"><Edit className="h-4 w-4" /></Link>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {table.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">暂无数据</TableCell>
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
