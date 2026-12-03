// Fans Of · paquete core/paquetes/arranque-1.js (construir, ADR 276): 3 archivos; la tabla de líneas va en core/paquetes/arranque-1.js.lineas.json
// Fans Of · NÚCLEO · el entorno: dónde corre la página (la alfa, la app de Android) y si va en modo desarrollo. Una pieza de nucleo.js
// (tarea #28): solo calcula, con lo que le pasa nucleo.js (la dirección, el almacenamiento y Capacitor), así que se prueba en Node.
// EL MODO DESARROLLO: en localhost (o con ?dev=1, que se recuerda en este navegador; ?dev=0 lo apaga) se abre lo que está a medias: los flags
// locales, las compras de prueba. Fuera de localhost y de la alfa (la release) y en la app de Android NUNCA vale: ni ?dev=1
// ni lo guardado en el navegador, con rol o sin él. El comparador lo apaga a propósito.
// EL PANEL DEV (core/js/sistema/desarrollo.js, el botón «DEV») es otra cosa (ADR 096): sale en la alfa y en el modo desarrollo, y en la release y la
// app de Android solo para una cuenta con el rol «alfa». panelDev(rolRecordado) lo dice; el rol lo lleva CUENTA.roles (core/js/cuenta/, ADR 097) y panel-dev.js decide cuándo se carga.
'use strict';
(() => {
  const LOCALES = ['localhost', '127.0.0.1', '[::1]'];
  // la app de Android (Capacitor) también es «localhost», pero allí no hay modo desarrollo
  const esNativa = capacitor => !!(capacitor && typeof capacitor.isNativePlatform === 'function' && capacitor.isNativePlatform());

  // ¿modo desarrollo? ?dev=1 o ?dev=0 se guardan (y mandan) solo donde vale: localhost o la alfa
  function enDesarrollo({ alfa, host, busqueda, almacen, nativa }) {
    if (nativa || (!alfa && !LOCALES.includes(host))) return false;   // la app de Android, nunca: ni con lo guardado
    try {
      const q = new URLSearchParams(busqueda).get('dev');
      if (q === '1' || q === '0') almacen.setItem('fansof-dev', q);
      const v = almacen.getItem('fansof-dev'); if (v) return v === '1';
    } catch (e) { /* sin guardar: se sigue con la regla por defecto */ }
    return LOCALES.includes(host);
  }

  // ubicacion: { pathname, hostname, search } · almacen: como localStorage · capacitor: window.Capacitor o nada
  function entorno({ ubicacion, almacen, capacitor }) {
    const alfa = /\/alfa\//.test(ubicacion.pathname);   // la copia de pruebas (carpeta alfa/ de la web): su versión es «<versión>-a<hash>»
    const nativa = esNativa(capacitor);
    const desarrollo = enDesarrollo({ alfa, host: ubicacion.hostname, busqueda: ubicacion.search, almacen, nativa });
    // ¿sale el panel DEV? rolRecordado: lo confirmado guardado del rol «alfa» de la cuenta que está dentro (CUENTA.roles, ADR 097)
    const panelDev = rolRecordado => desarrollo || alfa || !!rolRecordado;
    return Object.freeze({ alfa, nativa, desarrollo, panelDev });
  }

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.entorno = entorno;
  if (typeof module !== 'undefined') module.exports = entorno;
})();

;
// Fans Of · NÚCLEO · la elección del idioma: qué idioma se usa, cambiarlo y tapar la página hasta que esté traducida. Una pieza de nucleo.js (tarea #28).
// No traduce: eso es core/js/sistema/idioma.js (IDIOMA, tr). Solo calcula con lo que le pasa nucleo.js (la regla, almacenamiento, navegador,
// documento), así que se prueba en Node. QUÉ idioma toca lo dice la regla común, core/js/sistema/idioma-regla.js (ADR 143): el que el jugador
// elija en Opciones (se guarda en este navegador) o, si no ha elegido, el primero de la serie del navegador, y cualquier otro → 'en'.
// Cambiarlo recarga la página. Un juego que no tenga diccionario de ese idioma (no lo pasa en juego({ idioma })) se juega en inglés;
// idiomas() dice cuáles ofrece. Los juegos no leen la dirección; las páginas que no son un juego (idiomaSolo) sí: ?idioma= o ?lang= (ADR 144).
'use strict';
(() => {
  const VELO_MAX_MS = 8000;   // sin splash, el velo de idioma no tapa más de 8 s

  const leeGuardado = (almacen, clave) => { try { return almacen.getItem(clave) || ''; } catch (e) { return ''; /* sin almacén: decide el navegador */ } };

  // regla: IDIOMA_REGLA · almacen: como localStorage · navegador: { languages, language } · documento: el document · recarga: recargar la página
  function idiomaEleccion({ regla, almacen, navegador, documento, recarga }) {
    const guardado = leeGuardado(almacen, regla.CLAVE);
    const calcula = (ofrecidos, pedido) => regla.elige({ pedido, guardado, navegador, ofrecidos });
    let idioma = calcula(regla.IDIOMAS, '');
    let idiomas = ['es', 'en'];
    documento.documentElement.lang = idioma;

    // dic: los diccionarios del juego por idioma ({ en: [...], pt: [...] }); sin el del idioma elegido, inglés
    // pedido: lo pedido en la dirección; solo lo pasa idiomaSolo (la portada y Lore), los juegos no
    function ajusta(dic, pedido = '') {
      idiomas = ['es', 'en'].concat(Object.keys(dic).filter(i => i !== 'es' && i !== 'en' && regla.IDIOMAS.includes(i)));
      idioma = calcula(idiomas, pedido);
      documento.documentElement.lang = idioma;
    }
    function elegir(i) {
      try { if (i) almacen.setItem(regla.CLAVE, i); else almacen.removeItem(regla.CLAVE); } catch (e) { /* sin guardar */ }
      recarga();
    }
    // En otro idioma, la página espera tapada a que se traduzca lo que ya hay (después se traduce también lo que el juego escriba). Si la splash
    // está puesta, ella ya tapa: no hace falta el velo, solo traducir al cargar (antes de que la splash se vaya: se va en el siguiente cuadro).
    // Sin splash (la portada, Lore), el velo se quita en cuanto ha corrido el código (los diccionarios), sin esperar a las imágenes: con
    // ellas, la primera visita sin caché dejaba la portada en el fondo hasta el tope (ADR 259).
    // tapada: ¿la splash ya tapa? · alCargar: cuando ha cargado todo · alCodigo: cuando ha corrido todo el código · traduce: traducir la pantalla ·
    // espera: como setTimeout
    function velo({ tapada, alCargar, alCodigo, traduce, espera }) {
      const v = documento.createElement('style'); v.textContent = 'body { visibility: hidden !important; }';
      if (!tapada) documento.head.appendChild(v);
      const listo = () => { v.remove(); traduce(); };   // primero se destapa: si traducir falla, la página se ve (en español)
      (tapada ? alCargar : alCodigo)(listo);
      if (!tapada) espera(() => { if (v.isConnected) listo(); }, VELO_MAX_MS);
    }

    return { ajusta, elegir, velo, get idioma() { return idioma; }, get idiomas() { return idiomas.slice(); } };
  }

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.idiomaEleccion = idiomaEleccion;
  if (typeof module !== 'undefined') module.exports = idiomaEleccion;
})();

;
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
