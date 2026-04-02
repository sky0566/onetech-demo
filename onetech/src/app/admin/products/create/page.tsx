"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminApi } from "@/lib/admin-api";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

interface SkuForm { specs: string; price: number; stock: number; otPrice: number; cost: number }

export default function CreateProductPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", image: "", categoryId: undefined as number | undefined,
    description: "", content: "", price: 0, otPrice: 0, cost: 0,
    stock: 0, unitName: "件", sort: 0, status: 1,
    isHot: false, isBest: false, isNew: false, specType: false,
    isPostage: true, givIntegral: 0,
  });
  const [skus, setSkus] = useState<SkuForm[]>([]);
  const [saving, setSaving] = useState(false);

  function addSku() {
    setSkus([...skus, { specs: "", price: 0, stock: 0, otPrice: 0, cost: 0 }]);
  }

  function updateSku(idx: number, field: keyof SkuForm, value: string | number) {
    const updated = [...skus];
    (updated[idx] as unknown as Record<string, unknown>)[field] = value;
    setSkus(updated);
  }

  function removeSku(idx: number) {
    setSkus(skus.filter((_, i) => i !== idx));
  }

  async function handleSubmit() {
    setSaving(true);
    try {
      await adminApi.post("/api/admin/products", {
        ...form,
        images: form.image ? [form.image] : [],
        skus: form.specType ? skus : [],
      });
      router.push("/admin/products");
    } catch { /* handled */ }
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
        <h1 className="text-2xl font-bold">添加商品</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">基本信息</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>商品名称 *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>商品主图URL</Label><Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="输入图片地址" /></div>
              <div><Label>商品简介</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
              <div><Label>商品详情</Label><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={6} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">价格库存</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>售价 (分)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div><Label>原价 (分)</Label><Input type="number" value={form.otPrice} onChange={(e) => setForm({ ...form, otPrice: Number(e.target.value) })} /></div>
                <div><Label>成本价 (分)</Label><Input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} /></div>
                <div><Label>库存</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>单位</Label><Input value={form.unitName} onChange={(e) => setForm({ ...form, unitName: e.target.value })} /></div>
                <div><Label>赠送积分</Label><Input type="number" value={form.givIntegral} onChange={(e) => setForm({ ...form, givIntegral: Number(e.target.value) })} /></div>
              </div>
            </CardContent>
          </Card>

          {/* Multi-spec SKU section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">商品规格</CardTitle>
                <div className="flex items-center gap-2">
                  <Label className="text-sm">多规格</Label>
                  <Switch checked={form.specType} onCheckedChange={(v) => setForm({ ...form, specType: v })} />
                </div>
              </div>
            </CardHeader>
            {form.specType && (
              <CardContent className="space-y-3">
                {skus.map((sku, idx) => (
                  <div key={idx} className="flex items-end gap-2 p-3 border rounded">
                    <div className="flex-1"><Label>规格</Label><Input value={sku.specs} onChange={(e) => updateSku(idx, "specs", e.target.value)} placeholder="如：红色,XL" /></div>
                    <div className="w-24"><Label>价格(分)</Label><Input type="number" value={sku.price} onChange={(e) => updateSku(idx, "price", Number(e.target.value))} /></div>
                    <div className="w-20"><Label>库存</Label><Input type="number" value={sku.stock} onChange={(e) => updateSku(idx, "stock", Number(e.target.value))} /></div>
                    <Button variant="ghost" size="sm" onClick={() => removeSku(idx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addSku}><Plus className="h-4 w-4 mr-1" /> 添加规格</Button>
              </CardContent>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">商品设置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>状态</Label>
                <Select value={String(form.status)} onValueChange={(v) => setForm({ ...form, status: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">上架</SelectItem>
                    <SelectItem value="0">下架</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>排序</Label><Input type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })} /></div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label>热卖</Label><Switch checked={form.isHot} onCheckedChange={(v) => setForm({ ...form, isHot: v })} /></div>
                <div className="flex items-center justify-between"><Label>精品</Label><Switch checked={form.isBest} onCheckedChange={(v) => setForm({ ...form, isBest: v })} /></div>
                <div className="flex items-center justify-between"><Label>新品</Label><Switch checked={form.isNew} onCheckedChange={(v) => setForm({ ...form, isNew: v })} /></div>
                <div className="flex items-center justify-between"><Label>包邮</Label><Switch checked={form.isPostage} onCheckedChange={(v) => setForm({ ...form, isPostage: v })} /></div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSubmit} disabled={saving} className="w-full">
            {saving ? "保存中..." : "保存商品"}
          </Button>
        </div>
      </div>
    </div>
  );
}
