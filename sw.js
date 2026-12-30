// Speichert die ganze Seite auf dem Handy, damit sie ohne Internet läuft. Die Kennung ändert sich mit jeder neuen Fassung.
const VOR = 'roadbook ' + self.registration.scope + ' ', NAME = VOR + '20261230-101849';
const DATEIEN = ['./', 'fahrt.js', 'daten.js', 'karte.js', 'offkarte.js', 'leaflet.js', 'leaflet.css', 'tulpe.css', 'logo.png'];
self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, {cache: 'reload'}))))); });
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(VOR) && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.registration.scope)) return;      // Kartenbilder laufen normal
  ev.respondWith(caches.open(NAME).then(c => c.match(ev.request.mode === 'navigate' ? './' : ev.request, {ignoreSearch: true})).then(r => r || fetch(ev.request)));
});
