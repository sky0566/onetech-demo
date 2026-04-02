"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError("");
    setLoading(true);

    try {
      const body: Record<string, string> = { phone, password };
      if (mode === "register") {
        body._action = "register";
        body.nickname = nickname;
      }

      const res = await fetch("/api/shop/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "操作失败");
        return;
      }

      if (mode === "login" && data.data?.token) {
        localStorage.setItem("onetech_shop_token", data.data.token);
        localStorage.setItem("onetech_shop_user", JSON.stringify(data.data.user));
        window.location.href = "/shop/user";
      } else if (mode === "register") {
        setMode("login");
        setError("");
      }
    } catch {
      setError("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card>
        <CardHeader className="text-center">
          <Link href="/shop" className="text-2xl font-bold text-primary mb-2">ONETECH</Link>
          <CardTitle className="text-lg">{mode === "login" ? "用户登录" : "用户注册"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => { setMode(v as "login" | "register"); setError(""); }}>
            <TabsList className="w-full">
              <TabsTrigger value="login" className="flex-1">登录</TabsTrigger>
              <TabsTrigger value="register" className="flex-1">注册</TabsTrigger>
            </TabsList>
          </Tabs>

          {mode === "register" && (
            <div>
              <Label>昵称</Label>
              <Input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="请输入昵称" />
            </div>
          )}
          <div>
            <Label>手机号</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="请输入手机号" type="tel" />
          </div>
          <div>
            <Label>密码</Label>
            <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" type="password" />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button className="w-full" onClick={handleSubmit} disabled={loading}>
            {loading ? "处理中..." : mode === "login" ? "登录" : "注册"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
