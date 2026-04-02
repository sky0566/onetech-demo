import Taro from '@tarojs/taro'

// 开发时指向 Next.js 后端，生产环境替换为实际域名
const BASE_URL = 'http://localhost:3001'
const TOKEN_KEY = 'onetech_shop_token'
const USER_KEY = 'onetech_shop_user'

interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

async function request<T>(endpoint: string, options: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; data?: unknown } = {}): Promise<ApiResponse<T>> {
  const token = Taro.getStorageSync(TOKEN_KEY)

  const header: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) header['Authorization'] = `Bearer ${token}`

  try {
    const res = await Taro.request({
      url: `${BASE_URL}${endpoint}`,
      method: options.method || 'GET',
      data: options.data as object | undefined,
      header,
    })

    if (res.statusCode === 401) {
      Taro.removeStorageSync(TOKEN_KEY)
      Taro.removeStorageSync(USER_KEY)
      Taro.navigateTo({ url: '/pages/auth/index' })
      throw new Error('登录已过期')
    }

    if (res.statusCode >= 400) {
      throw new Error(res.data?.message || '请求失败')
    }

    return res.data as ApiResponse<T>
  } catch (err) {
    if (err instanceof Error) throw err
    throw new Error('网络错误')
  }
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, data?: unknown) => request<T>(url, { method: 'POST', data }),
  put: <T>(url: string, data?: unknown) => request<T>(url, { method: 'PUT', data }),
  delete: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
  del: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
}

export function getToken() {
  return Taro.getStorageSync(TOKEN_KEY) || ''
}

export function setToken(token: string) {
  Taro.setStorageSync(TOKEN_KEY, token)
}

export function getUser() {
  const str = Taro.getStorageSync(USER_KEY)
  if (!str) return null
  try { return JSON.parse(str) } catch { return null }
}

export function setUser(user: object) {
  Taro.setStorageSync(USER_KEY, JSON.stringify(user))
}

export function logout() {
  Taro.removeStorageSync(TOKEN_KEY)
  Taro.removeStorageSync(USER_KEY)
}

export const clearToken = logout

export function isLoggedIn() {
  return !!getToken()
}

export function requireLogin() {
  if (!isLoggedIn()) {
    Taro.navigateTo({ url: '/pages/auth/index' })
    return false
  }
  return true
}

export function fmt(cents: number) {
  return (cents / 100).toFixed(2)
}
