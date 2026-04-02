"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatDate } from "@/lib/utils";
import { Plus, Edit, Trash2 } from "lucide-react";

interface ArticleItem {
  id: number; title: string; author: string | null; image: string | null;
  synopsis: string | null; views: number; sort: number; status: boolean; createdAt: string;
  category: { id: number; name: string } | null;
}

interface CategoryItem { id: number; name: string; sort: number; status: boolean }

export default function ContentPage() {
  const table = useDataTable<ArticleItem>({ endpoint: "/api/admin/content/articles" });
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [showArticleDialog, setShowArticleDialog] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catName, setCatName] = useState("");
  const [articleForm, setArticleForm] = useState({
    title: "", content: "", categoryId: undefined as number | undefined,
    author: "", synopsis: "", sort: 0, status: true,
  });

  async function fetchCategories() {
    const res = await adminApi.get<CategoryItem[]>("/api/admin/content/categories");
    setCategories(res.data);
  }

  useEffect(() => { table.fetchData(1); fetchCategories(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSaveArticle() {
    await adminApi.post("/api/admin/content/articles", articleForm);
    setShowArticleDialog(false);
    table.fetchData(1);
  }

  async function handleDeleteArticle(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/content/articles/${id}`);
    table.fetchData(table.page);
  }

  async function handleSaveCategory() {
    if (editingCatId) {
      await adminApi.put(`/api/admin/content/categories/${editingCatId}`, { name: catName });
    } else {
      await adminApi.post("/api/admin/content/categories", { name: catName });
    }
    setShowCategoryDialog(false);
    fetchCategories();
  }

  async function handleDeleteCategory(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/content/categories/${id}`);
    fetchCategories();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">内容管理</h1>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Categories Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">文章分类</CardTitle>
              <Button size="sm" variant="ghost" onClick={() => { setEditingCatId(null); setCatName(""); setShowCategoryDialog(true); }}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-accent">
                <span className="text-sm">{c.name}</span>
                <div className="flex gap-0.5">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => { setEditingCatId(c.id); setCatName(c.name); setShowCategoryDialog(true); }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleDeleteCategory(c.id)}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Articles Table */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">文章列表</CardTitle>
              <Button size="sm" onClick={() => { setArticleForm({ title: "", content: "", categoryId: undefined, author: "", synopsis: "", sort: 0, status: true }); setShowArticleDialog(true); }}>
                <Plus className="h-4 w-4 mr-1" /> 添加文章
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>标题</TableHead><TableHead>分类</TableHead>
                  <TableHead>浏览量</TableHead><TableHead>状态</TableHead><TableHead>发布时间</TableHead><TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.data.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.id}</TableCell>
                    <TableCell className="font-medium max-w-xs truncate">{a.title}</TableCell>
                    <TableCell>{a.category?.name || "-"}</TableCell>
                    <TableCell>{a.views}</TableCell>
                    <TableCell><Badge variant={a.status ? "default" : "secondary"}>{a.status ? "显示" : "隐藏"}</Badge></TableCell>
                    <TableCell>{formatDate(a.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteArticle(a.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {table.data.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <DataTablePagination page={table.page} totalPages={table.totalPages} total={table.total} onPageChange={(p) => table.fetchData(p)} />
          </CardContent>
        </Card>
      </div>

      {/* Article Dialog */}
      <Dialog open={showArticleDialog} onOpenChange={setShowArticleDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>添加文章</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>标题</Label><Input value={articleForm.title} onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} /></div>
            <div><Label>作者</Label><Input value={articleForm.author} onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })} /></div>
            <div><Label>摘要</Label><Input value={articleForm.synopsis} onChange={(e) => setArticleForm({ ...articleForm, synopsis: e.target.value })} /></div>
            <div><Label>内容</Label><Textarea value={articleForm.content} onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })} rows={8} /></div>
            <div className="flex items-center gap-2"><Label>状态</Label><Switch checked={articleForm.status} onCheckedChange={(v) => setArticleForm({ ...articleForm, status: v })} /></div>
            <Button onClick={handleSaveArticle} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingCatId ? "编辑分类" : "添加分类"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>分类名称</Label><Input value={catName} onChange={(e) => setCatName(e.target.value)} /></div>
            <Button onClick={handleSaveCategory} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
