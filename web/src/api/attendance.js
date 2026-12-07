import { USE_MOCK, client, delay } from './client'
let sessions = []
export async function createSession(p) { if (USE_MOCK) { await delay(); const s = { id: Date.now(), ...p, status: 'active', present: [] }; sessions.push(s); return s } const { data } = await client.post('/attendance/sessions', p); return data }
export async function getQr(id) { if (USE_MOCK) { await delay(); const t = Math.floor(Date.now()/1000/30); return { payload: `${id}.${t}.mocksig` } } const { data } = await client.get(`/attendance/sessions/${id}/qr`); return data }
export async function getRecords(id) { if (USE_MOCK) { await delay(); const s = sessions.find((x)=>x.id===id); return s ? s.present : [] } const { data } = await client.get(`/attendance/sessions/${id}/records`); return data }
export async function updateRecord(id, payload) { if (USE_MOCK) { await delay(); return { id, ...payload } } const { data } = await client.put(`/attendance/records/${id}`, payload); return data }
export async function endSession(id) { if (USE_MOCK) { await delay(); const s = sessions.find((x)=>x.id===id); if (s) s.status='ended'; return s } const { data } = await client.post(`/attendance/sessions/${id}/end`); return data }
export async function listSessions() { if (USE_MOCK) { await delay(); return sessions } const { data } = await client.get('/attendance/sessions'); return data }
