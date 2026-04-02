"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface ProductItem {
  id: number; name: string; image: string; price: number; otPrice: number; sales: number; unitName: string;
}
interface CategoryItem { id: number; name: string; children?: CategoryItem[] }

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function ShopProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>}>
      <ProductsList />
    </Suspense>
  );
}

function ProductsList() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") || "";
  const categoryId = searchParams.get("categoryId") || "";

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("default");
  const pageSize = 20;
  const totalPages = Math.ceil(total / pageSize);

  async function fetchProducts(p: number) {
    const params = new URLSearchParams({ page: String(p), pageSize: String(pageSize), sort });
    if (keyword) params.set("keyword", keyword);
    if (categoryId) params.set("categoryId", categoryId);
    const res = await fetch(`/api/shop/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data.data?.list || []);
    setTotal(data.data?.total || 0);
    setPage(p);
  }

  useEffect(() => {
    fetch("/api/shop/categories").then(r => r.json()).then(d => setCategories(d.data || []));
  }, []);

  useEffect(() => { fetchProducts(1); }, [keyword, categoryId, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const sortOptions = [
    { value: "default", label: "综合" },
    { value: "sales", label: "销量" },
    { value: "price_asc", label: "价格↑" },
    { value: "price_desc", label: "价格↓" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-4">
      <div className="flex gap-4">
        {/* Left Category Sidebar */}
        <div className="w-[200px] flex-shrink-0">
          <div className="bg-white rounded overflow-hidden">
            <div className="px-4 py-3 font-bold text-sm border-b" style={{ color: "#e93323" }}>商品分类</div>
            <div className="py-1">
              <Link
                href="/shop/products"
                className={`block px-4 py-2.5 text-sm transition-colors ${!categoryId ? "text-white" : "text-gray-600 hover:bg-gray-50"}`}
                style={!categoryId ? { backgroundColor: "#e93323" } : {}}
              >
                全部商品
              </Link>
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  href={`/shop/products?categoryId=${cat.id}`}
                  className={`block px-4 py-2.5 text-sm transition-colors ${categoryId === String(cat.id) ? "text-white" : "text-gray-600 hover:bg-gray-50"}`}
                  style={categoryId === String(cat.id) ? { backgroundColor: "#e93323" } : {}}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-1 min-w-0">
          {/* Sort Bar */}
          <div className="bg-white rounded mb-3 px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1">
              {sortOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setSort(opt.value)}
                  className={`px-4 py-1.5 text-sm rounded transition-colors ${sort === opt.value ? "text-white" : "text-gray-600 hover:bg-gray-100"}`}
                  style={sort === opt.value ? { backgroundColor: "#e93323" } : {}}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-gray-400">
              共 <span style={{ color: "#e93323" }}>{total}</span> 件商品
            </span>
          </div>

          {/* Title (if searching) */}
          {keyword && (
            <div className="bg-white rounded mb-3 px-4 py-3 text-sm text-gray-600">
              搜索 &quot;<span style={{ color: "#e93323" }}>{keyword}</span>&quot; 的结果
            </div>
          )}

          {/* Product Grid */}
          <div className="grid grid-cols-4 gap-3">
            {products.map(p => (
              <Link key={p.id} href={`/shop/products/${p.id}`} className="bg-white rounded overflow-hidden hover:shadow-md transition-shadow group">
                <div className="aspect-square bg-gray-50 flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden">
                  {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-5xl">🖼️</span>}
                </div>
                <div className="p-3">
                  <h3 className="text-sm text-gray-800 line-clamp-2 mb-2 leading-5">{p.name}</h3>
                  <div className="flex items-end justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-base font-bold" style={{ color: "#e93323" }}>¥{fmt(p.price)}</span>
                      {p.otPrice > p.price && (
                        <span className="text-xs text-gray-400 line-through">¥{fmt(p.otPrice)}</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">{p.sales}人付款</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-20 text-gray-400 bg-white rounded">暂无相关商品</div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => fetchProducts(page - 1)}
                disabled={page <= 1}
                className="px-3 py-1.5 text-sm border rounded bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                上一页
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => fetchProducts(p)}
                  className="w-8 h-8 text-sm rounded transition-colors"
                  style={p === page ? { backgroundColor: "#e93323", color: "white" } : { backgroundColor: "white", border: "1px solid #e5e7eb" }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => fetchProducts(page + 1)}
                disabled={page >= totalPages}
                className="px-3 py-1.5 text-sm border rounded bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                下一页
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
