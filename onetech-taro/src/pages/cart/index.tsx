import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { InputNumber } from '@nutui/nutui-react-taro'
import { api, fmt, isLoggedIn } from '@/utils/api'
import './index.scss'

interface CartItem {
  id: number; productId: number; quantity: number; attrValueId: number
  product: { id: number; name: string; image: string; price: number; stock: number }
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)

  useDidShow(() => { loadCart() })

  async function loadCart() {
    if (!isLoggedIn()) { setLoading(false); return }
    try {
      const res = await api.get<CartItem[]>('/api/shop/cart')
      setItems(Array.isArray(res.data) ? res.data : [])
      setCheckedIds(new Set((Array.isArray(res.data) ? res.data : []).map(i => i.id)))
    } catch { /* empty */ }
    setLoading(false)
  }

  async function updateQty(item: CartItem, val: number) {
    try {
      await api.put('/api/shop/cart', { id: item.id, quantity: val })
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: val } : i))
    } catch { Taro.showToast({ title: '更新失败', icon: 'none' }) }
  }

  async function removeItem(id: number) {
    try {
      await api.del(`/api/shop/cart?ids=${id}`)
      setItems(prev => prev.filter(i => i.id !== id))
      setCheckedIds(prev => { const n = new Set(prev); n.delete(id); return n })
    } catch { Taro.showToast({ title: '删除失败', icon: 'none' }) }
  }

  function toggleCheck(id: number) {
    setCheckedIds(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }

  function toggleAll() {
    if (checkedIds.size === items.length) {
      setCheckedIds(new Set())
    } else {
      setCheckedIds(new Set(items.map(i => i.id)))
    }
  }

  const checkedItems = items.filter(i => checkedIds.has(i.id))
  const totalPrice = checkedItems.reduce((s, i) => s + i.product.price * i.quantity, 0)

  function goCheckout() {
    if (checkedItems.length === 0) return Taro.showToast({ title: '请选择商品', icon: 'none' })
    Taro.navigateTo({ url: '/pages/checkout/index' })
  }

  if (!isLoggedIn()) {
    return (
      <View className='cart-page empty'>
        <Text className='empty-text'>请先登录</Text>
        <View className='btn-login' onClick={() => Taro.navigateTo({ url: '/pages/auth/index' })}>去登录</View>
      </View>
    )
  }

  return (
    <View className='cart-page'>
      {loading ? (
        <View className='empty'><Text className='empty-text'>加载中...</Text></View>
      ) : items.length === 0 ? (
        <View className='empty'>
          <Text className='empty-text'>购物车是空的</Text>
          <View className='btn-goshop' onClick={() => Taro.switchTab({ url: '/pages/products/index' })}>去逛逛</View>
        </View>
      ) : (
        <>
          <View className='cart-list'>
            {items.map(item => (
              <View key={item.id} className='cart-item'>
                <View className='cart-check' onClick={() => toggleCheck(item.id)}>
                  <View className={`check-box ${checkedIds.has(item.id) ? 'checked' : ''}`} />
                </View>
                <Image src={item.product.image} className='cart-img' mode='aspectFill' onClick={() => Taro.navigateTo({ url: `/pages/products/detail?id=${item.productId}` })} />
                <View className='cart-info'>
                  <Text className='cart-name ellipsis-2'>{item.product.name}</Text>
                  <View className='cart-bottom'>
                    <Text className='cart-price'>¥{fmt(item.product.price)}</Text>
                    <InputNumber value={item.quantity} min={1} max={item.product.stock} onChange={v => updateQty(item, Number(v))} />
                  </View>
                </View>
                <View className='cart-del' onClick={() => removeItem(item.id)}>✕</View>
              </View>
            ))}
          </View>

          {/* Bottom */}
          <View className='cart-bottom-bar'>
            <View className='cart-check' onClick={toggleAll}>
              <View className={`check-box ${checkedIds.size === items.length ? 'checked' : ''}`} />
              <Text className='all-text'>全选</Text>
            </View>
            <View className='cart-total'>
              <Text>合计：</Text>
              <Text className='total-price'>¥{fmt(totalPrice)}</Text>
            </View>
            <View className='btn-settle' onClick={goCheckout}>去结算({checkedItems.length})</View>
          </View>
        </>
      )}
    </View>
  )
}
