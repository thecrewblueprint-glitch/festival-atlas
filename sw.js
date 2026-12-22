// Bump CACHE_VERSION whenever the precached list below changes.
var CACHE_VERSION = 'atlas-shell-v8';

// Versioned entries must match the ?v= tags the pages request; cache keys
// include the query string. validate:static-app enforces this.
var PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/atlas.css?v=atlas12',
  '/assets/atlas-v3-home.css?v=v3-4',
  '/assets/atlas-job-kb.css?v=kb2',
  '/data/packages/production-branches.js?v=multi2',
  '/data/packages/opportunities-2026.js?v=source20261219',
  '/data/packages/us-employers.js?v=multi1',
  '/data/iatse-us-local-directory.js?v=iatse-dir3',
  '/data/packages/opportunity-taxonomy.js?v=taxonomy2',
  '/data/packages/research-queue-route-updates.js?v=route2',
  '/data/packages/opportunity-rollover-2027.js?v=rollover2',
  '/data/packages/public-cycle-scope.js?v=cycle1',
  '/assets/atlas-core-v2.js?v=multi37',
  '/assets/approx-date-labels.js?v=approx1',
  '/assets/theme-toggle.js?v=theme2',
  '/assets/site-footer.js?v=footer24',
  '/assets/icons.js?v=icons2'
];

var OFFLINE_HTML = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Offline — Production Atlas</title></head><body><main><h1>You are offline</h1><p>This page has not been saved for offline use yet. Reconnect and try again.</p><p><a href="/">Back to Home</a></p></main></body></html>';

self.addEventListener('install', function(evt) {
  evt.waitUntil(
    caches.open(CACHE_VERSION)
      .then(function(cache) {
        return Promise.all(
          PRECACHE.map(function(url) {
            return cache.add(url).catch(function() {});
          })
        );
      })
      .then(function() {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function(evt) {
  evt.waitUntil(
    caches.keys()
      .then(function(keys) {
        return Promise.all(
          keys
            .filter(function(k) {
              return /^atlas-shell-v[0-9]+$/.test(k) && k !== CACHE_VERSION;
            })
            .map(function(k) {
              return caches.delete(k);
            })
        );
      })
      .then(function() {
        return self.clients.claim();
      })
  );
});

// Only read the current Atlas cache; other apps and old versions are not fallbacks.
function atlasMatch(req) {
  return caches.open(CACHE_VERSION).then(function(cache) {
    return cache.match(req);
  }).catch(function() { return undefined; });
}

// Never replace a working offline page with an HTTP error. Wait for the
// cache attempt, but do not turn a successful network fetch into an error.
function atlasStore(req, res) {
  if (!res || res.status !== 200) return Promise.resolve(res);
  var copy = res.clone();
  return caches.open(CACHE_VERSION).then(function(cache) {
    return cache.put(req, copy);
  }).catch(function() {}).then(function() { return res; });
}

self.addEventListener('fetch', function(evt) {
  var req = evt.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || req.destination === 'document') {
    evt.respondWith(
      fetch(req)
        .then(function(res) {
          return atlasStore(req, res);
        })
        .catch(function() {
          return atlasMatch(req).then(function(cached) {
            if (cached) return cached;
            var offline = function() {
              return new Response(OFFLINE_HTML, {
                status: 503,
                headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
              });
            };
            // Only the home route may fall back to the cached shell. Serving
            // index.html for another uncached page would show the wrong page
            // under that URL, so those navigations get the offline notice.
            if (url.pathname === '/' || url.pathname === '/index.html') {
              return atlasMatch('/index.html').then(function(idx) {
                return idx || offline();
              });
            }
            return offline();
          });
        })
    );
    return;
  }

  evt.respondWith(
    atlasMatch(req).then(function(cached) {
      if (cached) return cached;

      return fetch(req).then(function(res) {
        return atlasStore(req, res);
      }).catch(function() {
        return Response.error();
      });
    })
  );
});