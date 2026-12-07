import { USE_MOCK, client, delay } from './client'
import { mockTeachers } from './mock/data'

let teachers = [...mockTeachers]
export async function listTeachers(search = '') {
  if (USE_MOCK) {
    await delay()
    return teachers.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
  }
  const { data } = await client.get('/teachers', { params: { search } })
  return data
}
export async function createTeacher(payload) {
  if (USE_MOCK) { await delay(); const t = { id: Date.now(), ...payload, active: true }; teachers.push(t); return t }
  const { data } = await client.post('/teachers', payload); return data
}
export async function updateTeacher(id, payload) {
  if (USE_MOCK) { await delay(); teachers = teachers.map((t) => t.id === id ? { ...t, ...payload } : t); return teachers.find((t) => t.id === id) }
  const { data } = await client.put(`/teachers/${id}`, payload); return data
}
export async function toggleTeacher(id) {
  if (USE_MOCK) { await delay(); teachers = teachers.map((t) => t.id === id ? { ...t, active: !t.active } : t); return teachers.find((t) => t.id === id) }
  const { data } = await client.put(`/teachers/${id}/toggle`); return data
}
export async function resetPassword(id) { if (USE_MOCK) { await delay(); return { success: true } } const { data } = await client.post(`/teachers/${id}/reset-password`); return data }
