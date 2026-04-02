import { useEffect, useState, useRef } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro, { useDidShow, usePullDownRefresh, useReachBottom } from '@tarojs/taro'
import { SearchBar } from '@nutui/nutui-react-taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

interface Product {
  id: number; name: string; image: string; price: number; otPrice: number; sales: number
}
interface Category { id: number; name: string }

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [keyword, setKeyword] = useState('')
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const isFirstLoad = useRef(true)

  useEffect(() => {
    api.get<Category[]>('/api/shop/categories').then(r => {
      setCategories(Array.isArray(r.data) ? r.data : [])
    }).catch(() => {})
  }, [])

  useDidShow(() => {
    // Read search params passed from homepage via storage
    const storedCatId = Taro.getStorageSync('search_categoryId')
    const storedKeyword = Taro.getStorageSync('search_keyword')
    if (storedCatId) {
      Taro.removeStorageSync('search_categoryId')
      setCategoryId(Number(storedCatId))
      return // useEffect on categoryId will trigger loadProducts
    }
    if (storedKeyword) {
      Taro.removeStorageSync('search_keyword')
      setKeyword(storedKeyword)
      return
    }
    if (isFirstLoad.current) {
      isFirstLoad.current = false
      loadProducts(1)
    }
  })

  useEffect(() => {
    if (!isFirstLoad.current) {
      loadProducts(1)
    }
  }, [categoryId, sort, keyword])

  usePullDownRefresh(() => {
    loadProducts(1).then(() => Taro.stopPullDownRefresh())
  })

  useReachBottom(() => {
    if (hasMore && !loading) loadProducts(page + 1)
  })

  async function loadProducts(p: number) {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(p))
      params.set('pageSize', '20')
      params.set('sort', sort)
      if (categoryId) params.set('categoryId', String(categoryId))
      if (keyword) params.set('keyword', keyword)
      const res = await api.get<{ list: Product[]; total: number }>(`/api/shop/products?${params}`)
      const list = res.data?.list || []
      if (p === 1) {
        setProducts(list)
      } else {
        setProducts(prev => [...prev, ...list])
      }
      setPage(p)
      setHasMore(list.length >= 20)
    } catch { /* empty */ }
    setLoading(false)
  }

  const sorts = [
    { key: 'default', label: '综合' },
    { key: 'sales', label: '销量' },
    { key: 'priceAsc', label: '价格↑' },
    { key: 'priceDesc', label: '价格↓' },
  ]

  return (
    <View className='products-page'>
      <View className='search-bar'>
        <SearchBar
          placeholder='搜索商品'
          value={keyword}
          onChange={v => setKeyword(v)}
          onSearch={() => loadProducts(1)}
        />
      </View>

      {/* Category chips */}
      <ScrollView scrollX className='cate-chips'>
        <View className='cate-chips-inner'>
          <View className={`chip ${!categoryId ? 'active' : ''}`} onClick={() => setCategoryId(null)}>全部</View>
          {categories.map(c => (
            <View key={c.id} className={`chip ${categoryId === c.id ? 'active' : ''}`} onClick={() => setCategoryId(c.id)}>{c.name}</View>
          ))}
        </View>
      </ScrollView>

      {/* Sort bar */}
      <View className='sort-bar'>
        {sorts.map(s => (
          <View key={s.key} className={`sort-item ${sort === s.key ? 'active' : ''}`} onClick={() => setSort(s.key)}>
            <Text>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Products list */}
      <View className='product-grid'>
        {products.map(p => (
          <View key={p.id} className='product-card' onClick={() => Taro.navigateTo({ url: `/pages/products/detail?id=${p.id}` })}>
            <Image src={p.image} className='product-card-img' mode='aspectFill' />
            <View className='product-card-info'>
              <Text className='product-card-name ellipsis-2'>{p.name}</Text>
              <View className='product-card-bottom'>
                <Text className='price'>¥{fmt(p.price)}</Text>
                {p.otPrice > p.price && <Text className='ot-price'>¥{fmt(p.otPrice)}</Text>}
              </View>
              <Text className='product-card-sales'>已售{p.sales}</Text>
            </View>
          </View>
        ))}
      </View>

      {loading && <View className='loading-tip'>加载中...</View>}
      {!hasMore && products.length > 0 && <View className='loading-tip'>没有更多了</View>}
      {!loading && products.length === 0 && <View className='loading-tip'>暂无商品</View>}
    </View>
  )
}
