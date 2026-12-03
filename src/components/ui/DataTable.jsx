import { useState } from 'react'
import { Search, Download } from 'lucide-react'
import { Empty } from './States'

const PAGE_SIZE = 10

/**
 * columns: [{ key, label, render?(row), value?(row) }]
 * filters: [{ key, label, options: [[value,label]], value?(row) }]
 */
export default function DataTable({ columns, rows = [], filters = [], searchable = true, exportName, emptyMessage }) {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState({})
  const [page, setPage] = useState(1)

  const valueOf = (col, row) => (col.value ? col.value(row) : row[col.key])
  const filtered = rows.filter((row) => {
    const matchesText = !q || columns.some((c) => String(valueOf(c, row) ?? '').toLowerCase().includes(q.toLowerCase()))
    return matchesText && filters.every((f) => !selected[f.key] || String(f.value ? f.value(row) : row[f.key]) === selected[f.key])
  })
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const exportCsv = () => {
    const cols = columns.filter((c) => c.label)
    const cell = (v) => {
      const s = String(v ?? '')
      return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"` // CSV formula injection se bachav
    }
    const csv = [cols.map((c) => cell(c.label)), ...filtered.map((r) => cols.map((c) => cell(valueOf(c, r))))].map((l) => l.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `${exportName}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="card p-0">
      {(searchable || filters.length > 0 || exportName) && (
        <div className="flex flex-wrap gap-2 border-b border-line p-3">
          {searchable && (
            <label className="relative min-w-48 flex-1">
              <Search size={15} className="absolute top-2.5 left-3 text-muted" />
              <input className="input pl-9" placeholder="Search…" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
            </label>
          )}
          {filters.map((f) => (
            <select key={f.key} aria-label={f.label} className="input w-auto" value={selected[f.key] || ''} onChange={(e) => { setSelected({ ...selected, [f.key]: e.target.value }); setPage(1) }}>
              <option value="">All {f.label}</option>
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}
          {exportName && <button className="btn-ghost" disabled={!filtered.length} onClick={exportCsv}><Download size={15} /> CSV</button>}
        </div>
      )}
      {!visible.length ? <Empty message={emptyMessage} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3 font-medium whitespace-nowrap">{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {visible.map((row, i) => (
                <tr key={row._id || row.id || i} className="border-t border-line hover:bg-panel2">
                  {columns.map((c) => <td key={c.key} className="px-4 py-3">{c.render ? c.render(row) : valueOf(c, row) ?? '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
        <span>{filtered.length} records · Page {current}/{pages}</span>
        <div className="flex gap-2">
          <button className="btn-ghost py-1" disabled={current <= 1} onClick={() => setPage(current - 1)}>Prev</button>
          <button className="btn-ghost py-1" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>
    </div>
  )
}
