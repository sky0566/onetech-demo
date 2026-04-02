import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { TextArea } from '@nutui/nutui-react-taro'
import { api, fmt, isLoggedIn } from '@/utils/api'
import './index.scss'

interface Address {
  id: number; name: string; phone: string; province: string; city: string; district: string; detail: string; isDefault: boolean
}
interface CartItem {
  id: number; productId: number; quantity: number
  product: { name: string; image: string; price: number }
}
interface Coupon {
  id: number; coupon: { name: string; money: number; minPrice: number }
}

export default function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddr, setSelectedAddr] = useState<Address | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [selectedCoupon, setSelectedCoupon] = useState<number | null>(null)
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showAddrPicker, setShowAddrPicker] = useState(false)

  useEffect(() => {
    if (!isLoggedIn()) {
      Taro.navigateTo({ url: '/pages/auth/index' })
      return
    }
    loadData()
  }, [])

  async function loadData() {
    try {
      const [addrRes, cartRes, couponRes] = await Promise.all([
        api.get<Address[]>('/api/shop/user/addresses'),
        api.get<CartItem[]>('/api/shop/cart'),
        api.get<{ list: Coupon[] }>('/api/shop/coupons?type=mine'),
      ])
      const addrs = Array.isArray(addrRes.data) ? addrRes.data : []
      setAddresses(addrs)
      setSelectedAddr(addrs.find(a => a.isDefault) || addrs[0] || null)
      setCartItems(Array.isArray(cartRes.data) ? cartRes.data : [])
      setCoupons(couponRes.data?.list || [])
    } catch { /* empty */ }
  }

  const subtotal = cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const couponDiscount = selectedCoupon
    ? (coupons.find(c => c.id === selectedCoupon)?.coupon.money || 0)
    : 0
  const totalPrice = Math.max(0, subtotal - couponDiscount)

  async function submitOrder() {
    if (!selectedAddr) return Taro.showToast({ title: '请选择收货地址', icon: 'none' })
    if (cartItems.length === 0) return Taro.showToast({ title: '购物车为空', icon: 'none' })
    setSubmitting(true)
    try {
      const res = await api.post<{ id: number; payPrice: number }>('/api/shop/orders', {
        addressId: selectedAddr.id,
        couponId: selectedCoupon,
        remark,
      })
      Taro.redirectTo({ url: `/pages/payment/index?orderId=${res.data.id}&amount=${res.data.payPrice}` })
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '提交失败', icon: 'none' })
    }
    setSubmitting(false)
  }

  return (
    <View className='checkout-page'>
      {/* Address */}
      <View className='addr-section' onClick={() => setShowAddrPicker(!showAddrPicker)}>
        {selectedAddr ? (
          <View className='addr-info'>
            <View className='addr-top'>
              <Text className='addr-name'>{selectedAddr.name}</Text>
              <Text className='addr-phone'>{selectedAddr.phone}</Text>
            </View>
            <Text className='addr-detail'>{selectedAddr.province}{selectedAddr.city}{selectedAddr.district}{selectedAddr.detail}</Text>
          </View>
        ) : (
          <View className='addr-empty' onClick={() => Taro.navigateTo({ url: '/pages/user/addresses/index' })}>
            <Text>+ 添加收货地址</Text>
          </View>
        )}
      </View>

      {/* Address picker */}
      {showAddrPicker && addresses.length > 1 && (
        <View className='addr-picker'>
          {addresses.map(a => (
            <View key={a.id} className={`addr-option ${selectedAddr?.id === a.id ? 'active' : ''}`} onClick={() => { setSelectedAddr(a); setShowAddrPicker(false) }}>
              <Text>{a.name} {a.phone}</Text>
              <Text className='addr-option-detail'>{a.province}{a.city}{a.district}{a.detail}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Items */}
      <View className='items-section'>
        <Text className='section-title'>商品信息</Text>
        {cartItems.map(item => (
          <View key={item.id} className='checkout-item'>
            <Image src={item.product.image} className='item-img' mode='aspectFill' />
            <View className='item-info'>
              <Text className='item-name ellipsis'>{item.product.name}</Text>
              <View className='item-bottom'>
                <Text className='item-price'>¥{fmt(item.product.price)}</Text>
                <Text className='item-qty'>x{item.quantity}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Coupon */}
      {coupons.length > 0 && (
        <View className='coupon-section'>
          <Text className='section-title'>优惠券</Text>
          <View className='coupon-list'>
            <View className={`coupon-opt ${!selectedCoupon ? 'active' : ''}`} onClick={() => setSelectedCoupon(null)}>不使用</View>
            {coupons.filter(c => subtotal >= c.coupon.minPrice).map(c => (
              <View key={c.id} className={`coupon-opt ${selectedCoupon === c.id ? 'active' : ''}`} onClick={() => setSelectedCoupon(c.id)}>
                减¥{fmt(c.coupon.money)} | {c.coupon.name}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Remark */}
      <View className='remark-section'>
        <Text className='section-title'>备注</Text>
        <TextArea placeholder='选填，可填写您的特殊需求' value={remark} onChange={v => setRemark(v)} maxLength={200} />
      </View>

      {/* Bottom */}
      <View className='checkout-bottom'>
        <View className='checkout-summary'>
          <Text>共{cartItems.reduce((s, i) => s + i.quantity, 0)}件</Text>
          {couponDiscount > 0 && <Text className='discount-text'>优惠 -¥{fmt(couponDiscount)}</Text>}
          <Text className='total-label'>合计：</Text>
          <Text className='total-price'>¥{fmt(totalPrice)}</Text>
        </View>
        <View className={`btn-submit ${submitting ? 'disabled' : ''}`} onClick={submitOrder}>
          {submitting ? '提交中...' : '提交订单'}
        </View>
      </View>
    </View>
  )
}
