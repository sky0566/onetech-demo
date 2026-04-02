"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getShopUser, getShopToken, shopLogout } from "@/lib/shop-api";

const NAV_LINKS = [
  { label: "产品分类", href: "/shop/products" },
  { label: "限时秒杀", href: "/shop/products?sort=sales" },
  { label: "新闻列表", href: "/shop/articles" },
  { label: "关于我们", href: "/shop/articles" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<{ nickname: string } | null>(null);

  useEffect(() => {
    const u = getShopUser();
    if (u) setUser(u);
    if (getShopToken()) {
      fetch("/api/shop/cart", { headers: { Authorization: `Bearer ${getShopToken()}` } })
        .then((r) => r.json())
        .then((d) => { if (d.data) setCartCount(d.data.length); })
        .catch(() => {});
    }
  }, []);

  function doSearch() {
    if (searchQuery.trim()) {
      window.location.href = `/shop/products?keyword=${encodeURIComponent(searchQuery.trim())}`;
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f5f5f5" }}>
      {/* ===== Top Utility Bar (dark) ===== */}
      <div style={{ backgroundColor: "#282828" }}>
        <div className="max-w-[1200px] mx-auto px-4 h-[32px] flex items-center justify-between text-xs" style={{ color: "#b3b3b3" }}>
          <div className="flex items-center gap-3">
            <span className="cursor-pointer hover:text-white">收藏本站</span>
            <span style={{ color: "#444" }}>|</span>
            {user ? (
              <>
                <Link href="/shop/user" className="hover:text-white">{user.nickname}</Link>
                <span style={{ color: "#444" }}>|</span>
                <button onClick={() => { shopLogout(); setUser(null); setCartCount(0); window.location.href = "/shop"; }} className="hover:text-white">退出</button>
              </>
            ) : (
              <Link href="/shop/auth" className="hover:text-white">登录/注册</Link>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/shop/user" className="hover:text-white">消息</Link>
            <span style={{ color: "#444" }}>|</span>
            <Link href="/shop/user/orders" className="hover:text-white">我的订单</Link>
            <span style={{ color: "#444" }}>|</span>
            <Link href="/shop/user" className="hover:text-white">我的余额</Link>
            <span style={{ color: "#444" }}>|</span>
            <Link href="/shop/cart" className="hover:text-white">购物车 ({cartCount})</Link>
          </div>
        </div>
      </div>

      {/* ===== Main Header: Logo + Nav + Search ===== */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #eee" }}>
        <div className="max-w-[1200px] mx-auto px-4 h-[100px] flex items-center">
          {/* Logo */}
          <Link href="/shop" className="flex-shrink-0 mr-8">
            <span className="text-[28px] font-bold tracking-tight" style={{ color: "#e93323" }}>ONETECH</span>
          </Link>

          {/* Nav Links */}
          <nav className="flex items-center gap-1 mr-auto">
            {NAV_LINKS.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className="px-4 py-1.5 text-[14px] rounded hover:text-white transition-colors"
                style={{ color: "#333" }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#e93323"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#333"; }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Box */}
          <div className="flex w-[360px]">
            <input
              type="text"
              placeholder="搜索你想要的商品"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && doSearch()}
              className="flex-1 h-[36px] px-3 text-[13px] outline-none"
              style={{ border: "2px solid #e93323", borderRight: "none", borderRadius: "3px 0 0 3px" }}
            />
            <button
              onClick={doSearch}
              className="h-[36px] px-5 text-white text-[13px]"
              style={{ backgroundColor: "#e93323", borderRadius: "0 3px 3px 0" }}
            >
              搜索
            </button>
          </div>
        </div>
      </div>

      {/* ===== Main Content ===== */}
      <main>{children}</main>

      {/* ===== Guarantee Bar ===== */}
      <div style={{ backgroundColor: "#fff", borderTop: "1px solid #eee", marginTop: 40 }}>
        <div className="max-w-[1200px] mx-auto px-4 py-5 grid grid-cols-4">
          {[
            { icon: "🏷️", title: "品种齐全，购物轻松" },
            { icon: "🚀", title: "多仓直发，极速配送" },
            { icon: "✅", title: "正品行货，精致服务" },
            { icon: "💰", title: "天天低价，畅选无忧" },
          ].map(item => (
            <div key={item.title} className="flex items-center justify-center gap-2">
              <span className="text-xl">{item.icon}</span>
              <span className="text-[13px]" style={{ color: "#666" }}>{item.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== Footer ===== */}
      <footer style={{ backgroundColor: "#282828" }}>
        <div className="max-w-[1200px] mx-auto px-4 py-5">
          <div className="flex items-center justify-between pb-4 mb-4" style={{ borderBottom: "1px solid #444" }}>
            <div className="flex items-center gap-4">
              <span className="text-sm" style={{ color: "#999" }}>友情链接：</span>
              <a href="https://www.baidu.com/" target="_blank" rel="noopener noreferrer" className="text-xs" style={{ color: "#999" }}>百度</a>
            </div>
            <div className="text-xs" style={{ color: "#999" }}>
              联系电话：400-888-8888
            </div>
          </div>
          <div className="text-center text-xs" style={{ color: "#666" }}>
            Copyright ©2026 ONETECH. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
