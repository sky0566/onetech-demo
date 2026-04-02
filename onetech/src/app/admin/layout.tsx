"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { useAdminAuthStore } from "@/stores/admin-auth.store";
import { cn } from "@/lib/utils";

const PUBLIC_PATHS = ["/admin/login"];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { token } = useAdminAuthStore();

  const isPublicPage = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (!token && !isPublicPage) {
      router.replace("/admin/login");
    }
  }, [token, isPublicPage, router]);

  // Public pages (login) render without sidebar/header
  if (isPublicPage) {
    return <>{children}</>;
  }

  if (!token) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar collapsed={collapsed} />
      <div
        className={cn(
          "transition-all duration-200",
          collapsed ? "ml-16" : "ml-56"
        )}
      >
        <AdminHeader onToggleSidebar={() => setCollapsed(!collapsed)} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
