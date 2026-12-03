export const STATIC_CACHE_NAME = 'goaltrack-static-v1'
export const STATIC_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000

const NAVIGATION_KEY = 'goaltrack-cache-dashboard-navigation-v1'
const ASSET_PATTERN = /\.(?:js|mjs|jsx|ts|tsx|css|png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf)$/i

const approxStorageBytes = (storage) => {
  try {
    let bytes = 0
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index)
      bytes += ((key?.length || 0) + (storage.getItem(key)?.length || 0)) * 2
    }
    return { items: storage.length, bytes }
  } catch (error) {
    return { items: null, bytes: null, error: error.message }
  }
}

const measureWebStorage = (name) => {
  try {
    return approxStorageBytes(window[name])
  } catch (error) {
    return { items: null, bytes: null, error: error.message }
  }
}

const navigationMetrics = () => {
  const entry = performance.getEntriesByType('navigation')[0]
  if (!entry) return { firstLoadMs: null, repeatLoadMs: null, currentLoadMs: null, type: 'unavailable' }

  const currentLoadMs = Math.round(entry.loadEventEnd || entry.duration)
  let saved
  let storageAvailable = true
  try {
    saved = JSON.parse(sessionStorage.getItem(NAVIGATION_KEY) || 'null')
  } catch {
    storageAvailable = false
  }

  const sameDocument = saved?.timeOrigin === performance.timeOrigin
  const firstLoadMs = sameDocument
    ? saved.firstLoadMs
    : saved?.firstLoadMs ?? saved?.currentLoadMs ?? currentLoadMs
  const repeatLoadMs = sameDocument
    ? saved.repeatLoadMs
    : saved ? currentLoadMs : null

  try {
    sessionStorage.setItem(NAVIGATION_KEY, JSON.stringify({
      timeOrigin: performance.timeOrigin,
      firstLoadMs,
      repeatLoadMs,
      currentLoadMs,
    }))
  } catch {
    storageAvailable = false
  }

  return { firstLoadMs, repeatLoadMs, currentLoadMs, type: entry.type, storageAvailable }
}

const assetKind = (path) => {
  if (/\.(?:js|mjs|jsx|ts|tsx)$/i.test(path) || path === '/@react-refresh' || path.startsWith('/@vite/')) return 'JavaScript'
  if (/\.css$/i.test(path)) return 'CSS'
  if (/\.(?:png|jpe?g|gif|webp|svg|ico|avif)$/i.test(path)) return 'Image'
  if (/\.(?:woff2?|ttf|otf)$/i.test(path)) return 'Font'
  return null
}

const measureAssets = () => {
  const assets = performance.getEntriesByType('resource').flatMap((entry) => {
    let url
    try {
      url = new URL(entry.name)
    } catch {
      return []
    }
    if (url.origin !== location.origin) return []
    const kind = assetKind(url.pathname)
    if (!kind) return []

    const hit = entry.deliveryType === 'cache' || (entry.transferSize === 0 && entry.decodedBodySize > 0)
    const revalidated = !hit && entry.transferSize > 0 && entry.encodedBodySize === 0
    const miss = !hit && !revalidated && entry.transferSize > 0 && entry.encodedBodySize > 0
    return [{
      path: url.pathname,
      kind,
      durationMs: entry.duration,
      transferSize: entry.transferSize,
      decodedBodySize: entry.decodedBodySize,
      status: hit ? 'Cache hit' : revalidated ? 'Revalidated / likely cached body' : miss ? 'Network miss' : 'Unavailable',
      hit,
      miss,
      revalidated,
    }]
  })

  const hits = assets.filter((asset) => asset.hit).length
  const misses = assets.filter((asset) => asset.miss).length
  const revalidated = assets.filter((asset) => asset.revalidated).length
  const measurable = hits + misses + revalidated
  const cacheHits = assets.filter((asset) => asset.hit)

  return {
    assets,
    hits,
    misses,
    revalidated,
    unknown: assets.length - measurable,
    hitRatio: measurable ? hits / measurable : null,
    missRatio: measurable ? (misses + revalidated) / measurable : null,
    averageHitMs: cacheHits.length
      ? cacheHits.reduce((total, asset) => total + asset.durationMs, 0) / cacheHits.length
      : null,
    byKind: ['JavaScript', 'CSS', 'Image', 'Font'].map((kind) => ({
      kind,
      total: assets.filter((asset) => asset.kind === kind).length,
      hits: assets.filter((asset) => asset.kind === kind && asset.hit).length,
      misses: assets.filter((asset) => asset.kind === kind && asset.miss).length,
      revalidated: assets.filter((asset) => asset.kind === kind && asset.revalidated).length,
    })),
  }
}

