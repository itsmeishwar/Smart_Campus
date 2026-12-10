import { client } from './client'
import { courses } from './academic'

export const listCourses = courses.list
export const createCourse = courses.create
export const updateCourse = courses.update
export const deleteCourse = courses.remove
export { courses }

export async function listMyCourses() {
  const { data } = await client.get('/me/courses')
  return data
}
