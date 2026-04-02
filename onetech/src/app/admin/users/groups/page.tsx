"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/lib/admin-api";
import { Plus, Edit, Trash2 } from "lucide-react";

interface GroupItem { id: number; name: string; createdAt: string }

export default function UserGroupsPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");

  async function fetchGroups() {
    const res = await adminApi.get<GroupItem[]>("/api/admin/users/groups");
    setGroups(res.data);
  }

  useEffect(() => { fetchGroups(); }, []);

  function openCreate() { setEditingId(null); setName(""); setShowDialog(true); }
  function openEdit(g: GroupItem) { setEditingId(g.id); setName(g.name); setShowDialog(true); }

  async function handleSave() {
    if (editingId) {
      await adminApi.put(`/api/admin/users/groups/${editingId}`, { name });
    } else {
      await adminApi.post("/api/admin/users/groups", { name });
    }
    setShowDialog(false);
    fetchGroups();
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/users/groups/${id}`);
    fetchGroups();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">用户分组</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> 添加分组</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>分组名称</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>{g.id}</TableCell>
                  <TableCell className="font-medium">{g.name}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(g)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(g.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "编辑分组" : "添加分组"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>分组名称</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
