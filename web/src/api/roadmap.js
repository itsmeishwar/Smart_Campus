import { client } from './client'

export async function getRoadmapMe() {
  const { data } = await client.get('/roadmap/me')
  return data
}
export async function generateRoadmap(payload) {
  const { data } = await client.post('/roadmap/generate', payload)
  return data
}
export async function completeStage(id) {
  const { data } = await client.put(`/roadmap/stages/${id}/complete`)
  return data
}
export async function getAttendanceSummary(id) {
  const { data } = await client.get(`/students/${id}/attendance-summary`)
  return data
}

// catalog helpers (admin)
export async function listSkills() { const { data } = await client.get('/roadmap/skills'); return data }
export async function createSkill(payload) { const { data } = await client.post('/roadmap/skills', payload); return data }
export async function updateSkill(id, payload) { const { data } = await client.put(`/roadmap/skills/${id}`, payload); return data }
export async function deleteSkill(id) { const { data } = await client.delete(`/roadmap/skills/${id}`); return data }
export async function listCareerPaths() { const { data } = await client.get('/roadmap/career-paths'); return data }
export async function listPrerequisites() { const { data } = await client.get('/roadmap/prerequisites'); return data }
export async function addPrerequisite(payload) { const { data } = await client.post('/roadmap/prerequisites', payload); return data }
export async function deletePrerequisite(skillId, prerequisiteSkillId) { const { data } = await client.delete('/roadmap/prerequisites', { params: { skillId, prerequisiteSkillId } }); return data }
