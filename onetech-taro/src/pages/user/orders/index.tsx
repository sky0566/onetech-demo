import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import { Tabs } from '@nutui/nutui-react-taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

interface OrderItem {
  product: { name: string; image: string; price: number }; quantity: number
}
interface Order {
  id: number; orderId: string; status: number; totalPrice: number; payPrice: number
  createdAt: string; items: OrderItem[]
}

const statusMap: Record<number, string> = {
  0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已评价', 5: '已取消',
}

const tabs = [
  { value: -1, title: '全部' },
  { value: 0, title: '待付款' },
  { value: 1, title: '待发货' },
  { value: 2, title: '待收货' },
  { value: 3, title: '已完成' },
]

export default function OrdersPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(0)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const s = router.params.status
    if (s !== undefined) {
      const idx = tabs.findIndex(t => t.value === Number(s))
      if (idx >= 0) setActiveTab(idx)
    }
  }, [])

  useDidShow(() => { loadOrders() })

  useEffect(() => { loadOrders() }, [activeTab])

  async function loadOrders() {
    setLoading(true)
    try {
      const status = tabs[activeTab].value
      const q = status >= 0 ? `?status=${status}` : ''
      const res = await api.get<{ list: Order[] }>(`/api/shop/orders${q}`)
      setOrders(res.data?.list || [])
    } catch { /* empty */ }
    setLoading(false)
  }

  async function cancelOrder(id: number) {
    try {
      await api.put(`/api/shop/orders/${id}`, { action: 'cancel' })
      Taro.showToast({ title: '已取消', icon: 'success' })
      loadOrders()
    } catch { Taro.showToast({ title: '操作失败', icon: 'none' }) }
  }

  async function confirmOrder(id: number) {
    try {
      await api.put(`/api/shop/orders/${id}`, { action: 'confirm' })
      Taro.showToast({ title: '已确认收货', icon: 'success' })
      loadOrders()
    } catch { Taro.showToast({ title: '操作失败', icon: 'none' }) }
  }

  return (
    <View className='orders-page'>
      <Tabs value={activeTab} onChange={(v) => setActiveTab(v as number)} activeType='smile'>
        {tabs.map(t => (
          <Tabs.TabPane key={t.value} title={t.title} />
        ))}
      </Tabs>

      <View className='order-list'>
        {loading ? (
          <View className='tip'>加载中...</View>
        ) : orders.length === 0 ? (
          <View className='tip'>暂无订单</View>
        ) : orders.map(order => (
          <View key={order.id} className='order-card' onClick={() => Taro.navigateTo({ url: `/pages/user/orders/detail?id=${order.id}` })}>
            <View className='order-top'>
              <Text className='order-no'>订单号：{order.orderId}</Text>
              <Text className='order-status'>{statusMap[order.status] || '未知'}</Text>
            </View>
            {order.items?.slice(0, 3).map((item, idx) => (
              <View key={idx} className='order-item'>
                <Image src={item.product.image} className='order-item-img' mode='aspectFill' />
                <View className='order-item-info'>
                  <Text className='ellipsis'>{item.product.name}</Text>
                  <View className='order-item-meta'>
                    <Text className='order-item-price'>¥{fmt(item.product.price)}</Text>
                    <Text className='order-item-qty'>x{item.quantity}</Text>
                  </View>
                </View>
              </View>
            ))}
            <View className='order-bottom'>
              <Text className='order-total'>实付：<Text className='order-total-price'>¥{fmt(order.payPrice)}</Text></Text>
              <View className='order-actions'>
                {order.status === 0 && (
                  <>
                    <View className='action-btn' onClick={e => { e.stopPropagation(); cancelOrder(order.id) }}>取消</View>
                    <View className='action-btn primary' onClick={e => { e.stopPropagation(); Taro.navigateTo({ url: `/pages/payment/index?orderId=${order.id}&amount=${order.payPrice}` }) }}>去支付</View>
                  </>
                )}
                {order.status === 2 && <View className='action-btn primary' onClick={e => { e.stopPropagation(); confirmOrder(order.id) }}>确认收货</View>}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}
