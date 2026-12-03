import { Details, Rating } from '../ui/Basics'
import { Empty } from '../ui/States'
import { fmtDate } from '../../utils/format'

export default function ReflectionList({ reflections }) {
  if (!reflections.length) return <div className="card"><Empty message="No reflections found" /></div>
  return (
    <div className="space-y-3">
      {reflections.map((r, i) => (
        <details key={r._id || r.id || i} className="card">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-medium">
            <span>{r.student?.name ? `${r.student.name} · ` : ''}{fmtDate(r.date || r.createdAt)}</span>
            <Rating value={r.selfRating} />
          </summary>
          <div className="mt-4">
            <Details items={[['Learned', r.learned], ['Completed', r.completed], ['Difficulties', r.difficulties], ['Improve', r.improve], ['Tomorrow', r.tomorrow]]} />
          </div>
        </details>
      ))}
    </div>
  )
}
