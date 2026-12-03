import { Loader2, Inbox, AlertTriangle } from 'lucide-react'

export const Loading = () => (
  <div className="flex items-center justify-center gap-2 p-10 text-muted"><Loader2 className="animate-spin" size={20} /> Loading…</div>
)
export const Empty = ({ message = 'No data available yet' }) => (
  <div className="flex flex-col items-center gap-2 p-10 text-muted"><Inbox size={28} /><p className="text-sm">{message}</p></div>
)
export const ErrorState = ({ error, onRetry }) => (
  <div className="card flex flex-col items-center gap-3 text-center">
    <AlertTriangle className="text-red-400" />
    <p className="text-sm">{error?.message || 'Something went wrong'}</p>
    {onRetry && <button className="btn-ghost" onClick={onRetry}>Retry</button>}
  </div>
)
/** Loading and error wrapper for useApi results. */
export function Async({ query, children }) {
  if (query.loading && !query.data) return <Loading />
  if (query.error && !query.data) return <ErrorState error={query.error} onRetry={query.reload} />
  return (
    <>
      {query.error && <ErrorState error={query.error} onRetry={query.reload} />}
      {children(query.data)}
    </>
  )
}
