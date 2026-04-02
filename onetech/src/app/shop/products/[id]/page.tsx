"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { shopApi, getShopToken } from "@/lib/shop-api";

interface ProductDetail {
  id: number; name: string; image: string; images: string[];
  price: number; otPrice: number; stock: number; sales: number;
  unitName: string; description: string | null; content: string | null;
  isHot: boolean; isBest: boolean; isNew: boolean;
  category: { id: number; name: string } | null;
  skus: { id: number; specs: string; price: number; stock: number }[];
  attrs: { id: number; name: string; values: string[] }[];
  reviews: { id: number; content: string; score: number; createdAt: string }[];
}

function fmt(cents: number) { return (cents / 100).toFixed(2); }

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedSku, setSelectedSku] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"detail" | "reviews">("detail");
  const [thumbIdx, setThumbIdx] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    fetch(`/api/shop/products/${id}`).then(r => r.json()).then(d => {
      if (d.data) setProduct(d.data);
    });
    // Check favorite status
    if (getShopToken()) {
      shopApi.get<{ isFavorite: boolean }>(`/api/shop/favorites?check=${id}`).catch(() => {});
    }
  }, [id]);

  if (!product) {
    return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;
  }

  const currentPrice = selectedSku
    ? product.skus.find(s => s.id === selectedSku)?.price ?? product.price
    : product.price;
  const currentStock = selectedSku
    ? product.skus.find(s => s.id === selectedSku)?.stock ?? product.stock
    : product.stock;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-4">
      {/* Breadcrumb */}
      <div className="text-xs text-gray-400 mb-3">
        <Link href="/shop" className="hover:text-red-500">首页</Link>
        <span className="mx-1">&gt;</span>
        {product.category && (
          <>
            <Link href={`/shop/products?categoryId=${product.category.id}`} className="hover:text-red-500">{product.category.name}</Link>
            <span className="mx-1">&gt;</span>
          </>
        )}
        <span className="text-gray-600">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <div className="bg-white rounded overflow-hidden">
        <div className="flex p-6 gap-6">
          {/* Left: Image Gallery */}
          <div className="w-[400px] flex-shrink-0">
            <div className="aspect-square bg-gray-50 rounded border flex items-center justify-center mb-3 overflow-hidden">
              {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" /> : <span className="text-8xl">🖼️</span>}
            </div>
            {/* Thumbnail row */}
            <div className="flex gap-2">
              {[0, 1, 2, 3].map(i => (
                <button
                  key={i}
                  onClick={() => setThumbIdx(i)}
                  className="w-16 h-16 bg-gray-50 rounded border-2 flex items-center justify-center transition-colors overflow-hidden"
                  style={{ borderColor: thumbIdx === i ? "#e93323" : "#e5e7eb" }}
                >
                  {product.image ? <img src={product.image} alt="" className="w-full h-full object-cover" /> : <span className="text-xl">🖼️</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="flex-1 min-w-0">
            {/* Name */}
            <div className="flex items-start gap-2 mb-3">
              {product.isHot && (
                <span className="flex-shrink-0 px-1.5 py-0.5 text-xs text-white rounded" style={{ backgroundColor: "#e93323" }}>热卖</span>
              )}
              {product.isNew && (
                <span className="flex-shrink-0 px-1.5 py-0.5 text-xs text-white bg-green-500 rounded">新品</span>
              )}
              {product.isBest && (
                <span className="flex-shrink-0 px-1.5 py-0.5 text-xs text-white bg-orange-500 rounded">精品</span>
              )}
              <h1 className="text-lg font-bold text-gray-800 leading-6">{product.name}</h1>
            </div>

            {product.description && (
              <p className="text-sm text-gray-500 mb-3">{product.description}</p>
            )}

            {/* Price Block */}
            <div className="rounded p-4 mb-4" style={{ backgroundColor: "#fff5f5" }}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm text-gray-500">价格</span>
                {product.otPrice > currentPrice && (
                  <span className="text-sm text-gray-400 line-through">¥{fmt(product.otPrice)}</span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm" style={{ color: "#e93323" }}>¥</span>
                <span className="text-3xl font-bold" style={{ color: "#e93323" }}>{fmt(currentPrice)}</span>
              </div>
              <div className="flex gap-6 mt-3 text-sm text-gray-500">
                <span>销量：<b className="text-gray-700">{product.sales}</b>{product.unitName}</span>
                <span>库存：<b className="text-gray-700">{currentStock}</b>{product.unitName}</span>
              </div>
            </div>

            {/* SKU Selection */}
            {product.attrs.length > 0 && (
              <div className="space-y-3 mb-4">
                {product.attrs.map(attr => (
                  <div key={attr.id} className="flex items-start gap-3">
                    <span className="text-sm text-gray-500 w-16 flex-shrink-0 pt-1.5">{attr.name}</span>
                    <div className="flex flex-wrap gap-2">
                      {attr.values.map(v => (
                        <button key={v} className="px-3 py-1.5 text-sm border rounded hover:border-red-500 hover:text-red-500 transition-colors bg-white">
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {product.skus.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="text-sm text-gray-500 w-16 flex-shrink-0 pt-1.5">规格</span>
                    <div className="flex flex-wrap gap-2">
                      {product.skus.map(sku => (
                        <button
                          key={sku.id}
                          onClick={() => setSelectedSku(sku.id)}
                          className="px-3 py-1.5 text-sm border rounded transition-colors disabled:opacity-40"
                          style={selectedSku === sku.id ? { borderColor: "#e93323", color: "#e93323", backgroundColor: "#fff5f5" } : {}}
                          disabled={sku.stock === 0}
                        >
                          {sku.specs} ¥{fmt(sku.price)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm text-gray-500 w-16">数量</span>
              <div className="flex items-center border rounded">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                >−</button>
                <span className="w-12 h-8 flex items-center justify-center border-x text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                  disabled={quantity >= currentStock}
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                >+</button>
              </div>
              <span className="text-xs text-gray-400">{product.unitName}</span>
            </div>

            {/* Action Buttons */}
            {actionMsg && (
              <div className="mb-3 text-sm px-3 py-2 rounded" style={{ backgroundColor: "#fff5f5", color: "#e93323" }}>
                {actionMsg}
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  if (!getShopToken()) { router.push("/shop/auth"); return; }
                  try {
                    await shopApi.post("/api/shop/cart", { productId: product.id, skuId: selectedSku, quantity });
                    setActionMsg("已加入购物车！");
                    setTimeout(() => setActionMsg(""), 2000);
                  } catch (e) { setActionMsg(e instanceof Error ? e.message : "加入购物车失败"); }
                }}
                className="flex-1 h-11 rounded text-sm font-medium text-white transition-colors hover:opacity-90"
                style={{ backgroundColor: "#ff6034" }}
              >
                加入购物车
              </button>
              <button
                onClick={async () => {
                  if (!getShopToken()) { router.push("/shop/auth"); return; }
                  try {
                    await shopApi.post("/api/shop/cart", { productId: product.id, skuId: selectedSku, quantity });
                    router.push("/shop/cart");
                  } catch (e) { setActionMsg(e instanceof Error ? e.message : "操作失败"); }
                }}
                className="flex-1 h-11 rounded text-sm font-medium text-white transition-colors hover:opacity-90"
                style={{ backgroundColor: "#e93323" }}
              >
                立即购买
              </button>
              <button
                onClick={async () => {
                  if (!getShopToken()) { router.push("/shop/auth"); return; }
                  try {
                    const res = await shopApi.post<{ isFavorite: boolean }>("/api/shop/favorites", { productId: product.id });
                    setIsFavorite(res.data.isFavorite);
                    setActionMsg(res.data.isFavorite ? "已收藏" : "已取消收藏");
                    setTimeout(() => setActionMsg(""), 2000);
                  } catch { setActionMsg("操作失败"); }
                }}
                className="w-11 h-11 border rounded flex items-center justify-center transition-colors"
                style={isFavorite ? { color: "#e93323", borderColor: "#e93323" } : { color: "#999" }}
              >
                {isFavorite ? "♥" : "♡"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Detail / Reviews */}
      <div className="mt-4 bg-white rounded overflow-hidden">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab("detail")}
            className="px-6 py-3 text-sm font-medium transition-colors relative"
            style={activeTab === "detail" ? { color: "#e93323" } : { color: "#666" }}
          >
            商品详情
            {activeTab === "detail" && <span className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: "#e93323" }} />}
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className="px-6 py-3 text-sm font-medium transition-colors relative"
            style={activeTab === "reviews" ? { color: "#e93323" } : { color: "#666" }}
          >
            评价 ({product.reviews.length})
            {activeTab === "reviews" && <span className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: "#e93323" }} />}
          </button>
        </div>

        <div className="p-6">
          {activeTab === "detail" && (
            product.content ? (
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: product.content }} />
            ) : (
              <div className="text-center py-12 text-gray-400">暂无详情</div>
            )
          )}

          {activeTab === "reviews" && (
            product.reviews.length > 0 ? (
              <div className="space-y-4">
                {product.reviews.map(r => (
                  <div key={r.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs text-gray-500">U</div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className="text-sm" style={{ color: i < r.score ? "#fbbf24" : "#d1d5db" }}>★</span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400 ml-auto">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 ml-10">{r.content || "好评！"}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">暂无评价</div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
