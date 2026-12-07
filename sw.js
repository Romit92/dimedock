/* Dime Dock service worker: offline shell + Android share target receiver */
const CACHE = 'dimedock-v5';
const SHELL = ['.', 'index.html', 'styles.css', 'app.js', 'db.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function idbOpen() {
  return new Promise((res, rej) => {
    const req = indexedDB.open('kharcha-db', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('tx')) db.createObjectStore('tx', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv', { keyPath: 'k' });
      if (!db.objectStoreNames.contains('loans')) db.createObjectStore('loans', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('shareInbox')) db.createObjectStore('shareInbox', { keyPath: 'id', autoIncrement: true });
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Android share target: POST multipart from the system share sheet
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData();
        const item = {
          title: String(fd.get('title') || ''),
          text: String(fd.get('text') || ''),
          url: String(fd.get('url') || ''),
          ts: Date.now(),
        };
        const files = fd.getAll('image');
        if (files && files.length && files[0] && files[0].size) {
          item.hasImage = true;
          item.blob = files[0];
        }
        const db = await idbOpen();
        await new Promise((res, rej) => {
          const tx = db.transaction('shareInbox', 'readwrite');
          tx.objectStore('shareInbox').put(item);
          tx.oncomplete = res; tx.onerror = () => rej(tx.error);
        });
      } catch (err) { /* fall through to share screen anyway */ }
      return Response.redirect('./#/share', 303);
    })());
    return;
  }

  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((resp) => {
      if (resp.ok && url.origin === location.origin) {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return resp;
    }).catch(() => caches.match('index.html')))
  );
});
