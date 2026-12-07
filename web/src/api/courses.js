import { USE_MOCK, client, delay } from './client'
export async function listCourses() { if (USE_MOCK) { await delay(); return [{ id: 1, name: 'Programming', code: 'CS101', active: true }] } const { data } = await client.get('/courses'); return data }
