"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ArticleItem {
  id: number; title: string; synopsis: string; imageInput: string; createdAt: string;
  category: { name: string } | null;
}

export default function ShopArticlesPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([]);

  useEffect(() => {
    fetch("/api/shop/articles")
      .then((r) => r.json())
      .then((d) => setArticles(d.data?.list || []));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold">资讯中心</h1>
      {articles.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {articles.map((a) => (
            <Link key={a.id} href={`/shop/articles/${a.id}`} className="block bg-white rounded overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-4">
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center text-2xl">📄</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium line-clamp-1">{a.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">{a.synopsis}</p>
                    <div className="text-xs text-gray-400 mt-2">
                      {a.category?.name && <span className="mr-3">{a.category.name}</span>}
                      <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">暂无资讯</div>
      )}
    </div>
  );
}
