// Fans Of · LA WEB · baja el catálogo de juegos (biblioteca/juegos.json) una vez y lo da listo para pintar (tarea 925). JUEGOS_DATOS.lista() es una promesa con los juegos que se
// ven, con los cambios de /gestion que haya guardados en este navegador. Si no llega, la promesa falla y quien la pide decide qué enseñar; la siguiente vez se vuelve a pedir.
'use strict';
const JUEGOS_DATOS = (() => {
  let bajada = null;
  const baja = () => fetch(RUTA_WEB('biblioteca/juegos.json'), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('juegos.json: ' + r.status); return r.json(); });
  function lista() {
    if (!bajada) { bajada = baja(); bajada.catch(() => { bajada = null; }); }   // el fallo lo recibe quien llama: aquí solo se olvida para poder reintentar
    return bajada.then(c => JUEGOS_DATOS_REGLA.visibles(c, JUEGOS_PORTADA_DATOS.filas(), JUEGOS_PORTADA_DATOS.plataforma(), RUTA_WEB));
  }
  return Object.freeze({ lista });
})();
