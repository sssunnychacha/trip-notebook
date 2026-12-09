// 저장해 둔 것을 바로 보여 주고(빠르고 로밍 데이터 아낌), 뒤에서 새 것을 받아 다음에 열 때 반영
// 확인서 사진 금고(vault-img.해시.json)는 사진이 바뀔 때만 이름이 바뀜 → 같은 이름이면 다시 안 받음
const C = 'trip-20261210012727', IMG = 'vault-img.40841e4bae.json', IC = 'trip-img', FONT = 'pretendard-1.3.9.woff2';  // 글꼴도 한 번만 받음
const FILES = ['./', 'index.html', 'vault.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(Promise.all([
  caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))),
  caches.open(IC).then(c => Promise.all([IMG, FONT].map(f => c.match(f).then(hit => hit || c.add(f)))))
]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== IC).map(k => caches.delete(k))))
  .then(() => caches.open(IC)).then(c => c.keys().then(rs => Promise.all(rs.filter(r => !r.url.endsWith('/' + IMG) && !r.url.endsWith('/' + FONT)).map(r => c.delete(r)))))
  .then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/vault-img\.[0-9a-f]+\.json$|\.woff2$/.test(u.pathname)) {
    e.respondWith(caches.open(IC).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); return caches.open(C).then(c => c.put(e.request, cp)).then(() => r); } return r; });
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || net.catch(() => caches.match('index.html'))));
  e.waitUntil(net.catch(() => {}));
});
