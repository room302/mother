const CACHE = 'mother-ed392d113b', FILES = ["./","./icons/192.png","./icons/512.png","./img/above0.jpg","./img/above1.jpg","./img/back0.jpg","./img/bed1.jpg","./img/call0.jpg","./img/door0.jpg","./img/door1.jpg","./img/gap0.jpg","./img/gap1.jpg","./img/h1.jpg","./img/h2.jpg","./img/h3.jpg","./img/h4.jpg","./img/hatch0.jpg","./img/hatch1.jpg","./img/hatch2.jpg","./img/look0.jpg","./img/look1.jpg","./img/look2.jpg","./img/look3.jpg","./img/look4.jpg","./img/mir0.jpg","./img/mir1.jpg","./img/mirB.jpg","./img/pil1.jpg","./img/roomA.jpg","./img/roomB.jpg","./img/roomN.jpg","./img/roomZ.jpg","./manifest.webmanifest","./src/days.js","./src/main.js","./src/platform.js","./src/puzzles.js","./src/sound.js","./src/style.css","./src/ui.js"];
const FIND = { ignoreSearch: true, ignoreVary: true }; // 서버가 Vary 머리말을 붙여도 저장해 둔 것을 찾게 한다
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mother-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (u.origin !== location.origin) return;
  // 화면은 새 버전을 먼저 찾고, 나머지는 저장해 둔 것을 먼저 쓴다
  if (q.mode === 'navigate') return e.respondWith(fetch(q).catch(async () => await caches.match(q, FIND) || caches.match('./', FIND)));
  e.respondWith(caches.match(q, FIND).then(r => r || fetch(q)));
});
