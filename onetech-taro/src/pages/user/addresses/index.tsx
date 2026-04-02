import { useEffect, useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Input, Switch, Button } from '@nutui/nutui-react-taro'
import { api } from '@/utils/api'
import './index.scss'

interface Address {
  id: number; name: string; phone: string; province: string; city: string; district: string; detail: string; isDefault: boolean
}

const emptyForm = { name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false }

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  useDidShow(() => { loadAddresses() })

  async function loadAddresses() {
    try {
      const res = await api.get<Address[]>('/api/shop/user/addresses')
      setAddresses(Array.isArray(res.data) ? res.data : [])
    } catch { /* empty */ }
  }

  function openAdd() {
    setForm({ ...emptyForm })
    setEditId(null)
    setShowForm(true)
  }

  function openEdit(addr: Address) {
    setForm({ name: addr.name, phone: addr.phone, province: addr.province, city: addr.city, district: addr.district, detail: addr.detail, isDefault: addr.isDefault })
    setEditId(addr.id)
    setShowForm(true)
  }

  async function saveAddress() {
    if (!form.name || !form.phone || !form.detail) {
      return Taro.showToast({ title: '请填写完整', icon: 'none' })
    }
    try {
      const body = editId ? { ...form, id: editId } : form
      await api.post('/api/shop/user/addresses', body)
      Taro.showToast({ title: '保存成功', icon: 'success' })
      setShowForm(false)
      loadAddresses()
    } catch { Taro.showToast({ title: '保存失败', icon: 'none' }) }
  }

  async function deleteAddress(id: number) {
    try {
      await api.del(`/api/shop/user/addresses?id=${id}`)
      Taro.showToast({ title: '已删除', icon: 'success' })
      loadAddresses()
    } catch { Taro.showToast({ title: '删除失败', icon: 'none' }) }
  }

  return (
    <View className='addresses-page'>
      {showForm ? (
        <View className='form-section'>
          <View className='form-item'><Text className='label'>收货人</Text><Input value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder='姓名' /></View>
          <View className='form-item'><Text className='label'>手机号</Text><Input value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder='手机号' type='number' /></View>
          <View className='form-item'><Text className='label'>省份</Text><Input value={form.province} onChange={v => setForm(f => ({ ...f, province: v }))} placeholder='省' /></View>
          <View className='form-item'><Text className='label'>城市</Text><Input value={form.city} onChange={v => setForm(f => ({ ...f, city: v }))} placeholder='市' /></View>
          <View className='form-item'><Text className='label'>区县</Text><Input value={form.district} onChange={v => setForm(f => ({ ...f, district: v }))} placeholder='区/县' /></View>
          <View className='form-item'><Text className='label'>详细地址</Text><Input value={form.detail} onChange={v => setForm(f => ({ ...f, detail: v }))} placeholder='详细地址' /></View>
          <View className='form-item'>
            <Text className='label'>默认地址</Text>
            <Switch checked={form.isDefault} onChange={v => setForm(f => ({ ...f, isDefault: v }))} />
          </View>
          <Button type='primary' block onClick={saveAddress} className='save-btn'>保存</Button>
          <Button block onClick={() => setShowForm(false)} className='cancel-btn'>取消</Button>
        </View>
      ) : (
        <>
          <View className='addr-list'>
            {addresses.length === 0 && <View className='tip'>暂无收货地址</View>}
            {addresses.map(a => (
              <View key={a.id} className='addr-card'>
                <View className='addr-top'>
                  <Text className='addr-name'>{a.name}</Text>
                  <Text className='addr-phone'>{a.phone}</Text>
                  {a.isDefault && <Text className='addr-default'>默认</Text>}
                </View>
                <Text className='addr-detail'>{a.province}{a.city}{a.district}{a.detail}</Text>
                <View className='addr-actions'>
                  <Text className='action-edit' onClick={() => openEdit(a)}>编辑</Text>
                  <Text className='action-del' onClick={() => deleteAddress(a.id)}>删除</Text>
                </View>
              </View>
            ))}
          </View>
          <View className='add-btn' onClick={openAdd}>+ 新增收货地址</View>
        </>
      )}
    </View>
  )
}
