/* Mode hors ligne : garde tous les fichiers du jeu en cache.
   VERSION suit le numéro de build : écrite par jeux-thea/tools/build.py, jamais à la main. */
const VERSION = 'cuisine-20261214-0020-6b77a5';
const FILES = [
  './', './index.html', './style.css', './art.js', './recipes.js', './steps.js', './gestes.js', './ustensiles.js', './game.js', './thea-kit.js',
  './vendor/gsap.min.js', './vendor/Draggable.min.js', './vendor/MotionPathPlugin.min.js', './vendor/confetti.browser.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k.split('-')[0] === VERSION.split('-')[0])   // seulement les caches de CE jeu : tous partagent l'origine (14/12/2026).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// D'abord le réseau (pour avoir la dernière version), sinon le cache (hors ligne)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
