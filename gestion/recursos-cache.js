// Fans Of · /gestion, pestaña RECURSOS: las CACHÉS de lo que se lee de GitHub (ADR 438). Tres, todas con el almacén inyectado (la página pasa sessionStorage,
// localStorage y caches; los tests, unos de mentira; sin ellos, se sigue sin caché): la lista de ramas, que caduca a los 5 minutos; el árbol de salida/ de cada rama,
// por el sha de su commit (si no cambió no se vuelve a pedir; solo ruta, sha y tam); y cada archivo
// por su sha con la Cache API (un sha nunca cambia de contenido). Ninguna falla si el almacén se llena o no existe. Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_CACHE = (() => {
  const VIDA_LISTA = 5 * 60 * 1000;          // lo que vale la lista de ramas guardada
  const LISTA = 'fansof.gestion.recursos.ramas', ARBOL = 'fansof.gestion.recursos.arbol.', INDICE = 'fansof.gestion.recursos.arboles';
  const TOPE_ARBOLES = 5, TOPE_ARBOL = 600000;   // árboles guardados a la vez y tamaño máximo de uno (texto): el almacén es de todos y se llena
  const CACHE = 'fansof-recursos', CLAVE_BLOB = 'https://recursos.fansof.invalid/blob/';

  // ¿Sigue valiendo lo guardado? entrada: { hora } y ahora, en ms
  const vigente = (entrada, ahora, vida = VIDA_LISTA) => !!entrada && Number.isFinite(entrada.hora) && ahora - entrada.hora >= 0 && ahora - entrada.hora < vida;
  const ramaValida = r => !!r && typeof r.nombre === 'string' && typeof r.sha === 'string';
  const archivoValido = a => !!a && typeof a.ruta === 'string' && typeof a.sha === 'string';
  // Solo lo necesario de un árbol: ruta, sha y tam de los archivos; nombre y sha de las carpetas
  function compacta(entrada) {
    const arch = l => l.map(a => ({ ruta: a.ruta, sha: a.sha, tam: a.tam || 0 }));
    const carpetas = {};
    for (const [sha, c] of Object.entries(entrada.carpetas || {})) carpetas[sha] = { archivos: arch(c.archivos), cortada: !!c.cortada };
    const r = entrada.raiz;
    return { sha: entrada.sha, raiz: { archivos: arch(r.archivos), carpetas: r.carpetas.map(c => ({ nombre: c.nombre, sha: c.sha })), cortada: !!r.cortada }, carpetas };
  }
  // ¿Es un árbol guardado entero? Lo que no lo es se ignora (y se vuelve a pedir)
  const arbolValido = a => !!a && typeof a.sha === 'string' && !!a.raiz && Array.isArray(a.raiz.archivos) && a.raiz.archivos.every(archivoValido) && Array.isArray(a.raiz.carpetas)
    && !!a.carpetas && Object.values(a.carpetas).every(c => Array.isArray(c.archivos) && c.archivos.every(archivoValido));

  /** Las tres cachés. deps: { sesion, local, caches, ahora, Response } (todo opcional salvo ahora) */
  function crea(deps) {
    const { sesion, local, caches } = deps, ahora = deps.ahora || Date.now;
    const Respuesta = deps.Response || (typeof Response !== 'undefined' ? Response : null);
    const lee = (almacen, clave) => {
      try { const t = almacen && almacen.getItem(clave); return t ? JSON.parse(t) : null; } catch (err) { return null; }   // ilegible o sin almacén: como si no hubiera
    };
    const escribe = (almacen, clave, valor) => {
      try { almacen.setItem(clave, JSON.stringify(valor)); return true; } catch (err) { return false; }   // lleno o sin almacén: se sigue sin caché
    };
    const borra = (almacen, clave) => { try { almacen.removeItem(clave); } catch (err) { /* sin almacén: nada que borrar */ } };

    const listaGuardada = () => { const l = lee(sesion, LISTA); return vigente(l, ahora()) && Array.isArray(l.ramas) ? l.ramas.filter(ramaValida) : null; };
    const guardaLista = ramas => escribe(sesion, LISTA, { hora: ahora(), ramas });

    // el árbol de una rama, solo si es el de ese sha
    const arbolGuardado = (rama, sha) => { const a = lee(local, ARBOL + rama); return arbolValido(a) && a.sha === sha ? a : null; };
    function guardaArbol(rama, entrada) {
      const c = compacta(entrada);
      if (JSON.stringify(c).length > TOPE_ARBOL) { borra(local, ARBOL + rama); return false; }   // demasiado grande para el almacén: no se guarda
      const indice = (lee(local, INDICE) || []).filter(r => r !== rama);
      indice.push(rama);
      while (indice.length > TOPE_ARBOLES) borra(local, ARBOL + indice.shift());   // se van los más viejos
      escribe(local, INDICE, indice);
      return escribe(local, ARBOL + rama, c);
    }

    // los archivos por sha, con la Cache API
    const abre = async () => (caches ? caches.open(CACHE) : null);
    async function blobGuardado(sha) {
      try {
        const c = await abre(), r = c && await c.match(CLAVE_BLOB + sha);
        return r ? await r.blob() : null;
      } catch (err) { return null; }   // sin caché o ilegible: se pide a GitHub
    }
    async function guardaBlob(sha, blob) {
      try {
        const c = await abre();
        if (c && Respuesta) await c.put(CLAVE_BLOB + sha, new Respuesta(blob));
        return !!c;
      } catch (err) { return false; }   // lleno o sin permiso: se sigue sin caché
    }
    return Object.freeze({ listaGuardada, guardaLista, arbolGuardado, guardaArbol, blobGuardado, guardaBlob });
  }
  return Object.freeze({ VIDA_LISTA, vigente, compacta, arbolValido, crea });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_CACHE;   // en node (tests/gestion/recursos-cache.test.mjs) solo se carga
