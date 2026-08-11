import axios from 'axios'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

export const BASE_URL = Platform.OS === 'web'
  ? 'http://localhost:5000/api'
  : 'http://10.0.2.2:5000/api'

export const UPLOADS_URL = Platform.OS === 'web'
  ? 'http://localhost:5000/uploads'
  : 'http://10.0.2.2:5000/uploads'

const getToken = async (): Promise<string | null> => {
  if (Platform.OS === 'web') {
    return localStorage.getItem('token')
  }
  return SecureStore.getItemAsync('token')
}

const deleteToken = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return
  }
  await SecureStore.deleteItemAsync('token')
  await SecureStore.deleteItemAsync('user')
}

const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use(async (config) => {
  const token = await getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await deleteToken()
    }
    return Promise.reject(err)
  }
)

export default api
