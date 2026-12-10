import { USE_MOCK, client, delay } from './client'
import { mockDepartments, mockPrograms, mockTerms, mockSections, mockCourses } from './mock/data'

let depts = [...mockDepartments]
let programsData = [...mockPrograms]
let termsData = [...mockTerms]
let sectionsData = [...mockSections]
let coursesData = [...mockCourses]

const crud = (arr) => ({
  list: async () => { if (USE_MOCK) { await delay(); return arr } const { data } = await client.get('/x'); return data },
  create: async (p) => { if (USE_MOCK) { await delay(); const o = { id: Date.now(), ...p }; arr.push(o); return o } const { data } = await client.post('/x', p); return data },
})

export const departments = crud(depts)
export const programs = crud(programsData)
export const terms = crud(termsData)
export const sections = crud(sectionsData)
export const courses = crud(coursesData)
