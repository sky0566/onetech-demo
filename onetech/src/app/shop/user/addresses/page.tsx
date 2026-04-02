"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface Address {
  id: number; realName: string; phone: string; province: string; city: string; district: string; detail: string; postCode: string | null; isDefault: boolean;
}

export default function AddressesPage() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Address | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ realName: "", phone: "", province: "", city: "", district: "", detail: "", isDefault: false });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    loadAddresses();
  }, []);

  async function loadAddresses() {
    try {
      const res = await shopApi.get<Address[]>("/api/shop/user/addresses");
      setAddresses(res.data);
    } catch { /* empty */ }
    setLoading(false);
  }

  function openEdit(addr: Address) {
    setEditing(addr);
    setForm({ realName: addr.realName, phone: addr.phone, province: addr.province, city: addr.city, district: addr.district, detail: addr.detail, isDefault: addr.isDefault });
    setShowForm(true);
  }

  function openNew() {
    setEditing(null);
    setForm({ realName: "", phone: "", province: "", city: "", district: "", detail: "", isDefault: false });
    setShowForm(true);
  }

  async function saveAddress() {
    setError("");
    if (!form.realName || !form.phone || !form.province || !form.city || !form.district || !form.detail) {
      setError("请填写完整信息"); return;
    }
    try {
      await shopApi.post("/api/shop/user/addresses", { ...form, id: editing?.id });
      setShowForm(false);
      loadAddresses();
    } catch (e) { setError(e instanceof Error ? e.message : "保存失败"); }
  }

  async function deleteAddress(id: number) {
    try {
      await shopApi.delete(`/api/shop/user/addresses?id=${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch { /* empty */ }
  }

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold" style={{ color: "#333" }}>收货地址</h1>
        <button onClick={openNew} className="px-4 py-1.5 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>+ 新增地址</button>
      </div>

      {showForm && (
        <div className="bg-white rounded p-5 mb-4 space-y-3">
          <h3 className="font-medium text-sm">{editing ? "编辑地址" : "新增地址"}</h3>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="收货人" value={form.realName} onChange={(e) => setForm({ ...form, realName: e.target.value })} className="border rounded px-3 py-2 text-sm" />
            <input placeholder="手机号" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="省" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className="border rounded px-3 py-2 text-sm" />
            <input placeholder="市" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="border rounded px-3 py-2 text-sm" />
            <input placeholder="区/县" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="border rounded px-3 py-2 text-sm" />
          </div>
          <input placeholder="详细地址" value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="accent-red-500" />
            设为默认地址
          </label>
          {error && <p className="text-sm" style={{ color: "#e93323" }}>{error}</p>}
          <div className="flex gap-2">
            <button onClick={saveAddress} className="px-6 py-2 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>保存</button>
            <button onClick={() => setShowForm(false)} className="px-6 py-2 text-sm border rounded text-gray-500">取消</button>
          </div>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="bg-white rounded p-16 text-center">
          <div className="text-5xl mb-4">📍</div>
          <p className="text-gray-400">暂无收货地址</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white rounded p-4 flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{addr.realName}</span>
                  <span className="text-sm text-gray-500">{addr.phone}</span>
                  {addr.isDefault && <span className="text-xs px-1.5 py-0.5 rounded" style={{ color: "#e93323", backgroundColor: "#fff5f5" }}>默认</span>}
                </div>
                <p className="text-sm text-gray-500">{addr.province} {addr.city} {addr.district} {addr.detail}</p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                <button onClick={() => openEdit(addr)} className="text-xs text-gray-400 hover:text-blue-500">编辑</button>
                <button onClick={() => deleteAddress(addr.id)} className="text-xs text-gray-400 hover:text-red-500">删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
