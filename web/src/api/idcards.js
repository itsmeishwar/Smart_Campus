import { client } from './client'

export async function listIdCards() { const { data } = await client.get('/id-cards'); return data }
export async function getMyIdCard() { const { data } = await client.get('/id-cards/me'); return data }
export async function getStudentIdCard(id) { const { data } = await client.get(`/students/${id}/id-card`); return data }
export async function verifyCard(payload) { const { data } = await client.get('/id-cards/verify', { params: { data: payload } }); return data }
