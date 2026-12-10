import { USE_MOCK, client, delay } from './client'
import { mockConfig } from './mock/data'

const defaultInstitution = { name: 'Smart Campus Institute', type: 'College', themeColor: '#2563eb', academicYear: '2026-2027' }
let institutionSettings = { ...defaultInstitution }

export async function getInstitution() {
  if (USE_MOCK) { await delay(); return { ...institutionSettings } }
  const { data } = await client.get('/institution')
  return data
}

export async function updateInstitution(payload) {
  if (USE_MOCK) {
    await delay()
    institutionSettings = { ...institutionSettings, ...payload }
    Object.assign(mockConfig.institution, institutionSettings)
    return { ...institutionSettings }
  }
  const { data } = await client.put('/institution', payload)
  return data
}

export async function resetDemoData() {
  if (USE_MOCK) {
    await delay()
    localStorage.removeItem('smartcampus_mock_db')
    institutionSettings = { ...defaultInstitution }
    Object.assign(mockConfig.institution, defaultInstitution)
    return { success: true }
  }
  return { success: true }
}

export async function getFeatures() {
  if (USE_MOCK) { await delay(); return { ...mockConfig.features } }
  const { data } = await client.get('/features')
  return data
}

export async function updateFeature(key, enabled) {
  if (USE_MOCK) {
    await delay()
    mockConfig.features[key] = enabled
    return { key, enabled }
  }
  const { data } = await client.put(`/features/${key}`, { enabled })
  return data
}
