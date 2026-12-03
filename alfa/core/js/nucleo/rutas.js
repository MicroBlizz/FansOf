// Fans Of · NÚCLEO · las direcciones de lo que pide la página: con la huella del archivo (?h=) si hay tabla y lo trae, y si no con la versión (?v=).
// Las tablas las pone construir.py al publicar (ADR 276): la de core dentro de nucleo.js y la del juego en su página. Sin tablas (localhost, el repo) todo sigue con ?v=.
// Una pieza de nucleo.js: pura (recibe la base, core y las tablas), así que se prueba en Node.
'use strict';
(() => {
  const dentro = (abs, carpeta) => abs.startsWith(carpeta) ? abs.slice(carpeta.length).split(/[?#]/)[0] : null;
  const huellaDe = (tabla, rel) => (tabla && rel !== null && Object.prototype.hasOwnProperty.call(tabla, rel)) ? tabla[rel] : null;

  // rutas({ core, base, version, huellasCore, huellasJuego }): devuelve ruta(u), que añade a u su ?h=<huella> o su ?v=<versión>
  function rutas({ core, base, version, huellasCore = null, huellasJuego = null }) {
    const carpeta = new URL('.', base).href;
    const conV = u => u + (u.includes('?') ? '&' : '?') + 'v=' + version;
    function ruta(u) {
      if (u.includes('?')) return conV(u);   // ya lleva parámetros: como siempre
      const abs = new URL(u, base).href;
      const h = huellaDe(huellasCore, dentro(abs, core)) || huellaDe(huellasJuego, dentro(abs, carpeta));
      return h ? u + '?h=' + h : conV(u);
    }
    ruta.hayTablas = !!(huellasCore || huellasJuego);
    return ruta;
  }

  // leeTabla(documento, consola): la tabla del juego, del bloque <script type="application/json" id="fansof-huellas">; null si no está o está rota
  function leeTabla(documento, consola) {
    const bloque = documento.getElementById && documento.getElementById('fansof-huellas');
    if (!bloque) return null;
    try { return JSON.parse(bloque.textContent); } catch (e) {
      consola.error('Fans Of: la tabla de huellas de la página (#fansof-huellas) está rota; se piden los archivos con ?v=. ' + e.message);
      return null;
    }
  }
  rutas.leeTabla = leeTabla;

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.rutas = rutas;
  if (typeof module !== 'undefined') module.exports = rutas;
})();
