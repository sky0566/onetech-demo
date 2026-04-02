"use client";

import { useState, useCallback } from "react";
import { adminApi } from "@/lib/admin-api";
import type { PaginatedData } from "@/lib/admin-api";

interface UseDataTableOptions {
  endpoint: string;
  pageSize?: number;
}

export function useDataTable<T>({ endpoint, pageSize = 20 }: UseDataTableOptions) {
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");

  const fetchData = useCallback(
    async (p?: number, extra?: Record<string, string>) => {
      setLoading(true);
      try {
        const currentPage = p ?? page;
        const params = new URLSearchParams({
          page: String(currentPage),
          pageSize: String(pageSize),
        });
        if (keyword) params.set("keyword", keyword);
        if (extra) {
          for (const [k, v] of Object.entries(extra)) {
            if (v !== "" && v !== undefined) params.set(k, v);
          }
        }

        const res = await adminApi.get<PaginatedData<T>>(
          `${endpoint}?${params.toString()}`
        );
        setData(res.data.list);
        setTotal(res.data.total);
        setPage(currentPage);
      } catch {
        // error handled by adminApi (401 redirect etc.)
      } finally {
        setLoading(false);
      }
    },
    [endpoint, page, pageSize, keyword]
  );

  const totalPages = Math.ceil(total / pageSize);

  return {
    data,
    total,
    page,
    totalPages,
    loading,
    keyword,
    setKeyword,
    setPage,
    fetchData,
  };
}
