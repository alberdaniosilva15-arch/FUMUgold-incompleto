const CACHE_STATIC = 'fumugold-static-v3.2';
const CACHE_API    = 'fumugold-api-v3.2';

// So assets que existem mesmo em producao.
// /src/main.jsx NAO existe apos npm run build - remover evita falha silenciosa na instalacao PWA.
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/login.html',
  '/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_STATIC && k !== CACHE_API).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // APIs externas - sempre rede (nao cachear respostas de IA/auth)
  if (
    url.hostname.includes('supabase.co')  ||
    url.hostname.includes('groq.com')     ||
    url.hostname.includes('openrouter.ai')||
    url.hostname.includes('googleapis.com')
  ) {
    event.respondWith(networkFirst(request, CACHE_API));
    return;
  }

  // CDN de bibliotecas estaticas - cache primeiro (mudam raramente)
  if (
    url.hostname.includes('cdnjs.cloudflare.com') ||
    url.hostname.includes('fonts.gstatic.com')    ||
    url.hostname.includes('cdn.jsdelivr.net')     ||
    url.hostname.includes('fonts.googleapis.com')
  ) {
    event.respondWith(cacheFirst(request, CACHE_STATIC));
    return;
  }

  // Assets do build Vite (JS/CSS com hash no nome) - cache primeiro
  if (url.pathname.match(/\.(js|css|woff2?|png|ico|svg|webp)$/)) {
    event.respondWith(cacheFirst(request, CACHE_STATIC));
    return;
  }

  // Navegacao HTML - rede primeiro, fallback para login offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(r => { const cl = r.clone(); caches.open(CACHE_STATIC).then(c => c.put(request, cl)); return r; })
        .catch(() => caches.match(request).then(c => c || caches.match('/login.html')))
    );
    return;
  }

  event.respondWith(fetch(request).catch(() => caches.match(request)));
});

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) { const cache = await caches.open(cacheName); cache.put(request, response.clone()); }
    return response;
  } catch {
    return new Response('Offline - conteudo nao disponivel', { status:503, headers:{'Content-Type':'text/plain;charset=utf-8'} });
  }
}

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok && request.method === 'GET') { const cache = await caches.open(cacheName); cache.put(request, response.clone()); }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response(
      JSON.stringify({error:'offline',message:'Sem ligacao - a usar dados em cache'}),
      {status:503,headers:{'Content-Type':'application/json'}}
    );
  }
}

self.addEventListener('sync', (event) => {
  if (event.tag === 'fg-sync-pending') {
    event.waitUntil(
      self.clients.matchAll().then(clients =>
        clients.forEach(c => c.postMessage({type:'FG_SYNC_START'}))
      )
    );
  }
});
