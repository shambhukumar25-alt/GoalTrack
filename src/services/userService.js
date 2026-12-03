// import api from './api'

// export default {
//   list: (params) => api.get('/users', { params }),
//   get: (id) => api.get(`/users/${id}`),
//   create: (data) => api.post('/users', data),
//   update: (id, data) => api.patch(`/users/${id}`, data),
//   setRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
//   setStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }),
//   updateProfile: (data) => api.patch('/users/me', data),
//   settings: () => api.get('/settings'),
//   saveSettings: (data) => api.put('/settings', data),
// }


import api from './api'

export default {
  list: (params = {}) => {
    const updatedParams = { ...params }
    const assignedToMe = updatedParams.assignedToMe
    delete updatedParams.assignedToMe

    // Convert to the role name expected by the backend.
    if (updatedParams.role === 'super_mentor') {
      updatedParams.role = 'superMentor'
    }

    // Convert isActive to the status format expected by the backend.
    if (updatedParams.isActive !== undefined) {
      updatedParams.status = updatedParams.isActive ? 'active' : 'inactive'
      delete updatedParams.isActive
    }

    return api.get(assignedToMe ? '/people' : '/admin/users', { params: updatedParams })
  },

  get: (id) => api.get(`/people/${id}`),

  create: (data) => api.post('/admin/users', data),

  update: (id, data) => api.put(`/admin/users/${id}`, data),

  setRole: (id, role) =>
    api.patch(`/admin/users/${id}/role`, {
      role: role === 'super_mentor' ? 'superMentor' : role
    }),

  setStatus: (id, status) =>
    api.patch(`/admin/users/${id}/status`, {
      status
    }),

  updateProfile: (data) => api.patch('/users/me', data),

  settings: () => api.get('/admin/settings'),

  saveSettings: (key, data) =>
    api.put(`/admin/settings/${key}`, data),
}
