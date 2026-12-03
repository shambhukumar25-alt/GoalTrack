import DataTable from '../ui/DataTable'
import { Rating } from '../ui/Basics'
import { ROLE_LABELS } from '../../config/constants'
import { fmtDate } from '../../utils/format'

export default function RatingTable({ ratings, showUser }) {
  return (
    <DataTable rows={ratings} emptyMessage="No ratings yet"
      filters={[{ key: 'raterRole', label: 'Rating types', options: [['student', 'Self'], ['mentor', 'Mentor'], ['super_mentor', 'Super Mentor']] }]}
      columns={[
        ...(showUser ? [{ key: 'ratee', label: 'Rated User', value: (r) => r.ratee?.name }] : []),
        { key: 'raterRole', label: 'By', value: (r) => (r.raterRole === 'student' ? 'Self' : ROLE_LABELS[r.raterRole]) },
        { key: 'score', label: 'Score', render: (r) => <Rating value={r.score} /> },
        { key: 'goal', label: 'Goal', value: (r) => r.goal?.title },
        { key: 'comment', label: 'Comment' },
        { key: 'createdAt', label: 'Date', value: (r) => fmtDate(r.createdAt) },
      ]} />
  )
}
