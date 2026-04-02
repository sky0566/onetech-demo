import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Rate, TextArea, Button } from '@nutui/nutui-react-taro'
import { api, fmt } from '@/utils/api'
import './detail.scss'

interface OrderDetail {
  id: number; orderId: string; status: number; totalPrice: number; payPrice: number; payType: number
  totalPostage: number; couponPrice: number; remark: string; createdAt: string; payTime: string | null
  address: { name: string; phone: string; province: string; city: string; district: string; detail: string } | null
  items: { productId: number; product: { name: string; image: string; price: number }; quantity: number }[]
  statusLogs: { status: number; message: string; createdAt: string }[]
}

const statusMap: Record<number, string> = {
  0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已评价', 5: '已取消',
}

export default function OrderDetailPage() {
  const router = useRouter()
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [reviewProductId, setReviewProductId] = useState<number | null>(null)
  const [reviewScore, setReviewScore] = useState(5)
  const [reviewComment, setReviewComment] = useState('')

  useEffect(() => {
    const id = router.params.id
    if (!id) return
    api.get<OrderDetail>(`/api/shop/orders/${id}`).then(r => setOrder(r.data)).catch(() => Taro.showToast({ title: '加载失败', icon: 'none' }))
  }, [])

  async function submitReview() {
    if (!reviewProductId || !reviewComment.trim()) {
      return Taro.showToast({ title: '请填写评价内容', icon: 'none' })
    }
    try {
      await api.post(`/api/shop/products/${reviewProductId}/reviews`, {
        orderId: order!.id, score: reviewScore, comment: reviewComment,
      })
      Taro.showToast({ title: '评价成功', icon: 'success' })
      setReviewProductId(null)
      setReviewComment('')
      setReviewScore(5)
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '评价失败', icon: 'none' })
    }
  }

  if (!order) return <View className='loading'>加载中...</View>

  return (
    <View className='order-detail'>
      {/* Status */}
      <View className='status-bar'>
        <Text className='status-text'>{statusMap[order.status] || '未知'}</Text>
      </View>

      {/* Address */}
      {order.address && (
        <View className='section'>
          <Text className='section-label'>收货信息</Text>
          <Text className='addr-line'>{order.address.name} {order.address.phone}</Text>
          <Text className='addr-line sub'>{order.address.province}{order.address.city}{order.address.district}{order.address.detail}</Text>
        </View>
      )}

      {/* Items */}
      <View className='section'>
        <Text className='section-label'>商品信息</Text>
        {order.items.map((item, idx) => (
          <View key={idx} className='detail-item'>
            <Image src={item.product.image} className='detail-item-img' mode='aspectFill' />
            <View className='detail-item-info'>
              <Text className='ellipsis'>{item.product.name}</Text>
              <View className='detail-item-meta'>
                <Text className='item-price'>¥{fmt(item.product.price)}</Text>
                <Text className='item-qty'>x{item.quantity}</Text>
              </View>
              {order.status >= 3 && (
                <View className='review-btn' onClick={() => setReviewProductId(item.productId)}>评价</View>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Price */}
      <View className='section'>
        <View className='price-row'><Text>商品总价</Text><Text>¥{fmt(order.totalPrice)}</Text></View>
        <View className='price-row'><Text>运费</Text><Text>¥{fmt(order.totalPostage)}</Text></View>
        {order.couponPrice > 0 && <View className='price-row'><Text>优惠券</Text><Text className='discount'>-¥{fmt(order.couponPrice)}</Text></View>}
        <View className='price-row total'><Text>实付金额</Text><Text className='pay-price'>¥{fmt(order.payPrice)}</Text></View>
      </View>

      {/* Info */}
      <View className='section'>
        <View className='info-row'><Text className='info-label'>订单号</Text><Text>{order.orderId}</Text></View>
        <View className='info-row'><Text className='info-label'>下单时间</Text><Text>{order.createdAt?.slice(0, 19).replace('T', ' ')}</Text></View>
        {order.payTime && <View className='info-row'><Text className='info-label'>支付时间</Text><Text>{order.payTime?.slice(0, 19).replace('T', ' ')}</Text></View>}
        {order.remark && <View className='info-row'><Text className='info-label'>备注</Text><Text>{order.remark}</Text></View>}
      </View>

      {/* Status logs */}
      {order.statusLogs?.length > 0 && (
        <View className='section'>
          <Text className='section-label'>订单跟踪</Text>
          {order.statusLogs.map((log, idx) => (
            <View key={idx} className='log-item'>
              <View className='log-dot' />
              <View className='log-content'>
                <Text className='log-msg'>{log.message}</Text>
                <Text className='log-time'>{log.createdAt?.slice(0, 19).replace('T', ' ')}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Review modal */}
      {reviewProductId && (
        <View className='review-mask' onClick={() => setReviewProductId(null)}>
          <View className='review-modal' onClick={e => e.stopPropagation()}>
            <Text className='review-title'>商品评价</Text>
            <View className='review-rate'>
              <Text>评分：</Text>
              <Rate value={reviewScore} onChange={v => setReviewScore(v as number)} />
            </View>
            <TextArea placeholder='请输入评价内容' value={reviewComment} onChange={v => setReviewComment(v)} maxLength={500} />
            <Button type='primary' block onClick={submitReview} className='review-submit'>提交评价</Button>
          </View>
        </View>
      )}
    </View>
  )
}
