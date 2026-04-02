"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ProductItem {
  id: number; name: string; image: string; price: number; otPrice: number; sales: number; unitName: string;
}
interface CategoryItem { id: number; name: string; children?: CategoryItem[] }

function fmt(cents: number) { return (cents / 100).toFixed(2); }

/* ===== Reusable product card (for bottom grid) ===== */
function ProductCard({ p }: { p: ProductItem }) {
  const hasCoupon = p.otPrice > p.price && p.otPrice > 0;
  return (
    <Link href={`/shop/products/${p.id}`} className="bg-white rounded overflow-hidden hover:shadow-md transition-shadow group block">
      <div className="aspect-square bg-gray-50 overflow-hidden relative">
        {p.image
          ? <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          : <span className="flex items-center justify-center w-full h-full text-5xl">🖼️</span>}
        {hasCoupon && (
          <span className="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: "#e93323" }}>券</span>
        )}
      </div>
      <div className="p-2.5">
        <div className="flex items-baseline gap-1 mb-1">
          <span className="text-[15px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
          {p.otPrice > 0 && p.otPrice !== p.price && (
            <span className="text-[11px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>
          )}
        </div>
        <h3 className="text-[12px] leading-4 line-clamp-2 mb-1.5" style={{ color: "#333" }}>{p.name}</h3>
        <div className="flex items-center justify-between">
          <span className="text-[11px]" style={{ color: "#999" }}>{p.sales}人付款</span>
          <span className="text-[11px]" style={{ color: "#ff6034" }}>5.0分</span>
        </div>
      </div>
    </Link>
  );
}

