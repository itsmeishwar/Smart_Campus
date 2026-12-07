import { USE_MOCK, client, delay } from './client'
let depts = [{ id: 1, name: 'Computer Science', code: 'CS' }]
let programs = [{ id: 1, name: 'BCA', departmentId: 1, duration: 8 }]
let terms = [{ id: 1, name: 'Semester 1', programId: 1, order: 1 }]
let sections = [{ id: 1, name: 'A', programId: 1, termId: 1 }]
let courses = [{ id: 1, name: 'Programming', code: 'CS101', termId: 1, active: true }]
const crud = (arr) => ({
  list: async () => { if (USE_MOCK) { await delay(); return arr } const { data } = await client.get('/x'); return data },
  create: async (p) => { if (USE_MOCK) { await delay(); const o = { id: Date.now(), ...p }; arr.push(o); return o } const { data } = await client.post('/x', p); return data },
})
export const departments = crud(depts)
export const programsApi = crud(programs)
export const termsApi = crud(terms)
export const sectionsApi = crud(sections)
export const coursesApi = crud(courses)
