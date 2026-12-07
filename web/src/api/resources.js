import { USE_MOCK, client, delay } from './client'
let resources = [{ id: 1, title: 'Notes', type: 'PDF', course: 'Programming', unit: 1 }]
export async function listResources() { if (USE_MOCK) { await delay(); return resources } const { data } = await client.get('/resources'); return data }
export async function uploadResource(p) { if (USE_MOCK) { await delay(); const r = { id: Date.now(), ...p }; resources.push(r); return r } const { data } = await client.post('/resources', p); return data }
export async function deleteResource(id) { if (USE_MOCK) { await delay(); resources = resources.filter((r)=>r.id!==id); return { id } } await client.delete(`/resources/${id}`); return { id } }
