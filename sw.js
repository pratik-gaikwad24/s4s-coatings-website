/* ============================================================
   S4S COATINGS — SERVICE WORKER (sw.js)
   PWA offline support, caching strategy, background sync
   Cache-first for assets, network-first for pages
   ============================================================ */

'use strict';

const CACHE_NAME    = 's4s-coatings-v1.0.0';
const OFFLINE_PAGE  = '/offline.html';

/* Assets to pre-cache on install */
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/assets/css/main.css',
  '/assets/css/variables.css',
  '/assets/css/base.css',
  '/assets/css/animations.css',
  '/assets/css/components.css',
  '/assets/css/responsive.css',
  '/assets/js/main.js',
  '/assets/js/utils.js',
  '/assets/js/slider.js',
  '/assets/js/form.js',
  '/assets/js/gallery.js',
  '/assets/js/sw-register.js',
  '/assets/icons/favicon.ico',
  '/assets/icons/icon-192x192-0.png',
  '/assets/icons/icon-512x512-0.png',
  '/assets/images/logo.webp',
  '/assets/images/logo2.webp',
  'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap',
];

/* ── INSTALL: Pre-cache all static assets ── */
self.addEventListener('install', event => {
  console.log('[SW] Installing v1.0.0…');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Pre-caching assets');
        /* Cache gracefully — skip individual failures */
        return Promise.allSettled(
          PRECACHE_URLS.map(url =>
            cache.add(url).catch(err => console.warn('[SW] Failed to cache:', url, err))
          )
        );
      })
      .then(() => {
        console.log('[SW] Install complete');
        /* Skip waiting so new SW activates immediately */
        return self.skipWaiting();
      })
  );
});

/* ── ACTIVATE: Clean old caches ── */
self.addEventListener('activate', event => {
  console.log('[SW] Activating…');

  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(name => name !== CACHE_NAME)
            .map(name => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Activated — claiming clients');
        return self.clients.claim();
      })
  );
});

/* ── FETCH: Caching strategies ── */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  /* Skip non-GET and chrome-extension requests */
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;

  /* Strategy 1: Cache-first for static assets */
  if (_isStaticAsset(url)) {
    event.respondWith(_cacheFirst(request));
    return;
  }

  /* Strategy 2: Network-first for Google Fonts */
  if (url.hostname.includes('fonts.gstatic.com') || url.hostname.includes('fonts.googleapis.com')) {
    event.respondWith(_networkFirst(request, { timeout: 3000 }));
    return;
  }

  /* Strategy 3: Network-first for HTML pages */
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(_networkFirstWithOfflineFallback(request));
    return;
  }

  /* Strategy 4: Network-first for everything else */
  event.respondWith(_networkFirst(request));
});

/* ── Caching Strategy Implementations ── */

/**
 * Cache-first: return from cache, fallback to network
 */
async function _cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    console.warn('[SW] Cache-first failed:', request.url);
    return new Response('Asset unavailable offline', { status: 503 });
  }
}

/**
 * Network-first: try network, fallback to cache
 */
async function _networkFirst(request, options = {}) {
  const { timeout = 5000 } = options;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(request, { signal: controller.signal });
    clearTimeout(timer);

    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response('Offline', { status: 503 });
  }
}

/**
 * Network-first for HTML with offline page fallback
 */
async function _networkFirstWithOfflineFallback(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    /* Try cached version first */
    const cached = await caches.match(request);
    if (cached) return cached;

    /* Fallback to offline page */
    const offlinePage = await caches.match(OFFLINE_PAGE);
    return offlinePage || new Response(
      `<!DOCTYPE html>
      <html><head><title>Offline — S4S Coatings</title></head>
      <body style="font-family:sans-serif;text-align:center;padding:60px 20px;">
        <h1 style="color:#E87722">S4S Coatings</h1>
        <p>You are currently offline. Please check your internet connection.</p>
        <p><a href="tel:+919921103277" style="color:#E87722">&#128222; Call us: +91 9921103277</a></p>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html' } }
    );
  }
}

/* ── Helpers ── */

function _isStaticAsset(url) {
  const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.woff', '.woff2', '.ttf'];
  return staticExtensions.some(ext => url.pathname.endsWith(ext));
}

/* ── Background Sync (future use) ── */
self.addEventListener('sync', event => {
  if (event.tag === 'form-submission') {
    event.waitUntil(_syncFormSubmissions());
  }
});

async function _syncFormSubmissions() {
  /* TODO: Retrieve queued form submissions from IndexedDB and retry */
  console.log('[SW] Background sync: form-submission');
}

/* ── Push Notifications (future use) ── */
self.addEventListener('push', event => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || 'New update from S4S Coatings',
    icon: '/assets/icons/icon-192x192-0.png',
    badge: '/assets/icons/icon-192x192-0.png',
    tag: 's4s-notification',
    renotify: true,
    data: { url: data.url || '/' },
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'S4S Coatings', options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});

console.log('[SW] Service worker loaded — S4S Coatings v1.0.0');
