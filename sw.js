// KenCon Structure 3D — ดึงจากเว็บก่อนเสมอ (รีเฟรช = เวอร์ชันล่าสุด) · ไม่มีเน็ต = ใช้ตัวที่จำไว้
const C = 'kencon-app';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const nav = r.mode === 'navigate', key = nav ? './index.html' : r;
  e.respondWith(fetch(new Request(nav ? './index.html' : r.url, { cache: 'no-store', credentials: 'same-origin' })).then(res => {
    if (res.ok && !u.pathname.endsWith('version.json')) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)); }
    return res;
  }).catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
