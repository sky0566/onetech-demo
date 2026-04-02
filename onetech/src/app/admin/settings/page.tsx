"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/lib/admin-api";

interface ConfigItem { id: number; key: string; value: string; type: string; label: string; remark: string | null }

const CONFIG_GROUPS = [
  { label: "基础设置", value: "basic" },
  { label: "存储设置", value: "storage" },
  { label: "支付设置", value: "payment" },
  { label: "短信设置", value: "sms" },
  { label: "物流设置", value: "logistics" },
];

export default function SettingsPage() {
  const [activeGroup, setActiveGroup] = useState("basic");
  const [configs, setConfigs] = useState<ConfigItem[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function fetchConfigs(group: string) {
    try {
      const res = await adminApi.get<ConfigItem[]>(`/api/admin/config/${group}`);
      setConfigs(res.data);
      const vals: Record<string, string> = {};
      for (const c of res.data) vals[c.key] = c.value;
      setValues(vals);
    } catch {
      setConfigs([]);
      setValues({});
    }
  }

  useEffect(() => { fetchConfigs(activeGroup); }, [activeGroup]);

  async function handleSave() {
    setSaving(true);
    try {
      const configsList = Object.entries(values).map(([key, value]) => ({
        key,
        value,
        label: configs.find((c) => c.key === key)?.label || key,
      }));
      await adminApi.put(`/api/admin/config/${activeGroup}`, { configs: configsList });
    } catch { /* handled */ }
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">系统设置</h1>

      <Tabs value={activeGroup} onValueChange={setActiveGroup}>
        <TabsList>
          {CONFIG_GROUPS.map((g) => (
            <TabsTrigger key={g.value} value={g.value}>{g.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{CONFIG_GROUPS.find((g) => g.value === activeGroup)?.label}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {configs.length > 0 ? (
            configs.map((c) => (
              <div key={c.key} className="grid grid-cols-3 items-center gap-4">
                <Label className="text-right">{c.label}</Label>
                <div className="col-span-2">
                  {c.type === "boolean" ? (
                    <Switch checked={values[c.key] === "true"} onCheckedChange={(v) => setValues({ ...values, [c.key]: String(v) })} />
                  ) : (
                    <Input value={values[c.key] || ""} onChange={(e) => setValues({ ...values, [c.key]: e.target.value })} />
                  )}
                  {c.remark && <p className="text-xs text-muted-foreground mt-1">{c.remark}</p>}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              该分组暂无配置项，保存时将自动创建
            </div>
          )}
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>{saving ? "保存中..." : "保存配置"}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
