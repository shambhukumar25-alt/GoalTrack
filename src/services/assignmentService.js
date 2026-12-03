import api from './api'

export default {
  list: (type) => api.get('/assignments', { params: type ? { type } : undefined }),
  history: () => api.get('/assignments/history'),
  mine: () => api.get('/assignments/me'),
  assignStudentMentor: (studentId, mentorId, replace = false) =>
    api.post('/assignments/student-mentor', { studentId, mentorId, replace }),
  assignMentorSuperMentor: (mentorId, superMentorId, replace = false) =>
    api.post('/assignments/mentor-supermentor', { mentorId, superMentorId, replace }),
  update: (id, data) => api.put(`/assignments/${id}`, data),
}
