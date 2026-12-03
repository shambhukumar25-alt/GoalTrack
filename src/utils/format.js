export const idOf = (x) => x?._id || x?.id || x
export const asList = (d) => (Array.isArray(d) ? d : d?.items || d?.results || [])
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')
export const today = () => new Date().toLocaleDateString('en-CA') // local YYYY-MM-DD
export const isSameDay = (d) => !!d && new Date(d).toLocaleDateString('en-CA') === today()
export const daysBetween = (a, b) => (a && b && b >= a ? Math.round((new Date(b) - new Date(a)) / 86400000) + 1 : 0)
export const nameOf = (u) => u?.name || '—'
