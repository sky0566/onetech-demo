import { useEffect, useState } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro, { useShareAppMessage, usePullDownRefresh } from '@tarojs/taro'
import { SearchBar } from '@nutui/nutui-react-taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

interface Product {
  id: number; name: string; image: string; price: number; otPrice: number; sales: number
}
interface Category {
  id: number; name: string; icon: string | null
}

export default function IndexPage() {
  const [hotProducts, setHotProducts] = useState<Product[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [searchVal, setSearchVal] = useState('')

  useShareAppMessage(() => ({ title: 'ONETECH商城', path: '/pages/index/index' }))

  usePullDownRefresh(() => {
    loadData().then(() => Taro.stopPullDownRefresh())
  })

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const [catRes, hotRes, newRes] = await Promise.all([
        api.get<Category[]>('/api/shop/categories'),
        api.get<{ list: Product[] }>('/api/shop/products?sort=sales&pageSize=10'),
        api.get<{ list: Product[] }>('/api/shop/products?sort=default&pageSize=10'),
      ])
      setCategories(Array.isArray(catRes.data) ? catRes.data.slice(0, 10) : [])
      setHotProducts(hotRes.data?.list || [])
      setNewProducts(newRes.data?.list || [])
    } catch { /* empty */ }
  }

  function goSearch() {
    if (searchVal.trim()) {
      Taro.setStorageSync('search_keyword', searchVal.trim())
      Taro.switchTab({ url: '/pages/products/index' })
    }
  }

  return (
    <View className='index-page'>
      {/* Search */}
      <View className='search-bar'>
        <SearchBar
          placeholder='搜索商品'
          value={searchVal}
          onChange={(v) => setSearchVal(v)}
          onSearch={goSearch}
        />
      </View>

      {/* Categories */}
      {categories.length > 0 && (
        <ScrollView scrollX className='cate-scroll'>
          <View className='cate-list'>
            {categories.map(c => (
              <View key={c.id} className='cate-item' onClick={() => { Taro.setStorageSync('search_categoryId', c.id); Taro.switchTab({ url: '/pages/products/index' }) }}>
                <View className='cate-icon'>{c.icon || '📦'}</View>
                <Text className='cate-name'>{c.name}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Hot Products */}
      {hotProducts.length > 0 && (
        <View className='section'>
          <View className='section-header'>
            <Text className='section-title'>🔥 热卖推荐</Text>
            <Text className='section-more' onClick={() => Taro.switchTab({ url: '/pages/products/index' })}>更多 &gt;</Text>
          </View>
          <ScrollView scrollX className='product-scroll'>
            <View className='product-scroll-list'>
              {hotProducts.map(p => (
                <View key={p.id} className='product-scroll-item' onClick={() => Taro.navigateTo({ url: `/pages/products/detail?id=${p.id}` })}>
                  <Image src={p.image} className='product-scroll-img' mode='aspectFill' />
                  <Text className='product-scroll-name ellipsis'>{p.name}</Text>
                  <View className='product-scroll-price'>
                    <Text className='price'>¥{fmt(p.price)}</Text>
                    <Text className='product-scroll-sales'>{p.sales}已售</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Recommended */}
      <View className='section'>
        <View className='section-header'>
          <Text className='section-title'>✨ 为你推荐</Text>
        </View>
        <View className='product-grid'>
          {newProducts.map(p => (
            <View key={p.id} className='product-card' onClick={() => Taro.navigateTo({ url: `/pages/products/detail?id=${p.id}` })}>
              <Image src={p.image} className='product-card-img' mode='aspectFill' />
              <View className='product-card-info'>
                <Text className='product-card-name ellipsis-2'>{p.name}</Text>
                <View className='product-card-bottom'>
                  <Text className='price'>¥{fmt(p.price)}</Text>
                  {p.otPrice > p.price && <Text className='product-card-ot'>¥{fmt(p.otPrice)}</Text>}
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}
