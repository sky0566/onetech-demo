"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface FavoriteItem {
  id: number;
  createdAt: string;
  product: { id: number; name: string; image: string; price: number; otPrice: number; sales: number; status: number };
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function FavoritesPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!getShopToken()) { router.push("/shop/auth"); return; }
    loadFavorites();
  }, [page]);

  async function loadFavorites() {
    setLoading(true);
    try {
      const res = await shopApi.get<{ list: FavoriteItem[]; totalPages: number }>(`/api/shop/favorites?page=${page}&pageSize=20`);
      setFavorites(res.data.list);
      setTotalPages(res.data.totalPages);
    } catch { /* empty */ }
    setLoading(false);
  }

  async function removeFavorite(productId: number) {
    try {
      await shopApi.post("/api/shop/favorites", { productId });
      setFavorites((prev) => prev.filter((f) => f.product.id !== productId));
    } catch { /* empty */ }
  }

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4" style={{ color: "#333" }}>我的收藏</h1>

      {favorites.length === 0 ? (
        <div className="bg-white rounded p-16 text-center">
          <div className="text-5xl mb-4">❤️</div>
          <p className="text-gray-400 mb-4">暂无收藏商品</p>
          <Link href="/shop/products" className="inline-block px-6 py-2 text-sm text-white rounded" style={{ backgroundColor: "#e93323" }}>去逛逛</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {favorites.map((fav) => (
              <div key={fav.id} className="bg-white rounded overflow-hidden group">
                <Link href={`/shop/products/${fav.product.id}`}>
                  <div className="aspect-square bg-gray-50 overflow-hidden">
                    <img src={fav.product.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                </Link>
                <div className="p-3">
                  <Link href={`/shop/products/${fav.product.id}`} className="text-sm text-gray-800 line-clamp-2 hover:text-red-500">{fav.product.name}</Link>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold" style={{ color: "#e93323" }}>¥{fmt(fav.product.price)}</span>
                    <button onClick={() => removeFavorite(fav.product.id)} className="text-xs text-gray-400 hover:text-red-500">取消收藏</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-8 h-8 text-sm rounded"
                  style={p === page ? { backgroundColor: "#e93323", color: "#fff" } : { backgroundColor: "#fff", color: "#666" }}
                >{p}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
