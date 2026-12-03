import api from './api'
import dashboardService from './dashboardService'

export default {
  dashboard: dashboardService.admin,
  studentDashboard: dashboardService.student,
  mentorDashboard: dashboardService.mentor,
  superMentorDashboard: dashboardService.superMentor,

  students: (params) => api.get('/reports/student-ratings', { params }),

  mentors: (params) => api.get('/reports/mentor-performance', { params }),
}
