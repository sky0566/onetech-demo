"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatMoney, formatDate } from "@/lib/utils";
import { DollarSign, Wallet, ArrowDownCircle, ArrowUpCircle } from "lucide-react";

interface BalanceLogItem {
  id: number; userId: number; type: string; amount: number; balance: number; remark: string | null; createdAt: string;
}

interface WithdrawItem {
  id: number; userId: number; amount: number; withdrawType: string;
  status: number; realName: string; createdAt: string;
}

interface RechargeItem {
  id: number; orderNo: string; userId: number; price: number;
  givePrice: number; paid: boolean; createdAt: string;
}

interface FinanceStats {
  totalBalance: number; totalWithdraw: number; pendingWithdraw: number; totalRecharge: number;
}

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const balanceTable = useDataTable<BalanceLogItem>({ endpoint: "/api/admin/finance" });
  const withdrawTable = useDataTable<WithdrawItem>({ endpoint: "/api/admin/finance" });
  const rechargeTable = useDataTable<RechargeItem>({ endpoint: "/api/admin/finance" });

  useEffect(() => {
    if (activeTab === "overview") {
      adminApi.get<FinanceStats>("/api/admin/finance?type=stats").then((res) => setStats(res.data));
    } else if (activeTab === "balance") {
      balanceTable.fetchData(1, { type: "balance" });
    } else if (activeTab === "withdraw") {
      withdrawTable.fetchData(1, { type: "withdraw" });
    } else if (activeTab === "recharge") {
      rechargeTable.fetchData(1, { type: "recharge" });
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleWithdraw(id: number, status: number) {
    await adminApi.post("/api/admin/finance", { _action: "handle-withdraw", id, status });
    withdrawTable.fetchData(withdrawTable.page, { type: "withdraw" });
  }

  const STAT_CARDS = stats ? [
    { title: "用户总余额", value: formatMoney(stats.totalBalance), icon: Wallet, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "总充值金额", value: formatMoney(stats.totalRecharge), icon: ArrowDownCircle, color: "text-green-600", bg: "bg-green-50" },
    { title: "总提现金额", value: formatMoney(stats.totalWithdraw), icon: ArrowUpCircle, color: "text-orange-600", bg: "bg-orange-50" },
    { title: "待处理提现", value: String(stats.pendingWithdraw), icon: DollarSign, color: "text-red-600", bg: "bg-red-50" },
  ] : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">财务管理</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">财务概览</TabsTrigger>
          <TabsTrigger value="balance">资金流水</TabsTrigger>
          <TabsTrigger value="withdraw">提现管理</TabsTrigger>
          <TabsTrigger value="recharge">充值记录</TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === "overview" && stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STAT_CARDS.map((card) => (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                <div className={`${card.bg} rounded-lg p-2`}><card.icon className={`h-4 w-4 ${card.color}`} /></div>
              </CardHeader>
              <CardContent><div className="text-2xl font-bold">{card.value}</div></CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "balance" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>用户ID</TableHead><TableHead>类型</TableHead>
                  <TableHead>金额</TableHead><TableHead>余额</TableHead><TableHead>备注</TableHead><TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {balanceTable.data.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.id}</TableCell><TableCell>{b.userId}</TableCell>
                    <TableCell><Badge variant="outline">{b.type}</Badge></TableCell>
                    <TableCell className={b.amount > 0 ? "text-green-600" : "text-red-600"}>{b.amount > 0 ? "+" : ""}{formatMoney(b.amount)}</TableCell>
                    <TableCell>{formatMoney(b.balance)}</TableCell><TableCell>{b.remark || "-"}</TableCell>
                    <TableCell>{formatDate(b.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <DataTablePagination page={balanceTable.page} totalPages={balanceTable.totalPages} total={balanceTable.total} onPageChange={(p) => balanceTable.fetchData(p, { type: "balance" })} />
          </CardContent>
        </Card>
      )}

      {activeTab === "withdraw" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>用户ID</TableHead><TableHead>姓名</TableHead>
                  <TableHead>金额</TableHead><TableHead>方式</TableHead><TableHead>状态</TableHead>
                  <TableHead>时间</TableHead><TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {withdrawTable.data.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell>{w.id}</TableCell><TableCell>{w.userId}</TableCell>
                    <TableCell>{w.realName}</TableCell><TableCell className="font-medium">{formatMoney(w.amount)}</TableCell>
                    <TableCell><Badge variant="outline">{w.withdrawType}</Badge></TableCell>
                    <TableCell>
                      <Badge variant={w.status === 3 ? "default" : w.status === 2 ? "destructive" : "secondary"}>
                        {["待处理", "已通过", "已拒绝", "已完成"][w.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(w.createdAt)}</TableCell>
                    <TableCell>
                      {w.status === 0 && (
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => handleWithdraw(w.id, 1)}>通过</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleWithdraw(w.id, 2)}>拒绝</Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <DataTablePagination page={withdrawTable.page} totalPages={withdrawTable.totalPages} total={withdrawTable.total} onPageChange={(p) => withdrawTable.fetchData(p, { type: "withdraw" })} />
          </CardContent>
        </Card>
      )}

      {activeTab === "recharge" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>订单号</TableHead><TableHead>用户ID</TableHead><TableHead>充值金额</TableHead>
                  <TableHead>赠送金额</TableHead><TableHead>是否支付</TableHead><TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rechargeTable.data.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono">{r.orderNo}</TableCell><TableCell>{r.userId}</TableCell>
                    <TableCell>{formatMoney(r.price)}</TableCell><TableCell>{formatMoney(r.givePrice)}</TableCell>
                    <TableCell><Badge variant={r.paid ? "default" : "secondary"}>{r.paid ? "已支付" : "未支付"}</Badge></TableCell>
                    <TableCell>{formatDate(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <DataTablePagination page={rechargeTable.page} totalPages={rechargeTable.totalPages} total={rechargeTable.total} onPageChange={(p) => rechargeTable.fetchData(p, { type: "recharge" })} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
