import { client } from './client'

export async function listMyCourses() {
  const { data } = await client.get('/me/courses')
  return data
}
