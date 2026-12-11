import { offlineRequest } from './mock/offline'

export const USE_MOCK = true

export const client = {
  get: (path, config) => offlineRequest('GET', path, config),
  post: (path, data, config) => offlineRequest('POST', path, { ...config, data }),
  put: (path, data, config) => offlineRequest('PUT', path, { ...config, data }),
  patch: (path, data, config) => offlineRequest('PATCH', path, { ...config, data }),
  delete: (path, config) => offlineRequest('DELETE', path, config),
}
export const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
