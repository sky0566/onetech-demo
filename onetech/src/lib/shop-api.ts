const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
const TOKEN_KEY = "onetech_shop_token";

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
    localStorage.removeItem("onetech_shop_user");
    window.location.href = "/shop/auth";
    throw new Error("登录已过期");
  }

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.message || "请求失败");
  }

  return json;
}

export const shopApi = {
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

export function getShopUser() {
  if (typeof window === "undefined") return null;
  const str = localStorage.getItem("onetech_shop_user");
  if (!str) return null;
  try { return JSON.parse(str); } catch { return null; }
}

export function getShopToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function shopLogout() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("onetech_shop_user");
}

export type { ApiResponse, PaginatedData };
