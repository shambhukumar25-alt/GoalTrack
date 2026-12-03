import api from './api'

const normalizeGoal = (response) => {
  const goal = response?.goal || response
  if (!goal) return goal
  const reviews = Array.isArray(goal.reviews) ? goal.reviews : []
  const latestReview = (reviewerRoles) => [...reviews].reverse().find((entry) => reviewerRoles.includes(entry.reviewerRole))
  const review = (entry) => entry && ({ ...entry, comment: entry.comments || entry.comment || entry.rejectionReason })
  const completionReview = review([...reviews].reverse().find((entry) => ['verify_completion', 'reject_completion'].includes(entry.action)))
  const completionVerification = goal.completionVerification ?? (
    completionReview?.action === 'verify_completion' ? 'verified'
      : completionReview?.action === 'reject_completion' ? 'rejected'
        : undefined
  )
  const finalReviewerRoles = goal.ownerRole === 'superMentor' ? ['admin'] : ['superMentor', 'super_mentor', 'super-mentor']
  return {
    ...goal,
    estimatedHours: goal.estimatedTime,
    notes: goal.additionalNotes,
    completionVerification,
    mentorReview: review(latestReview(['mentor'])),
    finalReview: review(latestReview(finalReviewerRoles)),
    completionVerificationComment: completionReview?.comment,
  }
}

const goalPayload = (input) => {
  const withoutOwnerRole = { ...input }
  delete withoutOwnerRole.ownerRole
  const { estimatedHours, estimatedTime, notes, additionalNotes, ...data } = withoutOwnerRole
  const payload = {
    ...data,
    estimatedTime: estimatedTime ?? (estimatedHours == null ? undefined : String(estimatedHours)),
    additionalNotes: additionalNotes ?? notes,
  }
  for (const field of ['estimatedTime', 'priority', 'additionalNotes']) {
    if (payload[field] === '' || payload[field] == null) delete payload[field]
  }
  return payload
}

const reviewPayload = ({ action, comments, comment }) => {
  const reviewComment = comment ?? comments
  return {
    action,
    ...(reviewComment ? { comment: reviewComment } : {}),
  }
}

const goalList = (response) => {
  const goals = Array.isArray(response) ? response : response?.goals || response?.items || response?.results
  if (!Array.isArray(goals)) throw new Error('Unexpected goals response from server')
  return goals.map(normalizeGoal)
}

export default {
  list: async (params) => goalList(await api.get('/goals', { params })),
  adminList: async (params) => goalList(await api.get('/admin/goals', { params })),
  get: async (id) => normalizeGoal(await api.get(`/goals/${id}`)),
  create: async (data) => normalizeGoal(await api.post('/goals', goalPayload(data))),
  update: async (id, data) => normalizeGoal(await api.put(`/goals/${id}`, goalPayload(data))),
  remove: (id) => api.delete(`/goals/${id}`),
  submit: (id) => api.post(`/goals/${id}/submit`),
  start: (id) => api.post(`/goals/${id}/start`),
  complete: (id, data) => api.post(`/goals/${id}/complete`, data),
  mentorReview: (id, data) => api.post(`/goals/${id}/mentor-review`, reviewPayload(data)),
  finalReview: (id, data) => api.post(`/goals/${id}/super-mentor-review`, reviewPayload(data)),
  superMentorReview: (id, data) => api.post(`/goals/${id}/super-mentor-review`, reviewPayload(data)),
  adminReview: (id, data) => api.post(`/admin/goals/${id}/review`, reviewPayload(data)),
}
