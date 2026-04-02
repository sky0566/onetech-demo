import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useReachBottom } from '@tarojs/taro'
import { api } from '@/utils/api'
import './index.scss'

interface Article {
  id: number; title: string; image: string | null; synopsis: string; createdAt: string; views: number
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)

  useEffect(() => { loadArticles(1) }, [])

  useReachBottom(() => {
    if (hasMore && !loading) loadArticles(page + 1)
  })

  async function loadArticles(p: number) {
    setLoading(true)
    try {
      const res = await api.get<{ list: Article[]; total: number }>(`/api/shop/articles?page=${p}&pageSize=20`)
      const list = res.data?.list || []
      if (p === 1) setArticles(list)
      else setArticles(prev => [...prev, ...list])
      setPage(p)
      setHasMore(list.length >= 20)
    } catch { /* empty */ }
    setLoading(false)
  }

  return (
    <View className='articles-page'>
      {articles.map(a => (
        <View key={a.id} className='article-item' onClick={() => Taro.navigateTo({ url: `/pages/articles/detail?id=${a.id}` })}>
          {a.image && <Image src={a.image} className='article-img' mode='aspectFill' />}
          <View className='article-info'>
            <Text className='article-title'>{a.title}</Text>
            <Text className='article-synopsis ellipsis-2'>{a.synopsis}</Text>
            <View className='article-meta'>
              <Text className='meta-text'>{a.createdAt?.slice(0, 10)}</Text>
              <Text className='meta-text'>{a.views}阅读</Text>
            </View>
          </View>
        </View>
      ))}
      {loading && <View className='tip'>加载中...</View>}
      {!hasMore && articles.length > 0 && <View className='tip'>没有更多了</View>}
      {!loading && articles.length === 0 && <View className='tip'>暂无资讯</View>}
    </View>
  )
}
