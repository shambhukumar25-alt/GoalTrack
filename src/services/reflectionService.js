import api from './api'

export default {
  list: (params) => api.get('/reflections', { params }),
  create: (data) => api.post('/reflections', data),
  update: (id, data) => api.put(`/reflections/${id}`, data),
}
