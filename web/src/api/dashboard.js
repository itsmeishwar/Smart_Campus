import { client } from './client'

export async function getDashboard() {
  const { data } = await client.get('/dashboard/stats')
  return data
}

export async function listAudit() {
  const { data } = await client.get('/dashboard/audit')
  return data
}
