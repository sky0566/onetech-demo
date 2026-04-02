"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface CartProduct {
  id: number; name: string; image: string; price: number; otPrice: number; stock: number; status: number; unitName: string;
}
interface CartSku {
  id: number; specs: string; price: number; stock: number; image: string | null;
}
interface CartItemData {
  id: number; productId: number; skuId: number | null; quantity: number; product: CartProduct; sku: CartSku | null;
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItemData[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    loadCart();
  }, []);

  async function loadCart() {
    try {
      const res = await shopApi.get<CartItemData[]>("/api/shop/cart");
      setItems(res.data);
      setSelected(new Set(res.data.map((i) => i.id)));
    } catch { /* empty */ }
    setLoading(false);
  }

  async function updateQty(id: number, quantity: number) {
    try {
      await shopApi.put("/api/shop/cart", { id, quantity });
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
    } catch { /* empty */ }
  }

  async function removeItems(ids: number[]) {
    try {
      await shopApi.delete(`/api/shop/cart?ids=${ids.join(",")}`);
      setItems((prev) => prev.filter((i) => !ids.includes(i.id)));
      setSelected((prev) => { const n = new Set(prev); ids.forEach((id) => n.delete(id)); return n; });
    } catch { /* empty */ }
  }

  const toggleSelect = (id: number) => {
    setSelected((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };
  const toggleAll = () => {
    setSelected(selected.size === items.length ? new Set() : new Set(items.map((i) => i.id)));
  };

  const getPrice = (item: CartItemData) => item.sku ? item.sku.price : item.product.price;
  const getStock = (item: CartItemData) => item.sku ? item.sku.stock : item.product.stock;
  const selectedItems = items.filter((i) => selected.has(i.id));
  const totalPrice = selectedItems.reduce((sum, i) => sum + getPrice(i) * i.quantity, 0);
  const totalCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0);

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4" style={{ color: "#333" }}>购物车 ({items.length})</h1>
      {items.length === 0 ? (
        <div className="bg-white rounded p-16 text-center">
          <div className="text-6xl mb-4">🛒</div>
          <p className="text-gray-400 mb-4">购物车是空的</p>
          <Link href="/shop/products" className="inline-block px-6 py-2 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>去选购</Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-t px-4 py-3 flex items-center text-sm text-gray-500 border-b">
            <label className="flex items-center gap-2 w-12 cursor-pointer">
              <input type="checkbox" checked={selected.size === items.length} onChange={toggleAll} className="w-4 h-4 accent-red-500" />
            </label>
            <span className="flex-1">商品信息</span>
            <span className="w-28 text-center">单价</span>
            <span className="w-32 text-center">数量</span>
            <span className="w-24 text-center">小计</span>
            <span className="w-16 text-center">操作</span>
          </div>
          {items.map((item) => (
            <div key={item.id} className="bg-white px-4 py-4 flex items-center border-b last:border-0">
              <label className="flex items-center w-12 cursor-pointer">
                <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 accent-red-500" />
              </label>
              <div className="flex items-center flex-1 min-w-0 gap-3">
                <Link href={`/shop/products/${item.productId}`} className="w-20 h-20 flex-shrink-0 bg-gray-50 rounded overflow-hidden">
                  <img src={item.sku?.image || item.product.image} alt="" className="w-full h-full object-cover" />
                </Link>
                <div className="min-w-0">
                  <Link href={`/shop/products/${item.productId}`} className="text-sm text-gray-800 hover:text-red-500 line-clamp-2">{item.product.name}</Link>
                  {item.sku && <p className="text-xs text-gray-400 mt-1">规格：{item.sku.specs}</p>}
                  {item.product.status !== 1 && <p className="text-xs text-red-500 mt-1">商品已下架</p>}
                </div>
              </div>
              <div className="w-28 text-center"><span className="text-sm" style={{ color: "#e93323" }}>¥{fmt(getPrice(item))}</span></div>
              <div className="w-32 flex items-center justify-center">
                <div className="flex items-center border rounded">
                  <button onClick={() => updateQty(item.id, Math.max(1, item.quantity - 1))} disabled={item.quantity <= 1} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 text-sm">−</button>
                  <span className="w-10 h-7 flex items-center justify-center border-x text-sm">{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, Math.min(getStock(item), item.quantity + 1))} disabled={item.quantity >= getStock(item)} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 text-sm">+</button>
                </div>
              </div>
              <div className="w-24 text-center"><span className="text-sm font-medium" style={{ color: "#e93323" }}>¥{fmt(getPrice(item) * item.quantity)}</span></div>
              <div className="w-16 text-center"><button onClick={() => removeItems([item.id])} className="text-xs text-gray-400 hover:text-red-500">删除</button></div>
            </div>
          ))}
          <div className="bg-white rounded-b px-4 py-3 flex items-center justify-between border-t">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" checked={selected.size === items.length} onChange={toggleAll} className="w-4 h-4 accent-red-500" />全选
              </label>
              <button onClick={() => { if (selected.size > 0) removeItems(Array.from(selected)); }} className="text-sm text-gray-400 hover:text-red-500">删除选中</button>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">已选 <b className="text-gray-800">{totalCount}</b> 件</span>
              <span className="text-sm">合计：<span className="text-xl font-bold" style={{ color: "#e93323" }}>¥{fmt(totalPrice)}</span></span>
              <button
                onClick={() => { if (selectedItems.length === 0) return; router.push(`/shop/checkout?cartIds=${selectedItems.map((i) => i.id).join(",")}`); }}
                disabled={selectedItems.length === 0}
                className="px-8 h-10 text-sm text-white rounded hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "#e93323" }}
              >去结算 ({totalCount})</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
