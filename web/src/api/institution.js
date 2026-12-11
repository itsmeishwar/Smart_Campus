import { client } from './client'

export async function getConfig() {
  const { data } = await client.get('/me/config')
  return data
}

export async function getInstitution() {
  const { data } = await client.get('/institution')
  return data
}

export async function updateInstitution(payload) {
  const { data } = await client.put('/institution', payload)
  return data
}

export async function getFeatures() {
  const { data } = await client.get('/features')
  return data
}

export async function updateFeature(key, enabled) {
  const { data } = await client.put(`/features/${key}`, { enabled })
  return data
}
