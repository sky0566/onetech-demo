import { useEffect, useState } from 'react'
import { View, Text, RichText } from '@tarojs/components'
import Taro, { useRouter, useShareAppMessage } from '@tarojs/taro'
import { api } from '@/utils/api'
import './detail.scss'

interface ArticleDetail {
  id: number; title: string; content: string; author: string | null; createdAt: string; views: number
}

export default function ArticleDetailPage() {
  const router = useRouter()
  const [article, setArticle] = useState<ArticleDetail | null>(null)

  useShareAppMessage(() => ({
    title: article?.title || '资讯详情',
    path: `/pages/articles/detail?id=${router.params.id}`,
  }))

  useEffect(() => {
    const id = router.params.id
    if (!id) return
    api.get<ArticleDetail>(`/api/shop/articles/${id}`).then(r => {
      setArticle(r.data)
    }).catch(() => Taro.showToast({ title: '加载失败', icon: 'none' }))
  }, [])

  if (!article) return <View className='loading'>加载中...</View>

  return (
    <View className='article-detail'>
      <Text className='title'>{article.title}</Text>
      <View className='meta'>
        {article.author && <Text className='meta-item'>{article.author}</Text>}
        <Text className='meta-item'>{article.createdAt?.slice(0, 10)}</Text>
        <Text className='meta-item'>{article.views}阅读</Text>
      </View>
      <View className='content'>
        <RichText nodes={article.content || ''} />
      </View>
    </View>
  )
}
