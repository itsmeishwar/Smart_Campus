import { USE_MOCK, client, delay } from './client'
let notices = [{ id: 1, title: 'Welcome', body: 'New semester', target: 'all' }]
export async function listNotices() { if (USE_MOCK) { await delay(); return notices } const { data } = await client.get('/notices'); return data }
export async function createNotice(p) { if (USE_MOCK) { await delay(); const n = { id: Date.now(), ...p }; notices.push(n); return n } const { data } = await client.post('/notices', p); return data }
export async function deleteNotice(id) { if (USE_MOCK) { await delay(); notices = notices.filter((n)=>n.id!==id); return { id } } await client.delete(`/notices/${id}`); return { id } }
