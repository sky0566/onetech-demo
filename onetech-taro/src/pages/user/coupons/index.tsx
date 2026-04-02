import { useEffect, useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Tabs } from '@nutui/nutui-react-taro'
import { api, fmt } from '@/utils/api'
import './index.scss'

interface CouponItem {
  id: number
  coupon: { name: string; money: number; minPrice: number; type: number; startTime: string; endTime: string }
}
interface AvailableCoupon {
  id: number; name: string; money: number; minPrice: number; type: number; endTime: string
}

export default function CouponsPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [myCoupons, setMyCoupons] = useState<CouponItem[]>([])
  const [available, setAvailable] = useState<AvailableCoupon[]>([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const [myRes, avRes] = await Promise.all([
        api.get<{ list: CouponItem[] }>('/api/shop/coupons?type=mine'),
        api.get<{ list: AvailableCoupon[] }>('/api/shop/coupons?type=available'),
      ])
      setMyCoupons(myRes.data?.list || [])
      setAvailable(avRes.data?.list || [])
    } catch { /* empty */ }
  }

  async function claimCoupon(id: number) {
    try {
      await api.post('/api/shop/coupons', { couponId: id })
      Taro.showToast({ title: '领取成功', icon: 'success' })
      loadData()
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '领取失败', icon: 'none' })
    }
  }

  return (
    <View className='coupons-page'>
      <Tabs value={activeTab} onChange={v => setActiveTab(v as number)} activeType='smile'>
        <Tabs.TabPane title='可领取' />
        <Tabs.TabPane title='我的优惠券' />
      </Tabs>

      {activeTab === 0 ? (
        <View className='coupon-list'>
          {available.length === 0 && <View className='tip'>暂无可领取优惠券</View>}
          {available.map(c => (
            <View key={c.id} className='coupon-card'>
              <View className='coupon-left'>
                <Text className='coupon-money'>¥{fmt(c.money)}</Text>
                <Text className='coupon-min'>满{fmt(c.minPrice)}可用</Text>
              </View>
              <View className='coupon-right'>
                <Text className='coupon-name'>{c.name}</Text>
                <Text className='coupon-time'>截止 {c.endTime?.slice(0, 10)}</Text>
                <View className='btn-claim' onClick={() => claimCoupon(c.id)}>领取</View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View className='coupon-list'>
          {myCoupons.length === 0 && <View className='tip'>暂无优惠券</View>}
          {myCoupons.map(c => (
            <View key={c.id} className='coupon-card mine'>
              <View className='coupon-left'>
                <Text className='coupon-money'>¥{fmt(c.coupon.money)}</Text>
                <Text className='coupon-min'>满{fmt(c.coupon.minPrice)}可用</Text>
              </View>
              <View className='coupon-right'>
                <Text className='coupon-name'>{c.coupon.name}</Text>
                <Text className='coupon-time'>{c.coupon.startTime?.slice(0, 10)} ~ {c.coupon.endTime?.slice(0, 10)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
