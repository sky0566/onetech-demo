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
import { adminApi } from "@/lib/admin-api";
import { Plus, Edit, Trash2 } from "lucide-react";

interface CategoryItem {
  id: number; parentId: number; name: string; icon: string | null;
  sort: number; isShow: boolean; children?: CategoryItem[];
}

export default function ProductCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", parentId: 0, sort: 0, isShow: true });

  async function fetchCategories() {
    const res = await adminApi.get<CategoryItem[]>("/api/admin/products/categories");
    setCategories(res.data);
  }

  useEffect(() => { fetchCategories(); }, []);

  function openCreate(parentId = 0) {
    setEditingId(null);
    setForm({ name: "", parentId, sort: 0, isShow: true });
    setShowDialog(true);
  }

  function openEdit(c: CategoryItem) {
    setEditingId(c.id);
    setForm({ name: c.name, parentId: c.parentId, sort: c.sort, isShow: c.isShow });
    setShowDialog(true);
  }

  async function handleSave() {
    if (editingId) {
      await adminApi.put(`/api/admin/products/categories/${editingId}`, form);
    } else {
      await adminApi.post("/api/admin/products/categories", form);
    }
    setShowDialog(false);
    fetchCategories();
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/products/categories/${id}`);
    fetchCategories();
  }

  function renderRows(items: CategoryItem[], depth = 0): React.ReactNode {
    return items.map((c) => (
      <> 
        <TableRow key={c.id}>
          <TableCell>{c.id}</TableCell>
          <TableCell>
            <span style={{ paddingLeft: depth * 20 }} className="font-medium">
              {depth > 0 && "└ "}{c.name}
            </span>
          </TableCell>
          <TableCell>{c.sort}</TableCell>
          <TableCell><Badge variant={c.isShow ? "default" : "secondary"}>{c.isShow ? "显示" : "隐藏"}</Badge></TableCell>
          <TableCell>
            <Button variant="ghost" size="sm" onClick={() => openCreate(c.id)}>添加子分类</Button>
            <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Edit className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
          </TableCell>
        </TableRow>
        {c.children && renderRows(c.children, depth + 1)}
      </>
    ));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">商品分类</h1>
        <Button onClick={() => openCreate()}><Plus className="h-4 w-4 mr-1" /> 添加分类</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>分类名称</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>显示</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{renderRows(categories)}</TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "编辑分类" : "添加分类"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>分类名称</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>排序</Label><Input type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })} /></div>
            <div className="flex items-center gap-2"><Label>是否显示</Label><Switch checked={form.isShow} onCheckedChange={(v) => setForm({ ...form, isShow: v })} /></div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
