import api from './api'

const sum = (values) => Object.values(values || {}).reduce((total, value) => total + Number(value || 0), 0)

const admin = async () => {
  const [dashboard, attendanceReport] = await Promise.all([
    api.get('/dashboard/admin'),
    api.get('/reports/attendance', { params: { period: 'monthly' } }),
  ])
  const roles = dashboard.usersByRole || {}
  const usersByStatus = dashboard.usersByStatus || {}
  const usersByStudentType = dashboard.usersByStudentType || {}
  const goalsByStatus = dashboard.goalsByStatus || {}
  const leavesByStatus = dashboard.leavesByStatus || {}
  const assignmentsByType = dashboard.activeAssignments || {}
  const attendanceByStatus = Object.fromEntries(
    (attendanceReport.byStatus || []).map(({ _id, count }) => [_id, count]),
  )

  return {
    stats: {
      totalUsers: dashboard.totalUsers || 0,
      totalSopStudents: usersByStudentType['SOP Student'] || 0,
      totalSobStudents: usersByStudentType['SOB Student'] || 0,
      totalStudents: roles.student || 0,
      totalMentors: roles.mentor || 0,
      totalSuperMentors: roles.superMentor || 0,
      activeUsers: usersByStatus.active || 0,
      totalGoals: sum(goalsByStatus),
      pendingApprovals: sum({
        mentor: goalsByStatus.pending_mentor_approval,
        superMentor: goalsByStatus.pending_super_mentor_approval,
        admin: goalsByStatus.pending_admin_approval,
      }),
      activeAssignments: sum(assignmentsByType),
      unassignedStudents: dashboard.unassignedStudents || 0,
      unassignedMentors: dashboard.mentorsWithoutSuperMentor || 0,
      totalLeaves: sum(leavesByStatus),
    },
    attendance: Object.keys(attendanceByStatus).length ? [{
      label: 'This month',
      present: attendanceByStatus.present || 0,
      absent: attendanceByStatus.absent || 0,
      leave: (attendanceByStatus.pending_leave || 0) + (attendanceByStatus.approved_leave || 0),
    }] : [],
    goalStatuses: Object.entries(goalsByStatus).map(([status, count]) => ({
      label: status.replace(/_/g, ' '),
      count,
    })),
  }
}

const superMentor = async () => {
  const [dashboard, dailyReport, weeklyReport, monthlyReport] = await Promise.all([
    api.get('/dashboard/super-mentor'),
    api.get('/reports/goal-completion', { params: { period: 'daily' } }),
    api.get('/reports/goal-completion', { params: { period: 'weekly' } }),
    api.get('/reports/goal-completion', { params: { period: 'monthly' } }),
  ])
  const goalsByStatus = dashboard.goalsByStatus || {}
  const toChartData = (report) => report.summary?.total
    ? [{ label: 'Goals', total: report.summary.total, completed: report.summary.completed }]
    : []

  return {
    stats: {
      totalMentors: dashboard.totalMentors || 0,
      totalStudents: dashboard.totalStudents || 0,
      pendingGoalApprovals: dashboard.pendingFinalGoalApprovals || 0,
      pendingLeaveApprovals: dashboard.pendingFinalLeaveApprovals || 0,
      finalApprovedGoals: (goalsByStatus.approved || 0)
        + (goalsByStatus.in_progress || 0)
        + (goalsByStatus.completed || 0),
      rejectedGoals: (goalsByStatus.rejected || 0) + (goalsByStatus.mentor_rejected || 0),
    },
    daily: toChartData(dailyReport),
    weekly: toChartData(weeklyReport),
    monthly: toChartData(monthlyReport),
  }
}

export default {
  student: () => api.get('/dashboard/student'),
  mentor: () => api.get('/dashboard/mentor'),
  superMentor,
  admin,
}
