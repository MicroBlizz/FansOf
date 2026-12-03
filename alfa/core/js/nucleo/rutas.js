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
    const absoluta = u => new URL(u, base).href.split(/[?#]/)[0];
    ruta.absoluta = absoluta;   // la dirección absoluta sin query: con ella se comparan los archivos y los miembros de los paquetes
    ruta.paquete = paqueteDe(creaIndice([[huellasCore, core], [huellasJuego, carpeta]]), absoluta, ruta);
    return ruta;
  }

  // Los paquetes (ADR 276): cada tabla puede traer '#paquetes': { paquete: [miembros] }, con rutas relativas a la base de ESA tabla.
  // Un archivo puede estar en varios paquetes (lo común y lo ligero comparten archivos).
  // creaIndice(tablas): [[tabla, base], ...] → mapa «dirección absoluta del miembro (sin query)» → lista de { paquete: dirección absoluta, indice, miembros }
  function creaIndice(tablas) {
    const indice = new Map();
    for (const [tabla, base] of tablas) {
      const paquetes = tabla && tabla['#paquetes'];
      if (!paquetes || typeof paquetes !== 'object') continue;
      for (const [nombre, lista] of Object.entries(paquetes)) {
        const abs = new URL(nombre, base).href, miembros = lista.map(m => new URL(m, base).href.split(/[?#]/)[0]);
        miembros.forEach((k, i) => indice.set(k, (indice.get(k) || []).concat({ paquete: abs, indice: i, miembros })));
      }
    }
    return indice;
  }
  // paqueteDe(indice, absoluta, ruta): la función ruta.paquete(u): todos los paquetes que contienen u, cada uno
  // { paquete (con su ?h=), clave, indice, total, miembros (direcciones absolutas sin query) }; [] si u no está en ninguno
  function paqueteDe(indice, absoluta, ruta) {
    return u => (indice.get(absoluta(u)) || []).map(d => ({ paquete: ruta(d.paquete), clave: d.paquete, indice: d.indice, total: d.miembros.length, miembros: d.miembros }));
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