const measureApiRequests = () => {
  const apiBase = import.meta.env.VITE_API_BASE_URL
  if (!apiBase) return { count: 0, averageMs: null }

  let apiUrl
  try {
    apiUrl = new URL(apiBase, location.origin)
  } catch {
    return { count: 0, averageMs: null }
  }
  const prefix = apiUrl.pathname.replace(/\/$/, '')
  const requests = performance.getEntriesByType('resource').filter((entry) => {
    try {
      const url = new URL(entry.name)
      return url.origin === apiUrl.origin && (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`))
    } catch {
      return false
    }
  })

  return {
    count: requests.length,
    averageMs: requests.length ? requests.reduce((sum, entry) => sum + entry.duration, 0) / requests.length : null,
  }
}

const measureCacheStorage = async () => {
  if (!('caches' in globalThis)) return { available: false, entries: 0, bytes: null, fresh: 0, expired: 0, unknown: 0 }

  try {
    const names = await caches.keys()
    const appCaches = names.filter((name) => name.startsWith('goaltrack-static-'))
    const result = { available: true, entries: 0, bytes: 0, fresh: 0, expired: 0, unknownSize: 0, unknownExpiry: 0 }
    const now = Date.now()

    for (const name of appCaches) {
      const cache = await caches.open(name)
      const requests = await cache.keys()
      for (const request of requests) {
        const url = new URL(request.url)
        if (url.origin !== location.origin || !url.pathname.startsWith('/assets/') || !ASSET_PATTERN.test(url.pathname)) continue
        const response = await cache.match(request)
        if (!response) continue
        result.entries += 1
        const rawSize = response.headers.get('x-goaltrack-asset-size') || response.headers.get('content-length')
        const size = rawSize == null ? NaN : Number(rawSize)
        if (Number.isFinite(size) && size >= 0) result.bytes += size
        else result.unknownSize += 1

        const cachedAt = Number(response.headers.get('x-goaltrack-cached-at'))
        if (!Number.isFinite(cachedAt) || cachedAt <= 0) result.unknownExpiry += 1
        else if (now - cachedAt < STATIC_CACHE_TTL_MS) result.fresh += 1
        else result.expired += 1
      }
    }
    return result
  } catch (error) {
    return { available: false, entries: 0, bytes: null, fresh: 0, expired: 0, unknownSize: 0, unknownExpiry: 0, error: error.message }
  }
}

const measureOriginStorage = async () => {
  let estimate = null
  let indexedDbCount = null
  let indexedDbBytes = null

  try {
    estimate = await navigator.storage?.estimate?.()
  } catch (error) {
    estimate = { error: error.message }
  }
  try {
    const databases = await indexedDB.databases?.()
    if (Array.isArray(databases)) {
      indexedDbCount = databases.length
      if (typeof estimate?.usageDetails?.indexedDB === 'number') indexedDbBytes = estimate.usageDetails.indexedDB
      else if (!databases.length) indexedDbBytes = 0
    }
  } catch {
    indexedDbCount = null
  }

  return {
    indexedDbCount,
    indexedDbBytes,
    originUsageBytes: typeof estimate?.usage === 'number' ? estimate.usage : null,
    originQuotaBytes: typeof estimate?.quota === 'number' ? estimate.quota : null,
    localStorage: measureWebStorage('localStorage'),
    sessionStorage: measureWebStorage('sessionStorage'),
  }
}

export async function collectCacheDiagnostics() {
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))
  }
  const [cacheStorage, storage] = await Promise.all([
    measureCacheStorage(),
    measureOriginStorage(),
  ])
  return {
    measuredAt: new Date().toISOString(),
    navigation: navigationMetrics(),
    assets: measureAssets(),
    api: measureApiRequests(),
    cacheStorage,
    storage,
    serviceWorkerSupported: 'serviceWorker' in navigator,
    serviceWorkerActive: Boolean(navigator.serviceWorker?.controller),
  }
}
