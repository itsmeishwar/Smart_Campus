import { client } from './client'

export async function listResources(courseId) {
  const { data } = await client.get('/resources', { params: courseId ? { courseId } : {} })
  return data
}
export async function uploadResource(payload) {
  const { data } = await client.post('/resources', payload)
  return data
}
export async function updateResource(id, payload) {
  const { data } = await client.put(`/resources/${id}`, payload)
  return data
}
export async function deleteResource(id) {
  const { data } = await client.delete(`/resources/${id}`)
  return data
}
export async function listBookmarks() {
  const { data } = await client.get('/bookmarks')
  return data
}
export async function toggleBookmark(id) {
  const { data } = await client.post(`/resources/${id}/bookmark`)
  return data
}
