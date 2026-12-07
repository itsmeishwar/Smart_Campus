import { USE_MOCK, client, delay } from './client'
import { mockStudents } from './mock/data'
export async function listStudents() { if (USE_MOCK) { await delay(); return mockStudents } const { data } = await client.get('/students'); return data }
export async function createStudent(p) { if (USE_MOCK) { await delay(); return { id: Date.now(), ...p } } const { data } = await client.post('/students', p); return data }
