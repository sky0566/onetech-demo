"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface AvailableCoupon {
  id: number; name: string; type: number; money: number; minPrice: number;
  total: number; received: number; endTime: string | null; isPermanent: boolean;
  hasClaimed: boolean;
}

interface MyCoupon {
  id: number; status: number; createdAt: string; usedAt: string | null;
  coupon: { id: number; name: string; money: number; minPrice: number; endTime: string | null; isPermanent: boolean };
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function CouponsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"available" | "mine">("available");
  const [available, setAvailable] = useState<AvailableCoupon[]>([]);
  const [mine, setMine] = useState<MyCoupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [avRes, myRes] = await Promise.all([
        shopApi.get<AvailableCoupon[]>("/api/shop/coupons"),
        shopApi.get<MyCoupon[]>("/api/shop/coupons?type=mine"),
      ]);
      setAvailable(avRes.data);
      setMine(myRes.data);
    } catch { /* empty */ }
    setLoading(false);
  }

  async function claimCoupon(couponId: number) {
    try {
      await shopApi.post("/api/shop/coupons", { couponId });
      loadData();
    } catch { /* empty */ }
  }

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;

  const STATUS_TEXT: Record<number, string> = { 0: "未使用", 1: "已使用", 2: "已过期" };

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4" style={{ color: "#333" }}>我的优惠券</h1>

      <div className="flex gap-4 mb-4">
        <button
          onClick={() => setTab("available")}
          className="px-4 py-1.5 text-sm rounded"
          style={tab === "available" ? { backgroundColor: "#e93323", color: "#fff" } : { backgroundColor: "#fff", color: "#666" }}
        >领券中心</button>
        <button
          onClick={() => setTab("mine")}
          className="px-4 py-1.5 text-sm rounded"
          style={tab === "mine" ? { backgroundColor: "#e93323", color: "#fff" } : { backgroundColor: "#fff", color: "#666" }}
        >我的优惠券</button>
      </div>

      {tab === "available" ? (
        available.length === 0 ? (
          <div className="bg-white rounded p-16 text-center">
            <div className="text-5xl mb-4">🎫</div>
            <p className="text-gray-400">暂无可领取的优惠券</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {available.map((c) => (
              <div key={c.id} className="bg-white rounded overflow-hidden flex">
                <div className="w-28 flex-shrink-0 flex flex-col items-center justify-center" style={{ backgroundColor: "#fff5f5" }}>
                  <span className="text-2xl font-bold" style={{ color: "#e93323" }}>¥{fmt(c.money)}</span>
                  <span className="text-xs text-gray-400">满¥{fmt(c.minPrice)}</span>
                </div>
                <div className="flex-1 p-3 flex flex-col justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: "#333" }}>{c.name}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {c.isPermanent ? "长期有效" : c.endTime ? `${new Date(c.endTime).toLocaleDateString()} 到期` : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => claimCoupon(c.id)}
                    disabled={c.hasClaimed}
                    className="self-end px-4 py-1 text-xs rounded disabled:opacity-50"
                    style={c.hasClaimed ? { backgroundColor: "#eee", color: "#999" } : { backgroundColor: "#e93323", color: "#fff" }}
                  >
                    {c.hasClaimed ? "已领取" : "立即领取"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        mine.length === 0 ? (
          <div className="bg-white rounded p-16 text-center">
            <div className="text-5xl mb-4">🎫</div>
            <p className="text-gray-400">暂无优惠券</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {mine.map((uc) => (
              <div key={uc.id} className="bg-white rounded overflow-hidden flex" style={uc.status !== 0 ? { opacity: 0.6 } : {}}>
                <div className="w-28 flex-shrink-0 flex flex-col items-center justify-center" style={{ backgroundColor: uc.status === 0 ? "#fff5f5" : "#f5f5f5" }}>
                  <span className="text-2xl font-bold" style={{ color: uc.status === 0 ? "#e93323" : "#999" }}>¥{fmt(uc.coupon.money)}</span>
                  <span className="text-xs text-gray-400">满¥{fmt(uc.coupon.minPrice)}</span>
                </div>
                <div className="flex-1 p-3">
                  <p className="text-sm font-medium" style={{ color: "#333" }}>{uc.coupon.name}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {uc.coupon.isPermanent ? "长期有效" : uc.coupon.endTime ? `${new Date(uc.coupon.endTime).toLocaleDateString()} 到期` : ""}
                  </p>
                  <p className="text-xs mt-1" style={{ color: uc.status === 0 ? "#4caf50" : "#999" }}>
                    {STATUS_TEXT[uc.status] || "未知"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
