import { useState } from 'react'
import useApi from '../../hooks/useApi'
import reportService from '../../services/reportService'
import { queryKeys } from '../../query/queryClient'
import { Async } from '../ui/States'
import DataTable from '../ui/DataTable'
import { PageHeader } from '../ui/Basics'
import ProgressChart from './Charts'
import { asList, idOf } from '../../utils/format'

const COLUMNS = {
  students: [['name', 'Mentee'], ['ratingType', 'Rating type'], ['average', 'Average rating'], ['count', 'Ratings']],
  mentors: [['name', 'Mentor'], ['ratings', 'Ratings'], ['overall', 'Overall'], ['monitoringConsistency', 'Monitoring'], ['goalReviewConsistency', 'Goal reviews'], ['feedbackQuality', 'Feedback'], ['studentProgressMonitoring', 'Mentee progress'], ['timelyApprovals', 'Timely approvals'], ['studentSupport', 'Mentee support']],
}

/** type: students | mentors */
export default function ReportView({ type, title, actions, embedded }) {
  const [period, setPeriod] = useState('weekly')
  const params = { period }
  const query = useApi(queryKeys.reports[type](params), () => reportService[type](params))
  const rows = dataRows(query.data)
  const columns = [
    ...COLUMNS[type].map(([key, label]) => ({ key, label })),
    ...(actions ? [{ key: 'actions', label: '', render: (r) => actions(r, idOf(type === 'students' ? r.student : r), query.reload) }] : []),
  ]
  const picker = (
    <select aria-label="Period" className="input w-auto" value={period} onChange={(e) => setPeriod(e.target.value)}>
      <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
    </select>
  )
  return (
    <section className="mb-6">
      {embedded
        ? <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{title}</h2>{picker}</div>
        : <PageHeader title={title}>{picker}</PageHeader>}
      <Async query={query}>{() => (
        <div className="space-y-4">
          <ProgressChart title={`${title} — chart`} data={rows.map((r) => ({ ...r, label: r.name }))}
            bars={type === 'students' ? [['average', 'Average rating'], ['count', 'Ratings']] : [['overall', 'Overall'], ['ratings', 'Ratings']]} />
          <DataTable columns={columns} rows={rows} exportName={`${type}-${period}`} />
        </div>
      )}</Async>
    </section>
  )
}

function dataRows(data) {
  return asList(data?.rows)
}
