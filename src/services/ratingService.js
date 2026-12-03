import api from './api'

const normalizeRating = (rating) => ({
  ...rating,
  ratee: rating.student,
  raterRole: rating.ratingType === 'student_self' ? 'student' : rating.ratingType,
  score: rating.rating,
  comment: rating.feedback,
  createdAt: rating.date,
})

const normalizeMentorRating = (rating) => ({
  ...rating,
  ratee: rating.mentor,
  raterRole: 'super_mentor',
  score: rating.overallRating,
  comment: rating.feedback,
  createdAt: rating.date,
})

export default {
  list: async (params = {}) => {
    const { userId, rateeRole, ...query } = params
    if (userId) query.studentId = userId
    if (rateeRole) query.ratingType = rateeRole === 'student' ? 'student_self' : rateeRole
    return (await api.get('/ratings', { params: query })).map(normalizeRating)
  },
  listMentorRatings: async (params) =>
    (await api.get('/mentor-ratings', { params })).map(normalizeMentorRating),
  rate: ({ userId, studentId, ratingType = 'super_mentor', score, rating, comment, feedback, date }) =>
    api.post('/ratings', {
      studentId: studentId || userId,
      ratingType,
      rating: rating ?? score,
      feedback: feedback ?? comment,
      date,
    }),
  rateMentor: ({ mentorId, userId, ...data }) =>
    api.post('/mentor-ratings', { mentorId: mentorId || userId, ...data }),
}
