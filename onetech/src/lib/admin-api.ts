/**
 * [INPUT]:  API endpoint, request options
 * [OUTPUT]: Typed JSON responses
 * [POS]:    Client-side HTTP wrapper — used by all admin frontend pages
 * [PROTOCOLS]:
 * 1. Automatically attaches Bearer token from localStorage.
 * 2. On 401 response, clears token and redirects to login.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
const TOKEN_KEY = "onetech_admin_token";

interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

type ApiPaginatedResponse<T> = ApiResponse<PaginatedData<T>>;

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = "/admin/login";
    throw new Error("登录已过期");
  }

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.message || "请求失败");
  }

  return json;
}

export const adminApi = {
  get: <T>(url: string) => request<T>(url),

  post: <T>(url: string, data?: unknown) =>
    request<T>(url, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(url: string, data?: unknown) =>
    request<T>(url, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};

export type { ApiResponse, PaginatedData, ApiPaginatedResponse };
