import axios from 'axios'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export const client = axios.create({ baseURL: API_URL, timeout: 10000 })

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export { USE_MOCK, API_URL }
export const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
