"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";
import { ArrowLeft, Truck, MessageSquare } from "lucide-react";

interface OrderDetail {
  id: number; orderNo: string; userId: number;
  totalPrice: number; payPrice: number; payPostage: number;
  couponPrice: number; integralPrice: number; payType: string | null;
  paidAt: string | null; status: number; refundStatus: number;
  deliveryType: string | null; deliveryName: string | null; deliveryNo: string | null;
  realName: string; phone: string; province: string; city: string;
  district: string; address: string; remark: string | null;
  adminRemark: string | null; createdAt: string;
  user: { id: number; nickname: string; phone: string | null };
  items: { id: number; productName: string; image: string; specs: string | null; price: number; quantity: number; totalPrice: number }[];
  statusLogs: { id: number; status: number; message: string; operator: string | null; createdAt: string }[];
  refunds: { id: number; refundNo: string; reason: string; refundPrice: number; status: number; createdAt: string }[];
}

const STATUS_LABELS: Record<number, string> = { 0: "待付款", 1: "已付款", 2: "已发货", 3: "已收货", 4: "已完成", 5: "已取消" };

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [showDeliver, setShowDeliver] = useState(false);
  const [showRemark, setShowRemark] = useState(false);
  const [deliverForm, setDeliverForm] = useState({ deliveryType: "express", deliveryName: "", deliveryNo: "" });
  const [remarkText, setRemarkText] = useState("");

  async function fetchOrder() {
    const res = await adminApi.get<OrderDetail>(`/api/admin/orders/${id}`);
    setOrder(res.data);
  }

  useEffect(() => { fetchOrder(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDeliver() {
    await adminApi.put(`/api/admin/orders/${id}`, { _action: "deliver", ...deliverForm });
    setShowDeliver(false);
    fetchOrder();
  }

  async function handleRemark() {
    await adminApi.put(`/api/admin/orders/${id}`, { _action: "remark", adminRemark: remarkText });
    setShowRemark(false);
    fetchOrder();
  }

  if (!order) return <div className="p-8 text-center text-muted-foreground">加载中...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
        <h1 className="text-2xl font-bold">订单详情</h1>
        <Badge>{STATUS_LABELS[order.status] || "未知"}</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Order Items */}
          <Card>
            <CardHeader><CardTitle className="text-base">商品信息</CardTitle></CardHeader>
            <CardContent>
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-2 border-b last:border-0">
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs">IMG</div>
                  <div className="flex-1">
                    <div className="font-medium">{item.productName}</div>
                    {item.specs && <div className="text-sm text-muted-foreground">{item.specs}</div>}
                  </div>
                  <div className="text-sm">{formatMoney(item.price)} x {item.quantity}</div>
                  <div className="font-medium">{formatMoney(item.totalPrice)}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Status Logs */}
          <Card>
            <CardHeader><CardTitle className="text-base">状态记录</CardTitle></CardHeader>
            <CardContent>
              {order.statusLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                  <span>{log.message}</span>
                  <span className="text-muted-foreground">{formatDate(log.createdAt)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Order Info */}
          <Card>
            <CardHeader><CardTitle className="text-base">订单信息</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">订单号</span><span className="font-mono">{order.orderNo}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">商品总额</span><span>{formatMoney(order.totalPrice)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">运费</span><span>{formatMoney(order.payPostage)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">优惠券</span><span>-{formatMoney(order.couponPrice)}</span></div>
              <Separator />
              <div className="flex justify-between font-medium"><span>实付金额</span><span className="text-lg">{formatMoney(order.payPrice)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">下单时间</span><span>{formatDate(order.createdAt)}</span></div>
              {order.paidAt && <div className="flex justify-between"><span className="text-muted-foreground">付款时间</span><span>{formatDate(order.paidAt)}</span></div>}
              {order.adminRemark && <div><span className="text-muted-foreground">管理员备注: </span>{order.adminRemark}</div>}
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card>
            <CardHeader><CardTitle className="text-base">收货信息</CardTitle></CardHeader>
            <CardContent className="space-y-1 text-sm">
              <div>{order.realName} {order.phone}</div>
              <div className="text-muted-foreground">{order.province}{order.city}{order.district} {order.address}</div>
              {order.deliveryNo && <div className="mt-2"><Badge variant="outline">{order.deliveryName}</Badge> {order.deliveryNo}</div>}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="space-y-2">
            {order.status === 1 && (
              <Button className="w-full" onClick={() => setShowDeliver(true)}>
                <Truck className="h-4 w-4 mr-1" /> 发货
              </Button>
            )}
            <Button variant="outline" className="w-full" onClick={() => { setRemarkText(order.adminRemark || ""); setShowRemark(true); }}>
              <MessageSquare className="h-4 w-4 mr-1" /> 备注
            </Button>
          </div>
        </div>
      </div>

      {/* Deliver Dialog */}
      <Dialog open={showDeliver} onOpenChange={setShowDeliver}>
        <DialogContent>
          <DialogHeader><DialogTitle>订单发货</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>发货方式</Label>
              <Select value={deliverForm.deliveryType} onValueChange={(v) => { if (v) setDeliverForm({ ...deliverForm, deliveryType: v }); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="express">快递配送</SelectItem>
                  <SelectItem value="pickup">到店自提</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {deliverForm.deliveryType === "express" && (
              <>
                <div><Label>快递公司</Label><Input value={deliverForm.deliveryName} onChange={(e) => setDeliverForm({ ...deliverForm, deliveryName: e.target.value })} /></div>
                <div><Label>快递单号</Label><Input value={deliverForm.deliveryNo} onChange={(e) => setDeliverForm({ ...deliverForm, deliveryNo: e.target.value })} /></div>
              </>
            )}
            <Button onClick={handleDeliver} className="w-full">确认发货</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remark Dialog */}
      <Dialog open={showRemark} onOpenChange={setShowRemark}>
        <DialogContent>
          <DialogHeader><DialogTitle>管理员备注</DialogTitle></DialogHeader>
          <Textarea value={remarkText} onChange={(e) => setRemarkText(e.target.value)} rows={4} />
          <Button onClick={handleRemark} className="w-full">保存备注</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
