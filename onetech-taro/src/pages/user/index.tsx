import { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { api, fmt, isLoggedIn, clearToken } from '@/utils/api'
import './index.scss'

interface UserInfo {
  nickname: string; avatarUrl: string; phone: string
  balance: number; integral: number
  _count: { favorites: number; coupons: number; orders: number }
  orderStats: { pending: number; paid: number; shipped: number; completed: number }
}

export default function UserPage() {
  const [user, setUser] = useState<UserInfo | null>(null)

  useDidShow(() => {
    if (isLoggedIn()) loadUser()
    else setUser(null)
  })

  async function loadUser() {
    try {
      const res = await api.get<UserInfo>('/api/shop/user')
      setUser(res.data)
    } catch { setUser(null) }
  }

  function logout() {
    clearToken()
    setUser(null)
    Taro.showToast({ title: '已退出', icon: 'none' })
  }

  const orderMenus = [
    { label: '待付款', count: user?.orderStats?.pending || 0, status: 0 },
    { label: '待发货', count: user?.orderStats?.paid || 0, status: 1 },
    { label: '待收货', count: user?.orderStats?.shipped || 0, status: 2 },
    { label: '已完成', count: user?.orderStats?.completed || 0, status: 3 },
  ]

  const tools = [
    { label: '收货地址', icon: '📍', url: '/pages/user/addresses/index' },
    { label: '我的收藏', icon: '❤️', url: '/pages/user/favorites/index' },
    { label: '我的优惠券', icon: '🎫', url: '/pages/user/coupons/index' },
    { label: '资讯中心', icon: '📰', url: '/pages/articles/index' },
  ]

  if (!isLoggedIn()) {
    return (
      <View className='user-page'>
        <View className='header'>
          <View className='avatar-wrap'>
            <View className='avatar-placeholder'>👤</View>
          </View>
          <View className='btn-login' onClick={() => Taro.navigateTo({ url: '/pages/auth/index' })}>登录/注册</View>
        </View>
      </View>
    )
  }

  return (
    <View className='user-page'>
      {/* Header */}
      <View className='header'>
        <View className='user-info-row'>
          <Image src={user?.avatarUrl || ''} className='user-avatar' mode='aspectFill' />
          <View className='user-text'>
            <Text className='user-name'>{user?.nickname || '用户'}</Text>
            <Text className='user-phone'>{user?.phone || ''}</Text>
          </View>
        </View>
        <View className='stats-row'>
          <View className='stat-item'>
            <Text className='stat-val'>¥{fmt(user?.balance || 0)}</Text>
            <Text className='stat-label'>余额</Text>
          </View>
          <View className='stat-item'>
            <Text className='stat-val'>{user?.integral || 0}</Text>
            <Text className='stat-label'>积分</Text>
          </View>
          <View className='stat-item'>
            <Text className='stat-val'>{user?._count?.favorites || 0}</Text>
            <Text className='stat-label'>收藏</Text>
          </View>
          <View className='stat-item'>
            <Text className='stat-val'>{user?._count?.coupons || 0}</Text>
            <Text className='stat-label'>优惠券</Text>
          </View>
        </View>
      </View>

      {/* Orders */}
      <View className='section'>
        <View className='section-header'>
          <Text className='section-title'>我的订单</Text>
          <Text className='section-more' onClick={() => Taro.navigateTo({ url: '/pages/user/orders/index' })}>全部订单 &gt;</Text>
        </View>
        <View className='order-menus'>
          {orderMenus.map(m => (
            <View key={m.status} className='order-menu-item' onClick={() => Taro.navigateTo({ url: `/pages/user/orders/index?status=${m.status}` })}>
              {m.count > 0 && <View className='badge'>{m.count}</View>}
              <Text className='order-menu-label'>{m.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Tools */}
      <View className='section'>
        <View className='section-header'>
          <Text className='section-title'>我的服务</Text>
        </View>
        <View className='tools-grid'>
          {tools.map(t => (
            <View key={t.label} className='tool-item' onClick={() => Taro.navigateTo({ url: t.url })}>
              <Text className='tool-icon'>{t.icon}</Text>
              <Text className='tool-label'>{t.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Logout */}
      <View className='logout-btn' onClick={logout}>退出登录</View>
    </View>
  )
}
