// Service worker: la tienda se abre y navega sin internet.
// Catálogo público: red primero, y si no hay conexión, lo último guardado.
// Datos personales (login, pedidos, perfil) nunca se guardan en caché.
const SHELL_CACHE = 'calzado-shell-v1';
const DATA_CACHE = 'calzado-data-v1';
const IMG_CACHE = 'calzado-img-v1';
const KEEP = [SHELL_CACHE, DATA_CACHE, IMG_CACHE];
const PUBLIC_API = /^\/api\/(products|categories|brands|promotions\/activas)/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(['/', '/index.html', '/manifest.webmanifest', '/icon.svg'])));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !KEEP.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const save = (cacheName, req, res) => {
  if (res && (res.ok || res.type === 'opaque')) {
    caches.open(cacheName).then(c => c.put(req, res.clone()));
  }
  return res;
};

const networkFirst = (req, cacheName) =>
  fetch(req).then(res => save(cacheName, req, res)).catch(() => caches.match(req));

const cacheFirst = (req, cacheName) =>
  caches.match(req).then(hit => hit || fetch(req).then(res => save(cacheName, req, res)));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pantallas: red primero; sin conexión, la última versión visitada
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => save(SHELL_CACHE, req, res))
        .catch(() => caches.match(req).then(r => r || caches.match('/index.html')))
    );
    return;
  }

  // Catálogo público (API)
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    if (PUBLIC_API.test(url.pathname)) {
      e.respondWith(networkFirst(req, DATA_CACHE).then(res => res || new Response(
        JSON.stringify({ error: 'Sin conexión' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      )));
    }
    return;
  }

  // Código compilado (nombres con hash, no cambian)
  if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    e.respondWith(cacheFirst(req, SHELL_CACHE));
    return;
  }

  // Fotos de calzado
  if (req.destination === 'image') {
    e.respondWith(cacheFirst(req, IMG_CACHE));
    return;
  }

  // Tipografías de Google
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(cacheFirst(req, SHELL_CACHE));
  }
});
