"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DataTableToolbar, DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatDate, formatMoney } from "@/lib/utils";
import { Plus, Eye, Edit, Trash2 } from "lucide-react";

interface UserItem {
  id: number;
  nickname: string;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
  realName: string | null;
  sex: number;
  balance: number;
  integral: number;
  isPromoter: boolean;
  status: boolean;
  lastLogin: string | null;
  createdAt: string;
  group: { id: number; name: string } | null;
  level: { id: number; name: string } | null;
  tags: { id: number; name: string }[];
}

export default function UsersPage() {
  const table = useDataTable<UserItem>({ endpoint: "/api/admin/users" });
  const [showDialog, setShowDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [detailUser, setDetailUser] = useState<UserItem | null>(null);
  const [form, setForm] = useState({ nickname: "", phone: "", email: "", realName: "", sex: 0, status: true });

  useEffect(() => { table.fetchData(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function openCreate() {
    setEditingUser(null);
    setForm({ nickname: "", phone: "", email: "", realName: "", sex: 0, status: true });
    setShowDialog(true);
  }

  function openEdit(user: UserItem) {
    setEditingUser(user);
    setForm({
      nickname: user.nickname,
      phone: user.phone || "",
      email: user.email || "",
      realName: user.realName || "",
      sex: user.sex,
      status: user.status,
    });
    setShowDialog(true);
  }

  async function handleSave() {
    try {
      if (editingUser) {
        await adminApi.put(`/api/admin/users/${editingUser.id}`, form);
      } else {
        await adminApi.post("/api/admin/users", form);
      }
      setShowDialog(false);
      table.fetchData(table.page);
    } catch { /* toast */ }
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除该用户？")) return;
    try {
      await adminApi.delete(`/api/admin/users/${id}`);
      table.fetchData(table.page);
    } catch { /* toast */ }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">用户管理</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> 添加用户</Button>
      </div>

      <Card>
        <CardHeader>
          <DataTableToolbar
            keyword={table.keyword}
            onKeywordChange={table.setKeyword}
            onSearch={() => table.fetchData(1)}
            loading={table.loading}
          />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>昵称</TableHead>
                <TableHead>手机</TableHead>
                <TableHead>分组</TableHead>
                <TableHead>等级</TableHead>
                <TableHead>余额</TableHead>
                <TableHead>积分</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>注册时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.data.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.id}</TableCell>
                  <TableCell className="font-medium">{user.nickname}</TableCell>
                  <TableCell>{user.phone || "-"}</TableCell>
                  <TableCell>{user.group?.name || "-"}</TableCell>
                  <TableCell>{user.level?.name || "-"}</TableCell>
                  <TableCell>{formatMoney(user.balance)}</TableCell>
                  <TableCell>{user.integral}</TableCell>
                  <TableCell>
                    <Badge variant={user.status ? "default" : "secondary"}>
                      {user.status ? "正常" : "禁用"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setDetailUser(user)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(user)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(user.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {table.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <DataTablePagination
            page={table.page}
            totalPages={table.totalPages}
            total={table.total}
            onPageChange={(p) => table.fetchData(p)}
          />
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUser ? "编辑用户" : "添加用户"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>昵称 *</Label>
              <Input value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
            </div>
            <div>
              <Label>手机号</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <Label>邮箱</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label>真实姓名</Label>
              <Input value={form.realName} onChange={(e) => setForm({ ...form, realName: e.target.value })} />
            </div>
            <div>
              <Label>性别</Label>
              <Select value={String(form.sex)} onValueChange={(v) => setForm({ ...form, sex: Number(v) })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">未知</SelectItem>
                  <SelectItem value="1">男</SelectItem>
                  <SelectItem value="2">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label>状态</Label>
              <Switch checked={form.status} onCheckedChange={(v) => setForm({ ...form, status: v })} />
            </div>
            <Button onClick={handleSave} className="w-full">保存</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailUser} onOpenChange={() => setDetailUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>用户详情</DialogTitle>
          </DialogHeader>
          {detailUser && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-muted-foreground">ID:</span> {detailUser.id}</div>
              <div><span className="text-muted-foreground">昵称:</span> {detailUser.nickname}</div>
              <div><span className="text-muted-foreground">手机:</span> {detailUser.phone || "-"}</div>
              <div><span className="text-muted-foreground">邮箱:</span> {detailUser.email || "-"}</div>
              <div><span className="text-muted-foreground">真实姓名:</span> {detailUser.realName || "-"}</div>
              <div><span className="text-muted-foreground">性别:</span> {["未知", "男", "女"][detailUser.sex]}</div>
              <div><span className="text-muted-foreground">余额:</span> {formatMoney(detailUser.balance)}</div>
              <div><span className="text-muted-foreground">积分:</span> {detailUser.integral}</div>
              <div><span className="text-muted-foreground">分组:</span> {detailUser.group?.name || "-"}</div>
              <div><span className="text-muted-foreground">等级:</span> {detailUser.level?.name || "-"}</div>
              <div><span className="text-muted-foreground">分销员:</span> {detailUser.isPromoter ? "是" : "否"}</div>
              <div><span className="text-muted-foreground">状态:</span> {detailUser.status ? "正常" : "禁用"}</div>
              <div className="col-span-2">
                <span className="text-muted-foreground">标签:</span>{" "}
                {detailUser.tags.map((t) => (<Badge key={t.id} variant="outline" className="mr-1">{t.name}</Badge>))}
                {detailUser.tags.length === 0 && "-"}
              </div>
              <div><span className="text-muted-foreground">最后登录:</span> {detailUser.lastLogin ? formatDate(detailUser.lastLogin) : "-"}</div>
              <div><span className="text-muted-foreground">注册时间:</span> {formatDate(detailUser.createdAt)}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
