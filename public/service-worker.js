const CACHE_NAME = 'goaltrack-static-v1'
const CACHE_PREFIX = 'goaltrack-static-'
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000
const MAX_CACHE_ENTRIES = 100
const CACHED_AT = 'x-goaltrack-cached-at'
const ASSET_SIZE = 'x-goaltrack-asset-size'
const HASHED_ASSET = /^\/assets\/[^/]+-[\w-]{8,}\.(?:js|mjs|css|png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf)$/i

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)))
    await cleanupCache(await caches.open(CACHE_NAME))
    await self.clients.claim()
  })())
})

const cleanupCache = async (cache) => {
  const now = Date.now()
  const entries = []
  for (const request of await cache.keys()) {
    const response = await cache.match(request)
    const cachedAt = Number(response?.headers.get(CACHED_AT))
    if (!cachedAt || now - cachedAt >= CACHE_TTL_MS) {
      await cache.delete(request)
    } else {
      entries.push({ request, cachedAt })
    }
  }
  entries.sort((a, b) => a.cachedAt - b.cachedAt)
  await Promise.all(entries.slice(0, Math.max(0, entries.length - MAX_CACHE_ENTRIES)).map(({ request }) => cache.delete(request)))
}

const isCacheableAsset = (request) => {
  if (request.method !== 'GET') return false
  const url = new URL(request.url)
  return url.origin === self.location.origin && HASHED_ASSET.test(url.pathname)
}

const cacheFirst = async (request) => {
  let cache
  let staleResponse
  try {
    cache = await caches.open(CACHE_NAME)
    const cached = await cache.match(request)
    if (cached) {
      const cachedAt = Number(cached.headers.get(CACHED_AT))
      if (cachedAt && Date.now() - cachedAt < CACHE_TTL_MS) return cached
      staleResponse = cached
    }
  } catch (error) {
    console.warn('Static asset cache read failed; using the network.', error)
  }

  try {
    const response = await fetch(request)
    if (response.ok && response.type === 'basic') {
      try {
        cache ||= await caches.open(CACHE_NAME)
        const headers = new Headers(response.headers)
        headers.set(CACHED_AT, String(Date.now()))
        const contentLength = response.headers.get('content-length')
        if (contentLength) headers.set(ASSET_SIZE, contentLength)
        const storedResponse = new Response(response.clone().body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        })
        await cache.put(request, storedResponse)
        await cleanupCache(cache)
      } catch (error) {
        console.warn('Static asset cache write failed; serving the network response.', error)
      }
    }
    return response
  } catch (error) {
    if (staleResponse) return staleResponse
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  if (!isCacheableAsset(event.request)) return
  event.respondWith(cacheFirst(event.request))
})
