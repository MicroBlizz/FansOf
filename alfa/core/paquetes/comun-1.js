// Fans Of · paquete core/paquetes/comun-1.js (construir, ADR 276): 48 archivos; la tabla de líneas va en core/paquetes/comun-1.js.lineas.json
// Fans Of · Utilidades: lo pequeño que usan todos los sistemas y todos los juegos. No depende de nada más.
'use strict';
/* ---------- la página ---------- */
const $ = s => document.querySelector(s);
const OL = '#20102c';                                                    // el color del contorno de todos los dibujos
const FONT_D = '"Luckiest Guy", "Arial Black", Impact, sans-serif';
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;   // el jugador ha pedido menos animaciones
// reduce la letra hasta que el texto quepa en su recuadro
function fitText(el, max, min) { el.style.fontSize = max + 'px'; let sz = max; while (el.scrollWidth > el.clientWidth + 0.5 && sz > min) { sz -= 0.5; el.style.fontSize = sz + 'px'; } }

/* ---------- números y azar ---------- */
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[(Math.random() * a.length) | 0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// baraja la lista en su sitio (Fisher-Yates) y la devuelve. `azar` da [0,1): por defecto Math.random; con uno con semilla (mulberry32, ppAzar) sale el mismo orden en todos los motores de JS
function shuffle(a, azar = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = (azar() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- textos ---------- */
const fmt = n => Math.floor(n).toLocaleString('es-ES');                 // 12345 -> «12.345»
const fmtV = v => String(v).replace('.', ',');                    // 1.5 -> «1,5»
function todayStr() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }   // el día de hoy, para lo que cambia cada día

/* ---------- dibujo ---------- */
function rrPath(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// luz suave sobre un fondo: más oscuro en los bordes y un toque de sol arriba a la izquierda (W y H son el tamaño del campo: core/js/serie/config.js)
function paintLight(x) {
  const v = x.createRadialGradient(W / 2, H * 0.47, H * 0.3, W / 2, H * 0.47, H * 0.7); v.addColorStop(0, 'rgba(20,6,36,0)'); v.addColorStop(1, 'rgba(20,6,36,.32)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  const sl = x.createRadialGradient(70, 120, 0, 70, 120, 440); sl.addColorStop(0, 'rgba(255,238,200,.13)'); sl.addColorStop(1, 'rgba(255,238,200,0)');
  x.fillStyle = sl; x.fillRect(0, 0, W, H);
}

/* ---------- ganchos ----------
   Los sistemas comunes dejan huecos con nombre (fire) y cada juego engancha ahí lo que solo tiene él (hook): un botón de más,
   un dibujo, un dato. Si nadie engancha nada, no pasa nada. Lo que devuelvan los enganchados, si es texto, se junta. */
const HOOKS = {};
function hook(name, fn) { (HOOKS[name] = HOOKS[name] || []).push(fn); }
function fire(name, ...a) { let out = ''; for (const fn of HOOKS[name] || []) { const r = fn(...a); if (typeof r === 'string') out += r; } return out; }

;
// Fans Of · TOQUE FANTASMA: un clic solo cuenta si el dedo bajó en ese mismo sitio (tarea 537, ADR 286).
// En el móvil, el navegador manda el «clic» de un toque un instante DESPUÉS de levantar el dedo y lo entrega a lo que haya debajo en ese
// momento. Si el toque abre una ventana al soltar (un nivel del camino de Pop, un botón pintado en el lienzo), ese clic cae en el botón de la
// ventana nueva que quedó bajo el dedo (AHORA NO) y la cierra al instante. Aquí se descarta ese clic: el que cae en algo que no tiene nada que
// ver con donde bajó el dedo (ni es ello, ni está dentro, ni lo contiene). Con ratón no pasa nunca (el navegador ya manda el clic al antepasado
// común), y no se mira el teclado ni los .click() del código (detail 0 o isTrusted falso).
// Se instala solo en la página al cargarse (antes que los juegos) y escucha en captura, así que gana a cualquier onclick.
// esFantasma(abajo, clic) es la regla pura, para los tests (tests/core/toque-fantasma.test.mjs).
'use strict';
const TOQUE_FANTASMA = (() => {
  // el toque que bajó sobre una etiqueta (<label>) activa su casilla, aunque la casilla esté fuera de la etiqueta: eso no es un fantasma
  const deSuEtiqueta = (abajo, t) => {
    const l = typeof abajo.closest === 'function' ? abajo.closest('label') : null;
    return !!(l && l.control === t);
  };
  // abajo: el elemento donde bajó el dedo (o null) · clic: el evento click
  function esFantasma(abajo, clic) {
    if (!clic || !clic.isTrusted || !(clic.detail > 0)) return false;   // teclado o lanzado por código
    if (!abajo || !abajo.isConnected) return false;   // ya no está (se rehízo al tocarlo): no hay con qué comparar y el clic sigue como siempre
    const t = clic.target;
    if (!t || t === abajo || abajo.contains(t) || (typeof t.contains === 'function' && t.contains(abajo))) return false;
    return !deSuEtiqueta(abajo, t);
  }
  function instala(doc) {
    let abajo = null;
    doc.addEventListener('pointerdown', e => { if (e.isPrimary) abajo = e.target; }, true);
    doc.addEventListener('click', e => {
      const a = abajo; abajo = null;
      if (esFantasma(a, e)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  if (typeof document !== 'undefined' && document.addEventListener) instala(document);
  return Object.freeze({ esFantasma, instala });
})();
if (typeof module !== 'undefined') module.exports = TOQUE_FANTASMA;

;
// Fans Of · core · RED_TOPE: el tiempo máximo (15 s) de toda llamada al servidor. Sin tope, una petición que se queda sin respuesta (pasar de wifi a
// datos) espera para siempre y deja colgado lo que la espera. ADR 418. Usa AbortController + setTimeout y no el tope nativo de AbortSignal (Pop llega a Chrome 93, ADR 349).
//   RED_TOPE.MS                       el tope por defecto: 15000
//   RED_TOPE.MS_LARGO                 el tope largo: 60000, para lo que no se puede cortar a los 15 s sin perderlo (renovar el token, subir y bajar la partida)
//   RED_TOPE.pide(url, op, ms)        como fetch(url, op): promesa de la Response; el tope cubre hasta tener la cabecera de la respuesta
//     ms = 0 o null: SIN tope (sin temporizador), para lo que no se puede repetir ni cortar (pagos); un ms sin dar sigue siendo 15 s
//   RED_TOPE.pideTexto(url, op, ms)   promesa de { r, cuerpo }: el tope cubre también la lectura del cuerpo (r.text()), que es donde se cuelga pedir()
// Al cumplirse el tope lanza un Error con name 'TimeoutError' y message 'tiempo_agotado', SIN .estado: quien llama lo trata como un fallo de red.
// Con op.keepalive (el guardado al cerrar la página) va sin tope, fetch tal cual. Si el que llama manda op.signal, aborta con él o con el tope, lo que pase antes.
// No reintenta nada: cada juego decide qué se puede repetir.
'use strict';
const RED_TOPE = (() => {
  const MS = 15000, MS_LARGO = 60000;
  const agotado = () => { const e = new Error('tiempo_agotado'); e.name = 'TimeoutError'; return e; };
  // corre fetch(url, op) y luego lee(r), con tope sobre todo ello; limpia el temporizador y el oyente del signal del que llama al acabar
  function conTope(url, op, ms, lee) {
    const ctl = new AbortController(), fuera = op.signal;
    return new Promise((resuelve, rechaza) => {
      const alAbortar = () => ctl.abort();
      const limpia = () => { if (t !== null) clearTimeout(t); if (fuera) fuera.removeEventListener('abort', alAbortar); };
      const t = ms ? setTimeout(() => { limpia(); ctl.abort(); rechaza(agotado()); }, ms) : null;   // ms 0/null: sin tope
      if (fuera) { if (fuera.aborted) ctl.abort(); else fuera.addEventListener('abort', alAbortar, { once: true }); }
      fetch(url, Object.assign({}, op, { signal: ctl.signal })).then(lee).then(v => { limpia(); resuelve(v); }, e => { limpia(); rechaza(e); });
    });
  }
  const pide = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones) : conTope(url, opciones, ms, r => r));
  const textoDe = async r => ({ r, cuerpo: await r.text() });
  const pideTexto = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones).then(textoDe) : conTope(url, opciones, ms, textoDe));
  return Object.freeze({ MS, MS_LARGO, pide, pideTexto });
})();
if (typeof module !== 'undefined') module.exports = RED_TOPE;

;
// Fans Of · FLAGS: abrir o cerrar cosas de los juegos desde la base de datos (tabla `flags`, servidor/22-flags.sql), sin desplegar.
// Lo nuevo o a medias se esconde tras NUCLEO.desarrollo (sin más) o, si hace falta un flag propio, tras NUCLEO.flag('nombre', 'qué hace', valorEnWeb).
// · En desarrollo vale true salvo que se apague en el panel DEV (así se prueba todo).
// · En la web publicada manda la tabla: se lee al arrancar y cada 5 minutos, y se guarda el último valor por si no hay red. Si una lectura falla, se repite
//   a los 5, 15 y 45 segundos en vez de esperar 5 minutos (ADR 206: sin eso, una portada abierta sin red se quedaba sin lo nuevo hasta recargar). Sin fila ni valor guardado vale
//   `valorEnWeb` (false si no se pone; true para algo ya abierto que se quiere poder cerrar de golpe).
// · Cada fila vale para un juego o para todos ('*') y para una plataforma ('alfa', 'web', 'android') o todas ('*'); manda la más concreta. `porcentaje` abre el flag solo a ese % de jugadores.
// · Se pregunta cada vez que se necesita (no se guarda en una constante) para que un cambio llegue sin recargar; NUCLEO.alCambiarFlags(fn) avisa de los cambios.
// · Dos nombres tienen efecto propio, sin escribir código: 'mantenimiento' (valor true: sale una franja con el mensaje) y 'version-minima' (dato = '0.9.110': a quien tenga una
//   versión anterior le sale un aviso para recargar).
// · Los flags SOLO abren o cierran. Los valores que siempre se aplican (hoy, las monedas) son CONFIG DEL SERVIDOR: tabla `config_servidor` (servidor/70), que se lee aquí con NUCLEO.configRemota(clave).
// · GRIFOS (ADR 359): interruptores PERMANENTES en `config_servidor` (clave 'grifo:<nombre>', valor { abierto, mensaje?, mensaje_en? }), por juego y plataforma. NUCLEO.grifo('nombre', 'qué corta', abiertoSinFila):
//   en desarrollo manda el panel DEV (localStorage 'fansof-grifo-<nombre>'); fuera, la fila y, sin ella, abiertoSinFila (true por defecto: cortar algo que ya funciona). Se pregunta en el momento.
//   'mantenimiento' vale si su grifo está abierto o la fila de flags (transición); 'version-minima' sale de la config ({ version }) o, si no, del dato del flag.
// Cada flag queda registrado en el panel DEV. Al terminar la tarea, el flag se quita del código y su fila de la tabla (ver CLAUDE.md). El cliente solo oculta: lo que protege algo se comprueba también en el servidor.
'use strict';
(() => {
  const GUARDADOS = 'fansof-flags-remotos';
  const juegoActual = (location.pathname.match(/\/games\/([^/]+)/) || [])[1] || '';
  const plataforma = NUCLEO.nativa ? 'android' : NUCLEO.alfa ? 'alfa' : 'web';
  const flagsDev = {};      // nombre → descripción de los flags usados en esta página
  const grifosDev = {};     // nombre → descripción de los grifos usados en esta página
  const oyentes = [];
  let remotos = {}, config = {}, ultimaLectura = 0;   // nombre → { valor, porcentaje, mensaje, dato }
  const REINTENTOS = [5, 15, 45];   // segundos tras cada lectura fallida seguida; agotados, queda la lectura de cada 5 minutos
  let fallos = 0, reintento = null;
  function reintentar() {
    if (reintento || fallos >= REINTENTOS.length) return;
    reintento = setTimeout(() => { reintento = null; leerFlags(); }, REINTENTOS[fallos++] * 1000);
  }
  try { const g = JSON.parse(localStorage.getItem(GUARDADOS) || 'null'); if (g && g.r) remotos = g.r; if (g && g.c) config = g.c; } catch (e) { /* sin guardar */ }
  // el «cubo» de este navegador (0-99): fijo, para que un 10 % sean siempre los mismos jugadores
  const cubo = (() => {
    try { let c = localStorage.getItem('fansof-cubo'); if (c === null) { c = String(Math.floor(Math.random() * 100)); localStorage.setItem('fansof-cubo', c); } return +c; } catch (e) { return Math.floor(Math.random() * 100); }
  })();
  const flag = (nombre, descripcion = '', enProduccion = false) => {
    flagsDev[nombre] = descripcion;
    if (NUCLEO.desarrollo) { try { return localStorage.getItem('fansof-flag-' + nombre) !== '0'; } catch (e) { return true; } }
    const r = remotos[nombre];
    return r ? !!r.valor && cubo < r.porcentaje : enProduccion;
  };
  const flagRemoto = nombre => remotos[nombre];
  const configRemota = clave => config[clave];   // el JSON de esa clave para este juego (o el de todos), o undefined
  const grifoFila = nombre => { const g = config['grifo:' + nombre]; return g && typeof g === 'object' ? g : null; };
  const grifo = (nombre, descripcion = '', abiertoSinFila = true) => {
    grifosDev[nombre] = descripcion;
    if (NUCLEO.desarrollo) { try { return localStorage.getItem('fansof-grifo-' + nombre) !== '0'; } catch (e) { return true; } }
    const g = grifoFila(nombre);
    if (g) return !!g.abierto;
    const f = remotos[nombre];   // TRANSICIÓN (tarea 711): mientras no haya fila del grifo, vale la vieja del flag del mismo nombre; se quita al borrar esas filas
    return f ? !!f.valor : abiertoSinFila;
  };
  const textoMensaje = r => (r ? ((NUCLEO.idioma !== 'es' && r.mensaje_en) || r.mensaje || '') : '');
  const grifoMensaje = nombre => textoMensaje(grifoFila(nombre) || remotos[nombre]);   // transición: sin fila del grifo, el mensaje del flag viejo
  const flagMensaje = nombre => textoMensaje(remotos[nombre]);
  const alCambiarFlags = fn => { oyentes.push(fn); };
  const comparaVersion = (a, b) => { const x = String(a).split('-')[0].split('.').map(Number), y = String(b).split('-')[0].split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };

  // la franja de arriba: mantenimiento o versión vieja
  let franja = null;
  // mantenimiento: la fila del grifo (config) o, mientras dure la transición y no la haya, la de flags
  function mantenimiento() {
    const g = grifoFila('mantenimiento'), m = remotos.mantenimiento;
    if (g) return { abierto: !!g.abierto, mensaje: grifoMensaje('mantenimiento') };   // con fila del grifo, manda el grifo (cerrarlo en Config quita la franja)
    return { abierto: !!(m && m.valor), mensaje: flagMensaje('mantenimiento') };
  }
  function versionMinima() {
    const c = config['version-minima'], v = remotos['version-minima'];
    return (c && c.version) || (v && v.dato) || '';
  }
  function avisos() {
    const man = mantenimiento(), min = versionMinima();
    const t = man.abierto ? (man.mensaje || 'Estamos de mantenimiento: puede que algo no funcione.')
      : min && comparaVersion(NUCLEO.version, min) < 0 ? 'Hay una versión nueva del juego: recarga para seguir.' : '';
    if (!t) { if (franja) { franja.remove(); franja = null; } return; }
    const traduce = typeof tr === 'function' && !(man.abierto && man.mensaje) ? tr : x => x;
    if (!franja) {
      franja = document.createElement('div'); franja.id = 'franja-flags'; franja.setAttribute('role', 'status');
      franja.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99990;background:#ffcb3d;color:#20102c;font:700 14px/1.3 system-ui,sans-serif;padding:8px 12px;text-align:center;border-bottom:3px solid #20102c';
      document.body.append(franja);
    }
    franja.textContent = traduce(t) + ' ';
    if (!man.abierto) {
      const b = document.createElement('button'); b.textContent = typeof tr === 'function' ? tr('RECARGAR') : 'RECARGAR';
      b.style.cssText = 'font:800 13px system-ui,sans-serif;padding:4px 10px;border-radius:8px;border:2px solid #20102c;background:#fff;color:#20102c;cursor:pointer';
      b.onclick = async () => {
        try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* sin sw */ }
        try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* sin caché */ }
        location.reload();
      };
      franja.append(b);
    }
  }

  const URL_REST = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/', CLAVE_REST = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
  // { ok, json() } con el tope de 15 s también sobre el cuerpo (con RED_TOPE.pide el r.json() posterior no lo tendría)
  const pide = async tabla => { const { r, cuerpo } = await RED_TOPE.pideTexto(URL_REST + tabla, { cache: 'no-store', headers: { apikey: CLAVE_REST } }); return { ok: r.ok, json: () => JSON.parse(cuerpo) }; };
  const vale = f => (f.juego === '*' || f.juego === juegoActual) && (f.plataforma === undefined || f.plataforma === '*' || f.plataforma === plataforma);
  const puntosDe = f => (f.juego === '*' ? 0 : 2) + (f.plataforma === undefined || f.plataforma === '*' ? 0 : 1);
  // de las filas que valen aquí, gana la más concreta (juego pesa más que plataforma); fila(f) da el valor a guardar
  function masConcretas(filas, nombreDe, fila) {
    const v = {}, puntos = {};
    for (const f of filas) {
      if (!vale(f)) continue;
      const n = nombreDe(f), p = puntosDe(f);
      if (!(n in puntos) || p > puntos[n]) { puntos[n] = p; v[n] = fila(f); }
    }
    return v;
  }
  async function leerConfig() {   // sin la tabla (o sin red) se queda la última; sin la columna `plataforma` (aún no creada) se pide sin ella
    try {
      let rc = await pide('config_servidor?select=clave,juego,plataforma,valor');
      if (!rc.ok) rc = await pide('config_servidor?select=clave,juego,valor');
      if (rc.ok) return masConcretas(await rc.json(), f => f.clave, f => f.valor);
    } catch (e) { /* sin red */ }
    return config;
  }
  async function leerFlags() {
    // en el ordenador de pruebas no se leen; la app de Android también se llama «localhost» por dentro (Capacitor) y SÍ los lee (ADR 311)
    if (!/^https?:$/.test(location.protocol) || (!NUCLEO.nativa && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname))) return;
    try {
      const r = await pide('flags?select=nombre,juego,plataforma,valor,porcentaje,mensaje,mensaje_en,dato');
      if (!r.ok) { reintentar(); return; }
      const v = masConcretas(await r.json(), f => f.nombre, f => ({ valor: f.valor, porcentaje: f.porcentaje, mensaje: f.mensaje, mensaje_en: f.mensaje_en, dato: f.dato }));
      const c = await leerConfig();
      const cambio = JSON.stringify(v) !== JSON.stringify(remotos) || JSON.stringify(c) !== JSON.stringify(config);
      remotos = v; config = c; ultimaLectura = Date.now(); fallos = 0;
      try { localStorage.setItem(GUARDADOS, JSON.stringify({ r: v, c })); } catch (e) { /* sin guardar */ }
      avisos();
      if (cambio) oyentes.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
    } catch (e) { reintentar(); }   // sin red: se queda el último valor y se vuelve a probar pronto
  }

  Object.assign(NUCLEO, { flag, flagRemoto, configRemota, flagMensaje, grifo, grifoMensaje, grifosDev, alCambiarFlags, flagsDev, leerFlags });
  if (!/[?&]sinflags\b/.test(location.search)) {   // el comparador de partidas lo apaga para no depender de la red
    NUCLEO.alCargar(() => { avisos(); leerFlags(); });   // al acabar de cargar la página y su código (ADR 093)
    setInterval(leerFlags, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ultimaLectura > 5 * 60 * 1000) leerFlags(); });
  }
})();

;
// Fans Of · FLOTANTES_REGLAS: las reglas puras de los botones fijos de core que se mueven a un borde de la pantalla (tarea #362, ADR 217): qué
// borde queda al soltar, dónde va el elemento sin salirse ni meterse en las zonas seguras, cómo se aparta el que llega para no montarse en otro
// y a dónde va al moverlo desde el panel DEV. Sin DOM, sin almacenamiento y sin reloj: las usa la página (flotantes.js) y se prueban en Node
// (tests/core/flotantes.test.mjs).
// Un sitio es { borde, a, d }: el borde ('izq', 'der', 'arriba', 'abajo'), dónde cae el centro a lo largo del borde (a, de 0 a 1: de arriba abajo
// o de izquierda a derecha) y, solo en los sitios de serie, unos px más allá (d) para ir pegado a otro. Un rectángulo es { x, y, ancho, alto }.
// Una pantalla es { ancho, alto, seguro: { izq, der, arriba, abajo } } (las zonas seguras del móvil, en px).
'use strict';
const FLOTANTES_REGLAS = (() => {
  const BORDES = Object.freeze(['izq', 'der', 'arriba', 'abajo']);
  const lateral = b => b === 'izq' || b === 'der';   // en los bordes de los lados el elemento corre de arriba abajo
  const limita = (v, min, max) => Math.max(min, Math.min(max, v));
  const fraccion = v => limita(Math.round(v * 1000) / 1000, 0, 1);

  // ¿es un sitio bien formado? Lo guardado llega del navegador: se mira antes de usarlo
  const valido = s => !!s && BORDES.includes(s.borde) && Number.isFinite(s.a) && s.a >= 0 && s.a <= 1 && (s.d === undefined || Number.isFinite(s.d));

  // el borde más cerca del punto (x, y) en una pantalla de ancho × alto
  function bordeCercano(x, y, ancho, alto) {
    const d = { izq: x, der: ancho - x, arriba: y, abajo: alto - y };
    return BORDES.reduce((m, b) => (d[b] < d[m] ? b : m));
  }
  // el sitio que queda al soltar con el centro del elemento en (x, y)
  function sitioAlSoltar(x, y, pantalla) {
    const borde = bordeCercano(x, y, pantalla.ancho, pantalla.alto);
    return Object.freeze({ borde, a: fraccion(lateral(borde) ? y / pantalla.alto : x / pantalla.ancho) });
  }
  // el sitio al mandarlo a otro borde desde el panel DEV: en un borde de la misma orientación conserva su a (abajo a la derecha → arriba a la
  // derecha); si cambia de orientación, a media altura (o anchura). Sin sitio de antes, al medio
  function sitioAlMover(actual, borde) {
    const sigue = valido(actual) && lateral(actual.borde) === lateral(borde);
    return Object.freeze({ borde, a: sigue ? actual.a : 0.5 });
  }
  // entre qué valores puede ir la esquina de arriba a la izquierda: dentro de la pantalla, fuera de las zonas seguras y a `hueco` px del borde
  function limites(tam, pantalla, hueco) {
    const s = pantalla.seguro;
    return { x0: s.izq + hueco, x1: pantalla.ancho - s.der - hueco - tam.ancho, y0: s.arriba + hueco, y1: pantalla.alto - s.abajo - hueco - tam.alto };
  }
  // el rectángulo de un elemento de tamaño `tam` en ese sitio. fuera: px de más hacia dentro (en los lados, junto al marco del juego)
  function rectDe(sitio, tam, pantalla, { hueco = 0, fuera = 0 } = {}) {
    const L = limites(tam, pantalla, hueco);
    const centro = sitio.a * (lateral(sitio.borde) ? pantalla.alto : pantalla.ancho) + (sitio.d || 0);
    const pegado = { izq: L.x0 + fuera, der: L.x1 - fuera, arriba: L.y0, abajo: L.y1 }[sitio.borde];
    const r = { ancho: tam.ancho, alto: tam.alto };
    if (lateral(sitio.borde)) return Object.assign(r, { x: limita(pegado, L.x0, L.x1), y: limita(centro - tam.alto / 2, L.y0, L.y1) });
    return Object.assign(r, { x: limita(centro - tam.ancho / 2, L.x0, L.x1), y: limita(pegado, L.y0, L.y1) });
  }
  // ¿se tocan dos rectángulos (con `sep` px de aire)?
  const cruzan = (p, q, sep) => p.x < q.x + q.ancho + sep && q.x < p.x + p.ancho + sep && p.y < q.y + q.alto + sep && q.y < p.y + p.alto + sep;
  // el que llega se aparta a lo largo de su borde lo justo para no montarse en `otros`; si no cabe en ningún hueco, se queda donde cayó
  function aparta(rect, otros, borde, lim, sep = 4) {
    const choca = r => otros.some(o => cruzan(r, o, sep));
    if (!choca(rect)) return rect;
    const eje = lateral(borde) ? 'y' : 'x', largo = lateral(borde) ? 'alto' : 'ancho';
    const libres = otros.flatMap(o => [o[eje] - sep - rect[largo], o[eje] + o[largo] + sep])
      .filter(v => v >= lim[eje + '0'] && v <= lim[eje + '1'])
      .map(v => Object.assign({}, rect, { [eje]: v }))
      .filter(r => !choca(r));
    libres.sort((p, q) => Math.abs(p[eje] - rect[eje]) - Math.abs(q[eje] - rect[eje]));
    return libres[0] || rect;
  }
  // el sitio que guarda un rectángulo ya colocado en ese borde (su centro, en fracción del borde)
  function sitioDeRect(rect, borde, pantalla) {
    return Object.freeze({ borde, a: fraccion(lateral(borde) ? (rect.y + rect.alto / 2) / pantalla.alto : (rect.x + rect.ancho / 2) / pantalla.ancho) });
  }
  // qué sitio manda: lo guardado, salvo cuando el juego tiene su propio sitio de serie para ese botón y lo guardado se movió en otro
  // sitio (página): entonces manda el del juego (Taxi aparta DEV de sus mandos; tarea #362). `donde` va guardado con el sitio.
  function elige(guardado, delJuego, serie, donde) {
    if (valido(guardado) && (!delJuego || guardado.donde === donde)) return guardado;
    return delJuego || serie || null;
  }
  return Object.freeze({ BORDES, valido, elige, bordeCercano, sitioAlSoltar, sitioAlMover, limites, rectDe, aparta, sitioDeRect });
})();
if (typeof module !== 'undefined') module.exports = FLOTANTES_REGLAS;

;
// Fans Of · FLOTANTES: en la página, los botones fijos de core (el botón DEV, la pestaña de comentarios y PROTOTIPO) se arrastran con el dedo o
// el ratón y, al soltarlos, se pegan al borde más cercano, a la altura (o anchura) donde se soltaron; las etiquetas que no reciben toques (la
// versión de la alfa y los fps) se mandan a otro borde desde el panel DEV (FLOTANTES.mueve). Tarea #362, ADR 217. Las reglas son puras y están
// en flotantes-reglas.js (FLOTANTES_REGLAS, también como FLOTANTES.reglas); aquí, el DOM, lo guardado y los toques.
// DE MOMENTO SOLO EN LA ALFA, EN LOCAL (NUCLEO.alfa o NUCLEO.desarrollo) Y EN LA APP DE ANDROID CON EL PANEL DEV (rol «alfa», ADR 316): fuera,
// movible() devuelve null y cada botón sigue como siempre, con su hoja y sin arrastre. Se abrirá para todos cuando Pepins lo dé por bueno (ADR 217).
// Un toque sigue siendo un toque: solo se arrastra pasado UMBRAL px. Los gestos sobre un flotante no son del juego: sus pointerdown, move, up y
// cancel no suben a la página (los clics, sí, como siempre). La posición se recuerda por id en el navegador (todos los juegos comparten
// origen). Un juego cambia el sitio de serie de uno con FLOTANTES.deSerie(id, sitio).
'use strict';
const FLOTANTES = (() => {
  const R = FLOTANTES_REGLAS;
  const enAppDePruebas = () => !!NUCLEO.nativa && typeof NUCLEO.panelDev === 'function' && NUCLEO.panelDev();   // la app con una cuenta de probador (ADR 316)
  const activo = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo || enAppDePruebas());
  const CLAVE = 'fansof-flotantes', UMBRAL = 6;
  const todos = new Map();   // id → { el, id, serie, hueco, fuera, junto, alColocar, arrastrando }
  const deSerieJuego = {};   // los sitios de serie que cambia el juego (deSerie)

  function lee() {
    try { const g = JSON.parse(localStorage.getItem(CLAVE)); return g && typeof g === 'object' && !Array.isArray(g) ? g : {}; } catch (e) { return {}; /* sin almacenamiento o el dato roto: cada uno a su sitio de serie */ }
  }
  const guardados = lee();
  // { guardado: false } sin almacenamiento: el sitio vale hasta recargar
  function guarda() {
    try { localStorage.setItem(CLAVE, JSON.stringify(guardados)); return { guardado: true }; } catch (e) { return { guardado: false, motivo: e.name }; }
  }
  const estilo = document.createElement('style');
  estilo.textContent = '[data-flotante] { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-user-drag: none; } [data-flotante][data-arrastrando] { opacity: 1 !important; cursor: grabbing; }';

  let seguro = null;   // las zonas seguras (env(safe-area-inset-*)), medidas una vez y otra en cada cambio de tamaño
  function zonasSeguras() {
    if (seguro) return seguro;
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.append(p); const c = getComputedStyle(p);
    seguro = { arriba: parseFloat(c.paddingTop) || 0, der: parseFloat(c.paddingRight) || 0, abajo: parseFloat(c.paddingBottom) || 0, izq: parseFloat(c.paddingLeft) || 0 };
    p.remove(); return seguro;
  }
  const pantalla = () => ({ ancho: document.documentElement.clientWidth || innerWidth, alto: document.documentElement.clientHeight || innerHeight, seguro: zonasSeguras() });
  const tamDe = el => ({ ancho: el.offsetWidth, alto: el.offsetHeight });
  const rectVisto = el => { const b = el.getBoundingClientRect(); return b.width && b.height ? { x: b.left, y: b.top, ancho: b.width, alto: b.height } : null; };
  const pon = (el, x, y) => Object.assign(el.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', right: 'auto', bottom: 'auto', transform: 'none' });
  const donde = () => (typeof location !== 'undefined' ? location.pathname : '');   // la página: lo movido en un juego no pisa el sitio de serie propio de otro (R.elige)
  const sitioDe = id => R.elige(guardados[id], deSerieJuego[id], todos.has(id) ? todos.get(id).serie : null, donde());
  // lo que se guarda de un sitio: con la página si este juego tiene su propio sitio de serie para ese botón
  const conDonde = (id, sitio) => (deSerieJuego[id] ? { ...sitio, donde: donde() } : sitio);

  // lo que ocupan los demás que se ven (con lo que va con ellos, como la versión bajo la pestaña), para no montarse encima
  const otrosRects = r => [...todos.values()].filter(o => o !== r && !o.arrastrando && o.el.isConnected)
    .flatMap(o => [o.el, o.junto].filter(Boolean).map(rectVisto)).filter(Boolean);
  // dónde va en ese sitio: pegado al borde y apartado de los demás
  function rectEn(r, sitio) {
    r.el.dataset.borde = sitio.borde;   // la hoja de cada uno gira o ajusta las esquinas según el borde (antes de medirlo)
    const p = pantalla(), tam = tamDe(r.el);
    if (!tam.ancho && !tam.alto) return null;   // oculto: se coloca al volver a verse (lo avisa el ResizeObserver)
    const rect = R.rectDe(sitio, tam, p, { hueco: r.hueco, fuera: r.fuera ? r.fuera(sitio.borde) : 0 });
    return R.aparta(rect, otrosRects(r), sitio.borde, R.limites(tam, p, r.hueco));
  }
  // lo pone en su sitio (el guardado o el de serie): al crearlo, al cambiar la pantalla o su tamaño, con deSerie y al moverlo
  function coloca(r) {
    if (r.arrastrando || !r.el.isConnected) return;
    const sitio = sitioDe(r.id), rect = rectEn(r, sitio);
    if (!rect) return;
    pon(r.el, rect.x, rect.y);
    if (r.alColocar) r.alColocar(sitio.borde, rect);
  }
  // al soltar: el borde más cercano al centro del elemento tal como iba, sin montarse, y se guarda
  function suelta(r) {
    const b = r.el.getBoundingClientRect(), p = pantalla();
    const sitio = R.sitioAlSoltar(b.left + b.width / 2, b.top + b.height / 2, p);
    const rect = rectEn(r, sitio);
    if (rect) { guardados[r.id] = conDonde(r.id, R.sitioDeRect(rect, sitio.borde, p)); guarda(); }
    coloca(r);
  }
  // mientras se arrastra, sigue al dedo (por donde se cogió) sin salirse de la pantalla
  function sigue(r, x, y) {
    const p = pantalla(), t = tamDe(r.el);
    pon(r.el, Math.max(0, Math.min(p.ancho - t.ancho, x)), Math.max(0, Math.min(p.alto - t.alto, y)));
  }

  // el arrastre: un toque es un toque (su clic va como siempre); pasado UMBRAL px se arrastra y el clic que venga detrás no cuenta
  function escucha(r) {
    const el = r.el; let ini = null, tragar = false;
    el.draggable = false; el.addEventListener('dragstart', e => e.preventDefault());   // un enlace (PROTOTIPO) no se arrastra como enlace
    const deEste = e => ini && e.pointerId === ini.id;
    const acaba = soltado => {
      ini = null; if (!r.arrastrando) return;
      r.arrastrando = false; delete el.dataset.arrastrando; tragar = soltado;   // solo un arrastre soltado trae detrás un clic que no cuenta
      if (soltado) suelta(r); else coloca(r);   // cancelado o perdido (se escondió): vuelve a su sitio
    };
    el.addEventListener('pointerdown', e => {
      e.stopPropagation(); if (e.button > 0) return;
      const b = el.getBoundingClientRect();
      ini = { x: e.clientX, y: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top, id: e.pointerId }; tragar = false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      e.stopPropagation(); if (!deEste(e)) return;
      if (!r.arrastrando && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < UMBRAL) return;
      if (!r.arrastrando) { r.arrastrando = true; el.dataset.arrastrando = ''; }
      sigue(r, e.clientX - ini.dx, e.clientY - ini.dy); e.preventDefault();
    });
    el.addEventListener('pointerup', e => { e.stopPropagation(); if (deEste(e)) acaba(true); });
    el.addEventListener('pointercancel', e => { e.stopPropagation(); if (deEste(e)) acaba(false); });
    el.addEventListener('lostpointercapture', e => { if (deEste(e)) acaba(false); });
    el.addEventListener('click', e => { if (!tragar) return; tragar = false; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  }

  // movible(el, { id, borde, a, d, hueco, fuera, junto, arrastre, alColocar }), con el ya en la página. borde, a y d: su sitio de serie ·
  // hueco: px al borde (6; 0 para una pestaña pegada) · fuera(borde): px de más hacia dentro · junto: otro elemento que va con él (cuenta para
  // no montarse) · arrastre: false para lo que no recibe toques (se mueve con mueve) · alColocar(borde, rect): para mover lo que va con él.
  // Devuelve { coloca } para recolocarlo cuando cambia lo que mira `fuera`, o null fuera de la alfa y de local (el elemento sigue como siempre).
  function movible(el, { id, borde, a, d = 0, hueco = 6, fuera = null, junto = null, arrastre = true, alColocar = null }) {
    if (!activo()) return null;
    if (!estilo.isConnected) document.head.append(estilo);
    const r = { el, id, serie: Object.freeze({ borde, a, d }), hueco, fuera, junto, alColocar, arrastrando: false };
    todos.set(id, r); el.dataset.flotante = id;
    if (arrastre) escucha(r);
    coloca(r);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => coloca(r)).observe(el);   // cambia su texto, llega la letra o vuelve a verse
    return { coloca: () => coloca(r) };
  }
  // manda uno a otro borde (el panel DEV, para la versión y los fps); se guarda aunque aún no esté en la página
  function mueve(id, borde) {
    guardados[id] = conDonde(id, R.sitioAlMover(sitioDe(id), borde));
    const g = guarda();
    if (todos.has(id)) coloca(todos.get(id));
    return g;
  }
  // un juego cambia el sitio de serie de uno (lo que se haya movido sigue mandando)
  function deSerie(id, sitio) {
    deSerieJuego[id] = sitio;
    if (todos.has(id)) coloca(todos.get(id));
  }
  // todos a su sitio de serie (utilidad del panel DEV)
  function reinicia() {
    for (const k of Object.keys(guardados)) delete guardados[k];
    const g = guarda(); todos.forEach(coloca);
    return g;
  }
  window.addEventListener('resize', () => { seguro = null; todos.forEach(coloca); });
  return Object.freeze({ reglas: R, activo, movible, mueve, deSerie, reinicia });
})();

;
// Fans Of · MODO DIRECTO: deja la pantalla limpia para grabar o emitir en directo. Con él encendido no se ve nada de desarrollo ni de
// pruebas (el botón y el panel DEV, el «!» de reportar, la franja de la alfa, los fps) ni las pestañas de comentarios y PROTOTIPO.
// Solo esconde (una clase en <html> y una hoja de estilos), así que vale aunque cada cosa aparezca más tarde y se deshace al momento.
// Se recuerda en este navegador. El interruptor es una fila de Opciones (DIRECTO.fila), y solo le sale a quien ve cosas de pruebas.
'use strict';
const DIRECTO = (() => {
  const CLAVE = 'fansof-directo', CLASE = 'fo-directo';
  const ESCONDE = ['#dev-boton', '#dev-panel', '#rp-boton', '#alfa-franja', '#rend-fps', '#medidor', '#fb-pestana', '#fb-ver', '#fo-prototipo'];
  let encendido = false;
  try { encendido = localStorage.getItem(CLAVE) === '1'; } catch (e) { console.error('Modo directo: no se puede leer lo guardado: ' + e.message); }
  const activo = () => encendido;
  const aplica = si => { document.documentElement.classList.toggle(CLASE, si); };
  function pon(si) {
    encendido = si;
    try { localStorage.setItem(CLAVE, si ? '1' : '0'); } catch (e) { console.error('Modo directo: no se puede recordar: ' + e.message); }
    aplica(si);   // aunque no se recuerde, se aplica en esta partida
  }
  // ¿a quién le sale el interruptor? A quien tiene panel DEV (alfa, local o rol «alfa») o el rol «admin» (el «!»); y siempre que esté
  // encendido, para poder apagarlo
  function puede() {
    const panel = typeof NUCLEO !== 'undefined' && typeof NUCLEO.panelDev === 'function' && NUCLEO.panelDev();
    const admin = typeof CUENTA !== 'undefined' && !!CUENTA.roles && CUENTA.roles.tiene('admin');
    return activo() || !!panel || admin;
  }
  const fila = () => (puede() ? OPCIONES.interruptor(IDIOMA.tr('Modo directo'), IDIOMA.tr('Para grabar en directo: esconde los botones de pruebas.'), activo, pon) : null);

  const estilo = document.createElement('style');
  estilo.id = 'fo-directo-estilo';
  estilo.textContent = ESCONDE.map(s => `html.${CLASE} ${s}`).join(',') + '{display:none !important}';
  document.head.appendChild(estilo);
  aplica(activo());
  return Object.freeze({ activo, pon, puede, fila });
})();

;
// Fans Of · SONIDO Y MÚSICA: todo se crea con código, sin archivos de sonido.
// Aquí están el altavoz, los efectos comunes (SFX), play('nombre') y el motor que toca las canciones de core/js/serie/canciones.js.
//
// Cada juego dice (en su propio código):
//   sonidoApagado()   true si el jugador lo ha silenciado
//   volGeneral()      cuánto suena todo, de 0 a 1 (0 si está silenciado)
//   volMusica()       cuánto suena la música respecto a lo demás, de 0 a 1
//   musicUpdate()     qué canción toca en cada momento: llama a musicSet('nombre') y pone M.tmT (prisa) cuando quiera
// y avisa con applyVolume() cuando cambia el volumen o el silencio. Un juego añade sus efectos con Object.assign(SFX, {…})
// o tocando notas sueltas con tone() y noise(). Con M.shepard = true, una canción no vuelve a empezar: sigue subiendo de tono sin fin.
'use strict';
/* =========================================================
   AUDIO (synthesised, no files)
   ========================================================= */
let AC = null, master = null, noiseBuf = null;
function audioInit() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination); applyVolume();
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      musicInit();
    }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { AC = null; }
}
function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
  if (!AC || !(vol > 0)) return;   // con los efectos a 0 no suena nada: la rampa exponencial no admite el 0 y rompía el toque de los botones
  const t = AC.currentTime + delay; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq = 1200, ftype = 'lowpass', delay = 0) {
  if (!AC || !(vol > 0)) return;
  const t = AC.currentTime + delay; const s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
}
const SFX = {
  deploy: (v = 1) => { tone(560, 200, 0.18, 'sine', 0.22 * v); noise(0.1, 0.08 * v, 900); },
  land: (v = 1) => { noise(0.16, 0.22 * v, 500); tone(150, 60, 0.14, 'sine', 0.25 * v); },
  hit: () => noise(0.06, 0.1, 2400, 'bandpass'),
  acorn: () => tone(900, 520, 0.08, 'triangle', 0.07),
  carrot: () => tone(700, 380, 0.1, 'triangle', 0.08),
  laser: () => tone(1500, 320, 0.12, 'square', 0.035),
  eyelaser: () => tone(900, 200, 0.18, 'sawtooth', 0.05),
  plasma: () => tone(720, 260, 0.14, 'sawtooth', 0.04),
  boom: () => { noise(0.7, 0.5, 650); tone(95, 40, 0.55, 'sine', 0.4); },
  jump: () => tone(220, 900, 0.35, 'triangle', 0.16),
  slam: () => { noise(0.35, 0.4, 420); tone(120, 45, 0.3, 'sine', 0.35); },
  womp: () => { tone(320, 290, 0.26, 'sawtooth', 0.09); tone(270, 170, 0.55, 'sawtooth', 0.09, 0.28); },
  despido: () => { tone(500, 500, 0.08, 'square', 0.06); tone(500, 500, 0.08, 'square', 0.06, 0.12); },
  poof: () => { noise(0.16, 0.1, 1600); tone(620, 300, 0.1, 'sine', 0.06); },
  clank: () => { noise(0.12, 0.12, 3000, 'highpass'); tone(260, 180, 0.12, 'square', 0.04); },
  deny: () => tone(190, 140, 0.13, 'square', 0.07),
  heal: () => { tone(660, 990, 0.18, 'sine', 0.06); tone(990, 1320, 0.2, 'sine', 0.05, 0.08); },
  summon: () => { tone(160, 320, 0.4, 'sawtooth', 0.06); tone(240, 480, 0.4, 'triangle', 0.06, 0.1); },
  wail: () => { tone(900, 1400, 0.25, 'sawtooth', 0.05); tone(1400, 700, 0.35, 'sawtooth', 0.05, 0.22); },
  revive: () => { tone(220, 660, 0.3, 'triangle', 0.08); noise(0.2, 0.06, 1500); },
  eject: () => { tone(300, 900, 0.2, 'square', 0.07); noise(0.15, 0.15, 1200); },
  trash: () => { noise(0.18, 0.2, 900); tone(220, 90, 0.18, 'sine', 0.18); },
  select: () => tone(660, 880, 0.07, 'triangle', 0.08),
  pop: () => tone(880, 1400, 0.08, 'sine', 0.06),
  gun: () => noise(0.05, 0.08, 3200, 'bandpass'),
  snipe: () => { tone(1800, 200, 0.22, 'sawtooth', 0.06); noise(0.12, 0.12, 2400, 'highpass'); },
  zap: () => { noise(0.18, 0.16, 4000, 'highpass'); tone(1200, 300, 0.16, 'square', 0.05); },
  note: () => tone(pick([523, 587, 659, 784, 880]), 0, 0.14, 'square', 0.05),
  card: () => { noise(0.06, 0.08, 5000, 'highpass'); tone(500, 900, 0.08, 'triangle', 0.05); },
  hack: () => { for (let i = 0; i < 5; i++) tone(rand(300, 1600), 0, 0.04, 'square', 0.04, i * 0.05); },
  blink: () => { tone(1400, 400, 0.14, 'sine', 0.08); noise(0.1, 0.06, 3000, 'highpass'); },
  shield: () => tone(500, 1000, 0.18, 'sine', 0.05),
  levelup: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.07)),
  hype: () => { tone(660, 990, 0.12, 'square', 0.06); tone(990, 1320, 0.14, 'square', 0.06, 0.1); },
  roll: () => { for (let i = 0; i < 4; i++) noise(0.03, 0.08, 2600, 'bandpass', i * 0.05); tone(700, 1000, 0.1, 'triangle', 0.05, 0.22); },
  laugh: () => [0, 0.11, 0.22].forEach(d => tone(420, 300, 0.09, 'square', 0.05, d)),
  blip: () => { tone(880, 880, 0.05, 'square', 0.035); tone(1320, 1320, 0.05, 'square', 0.03, 0.05); },
  missile: () => { noise(0.25, 0.12, 1800, 'bandpass'); tone(300, 900, 0.22, 'sawtooth', 0.04); },
  horn: () => { tone(330, 330, 0.25, 'sawtooth', 0.07); tone(440, 440, 0.3, 'sawtooth', 0.06, 0.05); },
  tick: () => tone(660, 660, 0.1, 'square', 0.09),
  go: () => { tone(880, 1320, 0.3, 'square', 0.1); noise(0.3, 0.1, 2000); },
  crown: () => { tone(784, 1568, 0.35, 'triangle', 0.14); tone(1046, 1046, 0.3, 'triangle', 0.1, 0.12); },
  sad: () => { tone(330, 300, 0.3, 'triangle', 0.12); tone(262, 220, 0.45, 'triangle', 0.12, 0.25); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.24, 'square', 0.08, i * 0.11)),
  lose: () => [392, 370, 349, 294].forEach((f, i) => tone(f, f * 0.97, 0.38, 'sawtooth', 0.08, i * 0.32)),
};
const THROTTLE = { blip: 70, missile: 120, heal: 250, trash: 80, hit: 45, acorn: 60, laser: 60, plasma: 60, carrot: 60, eyelaser: 60, poof: 50, clank: 50, pop: 70, gun: 60, note: 90, card: 90, zap: 80, shield: 300, roll: 120, laugh: 1500 };
const lastPlay = {};
function play(name, ...a) {
  if (!AC || sonidoApagado()) return;
  const now = performance.now(); if (lastPlay[name] && now - lastPlay[name] < (THROTTLE[name] || 25)) return; lastPlay[name] = now;
  try { SFX[name](...a); } catch (e) { /* ignore */ }
}

/* =========================================================
   MUSIC (synthesised, no files): menu, one theme per faction, boss, last-minute rush, win / lose jingles
   Las canciones están en core/js/serie/canciones.js; aquí está el motor que las toca.
   ========================================================= */
const M = { name: null, trk: null, out: null, bus: null, lp: null, step: 0, bar: 0, next: 0, tm: 1, tmT: 1, want: undefined, duck: false, timer: null, shepard: false, shx: 0 };
function applyVolume() { if (master) master.gain.value = volGeneral(); if (M.bus) M.bus.gain.value = volMusica(); }
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function degMidi(T, d) { const n = T.sc.length, o = Math.floor(d / n); return T.tonic + T.sc[d - o * n] + 12 * o; }
function musicInit() {
  M.bus = AC.createGain(); M.lp = AC.createBiquadFilter(); M.lp.type = 'lowpass'; M.lp.frequency.value = 18000;
  M.bus.connect(M.lp); M.lp.connect(master);
  try { const comp = AC.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; master.disconnect(); master.connect(comp); comp.connect(AC.destination); } catch (e) { /* sin compresor */ }
  applyVolume();
  if (!M.timer) M.timer = setInterval(musicPump, 40);
}
function mnote(out, f, t, dur, type, vol, o = {}) {
  const osc = AC.createOscillator(), g = AC.createGain(); osc.type = type; osc.frequency.value = f;
  const a = o.att || 0.01, r = o.rel || 0.08, tEnd = t + dur, tA = Math.min(t + a, tEnd);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, tA);
  if (o.dec) { const tD = Math.min(tA + o.dec, tEnd); if (tD > tA) g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * Math.pow(o.sus == null ? 0.3 : o.sus, (tD - tA) / o.dec)), tD); }
  g.gain.exponentialRampToValueAtTime(0.0001, tEnd + r);
  let node = osc;
  if (o.lp) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); node = fl; }
  node.connect(g); g.connect(out);
  osc.start(t); osc.stop(tEnd + r + 0.05);
  if (o.det) { // segundo oscilador desafinado: sonido más grueso
    const o2 = AC.createOscillator(); o2.type = type; o2.frequency.value = f; o2.detune.value = o.det; let n2 = o2;
    if (o.lp) { const f2 = AC.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; o2.connect(f2); n2 = f2; }
    n2.connect(g); o2.start(t); o2.stop(tEnd + r + 0.05);
  }
}
function mnoise(out, t, dur, vol, freq, type = 'bandpass') {
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.08); s.stop(t + dur + 0.02);
}
const MDRUM = {
  k: (o, t, v) => { const os = AC.createOscillator(), g = AC.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(165, t); os.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); os.connect(g); g.connect(o); os.start(t); os.stop(t + 0.26); },
  s: (o, t, v) => { mnoise(o, t, 0.13, 0.5 * v, 1900); mnote(o, 190, t, 0.07, 'triangle', 0.3 * v, { rel: 0.05 }); },
  c: (o, t, v) => { [0, 0.012, 0.024].forEach(d => mnoise(o, t + d, 0.05, 0.3 * v, 1500)); mnoise(o, t + 0.036, 0.16, 0.35 * v, 1300); },
  h: (o, t, v) => mnoise(o, t, 0.04, 0.16 * v, 7500, 'highpass'),
  o: (o, t, v) => mnoise(o, t, 0.2, 0.16 * v, 7000, 'highpass'),
  t: (o, t, v) => { const os = AC.createOscillator(), g = AC.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(190, t); os.frequency.exponentialRampToValueAtTime(95, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); os.connect(g); g.connect(o); os.start(t); os.stop(t + 0.4); },
  X: (o, t, v) => mnoise(o, t, 0.9, 0.3 * v, 4500, 'highpass'),
};
/* ---------- paradoja de Shepard (solo con M.shepard) ----------
   Cuando la canción ya ha sonado entera, en vez de volver a empezar sigue subiendo de tono para siempre. Cada nota suena en dos octavas
   a la vez: según sube, la de arriba se apaga y la de abajo entra; al subir una octava entera está justo donde empezó, y no se nota. */
const SHEP = { startLoop: 8, barsPerSemitone: 4 };   // las 8 primeras vueltas, tal cual; después, un semitono cada 4 compases
// cuánto ha subido el tono en este compás: [semitonos, reparto entre las dos octavas (0 a 1)]
function shepardOf(T, bar, loop) {
  const orig = Math.floor(loop / 4) % 2 === 1 ? (T.mod == null ? 2 : T.mod) : 0;
  if (!M.shepard || T.once || loop < SHEP.startLoop) return [orig, 0];
  const base = Math.floor((SHEP.startLoop - 1) / 4) % 2 === 1 ? (T.mod == null ? 2 : T.mod) : 0;   // el tono en el que acaba la canción
  const rise = (bar - SHEP.startLoop * T.prog.length) / SHEP.barsPerSemitone, r = ((rise % 12) + 12) % 12;
  return [base + r, r / 12];
}
// INSTRUMENTO DE LA MELODÍA (ADR 299): un juego puede dar a su canción `lead.inst`, un instrumento hecho de parciales
// [múltiplo de la nota, volumen, duración (s), onda] con su `ataque`, `desliza` (la nota empieza un poco fuera de tono y cae a la suya),
// `vib` (vaivén en Hz) y `filtro` (Hz, quita agudos). `largo` estira la caída en las notas largas. Sin `inst`, la melodía suena como siempre.
function minstr(out, I, f, t, vol, largo) {
  let o = out;
  if (I.filtro) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = I.filtro; fl.connect(out); o = fl; }
  for (const [m, v, d, onda] of I.parciales) {
    const fr = f * m, dur = d * largo, os = AC.createOscillator(), g = AC.createGain(); os.type = onda;
    os.frequency.setValueAtTime(fr * (I.desliza || 1), t); os.frequency.exponentialRampToValueAtTime(fr, t + 0.05);
    if (I.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = I.vib; lg.gain.value = fr * 0.006; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + I.ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g); g.connect(o); os.start(t); os.stop(t + dur + 0.02);
  }
}
// una nota con instrumento: sola o, con la paradoja en marcha, repartida entre su octava y la de abajo (como snote)
function sinstr(out, I, f, t, vol, largo) {
  const x = M.shx; if (x < 0.004) { minstr(out, I, f, t, vol, largo); return; }
  const up = Math.cos(x * Math.PI / 2), lo = Math.sin(x * Math.PI / 2);
  if (up > 0.03) minstr(out, I, f, t, vol * up, largo);
  if (lo > 0.03) minstr(out, I, f / 2, t, vol * lo, largo);
}
// una nota de la canción: sola o, con la paradoja en marcha, repartida entre su octava y la de abajo
function snote(out, f, t, dur, type, vol, o) {
  const x = M.shx; if (x < 0.004) { mnote(out, f, t, dur, type, vol, o); return; }
  const up = Math.cos(x * Math.PI / 2), lo = Math.sin(x * Math.PI / 2);
  if (up > 0.03) mnote(out, f, t, dur, type, vol * up, o);
  if (lo > 0.03) mnote(out, f / 2, t, dur, type, vol * lo, o);
}
// v0.9.16: cada tema es una canción de 8 vueltas (32 compases) antes de repetirse:
//   vuelta 0 = tema tal cual · 1 = más agudo y con segunda voz · 2 = pregunta y respuesta (la melodía se da la vuelta)
//   3 = respiro (melodía suelta, sin bombo al principio) y redoble para volver · 4 a 7 = lo mismo, un tono más alto
function musicStep(T, out, step, bar, loop, t, sd) {
  const bi = bar % T.prog.length, d = T.prog[bi], song = !T.once, sec = song ? loop % 4 : 0, odd = song ? sec === 1 : loop % 2 === 1;
  const [mod, shx] = song ? shepardOf(T, bar, loop) : [0, 0], hz = deg => midiHz(degMidi(T, deg) + mod);
  M.shx = shx;
  const last = bi === T.prog.length - 1, n7 = T.sc.length, tones = [d, d + 2, d + 4, d + n7];
  if (step === 0) {
    if (T.pad) { const vs = T.seven ? [d, d + 2, d + 4, d + 6] : [d, d + 2, d + 4]; vs.forEach(x => snote(out, hz(x), t, sd * 16 * 0.98, T.pad.wave, T.pad.vol / vs.length * (sec === 3 ? 2 : 1.6), { att: T.pad.att, rel: 0.3, lp: T.pad.lp, det: 6 })); }
    if (T.crash && bi === 0) MDRUM.X(out, t, 1);
    if (T.amb) T.amb(out, t, sd * 16, bar);   // el ambiente del sitio (olas, pájaros...): lo pone el juego en su canción, compás a compás (ADR 299)
  }
  // bajo
  for (const ev of T.B) if (ev.s === step) {
    const sh = T.bass.oct == null ? -n7 : T.bass.oct, deg = ev.v === 'r' ? d + sh : ev.v === 'f' ? d + 4 + sh : ev.v === 'o' ? d + sh + n7 : d + sh - n7;
    snote(out, hz(deg), t, ev.n * sd * 0.92, T.bass.wave, T.bass.vol, { att: 0.012, rel: 0.06, lp: T.bass.lp });
  }
  // batería (en el respiro, los dos primeros compases sin bombo; en el último, redoble para volver)
  if (T.drums) {
    const dv = (T.dv || 1) * (M.rush ? 1.1 : 1), brk = sec === 3 && bi < 2;
    for (const k in T.drums) if (T.drums[k][step] === 'x' && !(brk && (k === 'k' || k === 's' || k === 'c'))) MDRUM[k](out, t, dv);
    if (M.rush && !T.drums.h && step % 2 === 0) MDRUM.h(out, t, dv);       // en el último minuto se añaden hi-hats
    if (M.rush && T.drums.h && step % 2 === 1 && step % 4 !== 3) MDRUM.h(out, t, dv * 0.7);
    if (song && sec === 3 && last && step >= 12 && T.drums.k) MDRUM.s(out, t, dv * (0.55 + (step - 12) * 0.15));
    if (song && sec === 3 && last && step === 14 && T.drums.k) MDRUM.s(out, t + sd / 2, dv * 0.8);
  }
  // arpegio
  if (T.A && T.A[step] !== '.') snote(out, hz(tones[+T.A[step]] + (T.arp.oct || 0)), t, sd * T.arp.gate, T.arp.wave, T.arp.vol, { att: 0.005, rel: 0.05, lp: T.arp.lp });
  // melodía
  const Ld = T.lead, resp = sec === 2 && bi % 2 === 1, src = T.L[(resp ? bi + 2 : bi) % T.L.length];
  for (const ev of src) if (ev.s === step) {
    if (sec === 3 && ev.s % 4 !== 0) continue;   // respiro: solo las notas fuertes
    let v = ev.v === '?' ? pick([0, 1, 2, 4, 5, 7, 8, 9]) : ev.v;
    if (resp) v = 8 - v;                          // respuesta: la frase de otro compás, dada la vuelta
    const deg = v + (Ld.oct || 0) + (odd ? (Ld.up || 0) : 0);
    const dur = Math.max(ev.n * sd * (Ld.gate || 0.9) * (sec === 3 ? 2 : 1), Ld.min || 0), f = hz(deg);
    if (Ld.inst) {   // con instrumento: la caída se estira con la nota (hasta 2,2 veces) y la segunda voz va igual que la de siempre
      const largo = Math.min(2.2, Math.max(1, ev.n * sd / 0.4));
      sinstr(out, Ld.inst, f, t, Ld.vol, largo);
      if (sec === 1) sinstr(out, Ld.inst, hz(deg + 2), t, Ld.vol * 0.38, largo);
      continue;
    }
    if (Ld.bell) { snote(out, f, t, dur, 'sine', Ld.vol, { att: 0.004, rel: 0.4, dec: dur * 0.9, sus: 0.05 }); snote(out, f * 2.01, t, dur * 0.4, 'sine', Ld.vol * 0.3, { att: 0.002, rel: 0.2, dec: 0.2, sus: 0.05 }); }
    else snote(out, f, t, dur, Ld.wave, Ld.vol, { att: Ld.att || 0.012, rel: 0.07, lp: Ld.lp, det: Ld.det });
    if (sec === 1) snote(out, hz(deg + 2), t, dur, Ld.bell ? 'sine' : Ld.wave, Ld.vol * 0.38, { att: Ld.att || 0.012, rel: 0.07, lp: Ld.lp });   // segunda voz, una tercera por encima
  }
}
function musicSet(name, at) {
  if (!AC || !M.bus) return;
  const now = AC.currentTime, t0 = Math.max(now + 0.03, at || 0), old = M.out;
  if (old) { old.gain.setTargetAtTime(0, Math.max(now, at || now), 0.12); setTimeout(() => { try { old.disconnect(); } catch (e) { /* ya desconectado */ } }, Math.max(0, t0 - now) * 1000 + 2500); }
  M.name = name; M.trk = name ? TRACKS[name] : null; M.out = null;
  if (!M.trk) return;
  M.out = AC.createGain(); M.out.gain.setValueAtTime(0.0001, t0); M.out.gain.linearRampToValueAtTime(1, t0 + (M.trk.once ? 0.02 : 0.5)); M.out.connect(M.bus);
  M.step = 0; M.bar = 0; M.next = t0 + 0.02;
}
// programa las notas con un poco de antelación (así no se corta aunque el juego vaya justo)
function musicPump(limitOverride) {
  if (!AC || !M.trk) return;
  const T = M.trk, now = AC.currentTime;
  if (limitOverride === undefined && (sonidoApagado() || volMusica() === 0 || document.hidden)) { M.next = Math.max(M.next, now + 0.05); return; }
  if (limitOverride === undefined && M.next < now - 0.1) M.next = now + 0.03;
  const limit = typeof limitOverride === 'number' ? limitOverride : now + 0.3;
  while (M.next < limit && M.trk === T) {
    const sd = 60 / (T.bpm * M.tm) / 4, loop = Math.floor(M.bar / T.prog.length);
    M.rush = M.tmT > 1;
    musicStep(T, M.out, M.step, M.bar, loop, M.next + (M.step % 2 === 1 ? (T.swing || 0) * sd : 0), sd);
    M.next += sd; M.step++; M.tm += (M.tmT - M.tm) * 0.06;
    if (M.step >= 16) { M.step = 0; M.bar++; if (T.once && M.bar >= T.prog.length) { musicSet(T.next === 'menu' && SAVE.menuMus && TRACKS[SAVE.menuMus] ? SAVE.menuMus : T.next || null, M.next + 0.6); return; } }
  }
}
// el navegador solo deja sonar tras un toque: el primero arranca el audio (y con él la música)
for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, audioInit, { capture: true });

;
// Fans Of · SONIDOS DE ARCHIVO (ADR 077): efectos grabados (los que hace Yoshi, en mp3) tocados por el mismo altavoz que los de código
// (core/js/sistema/sonido.js), así que respetan el volumen y el silencio del juego. Un juego los registra al cargar y, al tocarlos, si el
// archivo aún no ha llegado o no se pudo leer, toca() devuelve false y el juego hace sonar su versión de código: nunca se queda mudo.
//   SONIDO_ARCHIVO.registra(nombre, url)   empieza a bajarlo y descifrarlo ya (sin esperar a que el jugador toque la pantalla)
//   SONIDO_ARCHIVO.toca(nombre, { vol, vel, retraso, salida })  →  true si ha sonado el archivo; false si no (suena el de repuesto)
//     salida: un nodo de audio propio en vez del altavoz común, para lo que suena desde un punto (con su distancia y su lado)
//   SONIDO_ARCHIVO.estado(nombre)          'sin-registrar' | 'cargando' | 'listo' | 'falla'
// SONIDO_ARCHIVO.crear({ descarga, descifra, contexto, salida, apagado }) hace uno con sus propias piezas (lo usan los tests).
// El url lleva su huella o el ?v= del juego (el juego lo pide con NUCLEO.ruta, ADR 276): el service worker guarda los archivos, y así uno nuevo no se queda tapado por el viejo.
'use strict';
const SONIDO_ARCHIVO = (() => {
  function crear({ descarga, descifra, contexto, salida, apagado }) {
    const sonidos = new Map();      // nombre -> { estado, buf, motivo }
    function registra(nombre, url) {
      if (sonidos.has(nombre)) return;
      const s = { estado: 'cargando', buf: null, motivo: '' };
      sonidos.set(nombre, s);
      Promise.resolve().then(() => descarga(url)).then(descifra)
        .then(buf => { if (!buf) throw new Error('no se pudo descifrar'); s.buf = buf; s.estado = 'listo'; })
        .catch(e => { s.estado = 'falla'; s.motivo = String((e && e.message) || e); });
    }
    function estado(nombre) { const s = sonidos.get(nombre); return s ? s.estado : 'sin-registrar'; }
    function toca(nombre, { vol = 1, vel = 1, retraso = 0, salida: destino = null } = {}) {
      const s = sonidos.get(nombre), ac = contexto(), out = destino || salida();
      if (!s || s.estado !== 'listo' || !ac || !out || apagado()) return false;
      try {
        const fuente = ac.createBufferSource(), g = ac.createGain();
        fuente.buffer = s.buf; fuente.playbackRate.value = vel; g.gain.value = vol;
        fuente.connect(g); g.connect(out); fuente.start(ac.currentTime + retraso);
        return true;
      } catch (e) {
        s.estado = 'falla'; s.motivo = String((e && e.message) || e);      // el altavoz no lo aceptó: desde ahora, el de repuesto
        return false;
      }
    }
    return { registra, estado, toca, motivo: nombre => (sonidos.get(nombre) || {}).motivo || '' };
  }

  // en el navegador: se baja con fetch y se descifra con un contexto sin sonido (OfflineAudioContext), que no necesita que el jugador
  // haya tocado la pantalla; el sonido ya descifrado vale para el altavoz de verdad (AC) cuando llegue
  function descargaWeb(url) {
    return fetch(url).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('HTTP ' + r.status + ' ' + url))));
  }
  function descifraWeb(bytes) {
    const Mudo = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
    if (!Mudo) return Promise.reject(new Error('este navegador no descifra audio'));
    // el Safari antiguo (webkitOfflineAudioContext) no devuelve promesa: avisa con funciones; el moderno hace las dos cosas
    return new Promise((bien, mal) => {
      const p = new Mudo(1, 1, 44100).decodeAudioData(bytes, bien, mal);
      if (p && typeof p.then === 'function') p.then(bien, mal);
    });
  }
  const web = crear({
    descarga: descargaWeb, descifra: descifraWeb,
    contexto: () => (typeof AC === 'undefined' ? null : AC),
    salida: () => (typeof master === 'undefined' ? null : master),
    apagado: () => typeof sonidoApagado === 'function' && sonidoApagado(),
  });
  return { crear, registra: web.registra, estado: web.estado, toca: web.toca, motivo: web.motivo };
})();

;
// Fans of Rumble · Balance: vida, daño, costes de CAOS y demás números de cada carta, facción y torre
'use strict';
/* =========================================================
   CONFIG: every balance number lives here
   ========================================================= */
const W = 540, H = 960, RES = 3, BG_RES = 2;

const CFG = {
  // pasivas de facción
  // mazo: 1 líder + 6 unidades
  cards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    bunny: null, squirrel: null, beaver: null, fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, twitchking: null, subswarm: null,
    hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null,
    hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null, cybermarine: null, nanobot: null,
    cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null,
    gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, stitchbrute: null, progamer: null, noobs: null,
    speedrunner: null, modder: null, coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null,
    vikingsquad: null, retromarine: null, ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null,
    doble: null, detective: null, heroe: null, spoiler: null, kaiju: null, huron: null, sombra: null, hater: null, arpia: null,
    dron: null, clickbait: null, campero: null, espia: null, paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null,
    sp_lapidas: null, sp_formol: null, sp_eternas: null, sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null,
    sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null, sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null,
    sp_confusion: null, sp_critico: null, sp_crunch: null, sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null,
    sp_parchefan: null, sp_cancelado: null, sp_taquilla: null, sp_maquillaje: null, sp_remake: null,
  },
  enemyCards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    becario: null, starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, descargabot: null,
    licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null, remasterbot: null, sp_despido: null, sp_cobro: null,
  },
  units: {   // las claves, en su orden, van vacías; cada juego pone las cifras de las suyas
    squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, twitchking: null, subswarm: null, hypebeast: null, viralbot: null,
    snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null,
    thundergod: null, medusa: null, minotaur: null, cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null,
    hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null,
    trollbot: null, stonks: null, chonkcat: null, skullknight: null, stitchbrute: null, becario: null, starbot: null, fallen: null,
    cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
    coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
    ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
    spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
    remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
    paparazzi: null,
  },
};

const TYPES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, becario: null,
  starbot: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, stitchbrute: null,
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null,
  siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null,
  fallen: null, cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, survivalbot: null,
};
const TOPS = { ceo: 64, presi: 64, sp_crunch: 46, sp_review: 46, sp_bellotas: 46, sp_botiquin: 46, sp_pulgas: 46, sp_lapidas: 46, sp_formol: 46, sp_eternas: 46, sp_donaciones: 46, sp_merienda: 46, sp_baneo: 46, sp_rayo: 46, sp_ambrosia: 46, sp_nerfeo: 46, sp_orbital: 46, sp_nanobots: 46, sp_update: 46, sp_gatos: 46, sp_likes: 46, sp_confusion: 46, sp_critico: 46, sp_energetica: 46, sp_ping: 46, sp_cartuchos: 46, sp_parchefan: 46, sp_cancelado: 46, sp_taquilla: 46, sp_maquillaje: 46, sp_remake: 46, sp_despido: 46, sp_cobro: 46, p_tower: 86, p_base: 106, e_tower: 88, e_base: 140, u_tower: 84, u_base: 110, s_tower: 88, s_base: 104, h_tower: 106, h_base: 112, c_tower: 78, c_base: 102, m_tower: 90, m_base: 112, o_tower: 88, o_base: 104, y_tower: 92, y_base: 124, k_tower: 80, k_base: 108, g_tower: 82, g_base: 102 };
// por piel de edificio: [boca de disparo x, altura] y proyectil [torre, base]
const SKINS = {
  p: { tower: [0, 68], base: [0, 70], shot: ['acorn', 'carrot'], chips: ['#8b5530', '#d39a5f', '#ff7a1a'] },
  u: { tower: [0, 66], base: [0, 80], shot: ['soulfire', 'soulfire'], glow: { tower: [0, 68, 22, '94,242,160'], base: [0, 22, 30, '94,242,160'] }, chips: ['#6b6a7d', '#efeadf', '#5ef2a0'] },
  e: { tower: [-8, 76], base: [-9, 121], shot: ['laser', 'eyelaser'], chips: ['#26314d', '#3c4b72', '#33e0ff', '#c3cbe0'] },
  s: { tower: [0, 70], base: [0, 86], shot: ['heart', 'heart'], glow: { tower: [0, 70, 24, '255,220,255'] }, chips: ['#6d28d9', '#a855f7', '#22e3ff', '#f472b6'] },
  h: { tower: [0, 94], base: [0, 100], shot: ['bolt', 'bolt'], glow: { tower: [0, 97, 24, '255,190,70'], base: [0, 28, 26, '255,190,70'] }, chips: ['#f5f3ee', '#cfcac0', '#ffcb3d'] },
  c: { tower: [30, 58], base: [0, 74], shot: ['neon', 'neon'], glow: { tower: [-3.4, 55, 14, '34,227,255'], base: [0, 52, 30, '255,61,240'] }, chips: ['#4b5563', '#1f2937', '#22e3ff', '#ff3df0'] },
  m: { tower: [0, 64], base: [0, 95], shot: ['meme', 'meme'], chips: ['#e7dcc4', '#ffe14d', '#c4b5fd', '#fda4af'] },
  // v0.9.13
  o: { tower: [0, 78], base: [0, 62], shot: ['pixel', 'pixel'], glow: { tower: [0, 78, 15, '255,154,60'] }, chips: ['#b45309', '#7c3aed', '#0e7490', '#d6cfc0'] },
  y: { tower: [5, 80], base: [0, 98], shot: ['payray', 'payray'], glow: { tower: [5, 80, 15, '255,203,61'] }, chips: ['#334155', '#111827', '#ffcb3d', '#94a3b8'] },
  k: { tower: [9, 71], base: [0, 64], shot: ['popcorn', 'popcorn'], glow: { tower: [9.4, 71.4, 18, '255,240,170'], base: [27, 44, 12, '255,60,60'] }, chips: ['#e7dcc4', '#fde68a', '#dc2626', '#1f2937'] },
  g: { tower: [0, 77], base: [0, 71], shot: ['rgb', 'rgb'], glow: { tower: [0, 77, 13, '34,227,255'], base: [0, 71, 28, '124,58,237'] }, chips: ['#111827', '#22e3ff', '#ff3df0', '#7be04a'] },
};
// facciones jugables: líder fijo + 6 unidades + pasiva
const FACTIONS = {   // las nueve jugables, en su orden; Microblizz y Phony se añaden en su archivo
  animales: null, streamers: null, heroes: null, ciber: null, memes: null, gamer: null, olvidados: null, pop: null, nomuertos: null,
};
const FACTION_ORDER = ['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop'];   // v0.9.13: la Comunidad Gamer es la facción 7
// v0.9.15: cartas del gashapón de cada facción (mata-sanadores, hechizo de daño, de cura y uno loco)
const CORP = { microblizz: 'Microblizz', phony: 'Phony' };   // las dos empresas malvadas (no son facciones corrompidas)
const isCorp = f => !!CORP[f];
const losOf = f => FACTIONS[f].los || 'los ' + FACTIONS[f].name;   // «los Olvidados», «los Gamers», «los de Cultura Pop»
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
const ROLES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null,
  memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, becario: null,
  starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, bunny: null, squirrel: null, beaver: null,
  fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null,
  banshee: null, skullknight: null, stitchbrute: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null, sp_lapidas: null, sp_formol: null, sp_eternas: null,
  sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null, sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null,
  sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null, sp_confusion: null, sp_critico: null, sp_crunch: null,
  sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null, sp_parchefan: null, sp_cancelado: null, sp_taquilla: null,
  sp_maquillaje: null, sp_remake: null, sp_despido: null, sp_cobro: null,
};
const isLeader = k => !!CFG.cards[k] && CFG.cards[k].rarity === 'leader';
const cardDef = k => CFG.cards[k] || CFG.enemyCards[k];
// invocaciones que no son carta: suben de nivel con su carta "madre"
const SUMMON_PARENT = { drone: 'cybermarine', vaca: 'mechavaca' };


;
// Fans Of · Facción Animales Locos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    bunny: { name: 'CrazyBunny', rarity: 'leader', rar: 'Líder', tag: 'Chaos Jump', desc: 'Salta sobre el grupo enemigo más grande y hace 50 de daño en área cada 8 s. Si cae, vuelve a los 12 s.' },
    squirrel: { name: 'MadSquirrel', rarity: 'basic', rar: 'Común', tag: 'Rápidas · x2', desc: 'Salen dos. Rápidas y frágiles: perfectas para distraer a las torres.' },
    beaver: { name: 'BoomBeaver', rarity: 'common', rar: 'Poco común', tag: 'Kamikaze', desc: 'Corre a la torre más cercana con dinamita y explota: 180 al edificio. Él no sobrevive, claro.' },
    fox: { name: 'SlyFox', rarity: 'rare', rar: 'Rara', tag: 'Invisible · x3', desc: 'Invisible hasta que ataca. Su primer golpe hace el triple y, si mata, vuelve a desaparecer.' },
    meercat: { name: 'MeerCat', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'Enfermera con alas de ángel. Va detrás de tus tropas y cura a las que tiene delante. Casi no pega.' },
    junkcoon: { name: 'JunkCoon', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Lanza bolsas de basura explosivas desde lejos. Ideal contra grupos de becarios.' },
    mechavaca: { name: 'MechaVaca', rarity: 'epic', rar: 'Épica', tag: 'Tanque + vaca', desc: 'Una vaca en un mecha rosa. Aguanta muchísimo y, cuando el mecha revienta, la vaca sale y sigue peleando.' },
    // v0.9.15: gashapón de cartas: un mata-sanadores y 3 hechizos por facción
    huron: { name: "HurónNinja", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Ninja del bosque: salta por encima de la primera línea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'animales' },
    sp_bellotas: { name: "Lluvia de bellotas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una tormenta de bellotas cae sobre la zona: 150 de daño a los enemigos (y un poco a los edificios).", gacha: true, fac: 'animales' },
    sp_botiquin: { name: "Botiquín del bosque", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Tiritas, hojas y mucho cariño: cura 170 a tus tropas de la zona.", gacha: true, fac: 'animales' },
    sp_pulgas: { name: "Pulgas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Una plaga de pulgas: los enemigos de la zona se rascan sin parar y no pueden atacar durante 4 s.", gacha: true, fac: 'animales' },
});
Object.assign(TYPES, {
  squirrel: { top: 40, foot: '#7a3414' },
  fox:      { top: 44, foot: '#2b1622' },
  bunny:    { top: 66, foot: '#efe8ff' },
  beaver:   { top: 40, foot: '#5a3a20', spark: [3.2, -23] },
  meercat:  { top: 44, foot: '#b48a58' },
  junkcoon: { top: 44, foot: '#3b3d47' },
  mechavaca:{ top: 54, foot: '#b84f86' },
  vaca:     { top: 34, foot: '#efe8ff' },
  // v0.9.15: mata-sanadores
  huron: { top: 42, foot: "#5a3a20" },
});
Object.assign(ROLES, {
  bunny: 'tank', squirrel: 'swarm', beaver: 'buster', fox: 'assassin', meercat: 'support', junkcoon: 'ranged', mechavaca: 'tank',
  huron: 'assassin', sp_bellotas: 'spell', sp_botiquin: 'spell', sp_pulgas: 'spell',
});
Object.assign(FACTIONS, {
  animales: { name: 'Animales Locos', pname: 'Rabia', leader: 'bunny', units: ['squirrel', 'beaver', 'fox', 'meercat', 'junkcoon', 'mechavaca'], skin: 'p', base: 'LA MADRIGUERA', passive: 'RABIA', pkey: 'rage', passiveText: 'Cada animal pega un 10 % más por cada aliado que tenga cerca, hasta +50 %. Cuanto más juntos, más locos.', banner: 'Tus animales pegan +10 % por cada aliado cerca, hasta +50 %', trio: ['squirrel', 'bunny', 'fox'], kind: 'player', end: 'tu Madriguera', icon: 'flame', trioH: [82, 158, 100] },
});

;
// Fans Of · Facción No-Muertos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // No-Muertos
    necrolord: { name: 'NecroLord', rarity: 'leader', rar: 'Líder', tag: 'Invoca', desc: 'Lanza rayos de sombra y cada 8 s levanta 2 esqueletos a su lado. Si cae del todo, vuelve a los 12 s.' },
    skeleton: { name: 'SkeletonCrew', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro esqueletos piratas, frágiles y muy rápidos. Rodean al enemigo y distraen a las torres.' },
    zombie: { name: 'CrunchZombie', rarity: 'common', rar: 'Poco común', tag: 'Lentos · x3', desc: 'Tres programadores convertidos en zombis por trabajar meses sin parar. Lentos pero duros, y no se quejan.' },
    ghostmage: { name: 'GhostMage', rarity: 'rare', rar: 'Rara', tag: 'A distancia', desc: 'Mago fantasma que lanza rayos de escarcha desde lejos. Cada impacto frena al enemigo.' },
    banshee: { name: 'Banshee', rarity: 'rare', rar: 'Rara', tag: 'Grito aturde', desc: 'Grita cada 7 s y aturde a los enemigos cercanos. Entre grito y grito, lanza ondas que golpean en área.' },
    skullknight: { name: 'SkullKnight', rarity: 'rare', rar: 'Rara', tag: 'Ralentiza', desc: 'Caballero esqueleto con espada rúnica de hielo: cada golpe frena al enemigo.' },
    stitchbrute: { name: 'StitchBrute', rarity: 'epic', rar: 'Épica', tag: 'Tanque tóxico', desc: 'Una mole cosida a trozos que va directa a por las torres. Aguanta muchísimo y, al morir, revienta en una nube tóxica.' },
    sombra: { name: "Sombra", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Una sombra sin cara: se desliza por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'nomuertos' },
    sp_lapidas: { name: "Lluvia de lápidas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen lápidas del cielo: 170 de daño y un pequeño aturdimiento a los enemigos de la zona.", gacha: true, fac: 'nomuertos' },
    sp_formol: { name: "Poción de formol", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Conserva a tus tropas como nuevas: cura 150 a las de la zona.", gacha: true, fac: 'nomuertos' },
    sp_eternas: { name: "Horas extra eternas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se arrastran como zombis: andan y atacan a la mitad de velocidad durante 6 s.", gacha: true, fac: 'nomuertos' },
    sp_crunch: { name: "Crunch", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "Semana de crunch: tus tropas de la zona atacan el doble de rápido durante 6 s… pero se van quemando (pierden un 4 % de vida por segundo).", gacha: true, fac: 'nomuertos' },
});
Object.assign(TYPES, {
  necrolord:   { top: 64, foot: '#2a1840' },
  skeleton:    { top: 28, foot: '#efeadf' },
  zombie:      { top: 36, foot: '#5b4a3a' },
  ghostmage:   { top: 52, foot: null, hover: true },
  banshee:     { top: 46, foot: null, hover: true },
  skullknight: { top: 56, foot: '#2f3a5c' },
  stitchbrute: { top: 52, foot: '#6f8a62' },
  sombra: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  necrolord: 'support', skeleton: 'swarm', zombie: 'swarm', ghostmage: 'ranged', banshee: 'control', skullknight: 'tank',
  stitchbrute: 'tank', sombra: 'assassin', sp_lapidas: 'spell', sp_formol: 'spell', sp_eternas: 'spell', sp_crunch: 'spell',
});
Object.assign(FACTIONS, {
  nomuertos: { name: 'No-Muertos', pname: 'Renacer', leader: 'necrolord', units: ['skeleton', 'zombie', 'ghostmage', 'banshee', 'skullknight', 'stitchbrute'], skin: 'u', base: 'LA CRIPTA', passive: 'RENACER', pkey: 'revive', passiveText: 'Cada no-muerto revive una vez, con el 60 % de su vida, poco después de caer. Los esqueletos invocados no.', banner: 'Cada no-muerto revive una vez con el 60 % de su vida', trio: ['ghostmage', 'necrolord', 'skullknight'], kind: 'undead', end: 'tu Cripta', icon: 'soul', trioH: [96, 158, 104] },
});

;
// Fans Of · Facción Streamers: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Streamers
    twitchking: { name: 'StreamKing', rarity: 'leader', rar: 'Líder', tag: 'En directo', desc: 'El rey del directo. Mientras siga en pie, los aliados que tiene cerca pegan un 30 % más.' },
    subswarm: { name: 'SubSwarm', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres suscriptores con dedo de espuma. Frágiles, rápidos y muy entregados.' },
    hypebeast: { name: 'HypeBeast', rarity: 'common', rar: 'Poco común', tag: 'Rápido', desc: 'Fan con ropa de marca y hasta arriba de bebida energética. Pega rapidísimo.' },
    viralbot: { name: 'ViralBot', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Cámara voladora que graba clips: cada disparo aturde un instante al objetivo.' },
    snackmom: { name: 'SnackMom', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'La madre del streamer va detrás de tus tropas y reparte bocadillos a las que tiene delante.' },
    hypetrain: { name: 'HypeTrain', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'El tren del hype va directo a por los edificios. No hay quien lo pare.' },
    banhammer: { name: 'BanHammer', rarity: 'epic', rar: 'Épica', tag: 'Área · empuja', desc: 'El moderador. Aguanta muchísimo y cada martillazo golpea en área y aparta a los enemigos.' },
    hater: { name: "Hater", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Escribe «ESTO ES MALÍSIMO» y salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'streamers' },
    sp_donaciones: { name: "Lluvia de donaciones", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen monedas de los fans: 130 de daño en la zona, y cada enemigo al que da te devuelve 0,3 de CAOS (hasta 1,5).", gacha: true, fac: 'streamers' },
    sp_merienda: { name: "Pausa para merendar", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La madre del streamer trae la merienda: cura 160 a tus tropas de la zona.", gacha: true, fac: 'streamers' },
    sp_baneo: { name: "Ban temporal", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El moderador banea a los enemigos de la zona: desaparecen 3 s y no pueden hacer nada.", gacha: true, fac: 'streamers' },
});
Object.assign(TYPES, {
  twitchking:  { top: 63, foot: '#2b2d3a' },
  subswarm:    { top: 34, foot: '#f5f5f5' },
  hypebeast:   { top: 40, foot: '#f5f5f5' },
  viralbot:    { top: 44, foot: null, hover: true, jet: true },
  snackmom:    { top: 46, foot: '#f472b6' },
  hypetrain:   { top: 56, foot: null },
  banhammer:   { top: 66, foot: '#14532d' },
  hater: { top: 50, foot: "#334155" },
});
Object.assign(ROLES, {
  twitchking: 'tank', subswarm: 'swarm', hypebeast: 'assassin', viralbot: 'ranged', snackmom: 'support', hypetrain: 'buster',
  banhammer: 'tank', hater: 'assassin', sp_donaciones: 'spell', sp_merienda: 'spell', sp_baneo: 'spell',
});
Object.assign(FACTIONS, {
  streamers: { name: 'Streamers', pname: 'Hype', leader: 'twitchking', units: ['subswarm', 'hypebeast', 'viralbot', 'snackmom', 'hypetrain', 'banhammer'], skin: 's', base: 'EL PLATÓ', passive: 'HYPE', pkey: 'hype', passiveText: 'Cada bot que despides suma espectadores al chat. Cada 3, todo tu equipo ataca un 5 % más rápido (hasta +25 %). Si pierdes una torre, el chat se va.', banner: 'Cada 3 bajas, tu equipo ataca un 5 % más rápido (hasta +25 %)', trio: ['hypebeast', 'twitchking', 'viralbot'], kind: 'stream', end: 'tu Plató', icon: 'chat', trioH: [84, 150, 92] },
});

;
// Fans Of · Facción Héroes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Héroes
    epicchampion: { name: 'EpicChampion', rarity: 'leader', rar: 'Líder', tag: 'Team Fight', desc: 'Cada 8 s grita ¡Team Fight! y todos los aliados cercanos dan a la vez un golpe extra con +50 % de daño.' },
    cupidarcher: { name: 'CupidArcher', rarity: 'common', rar: 'Poco común', tag: 'A distancia', desc: 'Un querubín con arco que dispara flechas rápidas desde lejos.' },
    hoplite: { name: 'Hoplites', rarity: 'basic', rar: 'Común', tag: 'Lanzas · x3', desc: 'Tres soldados con escudo y lanza larga. Aguantan bien en grupo.' },
    shieldmaiden: { name: 'ShieldMaiden', rarity: 'rare', rar: 'Rara', tag: 'Blindada', desc: 'Valquiria con escudo: recibe un 35 % menos de daño. Perfecta para ir delante.' },
    thundergod: { name: 'ThunderGod', rarity: 'rare', rar: 'Rara', tag: 'Rayo en cadena', desc: 'Dios del trueno: su rayo salta del objetivo a otros 2 enemigos cercanos.' },
    medusa: { name: 'Medusa', rarity: 'rare', rar: 'Rara', tag: 'Petrifica', desc: 'Cada 8 s se baja las gafas de sol y petrifica a los enemigos cercanos.' },
    minotaur: { name: 'Minotaur', rarity: 'epic', rar: 'Épica', tag: 'Embestida', desc: 'Mole con hacha doble. Si llega corriendo, su primer golpe hace más del doble y aturde.' },
    arpia: { name: "Arpía", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Mitad pájaro y muy mal humor: vuela por encima de la pelea y cae sobre el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'heroes' },
    sp_rayo: { name: "Rayo divino", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un dios enfadado lanza un rayo: 260 de daño en una zona pequeña.", gacha: true, fac: 'heroes' },
    sp_ambrosia: { name: "Ambrosía", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La bebida de los dioses: cura 200 a tus tropas de la zona.", gacha: true, fac: 'heroes' },
    sp_nerfeo: { name: "Nerfeo divino", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los dioses publican un parche: los enemigos de la zona encogen y pegan un 40 % menos durante 6 s.", gacha: true, fac: 'heroes' },
});
Object.assign(TYPES, {
  epicchampion:{ top: 68, foot: '#a16207' },
  cupidarcher: { top: 42, foot: null, hover: true },
  hoplite:     { top: 40, foot: '#7a4a1a' },
  shieldmaiden:{ top: 50, foot: '#5b6787' },
  thundergod:  { top: 56, foot: null, hover: true },
  medusa:      { top: 50, foot: '#15803d' },
  minotaur:    { top: 60, foot: '#3b2a1e' },
  arpia: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  epicchampion: 'tank', cupidarcher: 'ranged', hoplite: 'swarm', shieldmaiden: 'tank', thundergod: 'ranged', medusa: 'control',
  minotaur: 'tank', arpia: 'assassin', sp_rayo: 'spell', sp_ambrosia: 'spell', sp_nerfeo: 'spell',
});
Object.assign(FACTIONS, {
  heroes:    { name: 'Héroes', pname: 'Experiencia', leader: 'epicchampion', units: ['cupidarcher', 'hoplite', 'shieldmaiden', 'thundergod', 'medusa', 'minotaur'], skin: 'h', base: 'EL TEMPLO', passive: 'EXPERIENCIA', chip: 'NIVEL', pkey: 'xp', passiveText: 'Cada bot que despides da experiencia a todo tu ejército: cada 3 bajas subís de nivel, +5 % de vida y daño, hasta nivel 5.', banner: 'Cada 3 bajas, +5 % de vida y daño a todo tu ejército', trio: ['shieldmaiden', 'epicchampion', 'thundergod'], kind: 'hero', end: 'tu Templo', icon: 'star', trioH: [104, 156, 104] },
});

;
// Fans Of · Facción Ciberpunks: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Ciberpunks
    cybermarine: { name: 'CyberMarine', rarity: 'leader', rar: 'Líder', tag: 'Orbital Drop', desc: 'Marine con armadura y fusil rápido. Cada 9 s le caen del cielo 2 drones de apoyo.' },
    nanobot: { name: 'NanoBots', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro robots diminutos y rápidos que rodean al enemigo.' },
    cyberninja: { name: 'CyberNinja', rarity: 'common', rar: 'Poco común', tag: 'Teletransporte', desc: 'Ninja con katana de neón: cada 5 s se teletransporta hacia su objetivo.' },
    techdroid: { name: 'TechDroid', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Droide de soporte: va detrás de tus tropas y repara a las que tiene delante.' },
    hackerkid: { name: 'HackerKid', rarity: 'rare', rar: 'Rara', tag: 'Hackea torres', desc: 'Cada 8 s hackea la torre enemiga más cercana y la deja 3,5 s sin disparar.' },
    neonsniper: { name: 'NeonSniper', rarity: 'rare', rar: 'Rara', tag: 'Francotiradora', desc: 'Dispara muy despacio, pero desde muy lejos y con muchísimo daño.' },
    siegemech: { name: 'SiegeMech', rarity: 'epic', rar: 'Épica', tag: 'Artillería', desc: 'Mecha de asedio con cañón: daño en área desde lejos. Lento pero demoledor.' },
    dron: { name: "DronCazador", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Dron de caza: vuela por encima de la pelea y se lanza a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'ciber' },
    sp_orbital: { name: "Ataque orbital", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un satélite marca la zona y, un segundo después, dispara: 240 de daño.", gacha: true, fac: 'ciber' },
    sp_nanobots: { name: "Parche de nanobots", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Nanobots que reparan: curan 130 a tus tropas de la zona y les dan un escudo de 60.", gacha: true, fac: 'ciber' },
    sp_update: { name: "Actualización obligatoria", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan «instalando la actualización 1 de 47»: no se mueven ni atacan durante 3 s.", gacha: true, fac: 'ciber' },
});
Object.assign(TYPES, {
  cybermarine: { top: 62, foot: '#1f2937' },
  drone:       { top: 24, foot: null, hover: true, jet: true },
  nanobot:     { top: 24, foot: '#4b5563' },
  cyberninja:  { top: 42, foot: '#111827' },
  techdroid:   { top: 40, foot: null, hover: true, jet: true },
  hackerkid:   { top: 38, foot: '#111827' },
  neonsniper:  { top: 42, foot: '#1f2937' },
  siegemech:   { top: 60, foot: '#1f2937' },
  dron: { top: 40, foot: null, hover: true },
});
Object.assign(ROLES, {
  cybermarine: 'support', nanobot: 'swarm', cyberninja: 'assassin', techdroid: 'support', hackerkid: 'control',
  neonsniper: 'ranged', siegemech: 'tank', dron: 'assassin', sp_orbital: 'spell', sp_nanobots: 'spell', sp_update: 'spell',
});
Object.assign(FACTIONS, {
  ciber:     { name: 'Ciberpunks', pname: 'Escudos', leader: 'cybermarine', units: ['nanobot', 'cyberninja', 'techdroid', 'hackerkid', 'neonsniper', 'siegemech'], skin: 'c', base: 'EL BÚNKER', passive: 'ESCUDOS', pkey: 'shield', passiveText: 'Cada unidad lleva un escudo de plasma del 25 % de su vida que se recarga si pasa 3 s sin recibir daño.', banner: 'Escudo de plasma del 25 % que se recarga a los 3 s sin daño', trio: ['cyberninja', 'cybermarine', 'neonsniper'], kind: 'ciber', end: 'tu Búnker', icon: 'shield', trioH: [92, 150, 92] },
});

;
// Fans Of · Facción Memes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Memes
    memelord: { name: 'MemeLord', rarity: 'leader', rar: 'Líder', tag: 'Carta viral', desc: 'Cada 7 s juega una carta al azar: curación, aturdir, bola de fuego o invocar perros.' },
    suchdog: { name: 'SuchDog', rarity: 'basic', rar: 'Común', tag: 'Rápidos · x2', desc: 'Dos perros muy wow. Corren mucho y muerden más.' },
    gifblaster: { name: 'GifBlaster', rarity: 'common', rar: 'Poco común', tag: 'Ráfagas', desc: 'Dispara GIFs en bucle a toda velocidad. Poco daño por disparo, pero no para.' },
    synthcat: { name: 'SynthCat', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Un gato con teclado: sus notas explotan en área. Nadie sabe por qué.' },
    trollbot: { name: 'TrollBot', rarity: 'rare', rar: 'Rara', tag: 'Provoca', desc: 'Obliga a los enemigos y torres cercanos a atacarle a él. Aguanta y se ríe.' },
    stonks: { name: 'Stonks', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Ejecutivo que solo ataca edificios: cada golpe pega un 15 % más que el anterior.' },
    chonkcat: { name: 'ChonkCat', rarity: 'epic', rar: 'Épica', tag: 'Aplasta', desc: 'Un gato enorme. Cada 6 s se sienta encima de los enemigos cercanos y los aturde.' },
    clickbait: { name: "Clickbait", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "«¡NO VAS A CREER A QUIÉN ATACA!»: salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'memes' },
    sp_gatos: { name: "Lluvia de gatos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Llueven gatos (enfadados): 120 de daño en una zona grande y, a veces, cae uno gordo que hace el doble.", gacha: true, fac: 'memes' },
    sp_likes: { name: "Like masivo", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Mil likes de golpe: curan 140 a tus tropas de una zona grande.", gacha: true, fac: 'memes' },
    sp_confusion: { name: "Confusión", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Nadie entiende el meme: los enemigos de la zona se pelean entre ellos durante 3 s.", gacha: true, fac: 'memes' },
});
Object.assign(TYPES, {
  memelord:    { top: 60, foot: '#27272a' },
  suchdog:     { top: 36, foot: '#e8a04a' },
  gifblaster:  { top: 44, foot: '#f5f5f5' },
  synthcat:    { top: 40, foot: '#f59e0b' },
  trollbot:    { top: 56, foot: '#4b5563' },
  stonks:      { top: 52, foot: '#111827' },
  chonkcat:    { top: 54, foot: null },
  clickbait: { top: 44, foot: "#1f2937" },
});
Object.assign(ROLES, {
  memelord: 'support', suchdog: 'swarm', gifblaster: 'ranged', synthcat: 'ranged', trollbot: 'tank', stonks: 'buster',
  chonkcat: 'tank', clickbait: 'assassin', sp_gatos: 'spell', sp_likes: 'spell', sp_confusion: 'spell',
});
Object.assign(FACTIONS, {
  memes:     { name: 'Memes', pname: 'RNG', leader: 'memelord', units: ['suchdog', 'gifblaster', 'synthcat', 'trollbot', 'stonks', 'chonkcat'], skin: 'm', base: 'EL FORO', passive: 'RNG', pkey: 'rng', passiveText: 'Cada unidad sale con una mutación al azar: gigante, turbo, de cristal o normal. Nunca sabes lo que va a salir.', banner: 'Cada unidad sale con una mutación al azar', trio: ['suchdog', 'memelord', 'trollbot'], kind: 'meme', end: 'tu Foro', icon: 'dice', trioH: [74, 150, 104] },
});

;
// Fans Of · Facción Comunidad Gamer: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Comunidad Gamer (v0.9.13)
    progamer: { name: 'ProGamer', rarity: 'leader', rar: 'Líder', tag: 'Combo', desc: 'Campeón de torneos con un teclado como espada. Ataca rapidísimo y cada 4.º golpe es un ¡COMBO!: triple de daño y aturde. Si cae, vuelve a los 12 s.' },
    noobs: { name: 'Noobs', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres novatos con gorro de hélice. No saben jugar, pero le ponen muchas ganas.' },
    speedrunner: { name: 'Speedrunner', rarity: 'common', rar: 'Poco común', tag: 'Rompe torres', desc: 'Se salta a los enemigos (como en sus partidas) y corre directa a por las torres. Nadie corre más que ella.' },
    modder: { name: 'Modder', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Arregla el juego mejor que la empresa: va detrás de tus tropas y repara a las que tiene delante.' },
    coleccionista: { name: 'Coleccionista', rarity: 'rare', rar: 'Rara', tag: 'Disco que rebota', desc: 'Lanza sus juegos en disco (los físicos, los de verdad). Cada disco rebota a otro enemigo cercano.' },
    ragequitter: { name: 'RageQuitter', rarity: 'rare', rar: 'Rara', tag: 'Explota al caer', desc: 'Pierde y se enfada. Al caer, tira el mando y explota: 100 de daño a los enemigos de alrededor.' },
    recreativa: { name: 'Recreativa', rarity: 'epic', rar: 'Épica', tag: 'Tanque + noobs', desc: 'Una máquina arcade con piernas. Aguanta muchísimo y, cuando cae, salen 2 noobs a seguir jugando.' },
    campero: { name: "Campero", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Sale escondido en un arbusto y, cuando ve a un sanador o a un tirador, salta a por él. A esos les hace el doble de daño.", gacha: true, fac: 'gamer' },
    sp_critico: { name: "Golpe crítico", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "¡CRÍTICO! Un golpe enorme en una zona pequeña: 300 de daño.", gacha: true, fac: 'gamer' },
    sp_review: { name: "Review bombing", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "La comunidad llena la tienda de reseñas de 1 estrella: las torres y la sede del rival en la zona reciben un 40 % más de daño durante 8 s.", gacha: true, fac: 'gamer' },
    sp_energetica: { name: "Bebida energética", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Una lata para todos: cura 120 a tus tropas de la zona y atacan un 30 % más rápido durante 5 s.", gacha: true, fac: 'gamer' },
    sp_ping: { name: "Ping de 999", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Lag horrible: los enemigos de la zona dan un salto hacia atrás y se quedan congelados 1 s.", gacha: true, fac: 'gamer' },
});
Object.assign(TYPES, {
  progamer:    { top: 58, foot: '#1f2937' }, noobs: { top: 34, foot: '#1f2937' }, speedrunner: { top: 42, foot: '#f5f5f5' }, modder: { top: 46, foot: '#1f2937' },
  coleccionista: { top: 46, foot: '#1f2937' }, ragequitter: { top: 52, foot: '#1f2937' }, recreativa: { top: 68, foot: '#1f2937' },
  campero: { top: 46, foot: "#3f6212" },
});
Object.assign(ROLES, {
  progamer: 'tank', noobs: 'swarm', speedrunner: 'buster', modder: 'support', coleccionista: 'ranged', ragequitter: 'assassin',
  recreativa: 'tank', campero: 'assassin', sp_critico: 'spell', sp_review: 'spell', sp_energetica: 'spell', sp_ping: 'spell',
});
Object.assign(FACTIONS, {
  gamer:     { name: 'Comunidad Gamer', los: 'los Gamers', corr: 'Gamers corrompidos', pname: 'Comunidad', leader: 'progamer', units: ['noobs', 'speedrunner', 'modder', 'coleccionista', 'ragequitter', 'recreativa'], skin: 'g', base: 'LA LAN PARTY', passive: 'COMUNIDAD', chip: 'EQUIPO', pkey: 'community', passiveText: 'Juntos son más fuertes: todo tu equipo pega un 5 % más por cada tipo distinto de unidad que tengas en el campo, hasta +30 %.', banner: '+5 % de daño por cada tipo distinto de unidad en el campo (hasta +30 %)', trio: ['speedrunner', 'progamer', 'recreativa'], kind: 'gamer', end: 'tu LAN Party', icon: 'pad', trioH: [92, 150, 132] },
});

;
// Fans Of · Facción Olvidados: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Olvidados (v0.9.13)
    vikingo: { name: 'VikingoPerdido', rarity: 'leader', rar: 'Líder', tag: 'Muro de escudos', desc: 'Lleva años perdido en el sótano. Cada 8 s levanta un muro de escudos: él y sus aliados cercanos reciben una barrera dorada que para 80 de daño. Si cae, vuelve a los 12 s.' },
    swarmbug: { name: 'SwarmBugs', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro bichos de un juego de estrategia que nunca salió. Rapidísimos y con muchas ganas de morder.' },
    vikingsquad: { name: 'Vikingos', rarity: 'common', rar: 'Poco común', tag: 'Salen 3', desc: 'Tres vikingos que se perdieron en un juego cancelado. Con escudo y espada, aguantan bien en grupo.' },
    retromarine: { name: 'RetroMarine', rarity: 'rare', rar: 'Rara', tag: 'Ráfagas', desc: 'Marine espacial de 1998 con hombreras enormes. Dispara ráfagas rapidísimas desde lejos.' },
    ghostagent: { name: 'GhostAgent', rarity: 'rare', rar: 'Rara', tag: 'Invisible · francotirador', desc: 'Agente de un juego que se canceló en secreto. Sale invisible y su primer disparo hace el doble. Si derriba a alguien, vuelve a desaparecer.' },
    rockracer: { name: 'RockRacer', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Un coche de carreras con lanzamisiles. Corre muchísimo y solo dispara a los edificios.' },
    titanbeta: { name: 'TitánBeta', rarity: 'epic', rar: 'Épica', tag: 'Furia', desc: 'Un gigante de un juego que se quedó en la beta. Con menos de la mitad de vida se enfada: pega un 50 % más y anda más rápido.' },
    espia: { name: "EspíaCancelado", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Protagonista de un juego de espías que nunca salió: salta por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'olvidados' },
    sp_cartuchos: { name: "Lluvia de cartuchos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen cartuchos de juegos olvidados: 150 de daño en la zona.", gacha: true, fac: 'olvidados' },
    sp_parchefan: { name: "Parche de la comunidad", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Los fans arreglan lo que la empresa abandonó: cura 160 a tus tropas de la zona.", gacha: true, fac: 'olvidados' },
    sp_cancelado: { name: "Juego cancelado", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan en gris, como un juego cancelado: no hacen nada durante 3 s.", gacha: true, fac: 'olvidados' },
});
Object.assign(TYPES, {
  vikingo:     { top: 62, foot: '#5a3a20' }, swarmbug: { top: 22, foot: null }, vikingsquad: { top: 38, foot: '#5a3a20' }, retromarine: { top: 50, foot: '#365314' },
  ghostagent:  { top: 46, foot: '#1f2937' }, rockracer: { top: 28, foot: null }, titanbeta: { top: 66, foot: '#44403c' },
  espia: { top: 49, foot: "#1f2937" },
});
Object.assign(ROLES, {
  vikingo: 'tank', swarmbug: 'swarm', vikingsquad: 'swarm', retromarine: 'ranged', ghostagent: 'assassin', rockracer: 'buster',
  titanbeta: 'tank', espia: 'assassin', sp_cartuchos: 'spell', sp_parchefan: 'spell', sp_cancelado: 'spell',
});
Object.assign(FACTIONS, {
  olvidados: { name: 'Olvidados', pname: 'Nostalgia', leader: 'vikingo', units: ['swarmbug', 'vikingsquad', 'retromarine', 'ghostagent', 'rockracer', 'titanbeta'], skin: 'o', base: 'EL ALMACÉN', passive: 'NOSTALGIA', pkey: 'nostalgia', passiveText: 'Nadie se acuerda de ellos: las torres y la base enemigas no les disparan hasta que llevan 3 s a su alcance.', banner: 'Las torres enemigas tardan 3 s en acordarse de cada unidad tuya', trio: ['retromarine', 'vikingo', 'titanbeta'], kind: 'olv', end: 'tu Almacén', icon: 'box', trioH: [96, 150, 124] },
});

;
// Fans Of · Facción Cultura Pop: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Cultura Pop (v0.9.13)
    directora: { name: 'LaDirectora', rarity: 'leader', rar: 'Líder', tag: '¡Acción!', desc: 'Dirige la batalla con su megáfono. Cada 8 s grita ¡ACCIÓN! y sus aliados cercanos atacan un 40 % más rápido y corren más durante 4 s. Si cae, vuelve a los 12 s.' },
    extras: { name: 'Extras', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro extras con disfraz de cartón. Cobran poco y se caen enseguida, pero distraen a las torres.' },
    doble: { name: 'DobleDeAcción', rarity: 'common', rar: 'Poco común', tag: 'Acrobacias', desc: 'El doble que rueda las escenas peligrosas. Cada 5 s da un salto acrobático hasta su objetivo.' },
    detective: { name: 'Detective', rarity: 'rare', rar: 'Rara', tag: 'Marca al enemigo', desc: 'Encuentra el punto débil: cada disparo marca al enemigo 4 s y todo tu equipo le hace un 25 % más de daño.' },
    heroe: { name: 'HéroeDeSaldo', rarity: 'rare', rar: 'Rara', tag: 'Vuela · blindado', desc: 'Superhéroe de película barata, con capa de cortina. Vuela y recibe un 30 % menos de daño.' },
    spoiler: { name: 'Spoiler', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Grita el final de la película cada 7 s: los enemigos cercanos se quedan en shock 1,3 s. Entre grito y grito, tira periódicos.' },
    kaiju: { name: 'KaijuDeGoma', rarity: 'epic', rar: 'Épica', tag: 'Rompe torres · pisotón', desc: 'Un monstruo de película (es un actor con un disfraz de goma). Va a por los edificios y cada pisotón da también a los enemigos de alrededor.' },
    paparazzi: { name: "Paparazzi", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Salta a por el sanador o el tirador enemigo y lo deslumbra con el flash (1 s sin moverse). A esos les hace el doble de daño.", gacha: true, fac: 'pop' },
    sp_taquilla: { name: "Explosión de taquilla", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una explosión de 200 millones de presupuesto: 170 de daño en una zona grande.", gacha: true, fac: 'pop' },
    sp_maquillaje: { name: "Maquillaje de rodaje", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Un retoque rápido antes de la toma: cura 160 a tus tropas de la zona.", gacha: true, fac: 'pop' },
    sp_remake: { name: "Remake", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El enemigo más fuerte de la zona sale en versión remake: más pequeño, con un 35 % menos de vida y pegando menos durante 10 s. Y más caro.", gacha: true, fac: 'pop' },
});
Object.assign(TYPES, {
  directora:   { top: 58, foot: '#3b2a1e' }, extras: { top: 32, foot: '#57534e' }, doble: { top: 42, foot: '#1f2937' }, detective: { top: 48, foot: '#3f2d20' },
  heroe:       { top: 50, foot: null, hover: true }, spoiler: { top: 46, foot: '#14532d' }, kaiju: { top: 64, foot: null },
  paparazzi: { top: 46, foot: "#1e3a8a" },
});
Object.assign(ROLES, {
  directora: 'support', extras: 'swarm', doble: 'assassin', detective: 'ranged', heroe: 'tank', spoiler: 'control',
  kaiju: 'buster', paparazzi: 'assassin', sp_taquilla: 'spell', sp_maquillaje: 'spell', sp_remake: 'spell',
});
Object.assign(FACTIONS, {
  pop:       { name: 'Cultura Pop', los: 'los de Cultura Pop', corr: 'Cultura Pop corrompida', pname: 'Secuela', leader: 'directora', units: ['extras', 'doble', 'detective', 'heroe', 'spoiler', 'kaiju'], skin: 'k', base: 'EL ESTUDIO', passive: 'SECUELA', pkey: 'sequel', passiveText: 'Toda buena película tiene secuela: cuando una de tus unidades cae, 3 de cada 10 veces vuelve en versión «2», más pequeña y con la mitad de vida.', banner: '3 de cada 10 unidades que caen vuelven en versión «2»', trio: ['heroe', 'directora', 'kaiju'], kind: 'pop', end: 'tu Estudio', icon: 'clap', trioH: [100, 150, 132] },
});

;
// Fans Of · Facción Microblizz (solo rival): sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.enemyCards, {
    becario: { name: 'Becario' },
    starbot: { name: 'StarBot' },
    fallen: { name: 'FallenHero' },
    cajabotin: { name: 'CajaBotín' },
    soportebot: { name: 'SoporteBot' },
    parchebot: { name: 'Parche Día 1' },
    // v0.9.15: hechizos de las empresas (los usa la CPU)
    sp_despido: { name: "Despido fulminante" },
});
Object.assign(TYPES, {
  becario:  { top: 34, foot: '#5b6578' },
  starbot:  { top: 44, foot: null, hover: true, jet: true },
  fallen:   { top: 52, foot: '#5b6787' },
  cajabotin:  { top: 40, foot: '#5b6578' },
  soportebot: { top: 46, foot: null, hover: true, jet: true },
  parchebot:  { top: 56, foot: '#5b6578' },
  survivalbot: { top: 80, foot: '#20102c' },
});
Object.assign(ROLES, {
  becario: 'swarm', starbot: 'ranged', fallen: 'buster', cajabotin: 'tank', soportebot: 'support', parchebot: 'tank', survivalbot: 'tank',
  sp_despido: 'spell',
});
// Microblizz: solo rival (no tiene líder: su jefe es SurvivalBot, encima de la sede)
FACTIONS.microblizz = { name: 'Microblizz', pname: 'Despidos rentables', leader: null, units: ['becario', 'starbot', 'fallen', 'cajabotin', 'soportebot', 'parchebot'], skin: 'e', base: 'SURVIVALBOT', passive: 'DESPIDOS RENTABLES', kind: 'enemy', end: 'la Sede de Microblizz' };

;
// Fans Of · Facción Phony (solo rival): sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.enemyCards, {
    // Phony (v0.9.13)
    descargabot: { name: 'Descarga99' },
    licenciabot: { name: 'LicenciaBot' },
    plusbot: { name: 'PayPlus' },
    cobradlc: { name: 'CobraDLC' },
    servidorbot: { name: 'Servidor Caído' },
    remasterbot: { name: 'Remaster 70 €' },
    sp_cobro: { name: "Cobro automático" },
});
Object.assign(TYPES, {
  descargabot: { top: 40, foot: '#94a3b8' }, licenciabot: { top: 45, foot: '#172554' }, plusbot: { top: 40, foot: null, hover: true, jet: true },
  cobradlc:    { top: 50, foot: '#334155' }, servidorbot: { top: 64, foot: '#111827' }, remasterbot: { top: 60, foot: '#4b5563' },
});
Object.assign(ROLES, {
  descargabot: 'swarm', licenciabot: 'ranged', plusbot: 'support', cobradlc: 'buster', servidorbot: 'tank', remasterbot: 'tank',
  sp_cobro: 'spell',
});
// v0.9.13: Phony y su PayStation, la empresa rival de la campaña 2 (quitó los discos para ahorrar millones)
FACTIONS.phony = { name: 'Phony', pname: 'Suscripción', leader: null, units: ['descargabot', 'licenciabot', 'plusbot', 'cobradlc', 'servidorbot', 'remasterbot'], skin: 'y', base: 'PAYSTATION', passive: 'SUSCRIPCIÓN OBLIGATORIA', kind: 'enemy', end: 'la Sede de Phony' };

;
// Fans Of · Lo que se calcula cuando ya están todas las cartas puestas: el gashapón de cada facción y los hechizos de las empresas
'use strict';
const GACHA_CARDS = {"animales": ["huron", "sp_bellotas", "sp_botiquin", "sp_pulgas"], "nomuertos": ["sombra", "sp_lapidas", "sp_formol", "sp_eternas", "sp_crunch"], "streamers": ["hater", "sp_donaciones", "sp_merienda", "sp_baneo"], "heroes": ["arpia", "sp_rayo", "sp_ambrosia", "sp_nerfeo"], "ciber": ["dron", "sp_orbital", "sp_nanobots", "sp_update"], "memes": ["clickbait", "sp_gatos", "sp_likes", "sp_confusion"], "gamer": ["campero", "sp_critico", "sp_energetica", "sp_ping", "sp_review"], "olvidados": ["espia", "sp_cartuchos", "sp_parchefan", "sp_cancelado"], "pop": ["paparazzi", "sp_taquilla", "sp_maquillaje", "sp_remake"]};
for (const f in GACHA_CARDS) FACTIONS[f].gacha = GACHA_CARDS[f];
FACTIONS.microblizz.spells = ['sp_despido']; FACTIONS.phony.spells = ['sp_cobro'];   // v0.9.15: hechizos de las empresas

;
// Fans Of · Arte (base): las ayudas de dibujo y los objetos vacíos ART y BOX, que rellenan los archivos de cada facción
'use strict';
/* =========================================================
   ART: every character and building is drawn in code
   (origin = ground point under the feet, up is negative y)
   ========================================================= */
function shape(c, build, fill, lw = 2.2) {
  c.beginPath(); build(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); }
}
const el = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
const rr = (x, y, w, h, r) => c => rrPath(c, x, y, w, h, r);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
function line(c, p, color, lw) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
function dot(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
function heartPath(c, x, y, s) { c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.7, y - s * 0.1, x - s * 0.8, y - s * 1.4, x, y - s * 0.45); c.bezierCurveTo(x + s * 0.8, y - s * 1.4, x + s * 1.7, y - s * 0.1, x, y + s * 0.9); c.closePath(); }
function txt(c, s, x, y, size, color) { c.fillStyle = color; c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr(s), x, y); }
function starPath(c, x, y, r1, r2, n = 5) { c.moveTo(x, y - r1); for (let i = 1; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

// v0.9.15: fondo redondo de los iconos de hechizo: naranja (daño), verde (cura) o morado (loco)
function otxt(c, t, x, y, size, color) { c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.32); c.strokeStyle = OL; c.strokeText(tr(t), x, y); c.fillStyle = color; c.fillText(tr(t), x, y); }
function spBg(c, k) { const C = { d: ['#ffd08a', '#ff7a1a'], h: ['#d6ffc2', '#3fa62a'], c: ['#f0c8ff', '#8b3dff'] }[k]; const g = c.createRadialGradient(-5, -29, 3, 0, -22, 23); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.beginPath(); c.arc(0, -22, 21, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(0, -22, 17.5, Math.PI * 1.1, Math.PI * 1.5); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); }
const ART = {};
const BOX = {};

;
// Fans Of · Arte: los dibujos de Animales (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  /* ---------- v0.9.15: mata-sanadores del gashapón de cartas (uno por facción) ---------- */
  huron(c) {
    shape(c, c => { c.moveTo(-5, -9); c.bezierCurveTo(-21, -7, -27, -20, -20, -29); c.bezierCurveTo(-17, -24, -12, -18, -3, -15); c.closePath(); }, '#9a6634');
    shape(c, c => { c.moveTo(-20, -29); c.bezierCurveTo(-24, -32, -26, -27, -23, -24); c.quadraticCurveTo(-21, -27, -20, -29); c.closePath(); }, '#2b1622', 1.4);
    line(c, [-9, -4, 10, -41], OL, 4.4); line(c, [-9, -4, 10, -41], '#e5e7eb', 2.2);
    line(c, [6, -33, 11, -44], OL, 4); line(c, [6, -33, 11, -44], '#7b2cbf', 2.2); line(c, [3, -32, 9, -35], OL, 2.2);
    shape(c, el(0, -12, 11, 12), '#9a6634');
    shape(c, el(0, -10, 6.5, 8), '#f3dfc0', 0);
    shape(c, el(-11, -14, 3, 4.4, 0.5), '#9a6634', 1.6); shape(c, el(11, -15, 3, 4.4, -0.5), '#9a6634', 1.6);
    shape(c, el(0, -30, 11.5, 9.5), '#9a6634');
    shape(c, el(-8.5, -38, 3.4, 3.4), '#9a6634', 1.6); shape(c, el(8.5, -38, 3.4, 3.4), '#9a6634', 1.6);
    shape(c, el(-8.5, -38, 1.6, 1.6), '#f3b8c8', 0); shape(c, el(8.5, -38, 1.6, 1.6), '#f3b8c8', 0);
    shape(c, el(0, -26.5, 6.4, 4.2), '#f3dfc0', 0);
    shape(c, rr(-11.6, -33.4, 23.2, 6, 3), '#2b1622', 1.6);
    shape(c, el(-4.6, -30.4, 2.6, 1.4), '#fff', 0); shape(c, el(4.6, -30.4, 2.6, 1.4), '#fff', 0);
    dot(c, -4, -30.3, 1, OL); dot(c, 5.2, -30.3, 1, OL);
    line(c, [-7.6, -32.6, -2, -31.2], OL, 1.2); line(c, [2, -31.2, 7.6, -32.6], OL, 1.2);
    shape(c, el(0, -26.6, 1.7, 1.2), '#2b1622', 0);
    shape(c, rr(-11, -37.4, 22, 3.4, 1.4), '#e63946', 1.4);
    shape(c, c => { c.moveTo(-11, -36.4); c.quadraticCurveTo(-17, -39, -20, -35); c.quadraticCurveTo(-16, -36, -11, -34.4); c.closePath(); }, '#e63946', 1.3);
    shape(c, c => { c.moveTo(-11, -35.4); c.quadraticCurveTo(-16, -33, -18, -29); c.quadraticCurveTo(-14, -32, -11, -34); c.closePath(); }, '#e63946', 1.3);
  },
  /* ---------- v0.9.15: hechizos del gashapón de cartas (icono de cada carta) ---------- */
  sp_bellotas(c) { spBg(c, 'd'); for (const [x, y, r] of [[-6, -32, 6], [2, -35, 7.5], [9, -31, 5.6]]) shape(c, el(x, y, r, r * 0.8), '#f5f3ff', 1.8); shape(c, rr(-11, -33, 25, 6, 3), '#f5f3ff', 0); for (const [x, y] of [[-8, -16], [2, -11], [10, -19]]) { shape(c, el(x, y + 1.5, 3.8, 4.4), '#9a6a33', 1.4); shape(c, el(x, y - 2.2, 4.6, 2.2), '#5b3a1c', 1.4); line(c, [x, y - 4.6, x + 1, y - 6.6], OL, 1.2); } },
  sp_botiquin(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-5, -33); c.quadraticCurveTo(-5, -38, 0, -38); c.quadraticCurveTo(5, -38, 5, -33); }, null, 2.6); line(c, [-5, -33, -5, -30], OL, 2.6); line(c, [5, -33, 5, -30], OL, 2.6); shape(c, rr(-15, -31, 30, 21, 4), '#fff6ea', 2.2); shape(c, poly(-2.6, -28, 2.6, -28, 2.6, -23, 7.6, -23, 7.6, -18, 2.6, -18, 2.6, -13, -2.6, -13, -2.6, -18, -7.6, -18, -7.6, -23, -2.6, -23), '#2f9e3a', 1.4); shape(c, c => { c.moveTo(9, -31); c.quadraticCurveTo(17, -38, 18, -30); c.quadraticCurveTo(14, -29, 9, -31); c.closePath(); }, '#7be04a', 1.3); },
  sp_pulgas(c) { spBg(c, 'c'); for (const [x, y, s] of [[-5, -20, 1], [8, -30, 0.7]]) { c.save(); c.translate(x, y); c.scale(s, s); for (const a of [-1, 0, 1]) { line(c, [a * 3, 4, a * 7 - 2, 11], OL, 1.6); } shape(c, el(0, 0, 8, 6.4), '#8b5530', 2); shape(c, el(-6, -5, 4.6, 4), '#a86b3c', 1.8); shape(c, el(-7.4, -6, 1.6, 1.8), '#fff', 0.8); dot(c, -7.6, -5.8, 0.8, OL); line(c, [-9, -8, -12, -13], OL, 1.2); line(c, [-7, -9, -8, -14], OL, 1.2); c.restore(); } line(c, [-14, -34, -10, -38], '#fff6ea', 1.6); line(c, [-16, -29, -11, -30], '#fff6ea', 1.6); },
  squirrel(c) {
    shape(c, c => { c.moveTo(3, -8); c.bezierCurveTo(20, -6, 27, -24, 19, -36); c.bezierCurveTo(13, -45, 1, -44, 1, -36); c.bezierCurveTo(1, -30, 8, -29, 11, -31); c.bezierCurveTo(14, -24, 11, -15, 1, -15); c.closePath(); }, '#c45a22');
    c.beginPath(); c.moveTo(8, -12); c.bezierCurveTo(19, -13, 21, -27, 15, -35); c.strokeStyle = '#f0a065'; c.lineWidth = 2.6; c.stroke();
    shape(c, el(0, -9, 9.5, 9), '#b14d1c');
    shape(c, el(0, -7.5, 5.6, 6), '#f6d7a7', 0);
    shape(c, el(0, -10.5, 3.4, 3.6), '#9a6a33', 1.5);
    shape(c, el(0, -13.4, 4, 1.9), '#5b3a1c', 1.5);
    shape(c, el(-4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, el(4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, poly(-8, -25, -9.5, -35.5, -2.5, -29), '#b14d1c', 2);
    shape(c, poly(8, -25, 9.5, -35.5, 2.5, -29), '#b14d1c', 2);
    shape(c, poly(-7.4, -27.2, -8.3, -32.6, -4.4, -28.9), '#ff9bb0', 0);
    shape(c, poly(7.4, -27.2, 8.3, -32.6, 4.4, -28.9), '#ff9bb0', 0);
    shape(c, el(0, -21.5, 10, 9.2), '#b14d1c');
    shape(c, el(0, -17.8, 6.2, 4.3), '#f6d7a7', 0);
    shape(c, el(-3.9, -23, 4.1, 4.3), '#fff', 1.5);
    shape(c, el(4.3, -23.6, 3.1, 3.3), '#fff', 1.5);
    dot(c, -2.6, -22.1, 1.7, OL); dot(c, 5.2, -24.7, 1.15, OL); dot(c, -2.1, -22.7, 0.55, '#fff');
    shape(c, el(0, -19.4, 1.8, 1.25), '#3a1a12', 0);
    shape(c, rr(-1.9, -17.9, 3.8, 3.6, 0.9), '#fff', 1.1);
    line(c, [0, -17.9, 0, -14.4], OL, 0.8);
    shape(c, el(-7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
    shape(c, el(7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
  },
  fox(c) {
    shape(c, c => { c.moveTo(-3, -6); c.bezierCurveTo(-20, -4, -28, -18, -22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-11, -22, -6, -16, -2, -14); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-14, -28.5, -19, -28.5, -22, -32); c.closePath(); }, '#fff4e6', 1.5);
    shape(c, el(0, -10, 10, 10), '#e8702a');
    shape(c, el(0, -8.5, 6, 7), '#fff4e6', 0);
    shape(c, el(-7, -11.5, 2.6, 3.4, 0.35), '#c9561c', 1.4);
    shape(c, el(7, -11.5, 2.6, 3.4, -0.35), '#c9561c', 1.4);
    shape(c, poly(-10, -29, -12.5, -45, -2, -35), '#e8702a', 2);
    shape(c, poly(10, -29, 12.5, -45, 2, -35), '#e8702a', 2);
    shape(c, poly(-11.4, -40.2, -12.5, -45, -8.4, -41.6), '#2b1622', 0);
    shape(c, poly(11.4, -40.2, 12.5, -45, 8.4, -41.6), '#2b1622', 0);
    shape(c, c => { c.moveTo(-12, -27); c.quadraticCurveTo(-13, -38, 0, -38.5); c.quadraticCurveTo(13, -38, 12, -27); c.lineTo(15.5, -21); c.lineTo(9, -20.5); c.quadraticCurveTo(0, -15, -9, -20.5); c.lineTo(-15.5, -21); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-8.5, -21.5); c.quadraticCurveTo(0, -30, 8.5, -21.5); c.quadraticCurveTo(0, -16.2, -8.5, -21.5); c.closePath(); }, '#fff4e6', 0);
    shape(c, poly(11, -29.5, 19.5, -33.5, 18, -27.8), '#6a22a8', 1.4);
    shape(c, poly(11, -27.6, 19, -25, 15.8, -22.8), '#6a22a8', 1.4);
    shape(c, rr(-12.6, -31.6, 25.2, 6.6, 3.2), '#7b2cbf', 1.8);
    shape(c, el(-5, -28.3, 3, 1.7), '#fff', 0); shape(c, el(5, -28.3, 3, 1.7), '#fff', 0);
    dot(c, -4, -28.1, 1.2, OL); dot(c, 6, -28.1, 1.2, OL);
    line(c, [-8, -29.5, -2, -29.7], OL, 1.3); line(c, [2, -29.7, 8, -29.5], OL, 1.3);
    shape(c, el(0, -23.6, 1.9, 1.35), '#2b1622', 0);
    c.beginPath(); c.moveTo(-3, -20.6); c.quadraticCurveTo(1, -18.8, 4.2, -21.8); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
  },
  bunny(c) {
    shape(c, c => { c.moveTo(-12, -30); c.lineTo(12, -30); c.lineTo(20, -3); c.quadraticCurveTo(0, 1.5, -20, -3); c.closePath(); }, '#ff7a1a');
    c.save(); c.translate(15, -19); c.rotate(0.5);
    shape(c, c => { c.moveTo(-1, -27); c.quadraticCurveTo(-8, -39, -3, -41); c.quadraticCurveTo(0, -33, 1, -28); c.closePath(); }, '#5cc23a', 1.5);
    shape(c, c => { c.moveTo(1, -27); c.quadraticCurveTo(7, -37, 3, -40); c.quadraticCurveTo(-1, -33, -1, -28); c.closePath(); }, '#47a82f', 1.5);
    shape(c, c => { c.moveTo(-6.5, -26); c.quadraticCurveTo(0, -30, 6.5, -26); c.lineTo(1.3, 2); c.quadraticCurveTo(0, 4, -1.3, 2); c.closePath(); }, '#ff8a1f');
    line(c, [-4.5, -18, -1, -17.2], '#c45a12', 1.2); line(c, [1, -11, 3.4, -11.6], '#c45a12', 1.2); line(c, [-3, -5, -0.6, -4.6], '#c45a12', 1.2);
    c.restore();
    shape(c, el(0, -14, 13.5, 13), '#f7f3ff');
    shape(c, el(0, -12, 8, 8.5), '#ffe0ee', 0);
    shape(c, el(-12, -16, 3.4, 4.6, 0.5), '#f7f3ff', 1.8);
    shape(c, el(13, -18.5, 3.8, 4.6, -0.5), '#f7f3ff', 1.8);
    shape(c, el(-6.5, -57, 4.8, 13, -0.12), '#f7f3ff');
    shape(c, el(-6.6, -56, 2.2, 9, -0.12), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 4.6, 8, 0.25), '#f7f3ff');
    shape(c, el(14.6, -59.5, 4.2, 8, 1.15), '#f7f3ff');
    shape(c, el(14.6, -59.5, 1.8, 5.2, 1.15), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 2, 5, 0.25), '#ffb3cf', 0);
    shape(c, el(0, -35, 14.5, 13.5), '#f7f3ff');
    c.save(); c.translate(-2, -48); c.rotate(-0.22);
    shape(c, poly(-7, 1, -7, -5, -3.5, -2, 0, -7, 3.5, -2, 7, -5, 7, 1), '#ffcb3d', 1.6);
    dot(c, 0, -1, 1.1, '#ff4b5c');
    c.restore();
    shape(c, el(-6, -36, 5, 5.2), '#fff', 1.6);
    c.beginPath(); for (let a = 0; a < 4.2 * Math.PI; a += 0.25) { const q = 0.33 * a; c.lineTo(-6 + Math.cos(a) * q, -36 + Math.sin(a) * q); } c.strokeStyle = '#8a2bff'; c.lineWidth = 1.2; c.stroke();
    shape(c, el(6.5, -37, 5.8, 6.2), '#fff', 1.6);
    dot(c, 7.8, -36.2, 1.6, OL);
    shape(c, c => { c.moveTo(-7.5, -29); c.quadraticCurveTo(0, -20.5, 7.5, -29); c.quadraticCurveTo(0, -26.8, -7.5, -29); c.closePath(); }, '#5a1530', 1.5);
    shape(c, rr(-2.7, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, rr(0.2, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, poly(-1.6, -31.6, 1.6, -31.6, 0, -30), '#ff7aa8', 1);
    shape(c, el(-10, -29.5, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
    shape(c, el(10.5, -30, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
  },
  beaver(c) {
    shape(c, el(-12, -5, 9, 4.6, -0.35), '#6b4a2e');
    c.save(); c.beginPath(); c.ellipse(-12, -5, 9, 4.6, -0.35, 0, Math.PI * 2); c.clip();
    c.strokeStyle = '#4e3420'; c.lineWidth = 0.8; c.beginPath();
    for (let i = -3; i <= 3; i++) { c.moveTo(-18 + i * 3, -11); c.lineTo(-8 + i * 3, 1); c.moveTo(-18 + i * 3, 1); c.lineTo(-8 + i * 3, -11); }
    c.stroke(); c.restore();
    shape(c, el(0, -10, 10, 10), '#8a5a33');
    shape(c, el(0, -8, 6, 6.5), '#c79a6b', 0);
    for (const dx of [-3.6, 0, 3.6]) shape(c, rr(dx - 1.7, -18, 3.4, 11, 1), '#e2463b', 1.2);
    shape(c, rr(-6, -14, 12, 2.4, 0.8), '#f1e3c6', 1);
    c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(0.5, -21, 3, -22.5); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, el(-8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4); shape(c, el(8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4);
    shape(c, el(-7, -31, 2.8, 2.8), '#8a5a33', 1.6); shape(c, el(7, -31, 2.8, 2.8), '#8a5a33', 1.6);
    shape(c, el(0, -25, 9.2, 8.6), '#8a5a33');
    shape(c, el(0, -21.5, 5.8, 3.9), '#c79a6b', 0);
    shape(c, el(-3.6, -26.6, 2.7, 2.9), '#fff', 1.3); shape(c, el(3.6, -26.6, 2.7, 2.9), '#fff', 1.3);
    dot(c, -3.2, -26.2, 1.2, OL); dot(c, 4, -26.2, 1.2, OL);
    shape(c, el(0, -23.4, 2.1, 1.4), '#3a1a12', 0);
    shape(c, rr(-2.7, -21, 5.4, 5.2, 1), '#fff7d6', 1.2); line(c, [0, -21, 0, -15.8], OL, 0.8);
    shape(c, c => { c.moveTo(-8.6, -30.5); c.quadraticCurveTo(-8.6, -38.6, 0, -39); c.quadraticCurveTo(8.6, -38.6, 8.6, -30.5); c.closePath(); }, '#ffcb3d', 1.8);
    line(c, [0, -38.4, 0, -31.6], '#f2a81f', 1.8);
    shape(c, rr(-11, -31.6, 22, 2.8, 1.2), '#f2a81f', 1.4);
  },
  meercat(c) {
    shape(c, c => { c.moveTo(-3, -25); c.quadraticCurveTo(-17, -36, -21, -22); c.quadraticCurveTo(-15, -23, -13, -17); c.quadraticCurveTo(-9, -21, -3, -19); c.closePath(); }, '#ffffff', 1.6);
    shape(c, c => { c.moveTo(3, -25); c.quadraticCurveTo(17, -36, 21, -22); c.quadraticCurveTo(15, -23, 13, -17); c.quadraticCurveTo(9, -21, 3, -19); c.closePath(); }, '#ffffff', 1.6);
    line(c, [-15, -28, -11, -22.5], '#d6def0', 1); line(c, [15, -28, 11, -22.5], '#d6def0', 1);
    c.beginPath(); c.moveTo(4, -3); c.quadraticCurveTo(12, -2, 13, -9); c.strokeStyle = OL; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = '#c99d66'; c.lineWidth = 2.4; c.stroke();
    line(c, [10, -2, 12.5, -34], OL, 3.6); line(c, [10, -2, 12.5, -34], '#ffcb3d', 1.8);
    shape(c, el(12.8, -36.5, 3.4, 3.4), '#7be04a', 1.4);
    line(c, [11.3, -36.5, 14.3, -36.5], '#fff', 1); line(c, [12.8, -38, 12.8, -35], '#fff', 1);
    shape(c, el(0, -11.5, 7.4, 11.5), '#d9b07a');
    shape(c, el(0, -10.5, 4.4, 8.4), '#f3dcb2', 0);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.9, -14, 1.8, 5.6); c.fillRect(-2.8, -12.1, 5.6, 1.8);
    shape(c, el(-6, -17, 2.2, 4, 0.3), '#d9b07a', 1.3); shape(c, el(9.6, -17, 2.4, 2.6), '#d9b07a', 1.3);
    shape(c, el(-6.8, -30.5, 2, 2.4), '#5b3a26', 1.2); shape(c, el(6.8, -30.5, 2, 2.4), '#5b3a26', 1.2);
    shape(c, el(0, -28.5, 7.6, 7.2), '#d9b07a');
    shape(c, el(0, -24.6, 4.2, 3), '#ecca95', 0);
    shape(c, el(-3.3, -29.2, 2.6, 2.2, -0.35), '#5b3a26', 0); shape(c, el(3.3, -29.2, 2.6, 2.2, 0.35), '#5b3a26', 0);
    dot(c, -3.1, -29.2, 1.25, '#fff'); dot(c, 3.1, -29.2, 1.25, '#fff'); dot(c, -2.9, -29, 0.6, OL); dot(c, 3.3, -29, 0.6, OL);
    shape(c, el(0, -25.2, 1.6, 1.1), '#2b1622', 0);
    c.beginPath(); c.arc(0, -23.4, 1.6, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    shape(c, rr(-4.6, -37.6, 9.2, 4.2, 1.2), '#ffffff', 1.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.7, -37, 1.4, 3); c.fillRect(-1.5, -36.2, 3, 1.4);
    c.beginPath(); c.ellipse(0, -42, 6.5, 1.9, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.6; c.stroke();
  },
  junkcoon(c) {
    const tail = c => { c.moveTo(4, -7); c.bezierCurveTo(16, -5, 25, -14, 22, -27); c.bezierCurveTo(20, -32, 14, -31, 14.5, -26); c.bezierCurveTo(16, -19, 11, -13, 3, -13.5); c.closePath(); };
    shape(c, tail, '#8d8f99', 0);
    c.save(); c.beginPath(); tail(c); c.clip(); c.strokeStyle = '#3b3d47'; c.lineWidth = 2.6;
    for (const [a, b, x2, y2] of [[9, -15, 15, -6], [15, -18, 23, -14], [16, -23, 24, -22], [14, -28, 22, -31]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(x2, y2); c.stroke(); }
    c.restore(); shape(c, tail, null, 2.2);
    shape(c, el(0, -10.5, 10.5, 10), '#8d8f99');
    shape(c, el(0, -9, 6.4, 6.8), '#c9cbd3', 0);
    shape(c, c => { c.moveTo(-15, -6); c.quadraticCurveTo(-19, -14, -13, -19); c.lineTo(-11, -21); c.lineTo(-9, -19); c.quadraticCurveTo(-4, -14, -8, -6); c.quadraticCurveTo(-11.5, -4, -15, -6); c.closePath(); }, '#2a2e3a');
    line(c, [-12.8, -20.3, -9.8, -20.3], '#ffcb3d', 1.8);
    c.beginPath(); c.moveTo(-11, -21.5); c.quadraticCurveTo(-12, -25, -9, -26.5); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
    shape(c, el(-12.4, -12.5, 1.6, 2.6, 0.3), 'rgba(255,255,255,.3)', 0);
    shape(c, el(-8.6, -11.5, 2.6, 2.6), '#8d8f99', 1.3); shape(c, el(9.5, -12, 2.6, 2.6), '#8d8f99', 1.3);
    shape(c, poly(-10, -31, -9, -39, -3.5, -34), '#8d8f99', 1.8); shape(c, poly(10, -31, 9, -39, 3.5, -34), '#8d8f99', 1.8);
    shape(c, poly(-8.8, -32.5, -8.4, -36.6, -5.6, -34), '#ff9bb0', 0); shape(c, poly(8.8, -32.5, 8.4, -36.6, 5.6, -34), '#ff9bb0', 0);
    shape(c, el(0, -27, 11, 9.4), '#8d8f99');
    shape(c, el(0, -23.4, 7.2, 5), '#eceef2', 0);
    shape(c, c => { c.moveTo(-11, -29); c.quadraticCurveTo(-6, -33.5, 0, -29.6); c.quadraticCurveTo(6, -33.5, 11, -29); c.quadraticCurveTo(6, -24.6, 0, -27); c.quadraticCurveTo(-6, -24.6, -11, -29); c.closePath(); }, '#2b2d3a', 0);
    shape(c, el(-4.6, -29.2, 2.5, 2.5), '#fff', 1); shape(c, el(4.6, -29.4, 2.9, 3.1), '#fff', 1);
    dot(c, -4, -29, 1.1, OL); dot(c, 5.5, -30, 1.2, OL);
    shape(c, el(0, -24.6, 1.9, 1.3), '#2b1622', 0);
    shape(c, c => { c.moveTo(-5, -21.6); c.quadraticCurveTo(0, -17.4, 5.5, -22.4); c.quadraticCurveTo(0, -20.2, -5, -21.6); c.closePath(); }, '#5a1530', 1.1);
    c.fillStyle = '#fff'; c.fillRect(-1.8, -21.2, 1.6, 1.4); c.fillRect(1.2, -21.4, 1.6, 1.4);
    line(c, [-10.5, -33.6, 10.5, -33.6], '#5b3a26', 1.6);
    shape(c, el(-4, -34, 2.8, 2.6), '#ff9a3c', 1.3); shape(c, el(4, -34, 2.8, 2.6), '#ff9a3c', 1.3);
  },
  mechavaca(c) {
    shape(c, rr(-21, -44, 8, 15, 3), '#b84f86'); shape(c, rr(13, -44, 8, 15, 3), '#b84f86');
    shape(c, poly(-13, -46, -17, -54, -9, -48), '#ff8fc8', 1.6); shape(c, poly(13, -46, 17, -54, 9, -48), '#ff8fc8', 1.6);
    shape(c, rr(-19, -48, 38, 42, 14), '#ff8fc8');
    shape(c, rr(-16, -20, 32, 6, 2), '#ffffff', 1.2);
    shape(c, el(-10, -12, 3.4, 2.4, 0.3), '#2b2d3a', 0); shape(c, el(9, -10, 2.6, 2), '#2b2d3a', 0);
    shape(c, el(-12, -40, 2.2, 3.4, -0.3), 'rgba(255,255,255,.35)', 0);
    shape(c, rr(-28, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(-27, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, rr(18, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(19, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, el(0, -38, 11.5, 8.5), '#9fe3ff', 1.8);
    c.save(); c.beginPath(); c.ellipse(0, -38, 11.5, 8.5, 0, 0, Math.PI * 2); c.clip();
    shape(c, poly(-6, -42, -9.5, -47, -4, -44), '#f3e6cc', 1); shape(c, poly(6, -42, 9.5, -47, 4, -44), '#f3e6cc', 1);
    shape(c, el(0, -37, 7.4, 6.6), '#ffffff', 1.4);
    shape(c, el(-3.8, -39.6, 2.6, 2, 0.4), '#2b2d3a', 0);
    dot(c, -2.6, -37.8, 1.1, OL); dot(c, 2.8, -37.8, 1.1, OL);
    shape(c, el(0, -33.8, 4.6, 2.8), '#ffb3cf', 1.1);
    dot(c, -1.5, -33.8, 0.7, OL); dot(c, 1.5, -33.8, 0.7, OL);
    c.beginPath(); c.arc(0, -37, 8.2, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    c.beginPath(); c.ellipse(-5, -41.5, 3, 1.4, -0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
  },
  vaca(c) {
    shape(c, el(0, -9, 9, 9), '#ffffff');
    shape(c, el(-4, -11, 3, 2.4, 0.4), '#2b2d3a', 0); shape(c, el(4.5, -6, 2.4, 2), '#2b2d3a', 0);
    shape(c, rr(8, -13.4, 7.4, 3.4, 1), '#ff4fa3', 1.2);
    shape(c, el(8.6, -11, 2.4, 2.4), '#ffffff', 1.3); shape(c, el(-8.6, -11, 2.4, 2.4), '#ffffff', 1.3);
    shape(c, poly(-5, -27, -8, -33, -2.4, -29), '#f3e6cc', 1.3); shape(c, poly(5, -27, 8, -33, 2.4, -29), '#f3e6cc', 1.3);
    shape(c, el(-10, -24, 3.4, 1.8, 0.3), '#ffffff', 1.3); shape(c, el(10, -24, 3.4, 1.8, -0.3), '#ffffff', 1.3);
    shape(c, el(0, -22, 8.6, 8), '#ffffff');
    shape(c, el(-3.4, -25, 2.8, 2.2, 0.4), '#2b2d3a', 0);
    dot(c, -2.8, -23, 1.2, OL); dot(c, 3, -23, 1.2, OL);
    shape(c, el(0, -18.2, 5.6, 3.4), '#ffb3cf', 1.2); dot(c, -1.8, -18.2, 0.8, OL); dot(c, 1.8, -18.2, 0.8, OL);
    c.beginPath(); c.arc(0, -22, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    shape(c, el(-9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2); shape(c, el(9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2);
  },
  p_tower(c) {
    shape(c, c => { c.moveTo(-20, -52); c.lineTo(-20, -2); c.quadraticCurveTo(0, 7, 20, -2); c.lineTo(20, -52); c.closePath(); }, '#8b5530');
    c.strokeStyle = '#6c3f22'; c.lineWidth = 1.6;
    for (const lx of [-13, -6, 1, 8, 15]) { c.beginPath(); c.moveTo(lx, -50); c.quadraticCurveTo(lx + 1.5, -26, lx, -2 + Math.abs(lx) * -0.12); c.stroke(); }
    shape(c, el(-14, -3, 7, 4), '#5aa83a', 1.4); shape(c, el(12, -2, 8, 4), '#5aa83a', 1.4); shape(c, el(-2, 0, 6, 3), '#6cc048', 1.2);
    shape(c, el(0, -52, 22, 8), '#d39a5f');
    c.strokeStyle = '#a8723f'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -52, 15, 5.4, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(0, -52, 8, 2.9, 0, 0, Math.PI * 2); c.stroke();
    c.lineCap = 'round';
    line(c, [0, -54, 0, -64], OL, 5); line(c, [0, -64, -6.5, -72], OL, 5); line(c, [0, -64, 6.5, -72], OL, 5);
    line(c, [0, -54, 0, -64], '#a0683a', 2.8); line(c, [0, -64, -6.5, -72], '#a0683a', 2.8); line(c, [0, -64, 6.5, -72], '#a0683a', 2.8);
    c.beginPath(); c.moveTo(-6.5, -72); c.quadraticCurveTo(0, -65, 6.5, -72); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.5; c.stroke();
    shape(c, el(0, -67.5, 2.6, 2.6), '#9a6a33', 1.2);
    line(c, [15, -54, 15, -85], OL, 3.4); line(c, [15, -54, 15, -85], '#e8d2b0', 1.6);
    shape(c, poly(15, -85, 29, -80.5, 15, -75), '#ff7a1a', 1.6);
  },
  p_base(c) {
    shape(c, el(-40, -6, 12, 7, 0.3), '#6e4226'); shape(c, el(40, -6, 12, 7, -0.3), '#6e4226');
    shape(c, el(-20, 1, 10, 5), '#6e4226'); shape(c, el(22, 1, 10, 5), '#6e4226');
    shape(c, c => { c.moveTo(-44, -66); c.lineTo(-46, -6); c.quadraticCurveTo(0, 10, 46, -6); c.lineTo(44, -66); c.closePath(); }, '#7d4a28');
    c.strokeStyle = '#5e351c'; c.lineWidth = 1.8;
    for (const lx of [-38, -30, -20, 20, 31, 39]) { c.beginPath(); c.moveTo(lx, -62); c.quadraticCurveTo(lx + 2, -34, lx, -6); c.stroke(); }
    shape(c, el(0, -66, 45, 13), '#d7a066');
    c.strokeStyle = '#a6703c'; c.lineWidth = 1.2; for (const q of [34, 22, 10]) { c.beginPath(); c.ellipse(0, -66, q, q * 0.29, 0, 0, Math.PI * 2); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); shape(c, el(Math.cos(a) * -42, -66 + Math.sin(a) * 11, 6, 3.6), '#5aa83a', 1.2); }
    shape(c, c => { c.moveTo(-15, -3); c.lineTo(-15, -24); c.arc(0, -24, 15, Math.PI, 0); c.lineTo(15, -3); c.quadraticCurveTo(0, 1, -15, -3); c.closePath(); }, '#d7a066');
    shape(c, c => { c.moveTo(-10.5, -2.5); c.lineTo(-10.5, -24); c.arc(0, -24, 10.5, Math.PI, 0); c.lineTo(10.5, -2.5); c.closePath(); }, '#3a1d10', 1.4);
    dot(c, 6, -13, 1.6, '#ffcb3d');
    for (const wx of [-28, 28]) { shape(c, el(wx, -40, 7.5, 7.5), '#ffd36b'); line(c, [wx - 7, -40, wx + 7, -40], OL, 1.4); line(c, [wx, -47, wx, -33], OL, 1.4); }
    line(c, [30, -66, 30, -106], OL, 3.6); line(c, [30, -66, 30, -106], '#e8d2b0', 1.8);
    shape(c, c => { c.moveTo(30, -106); c.lineTo(54, -100); c.lineTo(47, -93); c.lineTo(54, -86); c.lineTo(30, -84); c.closePath(); }, '#ff7a1a');
    shape(c, el(37.5, -96, 2, 5, -0.2), '#fff', 1.1); shape(c, el(42.5, -96, 2, 5, 0.2), '#fff', 1.1);
  },
  p_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6e4226');
    shape(c, c => { c.moveTo(-18, -4); c.lineTo(-18, -14); c.lineTo(-12, -18); c.lineTo(-7, -12); c.lineTo(-2, -20); c.lineTo(4, -13); c.lineTo(9, -17); c.lineTo(18, -10); c.lineTo(18, -4); c.quadraticCurveTo(0, 4, -18, -4); c.closePath(); }, '#8b5530');
    shape(c, rr(-26, -8, 16, 6, 3), '#a0683a', 1.6); shape(c, el(-26, -5, 2.4, 3), '#d39a5f', 1.2);
    shape(c, rr(9, -6, 18, 6, 3), '#a0683a', 1.6); shape(c, el(27, -3, 2.4, 3), '#d39a5f', 1.2);
    shape(c, poly(-4, 4, 10, 1, 4, 7), '#ff7a1a', 1.4);
  },
});

;
// Fans Of · Arte: los dibujos de No muertos (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  sombra(c) {
    shape(c, c => { c.moveTo(-14, -8); c.quadraticCurveTo(-17, -26, -12, -38); c.quadraticCurveTo(0, -50, 12, -38); c.quadraticCurveTo(17, -26, 14, -8); c.lineTo(9, -2); c.lineTo(5, -7); c.lineTo(0, 0); c.lineTo(-5, -7); c.lineTo(-9, -2); c.closePath(); }, '#3b1d5c');
    shape(c, c => { c.moveTo(-9, -12); c.quadraticCurveTo(-11, -26, -8, -34); c.quadraticCurveTo(0, -42, 8, -34); c.quadraticCurveTo(11, -26, 9, -12); c.quadraticCurveTo(0, -8, -9, -12); c.closePath(); }, '#24103a', 0);
    shape(c, c => { c.moveTo(-9, -24); c.quadraticCurveTo(0, -42, 9, -24); c.quadraticCurveTo(0, -20, -9, -24); c.closePath(); }, '#0e0618', 1.6);
    shape(c, el(-3.6, -28, 2.2, 1.5, 0.2), '#7dffb8', 0); shape(c, el(3.6, -28, 2.2, 1.5, -0.2), '#7dffb8', 0);
    c.globalAlpha = 0.35; dot(c, -3.6, -28, 4.2, '#7dffb8'); dot(c, 3.6, -28, 4.2, '#7dffb8'); c.globalAlpha = 1;
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 13, -20); c.scale(sx, 1);
      shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(7, -2, 8, 5); c.lineTo(5, 3); c.lineTo(4.4, 7); c.lineTo(2, 3.6); c.lineTo(0, 6); c.closePath(); }, '#3b1d5c', 1.6);
      line(c, [5, 3, 9, 8], '#d9c8ff', 1.4); line(c, [2.4, 4, 4, 9], '#d9c8ff', 1.4);
      c.restore();
    }
  },
  sp_lapidas(c) { spBg(c, 'd'); shape(c, c => { c.moveTo(-11, -9); c.lineTo(-11, -28); c.quadraticCurveTo(-11, -40, 0, -40); c.quadraticCurveTo(11, -40, 11, -28); c.lineTo(11, -9); c.closePath(); }, '#b9bfcc', 2.2); otxt(c, 'RIP', 0, -26, 9, OL); line(c, [3, -38, 1, -33, 5, -30], OL, 1.2); shape(c, rr(-14, -11, 28, 4, 1.6), '#6b7280', 1.6); line(c, [-16, -38, -13, -42], '#fff6ea', 1.6); line(c, [15, -40, 13, -44], '#fff6ea', 1.6); },
  sp_formol(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-4, -38); c.lineTo(4, -38); c.lineTo(4, -30); c.quadraticCurveTo(13, -26, 12, -17); c.quadraticCurveTo(11, -8, 0, -8); c.quadraticCurveTo(-11, -8, -12, -17); c.quadraticCurveTo(-13, -26, -4, -30); c.closePath(); }, '#e5fff1', 2.2); shape(c, c => { c.moveTo(-11.6, -19); c.quadraticCurveTo(0, -23, 11.6, -19); c.quadraticCurveTo(11, -9, 0, -9); c.quadraticCurveTo(-11, -9, -11.6, -19); c.closePath(); }, '#7dffb8', 0); shape(c, rr(-5, -43, 10, 6, 1.6), '#a86b3c', 1.6); for (const [x, y, r] of [[-4, -15, 1.8], [3, -18, 1.3], [5, -13, 1]]) shape(c, el(x, y, r, r), '#e5fff1', 0.8); },
  sp_eternas(c) { spBg(c, 'c'); shape(c, el(0, -23, 14, 14), '#fff6ea', 2.4); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(c, [Math.cos(a) * 11, -23 + Math.sin(a) * 11, Math.cos(a) * 12.6, -23 + Math.sin(a) * 12.6], OL, 1.2); } line(c, [0, -23, -1, -32], OL, 2); line(c, [0, -23, 6, -21], OL, 2); dot(c, 0, -23, 1.6, '#7d5fff'); otxt(c, 'Zz', 12, -38, 9, '#fff6ea'); },
  sp_crunch(c) { spBg(c, 'c'); shape(c, rr(-12, -34, 20, 22, 3), '#fff6ea', 2.2); shape(c, rr(-10, -32, 16, 6, 1.5), '#5a361b', 1.2); line(c, [8, -30, 13, -30, 13, -20, 8, -20], OL, 2.2); for (let i = 0; i < 3; i++) line(c, [-6 + i * 5, -40, -8 + i * 5, -46, -5 + i * 5, -50], '#fff6ea', 1.4); otxt(c, '24/7', 0, -6, 9, '#ff8a3d'); },
  necrolord(c) {
    line(c, [15, -2, 18, -58], OL, 4.2); line(c, [15, -2, 18, -58], '#5a4630', 2.2);
    shape(c, el(18, -61, 5, 4.6), '#efeadf', 1.5); dot(c, 16.3, -61.6, 1.3, '#5ef2d0'); dot(c, 19.7, -61.6, 1.3, '#5ef2d0');
    shape(c, poly(14, -63, 13, -68, 16, -65), '#8d9cc0', 1.1); shape(c, poly(22, -63, 23, -68, 20, -65), '#8d9cc0', 1.1);
    shape(c, c => { c.moveTo(-10, -36); c.lineTo(10, -36); c.lineTo(16, -2); c.quadraticCurveTo(0, 2, -16, -2); c.closePath(); }, '#3b2457');
    shape(c, poly(-4, -34, 4, -34, 6, -1, -6, -1), '#2a1840', 1.2);
    c.beginPath(); c.moveTo(-15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.strokeStyle = '#5ef2d0'; c.lineWidth = 1.8; c.stroke();
    shape(c, rr(-10, -22, 20, 3.6, 1.2), '#5c6d8a', 1.2); dot(c, 0, -20.2, 1.9, '#efeadf');
    shape(c, el(14.5, -26, 3, 3), '#efeadf', 1.3); shape(c, el(-13, -24, 2.8, 3), '#efeadf', 1.3);
    shape(c, el(-11, -36, 7, 4.6, -0.2), '#5c6d8a'); shape(c, el(11, -36, 7, 4.6, 0.2), '#5c6d8a');
    shape(c, poly(-14, -38.5, -19, -46, -10, -40.5), '#8d9cc0', 1.3); shape(c, poly(14, -38.5, 19, -46, 10, -40.5), '#8d9cc0', 1.3);
    shape(c, el(0, -44, 8.6, 8.4), '#efeadf');
    shape(c, rr(-5, -38.5, 10, 5, 1.5), '#efeadf', 1.4);
    line(c, [-2.5, -38.5, -2.5, -34], OL, 0.8); line(c, [0, -38.5, 0, -34], OL, 0.8); line(c, [2.5, -38.5, 2.5, -34], OL, 0.8);
    shape(c, el(-3.4, -44.6, 2.6, 2.8), '#1a1022', 0); shape(c, el(3.4, -44.6, 2.6, 2.8), '#1a1022', 0);
    dot(c, -3.4, -44.6, 1.25, '#5ef2d0'); dot(c, 3.4, -44.6, 1.25, '#5ef2d0');
    shape(c, poly(-0.9, -41, 0.9, -41, 0, -39.6), '#1a1022', 0);
    shape(c, c => { c.moveTo(-8, -49); c.lineTo(-9, -58); c.lineTo(-5, -53); c.lineTo(-3, -62); c.lineTo(0, -54); c.lineTo(3, -62); c.lineTo(5, -53); c.lineTo(9, -58); c.lineTo(8, -49); c.quadraticCurveTo(0, -47, -8, -49); c.closePath(); }, '#4a5677', 1.6);
    dot(c, 0, -51, 1.5, '#5ef2d0');
  },
  skeleton(c) {
    line(c, [6, -8, 10.5, -20], OL, 3.8); line(c, [6, -8, 10.5, -20], '#efeadf', 2); shape(c, el(11, -21.4, 2.6, 2.6), '#efeadf', 1.2);
    shape(c, el(0, -9, 6, 7), '#efeadf');
    line(c, [0, -15, 0, -3], OL, 1); line(c, [-4, -11.5, 4, -11.5], OL, 0.9); line(c, [-4.6, -8.8, 4.6, -8.8], OL, 0.9); line(c, [-3.8, -6, 3.8, -6], OL, 0.9);
    line(c, [-5, -12, -8.5, -6], OL, 2.6); line(c, [-5, -12, -8.5, -6], '#efeadf', 1.2);
    shape(c, el(0, -20, 6.6, 6.2), '#efeadf');
    shape(c, rr(-3.6, -16.2, 7.2, 3.4, 1), '#efeadf', 1.1); line(c, [-1.2, -16.2, -1.2, -12.8], OL, 0.6); line(c, [1.2, -16.2, 1.2, -12.8], OL, 0.6);
    shape(c, el(-2.4, -20.6, 1.8, 2), '#1a1022', 0); shape(c, el(2.4, -20.6, 1.8, 2), '#1a1022', 0);
    dot(c, -2.4, -20.6, 0.75, '#5ef2d0'); dot(c, 2.4, -20.6, 0.75, '#5ef2d0');
    shape(c, c => { c.moveTo(-6.6, -22); c.quadraticCurveTo(0, -29.5, 6.6, -22); c.quadraticCurveTo(0, -24.2, -6.6, -22); c.closePath(); }, '#e2463b', 1.3);
    shape(c, poly(5.4, -23, 10, -25.4, 9, -21), '#e2463b', 1.1);
  },
  zombie(c) {
    shape(c, el(-10, -15, 5, 2.6, 0.2), '#8fbf6a', 1.4); shape(c, el(10, -15, 5, 2.6, -0.2), '#8fbf6a', 1.4);
    shape(c, c => { c.moveTo(-8.5, -21); c.lineTo(8.5, -21); c.lineTo(8.5, -4); c.lineTo(6, -2); c.lineTo(4, -4.5); c.lineTo(1, -2); c.lineTo(-2, -4.5); c.lineTo(-5, -2); c.lineTo(-8.5, -4); c.closePath(); }, '#bcd3e8');
    shape(c, poly(-1.4, -20.5, 1.4, -20.5, 2.4, -9.5, 0, -7, -2.4, -9.5), '#e2463b', 1.1);
    shape(c, rr(2.6, -15.5, 5.4, 4.2, 0.8), '#fff', 1); c.fillStyle = '#2e8bff'; c.fillRect(3, -15.1, 4.6, 1.3);
    shape(c, el(-12.5, -14.5, 2.2, 2.2), '#8fbf6a', 1.2); shape(c, el(12.5, -14.5, 2.2, 2.2), '#8fbf6a', 1.2);
    shape(c, el(0, -27, 8, 7.6), '#8fbf6a');
    shape(c, c => { c.moveTo(-8, -29); c.quadraticCurveTo(-7, -36, 0, -35.5); c.quadraticCurveTo(7, -36, 8, -29); c.lineTo(5, -31); c.lineTo(3, -29.5); c.lineTo(0, -31.5); c.lineTo(-3, -29.5); c.lineTo(-5, -31); c.closePath(); }, '#4a3a2a', 1.4);
    shape(c, el(-3.2, -27, 2.4, 2.4), '#fffbe0', 1.1); shape(c, el(3.4, -27.4, 1.8, 1.8), '#fffbe0', 1.1);
    dot(c, -3, -26.8, 0.9, OL); dot(c, 3.6, -27.2, 0.7, OL);
    c.strokeStyle = '#6b4e8a'; c.lineWidth = 1; c.beginPath(); c.arc(-3.2, -25.2, 2.4, 0.4, Math.PI - 0.4); c.stroke(); c.beginPath(); c.arc(3.4, -25.6, 1.9, 0.4, Math.PI - 0.4); c.stroke();
    shape(c, el(0, -22.2, 2.2, 1.6), '#3a1a22', 1);
    line(c, [4.8, -24.6, 6.8, -22.4], OL, 0.8); line(c, [5.2, -22.6, 6.4, -24.4], OL, 0.6);
  },
  ghostmage(c) {
    shape(c, c => { c.moveTo(-10, -30); c.quadraticCurveTo(-11, -14, -8, -6); c.quadraticCurveTo(-6, -1, -3, -5); c.quadraticCurveTo(0, 0, 3, -5); c.quadraticCurveTo(6, -1, 8, -6); c.quadraticCurveTo(11, -14, 10, -30); c.closePath(); }, 'rgba(190,240,235,.93)');
    shape(c, rr(-9.6, -26, 19.2, 4, 1.5), '#6a3fb0', 1.2);
    shape(c, rr(-17, -22, 8, 10, 1.2), '#6a3fb0', 1.3); line(c, [-13, -22, -13, -12], '#ffcb3d', 1.1);
    shape(c, el(13, -20, 3.6, 3.6), '#9ff0ff', 1.2); dot(c, 13, -20, 1.5, '#ffffff');
    shape(c, el(0, -33, 9, 8.5), 'rgba(205,246,240,.97)');
    shape(c, el(-3.4, -33, 1.8, 2.6), '#1a1022', 0); shape(c, el(3.4, -33, 1.8, 2.6), '#1a1022', 0);
    dot(c, -3.4, -33.4, 0.8, '#5ef2d0'); dot(c, 3.4, -33.4, 0.8, '#5ef2d0');
    shape(c, el(0, -28.8, 1.4, 1.8), '#1a1022', 0);
    shape(c, c => { c.moveTo(-10, -38.5); c.quadraticCurveTo(-4, -46, -2, -57); c.quadraticCurveTo(3, -50, 6, -46); c.quadraticCurveTo(8, -42, 10, -38.5); c.closePath(); }, '#6a3fb0', 1.8);
    shape(c, el(0, -38.6, 12.5, 2.8), '#5a32a0', 1.6);
    shape(c, c => starPath(c, 1.5, -45, 2.6, 1.1), '#ffcb3d', 0.8);
  },
  banshee(c) {
    shape(c, c => { c.moveTo(-8, -40); c.quadraticCurveTo(-18, -30, -15, -10); c.quadraticCurveTo(-12, -14, -10, -12); c.quadraticCurveTo(-8, -24, -6, -30); c.closePath(); }, '#e9ecf7', 1.6);
    shape(c, c => { c.moveTo(8, -40); c.quadraticCurveTo(18, -30, 15, -10); c.quadraticCurveTo(12, -14, 10, -12); c.quadraticCurveTo(8, -24, 6, -30); c.closePath(); }, '#e9ecf7', 1.6);
    shape(c, c => { c.moveTo(-8, -26); c.quadraticCurveTo(-11, -12, -9, -4); c.lineTo(-6, -7); c.lineTo(-3, -2); c.lineTo(0, -6); c.lineTo(3, -2); c.lineTo(6, -7); c.lineTo(9, -4); c.quadraticCurveTo(11, -12, 8, -26); c.closePath(); }, 'rgba(214,200,245,.95)');
    line(c, [-5, -20, 5, -20], '#a68fd8', 1.2);
    shape(c, el(-6.5, -27.6, 2.4, 2.4), '#d6d0ee', 1.2); shape(c, el(6.5, -27.6, 2.4, 2.4), '#d6d0ee', 1.2);
    shape(c, el(0, -34, 7.6, 7.6), '#e3def5');
    shape(c, c => { c.moveTo(-8, -35); c.quadraticCurveTo(-7, -43.5, 0, -43); c.quadraticCurveTo(7, -43.5, 8, -35); c.quadraticCurveTo(4, -39, 0, -38); c.quadraticCurveTo(-4, -39, -8, -35); c.closePath(); }, '#ffffff', 1.4);
    shape(c, el(-3, -34.5, 1.6, 2), '#5ef2d0', 0.8); shape(c, el(3, -34.5, 1.6, 2), '#5ef2d0', 0.8);
    shape(c, el(0, -30.2, 2, 2.8), '#2a1030', 1);
  },
  skullknight(c) {
    shape(c, c => { c.moveTo(-11, -34); c.lineTo(11, -34); c.lineTo(15, -4); c.lineTo(10, -7); c.lineTo(6, -3); c.lineTo(2, -7); c.lineTo(-2, -3); c.lineTo(-6, -7); c.lineTo(-10, -3); c.lineTo(-15, -4); c.closePath(); }, '#24304f');
    shape(c, poly(14.5, -14, 15.5, -50, 18, -54, 20.5, -50, 21.5, -14), '#9fe3ff', 1.5);
    line(c, [18, -48, 18, -18], '#5ef2d0', 1.2);
    shape(c, rr(12, -15, 12, 3.4, 1.2), '#4a5677', 1.4); shape(c, rr(16.4, -12, 3.2, 7, 1), '#3b2a1e', 1.2);
    shape(c, el(0, -18, 12.5, 13), '#4a5677');
    shape(c, el(0, -19, 6.4, 7.4), '#5c6d8a', 0);
    shape(c, poly(0, -24, 2.6, -19, 0, -14, -2.6, -19), '#5ef2d0', 0.8);
    shape(c, rr(-11, -9, 22, 3.4, 1.2), '#2f3a5c', 1.2);
    shape(c, el(-12, -29, 6.4, 4.6, -0.2), '#5c6d8a'); shape(c, el(12, -29, 6.4, 4.6, 0.2), '#5c6d8a');
    shape(c, el(-12.5, -15, 2.8, 3), '#efeadf', 1.2);
    shape(c, c => { c.moveTo(-7.5, -42); c.quadraticCurveTo(-15, -45, -15, -53); c.quadraticCurveTo(-11, -47, -5.5, -46.5); c.closePath(); }, '#d9d2c2', 1.4);
    shape(c, c => { c.moveTo(7.5, -42); c.quadraticCurveTo(15, -45, 15, -53); c.quadraticCurveTo(11, -47, 5.5, -46.5); c.closePath(); }, '#d9d2c2', 1.4);
    shape(c, el(0, -39, 9, 8.6), '#efeadf');
    shape(c, c => { c.moveTo(-9.2, -39); c.quadraticCurveTo(-9, -48.5, 0, -48.6); c.quadraticCurveTo(9, -48.5, 9.2, -39); c.lineTo(5, -41); c.lineTo(0, -38.5); c.lineTo(-5, -41); c.closePath(); }, '#2f3a5c', 1.6);
    shape(c, el(-3.3, -37.4, 2.2, 2), '#1a1022', 0); shape(c, el(3.3, -37.4, 2.2, 2), '#1a1022', 0);
    dot(c, -3.3, -37.4, 1.1, '#5ef2d0'); dot(c, 3.3, -37.4, 1.1, '#5ef2d0');
    shape(c, rr(-4, -34.6, 8, 3, 1), '#efeadf', 1.1); line(c, [-1.3, -34.6, -1.3, -31.6], OL, 0.6); line(c, [1.3, -34.6, 1.3, -31.6], OL, 0.6);
  },
  stitchbrute(c) {
    c.beginPath(); c.arc(-24, -12, 4.2, 0.2, Math.PI * 1.4); c.strokeStyle = OL; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#c9cfe0'; c.lineWidth = 1.8; c.stroke();
    shape(c, el(-20, -22, 6, 8.4, 0.35), '#9cb88a');
    shape(c, rr(21, -42, 13, 11, 1.5), '#c9cfe0', 1.4); shape(c, rr(24.6, -32, 3.4, 9, 1), '#5a3a20', 1.2);
    shape(c, el(20, -24, 6, 8.4, -0.35), '#9cb88a');
    shape(c, el(0, -22, 20, 19), '#9cb88a');
    shape(c, poly(4, -36, 15, -31, 13, -22, 3, -25), '#c6a4c9', 1.2);
    shape(c, el(-7, -14, 7, 5, 0.2), '#b5cfa4', 0);
    c.strokeStyle = OL; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-15, -27); c.lineTo(11, -12);
    for (let i = 0; i <= 6; i++) { const x = -15 + i * 4.3, y = -27 + i * 2.5; c.moveTo(x - 1.4, y + 2.2); c.lineTo(x + 1.4, y - 2.2); }
    c.stroke();
    dot(c, -10, -6, 1.6, '#7be04a'); dot(c, 6, -5, 1.2, '#7be04a');
    shape(c, el(0, -42, 8.4, 7.4), '#9cb88a');
    line(c, [-6, -47, 5, -48.4], OL, 1); line(c, [-3, -49.2, -2.4, -45.6], OL, 0.8); line(c, [1.6, -49.6, 2.2, -46], OL, 0.8);
    shape(c, el(-3, -42.8, 2.8, 3), '#fffbe0', 1.1); dot(c, -2.6, -42.6, 1.1, OL);
    shape(c, el(3.6, -42.4, 1.5, 1.5), '#fffbe0', 1); dot(c, 3.7, -42.4, 0.6, OL);
    shape(c, c => { c.moveTo(-4, -38.4); c.lineTo(-2, -36.6); c.lineTo(0, -38); c.lineTo(2, -36.6); c.lineTo(4, -38.4); c.quadraticCurveTo(0, -35, -4, -38.4); c.closePath(); }, '#3a1a22', 1);
    c.fillStyle = '#fff'; c.fillRect(-0.6, -38.2, 1.3, 1.4);
  },
  u_tower(c) {
    shape(c, c => { c.moveTo(-16, -56); c.lineTo(-19, -2); c.quadraticCurveTo(0, 6, 19, -2); c.lineTo(16, -56); c.closePath(); }, '#6b6a7d');
    c.strokeStyle = '#55546a'; c.lineWidth = 1.2; c.beginPath();
    for (let y = -48; y < -4; y += 9) { c.moveTo(-17, y); c.lineTo(17, y); }
    for (let y = -52, r = 0; y < -6; y += 9, r++) for (let x = r % 2 ? -10 : -4; x < 16; x += 12) { c.moveTo(x, y); c.lineTo(x, y + 9); }
    c.stroke();
    shape(c, el(-12, -3, 6, 3.4), '#3f5c40', 1.2); shape(c, el(10, -2, 7, 3.6), '#3f5c40', 1.2);
    line(c, [-8, -32, 8, -18], OL, 4.2); line(c, [-8, -32, 8, -18], '#efeadf', 2.2); line(c, [8, -32, -8, -18], OL, 4.2); line(c, [8, -32, -8, -18], '#efeadf', 2.2);
    shape(c, el(0, -25, 4.8, 4.6), '#efeadf', 1.3); dot(c, -1.7, -25.4, 1.1, '#1a1022'); dot(c, 1.7, -25.4, 1.1, '#1a1022');
    shape(c, c => { c.moveTo(-20, -58); c.lineTo(20, -58); c.quadraticCurveTo(16, -50, 0, -50); c.quadraticCurveTo(-16, -50, -20, -58); c.closePath(); }, '#4a4960');
    shape(c, el(0, -58, 20, 5), '#2a2938', 1.6);
    shape(c, c => { c.moveTo(-10, -58); c.quadraticCurveTo(-12, -68, -4, -76); c.quadraticCurveTo(-4, -70, 0, -68); c.quadraticCurveTo(1, -78, 6, -82); c.quadraticCurveTo(5, -72, 9, -68); c.quadraticCurveTo(13, -63, 10, -58); c.closePath(); }, '#5ef2a0', 1.6);
    shape(c, c => { c.moveTo(-4, -58); c.quadraticCurveTo(-5, -65, 0, -70); c.quadraticCurveTo(1, -64, 4, -62); c.quadraticCurveTo(6, -60, 4, -58); c.closePath(); }, '#d4ffe6', 0);
  },
  u_base(c) {
    shape(c, c => { c.moveTo(-50, -7); c.lineTo(50, -7); c.lineTo(52, 0); c.quadraticCurveTo(0, 8, -52, 0); c.closePath(); }, '#5a596e');
    shape(c, rr(-43, -68, 86, 62, 3), '#7d7c92');
    c.strokeStyle = '#68677e'; c.lineWidth = 1.1; c.beginPath(); for (let y = -60; y < -8; y += 9) { c.moveTo(-42, y); c.lineTo(42, y); } c.stroke();
    for (const x of [-35, -21, 21, 35]) shape(c, rr(x - 3.6, -64, 7.2, 58, 1.5), '#a3a2b8', 1.4);
    shape(c, poly(-49, -67, 0, -98, 49, -67), '#5a596e', 2);
    shape(c, poly(-38, -70, 0, -92, 38, -70), '#6b6a7d', 0);
    shape(c, el(0, -79, 6.2, 5.8), '#efeadf', 1.4); dot(c, -2.2, -79.6, 1.4, '#5ef2d0'); dot(c, 2.2, -79.6, 1.4, '#5ef2d0');
    shape(c, c => { c.moveTo(-12.5, -7); c.lineTo(-12.5, -31); c.arc(0, -31, 12.5, Math.PI, 0); c.lineTo(12.5, -7); c.closePath(); }, '#141020', 1.8);
    shape(c, c => { c.moveTo(-8, -7); c.lineTo(-8, -29); c.arc(0, -29, 8, Math.PI, 0); c.lineTo(8, -7); c.closePath(); }, '#1f4a38', 0);
    line(c, [0, -98, 0, -116], OL, 3.6); line(c, [0, -98, 0, -116], '#c9c3b0', 1.8);
    shape(c, poly(0, -116, 21, -112, 15, -107, 21, -102, 0, -103), '#6a3fb0', 1.6);
    dot(c, 9, -109, 2.2, '#efeadf');
    for (const x of [-21, 21]) { shape(c, rr(x - 2, -15, 4, 8, 1), '#f3e6cc', 1); shape(c, el(x, -17.5, 1.6, 2.6), '#5ef2a0', 0.8); }
  },
  u_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#5a596e');
    shape(c, poly(-17, -3, -16, -16, -10, -12, -6, -20, 0, -13, 6, -18, 12, -11, 17, -14, 17, -3), '#6b6a7d');
    shape(c, rr(-25, -8, 12, 7, 1.5), '#7d7c92', 1.5); shape(c, rr(11, -7, 14, 6, 1.5), '#7d7c92', 1.5);
    line(c, [-6, -2, 6, -6], OL, 3.4); line(c, [-6, -2, 6, -6], '#efeadf', 1.8);
    shape(c, el(3, -10, 3.8, 3.4), '#efeadf', 1.2);
  },
});

;
// Fans Of · Arte: los dibujos de Streamers (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  hater(c) {
    shape(c, c => { c.moveTo(-12, -24); c.quadraticCurveTo(-13, -8, -10, -4); c.lineTo(10, -4); c.quadraticCurveTo(13, -8, 12, -24); c.quadraticCurveTo(0, -28, -12, -24); c.closePath(); }, '#6b7280');
    shape(c, rr(-5, -14, 10, 5, 2), '#4b5563', 1.2);
    line(c, [-3, -24, -2, -17], '#e5e7eb', 1.2); line(c, [3, -24, 2, -17], '#e5e7eb', 1.2);
    shape(c, c => { c.moveTo(-12, -30); c.quadraticCurveTo(-13, -46, 0, -46); c.quadraticCurveTo(13, -46, 12, -30); c.quadraticCurveTo(12, -23, 0, -23); c.quadraticCurveTo(-12, -23, -12, -30); c.closePath(); }, '#6b7280');
    shape(c, el(0, -32, 8.4, 7.8), '#f1c9a5', 1.8);
    line(c, [-6, -36.6, -1.6, -34.4], OL, 1.8); line(c, [6, -36.6, 1.6, -34.4], OL, 1.8);
    dot(c, -3.6, -32.6, 1.2, OL); dot(c, 3.6, -32.6, 1.2, OL);
    c.beginPath(); c.moveTo(-3.2, -27.6); c.quadraticCurveTo(0, -29.6, 3.2, -27.6); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    line(c, [12, -18, 16, -26], OL, 3.6); line(c, [12, -18, 16, -26], '#f1c9a5', 2);
    line(c, [17, -24, 17, -40], OL, 3.2); line(c, [17, -24, 17, -40], '#8a5a33', 1.8);
    c.save(); c.translate(15, -41); c.rotate(0.08);
    shape(c, rr(-13, -10, 26, 12, 2.4), '#fff6ea', 1.8);
    txt(c, 'BUUU', 0, -3.6, 8, '#e63946');
    c.restore();
  },
  sp_donaciones(c) { spBg(c, 'd'); for (const [x, y] of [[-8, -12], [-8, -16], [-8, -20], [6, -12], [6, -16]]) { shape(c, el(x, y, 8, 3.4), '#ffcb3d', 1.6); } shape(c, el(-8, -24, 8, 3.4), '#ffe06a', 1.6); shape(c, el(6, -20, 8, 3.4), '#ffe06a', 1.6); shape(c, c => { c.moveTo(4, -32); c.bezierCurveTo(4, -36, 9, -36, 9, -32); c.bezierCurveTo(9, -36, 14, -36, 14, -32); c.quadraticCurveTo(14, -28, 9, -24.6); c.quadraticCurveTo(4, -28, 4, -32); c.closePath(); }, '#ff5fa8', 1.4); },
  sp_merienda(c) { spBg(c, 'h'); shape(c, rr(-15, -16, 30, 6, 3), '#e0a050', 2); shape(c, c => { c.moveTo(-15, -18); for (let x = -15; x <= 15; x += 5) c.quadraticCurveTo(x + 2.5, -22, x + 5, -18); c.lineTo(15, -16); c.lineTo(-15, -16); c.closePath(); }, '#7be04a', 1.4); shape(c, rr(-13, -21, 26, 3, 1.4), '#ff5a3c', 1.2); shape(c, rr(-14, -24, 28, 3.4, 1.4), '#ffe06a', 1.2); shape(c, c => { c.moveTo(-15, -24); c.quadraticCurveTo(-15, -36, 0, -36); c.quadraticCurveTo(15, -36, 15, -24); c.closePath(); }, '#e0a050', 2); for (const [x, y] of [[-6, -30], [0, -32], [6, -30]]) dot(c, x, y, 0.9, '#fff6ea'); },
  sp_baneo(c) { spBg(c, 'c'); c.save(); c.translate(0, -24); c.rotate(-0.6); line(c, [0, 2, 0, 18], OL, 5); line(c, [0, 2, 0, 18], '#8a5a33', 3); shape(c, rr(-12, -9, 24, 12, 2.6), '#9ca3af', 2.2); shape(c, rr(-12, -9, 5, 12, 1.6), '#6b7280', 0); otxt(c, 'BAN', 1.6, -3, 8.6, '#e63946'); c.restore(); },
  /* ---------- Streamers ---------- */
  twitchking(c) {
    shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(19, -3); c.quadraticCurveTo(0, 2, -19, -3); c.closePath(); }, '#e11d74');
    c.beginPath(); c.moveTo(-18, -5.5); c.quadraticCurveTo(0, -1, 18, -5.5); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2; c.stroke();
    line(c, [15, -12, 19.5, -47], OL, 3.8); line(c, [15, -12, 19.5, -47], '#ffcb3d', 2);
    shape(c, c => { c.moveTo(16, -48); c.lineTo(14.5, -44); c.lineTo(19.5, -47.6); c.closePath(); }, '#a855f7', 1.4);
    shape(c, rr(11.5, -59, 17, 12, 4.5), '#a855f7', 1.6);
    shape(c, c => heartPath(c, 20, -53.2, 3), '#fff', 0);
    shape(c, c => { c.moveTo(-12, -35); c.quadraticCurveTo(-15, -16, -13, -4); c.quadraticCurveTo(0, -1, 13, -4); c.quadraticCurveTo(15, -16, 12, -35); c.quadraticCurveTo(0, -39, -12, -35); c.closePath(); }, '#8b5cf6');
    line(c, [-3, -33, -3.6, -27], '#f5f3ff', 1.2); line(c, [3, -33, 3.6, -27], '#f5f3ff', 1.2);
    shape(c, c => { c.moveTo(-8, -7.5); c.lineTo(-6, -14.5); c.lineTo(6, -14.5); c.lineTo(8, -7.5); c.closePath(); }, '#7c3aed', 1.3);
    shape(c, rr(-7.5, -25, 15, 6.6, 2), '#ff3348', 1.4); txt(c, 'LIVE', 0.3, -21.4, 5.4, '#fff');
    shape(c, el(-15, -28, 4.2, 8, 0.7), '#8b5cf6'); shape(c, el(-20, -34.5, 3.4, 3.4), '#f1c27d', 1.4);
    shape(c, el(13.5, -22, 4.2, 7.5, -0.4), '#8b5cf6'); shape(c, el(16, -16, 3.4, 3.4), '#f1c27d', 1.4);
    shape(c, el(0, -44, 10.5, 10), '#f1c27d');
    shape(c, c => { c.moveTo(-10.6, -45); c.quadraticCurveTo(-11, -55.5, -1, -55.5); c.quadraticCurveTo(9.5, -56, 10.7, -46); c.quadraticCurveTo(6, -50.5, 2, -49); c.quadraticCurveTo(-3, -51.5, -6.5, -48); c.quadraticCurveTo(-8.6, -47, -10.6, -45); c.closePath(); }, '#5b3a26', 1.6);
    c.beginPath(); c.moveTo(-6.4, -44); c.quadraticCurveTo(-4, -46.4, -1.6, -44); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    dot(c, 4, -44.4, 1.6, OL); dot(c, 4.5, -45, 0.5, '#fff');
    shape(c, c => { c.moveTo(-4.4, -39.8); c.quadraticCurveTo(0.6, -34.6, 5.8, -40.2); c.quadraticCurveTo(0.6, -38.4, -4.4, -39.8); c.closePath(); }, '#fff', 1.2);
    shape(c, el(-7.6, -40.6, 2.2, 1.3), 'rgba(255,110,140,.45)', 0); shape(c, el(8, -41, 2.2, 1.3), 'rgba(255,110,140,.45)', 0);
    c.beginPath(); c.arc(0, -45, 12, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = OL; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#2b2d3a'; c.lineWidth = 2.6; c.stroke();
    shape(c, rr(-14.2, -49.5, 5.6, 10, 2.4), '#2b2d3a', 1.6); shape(c, rr(8.6, -49.5, 5.6, 10, 2.4), '#2b2d3a', 1.6);
    dot(c, -11.4, -44.5, 1.6, '#22e3ff'); dot(c, 11.4, -44.5, 1.6, '#22e3ff');
    c.beginPath(); c.moveTo(11.4, -40); c.quadraticCurveTo(10, -35.6, 5, -36.4); c.strokeStyle = OL; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#2b2d3a'; c.lineWidth = 1.2; c.stroke();
    dot(c, 4.6, -36.4, 1.8, OL);
    shape(c, poly(-7.5, -54, -9, -62, -4.2, -58, 0, -64, 4.2, -58, 9, -62, 7.5, -54), '#ffcb3d', 1.6);
    dot(c, 0, -57.6, 1.3, '#ff3348');
  },
  subswarm(c) {
    line(c, [-6, -12, -10, -22], OL, 3.8); line(c, [-6, -12, -10, -22], '#e0a872', 2);
    shape(c, c => { c.moveTo(-6.5, -21); c.lineTo(-15, -22); c.lineTo(-14.6, -29.5); c.lineTo(-12.8, -29.8); c.lineTo(-12.6, -36.4); c.quadraticCurveTo(-11, -38.6, -9.4, -36.2); c.lineTo(-9.6, -29.6); c.lineTo(-7.2, -29.2); c.closePath(); }, '#d946ef', 1.6);
    txt(c, '#1', -11, -25.2, 4.6, '#fff');
    shape(c, c => { c.moveTo(-7, -15); c.lineTo(7, -15); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#8b5cf6');
    shape(c, c => heartPath(c, 0, -9, 2.6), '#f5d0fe', 0.9);
    shape(c, el(8, -9, 2.2, 4, -0.3), '#8b5cf6', 1.4); shape(c, el(8.6, -5.6, 1.8, 1.8), '#e0a872', 1.1);
    shape(c, el(0, -21.5, 7, 6.6), '#e0a872');
    shape(c, c => { c.moveTo(-7.2, -22.5); c.quadraticCurveTo(-7, -29.6, 0, -29.6); c.quadraticCurveTo(7, -29.6, 7.2, -22.5); c.closePath(); }, '#22d3ee', 1.6);
    shape(c, c => { c.moveTo(4, -23.4); c.lineTo(11.4, -22.8); c.quadraticCurveTo(11.4, -21, 6, -21.4); c.closePath(); }, '#0891b2', 1.3);
    dot(c, -2, -20.4, 1.2, OL); dot(c, 3, -20.4, 1.2, OL); dot(c, -1.7, -20.8, 0.45, '#fff'); dot(c, 3.3, -20.8, 0.45, '#fff');
    shape(c, c => { c.moveTo(-1.8, -17.4); c.quadraticCurveTo(0.6, -14.2, 3.2, -17.4); c.closePath(); }, '#5a1530', 1);
  },
  hypebeast(c) {
    shape(c, c => { c.moveTo(-10, -24); c.quadraticCurveTo(-12.5, -12, -10.5, -3); c.quadraticCurveTo(0, 0, 10.5, -3); c.quadraticCurveTo(12.5, -12, 10, -24); c.quadraticCurveTo(0, -27, -10, -24); c.closePath(); }, '#f97316');
    shape(c, poly(1.4, -21, -3.6, -13, -0.4, -13, -1.8, -7, 4.2, -15, 0.8, -15, 2.8, -21), '#ffe14d', 1.1);
    shape(c, el(-11, -15, 3.4, 6.5, 0.2), '#f97316'); shape(c, el(-11.6, -9, 2.6, 2.6), '#c68642', 1.3);
    shape(c, el(11, -18, 3.4, 6, -0.8), '#f97316');
    shape(c, rr(13, -28, 6.4, 10, 1.6), '#7be04a', 1.4); line(c, [13.6, -25.4, 18.8, -25.4], '#1f2937', 1); shape(c, poly(14.6, -23.6, 17.6, -23.6, 15.4, -20, 16.4, -22), '#1f2937', 0);
    shape(c, el(14.8, -19.6, 2.7, 2.7), '#c68642', 1.3);
    shape(c, el(0, -31, 8.4, 8), '#c68642');
    shape(c, c => { c.moveTo(-8.6, -32); c.quadraticCurveTo(-8.2, -40.6, 0, -40.6); c.quadraticCurveTo(8.2, -40.6, 8.6, -32); c.closePath(); }, '#111827', 1.6);
    shape(c, c => { c.moveTo(-6, -35.5); c.lineTo(-13.8, -34.4); c.quadraticCurveTo(-14, -32.2, -7.6, -32.6); c.closePath(); }, '#111827', 1.4);
    dot(c, 1, -38.4, 1.3, '#f97316');
    shape(c, rr(-6.4, -33.8, 14, 4.2, 1.6), '#111827', 1.2);
    line(c, [-4.6, -32.8, -2, -32.8], '#f472b6', 1); line(c, [2.4, -32.8, 5, -32.8], '#f472b6', 1);
    shape(c, c => { c.moveTo(-2.4, -27.4); c.quadraticCurveTo(1, -24.2, 4.6, -27.8); c.closePath(); }, '#fff', 1.1);
    c.beginPath(); c.arc(0, -24.5, 5.5, 0.35, Math.PI - 0.35); c.strokeStyle = OL; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.4; c.stroke();
  },
  viralbot(c) {
    line(c, [-1.5, -31, -1.5, -38], OL, 2.4);
    shape(c, el(-1.5, -39, 13, 2.2), 'rgba(205,215,235,.92)', 1.4); dot(c, -1.5, -39, 1.8, '#ff3348');
    line(c, [-8, -12, -10, -8], OL, 2); line(c, [4, -12, 6, -8], OL, 2); line(c, [-12.5, -8, -6.5, -8], OL, 2.2); line(c, [3.5, -8, 9.5, -8], OL, 2.2);
    shape(c, rr(-13, -31, 23, 19, 4.5), '#4b4b66');
    shape(c, rr(-11, -29, 9, 5, 1.6), '#ff3348', 1.1); txt(c, 'REC', -6.5, -26.3, 3.8, '#fff');
    shape(c, rr(-10.5, -22.5, 12, 8, 2.2), '#22e3ff', 1.2);
    dot(c, -7.2, -19.6, 1.1, OL); dot(c, -2.4, -19.6, 1.1, OL);
    c.beginPath(); c.arc(-4.8, -18.2, 1.8, 0.25, Math.PI - 0.25); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    shape(c, rr(8.5, -28.5, 6, 14, 2), '#2b2d3a', 1.4);
    shape(c, el(15, -21.5, 6.2, 6.8), '#1f2937');
    shape(c, el(15.6, -21.5, 4.2, 4.6), '#8b5cf6', 1.2); dot(c, 15.8, -21.4, 1.8, '#1a1022');
    dot(c, 14.2, -23.3, 1.4, 'rgba(255,255,255,.9)');
  },
  snackmom(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(12, -3); c.quadraticCurveTo(0, 0, -12, -3); c.closePath(); }, '#60a5fa');
    for (const [px, py] of [[-8.5, -8], [9, -7], [-6.6, -16], [7, -18]]) dot(c, px, py, 1.1, '#e0f2fe');
    shape(c, c => { c.moveTo(-6, -23); c.lineTo(6, -23); c.lineTo(8, -5); c.quadraticCurveTo(0, -3, -8, -5); c.closePath(); }, '#fff', 1.4);
    shape(c, c => heartPath(c, 0, -12.5, 2.6), '#fda4af', 1);
    shape(c, el(-10, -16, 3, 5.5, 0.3), '#60a5fa'); shape(c, el(-10.8, -11, 2.4, 2.4), '#f1c27d', 1.3);
    shape(c, el(9.5, -19, 3.2, 5.5, -0.9), '#60a5fa');
    shape(c, el(17, -24, 9.4, 2.6), '#d1d5db', 1.5);
    shape(c, poly(10.5, -25.6, 14.6, -31.4, 18.6, -25.6), '#fde68a', 1.2); line(c, [11.6, -26.6, 17.6, -26.6], '#7be04a', 1.4);
    shape(c, el(21.6, -27.4, 2.8, 2.1), '#d97706', 1.1); dot(c, 21, -27.8, 0.55, OL); dot(c, 22.4, -27, 0.55, OL);
    shape(c, el(13, -21.4, 2.6, 2.6), '#f1c27d', 1.3);
    shape(c, el(0, -32.5, 8, 7.6), '#f1c27d');
    shape(c, el(0, -43.6, 4.8, 3.8), '#9ca3af', 1.5);
    shape(c, c => { c.moveTo(-8.3, -33); c.quadraticCurveTo(-9, -41.6, 0, -41.6); c.quadraticCurveTo(9, -41.6, 8.3, -33); c.quadraticCurveTo(4, -37.6, 0, -37); c.quadraticCurveTo(-4, -37.6, -8.3, -33); c.closePath(); }, '#9ca3af', 1.5);
    shape(c, rr(-7, -41.4, 4.2, 2.6, 1), '#f472b6', 1); shape(c, rr(3, -41.8, 4.2, 2.6, 1), '#f472b6', 1);
    c.strokeStyle = OL; c.lineWidth = 1.1; c.beginPath(); c.arc(-3.2, -32.4, 2.5, 0, Math.PI * 2); c.moveTo(5.8, -32.4); c.arc(3.3, -32.4, 2.5, 0, Math.PI * 2); c.moveTo(-0.7, -32.6); c.lineTo(0.8, -32.6); c.stroke();
    c.lineWidth = 0.9; c.beginPath(); c.arc(-3.2, -31.8, 1.1, Math.PI * 1.15, Math.PI * 1.85); c.moveTo(4.4, -31.8); c.arc(3.3, -31.8, 1.1, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.beginPath(); c.arc(0.2, -28.8, 2.4, 0.3, Math.PI - 0.3); c.lineWidth = 1.1; c.stroke();
    shape(c, el(-6, -29.2, 1.8, 1.1), 'rgba(255,110,140,.5)', 0); shape(c, el(6.4, -29.2, 1.8, 1.1), 'rgba(255,110,140,.5)', 0);
  },
  hypetrain(c) {
    shape(c, el(12, -46, 5.4, 4.2), '#f5f3ff', 1.4); shape(c, el(5, -51.5, 4.4, 3.6), '#f5f3ff', 1.3); shape(c, el(-1.5, -55, 3.2, 2.7), '#f5f3ff', 1.2);
    shape(c, c => heartPath(c, 12, -46.4, 2.2), '#f472b6', 0);
    shape(c, rr(-27, -37, 18, 32, 2.4), '#7c3aed');
    shape(c, rr(-30.5, -41.5, 25, 5.6, 2.2), '#4c1d95', 1.6);
    shape(c, rr(-24, -33, 12, 9.5, 1.6), '#a5f3fc', 1.4);
    shape(c, rr(-11, -27, 34, 21, 8.5), '#8b5cf6');
    line(c, [-2, -26.6, -2, -6.4], '#ffcb3d', 1.8); line(c, [8, -26.6, 8, -6.4], '#ffcb3d', 1.8);
    txt(c, 'HYPE', -18.4, -17.5, 4.6, '#ffe14d');
    shape(c, el(1, -27.5, 4, 3), '#ffcb3d', 1.3);
    shape(c, poly(11, -26, 10, -38, 20, -38, 19, -26), '#4c1d95');
    shape(c, rr(8.4, -41.5, 13.2, 4.4, 1.6), '#ffcb3d', 1.4);
    shape(c, el(24, -16.5, 8.4, 10), '#e5e7eb');
    shape(c, el(22.4, -20, 2.2, 2.8), '#fff', 1.1); shape(c, el(27.2, -20, 2, 2.6), '#fff', 1.1);
    dot(c, 23, -19.6, 1.1, OL); dot(c, 27.6, -19.6, 1, OL);
    shape(c, c => { c.moveTo(19.6, -14.5); c.quadraticCurveTo(24.6, -8.6, 30, -14.8); c.quadraticCurveTo(24.6, -12.6, 19.6, -14.5); c.closePath(); }, '#5a1530', 1.2);
    shape(c, poly(26, -8.5, 35, -2.5, 21, -2.5), '#ff3348', 1.5);
    for (const wx of [-19, -5, 11]) { shape(c, el(wx, -6, 6.3, 6.3), '#2b2d3a'); shape(c, el(wx, -6, 2.7, 2.7), '#ffcb3d', 1.2); }
    line(c, [-19, -6, 11, -6], OL, 3.2); line(c, [-19, -6, 11, -6], '#c4b5fd', 1.6);
  },
  banhammer(c) {
    line(c, [8, -18, 22, -56], OL, 5.2); line(c, [8, -18, 22, -56], '#8a5a33', 3.2);
    c.save(); c.translate(23, -61); c.rotate(0.35);
    shape(c, rr(-14, -8, 28, 15, 3), '#6b7280');
    shape(c, rr(-16, -9.5, 4.4, 18, 1.6), '#4b5563', 1.6); shape(c, rr(11.6, -9.5, 4.4, 18, 1.6), '#4b5563', 1.6);
    txt(c, 'BAN', 0, 0.4, 9, '#ff3348');
    c.restore();
    shape(c, c => { c.moveTo(-16, -40); c.quadraticCurveTo(-21, -22, -15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.quadraticCurveTo(21, -22, 16, -40); c.quadraticCurveTo(0, -45, -16, -40); c.closePath(); }, '#16a34a');
    shape(c, el(0, -17, 9, 10), '#22c55e', 0);
    shape(c, c => { c.moveTo(-6, -35); c.lineTo(6, -35); c.lineTo(6, -29); c.quadraticCurveTo(0, -23, -6, -29); c.closePath(); }, '#fff', 1.3);
    line(c, [0, -33.6, 0, -26.4], '#16a34a', 1.5); line(c, [-2.3, -31.2, 2.3, -31.2], '#16a34a', 1.3);
    shape(c, el(-18.5, -25, 5.6, 11, 0.25), '#16a34a'); shape(c, el(-20.5, -14.5, 4.4, 4.4), '#e0a872', 1.5);
    shape(c, el(14.5, -29, 5.6, 9.5, -0.7), '#16a34a'); shape(c, el(10.4, -21.6, 4.8, 4.8), '#e0a872', 1.5);
    shape(c, el(0, -50, 10, 9.6), '#e0a872');
    shape(c, c => { c.moveTo(-10, -51.5); c.quadraticCurveTo(-10, -60.5, 0, -60.5); c.quadraticCurveTo(10, -60.5, 10, -51.5); c.quadraticCurveTo(5, -55.5, 0, -55.5); c.quadraticCurveTo(-5, -55.5, -10, -51.5); c.closePath(); }, '#3b2a1e', 1.5);
    line(c, [-6.8, -53.4, -1.8, -51.4], OL, 2); line(c, [7.4, -53.4, 2.4, -51.4], OL, 2);
    dot(c, -3.6, -49.4, 1.4, OL); dot(c, 4.2, -49.4, 1.4, OL);
    c.beginPath(); c.moveTo(-3.6, -43.4); c.quadraticCurveTo(0.3, -46, 4.2, -43.4); c.strokeStyle = OL; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(59,42,30,.35)'; for (let i = 0; i < 9; i++) c.fillRect(-6 + (i % 5) * 3, -45 + Math.floor(i / 5) * 2.2, 0.9, 0.9);
    c.beginPath(); c.arc(0, -51, 11.4, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 2; c.stroke();
    shape(c, rr(-13, -54, 4.6, 8, 2), '#1f2937', 1.4);
  },
  /* ---------- edificios de las facciones nuevas ---------- */
  s_tower(c) {
    shape(c, c => { c.moveTo(-18, -28); c.lineTo(18, -28); c.lineTo(19.5, -2); c.quadraticCurveTo(0, 5, -19.5, -2); c.closePath(); }, '#4c1d95');
    shape(c, el(0, -15, 9.5, 9.5), '#2b2d3a', 1.6); shape(c, el(0, -15, 4.4, 4.4), '#6d28d9', 1.3); dot(c, 0, -15, 1.5, '#c4b5fd');
    shape(c, el(-12.5, -6, 3, 3), '#2b2d3a', 1.2); shape(c, el(12.5, -6, 3, 3), '#2b2d3a', 1.2);
    c.beginPath(); c.moveTo(-19, -3); c.quadraticCurveTo(0, 3.6, 19, -3); c.strokeStyle = '#22e3ff'; c.lineWidth = 1.8; c.stroke();
    shape(c, el(0, -28, 18, 4.8), '#6d28d9');
    line(c, [-8, -28, -14, -36], OL, 3.4); line(c, [8, -28, 14, -36], OL, 3.4); line(c, [-8, -28, -14, -36], '#9ca3af', 1.6); line(c, [8, -28, 14, -36], '#9ca3af', 1.6);
    line(c, [0, -29, 0, -56], OL, 4.6); line(c, [0, -29, 0, -56], '#9ca3af', 2.6);
    c.beginPath(); c.arc(0, -70, 16, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 9.4; c.stroke(); c.strokeStyle = '#f5d0fe'; c.lineWidth = 6.2; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    line(c, [0, -54, 0, -62], OL, 2.4);
    shape(c, rr(-4.6, -78, 9.2, 16, 2), '#111827', 1.5); shape(c, rr(-3.4, -76.6, 6.8, 12.8, 1.2), '#a855f7', 0);
    shape(c, c => heartPath(c, 0, -70, 2.2), '#fff', 0); dot(c, 2.2, -75, 0.9, '#ff3348');
  },
  s_base(c) {
    shape(c, rr(-52, -9, 104, 11, 4), '#2b2d3a');
    shape(c, rr(-45, -62, 90, 55, 6), '#6d28d9');
    c.strokeStyle = '#7c3aed'; c.lineWidth = 1.2; c.beginPath(); for (let y = -54; y < -10; y += 8) { c.moveTo(-43, y); c.lineTo(43, y); } c.stroke();
    line(c, [-44, -14, 44, -14], '#ff3df0', 2); line(c, [-44, -58, 44, -58], '#22e3ff', 2);
    shape(c, c => { c.moveTo(-12, -7); c.lineTo(-12, -28); c.arc(0, -28, 12, Math.PI, 0); c.lineTo(12, -7); c.closePath(); }, '#1a1022', 1.8);
    shape(c, c => { c.moveTo(-8, -7); c.lineTo(-8, -27); c.arc(0, -27, 8, Math.PI, 0); c.lineTo(8, -7); c.closePath(); }, '#3b1d6e', 0);
    for (const wx of [-30, 30]) { shape(c, rr(wx - 9, -46, 18, 13, 2.4), '#111827', 1.5); shape(c, c => heartPath(c, wx, -39.6, 3), wx < 0 ? '#f472b6' : '#22e3ff', 0); }
    shape(c, rr(-6, -68, 12, 8, 1.6), '#2b2d3a', 1.4);
    shape(c, rr(-38, -106, 76, 40, 5), '#111827');
    const g = c.createLinearGradient(0, -102, 0, -70); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#22d3ee');
    shape(c, rr(-34, -102, 68, 32, 3), g, 1.4);
    shape(c, rr(-31, -99, 16, 7, 2), '#ff3348', 1.2); txt(c, 'LIVE', -23, -95.2, 5.6, '#fff');
    for (const [yy, w] of [[-88, 22], [-82, 30], [-76, 18]]) { shape(c, rr(6, yy - 2, w, 4.2, 2), 'rgba(255,255,255,.85)', 0); dot(c, 3, yy, 1.8, '#ffe14d'); }
    shape(c, c => heartPath(c, -22, -80, 6), '#f472b6', 1.4);
    shape(c, c => heartPath(c, -11, -86, 3.4), '#fde68a', 1.1);
  },
});

;
// Fans Of · Arte: los dibujos de Héroes (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  arpia(c) {
    for (const sx of [-1, 1]) {
      c.save(); c.scale(sx, 1);
      shape(c, c => { c.moveTo(6, -26); c.quadraticCurveTo(22, -40, 28, -30); c.quadraticCurveTo(24, -28, 26, -22); c.quadraticCurveTo(21, -22, 21, -16); c.quadraticCurveTo(15, -18, 7, -16); c.closePath(); }, '#9a6634');
      line(c, [12, -26, 22, -30], '#6b4423', 1.2); line(c, [12, -22, 20, -22], '#6b4423', 1.2);
      c.restore();
    }
    line(c, [-4, -8, -6, -1], OL, 3.4); line(c, [-4, -8, -6, -1], '#ffb04f', 1.8);
    line(c, [4, -8, 6, -1], OL, 3.4); line(c, [4, -8, 6, -1], '#ffb04f', 1.8);
    for (const [x, d] of [[-6, -1], [6, 1]]) { line(c, [x, -1, x - 3 * d, 1], OL, 1.6); line(c, [x, -1, x + 2 * d, 1.4], OL, 1.6); }
    shape(c, c => { c.moveTo(-8, -24); c.quadraticCurveTo(-10, -10, -5, -7); c.lineTo(5, -7); c.quadraticCurveTo(10, -10, 8, -24); c.quadraticCurveTo(0, -27, -8, -24); c.closePath(); }, '#b5793c');
    line(c, [-5, -15, 5, -15], '#8a5a2b', 1.2); line(c, [-5, -11, 5, -11], '#8a5a2b', 1.2);
    shape(c, c => { c.moveTo(-10, -30); c.quadraticCurveTo(-14, -48, 0, -47); c.quadraticCurveTo(14, -48, 10, -30); c.quadraticCurveTo(12, -22, 7, -24); c.quadraticCurveTo(0, -20, -7, -24); c.quadraticCurveTo(-12, -22, -10, -30); c.closePath(); }, '#4a2f6b');
    shape(c, el(0, -33, 7.4, 8), '#f4d2b0', 1.8);
    line(c, [-5.4, -37, -1.6, -35.2], OL, 1.6); line(c, [5.4, -37, 1.6, -35.2], OL, 1.6);
    shape(c, el(-3, -33.4, 1.6, 1.8), '#ffcb3d', 1); shape(c, el(3, -33.4, 1.6, 1.8), '#ffcb3d', 1);
    shape(c, poly(-1.8, -30.8, 1.8, -30.8, 0, -28), '#ffb04f', 1.1);
    shape(c, c => { c.moveTo(-9, -40); c.quadraticCurveTo(-4, -45, 0, -41); c.quadraticCurveTo(4, -46, 9, -40); c.quadraticCurveTo(5, -42, 0, -39); c.quadraticCurveTo(-5, -42, -9, -40); c.closePath(); }, '#4a2f6b', 0);
  },
  sp_rayo(c) { spBg(c, 'd'); for (const [x, y, r] of [[-7, -36, 6], [1, -38.5, 7], [8, -35.5, 5.4]]) shape(c, el(x, y, r, r * 0.75), '#cbd5e1', 1.6); shape(c, poly(2, -34, -7, -20, -1, -20, -5, -6, 9, -24, 2, -24, 6, -34), '#ffe14d', 1.8); },
  sp_ambrosia(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-11, -35); c.lineTo(11, -35); c.quadraticCurveTo(11, -22, 2, -20); c.lineTo(2, -13); c.lineTo(7, -10); c.lineTo(-7, -10); c.lineTo(-2, -13); c.lineTo(-2, -20); c.quadraticCurveTo(-11, -22, -11, -35); c.closePath(); }, '#ffcb3d', 2); shape(c, el(0, -34.6, 11, 2.6), '#fff1c9', 1.4); shape(c, el(0, -28, 3.2, 3.2), '#ff5fa8', 1.2); for (const [x, y] of [[-13, -40], [13, -42], [15, -24]]) { c.beginPath(); starPath(c, x, y, 3.2, 1.3, 4); c.fillStyle = '#fff6ea'; c.fill(); } },
  sp_nerfeo(c) { spBg(c, 'c'); shape(c, poly(-6, -40, 6, -40, 6, -24, 12, -24, 0, -10, -12, -24, -6, -24), '#63cfe0', 2); otxt(c, '-40%', 0, -31, 7.4, OL); },
  /* ---------- Héroes ---------- */
  epicchampion(c) {
    shape(c, c => { c.moveTo(-11, -38); c.lineTo(11, -38); c.lineTo(20, -3); c.quadraticCurveTo(0, 2, -20, -3); c.closePath(); }, '#2563eb');
    c.save(); c.translate(17, -27); c.rotate(0.32);
    shape(c, poly(-2.2, -2, -2.6, -34, 0, -40, 2.6, -34, 2.2, -2), '#eef2f7', 1.5);
    line(c, [0, -34, 0, -4], '#9ca3af', 1);
    shape(c, rr(-7.4, -3, 14.8, 3.8, 1.4), '#ffcb3d', 1.4);
    shape(c, rr(-1.7, 0.6, 3.4, 8, 1), '#7c2d12', 1.2); dot(c, 0, 10, 2.2, '#ffcb3d');
    c.restore();
    shape(c, c => { c.moveTo(-13, -38); c.quadraticCurveTo(-16, -18, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -18, 13, -38); c.quadraticCurveTo(0, -42, -13, -38); c.closePath(); }, '#facc15');
    line(c, [0, -38, 0, -19], '#ca8a04', 1.4);
    shape(c, c => starPath(c, 0, -29, 4.2, 1.9), '#fff7d6', 1);
    shape(c, rr(-13.4, -17, 26.8, 4.2, 1.2), '#7c2d12', 1.3); shape(c, rr(-2.6, -17.6, 5.2, 5.2, 1), '#ffcb3d', 1.1);
    shape(c, el(-13, -37, 7.2, 5, -0.2), '#eab308'); shape(c, el(13, -37, 7.2, 5, 0.2), '#eab308');
    shape(c, el(16.4, -24.6, 3.8, 3.8), '#f1c27d', 1.4);
    shape(c, el(-16.5, -21, 10, 11.4), '#2563eb');
    shape(c, el(-16.5, -21, 7, 8.2), '#facc15', 1.4);
    shape(c, c => starPath(c, -16.5, -21, 4.2, 1.9), '#2563eb', 1);
    shape(c, el(0, -50, 9.6, 9.4), '#f1c27d');
    dot(c, -3.2, -49.4, 1.5, OL); dot(c, 4, -49.4, 1.5, OL); dot(c, -2.8, -49.9, 0.5, '#fff'); dot(c, 4.4, -49.9, 0.5, '#fff');
    c.beginPath(); c.arc(0.6, -46, 3.2, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    shape(c, c => { c.moveTo(-10.4, -49); c.quadraticCurveTo(-10.8, -61.5, 0, -61.6); c.quadraticCurveTo(10.8, -61.5, 10.4, -49); c.lineTo(8, -49); c.lineTo(8, -53.6); c.lineTo(-8, -53.6); c.lineTo(-8, -49); c.closePath(); }, '#facc15', 1.6);
    line(c, [-8, -57.4, 8, -57.4], '#ca8a04', 1.2);
    shape(c, c => { c.moveTo(-3, -60.6); c.quadraticCurveTo(-5, -71, 9, -72); c.quadraticCurveTo(3, -68, 5.2, -61); c.closePath(); }, '#ef4444', 1.5);
  },
  cupidarcher(c) {
    shape(c, c => { c.moveTo(-4, -26); c.quadraticCurveTo(-18, -38, -23, -25); c.quadraticCurveTo(-17, -25, -15.5, -20); c.quadraticCurveTo(-10, -23, -4, -19.5); c.closePath(); }, '#fff', 1.6);
    line(c, [-16.5, -29, -12, -22.5], '#dbe3f0', 1); line(c, [-20, -26, -15, -22], '#dbe3f0', 1);
    shape(c, el(-4.2, -3.8, 2.7, 3.3, 0.25), '#fbcfe8', 1.4); shape(c, el(3.6, -3.4, 2.7, 3.3, -0.2), '#fbcfe8', 1.4);
    shape(c, el(0, -13.5, 8.6, 9), '#fbcfe8');
    shape(c, c => { c.moveTo(-8.4, -12); c.quadraticCurveTo(0, -8, 8.4, -12); c.quadraticCurveTo(7, -4.4, 0, -4.4); c.quadraticCurveTo(-7, -4.4, -8.4, -12); c.closePath(); }, '#fff', 1.4);
    c.beginPath(); c.arc(9, -18, 10, -1.1, 1.1); c.strokeStyle = OL; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2; c.stroke();
    line(c, [13.5, -26.9, 13.5, -9.1], '#fff', 0.9);
    line(c, [4, -18, 21, -18], OL, 2.6); line(c, [4, -18, 21, -18], '#fde68a', 1.3);
    shape(c, poly(4, -18, 1.5, -20.6, 1.5, -15.4), '#f472b6', 1);
    shape(c, c => { c.save(); c.translate(23.4, -18); c.rotate(-Math.PI / 2); heartPath(c, 0, 0, 2.6); c.restore(); }, '#ff3d7a', 1.2);
    shape(c, el(9.4, -17.2, 2.9, 2.9), '#fbcfe8', 1.3);
    shape(c, el(0, -28, 8, 7.6), '#fbcfe8');
    for (const [hx, hy] of [[-6.4, -32.6], [-2.4, -35.2], [2.6, -35.2], [6.4, -32.6]]) shape(c, el(hx, hy, 3, 2.8), '#fcd34d', 1.3);
    dot(c, -2.4, -27.6, 1.25, OL); dot(c, 3.2, -27.6, 1.25, OL); dot(c, -2.1, -28.1, 0.45, '#fff'); dot(c, 3.5, -28.1, 0.45, '#fff');
    c.beginPath(); c.arc(0.4, -25.4, 1.8, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, el(-5.4, -25.2, 1.8, 1.1), 'rgba(255,90,140,.55)', 0); shape(c, el(6, -25.2, 1.8, 1.1), 'rgba(255,90,140,.55)', 0);
    c.beginPath(); c.ellipse(0, -39.6, 6.4, 1.9, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.6; c.stroke();
  },
  hoplite(c) {
    line(c, [11, -2, 13.5, -47], OL, 3.4); line(c, [11, -2, 13.5, -47], '#8a5a33', 1.7);
    shape(c, poly(11.8, -45.5, 13.6, -54, 15.4, -45.8), '#e5e7eb', 1.3);
    shape(c, c => { c.moveTo(-7, -21); c.lineTo(7, -21); c.lineTo(9, -3); c.lineTo(5, -5); c.lineTo(2, -3); c.lineTo(-1, -5); c.lineTo(-4, -3); c.lineTo(-9, -3); c.closePath(); }, '#dc2626');
    shape(c, rr(-7.6, -21.5, 15.2, 9.5, 2.4), '#d97706', 1.4);
    shape(c, el(11.8, -18.6, 2.7, 2.7), '#e0a872', 1.3);
    shape(c, el(0.5, -27, 7, 6.6), '#e0a872');
    dot(c, 4, -27.4, 1.15, OL);
    shape(c, c => { c.moveTo(-7.4, -24.5); c.quadraticCurveTo(-8, -35.4, 0.5, -35.4); c.quadraticCurveTo(7.8, -35.4, 8, -29.5); c.lineTo(1.8, -29.5); c.lineTo(1.8, -24); c.lineTo(-2, -21.6); c.lineTo(-7.4, -21.6); c.closePath(); }, '#d97706', 1.5);
    line(c, [-6, -30, 1, -30], '#fbbf24', 1);
    shape(c, c => { c.moveTo(-8.6, -31); c.quadraticCurveTo(-7, -40.6, 5, -38.6); c.quadraticCurveTo(0, -36, -1.4, -33.6); c.closePath(); }, '#dc2626', 1.4);
    shape(c, el(-5.6, -13, 8.6, 9.6), '#b45309');
    shape(c, el(-5.6, -13, 6.3, 7.2), '#f59e0b', 1.2);
    shape(c, c => starPath(c, -5.6, -13, 3.4, 1.5), '#b45309', 0.9);
  },
  shieldmaiden(c) {
    shape(c, el(-8.4, -24, 2.6, 7.4, 0.25), '#fcd34d', 1.4);
    shape(c, c => { c.moveTo(-9, -30); c.lineTo(9, -30); c.lineTo(12, -3); c.quadraticCurveTo(0, 0, -12, -3); c.closePath(); }, '#3b82f6');
    shape(c, rr(-9.4, -30.5, 18.8, 13, 3.4), '#9ca3af', 1.4);
    c.strokeStyle = '#6b7280'; c.lineWidth = 0.8; c.beginPath(); for (let yy = -28; yy < -19; yy += 2.6) for (let xx = -7.5; xx < 8; xx += 2.6) { c.moveTo(xx + 1.1, yy); c.arc(xx, yy, 1.1, 0, Math.PI); } c.stroke();
    shape(c, rr(-10, -18.5, 20, 3.4, 1.2), '#7c2d12', 1.2); dot(c, 0, -16.8, 1.3, '#ffcb3d');
    shape(c, el(-11, -21, 3.4, 7, 0.3), '#9ca3af'); shape(c, el(-12, -14.4, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(0, -37, 8.4, 8), '#f1c27d');
    shape(c, c => { c.moveTo(-8.6, -37); c.quadraticCurveTo(-10, -30, -6, -27); c.quadraticCurveTo(-5.6, -32, -6.2, -35); c.closePath(); }, '#fcd34d', 1.3);
    shape(c, el(7.6, -28.6, 2.4, 5, -0.15), '#fcd34d', 1.3); line(c, [6.4, -31, 8.8, -30], '#e0a92a', 0.9); line(c, [6.4, -28, 8.8, -27], '#e0a92a', 0.9);
    dot(c, -2.6, -36.4, 1.3, OL); dot(c, 3.6, -36.4, 1.3, OL);
    line(c, [-4.6, -39, -1, -38.2], OL, 1.2); line(c, [5.6, -39, 2, -38.2], OL, 1.2);
    c.beginPath(); c.moveTo(-1.6, -32.4); c.lineTo(3, -32.6); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-9, -38); c.quadraticCurveTo(-9.4, -47, 0, -47.2); c.quadraticCurveTo(9.4, -47, 9, -38); c.closePath(); }, '#9ca3af', 1.6);
    line(c, [0, -47, 0, -38.6], '#6b7280', 1.2);
    shape(c, c => { c.moveTo(-8.6, -42); c.quadraticCurveTo(-16, -45, -18, -52); c.quadraticCurveTo(-13, -49, -11, -50); c.quadraticCurveTo(-12, -46, -7.6, -44.6); c.closePath(); }, '#fff', 1.4);
    shape(c, c => { c.moveTo(8.6, -42); c.quadraticCurveTo(16, -45, 18, -52); c.quadraticCurveTo(13, -49, 11, -50); c.quadraticCurveTo(12, -46, 7.6, -44.6); c.closePath(); }, '#fff', 1.4);
    shape(c, el(9.5, -18, 11, 12), '#a16207');
    c.save(); c.beginPath(); c.ellipse(9.5, -18, 11, 12, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = '#7c4a12'; c.lineWidth = 1.1; c.beginPath(); for (const xx of [3, 7.5, 12, 16.5]) { c.moveTo(xx, -31); c.lineTo(xx, -5); } c.stroke(); c.restore();
    c.beginPath(); c.ellipse(9.5, -18, 9.6, 10.6, 0, 0, Math.PI * 2); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.stroke();
    shape(c, el(9.5, -18, 3.4, 3.6), '#d1d5db', 1.3);
    shape(c, el(-2.4, -18.6, 2.8, 2.8), '#f1c27d', 1.3);
  },
  thundergod(c) {
    const cl = [[-11, -6, 8, 5], [0, -5, 10, 6], [11, -6, 8, 5], [-5, -10, 7, 5.4], [6, -10.5, 7, 5.4]];
    for (const [x, y, rx, ry] of cl) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 4.4; c.stroke(); }
    for (const [x, y, rx, ry] of cl) shape(c, el(x, y, rx, ry), '#eef2f7', 0);
    for (const [x, y, rx] of [[-4, -11, 4], [7, -11.6, 3.6]]) shape(c, el(x, y, rx, 2), '#fff', 0);
    shape(c, c => { c.moveTo(-10, -35); c.lineTo(10, -35); c.lineTo(12, -11); c.quadraticCurveTo(0, -8, -12, -11); c.closePath(); }, '#f5f5f4');
    shape(c, poly(-10, -34, -4.6, -35, 10.6, -13, 5.4, -11.2), '#2563eb', 1.2);
    shape(c, el(-12.5, -24, 4, 7.6, 0.2), '#f1c27d'); shape(c, el(-13.2, -16.6, 3, 3), '#f1c27d', 1.3);
    shape(c, el(13, -37, 3.8, 7.4, -0.5), '#f1c27d');
    shape(c, poly(13.5, -63, 21, -63, 17, -55, 22.5, -55, 11.5, -40, 15, -50.6, 10, -50.6), '#ffe14d', 1.4);
    shape(c, el(16, -45, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(0, -42, 8, 7.6), '#f1c27d');
    shape(c, c => { c.moveTo(-8.2, -43); c.quadraticCurveTo(-9, -51.5, 0, -51.4); c.quadraticCurveTo(9, -51.5, 8.2, -43); c.quadraticCurveTo(5, -47, 0, -47); c.quadraticCurveTo(-5, -47, -8.2, -43); c.closePath(); }, '#e5e7eb', 1.5);
    shape(c, c => { c.moveTo(-8, -41); c.quadraticCurveTo(-9.5, -29, 0, -26); c.quadraticCurveTo(9.5, -29, 8, -41); c.quadraticCurveTo(4.5, -37.2, 0.5, -38.4); c.quadraticCurveTo(-4, -37.2, -8, -41); c.closePath(); }, '#f5f5f4', 1.5);
    line(c, [-3, -35, -1, -31], '#d1d5db', 1); line(c, [3, -35, 2, -31], '#d1d5db', 1);
    line(c, [-5.4, -45, -1.4, -43.6], OL, 1.8); line(c, [6, -45, 2, -43.6], OL, 1.8);
    dot(c, -2.8, -42, 1.3, '#22e3ff'); dot(c, 3.6, -42, 1.3, '#22e3ff');
    shape(c, el(0.4, -39.6, 2.6, 1.4), '#f5f5f4', 1);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.17); shape(c, el(Math.cos(a) * 8.4, -44 + Math.sin(a) * 6.4, 2, 1, a + Math.PI / 2), '#ffcb3d', 0.9); }
  },
  medusa(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(11, -3); c.quadraticCurveTo(0, 0, -11, -3); c.closePath(); }, '#a855f7');
    shape(c, poly(-8, -25, -3, -26, 9, -6, 4, -4), '#ffcb3d', 1.1);
    shape(c, el(-10, -17, 3, 6.5, 0.25), '#86efac'); shape(c, el(-11, -11.4, 2.5, 2.5), '#86efac', 1.3);
    const snakes = [[-6, -38, -13, -44, -10, -50], [-2, -40, -5, -48, 0, -51], [2.5, -40, 4, -48, 9, -50], [6, -37, 12, -42, 13, -48], [-7.4, -33, -14, -35, -16, -40]];
    for (const [x0, y0, x1, y1, x2, y2] of snakes) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = OL; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#16a34a'; c.lineWidth = 2.4; c.stroke(); shape(c, el(x2, y2, 2.6, 2), '#22c55e', 1.3); dot(c, x2 + 0.8, y2 - 0.6, 0.6, '#ffe14d'); }
    shape(c, el(0, -33, 7.8, 7.4), '#86efac');
    shape(c, rr(-6.8, -35.6, 6.2, 3.8, 1.4), '#111827', 1.1); shape(c, rr(1.2, -35.6, 6.2, 3.8, 1.4), '#111827', 1.1); line(c, [-0.6, -34.6, 1.2, -34.6], OL, 1);
    line(c, [-5.4, -35, -3, -35], '#a855f7', 0.9); line(c, [2.6, -35, 5, -35], '#a855f7', 0.9);
    shape(c, c => { c.moveTo(-2.2, -29.4); c.quadraticCurveTo(1, -27.6, 3.6, -29.8); c.quadraticCurveTo(1, -28.8, -2.2, -29.4); c.closePath(); }, '#be123c', 1);
    shape(c, el(10, -23, 3, 6, -0.6), '#86efac'); shape(c, el(12.6, -28, 2.6, 2.6), '#86efac', 1.3);
  },
  minotaur(c) {
    line(c, [12, -6, 21, -50], OL, 4.6); line(c, [12, -6, 21, -50], '#7c4a1e', 2.6);
    c.save(); c.translate(20.4, -46); c.rotate(0.2);
    shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(10, -13, 13.5, -2); c.quadraticCurveTo(10, 9, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(-10, -13, -13.5, -2); c.quadraticCurveTo(-10, 9, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    c.restore();
    shape(c, c => { c.moveTo(-15, -38); c.quadraticCurveTo(-20.5, -20, -15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.quadraticCurveTo(20.5, -20, 15, -38); c.quadraticCurveTo(0, -44, -15, -38); c.closePath(); }, '#92400e');
    shape(c, el(0, -27, 9, 8), '#b45309', 0);
    line(c, [-12, -38, 12, -10], OL, 4); line(c, [-12, -38, 12, -10], '#3b2a1e', 2.4);
    shape(c, rr(-12.5, -12.5, 25, 8, 2), '#3b2a1e', 1.5);
    shape(c, el(-17.5, -24, 6, 11, 0.2), '#92400e'); shape(c, el(-18.5, -13.4, 4.4, 4.4), '#7c2d12', 1.5);
    shape(c, el(15.5, -21, 5.6, 10, -0.3), '#92400e'); shape(c, el(13.8, -13.6, 4.6, 4.6), '#7c2d12', 1.5);
    shape(c, c => { c.moveTo(-7, -52); c.quadraticCurveTo(-17, -52, -19, -61); c.quadraticCurveTo(-13, -57, -8, -57.4); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, c => { c.moveTo(7, -52); c.quadraticCurveTo(17, -52, 19, -61); c.quadraticCurveTo(13, -57, 8, -57.4); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, el(-10, -49, 3.4, 2, -0.4), '#7c2d12', 1.3); shape(c, el(10, -49, 3.4, 2, 0.4), '#7c2d12', 1.3);
    shape(c, el(0, -47, 9.6, 9), '#7c2d12');
    shape(c, el(2.6, -41.4, 7.2, 5), '#d6a77a');
    dot(c, 0.4, -41.6, 1.1, OL); dot(c, 5, -41.6, 1.1, OL);
    c.beginPath(); c.arc(2.6, -38, 2.6, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.2; c.stroke();
    shape(c, el(-3.4, -49.6, 2.2, 2), '#fff', 1); shape(c, el(4, -49.6, 2.2, 2), '#fff', 1);
    dot(c, -2.8, -49.4, 1, '#dc2626'); dot(c, 4.6, -49.4, 1, '#dc2626');
    line(c, [-6, -52.4, -1.2, -51], OL, 1.8); line(c, [7, -52.4, 2.2, -51], OL, 1.8);
  },
  h_tower(c) {
    shape(c, rr(-19, -9, 38, 9, 2), '#d6d3cb');
    shape(c, rr(-16, -15, 32, 7, 2), '#e7e5df');
    shape(c, rr(-11, -74, 22, 60, 2), '#f5f3ee');
    c.strokeStyle = '#cfcac0'; c.lineWidth = 1.4; c.beginPath(); for (const xx of [-6, -1.5, 3, 7.5]) { c.moveTo(xx, -72); c.lineTo(xx, -16); } c.stroke();
    shape(c, rr(-11, -74, 22, 60, 2), null, 2.2);
    shape(c, rr(-17, -82, 34, 8, 3), '#f5f3ee');
    for (const sx of [-1, 1]) { shape(c, el(sx * 15, -76, 4.2, 4.2), '#f5f3ee', 1.6); c.beginPath(); c.arc(sx * 15, -76, 1.8, 0, Math.PI * 1.6); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); }
    shape(c, c => { c.moveTo(-14, -83); c.lineTo(14, -83); c.lineTo(10, -91); c.lineTo(-10, -91); c.closePath(); }, '#ffcb3d', 1.6);
    line(c, [-12, -87, 12, -87], '#ca8a04', 1.2);
    shape(c, c => { c.moveTo(-8, -91); c.quadraticCurveTo(-11, -98, -4, -104); c.quadraticCurveTo(-3, -98, 0, -97); c.quadraticCurveTo(0, -105, 5, -108); c.quadraticCurveTo(4, -100, 8, -97); c.quadraticCurveTo(11, -94, 8, -91); c.closePath(); }, '#ff9f1c', 1.6);
    shape(c, c => { c.moveTo(-4, -91); c.quadraticCurveTo(-5, -97, 0, -100); c.quadraticCurveTo(1, -96, 4, -94); c.quadraticCurveTo(5.4, -92, 4, -91); c.closePath(); }, '#ffe8a3', 0);
    shape(c, el(-12, -2, 6, 3), '#6aa83a', 1.2); shape(c, el(13, -2, 6.6, 3), '#6aa83a', 1.2);
  },
  h_base(c) {
    shape(c, rr(-58, -10, 116, 11, 2), '#cfcac0');
    shape(c, rr(-52, -17, 104, 8, 2), '#e7e5df');
    shape(c, rr(-44, -62, 88, 46, 2), '#b9b2a4');
    shape(c, c => { c.moveTo(-12, -17); c.lineTo(-12, -40); c.arc(0, -40, 12, Math.PI, 0); c.lineTo(12, -17); c.closePath(); }, '#2a1a10', 1.6);
    shape(c, c => { c.moveTo(-8, -17); c.lineTo(-8, -39); c.arc(0, -39, 8, Math.PI, 0); c.lineTo(8, -17); c.closePath(); }, '#ff9f1c', 0);
    shape(c, c => { c.moveTo(-5, -17); c.lineTo(-5, -34); c.arc(0, -34, 5, Math.PI, 0); c.lineTo(5, -17); c.closePath(); }, '#ffe8a3', 0);
    for (const cx of [-42, -26, 26, 42]) {
      shape(c, rr(cx - 5.5, -64, 11, 47, 1.5), '#f5f3ee');
      c.strokeStyle = '#cfcac0'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 2, -62); c.lineTo(cx - 2, -19); c.moveTo(cx + 2, -62); c.lineTo(cx + 2, -19); c.stroke();
      shape(c, rr(cx - 5.5, -64, 11, 47, 1.5), null, 1.8);
      shape(c, rr(cx - 7.5, -67, 15, 4, 1.4), '#f5f3ee', 1.5);
    }
    shape(c, rr(-54, -76, 108, 10, 2), '#f5f3ee');
    c.fillStyle = '#ffcb3d'; for (let x = -50; x < 50; x += 8) c.fillRect(x, -72.6, 4, 3);
    shape(c, poly(-58, -76, 0, -102, 58, -76), '#f5f3ee', 2.2);
    shape(c, poly(-44, -79, 0, -97, 44, -79), '#e7e5df', 0);
    shape(c, c => starPath(c, 0, -86, 7, 3), '#ffcb3d', 1.4);
    shape(c, el(0, -104, 5, 4), '#ffcb3d', 1.4);
    shape(c, poly(-4, -106, -13, -112, -8, -104), '#ffcb3d', 1.3); shape(c, poly(4, -106, 13, -112, 8, -104), '#ffcb3d', 1.3);
    shape(c, el(0, -110, 3.4, 3.4), '#ffcb3d', 1.3);
    for (const sx of [-1, 1]) { shape(c, el(sx * 54, -6, 6, 3), '#6aa83a', 1.2); }
  },
});

;
// Fans Of · Arte: los dibujos de Ciber (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  dron(c) {
    line(c, [-6, -20, -18, -30], OL, 3.4); line(c, [6, -20, 18, -30], OL, 3.4);
    line(c, [-6, -20, -18, -30], '#475569', 1.8); line(c, [6, -20, 18, -30], '#475569', 1.8);
    shape(c, el(-18, -31, 9, 2.4), 'rgba(200,230,255,.85)', 1.4); shape(c, el(18, -31, 9, 2.4), 'rgba(200,230,255,.85)', 1.4);
    dot(c, -18, -31, 1.6, OL); dot(c, 18, -31, 1.6, OL);
    shape(c, c => { c.moveTo(-12, -20); c.quadraticCurveTo(-12, -32, 0, -32); c.quadraticCurveTo(12, -32, 12, -20); c.quadraticCurveTo(12, -10, 0, -9); c.quadraticCurveTo(-12, -10, -12, -20); c.closePath(); }, '#334155');
    shape(c, c => { c.moveTo(-9, -22); c.quadraticCurveTo(0, -30, 9, -22); c.quadraticCurveTo(0, -25, -9, -22); c.closePath(); }, '#64748b', 0);
    shape(c, el(0, -18, 6, 5), '#0f172a', 1.6);
    shape(c, el(0, -18, 3.4, 3), '#ff3348', 0); dot(c, 1, -19, 1, '#ffd2d8');
    line(c, [-10, -12, -14, -5], OL, 2.4); line(c, [10, -12, 14, -5], OL, 2.4);
    line(c, [-14, -5, -11, -3], OL, 2); line(c, [14, -5, 11, -3], OL, 2);
    shape(c, poly(-4, -9, 4, -9, 0, -4), '#22e3ff', 1.2);
  },
  sp_orbital(c) { spBg(c, 'd'); c.globalAlpha = 0.8; shape(c, poly(-3, -30, 3, -30, 8, -6, -8, -6), '#7df3ff', 0); c.globalAlpha = 1; line(c, [0, -30, 0, -7], '#e0faff', 1.6); shape(c, el(0, -7, 10, 3), '#22e3ff', 1.4); shape(c, rr(-4, -40, 8, 9, 2), '#cbd5e1', 1.8); shape(c, rr(-15, -38, 9, 5, 1), '#2563eb', 1.4); shape(c, rr(6, -38, 9, 5, 1), '#2563eb', 1.4); line(c, [-6, -35.6, -4, -35.6], OL, 1.4); line(c, [4, -35.6, 6, -35.6], OL, 1.4); },
  sp_nanobots(c) { spBg(c, 'h'); shape(c, rr(-11, -33, 22, 22, 3), '#166534', 2); for (const y of [-29, -24, -19, -14]) { line(c, [-14, y, -11, y], OL, 1.6); line(c, [11, y, 14, y], OL, 1.6); } shape(c, rr(-6, -28, 12, 12, 2), '#4ade80', 1.4); c.save(); c.translate(3, -20); c.rotate(-0.8); shape(c, rr(-2, -3, 4, 16, 1.6), '#cbd5e1', 1.4); shape(c, c => { c.arc(0, -5, 5, Math.PI * 0.2, Math.PI * 1.8); c.lineTo(0, -5); c.closePath(); }, '#cbd5e1', 1.4); c.restore(); },
  sp_update(c) { spBg(c, 'c'); c.beginPath(); c.arc(0, -31, 7, -0.4, Math.PI * 1.4); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#22e3ff'; c.stroke(); shape(c, rr(-15, -19, 30, 8, 3), '#0f172a', 2); shape(c, rr(-13.6, -17.6, 12, 5.2, 2), '#22e3ff', 0); otxt(c, '1/47', 0, -8, 7, '#fff6ea'); },
  /* ---------- Ciberpunks ---------- */
  cybermarine(c) {
    shape(c, rr(-19, -46, 10, 26, 3), '#374151');
    dot(c, -14, -40, 1.6, '#ff3df0'); dot(c, -14, -34, 1.6, '#22e3ff');
    shape(c, rr(-14, -41, 28, 37, 7), '#4b5563');
    shape(c, rr(-10, -38, 20, 14, 4), '#6b7280', 1.4);
    line(c, [-8, -30, 8, -30], '#22e3ff', 1.6);
    shape(c, rr(-12, -9, 24, 5, 2), '#374151', 1.4);
    shape(c, el(-14, -38.5, 8.4, 6, -0.2), '#0e7490'); shape(c, el(14, -38.5, 8.4, 6, 0.2), '#0e7490');
    line(c, [-19, -38, -9, -40], '#22e3ff', 1.2); line(c, [19, -38, 9, -40], '#22e3ff', 1.2);
    shape(c, rr(0, -27, 28, 7, 2.4), '#1f2937');
    shape(c, rr(27, -25.8, 9, 3.6, 1.2), '#374151', 1.3);
    shape(c, rr(9, -21, 4.6, 7, 1.2), '#1f2937', 1.3);
    shape(c, rr(14, -31, 9, 4, 1.4), '#374151', 1.3); dot(c, 22, -29, 1.2, '#ff3df0');
    line(c, [3, -23.5, 24, -23.5], '#ff3df0', 1.2);
    shape(c, el(4, -22, 4.6, 4.6), '#4b5563', 1.4);
    shape(c, rr(-10, -61, 20, 19, 8), '#4b5563');
    shape(c, rr(-4, -55, 14.5, 6.4, 3.2), '#22e3ff', 1.4);
    line(c, [-1.5, -53.4, 7, -53.4], 'rgba(255,255,255,.85)', 1.2);
    line(c, [-7, -60, -9.5, -68], OL, 1.8); dot(c, -9.6, -68.6, 2, '#ff3df0');
  },
  drone(c) {
    line(c, [-12, -19, 12, -19], OL, 3); line(c, [-12, -19, 12, -19], '#9ca3af', 1.6);
    shape(c, el(-12.5, -21, 6.4, 1.8), 'rgba(205,225,245,.9)', 1.2); shape(c, el(12.5, -21, 6.4, 1.8), 'rgba(205,225,245,.9)', 1.2);
    shape(c, rr(-1, -11, 9, 2.6, 1), '#1f2937', 1.1);
    shape(c, el(0, -15, 7.4, 6.2), '#4b5563');
    shape(c, el(2.4, -15, 3.6, 3.6), '#111827', 1.2); dot(c, 3, -15, 1.9, '#22e3ff'); dot(c, 2.4, -15.8, 0.6, '#fff');
    line(c, [-3, -21, -4, -24], OL, 1.2); dot(c, -4, -24.3, 1.1, '#ff3df0');
  },
  nanobot(c) {
    line(c, [-6, -9, -9.5, -5.5], OL, 2); line(c, [6, -9, 9.5, -5.5], OL, 2);
    shape(c, el(0, -10, 7, 7), '#cbd5e1');
    shape(c, rr(-4.6, -14, 9.6, 6, 2), '#1f2937', 1.2);
    dot(c, 1.6, -11, 1.9, '#22e3ff'); dot(c, 1.2, -11.6, 0.6, '#fff');
    line(c, [-3, -5.5, 3, -5.5], '#ff3df0', 1.2);
    line(c, [0, -17, 1.4, -21], OL, 1.4); dot(c, 1.5, -21.6, 1.7, '#ff3df0');
  },
  cyberninja(c) {
    shape(c, c => { c.moveTo(-3, -27); c.quadraticCurveTo(-14, -29, -21, -23); c.quadraticCurveTo(-14, -23.4, -10, -21.4); c.quadraticCurveTo(-15, -18, -18, -13); c.quadraticCurveTo(-8, -17, -2, -23); c.closePath(); }, '#ff3df0', 1.5);
    c.save(); c.globalAlpha = 0.35; line(c, [9, -15, 27, -38], '#22e3ff', 6); c.restore();
    line(c, [9, -15, 27, -38], OL, 3.8); line(c, [9, -15, 27, -38], '#a5f3fc', 2); line(c, [10, -16.4, 26.4, -37.2], '#fff', 0.7);
    line(c, [5.6, -10.6, 9.6, -15.6], OL, 3.4); line(c, [5.6, -10.6, 9.6, -15.6], '#ff3df0', 1.6);
    shape(c, c => { c.moveTo(-7, -24); c.lineTo(7, -24); c.lineTo(9, -3); c.quadraticCurveTo(0, 0, -9, -3); c.closePath(); }, '#1f2937');
    line(c, [-7.6, -12, 7.6, -12], '#ff3df0', 1.6);
    line(c, [-1, -24, 4, -12], '#374151', 1.4);
    shape(c, el(-8.5, -16, 2.8, 6, 0.3), '#1f2937'); shape(c, el(7, -14, 2.8, 2.8), '#374151', 1.3);
    shape(c, el(0, -31, 7.6, 7.2), '#1f2937');
    shape(c, rr(-1, -34.2, 9.4, 3.8, 1.8), '#22e3ff', 1.2);
    line(c, [0.4, -33, 7, -33], '#fff', 0.8);
    shape(c, c => { c.moveTo(-7, -33); c.quadraticCurveTo(-13, -35, -15, -31); c.quadraticCurveTo(-12, -32, -7, -30.4); c.closePath(); }, '#ff3df0', 1.2);
  },
  techdroid(c) {
    line(c, [8, -21, 15.5, -25], OL, 2.8); line(c, [8, -21, 15.5, -25], '#9ca3af', 1.4);
    shape(c, c => { c.moveTo(14.5, -28.5); c.lineTo(18.5, -27.5); c.lineTo(17.4, -25.4); c.lineTo(19.6, -23.6); c.lineTo(17.4, -21.6); c.lineTo(15, -24); c.closePath(); }, '#d1d5db', 1.2);
    line(c, [-8, -19, -13, -15], OL, 2.8); line(c, [-8, -19, -13, -15], '#9ca3af', 1.4); shape(c, el(-13.6, -14.4, 2.2, 2.2), '#7be04a', 1.1);
    shape(c, rr(-10, -31, 20, 21, 8), '#eef2f7');
    shape(c, rr(-6, -27, 12, 9.6, 2), '#1f2937', 1.2);
    c.fillStyle = '#7be04a'; c.fillRect(-1.1, -25.6, 2.2, 7); c.fillRect(-3.5, -23.2, 7, 2.2);
    line(c, [-8, -12.5, 8, -12.5], '#22e3ff', 1.4);
    shape(c, c => { c.moveTo(-8.2, -31); c.quadraticCurveTo(-8.2, -40, 0, -40.4); c.quadraticCurveTo(8.2, -40, 8.2, -31); c.closePath(); }, '#22d3ee', 1.6);
    dot(c, 2.6, -34.6, 2.4, '#1f2937'); dot(c, 3.2, -35.2, 0.8, '#fff');
    shape(c, el(-3.6, -37, 2, 1, -0.5), 'rgba(255,255,255,.7)', 0);
  },
  hackerkid(c) {
    shape(c, c => { c.moveTo(-8, -22); c.quadraticCurveTo(-10, -10, -8.5, -3); c.quadraticCurveTo(0, 0, 8.5, -3); c.quadraticCurveTo(10, -10, 8, -22); c.quadraticCurveTo(0, -25, -8, -22); c.closePath(); }, '#374151');
    line(c, [-2, -21, -2.4, -15], '#9ca3af', 1); line(c, [2, -21, 2.4, -15], '#9ca3af', 1);
    shape(c, el(-9, -14, 2.6, 5.4, 0.25), '#374151');
    shape(c, poly(3, -12, 19, -12, 21, -9, 1, -9), '#9ca3af', 1.3);
    shape(c, poly(4.4, -12, 7, -26, 22, -26, 18.6, -12), '#1f2937', 1.4);
    shape(c, c => heartPath(c, 13.6, -19.2, 2.4), '#7be04a', 0.9);
    shape(c, el(5, -12.4, 2.5, 2.5), '#e0a872', 1.2);
    shape(c, el(0, -29, 9, 8.6), '#374151');
    shape(c, el(2, -28, 6, 5.8), '#e0a872', 1.3);
    shape(c, rr(-2.6, -31, 4.8, 3.2, 1), '#a3ff7a', 1); shape(c, rr(3.2, -31, 4.8, 3.2, 1), '#a3ff7a', 1);
    line(c, [2.2, -29.4, 3.2, -29.4], OL, 0.9);
    c.beginPath(); c.moveTo(0.6, -25.2); c.quadraticCurveTo(3, -24, 5, -25.8); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, c => { c.moveTo(-1.6, -33.4); c.quadraticCurveTo(2, -36, 6.4, -33.6); c.quadraticCurveTo(2, -34.4, -1.6, -33.4); c.closePath(); }, '#5b3a26', 0);
  },
  neonsniper(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(11, -3); c.lineTo(3, -5.5); c.lineTo(-11, -3); c.closePath(); }, '#312e81');
    line(c, [-10.6, -4, 10.6, -4], '#22e3ff', 1.2);
    shape(c, rr(-8, -23, 33, 4.6, 1.6), '#1f2937');
    line(c, [24, -21, 35, -21], OL, 2.8); line(c, [24, -21, 35, -21], '#4b5563', 1.4);
    shape(c, poly(-8, -23, -14, -20, -13, -15, -6, -18.6), '#1f2937', 1.4);
    shape(c, rr(5, -29, 12, 4, 1.6), '#374151', 1.3); shape(c, el(17, -27, 1.6, 2), '#ff3df0', 1);
    line(c, [-6, -21.6, 22, -21.6], '#ff3df0', 1);
    shape(c, el(-3, -19, 3, 3), '#c68642', 1.3); shape(c, el(11, -18.6, 2.8, 2.8), '#c68642', 1.3);
    shape(c, c => { c.moveTo(-8.2, -29); c.quadraticCurveTo(-9.4, -40, 0, -40.4); c.quadraticCurveTo(9.4, -40, 8.2, -29); c.closePath(); }, '#312e81');
    shape(c, el(1.5, -31, 6, 5.6), '#c68642', 1.3);
    shape(c, rr(0, -33.6, 9.4, 3.4, 1.6), '#ff3df0', 1.2); line(c, [1.4, -32.4, 7.6, -32.4], '#fff', 0.8);
    shape(c, c => { c.moveTo(-5, -36); c.quadraticCurveTo(2, -38, 6, -35); c.quadraticCurveTo(1, -35.4, -2, -33); c.closePath(); }, '#c084fc', 1);
  },
  siegemech(c) {
    shape(c, rr(-12.5, -17, 8.5, 15, 2), '#374151'); shape(c, rr(4, -17, 8.5, 15, 2), '#374151');
    shape(c, rr(-14.5, -21, 29, 6, 2), '#1f2937', 1.6);
    shape(c, rr(-24, -55, 13, 13, 2.4), '#4b5563');
    for (const [mx, my] of [[-20.5, -51.5], [-15, -51.5], [-20.5, -46], [-15, -46]]) dot(c, mx, my, 1.8, '#ff3348');
    shape(c, rr(-18, -45, 36, 26, 6), '#6b7280');
    c.save(); c.beginPath(); rrPath(c, -18, -25, 36, 6, 2); c.clip(); c.fillStyle = '#ffcb3d'; c.fillRect(-18, -25, 36, 6); c.fillStyle = '#1f2937'; for (let i = -20; i < 20; i += 6) { c.beginPath(); c.moveTo(i, -19); c.lineTo(i + 3, -25); c.lineTo(i + 6, -25); c.lineTo(i + 3, -19); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-18, -45, 36, 26, 6), null, 2.2);
    shape(c, rr(2, -41, 13, 10, 3), '#22e3ff', 1.5); shape(c, el(7, -35, 3, 3), '#1f2937', 0); line(c, [4, -39.4, 9, -39.4], 'rgba(255,255,255,.8)', 1);
    shape(c, el(-21, -30, 4.6, 8, 0.2), '#4b5563');
    shape(c, rr(-6, -58, 27, 10, 3.4), '#4b5563');
    shape(c, rr(20, -57, 15, 7.6, 2), '#374151', 1.5); shape(c, rr(33, -58.2, 4, 10, 1.4), '#1f2937', 1.3);
    line(c, [-3, -53, 18, -53], '#22e3ff', 1.2);
    line(c, [8, -58, 6, -66], OL, 1.6); dot(c, 5.8, -66.6, 1.8, '#ff3df0');
  },
  c_tower(c) {
    shape(c, c => { c.moveTo(-21, -2); c.lineTo(-16, -30); c.lineTo(16, -30); c.lineTo(21, -2); c.quadraticCurveTo(0, 5, -21, -2); c.closePath(); }, '#374151');
    c.strokeStyle = '#22e3ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, -6); c.lineTo(-10, -18); c.lineTo(-4, -22); c.moveTo(12, -6); c.lineTo(10, -16); c.lineTo(4, -20); c.stroke();
    dot(c, -4, -22, 1.6, '#22e3ff'); dot(c, 4, -20, 1.6, '#22e3ff');
    shape(c, rr(-7, -21, 14, 9, 2), '#1f2937', 1.4); dot(c, -2.4, -16.4, 1.2, '#ff3df0'); dot(c, 2.4, -16.4, 1.2, '#7be04a');
    shape(c, rr(-9, -46, 18, 17, 2), '#4b5563');
    line(c, [-9, -37, 9, -37], '#ff3df0', 1.4);
    shape(c, el(0, -46, 15, 4.6), '#1f2937', 1.6);
    shape(c, rr(-14, -64, 28, 18, 7), '#6b7280');
    shape(c, rr(10, -61, 22, 6.4, 2), '#374151', 1.5); shape(c, rr(30, -62, 4, 8.4, 1.2), '#1f2937', 1.3);
    line(c, [12, -57.8, 29, -57.8], '#22e3ff', 1.2);
    shape(c, el(-4, -55, 5.4, 5.4), '#111827', 1.4); dot(c, -3.4, -55, 2.8, '#22e3ff'); dot(c, -4.4, -56, 0.9, '#fff');
    line(c, [-8, -64, -10, -77], OL, 1.8); dot(c, -10.2, -77.6, 2.2, '#ff3df0');
  },
  c_base(c) {
    shape(c, rr(-60, -8, 120, 10, 3), '#1f2937');
    shape(c, c => { c.moveTo(-56, -6); c.lineTo(-56, -26); c.quadraticCurveTo(-54, -72, 0, -74); c.quadraticCurveTo(54, -72, 56, -26); c.lineTo(56, -6); c.closePath(); }, '#4b5563');
    c.save(); c.beginPath(); c.moveTo(-56, -6); c.lineTo(-56, -26); c.quadraticCurveTo(-54, -72, 0, -74); c.quadraticCurveTo(54, -72, 56, -26); c.lineTo(56, -6); c.closePath(); c.clip();
    c.strokeStyle = '#374151'; c.lineWidth = 1.4; c.beginPath(); for (let y = -66; y < -6; y += 10) { c.moveTo(-60, y); c.lineTo(60, y); } for (const xx of [-36, -18, 18, 36]) { c.moveTo(xx, -80); c.lineTo(xx, 0); } c.stroke();
    c.restore();
    c.beginPath(); c.moveTo(-50, -24); c.quadraticCurveTo(-48, -64, 0, -66); c.quadraticCurveTo(48, -64, 50, -24); c.strokeStyle = '#22e3ff'; c.lineWidth = 2; c.stroke();
    shape(c, rr(-17, -38, 34, 32, 3), '#1f2937', 2);
    c.save(); c.beginPath(); c.rect(-14, -35, 28, 26); c.clip(); c.fillStyle = '#ffcb3d'; c.fillRect(-14, -35, 28, 26); c.fillStyle = '#1f2937'; for (let i = -40; i < 20; i += 8) { c.beginPath(); c.moveTo(i, -9); c.lineTo(i + 14, -35); c.lineTo(i + 18, -35); c.lineTo(i + 4, -9); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-14, -35, 28, 26, 2), null, 1.6);
    shape(c, rr(-36, -58, 72, 12, 3), '#111827', 1.6);
    txt(c, 'BÚNKER', 0, -51.6, 8, '#ff3df0');
    for (const wx of [-40, 40]) { shape(c, rr(wx - 6, -36, 12, 8, 2), '#111827', 1.4); line(c, [wx - 4, -32, wx + 4, -32], '#22e3ff', 1.6); }
    line(c, [-20, -72, -22, -104], OL, 2.4); line(c, [-20, -72, -22, -104], '#9ca3af', 1.2); dot(c, -22, -105, 2.6, '#ff3df0');
    line(c, [18, -73, 22, -84], OL, 2.6);
    shape(c, c => { c.moveTo(10, -92); c.quadraticCurveTo(22, -78, 36, -86); c.quadraticCurveTo(26, -90, 10, -92); c.closePath(); }, '#d1d5db', 1.6);
    line(c, [22, -86, 28, -94], OL, 1.4); dot(c, 28.4, -94.6, 1.6, '#22e3ff');
  },
});

;
// Fans Of · Arte: los dibujos de Memes (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  clickbait(c) {
    line(c, [-5, -10, -6, -1], OL, 3.4); line(c, [5, -10, 6, -1], OL, 3.4);
    line(c, [-14, -24, -19, -16], OL, 3.4); line(c, [14, -24, 19, -30], OL, 3.4);
    shape(c, rr(-16, -42, 32, 32, 3), '#fff6ea', 2.2);
    shape(c, rr(-13.4, -39.4, 26.8, 26.8, 1.6), '#ffe14d', 1.2);
    shape(c, el(-3, -27, 7.6, 8.2), '#f1c9a5', 1.6);
    shape(c, el(-5.6, -29, 2.2, 2.6), '#fff', 1); shape(c, el(-0.4, -29, 2.2, 2.6), '#fff', 1);
    dot(c, -5.6, -28.6, 1, OL); dot(c, -0.4, -28.6, 1, OL);
    shape(c, el(-3, -23.2, 2, 2.6), '#5a1530', 1.1);
    c.beginPath(); c.arc(-3, -27, 11, 0, Math.PI * 2); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#ff3348'; c.stroke();
    c.save(); c.translate(9, -19); c.rotate(-0.7);
    shape(c, poly(-1.6, 0, 1.6, 0, 1.6, -7, 4, -7, 0, -12, -4, -7, -1.6, -7), '#ff3348', 1.3);
    c.restore();
    txt(c, '!!!', 8, -35, 7, '#ff3348');
  },
  sp_gatos(c) { spBg(c, 'd'); for (const [x, y, s] of [[-6, -22, 1], [9, -34, 0.55], [-12, -37, 0.45]]) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, poly(-9, -4, -8, -14, -2, -8), '#ffb04f', 1.8); shape(c, poly(9, -4, 8, -14, 2, -8), '#ffb04f', 1.8); shape(c, el(0, 0, 11, 9), '#ffb04f', 2); line(c, [-6.4, -3.2, -2.4, -1.6], OL, 1.6); line(c, [6.4, -3.2, 2.4, -1.6], OL, 1.6); dot(c, -4, 0.6, 1.4, OL); dot(c, 4, 0.6, 1.4, OL); shape(c, poly(-1.4, 3, 1.4, 3, 0, 4.6), '#ff7aa8', 0.8); c.restore(); } },
  sp_likes(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(0, -11); c.bezierCurveTo(-18, -22, -14, -40, 0, -32); c.bezierCurveTo(14, -40, 18, -22, 0, -11); c.closePath(); }, '#ff5fa8', 2.2); shape(c, el(-6, -29, 3, 2, -0.6), 'rgba(255,255,255,.6)', 0); otxt(c, '+999', 0, -6, 7.2, '#fff6ea'); },
  sp_confusion(c) { spBg(c, 'c'); c.beginPath(); for (let a = 0; a < 5.4 * Math.PI; a += 0.2) { const q = 0.85 * a; c.lineTo(Math.cos(a) * q, -22 + Math.sin(a) * q); } c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#ff3df0'; c.stroke(); otxt(c, '?', -13, -36, 11, '#fff6ea'); otxt(c, '?', 14, -10, 9, '#fff6ea'); },
  /* ---------- Memes ---------- */
  memelord(c) {
    shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(19, -3); c.quadraticCurveTo(0, 2, -19, -3); c.closePath(); }, '#16a34a');
    shape(c, c => { c.moveTo(-12, -36); c.quadraticCurveTo(-15, -16, -13.5, -3); c.quadraticCurveTo(0, 0, 13.5, -3); c.quadraticCurveTo(15, -16, 12, -36); c.quadraticCurveTo(0, -39, -12, -36); c.closePath(); }, '#7c3aed');
    line(c, [0, -36, 0, -3], '#ffcb3d', 1.8);
    for (const yy of [-28, -20, -12]) dot(c, 0, yy, 1.5, '#ffe14d');
    shape(c, el(-6, -26, 3.6, 3.6), '#ffe14d', 1.2); dot(c, -7.2, -26.8, 0.6, OL); dot(c, -4.8, -26.8, 0.6, OL); c.beginPath(); c.arc(-6, -25.8, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 0.8; c.stroke();
    shape(c, el(-14.5, -23, 4, 8, 0.25), '#7c3aed'); shape(c, el(-15.6, -15.6, 3.2, 3.2), '#f1c27d', 1.4);
    shape(c, el(13.5, -33, 4, 8, -0.6), '#7c3aed');
    c.save(); c.translate(19, -45); c.rotate(0.25);
    shape(c, rr(-5.4, -7.4, 10.8, 14.8, 1.8), '#fff', 1.4); shape(c, rr(-3.8, -5.8, 7.6, 11.6, 1.2), '#22c55e', 1);
    txt(c, '?', 0, 0.4, 8, '#fff');
    c.restore();
    shape(c, el(16.6, -39, 3.2, 3.2), '#f1c27d', 1.4);
    shape(c, el(0, -44, 9.2, 8.8), '#f1c27d');
    c.fillStyle = OL; c.fillRect(-8.4, -47.8, 17.4, 1.4); c.fillRect(-7.4, -46.6, 6.4, 3.2); c.fillRect(1.4, -46.6, 6.4, 3.2); c.fillRect(-6.4, -43.4, 4.2, 1.2); c.fillRect(2.4, -43.4, 4.2, 1.2);
    c.fillStyle = '#fff'; c.fillRect(-6.4, -46, 1.2, 1.2); c.fillRect(2.4, -46, 1.2, 1.2);
    c.beginPath(); c.moveTo(-2.4, -39.4); c.quadraticCurveTo(1.4, -37.2, 4.8, -40); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, el(0, -51.4, 14, 3), '#27272a', 1.6);
    shape(c, c => { c.moveTo(-8.4, -52); c.quadraticCurveTo(-9, -62.5, -2, -61.6); c.lineTo(0, -59.4); c.lineTo(2, -61.6); c.quadraticCurveTo(9, -62.5, 8.4, -52); c.closePath(); }, '#27272a', 1.6);
    shape(c, rr(-8.4, -55.4, 16.8, 3, 1), '#ffcb3d', 1);
  },
  suchdog(c) {
    c.beginPath(); c.arc(-9.5, -18.5, 4.6, 0.6, Math.PI * 1.85); c.strokeStyle = OL; c.lineWidth = 5.6; c.stroke(); c.strokeStyle = '#e8a04a'; c.lineWidth = 3.4; c.stroke();
    dot(c, -6, -22.8, 1.7, '#fff7ea');
    shape(c, el(0, -11, 10, 8.6), '#e8a04a');
    shape(c, el(3.4, -9.6, 5.6, 6.4), '#fff7ea', 0);
    shape(c, el(3.5, -24, 9, 8), '#e8a04a');
    shape(c, poly(-2.6, -28.6, -2, -37, 3.6, -30.6), '#e8a04a', 1.6); shape(c, poly(5.4, -30.8, 10, -37.2, 11.4, -27.6), '#e8a04a', 1.6);
    shape(c, poly(-1.6, -30, -1.4, -34.4, 1.6, -30.8), '#fff7ea', 0); shape(c, poly(7, -31, 9.6, -34.6, 10.2, -29.4), '#fff7ea', 0);
    shape(c, el(7.4, -20.4, 6, 4.2), '#fff7ea', 0);
    shape(c, el(11.6, -21.6, 3.6, 2.6), '#fff7ea', 1.2); dot(c, 14.4, -22.4, 1.5, OL);
    shape(c, el(3, -25.6, 2.4, 2), '#fff', 1); dot(c, 4.3, -25.6, 1, OL);
    shape(c, el(8.6, -25.6, 2.2, 1.9), '#fff', 1); dot(c, 9.8, -25.6, 0.9, OL);
    dot(c, 2.4, -28.6, 1.1, '#fff7ea'); dot(c, 8.4, -28.6, 1, '#fff7ea');
    c.beginPath(); c.moveTo(9.6, -19.4); c.quadraticCurveTo(11.6, -17.6, 13.6, -19.4); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
  },
  gifblaster(c) {
    shape(c, rr(-7, -19, 14, 16, 3.4), '#f97316');
    shape(c, el(-8.6, -12, 2.6, 5, 0.25), '#f97316');
    shape(c, rr(3, -17, 19, 6.4, 2.6), '#8b5cf6'); shape(c, rr(6, -12, 3.6, 5, 1), '#6d28d9', 1.2);
    shape(c, el(22.4, -13.8, 2.6, 3.6), '#ffe14d', 1.3); line(c, [8, -15.6, 18, -15.6], '#c4b5fd', 1);
    shape(c, el(5, -13, 2.6, 2.6), '#e5e7eb', 1.2);
    shape(c, rr(-3, -21.6, 6, 3.4, 1), '#9ca3af', 1.2);
    shape(c, rr(-14.5, -36, 7, 12, 2), '#d1d5db', 1.5);
    shape(c, rr(-11.5, -39, 23, 19, 3.4), '#e5e7eb');
    shape(c, rr(-8.6, -36.4, 17, 13.6, 2.8), '#1e3a8a', 1.4);
    c.fillStyle = '#7be04a'; c.fillRect(-5, -33.4, 2.2, 3); c.fillRect(2.6, -33.4, 2.2, 3);
    c.beginPath(); c.arc(-0.2, -28.6, 3.4, 0.15, Math.PI - 0.15); c.closePath(); c.fill();
    dot(c, 7, -21.8, 0.9, '#ff3348');
    line(c, [-3, -39, -7, -46], OL, 1.6); line(c, [3, -39, 7, -46], OL, 1.6); dot(c, -7.2, -46.6, 1.6, '#ff3df0'); dot(c, 7.2, -46.6, 1.6, '#22e3ff');
  },
  synthcat(c) {
    c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(-17, -6, -15, -20); c.strokeStyle = OL; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 3; c.stroke();
    shape(c, el(0, -12, 8.6, 9), '#f59e0b');
    line(c, [-6, -16, -3, -14], '#d97706', 1.4); line(c, [-7, -11, -4, -10], '#d97706', 1.4);
    shape(c, el(0, -26.5, 9, 8), '#f59e0b');
    shape(c, poly(-8, -29, -7, -38, -2, -32.5), '#f59e0b', 1.6); shape(c, poly(2, -32.5, 7, -38, 8, -29), '#f59e0b', 1.6);
    shape(c, poly(-6.6, -30.6, -6.2, -35.4, -3.6, -32.6), '#f9a8d4', 0); shape(c, poly(3.6, -32.6, 6.2, -35.4, 6.6, -30.6), '#f9a8d4', 0);
    line(c, [-2, -33, -1, -30.6], '#d97706', 1.2); line(c, [2, -33, 1, -30.6], '#d97706', 1.2);
    shape(c, poly(-7.6, -29.6, 8, -29.6, 6.6, -25.6, 1.2, -25.6, 0, -27, -1.2, -25.6, -6.2, -25.6), '#111827', 1.1);
    line(c, [-6.4, -28.6, -1.6, -28.6], '#ff3df0', 0.9); line(c, [1.6, -28.6, 6.4, -28.6], '#22e3ff', 0.9);
    shape(c, poly(-0.9, -24.6, 0.9, -24.6, 0, -23.6), '#f472b6', 0);
    c.beginPath(); c.moveTo(-2, -22.4); c.quadraticCurveTo(-1, -21.4, 0, -22.4); c.quadraticCurveTo(1, -21.4, 2, -22.4); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    line(c, [-5, -23.6, -11, -24.6], OL, 0.6); line(c, [-5, -22.8, -11, -22], OL, 0.6); line(c, [5, -23.6, 11, -24.6], OL, 0.6); line(c, [5, -22.8, 11, -22], OL, 0.6);
    c.save(); c.translate(3, -13); c.rotate(-0.35);
    shape(c, rr(-14, -4.5, 26, 9, 3), '#ec4899');
    shape(c, rr(-10, -2.6, 15, 5, 1), '#fff', 1); c.fillStyle = OL; for (let i = 1; i < 6; i++) c.fillRect(-10 + i * 2.5, -2.6, 0.7, 3);
    shape(c, rr(12, -2.4, 12, 4.4, 1.6), '#ec4899', 1.4); dot(c, 22.4, -0.2, 1.4, '#22e3ff');
    dot(c, -12, 0, 1.3, '#22e3ff');
    c.restore();
    shape(c, el(-3.4, -15.4, 2.6, 2.4), '#f59e0b', 1.2); shape(c, el(4, -18, 2.6, 2.4), '#f59e0b', 1.2);
  },
  trollbot(c) {
    shape(c, rr(-14, -33, 28, 29, 6.4), '#6b7280');
    shape(c, rr(-8, -27, 16, 12, 3), '#4b5563', 1.4);
    dot(c, -4, -21, 1.8, '#ff3348'); dot(c, 0.4, -21, 1.8, '#ffe14d'); dot(c, 4.8, -21, 1.8, '#7be04a');
    shape(c, el(-15.4, -19, 4.4, 8, 0.4), '#6b7280'); shape(c, el(-12, -13.2, 3.4, 3.4), '#9ca3af', 1.3);
    shape(c, rr(12, -27, 12, 5.4, 2.4), '#6b7280'); shape(c, rr(22.6, -26.4, 5, 2.4, 1.2), '#9ca3af', 1.1);
    shape(c, rr(-12.5, -51, 25, 19, 5), '#9ca3af');
    shape(c, rr(-9.6, -48, 19.2, 13, 3), '#111827', 1.3);
    c.beginPath(); c.moveTo(-7.6, -42.4); c.quadraticCurveTo(0, -33.4, 7.6, -42.4); c.quadraticCurveTo(0, -39.4, -7.6, -42.4); c.closePath(); c.fillStyle = '#e5e7eb'; c.fill();
    c.strokeStyle = '#111827'; c.lineWidth = 0.7; c.beginPath(); for (let xx = -5; xx <= 5; xx += 2.5) { c.moveTo(xx, -42); c.lineTo(xx, -38); } c.stroke();
    c.beginPath(); c.arc(-4, -44, 2, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(6, -44); c.arc(4, -44, 2, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#7be04a'; c.lineWidth = 1.4; c.stroke();
    line(c, [8, -51, 10, -59], OL, 1.6);
    shape(c, rr(10, -61.5, 12, 6.4, 1), '#ff3348', 1.2); txt(c, 'LOL', 16, -58.2, 4.6, '#fff');
  },
  stonks(c) {
    line(c, [12, -14, 15.5, -42], OL, 3.4); line(c, [12, -14, 15.5, -42], '#8a5a33', 1.8);
    shape(c, rr(6, -55, 22, 15, 2), '#fff', 1.5);
    c.strokeStyle = '#d1d5db'; c.lineWidth = 0.6; c.beginPath(); for (let xx = 10; xx < 28; xx += 4) { c.moveTo(xx, -54); c.lineTo(xx, -41); } c.stroke();
    c.beginPath(); c.moveTo(8, -43); c.lineTo(13, -47); c.lineTo(16, -45); c.lineTo(24, -52); c.strokeStyle = '#16a34a'; c.lineWidth = 2; c.stroke();
    shape(c, poly(21, -53.4, 26, -54, 25.2, -49), '#16a34a', 0);
    shape(c, c => { c.moveTo(-10, -26); c.quadraticCurveTo(-12, -12, -10.5, -3); c.quadraticCurveTo(0, 0, 10.5, -3); c.quadraticCurveTo(12, -12, 10, -26); c.quadraticCurveTo(0, -28.5, -10, -26); c.closePath(); }, '#1e3a8a');
    shape(c, poly(-4, -26.6, 4, -26.6, 0, -18), '#fff', 1.2);
    shape(c, poly(-1.4, -25, 1.4, -25, 2, -13, 0, -10.6, -2, -13), '#dc2626', 1.1);
    shape(c, el(-11, -16, 3.4, 7, 0.2), '#1e3a8a'); shape(c, el(-11.6, -9.4, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(10.5, -18, 3.4, 6, -0.4), '#1e3a8a'); shape(c, el(12.4, -14, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(0, -35.5, 8.6, 9.6), '#f5d0b0');
    shape(c, el(-3.6, -40.6, 3, 2, -0.4), 'rgba(255,255,255,.7)', 0);
    shape(c, el(-8.8, -34, 1.6, 2.6), '#f5d0b0', 1.2);
    dot(c, 1.6, -35.6, 1.1, OL); dot(c, 6, -35.6, 1.1, OL);
    line(c, [-0.4, -38.6, 3, -38.2], OL, 1); line(c, [4.6, -38.2, 7.6, -38.6], OL, 1);
    shape(c, el(4.4, -32.4, 1.4, 1.2), '#e8b494', 0.8);
    line(c, [1.4, -29.6, 6.6, -29.8], OL, 1.1);
  },
  chonkcat(c) {
    shape(c, c => { c.moveTo(-24, -6); c.quadraticCurveTo(-34, -2, -30, 4); c.quadraticCurveTo(-10, 5, 8, 3); c.quadraticCurveTo(-12, 1, -22, -2); c.closePath(); }, '#ea8a2a', 1.8);
    shape(c, c => { c.moveTo(-24, -4); c.quadraticCurveTo(-29, -30, -11, -38); c.quadraticCurveTo(6, -44, 18, -36); c.quadraticCurveTo(28, -26, 24, -4); c.quadraticCurveTo(0, 2, -24, -4); c.closePath(); }, '#f59e0b');
    c.strokeStyle = '#d97706'; c.lineWidth = 2.4; for (const [sx, sy] of [[-20, -24], [-17, -32], [-21, -15]]) { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 5, sy + 1, sx + 7, sy - 2); c.stroke(); }
    shape(c, el(7, -13, 13, 10), '#fde7c0', 0);
    shape(c, el(4, -3, 5.4, 3.6), '#fde7c0', 1.5); shape(c, el(15.5, -3, 5.4, 3.6), '#fde7c0', 1.5);
    line(c, [3, -4.6, 3, -1.8], OL, 0.8); line(c, [5.4, -4.6, 5.4, -1.8], OL, 0.8); line(c, [14.5, -4.6, 14.5, -1.8], OL, 0.8); line(c, [17, -4.6, 17, -1.8], OL, 0.8);
    shape(c, poly(-5.4, -44, -4.4, -56, 2.6, -48.6), '#f59e0b', 1.8); shape(c, poly(10.4, -48.6, 17.4, -56, 18.2, -43.6), '#f59e0b', 1.8);
    shape(c, poly(-4, -46, -3.6, -52.4, 0.6, -48.4), '#f9a8d4', 0); shape(c, poly(12.2, -48.4, 16.4, -52.4, 16.6, -45.6), '#f9a8d4', 0);
    shape(c, el(6.5, -40, 13.5, 11), '#f59e0b');
    c.strokeStyle = '#d97706'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, -50); c.lineTo(4.5, -46); c.moveTo(6.5, -51); c.lineTo(6.5, -46.4); c.moveTo(9, -50); c.lineTo(8.5, -46); c.stroke();
    shape(c, el(1.6, -40.6, 3.2, 2.6), '#fff7d6', 1.1); shape(c, el(11.6, -40.6, 3.2, 2.6), '#fff7d6', 1.1);
    dot(c, 2.4, -40, 1.3, OL); dot(c, 12.4, -40, 1.3, OL);
    shape(c, c => { c.moveTo(-1.8, -41.6); c.lineTo(5, -42.6); c.lineTo(5, -44); c.lineTo(-1.8, -43.6); c.closePath(); }, '#f59e0b', 0);
    shape(c, c => { c.moveTo(8.2, -42.6); c.lineTo(15, -41.6); c.lineTo(15, -43.6); c.lineTo(8.2, -44); c.closePath(); }, '#f59e0b', 0);
    line(c, [-1.8, -42, 5, -42.8], OL, 1.3); line(c, [8.2, -42.8, 15, -42], OL, 1.3);
    shape(c, el(6.6, -34.6, 5, 3.4), '#fde7c0', 0);
    shape(c, poly(5.2, -36.8, 8, -36.8, 6.6, -35.2), '#f472b6', 0.9);
    c.beginPath(); c.moveTo(4.4, -33.6); c.quadraticCurveTo(5.5, -32.4, 6.6, -33.6); c.quadraticCurveTo(7.7, -32.4, 8.8, -33.6); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    line(c, [0, -35, -8, -36.4], OL, 0.7); line(c, [0, -34, -8, -33], OL, 0.7); line(c, [13, -35, 21, -36.4], OL, 0.7); line(c, [13, -34, 21, -33], OL, 0.7);
  },
  m_tower(c) {
    shape(c, rr(-20, -30, 40, 29, 4), '#e7dcc4');
    shape(c, rr(-15, -26, 30, 19, 3), '#1e3a8a', 1.4);
    dot(c, -5, -20, 1.6, '#ffe14d'); dot(c, 5, -20, 1.6, '#ffe14d'); c.beginPath(); c.arc(0, -16, 4.4, 0.2, Math.PI - 0.2); c.strokeStyle = '#ffe14d'; c.lineWidth = 1.6; c.stroke();
    dot(c, 15.5, -4.5, 1.2, '#7be04a');
    shape(c, rr(-16, -54, 32, 25, 4), '#c4b5fd');
    shape(c, rr(-12, -50.5, 24, 17.5, 3), '#111827', 1.4);
    txt(c, 'XD', 0, -41.6, 9, '#7be04a');
    shape(c, rr(-13, -74, 26, 21, 4), '#fda4af');
    shape(c, rr(-9.5, -71, 19, 15, 3), '#ffe14d', 1.4);
    c.beginPath(); c.arc(-3.6, -65.6, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(5.4, -65.6); c.arc(3.6, -65.6, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-5, -62.6); c.quadraticCurveTo(0, -56, 5, -62.6); c.closePath(); }, '#5a1530', 1);
    shape(c, el(-8, -64, 1.4, 2.2), '#60a5fa', 0.8); shape(c, el(8, -64, 1.4, 2.2), '#60a5fa', 0.8);
    shape(c, poly(-7, -74, 0, -90, 7, -74), '#22e3ff', 1.6);
    line(c, [-4, -79, 4, -78], '#ff3df0', 1.4); line(c, [-2, -84, 2.6, -83.4], '#ffe14d', 1.4);
    dot(c, 0, -90.6, 2.4, '#ff3df0');
  },
  m_base(c) {
    shape(c, rr(-54, -9, 108, 11, 4), '#9ca3af');
    shape(c, rr(-46, -70, 92, 63, 6), '#e7dcc4');
    shape(c, rr(-38, -62, 34, 5, 1.5), '#9ca3af', 1.3); shape(c, rr(-38, -54, 34, 5, 1.5), '#9ca3af', 1.3);
    line(c, [-34, -59.5, -10, -59.5], OL, 1.2);
    shape(c, el(30, -58, 5, 5), '#d1d5db', 1.5); dot(c, 30, -58, 2, '#7be04a');
    c.strokeStyle = '#b9ac90'; c.lineWidth = 1.4; c.beginPath(); for (let y = -44; y < -14; y += 5) { c.moveTo(20, y); c.lineTo(40, y); } c.stroke();
    shape(c, c => { c.moveTo(-14, -7); c.lineTo(-14, -30); c.arc(0, -30, 14, Math.PI, 0); c.lineTo(14, -7); c.closePath(); }, '#6d28d9', 1.8);
    shape(c, rr(-10, -24, 20, 17, 2), '#a78bfa', 1.2); dot(c, 6, -15, 1.4, '#ffe14d');
    shape(c, el(-30, -30, 8, 8), '#ffe14d', 1.6); dot(c, -32.6, -32, 1.2, OL); dot(c, -27.4, -32, 1.2, OL); c.beginPath(); c.arc(-30, -29, 4, 0.2, Math.PI - 0.2); c.closePath(); c.fillStyle = '#5a1530'; c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, c => { rrPath(c, -34, -110, 68, 30, 12); }, '#fff', 2);
    shape(c, poly(-6, -81, -12, -70, 4, -81), '#fff', 0); line(c, [-6, -81, -12, -70, 4, -81.4], OL, 2);
    txt(c, 'LOL', 0, -94, 18, '#7c3aed');
    shape(c, poly(36, -64, 36, -86, 50, -74, 43, -73, 47, -66, 44, -64.6, 40.4, -71.4), '#fff', 1.6);
  },
});

;
// Fans Of · Arte: los dibujos de Gamer (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  campero(c) {
    for (const [x, y, r, col] of [[-10, -12, 8, '#4d7c0f'], [10, -12, 8, '#4d7c0f'], [0, -10, 9, '#3f6212'], [-9, -24, 9, '#65a30d'], [9, -24, 9, '#4d7c0f'], [0, -32, 10, '#65a30d'], [-6, -38, 6, '#4d7c0f'], [7, -38, 6, '#3f6212']]) shape(c, el(x, y, r, r * 0.92), col, 1.8);
    for (const [x, y] of [[-12, -18], [12, -30], [-4, -42], [6, -16], [-2, -26]]) line(c, [x, y, x + 2, y - 4], '#a3e635', 1.3);
    shape(c, rr(-7, -30, 14, 5.6, 2.6), '#1f2937', 1.4);
    shape(c, el(-3.2, -27.4, 2, 1.6), '#fff', 0); shape(c, el(3.2, -27.4, 2, 1.6), '#fff', 0);
    dot(c, -2.6, -27.3, 1, OL); dot(c, 3.8, -27.3, 1, OL);
    line(c, [13, -18, 22, -24], OL, 3.4); line(c, [13, -18, 22, -24], '#9ca3af', 1.8);
    line(c, [19, -21, 21, -18], OL, 2);
  },
  sp_critico(c) { spBg(c, 'd'); c.beginPath(); starPath(c, 0, -24, 18, 8, 8); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = OL; c.stroke(); c.save(); c.translate(0, -24); c.rotate(0.75); shape(c, poly(-2, -15, 2, -15, 2.6, 6, 0, 9, -2.6, 6), '#e5e7eb', 1.6); shape(c, rr(-6, 5, 12, 3, 1.2), '#7b2cbf', 1.4); shape(c, rr(-1.6, 8, 3.2, 6, 1), '#5b3a1c', 1.2); c.restore(); otxt(c, 'CRIT', 0, -6, 7, '#e63946'); },
  sp_review(c) { spBg(c, 'c'); for (let i = 0; i < 5; i++) { c.beginPath(); starPath(c, -16 + i * 8, -26, 4.6, 2, 5); c.fillStyle = i ? '#3e2363' : '#ffe14d'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = OL; c.stroke(); } otxt(c, '1/10', 0, -10, 10, '#ff4b5c'); otxt(c, 'NO COMPRAR', 0, -40, 6.5, '#fff6ea'); },
  sp_energetica(c) { spBg(c, 'h'); shape(c, rr(-9, -38, 18, 29, 3), '#22c55e', 2.2); shape(c, rr(-9, -38, 18, 4, 1.6), '#cbd5e1', 1.4); shape(c, rr(-9, -13, 18, 4, 1.6), '#cbd5e1', 1.4); shape(c, poly(1, -32, -5, -22, -1, -22, -3, -14, 5, -25, 1, -25, 3, -32), '#ffe14d', 1.2); },
  sp_ping(c) { spBg(c, 'c'); for (const [r, a] of [[16, 1], [11, 1], [6, 1]]) { c.beginPath(); c.arc(0, -12, r, Math.PI * 1.22, Math.PI * 1.78); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#ff4b5c'; c.stroke(); } dot(c, 0, -12, 2.6, OL); dot(c, 0, -12, 1.6, '#ff4b5c'); otxt(c, '999', 0, -36, 9, '#fff6ea'); },
  /* ---------- v0.9.13: Comunidad Gamer ---------- */
  progamer(c) {
    c.save(); c.translate(18, -30); c.rotate(0.45);
    shape(c, rr(-3, -2, 6, 8, 1.4), '#1f2937', 1.3);
    shape(c, rr(-5, -30, 10, 28, 2), '#111827', 1.6);
    ['#ff3348', '#ffcb3d', '#7be04a', '#22e3ff', '#a855f7', '#ff3df0'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-3.4, -27.6 + i * 4.3, 2.6, 2.6); c.fillRect(0.6, -27.6 + i * 4.3, 2.6, 2.6); });
    c.restore();
    shape(c, c => { c.moveTo(-12, -33); c.quadraticCurveTo(-16, -17, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -17, 12, -33); c.quadraticCurveTo(0, -37, -12, -33); c.closePath(); }, '#111827');
    c.save(); c.beginPath(); c.moveTo(-12, -33); c.quadraticCurveTo(-16, -17, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -17, 12, -33); c.quadraticCurveTo(0, -37, -12, -33); c.closePath(); c.clip();
    c.fillStyle = '#22c55e'; c.beginPath(); c.moveTo(-16, -27); c.lineTo(16, -15); c.lineTo(16, -10); c.lineTo(-16, -22); c.closePath(); c.fill(); c.restore();
    txt(c, '1', 1, -27, 8, '#fff');
    shape(c, rr(-13, -9, 26, 4, 1.4), '#22c55e', 1.3);
    shape(c, rr(-12.6, -15.6, 5, 8, 1.4), '#a3e635', 1.2);
    shape(c, el(-13.6, -22, 4.4, 8, 0.25), '#111827'); shape(c, el(-14.6, -14.6, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(13.6, -25, 4.4, 7, -0.6), '#111827'); shape(c, el(16.4, -29.6, 3.4, 3.4), '#f1c27d', 1.3);
    shape(c, el(0, -43, 9, 8.6), '#f1c27d');
    shape(c, poly(-9, -45, -10, -52, -5, -49, -4, -55, 0, -50, 3, -56, 5, -50, 9, -53, 9, -45, 0, -49), '#7c3aed', 1.5);
    c.beginPath(); c.arc(0, -43, 10.4, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#22c55e'; c.lineWidth = 2.2; c.stroke();
    shape(c, rr(-12, -47, 5, 9, 2), '#1f2937', 1.4); shape(c, rr(7, -47, 5, 9, 2), '#1f2937', 1.4);
    c.beginPath(); c.moveTo(9, -40); c.quadraticCurveTo(8, -35, 3, -35.4); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); dot(c, 3, -35.4, 1.3, '#22c55e');
    dot(c, -3, -43.4, 1.4, OL); dot(c, 3.6, -43.4, 1.4, OL);
    line(c, [-5.6, -46, -1, -45.4], OL, 1.4); line(c, [6, -46, 1.6, -45.4], OL, 1.4);
    line(c, [-1, -38.6, 2.6, -38.8], OL, 1.2);
  },
  noobs(c) {
    shape(c, c => { c.moveTo(-7, -17); c.lineTo(7, -17); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#f97316');
    shape(c, rr(-4, -14.6, 8, 8, 1), '#fff', 1); c.fillStyle = '#dc2626'; c.fillRect(-2, -13, 1.8, 5.4); c.fillRect(-2, -9.4, 4.2, 1.8);
    shape(c, el(8, -9, 2.4, 2.4), '#f1c27d', 1.2); shape(c, el(-8, -9, 2.4, 2.4), '#f1c27d', 1.2);
    shape(c, el(0, -22, 6.6, 6.2), '#f1c27d');
    shape(c, el(-2.4, -22.6, 1.8, 2), '#fff', 1); shape(c, el(2.8, -22.6, 1.8, 2), '#fff', 1);
    dot(c, -2, -22.4, 0.9, OL); dot(c, 3.2, -22.4, 0.9, OL);
    shape(c, el(0.4, -18.6, 1.6, 1.2), '#7f1d1d', 0.9);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.quadraticCurveTo(6.6, -31, 6.6, -24); c.closePath(); }, '#3b82f6', 0);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.lineTo(0, -24); c.closePath(); }, '#ef4444', 0);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.quadraticCurveTo(6.6, -31, 6.6, -24); c.closePath(); }, null, 1.4);
    line(c, [0, -31, 0, -34], OL, 1.2);
    shape(c, el(-3.6, -34.4, 3.6, 1.2), '#ffcb3d', 1); shape(c, el(3.6, -34.4, 3.6, 1.2), '#22c55e', 1);
  },
  speedrunner(c) {
    line(c, [-20, -24, -12, -24], 'rgba(255,255,255,.85)', 1.6); line(c, [-22, -16, -13, -16], 'rgba(255,255,255,.85)', 1.6); line(c, [-18, -8, -11, -8], 'rgba(255,255,255,.85)', 1.6);
    shape(c, el(-8.6, -18, 3.4, 6, 0.8), '#16a34a');
    shape(c, c => { c.moveTo(-6, -28); c.quadraticCurveTo(-10, -16, -8, -4); c.quadraticCurveTo(0, -1, 8, -4); c.quadraticCurveTo(10, -18, 6, -28); c.quadraticCurveTo(0, -31, -6, -28); c.closePath(); }, '#16a34a');
    line(c, [-5, -26, -6, -6], '#fff', 1.4); line(c, [5, -26, 6, -6], '#fff', 1.4);
    shape(c, el(9, -20, 3.6, 6.4, -0.8), '#16a34a');
    shape(c, el(14.6, -24, 4, 4), '#e5e7eb', 1.4); line(c, [14.6, -24, 14.6, -26.4], OL, 1); line(c, [14.6, -24, 16.4, -24], OL, 1); shape(c, rr(13.6, -29.6, 2, 2, 0.5), '#9ca3af', 0.8);
    shape(c, el(1.6, -33.6, 7, 6.6), '#e0a872');
    shape(c, c => { c.moveTo(-5.4, -38); c.quadraticCurveTo(-4, -43, 3, -42); c.quadraticCurveTo(9, -41, 8.6, -37.6); c.closePath(); }, '#78350f', 1.3);
    shape(c, rr(-5.4, -37.6, 14, 3, 1.2), '#dc2626', 1.2);
    shape(c, poly(-5, -36.4, -10, -34, -9.6, -38.4), '#dc2626', 1);
    dot(c, 0.6, -33.4, 1.1, OL); dot(c, 5.4, -33.4, 1.1, OL);
    c.beginPath(); c.arc(3.4, -30.6, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
  },
  modder(c) {
    line(c, [10, -16, 18, -32], OL, 3.6); line(c, [10, -16, 18, -32], '#9ca3af', 2);
    shape(c, el(19, -34, 4, 4), '#9ca3af', 1.4); shape(c, rr(17.4, -39.4, 3.2, 4, 0.6), '#1f2937', 0);
    shape(c, rr(-15, -30, 8, 20, 2), '#4b5563');
    shape(c, c => { c.moveTo(-9, -29); c.quadraticCurveTo(-12, -15, -10, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(12, -15, 9, -29); c.quadraticCurveTo(0, -32, -9, -29); c.closePath(); }, '#0d9488');
    txt(c, '{ }', 0, -17, 6.4, '#ccfbf1');
    shape(c, el(10, -18, 3, 3), '#e0a872', 1.3);
    shape(c, el(0, -37, 7.6, 7.2), '#e0a872');
    shape(c, poly(-8, -39, -9, -45, -4, -43, -2, -47, 2, -44, 6, -47, 7, -42, 8.6, -39, 0, -42), '#57534e', 1.3);
    c.beginPath(); c.arc(-3, -37.6, 2.8, 0, Math.PI * 2); c.moveTo(6.6, -37.6); c.arc(3.8, -37.6, 2.8, 0, Math.PI * 2); c.fillStyle = 'rgba(220,240,255,.7)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = OL; c.stroke();
    dot(c, -3, -37.4, 0.9, OL); dot(c, 3.8, -37.4, 0.9, OL);
    c.beginPath(); c.arc(0.6, -33.2, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
  },
  coleccionista(c) {
    shape(c, rr(-17, -34, 12, 26, 3), '#92400e');
    for (const [x, y, col] of [[-18, -42, '#2563eb'], [-14, -45, '#dc2626'], [-10, -41, '#16a34a']]) shape(c, rr(x, y, 5, 11, 0.8), col, 1.2);
    shape(c, c => { c.moveTo(-8, -28); c.quadraticCurveTo(-11, -15, -9, -3); c.quadraticCurveTo(0, 0, 9, -3); c.quadraticCurveTo(11, -15, 8, -28); c.quadraticCurveTo(0, -31, -8, -28); c.closePath(); }, '#f59e0b');
    shape(c, el(0, -16, 4.6, 4.6), '#e5e7eb', 1.2); dot(c, 0, -16, 1.2, OL);
    shape(c, rr(-9, -31, 3.4, 22, 1.2), '#78350f', 1);
    shape(c, el(10, -22, 3.6, 6.6, -0.6), '#f59e0b');
    shape(c, el(15, -28, 6, 6), '#e5e7eb', 1.5);
    c.beginPath(); c.arc(15, -28, 4.2, -0.6, 0.9); c.strokeStyle = '#ff8fd0'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(15, -28, 4.2, 2.4, 3.6); c.strokeStyle = '#7dd3fc'; c.stroke();
    dot(c, 15, -28, 1.5, OL);
    shape(c, el(0, -36, 7.4, 7), '#f1c27d');
    shape(c, rr(-5.6, -38.6, 11.6, 3.4, 1.2), 'rgba(220,240,255,.7)', 1.2); line(c, [0.2, -38.4, 0.2, -35.4], OL, 1);
    dot(c, -2.6, -37, 0.9, OL); dot(c, 3.2, -37, 0.9, OL);
    c.beginPath(); c.arc(0.6, -32.6, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
    shape(c, c => { c.moveTo(-7, -39); c.quadraticCurveTo(-6, -46, 0, -45.6); c.quadraticCurveTo(7, -46, 7.4, -39); c.closePath(); }, '#1d4ed8', 1.4);
    shape(c, rr(4, -40.6, 9, 2.6, 1.2), '#1d4ed8', 1.2);
  },
  ragequitter(c) {
    shape(c, rr(-15, -44, 12, 30, 4), '#dc2626'); shape(c, rr(-13, -40, 8, 6, 2), '#111827', 1);
    shape(c, c => { c.moveTo(-10, -32); c.quadraticCurveTo(-14, -17, -11, -3); c.quadraticCurveTo(0, 0, 11, -3); c.quadraticCurveTo(14, -17, 10, -32); c.quadraticCurveTo(0, -35, -10, -32); c.closePath(); }, '#4b5563');
    shape(c, rr(-6, -24, 12, 7, 2), '#374151', 1.1);
    shape(c, el(12, -22, 4, 6.6, -0.6), '#4b5563');
    c.save(); c.translate(17, -28); c.rotate(0.3);
    shape(c, c => { c.moveTo(-6, -2); c.quadraticCurveTo(-7, 4, -3, 4); c.lineTo(-1, 1); c.lineTo(-0.4, -3); c.closePath(); }, '#1f2937', 1.2);
    shape(c, c => { c.moveTo(1, -3); c.lineTo(1.6, 1); c.lineTo(3.6, 4); c.quadraticCurveTo(7, 4, 6, -2); c.closePath(); }, '#1f2937', 1.2);
    dot(c, -3.4, -0.4, 0.9, '#ff3348'); dot(c, 3.6, -0.4, 0.9, '#22e3ff');
    c.restore();
    c.beginPath(); c.arc(0, -30, 8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#9ca3af'; c.lineWidth = 1.6; c.stroke();
    shape(c, el(0.5, -40, 8.6, 8.2), '#f87171');
    shape(c, poly(-8, -43, -7, -49, -3, -47, 0, -50, 3, -47, 7, -49, 9, -43, 0.5, -46), '#1f2937', 1.3);
    line(c, [-5, -44, -0.6, -42.4], OL, 1.8); line(c, [7, -44, 2.6, -42.4], OL, 1.8);
    dot(c, -2.4, -40.6, 1.3, OL); dot(c, 4, -40.6, 1.3, OL);
    shape(c, rr(-3.4, -36.4, 8, 3.4, 1.2), '#fff', 1.1); line(c, [-3.4, -34.7, 4.6, -34.7], OL, 0.8);
    for (const [x, y] of [[-9, -52], [10, -53]]) { c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x - 3, y, x, y - 3); c.quadraticCurveTo(x + 3, y - 6, x, y - 9); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke(); }
  },
  recreativa(c) {
    line(c, [-15, -34, -24, -22], OL, 4); line(c, [-15, -34, -24, -22], '#7c3aed', 2.2); shape(c, el(-24.6, -20.6, 4, 4), '#f1c27d', 1.4);
    line(c, [15, -34, 24, -26], OL, 4); line(c, [15, -34, 24, -26], '#7c3aed', 2.2); shape(c, el(24.6, -25, 4, 4), '#f1c27d', 1.4);
    shape(c, c => { c.moveTo(-16, -4); c.lineTo(-16, -40); c.lineTo(-13, -62); c.lineTo(13, -62); c.lineTo(16, -40); c.lineTo(16, -4); c.closePath(); }, '#7c3aed');
    shape(c, rr(-14, -68, 28, 8, 2), '#1f2937', 1.6);
    txt(c, 'ARCADE', 0, -63.6, 6.4, '#ffe14d');
    shape(c, rr(-11, -57, 22, 17, 2), '#111827', 1.6);
    c.fillStyle = '#7be04a'; c.fillRect(-7, -53, 4, 4); c.fillRect(3, -53, 4, 4); c.fillRect(-6, -46, 12, 2); c.fillRect(-7, -48, 2, 2); c.fillRect(5, -48, 2, 2);
    shape(c, c => { c.moveTo(-17, -40); c.lineTo(17, -40); c.lineTo(19, -33); c.lineTo(-19, -33); c.closePath(); }, '#4c1d95', 1.6);
    line(c, [-8, -37, -9, -42], OL, 1.6); dot(c, -9.2, -42.6, 2, '#ef4444');
    dot(c, 3, -36.4, 1.6, '#ffcb3d'); dot(c, 7.4, -36.4, 1.6, '#22e3ff'); dot(c, 11.8, -36.4, 1.6, '#7be04a');
    shape(c, rr(-5, -27, 10, 12, 1.4), '#1f2937', 1.4); shape(c, rr(-1, -24, 2, 6, 0.6), '#ffcb3d', 0);
    txt(c, 'INSERT COIN', 0, -9.4, 4, '#ffe14d');
  },
  g_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#1f2937');
    shape(c, rr(-15, -70, 30, 63, 3), '#111827');
    shape(c, rr(-12, -66, 18, 55, 2), 'rgba(120,200,255,.18)', 1.2);
    for (const [y, col] of [[-56, '#ff3df0'], [-40, '#22e3ff'], [-24, '#7be04a']]) { c.beginPath(); c.arc(-3, y, 6, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; c.moveTo(-3, y); c.lineTo(-3 + Math.cos(a) * 5, y + Math.sin(a) * 5); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.1; c.stroke(); }
    shape(c, rr(8, -66, 5, 30, 1.4), '#1f2937', 1); dot(c, 10.5, -62, 1.2, '#7be04a'); dot(c, 10.5, -58, 1.2, '#ffcb3d');
    shape(c, rr(-9, -82, 18, 11, 4), '#e5e7eb');
    shape(c, el(0, -76.6, 3.6, 3.6), '#111827', 1.2); dot(c, 1, -77.6, 1.2, '#22e3ff');
    dot(c, 6, -79.6, 1, '#ff3348');
  },
  g_base(c) {
    shape(c, rr(-58, -9, 116, 10, 3), '#1f2937');
    shape(c, rr(-50, -60, 100, 52, 3), '#312e81');
    c.strokeStyle = '#4338ca'; c.lineWidth = 1.2; c.beginPath(); for (let x = -40; x < 50; x += 10) { c.moveTo(x, -58); c.lineTo(x, -10); } c.stroke();
    shape(c, poly(-56, -58, 0, -88, 56, -58), '#4c1d95', 2.2);
    line(c, [-50, -58, 50, -58], '#22e3ff', 2);
    shape(c, rr(-26, -84, 52, 26, 3), '#111827', 2);
    const g = c.createLinearGradient(0, -80, 0, -62); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#22d3ee');
    shape(c, rr(-22, -80, 44, 18, 2), g, 1.2);
    txt(c, 'GG', 0, -70.6, 14, '#fff');
    shape(c, rr(-13, -34, 26, 26, 3), '#111827', 1.8); line(c, [0, -34, 0, -8], '#22e3ff', 1.2);
    for (const x of [-36, 36]) { shape(c, rr(x - 10, -24, 20, 3, 1), '#6b7280', 1.2); shape(c, rr(x - 7, -36, 14, 10, 1.6), '#1f2937', 1.3); shape(c, rr(x - 5.6, -34.6, 11.2, 7, 1), x < 0 ? '#22e3ff' : '#ff3df0', 0); line(c, [x, -26, x, -24], OL, 1.4); }
    shape(c, rr(-14, -100, 28, 13, 3), '#22c55e', 1.6); txt(c, 'LAN', 0, -93, 10, '#052e16');
    line(c, [0, -87, 0, -84], OL, 2);
  },
});

;
// Fans Of · Arte: los dibujos de Olvidados (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  espia(c) {
    shape(c, c => { c.moveTo(-11, -28); c.quadraticCurveTo(-15, -12, -12, -4); c.lineTo(12, -4); c.quadraticCurveTo(15, -12, 11, -28); c.quadraticCurveTo(0, -31, -11, -28); c.closePath(); }, '#c8a46e');
    line(c, [0, -28, 0, -5], '#a07f4c', 1.4); line(c, [-11, -16, 11, -16], '#8a6a3c', 2.4);
    shape(c, rr(-1.6, -17.6, 3.2, 3.2, 0.6), '#ffcb3d', 1);
    shape(c, poly(-6, -28, 0, -20, 6, -28, 3, -29, 0, -25, -3, -29), '#9a7a48', 1.3);
    shape(c, el(0, -34, 7.6, 7.4), '#f1c9a5', 1.8);
    shape(c, rr(-7.4, -36.6, 6.4, 3.4, 1.2), '#111827', 1.2); shape(c, rr(1, -36.6, 6.4, 3.4, 1.2), '#111827', 1.2);
    line(c, [-1, -35.2, 1, -35.2], OL, 1.2);
    shape(c, c => { c.moveTo(-5, -30.4); c.quadraticCurveTo(0, -32, 5, -30.4); c.quadraticCurveTo(0, -29.4, -5, -30.4); c.closePath(); }, '#5b3a1c', 1);
    shape(c, el(0, -40.4, 14, 3), '#4b5563', 1.8);
    shape(c, c => { c.moveTo(-8, -40); c.quadraticCurveTo(-8, -49, 0, -49); c.quadraticCurveTo(8, -49, 8, -40); c.closePath(); }, '#4b5563', 1.8);
    shape(c, rr(-8, -43, 16, 2.6, 1), '#1f2937', 0);
    c.save(); c.translate(12, -10); c.rotate(-0.25);
    shape(c, rr(-5, -6, 10, 8, 1.4), '#fff6ea', 1.4);
    txt(c, 'X', 0, -2, 7, '#e63946');
    c.restore();
  },
  sp_cartuchos(c) { spBg(c, 'd'); for (const [x, y, rot] of [[-5, -18, -0.25], [6, -26, 0.3]]) { c.save(); c.translate(x, y); c.rotate(rot); shape(c, c => { c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(8, 9); c.lineTo(6, 11); c.lineTo(-6, 11); c.lineTo(-8, 9); c.closePath(); }, '#9ca3af', 1.8); shape(c, rr(-5.6, -7, 11.2, 9, 1.2), '#ffe06a', 1.2); for (const xx of [-5, -2, 1, 4]) line(c, [xx, 8, xx, 10], '#facc15', 1.2); c.restore(); } },
  sp_parchefan(c) { spBg(c, 'h'); c.save(); c.translate(0, -23); c.rotate(-0.7); shape(c, rr(-17, -6, 34, 12, 5), '#fde68a', 2); shape(c, rr(-6, -6, 12, 12, 1.6), '#f5d58a', 1.2); for (const [x, y] of [[-12, -2], [-12, 2], [12, -2], [12, 2]]) dot(c, x, y, 0.9, '#c49a3c'); c.restore(); shape(c, c => { c.moveTo(-2.4, -23); c.bezierCurveTo(-2.4, -26, 0, -26.6, 0, -24.4); c.bezierCurveTo(0, -26.6, 2.4, -26, 2.4, -23); c.quadraticCurveTo(2.4, -21, 0, -19.6); c.quadraticCurveTo(-2.4, -21, -2.4, -23); c.closePath(); }, '#ff5fa8', 1); },
  sp_cancelado(c) { spBg(c, 'c'); shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(11, -12); c.lineTo(8, -9); c.lineTo(-8, -9); c.lineTo(-11, -12); c.closePath(); }, '#9aa3a0', 2); shape(c, rr(-8, -32, 16, 12, 1.4), '#c9cfc6', 1.2); c.save(); c.translate(0, -22); c.rotate(-0.35); shape(c, rr(-15, -5, 30, 10, 2), 'rgba(230,57,70,.9)', 1.6); otxt(c, 'CANCEL', 0, 0.4, 7.2, '#fff6ea'); c.restore(); },
  /* ---------- v0.9.13: Olvidados (los juegos cancelados del sótano de Microblizz) ---------- */
  vikingo(c) {
    shape(c, el(-15, -25, 11, 12), '#a8672f');
    c.save(); c.beginPath(); c.ellipse(-15, -25, 11, 12, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = '#7c4a1e'; c.lineWidth = 1.2; c.beginPath(); for (const xx of [-22, -17.5, -13, -8.5]) { c.moveTo(xx, -38); c.lineTo(xx, -12); } c.stroke(); c.restore();
    c.beginPath(); c.ellipse(-15, -25, 9.6, 10.6, 0, 0, Math.PI * 2); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.stroke();
    shape(c, el(-15, -25, 3.4, 3.6), '#d1d5db', 1.3);
    line(c, [13, -8, 19, -46], OL, 4.4); line(c, [13, -8, 19, -46], '#8a5a33', 2.4);
    c.save(); c.translate(18.6, -42); c.rotate(0.15);
    shape(c, c => { c.moveTo(0, -4); c.quadraticCurveTo(12, -9, 13, 2); c.quadraticCurveTo(8, 6, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    line(c, [3, -2, 10, -3], '#9ca3af', 1);
    c.restore();
    shape(c, c => { c.moveTo(-13, -34); c.quadraticCurveTo(-18, -18, -14, -4); c.quadraticCurveTo(0, 1, 14, -4); c.quadraticCurveTo(18, -18, 13, -34); c.quadraticCurveTo(0, -39, -13, -34); c.closePath(); }, '#7c4a1e');
    shape(c, c => { c.moveTo(-14, -33); c.quadraticCurveTo(0, -27, 14, -33); c.quadraticCurveTo(12, -39, 0, -39); c.quadraticCurveTo(-12, -39, -14, -33); c.closePath(); }, '#d6c4a8', 1.6);
    shape(c, rr(-14, -14, 28, 4.6, 1.6), '#3b2a1e', 1.4); shape(c, rr(-3, -15, 6, 6.4, 1.2), '#ffcb3d', 1.2);
    shape(c, el(14, -22, 4.6, 8, -0.4), '#7c4a1e'); shape(c, el(15.5, -16, 3.8, 3.8), '#f2c29b', 1.4);
    shape(c, el(1, -44, 10.5, 10), '#f2c29b');
    shape(c, c => { c.moveTo(-9, -44); c.quadraticCurveTo(-11, -30, -4, -26); c.lineTo(-1, -21); c.lineTo(2, -26); c.quadraticCurveTo(11, -30, 11, -44); c.quadraticCurveTo(6, -37, 1, -38); c.quadraticCurveTo(-4, -37, -9, -44); c.closePath(); }, '#e2572b', 1.6);
    line(c, [-1, -32, -1, -25], '#b8401c', 1); line(c, [4, -33, 3.6, -27], '#b8401c', 1);
    shape(c, el(3.6, -42, 3, 2.6), '#e8a07a', 1.2);
    dot(c, -2, -45.5, 1.4, OL); dot(c, 6.8, -45.5, 1.4, OL);
    line(c, [-4.6, -48.6, -0.6, -47.6], OL, 1.6); line(c, [9, -48.6, 5, -47.6], OL, 1.6);
    shape(c, c => { c.moveTo(-3, -38.6); c.quadraticCurveTo(3.6, -41, 10, -38.6); c.quadraticCurveTo(3.6, -37, -3, -38.6); c.closePath(); }, '#e2572b', 1.1);
    shape(c, c => { c.moveTo(-10, -47); c.quadraticCurveTo(-10, -59, 1, -59); c.quadraticCurveTo(12, -59, 12, -47); c.closePath(); }, '#aab4c4', 1.8);
    line(c, [-10, -47.4, 12, -47.4], '#7d889e', 2); line(c, [1, -59, 1, -48], '#7d889e', 1.2);
    shape(c, c => { c.moveTo(-8, -53); c.quadraticCurveTo(-17, -54, -18, -63); c.quadraticCurveTo(-13, -59, -9, -58); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, c => { c.moveTo(10, -53); c.quadraticCurveTo(19, -54, 20, -63); c.quadraticCurveTo(15, -59, 11, -58); c.closePath(); }, '#f5f0dc', 1.5);
  },
  vikingsquad(c) {
    line(c, [9, -10, 16, -30], OL, 3.6); line(c, [9, -10, 16, -30], '#e5e7eb', 1.8); line(c, [7, -13, 12, -11], OL, 2.6); line(c, [7, -13, 12, -11], '#8a5a33', 1.2);
    shape(c, c => { c.moveTo(-8, -20); c.quadraticCurveTo(-11, -10, -9, -3); c.quadraticCurveTo(0, 0, 9, -3); c.quadraticCurveTo(11, -10, 8, -20); c.quadraticCurveTo(0, -23, -8, -20); c.closePath(); }, '#3b5b8a');
    shape(c, rr(-9, -9, 18, 3.4, 1.2), '#3b2a1e', 1.2);
    shape(c, el(9.5, -11.5, 2.8, 2.8), '#f2c29b', 1.3);
    shape(c, el(-8, -12, 7, 7.4), '#c2410c');
    c.beginPath(); c.ellipse(-8, -12, 5.6, 6, 0, 0, Math.PI * 2); c.strokeStyle = '#fcd34d'; c.lineWidth = 1.4; c.stroke(); dot(c, -8, -12, 1.8, '#fcd34d');
    shape(c, el(1, -26, 7.2, 6.8), '#f2c29b');
    shape(c, c => { c.moveTo(-6, -26); c.quadraticCurveTo(-7, -16, 1, -14); c.quadraticCurveTo(9, -16, 8, -26); c.quadraticCurveTo(4, -21.6, 1, -22.4); c.quadraticCurveTo(-2, -21.6, -6, -26); c.closePath(); }, '#f2c94c', 1.4);
    dot(c, -1.4, -27.6, 1.1, OL); dot(c, 4.6, -27.6, 1.1, OL); shape(c, el(2, -24.6, 2, 1.6), '#e8a07a', 1);
    shape(c, c => { c.moveTo(-6.6, -28.6); c.quadraticCurveTo(-6.6, -37, 1, -37); c.quadraticCurveTo(8.6, -37, 8.6, -28.6); c.closePath(); }, '#aab4c4', 1.6);
    line(c, [-6.6, -28.8, 8.6, -28.8], '#7d889e', 1.6);
    shape(c, c => { c.moveTo(-5, -32); c.quadraticCurveTo(-11, -32, -12, -39); c.quadraticCurveTo(-8.6, -36.4, -5.6, -36); c.closePath(); }, '#f5f0dc', 1.2);
    shape(c, c => { c.moveTo(7, -32); c.quadraticCurveTo(13, -32, 14, -39); c.quadraticCurveTo(10.6, -36.4, 7.6, -36); c.closePath(); }, '#f5f0dc', 1.2);
  },
  swarmbug(c) {
    c.strokeStyle = OL; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const [x0, x1] of [[-7, -12], [-1, -4], [5, 4]]) { c.beginPath(); c.moveTo(x0, -7); c.lineTo(x1, -1); c.stroke(); }
    shape(c, el(-5, -10, 8, 6.4, -0.15), '#6d28d9');
    line(c, [-9, -14.6, -7.4, -6], '#8b5cf6', 1.2); line(c, [-4.4, -15.8, -3, -5], '#8b5cf6', 1.2);
    shape(c, el(4, -11, 5.6, 5.2), '#7c3aed');
    shape(c, el(9, -12.5, 4.6, 4.2), '#8b5cf6');
    shape(c, c => { c.moveTo(12, -11); c.quadraticCurveTo(17, -12, 16, -7); c.quadraticCurveTo(14.6, -9.4, 12, -9.6); c.closePath(); }, '#f5f0dc', 1.1);
    dot(c, 10, -14, 1.5, '#a3ff7a'); dot(c, 12.2, -13, 1.1, '#a3ff7a');
    shape(c, poly(-9, -15, -7, -21, -4, -16), '#c4b5fd', 1.2); shape(c, poly(-3, -16, 0, -22, 2, -15.6), '#c4b5fd', 1.2);
    line(c, [9, -16, 7, -21], OL, 1.2); line(c, [11, -16, 12, -21], OL, 1.2);
  },
  retromarine(c) {
    shape(c, rr(-15, -36, 8, 22, 2.4), '#365314');
    shape(c, rr(-10, -32, 20, 27, 5), '#4d7c0f');
    shape(c, rr(-7, -28, 14, 10, 3), '#65a30d', 1.3);
    line(c, [-6, -23, 6, -23], '#a3e635', 1.2);
    shape(c, rr(-10, -9, 20, 4.4, 1.6), '#365314', 1.3);
    shape(c, el(-11, -30, 6.6, 5.4, -0.2), '#65a30d'); shape(c, el(11, -30, 6.6, 5.4, 0.2), '#65a30d');
    shape(c, rr(2, -22, 22, 6, 2), '#374151');
    shape(c, rr(22, -21, 6, 3.6, 1), '#1f2937', 1.2);
    shape(c, rr(8, -17, 4, 6, 1), '#1f2937', 1.2);
    dot(c, 18, -19, 1.1, '#fb923c');
    shape(c, el(4, -18, 3.6, 3.6), '#4d7c0f', 1.3);
    shape(c, rr(-8.5, -47, 17, 16, 7), '#4d7c0f');
    shape(c, rr(-2, -43, 11, 6.4, 3), '#fb923c', 1.4);
    line(c, [0, -41, 7, -41], 'rgba(255,255,255,.8)', 1.1);
    line(c, [-5, -47, -7, -52], OL, 1.6); dot(c, -7.2, -52.6, 1.8, '#a3e635');
  },
  ghostagent(c) {
    shape(c, rr(0, -23, 30, 3.6, 1.4), '#1f2937');
    shape(c, rr(8, -27, 9, 4, 1.4), '#374151', 1.2); dot(c, 16, -25, 1.2, '#22e3ff');
    shape(c, rr(4, -21, 4, 6, 1), '#1f2937', 1.2);
    shape(c, c => { c.moveTo(-8, -32); c.quadraticCurveTo(-14, -16, -12, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(11, -18, 8, -32); c.quadraticCurveTo(0, -35, -8, -32); c.closePath(); }, '#374151');
    line(c, [-3, -30, -5, -5], '#4b5563', 1.4);
    shape(c, rr(-8.4, -14, 17, 3.4, 1.2), '#111827', 1.2);
    shape(c, el(6, -20, 3, 3), '#4b5563', 1.3);
    shape(c, c => { c.moveTo(-9, -32); c.quadraticCurveTo(-11, -46, 0, -46); c.quadraticCurveTo(10, -46, 9, -32); c.quadraticCurveTo(0, -29, -9, -32); c.closePath(); }, '#4b5563');
    shape(c, el(1.4, -36.5, 6.4, 6), '#1f2937', 1.3);
    shape(c, rr(-2.6, -39.4, 10.4, 4.4, 2), '#0e7490', 1.2);
    dot(c, 0.4, -37.2, 1.4, '#22e3ff'); dot(c, 5, -37.2, 1.4, '#22e3ff');
    line(c, [-1, -40.6, 6.6, -40.6], 'rgba(255,255,255,.5)', 0.8);
  },
  rockracer(c) {
    line(c, [-15, -14, -18, -24], OL, 2.6); shape(c, rr(-24, -27, 12, 4, 1.4), '#dc2626', 1.4);
    shape(c, c => { c.moveTo(-20, -6); c.lineTo(-20, -14); c.quadraticCurveTo(-12, -18, -4, -17); c.lineTo(4, -21); c.quadraticCurveTo(10, -21, 13, -15); c.lineTo(22, -12); c.quadraticCurveTo(25, -9, 22, -6); c.closePath(); }, '#dc2626');
    line(c, [-19, -11, 21, -9], '#fff', 2.2);
    shape(c, el(3, -20, 5.6, 5), '#fcd34d', 1.4);
    shape(c, rr(2, -22, 6, 3, 1.2), '#1f2937', 1);
    shape(c, rr(-12, -24, 13, 5.6, 2), '#4b5563', 1.4);
    shape(c, poly(1, -24, 6, -21.2, 1, -18.4), '#ff8a1f', 1.1);
    for (const wx of [-12, 13]) { shape(c, el(wx, -6, 6, 6), '#1f2937', 1.8); shape(c, el(wx, -6, 2.6, 2.6), '#9ca3af', 1); }
    shape(c, el(-8, -12.5, 3.4, 3), '#fff', 1); txt(c, '7', -8, -12.3, 4.4, OL);
    shape(c, poly(-20, -9, -26, -11, -24, -8, -27, -6, -20, -7), '#ffb347', 1);
  },
  titanbeta(c) {
    shape(c, rr(-15, -16, 11, 15, 3), '#57534e'); shape(c, rr(4, -16, 11, 15, 3), '#57534e');
    shape(c, rr(-21, -52, 42, 40, 8), '#78716c');
    c.strokeStyle = '#57534e'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-21, -38); c.lineTo(-8, -38); c.lineTo(-8, -52); c.moveTo(6, -52); c.lineTo(6, -30); c.lineTo(21, -30); c.moveTo(-21, -22); c.lineTo(4, -22); c.stroke();
    c.beginPath(); c.moveTo(-2, -48); c.lineTo(2, -42); c.lineTo(-1, -37); c.lineTo(3, -31); c.strokeStyle = '#ffb347'; c.lineWidth = 1.8; c.stroke();
    c.save(); c.translate(-10, -29); c.rotate(-0.18); shape(c, rr(-9.5, -4.4, 19, 8.8, 1.6), '#ffe14d', 1.4); txt(c, 'BETA', 0, 0.4, 6.4, '#b91c1c'); c.restore();
    shape(c, rr(-30, -50, 11, 30, 5), '#78716c'); shape(c, el(-25, -18, 7, 6), '#57534e');
    shape(c, rr(19, -50, 11, 30, 5), '#78716c'); shape(c, el(25, -18, 7, 6), '#57534e');
    shape(c, rr(-11, -66, 22, 16, 4), '#a8a29e');
    shape(c, rr(-8, -61, 16, 5, 2), '#1c1917', 1.2);
    dot(c, -4, -58.5, 1.8, '#ff7a1a'); dot(c, 4, -58.5, 1.8, '#ff7a1a');
    shape(c, el(-17, -52, 6, 2.6), '#65a30d', 1.2); shape(c, el(14, -66, 5, 2.2), '#65a30d', 1.2);
  },
  o_tower(c) {
    shape(c, rr(-21, -8, 42, 8, 2), '#6b5a45');
    for (const [x, y, w, h, col, t] of [[-19, -30, 38, 22, '#b45309', 'CANCELADO'], [-16, -50, 32, 20, '#7c3aed', 'BETA'], [-17, -66, 34, 16, '#0e7490', '?']]) {
      shape(c, rr(x, y, w, h, 2), col); shape(c, rr(x + 3, y + 3, w - 6, h * 0.42, 1.4), 'rgba(255,255,255,.22)', 0);
      txt(c, t, x + w / 2, y + h * 0.7, t.length > 4 ? 5.6 : 7, '#fff6ea');
    }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-19, -30); c.lineTo(-12, -30); c.moveTo(-19, -30); c.lineTo(-19, -23); c.moveTo(-19, -26.5); c.quadraticCurveTo(-16, -27, -15.5, -30); c.stroke();
    shape(c, rr(-14, -88, 28, 22, 4), '#d6cfc0');
    shape(c, rr(-10, -84, 20, 14, 3), '#1f2937', 1.4);
    dot(c, -4, -78, 1.8, '#ff9a3c'); dot(c, 4, -78, 1.8, '#ff9a3c');
    shape(c, rr(-5, -66.6, 10, 3, 1), '#a8a29e', 1.2);
  },
  o_base(c) {
    shape(c, rr(-56, -9, 112, 10, 3), '#6b5a45');
    shape(c, rr(-48, -66, 96, 58, 3), '#8a7a63');
    c.strokeStyle = '#75664f'; c.lineWidth = 1.2; c.beginPath(); for (let x = -44; x < 48; x += 8) { c.moveTo(x, -64); c.lineTo(x, -10); } c.stroke();
    shape(c, c => { c.moveTo(-54, -64); c.quadraticCurveTo(0, -102, 54, -64); c.closePath(); }, '#9ca3af');
    c.strokeStyle = '#7d8597'; c.lineWidth = 1.2; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 11, -64); c.lineTo(i * 6, -82 + Math.abs(i) * 2.2); } c.stroke();
    shape(c, rr(-17, -40, 34, 32, 2), '#4b4237', 1.8);
    c.strokeStyle = '#6b5a45'; c.lineWidth = 1.2; c.beginPath(); for (let y = -36; y < -9; y += 4) { c.moveTo(-15, y); c.lineTo(15, y); } c.stroke();
    shape(c, rr(-30, -60, 60, 13, 2), '#2a2118', 1.6);
    txt(c, 'ALMACÉN', 0, -53, 8.6, '#ffcb3d');
    for (const [x, y, sz] of [[-40, -9, 13], [-27, -9, 10], [-38, -22, 10], [30, -9, 13], [41, -9, 10]]) { shape(c, rr(x - sz / 2, y - sz, sz, sz, 1), '#c9955a', 1.4); line(c, [x - sz / 2, y - sz * 0.55, x + sz / 2, y - sz * 0.55], '#a0703c', 1); }
    c.save(); c.translate(31, -16); c.rotate(-0.2); c.strokeStyle = '#dc2626'; c.lineWidth = 1; c.strokeRect(-8, -2.6, 16, 5.2); c.fillStyle = '#dc2626'; c.font = '3.8px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CANCELADO', 0, 0.3); c.restore();
    line(c, [30, -76, 30, -106], OL, 3.4); line(c, [30, -76, 30, -106], '#d6cfc0', 1.6);
    shape(c, poly(30, -106, 50, -101, 30, -94), '#a16207', 1.5);
    txt(c, '?', 37, -100, 6.4, '#fff6ea');
  },
});

;
// Fans Of · Arte: los dibujos de Pop (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  paparazzi(c) {
    shape(c, c => { c.moveTo(-11, -26); c.quadraticCurveTo(-13, -10, -10, -4); c.lineTo(10, -4); c.quadraticCurveTo(13, -10, 11, -26); c.quadraticCurveTo(0, -29, -11, -26); c.closePath(); }, '#78716c');
    for (const y of [-21, -14]) { shape(c, rr(-9, y, 6, 4.4, 1), '#57534e', 1); shape(c, rr(3, y, 6, 4.4, 1), '#57534e', 1); }
    shape(c, el(0, -33, 7.8, 7.6), '#f1c9a5', 1.8);
    dot(c, -2.6, -33.6, 1.2, OL);
    c.beginPath(); c.moveTo(-3.6, -28.8); c.quadraticCurveTo(0, -27, 3.4, -29.4); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, c => { c.moveTo(-8, -36); c.quadraticCurveTo(-8, -43, 0, -43); c.quadraticCurveTo(8, -43, 8, -36); c.closePath(); }, '#e63946', 1.8);
    shape(c, rr(-13, -37.4, 12, 3, 1.4), '#b0213a', 1.4);
    shape(c, rr(1, -40, 16, 12, 2.4), '#1f2937', 2);
    shape(c, el(9, -34, 4.4, 4.4), '#334155', 1.6); shape(c, el(9, -34, 2.4, 2.4), '#63cfe0', 0);
    shape(c, rr(4, -46, 9, 6, 1.4), '#e5e7eb', 1.6); shape(c, rr(5.6, -44.6, 5.8, 3.2, 0.8), '#fffbe0', 0);
    c.globalAlpha = 0.5; for (const a of [-0.9, -0.4, 0.1]) line(c, [8.5 + Math.cos(a) * 6, -43 + Math.sin(a) * 6, 8.5 + Math.cos(a) * 11, -43 + Math.sin(a) * 11], '#ffe14d', 1.6); c.globalAlpha = 1;
  },
  sp_taquilla(c) { spBg(c, 'd'); c.beginPath(); starPath(c, 0, -23, 19, 10, 9); c.fillStyle = '#ff7a1a'; c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); c.beginPath(); starPath(c, 0, -23, 11, 6, 9); c.fillStyle = '#ffe14d'; c.fill(); shape(c, rr(-13, -9, 26, 6, 1.4), '#1f2937', 1.6); for (let x = -11; x <= 9; x += 5) shape(c, rr(x, -7.6, 3, 3.2, 0.6), '#fff6ea', 0); },
  sp_maquillaje(c) { spBg(c, 'h'); shape(c, el(-4, -16, 11, 6), '#ff9ab8', 2); shape(c, el(-4, -17.6, 8.4, 3.6), '#ffd6e4', 1.2); c.save(); c.translate(6, -26); c.rotate(0.5); shape(c, rr(-2, -2, 4, 15, 1.4), '#5b3a1c', 1.4); shape(c, rr(-2.6, -6, 5.2, 5, 1), '#cbd5e1', 1.2); shape(c, c => { c.moveTo(-3.4, -6); c.quadraticCurveTo(0, -17, 3.4, -6); c.closePath(); }, '#ffcfdd', 1.4); c.restore(); for (const [x, y] of [[-14, -34], [13, -40]]) { c.beginPath(); starPath(c, x, y, 3, 1.2, 4); c.fillStyle = '#fff6ea'; c.fill(); } },
  sp_remake(c) { spBg(c, 'c'); shape(c, rr(-14, -26, 28, 17, 2), '#1f2937', 2); c.save(); c.translate(-14, -27); c.rotate(-0.28); shape(c, rr(0, -6, 28, 6, 1.4), '#fff6ea', 1.8); for (let x = 3; x < 26; x += 7) shape(c, poly(x, -6, x + 3.4, -6, x + 1, 0, x - 2.4, 0), OL, 0); c.restore(); otxt(c, '2', 0, -17.4, 12, '#ff9ab8'); shape(c, rr(4, -42, 15, 8, 2), '#ffcb3d', 1.4); otxt(c, '70€', 11.5, -37.8, 6.2, OL); },
  /* ---------- v0.9.13: Cultura Pop ---------- */
  directora(c) {
    shape(c, c => { c.moveTo(-12, -32); c.quadraticCurveTo(-16, -16, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -16, 12, -32); c.quadraticCurveTo(0, -36, -12, -32); c.closePath(); }, '#d97706');
    shape(c, poly(-4, -33, 0, -20, 4, -33), '#fff6ea', 1.2);
    line(c, [0, -20, 0, -6], '#b45309', 1.2);
    shape(c, el(-13, -20, 4.4, 8, 0.3), '#d97706');
    c.save(); c.translate(-16, -12); c.rotate(-0.25);
    shape(c, rr(-7, -4, 14, 9, 1), '#1f2937', 1.4); shape(c, poly(-7, -4, -6, -9, 7, -9, 7, -4), '#f5f5f4', 1.3);
    c.fillStyle = OL; for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x + 2, -9); c.lineTo(x + 1, -4); c.lineTo(x - 1, -4); c.closePath(); c.fill(); }
    line(c, [-5, 1, 5, 1], '#f5f5f4', 0.9);
    c.restore();
    shape(c, c => { c.moveTo(-8, -34); c.quadraticCurveTo(0, -29, 8, -34); c.lineTo(7, -30.6); c.quadraticCurveTo(0, -26, -7, -30.6); c.closePath(); }, '#dc2626', 1.4);
    shape(c, c => { c.moveTo(-6, -31); c.lineTo(-10, -18); c.lineTo(-5.6, -19); c.lineTo(-3, -30); c.closePath(); }, '#dc2626', 1.3);
    shape(c, el(13, -24, 4.4, 7, -0.6), '#d97706');
    shape(c, c => { c.moveTo(14, -30); c.lineTo(27, -36); c.lineTo(27, -22); c.lineTo(14, -26); c.closePath(); }, '#f5f5f4', 1.6);
    shape(c, el(27, -29, 2.6, 7), '#e5e7eb', 1.4); line(c, [18.4, -31.8, 18.4, -24.8], '#dc2626', 1.4);
    shape(c, el(14.5, -27, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(0, -42, 9, 8.8), '#f1c27d');
    shape(c, c => { c.moveTo(-9.6, -43); c.quadraticCurveTo(-11, -34, -6, -33.6); c.lineTo(-6.4, -43); c.closePath(); }, '#d1d5db', 1.3);
    shape(c, rr(-7, -45, 6.2, 4, 1.4), '#111827', 1.1); shape(c, rr(1.4, -45, 6.2, 4, 1.4), '#111827', 1.1); line(c, [-0.8, -44, 1.4, -44], OL, 1);
    c.beginPath(); c.arc(1, -38.6, 2.4, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, c => { c.moveTo(-10, -47); c.quadraticCurveTo(-8, -55, 2, -54.6); c.quadraticCurveTo(12, -54, 11, -47.6); c.quadraticCurveTo(0, -45, -10, -47); c.closePath(); }, '#1f2937', 1.6);
    line(c, [1, -54.6, 2, -57.6], OL, 1.8);
  },
  extras(c) {
    line(c, [7, -8, 13, -22], OL, 3.4); line(c, [7, -8, 13, -22], '#d6b07a', 1.8);
    shape(c, c => { c.moveTo(-7, -17); c.lineTo(7, -17); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#9ca3af');
    shape(c, rr(-5.8, -14.6, 11.6, 4.8, 1), '#fff', 0.9); c.fillStyle = OL; c.font = '3.6px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXTRA', 0, -12);
    shape(c, el(7.6, -9, 2.4, 2.4), '#f1c27d', 1.2);
    shape(c, el(0, -22, 6.4, 6), '#f1c27d');
    dot(c, -2, -22.4, 1, OL); dot(c, 3, -22.4, 1, OL);
    line(c, [-1, -19.4, 2.6, -19.6], OL, 1);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -30.6, 0, -30.6); c.quadraticCurveTo(6.6, -30.6, 6.6, -24); c.closePath(); }, '#d6b07a', 1.4);
    shape(c, c => { c.moveTo(-5, -30); c.quadraticCurveTo(0, -36, 5, -30); c.lineTo(3, -29); c.quadraticCurveTo(0, -32, -3, -29); c.closePath(); }, '#dc2626', 1.2);
  },
  doble(c) {
    shape(c, c => { c.moveTo(-9, -28); c.quadraticCurveTo(-12, -16, -9, -4); c.quadraticCurveTo(0, -1, 9, -4); c.quadraticCurveTo(12, -16, 9, -28); c.quadraticCurveTo(0, -31, -9, -28); c.closePath(); }, '#f5f5f4');
    shape(c, rr(-9, -9, 18, 5, 1.6), '#1e3a8a', 1.2);
    shape(c, el(-11, -20, 4.6, 7.6, 0.2), '#e0a872'); shape(c, el(-12, -12.4, 3.4, 3.4), '#e0a872', 1.3);
    shape(c, el(11.6, -21, 4.6, 7, -0.5), '#e0a872'); shape(c, el(14, -27, 3.4, 3.4), '#e0a872', 1.3);
    shape(c, el(-5, -2.6, 3, 2), '#1f2937', 1); shape(c, el(5, -2.6, 3, 2), '#1f2937', 1);
    shape(c, el(0.5, -35, 7.6, 7.2), '#e0a872');
    shape(c, rr(-7.6, -40.6, 16.2, 3.6, 1.4), '#dc2626', 1.3);
    shape(c, poly(-7.4, -39.4, -13, -37, -12, -42), '#dc2626', 1.2);
    shape(c, rr(-4.6, -37, 11, 3.2, 1.4), '#111827', 1); line(c, [-3, -36.4, 0, -36.4], 'rgba(255,255,255,.6)', 0.8);
    c.beginPath(); c.moveTo(-1, -31.4); c.lineTo(4.6, -31.8); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, rr(3.6, -34.6, 4.4, 2, 0.8), '#fcd9b6', 0.8);
  },
  heroe(c) {
    shape(c, c => { c.moveTo(-6, -36); c.quadraticCurveTo(-20, -28, -22, -10); c.quadraticCurveTo(-16, -13, -13, -8); c.quadraticCurveTo(-9, -14, -5, -10); c.lineTo(4, -32); c.closePath(); }, '#dc2626');
    c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y] of [[-15, -24], [-10, -18], [-17, -15], [-9, -27]]) { c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill(); }
    shape(c, rr(-7, -11, 6, 9, 2), '#2563eb'); shape(c, rr(1, -11, 6, 9, 2), '#2563eb');
    shape(c, el(-4, -2.4, 3.6, 2.4), '#dc2626', 1.2); shape(c, el(4, -2.4, 3.6, 2.4), '#dc2626', 1.2);
    shape(c, c => { c.moveTo(-8, -34); c.lineTo(8, -34); c.lineTo(9, -10); c.quadraticCurveTo(0, -7, -9, -10); c.closePath(); }, '#2563eb');
    shape(c, rr(-9, -16, 18, 4, 1.4), '#facc15', 1.2);
    shape(c, el(0, -26, 6.4, 5.2), '#facc15', 1.3); txt(c, '2x1', 0, -25.6, 5.4, '#dc2626');
    shape(c, el(11, -32, 7, 3.6, -0.2), '#2563eb'); shape(c, el(18, -33.6, 3.6, 3.4), '#dc2626', 1.4);
    shape(c, el(0, -42, 7.6, 7.4), '#f1c27d');
    shape(c, rr(-7.2, -45.6, 14.4, 4.4, 2), '#111827', 1.2);
    dot(c, -3, -43.4, 1.1, '#fff'); dot(c, 3.4, -43.4, 1.1, '#fff');
    c.beginPath(); c.arc(0.6, -38.8, 2.4, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-7, -46); c.quadraticCurveTo(-4, -54, 6, -51); c.quadraticCurveTo(2, -50, 1, -48); c.quadraticCurveTo(-2, -50, -7, -46); c.closePath(); }, '#1f2937', 1.3);
  },
  detective(c) {
    shape(c, c => { c.moveTo(-9, -30); c.quadraticCurveTo(-13, -15, -12, -2); c.lineTo(11, -2); c.quadraticCurveTo(12, -15, 9, -30); c.quadraticCurveTo(0, -33, -9, -30); c.closePath(); }, '#c8a97e');
    line(c, [0, -30, -1, -3], '#a8875a', 1.4);
    shape(c, rr(-11, -16, 22, 3.6, 1.2), '#8a6a42', 1.2);
    shape(c, poly(-6, -31, 0, -24, 6, -31), '#e5e7eb', 1.1); shape(c, poly(-1.4, -27, 1.4, -27, 0.8, -22, -0.8, -22), '#7c2d12', 0.8);
    shape(c, el(10, -22, 3.8, 7, -0.5), '#c8a97e');
    line(c, [13, -26, 17, -31], OL, 2.6); line(c, [13, -26, 17, -31], '#8a5a33', 1.3);
    c.beginPath(); c.arc(19.6, -34.6, 5.2, 0, Math.PI * 2); c.fillStyle = 'rgba(190,230,255,.55)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#d1d5db'; c.stroke();
    shape(c, el(12.6, -25.4, 2.6, 2.6), '#f1c27d', 1.2);
    shape(c, el(0.5, -37, 7, 6.8), '#f1c27d');
    shape(c, el(4, -35.6, 2.4, 2.2), '#e8a07a', 1);
    dot(c, -1, -38, 1.1, OL); line(c, [-3.4, -40, 0.6, -39.4], OL, 1.3);
    shape(c, el(0.5, -42, 11, 2.6), '#5b4636', 1.4);
    shape(c, c => { c.moveTo(-6, -42); c.quadraticCurveTo(-6.4, -50, 0.5, -50); c.quadraticCurveTo(7.4, -50, 7, -42); c.closePath(); }, '#5b4636', 1.4);
    line(c, [-6, -43.6, 7, -43.6], '#1f2937', 1.6);
  },
  spoiler(c) {
    shape(c, c => { c.moveTo(-9, -28); c.quadraticCurveTo(-12, -15, -10, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(12, -15, 9, -28); c.quadraticCurveTo(0, -31, -9, -28); c.closePath(); }, '#16a34a');
    shape(c, rr(-6, -14, 12, 5, 2), '#15803d', 1.1);
    line(c, [-2, -28, -2.6, -21], '#e5e7eb', 1); line(c, [2, -28, 2.6, -21], '#e5e7eb', 1);
    c.save(); c.translate(15, -30); c.rotate(0.15);
    shape(c, rr(-8, -10, 16, 20, 1), '#f5f0e1', 1.4);
    c.fillStyle = '#dc2626'; c.font = '5.2px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('¡FINAL!'), 0, -5.6);
    c.fillStyle = '#9ca3af'; for (let y = -2; y < 8; y += 2.4) c.fillRect(-6, y, 12, 1);
    c.restore();
    shape(c, el(9, -22, 3.6, 6.6, -0.5), '#16a34a'); shape(c, el(9.6, -28, 2.8, 2.8), '#f1c27d', 1.2);
    shape(c, el(0, -36, 7.6, 7.2), '#f1c27d');
    shape(c, c => { c.moveTo(-8, -36); c.quadraticCurveTo(-9, -46, 0, -45.6); c.quadraticCurveTo(9, -46, 8, -36); c.quadraticCurveTo(4, -41, 0, -40.6); c.quadraticCurveTo(-4, -41, -8, -36); c.closePath(); }, '#16a34a', 1.5);
    dot(c, -2.6, -37.4, 1.2, OL); dot(c, 3, -37.4, 1.2, OL);
    shape(c, el(0.4, -32.6, 2.6, 2.2), '#7f1d1d', 1.1);
    line(c, [-11, -40, -14, -42], OL, 1.2); line(c, [-11.6, -36, -15, -36], OL, 1.2);
  },
  kaiju(c) {
    shape(c, c => { c.moveTo(-14, -12); c.quadraticCurveTo(-34, -10, -40, -2); c.quadraticCurveTo(-28, -3, -12, -4); c.closePath(); }, '#7c3aed');
    shape(c, el(-9, -5, 7, 5), '#6d28d9'); shape(c, el(9, -5, 7, 5), '#6d28d9');
    shape(c, c => { c.moveTo(-17, -6); c.quadraticCurveTo(-22, -36, -8, -48); c.quadraticCurveTo(8, -54, 15, -40); c.quadraticCurveTo(22, -24, 17, -6); c.quadraticCurveTo(0, 0, -17, -6); c.closePath(); }, '#8b5cf6');
    shape(c, el(3, -22, 10, 14), '#ddd6fe', 0);
    c.strokeStyle = '#c4b5fd'; c.lineWidth = 1.2; c.beginPath(); for (let y = -32; y < -10; y += 5) { c.moveTo(-5, y); c.quadraticCurveTo(3, y + 2, 11, y); } c.stroke();
    line(c, [3, -44, 3, -10], '#facc15', 2); c.strokeStyle = '#a16207'; c.lineWidth = 0.8; c.beginPath(); for (let y = -42; y < -11; y += 2.4) { c.moveTo(1.6, y); c.lineTo(4.4, y); } c.stroke();
    shape(c, rr(1.2, -46, 3.6, 5, 1), '#facc15', 1.1);
    for (const [x, y, sz] of [[-16, -30, 6], [-15, -40, 6.6], [-9, -49, 6.6]]) shape(c, poly(x, y, x - sz, y - sz * 0.4, x - sz * 0.2, y + sz * 0.7), '#f472b6', 1.4);
    shape(c, el(17, -28, 5, 3, -0.4), '#8b5cf6'); shape(c, el(15, -20, 4.6, 2.8, 0.3), '#8b5cf6');
    shape(c, el(8, -54, 12, 10), '#8b5cf6');
    shape(c, el(14, -51, 7, 5), '#a78bfa', 1.4);
    dot(c, 15.6, -52, 0.9, OL); dot(c, 18.6, -52, 0.9, OL);
    shape(c, el(4, -59, 4.6, 4.6), '#fff', 1.3); shape(c, el(12, -60, 4, 4), '#fff', 1.3);
    dot(c, 5, -58.4, 1.8, OL); dot(c, 13, -59.4, 1.6, OL);
    c.beginPath(); c.moveTo(10, -47); c.quadraticCurveTo(14, -45, 19, -47.6); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, poly(12, -46.6, 13.4, -44.4, 14.6, -46.4), '#fff', 0.9);
  },
  k_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#374151');
    const lx = y => 14 - ((-6 - y) * 8) / 54;
    c.lineCap = 'round';
    c.strokeStyle = OL; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-14, -6); c.lineTo(-6, -60); c.moveTo(14, -6); c.lineTo(6, -60); c.stroke();
    c.strokeStyle = '#9ca3af'; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#6b7280'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 5; i++) { const ya = -6 - i * 10.8, yb = ya - 10.8, xa = lx(ya), xb = lx(yb); c.moveTo(-xa, ya); c.lineTo(xb, yb); c.moveTo(xa, ya); c.lineTo(-xb, yb); } c.stroke();
    shape(c, el(0, -61, 8, 3), '#4b5563', 1.4);
    c.save(); c.translate(0, -68); c.rotate(-0.35);
    shape(c, rr(-12, -9, 22, 18, 4), '#1f2937');
    line(c, [-8, -9, -8, 9], '#374151', 1.2); line(c, [-3, -9, -3, 9], '#374151', 1.2);
    shape(c, el(10, 0, 4, 9.4), '#fff7d6', 1.6);
    shape(c, el(10, 0, 2.2, 6), '#ffe14d', 0);
    c.restore();
    shape(c, c => starPath(c, -12, -38, 4.6, 2), '#ffcb3d', 1.1);
  },
  k_base(c) {
    shape(c, rr(-58, -9, 116, 10, 3), '#7f1d1d');
    shape(c, c => { c.moveTo(-50, -8); c.lineTo(-50, -54); c.quadraticCurveTo(0, -84, 50, -54); c.lineTo(50, -8); c.closePath(); }, '#e7dcc4');
    c.strokeStyle = '#cbbd9e'; c.lineWidth = 1.2; c.beginPath(); for (let x = -40; x <= 40; x += 10) { c.moveTo(x, -10); c.lineTo(x, -56 - (1 - Math.abs(x) / 50) * 12); } c.stroke();
    shape(c, el(-33, -40, 8, 8), '#1f2937', 1.6); txt(c, '7', -33, -39.4, 10, '#ffcb3d');
    shape(c, rr(-15, -38, 30, 30, 2), '#475569', 1.8);
    c.strokeStyle = '#64748b'; c.lineWidth = 1.2; c.beginPath(); for (let y = -34; y < -9; y += 4) { c.moveTo(-13, y); c.lineTo(13, y); } c.stroke();
    shape(c, el(27, -44, 4.6, 4.6), '#dc2626', 1.4); dot(c, 26, -45, 1.4, '#fecaca');
    shape(c, rr(-38, -100, 76, 26, 4), '#1f2937', 2);
    shape(c, rr(-33, -95, 66, 16, 2), '#fde68a', 1.4);
    txt(c, 'ESTRENO', 0, -86.6, 11, '#b91c1c');
    for (let i = 0; i < 13; i++) { dot(c, -34 + i * 5.66, -98.6, 1.4, '#fff7d6'); dot(c, -34 + i * 5.66, -75.8, 1.4, '#fff7d6'); }
    line(c, [-26, -74, -26, -62], OL, 2.6); line(c, [26, -74, 26, -62], OL, 2.6);
    shape(c, c => starPath(c, -46, -104, 6, 2.6), '#ffcb3d', 1.4); shape(c, c => starPath(c, 46, -106, 5, 2.2), '#ffcb3d', 1.4);
  },
});

;
// Fans Of · Arte: los dibujos de Microblizz (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  // v0.9.15: retratos del CEO de Microblizz y del Presidente de Phony (Modo Jefe)
  ceo(c) {
    shape(c, rr(-9, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6); shape(c, rr(1.5, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6);
    shape(c, el(-5.6, -1.4, 6, 2.6), '#111827', 1.4); shape(c, el(5.6, -1.4, 6, 2.6), '#111827', 1.4);
    shape(c, el(0, -30, 15.5, 15), '#5b6170', 2);
    shape(c, poly(-6, -44, 6, -44, 0, -31), '#fff6ea', 1.4);
    shape(c, poly(-1.8, -42, 1.8, -42, 3, -29, 0, -24, -3, -29), '#e63946', 1.3);
    shape(c, rr(-19, -38, 6.5, 15, 3), '#5b6170', 1.6); shape(c, el(-15.8, -22, 3.4, 3.4), '#f2c7a5', 1.3);
    shape(c, rr(11, -36, 6.5, 13, 3), '#5b6170', 1.6);
    shape(c, rr(9, -24, 17, 13, 2.6), '#7a4d1c', 1.8); line(c, [14, -24, 14, -27, 21, -27, 21, -24], OL, 1.5); otxt(c, '$', 17.5, -17.4, 9, '#9ef07a');
    shape(c, el(0, -52, 10.5, 10.5), '#f2c7a5', 2);
    shape(c, c2 => { c2.moveTo(-10.5, -53); c2.quadraticCurveTo(-9, -65, 2, -63.5); c2.quadraticCurveTo(11, -62, 10.5, -53); c2.quadraticCurveTo(5, -58, -10.5, -53); c2.closePath(); }, '#3b2a1a', 1.6);
    shape(c, rr(-8.6, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); shape(c, rr(1.2, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); line(c, [-1.2, -53.6, 1.2, -53.6], '#111827', 1.3);
    line(c, [-4.4, -46.6, 0, -44.6, 4.4, -46.6], OL, 1.5);
  },
  sp_despido(c) { spBg(c, 'd'); for (const [x, y, rot] of [[-6, -16, -0.3], [6, -28, 0.25]]) { c.save(); c.translate(x, y); c.rotate(rot); shape(c, rr(-11, -7, 22, 14, 1.6), '#fff6ea', 1.8); line(c, [-11, -7, 0, 1, 11, -7], OL, 1.4); shape(c, el(0, 1, 3, 3), '#e63946', 1); c.restore(); } otxt(c, 'FUERA', 0, -40, 7.4, '#fff6ea'); },
  becario(c) {
    shape(c, el(-11.5, -11, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(-10.5, -25, 21, 22, 4), '#aab4c4');
    shape(c, rr(-8.5, -24, 17, 3.2, 1.4), '#d7dee9', 0);
    shape(c, rr(-7.6, -21, 15.2, 9.4, 2.6), '#1b4fc4', 1.6);
    line(c, [-5.2, -16.8, -2, -16.8], '#e8f1ff', 1.5); line(c, [2, -16.8, 5.2, -16.8], '#e8f1ff', 1.5);
    c.beginPath(); c.arc(-3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.moveTo(5.2, -15.1); c.arc(3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.strokeStyle = 'rgba(232,241,255,.6)'; c.lineWidth = 0.9; c.stroke();
    line(c, [-1.4, -13.4, 1.4, -13.4], '#e8f1ff', 1);
    shape(c, c => { c.moveTo(9.3, -23.5); c.quadraticCurveTo(11.8, -20, 9.3, -19); c.quadraticCurveTo(7, -20, 9.3, -23.5); c.closePath(); }, '#8fd3ff', 1);
    line(c, [0, -25, 0, -31], OL, 1.6); shape(c, el(0, -32.2, 2.3, 2.3), '#ff4b5c', 1.4);
    c.beginPath(); c.moveTo(-5.5, -12); c.lineTo(0, -7.6); c.lineTo(5.5, -12); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.3; c.stroke();
    shape(c, rr(-3.4, -8.2, 6.8, 5.4, 1), '#fff', 1.1);
    c.fillStyle = '#2e8bff'; c.fillRect(-2.8, -7.6, 5.6, 1.5);
    shape(c, el(11.6, -10.5, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(10.5, -17.5, 6.4, 7, 1.3), '#fff', 1.4);
    c.beginPath(); c.arc(17.2, -14, 1.9, -1.3, 1.3); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(12.6, -19.5); c.quadraticCurveTo(11.2, -21.5, 12.8, -23.2); c.moveTo(15, -19.5); c.quadraticCurveTo(13.6, -21.5, 15.2, -23.2); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.stroke();
  },
  starbot(c) {
    shape(c, rr(-5, -10, 10, 4.5, 1.6), '#2a3858', 1.4);
    shape(c, el(0, -17.5, 10, 9.5), '#34466e');
    shape(c, c => starPath(c, 0, -16, 3.6, 1.6), '#c8b65a', 1);
    shape(c, el(-11, -23.5, 6.6, 4.7, -0.25), '#4d6496');
    shape(c, el(11, -23.5, 6.6, 4.7, 0.25), '#4d6496');
    c.strokeStyle = 'rgba(235,240,250,.8)'; c.lineWidth = 0.6; c.beginPath();
    for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; c.moveTo(-17, -27); c.lineTo(-17 + Math.cos(a) * 9, -27 + Math.sin(a) * 9); }
    for (const rad of [4, 7]) { for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; const px = -17 + Math.cos(a) * rad, py = -27 + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); } }
    c.stroke();
    shape(c, rr(11, -20, 10.5, 6.2, 2), '#2a3858', 1.6);
    shape(c, el(21.3, -16.9, 1.7, 3), '#33e0ff', 1.1);
    shape(c, el(0, -31, 8.6, 8.2), '#4d6496');
    shape(c, el(0, -31, 6.6, 3.5), '#33e0ff', 1.4);
    c.beginPath(); c.ellipse(-2.4, -32.2, 2, 0.9, -0.2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
    line(c, [4, -38.5, 6.5, -43], OL, 1.4); dot(c, 6.6, -43.6, 1.8, '#ffcb3d');
  },
  fallen(c) {
    shape(c, c => { c.moveTo(1, -50); c.bezierCurveTo(-9, -59, -23, -52, -21, -34); c.bezierCurveTo(-18, -41, -11, -46, -3, -45); c.closePath(); }, '#c94a4a');
    shape(c, poly(15.5, -19, 15.5, -34, 17, -36.5, 18, -33.5, 19.5, -36, 19.5, -19), '#d6dceb', 1.4);
    shape(c, rr(12.5, -20, 10, 3.2, 1.2), '#6b4a2e', 1.4);
    shape(c, el(0, -17, 15, 14.5), '#8d9cc0');
    shape(c, el(-6, -21, 5, 4, -0.3), 'rgba(255,255,255,.25)', 0);
    shape(c, rr(-13, -11, 26, 4.2, 1.6), '#5b6787', 1.4);
    shape(c, el(0, -39, 12.5, 12), '#aeb9d6');
    line(c, [0, -51, 0, -43], OL, 1.4);
    shape(c, rr(-8.2, -41.4, 16.4, 4, 1.6), '#2a1020', 1.4);
    c.fillStyle = '#ff3b3b'; c.fillRect(-6.6, -40.4, 13.2, 2);
    line(c, [4, -30, 5.5, -27.2], OL, 1); line(c, [13, -30, 11.5, -27.2], OL, 1);
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), '#ffcb3d', 0);
    c.save(); c.beginPath(); rrPath(c, 2.5, -27.2, 13, 8, 1.2); c.clip(); c.strokeStyle = OL; c.lineWidth = 1.6;
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(2.5 + i * 4, -19); c.lineTo(2.5 + i * 4 + 8, -27.5); c.stroke(); }
    c.restore();
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), null, 1.4);
    shape(c, c => { c.moveTo(-19, -29); c.lineTo(-2, -29); c.lineTo(-2, -14.5); c.quadraticCurveTo(-4, -4, -10.5, -1); c.quadraticCurveTo(-17, -4, -19, -14.5); c.closePath(); }, '#c9cfe0');
    shape(c, c => starPath(c, -10.5, -17, 5, 2.2), 'rgba(120,130,160,.55)', 0);
    c.beginPath(); c.moveTo(-6, -29); c.lineTo(-8.5, -23); c.lineTo(-5.5, -19); c.lineTo(-9, -12); c.lineTo(-7, -7); c.strokeStyle = '#3e4459'; c.lineWidth = 1.2; c.stroke();
  },
  e_tower(c) {
    shape(c, c => { c.moveTo(-23, -7); c.lineTo(23, -7); c.lineTo(23, -1); c.quadraticCurveTo(0, 6, -23, -1); c.closePath(); }, '#4b556b');
    shape(c, rr(-18, -66, 36, 62, 3), '#26314d');
    shape(c, poly(-18, -66, -12, -72, 23, -72, 18, -66), '#3c4b72', 1.6);
    shape(c, poly(18, -66, 23, -72, 23, -9, 18, -4), '#1c2440', 1.6);
    const leds = ['#33e0ff', '#7be04a', '#2e8bff'];
    for (let i = 0; i < 6; i++) {
      const y = -61 + i * 9.4;
      shape(c, rr(-14, y, 28, 6.4, 1.2), '#18203a', 1);
      for (let j = 0; j < 3; j++) { c.fillStyle = leds[(i + j) % 3]; c.fillRect(-11.5 + j * 4, y + 2.2, 2.4, 2); }
      c.strokeStyle = 'rgba(160,180,220,.35)'; c.lineWidth = 0.8; c.beginPath(); for (let v = 3; v < 11; v += 2) { c.moveTo(v, y + 1.5); c.lineTo(v, y + 5); } c.stroke();
    }
    shape(c, rr(-8, -15, 16, 6.5, 1.5), '#2e8bff', 1.2);
    line(c, [-4, -11.7, 4, -11.7], '#fff', 1); line(c, [0, -14, 0, -9.4], '#fff', 1);
    line(c, [4, -72, 4, -80], OL, 1.8);
    shape(c, el(4, -84, 9.5, 4.5, -0.4), '#c3cbe0', 1.6);
    shape(c, el(4, -84, 2, 1.2, -0.4), '#7d889e', 0);
    shape(c, el(-8, -75.5, 3.6, 3.6), '#33e0ff', 1.4);
  },
  e_base(c) {
    const g = c.createLinearGradient(0, -80, 0, 0); g.addColorStop(0, '#3a7de0'); g.addColorStop(1, '#1d3f8a');
    shape(c, rr(-52, -80, 104, 80, 4), g);
    shape(c, poly(52, -80, 60, -88, 60, -8, 52, 0), '#16306b', 1.8);
    shape(c, poly(-52, -80, -44, -88, 60, -88, 52, -80), '#5b8fe6', 1.8);
    c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 1; c.beginPath();
    for (let x = -39; x <= 40; x += 13) { c.moveTo(x, -77); c.lineTo(x, -38); }
    for (let y = -70; y <= -40; y += 10) { c.moveTo(-50, y); c.lineTo(50, y); }
    c.stroke();
    c.fillStyle = 'rgba(255,240,170,.5)'; for (const [wx, wy] of [[-33, -66], [-7, -56], [19, -66], [32, -46], [-20, -46]]) c.fillRect(wx, wy, 11, 8);
    shape(c, rr(-13, -21, 26, 21, 2), '#0e1a3a', 1.6);
    line(c, [0, -21, 0, 0], '#3a7de0', 1.2);
    shape(c, rr(-43, -36, 86, 13, 3), '#0f1d44', 1.6);
    c.fillStyle = '#e8f1ff'; c.font = '10px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MICROBLIZZ', 0, -29);
    shape(c, rr(-34, -104, 68, 22, 8), '#7d889e');
    shape(c, rr(-7, -100, 14, 10, 2), '#5a6378', 1.2);
    shape(c, rr(-24, -136, 48, 34, 9), '#9aa5ba');
    line(c, [-14, -136, -18, -146], OL, 1.8); dot(c, -18.5, -147, 2.4, '#ff3348');
    line(c, [14, -136, 17, -143], OL, 1.8); dot(c, 17.2, -144, 2, '#c3cbe0');
    shape(c, rr(-14, -111, 28, 7, 2), '#5a6378', 1.4);
    c.strokeStyle = OL; c.lineWidth = 0.9; c.beginPath(); for (let x = -9; x <= 9; x += 4.5) { c.moveTo(x, -110); c.lineTo(x, -105); } c.stroke();
    shape(c, el(-9, -121, 7.5, 7.5), '#2a0d14', 1.6); shape(c, el(-9, -121, 4.5, 4.5), '#ff3348', 0); dot(c, -10.5, -122.5, 1.3, '#ffd0d4');
    shape(c, rr(3, -127, 15, 12, 2), '#f1e3c6', 1.4);
    line(c, [6, -124, 15, -118], '#b89a6e', 1.2); line(c, [15, -124, 6, -118], '#b89a6e', 1.2);
    c.save(); c.translate(0, -93); c.rotate(-0.12);
    c.strokeStyle = '#ff3348'; c.lineWidth = 1.4; c.strokeRect(-21, -5, 42, 10);
    c.fillStyle = '#ff3348'; c.font = '7.5px ' + FONT_D; c.fillText(tr('CANCELADO'), 0, 0.8);
    c.restore();
  },
  e_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#4b556b');
    shape(c, poly(-16, -3, -16, -22, -8, -26, -2, -18, 4, -24, 10, -16, 16, -20, 16, -3), '#26314d');
    shape(c, rr(4, -10, 19, 8, 2), '#3c4b72', 1.6);
    shape(c, el(-18, -4, 8, 3.5, 0.3), '#c3cbe0', 1.4);
    c.fillStyle = '#33e0ff'; c.fillRect(-10, -15, 2.4, 2); c.fillStyle = '#7be04a'; c.fillRect(-5, -12, 2.4, 2);
  },
  /* ---------- bots nuevos de Microblizz ---------- */
  cajabotin(c) {
    shape(c, el(-17.5, -5, 2.6, 2.6), '#ffcb3d', 1.1); shape(c, el(18, -4, 2.6, 2.6), '#ffcb3d', 1.1);
    shape(c, rr(-15, -21, 30, 18, 3), '#2e5bb8');
    c.strokeStyle = '#1d3f8a'; c.lineWidth = 1; c.beginPath(); for (const xx of [-8, 8]) { c.moveTo(xx, -20); c.lineTo(xx, -4); } c.stroke();
    line(c, [-15, -12, 15, -12], '#ffcb3d', 2);
    shape(c, rr(-3.6, -16, 7.2, 8, 1.5), '#ffcb3d', 1.3); txt(c, '?', 0, -11.6, 6.4, '#1d3f8a');
    shape(c, c => { c.moveTo(-14, -21); c.lineTo(14, -21); c.lineTo(13, -26); c.lineTo(-13, -26); c.closePath(); }, '#2a0d14', 0);
    for (let i = -12.5; i < 12; i += 5) { shape(c, poly(i, -21.4, i + 2.5, -24.6, i + 5, -21.4), '#fff', 1); shape(c, poly(i, -26, i + 2.5, -22.8, i + 5, -26), '#fff', 1); }
    shape(c, c => { c.moveTo(-16, -26); c.quadraticCurveTo(-15, -40, 0, -40.5); c.quadraticCurveTo(15, -40, 16, -26); c.closePath(); }, '#3a7de0');
    line(c, [-16, -26.5, 16, -26.5], '#ffcb3d', 2.4);
    shape(c, el(-5.2, -33, 3.2, 3.4), '#fff', 1.2); shape(c, el(5.2, -33, 3.2, 3.4), '#fff', 1.2);
    dot(c, -4.4, -32.6, 1.6, '#ff3348'); dot(c, 6, -32.6, 1.6, '#ff3348');
    line(c, [-8.6, -37.4, -2.6, -35.6], OL, 1.4); line(c, [8.6, -37.4, 2.6, -35.6], OL, 1.4);
  },
  soportebot(c) {
    shape(c, c => { rrPath(c, 10, -46, 17, 10, 3); }, '#fff', 1.4); shape(c, poly(13, -36.5, 12, -33, 16.5, -36.5), '#fff', 1.2);
    txt(c, '¿OFF/ON?', 18.5, -40.8, 3.6, '#1d3f8a');
    line(c, [9, -19, 15, -15], OL, 2.8); line(c, [9, -19, 15, -15], '#aab4c4', 1.4);
    shape(c, c => { c.moveTo(14, -18); c.lineTo(18, -17); c.lineTo(17, -15); c.lineTo(19, -13); c.lineTo(17, -11.4); c.lineTo(15, -14); c.closePath(); }, '#d1d5db', 1.1);
    line(c, [-9, -19, -14, -14], OL, 2.8); line(c, [-9, -19, -14, -14], '#aab4c4', 1.4); shape(c, el(-14.6, -13.4, 2.2, 2.2), '#7be04a', 1.1);
    shape(c, el(0, -18, 11, 10.5), '#4d6496');
    shape(c, el(0, -17.5, 6.2, 6.2), '#33e0ff', 1.3);
    c.beginPath(); c.arc(0, -17, 3.2, -Math.PI / 2 + 0.7, -Math.PI / 2 - 0.7 + Math.PI * 2); c.strokeStyle = '#1d3f8a'; c.lineWidth = 1.5; c.stroke(); line(c, [0, -21.4, 0, -17.6], '#1d3f8a', 1.5);
    shape(c, el(0, -33, 8.6, 7.6), '#aab4c4');
    shape(c, rr(-6.4, -36, 12.8, 6.4, 2), '#1b4fc4', 1.3);
    line(c, [-4.4, -33.4, -1.6, -33.4], '#e8f1ff', 1.3); line(c, [1.6, -33.4, 4.4, -33.4], '#e8f1ff', 1.3);
    c.beginPath(); c.arc(0, -34, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.8; c.stroke();
    shape(c, rr(-11.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2); shape(c, rr(7.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2);
    c.beginPath(); c.moveTo(9.4, -31); c.quadraticCurveTo(8, -27, 3.4, -28); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); dot(c, 3, -28, 1.2, '#ff3348');
  },
  parchebot(c) {
    shape(c, el(-20, -24, 5.8, 10.5, 0.2), '#5b6578'); shape(c, el(20, -24, 5.8, 10.5, -0.2), '#5b6578');
    shape(c, el(-21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5); shape(c, el(21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5);
    shape(c, rr(-17, -41, 34, 37, 7), '#7d889e');
    shape(c, rr(-11, -34, 22, 13, 3), '#1b4fc4', 1.4); txt(c, '80 GB', 0, -27.4, 6.4, '#e8f1ff');
    c.fillStyle = 'rgba(232,241,255,.35)'; c.fillRect(-9, -22.6, 18 * 0.62, 1.6);
    for (const [bx, by, br] of [[-9, -12, -0.5], [10, -37, 0.6], [9, -9, 0.3]]) {
      c.save(); c.translate(bx, by); c.rotate(br); shape(c, rr(-7, -2.4, 14, 4.8, 2.4), '#f2c9a0', 1.2); shape(c, rr(-2.4, -2.4, 4.8, 4.8, 0.8), '#e3b088', 0); dot(c, -1, -0.8, 0.5, '#c99766'); dot(c, 1, 0.8, 0.5, '#c99766'); c.restore();
    }
    shape(c, rr(-10, -55, 20, 15, 4), '#9aa5ba');
    shape(c, rr(-7, -51, 14, 6, 2), '#2a0d14', 1.2);
    for (let i = 0; i < 3; i++) dot(c, -3.6 + i * 3.6, -48, 1.2, '#ff3348');
    line(c, [4, -55, 6, -62], OL, 1.6); shape(c, el(6.2, -63, 2.4, 2.4), '#ffcb3d', 1.1);
  },
  // 6-11-2026: SurvivalBot, el jefe de Microblizz cuando sale de su sede en el Modo Jefe: robot de oficina enorme con traje, corbata roja y chapa de «empleado del mes»
  survivalbot(c) {
    shape(c, rr(-13, -21, 10, 17, 3), '#3e4659'); shape(c, rr(3, -21, 10, 17, 3), '#3e4659');
    shape(c, rr(-16, -7, 14, 7, 2.5), '#20102c', 1.6); shape(c, rr(2, -7, 15, 7, 2.5), '#20102c', 1.6);
    shape(c, rr(-29, -48, 11, 24, 4), '#3e4659'); shape(c, rr(-31, -28, 14, 12, 4), '#aab4c4');
    shape(c, rr(-21, -54, 42, 35, 8), '#3e4659');
    shape(c, c => { c.moveTo(-8, -54); c.lineTo(0, -39); c.lineTo(8, -54); c.closePath(); }, '#ffffff', 1.4);
    shape(c, c => { c.moveTo(-2.3, -50); c.lineTo(2.3, -50); c.lineTo(3.6, -31); c.lineTo(0, -27); c.lineTo(-3.6, -31); c.closePath(); }, '#ff4b5c', 1.3);
    shape(c, rr(-3, -53, 6, 3.6, 1), '#c22a3a', 1.2);
    line(c, [-8, -54, -12, -41, -5, -37], '#2b3245', 2.2); line(c, [8, -54, 12, -41, 5, -37], '#2b3245', 2.2);
    shape(c, rr(8, -35, 10, 6, 1.2), '#ffcb3d', 1.2); c.fillStyle = '#b8860b'; c.fillRect(10, -32.6, 6, 1.2);
    shape(c, rr(18, -48, 11, 24, 4), '#3e4659'); shape(c, rr(17, -28, 15, 13, 4), '#aab4c4');
    line(c, [21, -22, 29, -22], '#7d889e', 1.2);
    shape(c, rr(-5, -58, 10, 5, 1.5), '#aab4c4', 1.3);
    shape(c, rr(-16, -79, 32, 22, 6), '#aab4c4');
    shape(c, rr(-13, -77, 26, 3.4, 1.4), '#d7dee9', 0);
    shape(c, rr(-13, -73, 26, 11, 3), '#20102c', 1.4);
    c.fillStyle = 'rgba(255,75,92,.35)'; c.fillRect(-11, -70.2, 22, 5.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-10, -68.8, 20, 2.6);
    line(c, [-8, -79, -9, -87], OL, 1.6); shape(c, el(-9, -88.6, 2.5, 2.5), '#7df3ff', 1.1);
    line(c, [8, -79, 9, -87], OL, 1.6); shape(c, el(9, -88.6, 2.5, 2.5), '#ffcb3d', 1.1);
  },
  x_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6b7280');
    shape(c, poly(-17, -3, -15, -15, -9, -12, -4, -20, 2, -13, 8, -18, 13, -11, 17, -14, 17, -3), '#9ca3af');
    shape(c, rr(-25, -8, 12, 7, 1.5), '#d1d5db', 1.5); shape(c, rr(11, -7, 14, 6, 1.5), '#d1d5db', 1.5);
    dot(c, -4, -6, 1.6, '#ff3df0'); dot(c, 5, -8, 1.6, '#22e3ff'); dot(c, 0, -3, 1.6, '#ffcb3d');
  },
});

;
// Fans Of · Arte: los dibujos de Phony (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  presi(c) {
    shape(c, rr(-9, -19, 7.5, 18, 2.4), '#1e293b', 1.6); shape(c, rr(1.5, -19, 7.5, 18, 2.4), '#1e293b', 1.6);
    shape(c, el(-5.6, -1.4, 6, 2.6), '#0f172a', 1.4); shape(c, el(5.6, -1.4, 6, 2.6), '#0f172a', 1.4);
    shape(c, el(0, -30, 15, 14.5), '#1e3a8a', 2);
    shape(c, poly(-6, -44, 6, -44, 0, -31), '#fff6ea', 1.4);
    shape(c, poly(-1.8, -42, 1.8, -42, 3, -29, 0, -24, -3, -29), '#ffcb3d', 1.3);
    shape(c, rr(-19, -38, 6.5, 15, 3), '#1e3a8a', 1.6); shape(c, el(-15.8, -22, 3.4, 3.4), '#e8b894', 1.3);
    shape(c, rr(11, -40, 6.5, 13, 3), '#1e3a8a', 1.6);
    c.save(); c.translate(19, -42); c.rotate(-0.25); shape(c, rr(-9, -6, 18, 12, 2), '#334155', 1.6); c.fillStyle = '#ffcb3d'; c.fillRect(-6.5, 0.5, 5, 2.6); otxt(c, '9,99', 2.5, -2.4, 5.2, '#fff6ea'); c.restore();
    shape(c, el(0, -52, 10.5, 10.5), '#e8b894', 2);
    shape(c, c2 => { c2.moveTo(-10.5, -52); c2.quadraticCurveTo(-11, -64, 0, -63.5); c2.quadraticCurveTo(11, -64, 10.5, -52); c2.quadraticCurveTo(9, -57, 0, -58); c2.quadraticCurveTo(-9, -57, -10.5, -52); c2.closePath(); }, '#d1d5db', 1.6);
    shape(c, el(-4, -53, 3.3, 3.1), '#e0f2fe', 1.2); shape(c, el(4, -53, 3.3, 3.1), '#e0f2fe', 1.2); line(c, [-0.8, -53, 0.8, -53], OL, 1.2); dot(c, -4, -52.6, 1.1, OL); dot(c, 4, -52.6, 1.1, OL);
    line(c, [-4.2, -46.2, 0, -45, 4.2, -46.2], OL, 1.5);
  },
  sp_cobro(c) { spBg(c, 'd'); c.save(); c.translate(0, -22); c.rotate(-0.2); shape(c, rr(-15, -9, 30, 19, 3), '#334155', 2); shape(c, rr(-15, -5, 30, 4, 0), '#0f172a', 0); shape(c, rr(-11, 3, 8, 4, 1), '#ffcb3d', 1); c.restore(); otxt(c, '9,99€', 2, -38, 7.6, '#ffe06a'); },
  /* ---------- v0.9.13: Phony y su PayStation (rival de la campaña 2) ---------- */
  descargabot(c) {
    line(c, [-9, -16, -13, -10], OL, 2.6); line(c, [-9, -16, -13, -10], '#cbd5e1', 1.2);
    line(c, [9, -16, 13, -10], OL, 2.6); line(c, [9, -16, 13, -10], '#cbd5e1', 1.2);
    shape(c, rr(-10, -32, 20, 28, 8), '#eef2f7');
    shape(c, rr(-7, -29, 14, 9, 2.4), '#111827', 1.3);
    dot(c, -3, -24.6, 1.6, '#3b82f6'); dot(c, 3, -24.6, 1.6, '#3b82f6');
    shape(c, rr(-7.4, -17, 14.8, 4.6, 2), '#1f2937', 1.2);
    c.fillStyle = '#3b82f6'; c.fillRect(-6.6, -16.2, 13.2 * 0.92, 3);
    txt(c, '99%', 0, -9.4, 4.6, '#1d4ed8');
    line(c, [0, -32, 0, -36], OL, 1.6);
    shape(c, poly(-2.6, -42, 2.6, -42, 2.6, -39.4, 4.6, -39.4, 0, -35, -4.6, -39.4, -2.6, -39.4), '#3b82f6', 1.1);
  },
  licenciabot(c) {
    c.save(); c.translate(14, -20); c.rotate(0.2);
    shape(c, rr(-5, -8, 10, 14, 1), '#fff', 1.4); line(c, [-3, -5, 3, -5], '#9ca3af', 0.9); line(c, [-3, -2.6, 3, -2.6], '#9ca3af', 0.9); line(c, [-3, -0.2, 1.4, -0.2], '#9ca3af', 0.9); dot(c, 2, 3, 1.8, '#dc2626');
    c.restore();
    shape(c, rr(-11, -30, 22, 26, 5), '#1e3a8a');
    shape(c, rr(-8, -26, 16, 10, 2.4), '#111827', 1.3);
    dot(c, -3.4, -21.2, 1.6, '#60a5fa'); dot(c, 3.4, -21.2, 1.6, '#60a5fa');
    line(c, [-3, -18, 3, -18], '#60a5fa', 1);
    shape(c, rr(-11, -10, 22, 3.6, 1.2), '#172554', 1.1);
    shape(c, el(10.6, -18, 3, 3), '#3b82f6', 1.3);
    shape(c, rr(-6, -33, 12, 3, 1), '#ffcb3d', 1.2); shape(c, rr(-6, -45, 12, 3, 1), '#ffcb3d', 1.2);
    shape(c, c => { c.moveTo(-4.6, -42); c.lineTo(4.6, -42); c.lineTo(0.8, -37.6); c.lineTo(4.6, -33); c.lineTo(-4.6, -33); c.lineTo(-0.8, -37.6); c.closePath(); }, 'rgba(200,230,255,.6)', 1.2);
    shape(c, poly(-3, -33, 3, -33, 0, -35.8), '#f59e0b', 0); dot(c, 0, -39.6, 0.8, '#f59e0b');
  },
  plusbot(c) {
    c.save(); c.translate(15, -22); c.rotate(-0.3); shape(c, rr(-6, -4, 12, 8, 1.4), '#ffcb3d', 1.3); c.fillStyle = '#b45309'; c.fillRect(-6, -1.8, 12, 1.6); c.restore();
    line(c, [9, -22, 12, -22], OL, 2.4);
    shape(c, el(0, -24, 12, 11.5), '#0ea5e9');
    shape(c, rr(-7.4, -32, 14.8, 6.6, 3.2), '#e0f2fe', 1.3);
    dot(c, -3, -28.7, 1.4, OL); dot(c, 3.4, -28.7, 1.4, OL);
    shape(c, el(0, -18.4, 5, 4.8), '#fff', 1.2);
    c.fillStyle = '#0284c7'; c.fillRect(-1.1, -21.6, 2.2, 6.4); c.fillRect(-3.2, -19.5, 6.4, 2.2);
    line(c, [-9, -16, -12, -11], OL, 1); shape(c, rr(-20, -11, 14, 6.6, 1.6), '#fff', 1.2); txt(c, '9,99', -13, -7.5, 4.6, '#dc2626');
    c.beginPath(); c.ellipse(0, -38, 7, 2, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.5; c.stroke();
  },
  cobradlc(c) {
    line(c, [13, -22, 21, -18], OL, 3); line(c, [13, -22, 21, -18], '#94a3b8', 1.6);
    shape(c, rr(18, -26, 8, 11, 1.6), '#1f2937', 1.3); shape(c, rr(19.4, -24.6, 5.2, 3.6, 0.8), '#7be04a', 0);
    shape(c, c => { c.moveTo(-15, -4); c.lineTo(-15, -26); c.lineTo(15, -26); c.lineTo(17, -4); c.closePath(); }, '#64748b');
    shape(c, rr(-16, -10, 33, 6, 1.6), '#475569', 1.4);
    dot(c, 0.5, -7, 1.2, '#ffcb3d');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) shape(c, rr(-12 + j * 5.6, -23 + i * 4.4, 4, 3, 0.8), j === 3 ? '#f87171' : '#e2e8f0', 0.8);
    shape(c, rr(-11, -42, 22, 15, 3), '#334155');
    shape(c, rr(-8, -39, 16, 9, 2), '#111827', 1.2);
    txt(c, '€', -3.6, -34, 6.6, '#7be04a'); txt(c, '€', 3.6, -34, 6.6, '#7be04a');
    line(c, [-6.4, -38, -1.6, -37], '#7be04a', 1.1); line(c, [6.4, -38, 1.6, -37], '#7be04a', 1.1);
    shape(c, rr(-5, -49, 8, 8, 0.6), '#fff', 1.1); line(c, [-3.4, -46.6, 1.4, -46.6], '#9ca3af', 0.8); line(c, [-3.4, -44.6, 1.4, -44.6], '#9ca3af', 0.8);
  },
  servidorbot(c) {
    c.lineWidth = 3.4; c.strokeStyle = OL; c.beginPath(); c.moveTo(-16, -40); c.quadraticCurveTo(-26, -30, -22, -16); c.moveTo(16, -40); c.quadraticCurveTo(26, -30, 22, -16); c.stroke();
    c.lineWidth = 1.8; c.strokeStyle = '#facc15'; c.beginPath(); c.moveTo(-16, -40); c.quadraticCurveTo(-26, -30, -22, -16); c.stroke(); c.strokeStyle = '#3b82f6'; c.beginPath(); c.moveTo(16, -40); c.quadraticCurveTo(26, -30, 22, -16); c.stroke();
    shape(c, rr(-25, -17, 6, 5, 1), '#9ca3af', 1.2); shape(c, rr(19, -17, 6, 5, 1), '#9ca3af', 1.2);
    shape(c, rr(-17, -56, 34, 52, 3), '#1f2937');
    for (let i = 0; i < 6; i++) { const y = -52 + i * 7.6; shape(c, rr(-13, y, 26, 5.4, 1), '#111827', 1); for (let j = 0; j < 4; j++) { c.fillStyle = ['#22c55e', '#3b82f6', '#22c55e', '#f59e0b'][(i + j) % 4]; c.fillRect(-11 + j * 3.2, y + 1.8, 1.8, 1.8); } c.fillStyle = 'rgba(160,180,220,.35)'; c.fillRect(3, y + 2, 8, 1.2); }
    shape(c, el(-5, -48.6, 3, 2.6), '#fff', 1.1); shape(c, el(5, -48.6, 3, 2.6), '#fff', 1.1); dot(c, -4.2, -48.4, 1.2, '#ef4444'); dot(c, 5.8, -48.4, 1.2, '#ef4444');
    line(c, [-8, -52.4, -2.6, -51], OL, 1.4); line(c, [8, -52.4, 2.6, -51], OL, 1.4);
    c.save(); c.translate(0, -27); c.rotate(-0.08); shape(c, rr(-16, -4.6, 32, 9.2, 1.4), '#facc15', 1.4); c.fillStyle = OL; for (let i = -14; i < 16; i += 5) { c.beginPath(); c.moveTo(i, 4.6); c.lineTo(i + 3, -4.6); c.lineTo(i + 5, -4.6); c.lineTo(i + 2, 4.6); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-5, -60, 10, 4, 1), '#374151', 1.2);
    shape(c, c => { c.moveTo(-4.4, -60); c.quadraticCurveTo(-4.4, -66, 0, -66); c.quadraticCurveTo(4.4, -66, 4.4, -60); c.closePath(); }, '#ef4444', 1.3);
    dot(c, -1.4, -62.6, 1, 'rgba(255,255,255,.8)');
  },
  remasterbot(c) {
    shape(c, el(-20, -26, 5, 8, 0.2), '#8b8b8b');
    shape(c, rr(-18, -44, 36, 38, 7), '#8b8b8b');
    c.save(); c.beginPath(); rrPath(c, -18, -44, 36, 38, 7); c.clip();
    c.fillStyle = '#e11d48'; c.fillRect(0, -50, 30, 50);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(4, -41, 3.4, 28);
    c.fillStyle = '#a16207'; for (const [x, y] of [[-12, -36], [-8, -20], [-14, -14]]) { c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill(); }
    c.restore();
    shape(c, rr(-18, -44, 36, 38, 7), null, 2.2);
    line(c, [16, -26, 26, -40], OL, 3.4); line(c, [16, -26, 26, -40], '#a16207', 1.8); shape(c, rr(22, -48, 8, 9, 1.4), '#e11d48', 1.3);
    shape(c, el(16, -24, 4, 4), '#e11d48', 1.3);
    shape(c, rr(-12, -58, 24, 15, 4), '#8b8b8b');
    c.save(); c.beginPath(); rrPath(c, -12, -58, 24, 15, 4); c.clip(); c.fillStyle = '#e11d48'; c.fillRect(0, -60, 14, 18); c.restore();
    shape(c, rr(-12, -58, 24, 15, 4), null, 2);
    dot(c, -5, -51, 2, '#fde047'); dot(c, 5, -51, 2, '#fde047');
    c.save(); c.translate(-8, -28); c.rotate(-0.2); shape(c, rr(-8, -4.4, 16, 8.8, 1.4), '#fff', 1.3); txt(c, '70 €', 0, 0.4, 5.8, '#dc2626'); c.restore();
  },
  y_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#1f2937');
    shape(c, rr(-15, -72, 30, 65, 5), '#334155');
    shape(c, rr(-15, -72, 5, 65, 2), '#475569', 0); line(c, [-10, -70, -10, -10], '#94a3b8', 1);
    shape(c, rr(-15, -72, 30, 65, 5), null, 2.2);
    shape(c, rr(-9, -64, 18, 11, 2), '#0f172a', 1.4); txt(c, '€', -3, -58.4, 8, '#ffcb3d'); txt(c, '€', 4, -58.4, 8, '#ffcb3d');
    shape(c, rr(-3, -46, 6, 14, 2), '#111827', 1.4); line(c, [0, -44, 0, -34], '#ffcb3d', 1.6);
    shape(c, rr(-10, -26, 14, 3, 1), '#94a3b8', 1); line(c, [-12, -30, 5, -20], '#dc2626', 1.6);
    shape(c, rr(-11, -16, 22, 4, 1.4), '#ffcb3d', 1.2);
    shape(c, el(0, -80, 9, 7), '#111827');
    shape(c, el(4.6, -80, 4, 4), '#ffcb3d', 1.3); dot(c, 5.4, -81, 1.3, '#fff7d6');
    line(c, [-4, -86, -7, -93], OL, 1.6); dot(c, -7.2, -93.6, 1.8, '#ffcb3d');
  },
  y_base(c) {
    shape(c, rr(-58, -10, 116, 11, 3), '#1f2937');
    shape(c, rr(-52, -66, 104, 57, 7), '#334155');
    shape(c, rr(-52, -66, 104, 9, 4), '#475569', 0); line(c, [-48, -57, 48, -57], '#94a3b8', 1.2);
    shape(c, rr(-52, -66, 104, 57, 7), null, 2.2);
    line(c, [-52, -15, 52, -15], '#ffcb3d', 2.4);
    shape(c, rr(-14, -36, 28, 22, 3), '#0f172a', 1.8); line(c, [0, -36, 0, -15], '#ffcb3d', 1.2);
    shape(c, rr(-46, -50, 28, 4, 1.4), '#94a3b8', 1.2);
    line(c, [-48, -56, -16, -41], '#dc2626', 2.4);
    c.save(); c.translate(-31, -27); c.rotate(-0.1); shape(c, rr(-17, -5, 34, 10, 2), '#fff', 1.4); txt(c, 'SIN LECTOR', 0, 0.5, 6, '#dc2626'); c.restore();
    shape(c, rr(22, -52, 24, 30, 3), '#0f172a', 1.6); shape(c, rr(32, -48, 4, 12, 1.4), '#111827', 1.1); line(c, [34, -47, 34, -37], '#ffcb3d', 1.6);
    txt(c, 'PAGA AQUÍ', 34, -28, 4.6, '#ffcb3d');
    shape(c, rr(-34, -98, 68, 24, 5), '#111827', 2);
    txt(c, 'PHONY', 0, -86, 14, '#ffcb3d');
    line(c, [-28, -78.6, 28, -78.6], '#dc2626', 1.6);
    line(c, [-20, -74, -20, -66], OL, 2.6); line(c, [20, -74, 20, -66], OL, 2.6);
    line(c, [0, -98, 0, -114], OL, 3); shape(c, el(0, -118, 4.4, 4.4), '#ffcb3d', 1.4);
    for (const [x, y] of [[-46, -88], [44, -94]]) { shape(c, el(x, y, 5.4, 5.4), '#ffcb3d', 1.4); txt(c, '€', x, y + 0.4, 6.4, '#a16207'); }
  },
});

;
// Fans Of · Arte: las cajas de cada sprite, buildSprites y drawVector (se carga después de todos los dibujos)
'use strict';
// sprite box: [width, height, anchorX, anchorY]
Object.assign(BOX, {
  squirrel: [60, 56, 30, 50], fox: [70, 62, 35, 56], bunny: [90, 96, 45, 88],
  becario: [52, 48, 26, 42], starbot: [60, 58, 28, 52], fallen: [70, 66, 35, 60],
  beaver: [56, 56, 28, 50], meercat: [64, 60, 32, 54], junkcoon: [66, 60, 33, 54], mechavaca: [84, 78, 42, 70], vaca: [52, 50, 26, 44],
  necrolord: [84, 92, 42, 84], skeleton: [44, 40, 22, 36], zombie: [54, 50, 27, 44], ghostmage: [62, 66, 31, 60], banshee: [64, 60, 32, 54], skullknight: [76, 78, 38, 70], stitchbrute: [92, 84, 46, 76],
  u_tower: [70, 96, 35, 90], u_base: [124, 128, 62, 120], u_rubble: [64, 40, 32, 30],
  twitchking: [86, 92, 43, 84], subswarm: [44, 42, 22, 38], hypebeast: [56, 56, 28, 50], viralbot: [60, 58, 30, 52], snackmom: [62, 60, 31, 54], hypetrain: [86, 68, 43, 62], banhammer: [86, 82, 43, 74],
  epicchampion: [90, 96, 45, 88], cupidarcher: [60, 58, 30, 52], hoplite: [56, 58, 28, 52], shieldmaiden: [66, 66, 33, 58], thundergod: [70, 72, 35, 64], medusa: [64, 62, 32, 54], minotaur: [86, 84, 43, 76],
  cybermarine: [88, 90, 44, 82], drone: [44, 40, 22, 36], nanobot: [40, 36, 20, 32], cyberninja: [60, 56, 30, 50], techdroid: [60, 58, 30, 52], hackerkid: [56, 52, 28, 46], neonsniper: [72, 58, 36, 52], siegemech: [92, 82, 46, 74],
  memelord: [84, 90, 42, 82], suchdog: [56, 52, 28, 46], gifblaster: [60, 56, 30, 50], synthcat: [64, 56, 32, 50], trollbot: [70, 66, 35, 58], stonks: [64, 64, 32, 56], chonkcat: [92, 80, 46, 72],
  s_tower: [70, 100, 35, 94], s_base: [124, 124, 62, 116], h_tower: [70, 108, 35, 102], h_base: [130, 128, 65, 120], c_tower: [70, 96, 35, 90], c_base: [130, 124, 65, 116], m_tower: [70, 100, 35, 94], m_base: [124, 128, 62, 120], x_rubble: [64, 40, 32, 30],
  p_tower: [70, 96, 35, 90], p_base: [124, 120, 62, 112], e_tower: [64, 100, 32, 94], e_base: [140, 162, 70, 154],
  p_rubble: [64, 40, 32, 30], e_rubble: [64, 40, 32, 30],
  cajabotin: [64, 56, 32, 50], soportebot: [60, 60, 30, 54], parchebot: [80, 74, 40, 66], survivalbot: [70, 98, 35, 92],
  vikingo: [96, 96, 48, 88], vikingsquad: [52, 52, 26, 46], swarmbug: [44, 34, 20, 30], retromarine: [72, 62, 34, 56], ghostagent: [72, 56, 30, 50], rockracer: [64, 40, 32, 34], titanbeta: [96, 84, 48, 76],
  o_tower: [70, 100, 35, 94], o_base: [124, 124, 62, 116],
  descargabot: [44, 50, 22, 44], licenciabot: [56, 56, 26, 50], plusbot: [56, 52, 26, 46], cobradlc: [64, 62, 30, 56], servidorbot: [76, 76, 38, 70], remasterbot: [80, 72, 38, 64],
  y_tower: [70, 104, 35, 98], y_base: [130, 132, 65, 124],
  directora: [92, 86, 44, 78], extras: [40, 42, 20, 38], doble: [52, 52, 26, 46], heroe: [56, 60, 28, 56], detective: [58, 58, 26, 52], spoiler: [56, 56, 26, 50], kaiju: [100, 80, 54, 72],
  k_tower: [70, 96, 35, 90], k_base: [124, 120, 62, 112],
  progamer: [90, 88, 42, 80], noobs: [40, 44, 20, 40], speedrunner: [56, 50, 28, 46], modder: [56, 56, 26, 50], coleccionista: [60, 56, 30, 50], ragequitter: [60, 70, 28, 64], recreativa: [76, 80, 38, 72],
  g_tower: [70, 92, 35, 86], g_base: [124, 116, 62, 108],
  // v0.9.15: gashapón de cartas
  ceo: [60, 72, 26, 68], presi: [60, 72, 26, 68], sp_crunch: [56, 54, 28, 50], sp_review: [56, 54, 28, 50], huron: [64, 56, 32, 50], sombra: [62, 60, 31, 54], hater: [64, 64, 30, 58], arpia: [64, 60, 32, 54], dron: [56, 50, 28, 44], clickbait: [52, 56, 26, 50], campero: [60, 58, 30, 52], espia: [56, 60, 28, 54], paparazzi: [60, 60, 26, 54], sp_bellotas: [56, 54, 28, 50], sp_botiquin: [56, 54, 28, 50], sp_pulgas: [56, 54, 28, 50], sp_lapidas: [56, 54, 28, 50], sp_formol: [56, 54, 28, 50], sp_eternas: [56, 54, 28, 50], sp_donaciones: [56, 54, 28, 50], sp_merienda: [56, 54, 28, 50], sp_baneo: [56, 54, 28, 50], sp_rayo: [56, 54, 28, 50], sp_ambrosia: [56, 54, 28, 50], sp_nerfeo: [56, 54, 28, 50], sp_orbital: [56, 54, 28, 50], sp_nanobots: [56, 54, 28, 50], sp_update: [56, 54, 28, 50], sp_gatos: [56, 54, 28, 50], sp_likes: [56, 54, 28, 50], sp_confusion: [56, 54, 28, 50], sp_critico: [56, 54, 28, 50], sp_energetica: [56, 54, 28, 50], sp_ping: [56, 54, 28, 50], sp_cartuchos: [56, 54, 28, 50], sp_parchefan: [56, 54, 28, 50], sp_cancelado: [56, 54, 28, 50], sp_taquilla: [56, 54, 28, 50], sp_maquillaje: [56, 54, 28, 50], sp_remake: [56, 54, 28, 50], sp_despido: [56, 54, 28, 50], sp_cobro: [56, 54, 28, 50],
});
const SPR = {};
function buildSprites() {
  for (const key in ART) {
    const [w, h, ax, ay] = BOX[key];
    const c = document.createElement('canvas'); c.width = Math.ceil(w * RES); c.height = Math.ceil(h * RES);
    const x = c.getContext('2d'); x.scale(RES, RES); x.translate(ax, ay); x.lineJoin = 'round'; x.lineCap = 'round';
    ART[key](x);
    if (!key.endsWith('_rubble')) {   // v0.9.8: luz suave arriba y sombra abajo para dar volumen
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
      const sg = x.createLinearGradient(0, 0, 0, c.height);
      sg.addColorStop(0, 'rgba(255,248,225,.24)'); sg.addColorStop(0.4, 'rgba(255,248,225,0)'); sg.addColorStop(0.66, 'rgba(40,10,60,0)'); sg.addColorStop(1, 'rgba(40,10,60,.3)');
      x.fillStyle = sg; x.fillRect(0, 0, c.width, c.height); x.restore();
    }
    const wc = document.createElement('canvas'); wc.width = c.width; wc.height = c.height;
    const wx = wc.getContext('2d'); wx.drawImage(c, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#fff'; wx.fillRect(0, 0, wc.width, wc.height);
    let gc = null;
    if (TYPES[key]) { gc = document.createElement('canvas'); gc.width = c.width; gc.height = c.height; const gx = gc.getContext('2d'); gx.drawImage(c, 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#9aa3a0'; gx.fillRect(0, 0, gc.width, gc.height); }
    SPR[key] = { c, w: wc, g: gc, wd: w, ht: h, ax, ay };
  }
}
// draw a character straight from vectors (sharp at any size: cards and title)
function drawVector(c, key, x, y, h, flip = 1) {
  const sc = h / (TYPES[key] ? TYPES[key].top : TOPS[key]);
  c.save(); c.translate(x, y); c.scale(sc * flip, sc); c.lineJoin = 'round'; c.lineCap = 'round'; ART[key](c);
  const T = TYPES[key];
  if (T && T.foot) { for (const fx of [-0.4, 0.4]) { const r = CFG.units[key].r; c.beginPath(); c.ellipse(fx * r, -1, r * 0.3, r * 0.19, 0, 0, Math.PI * 2); c.fillStyle = T.foot; c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); } }
  c.restore();
}

/* ---------- arena background (painted once) ---------- */

;
// Fans Of · Arte: los colores del campo de cada facción (los usan los dos juegos)
'use strict';
// tu mitad del campo cambia según la facción
const THEMES = {
  animales:  { grad: ['#6eb646', '#70c24b', '#5aae3b'], greens: ['#4f9a35', '#5fae3e', '#86cf5a', '#3f8a2d', '#9bdc6a'], hedge: ['#3f8a35', '#5fae4a'], cap: '#e2463b', capDot: '#fff', title: ['#5fae3e', '#7cc957'] },
  nomuertos: { grad: ['#6a9a52', '#587f4c', '#4c6e47', '#3d5a40'], greens: ['#3e5e3a', '#4f7046', '#62815a', '#33502f', '#6f8f62'], hedge: ['#2f4a35', '#466b4a'], cap: '#8a4fd0', capDot: '#c8ffe0', title: ['#4c6e47', '#62815a'] },
  streamers: { grad: ['#5fae62', '#58a660', '#4b9658'], greens: ['#3f8a4a', '#4f9a55', '#7ac76a', '#357a40', '#8fd87a'], hedge: ['#357852', '#4f9a68'], cap: '#a855f7', capDot: '#f5d0fe', title: ['#4f9a55', '#6fbf6a'] },
  heroes:    { grad: ['#8cbf4a', '#94c652', '#7fb342'], greens: ['#6f9a35', '#86b043', '#a6cf5e', '#5f8a2d', '#b8dc70'], hedge: ['#5d8a35', '#7aa848'], cap: '#f59e0b', capDot: '#fff7d6', title: ['#86b043', '#a6cf5e'] },
  ciber:     { grad: ['#4f8068', '#46735e', '#3a604f'], greens: ['#2f5a48', '#3e6b56', '#5a8a72', '#26493b', '#6a9c84'], hedge: ['#28463f', '#3d6359'], cap: '#22e3ff', capDot: '#e0faff', title: ['#3e6b56', '#5a8a72'] },
  memes:     { grad: ['#7acb48', '#80d24e', '#6cc03e'], greens: ['#5aae3b', '#6cc04a', '#96df66', '#4a9a32', '#a8ec74'], hedge: ['#3f9a35', '#62bd4c'], cap: '#ff3df0', capDot: '#fff', title: ['#6cc04a', '#96df66'] },
  gamer:     { grad: ['#58b06a', '#5cb870', '#4ea464'], greens: ['#3f8f50', '#4fa060', '#7bcf86', '#358045', '#8fdc96'], hedge: ['#2f7a4a', '#4a9a62'], cap: '#22c55e', capDot: '#fff', title: ['#4fa060', '#7bcf86'] },
  olvidados: { grad: ['#93a36a', '#8a9a62', '#7b8b56'], greens: ['#6f7f4a', '#7f8f55', '#9aa86a', '#5f6f3f', '#a8b478'], hedge: ['#5f6f45', '#7d8c5a'], cap: '#a16207', capDot: '#fde68a', title: ['#7f8f55', '#9aa86a'] },
  pop:       { grad: ['#6cc04a', '#72c850', '#62b440'], greens: ['#4f9a35', '#62b440', '#8fd86a', '#438a2d', '#a2e47c'], hedge: ['#3f8a35', '#5fae4a'], cap: '#dc2626', capDot: '#fff', title: ['#62b440', '#8fd86a'] },
};

;
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

;
// Fans Of · La serie: frases de humor que valen para cualquier juego (el chat falso en directo y las del final de la partida).
// Las que hablan de algo que solo existe en un juego (sus cartas, sus jefes, sus modos) van en ese juego.
'use strict';
/* ---------- chat falso en directo: quién escribe y qué dice según lo que pasa ({yo} = el jugador, {X} = una carta) ---------- */
const CHAT_USERS = [['ConejoFan_88', '#ffb04f'], ['LagLord', '#63cfe0'], ['ExDeMicroblizz', '#7da8ff'], ['TioDelPase', '#ffe14d'], ['DespedidoUnLunes', '#ff6b7a'], ['NerfEsto', '#d08cff'], ['GemaPerdida', '#ff8fd8'], ['Ardilla_Rabiosa', '#ff9a3c'], ['ClipItPls', '#9ef07a'], ['MamaDelStreamer', '#fda4af'], ['Becario_42', '#a3e635'], ['ElCEO_Real', '#60a5fa'], ['ZorroSigiloso', '#fb923c'], ['ParcheDia1', '#c4b5fd'], ['CAOSenjoyer', '#e879f9'], ['ModCansado', '#5ef2c0']];
const CHAT = {
  start: ['¡vamos {yo}!', 'he venido solo por {yo}', '{yo} contra Microblizz, me lo pido', '¡Empieza! A ver si hoy gana alguien que no sea Microblizz', 'primer', 'hola desde el trabajo 👀', 'llego tarde, ¿qué me he perdido?', '¡vamos rebelión!'],
  idle: ['mi abuela juega mejor (y tiene 90 años)', 'POV: eres un becario de Microblizz', 'el chat está más vivo que los servidores de Microblizz', 'yo solo vengo por la música', 'apuesto 100 gemas a que gana', '¿dónde se compra el CAOS?', 'el CEO de Microblizz no sabe jugar a su propio juego', 'esto es mejor que la tele', 'nunca había visto tanto caos junto', 'nerf conejo', '¿esto es pay to win?', '¿cuándo sale para móvil?', 'mi primo trabaja en Microblizz y dice que todo va bien', 'mod, banéalo', 'primera vez aquí, ¿de qué va esto?', 'LOL', '¿quién va ganando?', 'jajaja el becario', 'pon música', '¿se puede jugar con mando?', 'el CEO es mi tío, no digáis nada', 'hype hype hype', '¿alguien ha leído los términos y condiciones?', 'esto es mejor que lo de Microblizz', 'Microblizz ha vuelto a subir el precio de las gemas', '¿el pase de batalla merece la pena?', 'Kappa', 'ese carril está solo', 'más ardillas, menos anuncios', 'Microblizz ha cerrado otro juego hoy', 'Microblizz compró mi juego favorito y lo cerró 😭', '¿cuántos juegos ha cerrado ya Microblizz?'],
  towerP: ['¡{yo} no perdona!', '{yo} está on fire 🔥', '¡a por la siguiente!', 'una torre menos, un despido más para Microblizz', '¡TORRE! 🔥', 'Microblizz: «esa torre nos sobraba»', 'F por la torre', 'clip it!!', 'eso le ha dolido al CEO en la cartera', 'otra torre cerrada, como sus juegos jajaja'],
  towerE: ['eso ha dolido', 'bueno… quedan más torres', 'uff', 'skill issue', 'eso pasa por no comprar el pack', 'F', '¡defiende ese carril!', 'Microblizz lo celebra subiendo los precios'],
  leader: ['¡que salga el jefe!', 'ya viene el bueno', '¡LÍDER EN PISTA!', 'ahora sí'],
  boss: ['¿otra vez despidos?', 'el jefe despide a todo el mundo', 'eso es pay to win', 'el jefe está chetado', 'nerf jefe ya'],
  phase2: ['FASE 2 😱', 'se viene lo gordo', 'se ha enfadado el jefe'],
  x2: ['¡CAOS x2! ahora sí', 'último minuto, nervios', '🍿🍿🍿'],
  win: ['GG {yo} 👑', '{yo} para CEO', 'Microblizz quiere fichar a {yo} (para despedirle)', 'Microblizz va a cerrar este juego por envidia', 'el CEO ha tirado el café al ver esto', 'GG EZ', '¡VAMOOOS!', 'Microblizz dirá que lo tenía planeado', 'clip para TikTok', 'GG WP', '¡fuera robots!'],
  // v0.9.12: el chat comenta lo que pasa en la partida
  deploy: ['¡{X} al campo!', '{X} entra con ganas', 'me encanta {X}', '¿{X}? buena elección', 'con {X} esto se pone interesante', 'allá va {X}'],
  enemyBig: ['¡cuidado, que viene {X}!', 'ojo con ese {X}', 'Microblizz saca a {X}, se viene lo gordo', '{X} en camino, ¡defiende!'],
  multikill: ['¡MULTIKILL! 🔥', '¡triple despido!', 'eso ha sido un recorte de plantilla, pero al revés', 'clip it, clip it', '¡qué limpieza!'],
  leaderDown: ['F por {X} 😢', '{X} vuelve enseguida, tranquilos', 'nooo, {X}', 'se ha caído {X}, ¡aguantad!'],
  eLeaderDown: ['¡adiós, {X}!', '{X}, a la calle', '¡{X} despedido!', 'jajaja {X} fuera'],
  kamikaze: ['¡BOOM! 💥', 'el castor ha cobrado su finiquito', 'eso le ha dolido a la torre', 'boom boom boom'],
  stun: ['¡los ha congelado a todos! 🥶', 'eso es un recorte de movimiento', 'Microblizz: «aquí no se mueve nadie»', 'congelados como el sueldo'],
  full: ['¡gasta el CAOS!', '10 de CAOS y quieto 😴', 'tienes el CAOS a tope, ¡saca algo!', 'ese CAOS no se gasta solo'],
  afk: ['¿AFK?', '¿se ha dormido?', 'hola?? ¿hay alguien jugando?', 'se ha ido a por un café'],
  baseLowE: ['¡que se cae la sede! 🔥', '¡último empujón!', 'la sede está temblando', 'Microblizz ya prepara el comunicado'],
  baseLowP: ['¡defiende la base!', 'esto se pone feo', 'pon algo delante, ¡rápido!', 'que no entren, que no entren'],
  comeback: ['¡REMONTADA! 🔥', '¡empate! ¡qué partida!', 'nunca dudé (mentira)', 'esto no se acaba hasta que se acaba'],
  close: ['esto se decide al final 😬', 'nervios', 'empate y casi sin tiempo', 'que alguien tire una torre ya'],
  heal: ['¡la curandera está en todo!', 'curas gratis, no como en Microblizz', 'menos mal que hay enfermera', 'esa curación ha salvado la partida'],
  stealth: ['¿de dónde ha salido ese?', '¡SORPRESA!', 'nadie lo ha visto venir', 'golpe por la espalda, clásico'],
  revive: ['¡se levanta! 🧟', 'ni muerto se rinde', 'Renacer: el mejor seguro de vida', 'vuelve del más allá'],
  ability: ['eso es una habilidad del gashapón 😮', '¿qué ha sido eso?', 'menuda suerte en las cápsulas', 'esa habilidad está rotísima'],
  hard: ['en Difícil hasta los becarios pegan fuerte', '¿Difícil? a ver cuánto aguanta', 'su líder va equipado hasta los dientes', 'aquí sin subir cartas no se gana'],
  mythic: ['¿Mítica? valiente 😱', 'modo mítico: aquí no gana nadie', 'la ruleta de esta semana es cruel', 'esto es para los que no duermen'],
  lose: ['ánimo {yo}, mañana más', '{yo} ha sido despedido… solo de esta partida', 'mañana más', 'Microblizz: «esto lo arreglamos en el próximo parche»', 'GG', 'nerf Microblizz', 'la culpa es del lag', 'en la próxima sí', 'F en el chat', 'compra el pack (es broma)'],
  // v0.9.13
  sequel: ['¡SECUELA! 🎬', 'nadie la pidió, pero ahí está la 2', 'la secuela siempre vuelve', 'esto pide tercera parte'],
  remaster: ['¿otra vez? ¿y a 70 €? 😤', 'remaster = mismo juego, nuevo precio', 'ese robot ya lo había comprado', 'Phony lo vuelve a vender, como siempre'],
  shieldwall: ['¡MURO DE ESCUDOS! 🛡️', 'ese vikingo protege a todos', 'barrera dorada, qué bonito'],
  action: ['¡ACCIÓN! 🎬', 'la Directora lo tiene todo controlado', 'ahora sí, a toda velocidad'],
  expire: ['jajaja, le ha caducado la licencia', 'eso pasa por alquilar', 'ni la licencia les dura', 'contenido no disponible en tu región 😂'],
  sub: ['¿otra vez me cobran? 😡', 'Phony cobrando la suscripción en plena partida', 'pago y pago y sigo sin disco', 'cancela la suscripción, ¡ya!'],
};
/* ---------- la frase del final: si ganas (p), si pierdes (e) o si hay empate (d), contra Microblizz y contra Phony ---------- */
const QUOTES = {
  p: ['Microblizz anuncia que cerrará otro juego para recuperar el dinero.', 'SurvivalBot ha sido cancelado. Otra vez.', 'Microblizz promete arreglar su robot… dentro de diez años.'],
  e: ['Microblizz ha cerrado tu facción. Tus cosas están en esa caja.', 'Microblizz te da las gracias por tu dinero.', 'Error 37: no se pudo conectar con la victoria.'],
  d: ['Empate. Microblizz dirá que ha ganado.'],
};
const QUOTES_PH = {
  p: ['Phony anuncia que subirá la suscripción para compensar la derrota.', 'La PayStation ha sido devuelta. Sin ticket.', 'Phony promete volver a poner lector de discos… en la PayStation 7.'],
  e: ['Phony te ha quitado la licencia de la victoria.', 'Phony te da las gracias por tu suscripción.', 'Error de conexión: no se pudo cargar la victoria.'],
  d: ['Empate. Phony te cobrará la revancha.'],
};

;
// Fans Of · La serie: los iconos que se repiten en todos los juegos (monedas, ranuras, pasivas, estrellas) y el color de cada facción.
// Son dibujos escritos como texto (SVG), listos para meterlos en el HTML de un botón o de una lista.
'use strict';
/* ---------- monedas y premios ---------- */
const COIN_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.8"/><circle cx="10" cy="10" r="5" fill="none" stroke="#c48a10" stroke-width="1.4"/><path d="M10 6.8v6.4" stroke="#c48a10" stroke-width="1.6" stroke-linecap="round"/></svg>';
const GEM_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10l4 5-9 10L1 8z" fill="#ff5fd2" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M1 8h18M7 3l3 15M13 3l-3 15" stroke="#b81e8f" stroke-width="1" fill="none"/></svg>';
const TICKET_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 18 6v2a2 2 0 0 0 0 4v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14v-2a2 2 0 0 0 0-4z" fill="#7df3ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 4.5v11" stroke="#20102c" stroke-width="1.2" stroke-dasharray="1.6 1.6"/></svg>';
const CHEST_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9h14v7.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 16.5z" fill="#c2772d" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 9V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2z" fill="#e0a050" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 8h3v4h-3z" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.2"/></svg>';
/* ---------- inventario: una ranura por tipo de objeto y el candado de las copias bloqueadas ---------- */
const SLOT_SVG = {
  weapon: '<svg viewBox="0 0 24 24"><path d="M5 19l3-3M7 21l-4-4M8 16L19 5l1-2-2 1L7 15z" stroke="#20102c" stroke-width="2" fill="#cdd5e0" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  head: '<svg viewBox="0 0 24 24"><path d="M4 16a8 8 0 0 1 16 0v2H4z" fill="#cdd5e0" stroke="#20102c" stroke-width="2" stroke-linejoin="round"/><path d="M8 18v-3h8v3" stroke="#20102c" stroke-width="2" fill="none"/></svg>',
  acc: '<svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="12" rx="3" fill="#cdd5e0" stroke="#20102c" stroke-width="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="#20102c" stroke-width="2" fill="none"/></svg>',
};
const LOCK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="#ffcb3d" stroke="#20102c" stroke-width="1.4"/><path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" stroke="#20102c" stroke-width="1.6" fill="none"/></svg>';
/* ---------- pasivas de las facciones ---------- */
const FLAME_SVG = '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 10c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1.5-3 .5 1 1 1.5 1.5 1.5 0-1.5-.5-2.5 0-3.5z" fill="#ff5a2a"/></svg>';
const SOUL_SVG = '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M2 18V8a6 6 0 0 1 12 0v10l-2.5-2-2 2-1.5-2-1.5 2-2-2z" fill="#c8ffe9" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6" cy="9" r="1.4" fill="#20102c"/><circle cx="10" cy="9" r="1.4" fill="#20102c"/></svg>';
const ICONS = {
  flame: FLAME_SVG, soul: SOUL_SVG,
  chat: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 4v-4H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#f5f3ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 12.4c-3-2-4.4-3.4-4.4-4.8 0-1.3 1-2.1 2.1-2.1.9 0 1.6.5 2.3 1.3.7-.8 1.4-1.3 2.3-1.3 1.1 0 2.1.8 2.1 2.1 0 1.4-1.4 2.8-4.4 4.8z" fill="#c026d3"/></svg>',
  star: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9z" fill="#ffe07a" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l7 2.6v5.2c0 4.4-3 7.6-7 9.2-4-1.6-7-4.8-7-9.2V4.1z" fill="#8ef6ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 5v9M6.5 8.5h7" stroke="#0e6f8f" stroke-width="2" stroke-linecap="round"/></svg>',
  dice: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="4" fill="#fff" style="stroke: var(--outline)" stroke-width="1.5"/><circle cx="6.5" cy="6.5" r="1.6" fill="#20102c"/><circle cx="13.5" cy="13.5" r="1.6" fill="#20102c"/><circle cx="10" cy="10" r="1.6" fill="#20102c"/><circle cx="13.5" cy="6.5" r="1.6" fill="#20102c"/><circle cx="6.5" cy="13.5" r="1.6" fill="#20102c"/></svg>',
  box: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7l8-4 8 4v8l-8 4-8-4z" fill="#e8c48a" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 7l8 4 8-4M10 11v8" fill="none" stroke="#8a6a3a" stroke-width="1.4"/><path d="M6 5l8 4" stroke="#8a6a3a" stroke-width="1.2"/></svg>',
  clap: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="8" width="16" height="10" rx="1.5" fill="#2b2d3a" style="stroke: var(--outline)" stroke-width="1.5"/><path d="M2 8l1-5 15 0-1 5z" fill="#fff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 3l2 5M10 3l2 5M15 3l1.5 5" stroke="#20102c" stroke-width="1.6"/><path d="M5 12h10M5 15h7" stroke="#ff6b9a" stroke-width="1.4"/></svg>',
  pad: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5h10a4 4 0 0 1 4 4.5l-.5 4a2.5 2.5 0 0 1-4.3 1.4L12.5 13h-5l-1.7 1.9A2.5 2.5 0 0 1 1.5 13.5l-.5-4A4 4 0 0 1 5 5z" fill="#d1fae5" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.5 7.6v3.2M3.9 9.2h3.2" stroke="#20102c" stroke-width="1.5" stroke-linecap="round"/><circle cx="13.6" cy="8.4" r="1.2" fill="#16a34a"/><circle cx="15.6" cy="10.4" r="1.2" fill="#ff3348"/></svg>',
};
/* ---------- resultado de una partida ---------- */
const CROWN_SVG = '<svg viewBox="0 0 24 20"><path d="M2 17 L3 5 L8.5 10 L12 2 L15.5 10 L21 5 L22 17 Z" fill="currentColor" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const STAR_SVG = '<svg viewBox="0 0 24 22"><path d="M12 1.5l3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.5l-6.2 3.3 1.2-7L1.9 8.9l7-1z" fill="currentColor" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/></svg>';
/* ---------- el color de cada facción ---------- */
const FAC_COLOR = { animales: '#ff9a3c', nomuertos: '#5ef2c0', streamers: '#c084fc', heroes: '#ffcb3d', ciber: '#22e3ff', memes: '#a3e635', gamer: '#4ade80', olvidados: '#d6a96a', pop: '#ff6b9a' };

;
// Fans Of · La serie: QUÉ habilidades y objetos existen, con su nombre, su rareza y su icono. Son los mismos en todos los juegos.
// Lo que HACE cada uno, y cuánto, lo dice cada juego (el mismo objeto puede dar una cosa en un juego y otra en otro),
// y un juego solo reparte los que usa. ic: las dos letras del icono · fac: de qué facción es · pass: premio del pase de batalla
// (no sale en el gashapón ni se puede despedir o volver a sortear).
'use strict';
// Rarezas con los colores de siempre en los videojuegos (v0.9.62): Común gris, Poco común verde, Rara azul, Épica lila,
// Legendaria naranja y Mítica roja. [nombre, color claro, color oscuro]. OJO: la clave 'common' es «Poco común» (lo que antes
// se llamaba Común; así no cambian las partidas guardadas ni el servidor). 'basic' es la Común gris (desde v0.9.63). 'mythic' (Mítica)
// aún no tiene nada: se reserva para objetos de eventos y torneos. Las cartas de líder usan los colores de la Legendaria.
const RARITY = { basic: ['Común', '#c3c9d4', '#5f6673'], common: ['Poco común', '#7be04a', '#2f8a1c'], rare: ['Rara', '#5aaeff', '#1d5fc9'],
  epic: ['Épica', '#d08cff', '#6d28c9'], legendary: ['Legendaria', '#ffb547', '#d9620c'], mythic: ['Mítica', '#ff6464', '#b3121f'] };
const CATALOGO = {
  /* ---------- habilidades: una por carta ---------- */
  ab: {
    cafeina:  { name: 'Cafeína', rar: 'basic', ic: 'CF' },
    piel:     { name: 'Piel dura', rar: 'basic', ic: 'PD' },
    punos:    { name: 'Puños de hierro', rar: 'basic', ic: 'PH' },
    reflejos: { name: 'Reflejos', rar: 'common', ic: 'RF' },
    plasma:   { name: 'Escudo de plasma', rar: 'rare', fac: 'ciber', ic: 'EP' },
    sigilo:   { name: 'Sigilo inicial', rar: 'rare', fac: 'animales', ic: 'SG' },
    escarcha: { name: 'Escarcha', rar: 'rare', fac: 'nomuertos', ic: 'ES' },
    vampiro:  { name: 'Vampirismo', rar: 'rare', ic: 'VP' },
    cadena:   { name: 'Rayo en cadena', rar: 'epic', fac: 'heroes', ic: 'RC' },
    provoca:  { name: 'Provocación', rar: 'epic', fac: 'memes', ic: 'PV' },
    renacer:  { name: 'Renacer', rar: 'epic', fac: 'nomuertos', ic: 'RN' },
    grito:    { name: 'Grito', rar: 'epic', fac: 'nomuertos', ic: 'GR' },
    clon:     { name: 'Clon viral', rar: 'legendary', fac: 'memes', ic: 'CV' },
    furia:    { name: 'Furia legendaria', rar: 'legendary', ic: 'FL' },
    // v0.9.12: habilidades con efectos nuevos
    speedrun:   { name: 'Speedrun', rar: 'common', ic: 'SR' },
    hitbox:     { name: 'Hitbox dudosa', rar: 'common', ic: 'HB' },
    microtrans: { name: 'Microtransacción', rar: 'rare', ic: 'MT' },
    ragequit:   { name: 'Rage quit', rar: 'rare', ic: 'RQ' },
    modofoto:   { name: 'Modo foto', rar: 'epic', ic: 'MF' },
    dlc:        { name: 'DLC gratis', rar: 'epic', ic: 'DL' },
    gigante:    { name: 'Modo gigante', rar: 'legendary', ic: 'MG' },
    iman:       { name: 'Imán de CAOS', rar: 'epic', ic: 'IC' },
    // octubre de 2026: habilidades locas
    ceo:        { name: 'Llamada del CEO', rar: 'legendary', ic: 'LC' },
    super:      { name: 'Modo Súper', rar: 'epic', ic: 'MS' },
    wallhack:   { name: 'Wallhack', rar: 'rare', ic: 'WH' },
    ragdoll:    { name: 'Ragdoll', rar: 'rare', ic: 'RD' },
    lag:        { name: 'Lag', rar: 'rare', ic: 'LG' },
    dios:       { name: 'Modo Dios', rar: 'epic', ic: 'GD' },
    bullet:     { name: 'Bullet Time', rar: 'epic', ic: 'BT' },
    lootbox:    { name: 'Lootbox humana', rar: 'epic', ic: 'LB' },
    emotes:     { name: 'Spam de emotes', rar: 'common', ic: 'EM' },
    ping:       { name: 'Ping 999', rar: 'rare', ic: 'PG' },
    clipping:   { name: 'Clipping', rar: 'common', ic: 'CL' },
    p2w:        { name: 'Pay to Win', rar: 'legendary', ic: 'P2' },
  },
  /* ---------- objetos: arma, cabeza y accesorio ---------- */
  eq: {
    espada_carton: { name: 'Espada de cartón piedra', slot: 'weapon', rar: 'basic' },
    raton_dpi:     { name: 'Ratón de 16.000 DPI', slot: 'weapon', rar: 'rare' },
    teclado_rgb:   { name: 'Teclado mecánico RGB', slot: 'weapon', rar: 'epic' },
    banhammer_oro: { name: 'BanHammer de oro', slot: 'weapon', rar: 'legendary' },
    cuernos:       { name: 'Casco con cuernos', slot: 'head', rar: 'basic' },
    corona_carton: { name: 'Corona de hamburguesería', slot: 'head', rar: 'rare' },
    gorro_aluminio:{ name: 'Gorro de papel de aluminio', slot: 'head', rar: 'epic' },
    auriculares:   { name: 'Auriculares con cancelación de ruido', slot: 'head', rar: 'epic' },
    taza:          { name: 'Taza del becario', slot: 'acc', rar: 'basic' },
    pase_caducado: { name: 'Pase de batalla caducado', slot: 'acc', rar: 'common' },
    almohada:      { name: 'Almohada de viaje', slot: 'acc', rar: 'rare' },
    silla_gamer:   { name: 'Silla gamer portátil', slot: 'acc', rar: 'epic' },
    cofre:         { name: 'Cofre de botín sin abrir', slot: 'acc', rar: 'legendary' },
    diploma:       { name: 'Diploma de Becario del Mes', slot: 'acc', rar: 'rare', pass: true },
    corbata_ceo:   { name: 'Corbata del CEO', slot: 'acc', rar: 'legendary', pass: true },
    // v0.9.12: objetos con efectos nuevos
    mando_cable:  { name: 'Mando con cable de 3 metros', slot: 'weapon', rar: 'common' },
    baguette:     { name: 'Baguette de ayer', slot: 'weapon', rar: 'rare' },
    lanzaconfeti: { name: 'Lanzaconfeti', slot: 'weapon', rar: 'epic' },
    gorra_reves:  { name: 'Gorra del revés', slot: 'head', rar: 'common' },
    casco_vr:     { name: 'Casco de realidad virtual', slot: 'head', rar: 'rare' },
    orejas_gato:  { name: 'Diadema de orejas de gato', slot: 'head', rar: 'epic' },
    bebida_xxl:   { name: 'Bebida energética XXL', slot: 'acc', rar: 'common' },
    disco_fisico: { name: 'Disco físico de coleccionista', slot: 'acc', rar: 'rare' },
    alfombrilla:  { name: 'Alfombrilla XXL', slot: 'acc', rar: 'epic' },
    // v0.9.15: objetos de facción: más fuertes, pero solo los puede llevar el líder de su facción
    zanahoria_oro:   { name: 'Zanahoria de oro', slot: 'weapon', rar: 'legendary', fac: 'animales' },
    corona_huesos:   { name: 'Corona de huesos', slot: 'head', rar: 'legendary', fac: 'nomuertos' },
    microfono_oro:   { name: 'Micrófono de oro', slot: 'acc', rar: 'legendary', fac: 'streamers' },
    yelmo_olimpo:    { name: 'Yelmo del Olimpo', slot: 'head', rar: 'legendary', fac: 'heroes' },
    nucleo_plasma:   { name: 'Núcleo de plasma', slot: 'acc', rar: 'legendary', fac: 'ciber' },
    gafas_pixel:     { name: 'Gafas pixeladas', slot: 'head', rar: 'legendary', fac: 'memes' },
    raton_campeon:   { name: 'Ratón del campeón', slot: 'weapon', rar: 'legendary', fac: 'gamer' },
    cartucho_dorado: { name: 'Cartucho dorado', slot: 'acc', rar: 'legendary', fac: 'olvidados' },
    claqueta_oro:    { name: 'Claqueta de oro', slot: 'weapon', rar: 'legendary', fac: 'pop' },
    boton_pausa:  { name: 'Botón de pausa', slot: 'acc', rar: 'epic' },
    // octubre de 2026: tanda grande para el gashapón
    palo_selfie:      { name: 'Palo selfie', slot: 'weapon', rar: 'basic' },
    cable_hdmi:       { name: 'Cable HDMI enrollado', slot: 'weapon', rar: 'common' },
    pincho_kebab:     { name: 'Pincho de kebab', slot: 'weapon', rar: 'rare' },
    micro_karaoke:    { name: 'Micrófono de karaoke', slot: 'weapon', rar: 'rare' },
    mazo_hotfix:      { name: 'Mazo del hotfix', slot: 'weapon', rar: 'epic' },
    joystick:         { name: 'Joystick de recreativa', slot: 'weapon', rar: 'epic' },
    katana_steam:     { name: 'Katana de oferta de Steam', slot: 'weapon', rar: 'legendary' },
    gorro_abuela:     { name: 'Gorro de lana de la abuela', slot: 'head', rar: 'basic' },
    gorro_cumple:     { name: 'Gorro de cumpleaños', slot: 'head', rar: 'common' },
    casco_moto:       { name: 'Casco de moto', slot: 'head', rar: 'common' },
    mascara_luchador: { name: 'Máscara de luchador', slot: 'head', rar: 'rare' },
    corona_troll:     { name: 'Corona del troll', slot: 'head', rar: 'legendary' },
    patinete:         { name: 'Patinete eléctrico', slot: 'acc', rar: 'basic' },
    bolsa_pipas:      { name: 'Bolsa de pipas', slot: 'acc', rar: 'basic' },
    llavero_suerte:   { name: 'Llavero de la suerte', slot: 'acc', rar: 'common' },
    mochila_ruedas:   { name: 'Mochila con ruedas', slot: 'acc', rar: 'common' },
    powerbank:        { name: 'Powerbank', slot: 'acc', rar: 'rare' },
    capa_heroe:       { name: 'Capa de disfraz de superhéroe', slot: 'acc', rar: 'epic' },
  },
};
const SLOTS = { weapon: 'Arma', head: 'Cabeza', acc: 'Accesorio' };
// la calidad de cada copia: cada efecto sale entre el 50 % (calidad 0) y el 150 % (calidad 100) de su valor central.
// v0.9.62: la calidad se enseña con estrellas (st: de 1 a 5), no con colores, para que el color solo diga la rareza.
const QTIERS = [
  { name: 'Becario (básica)', p: 30, lo: 0, hi: 0.4, st: 1, col: '#ffe06a' },
  { name: 'Junior (normal)', p: 40, lo: 0.4, hi: 0.7, st: 2, col: '#ffe06a' },
  { name: 'Senior (buena)', p: 20, lo: 0.7, hi: 0.88, st: 3, col: '#ffe06a' },
  { name: 'Director (excelente)', p: 9, lo: 0.88, hi: 0.99, st: 4, col: '#ffe06a' },
  { name: 'CEO (perfecta)', p: 1, lo: 1, hi: 1, st: 5, col: '#ffe06a' },
];
// la calidad en estrellas (HTML): las que tiene, encendidas; las que le faltan, apagadas; la CEO, además, brilla
const qStars = T => `<span class="qs${T.st === 5 ? ' qs-ceo' : ''}">${'★'.repeat(T.st)}<i>${'★'.repeat(5 - T.st)}</i></span>`;

;
// Fans Of · La serie: las miniaturas de las habilidades y los objetos (estilo «carta brillante», octubre de 2026, elegido por Daniel).
// Cada una es un dibujo propio de 64 x 64 (SVG en texto). Aquí están la ayuda para pintarlas y los dibujos de las habilidades;
// los de los objetos, en miniaturas-armas.js y miniaturas-cabeza-y-accesorios.js. El fondo (color de la rareza que se oscurece
// hacia el borde, brillo y rayos en las Épicas, Legendarias y Míticas) está en core/css/miniaturas.css.
// Atajos dentro de los dibujos: ~3 = contorno del juego de grosor 3 (con las puntas redondas) y @O = el color del contorno.
// Lo que aún no tenga dibujo sigue saliendo como antes (las dos letras de la habilidad o el dibujo de su ranura).
'use strict';
const MINIS = {};
const MINI_CACHE = {};
function miniSvg(id) {
  if (!MINIS[id]) return '';
  if (!MINI_CACHE[id]) MINI_CACHE[id] = `<svg class="mini" viewBox="-1.5 -1.5 67 67" aria-hidden="true">${MINIS[id]
    .replace(/~([\d.]+)/g, (m, w) => ` stroke="#20102c" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`).replace(/@O/g, '#20102c')}</svg>`;
  return MINI_CACHE[id];
}
// lo que va DENTRO del hueco del icono: k es 'ab' (habilidad) o 'eq' (objeto)
function miniIcono(k, id) {
  const D = (k === 'ab' ? ABILITIES : ITEMS)[id] || {};
  return miniSvg(id) || (k === 'ab' ? D.ic || '' : SLOT_SVG[D.slot] || '');
}
// lo que se pone en el propio hueco (en lugar de style="background:…"): el fondo de su rareza
function miniFondo(rar) { const R = RARITY[rar] || RARITY.basic; return ` data-mini="${rar}" style="--mc:${R[1]};--mo:${R[2]}"`; }

/* ---------- habilidades ---------- */
Object.assign(MINIS, {
  cafeina: '<path d="M18 21h28l-4 34H22z" fill="#fff6ea"~3/><path d="M19.6 30h24.8l-1.5 13H21.1z" fill="#a8692a"~2.4/><rect x="14" y="14" width="36" height="8" rx="3.5" fill="#ff7a1a"~3/><path d="M35 25l-7 10h5.5l-3 10 9-12.5h-5.5l3.5-7.5z" fill="#ffcb3d"~2.2/>',
  piel: '<path d="M32 7l21 7.5v14C53 42 44 51 32 57 20 51 11 42 11 28.5v-14z" fill="#a3a9b5"/><path d="M32 8v48M12 27h40M16 41h32M22 27v14M42 27v14M27 8.5v18.5M37 8.5v18.5" stroke="#6b7280" stroke-width="2.2"/><path d="M32 7l21 7.5v14C53 42 44 51 32 57 20 51 11 42 11 28.5v-14z" fill="none"~3/><path d="M16 18l7-2.5" stroke="#eef0f4" stroke-width="2.6" stroke-linecap="round"/>',
  punos: '<rect x="20" y="47" width="22" height="11" rx="2" fill="#6b7280"~3/><rect x="12" y="16" width="38" height="33" rx="10" fill="#a3a9b5"~3/><path d="M21.5 17v10M31 17v10M40.5 17v10" stroke="#6b7280" stroke-width="2.6" stroke-linecap="round"/><path d="M12 33h17a5.5 5.5 0 0 1 0 11H15" fill="#c7ccd5"~3/><path d="M17 21h3" stroke="#eef0f4" stroke-width="2.6" stroke-linecap="round"/><path d="M55 14l5-5M56 25h6M53 36l5 3" stroke="#ffcb3d" stroke-width="3.4" stroke-linecap="round"/>',
  reflejos: '<path d="M7 33q25-24 50 0-25 24-50 0z" fill="#fff"~3/><circle cx="32" cy="33" r="10.5" fill="#2e8bff"~2.8/><circle cx="32" cy="33" r="4.6" fill="@O"/><circle cx="35.5" cy="29.5" r="2.4" fill="#fff"/><path d="M8 14l7 6M20 8l3 7M44 8l-3 7M56 14l-7 6" stroke="@O" stroke-width="3" stroke-linecap="round"/>',
  plasma: '<path d="M32 5l23 13v28L32 59 9 46V18z" fill="#7df3ff"~3/><path d="M32 15l14 8v18l-14 8-14-8V23z" fill="#c8fbff" stroke="#22b8d6" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 22l-6 9h5l-3 9 8-11h-5l3-7z" fill="#ffcb3d"~2/><path d="M14 20l6-3.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  sigilo: '<path d="M5 25q27-9 54 0v14q-27 9-54 0z" fill="#2b2d42"~3/><path d="M15 32q6-4 12 1-6 4-12-1zM37 33q6-5 12-1-6 5-12 1z" fill="#fff6ea"~1.8/><path d="M58 30l5-7M58 35l5 6" stroke="@O" stroke-width="6" stroke-linecap="round"/><path d="M58 30l5-7M58 35l5 6" stroke="#2b2d42" stroke-width="2.6" stroke-linecap="round"/><path d="M20 45h0M32 47h0M44 45h0" stroke="#cdb9ea" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 5"/>',
  escarcha: '<path d="M32 32L32 7M32 16L26.6 11.5M32 16L37.4 11.5M32 23L28.2 19.8M32 23L35.8 19.8M32 32L53.7 19.5M45.9 24L47.1 17.1M45.9 24L52.4 26.4M39.8 27.5L40.7 22.6M39.8 27.5L44.5 29.2M32 32L53.7 44.5M45.9 40L52.4 37.6M45.9 40L47.1 46.9M39.8 36.5L44.5 34.8M39.8 36.5L40.7 41.4M32 32L32 57M32 48L37.4 52.5M32 48L26.6 52.5M32 41L35.8 44.2M32 41L28.2 44.2M32 32L10.3 44.5M18.1 40L16.9 46.9M18.1 40L11.6 37.6M24.2 36.5L23.3 41.4M24.2 36.5L19.5 34.8M32 32L10.3 19.5M18.1 24L11.6 26.4M18.1 24L16.9 17.1M24.2 27.5L19.5 29.2M24.2 27.5L23.3 22.6" fill="none" stroke="@O" stroke-width="7.5" stroke-linecap="round"/><path d="M32 32L32 7M32 16L26.6 11.5M32 16L37.4 11.5M32 23L28.2 19.8M32 23L35.8 19.8M32 32L53.7 19.5M45.9 24L47.1 17.1M45.9 24L52.4 26.4M39.8 27.5L40.7 22.6M39.8 27.5L44.5 29.2M32 32L53.7 44.5M45.9 40L52.4 37.6M45.9 40L47.1 46.9M39.8 36.5L44.5 34.8M39.8 36.5L40.7 41.4M32 32L32 57M32 48L37.4 52.5M32 48L26.6 52.5M32 41L35.8 44.2M32 41L28.2 44.2M32 32L10.3 44.5M18.1 40L16.9 46.9M18.1 40L11.6 37.6M24.2 36.5L23.3 41.4M24.2 36.5L19.5 34.8M32 32L10.3 19.5M18.1 24L11.6 26.4M18.1 24L16.9 17.1M24.2 27.5L19.5 29.2M24.2 27.5L23.3 22.6" fill="none" stroke="#c8f4ff" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#7df3ff"~2.4/>',
  vampiro: '<path d="M20 33c-6-7-13-7-17-3 3 0 5 2 4 5 2-2 6-1 7 1 1-2 4-3 6-1z" fill="#2b2d42"~2.4/><path d="M44 33c6-7 13-7 17-3-3 0-5 2-4 5-2-2-6-1-7 1-1-2-4-3-6-1z" fill="#2b2d42"~2.4/><path d="M32 8c8 12 15 20 15 29a15 15 0 0 1-30 0c0-9 7-17 15-29z" fill="#e63946"~3/><path d="M24.5 31q-1.5 6 1.5 10" stroke="#ff9aa6" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="27.5" cy="38" r="2" fill="@O"/><circle cx="36.5" cy="38" r="2" fill="@O"/><path d="M27 44h10" ~2.4/><path d="M28 44l1.5 4 1.5-4zM33 44l1.5 4 1.5-4z" fill="#fff"~1.4/>',
  cadena: '<path d="M13 47l7-11-4-2 9-12" fill="none"~7/><path d="M13 47l7-11-4-2 9-12" fill="none" stroke="#ffe14d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 19l6 9-4 3 13 12" fill="none"~7/><path d="M33 19l6 9-4 3 13 12" fill="none" stroke="#ffe14d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="49" r="6.5" fill="#7df3ff"~3/><circle cx="30" cy="16" r="6.5" fill="#7df3ff"~3/><circle cx="51" cy="46" r="6.5" fill="#7df3ff"~3/>',
  provoca: '<circle cx="32" cy="32" r="23" fill="#fff6ea"~3/><circle cx="32" cy="32" r="16" fill="#e63946"~2.4/><circle cx="32" cy="32" r="9" fill="#fff6ea"~2.4/><circle cx="32" cy="32" r="3.6" fill="#e63946"~2/><path d="M4 8l14 14M60 8L46 22M60 58L46 44" ~3.4/><path d="M14 22h5v-5M50 22h-5v-5M50 44h-5v5" fill="none"~3/>',
  renacer: '<path d="M14 57V27a15 15 0 0 1 30 0v30z" fill="#9ca3af"~3/><path d="M24 33h10M29 28v13" stroke="#6b7280" stroke-width="3.4" stroke-linecap="round"/><path d="M18 22l5-4" stroke="#d1d5db" stroke-width="2.6" stroke-linecap="round"/><path d="M6 57h52" ~3.4/><circle cx="47" cy="17" r="11.5" fill="#7be04a"~3/><path d="M47 23.5v-13M41.5 15.5l5.5-5.5 5.5 5.5" fill="none"~3.2/>',
  grito: '<path d="M6 56V27a17 17 0 0 1 34 0v29l-5.5-4.5-5.5 4.5-4-4.5-4 4.5-4-4.5-5.5 4.5z" fill="#c8ffe9"~3/><circle cx="17" cy="26" r="2.8" fill="@O"/><circle cx="29" cy="26" r="2.8" fill="@O"/><ellipse cx="23" cy="39" rx="5.5" ry="7.5" fill="@O"/><path d="M46 24q6 9 0 18M53 17q11 16 0 32" fill="none"~7.5/><path d="M46 24q6 9 0 18M53 17q11 16 0 32" fill="none" stroke="#ffcb3d" stroke-width="3.6" stroke-linecap="round"/>',
  clon: '<path d="M26 44q0-21 17-21t17 21z" fill="#b7f08f"~3/><circle cx="38" cy="33" r="2.2" fill="@O"/><circle cx="48" cy="33" r="2.2" fill="@O"/><path d="M4 56q0-22 18-22t18 22z" fill="#7be04a"~3/><circle cx="16" cy="44" r="2.6" fill="@O"/><circle cx="28" cy="44" r="2.6" fill="@O"/><path d="M18 50q4 3 8 0" fill="none"~2.4/><path d="M10 42q1-4 4-5" stroke="#d6ffbf" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M47 6l1.8 4.6L54 12l-5.2 1.4L47 18l-1.8-4.6L40 12l5.2-1.4z" fill="#ffcb3d"~1.8/>',
  furia: '<path d="M32 5c3 9 17 14 17 31a17 17 0 0 1-34 0c0-8 5-12 7-17 1 5 3 7 6 8-1-9 1-16 4-22z" fill="#ff5a2a"~3/><path d="M32 27c4 6 10 9 10 17a10 10 0 0 1-20 0c0-4 3-7 4-10 1 3 3 4 4 4 0-4 0-7 2-11z" fill="#ffcb3d"/><path d="M23.5 38.5l6.5 3M40.5 38.5l-6.5 3" stroke="@O" stroke-width="3" stroke-linecap="round"/><circle cx="27.5" cy="44" r="2" fill="@O"/><circle cx="36.5" cy="44" r="2" fill="@O"/>',
  speedrun: '<path d="M3 30h12M5 40h10M8 50h8" stroke="@O" stroke-width="3.4" stroke-linecap="round"/><rect x="33" y="5" width="10" height="6" rx="2" fill="#9ca3af"~2.6/><path d="M52 15l4 4" ~4/><circle cx="38" cy="36" r="21" fill="#fff6ea"~3/><circle cx="38" cy="36" r="16" fill="none" stroke="#e5d6f5" stroke-width="2"/><path d="M38 36V23M38 36l8 5" ~3.4/><path d="M38 20v3M54 36h-3M38 52v-3M22 36h3" stroke="#a78bcf" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="36" r="2.6" fill="#e63946"~1.6/>',
  hitbox: '<rect x="8" y="8" width="38" height="38" rx="3" fill="rgba(123,224,74,0.3)" stroke="@O" stroke-width="5"/><rect x="8" y="8" width="38" height="38" rx="3" fill="none" stroke="#7be04a" stroke-width="2.6" stroke-dasharray="5 4"/><path d="M38 34a10 10 0 1 1 13 9.5c-2.6 1-3.5 2.5-3.5 5.5" fill="none"~9/><path d="M38 34a10 10 0 1 1 13 9.5c-2.6 1-3.5 2.5-3.5 5.5" fill="none" stroke="#ffcb3d" stroke-width="5" stroke-linecap="round"/><circle cx="47.5" cy="58" r="4" fill="#ffcb3d"~2.6/>',
  microtrans: '<circle cx="27" cy="38" r="17" fill="#ffcb3d"~3/><circle cx="27" cy="38" r="11" fill="none" stroke="#c48a10" stroke-width="2.4"/><path d="M31.5 31.5a7.5 7.5 0 1 0 0 13M19 36h9M19 40.5h9" fill="none" stroke="#c48a10" stroke-width="2.6" stroke-linecap="round"/><path d="M38 10h15l5 6.5L45.5 31 33 16.5z" fill="#ff5fd2"~2.6/><path d="M33.5 16.5h24M42 10l3.5 21M49 10l-3.5 21" stroke="#b81e8f" stroke-width="1.5" fill="none"/>',
  ragequit: '<rect x="10" y="14" width="44" height="40" rx="9" fill="#ff3348"~3/><path d="M23 25l18 18M41 25L23 43" ~10/><path d="M23 25l18 18M41 25L23 43" stroke="#fff6ea" stroke-width="5" stroke-linecap="round"/><path d="M46 14l-4 6 4 3" fill="none"~2.2/><circle cx="11" cy="9" r="4" fill="#e5e7eb"~2/><circle cx="18" cy="6" r="3" fill="#e5e7eb"~1.8/><circle cx="55" cy="9" r="3.4" fill="#e5e7eb"~1.8/>',
  modofoto: '<path d="M48 4L49.6 10.1L55.1 6.9L51.9 12.4L58 14L51.9 15.6L55.1 21.1L49.6 17.9L48 24L46.4 17.9L40.9 21.1L44.1 15.6L38 14L44.1 12.4L40.9 6.9L46.4 10.1z" fill="#fff3a8"~2/><path d="M8 26a5 5 0 0 1 5-5h7l4-6h14l4 6h4a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#2b2d42"~3/><circle cx="31" cy="36" r="11" fill="#9ca3af"~3/><circle cx="31" cy="36" r="6.5" fill="#2e8bff"~2.4/><circle cx="33.5" cy="33.5" r="2" fill="#fff"/><rect x="12" y="26" width="6" height="4" rx="1" fill="#ffcb3d"/>',
  dlc: '<rect x="10" y="28" width="44" height="28" rx="3" fill="#d43cff"~3/><rect x="7" y="20" width="50" height="10" rx="3" fill="#f3a6ff"~3/><path d="M28 20h8v36h-8z" fill="#ffcb3d"~2.6/><path d="M32 20c-4-10-16-12-14-4 1 3 7 4 14 4zM32 20c4-10 16-12 14-4-1 3-7 4-14 4z" fill="#ffcb3d"~2.6/><path d="M14 34v6" stroke="#f3a6ff" stroke-width="2.6" stroke-linecap="round"/>',
  gigante: '<path d="M4 4h12M4 4v12M60 4H48M60 4v12M4 60h12M4 60V48M60 60H48M60 60V48" fill="none"~4.4/><path d="M4 4h12M4 4v12M60 4H48M60 4v12M4 60h12M4 60V48M60 60H48M60 60V48" fill="none" stroke="#ffcb3d" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="22" r="9" fill="#ff7a1a"~3/><path d="M15 55c0-14 7-21 17-21s17 7 17 21z" fill="#ff7a1a"~3/><path d="M20 50l-4-9M44 50l4-9" ~3/><circle cx="29" cy="21" r="1.8" fill="@O"/><circle cx="35" cy="21" r="1.8" fill="@O"/>',
  iman: '<path d="M14 8v24a18 18 0 0 0 36 0V8H38v24a6 6 0 0 1-12 0V8z" fill="#e63946"~3/><path d="M14 8h12v8H14zM38 8h12v8H38z" fill="#e5e7eb"~3/><circle cx="32" cy="56" r="5" fill="#d43cff"~2.4/><circle cx="12" cy="52" r="4" fill="#d43cff"~2.2/><circle cx="52" cy="52" r="4" fill="#d43cff"~2.2/><path d="M26 49l-2-3M38 49l2-3M32 46v-2" stroke="#f3a6ff" stroke-width="2.4" stroke-linecap="round"/>',
});
// las habilidades locas
Object.assign(MINIS, {
  ceo: '<g transform="translate(3 0)"><path d="M17 0h28v15H17z" fill="#2b2d42"~3/><rect x="9" y="22" width="9" height="17" rx="4.5" transform="rotate(-22 13.5 30)" fill="#f2c79a"~3/><rect x="17" y="30" width="7" height="20" rx="3.5" fill="#f2c79a"~2.6/><rect x="24.5" y="30" width="7" height="24" rx="3.5" fill="#f2c79a"~2.6/><rect x="32" y="30" width="7" height="23" rx="3.5" fill="#f2c79a"~2.6/><rect x="39.5" y="30" width="7" height="19" rx="3.5" fill="#f2c79a"~2.6/><path d="M16 19h31v13q0 4-4 4H20q-4 0-4-4z" fill="#f2c79a"~3/><rect x="14" y="12" width="35" height="8" rx="2.5" fill="#fff6ea"~3/><circle cx="42" cy="16" r="2.6" fill="#ffcb3d"~1.6/></g><path d="M8 52l-5 2M58 50l5 2M12 59l-5 4M54 59l5 4" ~7/><path d="M8 52l-5 2M58 50l5 2M12 59l-5 4M54 59l5 4" stroke="#ffcb3d" stroke-width="3.2" stroke-linecap="round"/>',
  super: '<path d="M32 4L36.9 14.6L46.5 7.9L45.4 19.6L57.1 18.5L50.4 28.1L61 33L50.4 37.9L57.1 47.5L45.4 46.4L46.5 58.1L36.9 51.4L32 62L27.1 51.4L17.5 58.1L18.6 46.4L6.9 47.5L13.6 37.9L3 33L13.6 28.1L6.9 18.5L18.6 19.6L17.5 7.9L27.1 14.6z" fill="#ffe14d"~3/><path d="M20 32l12-11 12 11M20 45l12-11 12 11" fill="none"~11/><path d="M20 32l12-11 12 11M20 45l12-11 12 11" fill="none" stroke="#ff3348" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 14l2.5 3M44 52l3 2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  wallhack: '<rect x="6" y="9" width="52" height="46" rx="3" fill="#d9734a"~3/><path d="M7 20.5h50M7 32h50M7 43.5h50M22 10v10.5M42 10v10.5M32 20.5V32M14 32v11.5M50 32v11.5M24 43.5V54M40 43.5V54" stroke="#9c4a2a" stroke-width="2"/><circle cx="32" cy="25" r="7" fill="rgba(255,51,72,0.35)" stroke="#ff3348" stroke-width="3" stroke-dasharray="4 3"/><path d="M18 53q0-17 14-17t14 17" fill="rgba(255,51,72,0.35)" stroke="#ff3348" stroke-width="3" stroke-dasharray="4 3" stroke-linecap="round"/><rect x="1" y="4" width="5" height="5" fill="#7df3ff"/><rect x="58" y="51" width="5" height="5" fill="#ff5fd2"/><rect x="56" y="2" width="4" height="4" fill="#ff5fd2"/><rect x="3" y="56" width="4" height="4" fill="#7df3ff"/>',
  ragdoll: '<path d="M3 60q6-26 22-36" fill="none" stroke="#fff6ea" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M33 29L19 34M39 27l12-10M38 42l-3 15M42 40l14 7" ~9/><path d="M33 29L19 34M39 27l12-10M38 42l-3 15M42 40l14 7" stroke="#ffcb3d" stroke-width="4.4" stroke-linecap="round"/><rect x="31" y="25" width="13" height="19" rx="5" transform="rotate(-20 37.5 34.5)" fill="#ffcb3d"~3/><circle cx="37.5" cy="34.5" r="4" fill="#fff6ea"~1.6/><path d="M37.5 30.5v8M33.5 34.5h8" stroke="@O" stroke-width="1.6"/><circle cx="29" cy="17" r="8.5" fill="#ffcb3d"~3/><path d="M24.5 14l3 3M27.5 14l-3 3M30.5 14l3 3M33.5 14l-3 3" stroke="@O" stroke-width="1.8" stroke-linecap="round"/><path d="M26 21.5q3-2 6 0" fill="none" stroke="@O" stroke-width="1.8" stroke-linecap="round"/>',
  lag: '<path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#7df3ff" transform="translate(-4 -2)"/><path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#ff3348" transform="translate(4 2)"/><path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#fff6ea"~3/><rect x="3" y="40" width="22" height="3.5" fill="#ff5fd2"/><rect x="40" y="22" width="20" height="3" fill="#7df3ff"/><rect x="14" y="54" width="12" height="3" fill="#7df3ff"/>',
  dios: '<ellipse cx="32" cy="8" rx="14" ry="4.5" fill="none"~7.5/><ellipse cx="32" cy="8" rx="14" ry="4.5" fill="none" stroke="#ffe14d" stroke-width="3.6"/><path d="M32 16l18 6.5v11.5C50 45 42 53 32 58 22 53 14 45 14 34V22.5z" fill="#fff6ea"~3/><path d="M32 21.5l13.5 4.8v8C45.5 42.5 40 48.5 32 52.5 24 48.5 18.5 42.5 18.5 34.3v-8z" fill="none" stroke="#ffcb3d" stroke-width="2.6"/><path d="M32 27l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L32 41.8l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="#ffcb3d"~2/><path d="M7 26l1.5 4 4 1.5-4 1.5L7 37l-1.5-4-4-1.5 4-1.5zM57 40l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="#fff"~1.4/>',
  bullet: '<ellipse cx="7" cy="32" rx="3" ry="19" fill="none"~6.5/><ellipse cx="7" cy="32" rx="3" ry="19" fill="none" stroke="#7df3ff" stroke-width="2.6"/><ellipse cx="15" cy="32" rx="4" ry="13" fill="none"~6.5/><ellipse cx="15" cy="32" rx="4" ry="13" fill="none" stroke="#c8fbff" stroke-width="2.6"/><rect x="22" y="23" width="21" height="18" rx="2" fill="#ffcb3d"~3/><rect x="19" y="21.5" width="5.5" height="21" rx="1.5" fill="#c48a10"~2.6/><path d="M43 23h3c9 0 15 5 15 9s-6 9-15 9h-3z" fill="#ff9a3d"~3/><path d="M28 27.5h11M47 27.5q6 1 9 4" fill="none" stroke="#fff3a8" stroke-width="2.6" stroke-linecap="round"/>',
  lootbox: '<path d="M32 3v8M17 7l4 7M47 7l-4 7M8 17l7 4M56 17l-7 4" ~7/><path d="M32 3v8M17 7l4 7M47 7l-4 7M8 17l7 4M56 17l-7 4" stroke="#fff3a8" stroke-width="3.2" stroke-linecap="round"/><path d="M12 31L2 25l9-6 9 6zM52 31l10-6-9-6-9 6z" fill="#e8b57c"~3/><path d="M12 31l7-6h26l7 6z" fill="#6b3d1c"~3/><ellipse cx="32" cy="28" rx="12" ry="2.6" fill="#fff3a8"/><rect x="12" y="31" width="40" height="27" rx="2" fill="#d9a066"~3/><path d="M27 39a5.5 5.5 0 1 1 7.5 5c-1.6.8-2.5 1.8-2.5 3.6" fill="none"~8/><path d="M27 39a5.5 5.5 0 1 1 7.5 5c-1.6.8-2.5 1.8-2.5 3.6" fill="none" stroke="#ff5fd2" stroke-width="3.8" stroke-linecap="round"/><circle cx="32" cy="53" r="2.6" fill="#ff5fd2"~1.8/>',
  emotes: '<path d="M9 9h34a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H24l-9 8v-8H9a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5z" fill="#fff6ea"~3/><path d="M13 21.5l3.5-3.5 3.5 3.5M32 21.5l3.5-3.5 3.5 3.5" fill="none" stroke="@O" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 26h20q-1 7.5-10 7.5T16 26z" fill="#e63946"~2.4/><path d="M42 36h15a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-2v6l-7-6h-6a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4z" fill="#ff5fd2"~3/><path d="M49.5 51c-4.5-3-6.5-5-6.5-7.2a2.8 2.8 0 0 1 6.5-1.3 2.8 2.8 0 0 1 6.5 1.3c0 2.2-2 4.2-6.5 7.2z" fill="#fff6ea"/>',
  ping: '<path d="M4 15a11 11 0 0 1 16 0" fill="none"~7/><path d="M4 15a11 11 0 0 1 16 0" fill="none" stroke="#c3c9d4" stroke-width="3" stroke-linecap="round"/><path d="M7.5 19.5a6 6 0 0 1 9 0" fill="none"~7/><path d="M7.5 19.5a6 6 0 0 1 9 0" fill="none" stroke="#ff3348" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="24" r="2.6" fill="#ff3348"~1.8/><path d="M6 55q0-4 6-4h34q5 0 7-9 1-6 5.5-6t4.5 6q-1 17-15 17H10q-4 0-4-4z" fill="#b7f08f"~3/><path d="M53.5 38L50 27M59.5 37l2-11" ~3/><circle cx="50" cy="26" r="3.4" fill="#fff"~2/><circle cx="61.5" cy="25" r="3.4" fill="#fff"~2/><circle cx="50.8" cy="26.5" r="1.4" fill="@O"/><circle cx="62.2" cy="25.5" r="1.4" fill="@O"/><circle cx="31" cy="36" r="15" fill="#ff9a3d"~3/><path d="M31 37a3 3 0 0 1 3 3 6 6 0 0 1-9-1 9 9 0 0 1 8-10 12 12 0 0 1 10 13" fill="none" stroke="#c45a10" stroke-width="2.6" stroke-linecap="round"/>',
  clipping: '<path d="M2 53l12-12h48L50 53z" fill="#173d27"~3/><path d="M26 41l-5 12M38 41l-3 12M50 41l-1 12M8 47h48" stroke="#7be04a" stroke-width="1.6"/><path d="M28 56v7M36 56v7" stroke="#7be04a" stroke-width="3" stroke-dasharray="2.5 2.5"/><path d="M23 36l-8-9M41 36l8-9" ~7.5/><path d="M23 36l-8-9M41 36l8-9" stroke="#ff7a1a" stroke-width="3.6" stroke-linecap="round"/><circle cx="14" cy="25.5" r="3.2" fill="#f2c79a"~2.2/><circle cx="50" cy="25.5" r="3.2" fill="#f2c79a"~2.2/><path d="M21 47q0-16 11-16t11 16z" fill="#ff7a1a"~3/><circle cx="32" cy="21" r="8.5" fill="#f2c79a"~3/><circle cx="29" cy="19.5" r="1.6" fill="@O"/><circle cx="35" cy="19.5" r="1.6" fill="@O"/><ellipse cx="32" cy="25" rx="1.8" ry="2.2" fill="@O"/>',
  p2w: '<path d="M18 13h-6v4a8 8 0 0 0 8 8M46 13h6v4a8 8 0 0 1-8 8" fill="none"~3.4/><path d="M18 5h28v14a14 14 0 0 1-28 0z" fill="#ffcb3d"~3/><path d="M24 9v9" stroke="#fff3a8" stroke-width="2.6" stroke-linecap="round"/><path d="M28 32h8v8h-8z" fill="#c48a10"~2.6/><rect x="20" y="38" width="24" height="6" rx="2" fill="#ffcb3d"~3/><g transform="rotate(-12 38 50)"><rect x="18" y="39" width="40" height="22" rx="4" fill="#2e8bff"~3/><rect x="19.5" y="44" width="37" height="5" fill="@O"/><rect x="23" y="52" width="8" height="6" rx="1.5" fill="#ffcb3d"~1.6/><path d="M36 55h16" stroke="#c8e2ff" stroke-width="2.4" stroke-linecap="round"/></g>',
});

;
// Fans Of · La serie: las miniaturas de las ARMAS (64 x 64). La ayuda para pintarlas y los atajos (~3, @O) están en miniaturas.js.
'use strict';
Object.assign(MINIS, {
  espada_carton: '<g transform="rotate(42 32 32)"><path d="M25.5 42V11l6.5-8 6.5 8v31z" fill="#d6b48a"~3/><path d="M32 9v31" stroke="#b08a5e" stroke-width="2" stroke-dasharray="3 2.5"/><path d="M25 21l14 3.6" stroke="#cbd5e1" stroke-width="4.4"/><path d="M25.5 42V11l6.5-8 6.5 8v31z" fill="none"~3/><rect x="18" y="40" width="28" height="6.5" rx="2.5" fill="#a07a50"~3/><rect x="28.5" y="45" width="7" height="14" rx="2" fill="#9ca3af"~2.6/><path d="M28.5 50h7M28.5 54.5h7" stroke="#6b7280" stroke-width="1.6"/></g>',
  raton_dpi: '<path d="M32 10c0-5 5-7 10-5s6 0 8-3" fill="none"~2.6/><path d="M32 10c11 0 17 8 17 19v11c0 10-7 17-17 17s-17-7-17-17V29c0-11 6-19 17-19z" fill="#1f2937"~3/><path d="M32 11v16M15.5 27h33" stroke="#4b5563" stroke-width="2"/><rect x="29.5" y="15" width="5" height="9" rx="2.5" fill="#22e3ff"~2/><path d="M18.5 33v7c0 7 6 13 13.5 13" stroke="#ff3df0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M45.5 33v7c0 7-6 13-13.5 13" stroke="#22e3ff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M20 22q2-6 7-8" stroke="#6b7280" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  teclado_rgb: '<g transform="rotate(-18 32 32)"><rect x="4" y="19" width="56" height="27" rx="4.5" fill="#1f2937"~3/><rect x="8.5" y="23.5" width="5" height="5" rx="1.2" fill="#ff3348"/><rect x="15.1" y="23.5" width="5" height="5" rx="1.2" fill="#ff7a1a"/><rect x="21.7" y="23.5" width="5" height="5" rx="1.2" fill="#ffcb3d"/><rect x="28.3" y="23.5" width="5" height="5" rx="1.2" fill="#7be04a"/><rect x="34.9" y="23.5" width="5" height="5" rx="1.2" fill="#22e3ff"/><rect x="41.5" y="23.5" width="5" height="5" rx="1.2" fill="#2e8bff"/><rect x="48.1" y="23.5" width="5" height="5" rx="1.2" fill="#a855f7"/><rect x="10.5" y="30.5" width="5" height="5" rx="1.2" fill="#ff7a1a"/><rect x="17.1" y="30.5" width="5" height="5" rx="1.2" fill="#ffcb3d"/><rect x="23.7" y="30.5" width="5" height="5" rx="1.2" fill="#7be04a"/><rect x="30.3" y="30.5" width="5" height="5" rx="1.2" fill="#22e3ff"/><rect x="36.9" y="30.5" width="5" height="5" rx="1.2" fill="#2e8bff"/><rect x="43.5" y="30.5" width="5" height="5" rx="1.2" fill="#a855f7"/><rect x="50.1" y="30.5" width="5" height="5" rx="1.2" fill="#ff3348"/><rect x="17" y="37.5" width="30" height="4.5" rx="1.5" fill="#e5e7eb"/></g><path d="M47 8l2-5M54 12l5-3M41 8l-1-5" stroke="#ffcb3d" stroke-width="3" stroke-linecap="round"/>',
  banhammer_oro: '<path d="M10 56L40 22" ~8/><path d="M10 56L40 22" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><g transform="rotate(42 40 22)"><rect x="22" y="12" width="36" height="20" rx="4" fill="#ffcb3d"~3/><path d="M27 16h26" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round"/><rect x="22" y="12" width="7" height="20" rx="2" fill="#f0a818"~2.4/><rect x="51" y="12" width="7" height="20" rx="2" fill="#f0a818"~2.4/><circle cx="40" cy="22" r="6.5" fill="#fff6ea"~2.4/><path d="M35.5 26.5l9-9" stroke="#e63946" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="22" r="6.5" fill="none" stroke="#e63946" stroke-width="2.6"/></g>',
  mando_cable: '<path d="M32 29q-3-6 3-9t1-8-6-5 1-7" fill="none"~2.8/><path d="M18 28h28a12 12 0 0 1 12 12.5l-1 7a6.5 6.5 0 0 1-11.3 3.6L41 46H23l-4.7 5.1A6.5 6.5 0 0 1 7 47.5l-1-7A12 12 0 0 1 18 28z" fill="#e5e7eb"~3/><path d="M17 34v9M12.5 38.5h9" ~4.6/><path d="M17 34v9M12.5 38.5h9" stroke="#4b5563" stroke-width="2.2" stroke-linecap="round"/><circle cx="46" cy="33" r="2.6" fill="#2e8bff"~1.6/><circle cx="51" cy="38" r="2.6" fill="#e63946"~1.6/><circle cx="41" cy="38" r="2.6" fill="#7be04a"~1.6/><circle cx="46" cy="43" r="2.6" fill="#ffcb3d"~1.6/>',
  baguette: '<g transform="rotate(-42 32 32)"><rect x="5" y="23" width="54" height="18" rx="9" fill="#e0a95e"~3/><path d="M12 28c12-3.5 30-3.5 41 0" stroke="#f6d39a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M17 27l5 10M28 27l5 10M39 27l5 10" stroke="#a8692a" stroke-width="2.8" stroke-linecap="round"/></g><circle cx="47" cy="50" r="1.8" fill="#e0a95e"~1.4/><circle cx="52" cy="45" r="1.4" fill="#e0a95e"~1.2/>',
  lanzaconfeti: '<g transform="rotate(40 32 40)"><path d="M29 60h6l10-34H19z" fill="#ffcb3d"/><path d="M21 33l23 5M24 44l17 4M26.5 53l10 2.5" stroke="#ff3df0" stroke-width="3.4"/><path d="M29 60h6l10-34H19z" fill="none"~3/><ellipse cx="32" cy="26" rx="13" ry="3.6" fill="#a855f7"~2.6/></g><rect x="45" y="5" width="6" height="4" rx="1" transform="rotate(30 48 7)" fill="#7be04a"~1.8/><circle cx="58" cy="20" r="2.6" fill="#ff3348"~1.8/><path d="M37 6l4 1-2 4z" fill="#22e3ff"~1.8/><circle cx="54" cy="8" r="2" fill="#ffcb3d"~1.6/><path d="M45 21q5-3 6-9t8-8" fill="none" stroke="@O" stroke-width="5" stroke-linecap="round"/><path d="M45 21q5-3 6-9t8-8" fill="none" stroke="#ff7a1a" stroke-width="2.2" stroke-linecap="round"/>',
  zanahoria_oro: '<g transform="rotate(40 32 32)"><path d="M30 19c-6-6-6-12-2-14 2 4 3 8 4 14zM34 19c2-7 6-11 11-10-1 5-5 9-11 10zM32 18c-1-6 0-11 2-14" fill="#7be04a"~2.4/><path d="M23 19q9-5 18 0L33.5 58q-1.5 2-3 0z" fill="#ffcb3d"~3/><path d="M27 27h5M31 37h5M29 47h3" stroke="#c48a10" stroke-width="2.2" stroke-linecap="round"/><path d="M27 22q2-1 5-1" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round" fill="none"/></g><path d="M52 40l1.8 4.6L59 46l-5.2 1.4L52 52l-1.8-4.6L45 46l5.2-1.4z" fill="#fff3a8"~1.8/>',
  raton_campeon: '<path d="M32 10c0-5 5-7 10-5s6 0 8-3" fill="none"~2.6/><path d="M32 10c11 0 17 8 17 19v11c0 10-7 17-17 17s-17-7-17-17V29c0-11 6-19 17-19z" fill="#ffcb3d"~3/><path d="M32 11v16M15.5 27h33" stroke="#c48a10" stroke-width="2"/><rect x="29.5" y="15" width="5" height="9" rx="2.5" fill="#22c55e"~2/><path d="M32 33l2.4 4.8 5.3.8-3.9 3.7.9 5.3L32 45.1l-4.7 2.5.9-5.3-3.9-3.7 5.3-.8z" fill="#fff3a8"~1.8/><path d="M20 22q2-6 7-8" stroke="#fff3a8" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  claqueta_oro: '<rect x="8" y="27" width="48" height="29" rx="3" fill="#ffcb3d"~3/><path d="M14 37h20M14 44h28M14 51h16" stroke="#c48a10" stroke-width="2.6" stroke-linecap="round"/><rect x="8" y="20" width="48" height="8" fill="#1f2937"/><path d="M14 20h5l-4 8h-5zM28 20h5l-4 8h-5zM42 20h5l-4 8h-5z" fill="#ffcb3d"/><rect x="8" y="20" width="48" height="8" fill="none"~3/><g transform="rotate(-16 8 19)"><rect x="8" y="10" width="48" height="8" fill="#1f2937"/><path d="M14 10h5l-4 8h-5zM28 10h5l-4 8h-5zM42 10h5l-4 8h-5z" fill="#ffcb3d"/><rect x="8" y="10" width="48" height="8" fill="none"~3/></g><circle cx="9" cy="19" r="2.6" fill="#9ca3af"~1.8/>',
  palo_selfie: '<path d="M8 58L40 26" ~7/><path d="M8 58L40 26" stroke="#9ca3af" stroke-width="3.4" stroke-linecap="round"/><path d="M9 57l7-7" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/><g transform="rotate(-20 46 18)"><rect x="36" y="4" width="20" height="30" rx="4" fill="#1f2937"~3/><rect x="39" y="8" width="14" height="21" rx="2" fill="#7df3ff"/><circle cx="43" cy="16" r="1.5" fill="@O"/><circle cx="49" cy="16" r="1.5" fill="@O"/><path d="M42.5 21q3.5 3 7 0" fill="none"~1.8/></g>',
  cable_hdmi: '<g fill="none"><ellipse cx="26" cy="40" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="40" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><ellipse cx="26" cy="34" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="34" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><ellipse cx="26" cy="28" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="28" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><path d="M42 27q9-2 10-13" stroke="@O" stroke-width="6.5" stroke-linecap="round"/><path d="M42 27q9-2 10-13" stroke="#4b5563" stroke-width="3" stroke-linecap="round"/></g><g transform="rotate(8 52 10)"><rect x="46" y="8" width="12" height="9" rx="2" fill="#4b5563"~2.6/><path d="M46.5 0h11l-1.5 8h-8z" fill="#d1d5db"~2.4/><path d="M49 3.5h6" stroke="#ffcb3d" stroke-width="2"/></g>',
  pincho_kebab: '<g transform="rotate(-42 32 32)"><path d="M1 32h62" ~5/><path d="M1 32h62" stroke="#c8a27a" stroke-width="2.2" stroke-linecap="round"/><rect x="8" y="23" width="12" height="18" rx="4" fill="#8b4513"~2.6/><rect x="21" y="24" width="9" height="16" rx="3" fill="#7be04a"~2.6/><rect x="31" y="23" width="12" height="18" rx="4" fill="#8b4513"~2.6/><circle cx="50" cy="32" r="7.5" fill="#e63946"~2.6/><path d="M11 28l5 4M34 28l5 4M11 35l5 3M34 35l5 3" stroke="#5a2d0c" stroke-width="1.8" stroke-linecap="round"/><path d="M47 28.5q2-1.5 4 0" stroke="#ff9aa6" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
  micro_karaoke: '<g transform="rotate(40 32 34)"><path d="M28 30h8l-1.5 26a2.5 2.5 0 0 1-5 0z" fill="#ff5fa8"~3/><rect x="26" y="27" width="12" height="6" rx="2" fill="#9ca3af"~2.6/><circle cx="32" cy="18" r="11" fill="#e5e7eb"/><path d="M22 18h20M32 8v20M25 11l14 14M25 25l14-14" stroke="#9ca3af" stroke-width="1.6"/><circle cx="32" cy="18" r="11" fill="none"~3/><circle cx="32" cy="46" r="2" fill="#ffcb3d"~1.4/></g><path d="M8 20V9l8-2v11" fill="none"~2.4/><circle cx="6.5" cy="20" r="2.8" fill="@O"/><circle cx="14.5" cy="18" r="2.8" fill="@O"/>',
  mazo_hotfix: '<path d="M10 56L40 22" ~8/><path d="M10 56L40 22" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><g transform="rotate(42 40 22)"><rect x="22" y="11" width="36" height="22" rx="5" fill="#9ca3af"~3/><path d="M26 15h26" stroke="#d1d5db" stroke-width="2.4" stroke-linecap="round"/><rect x="33" y="15" width="14" height="14" rx="3" fill="#22c55e"~2.4/><path d="M40 18.5v7M36.5 22h7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>',
  joystick: '<rect x="6" y="40" width="52" height="17" rx="5" fill="#2b2d42"~3/><path d="M10 44h44" stroke="#4b5563" stroke-width="2" stroke-linecap="round"/><ellipse cx="25" cy="43" rx="6" ry="2.6" fill="#1f2937"~2.2/><path d="M25 42L20 18" ~6/><path d="M25 42L20 18" stroke="#d1d5db" stroke-width="2.6" stroke-linecap="round"/><circle cx="19" cy="15" r="9.5" fill="#ff3348"~3/><circle cx="16" cy="11.5" r="2.6" fill="#ff9aa6"/><ellipse cx="40" cy="47" rx="4.5" ry="3" fill="#ffcb3d"~2.4/><ellipse cx="51" cy="47" rx="4.5" ry="3" fill="#2e8bff"~2.4/>',
  katana_steam: '<g transform="rotate(42 32 32)"><rect x="28.5" y="43" width="7" height="16" rx="2" fill="#1b2838"~2.6/><path d="M29.5 47.5l5 2.5M29.5 52.5l5 2.5" stroke="#66c0f4" stroke-width="1.8"/><rect x="22" y="39" width="20" height="5" rx="2.5" fill="#ffcb3d"~2.6/><path d="M28.5 39V11q0-5 6.5-8 0 5 0 8v28z" fill="#e8edf3"~2.6/><path d="M32.5 36V12" stroke="#ffffff" stroke-width="1.6"/></g><g transform="rotate(-14 16 16)"><path d="M3 10h20l5 6-5 6H3z" fill="#7be04a"~2.4/><text x="13.5" y="19.5" font-size="8.5" font-family="Luckiest Guy, Arial Black, sans-serif" text-anchor="middle" fill="@O">-90%</text></g>',
});

;
// Fans Of · La serie: las miniaturas de los objetos de CABEZA y los ACCESORIOS (64 x 64). La ayuda y los atajos (~3, @O), en miniaturas.js.
'use strict';
/* ---------- cabeza ---------- */
Object.assign(MINIS, {
  cuernos: '<path d="M17 36C8 34 4 25 6 13c4 9 9 12 15 13z" fill="#f5f0dc"~3/><path d="M47 36c9-2 13-11 11-23-4 9-9 12-15 13z" fill="#f5f0dc"~3/><path d="M13 44a19 19 0 0 1 38 0z" fill="#9ca3af"~3/><path d="M32 25v18" stroke="#6b7280" stroke-width="2.4"/><path d="M19 33q3-5 8-6" stroke="#d1d5db" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="9" y="42" width="46" height="9" rx="3.5" fill="#a07a50"~3/><circle cx="17" cy="46.5" r="1.8" fill="#ffcb3d"/><circle cx="32" cy="46.5" r="1.8" fill="#ffcb3d"/><circle cx="47" cy="46.5" r="1.8" fill="#ffcb3d"/>',
  corona_carton: '<path d="M8 50V20l11 12 7-18 6 16 6-16 7 18 11-12v30z" fill="#ffd166"/><path d="M8 42h48" stroke="#e63946" stroke-width="6"/><path d="M8 50V20l11 12 7-18 6 16 6-16 7 18 11-12v30z" fill="none"~3/><path d="M26 36a6 4.5 0 0 1 12 0z" fill="#e0a95e"~1.8/><circle cx="18" cy="35" r="2" fill="#7be04a"~1.4/><circle cx="46" cy="35" r="2" fill="#7be04a"~1.4/>',
  gorro_aluminio: '<path d="M10 54L32 6l22 48z" fill="#d9dde3"/><path d="M23 28l9-3 6 4M17 41l11-4 8 4 10-3M13 50l10-3 9 3 9-3 9 3" stroke="#9aa3b2" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 54L32 6l22 48z" fill="none"~3/><path d="M26 22l3-7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M42 9q4 4 0 8M48 4q8 8 0 17" fill="none"~6/><path d="M42 9q4 4 0 8M48 4q8 8 0 17" fill="none" stroke="#7df3ff" stroke-width="2.6" stroke-linecap="round"/>',
  auriculares: '<path d="M14 40v-8a18 18 0 0 1 36 0v8" fill="none" stroke="@O" stroke-width="8" stroke-linecap="round"/><path d="M14 40v-8a18 18 0 0 1 36 0v8" fill="none" stroke="#3b3d52" stroke-width="3.6" stroke-linecap="round"/><rect x="7" y="34" width="14" height="21" rx="7" fill="#ff3348"~3/><rect x="43" y="34" width="14" height="21" rx="7" fill="#ff3348"~3/><rect x="17" y="37" width="6" height="15" rx="3" fill="#2b2d42"~2.2/><rect x="41" y="37" width="6" height="15" rx="3" fill="#2b2d42"~2.2/><path d="M10 39q3-2 5 0" stroke="#ff99a6" stroke-width="2" fill="none" stroke-linecap="round"/>',
  gorra_reves: '<path d="M16 42H3q-2 7 4 8h11z" fill="#b0213a"~3/><path d="M13 44a19 17 0 0 1 38 0z" fill="#e63946"~3/><path d="M32 27v17M22 30q-3 7-3 14M42 30q3 7 3 14" stroke="#b0213a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="32" cy="27" r="2.8" fill="#b0213a"~2/><path d="M26 44v-6h12v6" fill="#fff6ea"~2.4/><path d="M13 44h38" ~3/>',
  casco_vr: '<path d="M8 32q0-18 24-18t24 18" fill="none"~6.5/><path d="M8 32q0-18 24-18t24 18" fill="none" stroke="#4b5563" stroke-width="3" stroke-linecap="round"/><rect x="5" y="26" width="54" height="25" rx="8" fill="#2b2d42"~3/><rect x="10" y="31" width="44" height="14" rx="5" fill="#2e8bff"~2.4/><path d="M15 35.5l8-2.5M30 35h7" stroke="#7df3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M26 51q6-7 12 0" fill="#1f2937"~2.4/>',
  orejas_gato: '<path d="M8 56q0-34 24-34t24 34" fill="none"~8/><path d="M8 56q0-34 24-34t24 34" fill="none" stroke="#ff8fd0" stroke-width="4" stroke-linecap="round"/><path d="M11 37L13 9l15 17z" fill="#2b2d42"~3/><path d="M15.5 30.5l1.2-14 7 8z" fill="#ff8fd0"/><path d="M53 37L51 9 36 26z" fill="#2b2d42"~3/><path d="M48.5 30.5l-1.2-14-7 8z" fill="#ff8fd0"/><path d="M16 14l1-2" stroke="#4b5563" stroke-width="2" stroke-linecap="round"/>',
  corona_huesos: '<circle cx="22" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="26" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="38" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="42" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="6.5" cy="19.5" r="3" fill="#efeadf"~2.2/><circle cx="57.5" cy="19.5" r="3" fill="#efeadf"~2.2/><path d="M8 50V22l10 9 6-15 8 13 8-13 6 15 10-9v28z" fill="#efeadf"/><rect x="8" y="41" width="48" height="9" fill="#c9c2b0"/><path d="M8 50V22l10 9 6-15 8 13 8-13 6 15 10-9v28z" fill="none"~3/><path d="M8 41h48" ~2.4/><circle cx="18" cy="45.5" r="2.4" fill="#5ef2d0"~1.6/><circle cx="46" cy="45.5" r="2.4" fill="#5ef2d0"~1.6/><circle cx="32" cy="33" r="5.6" fill="#fff"~2.2/><circle cx="30" cy="33" r="1.4" fill="@O"/><circle cx="34" cy="33" r="1.4" fill="@O"/><path d="M30 37.5h4" ~1.6/>',
  yelmo_olimpo: '<path d="M13 26C14 12 23 4 34 4c10 0 17 8 18 18-5-5-11-8-18-8S20 18 13 26z" fill="#e63946"~3/><path d="M22 12q6-3 11 1M37 8q8 2 10 9" stroke="#b0213a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 58V34a20 20 0 0 1 40 0v24z" fill="#ffcb3d"~3/><path d="M19 35h26v7h-9v16h-8V42h-9z" fill="@O"/><path d="M17 29q3-7 10-10" stroke="#fff3a8" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  gafas_pixel: '<rect x="4" y="22" width="56" height="4.5" fill="@O"/><rect x="10" y="26" width="20" height="8" fill="@O"/><rect x="14" y="33.5" width="14" height="4.5" fill="@O"/><rect x="34" y="26" width="20" height="8" fill="@O"/><rect x="38" y="33.5" width="14" height="4.5" fill="@O"/><rect x="29.5" y="26" width="5" height="4" fill="@O"/><rect x="14" y="26" width="4" height="4" fill="#fff"/><rect x="18" y="30" width="4" height="4" fill="#fff"/><rect x="38" y="26" width="4" height="4" fill="#fff"/><rect x="42" y="30" width="4" height="4" fill="#fff"/><path d="M54 10l1.6 4L60 15.6l-4.4 1.6L54 21l-1.6-3.8L48 15.6l4.4-1.6z" fill="#fff3a8"~1.6/>',
  gorro_abuela: '<path d="M11 47c0-15 9.5-25 21-25s21 10 21 25z" fill="#e63946"/><path d="M14 34h36M12 40.5h40" stroke="#fff6ea" stroke-width="3"/><path d="M11 47c0-15 9.5-25 21-25s21 10 21 25z" fill="none"~3/><rect x="8" y="44" width="48" height="10" rx="5" fill="#fff6ea"~3/><path d="M15 46.5v5M21 46.5v5M27 46.5v5M33 46.5v5M39 46.5v5M45 46.5v5M51 46.5v5" stroke="#e2d1b8" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="17" r="7.5" fill="#fff6ea"~3/>',
  gorro_cumple: '<path d="M13 56L32 10l19 46z" fill="#a855f7"~3/><circle cx="26" cy="42" r="2.8" fill="#ffcb3d"~1.4/><circle cx="37" cy="33" r="2.6" fill="#7df3ff"~1.4/><circle cx="36" cy="48" r="2.8" fill="#ff5fa8"~1.4/><circle cx="30" cy="24" r="2.2" fill="#7be04a"~1.2/><path d="M13 56q19 5 38 0" fill="none"~3/><path d="M32 10l-5-5M32 10l5-5M32 10V3" ~3/><circle cx="32" cy="10" r="4.6" fill="#ffcb3d"~2.4/><path d="M8 16l3 2M56 20l-3 2M54 8l-2 3" stroke="#ffcb3d" stroke-width="2.6" stroke-linecap="round"/>',
  casco_moto: '<path d="M10 40a22 22 0 0 1 44 0v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#2e8bff"/><path d="M32 19v12" stroke="#fff6ea" stroke-width="4.5"/><path d="M10 40a22 22 0 0 1 44 0v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="none"~3/><rect x="12" y="32" width="40" height="13" rx="3" fill="#1f2937"~2.6/><path d="M16 36.5h12" stroke="#7df3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M16 28q3-7 9-9" stroke="#9ccaff" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  mascara_luchador: '<path d="M32 6c14 0 22 11 22 25 0 15-9 27-22 27S10 46 10 31C10 17 18 6 32 6z" fill="#e63946"/><path d="M32 7v17" stroke="#ffcb3d" stroke-width="3.6"/><path d="M32 6c14 0 22 11 22 25 0 15-9 27-22 27S10 46 10 31C10 17 18 6 32 6z" fill="none"~3/><path d="M14 28q8-6 16 2-4 8-12 6-5-2-4-8z" fill="#fff6ea"~2.4/><path d="M50 28q-8-6-16 2 4 8 12 6 5-2 4-8z" fill="#fff6ea"~2.4/><ellipse cx="22" cy="31" rx="3.4" ry="2.6" fill="@O"/><ellipse cx="42" cy="31" rx="3.4" ry="2.6" fill="@O"/><ellipse cx="32" cy="46" rx="8" ry="5.6" fill="#ffcb3d"~2.2/><ellipse cx="32" cy="46" rx="5" ry="3.2" fill="@O"/>',
  corona_troll: '<g transform="rotate(-14 32 36)"><circle cx="8" cy="21" r="3.6" fill="#ffcb3d"~2.2/><circle cx="32" cy="14" r="3.6" fill="#ffcb3d"~2.2/><circle cx="56" cy="21" r="3.6" fill="#ffcb3d"~2.2/><path d="M8 52V22l11 11 13-18 13 18 11-11v30z" fill="#ffcb3d"/><rect x="8" y="44" width="48" height="8" fill="#f0a818"/><path d="M8 52V22l11 11 13-18 13 18 11-11v30z" fill="none"~3/><path d="M8 44h48" ~2.4/><path d="M32 30l6 6.5-6 6.5-6-6.5z" fill="#7be04a"~2.4/><circle cx="17" cy="38" r="2.8" fill="#a855f7"~1.6/><circle cx="47" cy="38" r="2.8" fill="#a855f7"~1.6/><path d="M14 28l3-3" stroke="#fff3a8" stroke-width="2.4" stroke-linecap="round"/></g>',
});

/* ---------- accesorios ---------- */
Object.assign(MINIS, {
  taza: '<path d="M44 29h3.5a6.5 6.5 0 0 1 0 13H44" fill="none"~3.2/><path d="M14 23h30v23a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#ffffff"/><rect x="14" y="31" width="30" height="8" fill="#2e8bff"/><path d="M14 23h30v23a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="none"~3/><ellipse cx="29" cy="23" rx="15" ry="3.6" fill="#7a4a24"~2.6/><path d="M23 16c-3-3 3-5 0-9M31 16c-3-3 3-5 0-9" stroke="#cdb9ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  pase_caducado: '<g transform="rotate(-12 32 32)"><path d="M5 19h54v9a4 4 0 0 0 0 8v9H5v-9a4 4 0 0 0 0-8z" fill="#ffe14d"~3/><path d="M45 20v24" stroke="@O" stroke-width="2" stroke-dasharray="2.6 2.6"/><path d="M11 26h26M11 32h20M11 38h24" stroke="#c4a20c" stroke-width="2.4" stroke-linecap="round"/></g><g transform="rotate(14 32 34)"><rect x="13" y="25" width="34" height="16" rx="3" fill="none" stroke="#e63946" stroke-width="3.6"/><path d="M21 29l18 8M39 29l-18 8" stroke="#e63946" stroke-width="3.6" stroke-linecap="round"/></g>',
  almohada: '<path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="@O" stroke-width="21" stroke-linecap="round"/><path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="#7dd3fc" stroke-width="15" stroke-linecap="round"/><path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M27 4h6l-6 6h6M37 0h4l-4 4h4" fill="none"~2.2/>',
  silla_gamer: '<path d="M12 30v10h7M52 30v10h-7" fill="none"~3.6/><path d="M18 5h28l-3 31H21z" fill="#e63946"/><path d="M18 5h6l1.2 31h-4.2zM46 5h-6l-1.2 31h4.2z" fill="#1f2937"/><path d="M18 5h28l-3 31H21z" fill="none"~3/><rect x="26" y="9" width="12" height="6" rx="3" fill="#1f2937"~2/><rect x="13" y="35" width="38" height="8.5" rx="4" fill="#1f2937"~3/><path d="M32 44v9M16 54h32" ~5/><path d="M32 44v9M16 54h32" stroke="#6b7280" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="58" r="3.2" fill="#4b5563"~2/><circle cx="32" cy="58" r="3.2" fill="#4b5563"~2/><circle cx="48" cy="58" r="3.2" fill="#4b5563"~2/>',
  cofre: '<rect x="9" y="31" width="46" height="22" rx="3" fill="#b8692a"/><path d="M9 31v-6a11 11 0 0 1 11-11h24a11 11 0 0 1 11 11v6z" fill="#d9883f"/><path d="M20 14v39M44 14v39" stroke="#ffcb3d" stroke-width="4.5"/><rect x="9" y="31" width="46" height="22" rx="3" fill="none"~3/><path d="M9 31v-6a11 11 0 0 1 11-11h24a11 11 0 0 1 11 11v6z" fill="none"~3/><rect x="27" y="27" width="10" height="12" rx="2" fill="#ffcb3d"~2.6/><circle cx="32" cy="32.5" r="1.7" fill="@O"/><path d="M55 4l1.6 4.4L61 10l-4.4 1.6L55 16l-1.6-4.4L49 10l4.4-1.6z" fill="#fff3a8"~1.6/>',
  diploma: '<g transform="rotate(-6 32 32)"><rect x="6" y="11" width="52" height="38" rx="2" fill="#8a5a33"~3/><rect x="11" y="16" width="42" height="28" fill="#fff6ea"~2/><path d="M19 23h26M17 29h30M21 35h22" stroke="#c9b28f" stroke-width="2.2" stroke-linecap="round"/></g><path d="M44 47l-3 13 5-3 4 4 1-13z" fill="#e63946"~2.2/><circle cx="47" cy="45" r="7.5" fill="#ffcb3d"~2.6/><path d="M47 41l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#c48a10"/>',
  corbata_ceo: '<path d="M28 15h8l6 34-10 11-10-11z" fill="#e63946"/><path d="M27 25l10-4M25 35l13-5M24 45l15-6" stroke="#b0213a" stroke-width="3"/><path d="M28 15h8l6 34-10 11-10-11z" fill="none"~3/><rect x="21" y="30" width="22" height="4.5" rx="1.6" fill="#ffcb3d"~2.2/><path d="M26 6h12l-2 10h-8z" fill="#b0213a"~3/><path d="M14 3l12 3 5 9-8 6zM50 3l-12 3-5 9 8 6z" fill="#fff6ea"~2.6/>',
  bebida_xxl: '<rect x="17" y="5" width="30" height="54" rx="6" fill="#1f2937"~3/><rect x="17" y="13" width="30" height="5" fill="#7be04a"/><rect x="17" y="46" width="30" height="5" fill="#7be04a"/><path d="M17 13h30M17 18h30M17 46h30M17 51h30" stroke="@O" stroke-width="2"/><path d="M29 7.5h7" stroke="#9ca3af" stroke-width="2.6" stroke-linecap="round"/><path d="M36 20l-9 13.5h6L29 45l11-15.5h-6l4-9.5z" fill="#ffcb3d"~2.4/><path d="M22 22v20" stroke="#4b5563" stroke-width="2.6" stroke-linecap="round"/>',
  disco_fisico: '<rect x="5" y="10" width="34" height="42" rx="3" fill="#2e8bff"~3/><path d="M10 14v34" stroke="#1d5fc9" stroke-width="2.6"/><path d="M15 18h18M15 23h12" stroke="#9ccaff" stroke-width="2.4" stroke-linecap="round"/><circle cx="41" cy="37" r="20" fill="#e5e7eb"~3/><path d="M28 28a16 16 0 0 1 22-4" stroke="#ff8fd0" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M53 45a15 15 0 0 1-9 6" stroke="#7df3ff" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="41" cy="37" r="6.5" fill="#9ca3af"~2.4/><circle cx="41" cy="37" r="2.4" fill="@O"/>',
  alfombrilla: '<path d="M2 46v5h44l16-26v-5L46 46z" fill="#1f2937"~3/><path d="M2 46L18 20h44L46 46z" fill="#2b2d42"~3/><path d="M8 43L20 23h37L45 43z" fill="none" stroke="#a855f7" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 23h37" stroke="#22e3ff" stroke-width="2.6" stroke-linecap="round"/><g transform="rotate(30 37 32)"><ellipse cx="37" cy="32" rx="5.5" ry="7.5" fill="#e5e7eb"~2.4/><path d="M37 25v5" stroke="#9ca3af" stroke-width="1.6"/></g>',
  microfono_oro: '<path d="M32 46v9M22 57h20" ~4/><path d="M18 26v6a14 14 0 0 0 28 0v-6" fill="none"~3.6/><rect x="22" y="5" width="20" height="34" rx="10" fill="#ffcb3d"~3/><path d="M23 15h18M22.5 21h19M23 27h18" stroke="#c48a10" stroke-width="2"/><rect x="21" y="30" width="22" height="5" rx="2" fill="#f0a818"~2.2/><path d="M27 10v6" stroke="#fff3a8" stroke-width="2.4" stroke-linecap="round"/>',
  nucleo_plasma: '<circle cx="32" cy="32" r="25" fill="#9ca3af"~3/><circle cx="32" cy="10.5" r="2.2" fill="#6b7280"/><circle cx="53.5" cy="32" r="2.2" fill="#6b7280"/><circle cx="32" cy="53.5" r="2.2" fill="#6b7280"/><circle cx="10.5" cy="32" r="2.2" fill="#6b7280"/><circle cx="32" cy="32" r="17" fill="#0e7490"~3/><circle cx="32" cy="32" r="11.5" fill="#7df3ff"/><circle cx="32" cy="32" r="5.5" fill="#ecfeff"/><path d="M23 23l4 5M41 41l-4-5M41 23l-4 5" stroke="#ecfeff" stroke-width="2" stroke-linecap="round"/>',
  cartucho_dorado: '<path d="M11 5h42v45l-6 9H17l-6-9z" fill="#ffcb3d"~3/><path d="M17 9.5h30" stroke="#c48a10" stroke-width="2.2" stroke-linecap="round"/><rect x="17" y="15" width="30" height="25" rx="2" fill="#fff6ea"~2.4/><path d="M20 37l7-9 5 6 4-4 8 7z" fill="#a16207"/><circle cx="38" cy="21" r="2.8" fill="#ff7a1a"/><path d="M22 51v5M27 51v5M32 51v5M37 51v5M42 51v5" stroke="#a16207" stroke-width="2.2" stroke-linecap="round"/><path d="M14 12v30" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round"/>',
  boton_pausa: '<rect x="7" y="44" width="50" height="13" rx="4.5" fill="#2b2d42"~3/><circle cx="32" cy="29" r="21" fill="#ff3348"~3/><rect x="22.5" y="19" width="6.5" height="20" rx="2" fill="#fff6ea"~2.2/><rect x="35" y="19" width="6.5" height="20" rx="2" fill="#fff6ea"~2.2/><path d="M17 24q3-9 12-12" stroke="#ff9aa6" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
  patinete: '<path d="M2 36h8M4 29h6" stroke="@O" stroke-width="2.8" stroke-linecap="round"/><path d="M47 47L40 10" ~6.5/><path d="M47 47L40 10" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/><path d="M32 10h15" ~6.5/><path d="M32 10h15" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/><rect x="9" y="43" width="40" height="7" rx="3.5" fill="#22c55e"~3/><circle cx="14" cy="53" r="6" fill="#2b2d42"~3/><circle cx="49" cy="53" r="6" fill="#2b2d42"~3/><circle cx="14" cy="53" r="2" fill="#9ca3af"/><circle cx="49" cy="53" r="2" fill="#9ca3af"/><circle cx="44" cy="25" r="2.4" fill="#ffcb3d"~1.6/>',
  bolsa_pipas: '<path d="M13 13h36l-2 45H15z" fill="#ffcb3d"/><rect x="13" y="13" width="36" height="10" fill="#e63946"/><path d="M13 13h36l-2 45H15z" fill="none"~3/><path d="M13 13l3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4" fill="none"~2.4/><circle cx="31" cy="40" r="9" fill="none" stroke="#ff7a1a" stroke-width="4.4" stroke-dasharray="3 2.4"/><circle cx="31" cy="40" r="5" fill="#5a361b"~2/><ellipse cx="53" cy="50" rx="2.6" ry="4.4" transform="rotate(30 53 50)" fill="#2b2d42"~1.4/><ellipse cx="58" cy="57" rx="2.6" ry="4.4" transform="rotate(-20 58 57)" fill="#2b2d42"~1.4/><path d="M52.5 48.5l1 2.6M57.5 55.5l1 2.6" stroke="#f5f0dc" stroke-width="1.2" stroke-linecap="round"/>',
  llavero_suerte: '<circle cx="14" cy="13" r="8" fill="none"~6.5/><circle cx="14" cy="13" r="8" fill="none" stroke="#d1d5db" stroke-width="2.8"/><path d="M20 19l6 6" ~3.2/><circle cx="31" cy="31" r="9" fill="#15803d"~2.6/><circle cx="46" cy="31" r="9" fill="#15803d"~2.6/><circle cx="31" cy="46" r="9" fill="#15803d"~2.6/><circle cx="46" cy="46" r="9" fill="#15803d"~2.6/><path d="M38.5 38.5L31 31M38.5 38.5l7.5-7.5M38.5 38.5L31 46M38.5 38.5l7.5 7.5" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><circle cx="38.5" cy="38.5" r="3.4" fill="#ffcb3d"~2/><path d="M28 27.5q1-2 3-2.5" stroke="#86efac" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  mochila_ruedas: '<path d="M24 16V4h16v12" fill="none"~6.5/><path d="M24 16V4h16v12" fill="none" stroke="#9ca3af" stroke-width="3"/><rect x="13" y="14" width="38" height="40" rx="8" fill="#2e8bff"~3/><path d="M13 25q19-7 38 0" fill="none" stroke="#1d5fc9" stroke-width="2.6"/><rect x="19" y="32" width="26" height="16" rx="4" fill="#1d5fc9"~2.4/><path d="M23 38h18" stroke="#9ccaff" stroke-width="1.8" stroke-linecap="round"/><path d="M18 19q2-2 5-2" stroke="#9ccaff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="56" r="4.6" fill="#2b2d42"~2.4/><circle cx="44" cy="56" r="4.6" fill="#2b2d42"~2.4/>',
  powerbank: '<path d="M32 5q0-4 9-3t11 8v18" fill="none"~3/><rect x="49" y="27" width="6" height="8" rx="1.5" fill="#9ca3af"~2/><rect x="27" y="4" width="10" height="5" rx="1" fill="#9ca3af"~2/><rect x="15" y="8" width="30" height="50" rx="5" fill="#1f2937"~3/><rect x="21" y="16" width="18" height="7" rx="1.5" fill="#7be04a"/><rect x="21" y="26" width="18" height="7" rx="1.5" fill="#7be04a"/><rect x="21" y="36" width="18" height="7" rx="1.5" fill="#7be04a"/><path d="M32 46l-4 5h3l-2 4.5 5-6h-3l2-3.5z" fill="#ffcb3d"/><path d="M19 13v5" stroke="#4b5563" stroke-width="2.4" stroke-linecap="round"/>',
  capa_heroe: '<path d="M20 10h24q2 18 15 45-8 4-15-2-6 6-12 0-6 6-12 0-7 6-15 2 13-27 15-45z" fill="#e63946"~3/><path d="M28 15q-2 18-9 37M36 15q2 18 9 37M32 16v36" stroke="#b0213a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 10q18 8 36 0" fill="none"~5.5/><path d="M14 10q18 8 36 0" fill="none" stroke="#b0213a" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="13" r="5.5" fill="#ffcb3d"~2.6/><circle cx="30.5" cy="11.5" r="1.4" fill="#fff3a8"/>',
});

;
// Fans Of · PROGRESO: la economía, el catálogo de cada juego, las calidades, la tienda y la partida guardada.
//
// Cada juego dice, ANTES de que se cargue lo común (en su js/ajustes.js):
//   AJUSTES.guardado   el nombre de su partida guardada (cada juego tiene la suya: nunca se comparten)
//   AJUSTES.econ       los números de economía que cambia o añade respecto a los de aquí
// y DESPUÉS, en su código:
//   ABILITIES = catalogo('ab', {…}) e ITEMS = catalogo('eq', {…})   qué hace cada habilidad y objeto en ese juego
//   newSave() y migrateSave(partida, original)                       cómo es una partida nueva y cómo se pone al día una antigua
//   SAVE = loadSave()                                                 cuando ya tiene todo lo anterior
'use strict';
/* ---------- economía: los números comunes; AJUSTES.econ los cambia o añade otros ---------- */
const ECON = Object.assign({
  lvlStep: 0.06, maxLvl: 10,                                                     // +6 % de vida y daño por nivel
  xpNeed:   [0, 50, 100, 175, 300, 500, 800, 1300, 2000, 3200],                  // XP para pasar del nivel i al i+1
  goldCost: [0, 50, 100, 200, 400, 750, 1500, 3000, 6000, 12000],                // oro para pasar del nivel i al i+1
  xpPerPlay: 10, winXpMult: 1.3,                                                 // XP por cada carta jugada; +30 % si ganas
  camp: { first: [100, 5], replay: 30, stars3: [50, 5], boss: [300, 25], lose: 10 },  // [oro, gemas]
  pull: 50,                                                                      // gemas por tirada
  odds: { basic: 30, common: 25, rare: 30, epic: 12, legendary: 3 },            // probabilidades del gashapón (%) · v0.9.63: el 55 % de antes se reparte entre Común y Poco común
  pityEpic: 10, pityLeg: 50,                                                     // garantía: épica o mejor cada 10, legendaria a las 50 (un juego puede cambiar la de habilidades y objetos con pityLegObj)
  // legSegura: false (en AJUSTES.econ) = la épica asegurada de cada 10 tiradas nunca es legendaria; sin ponerlo, a veces sí (por defecto)
  start: { gold: 150, gems: 100 },
  scrap: { basic: 15, common: 25, rare: 60, epic: 150, legendary: 400 },      // oro al despedir una copia (x1 Básica, x1,5 Normal, x2 Buena, x3 Excelente, x5 Perfecta)
  reroll: { basic: 150, common: 250, rare: 500, epic: 1000, legendary: 2000 }, // oro por volver a tirar los números de una copia (precio de salida)
  rerollSube: 0.10, rerollTope: 2,                                 // cada evaluación de la misma copia sube el precio un 10 % (lineal), hasta el doble; un anuncio lo devuelve al de salida (ADS.slots.reroll)
  dupGold: 0,                                                      // gashapón de cartas: una repetida sin estrellas que subir da oro (lo pone cada juego)
  logrosGemas: 1,                                                  // las gemas de cada logro se multiplican por esto (un juego pone 1/3 para que den un tercio)
  pityQ: 10,                                                       // garantía: calidad Director (excelente) o mejor como mucho cada 10 tiradas
}, AJUSTES.econ);

/* ---------- catálogo: lo que un juego usa de la serie, con lo que hace en él ---------- */
// efectos: { id: { desc: 'texto con {0}, {1}… (o {v})', st: [valores centrales] o vals: [flojo, central, fuerte], … } }
// Se puede cambiar cualquier dato de la serie para ese juego (por ejemplo, rar). El orden es el de `efectos`.
function catalogo(tipo, efectos) { const out = {}; for (const id in efectos) out[id] = Object.assign({}, CATALOGO[tipo][id], efectos[id]); return out; }
const fitsFac = (id, f) => !ITEMS[id] || !ITEMS[id].fac || ITEMS[id].fac === f;
const defOf = it => (it.k === 'ab' ? ABILITIES : ITEMS)[it.id];
// Un juego puede marcar una habilidad u objeto con flag: 'nombre' (lo nuevo, aún sin abrir): mientras ese flag esté cerrado no sale en el gashapón,
// la biblioteca, las probabilidades, los premios ni los logros. Se pregunta cada vez (NUCLEO.flag), así que abrirlo llega sin recargar.
const enCatalogo = (DB, id) => !!DB[id] && (!DB[id].flag || NUCLEO.flag(DB[id].flag, 'Habilidades u objetos nuevos'));
/* ---------- calidades: cada copia tiene la suya ---------- */
function rollQ(minTier) {
  const pool = QTIERS.slice(minTier || 0); let x = Math.random() * pool.reduce((a, t) => a + t.p, 0);
  for (const t of pool) { if (x < t.p) return Math.floor((t.lo + Math.random() * (t.hi - t.lo)) * 1000) / 1000; x -= t.p; }
  return 1;
}
const tierOf = q => (q >= 1 ? 4 : q >= 0.88 ? 3 : q >= 0.7 ? 2 : q >= 0.4 ? 1 : 0);
const avgQ = it => it.q.reduce((a, b) => a + b, 0) / it.q.length;
// los efectos de una copia: su valor central (c) y con cuántos decimales se enseña (dec; los valores pequeños, con más)
const statsOf = it => { const D = defOf(it); return (D.st || [D.vals[1]]).map(c => ({ c, dec: D.dec != null ? D.dec : c < 5 ? 2 : 1 })); };
const rnd = (v, dec) => { const m = Math.pow(10, dec); return Math.round(v * m) / m; };
const valsOf = it => statsOf(it).map((st, i) => rnd(st.c * (0.5 + (it.q[i] == null ? 0.5 : it.q[i])), st.dec));

/* ---------- tienda (de prueba: nada se cobra; los precios son orientativos) ---------- */
const SHOP = {
  gold: [
    { id: 'g1', name: 'Puñado de oro', amt: 1000, eur: 0.99, note: 'Para ir tirando.' },
    { id: 'g2', name: 'Saco de oro', amt: 6000, eur: 4.99, note: 'El CEO te lo agradece personalmente (no).' },
    { id: 'g3', name: 'Cofre de oro', amt: 13000, eur: 9.99, note: 'Huele a los millones de Microblizz.' },
    { id: 'g4', name: 'Cámara acorazada', amt: 28000, eur: 19.99, note: 'Incluye la llave. La puerta no.' },
    { id: 'g5', name: 'Bóveda del CEO', amt: 75000, eur: 49.99, note: 'Para subir cartas al 10 sin mirar el precio.' },
  ],
  gems: [
    { id: 'e1', name: 'Bolsita de gemas', amt: 100, eur: 0.99, note: 'Dos tiradas del gashapón.' },
    { id: 'e2', name: 'Puñado de gemas', amt: 550, eur: 4.99, note: 'Brillan más que el futuro de Microblizz.' },
    { id: 'e3', name: 'Saco de gemas', amt: 1200, eur: 9.99, note: '' },
    { id: 'e4', name: 'Cofre de gemas', amt: 2600, eur: 19.99, note: '' },
    { id: 'e5', name: 'Caja fuerte de gemas', amt: 7000, eur: 49.99, note: 'Ni el becario sabe la combinación.' },
  ],
  joke: { name: 'Paquete Millonario', amt: 1000000, was: 500, eur: 100 },
  gift: { gold: 100, gems: 5 },
};

/* ---------- la partida guardada: en el navegador, una por juego ---------- */
const SAVE_KEY = AJUSTES.guardado;
let SAVE = null;
function loadSave() {
  try { const t = localStorage.getItem(SAVE_KEY); if (t) { const o = JSON.parse(t); if (o && o.v === 1) return migrateSave(Object.assign(newSave(), o), o); } } catch (e) { /* sin almacenamiento */ }
  return newSave();
}
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: el progreso vive en memoria */ }
  if (typeof CUENTA !== 'undefined') CUENTA.cambio();   // y, un rato después, a la nube (core/js/sistema/cuenta.js)
}
const uSave = k => (SAVE.units[k] || (SAVE.units[k] = { lvl: 1, xp: 0 }));   // el nivel y la experiencia de una carta
const invGet = uid => (uid ? SAVE.inv.find(it => it.u === uid) : null);      // una copia del inventario

;
// Fans Of · ECONOMÍA: el único sitio por donde entran y salen el oro, las gemas y las entradas del gashapón.
//
// Ningún código escribe SAVE.gold, SAVE.gems ni SAVE.tickets directamente: pide ECO.ganar o ECO.gastar con el motivo.
// Hoy hay un solo motor (local: apunta en la partida guardada, igual que antes). Cuando haya recursos en la nube
// (PLAN-CUENTAS.md, puntos 14 y 15) se cambia el motor aquí y los juegos no se enteran.
// Ni ganar ni gastar guardan la partida ni repintan la cartera: eso lo sigue haciendo quien llama (saveGame, updateWallets).
'use strict';
// Lo máximo que el servidor deja ganar por cada motivo (PLAN-CUENTAS.md, 15.13): vez = por cobro, dia = en 24 h (todas las vezes juntas), unica = una sola vez por cuenta.
// Son topes generosos para cortar las trampas gordas, no el cálculo del premio; se afinan con lo que apunte el servidor (movimientos.nota guarda lo recortado).
// Cada juego añade los suyos en AJUSTES.topes. herramientas/subir_datos.py los sube a tablas_juego.datos.topes.
const TOPES_COMUNES = {
  mision: { vez: { gold: 2000, gems: 200 }, dia: { gold: 20000, gems: 1000 }, calcula: 'mision' },   // el servidor da lo de premios.mision, una vez por misión y periodo
  premio: { vez: { gold: 20000, gems: 30000, tickets: 30 }, dia: { gold: 100000, gems: 40000, tickets: 60 }, calcula: ['logros', 'login', 'pase', 'pase-pvp'] },   // logros, racha de días y pase de batalla: el servidor pone la cantidad y comprueba que se pueda cobrar
  'compra-pase': { vez: {}, dia: {}, calcula: 'pase-premium' },
  'compra-pase-pvp': { vez: {}, dia: {}, calcula: 'pase-pvp-premium' },   // el Pase del Pase (compra de prueba del pase PvP)
  objeto: { vez: {}, dia: {}, calcula: 'objeto' },   // regalos de un objeto (starter, mito, facitem, cafe): el servidor comprueba que sean posibles y los apunta una vez   // el pase Ejecutivo (compra de prueba)
  'horas-extra': { vez: { gold: 150000, gems: 5000 }, dia: { gold: 600000, gems: 20000 }, calcula: 'horas' },   // el servidor limita lo cobrado al tiempo que ha pasado desde el cobro anterior
  'regalo-diario': { vez: { gold: 300, gems: 20 }, dia: { gold: 600, gems: 40 }, fijo: 'gift', diario: true },   // fijo: el servidor da SIEMPRE lo de premios.gift, una vez por día (hora de Madrid)
  compra: { vez: { gold: 100000, gems: 10000 }, dia: { gold: 1000000, gems: 100000 } },   // la tienda de prueba (no cobra); desaparece cuando haya pagos reales
  pruebas: { vez: { gold: 3000000, gems: 5000 }, dia: { gold: 12000000, gems: 20000 } },   // modo pruebas de quien desarrolla
  'quitar-pruebas': { vez: {}, dia: {} },   // solo restas
  'tienda-gemas': { vez: {}, dia: {} },   // la tienda de gemas sin cuenta (core/js/sistema/tienda-fija.js): solo restas; con cuenta cobra comprar_fijo (servidor/112)
  gachapon: { vez: {}, dia: {} }, 'retirar-numeros': { vez: {}, dia: {} }, 'mejorar-carta': { vez: {}, dia: {} },   // gastos que cuenta un juego que aún los hace aquí: solo restas
  despedir: { vez: { gold: 1000000 }, dia: { gold: 5000000 } },   // oro de despedir copias (el juego con servidor lo calcula allí)
};
const ECO = {
  topes: () => Object.assign({}, TOPES_COMUNES, AJUSTES.topes || {}),
  // motivo: para qué es (ahora solo documenta; el servidor lo apuntará en el libro de movimientos)
  // v: { gold, gems, tickets }, cada uno opcional
  ganar(motivo, v, evento) { return ECO.motor.mover(motivo, v, 1, evento); },   // devuelve la clave con la que se manda al servidor (o nada si no se manda)   // evento: lo que ha pasado (el servidor calcula el premio con él si sabe), p. ej. { tipo: 'camp', nivel, dif, estrellas, victoria, jefe }
  gastar(motivo, v, evento) { ECO.motor.mover(motivo, v, -1, evento); },   // evento: igual que en ganar (el pase que se paga con gemas lo lleva)
  // ¿esta acción la hace el servidor? Solo si el juego lo pide (AJUSTES.servidor) y hay cuenta activa; si no, se calcula aquí como siempre
  servidor(accion) { return typeof CUENTA !== 'undefined' && CUENTA.activa && typeof ECO_SOMBRA !== 'undefined' && !!(AJUSTES.servidor && AJUSTES.servidor[accion]); },
  ya() { if (typeof ECO_SOMBRA !== 'undefined') ECO_SOMBRA.enviar(); },   // mandar ahora lo pendiente (cuando se espera algo del servidor, como objetos)
  errorTexto(e) {
    const m = String((e && e.message) || e);
    return /faltan_gemas/.test(m) ? 'Te faltan gemas' : /falta_oro/.test(m) ? 'Te falta oro' : /falta_xp/.test(m) ? 'Todavía te falta experiencia'
      : /sin_anuncios/.test(m) ? 'Por hoy ya no quedan más anuncios aquí. ¡Mañana más!'
      : /copia_no_existe|nada_que_despedir|no_se_puede/.test(m) ? 'Esa copia no está en tu cuenta (viene de antes de la nube o del modo pruebas)'
      : e && e.estado >= 400 ? 'El servidor ha dado un error y ya queda apuntado' : 'Necesitas conexión para esto';   // con estado HTTP el servidor sí contestó: no es la red
  },
  // llamar a una función del servidor: antes se manda lo pendiente (y la cuenta se migra y concilia); después el saldo y las garantías del servidor mandan
  async pedir(rpc, params) {
    await ECO_SOMBRA.vaciar();
    const r = await CUENTA.rpc(rpc, Object.assign({ p_juego: AJUSTES.id, p_clave: ECO_SOMBRA.id() }, params));
    SAVE.gold = r.oro; SAVE.gems = r.gemas; SAVE.tickets = r.entradas; if (r.garantia) Object.assign(SAVE.pity, r.garantia);
    ECO_SOMBRA.apuntaLocal(r);
    return r;
  },
  // el servidor tira (n = 1, 10 o 50) y devuelve las copias nuevas
  async tirar(maquina, n) {
    const desbloqueadas = typeof FACTION_ORDER !== 'undefined' && typeof isUnlocked === 'function' ? FACTION_ORDER.filter(f => isUnlocked(f)) : [];
    const X = typeof MAQUINAS !== 'undefined' && MAQUINAS[maquina];   // una máquina de un juego trae su propia función del servidor (X.rpc)
    const r = X && X.rpc ? await ECO.pedir(X.rpc, { p_n: n, p_desbloqueadas: desbloqueadas }) : await ECO.pedir('tirar', { p_maquina: maquina, p_n: n, p_desbloqueadas: desbloqueadas });
    return r.resultados;
  },
  despedir(uids) { return ECO.pedir('despedir', { p_uids: uids }); },            // -> { despedidas, oro_ganado }
  retirarNumeros(uid) { return ECO.pedir('retirar_numeros', { p_uid: uid }); },   // -> { q: [calidades nuevas], ev: evaluaciones hechas a esa copia }
  reiniciarEvaluacion(uid) { return ECO.pedir('reiniciar_evaluacion', { p_uid: uid }); },   // tras un anuncio: la copia vuelve al precio de salida (gasta el cupo 'reroll' de anuncios en el servidor) -> { ev: 0 }
  mejorar(carta, xp) { return ECO.pedir('mejorar_carta', { p_carta: carta, p_xp: Math.floor(xp) }); },   // -> { nivel, xp_gastada }
  motor: {
    mover(motivo, v, signo, evento) {
      if (v.gold) SAVE.gold += signo * v.gold;
      if (v.gems) SAVE.gems += signo * v.gems;
      if (v.tickets) SAVE.tickets = (SAVE.tickets || 0) + signo * v.tickets;
      if (typeof ECO_SOMBRA !== 'undefined') return ECO_SOMBRA.anota(motivo, v, signo, evento);   // economia-sombra.js: el servidor lo apunta y lo valida
    },
  },
};

;
// Fans Of · PUERTA DE ADULTOS (tarea #178, ADR 166): antes de pagar con dinero real, una pregunta que un niño pequeño no sabe resolver.
// · Reglas (sin pantalla, sin reloj y con el azar que se le pase): reto(azar) da una multiplicación de 6-9 por 12-19, siempre válida y congelada;
//   acierta(reto, texto) dice si lo escrito (solo cifras) es la respuesta.
// · Pantalla: pide(seguir) la enseña en la ventana de confirmación de core, con el teclado de números, y llama a seguir() solo si se acierta.
//   Si se falla, no sigue: avisa y la próxima compra trae otra pregunta. No se guarda nada: se pide en cada compra (Pepins, 19-11-2026).
// La usa MONEDAS.compraReal (core/js/sistema/monedas.js) siempre (sin flag desde la tarea 711); ningún juego la llama por su cuenta.
'use strict';
const PUERTA_ADULTOS = (() => {
  const tr = (t, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t, d) : t.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const entre = (azar, min, max) => min + Math.min(max - min, Math.floor(azar() * (max - min + 1)));
  function reto(azar = Math.random) {
    const a = entre(azar, 6, 9), b = entre(azar, 12, 19);
    return Object.freeze({ a, b, respuesta: a * b });
  }
  const acierta = (r, texto) => /^\s*\d{1,4}\s*$/.test(String(texto == null ? '' : texto)) && Number(texto) === r.respuesta;

  // el botón RESPONDER se enciende solo con alguna cifra escrita; Intro también sigue
  function preparaCampo() {
    const ok = document.getElementById('cf-ok'), i = document.getElementById('puerta-resp');
    if (!ok || !i) return;
    const enciende = () => { const hay = /\d/.test(i.value); ok.disabled = !hay; ok.style.opacity = hay ? '' : '.45'; };
    i.oninput = enciende;
    i.onkeydown = e => { if (e.key === 'Enter' && !ok.disabled) ok.click(); };
    enciende();
    setTimeout(() => { try { i.focus(); } catch (e) { /* sin foco: se toca a mano */ } }, 50);
  }
  function falla() {
    if (typeof play === 'function') play('deny');
    if (typeof toast === 'function') toast(tr('Respuesta incorrecta: no se ha comprado nada.'));
  }
  function pide(seguir, azar) {
    if (typeof confirmBox !== 'function') return;
    const r = reto(azar);
    const html = `<p>${tr('Para comprar con dinero real, pide a una persona adulta que conteste:')}</p>`
      + `<p style="font-size:28px;font-weight:800;margin:10px 0">${tr('¿Cuánto es {a} × {b}?', { a: r.a, b: r.b })}</p>`
      + `<input id="puerta-resp" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" aria-label="${tr('Respuesta')}"`
      + ' style="width:140px;font-size:28px;font-weight:800;text-align:center;padding:10px;border-radius:12px;border:3px solid #20102c">';
    confirmBox(tr('PREGUNTA PARA ADULTOS'), html, tr('RESPONDER'), () => {
      const i = document.getElementById('puerta-resp');
      if (acierta(r, i && i.value)) seguir(); else falla();
    });
    preparaCampo();
  }
  return Object.freeze({ reto, acierta, pide });
})();

;
// Fans Of · MONEDAS: las dos monedas de todo juego (PLAN-MONEDAS.md). La GANADA solo sale de jugar y es la única que paga lo que tiene azar;
// la COMPRADA entra con dinero (y cae poco a poco jugando) y nunca entra en nada con azar: compra cosas a precio fijo (pase, cosméticos, ventajas).
// El único puente va de la GANADA a la COMPRADA (oro → gemas, caro: `cambio` de ganada por cada comprada), nunca al revés (decisión de Arkioner, 19-10-2026):
// así el dinero no llega al gashapón ni en dos pasos, y jugando mucho se abaratan el pase y los cosméticos. El ratio solo pasa precios de una a otra.
// Nombres, iconos y ratio: valores de core ← AJUSTES.monedas del juego ← config remota `monedas` (tabla config_servidor, servidor/70; antes, la fila de `flags`), consultados cada vez.
// cual es siempre 'ganada' o 'comprada'. Un juego con partida propia (modo ligero) pone AJUSTES.monedas.leer(cual) y escribir(cual, n); con core, SAVE.gold y SAVE.gems.
// No pinta nada por sí solo: el juego llama a chip(), saldo(), ventanaCambio(), compraReal() desde su tienda o su cartera.
'use strict';
const MONEDAS = (() => {
  const tr = (t, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t, d) : t.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const BASE = {
    ganada: { id: 'oro', nombre: 'Oro', nombre_en: 'Gold', icono: () => (typeof COIN_SVG !== 'undefined' ? COIN_SVG : '') },
    comprada: { id: 'gemas', nombre: 'Gemas', nombre_en: 'Gems', icono: () => (typeof GEM_SVG !== 'undefined' ? GEM_SVG : '') },
    ratio: 100,    // 1 comprada «vale» 100 ganadas: solo para pasar precios de una a otra (p. ej. la tirada: ECON.pull × ratio en oro)
    cambio: 200,   // lo que cuesta 1 comprada en ganada al cambiar (el doble de lo que vale: cambiar sale caro a propósito). 0 = sin puente
  };
  const mezcla = (a, b) => { const o = Object.assign({}, a); for (const k in b || {}) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && typeof b[k] !== 'function' ? mezcla(a[k] || {}, b[k]) : b[k]; return o; };
  const remota = () => {   // la config `monedas` del servidor para este juego (ratio, nombres…); si no llega o está mal escrita, se ignora
    const c = typeof NUCLEO !== 'undefined' && NUCLEO.configRemota && NUCLEO.configRemota('monedas');
    return c && typeof c === 'object' ? c : null;
  };
  // ¿este juego va con las dos monedas? Basta con que lo declare en AJUSTES.monedas (publicado en todos el 19-10-2026; antes iba tras un flag).
  // El servidor cobra el gashapón en oro y el pase en gemas (servidor/47 y 48) solo con el grifo `monedas` del juego abierto (servidor/277):
  // tiene que seguir abierto en /gestion → Config mientras el juego declare AJUSTES.monedas.
  const activo = () => typeof AJUSTES !== 'undefined' && !!AJUSTES.monedas;
  const conf = () => mezcla(mezcla(BASE, typeof AJUSTES !== 'undefined' && AJUSTES.monedas), remota());
  const mon = cual => { const c = conf(); return cual === 'comprada' ? c.comprada : c.ganada; };
  const nombre = cual => { const m = mon(cual); return typeof NUCLEO !== 'undefined' && NUCLEO.idioma !== 'es' && m.nombre_en ? m.nombre_en : m.nombre; };
  const icono = cual => { const i = mon(cual).icono; return typeof i === 'function' ? i() : i || ''; };
  const chip = (cual, n) => `<span class="moneda-chip moneda-${cual}">${icono(cual)}${typeof n === 'number' ? (typeof fmt === 'function' ? fmt(n) : n) : ''}</span>`;
  const propio = () => typeof AJUSTES !== 'undefined' && AJUSTES.monedas && typeof AJUSTES.monedas.leer === 'function';
  const saldo = cual => (propio() ? AJUSTES.monedas.leer(cual) : typeof SAVE !== 'undefined' ? (cual === 'comprada' ? SAVE.gems : SAVE.gold) || 0 : 0);
  // la guardia: nada con azar cobra en comprada. motivo: el gasto que se va a hacer; v: { gold, gems, … } o { comprada: n }
  const azar = (motivo, v) => {
    if (!v || !(v.gems || v.comprada)) return true;
    const t = `Monedas: «${motivo}» tiene azar y quiere cobrar en moneda comprada. Eso no se hace (PLAN-MONEDAS.md).`;
    if (typeof NUCLEO !== 'undefined' && NUCLEO.desarrollo) throw new Error(t);
    console.error(t); if (typeof toast === 'function') toast(tr('Eso no se puede pagar con {m}', { m: nombre('comprada') }));
    return false;
  };
  // el puente: resta `n × cambio` de ganada y suma n comprada. Devuelve una promesa con { ganada, comprada }
  async function cambiar(nComprada) {
    const c = conf(); nComprada = Math.floor(nComprada);
    if (!(c.cambio > 0) || !(nComprada >= 1)) throw new Error('cantidad');
    const cuesta = nComprada * c.cambio;
    if (saldo('ganada') < cuesta) throw new Error('falta_oro');
    if (typeof ECO !== 'undefined' && ECO.servidor && ECO.servidor('economia')) {   // con cuenta: lo hace el servidor con el `cambio` de la misma fila (servidor/48-cambio-oro-gemas.sql)
      await ECO.pedir('cambiar_oro_gemas', { p_gemas: nComprada });
    } else if (propio()) {
      AJUSTES.monedas.escribir('ganada', saldo('ganada') - cuesta); AJUSTES.monedas.escribir('comprada', saldo('comprada') + nComprada);
    } else if (typeof ECO !== 'undefined') {
      ECO.gastar('cambio', { gold: cuesta }); ECO.ganar('cambio', { gems: nComprada });
    } else throw new Error('sin_cartera');
    if (typeof saveGame === 'function') saveGame(); else if (typeof CUENTA !== 'undefined' && CUENTA.cambio) CUENTA.cambio();
    return { ganada: cuesta, comprada: nComprada };
  }
  // la ventana común: cuántas compradas quieres y cuánta ganada cuestan. alAcabar(resultado) opcional
  function ventanaCambio(alAcabar) {
    if (typeof confirmBox !== 'function') return;
    const c = conf(), tengo = saldo('ganada'), pasos = [1, 5, 10, 50, 100].filter(n => n * c.cambio <= tengo);
    if (!pasos.length) { if (typeof toast === 'function') toast(tr('Te falta {m}: se consigue jugando', { m: nombre('ganada') })); return; }
    let n = pasos[0];
    const filas = pasos.map(p => `<button class="btn-ghost ol" data-cambio="${p}">${chip('ganada', p * c.cambio)} → ${chip('comprada', p)}</button>`).join('');
    confirmBox(tr('CAMBIAR {j} POR {p}', { j: nombre('ganada').toUpperCase(), p: nombre('comprada').toUpperCase() }), `<div class="cambio-lista">${filas}</div><small>${tr('1 de {p} cuesta {r} de {j}. El cambio no se deshace.', { p: nombre('comprada'), r: c.cambio, j: nombre('ganada') })}</small>`, tr('CAMBIAR YA'), () => {
      cambiar(n).then(r => { if (typeof play === 'function') play('win'); if (typeof updateWallets === 'function') updateWallets(); if (typeof toast === 'function') toast('+' + r.comprada + ' ' + nombre('comprada')); if (alAcabar) alAcabar(r); })
        .catch(e => { if (typeof play === 'function') play('deny'); if (typeof toast === 'function') toast(typeof ECO !== 'undefined' && ECO.errorTexto ? ECO.errorTexto(e) : 'No se ha podido'); });
    });
    for (const b of document.querySelectorAll('[data-cambio]')) { b.setAttribute('aria-pressed', String(+b.dataset.cambio === n)); b.onclick = () => { n = +b.dataset.cambio; for (const x of document.querySelectorAll('[data-cambio]')) x.setAttribute('aria-pressed', String(x === b)); }; }
  }
  // Antes de pagar con dinero real, un invitado ve una RECOMENDACIÓN (no un bloqueo): sin cuenta con email o Google, si pierde la instalación pierde su progreso y sus compras
  // La primera vez de un invitado lleva además un check obligatorio («soy consciente y me doy por avisado») que se guarda en el servidor (avisos_compra, SQL 55); versión del texto: AVISO_VERSION
  const AVISO_VERSION = '1';
  function recomiendaCuenta(seguir) {
    if (typeof CUENTA === 'undefined' || !CUENTA.invitado || typeof confirmBox !== 'function') return seguir();
    const juego = (location.pathname.match(/games\/([^/]+)/) || [])[1] || 'web', clave = 'fansof-aviso-compra-' + juego + '-' + AVISO_VERSION;
    let visto = false; try { visto = !!localStorage.getItem(clave); } catch (e) { /* sin almacenamiento: se pide siempre */ }
    const check = visto ? '' : `<label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px;text-align:left"><input type="checkbox" id="aviso-ok" style="margin-top:3px"><span>${tr('Soy consciente y me doy por avisado.')}</span></label>`;
    confirmBox(tr('CREA UNA CUENTA ANTES DE PAGAR'), tr('Te pedimos encarecidamente que crees una cuenta con email o Google antes de pagar. Ahora juegas como invitado: si pierdes la instalación del juego, pierdes todo tu progreso, incluidos los artículos y créditos comprados con dinero real. Cancela y entra desde «Iniciar sesión / crear cuenta».') + check, tr('COMPRAR IGUALMENTE'), () => {
      if (!visto) {
        try { localStorage.setItem(clave, '1'); } catch (e) { /* no pasa nada */ }
        try { if (CUENTA.activa) CUENTA.rpc('aviso_compra', { p_juego: juego, p_version: AVISO_VERSION }).catch(() => { /* el 55 aún sin aplicar: se sigue */ }); } catch (e) { /* idem */ }
      }
      seguir();
    });
    const ok = document.getElementById('cf-ok'), c = document.getElementById('aviso-ok');
    if (ok && c) { ok.disabled = true; ok.style.opacity = '.45'; c.onchange = () => { ok.disabled = !c.checked; ok.style.opacity = c.checked ? '' : '.45'; }; }
  }
  // Renuncia a la devolución (docs/decisiones/008-renuncia-devolucion.md): en TODA compra con dinero real, en web y app, una casilla sin marcar
  // que el jugador marca antes de pagar; sin ella no se puede comprar. Es la que pide la ley para el contenido digital que se entrega al momento.
  const casillaRenuncia = () => `<label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px;text-align:left"><input type="checkbox" id="renuncia-ok" style="margin-top:3px"><span>${tr('Quiero recibirlo ya y acepto que, al ser contenido digital que se entrega al momento, pierdo mi derecho a devolverlo.')}</span></label>`;
  function exigeRenuncia() {
    const ok = document.getElementById('cf-ok'), c = document.getElementById('renuncia-ok');
    if (ok && c) { ok.disabled = true; ok.style.opacity = '.45'; c.onchange = () => { ok.disabled = !c.checked; ok.style.opacity = c.checked ? '' : '.45'; }; }
  }
  // lo que solo se compra con dinero real (gemas, pack de bienvenida, sin anuncios…). producto: su id en Play Console y en servidor/90 (p. ej. rumble_gemas_550).
  // · En la app de Android con ese id: cobra Google (core/js/sistema/pagos.js) y el servidor entrega; alComprar recibe { real: true, gemas, entradas, derecho, objeto }
  //   y NO debe dar nada por su cuenta (el saldo ya viene del servidor).
  // · En desarrollo: compra de prueba, alComprar({ prueba: true }) da lo suyo en local como siempre.
  // · En la web: todavía no está a la venta.
  // · Con una cuenta de probador (rol alfa, ADR 146; core/js/sistema/probador.js) y ese id: en la alfa y en localhost no se cobra, lo entrega el
  //   servidor y alComprar recibe lo mismo que en una compra real (más probador: true); en la release y en la app no puede pagar. Va antes que Play y Paddle.
  //   Si el servidor aún no tiene ese producto, en modo desarrollo se ofrece la compra de prueba local; en la alfa, el aviso.
  const enDesarrollo = () => typeof NUCLEO !== 'undefined' && !!NUCLEO.desarrollo;
  // la compra de prueba del modo desarrollo: no pasa por el servidor, alComprar({ prueba: true }) da lo suyo en local
  const compraDePrueba = (titulo, html, alComprar) => confirmBox(titulo, `${html}<small>${tr('Compra de prueba (solo en desarrollo): no se cobra nada.')}</small>`, tr('COMPRAR'), () => recomiendaCuenta(() => alComprar({ prueba: true })));
  function compraProbador(titulo, html, alComprar, producto) {
    if (typeof PROBADOR === 'undefined' || !PROBADOR.puede || !PROBADOR.puede()) return false;
    if (!PROBADOR.enPruebas()) { confirmBox(tr('CUENTA DE PROBADOR'), `${html}<small>${tr('Las cuentas de probador no pueden pagar con dinero real; prueba la compra en la alfa.')}</small>`, null); return true; }
    confirmBox(titulo, `${html}<small>${tr('Compra de probador: no se cobra nada. La entrega el servidor, como una compra de verdad.')}</small>`, tr('COMPRAR'), () => {
      if (typeof toast === 'function') toast(tr('Comprando…'), true);
      PROBADOR.compra(producto).then(r => {
        if (r.ok) { if (alComprar) alComprar(r.valor); return; }
        if (r.error === 'producto' && enDesarrollo()) { compraDePrueba(titulo, html, alComprar); return; }   // aún no está en el servidor: en desarrollo, la compra de prueba local de siempre
        if (typeof play === 'function') play('deny'); if (typeof toast === 'function') toast(PROBADOR.texto(r.error));
      }).catch(e => {   // el servidor ya lo ha entregado y lo que falla es aplicarlo aquí (el alComprar del juego): se avisa, no se calla
        console.error('Compra de probador: ha fallado al aplicarla en el juego', e);
        if (typeof play === 'function') play('deny'); if (typeof toast === 'function') toast(PROBADOR.texto('entrega'));
      });
    });
    return true;
  }
  // Puerta de adultos (tarea #178, ADR 166; core/js/sistema/puerta-adultos.js): antes de toda compra que puede acabar en un pago (o en su prueba)
  // sale una pregunta para adultos; si se falla, no se abre nada más. Donde no se puede pagar, no sale. Para todos desde la tarea 711 (ya sin flag).
  const conPuerta = () => typeof PUERTA_ADULTOS !== 'undefined';
  function vaAPagar(producto) {
    if (!producto) return enDesarrollo();
    if (typeof PROBADOR !== 'undefined' && PROBADOR.puede && PROBADOR.puede()) return PROBADOR.enPruebas();
    return (typeof PAGOS !== 'undefined' && PAGOS.disponible()) || (typeof PAGOS_WEB !== 'undefined' && PAGOS_WEB.disponible()) || enDesarrollo();
  }
  // Un juego puede exigir cuenta antes de comprar (tarea #155): responde al hook 'compra-exige-cuenta' con el motivo (texto en español; vacío = no exige).
  // Si el jugador es invitado sale la ventana de cuenta (cuenta-pantalla.js) y no se abre nada más; al volver con la cuenta, el juego retoma ('cuenta-vuelta' 'compra').
  function exigeCuenta() {
    if (typeof fire !== 'function' || typeof window.pedirCuenta !== 'function') return false;
    const motivo = fire('compra-exige-cuenta');
    return !!motivo && window.pedirCuenta(motivo, 'compra', { titulo: 'PRIMERO, TU CUENTA', cancelar: 'VOLVER' });
  }
  function compraReal(titulo, html, alComprar, producto) {
    if (typeof confirmBox !== 'function') return;
    if (exigeCuenta()) return;
    if (conPuerta() && vaAPagar(producto)) PUERTA_ADULTOS.pide(() => compraSinPuerta(titulo, html, alComprar, producto));
    else compraSinPuerta(titulo, html, alComprar, producto);
  }
  function compraSinPuerta(titulo, html, alComprar, producto) {
    if (producto && compraProbador(titulo, html, alComprar, producto)) return;
    if (producto && typeof PAGOS !== 'undefined' && PAGOS.disponible()) {
      confirmBox(titulo, `${html}<small>${tr('Pago seguro con Google Play. Lo comprado queda en tu cuenta.')}</small>${casillaRenuncia()}`, tr('COMPRAR'), () => recomiendaCuenta(() => {
        if (typeof toast === 'function') toast(tr('Abriendo Google Play…'), true);
        PAGOS.comprar(producto).then(r => { if (alComprar) alComprar(r); })
          .catch(e => { const t = PAGOS.errorTexto(e); if (!t) return; if (typeof play === 'function') play('deny'); if (typeof toast === 'function') toast(t); });
      }));
      exigeRenuncia();
    }
    else if (producto && typeof PAGOS_WEB !== 'undefined' && PAGOS_WEB.disponible()) {   // en la web, la ventana de pago de Paddle (pagos-web.js)
      confirmBox(titulo, `${html}<small>${tr('Pago seguro con Paddle. Lo comprado queda en tu cuenta.')}</small>${casillaRenuncia()}`, tr('COMPRAR'), () => recomiendaCuenta(() => {
        if (typeof toast === 'function') toast(tr('Abriendo el pago…'), true);
        PAGOS_WEB.comprar(producto).then(r => { if (alComprar) alComprar(r); })
          .catch(e => { const t = PAGOS_WEB.errorTexto(e); if (!t) return; if (typeof play === 'function') play('deny'); if (typeof toast === 'function') toast(t); });
      }));
      exigeRenuncia();
    }
    else if (enDesarrollo()) compraDePrueba(titulo, html, alComprar);
    else confirmBox(tr('SOLO CON DINERO REAL'), `${html}<small>${tr('Esto se paga con dinero de verdad y todavía no está a la venta: llegará con la app de Android.')}</small>`, null);
  }
  // Lo que devuelve la pista de pago de un pase, en %: pasePct = { pase: 26, pasepvp: 70 } en la fila `monedas` de flags (dato). Sirve para que lo que da
  // la pista de pago se quede cerca de lo que cuesta el pase (se puede encadenar uno tras otro, sin acumular). Sin dato, 100 (todo). Mismo valor en el servidor (49).
  const pasePct = p => { const v = ((conf().pasePct || {})[p === 'p' ? 'pasepvp' : 'pase']); return typeof v === 'number' && v >= 0 && v <= 100 ? Math.floor(v) : 100; };
  return { conf, activo, nombre, icono, chip, saldo, azar, cambiar, ventanaCambio, compraReal, recomiendaCuenta, pasePct };
})();

;
// Fans Of · DESARROLLO · la pestaña «Este juego» del panel DEV (core/js/sistema/desarrollo.js) en grupos plegables, con una fila de ATAJOS
// y un buscador de botones (tarea 503 del tablero). Cada utilidad de un juego (UTILIDADES_JUEGO) pasa a ser un grupo: su título, un `resumen()`
// opcional (una línea de estado) y los botones que pinta. Solo uno abierto a la vez. Una utilidad puede declarar además `atajos: [{ texto, hazlo }]`:
// salen juntos arriba, en una fila fija (hazlo() puede devolver un texto, que se enseña como aviso). Es opt-in: sin atajos ni resumen, un juego
// recibe el plegado y el buscador igual. normaliza() y coincide() son puras y se prueban en Node (tests/core/desarrollo-grupos.test.mjs).
'use strict';
const DEV_GRUPOS = (() => {
  const normaliza = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // ¿salen todas las palabras de la consulta en el texto? (sin mayúsculas ni tildes); una consulta vacía lo deja todo
  const coincide = (texto, consulta) => { const t = normaliza(texto); return normaliza(consulta).split(/\s+/).filter(Boolean).every(p => t.includes(p)); };
  const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); for (const h of hijos) e.append(h); return e; };

  const ESTILO = `
    #dev-panel .grupo { background: #1a1f29; border: 1px solid #2c4a5a; border-left: 6px solid #86efac; border-radius: 10px; margin-bottom: 6px; }
    #dev-panel .grupo.abierto { border-color: #86efac; }
    #dev-panel button.grupo-cab { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 8px; text-align: left; background: transparent; border: 0; color: #e6e9f0; padding: 6px 10px; min-height: 46px; font: 600 14px system-ui, sans-serif; }
    #dev-panel .grupo-cab small { display: block; color: #9fb3c0; font-weight: 400; font-size: 12px; }
    #dev-panel .grupo-cuerpo { padding: 0 10px 10px; }
    #dev-panel .buscar { width: 100%; box-sizing: border-box; min-height: 44px; margin-bottom: 8px; padding: 0 10px; font-size: 14px; }
  `;

  // la fila de atajos: un botón por atajo; hazlo() puede devolver un aviso
  function creaAtajos(atajos, tr, aviso) {
    const bloque = el('div', { className: 'sec', hidden: !atajos.length }, el('h3', { textContent: tr('Atajos') })), fila = el('div', { className: 'fila' });
    for (const a of atajos) fila.append(el('button', { textContent: tr(a.texto), onclick: async () => { try { const r = await a.hazlo(); if (r) aviso(r); } catch (e) { console.error('Panel DEV · atajo', e); aviso(tr('Ha fallado: ') + e.message); } } }));
    bloque.append(fila); return bloque;
  }
  // un grupo: el bloque de la utilidad con su título como cabecera que se toca para abrir y el resto dentro
  function creaGrupo({ u, sec, c }) {
    const cab = el('button', { className: 'grupo-cab', type: 'button' }), titulo = el('b'), pie = el('small'), cuerpoGrupo = el('div', { className: 'grupo-cuerpo' });
    cab.append(el('span', {}, titulo, pie), el('span', { textContent: '›' }));
    const h3 = sec.querySelector('h3'); titulo.textContent = h3.textContent; h3.remove();
    cuerpoGrupo.append(...sec.childNodes); sec.className = 'grupo'; sec.append(cab, cuerpoGrupo);
    return { u, sec, c, cab, pie, titulo: titulo.textContent, cuerpoGrupo, botones: () => [...cuerpoGrupo.querySelectorAll('button')] };
  }

  // cuerpo: el div de la pestaña · entradas: [{ u, sec, c }] (la utilidad, su bloque y el div donde pintó) · tr · aviso(texto)
  function convierte({ cuerpo, entradas, tr, aviso }) {
    if (!document.getElementById('dev-grupos-estilo')) document.head.append(el('style', { id: 'dev-grupos-estilo', textContent: ESTILO }));
    const atajos = entradas.flatMap(e => e.u.atajos || []), grupos = entradas.map(creaGrupo);
    const bloqueAtajos = creaAtajos(atajos, tr, aviso), mensaje = el('p', { textContent: tr('Nada coincide con lo buscado.'), hidden: true });
    const buscador = el('input', { type: 'search', className: 'buscar', placeholder: tr('Buscar un botón…') });
    let abierto = grupos.find(g => g.u.propia) || null, q = '';   // el primero de un juego, abierto; los demás, cerrados
    const resumen = g => { try { return g.u.resumen ? g.u.resumen() : ''; } catch (e) { console.error('Panel DEV · resumen', e); return ''; } };
    const cuenta = n => (n === 1 ? tr('1 botón') : tr('{n} botones', { n }));
    const pinta = () => { for (const g of grupos) g.pie.textContent = [resumen(g), cuenta(g.botones().length)].filter(Boolean).join(' · '); };
    // con una búsqueda, solo salen los grupos con algún botón que coincida (o cuyo título coincida, y entonces con todos sus botones), abiertos
    const muestra = () => {
      let alguno = false;
      for (const g of grupos) {
        const titulo = !!q && coincide(g.titulo, q); let n = 0;
        for (const b of g.botones()) { b.hidden = !!q && !titulo && !coincide(b.textContent, q); if (!b.hidden) n++; }
        const sale = !q || titulo || n > 0, si = q ? sale : g === abierto;
        g.sec.hidden = !sale; g.cuerpoGrupo.hidden = !si; g.sec.classList.toggle('abierto', si); g.cab.lastChild.textContent = si ? '⌄' : '›';
        if (sale) alguno = true;
      }
      bloqueAtajos.hidden = !atajos.length || !!q; mensaje.hidden = !q || alguno;
    };
    for (const g of grupos) g.cab.onclick = () => { if (q) return; abierto = abierto === g ? null : g; muestra(); };
    buscador.oninput = () => { q = buscador.value.trim(); muestra(); };
    cuerpo.addEventListener('click', () => { for (const ms of [300, 1500]) setTimeout(() => { pinta(); muestra(); }, ms); });   // tras tocar algo (a veces tarda), el estado de cada grupo y el filtro se ponen al día
    cuerpo.textContent = ''; cuerpo.append(bloqueAtajos, buscador, mensaje, ...grupos.map(g => g.sec));
    pinta(); muestra();
  }
  return { normaliza, coincide, convierte };
})();
if (typeof module !== 'undefined') module.exports = { normaliza: DEV_GRUPOS.normaliza, coincide: DEV_GRUPOS.coincide };
