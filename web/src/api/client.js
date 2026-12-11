const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
const TOKEN_KEY = 'token'

function buildQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.append(key, value)
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

async function request(method, path, { params, data } = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  const headers = { Accept: 'application/json' }
  if (data !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}${buildQuery(params)}`, {
    method,
    headers,
    body: data === undefined ? undefined : JSON.stringify(data),
  })

  if (response.status === 401) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('user')
  }

  if (!response.ok) {
    let detail
    try {
      detail = (await response.json()).detail
    } catch {
      detail = { message: response.statusText }
    }
    throw { response: { status: response.status, data: { detail } }, message: detail?.message || 'Request failed' }
  }

  if (response.status === 204) return { data: null }
  const text = await response.text()
  return { data: text ? JSON.parse(text) : null }
}

/**
 * Thin fetch wrapper that mirrors the previous mock client's shape
 * ({ get, post, put, patch, delete } -> Promise<{ data }>).
 */
export const client = {
  get: (path, config) => request('GET', path, config),
  post: (path, data, config) => request('POST', path, { ...config, data }),
  put: (path, data, config) => request('PUT', path, { ...config, data }),
  patch: (path, data, config) => request('PATCH', path, { ...config, data }),
  delete: (path, config) => request('DELETE', path, config),
}

export const API_BASE_URL = API_URL
