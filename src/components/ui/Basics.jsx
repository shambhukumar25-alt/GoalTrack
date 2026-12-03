import { Star } from 'lucide-react'
import { GOAL_STATUS, LEAVE_STATUS, ATTENDANCE_STATUS } from '../../config/constants'

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)

export const StatCard = ({ label, value, icon: Icon }) => (
  <div className="card flex items-center justify-between">
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value ?? '—'}</p>
    </div>
    {Icon && <Icon className="text-gold" />}
  </div>
)

const tone = (s = '') =>
  /rejected|absent|inactive/.test(s) ? 'bg-red-500/15 text-red-300'
    : /pending|changes|half/.test(s) ? 'bg-amber-500/15 text-amber-300'
    : /approved|completed|present|^active/.test(s) ? 'bg-emerald-500/15 text-emerald-300'
    : /progress|leave/.test(s) ? 'bg-sky-500/15 text-sky-300'
    : 'bg-white/10 text-muted'

export const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone(status)}`}>
    {GOAL_STATUS[status] || LEAVE_STATUS[status] || ATTENDANCE_STATUS[status] || status || '—'}
  </span>
)

export const Rating = ({ value, onChange }) => (
  <span className="inline-flex gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => {
      const star = <Star size={onChange ? 26 : 15} className={n <= Math.round(value || 0) ? 'fill-gold text-gold' : 'text-line'} />
      return onChange
        ? <button type="button" key={n} aria-label={`${n} star`} className="cursor-pointer" onClick={() => onChange(n)}>{star}</button>
        : <span key={n}>{star}</span>
    })}
  </span>
)

export const Details = ({ items }) => (
  <dl className="grid gap-4 sm:grid-cols-2">
    {items.map(([k, v]) => (
      <div key={k}>
        <dt className="text-xs text-muted">{k}</dt>
        <dd className="mt-0.5 text-sm break-words whitespace-pre-wrap">{v || '—'}</dd>
      </div>
    ))}
  </dl>
)
