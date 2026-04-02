import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useReachBottom } from '@tarojs/taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

interface FavItem {
  id: number; productId: number; product: { name: string; image: string; price: number }
}

export default function FavoritesPage() {
  const [items, setItems] = useState<FavItem[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadFavs(1) }, [])

  useReachBottom(() => {
    if (hasMore && !loading) loadFavs(page + 1)
  })

  async function loadFavs(p: number) {
    setLoading(true)
    try {
      const res = await api.get<{ list: FavItem[] }>(`/api/shop/favorites?page=${p}&pageSize=20`)
      const list = res.data?.list || []
      if (p === 1) setItems(list)
      else setItems(prev => [...prev, ...list])
      setPage(p)
      setHasMore(list.length >= 20)
    } catch { /* empty */ }
    setLoading(false)
  }

  async function removeFav(productId: number) {
    try {
      await api.post('/api/shop/favorites', { productId })
      setItems(prev => prev.filter(i => i.productId !== productId))
      Taro.showToast({ title: '已取消收藏', icon: 'none' })
    } catch { /* empty */ }
  }

  return (
    <View className='fav-page'>
      {items.length === 0 && !loading && <View className='tip'>暂无收藏</View>}
      <View className='fav-grid'>
        {items.map(i => (
          <View key={i.id} className='fav-card'>
            <View onClick={() => Taro.navigateTo({ url: `/pages/products/detail?id=${i.productId}` })}>
              <Image src={i.product.image} className='fav-img' mode='aspectFill' />
              <View className='fav-info'>
                <Text className='fav-name ellipsis-2'>{i.product.name}</Text>
                <Text className='fav-price'>¥{fmt(i.product.price)}</Text>
              </View>
            </View>
            <View className='fav-remove' onClick={() => removeFav(i.productId)}>取消收藏</View>
          </View>
        ))}
      </View>
      {loading && <View className='tip'>加载中...</View>}
      {!hasMore && items.length > 0 && <View className='tip'>没有更多了</View>}
    </View>
  )
}
