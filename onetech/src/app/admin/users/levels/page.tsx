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

interface LevelItem {
  id: number; name: string; grade: number; icon: string | null;
  experience: number; discount: number; status: boolean;
}

export default function UserLevelsPage() {
  const [levels, setLevels] = useState<LevelItem[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", grade: 1, experience: 0, discount: 100, status: true });

  async function fetchLevels() {
    const res = await adminApi.get<LevelItem[]>("/api/admin/users/levels");
    setLevels(res.data);
  }

  useEffect(() => { fetchLevels(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ name: "", grade: levels.length + 1, experience: 0, discount: 100, status: true });
    setShowDialog(true);
  }

  function openEdit(l: LevelItem) {
    setEditingId(l.id);
    setForm({ name: l.name, grade: l.grade, experience: l.experience, discount: l.discount, status: l.status });
    setShowDialog(true);
  }

  async function handleSave() {
    if (editingId) {
      await adminApi.put(`/api/admin/users/levels/${editingId}`, form);
    } else {
      await adminApi.post("/api/admin/users/levels", form);
    }
    setShowDialog(false);
    fetchLevels();
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除？")) return;
    await adminApi.delete(`/api/admin/users/levels/${id}`);
    fetchLevels();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">用户等级</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> 添加等级</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>等级</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>所需经验</TableHead>
                <TableHead>折扣</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {levels.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>Lv.{l.grade}</TableCell>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell>{l.experience}</TableCell>
                  <TableCell>{l.discount}%</TableCell>
                  <TableCell>
                    <Badge variant={l.status ? "default" : "secondary"}>
                      {l.status ? "启用" : "禁用"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(l)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(l.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "编辑等级" : "添加等级"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>等级名称</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>等级序号</Label><Input type="number" value={form.grade} onChange={(e) => setForm({ ...form, grade: Number(e.target.value) })} /></div>
            <div><Label>所需经验值</Label><Input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} /></div>
            <div><Label>折扣 (%)</Label><Input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} /></div>
            <div className="flex items-center gap-2">
              <Label>状态</Label>
              <Switch checked={form.status} onCheckedChange={(v) => setForm({ ...form, status: v })} />
            </div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
