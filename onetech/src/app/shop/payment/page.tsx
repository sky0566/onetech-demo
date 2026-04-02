"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = Number(searchParams.get("orderId"));
  const orderNo = searchParams.get("orderNo") || "";
  const payPrice = Number(searchParams.get("payPrice")) || 0;

  const [payType, setPayType] = useState("wechat");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState("");

  async function handlePay() {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    setPaying(true);
    setError("");
    try {
      await shopApi.post("/api/shop/pay", { orderId, payType });
      setPaid(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "支付失败");
    }
    setPaying(false);
  }

  if (paid) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg p-10">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-xl font-bold mb-2" style={{ color: "#333" }}>支付成功</h2>
          <p className="text-sm text-gray-500 mb-1">订单号：{orderNo}</p>
          <p className="text-sm text-gray-500 mb-6">支付金额：<span style={{ color: "#e93323" }}>¥{fmt(payPrice)}</span></p>
          <div className="flex justify-center gap-3">
            <Link href={`/shop/user/orders`} className="px-6 py-2 text-sm border rounded hover:bg-gray-50" style={{ borderColor: "#e93323", color: "#e93323" }}>
              查看订单
            </Link>
            <Link href="/shop" className="px-6 py-2 text-sm text-white rounded hover:opacity-90" style={{ backgroundColor: "#e93323" }}>
              继续购物
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto px-4 py-16">
      <div className="bg-white rounded-lg p-8">
        <h2 className="text-xl font-bold text-center mb-1" style={{ color: "#333" }}>订单支付</h2>
        <p className="text-center text-sm text-gray-400 mb-6">订单号：{orderNo}</p>

        <div className="text-center mb-8">
          <span className="text-sm text-gray-500">应付金额</span>
          <div className="text-3xl font-bold mt-1" style={{ color: "#e93323" }}>¥{fmt(payPrice)}</div>
        </div>

        <div className="space-y-3 mb-6">
          <h3 className="text-sm font-medium" style={{ color: "#333" }}>选择支付方式</h3>
          {[
            { value: "wechat", label: "微信支付", icon: "💚", desc: "推荐使用微信支付" },
            { value: "alipay", label: "支付宝", icon: "💙", desc: "支付宝快捷支付" },
            { value: "balance", label: "余额支付", icon: "💰", desc: "使用账户余额" },
          ].map((method) => (
            <label
              key={method.value}
              className="flex items-center gap-3 p-3 border rounded cursor-pointer transition-colors"
              style={payType === method.value ? { borderColor: "#e93323", backgroundColor: "#fff5f5" } : {}}
            >
              <input type="radio" name="payType" value={method.value} checked={payType === method.value} onChange={() => setPayType(method.value)} className="accent-red-500" />
              <span className="text-xl">{method.icon}</span>
              <div>
                <p className="text-sm font-medium">{method.label}</p>
                <p className="text-xs text-gray-400">{method.desc}</p>
              </div>
            </label>
          ))}
        </div>

        {error && <p className="text-sm mb-3" style={{ color: "#e93323" }}>{error}</p>}

        <button
          onClick={handlePay}
          disabled={paying}
          className="w-full h-11 text-sm text-white rounded hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: "#e93323" }}
        >
          {paying ? "支付中..." : `确认支付 ¥${fmt(payPrice)}`}
        </button>

        <div className="text-center mt-4">
          <Link href="/shop/user/orders" className="text-sm text-gray-400 hover:text-gray-600">稍后支付</Link>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">* 这是模拟支付，点击即完成支付</p>
      </div>
    </div>
  );
}
