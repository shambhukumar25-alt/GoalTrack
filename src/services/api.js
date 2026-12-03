import axios from 'axios'
import { invalidateQueriesForMutation } from '../query/queryClient'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // The JWT is stored in an HttpOnly cookie and is not readable by JavaScript.
  timeout: 20000,
})

api.interceptors.response.use(
  // Support both { data: ... } responses and direct response objects.
  async (res) => {
    if (res.config?.method && res.config.method.toLowerCase() !== 'get') {
      await invalidateQueriesForMutation(res.config.url)
    }
    return res.data && res.data.data !== undefined ? res.data.data : res.data
  },
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    if (status === 401 && !url.startsWith('/auth/')) window.dispatchEvent(new Event('auth:expired'))
    const err = new Error(error.response?.data?.message || (error.response ? `Request failed (${status})` : 'Unable to connect to the server'))
    err.status = status
    err.code = error.response?.data?.code
    return Promise.reject(err)
  },
)

export default api
