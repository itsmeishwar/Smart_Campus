import { USE_MOCK, client, delay } from './client'
import { mockDashboard } from './mock/data'
export async function getDashboard() { if (USE_MOCK) { await delay(); return mockDashboard } const { data } = await client.get('/dashboard'); return data }
