"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface OrderItem {
  id: number; productName: string; image: string; specs: string | null;
  price: number; quantity: number; totalPrice: number;
}

interface Order {
  id: number; orderNo: string; status: number; totalPrice: number;
  payPrice: number; couponPrice: number; payType: string | null;
  paidAt: string | null; createdAt: string; items: OrderItem[];
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

const STATUS_MAP: Record<number, { label: string; color: string }> = {
  0: { label: "待付款", color: "#e93323" },
  1: { label: "待发货", color: "#ff9900" },
  2: { label: "待收货", color: "#2979ff" },
  3: { label: "已收货", color: "#4caf50" },
  4: { label: "已完成", color: "#999" },
  5: { label: "已取消", color: "#999" },
};

const TABS = [
  { label: "全部", value: "all" },
  { label: "待付款", value: "0" },
  { label: "待发货", value: "1" },
  { label: "待收货", value: "2" },
  { label: "已完成", value: "4" },
];

export default function UserOrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initStatus = searchParams.get("status") || "all";
  const [activeTab, setActiveTab] = useState(initStatus);
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    loadOrders();
  }, [activeTab, page]);

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await shopApi.get<{ list: Order[]; totalPages: number }>(
        `/api/shop/orders?status=${activeTab}&page=${page}&pageSize=10`
      );
      setOrders(res.data.list);
      setTotalPages(res.data.totalPages);
    } catch { /* empty */ }
    setLoading(false);
  }

  async function cancelOrder(orderId: number) {
    try {
      await shopApi.put(`/api/shop/orders/${orderId}`, { action: "cancel" });
      loadOrders();
    } catch { /* empty */ }
  }

  async function confirmOrder(orderId: number) {
    try {
      await shopApi.put(`/api/shop/orders/${orderId}`, { action: "confirm" });
      loadOrders();
    } catch { /* empty */ }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4" style={{ color: "#333" }}>我的订单</h1>

      {/* Tabs */}
      <div className="bg-white rounded-t flex border-b">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setActiveTab(tab.value); setPage(1); }}
            className="px-6 py-3 text-sm transition-colors relative"
            style={activeTab === tab.value ? { color: "#e93323", fontWeight: 500 } : { color: "#666" }}
          >
            {tab.label}
            {activeTab === tab.value && <span className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: "#e93323" }} />}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-b p-16 text-center text-gray-400">加载中...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-b p-16 text-center">
          <div className="text-5xl mb-4">📦</div>
          <p className="text-gray-400 mb-4">暂无订单</p>
          <Link href="/shop/products" className="inline-block px-6 py-2 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>去选购</Link>
        </div>
      ) : (
        <div className="space-y-3 mt-3">
          {orders.map((order) => {
            const st = STATUS_MAP[order.status] || { label: "未知", color: "#999" };
            return (
              <div key={order.id} className="bg-white rounded overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between border-b" style={{ backgroundColor: "#fafafa" }}>
                  <div className="text-sm text-gray-500">
                    <span>订单号：<Link href={`/shop/user/orders/${order.id}`} className="hover:text-red-500">{order.orderNo}</Link></span>
                    <span className="ml-4">{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                  <span className="text-sm font-medium" style={{ color: st.color }}>{st.label}</span>
                </div>
                {order.items.map((item) => (
                  <div key={item.id} className="px-4 py-3 flex items-center gap-3 border-b last:border-0">
                    <div className="w-16 h-16 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 line-clamp-1">{item.productName}</p>
                      {item.specs && <p className="text-xs text-gray-400">{item.specs}</p>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm" style={{ color: "#e93323" }}>¥{fmt(item.price)}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                  </div>
                ))}
                <div className="px-4 py-3 flex items-center justify-between" style={{ backgroundColor: "#fafafa" }}>
                  <span className="text-sm text-gray-500">共{order.items.reduce((s, i) => s + i.quantity, 0)}件</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm">
                      实付：<span className="font-bold" style={{ color: "#e93323" }}>¥{fmt(order.payPrice)}</span>
                    </span>
                    {order.status === 0 && (
                      <>
                        <button onClick={() => cancelOrder(order.id)} className="px-4 py-1.5 text-xs border rounded text-gray-500 hover:text-red-500 hover:border-red-500">取消订单</button>
                        <Link href={`/shop/payment?orderId=${order.id}&orderNo=${order.orderNo}&payPrice=${order.payPrice}`} className="px-4 py-1.5 text-xs text-white rounded" style={{ backgroundColor: "#e93323" }}>去支付</Link>
                      </>
                    )}
                    {order.status === 2 && (
                      <button onClick={() => confirmOrder(order.id)} className="px-4 py-1.5 text-xs text-white rounded" style={{ backgroundColor: "#e93323" }}>确认收货</button>
                    )}
                    <Link href={`/shop/user/orders/${order.id}`} className="px-4 py-1.5 text-xs border rounded text-gray-500 hover:text-blue-500 hover:border-blue-500">查看详情</Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-8 h-8 text-sm rounded"
                  style={p === page ? { backgroundColor: "#e93323", color: "#fff" } : { backgroundColor: "#fff", color: "#666" }}
                >{p}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
