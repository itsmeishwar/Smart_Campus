import { client } from './client'

export async function createSession(payload) {
  const { data } = await client.post('/attendance/sessions', payload)
  return data
}
export async function getQr(id) {
  const { data } = await client.get(`/attendance/sessions/${id}/qr`)
  return data
}
export async function getRecords(id) {
  const { data } = await client.get(`/attendance/sessions/${id}/records`)
  return data
}
export async function endSession(id) {
  const { data } = await client.post(`/attendance/sessions/${id}/end`)
  return data
}
export async function listSessions() {
  const { data } = await client.get('/attendance/sessions')
  return data
}
export async function getSession(id) {
  const { data } = await client.get(`/attendance/sessions/${id}`)
  return data
}
export async function myRecords() {
  const { data } = await client.get('/attendance/me/records')
  return data
}
