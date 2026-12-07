import { USE_MOCK, client, delay } from './client'
import * as mock from './mock/auth'
import { mockConfig } from './mock/data'

export async function login(username, password) {
  if (USE_MOCK) return mock.login(username, password)
  const { data } = await client.post('/auth/login', { username, password })
  return data
}
export async function changePassword(payload) {
  if (USE_MOCK) return mock.changePassword(payload)
  const { data } = await client.post('/auth/change-password', payload)
  return data
}
export async function me() {
  if (USE_MOCK) return mock.me()
  const { data } = await client.get('/me')
  return data
}

export { mockConfig }
