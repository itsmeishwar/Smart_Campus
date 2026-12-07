import { USE_MOCK, client, delay } from './client'
export async function getRoadmapMe() {
  if (USE_MOCK) {
    await delay()
    return { path: 'Software Developer', stages: [
      { id: 1, skill: 'HTML/CSS', order: 1, estWeeks: 2, completed: true, resources: ['HTML guide'] },
      { id: 2, skill: 'JavaScript', order: 2, estWeeks: 3, completed: false, resources: ['JS guide'] },
      { id: 3, skill: 'React', order: 3, estWeeks: 4, completed: false, resources: ['React docs'] },
    ], progress: 33 }
  }
  const { data } = await client.get('/roadmap/me'); return data
}
export async function generateRoadmap(payload) {
  if (USE_MOCK) { await delay(); return getRoadmapMe() }
  const { data } = await client.post('/roadmap/generate', payload); return data
}
export async function completeStage(id) {
  if (USE_MOCK) { await delay(); return { id, completed: true } }
  const { data } = await client.put(`/roadmap/stages/${id}/complete`); return data
}
export async function getAttendanceSummary(id) {
  if (USE_MOCK) { await delay(); return { courses: [{ name: 'Programming', percent: 80 }, { name: 'Database', percent: 65 }] } }
  const { data } = await client.get(`/students/${id}/attendance-summary`); return data
}
