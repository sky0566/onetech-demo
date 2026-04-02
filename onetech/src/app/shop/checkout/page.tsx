"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface CartItemData {
  id: number; productId: number; skuId: number | null; quantity: number;
  product: { id: number; name: string; image: string; price: number; stock: number };
  sku: { id: number; specs: string; price: number; stock: number; image: string | null } | null;
}

interface Address {
  id: number; realName: string; phone: string; province: string; city: string; district: string; detail: string; isDefault: boolean;
}

interface UserCoupon {
  id: number; status: number; coupon: { id: number; name: string; money: number; minPrice: number };
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cartItems, setCartItems] = useState<CartItemData[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddr, setSelectedAddr] = useState<number | null>(null);
  const [coupons, setCoupons] = useState<UserCoupon[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<number | null>(null);
  const [remark, setRemark] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({ realName: "", phone: "", province: "", city: "", district: "", detail: "" });

  const cartIds = searchParams.get("cartIds")?.split(",").map(Number).filter(Boolean) || [];

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    if (cartIds.length === 0) { router.push("/shop/cart"); return; }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [cartRes, addrRes, couponRes] = await Promise.all([
        shopApi.get<CartItemData[]>("/api/shop/cart"),
        shopApi.get<Address[]>("/api/shop/user/addresses"),
        shopApi.get<UserCoupon[]>("/api/shop/coupons?type=mine"),
      ]);
      const filtered = cartRes.data.filter((i) => cartIds.includes(i.id));
      setCartItems(filtered);
      setAddresses(addrRes.data);
      const defaultAddr = addrRes.data.find((a) => a.isDefault);
      if (defaultAddr) setSelectedAddr(defaultAddr.id);
      else if (addrRes.data.length > 0) setSelectedAddr(addrRes.data[0].id);
      setCoupons(couponRes.data.filter((c) => c.status === 0));
    } catch { /* empty */ }
    setLoading(false);
  }

  const getPrice = (item: CartItemData) => item.sku ? item.sku.price : item.product.price;
  const totalPrice = cartItems.reduce((sum, i) => sum + getPrice(i) * i.quantity, 0);
  const couponDiscount = selectedCoupon
    ? coupons.find((c) => c.id === selectedCoupon)?.coupon.money || 0
    : 0;
  const payPrice = Math.max(0, totalPrice - couponDiscount);

  async function saveAddress() {
    if (!addrForm.realName || !addrForm.phone || !addrForm.province || !addrForm.city || !addrForm.district || !addrForm.detail) {
      setError("请填写完整地址信息");
      return;
    }
    try {
      const res = await shopApi.post<Address>("/api/shop/user/addresses", { ...addrForm, isDefault: addresses.length === 0 });
      setAddresses((prev) => [...prev, res.data]);
      setSelectedAddr(res.data.id);
      setShowAddrForm(false);
      setAddrForm({ realName: "", phone: "", province: "", city: "", district: "", detail: "" });
    } catch (e) { setError(e instanceof Error ? e.message : "保存地址失败"); }
  }

  async function handleSubmit() {
    if (!selectedAddr) { setError("请选择收货地址"); return; }
    setSubmitting(true);
    setError("");
    try {
      const res = await shopApi.post<{ id: number; orderNo: string; payPrice: number }>("/api/shop/orders", {
        addressId: selectedAddr,
        cartItemIds: cartIds,
        remark,
        couponId: selectedCoupon,
      });
      router.push(`/shop/payment?orderId=${res.data.id}&orderNo=${res.data.orderNo}&payPrice=${res.data.payPrice}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交订单失败");
    }
    setSubmitting(false);
  }

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4" style={{ color: "#333" }}>确认订单</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Address */}
          <div className="bg-white rounded p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm" style={{ color: "#333" }}>收货地址</h3>
              <button onClick={() => setShowAddrForm(!showAddrForm)} className="text-xs" style={{ color: "#e93323" }}>
                {showAddrForm ? "取消" : "+ 新增地址"}
              </button>
            </div>
            {showAddrForm && (
              <div className="border rounded p-3 mb-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="收货人" value={addrForm.realName} onChange={(e) => setAddrForm({ ...addrForm, realName: e.target.value })} className="border rounded px-3 py-1.5 text-sm" />
                  <input placeholder="手机号" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="border rounded px-3 py-1.5 text-sm" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input placeholder="省" value={addrForm.province} onChange={(e) => setAddrForm({ ...addrForm, province: e.target.value })} className="border rounded px-3 py-1.5 text-sm" />
                  <input placeholder="市" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="border rounded px-3 py-1.5 text-sm" />
                  <input placeholder="区/县" value={addrForm.district} onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })} className="border rounded px-3 py-1.5 text-sm" />
                </div>
                <input placeholder="详细地址" value={addrForm.detail} onChange={(e) => setAddrForm({ ...addrForm, detail: e.target.value })} className="w-full border rounded px-3 py-1.5 text-sm" />
                <button onClick={saveAddress} className="px-4 py-1.5 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>保存地址</button>
              </div>
            )}
            {addresses.length === 0 && !showAddrForm ? (
              <p className="text-sm text-gray-400">暂无收货地址，请新增</p>
            ) : (
              <div className="space-y-2">
                {addresses.map((addr) => (
                  <label key={addr.id} className="flex items-start gap-2 p-3 border rounded cursor-pointer transition-colors" style={selectedAddr === addr.id ? { borderColor: "#e93323", backgroundColor: "#fff5f5" } : {}}>
                    <input type="radio" name="address" checked={selectedAddr === addr.id} onChange={() => setSelectedAddr(addr.id)} className="mt-1 accent-red-500" />
                    <div>
                      <span className="text-sm font-medium">{addr.realName}</span>
                      <span className="text-sm text-gray-500 ml-3">{addr.phone}</span>
                      {addr.isDefault && <span className="text-xs ml-2 px-1.5 py-0.5 rounded" style={{ color: "#e93323", backgroundColor: "#fff5f5" }}>默认</span>}
                      <p className="text-sm text-gray-500 mt-0.5">{addr.province} {addr.city} {addr.district} {addr.detail}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Items */}
          <div className="bg-white rounded p-5">
            <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>商品清单</h3>
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3 border-b last:border-0">
                <div className="w-16 h-16 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                  <img src={item.sku?.image || item.product.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 line-clamp-1">{item.product.name}</p>
                  {item.sku && <p className="text-xs text-gray-400">{item.sku.specs}</p>}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm" style={{ color: "#e93323" }}>¥{fmt(getPrice(item))}</p>
                  <p className="text-xs text-gray-400">x{item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Coupon */}
          {coupons.length > 0 && (
            <div className="bg-white rounded p-5">
              <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>优惠券</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 p-2 border rounded cursor-pointer" style={!selectedCoupon ? { borderColor: "#e93323" } : {}}>
                  <input type="radio" name="coupon" checked={!selectedCoupon} onChange={() => setSelectedCoupon(null)} className="accent-red-500" />
                  <span className="text-sm">不使用优惠券</span>
                </label>
                {coupons.filter((c) => totalPrice >= c.coupon.minPrice).map((c) => (
                  <label key={c.id} className="flex items-center gap-2 p-2 border rounded cursor-pointer" style={selectedCoupon === c.id ? { borderColor: "#e93323", backgroundColor: "#fff5f5" } : {}}>
                    <input type="radio" name="coupon" checked={selectedCoupon === c.id} onChange={() => setSelectedCoupon(c.id)} className="accent-red-500" />
                    <span className="text-sm font-medium" style={{ color: "#e93323" }}>¥{fmt(c.coupon.money)}</span>
                    <span className="text-sm text-gray-500">{c.coupon.name}（满¥{fmt(c.coupon.minPrice)}可用）</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Remark */}
          <div className="bg-white rounded p-5">
            <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>订单备注</h3>
            <textarea
              placeholder="选填，备注订单特殊需求"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={3}
              className="w-full border rounded px-3 py-2 text-sm resize-none focus:outline-none"
              style={{ borderColor: "#ddd" }}
            />
          </div>
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-4 h-fit">
          <div className="bg-white rounded p-5 space-y-3">
            <h3 className="font-medium text-sm" style={{ color: "#333" }}>订单摘要</h3>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">商品总额</span><span>¥{fmt(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">运费</span><span className="text-green-600">免运费</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">优惠券</span><span style={{ color: "#e93323" }}>-¥{fmt(couponDiscount)}</span>
              </div>
            )}
            <div className="border-t pt-3 flex justify-between">
              <span className="font-medium text-sm">应付金额</span>
              <span className="text-xl font-bold" style={{ color: "#e93323" }}>¥{fmt(payPrice)}</span>
            </div>
            {error && <p className="text-sm" style={{ color: "#e93323" }}>{error}</p>}
            <button
              onClick={handleSubmit}
              disabled={submitting || !selectedAddr}
              className="w-full h-11 text-sm text-white rounded hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#e93323" }}
            >
              {submitting ? "提交中..." : "提交订单"}
            </button>
            <Link href="/shop/cart" className="block text-center text-sm text-gray-400 hover:text-gray-600">返回购物车</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
