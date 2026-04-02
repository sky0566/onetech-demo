"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface ArticleDetail {
  id: number; title: string; content: string; synopsis: string | null;
  image: string | null; author: string | null; views: number;
  createdAt: string;
  category: { id: number; name: string } | null;
}

export default function ArticleDetailPage() {
  const { id } = useParams();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/shop/articles/${id}`)
      .then((r) => r.json())
      .then((d) => { if (d.data) setArticle(d.data); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">加载中...</div>;
  if (!article) return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-gray-400">文章不存在</div>;

  return (
    <div className="max-w-[900px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="text-xs text-gray-400 mb-4">
        <Link href="/shop" className="hover:text-red-500">首页</Link>
        <span className="mx-1">&gt;</span>
        <Link href="/shop/articles" className="hover:text-red-500">资讯中心</Link>
        <span className="mx-1">&gt;</span>
        <span className="text-gray-600">{article.title}</span>
      </div>

      <div className="bg-white rounded p-8">
        {/* Title */}
        <h1 className="text-2xl font-bold mb-3" style={{ color: "#333" }}>{article.title}</h1>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-gray-400 mb-6 pb-4 border-b">
          {article.category && <span className="px-2 py-0.5 rounded" style={{ backgroundColor: "#fff5f5", color: "#e93323" }}>{article.category.name}</span>}
          {article.author && <span>作者：{article.author}</span>}
          <span>{new Date(article.createdAt).toLocaleDateString()}</span>
          <span>浏览：{article.views}</span>
        </div>

        {/* Synopsis */}
        {article.synopsis && (
          <div className="text-sm text-gray-500 mb-6 p-4 rounded" style={{ backgroundColor: "#f9f9f9" }}>
            {article.synopsis}
          </div>
        )}

        {/* Content */}
        <div className="prose max-w-none text-sm leading-7" style={{ color: "#555" }} dangerouslySetInnerHTML={{ __html: article.content }} />
      </div>

      {/* Back */}
      <div className="mt-4 text-center">
        <Link href="/shop/articles" className="text-sm hover:opacity-80" style={{ color: "#e93323" }}>&lt; 返回资讯列表</Link>
      </div>
    </div>
  );
}
