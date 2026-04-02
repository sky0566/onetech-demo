"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/admin-api";

interface SignItem { id: number; day: number; integral: number; experience: number }

export default function SignConfigPage() {
  const [configs, setConfigs] = useState<SignItem[]>([]);
  const [editDay, setEditDay] = useState(0);
  const [integral, setIntegral] = useState(0);
  const [experience, setExperience] = useState(0);

  async function fetchConfigs() {
    const res = await adminApi.get<SignItem[]>("/api/admin/marketing/sign");
    setConfigs(res.data);
  }

  useEffect(() => { fetchConfigs(); }, []);

  async function handleSave(day: number) {
    await adminApi.post("/api/admin/marketing/sign", { day, integral, experience });
    setEditDay(0);
    fetchConfigs();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">签到配置</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">连续签到奖励设置</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>天数</TableHead>
                <TableHead>奖励积分</TableHead>
                <TableHead>奖励经验</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const cfg = configs.find((c) => c.day === day);
                const isEditing = editDay === day;
                return (
                  <TableRow key={day}>
                    <TableCell>第 {day} 天</TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input type="number" value={integral} onChange={(e) => setIntegral(Number(e.target.value))} className="w-24" />
                      ) : (
                        cfg?.integral ?? 0
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input type="number" value={experience} onChange={(e) => setExperience(Number(e.target.value))} className="w-24" />
                      ) : (
                        cfg?.experience ?? 0
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => handleSave(day)}>保存</Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditDay(0)}>取消</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => { setEditDay(day); setIntegral(cfg?.integral ?? 0); setExperience(cfg?.experience ?? 0); }}>
                          编辑
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
