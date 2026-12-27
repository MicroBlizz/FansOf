// Fans Of · paquete core/paquetes/ligero-1.js (construir, ADR 276): 13 archivos; la tabla de líneas va en core/paquetes/ligero-1.js.lineas.json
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
// Fans Of · LIGERO: lo mínimo de core para un juego que lleva su propia partida y sus propias pantallas (Tácticas, Skate) pero quiere
// lo común de cuenta: login/guardado en la nube (cuenta.js, cuenta-pantalla.js) e idioma (idioma.js + banderas). Se pide con NUCLEO.juego({ ligero: true, ... }).
// El juego pone ANTES de esto su AJUSTES (con `id` y `guardado`, la clave de su partida en localStorage) y lo que ya tenga de SAVE;
// y después llama a CUENTA.cambio() cada vez que guarda. Si no define las suyas, aquí van una ventana de confirmación y un aviso sencillos
// (los mismos que usa core/css/menus.css: #scr-confirm y #toast). Un juego con sus propias ventanas define confirmBox, cerrarConfirmBox
// (los botones llevan los id cf-ok y cf-no, que cuenta.js retoca) y toast.
'use strict';
const SAVE_KEY = AJUSTES.guardado;
if (typeof enPartida === 'undefined') window.enPartida = () => false;   // cuenta-pantalla y toast preguntan si se está jugando
if (typeof confirmBox === 'undefined') {
  const html = '<section id="scr-confirm" class="screen modal" hidden><div class="modal-card"><h3 class="ol" id="cf-title"></h3><div class="cf-body" id="cf-body"></div><div class="row" id="cf-btns"></div></div></section><div id="toast" role="status" aria-live="polite"></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  window.cerrarConfirmBox = () => { $('#scr-confirm').hidden = true; };
  window.confirmBox = function (title, html, okTxt, onOk, noTxt) {
    $('#cf-title').textContent = title; $('#cf-body').innerHTML = html;
    $('#cf-btns').innerHTML = okTxt ? `<button class="btn-ghost ol btn-ok" id="cf-ok">${okTxt}</button><button class="btn-ghost ol" id="cf-no">${tr('MEJOR NO')}</button>` : `<button class="btn-ghost ol" id="cf-no">${noTxt || tr('VAYA')}</button>`;
    $('#scr-confirm').hidden = false;
    const cierra = cerrarConfirmBox;
    $('#cf-no').onclick = () => { play('select'); cierra(); };
    if (okTxt) $('#cf-ok').onclick = () => { cierra(); onOk(); };
  };
  let temporizador = null;
  window.toast = function (msg, bien) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('good', !!bien); t.classList.add('show'); clearTimeout(temporizador); temporizador = setTimeout(() => t.classList.remove('show'), 2400); };
}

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
