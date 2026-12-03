import { useCallback, useEffect, useState } from 'react'
import { Activity, Clock3, Database, HardDrive, RefreshCw, ShieldCheck, Zap } from 'lucide-react'
import { PageHeader } from '../../components/ui/Basics'
import { collectCacheDiagnostics, STATIC_CACHE_TTL_MS } from '../../services/cacheDiagnostics'

const formatMs = (value) => (Number.isFinite(value) ? `${Math.round(value)} ms` : 'Unavailable')
const formatPercent = (value) => (Number.isFinite(value) ? `${Math.round(value * 100)}%` : 'Unavailable')
const formatBytes = (value) => {
  if (!Number.isFinite(value)) return 'Unavailable'
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / (1024 * 1024)).toFixed(2)} MB`
}

function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <div className="card flex min-h-28 items-start justify-between gap-3">
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
      </div>
      <Icon className="shrink-0 text-gold" size={20} />
    </div>
  )
}

export default function CachePerformance() {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setSnapshot(await collectCacheDiagnostics())
    } catch (reason) {
      setError(reason.message || 'Unable to read browser cache metrics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const assets = snapshot?.assets
  const cacheStorage = snapshot?.cacheStorage
  const storage = snapshot?.storage
  const score = Number.isFinite(assets?.hitRatio) ? `${(assets.hitRatio * 10).toFixed(1)}/10` : 'Unavailable'
  const cacheStorageSize = !cacheStorage?.available
    ? 'Unavailable'
    : cacheStorage.unknownSize
      ? cacheStorage.bytes > 0 ? `At least ${formatBytes(cacheStorage.bytes)}` : 'Unavailable'
      : formatBytes(cacheStorage.bytes)
  const expiration = !cacheStorage?.available
    ? 'Unavailable'
    : cacheStorage.entries
      ? `${cacheStorage.fresh} fresh · ${cacheStorage.expired} expired`
      : 'No cached assets yet'

  return (
    <>
      <PageHeader title="Frontend Cache Performance" subtitle="Live browser measurements for this tab and origin">
        <button className="btn-ghost" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </PageHeader>

      {error && <div role="alert" className="card mb-4 border border-red-500/40 text-sm text-red-300">{error}</div>}
      {loading && !snapshot && <div className="card text-sm text-muted">Reading browser cache metrics…</div>}
      {snapshot && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Cache Hit Ratio" value={formatPercent(assets.hitRatio)} detail={`${assets.hits} confirmed cache hits`} icon={Zap} />
            <MetricCard label="Cache Miss Ratio" value={formatPercent(assets.missRatio)} detail={`${assets.misses} full misses · ${assets.revalidated} revalidated`} icon={Activity} />
            <MetricCard label="Cache Performance Score" value={score} detail="Based on confirmed hit ratio only" icon={ShieldCheck} />
            <MetricCard
              label="Cached Static Assets"
              value={cacheStorage.available ? cacheStorage.entries : 'Unavailable'}
              detail={`${cacheStorageSize}${cacheStorage.unknownSize ? ` · ${cacheStorage.unknownSize} size(s) unavailable` : ''}`}
              icon={HardDrive}
            />
            <MetricCard label="Cached API Records" value="0" detail="Authenticated API data is intentionally not persisted" icon={Database} />
            <MetricCard
              label="IndexedDB Usage"
              value={formatBytes(storage.indexedDbBytes)}
              detail={storage.indexedDbCount === 0 ? 'No IndexedDB databases detected' : `${storage.indexedDbCount ?? 'Unknown'} database(s); record count unavailable`}
              icon={Database}
            />
            <MetricCard
              label="API Cache Response"
              value="Not cached"
              detail={snapshot.api.averageMs == null
                ? `${snapshot.api.count} observed · authenticated API data is excluded`
                : `${snapshot.api.count} observed · average network response ${formatMs(snapshot.api.averageMs)}`}
              icon={Clock3}
            />
            <MetricCard
              label="Average Static Cache Response"
              value={formatMs(assets.averageHitMs)}
              detail="Direct browser / Cache Storage hits only"
              icon={Activity}
            />
            <MetricCard label="First Observed Load" value={formatMs(snapshot.navigation.firstLoadMs)} detail="This tab's first recorded navigation" icon={Clock3} />
            <MetricCard label="Repeat Load" value={formatMs(snapshot.navigation.repeatLoadMs)} detail={`Latest full reload · ${snapshot.navigation.type}`} icon={RefreshCw} />
          </div>

          <div className="mb-4 grid gap-3 lg:grid-cols-2">
            <section className="card">
              <h2 className="mb-3 font-semibold">Cache Expiration</h2>
              <p className="text-lg font-semibold">{expiration}</p>
              <p className="mt-1 text-sm text-muted">
                Static asset TTL: {Math.round(STATIC_CACHE_TTL_MS / (24 * 60 * 60 * 1000))} days.
                {cacheStorage?.unknownExpiry ? ` ${cacheStorage.unknownExpiry} expiration date(s) unavailable.` : ''}
              </p>
              <p className="mt-2 text-xs text-muted">
                HTTP browser-cache expiry is not exposed to page JavaScript. This status covers only GoalTrack's Cache Storage entries.
              </p>
            </section>
            <section className="card">
              <h2 className="mb-3 font-semibold">Storage and Safety</h2>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted">Cache Storage size</dt><dd>{cacheStorageSize}</dd></div>
                <div><dt className="text-muted">IndexedDB records</dt><dd>{storage.indexedDbCount === 0 ? '0' : 'Unavailable'}</dd></div>
                <div><dt className="text-muted">localStorage</dt><dd>{storage.localStorage.items ?? 'Unavailable'} items · {formatBytes(storage.localStorage.bytes)}</dd></div>
                <div><dt className="text-muted">sessionStorage</dt><dd>{storage.sessionStorage.items ?? 'Unavailable'} items · {formatBytes(storage.sessionStorage.bytes)}</dd></div>
                <div><dt className="text-muted">Origin storage estimate</dt><dd>{formatBytes(storage.originUsageBytes)} / {formatBytes(storage.originQuotaBytes)}</dd></div>
                <div><dt className="text-muted">Service worker</dt><dd>{snapshot.serviceWorkerActive ? 'Active' : import.meta.env.PROD ? 'Registered or not controlling yet' : 'Production only'}</dd></div>
              </dl>
              <p className="mt-3 text-xs text-muted">
                Authenticated goals, assignments, profiles, ratings, leave, and reports are not persisted in browser caches. API timing is observational only.
              </p>
            </section>
          </div>

          <section className="card mb-4">
            <h2 className="mb-3 font-semibold">Observed Static Asset Requests</h2>
            <p className="mb-3 text-xs text-muted">
              Revalidated requests contact the network and are shown separately. Cross-origin assets and entries without Resource Timing size data are not included in hit/miss ratios.
            </p>
            {!assets.assets.length ? (
              <p className="text-sm text-muted">No measurable static assets have loaded in this document.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-muted">
                    <tr>
                      <th className="px-3 py-2">Asset</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Cache status</th>
                      <th className="px-3 py-2">Response time</th>
                      <th className="px-3 py-2">Transferred</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assets.assets.map((asset, index) => (
                      <tr key={`${asset.path}-${index}`} className="border-t border-line">
                        <td className="max-w-72 truncate px-3 py-2 font-mono text-xs" title={asset.path}>{asset.path}</td>
                        <td className="px-3 py-2">{asset.kind}</td>
                        <td className="px-3 py-2">{asset.status}</td>
                        <td className="px-3 py-2">{formatMs(asset.durationMs)}</td>
                        <td className="px-3 py-2">{formatBytes(asset.transferSize)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="mb-3 font-semibold">Cache Results by Asset Type</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr><th className="px-3 py-2">Type</th><th className="px-3 py-2">Observed</th><th className="px-3 py-2">Hits</th><th className="px-3 py-2">Misses</th><th className="px-3 py-2">Revalidated</th></tr>
                </thead>
                <tbody>
                  {assets.byKind.map((item) => (
                    <tr key={item.kind} className="border-t border-line">
                      <td className="px-3 py-2">{item.kind}</td><td className="px-3 py-2">{item.total}</td>
                      <td className="px-3 py-2">{item.hits}</td><td className="px-3 py-2">{item.misses}</td><td className="px-3 py-2">{item.revalidated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="mt-3 text-right text-xs text-muted">
            Measured {new Date(snapshot.measuredAt).toLocaleTimeString()} · navigation timing is stored in this tab's sessionStorage only.
          </p>
        </>
      )}
    </>
  )
}
