"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/lib/admin-api";
import { Plus, Edit, Trash2 } from "lucide-react";

interface TagItem { id: number; name: string; createdAt: string }

export default function UserTagsPage() {
  const [tags, setTags] = useState<TagItem[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");

  async function fetchTags() {
    const res = await adminApi.get<TagItem[]>("/api/admin/users/tags");
    setTags(res.data);
  }

  useEffect(() => { fetchTags(); }, []);

  function openCreate() { setEditingId(null); setName(""); setShowDialog(true); }
  function openEdit(t: TagItem) { setEditingId(t.id); setName(t.name); setShowDialog(true); }

  async function handleSave() {
    if (editingId) {
      await adminApi.put(`/api/admin/users/tags/${editingId}`, { name });
    } else {
      await adminApi.post("/api/admin/users/tags", { name });
    }
    setShowDialog(false);
    fetchTags();
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/users/tags/${id}`);
    fetchTags();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">用户标签</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> 添加标签</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>标签名称</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tags.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.id}</TableCell>
                  <TableCell><Badge variant="outline">{t.name}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(t)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "编辑标签" : "添加标签"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>标签名称</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
