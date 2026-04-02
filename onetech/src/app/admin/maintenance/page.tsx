"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableToolbar, DataTablePagination } from "@/components/admin/data-table-parts";
import { useDataTable } from "@/hooks/use-data-table";
import { adminApi } from "@/lib/admin-api";
import { formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface LogItem {
  id: number; adminId: number | null; adminName: string; module: string;
  action: string; method: string; path: string; ip: string | null; createdAt: string;
}

interface AttachmentItem {
  id: number; name: string; path: string; mimeType: string; size: number; createdAt: string;
  category: { id: number; name: string } | null;
}

export default function MaintenancePage() {
  const [activeTab, setActiveTab] = useState("logs");
  const logTable = useDataTable<LogItem>({ endpoint: "/api/admin/system" });
  const attachTable = useDataTable<AttachmentItem>({ endpoint: "/api/admin/system" });

  useEffect(() => {
    if (activeTab === "logs") logTable.fetchData(1, { type: "logs" });
    else if (activeTab === "files") attachTable.fetchData(1, { type: "attachments" });
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDeleteLog(id: number) {
    await adminApi.delete(`/api/admin/system?type=log&id=${id}`);
    logTable.fetchData(logTable.page, { type: "logs" });
  }

  async function handleDeleteAttachment(id: number) {
    await adminApi.delete(`/api/admin/system?type=attachment&id=${id}`);
    attachTable.fetchData(attachTable.page, { type: "attachments" });
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">系统维护</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="logs">操作日志</TabsTrigger>
          <TabsTrigger value="files">文件管理</TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === "logs" && (
        <Card>
          <CardHeader>
            <DataTableToolbar
              keyword={logTable.keyword}
              onKeywordChange={logTable.setKeyword}
              onSearch={() => logTable.fetchData(1, { type: "logs" })}
              loading={logTable.loading}
            />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>管理员</TableHead><TableHead>模块</TableHead>
                  <TableHead>操作</TableHead><TableHead>方法</TableHead><TableHead>路径</TableHead>
                  <TableHead>IP</TableHead><TableHead>时间</TableHead><TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logTable.data.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.id}</TableCell>
                    <TableCell>{log.adminName}</TableCell>
                    <TableCell><Badge variant="outline">{log.module}</Badge></TableCell>
                    <TableCell className="max-w-xs truncate">{log.action}</TableCell>
                    <TableCell><Badge variant="secondary">{log.method}</Badge></TableCell>
                    <TableCell className="font-mono text-xs max-w-xs truncate">{log.path}</TableCell>
                    <TableCell>{log.ip || "-"}</TableCell>
                    <TableCell>{formatDate(log.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteLog(log.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {logTable.data.length === 0 && (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <DataTablePagination page={logTable.page} totalPages={logTable.totalPages} total={logTable.total} onPageChange={(p) => logTable.fetchData(p, { type: "logs" })} />
          </CardContent>
        </Card>
      )}

      {activeTab === "files" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>文件名</TableHead><TableHead>类型</TableHead>
                  <TableHead>大小</TableHead><TableHead>分类</TableHead><TableHead>上传时间</TableHead><TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attachTable.data.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell>{f.id}</TableCell>
                    <TableCell className="font-medium max-w-xs truncate">{f.name}</TableCell>
                    <TableCell><Badge variant="outline">{f.mimeType}</Badge></TableCell>
                    <TableCell>{formatSize(f.size)}</TableCell>
                    <TableCell>{f.category?.name || "-"}</TableCell>
                    <TableCell>{formatDate(f.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteAttachment(f.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {attachTable.data.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">暂无数据</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <DataTablePagination page={attachTable.page} totalPages={attachTable.totalPages} total={attachTable.total} onPageChange={(p) => attachTable.fetchData(p, { type: "attachments" })} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
