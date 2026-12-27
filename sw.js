/* Offline shell: the app opens without signal (and within 2.5 s on a weak signal); data needs a connection. */
const CACHE = 'pc-shell-v2.46.0';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/config.js', 'js/vendor/supabase.js', 'js/i18n.js', 'js/xer.js', 'js/dashlog.js', 'js/finance.js', 'js/api.js', 'js/app.js', 'js/xlsxmedia.js', 'js/hsereport.js', 'js/sublog.js', 'js/rules.js', 'js/dashcalc.js', 'js/dashxlsx.js', 'js/dashpage.js', 'js/registers.js', 'js/deckfill.js', 'js/deckreports.js', 'js/logpdf.js', 'js/backup.js', 'js/scan.js', 'js/model3d.js',
  'fonts/Cairo.ttf', 'img/logo-light.svg', 'img/logo-dark.svg', 'img/chevrons.svg', 'img/icon-192.png', 'img/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'pc-files').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // never cache data calls
  // ask the server for the latest file (no 10-minute browser cache after an upload); on a weak signal the saved copy is used after 2.5 s
  // and the download carries on in the background for the next time; offline the saved copy is used straight away
  const net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; });
  e.respondWith(caches.match(e.request).then(saved => {
    if (!saved) return net;
    const slow = new Promise(ok => setTimeout(() => ok(saved), 2500));
    return Promise.race([net.catch(() => saved), slow]);
  }));
  e.waitUntil(net.catch(() => {}));
});

/* v2.2 – phone notifications */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'MABANI PMCS', {
    body: d.body || '', icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || '#/activity' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL('./?n=1' + (e.notification.data && e.notification.data.url || '#/activity'), self.registration.scope).href;   // ?n=1: open the page at the first new thing (2.10.0)
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.navigate(target).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
