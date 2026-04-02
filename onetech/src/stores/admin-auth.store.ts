/**
 * [INPUT]:  Admin login response data
 * [OUTPUT]: Reactive auth state (token, admin info, permissions)
 * [POS]:    Client-side auth state — used by Admin layout, sidebar, and API calls
 * [PROTOCOLS]:
 * 1. Token is stored in localStorage under "onetech_admin_token".
 * 2. On logout, both store and localStorage are cleared.
 */
"use client";

import { create } from "zustand";
import type { AdminInfo, MenuTreeNode } from "@/types/admin.types";

const TOKEN_KEY = "onetech_admin_token";

interface AdminAuthState {
  token: string | null;
  admin: AdminInfo | null;
  menus: MenuTreeNode[];
  permissions: string[];
  sidebarCollapsed: boolean;

  setAuth: (data: {
    token: string;
    admin: AdminInfo;
    menus: MenuTreeNode[];
    permissions: string[];
  }) => void;
  logout: () => void;
  toggleSidebar: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  token:
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null,
  admin: null,
  menus: [],
  permissions: [],
  sidebarCollapsed: false,

  setAuth: ({ token, admin, menus, permissions }) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(TOKEN_KEY, token);
    }
    set({ token, admin, menus, permissions });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
    }
    set({ token: null, admin: null, menus: [], permissions: [] });
  },

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
