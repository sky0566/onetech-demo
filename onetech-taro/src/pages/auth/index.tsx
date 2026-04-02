import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Input, Button } from '@nutui/nutui-react-taro'
import { api, setToken, setUser } from '@/utils/api'
import './index.scss'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!phone.trim() || !password.trim()) {
      return Taro.showToast({ title: '请填写完整', icon: 'none' })
    }
    if (!isLogin && !nickname.trim()) {
      return Taro.showToast({ title: '请填写昵称', icon: 'none' })
    }
    setLoading(true)
    try {
      if (isLogin) {
        const res = await api.post<{ token: string; user: object }>('/api/shop/auth', { phone, password })
        setToken(res.data.token)
        setUser(res.data.user)
        Taro.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => Taro.navigateBack(), 1000)
      } else {
        await api.post('/api/shop/auth', { phone, password, nickname, _action: 'register' })
        Taro.showToast({ title: '注册成功，请登录', icon: 'success' })
        setIsLogin(true)
      }
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '操作失败', icon: 'none' })
    }
    setLoading(false)
  }

  return (
    <View className='auth-page'>
      <View className='auth-header'>
        <Text className='auth-logo'>ONETECH</Text>
        <Text className='auth-subtitle'>{isLogin ? '欢迎回来' : '注册新账号'}</Text>
      </View>

      <View className='auth-form'>
        <View className='form-item'>
          <Input placeholder='手机号' value={phone} onChange={v => setPhone(v)} type='number' />
        </View>
        <View className='form-item'>
          <Input placeholder='密码' value={password} onChange={v => setPassword(v)} type='password' />
        </View>
        {!isLogin && (
          <View className='form-item'>
            <Input placeholder='昵称' value={nickname} onChange={v => setNickname(v)} />
          </View>
        )}

        <Button
          type='primary'
          block
          className='submit-btn'
          loading={loading}
          onClick={handleSubmit}
        >
          {isLogin ? '登录' : '注册'}
        </Button>

        <View className='switch-row'>
          <Text className='switch-text' onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? '没有账号？去注册' : '已有账号？去登录'}
          </Text>
        </View>
      </View>
    </View>
  )
}
