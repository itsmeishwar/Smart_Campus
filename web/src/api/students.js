import { client } from './client'

export async function listStudents(params = {}) { const { data } = await client.get('/students', { params }); return data }
export async function listMyStudents() { const { data } = await client.get('/me/students'); return data }
export async function createStudent(payload) { const { data } = await client.post('/students', payload); return data }
export async function updateStudent(id, payload) { const { data } = await client.put(`/students/${id}`, payload); return data }
export async function toggleStudent(id) { const { data } = await client.put(`/students/${id}/toggle`); return data }
export async function deleteStudent(id) { const { data } = await client.delete(`/students/${id}`); return data }
export async function getStudent(id) { const { data } = await client.get(`/students/${id}`); return data }
export async function getMyProfile() { const { data } = await client.get('/students/me'); return data }
export async function updateMyProfile(payload) { const { data } = await client.put('/students/me/profile', payload); return data }
export async function getAttendanceSummary(id) { const { data } = await client.get(`/students/${id}/attendance-summary`); return data }
