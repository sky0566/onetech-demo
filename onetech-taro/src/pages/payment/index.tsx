import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

export default function PaymentPage() {
  const router = useRouter()
  const orderId = router.params.orderId
  const amount = Number(router.params.amount || 0)
  const [payType, setPayType] = useState('wechat')
  const [paying, setPaying] = useState(false)
  const [paid, setPaid] = useState(false)

  const payTypes = [
    { key: 'wechat', label: '微信支付', icon: '💚' },
    { key: 'alipay', label: '支付宝', icon: '💙' },
    { key: 'balance', label: '余额支付', icon: '💰' },
  ]

  async function handlePay() {
    if (paying) return
    setPaying(true)
    try {
      await api.post('/api/shop/pay', { orderId: Number(orderId), payType })
      setPaid(true)
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '支付失败', icon: 'none' })
    }
    setPaying(false)
  }

  if (paid) {
    return (
      <View className='payment-page success'>
        <Text className='success-icon'>✅</Text>
        <Text className='success-text'>支付成功</Text>
        <Text className='success-amount'>¥{fmt(amount)}</Text>
        <View className='success-btns'>
          <View className='btn-orders' onClick={() => Taro.redirectTo({ url: '/pages/user/orders/index' })}>查看订单</View>
          <View className='btn-home' onClick={() => Taro.switchTab({ url: '/pages/index/index' })}>返回首页</View>
        </View>
      </View>
    )
  }

  return (
    <View className='payment-page'>
      <View className='pay-amount'>
        <Text className='pay-label'>支付金额</Text>
        <Text className='pay-price'>¥{fmt(amount)}</Text>
      </View>

      <View className='pay-methods'>
        {payTypes.map(p => (
          <View key={p.key} className={`pay-method ${payType === p.key ? 'active' : ''}`} onClick={() => setPayType(p.key)}>
            <Text className='pay-icon'>{p.icon}</Text>
            <Text className='pay-name'>{p.label}</Text>
            <View className={`radio ${payType === p.key ? 'checked' : ''}`} />
          </View>
        ))}
      </View>

      <View className={`btn-pay ${paying ? 'disabled' : ''}`} onClick={handlePay}>
        {paying ? '支付中...' : '确认支付'}
      </View>
    </View>
  )
}
