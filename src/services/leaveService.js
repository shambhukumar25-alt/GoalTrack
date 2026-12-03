import api from './api'

const normalizeReview = (review) => ({
  ...review,
  comment: review.comments || review.rejectionReason,
})

const normalizeLeave = (leave) => {
  const reviews = (leave.reviews || []).map(normalizeReview)
  const latestReview = (role) => [...reviews].reverse().find((review) => review.reviewerRole === role)
  return {
    ...leave,
    type: leave.leaveType,
    details: leave.additionalDetails,
    mentorReview: latestReview('mentor'),
    finalReview: latestReview('superMentor'),
    reviews,
  }
}

export default {
  list: async (params) => (await api.get('/leaves', { params })).map(normalizeLeave),
  apply: (formData) => api.post('/leaves', formData), // multipart/form-data
  cancel: (id) => api.post(`/leaves/${id}/cancel`),
  mentorReview: (id, data) => api.post(`/leaves/${id}/mentor-review`, data),
  finalReview: (id, data) => api.post(`/leaves/${id}/super-mentor-review`, data),
}
