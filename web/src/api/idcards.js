import { client } from './client'

export async function listIdCards() { const { data } = await client.get('/id-cards'); return data }
export async function verifyCard(payload) { const { data } = await client.get('/id-cards/verify', { params: { data: payload } }); return data }