export default function ShopHomePage() {
  const [hotProducts, setHotProducts] = useState<ProductItem[]>([]);
  const [bestProducts, setBestProducts] = useState<ProductItem[]>([]);
  const [newProducts, setNewProducts] = useState<ProductItem[]>([]);
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [bannerIdx, setBannerIdx] = useState(0);

  useEffect(() => {
    fetch("/api/shop/products?pageSize=10&sort=sales").then(r => r.json()).then(d => setHotProducts(d.data?.list || []));
    fetch("/api/shop/products?pageSize=4").then(r => r.json()).then(d => setBestProducts(d.data?.list || []));
    fetch("/api/shop/products?pageSize=6&sort=price_asc").then(r => r.json()).then(d => setNewProducts(d.data?.list || []));
    fetch("/api/shop/products?pageSize=20").then(r => r.json()).then(d => setAllProducts(d.data?.list || []));
    fetch("/api/shop/categories").then(r => r.json()).then(d => setCategories(d.data || []));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % 3), 4000);
    return () => clearInterval(t);
  }, []);

  const banners = [
    { bg: "#e93323", title: "新品首发 限时特惠", sub: "精选好物低至5折 限时抢购" },
    { bg: "#ff6034", title: "品质生活 从这里开始", sub: "海量正品 极速配送 售后无忧" },
    { bg: "#7c3aed", title: "年中大促 全场折扣", sub: "千款商品参与 最高立减50%" },
  ];

  return (
    <div>
      {/* ======== Hero: Category Sidebar + Banner ======== */}
      <div className="max-w-[1200px] mx-auto px-4 mt-3">
        <div className="flex" style={{ height: 460 }}>
          {/* Category Sidebar */}
          <div className="w-[210px] flex-shrink-0 overflow-hidden" style={{ backgroundColor: "#333", borderRadius: "4px 0 0 4px" }}>
            <div className="py-1">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  href={`/shop/products?categoryId=${cat.id}`}
                  className="flex items-center px-5 h-[46px] text-[13px] text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Banner */}
          <div className="flex-1 overflow-hidden relative" style={{ backgroundColor: banners[bannerIdx].bg, borderRadius: "0 4px 4px 0" }}>
            <div className="h-full flex items-center justify-center text-white px-12">
              <div>
                <div className="text-[36px] font-bold mb-3">{banners[bannerIdx].title}</div>
                <div className="text-[16px] opacity-80 mb-6">{banners[bannerIdx].sub}</div>
                <Link href="/shop/products" className="inline-flex items-center px-6 py-2 bg-white text-[13px] font-medium rounded-full hover:bg-gray-100 transition" style={{ color: banners[bannerIdx].bg }}>
                  立即抢购 →
                </Link>
              </div>
            </div>
            <div className="absolute bottom-4 right-6 flex gap-1.5">
              {[0, 1, 2].map(i => (
                <button key={i} onClick={() => setBannerIdx(i)} className={`h-2 rounded-full transition-all ${i === bannerIdx ? "bg-white w-5" : "bg-white/50 w-2"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ======== 限时秒杀 ======== */}
      {hotProducts.length > 0 && (
        <div className="max-w-[1200px] mx-auto px-4 mt-5">
          <div className="bg-white rounded overflow-hidden">
            <div className="flex items-center justify-between px-5 h-[50px]" style={{ borderBottom: "1px solid #f0f0f0" }}>
              <div className="flex items-center gap-3">
                <span className="text-[16px] font-bold" style={{ color: "#e93323" }}>限时秒杀</span>
                <span className="text-[12px] px-2 py-0.5 rounded" style={{ backgroundColor: "#e93323", color: "#fff" }}>06:00点场</span>
                <span className="text-[12px]" style={{ color: "#999" }}>距离结束还剩</span>
                <span className="text-[12px] font-mono px-1 rounded" style={{ backgroundColor: "#333", color: "#fff" }}>06</span>
                <span className="text-[12px]" style={{ color: "#333" }}>:</span>
                <span className="text-[12px] font-mono px-1 rounded" style={{ backgroundColor: "#333", color: "#fff" }}>40</span>
                <span className="text-[12px]" style={{ color: "#333" }}>:</span>
                <span className="text-[12px] font-mono px-1 rounded" style={{ backgroundColor: "#333", color: "#fff" }}>00</span>
              </div>
              <Link href="/shop/products?sort=sales" className="text-[12px]" style={{ color: "#999" }}>更多 &gt;</Link>
            </div>
            <div className="flex overflow-x-auto">
              {hotProducts.slice(0, 5).map(p => (
                <Link key={p.id} href={`/shop/products/${p.id}`} className="flex-shrink-0 w-[220px] p-4 hover:bg-gray-50 transition" style={{ borderRight: "1px solid #f5f5f5" }}>
                  <div className="aspect-square bg-gray-50 rounded overflow-hidden mb-2">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="text-[12px] line-clamp-1 mb-1" style={{ color: "#333" }}>{p.name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[16px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                    {p.otPrice > 0 && <span className="text-[11px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======== 精品推荐 (boutique) ======== */}
      {hotProducts.length > 0 && (
        <div className="max-w-[1200px] mx-auto px-4 mt-5">
          <div className="bg-white rounded overflow-hidden">
            <div className="flex items-center justify-between px-5 h-[50px]" style={{ borderBottom: "1px solid #f0f0f0" }}>
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-bold" style={{ color: "#282828" }}>精品推荐</span>
              </div>
              <Link href="/shop/products" className="text-[12px]" style={{ color: "#999" }}>更多 &gt;</Link>
            </div>
            <div className="grid grid-cols-5">
              {hotProducts.slice(0, 5).map((p, i) => (
                <Link key={p.id} href={`/shop/products/${p.id}`} className="p-4 hover:bg-gray-50 transition group" style={{ borderRight: i < 4 ? "1px solid #f5f5f5" : "none" }}>
                  <div className="aspect-square bg-gray-50 rounded overflow-hidden mb-2 group-hover:scale-105 transition-transform">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="text-[12px] line-clamp-2 mb-1" style={{ color: "#333" }}>{p.name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[14px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                    {p.otPrice > p.price && p.otPrice > 0 && (
                      <span className="text-[11px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======== 诚意推荐 ======== */}
      {bestProducts.length > 0 && (
        <div className="max-w-[1200px] mx-auto px-4 mt-5">
          <div className="bg-white rounded overflow-hidden">
            <div className="flex items-center justify-between px-5 h-[50px]" style={{ borderBottom: "1px solid #f0f0f0" }}>
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-bold" style={{ color: "#282828" }}>诚意推荐</span>
                <span className="text-[12px]" style={{ color: "#999" }}>品质商品</span>
              </div>
              <Link href="/shop/products" className="text-[12px]" style={{ color: "#999" }}>更多 &gt;</Link>
            </div>
            <div className="grid grid-cols-4">
              {bestProducts.map((p, i) => (
                <Link key={p.id} href={`/shop/products/${p.id}`} className="p-4 hover:bg-gray-50 transition group" style={{ borderRight: i < 3 ? "1px solid #f5f5f5" : "none" }}>
                  <div className="aspect-[4/3] bg-gray-50 rounded overflow-hidden mb-2 group-hover:scale-105 transition-transform">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="text-[12px] line-clamp-2 mb-1.5" style={{ color: "#333" }}>{p.name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[15px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                    {p.otPrice > p.price && p.otPrice > 0 && (
                      <span className="text-[11px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======== 好物推荐 ======== */}
      {newProducts.length > 0 && (
        <div className="max-w-[1200px] mx-auto px-4 mt-5">
          <div className="bg-white rounded overflow-hidden">
            <div className="flex items-center justify-between px-5 h-[50px]" style={{ borderBottom: "1px solid #f0f0f0" }}>
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-bold" style={{ color: "#282828" }}>好物推荐</span>
                <span className="text-[12px]" style={{ color: "#999" }}>永远好奇 永远年轻</span>
              </div>
              <Link href="/shop/products" className="text-[12px]" style={{ color: "#999" }}>更多 &gt;</Link>
            </div>
            <div className="grid grid-cols-3">
              {newProducts.map((p, i) => (
                <Link key={p.id} href={`/shop/products/${p.id}`} className="p-4 flex gap-3 hover:bg-gray-50 transition group" style={{ borderRight: (i + 1) % 3 !== 0 ? "1px solid #f5f5f5" : "none", borderBottom: i < 3 ? "1px solid #f5f5f5" : "none" }}>
                  <div className="w-[90px] h-[90px] bg-gray-50 rounded flex-shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] line-clamp-2 mb-2" style={{ color: "#333" }}>{p.name}</div>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="text-[11px]" style={{ color: "#999" }}>优惠价</span>
                      <span className="text-[14px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                      {p.otPrice > p.price && p.otPrice > 0 && (
                        <span className="text-[11px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>
                      )}
                    </div>
                    <div className="text-[11px]" style={{ color: "#999" }}>已抢 {p.sales}件</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======== Category Sections (生活家居 / 运动专区 / 电子产品) ======== */}
      {categories.slice(0, 3).map((cat, ci) => {
        // Get products for this category section (split allProducts across sections)
        const sectionProducts = allProducts.slice(ci * 6, ci * 6 + 6);
        if (sectionProducts.length === 0) return null;
        return (
          <div key={cat.id} className="max-w-[1200px] mx-auto px-4 mt-5">
            <div className="bg-white rounded overflow-hidden">
              {/* Section Header */}
              <div className="flex items-center justify-between px-5 h-[50px]" style={{ borderBottom: "1px solid #f0f0f0" }}>
                <span className="text-[16px] font-bold" style={{ color: "#282828" }}>{cat.name}</span>
                <Link href={`/shop/products?categoryId=${cat.id}`} className="text-[12px]" style={{ color: "#999" }}>更多 &gt;</Link>
              </div>
              {/* Left banner + right product grid */}
              <div className="flex">
                {/* Category banner */}
                <div className="w-[230px] flex-shrink-0 relative overflow-hidden" style={{ borderRight: "1px solid #f5f5f5" }}>
                  {sectionProducts[0]?.image && (
                    <img src={sectionProducts[0].image} alt={cat.name} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)" }} />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="text-[14px] font-bold">{cat.name}</div>
                  </div>
                </div>
                {/* Product grid */}
                <div className="flex-1 grid grid-cols-3">
                  {sectionProducts.map((p, pi) => (
                    <Link key={p.id} href={`/shop/products/${p.id}`} className="p-3 hover:bg-gray-50 transition group" style={{ borderRight: (pi + 1) % 3 !== 0 ? "1px solid #f5f5f5" : "none", borderBottom: pi < 3 ? "1px solid #f5f5f5" : "none" }}>
                      <div className="aspect-square bg-gray-50 rounded overflow-hidden mb-1.5 group-hover:scale-105 transition-transform">
                        {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="flex items-baseline gap-1 mb-0.5">
                        <span className="text-[13px] font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                        {p.otPrice > p.price && p.otPrice > 0 && (
                          <span className="text-[10px] line-through" style={{ color: "#aaa" }}>¥{fmt(p.otPrice)}</span>
                        )}
                        {p.otPrice > p.price && <span className="text-[10px] px-1 rounded" style={{ border: "1px solid #e93323", color: "#e93323" }}>券</span>}
                      </div>
                      <div className="text-[11px] line-clamp-1 mb-0.5" style={{ color: "#333" }}>{p.name}</div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px]" style={{ color: "#999" }}>{p.sales}人付款</span>
                        <span className="text-[10px]" style={{ color: "#ff6034" }}>5.0分</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* ======== 下拉加载更多 (Bottom product grid) ======== */}
      <div className="max-w-[1200px] mx-auto px-4 mt-5 mb-5">
        <div className="grid grid-cols-5 gap-2.5">
          {allProducts.map(p => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="text-center mt-4">
          <Link href="/shop/products" className="inline-flex items-center px-8 py-2 border rounded-full text-[13px] bg-white hover:border-red-500 transition" style={{ color: "#999", borderColor: "#ddd" }}>
            下拉加载更多
          </Link>
        </div>
      </div>
    </div>
  );
}
