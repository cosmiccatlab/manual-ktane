const C = 'ktane-v11';
const PRE = ['./', 'index.html', 'app.html', '241.html', '622.html', 'en.html', 'privacidade.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png', 'og.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// páginas: abre na hora pelo que já está guardado e atualiza por trás (funciona sem internet)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/'))) {
    const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(u.pathname.endsWith('/') ? './' : u.pathname.split('/').pop(), cp)); } return r; });
    e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => { if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net.catch(() => caches.match('app.html').then(r => r || caches.match('./'))); }));
    return;
  }
  if (u.pathname.endsWith('.pdf') || u.pathname.endsWith('.apk') || u.pathname.endsWith('.aab')) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return res; })));
});
