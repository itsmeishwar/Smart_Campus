import { client } from './client'

export async function listNotices() { const { data } = await client.get('/notices'); return data }
export async function createNotice(payload) { const { data } = await client.post('/notices', payload); return data }
export async function updateNotice(id, payload) { const { data } = await client.put(`/notices/${id}`, payload); return data }
export async function deleteNotice(id) { const { data } = await client.delete(`/notices/${id}`); return data }
