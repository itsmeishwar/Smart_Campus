import { client } from './client'

export async function listTeachers(search = '') {
  const { data } = await client.get('/teachers', { params: search ? { search } : {} })
  return data
}

export async function createTeacher(payload) {
  const { data } = await client.post('/teachers', payload)
  return data
}

export async function updateTeacher(id, payload) {
  const { data } = await client.put(`/teachers/${id}`, payload)
  return data
}

export async function toggleTeacher(id) {
  const { data } = await client.put(`/teachers/${id}/toggle`)
  return data
}

export async function resetPassword(id) {
  const { data } = await client.post(`/teachers/${id}/reset-password`)
  return data
}
