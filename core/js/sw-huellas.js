// Fans Of · Copia común de lo pedido con huella (?h=), la lógica pura que comparten todos los service workers (ADR 276).
// Lo que lleva ?h=<8 hex> no cambia nunca: se sirve de la copia `huellas-fansof` sin preguntar a la red y queda una sola copia por ruta.
// Se carga con importScripts (deja SW_HUELLAS en el ámbito del worker) y en Node con require, para probarla con dobles de caches y fetch.
'use strict';
(function (raiz) {
  const COPIA = 'huellas-fansof';
  const FORMA = /^[0-9a-f]{8}$/;
  const TANDA = 8;   // cuántas se guardan a la vez al recibir la lista de la página

  // ¿Es una petición con huella? GET del mismo origen con h válida y que no sea una página (una carpeta o un .html nunca llevan huella:
  // una dirección de página con ?h= no debe quedarse guardada para siempre). `url` puede ser texto o URL; `origen` el del worker.
  function esHuella(url, origen, metodo) {
    if (metodo && metodo !== 'GET') return false;
    let u;
    try { u = new URL(typeof url === 'string' ? url : url.href); } catch (err) { return false; }
    return u.origin === origen && FORMA.test(u.searchParams.get('h') || '') && !/(\/|\.html?)$/.test(u.pathname);
  }

  // Deja en la copia solo la respuesta nueva de su ruta: borra las demás entradas con el mismo pathname.
  async function guardarUna(copia, req, res) {
    await copia.put(req, res);
    const todas = await copia.keys(req, { ignoreSearch: true });
    const url = typeof req === 'string' ? req : req.url;
    await Promise.all(todas.filter(k => k.url !== url).map(k => copia.delete(k)));
  }

  // De una lista de direcciones con huella, la última de cada ruta (dos versiones del mismo archivo no se guardan a la vez).
  function unaPorRuta(urls) {
    const porRuta = new Map();
    for (const u of urls) porRuta.set(new URL(u).pathname, u);
    return [...porRuta.values()];
  }

  // { caches, fetch } son los del worker (o dobles). Devuelve responder(req, espera) y guardar(urls, origen, base).
  function crear({ caches, fetch }) {
    // La respuesta de la red se devuelve en cuanto llega; guardarla va aparte (`espera` es el waitUntil del evento, para que el worker
    // no se duerma a medias) y, si falla (sin sitio, modo privado), la página no se entera: ya tiene su archivo. Solo se guarda un 200 entero.
    async function responder(req, espera = () => {}) {
      const copia = await caches.open(COPIA);
      const exacta = await copia.match(req);
      if (exacta) return exacta;
      let res;
      try { res = await fetch(req); } catch (err) {
        const alguna = await copia.match(req, { ignoreSearch: true });
        if (alguna) return alguna;
        throw err;
      }
      if (res.status === 200) espera(guardarUna(copia, req, res.clone()).catch(() => null));
      return res;
    }

    async function guardarHuella(copia, url) {
      if (await copia.match(url)) return;
      const res = await fetch(url);
      if (res.status === 200) await guardarUna(copia, url, res);
    }

    // Reparte las URLs: las que llevan huella (enteras) y las demás (tal como llegaron).
    function reparte(urls, origen, base) {
      const propias = [], huellas = [];
      for (const u of urls) {
        let abs = null;
        try { abs = new URL(u, base).href; } catch (err) { abs = null; }
        if (abs && esHuella(abs, origen)) huellas.push(abs); else propias.push(u);
      }
      return { propias, huellas };
    }

    // Guarda las URLs con huella en la copia común, en tandas de TANDA a la vez (una sola por ruta); devuelve las que no la llevan,
    // para quien las quiera en su copia. Una que falle no para a las demás: se pedirá otra vez cuando la página la necesite.
    async function guardar(urls, origen, base) {
      const { propias, huellas } = reparte(urls, origen, base);
      if (!huellas.length) return propias;
      const copia = await caches.open(COPIA), lista = unaPorRuta(huellas);
      for (let i = 0; i < lista.length; i += TANDA) await Promise.all(lista.slice(i, i + TANDA).map(u => guardarHuella(copia, u).catch(() => null)));
      return propias;
    }

    return { responder, guardar };
  }

  const SW_HUELLAS = { COPIA, esHuella, crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = SW_HUELLAS;
  else raiz.SW_HUELLAS = SW_HUELLAS;
})(typeof self !== 'undefined' ? self : globalThis);
