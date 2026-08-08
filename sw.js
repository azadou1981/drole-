/**
 * Service worker MemeDrop.
 *
 * Il sert a deux choses : rendre l'application installable sur l'ecran
 * d'accueil, et la faire s'ouvrir instantanement meme sans reseau. Les envois,
 * eux, ont evidemment besoin d'internet.
 */

const CACHE = 'memedrop-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Partage depuis une autre application (Android) : on stocke le fichier
  // puis on redirige vers la page, qui viendra le chercher.
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/')) {
    event.respondWith(handleShare(request));
    return;
  }

  if (request.method !== 'GET') return;

  // Reseau d'abord pour la page, cache en secours : on veut la derniere
  // version quand elle est disponible.
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match('./index.html')))
  );
});

async function handleShare(request) {
  try {
    const form = await request.formData();
    const file = form.get('media');
    const text = form.get('text') || form.get('title') || '';
    if (file) {
      const cache = await caches.open(CACHE);
      await cache.put(
        './__partage',
        new Response(file, { headers: { 'content-type': file.type || 'application/octet-stream' } })
      );
      await cache.put(
        './__partage-texte',
        new Response(String(text), { headers: { 'content-type': 'text/plain' } })
      );
    }
  } catch (e) {
    // On redirige quand meme : mieux vaut ouvrir l'app vide qu'une erreur.
  }
  return Response.redirect('./?partage=1', 303);
}
