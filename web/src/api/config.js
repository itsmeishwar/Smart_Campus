import { USE_MOCK, client, delay } from './client'
import { mockConfig } from './mock/data'
import { getConfig as getMockConfig } from './mock/auth'

export async function getConfig() {
  if (USE_MOCK) return getMockConfig()
  const { data } = await client.get('/me/config')
  return data
}
export async function getInstitution() {
  if (USE_MOCK) { await delay(); return mockConfig.institution }
  const { data } = await client.get('/institution')
  return data
}
export async function updateInstitution(payload) { if (USE_MOCK) { await delay(); return payload } const { data } = await client.put('/institution', payload); return data }
export async function getFeatures() { if (USE_MOCK) { await delay(); return mockConfig.features } const { data } = await client.get('/features'); return data }
export async function updateFeature(key, enabled) { if (USE_MOCK) { await delay(); return { key, enabled } } const { data } = await client.put(`/features/${key}`, { enabled }); return data }
export async function getSettings() { if (USE_MOCK) { await delay(); return {} } const { data } = await client.get('/settings'); return data }
export async function updateSettings(payload) { if (USE_MOCK) { await delay(); return payload } const { data } = await client.put('/settings', payload); return data }
