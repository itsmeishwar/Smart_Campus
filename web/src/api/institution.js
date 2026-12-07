import { USE_MOCK, client, delay } from './client'
export async function getInstitution() { if (USE_MOCK) { await delay(); return { name: 'Smart Campus Institute', type: 'College', themeColor: '#2563eb', academicYear: '2026' } } const { data } = await client.get('/institution'); return data }
export async function updateInstitution(p) { if (USE_MOCK) { await delay(); return p } const { data } = await client.put('/institution', p); return data }
export async function resetDemoData() { if (USE_MOCK) { await delay(); localStorage.removeItem('smartcampus_mock_db'); return { success: true } } return { success: true } }
