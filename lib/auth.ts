import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

export interface User {
  id: number
  name: string
  email: string
  role: 'user' | 'admin' | 'superadmin'
  avatar?: string
}

// Web fallback pakai localStorage, mobile pakai SecureStore
const storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key)
    }
    return SecureStore.getItemAsync(key)
  },
  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value)
      return
    }
    await SecureStore.setItemAsync(key, value)
  },
  async delete(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key)
      return
    }
    await SecureStore.deleteItemAsync(key)
  },
}

export const getUser = async (): Promise<User | null> => {
  const raw = await storage.get('user')
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

export const getToken = async (): Promise<string | null> => {
  return storage.get('token')
}

export const setAuth = async (user: User, token: string): Promise<void> => {
  await storage.set('token', token)
  await storage.set('user', JSON.stringify(user))
}

export const clearAuth = async (): Promise<void> => {
  await storage.delete('token')
  await storage.delete('user')
}
