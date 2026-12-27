// Fans Of · paquete core/paquetes/comun-5.js (construir, ADR 276): 8 archivos; la tabla de líneas va en core/paquetes/comun-5.js.lineas.json
// Fans Of · BANDERAS: el selector de idioma de Opciones (automático, español, inglés y los demás que tenga el juego: NUCLEO.idiomas): una bandera por idioma dentro de un <span id="idioma-banderas">.
// Lo usan la pantalla de Opciones de core (opciones.js) y los juegos ligeros (ligero.js). Cambiar de idioma recarga la página (lo guarda NUCLEO en este navegador).
'use strict';
const idiomaElegido = () => { try { return localStorage.getItem('fansof-idioma') || ''; } catch (e) { return ''; } };
// una bandera por idioma (y un globo para «el del navegador»): no pasa nada hasta que se toca una, y tocar la que ya está puesta no recarga
const BANDERAS = [
  ['', 'Automático (el idioma del navegador)', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#2b6cb0"/><circle cx="15" cy="10" r="7" fill="none" stroke="#fff" stroke-width="1.4"/><ellipse cx="15" cy="10" rx="3" ry="7" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M8 10h14M9.2 6.6h11.6M9.2 13.4h11.6" stroke="#fff" stroke-width="1.2" fill="none"/></svg>'],
  ['es', 'Español', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>'],
  ['en', 'English', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/></svg>'],
  ['pt', 'Português (Brasil)', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5L27 10 15 17.5 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.8 8.8q4.4-1.2 8.4 1.6" stroke="#fff" stroke-width="0.9" fill="none"/></svg>'],
  ['fr', 'Français', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/></svg>'],
  ['de', 'Deutsch', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#000"/><rect y="6.7" width="30" height="6.6" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/></svg>'],
  ['it', 'Italiano', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/></svg>'],
];
// pinta las banderas dentro de `caja` y devuelve la función que marca la elegida (hay que llamarla al abrir Opciones)
function pintarBanderas(caja) {
  if (!caja) return () => {};
  caja.innerHTML = '';
  const tiene = (typeof NUCLEO !== 'undefined' && NUCLEO.idiomas) || ['es', 'en'];
  for (const [id, nombre, svg] of BANDERAS) {
    if (id && !tiene.includes(id)) continue;      // solo los idiomas que este juego tiene traducidos
    const b = document.createElement('button'); b.type = 'button'; b.dataset.idioma = id; b.title = nombre; b.setAttribute('aria-label', nombre); b.innerHTML = svg;
    b.addEventListener('click', () => { if (idiomaElegido() === id) return; play('select'); NUCLEO.elegirIdioma(id); });
    caja.appendChild(b);
  }
  return () => { for (const b of caja.children) b.setAttribute('aria-pressed', String(b.dataset.idioma === idiomaElegido())); };
}

;
// Fans Of · OPCIONES que valen para cualquier juego: qué canción suena en el menú, la versión que se enseña e instalar el juego como app.
// Lo demás de la pantalla de Opciones (volumen, lo que se ve en la partida, pasar o borrar el progreso) lo lleva todavía cada juego,
// que llama a optComunes() cuando abre o repinta la pantalla.
'use strict';
/* ---------- música del menú: cualquier canción de la serie (un juego puede añadir las suyas a MENU_TRACKS) ---------- */
const MENU_TRACKS = [['menu', 'Espera de Microblizz'], ['animales', 'Animales Locos'], ['nomuertos', 'No-Muertos'], ['streamers', 'Streamers'], ['heroes', 'Héroes'], ['ciber', 'Ciberpunks'], ['memes', 'Memes'], ['gamer', 'Comunidad Gamer'], ['olvidados', 'Olvidados'], ['pop', 'Cultura Pop'],
  ['boss0', 'Jefe: SurvivalBot'], ['boss1', 'Jefe: NecroLord'], ['boss2', 'Jefe: StreamKing'], ['boss3', 'Jefe: EpicChampion'], ['boss4', 'Jefe: CyberMarine'], ['boss5', 'Jefe: MemeLord'], ['boss6', 'Jefe: el CEO'], ['boss7', 'Jefe: Vikingo'], ['boss8', 'Jefe: PayStation'], ['boss9', 'Jefe: ProGamer'], ['boss10', 'Jefe: LaDirectora'], ['boss11', 'Jefe: Presidente de Phony']].filter(t => TRACKS[t[0]]);
const menuTrack = () => (MENU_TRACKS.find(t => t[0] === SAVE.menuMus) || MENU_TRACKS[0]);
$('#btn-menumus').addEventListener('click', () => { const i = MENU_TRACKS.indexOf(menuTrack()); SAVE.menuMus = MENU_TRACKS[(i + 1) % MENU_TRACKS.length][0]; saveGame(); play('select'); optComunes(); });
const marcarBanderas = pintarBanderas($('#idioma-banderas'));   // el selector de idioma: core/js/sistema/idioma-banderas.js
// pone al día lo que esta parte pinta en la pantalla de Opciones: la canción elegida y la versión (que sale de index.html: core/js/nucleo.js)
function optComunes() {
  $('#btn-menumus').textContent = menuTrack()[1].toUpperCase() + ' ▸';
  marcarBanderas();
  $('#scr-options .ver').textContent = document.title + ' · versión ' + VERSION + ' · © 2026 MicroBlizz';
}
/* ---------- instalar en el móvil como una app ---------- */
// ---- instalar en el móvil como una app
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; toast('¡Instalado! Ya lo tienes en tu pantalla de inicio', true); });
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
function installApp() {
  play('select');
  if (isStandalone()) { toast('Ya lo estás usando como app', true); return; }
  if (installEvt) { const e = installEvt; installEvt = null; e.prompt(); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const web = location.protocol === 'https:';
  confirmBox('INSTALAR EN EL MÓVIL', (web ? '' : '<b>Ábrelo desde la web del juego</b> (no desde un archivo) para poder instalarlo.<br><br>') + (ios ? 'En iPhone, con <b>Safari</b>: toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y luego <b>«Añadir a pantalla de inicio»</b>.' : 'En Android, con <b>Chrome</b>: toca el menú <b>⋮</b> (arriba a la derecha) y luego <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>.') + '<small>Se abre como una app, a pantalla completa, y también funciona sin internet.</small>', null, null, 'ENTENDIDO');
}
$('#btn-install').addEventListener('click', installApp);

;
// Fans Of · VOLUMEN: cuánto suenan los efectos y la música, cada uno por su lado (ADR 037). Lo comparten los juegos que guardan dos números en su partida:
// `vol` (efectos) y `mus` (música), de 0 a 1. Funciones puras sobre esa partida: sin DOM, sin reloj y sin azar.
//   VOLUMEN.crear({ musicaBase })  →  { general(s), musica(s), apagado(s), migra(s) }
//     musicaBase: lo que suena la música del juego con la barra a la mitad, multiplicado por dos (cada juego tiene su mezcla)
//     general(s) / musica(s)   lo que piden volGeneral() y volMusica() del motor de sonido (core/js/sistema/sonido.js)
//     apagado(s)               true si las dos barras están a cero (sonidoApagado())
//     migra(s)                 pasa una partida antigua (`muted` y `musica`) a las dos barras y la devuelve
// Las barras de Opciones las pone OPCIONES.sonido (core/js/sistema/opciones-comunes.js). Efectos por defecto 1; música por defecto 0,5.
'use strict';
const VOLUMEN = (() => {
  const VOL_DEFECTO = 1, MUS_DEFECTO = 0.5;
  const limita = (v, d) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : d);
  function crear({ musicaBase }) {
    return {
      general: s => limita(s.vol, VOL_DEFECTO),
      musica: s => musicaBase * limita(s.mus, MUS_DEFECTO),
      apagado: s => limita(s.vol, VOL_DEFECTO) === 0 && limita(s.mus, MUS_DEFECTO) === 0,
      migra(s) {
        if (s.muted) { s.vol = 0; s.mus = 0; }
        if (s.musica === false) s.mus = 0;
        delete s.muted; delete s.musica;
        s.vol = limita(s.vol, VOL_DEFECTO); s.mus = limita(s.mus, MUS_DEFECTO);
        return s;
      },
    };
  }
  return { crear, VOL_DEFECTO, MUS_DEFECTO };
})();

;
// Fans Of · HORIZONTAL: los juegos que se juegan con el móvil tumbado (ADR 133). Dice si la pantalla está de pie y, con un toque del
// jugador, pone la pantalla completa y la fija en horizontal: así se juega aunque el móvil tenga bloqueado el giro automático.
//   HORIZONTAL.crea({ ventana, documento, pantalla, traducir })  →  el mismo objeto (para las pruebas: el entorno de mentira)
//   HORIZONTAL.deCanto()      true si la pantalla está de pie (más alta que ancha, con un 10 % de margen)
//   HORIZONTAL.puedeFijar()   true si el navegador sabe poner pantalla completa y fijar el giro (Chrome de Android sí; el iPhone no)
//   HORIZONTAL.fijar(op)      promesa con el resultado, con nombre: 'fijada', 'ya-tumbada', 'sin-soporte' (no hay pantalla completa),
//                             'sin-pantalla-completa' (el navegador la ha negado) o 'sin-fijar' (pantalla completa, pero sin fijar el giro).
//                             Solo actúa con la pantalla de pie; con { siempre: true } también tumbada (para quitar la barra del navegador al jugar).
//   HORIZONTAL.enCompleta()   true si ya está a pantalla completa
//   HORIZONTAL.salir()        quita la pantalla completa (el botón de Opciones que la pone y la quita): 'salida' o 'no-estaba'
// fijar() solo se llama dentro de un toque o una tecla (el navegador no deja pedir la pantalla completa sin un gesto del jugador).
//   HORIZONTAL.lineas()       las frases del aviso ya traducidas: «toca para jugar en horizontal» si se puede fijar; si no, «gira el móvil»
//                             y que quite el bloqueo de giro. Cada juego las pinta a su manera (su inglés está en core/idioma/en-extra.js).
// Las frases pasan por el tr() del juego; un juego sin idioma (Beams, que no carga NUCLEO) las ve en español tal cual.
'use strict';
const HORIZONTAL = (() => {
  const MARGEN = 1.1;

  function crea({ ventana, documento, pantalla, traducir = (t) => t }) {
    const raiz = () => documento.documentElement;
    const deCanto = () => ventana.innerHeight > ventana.innerWidth * MARGEN;
    const sabeCompleta = () => !!(raiz() && (raiz().requestFullscreen || raiz().webkitRequestFullscreen));
    const sabeFijar = () => !!(pantalla && pantalla.orientation && typeof pantalla.orientation.lock === 'function');
    const puedeFijar = () => sabeCompleta() && sabeFijar();

    const enCompleta = () => !!(documento.fullscreenElement || documento.webkitFullscreenElement);

    async function completa() {
      if (enCompleta()) return true;
      const el = raiz(), pide = el.requestFullscreen || el.webkitRequestFullscreen;
      try { await pide.call(el, { navigationUI: 'hide' }); return true; }
      catch (err) { console.warn('HORIZONTAL: sin pantalla completa', err); return false; }
    }

    async function fijar({ siempre = false } = {}) {
      if (!deCanto() && (!siempre || enCompleta())) return 'ya-tumbada';   // tumbada y ya a pantalla completa: no hay nada que hacer
      if (!sabeCompleta()) return 'sin-soporte';
      if (!(await completa())) return 'sin-pantalla-completa';
      if (!sabeFijar()) return 'sin-fijar';   // a pantalla completa, pero este navegador no fija el giro
      try { await pantalla.orientation.lock('landscape'); return 'fijada'; }
      catch (err) { console.warn('HORIZONTAL: el navegador no fija el giro', err); return 'sin-fijar'; }
    }

    async function salir() {
      if (!enCompleta()) return 'no-estaba';
      const sal = documento.exitFullscreen || documento.webkitExitFullscreen;
      try { await sal.call(documento); return 'salida'; }
      catch (err) { console.warn('HORIZONTAL: no se quita la pantalla completa', err); return 'no-estaba'; }
    }

    // Se llama tr para que herramientas/idioma.py e idioma_claves.py encuentren las claves.
    const tr = traducir;
    const lineas = () => (puedeFijar() ? [tr('Toca para jugar en horizontal'), tr('o gira el móvil')]
      : [tr('Gira el móvil para jugar'), tr('Si no cambia, quita el bloqueo de giro')]);

    return Object.freeze({ deCanto, puedeFijar, fijar, enCompleta, salir, lineas });
  }

  // El tr() del juego se busca al pintar (puede cargarse después que este archivo); sin él, las frases salen en español.
  const delJuego = (t) => (typeof globalThis.tr === 'function' ? globalThis.tr(t) : t);
  const propio = typeof window === 'undefined' ? null : crea({ ventana: window, documento: document, pantalla: window.screen, traducir: delJuego });
  return Object.freeze({
    crea, MARGEN,
    deCanto: () => propio.deCanto(),
    puedeFijar: () => propio.puedeFijar(),
    fijar: (op) => propio.fijar(op),
    enCompleta: () => propio.enCompleta(),
    salir: () => propio.salir(),
    lineas: () => propio.lineas(),
  });
})();

;
// Fans Of · COMPONENTE de OPCIONES: las filas que repite la pantalla de Opciones de casi todos los juegos (volumen, interruptores, idioma, cuenta, novedades, instalar, versión),
// hechas una sola vez, con el mismo aspecto (la lista `.opt-list` de core/css) y los mismos textos (ya traducidos en core/idioma). Es de core: ningún `if` de juego.
// Qué pone el juego: sus datos y sus acciones, como funciones (leer y guardar el volumen, abrir sus novedades…); el componente pone el aspecto y el orden.
//   OPCIONES.lista({ filas: [...], versionTexto, claseVersion, alCerrar, cerrarTexto })  →  { lista, version, cerrar }   la lista entera, en orden, para colocarla en la ventana del juego
//   OPCIONES.fila(titulo, texto, control)                 una fila «.opt-row» con un título, una explicación (opcional) y su control (un botón, una barra…)
//   OPCIONES.volumen(titulo, leer, guardar, [texto])      barra 0-100; leer() y guardar(v) trabajan con 0 a 1
//   OPCIONES.sonido({ efectos: [leer, guardar], musica: [leer, guardar] })   las dos barras seguidas, Efectos y Música, cada una con su valor de 0 a 1 (ADR 037)
//   OPCIONES.interruptor(titulo, texto, leer, guardar, [[si, no]])   botón ENCENDIDO / APAGADO (o los dos textos que se pasen)
//   OPCIONES.idioma()  OPCIONES.cuenta()  OPCIONES.novedades(abre, [texto])  OPCIONES.instalar()  OPCIONES.versionTexto(texto, [clase])
// En `filas` de lista() va cada fila ya hecha (con OPCIONES.xxx) o un texto: 'idioma', 'cuenta', 'instalar', 'ahorro'. Las filas propias del juego se hacen con OPCIONES.fila().
// Qué trae core ya hecho y NO está aquí (porque depende de cada partida): «Datos de partida anónimos» (core/js/sistema/datos-partida.js) viaja dentro de la fila de Cuenta; la música del menú y el
// progreso (copiar, cargar, borrar) siguen en core/js/sistema/opciones.js para los juegos con la lista de Opciones en el HTML. Pendiente: llevar también esos al componente (core/LEEME.md).
'use strict';
const OPCIONES = (() => {
  const t = (x, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(x, d) : x);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function fila(titulo, texto, control) {
    const f = el('div', 'opt-row'), s = el('span'); s.append(el('b', '', titulo));
    if (texto) s.append(document.createElement('br'), document.createTextNode(texto));
    f.append(s); if (control) f.append(control); return f;
  }
  function volumen(titulo, leer, guardar, texto) {
    const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = Math.round(leer() * 100);
    r.oninput = () => guardar(r.value / 100); r.onchange = () => { if (typeof play === 'function') play('select'); };
    return fila(titulo, texto || '', r);
  }
  // Efectos y Música por separado: dos barras de volumen con sus títulos ya traducidos. Cada juego pasa, para cada una, [leer, guardar]
  function sonido(o) {
    const par = document.createDocumentFragment();
    par.append(volumen(t('Efectos'), o.efectos[0], o.efectos[1]), volumen(t('Música'), o.musica[0], o.musica[1]));
    return par;
  }
  function interruptor(titulo, texto, leer, guardar, etiquetas) {
    const [si, no] = etiquetas || ['ENCENDIDO', 'APAGADO'], b = el('button', 'btn-ghost ol'), pinta = () => { const on = !!leer(); b.textContent = t(on ? si : no); if (!etiquetas) b.setAttribute('aria-checked', String(on)); };
    if (!etiquetas) { b.setAttribute('role', 'switch'); b.setAttribute('aria-label', titulo); }   // solo el de ENCENDIDO / APAGADO: un juego puede vestirlo de interruptor (ADR de Opciones de Pop)
    b.onclick = () => { guardar(!leer()); if (typeof play === 'function') play('select'); pinta(); }; pinta();
    return fila(titulo, texto, b);
  }
  function idioma() {
    const banderas = el('span', 'idioma-fl'); banderas.id = 'idioma-banderas';
    const f = fila(t('Idioma / Language'), t('Automático: el del navegador. Al cambiarlo se recarga la página.'), banderas);
    try { pintarBanderas(banderas)(); } catch (e) { /* sin banderas */ }
    return f;
  }
  const cuenta = () => window.filaCuenta || null;   // la fila de cuenta (con el interruptor de datos dentro) que pone core cuando hay cuenta
  function novedades(abre, texto) { const b = el('button', 'btn-ghost ol', t('VER')); b.onclick = abre; return fila(t('Novedades'), texto || t('Lo nuevo de cada versión.'), b); }
  const instalar = () => (typeof installApp === 'function' ? (() => { const b = el('button', 'btn-ghost ol', t('INSTALAR')); b.onclick = installApp; return fila(t('Instalar en el móvil'), t('Ábrelo como una app: a pantalla completa y sin la barra del navegador.'), b); })() : null);
  const versionTexto = (txt, clase) => el('p', clase || 'opt-ver', txt);   // el pie con la versión (core/css/menus.css: .opt-ver); un juego puede pasar su propia clase
  function lista(o) {
    const l = el('div', 'opt-list'), mapa = { idioma, cuenta, instalar, ahorro: () => (typeof AHORRO !== 'undefined' ? AHORRO.fila() : null) };   // 'ahorro': core/js/sistema/ahorro.js
    for (const x of o.filas || []) { const f = typeof x === 'string' ? (mapa[x] ? mapa[x]() : null) : x; if (f) l.append(f); }
    const version = o.versionTexto ? versionTexto(o.versionTexto, o.claseVersion) : null;
    let cerrar = null; if (o.alCerrar) { cerrar = el('button', 'btn-big ol', t(o.cerrarTexto || 'CERRAR')); cerrar.onclick = () => { if (typeof play === 'function') play('select'); o.alCerrar(); }; }
    return { lista: l, version, cerrar };
  }
  return { fila, volumen, sonido, interruptor, idioma, cuenta, novedades, instalar, versionTexto, lista };
})();

;
// Fans Of · CUENTA en la pantalla de Opciones: una fila que pone core en cualquier juego (encima de «Tu progreso»; en un juego ligero, window.filaCuenta).
// Invitado: guardar con email o entrar en una cuenta que ya existe. Con cuenta: cerrar sesión o borrarla. La lógica está en cuenta.js.
'use strict';
(() => {
  if (!CUENTA.activa) return;
  const ancla = document.getElementById('btn-export'), lista = ancla && ancla.closest('.opt-list');
  const fila = document.createElement('div'); fila.className = 'opt-row col'; fila.id = 'opt-cuenta';
  if (lista) lista.insertBefore(fila, ancla.closest('.opt-row'));
  else window.filaCuenta = fila;   // un juego ligero (core/js/sistema/ligero.js) no tiene esa lista: pone esta fila donde quiera en sus Opciones
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const boton = (texto, fn, peligro) => { const b = document.createElement('button'); b.className = 'btn-ghost ol' + (peligro ? ' danger' : ''); b.textContent = texto; b.onclick = () => { play('select'); fn(); }; return b; };
  const marcado = (accion, b) => { b.setAttribute('data-cuenta', accion); return b; };   // para que un juego pueda vestir cada uno (Pop)
  const fallo = e => toast(e && e.prueba ? e.message : tr('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual

  // pide un email en la ventana de confirmación; ok recibe lo escrito
  function pedirEmail(titulo, texto, ok) {
    confirmBox(titulo, texto + '<br><br><input id="cuenta-email" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" style="width:100%;font-size:18px;padding:8px;border-radius:10px">', tr('ENVIAR'), () => {
      const v = (document.getElementById('cuenta-email').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast(tr('Ese email no parece bien escrito')); return; }
      ok(v);
    });
    setTimeout(() => { const i = document.getElementById('cuenta-email'); if (i) i.focus(); }, 50);
  }
  const edad = () => tr('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.');

  const ponen = (...b) => b.filter(Boolean), base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  // los botones para guardar o entrar; los usan Opciones y la ventana «necesitas una cuenta» (con la misma lógica)
  function botonesInvitado() {
    return ponen(
      google && marcado('google', boton(tr('CONTINUAR CON GOOGLE'), () => confirmBox(tr('ENTRAR CON GOOGLE'), tr('Entrarás con tu cuenta de Google: si es nueva se crea sola, y si ya la tenías recuperas tu progreso.') + '<small>' + edad() + '</small>', tr('CONTINUAR'), () => CUENTA.entrarConGoogle().catch(fallo)))),
      marcado('email', boton(tr('GUARDAR CON EMAIL'), () => pedirEmail(tr('GUARDAR TU PROGRESO'), tr('Te mandaremos un enlace, sin contraseña. Al abrirlo, tu progreso queda guardado en tu cuenta.') + '<small>' + edad() + '</small>',
        e => CUENTA.guardarConEmail(e).then(() => { toast(tr('Mira tu correo y abre el enlace'), true); pintar(); }, fallo)))),
      marcado('entrar', boton(tr('YA TENGO CUENTA'), () => pedirEmail(tr('ENTRAR EN TU CUENTA'), tr('Te mandaremos un enlace para entrar. Si aquí también has jugado, después te preguntaremos con qué partida sigues.'),
        e => CUENTA.entrarConEmail(e).then(() => toast(tr('Mira tu correo y abre el enlace'), true), err => (/signups? not allowed|not found/i.test(err.message) ? toast(tr('No hay ninguna cuenta con ese email')) : fallo(err)))))));
  }
  // Ventana «necesitas una cuenta» para lo que solo va con cuenta (p. ej. PvP). `destino` es el nombre con el que el juego,
  // al volver con la cuenta ya vinculada, retoma lo que iba a hacer (hook 'cuenta-vuelta'). Devuelve false si no hace falta.
  // `textos` (opcional, ya en español; se traducen aquí): { titulo, cancelar } para cambiar el título y el botón de salir (tarea #155).
  window.pedirCuenta = (motivo, destino, textos = {}) => {
    if (!CUENTA.activa || !CUENTA.invitado) return false;
    try { if (destino && !CUENTA.invitadoPrueba.activo()) localStorage.setItem('fansof-tras-cuenta', destino + '|' + Date.now()); } catch (e) { /* sin memoria: no se retoma solo */ }
    confirmBox(tr(textos.titulo || 'NECESITAS UNA CUENTA'), esc(tr(motivo)) + '<small>' + tr('Sin contraseña: entras con Google o con un enlace al email. Tu progreso se queda en tu cuenta.') + ' ' + edad() + '</small><div id="cuenta-modal" class="row" style="flex-direction:column;gap:8px;margin-top:10px"></div>', null, null, tr(textos.cancelar || 'AHORA NO'));
    document.getElementById('cuenta-modal').append(...botonesInvitado());
    return true;
  };
  // entrada visible en el menú principal: junto a «Cómo se juega», mientras sigas como invitado
  const links = document.querySelector('.links'), enlace = links && document.createElement('button');
  if (enlace) { enlace.className = 'btn-link'; enlace.id = 'btn-cuenta-menu'; enlace.textContent = tr('Iniciar sesión / crear cuenta'); enlace.onclick = () => { play('select'); window.pedirCuenta('Con una cuenta guardas tu progreso, juegas en otros aparatos y entras en el PvP.'); }; links.prepend(enlace); }
  const entrada = () => { if (enlace) enlace.hidden = !CUENTA.invitado; };
  let google = false;   // se sabe al preguntar al servidor; hasta entonces no hay botón
  function pintar() {
    entrada();
    fila.innerHTML = ''; const span = document.createElement('span'), fila2 = document.createElement('div'); fila2.className = 'row';
    if (CUENTA.invitado) {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + (CUENTA.emailPendiente
        ? tr('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })
        : tr('Tu progreso se guarda como invitado, solo en este navegador. Guárdalo con tu email para no perderlo y jugar en otros aparatos.'));
      fila2.append(...botonesInvitado());
    } else {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + tr('Tu progreso se guarda en tu cuenta {e}: puedes jugar en cualquier aparato.', { e: '<b>' + esc(CUENTA.email) + '</b>' });
      fila2.append(
        boton(tr('CERRAR SESIÓN'), () => confirmBox(tr('¿CERRAR SESIÓN?'), tr('Tu progreso sigue en tu cuenta. Este aparato empieza una partida nueva de invitado; al volver a entrar, recuperas la tuya.'), tr('CERRAR SESIÓN'), () => CUENTA.cerrarSesion().then(() => { toast(tr('Sesión cerrada'), true); pintar(); }))),
        boton(tr('BORRAR CUENTA'), () => confirmBox(tr('¿BORRAR TU CUENTA?'), tr('Se borran tu cuenta y tus partidas en la nube, de todos los juegos. Lo que hay en este aparato se queda.') + '<small>' + tr('No se puede deshacer.') + '</small>', tr('BORRAR'), () => CUENTA.borrarCuenta().then(() => { toast(tr('Cuenta borrada'), true); pintar(); }, fallo)), true));
    }
    const leyes = document.createElement('small'); leyes.innerHTML = '<a href="' + base + 'privacidad/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Privacidad') + '</a> · <a href="' + base + 'condiciones/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Condiciones de uso') + '</a>';
    fila.append(span, fila2, leyes);
  }
  pintar();
  CUENTA.googleListo().then(v => { if (v) { google = true; pintar(); } });
  hook('cuenta', pintar);
  // al volver del enlace del email o de Google con la cuenta ya vinculada, el juego retoma lo que iba a hacer
  hook('cuenta', () => { if (CUENTA.invitado) return; let d = ''; try { const g = (localStorage.getItem('fansof-tras-cuenta') || '').split('|'); d = Date.now() - (+g[1] || 0) < 3600000 ? g[0] : '';   /* un destino de hace más de una hora (se cerró la ventana sin crear cuenta) ya no vale */ localStorage.removeItem('fansof-tras-cuenta'); } catch (e) { /* nada */ } if (d) setTimeout(() => fire('cuenta-vuelta', d), 300); });
})();

;
// Fans Of · CÓDIGOS REGALO COMUNES (tarea 118, ADR 380): lo que comparten todos los juegos para canjear un código que se da en las redes. El jugador lo escribe
// en OPCIONES → CÓDIGO REGALO y el servidor (servidor/291-codigos-regalo.sql) comprueba y da el premio. Core no pinta ninguna ventana: cada juego pone la suya
// con su estilo y le pasa a CODIGOS lo que escribe el jugador. Un solo objeto global, sin nada de ningún juego dentro.
// · Dominio (puro, sin DOM, reloj, azar ni CUENTA): limpio(texto), valido(codigo), textoError(clave) y resultado(respuesta).
// · Aplicación: canjear(juego, texto, puertos) → promesa de { ok:true, codigo, premio, dado, estado } o { ok:false, error }; consulta(juego, puertos) → promesa de
//   { ok:true, lista } o { ok:false, error }; vivos(juego, puertos) → promesa de la lista ([] si no se pudo). Los puertos (rpc, activa, invitado, clave) se
//   inyectan; por defecto usan CUENTA (core/js/sistema/cuenta.js), y así se prueba con dobles (tests/core/codigos.test.mjs).
// · Errores con nombre: no_existe, ya_usado, caducado, agotado, espera, invitado (los del servidor), vacio (nada escrito o demasiado corto, sin llamar al
//   servidor) y red (sin cuenta, sin conexión o el servidor no contesta). El texto de cada uno, en español, sale de textoError y se traduce al pintar con tr().
// Guía: docs/guia/core/codigos-regalo.md.
'use strict';
const CODIGOS = (() => {
  const MIN = 3, MAX = 24;
  const TEXTOS = Object.freeze({
    no_existe: 'Ese código no existe. Revisa que esté bien escrito.',
    ya_usado: 'Ya has canjeado este código.',
    caducado: 'Este código ya ha caducado.',
    agotado: 'Este código ya se ha agotado.',
    espera: 'Demasiados intentos. Prueba otra vez dentro de un rato.',
    invitado: 'Para canjear códigos necesitas una cuenta.',
    vacio: 'Escribe el código.',
    red: 'No se ha podido comprobar el código. Revisa tu conexión y prueba otra vez.',
  });
  // ---------- dominio ----------
  // mayúsculas, solo A-Z, 0-9 y guion, hasta 24 caracteres (lo mismo que acepta el servidor)
  const limpio = texto => String(texto == null ? '' : texto).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, MAX);
  const valido = codigo => typeof codigo === 'string' && codigo.length >= MIN && codigo.length <= MAX && /^[A-Z0-9-]+$/.test(codigo);
  // la frase en español de un error; una clave que no se conoce da la de fallo de red
  const textoError = clave => (Object.prototype.hasOwnProperty.call(TEXTOS, clave) ? TEXTOS[clave] : TEXTOS.red);
  const fallo = error => Object.freeze({ ok: false, error });
  // lo que contesta el servidor, como resultado con nombre
  function resultado(r) {
    if (r && r.ok === true) return Object.freeze({ ok: true, codigo: r.codigo || '', premio: r.premio || {}, dado: r.dado || {}, estado: r.estado == null ? null : r.estado });
    const e = r && typeof r.error === 'string' && Object.prototype.hasOwnProperty.call(TEXTOS, r.error) ? r.error : 'red';
    return fallo(e === 'vacio' ? 'red' : e);
  }
  // ---------- aplicación ----------
  const hayCuenta = () => typeof CUENTA !== 'undefined' && !!CUENTA && !!CUENTA.activa;
  const PUERTOS = Object.freeze({
    activa: hayCuenta,
    invitado: () => hayCuenta() && !!CUENTA.invitado,
    rpc: (nombre, args) => (hayCuenta() ? CUENTA.rpc(nombre, args) : Promise.reject(new Error('sin_cuenta'))),
    clave: () => 'codigo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
  });
  const con = puertos => Object.assign({}, PUERTOS, puertos || {});
  async function canjear(juego, texto, puertos) {
    const p = con(puertos), codigo = limpio(texto);
    if (!valido(codigo)) return fallo('vacio');
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');   // un invitado no canjea: el juego le pide crear la cuenta
    try { return resultado(await p.rpc('canjear', { p_juego: juego, p_codigo: codigo, p_clave: p.clave() })); }
    catch (e) { return fallo('red'); }   // el rpc ya apunta su error en core/js/sistema/errores.js; aquí es «sin red»
  }
  // los códigos que la cuenta canjeó y siguen encendidos: { ok:true, lista:[{ codigo, premio }] } o { ok:false, error } (sin cuenta, invitado o sin red)
  async function consulta(juego, puertos) {
    const p = con(puertos);
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');
    try {
      const r = await p.rpc('codigos_vivos', { p_juego: juego });
      return Array.isArray(r) ? Object.freeze({ ok: true, lista: r }) : fallo('red');
    } catch (e) { return fallo('red'); }
  }
  const vivos = async (juego, puertos) => { const r = await consulta(juego, puertos); return r.ok ? r.lista : []; };
  return Object.freeze({ MIN, MAX, limpio, valido, textoError, resultado, canjear, consulta, vivos });
})();
if (typeof module !== 'undefined') module.exports = CODIGOS;

;
// Fans Of · DATOS DE PARTIDA: el interruptor de core para ayudar a mejorar los juegos con datos ANÓNIMOS de las partidas (rendimiento, equilibrio…).
// Está en TODOS los juegos, recojan datos o no: antes de mandar nada que salga de una partida, se pregunta DATOS.activo() (rendimiento.js y la telemetría ya lo hacen).
// Viene ENCENDIDO por defecto (interés legítimo: mejorar los juegos, sin nombre, email ni cuenta; ver privacidad/); en Opciones se apaga. La elección es una sola para toda la web.
// La fila de Opciones sale sola junto a la de Cuenta: en los juegos con la lista de Opciones de core, debajo de Cuenta; en un juego ligero va dentro de window.filaCuenta,
// así que cualquier juego que ya coloque la fila de Cuenta coloca también esta sin tocar nada.
'use strict';
const DATOS = (() => {
  const CLAVE = 'fansof-datos';
  const leer = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch (e) { return true; } };
  let on = leer();
  const poner = v => { on = !!v; try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch (e) { /* sin almacenamiento: vale para esta sesión */ } };
  {
    const ancla = document.getElementById('btn-export'), lista = ancla && ancla.closest('.opt-list');
    const fila = document.createElement('div'); fila.className = 'opt-row'; fila.id = 'opt-datos';
    const span = document.createElement('span'), boton = document.createElement('button'); boton.className = 'btn-ghost ol';
    const pinta = () => {
      span.innerHTML = '<b></b><br><small></small>';
      span.firstChild.textContent = tr('Datos de partida anónimos');
      span.lastChild.innerHTML = tr('Ayúdanos a mejorar los juegos con datos anónimos de tus partidas: sin nombre, sin email y sin cuenta. Puedes apagarlo cuando quieras.') + ' <a href="' + location.pathname.replace(/games\/[^/]*\/.*$/, '') + 'privacidad/?idioma=' + (typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') + '" target="_blank" rel="noopener">' + tr('Privacidad') + '</a>';
      boton.textContent = on ? tr('ENCENDIDO') : tr('APAGADO');
      boton.setAttribute('role', 'switch'); boton.setAttribute('aria-label', tr('Datos de partida anónimos')); boton.setAttribute('aria-checked', String(on));
    };
    boton.onclick = () => { poner(!on); if (typeof play === 'function') play('select'); pinta(); };
    fila.append(span, boton);
    if (lista) lista.insertBefore(fila, ancla.closest('.opt-row'));
    else if (window.filaCuenta) { const g = document.createElement('div'); g.style.display = 'contents'; g.append(window.filaCuenta, fila); window.filaCuenta = g; }   // juego ligero: viaja con la fila de Cuenta
    else window.filaCuenta = fila;   // sin cuenta (CUENTA apagada): el juego coloca esta como colocaría la de Cuenta
    pinta(); document.addEventListener('DOMContentLoaded', pinta);
  }
  return { activo: () => on, poner };
})();
