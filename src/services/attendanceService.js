import api from './api'

export default {
  list: (params) => api.get('/attendance', { params }),
  mark: (data) => api.post('/attendance', data), // { userId, date, status, remarks }
}
