// Fans Of · /gestion, pestaña RECURSOS: DE DÓNDE sale lo que se enseña (aplicación, sin página): une la lectura de GitHub (recursos-github.js) con sus cachés
// (recursos-cache.js) según ADR 438. La lista de ramas con una llamada (y guardada 5 minutos), el árbol de UNA rama solo cuando se elige (y no se vuelve a pedir si el sha
// de su commit no cambió), y cada archivo por su sha. Todo se inyecta: fetch, token, GitHub y cachés (en los tests, de mentira).
// Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_FUENTE = (() => {
  /** deps: { f: fetch, token: () => string, G: RECURSOS_GITHUB, C: lo que da RECURSOS_CACHE.crea } */
  function crea({ f, token, G, C }) {
    const memoria = new Map();   // rama → su árbol { sha, raiz, carpetas: { sha de la carpeta: { archivos, cortada } } }
    let ramasVivas = [];

    /** Las ramas de recursos [{ nombre, sha }]. Sin forzar, la guardada si aún vale; forzar la pide otra vez */
    async function ramas(forzar) {
      const guardada = forzar ? null : C.listaGuardada();
      ramasVivas = guardada || await G.ramas(f, token());
      if (!guardada) C.guardaLista(ramasVivas);
      return ramasVivas;
    }
    const shaDe = nombre => (ramasVivas.find(r => r.nombre === nombre) || {}).sha || '';

    /** El árbol de una rama que ya se conoce (en memoria o guardado) para ese sha, sin llamar a GitHub; null si no */
    function conocido(rama, sha) {
      const m = memoria.get(rama);
      if (m && m.sha === sha) return m;
      const g = C.arbolGuardado(rama, sha);
      if (g) memoria.set(rama, g);
      return g;
    }
    /** El árbol de salida/ de una rama: el conocido para su sha o, si no, el que lee de GitHub (solo esa rama) */
    async function arbol(rama, sha) {
      const ya = conocido(rama, sha);
      if (ya) return ya;
      const nuevo = { sha, raiz: await G.raiz(f, token(), rama), carpetas: {} };
      memoria.set(rama, nuevo); C.guardaArbol(rama, nuevo);
      return nuevo;
    }
    /** Todos los archivos que hay en la raíz y en las subcarpetas que elige quiero(carpetas); lee solo las subcarpetas que aún no tiene */
    async function archivos(rama, entrada, quiero) {
      const lista = [...entrada.raiz.archivos], carpetas = quiero(entrada.raiz.carpetas);
      const faltan = carpetas.filter(c => !entrada.carpetas[c.sha]);
      await Promise.all(faltan.map(async c => { entrada.carpetas[c.sha] = await G.carpeta(f, token(), c); }));
      if (faltan.length) C.guardaArbol(rama, entrada);
      for (const c of carpetas) lista.push(...entrada.carpetas[c.sha].archivos);
      return lista;
    }
    /** Los archivos que ya se conocen de una rama (raíz y las subcarpetas guardadas), sin llamar a GitHub; null si su árbol no está guardado */
    function archivosConocidos(rama, sha) {
      const a = conocido(rama, sha);
      return a ? [...a.raiz.archivos, ...Object.values(a.carpetas).flatMap(c => c.archivos)] : null;
    }
    /** Un archivo por su sha: el guardado en la Cache API o el de GitHub (que se guarda para la próxima) */
    async function blob(sha, tipo) {
      const guardado = await C.blobGuardado(sha);
      if (guardado) return new Blob([guardado], { type: tipo });
      const b = await G.blob(f, token(), sha, tipo);
      await C.guardaBlob(sha, b);
      return b;
    }
    /** Un json por su sha, ya leído y por la misma caché que los archivos (lanza si no es JSON) */
    const json = async sha => JSON.parse(await (await blob(sha, 'application/json')).text());
    return Object.freeze({ ramas, shaDe, conocido, arbol, archivos, archivosConocidos, blob, json });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_FUENTE;   // en node (tests/gestion/recursos-fuente.test.mjs) solo se carga
