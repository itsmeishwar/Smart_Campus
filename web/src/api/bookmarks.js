import { USE_MOCK, client, delay } from './client'
let bookmarks = [1]
export async function listBookmarks() { if (USE_MOCK) { await delay(); return bookmarks } const { data } = await client.get('/bookmarks'); return data }
export async function addBookmark(id) { if (USE_MOCK) { await delay(); if (!bookmarks.includes(id)) bookmarks.push(id); return { id } } const { data } = await client.post('/bookmarks', { resource_id: id }); return data }
export async function removeBookmark(id) { if (USE_MOCK) { await delay(); bookmarks = bookmarks.filter((b) => b !== id); return { id } } await client.delete(`/bookmarks/${id}`); return { id } }
