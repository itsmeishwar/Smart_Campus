import { client } from './client'

export async function listAssignments() {
  const { data } = await client.get('/course-assignments')
  return data
}

export async function createAssignment(payload) {
  const { data } = await client.post('/course-assignments', payload)
  return data
}

export async function updateAssignment(id, payload) {
  const { data } = await client.put(`/course-assignments/${id}`, payload)
  return data
}

export async function deleteAssignment(id) {
  const { data } = await client.delete(`/course-assignments/${id}`)
  return data
}

export async function listEnrollments(courseId) {
  const { data } = await client.get('/enrollments', { params: courseId ? { courseId } : {} })
  return data
}

export async function createEnrollment(payload) {
  const { data } = await client.post('/enrollments', payload)
  return data
}

export async function deleteEnrollment(studentId, courseId) {
  const { data } = await client.delete('/enrollments', { params: { studentId, courseId } })
  return data
}
