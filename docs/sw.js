// Service worker: the page, the icons, the sounds and every built file stay in
// the cache, so the installed app starts and works without a network.
//
// `npm run build` replaces the token below with the version and the list of
// built files (see vite.config.ts). The version names the cache, so a new
// build drops the cache of the old one.
const BUILD = {"version":"7192fe91","precache":["./assets/HexagramTexts-BKQdWj88.js","./assets/RelationsGraph3D-DRgs7t4K.js","./assets/cities-DnQnZAe9.js","./assets/index-DwPC8DRZ.css","./assets/index-DydrZ4ex.js"]};

const CACHE = 'i-ging-' + BUILD.version;
const base = new URL('./', self.location).href;
const SHELL = [
  base,
  base + 'favicon.svg',
  base + 'manifest.webmanifest',
  base + 'icon-192.png',
  base + 'icon-512.png',
  base + 'icon-maskable-512.png',
  base + 'sounds/click.wav',
  base + 'sounds/hover.wav',
  ...BUILD.precache,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // A page: the network first, so a new build shows up; the cached copy when
  // the network is gone is what makes an offline start work.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(base, { ignoreVary: true })));
    return;
  }

  // A file: the cache first. `ignoreVary` because the file was cached without
  // the `Origin` header that a script request carries.
  event.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)));
});
