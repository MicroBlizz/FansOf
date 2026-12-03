// Fans Of · Service worker de las páginas sin modo sin conexión (la portada y todo en la alfa), ADR 276.
// SOLO atiende lo que se pide con ?h=<huella> (se sirve de la copia común `huellas-fansof`) y el mensaje { guardar: [urls] }
// (solo las URLs con huella). Todo lo demás no se toca: se deja pasar y lo pide el navegador a la red como siempre.
// No borra copias de nadie. Los juegos de la release tienen el suyo (games/<juego>/sw.js), que hace esto y además el modo sin conexión.
'use strict';
importScripts('core/js/sw-huellas.js');
const HUELLAS = SW_HUELLAS.crear({ caches, fetch: (r) => fetch(r) });

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('message', e => {
  const lista = e.data && e.data.guardar;
  if (Array.isArray(lista)) e.waitUntil(HUELLAS.guardar(lista, self.location.origin, self.registration.scope));
});

self.addEventListener('fetch', e => {
  if (SW_HUELLAS.esHuella(e.request.url, self.location.origin, e.request.method)) e.respondWith(HUELLAS.responder(e.request, p => e.waitUntil(p)));
});
