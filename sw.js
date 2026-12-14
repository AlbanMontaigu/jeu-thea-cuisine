/* Mode hors ligne : garde tous les fichiers du jeu en cache.
   VERSION suit le numéro de build : écrite par jeux-thea/tools/build.py, jamais à la main. */
const VERSION = 'cuisine-20261214-1719-4e18d9';
const FILES = [
  './', './index.html', './style.css', './art.js', './recipes.js', './steps.js', './gestes.js', './ustensiles.js', './game.js', './thea-kit.js',
  './vendor/gsap.min.js', './vendor/Draggable.min.js', './vendor/MotionPathPlugin.min.js', './vendor/confetti.browser.js',
  './art/wall-l.webp', './art/wall-p.webp', './art/worktop.webp', './art/cabinet.webp', './art/plank.webp', './art/bowl.webp', './art/board.webp', './art/oven.webp', './art/oven-door.webp', './art/stove.webp',
  './art/plate.webp', './art/pan.webp', './art/mold.webp', './art/pot.webp', './art/sheet.webp', './art/coupe.webp', './art/glass.webp', './art/waffle.webp',
  './art/tool/ice-scoop.webp', './art/tool/whisk.webp', './art/tool/masher.webp', './art/tool/rolling-pin.webp', './art/tool/piping-bag.webp', './art/tool/peeler.webp', './art/tool/spoon.webp', './art/tool/knife.webp', './art/tool/sieve.webp', './art/tool/blender.webp',
  './art/ing/banana.webp', './art/ing/bread.webp', './art/ing/butter.webp', './art/ing/carrot.webp', './art/ing/cheese.webp', './art/ing/chocolate.webp', './art/ing/compote.webp', './art/ing/cream.webp', './art/ing/flour.webp', './art/ing/honey.webp', './art/ing/milk.webp', './art/ing/mushroom.webp', './art/ing/olive.webp', './art/ing/potato.webp', './art/ing/sauce-jar.webp', './art/ing/sugar.webp', './art/ing/tomato.webp', './art/ing/water.webp',
  './art/ing/egg.webp', './art/ing/strawberry.webp', './art/ing/cherry.webp', './art/ing/apple.webp', './art/ing/orange-half.webp', './art/ing/blueberry.webp', './art/ing/grape.webp', './art/ing/mint.webp', './art/ing/candle.webp', './art/ing/sprinkles.webp', './art/ing/tub-vanilla.webp', './art/ing/tub-strawberry.webp', './art/ing/tub-chocolate.webp', './art/ing/parsley.webp', './art/ing/banana-slice.webp', './art/ing/grape-one.webp', './art/ing/blueberry-one.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // seulement les caches de CE jeu (« <jeu>-<build> ») : tous les jeux partagent l'origine thea.montaigu.org (14/12/2026)
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k.split('-')[0] === VERSION.split('-')[0]).map(k => caches.delete(k))))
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
