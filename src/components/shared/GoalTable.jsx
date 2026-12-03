import DataTable from '../ui/DataTable'
import { StatusBadge } from '../ui/Basics'
import { GOAL_STATUS, GOAL_CATEGORIES, PRIORITIES } from '../../config/constants'
import { fmtDate } from '../../utils/format'

export default function GoalTable({ goals, showStudent, actions, exportName }) {
  const columns = [
    ...(showStudent ? [{ key: 'student', label: 'Goal Owner', value: (g) => g.student?.name || g.mentor?.name || g.superMentor?.name || g.owner?.name }] : []),
    { key: 'title', label: 'Goal' },
    { key: 'category', label: 'Category' },
    { key: 'priority', label: 'Priority' },
    { key: 'targetDate', label: 'Target', render: (g) => fmtDate(g.targetDate), value: (g) => fmtDate(g.targetDate) },
    { key: 'status', label: 'Status', value: (g) => GOAL_STATUS[g.status] || g.status, render: (g) => <StatusBadge status={g.status} /> },
    ...(actions ? [{ key: 'actions', label: '', render: actions }] : []),
  ]
  const filters = [
    { key: 'status', label: 'Status', options: Object.entries(GOAL_STATUS) },
    { key: 'category', label: 'Categories', options: GOAL_CATEGORIES.map((c) => [c, c]) },
    { key: 'priority', label: 'Priorities', options: PRIORITIES.map((c) => [c, c]) },
  ]
  return <DataTable columns={columns} rows={goals} filters={filters} exportName={exportName} emptyMessage="No goals found" />
}
