import { useEffect, useState } from 'react'
import { View, Text, Image, RichText, Swiper, SwiperItem } from '@tarojs/components'
import Taro, { useRouter, useShareAppMessage } from '@tarojs/taro'
import { InputNumber } from '@nutui/nutui-react-taro'
import { api, fmt, isLoggedIn } from '@/utils/api'
import './detail.scss'

interface ProductDetail {
  id: number; name: string; image: string; sliderImages: string[]; price: number; otPrice: number; sales: number; stock: number; description: string; content: string; unit: string
}

export default function ProductDetailPage() {
  const router = useRouter()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isFav, setIsFav] = useState(false)

  useShareAppMessage(() => ({
    title: product?.name || 'ONETECH商城',
    path: `/pages/products/detail?id=${router.params.id}`,
    imageUrl: product?.image,
  }))

  useEffect(() => {
    const id = router.params.id
    if (!id) return
    api.get<ProductDetail>(`/api/shop/products/${id}`).then(r => {
      setProduct(r.data)
    }).catch(() => Taro.showToast({ title: '加载失败', icon: 'none' }))

    if (isLoggedIn()) {
      api.get<{ list: any[] }>('/api/shop/favorites?page=1&pageSize=100').then(r => {
        const favIds = (r.data?.list || []).map((f: any) => f.productId)
        if (favIds.includes(Number(id))) setIsFav(true)
      }).catch(() => {})
    }
  }, [])

  async function addToCart() {
    if (!isLoggedIn()) return Taro.navigateTo({ url: '/pages/auth/index' })
    try {
      await api.post('/api/shop/cart', { productId: product!.id, quantity, attrValueId: 0 })
      Taro.showToast({ title: '已加入购物车', icon: 'success' })
    } catch { Taro.showToast({ title: '操作失败', icon: 'none' }) }
  }

  async function buyNow() {
    if (!isLoggedIn()) return Taro.navigateTo({ url: '/pages/auth/index' })
    try {
      await api.post('/api/shop/cart', { productId: product!.id, quantity, attrValueId: 0 })
      Taro.navigateTo({ url: '/pages/checkout/index' })
    } catch { Taro.showToast({ title: '操作失败', icon: 'none' }) }
  }

  async function toggleFav() {
    if (!isLoggedIn()) return Taro.navigateTo({ url: '/pages/auth/index' })
    try {
      await api.post('/api/shop/favorites', { productId: product!.id })
      setIsFav(!isFav)
      Taro.showToast({ title: isFav ? '已取消收藏' : '已收藏', icon: 'none' })
    } catch { /* empty */ }
  }

  if (!product) return <View className='loading'>加载中...</View>

  const images = product.sliderImages?.length ? product.sliderImages : [product.image]

  return (
    <View className='detail-page'>
      {/* Image swiper */}
      <Swiper className='img-swiper' indicatorDots indicatorColor='rgba(255,255,255,0.5)' indicatorActiveColor='#fff' autoplay circular>
        {images.map((img, i) => (
          <SwiperItem key={i}>
            <Image src={img} className='main-img' mode='aspectFill' />
          </SwiperItem>
        ))}
      </Swiper>

      {/* Price */}
      <View className='price-section'>
        <View className='price-row'>
          <Text className='price-curr'>¥{fmt(product.price)}</Text>
          {product.otPrice > product.price && <Text className='price-ot'>¥{fmt(product.otPrice)}</Text>}
        </View>
        <Text className='sales-text'>已售{product.sales} | 库存{product.stock}{product.unit || '件'}</Text>
      </View>

      {/* Name */}
      <View className='name-section'>
        <Text className='product-name'>{product.name}</Text>
        {product.description && <Text className='product-desc'>{product.description}</Text>}
      </View>

      {/* Quantity */}
      <View className='quantity-section'>
        <Text className='qty-label'>数量</Text>
        <InputNumber
          value={quantity}
          min={1}
          max={product.stock}
          onChange={(v) => setQuantity(Number(v))}
        />
      </View>

      {/* Content */}
      {product.content && (
        <View className='content-section'>
          <Text className='content-title'>商品详情</Text>
          <RichText nodes={product.content} />
        </View>
      )}

      {/* Bottom bar */}
      <View className='bottom-bar'>
        <View className='bottom-icons'>
          <View className='bottom-icon' onClick={toggleFav}>
            <Text className={`icon-text ${isFav ? 'fav-active' : ''}`}>{isFav ? '❤️' : '🤍'}</Text>
            <Text className='icon-label'>收藏</Text>
          </View>
          <View className='bottom-icon' onClick={() => Taro.switchTab({ url: '/pages/cart/index' })}>
            <Text className='icon-text'>🛒</Text>
            <Text className='icon-label'>购物车</Text>
          </View>
        </View>
        <View className='bottom-btns'>
          <View className='btn-cart' onClick={addToCart}>加入购物车</View>
          <View className='btn-buy' onClick={buyNow}>立即购买</View>
        </View>
      </View>
    </View>
  )
}
