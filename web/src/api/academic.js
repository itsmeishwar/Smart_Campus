import { client } from './client'

const crud = (resource) => ({
  list: async () => { const { data } = await client.get(`/${resource}`); return data },
  create: async (payload) => { const { data } = await client.post(`/${resource}`, payload); return data },
  update: async (id, payload) => { const { data } = await client.put(`/${resource}/${id}`, payload); return data },
  remove: async (id) => { const { data } = await client.delete(`/${resource}/${id}`); return data },
})

export const departments = crud('departments')
export const programs = crud('programs')
export const terms = crud('terms')
export const sections = crud('sections')
export const courses = crud('courses')
