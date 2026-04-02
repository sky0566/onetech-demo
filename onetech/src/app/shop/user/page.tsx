"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken, shopLogout } from "@/lib/shop-api";

interface UserProfile {
  id: number; nickname: string; phone: string | null; avatarUrl: string | null;
  balance: number; integral: number;
  _count: { orders: number; favorites: number; coupons: number };
  orderStats: { pending: number; paid: number; shipped: number; completed: number; refund: number };
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

const MENU_ITEMS = [
  { label: "我的订单", href: "/shop/user/orders", icon: "📦", desc: "查看所有订单" },
  { label: "我的优惠券", href: "/shop/user/coupons", icon: "🎫", desc: "查看优惠券" },
  { label: "收货地址", href: "/shop/user/addresses", icon: "📍", desc: "管理收货地址" },
  { label: "我的收藏", href: "/shop/user/favorites", icon: "❤️", desc: "收藏的商品" },
];

export default function UserCenterPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    shopApi.get<UserProfile>("/api/shop/user").then((res) => {
      setUser(res.data);
    }).catch(() => {
      router.push("/shop/auth");
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;
  if (!user) return null;

  const orderStats = [
    { label: "待付款", value: user.orderStats.pending, status: "0" },
    { label: "待发货", value: user.orderStats.paid, status: "1" },
    { label: "待收货", value: user.orderStats.shipped, status: "2" },
    { label: "已完成", value: user.orderStats.completed, status: "4" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6 space-y-4">
      {/* User Info */}
      <div className="bg-white rounded p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl" style={{ backgroundColor: "#fff5f5" }}>
          {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full rounded-full object-cover" /> : "👤"}
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold" style={{ color: "#333" }}>{user.nickname}</h2>
          <p className="text-sm text-gray-400">{user.phone}</p>
        </div>
        <div className="flex gap-8 text-center">
          <div>
            <div className="text-lg font-bold" style={{ color: "#e93323" }}>¥{fmt(user.balance)}</div>
            <div className="text-xs text-gray-400">余额</div>
          </div>
          <div>
            <div className="text-lg font-bold" style={{ color: "#ff9900" }}>{user.integral}</div>
            <div className="text-xs text-gray-400">积分</div>
          </div>
          <div>
            <div className="text-lg font-bold">{user._count.favorites}</div>
            <div className="text-xs text-gray-400">收藏</div>
          </div>
          <div>
            <div className="text-lg font-bold">{user._count.coupons}</div>
            <div className="text-xs text-gray-400">优惠券</div>
          </div>
        </div>
        <button
          onClick={() => { shopLogout(); router.push("/shop/auth"); }}
          className="text-sm text-gray-400 hover:text-red-500 ml-4"
        >退出登录</button>
      </div>

      {/* Order Stats */}
      <div className="bg-white rounded p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-sm" style={{ color: "#333" }}>我的订单</h3>
          <Link href="/shop/user/orders" className="text-xs" style={{ color: "#e93323" }}>查看全部 &gt;</Link>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {orderStats.map((s) => (
            <Link key={s.label} href={`/shop/user/orders?status=${s.status}`} className="text-center py-3 rounded hover:bg-gray-50 transition-colors">
              <div className="text-2xl font-bold" style={{ color: s.value > 0 ? "#e93323" : "#333" }}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Menu */}
      <div className="bg-white rounded p-5">
        <h3 className="font-medium text-sm mb-4" style={{ color: "#333" }}>我的服务</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {MENU_ITEMS.map((item) => (
            <Link key={item.label} href={item.href} className="flex flex-col items-center gap-2 p-4 rounded hover:bg-gray-50 transition-colors">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-sm font-medium" style={{ color: "#333" }}>{item.label}</span>
              <span className="text-xs text-gray-400">{item.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
