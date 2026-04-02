"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface OrderItem {
  id: number; productId: number; productName: string; image: string;
  specs: string | null; price: number; quantity: number; totalPrice: number;
}

interface StatusLog {
  id: number; status: number; message: string; operator: string | null; createdAt: string;
}

interface OrderDetail {
  id: number; orderNo: string; status: number; totalPrice: number;
  payPrice: number; payPostage: number; couponPrice: number;
  payType: string | null; paidAt: string | null; createdAt: string;
  realName: string; phone: string; province: string; city: string;
  district: string; address: string; remark: string | null;
  deliveryType: string | null; deliveryName: string | null; deliveryNo: string | null;
  items: OrderItem[];
  statusLogs: StatusLog[];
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

const PAY_TYPE_MAP: Record<string, string> = {
  wechat: "微信支付", alipay: "支付宝", balance: "余额支付",
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState<number | null>(null);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewContent, setReviewContent] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    shopApi.get<OrderDetail>(`/api/shop/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch(() => router.push("/shop/user/orders"))
      .finally(() => setLoading(false));
  }, [id]);

  async function cancelOrder() {
    try {
      await shopApi.put(`/api/shop/orders/${id}`, { action: "cancel" });
      setOrder((o) => o ? { ...o, status: 5 } : o);
    } catch { /* empty */ }
  }

  async function confirmOrder() {
    try {
      await shopApi.put(`/api/shop/orders/${id}`, { action: "confirm" });
      setOrder((o) => o ? { ...o, status: 3 } : o);
    } catch { /* empty */ }
  }

  async function submitReview(productId: number) {
    setReviewMsg("");
    try {
      await shopApi.post(`/api/shop/products/${productId}/reviews`, {
        orderId: order?.id,
        score: reviewScore,
        content: reviewContent,
      });
      setReviewMsg("评价成功！");
      setShowReview(null);
      setReviewContent("");
      setReviewScore(5);
    } catch (e) {
      setReviewMsg(e instanceof Error ? e.message : "评价失败");
    }
  }

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;
  if (!order) return null;

  const st = STATUS_MAP[order.status] || { label: "未知", color: "#999" };

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="text-xs text-gray-400 mb-4">
        <Link href="/shop/user" className="hover:text-red-500">个人中心</Link>
        <span className="mx-1">&gt;</span>
        <Link href="/shop/user/orders" className="hover:text-red-500">我的订单</Link>
        <span className="mx-1">&gt;</span>
        <span className="text-gray-600">订单详情</span>
      </div>

      {/* Status Banner */}
      <div className="bg-white rounded p-6 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold" style={{ color: st.color }}>{st.label}</span>
            <p className="text-sm text-gray-400 mt-1">订单号：{order.orderNo}</p>
          </div>
          <div className="flex gap-2">
            {order.status === 0 && (
              <>
                <button onClick={cancelOrder} className="px-4 py-1.5 text-sm border rounded text-gray-500 hover:text-red-500 hover:border-red-500">取消订单</button>
                <Link href={`/shop/payment?orderId=${order.id}&orderNo=${order.orderNo}&payPrice=${order.payPrice}`} className="px-4 py-1.5 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>去支付</Link>
              </>
            )}
            {order.status === 2 && (
              <button onClick={confirmOrder} className="px-4 py-1.5 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>确认收货</button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Address */}
          <div className="bg-white rounded p-5">
            <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>收货信息</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="text-gray-400 w-16 inline-block">收货人：</span>{order.realName}</p>
              <p><span className="text-gray-400 w-16 inline-block">手机号：</span>{order.phone}</p>
              <p><span className="text-gray-400 w-16 inline-block">地　址：</span>{order.province} {order.city} {order.district} {order.address}</p>
              {order.remark && <p><span className="text-gray-400 w-16 inline-block">备　注：</span>{order.remark}</p>}
            </div>
          </div>

          {/* Delivery */}
          {order.deliveryNo && (
            <div className="bg-white rounded p-5">
              <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>物流信息</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>物流公司：{order.deliveryName || "-"}</p>
                <p>物流单号：{order.deliveryNo}</p>
              </div>
            </div>
          )}

          {/* Items */}
          <div className="bg-white rounded p-5">
            <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>商品信息</h3>
            {order.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-center gap-3 py-3 border-b last:border-0">
                  <Link href={`/shop/products/${item.productId}`} className="w-16 h-16 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/shop/products/${item.productId}`} className="text-sm text-gray-800 hover:text-red-500 line-clamp-1">{item.productName}</Link>
                    {item.specs && <p className="text-xs text-gray-400">{item.specs}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm" style={{ color: "#e93323" }}>¥{fmt(item.price)}</p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  {/* Review button for completed orders */}
                  {order.status >= 3 && order.status !== 5 && (
                    <button
                      onClick={() => { setShowReview(showReview === item.productId ? null : item.productId); setReviewMsg(""); }}
                      className="text-xs px-3 py-1 border rounded flex-shrink-0"
                      style={showReview === item.productId ? { borderColor: "#e93323", color: "#e93323" } : { color: "#666" }}
                    >评价</button>
                  )}
                </div>
                {/* Review Form */}
                {showReview === item.productId && (
                  <div className="py-3 px-4 mb-2 rounded" style={{ backgroundColor: "#fafafa" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-500">评分：</span>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button key={s} onClick={() => setReviewScore(s)} className="text-lg" style={{ color: s <= reviewScore ? "#fbbf24" : "#d1d5db" }}>★</button>
                      ))}
                    </div>
                    <textarea
                      placeholder="请输入评价内容..."
                      value={reviewContent}
                      onChange={(e) => setReviewContent(e.target.value)}
                      rows={3}
                      className="w-full border rounded px-3 py-2 text-sm resize-none mb-2"
                    />
                    {reviewMsg && <p className="text-sm mb-2" style={{ color: reviewMsg.includes("成功") ? "#4caf50" : "#e93323" }}>{reviewMsg}</p>}
                    <div className="flex gap-2">
                      <button onClick={() => submitReview(item.productId)} className="px-4 py-1.5 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>提交评价</button>
                      <button onClick={() => setShowReview(null)} className="px-4 py-1.5 text-sm border rounded text-gray-500">取消</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Status Timeline */}
          {order.statusLogs.length > 0 && (
            <div className="bg-white rounded p-5">
              <h3 className="font-medium text-sm mb-3" style={{ color: "#333" }}>订单进度</h3>
              <div className="space-y-3">
                {order.statusLogs.map((log, idx) => (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: idx === 0 ? "#e93323" : "#ddd" }} />
                    <div>
                      <p className="text-sm" style={{ color: idx === 0 ? "#333" : "#999" }}>{log.message}</p>
                      <p className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Price Breakdown */}
        <div className="space-y-4">
          <div className="bg-white rounded p-5 space-y-3">
            <h3 className="font-medium text-sm" style={{ color: "#333" }}>价格明细</h3>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">商品总额</span><span>¥{fmt(order.totalPrice)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">运费</span>
              <span>{order.payPostage > 0 ? `¥${fmt(order.payPostage)}` : "免运费"}</span>
            </div>
            {order.couponPrice > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">优惠券</span>
                <span style={{ color: "#e93323" }}>-¥{fmt(order.couponPrice)}</span>
              </div>
            )}
            <div className="border-t pt-3 flex justify-between">
              <span className="font-medium text-sm">实付金额</span>
              <span className="text-xl font-bold" style={{ color: "#e93323" }}>¥{fmt(order.payPrice)}</span>
            </div>
          </div>

          <div className="bg-white rounded p-5 space-y-2 text-sm text-gray-500">
            <h3 className="font-medium text-sm mb-1" style={{ color: "#333" }}>订单信息</h3>
            <p>订单号：{order.orderNo}</p>
            <p>创建时间：{new Date(order.createdAt).toLocaleString()}</p>
            {order.paidAt && <p>支付时间：{new Date(order.paidAt).toLocaleString()}</p>}
            {order.payType && <p>支付方式：{PAY_TYPE_MAP[order.payType] || order.payType}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
