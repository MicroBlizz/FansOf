// Fans Of · paquete core/paquetes/ligero-4.js (construir, ADR 276): 33 archivos; la tabla de líneas va en core/paquetes/ligero-4.js.lineas.json
// Fans Of · AHORRO DE BATERÍA (ADR 218): el interruptor común para que los juegos vayan fluidos en móviles modestos y gasten menos.
// Core guarda si está encendido en este aparato (vale para todos los juegos, como «Datos de partida anónimos»; viene apagado) y avisa
// al cambiarlo con fire('ahorro', encendido). Cada juego decide qué baja: engancha hook('ahorro', fn) o pregunta AHORRO.activo() al pintar,
// y AHORRO.densidad(dpr) le da la densidad de su lienzo. Se cambia en caliente: nada pide recargar.
// La fila de Opciones: AHORRO.fila(), u OPCIONES.lista({ filas: ['ahorro'] }). El panel DEV tiene un atajo (core/js/sistema/desarrollo.js).
'use strict';
const AHORRO = (() => {
  const CLAVE = 'fansof-ahorro', DENSIDAD_MAX = 1.5;
  const t = x => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(x) : x);
  const leer = () => { try { return localStorage.getItem(CLAVE) === 'si'; } catch (e) { return false; } };   // sin almacenamiento: apagado
  let on = leer();
  function poner(v) {
    if (!!v === on) return;
    on = !!v;
    try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch (e) { /* sin almacenamiento: vale para esta sesión */ }
    if (typeof fire === 'function') fire('ahorro', on);
  }
  // la densidad del lienzo: la del aparato, o como mucho DENSIDAD_MAX con el ahorro encendido
  const densidad = dpr => (on ? Math.min(dpr, DENSIDAD_MAX) : dpr);
  const fila = () => OPCIONES.interruptor(t('Ahorro de batería'), t('Más fluido en móviles modestos y gasta menos batería; se ve un poco menos nítido.'), () => on, poner);
  return Object.freeze({ activo: () => on, poner, cambia: () => poner(!on), densidad, fila, DENSIDAD_MAX });
})();

;
// Fans Of · INCLINACIÓN, las reglas (dominio, sin reloj, DOM ni sensor): de cada lectura del sensor de orientación del móvil (beta, gamma
// y lo girada que está la pantalla) saca cuánto se inclina el móvil respecto a como lo sueles coger, de -1 a 1 en cada eje.
// El «centro» sigue despacio a la postura de cada momento: así cualquier forma de coger el móvil cuenta como quieto, y una inclinación
// que se mantiene se va olvidando sola (lo que se mueve vuelve a su sitio). La usa core/js/sistema/inclinacion.js (ADR 320).
'use strict';
const INCLINACION_REGLAS = (() => {
  const RAD = Math.PI / 180;
  const TOPE = 15;       // grados de inclinación para llegar al tope (1)
  const SUAVE = 0.3;     // cuánto se acerca cada lectura a la nueva: el sensor tiembla
  const CENTRO = 0.015;  // cuánto se acerca el centro a la postura de cada lectura (a unas 60 por segundo, se olvida en un par de segundos;
                         // un móvil que mande menos lecturas tarda más en olvidar: va por lectura, no por tiempo)
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  // la diferencia entre dos ángulos, de -180 a 180 (el sensor salta de 180 a -180)
  const dif = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
  const INICIO = Object.freeze({ listo: false, cx: 0, cy: 0, x: 0, y: 0 });
  /** Grados de la lectura vistos desde la pantalla: `lado` (lo que baja su lado derecho) y `largo` (lo que baja su parte de arriba).
   * `giro`: 0, 90, 180 o 270, lo girada que muestra el sistema la pantalla. Sin datos del sensor, null. */
  function angulos(beta, gamma, giro) {
    if (typeof beta !== 'number' || typeof gamma !== 'number' || !isFinite(beta) || !isFinite(gamma)) return null;
    const lado = Math.asin(lim(Math.cos(beta * RAD) * Math.sin(gamma * RAD), -1, 1)) / RAD;   // vale con el móvil de pie o tumbado
    const g = (((giro || 0) % 360) + 360) % 360;
    if (g === 90) return { lado: beta, largo: lado };    // tumbado: el lado derecho de la pantalla es la parte de abajo del móvil
    if (g === 270) return { lado: -beta, largo: -lado };
    if (g === 180) return { lado: -lado, largo: beta };
    return { lado, largo: -beta };
  }
  /** Un paso: el estado de antes y una lectura ({ lado, largo }) → el estado nuevo. `x` e `y` van de -1 a 1. */
  function paso(e, m) {
    if (!m) return e;
    if (!e.listo) return Object.freeze({ listo: true, cx: m.lado, cy: m.largo, x: 0, y: 0 });
    const cx = e.cx + dif(m.lado, e.cx) * CENTRO, cy = e.cy + dif(m.largo, e.cy) * CENTRO;
    const ox = lim(dif(m.lado, cx) / TOPE, -1, 1), oy = lim(dif(m.largo, cy) / TOPE, -1, 1);
    return Object.freeze({ listo: true, cx, cy, x: e.x + (ox - e.x) * SUAVE, y: e.y + (oy - e.y) * SUAVE });
  }
  return Object.freeze({ INICIO, angulos, paso, TOPE });
})();

;
// Fans Of · INCLINACIÓN (ADR 320): cuánto inclinas el móvil, para que un juego mueva algo con ello (Pop: las cositas que flotan por el fondo).
// Core guarda en el aparato si está encendido (viene encendido, salvo que el móvil pida «reducir movimiento») y avisa al cambiarlo con
// fire('inclinacion', encendido). El sensor solo se escucha mientras un juego pide INCLINACION.valor() (en cada fotograma): si deja de
// pedirlo un rato, se suelta solo, así no gasta batería fuera de donde se usa. Las cuentas son de inclinacion-reglas.js.
// La fila de Opciones: INCLINACION.fila(). En el iPhone el permiso se pide en el primer toque mientras se usa, o al encenderla;
// si lo niega, se apaga.
'use strict';
const INCLINACION = (() => {
  const CLAVE = 'fansof-inclinacion', SUELTA_MS = 1500, R = INCLINACION_REGLAS;
  const CERO = Object.freeze({ x: 0, y: 0 });
  const t = x => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(x) : x);
  const ahora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pideMenos = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el iPhone solo manda el sensor tras dar permiso dentro de un toque; Chrome también tiene requestPermission, pero da el sensor sin pedirlo
  const pidePermiso = () => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  function leer() {
    let v = null;
    try { v = localStorage.getItem(CLAVE); } catch (e) { v = null; /* sin almacenamiento: lo de serie */ }
    return v === 'si' ? true : v === 'no' ? false : !pideMenos();
  }
  let on = leer(), escucha = false, preguntado = false, est = R.INICIO, pedido = -Infinity;
  const giro = () => { const o = typeof screen !== 'undefined' && screen.orientation; return o && typeof o.angle === 'number' ? o.angle : 0; };
  function suelta() {
    if (escucha) window.removeEventListener('deviceorientation', lee);
    escucha = false; est = R.INICIO;
  }
  function lee(ev) {
    if (ahora() - pedido > SUELTA_MS) { suelta(); return; }   // nadie lo pide ya
    est = R.paso(est, R.angulos(ev.beta, ev.gamma, giro()));
  }
  function escucha_() {
    if (escucha || typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return;
    window.addEventListener('deviceorientation', lee); escucha = true;
    if (pidePermiso() && !preguntado && typeof document !== 'undefined') { preguntado = true; document.addEventListener('pointerdown', permiso, { once: true }); }   // el primer toque pide el permiso
  }
  /** Lo que pide el juego en cada fotograma: { x, y } de -1 a 1 (x: bajas el lado derecho; y: bajas la parte de arriba). Apagado o sin sensor, 0. */
  function valor() {
    if (!on) return CERO;
    pedido = ahora(); escucha_();
    return est.listo ? { x: est.x, y: est.y } : CERO;
  }
  // pide el permiso (dentro de un toque): solo un «denied» de verdad lo apaga, que el interruptor no diga ENCENDIDO sin sensor
  function permiso() {
    if (!pidePermiso()) return;
    DeviceOrientationEvent.requestPermission().then(r => { if (r === 'denied') poner(false); },
      () => { /* sin toque del jugador no deja preguntar: se pregunta en el siguiente toque o al encenderlo en Opciones */ });
  }
  function poner(v) {
    if (!!v === on) return;
    on = !!v;
    try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch (e) { /* sin almacenamiento: vale para esta sesión */ }
    if (on) permiso(); else suelta();
    if (typeof fire === 'function') fire('inclinacion', on);
  }
  const fila = () => OPCIONES.interruptor(t('Mover el móvil'), t('Al inclinar el móvil, lo que flota por el fondo se mueve un poco.'), () => on, poner);
  return Object.freeze({ activo: () => on, poner, valor, fila });
})();

;
// Fans Of · CAOS PRIMORDIAL (la energía del juego online): cada partida online (PvP, cooperativo…) gasta 1 (por juego); jugar solo o contra la CPU no gasta. La energía ilimitada (suscripción) es de la cuenta y vale en todos los juegos.
// Todo lo decide el servidor (funciones pvp_energia, pvp_buscar...): aquí solo se pregunta cuánta hay y se enseña. Si el servidor no la cobra (apagada), no se enseña nada.
// Uso: ENERGIA.cargar() → estado · ENERGIA.pinta(elemento) escribe «[icono] 3/5 · próximo en 12:30» · ENERGIA.sinEnergia() · ENERGIA.avisoSin() abre la ventana de «sin caos primordial» (cuánto falta y el anuncio que da +1) · ENERGIA.abrirTienda() (la «tienda» de los juegos que no tienen una: basta un botón que la llame).
'use strict';
const ENERGIA = (() => {
  // el icono del caos primordial: una espiral dorada y celeste sobre fondo índigo. Distinto del CAOS de las partidas (la barra magenta) para no confundirlos
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="en-g" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc83d"/><stop offset="1" stop-color="#2a1a6e"/></radialGradient></defs></svg>';
  const ICONO = px => (document.getElementById('en-defs') || (document.body.insertAdjacentHTML('beforeend', '<div id="en-defs">' + DEFS + '</div>'), 0), '') + `<svg class="en-ico" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="url(#en-g)" style="stroke: var(--outline, #20102c)" stroke-width="1.6"/><path d="M12 12c1.6 0 2.4-1.6 1.5-2.7-1.4-1.6-4-.8-4.3 1.5-.4 3 2.7 4.8 5.3 3.4 3-1.7 3-6.3-.2-8" fill="none" stroke="#5fe3ff" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  let est = null, cuando = 0, tic = null, tic2 = null, caja = null;
  const dosd = n => String(n).padStart(2, '0'), reloj = s => `${Math.floor(s / 60)}:${dosd(s % 60)}`;
  const hasta = f => { try { return new Date(f).toLocaleDateString(NUCLEO.idioma === 'en' ? 'en-GB' : NUCLEO.idioma); } catch (e) { return ''; } };
  const resta = () => (est && est.proxima_seg != null ? Math.max(0, est.proxima_seg - Math.floor((Date.now() - cuando) / 1000)) : null);
  // cuánto falta para el siguiente punto, de 0 a 100 (la barra de fondo del contador); sin recarga pendiente = 100
  const prog = () => { const r = resta(); return r == null || !est ? 100 : Math.max(0, Math.min(100, Math.round((1 - r / (est.recarga_min * 60)) * 100))); };
  let tinta = null;
  const tintero = () => { if (tinta) return; tinta = setInterval(() => { const b = document.querySelectorAll('.en-wal'); for (const e of b) e.style.setProperty('--p', prog() + '%'); if (est && resta() === 0 && !libre()) api.cargar(); }, 1000); };
  const libre = () => !!(est && est.pase_hasta && new Date(est.pase_hasta) > new Date());
  const api = {
    get estado() { return est; },
    icono: px => ICONO(px),
    get activa() { return !!(est && est.activa); },
    get ilimitada() { return libre(); },
    // ¿se puede avisar de que no queda energía? (el servidor es quien manda; esto solo evita ir a la cola para nada)
    sinEnergia() { return api.activa && !libre() && est.energia < 1 && resta() !== 0; },
    async cargar() {
      if (typeof CUENTA === 'undefined' || !CUENTA.activa || CUENTA.invitado) { est = null; return null; }
      try { est = await CUENTA.rpc('pvp_energia', { p_juego: AJUSTES.id }); cuando = Date.now(); } catch (e) { est = null; }
      tintero(); api.pinta(); api.aseguraTab(); if (typeof updateWallets === 'function') updateWallets(); return est;
    },
    // el servidor devuelve «sin_energia» al intentar entrar en la cola
    esError(e) { return /sin_energia/.test(String((e && e.message) || e)); },
    textoSin() { const r = resta(); return r == null ? tr('Te has quedado sin caos primordial') : tr('Sin caos primordial: el próximo llega en {t}', { t: reloj(r) }); },
    // enTienda: es el medidor de la sección de la tienda, que lleva su propio reloj (el otro es el contador del juego, que se recuerda en `caja`)
    pinta(el, enTienda) {
      if (el && !enTienda) caja = el; const dest = enTienda ? el : caja; if (!dest) return;
      if (!api.activa) { dest.hidden = true; dest.innerHTML = ''; return; }
      dest.hidden = false;
      const r = resta(), recarga = r == null ? '' : `<small>${tr('próximo en {t}', { t: reloj(r) })}</small>`;
      dest.innerHTML = libre() ? `<span class="en-pill">${ICONO(20)} ${tr('CAOS PRIMORDIAL ILIMITADO')}</span><small>${tr('hasta el {f}', { f: hasta(est.pase_hasta) })}</small>`
        : `<span class="en-pill${r == null ? '' : ' carga'}" style="--p:${prog()}%" title="${tr('CAOS PRIMORDIAL')}">${ICONO(20)} <b>${est.energia}/${est.max}</b> <small>${tr('CAOS PRIMORDIAL')}</small></span>${recarga}`;
      clearInterval(enTienda ? tic2 : tic);
      const t = setInterval(() => { if (!dest.isConnected) { clearInterval(t); return; } if (resta() === 0) { clearInterval(t); api.cargar(); } else api.pinta(dest, enTienda); }, 1000);
      if (r != null && !libre()) { if (enTienda) tic2 = t; else tic = t; } else clearInterval(t);
    },
    // la SECCIÓN «Caos primordial» de la tienda (igual en todos los juegos): se pinta dentro de `caja`
    async seccion(caja) {
      await api.cargar();
      if (!api.activa) { caja.innerHTML = `<p class="small-print">${tr('El caos primordial no está disponible ahora mismo.')}</p>`; return; }
      const web = location.pathname.replace(/games\/[^/]*\/.*$/, '') + 'energia/?idioma=' + IDIOMA.actual;
      caja.innerHTML = `<div class="pack gift en-sec"><div class="pk-ic">${ICONO(54)}</div><div><div class="pk-name ol">${tr('CAOS PRIMORDIAL')}</div>`
        + `<div class="pk-note" id="en-sec-medidor"></div></div></div>`
        + (libre() ? `<div class="pack gift"><div class="pk-ic">${ICONO(46)}</div><div><div class="pk-name ol">${tr('CAOS PRIMORDIAL ILIMITADO')}</div>`
          + `<div class="pk-note">${tr('Juego online sin límite en todos los juegos de Fans Of.')} ${tr('Activa hasta el {f}.', { f: hasta(est.pase_hasta) })}</div></div></div>` : '')
        + api.botonAnuncio() + `<p class="small-print">${tr('El caos primordial es la energía del juego online: no es el CAOS de las partidas. Cada partida online gasta 1.')} <a href="${web}" target="_blank" rel="noopener">${tr('Más información en la web')}</a></p>`;
      api.pinta($('#en-sec-medidor'), true); api.enlazaAnuncio(caja);
    },
    // la pestaña «Caos primordial» de la tienda común (se añade cuando el servidor lo cobra)
    aseguraTab() {
      const t = document.querySelector('#scr-shop .tabs'); if (!t) return;
      let b = t.querySelector('[data-st="caos"]');
      if (api.activa && !b) { b = document.createElement('button'); b.className = 'tab ol'; b.dataset.st = 'caos'; b.setAttribute('aria-pressed', 'false'); b.textContent = tr('Caos primordial'); b.addEventListener('click', () => { shopTab = 'caos'; play('select'); buildShop(); }); t.append(b); }
      else if (!api.activa && b) { b.remove(); if (shopTab === 'caos') shopTab = 'gold'; }
    },
    // vuelve a pintar la sección que se esté viendo (tras activar)
    refresca() {
      const m = $('#scr-energia'); if (m && !m.hidden) api.seccion($('#en-modal'));
      else if (typeof shopTab !== 'undefined' && shopTab === 'caos' && typeof buildShop === 'function') buildShop();
    },
    // el botón del monedero (menú principal, tienda y PvP): [icono n/5]; lleva a la sección de la tienda
    botonMonedero() {
      if (!api.activa) return '';
      return `<button class="wal en-wal${!libre() && est.energia < est.max ? ' carga' : ''}" style="--p:${prog()}%" data-wal="caos" aria-label="${tr('CAOS PRIMORDIAL')}: ${libre() ? tr('ilimitado') : est.energia + '/' + est.max}">${ICONO(20)}${libre() ? '∞' : est.energia + '/' + est.max}<i class="wal-plus ol">+</i></button>`;
    },
    // abre la tienda en la sección del caos primordial: la tienda común si el juego la tiene, y si no una ventana con la misma sección
    abrirTienda() {
      if (typeof openShop === 'function' && $('#scr-shop')) { openShop('caos'); return; }
      let m = $('#scr-energia'); if (!m) { document.body.insertAdjacentHTML('beforeend', '<section id="scr-energia" class="screen modal" hidden><div class="modal-card"><h3 class="ol">' + tr('TIENDA') + '</h3><div id="en-modal" class="en-modal"></div><div class="row"><button class="btn-ghost ol" id="en-cerrar">' + tr('VALE') + '</button></div></div></section>'); m = $('#scr-energia'); $('#en-cerrar').onclick = () => { m.hidden = true; }; }
      m.hidden = false; api.seccion($('#en-modal'));
    },
    // al intentar jugar online sin caos primordial: dice cuánto falta y, si hoy quedan, ofrece el anuncio que da +1. El pase gratis se quitó (ADR 106)
    avisoSin() {
      play('deny');
      const web = location.pathname.replace(/games\/[^/]*\/.*$/, '') + 'energia/?idioma=' + IDIOMA.actual;
      confirmBox(tr('CAOS PRIMORDIAL'), `<p><b>${api.textoSin()}</b></p>` + api.botonAnuncio()
        + `<p>${tr('El caos primordial es la energía del juego online: no es el CAOS de las partidas. Cada partida online gasta 1.')}</p><small><a href="${web}" target="_blank" rel="noopener">${tr('Más información en la web')}</a></small>`,
        '', null, tr('ESPERAR'));
      api.enlazaAnuncio($('#cf-body'));
    },
  };
  return api;
})();
// al entrar en la cuenta (y al arrancar) se pregunta la energía, para que la pestaña de la tienda y el medidor salgan sin pasar antes por el PvP
hook('cuenta', () => { ENERGIA.cargar(); });

;
// Fans Of · la ETIQUETA «PROTOTIPO» dentro de cada juego (ADR 106): pequeña, de serie en el borde izquierdo, encima de la pestaña de comentarios, y solo
// fuera de partida. Se arrastra a cualquier borde (FLOTANTES, ADR 217). No se cierra ni avisa de nada: dice lo que es y, al tocarla, abre la ficha del juego en la biblioteca, que es donde se vota.
// Es la misma en todos los juegos (core no sabe el tipo de cada uno ni lleva un `if` por juego). Tiene su propio estilo, como la pestaña de comentarios.
// En la app de Android no sale (tarea 689, ADR 106): quien llega de Google Play no puede votar y «prototipo» le resta confianza.
'use strict';
const ETIQUETA_PROTOTIPO = (() => {
  // la ficha vive en la biblioteca, dos carpetas por encima del juego (también en /alfa/); en la app de Android, en la web de verdad
  const enlace = (id, nativa) => (nativa ? 'https://fansof.games/' : '../../') + '#juego-' + encodeURIComponent(String(id || ''));
  // dónde va (en px desde la izquierda) junto al escenario que empieza en `x`: si a su izquierda hay sitio, fuera, pegada a su marco
  // (los juegos lo dibujan con hasta 16 px de borde), para no tapar nada del juego; si no (en el móvil), en el borde de la pantalla.
  // La usa también la pestaña de comentarios (feedback.js), para ir las dos juntas (tarea #185)
  const FUERA = 30 + 20;   // el ancho de la pestaña de comentarios, la más ancha, y el marco con un poco de aire
  const borde = x => (x >= FUERA ? Math.round(x - FUERA) : 0);
  const sale = nativa => !nativa;   // solo en la web: en la app no hay ficha donde votar
  if (typeof document === 'undefined') return { enlace, borde, sale };
  // lo de más hacia dentro en cada borde (lo que pide FLOTANTES): en los lados, fuera del marco del juego si hay sitio; arriba y abajo, nada
  const fuera = b => {
    const st = document.getElementById('stage'); if (!st || (b !== 'izq' && b !== 'der')) return 0;
    const r = st.getBoundingClientRect();
    return borde(b === 'izq' ? r.left : document.documentElement.clientWidth - r.right);
  };
  const css = document.createElement('style');
  css.textContent = `
  #fo-prototipo { position: fixed; left: 0; bottom: calc(30% + 54px); z-index: 39; width: 22px; padding: 7px 0; box-sizing: border-box; display: flex; justify-content: center; text-decoration: none;
    border: 2px solid #20102c; border-left: 0; border-radius: 0 9px 9px 0; background: rgba(255, 203, 61, .9); color: #20102c; opacity: .8; font: 800 10px/1 "Baloo 2", system-ui, sans-serif; letter-spacing: .08em; }
  #fo-prototipo:hover, #fo-prototipo:focus-visible { opacity: 1; }
  #fo-prototipo[hidden] { display: none; }
  #fo-prototipo span { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; }
  #fo-prototipo[data-borde=der] { border-left: 2px solid #20102c; border-right: 0; border-radius: 9px 0 0 9px; }
  #fo-prototipo[data-borde=arriba], #fo-prototipo[data-borde=abajo] { width: auto; padding: 0 7px; height: 22px; align-items: center; border: 2px solid #20102c; }
  #fo-prototipo[data-borde=arriba] { border-top: 0; border-radius: 0 0 9px 9px; } #fo-prototipo[data-borde=abajo] { border-bottom: 0; border-radius: 9px 9px 0 0; }
  #fo-prototipo[data-borde=arriba] span, #fo-prototipo[data-borde=abajo] span { writing-mode: horizontal-tb; transform: none; }`;
  const a = document.createElement('a');
  a.id = 'fo-prototipo'; a.target = '_blank'; a.rel = 'noopener'; a.hidden = true; a.innerHTML = '<span></span>';
  let sitio = null;   // lo que devuelve FLOTANTES.movible, al iniciar
  const pinta = () => {
    a.hidden = !!(typeof enPartida === 'function' && enPartida());
    a.firstChild.textContent = tr('PROTOTIPO'); a.title = tr('Esto es un prototipo: toca para votarlo en su ficha'); a.setAttribute('aria-label', a.title);
    sitio.coloca();   // el marco del juego puede haberse movido
  };
  const iniciar = () => {
    if (!sale(typeof NUCLEO !== 'undefined' && NUCLEO.nativa)) return;
    a.href = enlace(typeof AJUSTES !== 'undefined' ? AJUSTES.id : '', typeof NUCLEO !== 'undefined' && NUCLEO.nativa);
    document.head.appendChild(css); document.body.append(a);
    sitio = FLOTANTES.movible(a, { id: 'prototipo', borde: 'izq', a: 0.7, d: -97, hueco: 0, fuera }); pinta();   // de serie, justo encima de la pestaña de comentarios
    window.addEventListener('resize', pinta); setInterval(pinta, 1500);
  };
  if (document.body) iniciar(); else window.addEventListener('DOMContentLoaded', iniciar);
  return { enlace, borde, sale, fuera };
})();
if (typeof module !== 'undefined') module.exports = ETIQUETA_PROTOTIPO;

;
// Fans Of · FEEDBACK · las REGLAS de los topes y de la oferta de beta tester (ADR 106), sin pantalla, red ni reloj: las usa feedback.js y se prueban solas.
// También si el permiso de contacto va con el rol: alfa y beta lo aceptan al asumirlo (ADR 251).
// Cualquiera manda feedback, con tope (500 caracteres y 3 envíos al día); quien tiene el rol beta es de confianza y no tiene topes, solo un aviso suave
// cuando el texto se alarga. El servidor (servidor/127) es quien manda de verdad: cuenta los envíos y dice si hay solicitud; aquí solo se decide qué enseñar.
'use strict';
const FEEDBACK_REGLAS = (() => {
  const TOPES = Object.freeze({ texto: 500, dia: 3 });           // sin rol beta
  const BETA = Object.freeze({ texto: 5000, dia: null, suave: 1500 });   // con rol beta: sin tope de envíos; a partir de `suave` se pide brevedad
  // los topes que aplican: { texto, dia (null = sin tope), suave (null = sin aviso) }
  const topes = beta => (beta ? BETA : Object.freeze({ texto: TOPES.texto, dia: TOPES.dia, suave: null }));
  // ¿toca el aviso suave de «cuanto más corto, antes lo leemos»? Solo a quien no tiene tope duro
  const avisoLargo = (beta, largo) => { const t = topes(beta); return t.suave != null && largo > t.suave; };
  // cuántos caracteres quedan (nunca negativo)
  const quedan = (beta, largo) => Math.max(0, topes(beta).texto - largo);
  // lo que el cliente sabe de la persona: { beta, solicitud ('pendiente' | 'aceptada' | 'rechazada' | null), enviadosHoy, topeDia }
  // ¿se puede pedir ser beta tester? Quien ya lo es, o ya lo pidió (esté como esté la solicitud), no vuelve a ver el botón
  const puedePedir = e => !!e && !e.beta && !e.solicitud;
  // ¿se ofrece con ganas tras un envío? Al llegar al tope del día (el tercer mensaje): claramente es alguien activo
  const ofreceBeta = e => puedePedir(e) && e.topeDia != null && e.enviadosHoy >= e.topeDia;
  // el estado que sale de una respuesta del servidor (enviar_feedback_v2, pedir_beta); lo que no venga se queda como estaba
  const trasRespuesta = (antes, r) => {
    const e = Object.assign({ beta: false, solicitud: null, enviadosHoy: 0, topeDia: TOPES.dia }, antes);
    if (!r || typeof r !== 'object') return e;
    if (typeof r.beta === 'boolean') { e.beta = r.beta; if (r.beta) e.topeDia = null; }
    if ('tope_dia' in r) e.topeDia = r.tope_dia == null ? null : Number(r.tope_dia);
    if ('solicitud' in r) e.solicitud = r.solicitud || null;
    if (Number.isFinite(r.enviados_hoy)) e.enviadosHoy = r.enviados_hoy;
    return e;
  };
  // ¿el permiso de contacto va ya con el rol? Alfa y beta lo aceptaron al asumirlo (ADR 251); hace falta una cuenta con email para usarlo.
  // `roles` es la lista de roles que se saben de la cuenta y `beta`, lo que dijo el servidor en el último envío
  const contactoPorRol = (conEmail, roles, beta) => !!conEmail && (!!beta || (Array.isArray(roles) && (roles.includes('alfa') || roles.includes('beta'))));
  return { topes, avisoLargo, quedan, puedePedir, ofreceBeta, trasRespuesta, contactoPorRol };
})();
if (typeof module !== 'undefined') module.exports = FEEDBACK_REGLAS;

;
// Fans Of · FEEDBACK en cualquier juego: una pestaña pequeña en el borde izquierdo (solo fuera de partida) que abre una ventana para mandarnos
// una idea, un fallo o una opinión. Va con la versión del juego y, si el jugador marca la casilla, con permiso para escribirle por email.
// Servidor: enviar_feedback (servidor/32-feedback.sql); se lee en /gestion. Sin la cuenta de core (CUENTA.activa) no sale: no hay a dónde mandarlo.
// El permiso de contacto solo vale con una cuenta con email: un invitado no tiene correo, así que ahí la casilla pide entrar primero (window.pedirCuenta). Alfa y beta lo llevan ya con el rol (ADR 251): la casilla sale marcada y quieta.
// Preguntas concretas (solo con «OPINIÓN»): las de core (lo que más te gusta, lo que te molesta), la del cambio reciente (sale sola de NEWS[0] de js/novedades.js,
// con un botón para leer qué cambió) y las que añada el juego en AJUSTES.feedbackPreguntas = [{ id: 'mapa', texto: '¿Qué te parece el mapa?', opciones: ['Me gusta', 'Me da igual', 'No me gusta'] }]
// (id estable en minúsculas; sin «opciones» es una respuesta corta escrita). Se guardan como jsonb {id: respuesta} (servidor/39-feedback-preguntas.sql).
// Un juego puede quitarla con AJUSTES.sinFeedback = true. Tiene su propio estilo (no depende del CSS de cada juego).
// Topes y beta tester (ADR 106): las reglas están en feedback-reglas.js (500 caracteres y 3 al día; con rol beta, sin tope y un aviso suave si se alarga).
// Quien no es beta puede pedirlo desde aquí (pedir_beta, servidor/127), y al dejar el tercer comentario del día se le ofrece con ganas.
'use strict';
(() => {
  if (typeof CUENTA === 'undefined' || !CUENTA.activa || (typeof AJUSTES !== 'undefined' && AJUSTES.sinFeedback)) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TIPOS = [['idea', 'IDEA'], ['fallo', 'FALLO'], ['opinion', 'OPINIÓN']];
  let tipo = 'opinion', enviando = false, estrellas = 0, resp = {};   // estrellas: la nota de 1 a 5 (obligatoria en «OPINIÓN»); resp: lo contestado con botones (lo escrito se lee de los campos)
  const R = FEEDBACK_REGLAS;
  let persona = R.trasRespuesta(null, null);   // lo que se sabe de quien escribe: { beta, solicitud, enviadosHoy, topeDia }; lo pone al día cada respuesta del servidor
  const esBeta = () => persona.beta || persona.solicitud === 'aceptada' || !!(CUENTA.roles && CUENTA.roles.tiene('beta'));
  const OPCIONES = ['Me gusta', 'Me da igual', 'No me gusta'];
  const BASE = [{ id: 'gusta', texto: '¿Qué es lo que más te gusta?' }, { id: 'molesta', texto: '¿Qué es lo que más te molesta?' }];
  const ultima = () => (typeof NEWS !== 'undefined' && NEWS && NEWS.length ? NEWS[0] : null);
  // primero lo que cambió, luego las del juego y al final las de core
  function preguntas() {
    const n = ultima(), cambio = n ? [{ id: 'cambio-' + String(n.v).replace(/[^a-z0-9._-]/gi, '').toLowerCase(), texto: '¿Qué te parece lo nuevo de la versión {v}?', opciones: OPCIONES, cambio: n }] : [];
    const propias = typeof AJUSTES !== 'undefined' && Array.isArray(AJUSTES.feedbackPreguntas) ? AJUSTES.feedbackPreguntas : [];
    return cambio.concat(propias, BASE).filter(q => q && /^[a-z0-9._-]{1,40}$/.test(q.id)).slice(0, 6);
  }
  const titulo = q => tr(q.texto, { v: q.cambio ? q.cambio.v : '' });
  const cambioHtml = n => (typeof newsHtml === 'function' ? newsHtml([n]) : '');

  const css = document.createElement('style');
  css.textContent = `
  #fb-pestana { position: fixed; left: 0; bottom: 30%; z-index: 40; width: 30px; height: 46px; padding: 0; cursor: pointer; border: 3px solid #20102c; border-left: 0; border-radius: 0 12px 12px 0;
    background: rgba(62, 35, 99, .88); color: #fff6ea; opacity: .72; display: flex; align-items: center; justify-content: center; }
  #fb-pestana:hover, #fb-pestana:focus-visible { opacity: 1; }
  #fb-pestana svg { width: 20px; height: 20px; display: block; }
  #fb-pestana[data-borde=der] { border-left: 3px solid #20102c; border-right: 0; border-radius: 12px 0 0 12px; }
  #fb-pestana[data-borde=arriba], #fb-pestana[data-borde=abajo] { width: 46px; height: 30px; border: 3px solid #20102c; }
  #fb-pestana[data-borde=arriba] { border-top: 0; border-radius: 0 0 12px 12px; } #fb-pestana[data-borde=abajo] { border-bottom: 0; border-radius: 12px 12px 0 0; }
  #fb-fondo { position: fixed; inset: 0; z-index: 90; background: rgba(12, 6, 20, .82); display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; touch-action: auto; user-select: text; -webkit-user-select: text; }
  #fb-fondo[hidden] { display: none; }
  #fb-caja { position: relative; width: 100%; max-width: 420px; max-height: 100%; overflow-y: auto; box-sizing: border-box; padding: 16px 16px 12px; text-align: left; color: #fff6ea; font-family: "Baloo 2", "Trebuchet MS", system-ui, sans-serif;
    border: 4px solid #20102c; border-radius: 20px; background: linear-gradient(170deg, #3e2363 0%, #26143c 45%, #150b21 100%); box-shadow: 0 6px 0 #20102c; }
  #fb-caja h3 { font-family: "Luckiest Guy", "Arial Black", Impact, sans-serif; font-weight: 400; font-size: 26px; color: #ffcb3d; margin: 0 38px 6px 0; text-shadow: 2px 2px 0 #20102c; }
  #fb-caja p, #fb-caja label, #fb-caja small { font-size: 14px; font-weight: 700; line-height: 1.35; }
  #fb-caja small { display: block; margin-top: 8px; font-size: 12px; font-weight: 600; color: #cdb9ea; }
  #fb-caja small a { color: #cdb9ea; }
  #fb-x { position: absolute; top: 10px; right: 10px; width: 34px; height: 34px; border-radius: 10px; border: 3px solid #20102c; background: #26143c; color: #fff6ea; font-size: 16px; cursor: pointer; }
  #fb-tipos { display: flex; gap: 6px; margin: 8px 0; }
  #fb-tipos button { flex: 1; cursor: pointer; font: 800 13px "Baloo 2", system-ui, sans-serif; padding: 7px 4px; border-radius: 10px; border: 3px solid #20102c; background: #26143c; color: #cdb9ea; }
  #fb-tipos button[aria-pressed="true"] { background: linear-gradient(to bottom, #ffb347, #ff7a1a); color: #fff6ea; }
  #fb-preguntas { margin: 6px 0 8px; } #fb-preguntas[hidden] { display: none; }
  .fb-p { margin: 8px 0; } .fb-p label { display: block; margin-bottom: 4px; }
  .fb-p input[type=text] { width: 100%; box-sizing: border-box; font: 600 15px "Baloo 2", system-ui, sans-serif; padding: 7px 10px; border-radius: 10px; border: 3px solid #20102c; background: #fff6ea; color: #26143c; }
  .fb-estrellas { display: flex; gap: 2px; } .fb-estrellas button { background: none; border: 0; padding: 2px; cursor: pointer; line-height: 0; }
  .fb-estrellas svg { width: 34px; height: 34px; } .fb-estrellas path { fill: #26143c; stroke: #20102c; stroke-width: 2.4; stroke-linejoin: round; } .fb-estrellas button[data-on] path { fill: #ffcb3d; }
  .fb-ops { display: flex; gap: 6px; flex-wrap: wrap; }
  .fb-ops button, .fb-nov { cursor: pointer; font: 800 13px "Baloo 2", system-ui, sans-serif; padding: 6px 10px; border-radius: 10px; border: 3px solid #20102c; background: #26143c; color: #cdb9ea; }
  .fb-ops button[aria-pressed="true"] { background: linear-gradient(to bottom, #ffb347, #ff7a1a); color: #fff6ea; }
  .fb-nov { margin-top: 6px; color: #fff6ea; } #fb-novedades { margin-top: 6px; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,.07); font-size: 13px; max-height: 160px; overflow-y: auto; }
  #fb-novedades h4 { margin: 6px 0 2px; font-size: 13px; color: #ffcb3d; } #fb-novedades ul { margin: 2px 0 4px 16px; padding: 0; }
  #fb-texto { width: 100%; box-sizing: border-box; min-height: 110px; resize: vertical; font: 600 15px "Baloo 2", system-ui, sans-serif; padding: 9px 10px; border-radius: 10px; border: 3px solid #20102c; background: #fff6ea; color: #20102c; }
  #fb-contacto { display: flex; gap: 8px; align-items: flex-start; margin-top: 10px; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,.07); }
  #fb-contacto input { width: 20px; height: 20px; margin: 2px 0 0; flex: none; accent-color: #ff7a1a; }
  #fb-contacto button { margin-top: 6px; cursor: pointer; font: 800 13px "Baloo 2", system-ui, sans-serif; padding: 6px 12px; border-radius: 10px; border: 3px solid #20102c; background: #26143c; color: #fff6ea; }
  #fb-enviar { margin-top: 12px; width: 100%; cursor: pointer; font-family: "Luckiest Guy", "Arial Black", Impact, sans-serif; font-size: 22px; padding: 10px 0 6px; border-radius: 14px; border: 3px solid #20102c; background: linear-gradient(to bottom, #ffb347, #ff7a1a); color: #fff6ea; box-shadow: 0 3px 0 #20102c; text-shadow: 2px 2px 0 #20102c; }
  #fb-enviar:disabled { opacity: .55; cursor: default; }
  #fb-ver { position: fixed; left: 0; z-index: 39; width: 30px; display: flex; justify-content: center; pointer-events: none; font: 700 10px/1 system-ui, sans-serif; color: rgba(255, 246, 234, .5); text-shadow: 0 1px 2px #20102c, 0 0 3px #20102c; }
  #fb-ver[hidden] { display: none; }
  #fb-ver span { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; }
  #fb-cuenta { margin-top: 3px; text-align: right; min-height: 1em; }
  #fb-beta { margin-top: 10px; padding: 8px 10px; border-radius: 10px; background: rgba(255,203,61,.1); font-size: 13px; font-weight: 700; line-height: 1.35; } #fb-beta:empty { display: none; }
  #fb-beta button { display: block; margin-top: 6px; cursor: pointer; font: 800 13px "Baloo 2", system-ui, sans-serif; padding: 6px 12px; border-radius: 10px; border: 3px solid #20102c; background: linear-gradient(to bottom, #ffdf6b, #ffcb3d); color: #20102c; }
  #fb-aviso { margin-top: 8px; font-size: 13px; font-weight: 800; color: #ffb347; min-height: 1em; }`;
  document.head.appendChild(css);

  const pestana = document.createElement('button');
  pestana.id = 'fb-pestana'; pestana.type = 'button'; pestana.hidden = true;
  pestana.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H11l-5 4v-4H4z" fill="#ffcb3d" stroke="#20102c" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  // la versión, sombreada, bajo la pestaña (y completa en el cuadro): la release «0.9.133»; la alfa «b12» (build) con su hash. Es la misma que se manda con el comentario.
  const partes = String(NUCLEO.version || '0').split('-a'), alfaB = partes[1] ? partes[1].split('.') : null;
  const verCorta = alfaB ? 'ALFA b' + alfaB[0] : partes[0];
  const verLarga = () => tr('versión') + ' ' + partes[0] + (alfaB ? ' · ' + tr('copia de pruebas') + ' (alfa) · build ' + alfaB[0] + ' · ' + (alfaB[1] || '') : '');
  const ver = document.createElement('div'); ver.id = 'fb-ver'; ver.hidden = true; ver.innerHTML = '<span></span>'; ver.firstChild.textContent = verCorta;
  const fondo = document.createElement('div');
  fondo.id = 'fb-fondo'; fondo.hidden = true;
  fondo.innerHTML = '<div id="fb-caja" role="dialog" aria-modal="true" aria-labelledby="fb-titulo"><button type="button" id="fb-x" aria-label="X">✕</button><div id="fb-cuerpo"></div></div>';
  let verCabe = true;   // la versión va bajo la pestaña solo en los lados
  const mostrar = () => { pestana.hidden = !!(typeof enPartida === 'function' && enPartida()); ver.hidden = pestana.hidden || !verCabe; };
  const ponerEtiqueta = () => { const t = tr('Enviar comentarios'); pestana.title = t + ' · ' + verLarga(); pestana.setAttribute('aria-label', t); };
  // la pestaña se arrastra a cualquier borde (FLOTANTES, ADR 217); de serie, donde siempre: borde izquierdo, su borde de abajo al 70 %
  const conVersion = (borde, r) => { verCabe = borde === 'izq' || borde === 'der'; Object.assign(ver.style, { left: r.x + 'px', top: (r.y + r.alto + 2) + 'px', bottom: 'auto' }); mostrar(); };
  function iniciar() {
    document.body.append(pestana, ver, fondo); ponerEtiqueta(); mostrar();
    const sitio = FLOTANTES.movible(pestana, { id: 'comentarios', borde: 'izq', a: 0.7, d: -23, hueco: 0, fuera: ETIQUETA_PROTOTIPO.fuera, junto: ver, alColocar: conVersion });
    window.addEventListener('resize', sitio.coloca); setInterval(() => { mostrar(); sitio.coloca(); }, 1500);   // el marco del juego puede haberse movido
  }
  const cerrar = () => { fondo.hidden = true; };
  fondo.addEventListener('click', e => { if (e.target === fondo || e.target.id === 'fb-x') cerrar(); });
  // las teclas escritas aquí no son del juego (atajos, pausa…): no salen de la ventana
  for (const ev of ['keydown', 'keyup', 'keypress']) fondo.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') cerrar(); });
  const conEmail = () => !CUENTA.invitado && !!CUENTA.email;

  function leerEscritas() { for (const q of preguntas()) { const i = document.getElementById('fb-q-' + q.id); if (i) resp[q.id] = i.value; } }
  function preguntasHtml() {
    const estrella = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z"/></svg>';
    return `<div id="fb-preguntas"${tipo === 'opinion' ? '' : ' hidden'}><div class="fb-p"><label>${esc(tr('¿Qué nota le das al juego?'))}</label><div class="fb-estrellas" role="group" aria-label="${esc(tr('Nota de 1 a 5 estrellas'))}">`
      + [1, 2, 3, 4, 5].map(n => `<button type="button" data-e="${n}"${n <= estrellas ? ' data-on' : ''} aria-label="${n}" aria-pressed="${n === estrellas}">${estrella}</button>`).join('') + '</div></div>' + preguntas().map(q => {
      const campo = q.opciones ? `<div class="fb-ops">${q.opciones.map((o, i) => `<button type="button" data-q="${q.id}" data-o="${i}" aria-pressed="${resp[q.id] === o}">${esc(tr(o))}</button>`).join('')}</div>`
        + (q.cambio ? `<button type="button" class="fb-nov" id="fb-ver-nov">${esc(tr('Ver qué ha cambiado'))}</button><div id="fb-novedades" hidden>${cambioHtml(q.cambio)}</div>` : '')
        : `<input type="text" id="fb-q-${q.id}" maxlength="300" aria-label="${esc(titulo(q))}">`;
      return `<div class="fb-p"><label>${esc(titulo(q))}</label>${campo}</div>`;
    }).join('') + '</div>';
  }
  // alfa y beta aceptaron que les escribamos al asumir el rol (ADR 251): la casilla sale marcada y quieta, y lo dice
  const porRol = () => R.contactoPorRol(conEmail(), ['alfa', 'beta'].filter(r => CUENTA.roles && CUENTA.roles.tiene(r)), persona.beta);
  const contactoHtml = () => `<input type="checkbox" id="fb-check"${porRol() ? ' checked disabled' : conEmail() ? '' : ' disabled'}><div><label for="fb-check">`
    + esc(porRol() ? tr('Como alfa o beta tester, aceptas que te escribamos por email sobre tus comentarios.') : tr('Podéis escribirme por email para preguntarme por este comentario, hablar del juego o pedirme opinión.')) + '</label>'
    + (conEmail() ? `<small style="margin-top:2px">${esc(tr('Usaremos {e}.', { e: CUENTA.email }))}</small>`
      : `<small style="margin-top:2px">${esc(tr('Para eso necesitamos tu email: entra con tu cuenta.'))}</small>${typeof pedirCuenta === 'function' ? `<button type="button" id="fb-entrar">${esc(tr('ENTRAR CON MI CUENTA'))}</button>` : ''}`) + '</div>';
  function pintar(aviso) {
    leerEscritas();
    const c = document.getElementById('fb-cuerpo'), texto = (document.getElementById('fb-texto') || {}).value || '', marcado = !!(document.getElementById('fb-check') || {}).checked;
    const base = location.pathname.replace(/games\/[^/]*\/.*$/, '').replace(/[^/]*$/, '');
    c.innerHTML = `<h3 id="fb-titulo">${esc(tr('TU OPINIÓN'))}</h3><p>${esc(tr('Cuéntanos una idea, un fallo o lo que te parezca. Lo leemos nosotros.'))}</p>`
      + `<div id="fb-tipos">${TIPOS.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${k === tipo}">${esc(tr(n))}</button>`).join('')}</div>`
      + preguntasHtml()
      + `<div class="fb-p"><label for="fb-texto">${esc(tr('Cuéntanos lo que quieras'))}</label><textarea id="fb-texto" maxlength="${R.topes(esBeta()).texto}" placeholder="${esc(tr('Escribe aquí'))}"></textarea><small id="fb-cuenta"></small></div>`
      + `<div id="fb-contacto">${contactoHtml()}</div>`
      + `<div id="fb-beta">${betaHtml()}</div><button type="button" id="fb-enviar">${esc(tr('ENVIAR'))}</button><div id="fb-aviso" role="status">${esc(aviso || '')}</div>`
      + `<small style="opacity:.7">${esc(verLarga())}</small>`
      + `<small>${porRol() ? '' : esc(tr('Tu email solo lo usamos si marcas la casilla.'))} <a href="${base}privacidad/?idioma=${typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es'}" target="_blank" rel="noopener">${esc(tr('Privacidad'))}</a></small>`;
    for (const q of preguntas()) { const i = document.getElementById('fb-q-' + q.id); if (i && resp[q.id]) i.value = resp[q.id]; }
    document.getElementById('fb-texto').value = texto.slice(0, R.topes(esBeta()).texto); if (marcado && conEmail()) document.getElementById('fb-check').checked = true;
    cuenta();
  }
  // bajo el texto: lo que queda cuando se acerca el tope y, a quien no tiene tope, el aviso suave de que se alarga
  function cuenta() {
    const t = document.getElementById('fb-texto'), c = document.getElementById('fb-cuenta'); if (!t || !c) return;
    const beta = esBeta(), largo = t.value.length;
    c.textContent = R.avisoLargo(beta, largo) ? tr('Cuanto más corto, antes lo leemos.') : !beta && R.quedan(beta, largo) <= 100 ? tr('Quedan {n} caracteres.', { n: R.quedan(beta, largo) }) : '';
  }
  // el recuadro de beta tester: quien lo es, lo sabe; quien lo ha pedido, que está pendiente; y el resto puede pedirlo
  const botonBeta = () => `<button type="button" id="fb-pedir-beta">${esc(tr('QUIERO SER BETA TESTER'))}</button><small>${esc(tr('Al serlo, aceptas que te escribamos por email sobre tus comentarios.'))}</small>`;
  function betaHtml() {
    if (esBeta()) return esc(tr('Eres beta tester: mandas comentarios sin tope. ¡Gracias!'));
    if (persona.solicitud === 'pendiente') return esc(tr('Tu solicitud de beta tester está pendiente: te avisaremos.'));
    return R.puedePedir(persona) ? esc(tr('¿Quieres mandarnos más? Los beta tester no tienen tope de comentarios.')) + botonBeta() : '';
  }
  let pidiendo = false;   // mientras se pide ser beta no se repinta el recuadro (se llevaría el botón por delante)
  // el recuadro y, con él, el tope del texto: saber que es beta cambia los dos
  const pintaBeta = () => {
    const b = document.getElementById('fb-beta'), t = document.getElementById('fb-texto'); if (!b || pidiendo) return;
    b.innerHTML = betaHtml(); if (t) { t.maxLength = R.topes(esBeta()).texto; cuenta(); }
    const k = document.getElementById('fb-contacto'); if (k && porRol()) k.innerHTML = contactoHtml();
  };
  // cómo va su solicitud (para no ofrecerla dos veces). Un invitado no tiene; un servidor anterior al SQL 127 no contesta y se queda como «sin pedir»
  async function miraSolicitud() {
    if (CUENTA.invitado) return;
    try { persona = R.trasRespuesta(persona, { solicitud: await CUENTA.rpc('mi_solicitud_beta', {}) }); pintaBeta(); }
    catch (e) { if (!/Could not find the function|PGRST202|HTTP 404/.test(String(e && e.message))) console.warn('feedback: no se sabe cómo va la solicitud de beta', e); }
  }
  async function pedirBeta(boton) {
    if (!conEmail()) { cerrar(); if (typeof pedirCuenta === 'function') window.pedirCuenta('Entra con tu cuenta para pedir ser beta tester.'); return; }
    const caja = boton.parentNode; boton.disabled = true; pidiendo = true;
    const fallo = txt => { let d = caja.querySelector('[data-fallo]'); if (!d) { caja.insertAdjacentHTML('beforeend', '<div data-fallo></div>'); d = caja.querySelector('[data-fallo]'); } d.textContent = txt; };
    try {
      const r = await CUENTA.rpc('pedir_beta', {});
      if (r && r.ok) { persona = R.trasRespuesta(persona, r); caja.textContent = r.beta ? tr('Eres beta tester: mandas comentarios sin tope. ¡Gracias!') : tr('¡Solicitud enviada! Te avisaremos cuando la miremos.'); pidiendo = false; return; }
      fallo(r && r.motivo === 'cuenta' ? tr('Para pedirlo necesitas una cuenta con el correo confirmado.') : tr('No se ha podido enviar. Prueba otra vez.'));
    } catch (e) { fallo(tr('No se ha podido enviar. Prueba otra vez.')); }
    boton.disabled = false; pidiendo = false;
  }
  function abrir() { resp = {}; estrellas = 0; pintar(''); fondo.hidden = false; miraSolicitud(); setTimeout(() => { const t = document.getElementById('fb-texto'); if (t) t.focus(); }, 50); }
  async function enviar() {
    if (enviando) return;
    const texto = document.getElementById('fb-texto').value.trim(), aviso = document.getElementById('fb-aviso');
    leerEscritas();
    const respuestas = {}, textos = {};   // solo cuentan si el jugador está en «OPINIÓN» (donde se ven las preguntas)
    if (tipo === 'opinion') respuestas.estrellas = String(estrellas || '');
    if (tipo === 'opinion') for (const q of preguntas()) { const v = String(resp[q.id] || '').trim(); if (v) { respuestas[q.id] = v.slice(0, 300); textos[q.id] = titulo(q) + ' ' + v; } }
    if (tipo === 'opinion' && !estrellas) { aviso.textContent = tr('Pon una nota de 1 a 5 estrellas.'); return; }
    if (!respuestas.estrellas) delete respuestas.estrellas; else textos.estrellas = tr('Nota') + ': ' + estrellas + '/5';
    const hay = Object.keys(respuestas).length;
    if (texto.length < 3 && !hay) { aviso.textContent = tr('Escribe algo primero.'); return; }
    enviando = true; document.getElementById('fb-enviar').disabled = true; aviso.textContent = '';
    const datos = { p_juego: AJUSTES.id, p_version: String(NUCLEO.version || ''), p_tipo: tipo, p_texto: texto.length < 3 ? '' : texto, p_contacto: !porRol() && !!document.getElementById('fb-check').checked && conEmail() };   // con el rol, el permiso lo pone el servidor (ADR 251)
    try {
      let r;
      try { r = await CUENTA.rpc('enviar_feedback_v2', Object.assign({ p_respuestas: hay ? respuestas : null }, datos)); }
      catch (e) {   // el servidor aún no tiene las preguntas: se manda como antes, con las respuestas dentro del texto
        if (!/Could not find the function|PGRST202|HTTP 404/.test(String(e && e.message))) throw e;
        r = await CUENTA.rpc('enviar_feedback', Object.assign(datos, { p_texto: (Object.values(textos).join('\n') + (datos.p_texto ? '\n' + datos.p_texto : '')).slice(0, 1000) }));
      }
      persona = R.trasRespuesta(persona, r);
      if (r && r.ok) {
        // al dejar el tercero del día se ofrece ser beta tester: claramente es alguien activo
        const oferta = R.ofreceBeta(persona) ? `<div id="fb-beta">${esc(tr('Ya van {n} comentarios hoy: se nota que te importa. ¿Quieres ser beta tester? Los beta tester mandan comentarios sin tope.', { n: persona.enviadosHoy }))}${botonBeta()}</div>` : '';
        document.getElementById('fb-cuerpo').innerHTML = `<h3 id="fb-titulo">${esc(tr('¡GRACIAS!'))}</h3><p>${esc(tr('Lo hemos recibido. Lo leeremos con cariño.'))}</p>${oferta}<button type="button" id="fb-enviar" data-ok>${esc(tr('CERRAR'))}</button>`;
      } else { pintaBeta(); aviso.textContent = r && r.motivo === 'tope' ? tr('Hoy has mandado muchos comentarios. Vuelve mañana.') : tr('No se ha podido enviar. Prueba otra vez.'); document.getElementById('fb-enviar').disabled = false; }
    } catch (e) { aviso.textContent = tr('No se ha podido enviar. Prueba otra vez.'); const b = document.getElementById('fb-enviar'); if (b) b.disabled = false; }
    enviando = false;
  }
  fondo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { tipo = b.dataset.t; fondo.querySelectorAll('#fb-tipos button').forEach(x => x.setAttribute('aria-pressed', x === b)); const pq = document.getElementById('fb-preguntas'); if (pq) pq.hidden = tipo !== 'opinion'; }
    else if (b.dataset.e) { estrellas = estrellas === +b.dataset.e ? 0 : +b.dataset.e; b.parentNode.querySelectorAll('button').forEach(x => { const on = +x.dataset.e <= estrellas; x.toggleAttribute('data-on', on); x.setAttribute('aria-pressed', +x.dataset.e === estrellas); }); }
    else if (b.dataset.q) { const q = preguntas().find(x => x.id === b.dataset.q), o = q && q.opciones[+b.dataset.o]; if (o) { resp[q.id] = resp[q.id] === o ? '' : o; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', resp[q.id] === q.opciones[+x.dataset.o])); } }
    else if (b.id === 'fb-ver-nov') { const n = document.getElementById('fb-novedades'); n.hidden = !n.hidden; }
    else if (b.id === 'fb-enviar') { if (b.hasAttribute('data-ok')) cerrar(); else enviar(); }
    else if (b.id === 'fb-pedir-beta') pedirBeta(b);
    else if (b.id === 'fb-entrar') { cerrar(); window.pedirCuenta('Entra con tu cuenta para que podamos escribirte si hace falta.'); }
  });
  fondo.addEventListener('input', e => { if (e.target.id === 'fb-texto') cuenta(); });
  pestana.onclick = abrir;
  if (document.body) iniciar(); else window.addEventListener('DOMContentLoaded', iniciar);
})();

;
// Fans Of · RENDIMIENTO: contador de fps en pantalla y envío anónimo de cómo va el juego (fps medio, caídas, aparato) al servidor.
// Un juego lo activa con RENDIMIENTO.activar() al empezar la partida y RENDIMIENTO.parar() al acabar o salir (ahí se manda el resumen).
// Datos solo técnicos y sin cuenta: nada de nombre, email ni identificador. Servidor: enviar_rendimiento (servidor/38-rendimiento.sql).
// Cada resumen dice si iba con «Ahorro de batería» (extra.ahorro, ADR 218). Sin la cuenta de core (CUENTA.activa) o sin que el servidor tenga la función, no se manda nada y el juego sigue igual.
'use strict';
const RENDIMIENTO = (() => {
  const CUBOS = [8, 12, 16.7, 20, 25, 33, 50, 100];   // ms por fotograma: 120, 83, 60, 50, 40, 30, 20 y 10 fps
  const MIN_SEG = 8;                                   // una sesión más corta no vale
  let raf = 0, ult = 0, ses = null, el = null, mostrar = false, vent = { t: 0, n: 0 }, fps = 0;
  const ahorro = () => (typeof AHORRO !== 'undefined' && AHORRO.activo() ? 1 : 0);   // el modo con el que empieza cada resumen (ADR 218)
  const nueva = () => ({ t0: performance.now(), frames: 0, suma: 0, peor: 0, hist: new Array(CUBOS.length + 1).fill(0), extra: {}, ahorro: ahorro() });
  function tick(ahora) {
    raf = requestAnimationFrame(tick);
    const dt = ahora - ult; ult = ahora;
    if (!ses || dt <= 0 || dt > 1000 || document.hidden) return;   // pausas y pestañas ocultas no cuentan
    ses.frames++; ses.suma += dt; if (dt > ses.peor) ses.peor = dt;
    let i = 0; while (i < CUBOS.length && dt > CUBOS[i]) i++; ses.hist[i]++;
    vent.t += dt; vent.n++;
    if (vent.t >= 500) { fps = Math.round(vent.n * 1000 / vent.t); vent.t = 0; vent.n = 0; pinta(); }
  }
  function pinta() {
    if (!mostrar) { if (el) el.style.display = 'none'; return; }
    if (!el) {   // no recibe toques; FLOTANTES lo pone en su sitio y el panel DEV lo manda a otro borde (ADR 217)
      el = document.createElement('div'); el.id = 'rend-fps'; el.style.cssText = 'position:fixed;left:50%;bottom:3px;transform:translateX(-50%);z-index:99999;font:800 12px "Baloo 2",monospace;padding:1px 7px;border-radius:8px;background:rgba(10,8,28,.7);pointer-events:none';
      document.body.appendChild(el); FLOTANTES.movible(el, { id: 'fps', borde: 'abajo', a: 0.5, hueco: 3, arrastre: false });
    }
    el.style.display = ''; el.textContent = fps + ' fps'; el.style.color = fps >= 50 ? '#7dff9b' : fps >= 30 ? '#ffd93d' : '#ff6b6b';
  }
  function resumen() {
    if (!ses || ses.frames < 60 || (performance.now() - ses.t0) / 1000 < MIN_SEG) return null;
    // el 1 % peor: el fotograma por debajo del cual está el 99 % (cota superior del cubo)
    let acum = 0, i = 0; const corte = ses.frames * 0.99; while (i < ses.hist.length - 1 && acum + ses.hist[i] < corte) { acum += ses.hist[i]; i++; }
    const ms = i < CUBOS.length ? CUBOS[i] : Math.max(100, ses.peor), r2 = x => Math.round(x * 100) / 100;
    return {
      juego: (typeof AJUSTES !== 'undefined' && AJUSTES.id) || 'desconocido', version: String(NUCLEO.version || '').slice(0, 24), alfa: !!NUCLEO.alfa,
      plataforma: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc',
      ancho: innerWidth, alto: innerHeight, dpr: r2(devicePixelRatio || 1), nucleos: navigator.hardwareConcurrency || null, memoria: navigator.deviceMemory || null,
      fps_medio: r2(ses.frames * 1000 / ses.suma), fps_p1: r2(1000 / ms), fps_min: r2(1000 / ses.peor), frames: ses.frames, segundos: Math.round(ses.suma / 1000), hist: ses.hist, extra: Object.assign({}, ses.extra, { ahorro: ses.ahorro }, window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() ? { app: 1 } : {})   // app: viene de la app de Android
    };
  }
  async function manda(r) {
    if (!r || typeof CUENTA === 'undefined' || !CUENTA.activa || (typeof DATOS !== 'undefined' && !DATOS.activo())) return;   // el jugador puede apagarlo en Opciones (datos-partida.js)
    try { await CUENTA.rpc('enviar_rendimiento', { p_datos: r }); } catch (e) { /* sin la función en el servidor: no pasa nada */ }
  }
  function activar(op) {
    mostrar = !op || op.mostrar !== false; ses = nueva(); vent = { t: 0, n: 0 };
    if (!raf) { ult = performance.now(); raf = requestAnimationFrame(tick); }
    pinta();
  }
  function parar() {
    const r = resumen(); ses = null; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (el) el.style.display = 'none';
    manda(r);
  }
  // datos del juego que ayudan a leer los fps (el máximo que alcanza cada uno): RENDIMIENTO.dato('enemigos', 120)
  function dato(clave, valor) { if (ses && typeof valor === 'number' && isFinite(valor) && (ses.extra[clave] == null || valor > ses.extra[clave])) ses.extra[clave] = Math.round(valor); }
  if (typeof hook === 'function') hook('ahorro', () => { if (ses) { const r = resumen(); ses = nueva(); manda(r); } });   // con «Ahorro de batería» (ADR 218) cada resumen va entero de un modo: al cambiarlo se manda el de antes
  document.addEventListener('visibilitychange', () => { if (document.hidden && ses) { manda(resumen()); ses = nueva(); } });   // al cerrar o cambiar de pestaña se manda lo que haya
  return { activar, parar, dato, contador: v => { mostrar = !!v; pinta(); }, get fps() { return fps; } };
})();

;
// Fans Of · PRESENCIA: un pulso ANÓNIMO cada minuto mientras alguien juega, para contar cuánta gente hay conectada, cuánta jugó cada día y cuánta vuelve (/gestion → Métricas).
// Manda { juego, versión, plataforma, alfa } y nada más: ni nombre, ni email, ni id de cuenta. El servidor lo guarda con una huella que cambia cada día y solo deja totales (servidor/111-presencia.sql, ADR 040).
// Solo manda si TODO esto es cierto: el grifo `presencia` está abierto (primero en la alfa), el jugador no ha apagado «Datos de partida anónimos» (DATOS.activo()), hay cuenta (CUENTA.activa),
// la pestaña se ve, el juego dice quién es (AJUSTES.id) y el navegador no es automático (navigator.webdriver: los tests y bots no cuentan como jugadores). Arranca sola al cargar el juego: un juego nuevo no tiene que hacer nada. Si el servidor falla, espera 5 minutos y sigue sin molestar.
// PRESENCIA.crear(deps) es la lógica sin DOM ni red (para los tests); el final de este archivo la conecta con la página.
'use strict';
const PRESENCIA = (() => {
  const CADA = 60000, PRIMERO = 5000, CALLADO = 300000;
  function crear(d) {   // d: { ahora(), visible(), automatizado(), permitido(), datos() → { juego, version, plataforma, alfa } | null, rpc(nombre, args) }
    let ultimo = 0, callado = 0;
    async function pulso() {
      const ahora = d.ahora();
      if (!d.visible() || d.automatizado() || ahora < callado || ahora - ultimo < CADA - 1000 || !d.permitido()) return false;
      const x = d.datos(); if (!x || !x.juego) return false;
      ultimo = ahora;
      try { await d.rpc('enviar_presencia', { p_juego: x.juego, p_version: x.version, p_plataforma: x.plataforma, p_alfa: x.alfa }); return true; }
      catch (e) { callado = ahora + CALLADO; return false; }   // sin la función en el servidor o sin red: se calla un rato, el juego no se entera
    }
    return { pulso };
  }
  return { crear, CADA, PRIMERO };
})();

if (typeof document !== 'undefined' && typeof NUCLEO !== 'undefined') {
  (() => {
    const p = PRESENCIA.crear({
      ahora: () => Date.now(),
      visible: () => !document.hidden,
      automatizado: () => !!navigator.webdriver,
      permitido: () => typeof CUENTA !== 'undefined' && CUENTA.activa && (typeof DATOS === 'undefined' || DATOS.activo()) && NUCLEO.grifo('presencia', 'Pulso anónimo cada minuto para contar conectados, jugadores por día y retención', false),
      datos: () => ({ juego: typeof AJUSTES !== 'undefined' ? AJUSTES.id : '', version: String(NUCLEO.version || '').slice(0, 24), alfa: !!NUCLEO.alfa, plataforma: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc' }),
      rpc: (n, a) => CUENTA.rpc(n, a),
    });
    setTimeout(p.pulso, PRESENCIA.PRIMERO); setInterval(p.pulso, PRESENCIA.CADA);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) p.pulso(); });
  })();
}
if (typeof module !== 'undefined') module.exports = PRESENCIA;

;
// Fans Of · VISITAS: suma 1 al contador del día de la portada o del juego que se abre en la web, con el sitio del que se viene (/gestion → Métricas; ADR 447).
// Manda { página, origen de una lista cerrada, alfa } y nada más: sin cookies, sin guardar nada en el aparato, sin cuenta ni sesión (no crea invitados) y sin la dirección de la que se viene.
// El origen sale de ?de=<sitio> en el enlace (los que publicamos: ?de=reddit, ?de=itch…) o, sin él, de la página anterior, que se mira aquí y no se envía.
// Las otras páginas de la web suman a «portada» solo si se entra por ellas desde fuera (ADR 503).
// Calla con «Datos de partida anónimos» apagado, en un navegador automático, en localhost (pruebas y app de Android), al recargar o volver atrás, al volver de entrar
// con Google y, fuera de la alfa, con las cuentas del equipo (rol alfa o admin). Se carga y cuenta sola: un juego nuevo no tiene que hacer nada.
// VISITAS.origen(d) y VISITAS.toca(d) son las reglas, sin página ni red (para los tests); el final de este archivo las conecta con la página.
'use strict';
const VISITAS = (() => {
  const SITIOS = Object.freeze(['reddit', 'itch', 'discord']);
  const PAGINAS = [   // la página anterior → el sitio; la primera que encaja. Las apps de Android llegan como android-app://<su paquete>/
    ['reddit', /(^|\.)(reddit\.com|redd\.it)$|^com\.reddit\.frontpage$/], ['itch', /(^|\.)(itch\.io|itch\.zone)$/], ['discord', /(^|\.)(discord\.com|discordapp\.com|discord\.gg)$|^com\.discord$/],
    ['buscador', /^(www\.)?(google\.[a-z]{2,3}(\.[a-z]{2})?|bing\.com|duckduckgo\.com|ecosia\.org|qwant\.com|startpage\.com)$|^(search|[a-z]{2}\.search)\.(yahoo|brave)\.com$|(^|\.)yandex\.[a-z]{2,3}$|^com\.google\.android\.googlequicksearchbox$/],
  ];
  const direccion = t => { try { return new URL(t); } catch (e) { return null; /* sin página anterior o ilegible */ } };
  // d: { de: lo de ?de=, anterior: document.referrer, aqui: la dirección de esta página, raiz: la de la portada }  →  el origen, o null si se vuelve de entrar con Google
  function origen({ de, anterior, aqui, raiz }) {
    if (SITIOS.includes(de)) return de;
    const antes = direccion(anterior);
    if (!antes) return 'directo';
    if (antes.host === new URL(aqui).host && antes.href.startsWith(raiz + 'demos/')) return 'otro';   // una dirección vieja que reenvió 404.js: de dónde venía ya no se sabe
    if (antes.host === new URL(aqui).host) return [raiz, raiz + 'index.html'].includes(antes.origin + antes.pathname) ? 'portada' : 'web';
    if (antes.host === 'accounts.google.com') return null;
    const sitio = PAGINAS.find(([, patron]) => patron.test(antes.host));
    return sitio ? sitio[0] : 'otro';
  }
  // ¿se cuenta esta carga? d: { local, automatizado, permitido, alfa, equipo, carga: 'navigate' | 'reload' | 'back_forward' }
  const toca = d => !d.local && !d.automatizado && d.permitido && (d.alfa || !d.equipo) && !['reload', 'back_forward'].includes(d.carga);
  // las demás páginas de la web (/juegos/, /archivo/…) solo cuentan, como portada, si se entra por ellas desde fuera: ir de la portada a otra página es la misma visita
  const entrada = ({ juego, portada, origen: o }) => !!juego || portada || !['portada', 'web'].includes(o);
  return Object.freeze({ SITIOS, origen, toca, entrada });
})();

if (typeof document !== 'undefined' && typeof NUCLEO !== 'undefined') {
  (() => {
    const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/rpc/enviar_visita', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
    const raiz = new URL('../', new URL(NUCLEO.core, document.baseURI)).href;
    const juego = (location.pathname.match(/\/games\/([a-z0-9-]+)\//) || [])[1];
    // la portada no carga datos-partida.js: se mira la misma elección guardada
    const permitido = () => { if (typeof DATOS !== 'undefined') return DATOS.activo(); try { return localStorage.getItem('fansof-datos') !== 'no'; } catch (e) { return true; } };
    const tipoDeCarga = () => { const n = performance.getEntriesByType('navigation')[0]; return n ? n.type : 'navigate'; };
    // los roles recordados caducan: a quien ha entrado con su cuenta se le preguntan ahora (un invitado no tiene; sin red vale lo recordado)
    const equipo = async () => {
      if (typeof CUENTA === 'undefined' || !CUENTA.usuario || CUENTA.invitado) return false;
      await CUENTA.roles.refrescar(['alfa', 'admin']);
      return ['alfa', 'admin'].some(r => CUENTA.roles.tiene(r));
    };
    setTimeout(async () => {
      const alfa = !!NUCLEO.alfa;
      if (!VISITAS.toca({ local: ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname), automatizado: !!navigator.webdriver, permitido: permitido(), alfa, equipo: !alfa && await equipo(), carga: tipoDeCarga() })) return;
      const origen = VISITAS.origen({ de: new URLSearchParams(location.search).get('de'), anterior: document.referrer, aqui: location.href, raiz });
      const portada = [raiz, raiz + 'index.html'].includes(location.origin + location.pathname);
      if (!origen || !VISITAS.entrada({ juego, portada, origen })) return;
      RED_TOPE.pideTexto(SERVIDOR, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pagina: juego || 'portada', p_origen: origen, p_alfa: alfa }) })
        .then(({ r }) => { if (!r.ok) console.warn('VISITAS: el servidor no la ha contado (' + r.status + ')'); }, () => { /* sin red: una visita que no se cuenta; no se reintenta */ });
    }, 3000);   // con la página ya montada, para no competir con su carga
  })();
}
if (typeof module !== 'undefined') module.exports = VISITAS;

;
// Fans Of · ATRÁS: el botón atrás del móvil (o del navegador) le pregunta al juego qué hacer, en vez de sacarte de él (tarea 446, ADR 242).
// Solo hace algo si el juego se engancha con hook('atras', fn): fn decide (cerrar una ventana, abrir la pausa, volver una pantalla o
// preguntar si salir) y, si la persona quiere salir de verdad, el juego llama a ATRAS.sal(). Un juego que no se engancha sigue igual que antes.
// Con una ventana común de core abierta (la confirmación, la pregunta para adultos, los comentarios) atrás no hace nada: no se acepta nada por ti.
// En el navegador: tras un toque se pone una entrada de más en el historial (sin un toque, el navegador se la salta); atrás la gasta, se
// avisa al juego y se vuelve a poner. En la app de Android: se escucha el backButton de Capacitor en cuanto ha corrido todo el código (el juego ya
// está enganchado; con el load solo, no lo estaba y atrás no hacía nada hasta el primer toque: tarea 682), y salir cierra la app.
// El juego puede devolver en su hook un nombre corto de lo que hizo; ATRAS.alPulsar(fn) lo oye (lo usó el chivato del panel DEV en la app, tarea 682, quitado el 08-12-2026 al darlo por bueno).
// ATRAS.crear(d) es la lógica sin página (para los tests); el final de este archivo la conecta con la página.
'use strict';
const ATRAS = (() => {
  const MARCA = 'fansof-atras';
  // d: { hay() → ¿hay juego enganchado?, avisa() → se lo dice al juego, comun() → ¿ventana común de core abierta?, nativa() → ¿app de Android?,
  //      escuchaApp(fn) → backButton, ponEntrada(marca), largo() → entradas del historial, retrocede(n), cierraApp(), irA(url), raiz() → portada de la web }
  function crear(d) {
    let armado = false, saliendo = false;
    const oyentes = [];
    // qué pasó con este atrás: lo que diga el juego, o por qué no se le preguntó
    function resultado() {
      if (saliendo) return 'saliendo';
      if (d.comun()) return 'ventana de core';
      return d.avisa() || 'sin respuesta';
    }
    const pide = () => { const que = resultado(); for (const fn of oyentes) fn(que); };
    const alPulsar = fn => { oyentes.push(fn); };
    // armar: en la app, en cuanto carga; en el navegador, con un toque (sin él, el navegador se salta la entrada nueva al ir atrás)
    function arma() {
      if (armado || !d.hay()) return false;
      armado = true;
      if (d.nativa()) d.escuchaApp(pide);
      else d.ponEntrada(MARCA);
      return true;
    }
    // atrás en el navegador ya gastó nuestra entrada: se repone, para el siguiente atrás, y se le dice al juego
    function alVolver() {
      if (!armado || saliendo || d.nativa()) return false;
      d.ponEntrada(MARCA);
      pide();
      return true;
    }
    // salir del juego de verdad: la app se cierra; en el navegador, a la página de antes de entrar o, si no la hay, a la portada de la web
    function sal() {
      if (saliendo) return;
      saliendo = true;
      if (d.nativa()) { d.cierraApp(); return; }
      const pasos = armado ? 2 : 1;
      if (d.largo() > pasos) d.retrocede(pasos); else d.irA(d.raiz());
    }
    // la página vuelve de la caché del navegador (adelante tras salir): todo como al cargar, y el siguiente toque la arma de nuevo
    function vuelve() { saliendo = false; if (!d.nativa()) armado = false; }
    return { arma, alVolver, sal, vuelve, alPulsar, armado: () => armado };
  }
  // la portada de la web (o de la alfa) para una dirección de un juego: lo que va antes de /games/
  const raizDe = ruta => { const i = ruta.indexOf('/games/'); return i < 0 ? '/' : ruta.slice(0, i + 1); };
  return { crear, raizDe, MARCA };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  (() => {
    const app = () => { const C = window.Capacitor; return C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() ? C.Plugins && C.Plugins.App : null; };
    const a = ATRAS.crear({
      hay: () => typeof HOOKS !== 'undefined' && !!(HOOKS.atras && HOOKS.atras.length),
      avisa: () => fire('atras'),
      comun: () => !!document.querySelector('.screen.modal:not([hidden]), #fb-fondo:not([hidden])'),
      nativa: () => !!app(),
      escuchaApp: fn => app().addListener('backButton', fn),
      ponEntrada: marca => history.pushState({ [marca]: true }, ''),
      largo: () => history.length,
      retrocede: n => history.go(-n),
      cierraApp: () => app().exitApp(),
      irA: url => location.assign(url),
      raiz: () => ATRAS.raizDe(location.pathname),
    });
    // pointerup y keydown cuentan como gesto también con el dedo (pointerdown solo con ratón)
    for (const ev of ['pointerup', 'keydown']) window.addEventListener(ev, a.arma, true);
    // en la app, en cuanto ha corrido todo el código (el juego ya está enganchado); sin la puerta de carga, al load
    const armaEnApp = () => { if (app()) a.arma(); };
    if (typeof PUERTA_CARGA !== 'undefined') PUERTA_CARGA.alCodigo(armaEnApp); else window.addEventListener('load', armaEnApp);
    window.addEventListener('popstate', a.alVolver);
    window.addEventListener('pageshow', e => { if (e.persisted) a.vuelve(); });
    ATRAS.sal = a.sal;
    ATRAS.alPulsar = a.alPulsar;
  })();
}
if (typeof module !== 'undefined') module.exports = ATRAS;

;
// Fans Of · ACTUALIZAR: la versión nueva de Google Play sin salir del juego (tarea 729, docs/guia/core/actualizar.md, ADR 372).
// En la app de Android, al poco de abrir, pregunta a Google Play si hay versión nueva. Si la hay, Google enseña SU ventana («Actualizar / No, gracias»)
// y la baja mientras se juega (In-App Updates en modo flexible). Cuando está lista, avisa al juego con fire('actualizacion-lista'): el juego lo cuenta
// a su manera (en Pop, Lola) y llama a ACTUALIZAR.instalar(). «Luego»: el juego lo vuelve a contar la próxima vez que se abra la app.
// Un juego que no se engancha a 'actualizacion-lista' no pregunta nada (no tendría quién avisar de que está lista).
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): si la subida a Play la marcó con prioridad 4 o 5, no hay «Luego»: se lanza el hook 'actualizacion-obligatoria'
// y el juego pide ACTUALIZAR.actualizarYa(), que abre la actualización inmediata de Google (pantalla completa, instala y reinicia). Un juego sin ese hook
// sigue con el aviso normal. Si Google no responde (sin Play, sin red), nunca se obliga: se juega.
// Como mucho pregunta una vez cada DIAS_ENTRE días por la misma versión (no agobiar a quien dijo «No, gracias»).
// En la web no hace nada. Necesita el plugin nativo `Actualizar` (android-app, Actualizar.java); sin él (versiones viejas de la app), nada.
// Interruptor de seguridad: grifo «aviso-actualizar», abierto si no hay fila (se cierra desde /gestion → Config si algo falla, sin sacar versión).
// DIAGNÓSTICO (tarea 777): guarda lo último que pasó al mirar (qué respondió Google, o por qué no se le preguntó) y deja preguntar a mano; lo enseña
// el panel DEV (actualizar-dev.js). No manda nada a ningún servidor.
// ACTUALIZAR.crear(d) es la lógica sin página (para los tests); el final de este archivo la conecta con la app.
'use strict';
const ACTUALIZAR = (() => {
  const DIAS_ENTRE = 3;
  const PRIORIDAD_OBLIGAR = 4;   // de 0 a 5, la pone la subida a Play (herramientas/android/subir_play.py pone 5)
  const ESPERA_MS = 4000;   // tras abrir: que no se pise con la intro ni con la carga
  const DIA_MS = 24 * 60 * 60 * 1000;

  // ¿qué hacer con lo que dice Google Play? 'lista' (ya bajada), 'obligar' (versión importante), 'preguntar' o 'nada'. aviso = { version, en } de la última
  // vez que se preguntó. puedeObligar: algún juego sabe contar una versión importante; si no, se trata como una normal.
  function decide(info, aviso, ahora, puedeObligar) {
    if (!info) return 'nada';
    // importante: también si ya estaba bajada (se instala sin «Luego») o si se cerró la app a mitad de la inmediata (Google pide retomarla)
    const importante = puedeObligar && info.prioridad >= PRIORIDAD_OBLIGAR;
    if (importante && (info.descargada || info.enCurso || (info.hay && info.inmediata))) return 'obligar';
    if (info.descargada) return 'lista';
    if (!info.hay || !info.flexible) return 'nada';
    const reciente = aviso && aviso.version === info.version && ahora - aviso.en >= 0 && ahora - aviso.en < DIAS_ENTRE * DIA_MS;
    return reciente ? 'nada' : 'preguntar';
  }

  // d: { plugin(), abierto(), hayJuego(), hayObligar(), leeAviso(), guardaAviso(a), ahora(), avisaJuego(), avisaObligar() }
  // hayJuego / hayObligar: algún juego se ha enganchado a 'actualizacion-lista' / 'actualizacion-obligatoria'; avisaJuego / avisaObligar: se lo dice (true si lo cuenta)
  const mensaje = e => String((e && e.message) || e || '?');
  function crear(d) {
    let lista = false, contada = false, mirando = false, obligada = false, yaBajada = false;
    let ultimo = null;   // lo último que pasó al mirar, para el diagnóstico: { en, que, motivo?, info?, error? }
    // por qué no se le pregunta a Google ahora (null: sí se pregunta). 'mirando' y 'ya' no se apuntan: se queda lo último que respondió Google
    function porQueNo(p, obliga) {
      if (!p) return 'sin_plugin';
      if (!d.abierto()) return 'grifo_cerrado';
      if (!(d.hayJuego() || obliga)) return 'sin_juego';
      return mirando || lista || obligada ? 'ya' : null;
    }
    function marcaLista() {
      if (lista) return;
      lista = true;
      contada = !!d.avisaJuego();
    }
    async function mira() {
      const p = d.plugin();
      const obliga = !!d.hayObligar && d.hayObligar();
      const no = porQueNo(p, obliga);
      if (no) { if (no !== 'ya') ultimo = { en: d.ahora(), que: 'nada', motivo: no }; return 'nada'; }
      mirando = true;
      let info = null;
      try {
        info = await p.comprobar();
        let que = decide(info, d.leeAviso(), d.ahora(), obliga);
        if (que === 'obligar') { yaBajada = !!info.descargada; obligada = !!d.avisaObligar(); if (!obligada) que = 'nada'; }   // el juego no lo cuenta: se juega (nunca se bloquea sin avisar)
        else if (!d.hayJuego()) que = 'nada';
        ultimo = { en: d.ahora(), que, info };
        if (que === 'lista') marcaLista();
        if (que === 'preguntar') { d.guardaAviso({ version: info.version, en: d.ahora() }); await p.descargar(); }
        return que;
      } catch (e) {
        ultimo = { en: d.ahora(), que: 'fallo', info, error: mensaje(e) };   // con info: Google respondió, pero no pudo abrir su ventana
        return 'fallo';   // sin Google Play (instalada a mano) o sin red: se vuelve a mirar la próxima vez que se abra
      } finally { mirando = false; }
    }
    // la descarga falló o se canceló: se olvida que se preguntó, para volver a preguntar la próxima vez sin esperar 3 días
    function alEstado(ev) {
      const estado = ev && ev.estado;
      if (estado === 'descargada') marcaLista();
      if (estado === 'fallo' || estado === 'cancelada') d.guardaAviso(null);
    }
    // versión importante: Google abre su pantalla inmediata (o, si ya estaba bajada, se instala). Devuelve 'aceptada' (la app se reinicia sola),
    // 'cerrada' (el jugador cerró la pantalla de Google: el juego lo vuelve a pedir) o 'fallo' (Google no pudo: se suelta y se juega; se vuelve a mirar
    // al volver a la app). El plugin rechaza con su motivo (sin_play, no_hay, no_se_pudo): todos son «Google no pudo».
    async function actualizarYa() {
      const p = d.plugin();
      if (!p || !obligada) return 'fallo';
      if (yaBajada) { await p.instalar(); return 'aceptada'; }
      let r;
      try { r = await p.actualizarYa(); } catch (motivo) { r = { fallo: true, motivo }; }
      if (r && r.aceptada) return 'aceptada';
      if (r && r.fallo) { obligada = false; return 'fallo'; }
      return 'cerrada';
    }
    async function instalar() { const p = d.plugin(); if (!p || !lista) return false; await p.instalar(); return true; }
    // diagnóstico: preguntar a Google a mano, sin hacer nada con la respuesta ({ info } o { error })
    async function preguntar() {
      const p = d.plugin();
      if (!p) return { error: 'sin_plugin' };
      try { return { info: await p.comprobar() }; } catch (e) { return { error: mensaje(e) }; }
    }
    return { mira, alEstado, instalar, actualizarYa, preguntar, lista: () => lista, contada: () => contada, obligada: () => obligada, ultimo: () => ultimo };
  }
  // por qué no se conecta con el plugin nativo (diagnóstico, tarea 777): 'sin_capacitor', 'no_nativa', 'sin_comprobar' (Capacitor sin isPluginAvailable),
  // 'plugin_no_registrado' (la app no trae «Actualizar») o 'sin_registrar' (Capacitor sin registerPlugin); null si todo está bien. nombres: los plugins que la app dice tener
  function motivoSinPlugin(C) {
    if (!C) return { motivo: 'sin_capacitor', plugins: [] };
    const plugins = Array.isArray(C.PluginHeaders) ? C.PluginHeaders.map(h => h && h.name).filter(Boolean) : [];
    if (typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return { motivo: 'no_nativa', plugins };
    if (typeof C.isPluginAvailable !== 'function') return { motivo: 'sin_comprobar', plugins };
    if (!C.isPluginAvailable('Actualizar')) return { motivo: 'plugin_no_registrado', plugins };
    // la app no carga @capacitor/core: su puente da los plugins en Capacitor.Plugins y no siempre trae registerPlugin (como en pagos.js)
    if (typeof C.registerPlugin !== 'function' && !(C.Plugins && C.Plugins.Actualizar)) return { motivo: 'sin_registrar', plugins };
    return { motivo: null, plugins };
  }
  return { crear, decide, motivoSinPlugin, DIAS_ENTRE, ESPERA_MS, PRIORIDAD_OBLIGAR };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  (() => {
    const CLAVE = 'fansof-actualizar-aviso';
    let P = null;
    const plugin = () => {
      if (P !== null) return P;
      const C = window.Capacitor;
      P = ACTUALIZAR.motivoSinPlugin(C).motivo ? false : typeof C.registerPlugin === 'function' ? C.registerPlugin('Actualizar') : C.Plugins.Actualizar;
      return P;
    };
    ACTUALIZAR.sinPlugin = ACTUALIZAR.motivoSinPlugin(window.Capacitor);   // para el diagnóstico del panel DEV: por qué no hay plugin (o null)
    if (ACTUALIZAR.sinPlugin.motivo) return;   // en la web y en las versiones de la app sin el plugin: nada (el diagnóstico dice por qué: ACTUALIZAR.sinPlugin)
    try { armar(); } catch (e) { ACTUALIZAR.errorInicio = String((e && e.message) || e); }   // si algo falla al conectar (también registerPlugin), el diagnóstico lo enseña
    function armar() {
    const hayHook = n => typeof HOOKS !== 'undefined' && !!(HOOKS[n] && HOOKS[n].length);
    const abierto = () => NUCLEO.grifo('aviso-actualizar', 'Avisar en la app de Android de la versión nueva de Google Play; cerrado, no se pregunta', true);   // grifo de emergencia (ADR 396); abierto sin fila
    const a = ACTUALIZAR.crear({
      plugin,
      hayJuego: () => hayHook('actualizacion-lista'),
      abierto,
      leeAviso: () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
      guardaAviso: v => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { /* sin guardar: preguntará otra vez al abrir */ } },
      ahora: () => Date.now(),
      hayObligar: () => hayHook('actualizacion-obligatoria'),
      avisaObligar: () => fire('actualizacion-obligatoria') !== '',
      avisaJuego: () => fire('actualizacion-lista') !== '',   // el juego que lo cuenta devuelve un texto (cualquiera) desde su hook
    });
    plugin().addListener('estado', a.alEstado);
    let empezado = false;   // hasta que ha cargado el código del juego no se mira (su hook aún no está enganchado)
    const empieza = () => setTimeout(() => { empezado = true; a.mira(); }, ACTUALIZAR.ESPERA_MS);
    if (typeof PUERTA_CARGA !== 'undefined') PUERTA_CARGA.alCodigo(empieza); else window.addEventListener('load', empieza);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && empezado) a.mira(); });   // al volver a la app
    ACTUALIZAR.instalar = a.instalar;
    ACTUALIZAR.actualizarYa = a.actualizarYa;
    ACTUALIZAR.lista = a.lista;
    ACTUALIZAR.ultimo = a.ultimo;
    ACTUALIZAR.preguntar = a.preguntar;
    ACTUALIZAR.estado = () => ({ grifo: abierto(), lista: hayHook('actualizacion-lista'), obligatoria: hayHook('actualizacion-obligatoria'), empezado });
    }
  })();
}
if (typeof module !== 'undefined') module.exports = ACTUALIZAR;

;
// Fans Of · Diagnóstico del aviso de actualizar en el panel DEV (tarea 777, docs/guia/core/actualizar.md): qué versión tiene la app, si el aviso está
// encendido, si el juego sabe contarlo y qué respondió Google Play la última vez (o ahora, con «Preguntar a Google ahora»). Todo sale de ACTUALIZAR
// (actualizar.js) y del móvil: no manda nada a ningún servidor. ACTUALIZAR_DEV.filas(d) es pura (tests/core/actualizar-dev.test.mjs); pinta() la usa
// el panel DEV (desarrollo.js), que le pasa sus piezas (el, boton, copiar).
'use strict';
const ACTUALIZAR_DEV = (() => {
  const t = s => (typeof tr === 'function' ? tr(s) : s);
  const si = b => (b ? t('Sí') : t('No'));
  const QUE = { preguntar: 'Pidió la versión nueva a Google', lista: 'Versión nueva ya bajada: avisa', obligar: 'Versión importante: obliga a actualizar', nada: 'Nada que avisar', a_mano: 'Pregunta a mano: solo mira', fallo: 'Google dio un error' };
  const SIN_PLUGIN = { sin_capacitor: 'No es la app: no hay Capacitor', no_nativa: 'Capacitor dice que no es una app nativa', sin_comprobar: 'App muy vieja: Capacitor no sabe comprobar plugins',
    plugin_no_registrado: 'La app no trae el plugin «Actualizar»', sin_registrar: 'Capacitor no sabe registrar plugins' };
  const MOTIVO = { sin_plugin: 'Esta app no trae el aviso', grifo_cerrado: 'El aviso está apagado (grifo)', sin_juego: 'Este juego no sabe avisar' };
  const hace = (en, ahora) => { const s = Math.max(0, Math.round((ahora - en) / 1000)); return s < 120 ? t('hace {n} s').replace('{n}', s) : t('hace {n} min').replace('{n}', Math.round(s / 60)); };

  // lo que dijo Google: [etiqueta, valor, tono]
  function filasInfo(info) {
    if (!info) return [];
    return [[t('Google: hay versión nueva'), si(info.hay), info.hay ? 'ok' : ''], [t('Versión en Play'), String(info.version || '?'), ''],
      [t('Importancia'), t('{n} de 5').replace('{n}', info.prioridad || 0), ''], [t('Puede: normal / ya'), si(info.flexible) + ' / ' + si(info.inmediata), ''],
      [t('Ya bajada'), si(info.descargada), '']];
  }
  function filasUltimo(u, ahora) {
    if (!u) return [[t('Última pregunta a Google'), t('Todavía ninguna'), 'mal']];
    const filas = [[t('Última pregunta a Google'), hace(u.en, ahora), ''], [t('Qué hizo el juego'), t(QUE[u.que] || u.que), u.que === 'fallo' ? 'mal' : '']];
    if (u.motivo) filas.push([t('Por qué'), t(MOTIVO[u.motivo] || u.motivo), 'mal']);
    if (u.error) filas.push([t('Error de Google'), u.error, 'mal']);
    return filas.concat(filasInfo(u.info));
  }
  // el aviso no arrancó: por qué (sinPlugin: { motivo, plugins }, errorInicio), con los plugins que la app dice tener
  function filasSinApp(d) {
    const sp = d.sinPlugin;
    const filas = [[t('Aviso en esta app'), t('No: solo va en la app de Android de Google Play'), 'mal']];
    if (!sp) return filas.concat([[t('Por qué'), t('El aviso ni siquiera arrancó'), 'mal']]);
    if (sp.motivo) filas.push([t('Por qué'), t(SIN_PLUGIN[sp.motivo] || sp.motivo), 'mal']);
    if (d.errorInicio) filas.push([t('Falló al conectarse'), d.errorInicio, 'mal']);
    if (sp.plugins && sp.plugins.length) filas.push([t('Plugins de la app'), sp.plugins.join(', '), '']);
    return filas;
  }
  // d: { app (hay aviso en esta app), version (de la app), estado: { grifo, lista, obligatoria, empezado }, ultimo, ahora, sinPlugin, errorInicio }
  function filas(d) {
    const base = [[t('Tu versión (app)'), String(d.version || '?'), '']];
    if (!d.app) return base.concat(filasSinApp(d));
    const e = d.estado || {};
    const sabe = e.lista && e.obligatoria ? t('Sí (normal e importante)') : e.lista ? t('Solo el normal') : e.obligatoria ? t('Solo el importante') : t('No');
    return base.concat([[t('Aviso encendido'), si(e.grifo), e.grifo ? 'ok' : 'mal'], [t('El juego sabe avisar'), sabe, e.lista || e.obligatoria ? 'ok' : 'mal'],
      [t('Ya ha empezado a mirar'), si(e.empezado), e.empezado ? '' : 'mal']], filasUltimo(d.ultimo, d.ahora));
  }

  // la versión de la app (versionCode) con el plugin App de Capacitor; en la web, ninguna
  async function version() {
    const C = typeof window !== 'undefined' && window.Capacitor;
    const App = C && C.Plugins && C.Plugins.App;
    if (!App || typeof App.getInfo !== 'function') return null;
    try { return (await App.getInfo()).build; } catch (e) { return '?'; }
  }
  function datos(ultimo) {
    const app = typeof ACTUALIZAR !== 'undefined' && typeof ACTUALIZAR.ultimo === 'function';
    const A = typeof ACTUALIZAR !== 'undefined' ? ACTUALIZAR : {};
    return { app, estado: app ? ACTUALIZAR.estado() : null, ultimo: app ? ultimo || ACTUALIZAR.ultimo() : null, ahora: Date.now(), sinPlugin: A.sinPlugin, errorInicio: A.errorInicio };
  }
  // pinta la tabla en la caja del panel; «Preguntar a Google ahora» la vuelve a pintar con la respuesta de este momento
  function pinta(c, { el, boton, copiar }) {
    const tabla = el('table'), caja = el('textarea', { readOnly: true, rows: 3 });
    const muestra = async ultimo => {
      const d = Object.assign(datos(ultimo), { version: await version() });
      const fs = filas(d);
      tabla.replaceChildren(...fs.map(([a, b, tono]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b, style: tono ? 'color:' + (tono === 'ok' ? '#86efac' : '#fca5a5') + ';font-weight:700' : '' }))));
      caja.value = fs.map(([a, b]) => a + ': ' + b).join('\n');
    };
    const pregunta = async ev => {   // el botón se apaga mientras pregunta: una respuesta vieja no pisa a la nueva
      if (typeof ACTUALIZAR === 'undefined' || !ACTUALIZAR.preguntar) { caja.value = t('No se puede preguntar: el aviso no arrancó en esta app (mira la tabla de arriba).'); return; }
      const b = ev && ev.currentTarget;
      if (b) b.disabled = true;
      caja.value = t('Preguntando a Google…');
      try {
        const r = await ACTUALIZAR.preguntar();
        await muestra({ en: Date.now(), que: r.error ? 'fallo' : 'a_mano', info: r.info || null, error: r.error });
      } catch (e) {
        caja.value = t('Google no contestó:') + ' ' + String((e && e.message) || e);   // el puente nativo falló: se ve en vez de quedarse en «Preguntando»
      } finally { if (b) b.disabled = false; }
    };
    c.append(tabla, el('div', { className: 'fila' }, boton(t('Preguntar a Google ahora'), pregunta), boton(t('Copiar'), () => copiar(caja.value))), caja);
    muestra(null);
  }
  return { filas, pinta };
})();
if (typeof module !== 'undefined') module.exports = ACTUALIZAR_DEV;

;
// Fans Of · CAJA NEGRA: la lista de lo que ha pasado justo antes (pantallas, toques, habilidades, errores), en TODOS los juegos.
// Es una lista circular en memoria (los últimos 100 sucesos). Aquí no se envía nada: la leen el botón «!» de admins y alfas (reporte-prueba.js)
// y, más adelante, el envío automático ante un error. Por eso nada de aquí puede ser personal: solo entra lo que cumple una lista de permitidos.
// Siempre encendida en todas las copias (release, app, alfa y desarrollo): el flag «caja-negra» se quitó en la tarea 597 (5-12-2026).
//
// Para los juegos:   CAJA.suceso('habilidad', { id: 'dron', objetivo: 3 })
//   · el tipo y las claves: minúsculas, números y _ (hasta 16 letras); como mucho 8 claves
//   · los valores: números, true/false o ids cortos (letras, números y _ . : / -). Un texto con espacios o más largo se descarta entero.
//   Nunca nombres, textos escritos por el jugador ni ids de otros jugadores: solo ids de catálogo, pantallas y números.
// Core apunta solo los toques en botones (su id, nunca su texto) y los errores de errores.js.
'use strict';
const CAJA = (() => {
  const MAX = 100, MAX_CLAVES = 8;
  const CLAVE_VALIDA = /^[a-z][a-z0-9_]{0,15}$/, VALOR_VALIDO = /^[A-Za-z0-9_.:\/-]{1,40}$/;
  const anillo = [], inicio = performance.now();

  // deja pasar solo lo permitido: lo demás se tira (mejor perder un dato que colar uno personal)
  function limpia(datos) {
    const fuera = {};
    if (!datos || typeof datos !== 'object') return fuera;
    let n = 0;
    for (const k of Object.keys(datos)) {
      if (n >= MAX_CLAVES) break;
      const v = datos[k];
      if (!CLAVE_VALIDA.test(k)) continue;
      if (typeof v === 'number' && isFinite(v)) fuera[k] = Math.round(v * 100) / 100;
      else if (typeof v === 'boolean') fuera[k] = v;
      else if (typeof v === 'string' && VALOR_VALIDO.test(v)) fuera[k] = v;
      else continue;
      n++;
    }
    return fuera;
  }

  function suceso(tipo, datos) {
    if (!CLAVE_VALIDA.test(String(tipo))) return;
    anillo.push({ t: Math.round((performance.now() - inicio) / 100) / 10, k: tipo, d: limpia(datos) });
    if (anillo.length > MAX) anillo.shift();
  }

  // los toques en botones los apunta core sin ayuda del juego: solo el id del botón, nunca su texto ni lo que se escriba en un campo
  if (typeof document !== 'undefined') {
    document.addEventListener('click', ev => {
      const b = ev.target && ev.target.closest && ev.target.closest('button,[role="button"],a,input[type="button"],input[type="checkbox"]');
      const id = b && (b.dataset.id || b.id);
      if (id && VALOR_VALIDO.test(id)) suceso('toque', { id });
    }, true);
  }

  return { suceso, limpia, sucesos: () => anillo.map(s => Object.assign({}, s)), vaciar: () => { anillo.length = 0; } };
})();

;
// Fans Of · CAPTURA DE PANTALLA: una foto de lo que ve el jugador, literal: el lienzo del juego y todo lo que va encima (ventanas, botones,
// la pantalla de victoria, los iconos del camino…). Antes el reporte solo copiaba el lienzo y se perdía lo demás (reporte 29 de Pop, tarea #233).
// Dibuja la página entera con modern-screenshot (core/js/vendor/, MIT), que se pide solo la primera vez que hace falta: no pesa a nadie que no
// reporte. Si la librería no llega o falla, se queda en la foto del lienzo más grande, como antes. ADR 174.
//   CAPTURA_PANTALLA.foto({ lado: 1280, excluir: ['rp-boton'] }) → Promise<'data:image/jpeg;base64,…' | null>
'use strict';
const CAPTURA_PANTALLA = (() => {
  const LADO = 1280, CALIDAD = 0.6, MAXIMO = 390000;   // el servidor no guarda capturas de más de 400 000 letras (servidor/98-reportes-prueba.sql)
  const yo = typeof document !== 'undefined' ? document.currentScript : null;
  // la librería, junto a core/js/: con su huella o su ?v= (NUCLEO.ruta, ADR 276) y, sin core, con el mismo ?v= que este archivo
  const SUELTA = typeof NUCLEO !== 'undefined' && NUCLEO.core ? NUCLEO.core + 'js/vendor/modern-screenshot.js'   // dentro de un paquete currentScript engaña (ADR 276)
    : yo && yo.src ? new URL('../vendor/modern-screenshot.js', yo.src).href : null;
  const LIBRERIA = !SUELTA ? null : typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(SUELTA) : SUELTA + (yo && yo.src ? new URL(yo.src).search : '');
  let pedida = null;

  // a qué escala sale la foto: el lado más largo, como mucho `lado` píxeles (nunca se agranda)
  function escala(ancho, alto, lado = LADO) {
    const mayor = Math.max(ancho, alto);
    return mayor > 0 ? Math.min(1, lado / mayor) : 1;
  }
  // qué nodos entran en la foto: todos menos los de la lista de ids (el propio botón «!», la ventana del reporte)
  const entra = excluir => nodo => !(nodo && nodo.id && excluir.includes(nodo.id));

  // qué propiedades de estilo se copian en cada nodo: todas menos las variables (--algo). Lo que pintan ya va resuelto en las demás, y copiarlas
  // agota la memoria si un juego guarda en ellas sus texturas (Rouflage: 816 KB por nodo, y la pestaña se cerraba; tarea 1015)
  const sinVariables = nombres => [...nombres].filter(n => !n.startsWith('--'));

  function libreria() {
    if (window.modernScreenshot) return Promise.resolve(window.modernScreenshot);
    if (!LIBRERIA) return Promise.reject(new Error('sin ruta a la librería de captura'));
    if (!pedida) {
      pedida = new Promise((bien, mal) => {
        const s = document.createElement('script'); s.src = LIBRERIA;
        s.onload = () => { if (window.modernScreenshot) bien(window.modernScreenshot); else { pedida = null; mal(new Error('la librería de captura no ha arrancado')); } };
        s.onerror = () => { pedida = null; mal(new Error('No se ha podido cargar ' + LIBRERIA)); };
        document.head.appendChild(s);
      });
    }
    return pedida;
  }

  // la foto del lienzo más grande (lo de antes: lo que queda si no se puede dibujar la página)
  function lienzo(lado = LADO) {
    const lienzos = [...document.querySelectorAll('canvas')].filter(c => c.width > 0 && c.height > 0);
    if (!lienzos.length) return null;
    const mayor = lienzos.reduce((a, b) => (a.width * a.height >= b.width * b.height ? a : b));
    const k = escala(mayor.width, mayor.height, lado), c = document.createElement('canvas');
    c.width = Math.round(mayor.width * k); c.height = Math.round(mayor.height * k);
    c.getContext('2d').drawImage(mayor, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', CALIDAD);
  }

  // la página tal y como se ve ahora (el trozo de la ventana, no lo que queda fuera); si pesa demasiado, otra vez más pequeña
  async function pagina(excluir, lado) {
    const ms = await libreria();
    const ancho = window.innerWidth, alto = window.innerHeight, fondo = getComputedStyle(document.body).backgroundColor;
    const propiedades = sinVariables(getComputedStyle(document.documentElement));
    for (let l = lado; l >= 480; l = Math.round(l * 0.75)) {
      const foto = await ms.domToJpeg(document.documentElement, { width: ancho, height: alto, scale: escala(ancho, alto, l), quality: CALIDAD,
        backgroundColor: fondo, filter: entra(excluir), timeout: 8000,
        includeStyleProperties: propiedades,
        features: { restoreScrollPosition: true } });   // cada ventana con su desplazamiento, no arriba del todo (tarea #347; viene apagado)
      if (foto && foto.length <= MAXIMO) return foto;
    }
    return null;
  }

  async function foto({ lado = LADO, excluir = [] } = {}) {
    try {
      const f = await pagina(excluir, lado);
      if (f) return f;
    } catch (e) {
      console.error('Captura de la página: ' + (e && e.message));   // no es un fallo del juego: se sigue con la foto del lienzo
    }
    try { return lienzo(lado); } catch (e) { console.error('Captura del lienzo: ' + (e && e.message)); return null; }
  }

  return { foto, escala, entra, sinVariables };
})();

;
// Fans Of · LA NOTA DE VOZ del reporte de prueba, las reglas puras: formato, tope de tamaño, contador y mensajes (tarea 1053).
// El servidor exige lo mismo (servidor/359-reportes-prueba-audio.sql): `data:audio/(webm|mp4|ogg);base64,…` de 450.000 letras como mucho.
'use strict';
const NOTA_VOZ_REGLAS = (() => {
  const MAX_LARGO = 450000, MAX_SEGUNDOS = 60, BITS = 32000, TROZO_MS = 500;
  const FORMATOS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  const VALIDOS = ['audio/webm', 'audio/mp4', 'audio/ogg'];

  const formato = soporta => FORMATOS.find(f => soporta(f)) || '';
  // sin parámetros de códec: 'audio/webm;codecs=opus' → 'audio/webm'; '' si el servidor no lo admite
  function tipoLimpio(mime) {
    const t = String(mime || '').split(';')[0].trim().toLowerCase();
    return VALIDOS.includes(t) ? t : '';
  }
  const prefijo = tipo => 'data:' + tipo + ';base64,';
  // cuántos bytes de audio caben para que la dirección data: entera no pase del tope
  const maxBytes = tipo => Math.floor((MAX_LARGO - prefijo(tipo).length) / 4) * 3;
  const cabe = (llevamos, trozo, tipo) => llevamos + trozo <= maxBytes(tipo);
  // ¿cabe otro trozo como el último? Si no, se para ya, para que la cola que suelta el grabador al parar entre también
  const hayQueParar = (llevamos, trozo, tipo) => !cabe(llevamos, trozo, tipo);

  const reloj = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const contador = segundos => reloj(Math.min(MAX_SEGUNDOS, Math.max(0, Math.floor(segundos)))) + ' / ' + reloj(MAX_SEGUNDOS);
  const texto = (escrito, hayAudio) => String(escrito || '').trim() || (hayAudio ? '(nota de voz)' : '(sin nota)');

  // los errores, en español (quien los pinta los pasa por tr())
  const DE_MICRO = {
    NotAllowedError: 'No tenemos permiso para el micrófono. Puedes escribirlo y enviarlo igual.',
    SecurityError: 'No tenemos permiso para el micrófono. Puedes escribirlo y enviarlo igual.',
    NotFoundError: 'No encontramos ningún micrófono. Puedes escribirlo y enviarlo igual.',
    OverconstrainedError: 'No encontramos ningún micrófono. Puedes escribirlo y enviarlo igual.',
    NotReadableError: 'El micrófono está ocupado. Puedes escribirlo y enviarlo igual.',
    AbortError: 'El micrófono está ocupado. Puedes escribirlo y enviarlo igual.',
    vacia: 'La grabación ha salido vacía. Puedes escribirlo y enviarlo igual.',
  };
  const errorMicro = nombre => DE_MICRO[nombre] || 'No se ha podido grabar. Puedes escribirlo y enviarlo igual.';
  const DE_ENVIO = {
    audio: 'El servidor no admite este audio. Bórralo y graba otro, o envía solo el texto.',
    tope_audio: 'Hoy ya has mandado 10 audios. Borra el audio y envía tu nota escrita.',
  };
  const errorEnvio = motivo => DE_ENVIO[motivo] || '';

  return { MAX_LARGO, MAX_SEGUNDOS, BITS, TROZO_MS, formato, tipoLimpio, prefijo, maxBytes, cabe, hayQueParar, contador, texto, errorMicro, errorEnvio };
})();

;
// Fans Of · LA NOTA DE VOZ del reporte de prueba (tarea 1053): el grabador (micrófono, tope de 60 s y de tamaño, sonido del juego
// callado mientras tanto) y su trozo de la ventana del botón «!» (reporte-prueba.js). Las reglas están en nota-voz-reglas.js.
'use strict';
const NOTA_VOZ = (() => {
  const R = NOTA_VOZ_REGLAS;
  const tr_ = s => (typeof tr === 'function' ? tr(s) : s);
  const soporta = f => MediaRecorder.isTypeSupported(f);

  function puede() {
    return window.isSecureContext !== false && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
      typeof MediaRecorder !== 'undefined' && !!R.formato(soporta);
  }

  // --- el sonido del juego: el altavoz de core (sonido.js) y los <audio>/<video> de la página que estén sonando
  function altavoz(callado) {
    if (typeof M === 'undefined' || typeof applyVolume !== 'function') return;   // sin sonido.js, M puede ser otra cosa del juego
    M.callado = callado;
    applyVolume();
  }
  function calla() {
    altavoz(true);
    const sonando = [...document.querySelectorAll('audio,video')].filter(e => !e.paused && !e.muted);
    sonando.forEach(e => e.pause());
    return () => {
      altavoz(false);
      sonando.forEach(e => Promise.resolve(e.play()).catch(err => console.warn('Nota de voz: no vuelve a sonar', err && err.message)));
    };
  }

  async function aDataURL(blob, tipo) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let letras = '';
    for (let i = 0; i < bytes.length; i += 0x8000) letras += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return R.prefijo(tipo) + btoa(letras);
  }

  // Estados: 'nada' → 'pidiendo' (permiso) → 'grabando' → 'parando' → 'listo'. `avisa()` se llama con cada cambio y cada segundo.
  function grabador(avisa) {
    const e = { estado: 'nada', segundos: 0, error: '', datos: null, url: null };
    let grabadora = null, micro = null, vuelve = null, reloj = null, cerrado = false, turno = 0;
    let trozos = [], bytes = 0, lleno = false, tipo = '';

    const pasa = (estado, error = '') => { e.estado = estado; e.error = error; avisa(); };
    // suelta el micrófono y devuelve el sonido; se puede llamar las veces que haga falta
    function suelta() {
      clearInterval(reloj); reloj = null;
      if (micro) { micro.getTracks().forEach(p => p.stop()); micro = null; }
      if (vuelve) { vuelve(); vuelve = null; }
    }
    function desengancha() {
      if (!grabadora) return;
      const g = grabadora; grabadora = null;
      g.ondataavailable = g.onstop = g.onerror = null;
      if (g.state !== 'inactive') g.stop();
    }
    function falla(nombre, causa) {
      if (causa) console.warn('Nota de voz: ' + nombre, causa.message || causa);
      try { desengancha(); } catch (err) { console.warn('Nota de voz: no se deja parar', err && err.message); }
      suelta();
      pasa('nada', R.errorMicro(nombre));
    }
    function trozo(ev) {
      const n = ev.data.size;
      if (!n || lleno) return;
      if (R.cabe(bytes, n, tipo)) { trozos.push(ev.data); bytes += n; } else lleno = true;
      if (lleno || R.hayQueParar(bytes, n, tipo)) para();
    }
    async function fin() {
      const mio = turno;
      grabadora = null;
      if (e.estado === 'grabando') e.estado = 'parando';   // se ha parado sola (p. ej., se desenchufa el micrófono)
      suelta(); avisa();
      try {
        const blob = new Blob(trozos, { type: tipo });
        if (!blob.size) { pasa('nada', R.errorMicro('vacia')); return; }
        const datos = await aDataURL(blob, tipo);
        if (cerrado || mio !== turno) return;
        e.datos = datos; e.url = URL.createObjectURL(blob);
        pasa('listo');
      } catch (err) { if (!cerrado && mio === turno) falla('lectura', err); }
    }
    function arranca(stream) {
      micro = stream;
      const formato = R.formato(soporta);
      grabadora = new MediaRecorder(stream, { mimeType: formato, audioBitsPerSecond: R.BITS });
      tipo = R.tipoLimpio(grabadora.mimeType) || R.tipoLimpio(formato);
      trozos = []; bytes = 0; lleno = false;
      grabadora.ondataavailable = trozo;
      grabadora.onstop = fin;
      grabadora.onerror = ev => falla('grabadora', ev && ev.error);
      vuelve = calla();
      grabadora.start(R.TROZO_MS);
      const inicio = Date.now();
      e.segundos = 0;
      reloj = setInterval(() => {
        e.segundos = (Date.now() - inicio) / 1000;
        if (e.segundos >= R.MAX_SEGUNDOS) para(); else avisa();
      }, 250);
      pasa('grabando');
    }
    async function graba() {
      if (cerrado || e.estado !== 'nada') return;
      const mio = ++turno;
      pasa('pidiendo');
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) {
        if (!cerrado && mio === turno) falla(err && err.name, err);
        return;
      }
      if (cerrado || mio !== turno) { stream.getTracks().forEach(p => p.stop()); return; }   // el permiso llega tarde: se suelta al momento
      try { arranca(stream); } catch (err) { falla(err && err.name, err); }
    }
    function para() {
      if (e.estado !== 'grabando') return;
      clearInterval(reloj); reloj = null;
      pasa('parando');
      try { if (grabadora.state !== 'inactive') grabadora.stop(); } catch (err) { falla('parar', err); }
    }
    function olvida() {
      if (e.url) URL.revokeObjectURL(e.url);
      e.url = null; e.datos = null; e.segundos = 0; trozos = [];
    }
    function borra() { if (e.estado === 'listo') { olvida(); pasa('nada'); } }
    function cierra() {
      cerrado = true; turno++;
      try { desengancha(); } catch (err) { console.warn('Nota de voz: no se deja parar', err && err.message); }
      suelta(); olvida();
    }
    return { e, graba, para, borra, cierra };
  }

  // --- su trozo de la ventana
  const MICRO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="#ffcb3d" stroke="#20102c" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 22h8" fill="none" stroke="#20102c" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function marcado() {
    return `<div class="nv-fila">
      <button type="button" id="nv-grabar">${MICRO}<span>${tr_('Grabar un audio')}</span></button>
      <span class="nv-punto" id="nv-punto" hidden></span><span id="nv-cuenta" hidden></span>
      <button type="button" id="nv-parar" hidden>${tr_('Parar')}</button>
      <button type="button" id="nv-oir" hidden></button>
      <button type="button" id="nv-borrar" hidden>${tr_('Borrar')}</button>
      </div>
      <small>${tr_('Transcribimos tu voz y luego borramos el audio: a los 7 días, 30 como mucho.')}</small>
      <div class="rp-aviso" id="nv-error" role="alert" hidden></div>`;
  }
  function estilo() {
    if (document.getElementById('nv-estilo')) return;
    const s = document.createElement('style'); s.id = 'nv-estilo';
    s.textContent = `.nv{display:grid;gap:4px}.nv [hidden]{display:none!important}.nv-fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#rp-caja #nv-grabar{display:inline-flex;gap:6px;align-items:center}#rp-caja button:disabled{opacity:.55;cursor:default}
.nv-punto{width:12px;height:12px;border-radius:50%;background:#e8323f;border:2px solid #20102c;animation:nv-late 1s infinite alternate}
@keyframes nv-late{to{opacity:.3}}`;
    document.head.appendChild(s);
  }
  // monta el trozo dentro de `hueco` y devuelve lo que necesita la ventana; `cambia()` avisa para rehacer el botón «Enviar»
  function monta(hueco, cambia) {
    estilo();
    hueco.className = 'nv';
    hueco.innerHTML = marcado();
    const $ = id => hueco.querySelector('#nv-' + id);
    let oyendo = null, congelado = false;
    const calla = () => { if (oyendo) { oyendo.pause(); oyendo = null; } };
    const g = grabador(pinta);
    function pinta() {
      const { estado, segundos, error } = g.e, grabando = estado === 'grabando';
      if (estado !== 'listo') calla();
      $('grabar').hidden = estado !== 'nada' && estado !== 'pidiendo';
      $('grabar').disabled = congelado || estado === 'pidiendo';
      $('punto').hidden = !grabando;
      $('cuenta').hidden = estado === 'nada' || estado === 'pidiendo';
      $('cuenta').textContent = R.contador(segundos);
      $('parar').hidden = !grabando;
      $('oir').hidden = $('borrar').hidden = estado !== 'listo';
      $('oir').textContent = oyendo ? tr_('Pausa') : tr_('Escuchar');
      $('oir').disabled = $('borrar').disabled = congelado;
      $('error').hidden = !error;
      $('error').textContent = error ? tr_(error) : '';
      cambia();
    }
    function oir() {
      if (oyendo) { calla(); pinta(); return; }
      const a = new Audio(g.e.url);
      a.onended = () => { oyendo = null; pinta(); };
      oyendo = a;
      Promise.resolve(a.play()).catch(err => { console.warn('Nota de voz: no se puede escuchar', err && err.message); oyendo = null; pinta(); });
      pinta();
    }
    $('grabar').onclick = g.graba;
    $('parar').onclick = g.para;
    $('oir').onclick = oir;
    $('borrar').onclick = g.borra;
    pinta();
    return {
      ocupado: () => ['pidiendo', 'grabando', 'parando'].includes(g.e.estado),   // también mientras se pide el permiso: si no, se enviaría sin la voz
      datos: () => g.e.datos,
      congela: si => { congelado = si; if (si) calla(); pinta(); },   // mientras se envía no se toca
      cierra: () => { calla(); g.cierra(); },
    };
  }

  return { puede, grabador, monta };
})();

;
// Fans Of · REPORTE DE PRUEBA: un botón «!» para mandarnos una situación mientras se juega, en CUALQUIER juego.
//
// Quién lo ve: solo las cuentas con el rol «admin» o «alfa» (tabla roles), en todos los juegos y en cualquier copia (release, alfa o desarrollo).
// El servidor lo vuelve a comprobar al recibir el reporte (servidor/353-reportes-prueba-tambien-alfa.sql).
// Qué manda: la nota del probador (escrita y, si quiere, de voz: nota-voz.js, tarea 1053), una captura pequeña, los últimos 60 s de recorrido (una muestra por segundo) y lo que el juego
// quiera contar (dónde está, qué pasa…), más el aparato (pantalla, núcleos, gráfica). Va con su cuenta; no es telemetría, pero
// igualmente solo sale si tiene encendido «Datos de partida anónimos» (DATOS.activo()).
// Servidor: enviar_reporte_prueba (servidor/98-reportes-prueba.sql). Se lee y se comenta en /gestion → <juego> → Reportes de prueba.
//
// Para los juegos (todo opcional; sin nada, el botón sale solo y manda la captura de la página entera, lo que ve el jugador, y fps):
//   REPORTE.activar({ datos: () => ({ x, z, zona… }), captura: () => 'data:image/jpeg;base64,…' | null | Promise })
//   REPORTE.traza({ … }) una vez por segundo, con lo que interese seguir (si no, se apuntan los fps).
//   REPORTE.suceso('habilidad', { id: 'dron' }) apunta lo que ha pasado, en orden (los últimos 100; ver caja-negra.js): viaja en datos.sucesos.
'use strict';
const REPORTE = (() => {
  const tr_ = typeof tr === 'function' ? tr : s => s;
  const MUESTRAS = 60;

  let juego = {};            // lo que aporta el juego: { datos, captura }
  let boton = null, ventana = null, nota = null, enviando = false;
  const trazaJuego = [], trazaFps = [];

  // --- cuándo y dónde
  const hayCuenta = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
  const datosPermitidos = () => typeof DATOS === 'undefined' || DATOS.activo();
  function plataforma() {
    if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) return 'app';
    return /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc';
  }
  const idJuego = () => (typeof AJUSTES !== 'undefined' && AJUSTES.id) || location.pathname.split('/').filter(Boolean).pop() || 'desconocido';

  // --- lo que se mide sin ayuda del juego
  let gpuNombre;
  function gpu() {   // qué gráfica usa el navegador (en un PC con integrada y dedicada, a veces la integrada)
    if (gpuNombre !== undefined) return gpuNombre;
    try {
      const g = document.createElement('canvas').getContext('webgl'), ext = g && g.getExtension('WEBGL_debug_renderer_info');
      gpuNombre = g ? String(ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)).slice(0, 120) : null;
    } catch (e) { gpuNombre = null; }
    return gpuNombre;
  }
  function aparato() {
    return { ua: navigator.userAgent.slice(0, 160), ancho: innerWidth, alto: innerHeight, dpr: devicePixelRatio || 1,
      nucleos: navigator.hardwareConcurrency || null, memoria: navigator.deviceMemory || null, idioma: navigator.language, gpu: gpu() };
  }
  // fps por segundo, siempre (sirve a cualquier juego)
  function midiendoFps() {
    let fotos = 0, inicio = performance.now();
    const paso = ahora => {
      fotos++;
      if (ahora - inicio >= 1000) {
        guarda(trazaFps, { t: Math.round(ahora / 1000), fps: Math.round((fotos * 1000) / (ahora - inicio)) });
        fotos = 0; inicio = ahora;
      }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  function guarda(lista, muestra) { lista.push(muestra); if (lista.length > MUESTRAS) lista.shift(); }
  // la captura: lo que ve el jugador, la página entera (core/js/sistema/captura-pantalla.js); sin el botón «!» ni la ventana del reporte.
  // Un juego con lienzo WebGL sin preserveDrawingBuffer (sale negro) pasa su propia captura.
  async function captura() {
    try {
      if (juego.captura) return await juego.captura();
      return typeof CAPTURA_PANTALLA !== 'undefined' ? await CAPTURA_PANTALLA.foto({ excluir: ['rp-boton', 'rp-fondo'] }) : null;
    } catch (e) { console.error('Captura del reporte: ' + (e && e.message)); return null; }
  }

  // --- la ventana
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function aviso() {
    if (!hayCuenta()) return tr_('Para reportar, inicia sesión.');
    if (!datosPermitidos()) return tr_('Para reportar, activa «Datos de partida anónimos» en Opciones.');
    return '';
  }
  let capturando = false;
  async function abre() {
    if (ventana || capturando) return;
    capturando = true; if (boton) boton.textContent = '…';   // la foto tarda un momento: se hace antes de abrir la ventana, para que no salga en ella
    const imagen = await captura();
    capturando = false; if (boton) boton.textContent = '!';
    if (ventana) return;
    const bloqueo = aviso();
    ventana = document.createElement('div'); ventana.id = 'rp-fondo';
    ventana.innerHTML = `<div id="rp-caja" role="dialog">
      <h3>${esc(tr_('Reportar una situación'))}</h3>
      ${imagen ? `<img src="${imagen}" alt="">` : ''}
      <textarea id="rp-texto" maxlength="1000" placeholder="${esc(tr_('Qué pasa aquí: qué esperabas y qué ves'))}"></textarea>
      <div id="rp-voz"></div>
      <small>${esc(tr_('Se manda con tu nota: dónde estás, cómo va el juego, los últimos 60 s de recorrido y la captura.'))}</small>
      ${bloqueo ? `<div class="rp-aviso">${esc(bloqueo)}</div>` : ''}
      <div class="rp-fila">
        <button type="button" id="rp-no">${esc(tr_('Cancelar'))}</button>
        <button type="button" id="rp-si" class="rp-ok" ${bloqueo ? 'disabled' : ''}>${esc(tr_('Enviar'))}</button>
      </div></div>`;
    document.body.appendChild(ventana);
    for (const ev of ['keydown', 'keyup', 'keypress']) ventana.addEventListener(ev, e => e.stopPropagation());   // lo que se teclea no llega al juego
    ventana.querySelector('#rp-no').onclick = cierra;
    ventana.querySelector('#rp-si').onclick = () => envia(ventana.querySelector('#rp-texto').value, imagen);
    if (!bloqueo) montaVoz();
    // en pantallas táctiles no se enfoca solo: el teclado taparía media ventana antes de ver la captura
    if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => { const t = ventana && ventana.querySelector('#rp-texto'); if (t) t.focus(); }, 50);
  }
  function montaVoz() {
    if (typeof NOTA_VOZ === 'undefined' || !NOTA_VOZ.puede()) return;
    nota = NOTA_VOZ.monta(ventana.querySelector('#rp-voz'), ponEnviar);
  }
  // «Enviar», parado mientras se envía o se graba
  function ponEnviar() {
    const b = ventana && ventana.querySelector('#rp-si');
    if (!b) return;
    b.disabled = enviando || !!aviso() || !!(nota && nota.ocupado());
    b.textContent = enviando ? '…' : tr_('Enviar');
  }
  function cierra() {
    if (nota) { nota.cierra(); nota = null; }
    enviando = false;
    if (ventana) { ventana.remove(); ventana = null; }
  }
  function cuerpo(texto, imagen, audio) {
    let datos = {};
    try { datos = (juego.datos && juego.datos()) || {}; } catch (e) { datos = { error: String(e && e.message) }; }
    datos.traza = (trazaJuego.length ? trazaJuego : trazaFps).slice(-MUESTRAS);
    datos.aparato = aparato();
    if (typeof CAJA !== 'undefined') datos.sucesos = CAJA.sucesos();
    const r = { juego: idJuego(), version: String(NUCLEO.version || '').slice(0, 32), alfa: !!NUCLEO.alfa, plataforma: plataforma(),
      nombre: null, texto: textoNota(texto, audio), datos, captura: imagen };
    if (audio) r.audio = audio;
    return r;
  }
  const textoNota = (texto, audio) => (typeof NOTA_VOZ_REGLAS !== 'undefined' ? NOTA_VOZ_REGLAS.texto(texto, !!audio) : String(texto || '').trim() || '(sin nota)');
  async function envia(texto, imagen) {
    const mia = ventana;
    const datos = cuerpo(texto, imagen, nota && nota.datos());
    marcaEnviando(true);
    let r;
    try { r = await CUENTA.rpc('enviar_reporte_prueba', { p_datos: datos }, undefined, RED_TOPE.MS_LARGO); } catch (e) { r = { ok: false, motivo: String(e && e.message) }; }
    const sigue = ventana === mia;   // se puede haber cancelado mientras se enviaba
    if (r && r.ok) { if (sigue) cierra(); avisoBreve(tr_('Reporte enviado. ¡Gracias!')); return; }
    if (!sigue) return;
    marcaEnviando(false);
    ponError(r && r.motivo);
  }
  function marcaEnviando(si) {
    enviando = si;
    if (nota) nota.congela(si);   // esto ya rehace «Enviar»
    ponEnviar();
  }
  function ponError(motivo) {
    let m = ventana.querySelector('#rp-fallo');
    if (!m) { m = document.createElement('div'); m.id = 'rp-fallo'; m.className = 'rp-aviso'; ventana.querySelector('#rp-si').parentNode.before(m); }
    const claro = motivo && typeof NOTA_VOZ_REGLAS !== 'undefined' ? NOTA_VOZ_REGLAS.errorEnvio(motivo) : '';
    m.textContent = claro ? tr_(claro) : tr_('No se ha podido enviar') + (motivo ? ' (' + motivo + ')' : '');
  }
  function avisoBreve(texto) {
    const d = document.createElement('div'); d.className = 'rp-breve'; d.textContent = texto;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2200);
  }
  function estilo() {
    if (document.getElementById('rp-estilo')) return;
    const s = document.createElement('style'); s.id = 'rp-estilo';
    s.textContent = `#rp-boton{position:fixed;left:8px;top:50%;transform:translateY(-50%);z-index:99990;width:38px;height:38px;border-radius:50%;border:3px solid #20102c;background:#ffcb3d;color:#20102c;font:800 22px/1 "Baloo 2",sans-serif;box-shadow:0 3px 0 #20102c;cursor:pointer;opacity:.85}
#rp-boton:active{transform:translateY(calc(-50% + 2px));box-shadow:0 1px 0 #20102c}
#rp-fondo{position:fixed;inset:0;z-index:99991;background:rgba(10,8,28,.6);display:grid;place-items:center;padding:16px;overflow:auto}
#rp-caja{width:min(480px,100%);background:#fff6ea;color:#20102c;border:3px solid #20102c;border-radius:14px;box-shadow:0 5px 0 #20102c;padding:14px 16px;display:grid;gap:10px;font:600 15px "Baloo 2",sans-serif;box-sizing:border-box;max-height:calc(100dvh - 32px);overflow-y:auto}
#rp-caja h3{margin:0;font-size:20px}#rp-caja textarea{width:100%;min-height:90px;box-sizing:border-box;border:2px solid #20102c;border-radius:8px;padding:8px;font:inherit;resize:vertical;background:#fff;color:#20102c}
#rp-caja img{width:100%;max-height:34vh;object-fit:contain;background:#20102c;border-radius:8px;border:2px solid #20102c}#rp-caja .rp-fila{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
#rp-caja button{border:3px solid #20102c;border-radius:10px;padding:6px 14px;font:800 15px "Baloo 2",sans-serif;background:#cdb9ea;color:#20102c;box-shadow:0 3px 0 #20102c;cursor:pointer}
#rp-caja button.rp-ok{background:#7ee04a}#rp-caja small{color:#5b5668}#rp-caja .rp-aviso{color:#b8202c}
@media (orientation:landscape) and (max-height:520px){#rp-fondo{padding:8px}#rp-caja{width:min(760px,100%);max-height:calc(100dvh - 16px);grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:start;padding:10px 12px;gap:8px}#rp-caja h3{grid-column:1/-1;font-size:17px}#rp-caja img{grid-column:1;grid-row:2/span 5;max-height:calc(100dvh - 90px);align-self:start}#rp-caja>:not(h3):not(img){grid-column:2}#rp-caja textarea{min-height:70px}}
.rp-breve{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:99992;background:#7ee04a;color:#20102c;border:3px solid #20102c;border-radius:12px;padding:8px 16px;font:800 18px "Baloo 2",sans-serif;box-shadow:0 3px 0 #20102c}`;
    document.head.appendChild(s);
  }
  // --- quién: se pregunta al servidor si la cuenta es admin o alfa al arrancar y cada vez que cambia la cuenta (entrar, salir)
  const ROLES = ['admin', 'alfa'];   // los mismos que acepta el servidor (353)
  let puede = false, parado = false;
  async function compruebaRol() {
    let tiene = false;
    if (hayCuenta() && !CUENTA.invitado) { await CUENTA.roles.refrescar(ROLES); tiene = ROLES.some(r => CUENTA.roles.tiene(r)); }   // sin red vale lo recordado; el servidor lo vuelve a comprobar al recibir
    puede = tiene;
    if (puede) ponBoton(); else quitaBoton();
  }

  function ponBoton() {
    if (boton || !puede || parado) return;
    estilo();
    boton = document.createElement('button');
    Object.assign(boton, { id: 'rp-boton', type: 'button', textContent: '!', title: tr_('Reportar una situación'), onclick: abre });
    boton.setAttribute('aria-label', tr_('Reportar una situación'));
    document.body.appendChild(boton);
    FLOTANTES.movible(boton, { id: 'reportar', borde: 'izq', a: 0.5 });   // se arrastra a cualquier borde, como DEV (tarea #362, ADR 217)
    midiendoFps();
  }

  // --- para los juegos
  function activar(opciones) { juego = opciones || {}; parado = false; ponBoton(); }
  function quitaBoton() { if (boton) { boton.remove(); boton = null; } cierra(); }
  function parar() { parado = true; quitaBoton(); }
  function traza(muestra) { guarda(trazaJuego, muestra); }

  // sin que el juego haga nada, el botón sale solo (si la cuenta es admin o alfa) al terminar de cargar y al cambiar de cuenta
  if (typeof hook === 'function') hook('cuenta', () => { compruebaRol(); });
  if (typeof NUCLEO !== 'undefined') NUCLEO.alCargar(() => setTimeout(compruebaRol, 1500));

  return { activar, parar, traza, suceso: (tipo, datos) => { if (typeof CAJA !== 'undefined') CAJA.suceso(tipo, datos); } };
})();

;
// Fans Of · TELEMETRIA: manda el progreso ANÓNIMO de una partida (un UUID al azar por partida, sin cuenta ni nombre) para equilibrar los juegos con datos reales.
// El juego lo configura una vez (TELEMETRIA.configurar({ rpc, flag | grifo + abiertoSinFila, descripcion }); `flag` (vida corta) o `grifo` (permanente, abierto sin fila salvo abiertoSinFila:false) son opcionales: sin ellos no se pregunta ninguno, para lo que ya es definitivo) y luego: nueva() al empezar una partida, estado(id, resumen) para lo que cambia
// y evento(id, e) para cada cosa que pasa (una reunión, un café…); el servidor ve todo por id y los eventos repetidos se ignoran (servidor/68-decks-telemetria.sql, por ahora el de Decks).
// Solo manda si TODO esto es cierto: el flag del juego (si lo tiene) está abierto, el jugador no ha apagado «Datos de partida anónimos» (DATOS.activo(), datos-partida.js), hay cuenta (CUENTA.activa)
// y el navegador no es automático (navigator.webdriver: los tests y bots no cuentan como jugadores, como en presencia.js).
// Si el jugador lo apaga, lo pendiente se borra sin mandarse. Los envíos van en lotes y lo que no sale (sin red) se guarda en el navegador y se reintenta; el servidor cerrado o con tope descarta.
// Lo usan Decks, Jump y Pop (games/<juego>/js/telemetria.js o escondidos-datos.js); la forma de los datos es del juego, esto solo se ocupa de cuándo y cómo se manda.
// Lo pendiente se guarda aparte por función del servidor ('fansof-tel:<rpc>', ADR 219): todos los juegos comparten origen web y, con una sola cola,
// un juego mandaba a su función lo pendiente de otro (y el servidor lo rechazaba y se perdía).
'use strict';
const TELEMETRIA = (() => {
  const VIEJA = 'fansof-tel', LOTE = 4, TOPE_PENDIENTE = 40, ESPERA = 20000;   // VIEJA: la cola común de antes del ADR 219
  const instancias = [];   // todas las colas creadas: al ocultarse la página cada una manda lo suyo
  // una cola con su estado propio y su clave en el navegador; la de siempre (configurar/nueva/estado/evento) es la instancia por defecto y TELEMETRIA.cola({...}) crea otras
  function crea() {
  let cfg = null, clave = '', pend = {}, temporizador = 0, enviando = false, callado = 0, sucio = false;   // pend: id → { datos, eventos: [], fin }; sucio: algo cambió mientras se enviaba
  const lee = () => { try { return JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch (e) { return {}; } };
  const guarda = () => { if (!clave) return; try { if (Object.keys(pend).length) localStorage.setItem(clave, JSON.stringify(pend)); else localStorage.removeItem(clave); } catch (e) { /* sin almacenamiento */ } };
  const automatico = () => typeof navigator !== 'undefined' && !!navigator.webdriver;
  // el grifo (permanente, ADR 359) o el flag (vida corta) del juego, si lo tiene; sin ninguno, abierta
  const abierta = () => {
    const d = cfg.descripcion || 'Mandar datos anónimos de partida';
    if (cfg.grifo) return NUCLEO.grifo(cfg.grifo, d, cfg.abiertoSinFila !== false);
    return !cfg.flag || NUCLEO.flag(cfg.flag, d, false);
  };
  const activa = () => !!cfg && !automatico() && typeof CUENTA !== 'undefined' && CUENTA.activa && (typeof DATOS === 'undefined' || DATOS.activo()) && abierta();
  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  const caja = id => pend[id] || (pend[id] = { datos: {}, eventos: [], fin: false });
  function programa(ya) {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => { temporizador = 0; manda(); }, ya ? 0 : ESPERA);
  }
  const apagadoPorJugador = () => Object.keys(pend).length > 0 && typeof DATOS !== 'undefined' && !DATOS.activo();
  // manda lo de una partida; devuelve 'corta' si el servidor no quiere más, 'sigue' si hay que seguir con la siguiente
  async function mandaUna(id) {
    const c = pend[id], lote = c.eventos.slice(0, 60), v0 = c.v || 0;   // v: cuántas veces cambió mientras se enviaba
    if (!Object.keys(c.datos).length && !lote.length) { delete pend[id]; return 'sigue'; }
    const r = await CUENTA.rpc(cfg.rpc, { p_datos: Object.assign({ run: id }, c.datos, { eventos: lote }) });
    if (r && r.ok === false && (r.motivo === 'cerrado' || r.motivo === 'tope')) { pend = {}; callado = Date.now() + 3600000; return 'corta'; }   // el servidor no quiere más: se descarta y se espera
    if (r && r.ok === false) { delete pend[id]; return 'sigue'; }   // datos que el servidor no admite: no se reintentan
    c.eventos = c.eventos.slice(lote.length);
    if (!c.eventos.length && c.fin && (c.v || 0) === v0) delete pend[id];   // si cambió durante el envío (llegó el fin o datos nuevos), se queda y sale en el siguiente
    return 'sigue';
  }
  async function manda() {
    if (enviando || !cfg) return;
    if (!activa()) { if (apagadoPorJugador()) { pend = {}; guarda(); } return; }   // apagado por el jugador: se borra sin mandar
    if (Date.now() < callado) return;
    enviando = true; sucio = false;
    let fallo = false;
    try {
      for (const id of Object.keys(pend)) if (await mandaUna(id) === 'corta') break;
    } catch (e) { fallo = true; /* sin red o sin la función en el servidor: queda pendiente */ }
    enviando = false; guarda();
    // lo que llegó mientras se enviaba (un fin, datos nuevos) no se queda esperando: si falló la red, con la espera normal; si no, ya
    if (Object.values(pend).some(c => c.eventos.length >= LOTE)) programa(true);
    else if (sucio && Object.keys(pend).length) programa(!fallo);
  }
  function recorta() { const ids = Object.keys(pend); while (ids.length > TOPE_PENDIENTE) delete pend[ids.shift()]; }
  const api = {
    // la cola de este juego; la común de antes se tira (no se sabe de qué juego era cada partida y mandarla a otra función la perdía igual)
    configurar: c => {
      cfg = c; clave = 'fansof-tel:' + c.rpc; pend = lee();
      try { localStorage.removeItem(VIEJA); } catch (e) { /* sin almacenamiento */ }
      if (Object.keys(pend).length) programa(false);
    },
    // lo mismo sin tirar la cola común vieja (ya la tira la instancia por defecto)
    _abre: c => { cfg = c; clave = 'fansof-tel:' + c.rpc; pend = lee(); if (Object.keys(pend).length) programa(false); },
    _manda: () => manda(),
    nueva: () => uuid(),
    // lo último que se sabe de la partida (se manda con el siguiente lote); fin = true cuando ya no habrá más
    estado(id, datos, fin) {
      if (!cfg || !id || automatico()) return; const c = caja(id); Object.assign(c.datos, datos); if (fin) c.fin = true;
      if (enviando) { sucio = true; c.v = (c.v || 0) + 1; }
      recorta(); guarda(); fin || c.eventos.length >= LOTE ? programa(true) : programa(false);
    },
    evento(id, e) { if (!cfg || !id || automatico()) return; const c = caja(id); c.eventos.push(e); if (enviando) { sucio = true; c.v = (c.v || 0) + 1; } recorta(); guarda(); },
    get activa() { return activa(); },
  };
  instancias.push(api);
  return api;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) instancias.forEach(i => i._manda()); });
  const defecto = crea();
  const publica = i => ({ nueva: i.nueva, estado: i.estado, evento: i.evento, get activa() { return i.activa; } });
  return Object.assign(publica(defecto), {
    configurar: defecto.configurar,
    // una cola independiente ({ rpc, flag, descripcion }) con la misma API, para quien no puede compartir la configuración de la de siempre (p. ej. TRAMOS)
    cola(c) { const i = crea(); i._abre(c); return publica(i); },
  });
})();

;
// Fans Of · TRAMOS: manda cómo acaba cada intento de un tramo (un nivel, una oleada, un jefe…) y los «raros» (cosas que no deberían pasar), anónimos, para ver en /gestion dónde un juego es demasiado difícil, fácil o se abandona (ADR 289).
// El juego lo configura una vez (TRAMOS.configurar({ juego, flag | grifo, abiertoSinFila, descripcion })) y luego: empieza(tramo) al arrancar el intento (devuelve un manejador) y fin(manejador o tramo, resultado, { margen, medidas }) al acabarlo; raro(nombre, detalle) para lo raro.
// Va por una cola propia de TELEMETRIA (rpc 'enviar_tramos'), así no pisa la configuración de otros usos (los escondidos de Pop). Solo manda si TELEMETRIA lo permitiría: flag abierto, DATOS.activo() y CUENTA.activa.
// El n.º de intento se cuenta en local por juego y tramo ('fansof-tramos:<juego>'): sube con cada intento mandado y vuelve a empezar al ganar el tramo, así «intento» = intentos hasta ganarlo.
// Lo inválido (fuera del contrato de datos) no se manda y avisa por consola solo en desarrollo. Contrato: docs del ADR 289 y servidor enviar_tramos.
'use strict';
const TRAMOS = (() => {
  const RESULTADOS = ['ganado', 'perdido', 'abandonado'], MAX_MEDIDAS = 8, MAX_INTENTO = 1000, MAX_SEGUNDOS = 86400;
  const RE = { juego: /^[a-z0-9-]{1,40}$/, tramo: /^[a-z0-9_.-]{1,40}$/, nombre: /^[a-z0-9_-]{1,40}$/, medida: /^[a-z_]{1,24}$/ };
  let cfg = null, cola = null, reloj = () => Date.now();
  const inicios = {}, raros = new Set();   // inicios: tramo → hora de inicio; raros: nombres ya mandados esta sesión

  // ---- lógica pura (sin reloj, azar, almacenamiento ni DOM) ----
  const finito = n => typeof n === 'number' && isFinite(n);
  // las medidas: objeto de como mucho 8 claves de nombre válido con números finitos; devuelve el motivo del fallo o ''
  function motivoMedidas(m) {
    const claves = Object.keys(m);
    if (claves.length > MAX_MEDIDAS) return 'más de ' + MAX_MEDIDAS + ' medidas';
    const mala = claves.find(k => !RE.medida.test(k) || !finito(m[k]));
    return mala ? 'medida «' + mala + '» inválida' : '';
  }
  // el motivo por el que un intento no vale, o '' si vale
  function motivoIntento(d) {
    if (!RE.juego.test(d.juego || '')) return 'juego inválido';
    if (!RE.tramo.test(d.tramo || '')) return 'tramo inválido';
    if (!RESULTADOS.includes(d.resultado)) return 'resultado inválido';
    if (d.margen !== null && !(finito(d.margen) && d.margen >= 0 && d.margen <= 1)) return 'margen fuera de 0..1';
    return motivoMedidas(d.medidas);
  }
  function motivoRaro(d) {
    if (!RE.juego.test(d.juego || '')) return 'juego inválido';
    return RE.nombre.test(d.nombre || '') ? '' : 'nombre inválido';
  }
  // el siguiente n.º de intento de un tramo y el contador que queda guardado (al ganar vuelve a empezar)
  function siguiente(cuentas0, tramo, resultado) {
    const n = Math.min(MAX_INTENTO, (cuentas0[tramo] || 0) + 1), nuevas = Object.assign({}, cuentas0);
    if (resultado === 'ganado') delete nuevas[tramo]; else nuevas[tramo] = n;
    return { intento: n, cuentas: nuevas };
  }
  const segundosDe = (t0, ahora) => t0 == null ? 0 : Math.max(0, Math.min(MAX_SEGUNDOS, Math.round((ahora - t0) / 1000)));
  const limpiaMedidas = m => (m && typeof m === 'object') ? m : {};
  function armaIntento(base, p) {
    const o = p.opciones || {};
    return Object.assign({ clase: 'tramo' }, base, {
      tramo: p.tramo, resultado: p.resultado, segundos: p.segundos, intento: p.intento,
      margen: o.margen == null ? null : o.margen, medidas: limpiaMedidas(o.medidas)
    });
  }
  const armaRaro = (base, nombre, detalle) => Object.assign({ clase: 'raro' }, base, { nombre, detalle: detalle == null ? null : String(detalle).replace(/\s+/g, ' ').slice(0, 200) });

  // ---- adaptador (navegador) ----
  const aviso = (motivo, que) => { if (typeof NUCLEO !== 'undefined' && NUCLEO.desarrollo && typeof console !== 'undefined') console.warn('TRAMOS: no se manda ' + que + ' (' + motivo + ')'); };
  const clave = () => 'fansof-tramos:' + cfg.juego;
  function leeCuentas() {
    try { const o = JSON.parse(localStorage.getItem(clave()) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }   // sin almacenamiento o dato roto: se empieza de cero
  }
  function guardaCuentas(c) {
    try { if (Object.keys(c).length) localStorage.setItem(clave(), JSON.stringify(c)); else localStorage.removeItem(clave()); } catch (e) { /* sin almacenamiento: el contador solo vale esta sesión */ }
  }
  const plataforma = () => (typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) ? 'movil' : 'pc';   // igual que errores.js, que lo calcula dentro de su función
  function base() {
    const v = typeof NUCLEO !== 'undefined' && NUCLEO.version ? NUCLEO.version : (typeof VERSION !== 'undefined' ? VERSION : '');
    return { juego: cfg.juego, version: String(v || '').slice(0, 24), alfa: typeof NUCLEO !== 'undefined' && !!NUCLEO.alfa, plataforma: plataforma() };
  }
  const manda = datos => { const id = cola.nueva(); cola.estado(id, datos, true); };
  const lista = () => !!cfg && !!cola && cola.activa;

  function configurar(c) {
    cfg = c;
    if (!c || !RE.juego.test(c.juego || '')) { aviso('juego inválido', 'nada: la configuración'); cola = null; return; }
    cola = TELEMETRIA.cola({ rpc: 'enviar_tramos', flag: c.flag, grifo: c.grifo, abiertoSinFila: c.abiertoSinFila, descripcion: c.descripcion || 'Mandar cómo acaba cada tramo' });
  }
  function empieza(tramo) { const h = { tramo, t0: reloj() }; inicios[tramo] = h.t0; return h; }
  // el intento se deja sin mandar ni contar (el jugador no llegó a tocar nada)
  function descarta(que) { const tramo = typeof que === 'string' ? que : (que && que.tramo); if (tramo) delete inicios[tramo]; }
  function fin(que, resultado, opciones) {
    if (!cfg) return false;
    const tramo = typeof que === 'string' ? que : (que && que.tramo);
    const t0 = que && typeof que === 'object' ? que.t0 : inicios[tramo];
    const o = opciones || {}, d = armaIntento(base(), { tramo, resultado, segundos: segundosDe(t0, reloj()), intento: 1, opciones: o });
    const motivo = motivoIntento(d);
    delete inicios[tramo];
    if (motivo) { aviso(motivo, 'el intento de «' + tramo + '»'); return false; }
    if (!lista()) return false;   // sin cuenta o con los datos apagados no se manda, y el contador no sube
    const s = siguiente(leeCuentas(), tramo, resultado);
    guardaCuentas(s.cuentas); d.intento = s.intento;
    manda(d); return true;
  }
  function raro(nombre, detalle) {
    if (!cfg) return false;
    const d = armaRaro(base(), nombre, detalle), motivo = motivoRaro(d);
    if (motivo) { aviso(motivo, 'el raro «' + nombre + '»'); return false; }
    if (raros.has(nombre) || !lista()) return false;
    raros.add(nombre); manda(d); return true;
  }
  return {
    configurar, empieza, descarta, fin, raro,
    // lo puro, abierto para probarlo y para quien quiera comprobar sus datos antes
    motivoIntento, motivoRaro, siguiente, segundosDe, armaIntento,
    // para los tests: reloj inyectable
    _reloj(f) { reloj = f || (() => Date.now()); },
  };
})();

;
// Fans Of · ERRORES: apunta en el servidor los fallos del código (error y promesa sin atender) y los errores que devuelve el servidor, para encontrarlos después.
// Cada fallo distinto se manda UNA vez por sesión y como mucho 10 por sesión. Sin cuenta de core (CUENTA.activa) o sin que el servidor tenga la función, no hace nada.
// Un invitado no deja nada que lo identifique; una cuenta vinculada sí (para buscar sus fallos en /gestion). Servidor: enviar_error y gestion_errores (servidor/51-errores.sql).
// El servidor de verdad lo llama cuenta.js al fallar una función: ERRORES.servidor(nombre, e). Lo demás se engancha solo.
'use strict';
const ERRORES = (() => {
  const TOPE = 10, vistos = new Set();
  let enviados = 0;
  const recorta = (t, n) => String(t == null ? '' : t).replace(/\s+/g, ' ').slice(0, n);
  function registrar(tipo, donde, mensaje, codigo) {
    if (typeof CAJA !== 'undefined') CAJA.suceso('error', { tipo, donde: recorta(donde, 40) });   // a la caja negra siempre, aunque luego no se envíe
    if (enviados >= TOPE || typeof CUENTA === 'undefined' || !CUENTA.activa || donde === 'enviar_error') return;
    if (typeof DATOS !== 'undefined' && !DATOS.activo()) return;   // el interruptor de «Datos de partida anónimos» manda: apagado, no sale nada
    const msg = recorta(mensaje, 300), clave = tipo + '|' + donde + '|' + msg;
    if (!msg || vistos.has(clave)) return;
    vistos.add(clave); enviados++;
    const d = {
      juego: (typeof AJUSTES !== 'undefined' && AJUSTES.id) || 'desconocido', version: recorta(NUCLEO.version, 24), alfa: !!NUCLEO.alfa,
      plataforma: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc', tipo, donde: recorta(donde, 120), codigo: recorta(codigo, 40), mensaje: msg
    };
    Promise.resolve().then(() => CUENTA.rpc('enviar_error', { p_datos: d })).catch(() => { /* sin la función o sin red: no pasa nada (enviar_error nunca se apunta a sí mismo) */ });
  }
  // un error de una función del servidor (HTTP 4xx/5xx con estado); los fallos de red (sin estado) no se apuntan: no llegarían
  function servidor(nombre, e) { if (e && e.estado && e.estado !== 401) registrar('servidor', nombre, (e && e.message) || e, e.estado); }
  window.addEventListener('error', ev => { if (ev && ev.message) registrar('js', ((ev.filename || '').split('/').slice(-2).join('/') || '?') + ':' + (ev.lineno || 0), ev.message); });
  window.addEventListener('unhandledrejection', ev => { const r = ev && ev.reason; registrar('promesa', 'promesa', (r && r.message) || r); });
  return { registrar, servidor };
})();

;
// Fans Of · CIERRES: apunta en Errores (tipo «cierre») cuando la app de Android se cerró sola, sin que el jugador saliera (tarea 771, ADR 387).
// Un cierre así (Android mata el motor web por memoria, o el motor falla) no deja ningún error de JS: solo se nota al volver a abrir.
// Cómo: mientras el juego está a la vista guarda una marca («abierta desde…, último toque…, memoria…») y la renueva cada poco; al salir o pasar a
// segundo plano la borra. Si al abrir la marca sigue ahí, la vez anterior se cerró sin salir: se manda UNA fila a ERRORES en cuanto hay cuenta.
// Solo en la app de Android (NUCLEO.nativa): en el navegador, cerrar la pestaña no siempre avisa y daría cierres de mentira.
// Nada personal: minutos, megas y el id del último botón tocado (de la caja negra, que ya solo deja pasar ids).
// CIERRES.crear(d) es la lógica sin página (para los tests); el final de este archivo la conecta con la app.
'use strict';
const CIERRES = (() => {
  const CADA_MS = 15000;   // cada cuánto se renueva la marca (lo que se pierde como mucho del tiempo abierta)
  const MIN_MS = 60000;

  // el texto de la fila: corto y por tramos, para que en /gestion se agrupen los cierres parecidos
  function texto(m) {
    const min = Math.max(0, Math.round(((m.visto || 0) - (m.desde || 0)) / MIN_MS));
    const partes = ['Se cerró sin salir tras ' + (min < 1 ? 'menos de 1 min' : '~' + min + ' min') + ' abierta'];
    if (m.mem > 0) partes.push('JS ' + (Math.round(m.mem / 25) * 25) + ' MB');
    if (m.ultimo) partes.push('último toque ' + m.ultimo);
    return partes.join(' · ');
  }

  // d: { lee(), guarda(m), borra(), ahora(), medida() → { mem, ultimo }, puedeEnviar(), envia(donde, mensaje) }
  function crear(d) {
    let desde = d.ahora(), pendiente = null;
    function marca() { const x = d.medida() || {}; d.guarda({ desde, visto: d.ahora(), mem: x.mem || 0, ultimo: x.ultimo || '' }); }
    function abre() {
      const previa = d.lee();
      pendiente = previa && typeof previa.desde === 'number' ? previa : null;
      desde = d.ahora();
      marca();
      return !!pendiente;
    }
    function sale() { d.borra(); }
    function vuelve() { desde = d.ahora(); marca(); }
    function intenta() {
      if (!pendiente || !d.puedeEnviar()) return false;
      d.envia('cierre-app', texto(pendiente));
      pendiente = null;
      return true;
    }
    return { abre, marca, sale, vuelve, intenta, pendiente: () => !!pendiente };
  }
  return { crear, texto, CADA_MS };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined' && typeof NUCLEO !== 'undefined' && NUCLEO.nativa) {
  (() => {
    const CLAVE = 'fansof-cierre-' + ((typeof AJUSTES !== 'undefined' && AJUSTES.id) || 'juego');
    const ultimoToque = () => {
      if (typeof CAJA === 'undefined') return '';
      const s = CAJA.sucesos().slice().reverse().find(x => x.k === 'toque' && x.d && x.d.id);
      return s ? s.d.id : '';
    };
    const c = CIERRES.crear({
      lee: () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
      guarda: m => { try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch (e) { /* sin sitio: este cierre no se sabrá */ } },
      borra: () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* ídem */ } },
      ahora: () => Date.now(),
      medida: () => ({ mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0, ultimo: ultimoToque() }),
      puedeEnviar: () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && typeof ERRORES !== 'undefined',
      envia: (donde, mensaje) => ERRORES.registrar('cierre', donde, mensaje),
    });
    if (c.abre()) {   // la cuenta tarda en estar lista: se prueba cada 5 s durante 2 min
      let veces = 0;
      const t = setInterval(() => { if (c.intenta() || ++veces >= 24) clearInterval(t); }, 5000);
    }
    setInterval(() => { if (!document.hidden) c.marca(); }, CIERRES.CADA_MS);
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.sale(); else c.vuelve(); });
    window.addEventListener('pagehide', c.sale);
  })();
}
if (typeof module !== 'undefined') module.exports = CIERRES;

;
// Fans Of · CORE · LOS JUEGOS DE LA PORTADA Y DEL ANUNCIO · cómo sale cada juego tras aplicar los cambios de /gestion → Juegos (tabla juego_portada) sobre el catálogo del repo (ADR 203). Regla pura: sin pantalla, almacenamiento, reloj, azar ni red.
// Entrada: el catálogo (biblioteca/juegos.json: { id, estado: 'vivo'|'alfa'|'archivo', favorito }), las filas de juego_portada
// ({ juego, plataforma: 'alfa'|'web', seccion, en_portada, en_anuncio }; null = lo del repo) y la plataforma que se pinta ('alfa' o 'web').
//   seccion    → la de la fila o, si no trae, la del repo: 'archivo' si está archivado; si no, 'favoritos' si es favorito; si no, 'prototipos'.
//   enPortada  → la fila (o sí); en la web, un juego solo de alfa nunca sale.
//   enAnuncio  → la fila (o sí), pero solo si puedeAnuncio: el anuncio solo se enciende para un juego que se ve (Arkioner, 22-11-2026).
//   motivo     → por qué no puede anunciarse, el primero que aplique en este orden: 'sin_publicar' (estado alfa, en cualquier plataforma),
//                'fuera_de_portada' y 'archivo' (en el Archivo del panel o archivado en el repo: el anuncio solo elige los vivos del repo). null si puede.
// Una fila con valores que no valen (sección o plataforma desconocida, algo que no es booleano) cuenta como null; la de un juego que no está en el catálogo se ignora.
'use strict';
const JUEGOS_PORTADA = (() => {
  const SECCIONES = ['favoritos', 'prototipos', 'archivo'];
  const PLATAFORMAS = ['alfa', 'web'];
  const CAMPOS = ['seccion', 'en_portada', 'en_anuncio'];
  const VACIA = Object.freeze({ seccion: null, en_portada: null, en_anuncio: null });

  const bool = v => (typeof v === 'boolean' ? v : null);
  // La fila con solo lo que vale; lo demás, null.
  const limpia = fila => Object.freeze({
    seccion: SECCIONES.includes(fila && fila.seccion) ? fila.seccion : null,
    en_portada: bool(fila && fila.en_portada),
    en_anuncio: bool(fila && fila.en_anuncio),
  });
  const conValor = fila => CAMPOS.some(c => fila[c] !== null);

  // { idDelJuego: fila limpia } con las filas de esa plataforma; si un juego repite fila, gana la última.
  const filasDe = (filas, plataforma) => {
    const mapa = new Map();
    for (const f of filas || []) {
      if (f && f.plataforma === plataforma && PLATAFORMAS.includes(plataforma)) mapa.set(f.juego, limpia(f));
    }
    return mapa;
  };

  const seccionDelRepo = juego => {
    if (juego.estado === 'archivo') return 'archivo';
    return juego.favorito ? 'favoritos' : 'prototipos';
  };

  const motivoDe = (juego, seccion, enPortada) => {
    if (juego.estado === 'alfa') return 'sin_publicar';
    if (!enPortada) return 'fuera_de_portada';
    if (seccion === 'archivo' || juego.estado === 'archivo') return 'archivo';   // el anuncio solo elige entre los vivos del repo (promo-juegos.js)
    return null;
  };

  const ajusta = (juego, fila, plataforma) => {
    const seccion = fila.seccion ?? seccionDelRepo(juego);
    const enPortada = (fila.en_portada ?? true) && !(plataforma === 'web' && juego.estado === 'alfa');
    const motivo = motivoDe(juego, seccion, enPortada);
    const puedeAnuncio = motivo === null;
    return Object.freeze({
      id: juego.id, seccion, enPortada,
      enAnuncio: puedeAnuncio && (fila.en_anuncio ?? true),
      puedeAnuncio, motivo, cambiado: conValor(fila),
    });
  };

  // Cómo sale cada juego del catálogo, en su orden. Lista y elementos congelados.
  const aplica = (catalogo, filas, plataforma) => {
    const mapa = filasDe(filas, plataforma);
    return Object.freeze((catalogo || []).map(j => ajusta(j, mapa.get(j.id) || VACIA, plataforma)));
  };

  // Los ids que pueden salir en nuestro anuncio en esa plataforma.
  const anunciables = (catalogo, filas, plataforma) => aplica(catalogo, filas, plataforma).filter(a => a.enAnuncio).map(a => a.id);

  // ¿«Pasar a la web» cambiaría algo? Compara lo que vale de cada fila; sin fila = todo null.
  const difiere = (filaAlfa, filaWeb) => {
    const a = limpia(filaAlfa), w = limpia(filaWeb);
    return CAMPOS.some(c => a[c] !== w[c]);
  };

  return Object.freeze({ aplica, anunciables, difiere });
})();

;
// Fans Of · CORE · LOS CAMBIOS DE /gestion → Juegos (tabla juego_portada, ADR 203): las filas que la portada y nuestro anuncio aplican encima del catálogo del repo.
// Adaptador: la tabla se pide una sola vez al cargar (por REST y sin sesión) y la última respuesta se guarda en el navegador, como los flags (flags.js).
//   filas()       → las filas guardadas, al instante (sin esperar a la red); sin nada guardado, ninguna (= todo como en el repo).
//   plataforma()  → 'alfa' en la copia de pruebas; si no, 'web' (la app de Android cuenta como web).
//   alCambiar(fn) → fn() cuando llegan filas distintas de las guardadas; si no cambian, no avisa.
// Sin red, con un error o con algo que no es la lista de filas se queda con lo guardado. ?sinflags (el comparador de partidas) no pide nada.
// La regla de qué hace cada fila está en juegos-portada.js (JUEGOS_PORTADA).
'use strict';
const JUEGOS_PORTADA_DATOS = (() => {
  const GUARDADO = 'fansof-juego-portada';
  const URL_TABLA = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/juego_portada?select=juego,plataforma,seccion,en_portada,en_anuncio&order=juego,plataforma';   // en orden: el mismo contenido no cuenta como cambio
  const CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
  const oyentes = [];
  // solo filas con juego y plataforma de texto; lo demás de cada fila lo limpia la regla
  const validas = d => (Array.isArray(d) ? d.filter(f => f && typeof f === 'object' && typeof f.juego === 'string' && typeof f.plataforma === 'string') : null);
  const leer = () => {
    try { return validas(JSON.parse(localStorage.getItem(GUARDADO) || 'null')) || []; } catch (e) { return []; /* sin almacenamiento o guardado roto: como el repo */ }
  };
  let filas = Object.freeze(leer());

  const guardar = l => { try { localStorage.setItem(GUARDADO, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const recibe = datos => {
    const nuevas = validas(datos);
    if (!nuevas) return;   // no es la lista de filas: se queda lo guardado
    const cambio = JSON.stringify(nuevas) !== JSON.stringify(filas);
    filas = Object.freeze(nuevas); guardar(nuevas);
    if (cambio) oyentes.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  };
  const pide = () => {
    if (typeof fetch !== 'function' || !/^https?:$/.test(location.protocol) || /[?&]sinflags\b/.test(location.search)) return;
    RED_TOPE.pideTexto(URL_TABLA, { cache: 'no-store', headers: { apikey: CLAVE } })   // el tope cubre también el cuerpo
      .then(({ r, cuerpo }) => { if (!r.ok) throw new Error('juego_portada ' + r.status); return JSON.parse(cuerpo); })
      .then(recibe, () => { /* sin red, 404 o JSON roto: se queda lo guardado */ });
  };
  const plataforma = () => (typeof NUCLEO !== 'undefined' && NUCLEO.alfa ? 'alfa' : 'web');
  pide();
  return Object.freeze({ filas: () => filas, plataforma, alCambiar: fn => { oyentes.push(fn); } });
})();

;
// Fans Of · PROMO · las REGLAS de qué juego nuestro enseña el anuncio propio (ADR 109), sin pantalla, red ni azar propio: las usa promo-juegos.js.
// Salen todos los juegos vivos menos aquel en el que se está, y más a menudo los más votados, por escalones: los 4 con más puntos pesan 3,
// los demás con algún punto pesan 2 y los que no tienen ninguno pesan 1 (así un prototipo recién llegado sigue saliendo).
// Los puntos son los de «Los más pedidos» de la portada (votos_destacados, ADR 103): { idDelJuego: { puntos, ultimo } }. Sin votos, todos pesan igual.
// También valida el catálogo de juegos (biblioteca/juegos.json, ADR 198): solo pasan los «vivo» bien formados; un registro malo se ignora y no tira el resto.
'use strict';
const PROMO_REGLAS = (() => {
  const PESOS = Object.freeze({ cabeza: 3, votado: 2, resto: 1 }), CABEZA = 4;
  const puntos = (votos, id) => { const v = votos && votos[id]; return Math.max(0, Number(v && v.puntos) || 0); };
  const llegada = (votos, id) => { const v = votos && votos[id]; return Date.parse(v && v.ultimo) || 0; };
  // los ids que van en cabeza: los 4 con más puntos; si empatan, quien llegó más tarde a ellos y, si aún empatan, el primero de la lista (como en la portada)
  const cabeza = (ids, votos) => ids
    .map((id, orden) => ({ id, orden, p: puntos(votos, id), t: llegada(votos, id) }))
    .filter(x => x.p > 0)
    .sort((a, b) => b.p - a.p || b.t - a.t || a.orden - b.orden)
    .slice(0, CABEZA).map(x => x.id);
  // candidatos: [{ id, peso }] de todos menos el juego actual
  const pesos = (ids, votos, actual) => {
    const l = ids.filter(id => id !== actual), arriba = new Set(cabeza(l, votos));
    return l.map(id => ({ id, peso: arriba.has(id) ? PESOS.cabeza : puntos(votos, id) > 0 ? PESOS.votado : PESOS.resto }));
  };
  // el id que toca con ese número de azar (de 0 a 1, sin llegar a 1); null si no hay a quién enseñar
  const elige = (ids, votos, actual, azar) => {
    const l = pesos(ids, votos, actual), total = l.reduce((s, x) => s + x.peso, 0);
    if (!total) return null;
    let r = Math.min(Math.max(Number(azar) || 0, 0), 0.999999999) * total;
    for (const x of l) { if (r < x.peso) return x.id; r -= x.peso; }
    return l[l.length - 1].id;
  };
  // ---- el catálogo de juegos (ADR 198): son datos de fuera, así que se mira cada campo ----
  const ID = /^[a-z0-9-]+$/, CAPTURA = /^[a-z0-9-]+\.jpg$/;
  const esTexto = t => typeof t === 'string' && t.trim() !== '';
  const capturasBuenas = c => Array.isArray(c) && c.length > 0 && c.every(x => typeof x === 'string' && CAPTURA.test(x));
  const identidadBuena = j => esTexto(j.nombre) && typeof j.id === 'string' && ID.test(j.id);
  const marcasBuenas = j => typeof j.cartel === 'boolean' && typeof j.favorito === 'boolean';
  const vivoBueno = j => !!j && typeof j === 'object' && j.estado === 'vivo' && identidadBuena(j) && capturasBuenas(j.capturas) && marcasBuenas(j);
  const congela = j => Object.freeze({ id: j.id, nombre: j.nombre, capturas: Object.freeze([...j.capturas]), cartel: j.cartel, favorito: j.favorito });
  // los juegos vivos y bien formados, congelados y en el orden del catálogo (un id repetido cuenta una vez); si no es el catálogo, una lista vacía
  const catalogo = datos => {
    const lista = datos && typeof datos === 'object' && Array.isArray(datos.juegos) ? datos.juegos : [], vistos = new Set(), buenos = [];
    for (const j of lista) if (vivoBueno(j) && !vistos.has(j.id)) { vistos.add(j.id); buenos.push(congela(j)); }
    return Object.freeze(buenos);
  };
  return { PESOS, cabeza, pesos, elige, catalogo };
})();
if (typeof module !== 'undefined') module.exports = PROMO_REGLAS;

;
// Fans Of · PROMO de nuestros juegos: nuestro anuncio enseña la ficha de OTRO juego activo (al azar, nunca el actual) y su botón «Ver juego»
// abre su ficha en la biblioteca de la web. Cada juego solo llama a PROMO.html() y PROMO.enlaza(raiz).
// Los juegos salen del catálogo biblioteca/juegos.json (ADR 198), que se pide una vez al cargar: salen los vivos (sin alfa ni Archivo) y más a menudo los más
// votados; la regla y la validación del catálogo están en promo-reglas.js (ADR 109). Un juego que /gestion → Juegos quita del anuncio no sale (ADR 203).
// Sin catálogo, html() devuelve '' y sale el anuncio de prueba.
'use strict';
const PROMO = (() => {
  const nativa = () => !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  // la biblioteca está dos carpetas por encima del juego (también en /alfa/); en la app de Android, la web de verdad
  const base = () => nativa() ? 'https://fansof.games/' : '../../';
  // el catálogo de juegos: se pide una sola vez, al cargar el script y sin esperar a la cuenta.
  // estado: 'cargando' → 'listo' | 'sin-catalogo' (sin fetch, sin red, 404, JSON que no vale o ningún juego vivo bueno)
  let juegos = [], estado = 'cargando';
  const sinCatalogo = () => { juegos = []; estado = 'sin-catalogo'; };
  const recibe = datos => { juegos = PROMO_REGLAS.catalogo(datos); estado = juegos.length ? 'listo' : 'sin-catalogo'; };
  const pideCatalogo = () => {
    if (typeof fetch !== 'function') { sinCatalogo(); return; }
    estado = 'cargando';
    fetch(base() + 'biblioteca/juegos.json').then(r => { if (!r.ok) throw new Error('catálogo ' + r.status); return r.json(); })
      .then(recibe, sinCatalogo);   // solo la red, el 404 o un JSON roto dejan sin catálogo; un fallo de programación en recibe sale a la caja negra
  };
  pideCatalogo();
  // paso aparte: los candidatos del anuncio, o sea los vivos válidos del catálogo (PROMO_REGLAS.catalogo) que los cambios de /gestion → Juegos dejan anunciar
  // en esta plataforma (JUEGOS_PORTADA.anunciables con las filas de JUEGOS_PORTADA_DATOS, ADR 203); sus ids van luego a PROMO_REGLAS.elige.
  const candidatos = () => {
    const vivos = juegos.map(j => ({ id: j.id, estado: 'vivo', favorito: j.favorito }));
    const si = new Set(JUEGOS_PORTADA.anunciables(vivos, JUEGOS_PORTADA_DATOS.filas(), JUEGOS_PORTADA_DATOS.plataforma()));
    return juegos.filter(j => si.has(j.id));
  };
  // los votos públicos de la portada (solo números): se piden una vez por sesión, la primera vez que hace falta; sin ellos todos pesan igual
  let votos = null, pedidos = false;
  const pideVotos = () => {
    if (pedidos || typeof CUENTA === 'undefined' || !CUENTA.activa) return;
    pedidos = true;
    // sin red o con una respuesta que no es el mapa { id: { puntos, ultimo } }: al azar sin pesos, y se reintenta en el siguiente anuncio
    CUENTA.rpc('votos_destacados', {}).then(d => { if (d && typeof d === 'object' && !Array.isArray(d)) votos = d; else pedidos = false; }).catch(() => { pedidos = false; });
  };
  const elige = () => { pideVotos(); const id = PROMO_REGLAS.elige(candidatos().map(j => j.id), votos, AJUSTES.id, Math.random()); return candidatos().find(j => j.id === id) || null; };
  const escapa = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // el anuncio (vacío si no hay catálogo o no hay otro juego): la ficha del juego para el anuncio propio (tarea 845): un fondo difuminado, el marco con el pase
  // de imágenes (el cartel primero y sus capturas después; nada lo tapa), sus puntos, y debajo el nombre, la marca y el botón «Ver juego». Uno nuevo cada vez.
  // Su aspecto está en core/css/anuncio-propio.css. Sin catálogo (por ejemplo, sin red al abrir el juego) se vuelve a pedir en el siguiente anuncio, como los votos.
  const html = () => {
    if (estado === 'sin-catalogo') pideCatalogo();
    const j = elige(); if (!j) return '';
    const r = `${base()}biblioteca/`, fotos = (j.cartel ? [`${r}anuncios/${j.id}.jpg`] : []).concat(j.capturas.map(c => `${r}capturas/${c}`));
    const sl = fotos.map((f, i) => `<div class="promo-sl${i ? '' : ' on'}" style="background-image:url('${f}')"><img src="${f}" alt="" onerror="this.parentNode.remove()"></div>`).join('');
    const puntos = fotos.length > 1 ? `<div class="promo-puntos">${fotos.map((f, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : '';
    return `<div class="promo-ad" data-promo="${j.id}"><div class="promo-fondo" style="background-image:url('${fotos[0]}')"></div>`
      + `<div class="promo-marco"><div class="promo-pase">${sl}</div></div>${puntos}`
      + `<div class="promo-ficha"><div class="promo-pie"><b>${escapa(j.nombre)}</b>${j.favorito ? '' : `<i class="promo-marca">${tr('PROTOTIPO')}</i>`}</div>`
      + `<a class="promo-ver" href="${base()}#juego-${j.id}" target="_blank" rel="noopener">${tr('Ver juego')}</a></div></div>`;
  };
  // las imágenes pasan solas cada pocos segundos y sus puntos las siguen (si alguna no cargó y se quitó, sobran puntos: se quitan los de más); el pase se para al desaparecer el anuncio
  const pase = a => {
    if (!a.querySelector('.promo-sl.on')) { const f = a.querySelector('.promo-sl'); if (f) f.classList.add('on'); }
    const t = setInterval(() => {
      if (!a.isConnected) { clearInterval(t); return; }
      const l = a.querySelectorAll('.promo-sl'), p = [...a.querySelectorAll('.promo-puntos i')];
      p.slice(l.length).forEach(x => x.remove());
      if (l.length < 2) return;
      const k = [...l].findIndex(x => x.classList.contains('on')), n = (k + 1) % l.length;
      l[k].classList.remove('on'); l[n].classList.add('on');
      p.forEach((x, i) => x.classList.toggle('on', i === n));
    }, 2000);
  };
  // en la app de Android el enlace interno no sirve: se abre en el navegador externo
  const enlaza = raiz => {
    const a = raiz && raiz.querySelector('[data-promo]'); if (!a) return;
    pase(a);
    const ver = a.querySelector('.promo-ver'); if (!ver) return;
    ver.onclick = e => {
      if (typeof play === 'function') play('select');
      if (!nativa()) return;
      e.preventDefault();
      const Br = window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (Br && Br.open) Br.open({ url: ver.href }); else window.open(ver.href, '_system');
    };
  };
  if (typeof hook === 'function') hook('cuenta', pideVotos);   // con la sesión lista, para que ya el primer anuncio salga con sus pesos
  return { elige, html, enlaza, estado: () => estado };
})();

;
// Fans Of · ANUNCIOS: la capa común para ver un anuncio con premio (docs/guia/core/anuncios.md, ADR 012).
// Un juego solo llama a `await ANUNCIOS.ver('sitio')` y, si devuelve { visto: true }, da el premio. Cupos, premio y servidor son del juego.
// Quién sirve el anuncio: AdMob dentro de la app de Android, H5 Games Ads (AdSense) en la web, y NUESTRO anuncio (el de Microblizz) cuando el flag
// «anuncios» está cerrado o el de verdad no puede cargarse (sin relleno, sin red, bloqueador, sin permiso, sin claves). Así el jugador nunca se queda sin premio.
// Siempre anuncios no personalizados; solo con premio y porque el jugador pulsa; nunca en mitad de la partida. En la web, además, de contenido infantil;
// en la app (público 13+) sin esa marca y con el mensaje de consentimiento de Google en Europa (ADR 409).
// Las claves no van aquí: están en la config del servidor, clave `anuncios` ({ h5: { cliente: 'ca-pub-…', prueba: true }, admob: { unidades: { <juego>: 'ca-app-pub-…/…' } } }):
// cada app de AdMob tiene sus unidades, así que la unidad es la del juego (AJUSTES.id, ADR 409).
// En la app la sirve el plugin nativo `Anuncios` (android-app/…/Anuncios.java): mostrarRecompensa({ unidad }) → { visto } | { cerrado }; privacidad() → { requerida };
// abrePrivacidad(). Sin él, cae a nuestro anuncio.
'use strict';
const ANUNCIOS = (() => {
  const SEG = 15;                // lo que dura nuestro anuncio: como uno de verdad, para medir si la gente está dispuesta a verlo (ADR 106)
  const ESPERA_H5 = 15000;       // si la web no responde en tanto, se da por no cargado (Google tarda más de 8 s en preparar el primero: tarea 844)
  const GRACIA_MS = 600;         // lo que la capa del anuncio ignora los toques al salir (un doble toque no la atraviesa)
  const CLAVE_PERMISO = 'fansof-anuncios';   // 'si' | 'no': el permiso para cargar anuncios de Google en la web (nada de Google se carga sin él)
  const abierto = () => NUCLEO.grifo('anuncios', 'Anuncios de verdad (AdMob en la app, H5 Games Ads en la web); cerrado, solo el anuncio propio', false);   // grifo permanente (ADR 396); cerrado sin fila
  const config = () => NUCLEO.configRemota('anuncios') || {};
  const permiso = () => { try { return localStorage.getItem(CLAVE_PERMISO) || ''; } catch (e) { return ''; } };
  const guardaPermiso = v => { try { localStorage.setItem(CLAVE_PERMISO, v); } catch (e) { /* vale para esta sesión */ } };
  let ultimo = null;             // { sitio, via, motivo } del último anuncio, para pruebas y para medir cuánto cae a la reserva

  // ---------- AdMob (app de Android) ----------
  const admob = (() => {
    let P = null;
    // la app no carga @capacitor/core: su puente da los plugins en Capacitor.Plugins y no siempre trae registerPlugin (como pagos.js y actualizar.js;
    // allí se vio en la tarea 777 y aquí en la 654). Solo se recuerda cuando lo encuentra: si se mira antes de que el puente esté listo, se vuelve a mirar en el siguiente anuncio.
    const plugin = () => {
      if (P) return P;
      const C = window.Capacitor;
      if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform() || typeof C.isPluginAvailable !== 'function' || !C.isPluginAvailable('Anuncios')) return false;
      P = (typeof C.registerPlugin === 'function' ? C.registerPlugin('Anuncios') : C.Plugins && C.Plugins.Anuncios) || null;
      return P || false;
    };
    // la unidad con premio de ESTE juego: cada juego es su propia app en AdMob y una unidad solo sirve en su app
    const unidad = () => { const u = (config().admob || {}).unidades || {}; const id = typeof AJUSTES !== 'undefined' && AJUSTES ? AJUSTES.id : ''; return (id && typeof u[id] === 'string') ? u[id] : ''; };
    return {
      nombre: 'admob',
      plugin,
      motivoNo: () => !NUCLEO.nativa ? 'no_app' : !plugin() ? 'sin_plugin' : !unidad() ? 'sin_claves' : '',
      async mostrar(sitio, op) { const r = await plugin().mostrarRecompensa({ unidad: unidad(), menor: !!op.menor }); return r && r.visto ? 'visto' : r && r.cerrado ? 'cerrado' : 'fallo'; },
    };
  })();

  // ---------- H5 Games Ads (web) ----------
  const h5 = (() => {
    let cargado = null;
    const cargar = cliente => cargado || (cargado = new Promise((ok, mal) => {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adBreak = window.adConfig = o => { window.adsbygoogle.push(o); };
      const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cliente);
      s.dataset.adClient = cliente; s.dataset.tagForChildDirectedTreatment = '1'; s.dataset.tagForUnderAgeOfConsent = '1';
      if (config().h5.prueba) s.dataset.adbreakTest = 'on';
      s.onload = () => { window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); ok(); }; s.onerror = () => { cargado = null; s.remove(); mal(new Error('bloqueado')); };
      document.head.append(s);
    }));
    // con el permiso ya dado, el anuncio se prepara al abrir el juego para que esté listo cuando el jugador lo pida (tarea 844)
    const precarga = () => {
      if (NUCLEO.nativa || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || !abierto() || !config().h5 || !config().h5.cliente || permiso() !== 'si') return null;
      return cargar(config().h5.cliente).catch(() => 'bloqueado');   // bloqueado: ver() lo vuelve a probar y, si no, sale el nuestro
    };
    return {
      nombre: 'h5',
      precarga,
      motivoNo: () => NUCLEO.nativa ? 'es_app' : !config().h5 || !config().h5.cliente ? 'sin_claves' : permiso() === 'no' ? 'sin_permiso' : '',
      async mostrar(sitio) {
        await cargar(config().h5.cliente);
        return new Promise(fin => {
          let visto = false, cerrado = false, vencido = false;
          const cierre = setTimeout(() => { vencido = true; fin('fallo'); }, ESPERA_H5);
          window.adBreak({
            type: 'reward', name: String(sitio),
            // el jugador ya ha pulsado «ver anuncio»; si Google llega tarde, ya ha salido el nuestro y no se pone otro encima
            beforeReward: mostrarAnuncio => { if (vencido) return; clearTimeout(cierre); mostrarAnuncio(); },
            // Google exige adViewed y adDismissed en un anuncio con premio: sin adDismissed rechaza la petición («Invalid placement config») y nunca contesta
            adViewed: () => { visto = true; },
            adDismissed: () => { cerrado = true; },
            adBreakDone: info => { if (vencido) return; clearTimeout(cierre); fin(visto || (info && info.breakStatus === 'viewed') ? 'visto' : cerrado || (info && info.breakStatus === 'dismissed') ? 'cerrado' : 'fallo'); },
          });
        });
      },
    };
  })();

  // ---------- pantallas: nuestro anuncio y la pregunta del permiso ----------
  // la capa no hace caso a los toques de su primer instante (GRACIA_MS): el segundo toque de un doble toque en el botón que la abre
  // caía en el enlace del anuncio y sacaba al jugador del juego (tarea #180, ADR 167)
  let abiertaEn = 0;
  const escudo = ov => ov.addEventListener('click', e => {
    const pasado = Date.now() - abiertaEn;
    if (pasado < 0 || pasado >= GRACIA_MS) return;   // con el reloj del sistema cambiado hacia atrás, nunca deja la capa sin responder
    e.preventDefault(); e.stopPropagation();
  }, true);
  const capa = html => {
    let ov = document.getElementById('anuncio-capa');
    if (!ov) { document.body.insertAdjacentHTML('beforeend', '<section id="anuncio-capa" class="en-ad" role="dialog" hidden></section>'); ov = document.getElementById('anuncio-capa'); escudo(ov); }
    abiertaEn = Date.now();
    ov.setAttribute('aria-label', tr('Anuncio')); ov.innerHTML = html; ov.hidden = false; return ov;
  };
  const cierra = () => { const ov = document.getElementById('anuncio-capa'); if (ov) ov.hidden = true; };

  // en la web, antes de cargar nada de Google se pide permiso una vez (la respuesta se guarda en este navegador)
  const pidePermiso = () => new Promise(fin => {
    const ov = capa(`<div class="en-ad-card"><span class="en-ad-flag">${tr('ANUNCIO')}</span><p>${tr('¿Ver anuncios de Google a cambio de premios? Nunca son personalizados y siempre los eliges tú.')}</p><button class="btn-big ol" data-si>${tr('SÍ, VER ANUNCIOS')}</button><button class="btn-link" data-no>${tr('No, gracias')}</button></div>`);
    ov.querySelector('[data-si]').onclick = () => { guardaPermiso('si'); cierra(); fin(true); };
    ov.querySelector('[data-no]').onclick = () => { guardaPermiso('no'); cierra(); fin(false); };
  });

  // nuestro anuncio (tarea 845): arriba la marca ANUNCIO y un reloj con la cuenta atrás; en medio la ficha de otro juego nuestro (PROMO), que nada tapa;
  // abajo el botón del premio y «Cerrar sin premio». Su aspecto está en core/css/anuncio-propio.css. `motivo` vacío = anuncio de prueba con el grifo cerrado.
  // `codigo`: lo que contestó Google al fallar (p. ej. «sin_relleno:3») o, si no llegó a pedirse, el motivo (p. ej. «sin_plugin»), al final de la nota.
  const propio = (motivo, codigo = '') => new Promise(fin => {
    const nota = (motivo ? tr('Este anuncio es nuestro: el de verdad no ha podido cargar.') : tr('Anuncio de prueba. En la app de Google Play aquí saldrá un anuncio de verdad.'))
      + (codigo ? ` (${codigo})` : '');
    const ov = capa(`<div class="en-ad-propio"><div class="en-ad-arriba"><span class="en-ad-flag">${tr('ANUNCIO')}</span><div class="en-ad-reloj" data-reloj><b></b></div></div>`
      + `<div class="en-ad-medio" data-medio></div>`
      + `<div class="en-ad-abajo"><button class="btn-big ol en-ad-ok" data-ok disabled>…</button><button class="en-ad-cierra" data-no>${tr('Cerrar sin premio')}</button><small>${nota}</small></div></div>`);
    const medio = ov.querySelector('[data-medio]'), ficha = PROMO.html();
    medio.innerHTML = ficha || `<p class="en-ad-lema">${tr('Un mensaje de nuestros patrocinadores… que somos nosotros.')}</p>`;   // sin catálogo, solo la frase
    PROMO.enlaza(medio);
    const ok = ov.querySelector('[data-ok]'), reloj = ov.querySelector('[data-reloj]'), cifra = reloj.querySelector('b'); let t = SEG, corre = 0;
    if (typeof play === 'function') play('select');
    const tic = () => {
      reloj.style.setProperty('--en-ad-p', ((SEG - t) / SEG * 100) + '%');
      if (t > 0) { cifra.textContent = String(t); ok.textContent = tr('El premio llega en {t}…', { t }); t--; corre = setTimeout(tic, 1000); return; }
      cifra.textContent = ''; reloj.setAttribute('data-listo', ''); ok.disabled = false; ok.textContent = tr('RECOGER PREMIO'); if (typeof play === 'function') play('levelup');
    };
    tic();
    ok.onclick = () => { if (t > 0) return; cierra(); if (typeof play === 'function') play('crown'); fin(true); };
    ov.querySelector('[data-no]').onclick = () => { clearTimeout(corre); cierra(); if (typeof play === 'function') play('select'); if (typeof toast === 'function') toast(tr('Anuncio cerrado: sin premio')); fin(false); };
  });

  // el código del fallo que da el plugin («sin_relleno:3», «no_se_pudo_mostrar:1»…): solo si tiene esa forma, para no pintar en la nota un texto cualquiera
  const codigoDe = e => { const m = e && typeof e.message === 'string' ? e.message : ''; return /^[a-z_]{1,30}(:-?\d{1,6})?$/.test(m) ? m : ''; };

  // ---------- la llamada de los juegos ----------
  // `op.menor`: el juego sabe que el jugador es menor (lo dijo él); en la app, Google lo trata como menor de la edad de consentimiento (ADR 409).
  // Devuelve { visto, via, motivo }: `visto` = dale el premio; `via` = 'admob' | 'h5' | 'propio' | 'prueba'; `motivo` = por qué cayó a nuestro anuncio.
  let enCurso = false;
  async function ver(sitio, op = {}) {
    if (enCurso) return { visto: false, via: '', motivo: 'ocupado' };   // un segundo toque mientras se espera no pide otro anuncio ni da dos premios
    enCurso = true;
    try { return await verUno(sitio, op); } finally { enCurso = false; }
  }
  async function verUno(sitio, op) {
    const fin = (visto, via, motivo) => { ultimo = { sitio, via, motivo: motivo || '' }; if (typeof fire === 'function') { try { fire('anuncio', ultimo); } catch (e) { /* el juego no lo escucha */ } } return { visto, via, motivo: motivo || '' }; };
    if (!abierto()) return fin(await propio(''), 'prueba');
    const ad = NUCLEO.nativa ? admob : h5;
    let motivo = ad.motivoNo(), codigo = '';
    if (!motivo && ad === h5 && permiso() !== 'si' && !(await pidePermiso())) motivo = 'sin_permiso';
    if (!motivo) {
      let r = 'fallo';
      if (ad === h5) capa(`<div class="en-ad-card"><span class="en-ad-flag">${tr('ANUNCIO')}</span><p>${tr('Cargando anuncio…')}</p></div>`);   // Google puede tardar unos segundos
      try { r = await ad.mostrar(sitio, op); } catch (e) { motivo = e && e.message === 'sin_consentimiento' ? 'sin_consentimiento' : 'error'; codigo = codigoDe(e); }   // sin permiso de Google se mide aparte
      if (ad === h5) cierra();
      if (r === 'visto') return fin(true, ad.nombre);
      if (r === 'cerrado') return fin(false, ad.nombre);   // lo cerró el jugador: sin premio y sin anuncio nuestro detrás
      motivo = motivo || 'sin_relleno';
    }
    return fin(await propio(motivo, codigo || motivo), 'propio', motivo);   // sin código de Google, el motivo propio (sin_plugin, sin_claves…): la nota dice siempre por qué
  }
  // ---------- privacidad de los anuncios en la app (ADR 409) ----------
  // Donde la ley lo pide (Europa, Reino Unido, Suiza), el jugador debe poder cambiar su respuesta al mensaje de consentimiento de Google:
  // `privacidadRequerida()` dice si el juego tiene que enseñar el botón y `abrePrivacidad()` vuelve a abrir el mensaje. Fuera de la app, o con
  // el grifo cerrado (no se piden anuncios de Google), no hace falta botón.
  async function privacidadRequerida() {
    if (!NUCLEO.nativa || !abierto() || !admob.plugin()) return false;
    try { const r = await admob.plugin().privacidad(); return !!(r && r.requerida); } catch (e) { return false; }   // sin respuesta de Google no hay nada que cambiar
  }
  async function abrePrivacidad() {
    try { const r = await admob.plugin().abrePrivacidad(); return !!(r && r.hecho); } catch (e) { if (typeof toast === 'function') toast(tr('No se ha podido abrir. Prueba más tarde.')); return false; }
  }
  // la config y el grifo llegan del servidor después de cargar: se precarga cuando cambian y, si no cambian, un poco después de cargar,
  // cuando ya se han leído (así no se carga el script con la config guardada de la visita anterior, que podría tener otro `prueba`)
  const ESPERA_PRECARGA = 5000;
  if (typeof NUCLEO.alCargar === 'function') NUCLEO.alCargar(() => setTimeout(h5.precarga, ESPERA_PRECARGA));
  if (typeof NUCLEO.alCambiarFlags === 'function') NUCLEO.alCambiarFlags(h5.precarga);
  return { ver, abierto, precarga: h5.precarga, ultimo: () => ultimo, permiso, borraPermiso: () => guardaPermiso(''), privacidadRequerida, abrePrivacidad };
})();

;
// Fans Of · MEDIDOR DE ANUNCIOS (dominio): las reglas del medidor que premia a quien ve anuncios (ADR 123, docs/guia/core/anuncios.md).
// Un medidor por juego: cada anuncio visto suma puntos, recoger sin anuncio un premio que también se daba con anuncio resta unos pocos,
// y el nivel de la barra fija el multiplicador de cada acción con anuncio. Con «sin anuncios» comprado, el nivel es siempre el máximo.
// Puro: sin reloj, azar, SAVE ni DOM. Quien llama pasa la configuración del juego, lo guardado y el día y la semana de hoy.
// Los fallos de reglas son resultados con nombre ({ ok: false, error }), nunca excepciones.
// La configuración (la da cada juego en sus ajustes):
//   { medidor: { umbrales: [0, 10, 50, 100], tope: 120, sube: 20, baja: 2 }, diaMax: 30 (opcional),
//     acciones: { id: { nombre, max, semana (opcional: el tope es por semana), clase: 'solo' | 'ambas', mult: [2, 3, 4, 5] } } }
//   clase 'solo' = solo existe con anuncio (revivir); 'ambas' = también se puede recoger sin anuncio, y con anuncio da siempre más.
//   mult = un multiplicador por nivel; si trae menos que niveles, el último vale para los que faltan; sin mult, ×1.
'use strict';
const MEDIDOR_ANUNCIOS = {};
MEDIDOR_ANUNCIOS.dominio = (() => {
  const ok = valor => ({ ok: true, valor }), error = (e, datos) => ({ ok: false, error: e, datos });
  const CLASES = ['solo', 'ambas'];
  const cuenta = n => Number.isInteger(n) && n > 0;
  const crece = L => L.every((v, i) => i === 0 || v > L[i - 1]);
  const noBaja = L => L.every((v, i) => i === 0 || v >= L[i - 1]);
  const ultimo = L => L[L.length - 1];
  // el nombre de la primera regla que no se cumple, o '' si se cumplen todas
  const primerFallo = (reglas, x, y) => { const r = reglas.find(([, vale]) => !vale(x, y)); return r ? r[0] : ''; };

  // ---------- la configuración de un juego ----------
  const REGLAS_MEDIDOR = [
    ['umbrales', M => Array.isArray(M.umbrales) && M.umbrales[0] === 0],
    ['umbrales', M => M.umbrales.every(Number.isFinite) && crece(M.umbrales)],
    ['tope', M => Number.isFinite(M.tope) && M.tope >= ultimo(M.umbrales)],
    ['sube', M => Number.isFinite(M.sube) && M.sube > 0],
    ['baja', M => Number.isFinite(M.baja) && M.baja > 0],
  ];
  const REGLAS_ACCION = [
    ['accion_tope', A => cuenta(A.max)],
    ['accion_clase', A => CLASES.includes(A.clase)],
    ['mult', (A, niveles) => Array.isArray(A.mult) && A.mult.length > 0 && A.mult.length <= niveles],
    ['mult', A => A.mult.every(v => Number.isFinite(v) && v >= 1)],
    ['mult_baja', A => noBaja(A.mult)],
    ['mult_x1', A => A.clase !== 'ambas' || A.mult[0] >= 2],   // con y sin anuncio no pueden dar lo mismo
  ];
  const copia = mult => (Array.isArray(mult) ? Object.freeze(mult.slice()) : mult);   // lo que no es una lista se deja como viene, para que lo rechace su regla
  const accion = (id, A) => Object.freeze({ id, nombre: A.nombre || id, max: A.max, semana: !!A.semana, clase: A.clase, mult: copia(A.mult == null ? [1] : A.mult) });
  function acciones(lista, niveles) {
    const hechas = Object.create(null);   // sin herencia: «constructor» no es una acción
    for (const [id, cruda] of Object.entries(lista || {})) {
      const A = accion(id, cruda || {}), fallo = primerFallo(REGLAS_ACCION, A, niveles);
      if (fallo) return error(fallo, { accion: id });
      hechas[id] = A;
    }
    return Object.keys(hechas).length ? ok(Object.freeze(hechas)) : error('sin_acciones');
  }
  // la configuración validada y congelada. Errores: sin_config, umbrales, tope, sube, baja, dia_max, sin_acciones,
  // accion_tope, accion_clase, mult, mult_baja, mult_x1 (los de una acción traen datos.accion)
  function configura(C) {
    if (!C || !C.medidor) return error('sin_config');
    const M = C.medidor, fallo = primerFallo(REGLAS_MEDIDOR, M);
    if (fallo) return error(fallo);
    if (C.diaMax != null && !cuenta(C.diaMax)) return error('dia_max');
    const A = acciones(C.acciones, M.umbrales.length);
    if (!A.ok) return A;
    return ok(Object.freeze({
      umbrales: Object.freeze(M.umbrales.slice()), niveles: M.umbrales.length, tope: M.tope, sube: M.sube, baja: M.baja,
      diaMax: C.diaMax == null ? null : C.diaMax, acciones: A.valor,
    }));
  }

  // ---------- el estado: los puntos de la barra y lo gastado hoy y esta semana ----------
  const acota = (cfg, puntos) => Math.min(cfg.tope, Math.max(0, Number.isFinite(puntos) ? puntos : 0));
  // lo gastado que se puede creer: solo acciones de ese periodo que existen, con cuentas enteras
  function usos(cfg, guardados, semanal) {
    const limpio = {};
    for (const A of Object.values(cfg.acciones)) {
      const n = guardados && guardados[A.id];
      if (A.semana === semanal && cuenta(n)) limpio[A.id] = n;
    }
    return Object.freeze(limpio);
  }
  const estado = (puntos, hoy, usosDia, usosSemana) => Object.freeze({ puntos, dia: hoy.dia, usosDia, semana: hoy.semana, usosSemana });
  // el estado a partir de lo guardado (o de nada). hoy: { dia: 'AAAA-MM-DD', semana: 'AAAA-MM-DD' del lunes }.
  // Lo gastado de otro día o de otra semana se olvida; los puntos no caducan.
  function abre(cfg, guardado, hoy) {
    const g = guardado || {};
    return estado(acota(cfg, g.puntos),
      hoy, usos(cfg, g.dia === hoy.dia ? g.usosDia : null, false), usos(cfg, g.semana === hoy.semana ? g.usosSemana : null, true));
  }

  // ---------- lo que se lee ----------
  // el nivel de la barra, de 1 a cfg.niveles; con «sin anuncios» comprado, siempre el máximo
  const nivel = (cfg, e, sinAnuncios) => (sinAnuncios ? cfg.niveles : cfg.umbrales.filter(u => u <= e.puntos).length);
  const gastados = (A, e) => (A.semana ? e.usosSemana : e.usosDia)[A.id] || 0;
  const gastadosHoy = e => Object.values(e.usosDia).reduce((s, n) => s + n, 0);
  // el multiplicador que da ahora el anuncio de una acción. Error: accion
  function multiplicador(cfg, e, id, sinAnuncios) {
    const A = cfg.acciones[id];
    if (!A) return error('accion');
    return ok(A.mult[Math.min(nivel(cfg, e, sinAnuncios), A.mult.length) - 1]);
  }
  // ¿se puede ofrecer ahora el anuncio de una acción? Devuelve cuántos le quedan. Errores: accion, tope_accion, tope_dia
  function puede(cfg, e, id) {
    const A = cfg.acciones[id];
    if (!A) return error('accion');
    if (gastados(A, e) >= A.max) return error('tope_accion');
    if (!A.semana && cfg.diaMax != null && gastadosHoy(e) >= cfg.diaMax) return error('tope_dia');
    return ok(A.max - gastados(A, e));
  }
  // lo que pinta la barra: nivel, puntos y el tramo del nivel en el que está
  function barra(cfg, e, sinAnuncios) {
    const n = nivel(cfg, e, sinAnuncios), hasta = n < cfg.niveles ? cfg.umbrales[n] : cfg.tope;
    return { nivel: n, niveles: cfg.niveles, puntos: sinAnuncios ? cfg.tope : e.puntos, tope: cfg.tope, desde: cfg.umbrales[n - 1], hasta, fija: !!sinAnuncios };
  }

  // ---------- lo que cambia el estado (devuelven uno nuevo) ----------
  const gasta = (A, e, puntos) => {
    const mas = Object.freeze({ ...(A.semana ? e.usosSemana : e.usosDia), [A.id]: gastados(A, e) + 1 });
    return estado(puntos, e, A.semana ? e.usosDia : mas, A.semana ? mas : e.usosSemana);
  };
  // se ha visto el anuncio de una acción (o, con «sin anuncios», se ha dado al momento): gasta su tope y suma puntos.
  // Con «sin anuncios» los puntos de verdad no se mueven. Errores: los de puede()
  function visto(cfg, e, id, sinAnuncios) {
    const p = puede(cfg, e, id);
    if (!p.ok) return p;
    return ok(gasta(cfg.acciones[id], e, sinAnuncios ? e.puntos : acota(cfg, e.puntos + cfg.sube)));
  }
  // se ha recogido sin anuncio el premio de una acción que también se ofrecía con anuncio: resta puntos.
  // Errores: accion, no_resta (la acción solo existe con anuncio) y sin_oferta (no se le podía ofrecer: tope gastado)
  function dejada(cfg, e, id, sinAnuncios) {
    const A = cfg.acciones[id];
    if (!A) return error('accion');
    if (A.clase !== 'ambas') return error('no_resta');
    if (!puede(cfg, e, id).ok) return error('sin_oferta');
    return ok(sinAnuncios ? e : estado(acota(cfg, e.puntos - cfg.baja), e, e.usosDia, e.usosSemana));
  }

  return { configura, abre, nivel, multiplicador, puede, barra, visto, dejada };
})();
if (typeof module !== 'undefined') module.exports = MEDIDOR_ANUNCIOS;

;
// Fans Of · MEDIDOR DE ANUNCIOS (casos de uso): lo que hace un juego con una acción con anuncio (ADR 123, docs/guia/core/anuncios.md).
// Encima de ANUNCIOS.ver, que no cambia: enseñar la oferta con su multiplicador, ver el anuncio (o darlo al momento con «sin anuncios»),
// sumar o restar en el medidor, guardarlo y devolver el multiplicador que el juego aplica al premio. Las reglas son las del dominio
// (medidor-anuncios.js); aquí no hay DOM y todo lo de fuera entra por puertos:
//   config            la configuración del juego (la forma, en medidor-anuncios.js)
//   anuncios          como ANUNCIOS: ver(sitio) -> promesa de { visto }
//   guardado          { lee() -> lo guardado o null, escribe(estado) }: en la partida del juego
//   hoy()             -> { dia, semana } (MEDIDOR_ANUNCIOS.fechas(new Date()) vale)
//   sinAnuncios()     -> ¿tiene comprado «sin anuncios»? (opcional)
//   alCambiar(barra)  avisa tras cada cambio, para repintar (opcional)
// crea() devuelve un resultado: { ok: true, valor: el medidor } o { ok: false, error } si la configuración no es válida.
'use strict';
// el día y el lunes de su semana, en la hora del aparato, como 'AAAA-MM-DD'
MEDIDOR_ANUNCIOS.fechas = fecha => {
  const texto = f => [f.getFullYear(), String(f.getMonth() + 1).padStart(2, '0'), String(f.getDate()).padStart(2, '0')].join('-');
  const lunes = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - (fecha.getDay() + 6) % 7);
  return { dia: texto(fecha), semana: texto(lunes) };
};
MEDIDOR_ANUNCIOS.crea = ({ config, anuncios, guardado, hoy, sinAnuncios = () => false, alCambiar = () => {} }) => {
  const D = MEDIDOR_ANUNCIOS.dominio, ok = valor => ({ ok: true, valor }), error = e => ({ ok: false, error: e });
  const cfg = D.configura(config);
  if (!cfg.ok) return cfg;
  const C = cfg.valor;
  let viendo = false;
  // el estado se rehace siempre desde lo guardado: así el cambio de día y una partida cargada de la nube se ven sin avisar
  const estado = () => D.abre(C, guardado.lee(), hoy());
  const barra = () => D.barra(C, estado(), sinAnuncios());
  const guarda = e => { guardado.escribe(e); alCambiar(barra()); };

  // la oferta de ahora de una acción: { mult, quedan, sinAnuncios }. Errores: accion, tope_accion, tope_dia
  function oferta(id) {
    const e = estado(), p = D.puede(C, e, id);
    if (!p.ok) return p;
    return ok({ mult: D.multiplicador(C, e, id, sinAnuncios()).valor, quedan: p.valor, sinAnuncios: !!sinAnuncios() });
  }
  // el jugador elige el anuncio: se ve (con «sin anuncios», se da al momento) y devuelve { mult }, el multiplicador que se le enseñó.
  // Errores: los de oferta(), ocupado (ya hay un anuncio en marcha) y no_visto (lo cerró o falló: ni suma ni resta ni gasta el tope)
  async function ver(id) {
    if (viendo) return error('ocupado');
    const o = oferta(id);
    if (!o.ok) return o;
    if (!o.valor.sinAnuncios && !(await mira(id))) return error('no_visto');
    const r = D.visto(C, estado(), id, o.valor.sinAnuncios);
    if (!r.ok) return r;   // el tope se gastó por otro lado mientras se veía
    guarda(r.valor);
    return ok({ mult: o.valor.mult });
  }
  async function mira(id) {
    viendo = true;
    try { const r = await anuncios.ver(id); return !!(r && r.visto); } finally { viendo = false; }
  }
  // el jugador recoge sin anuncio el premio de una acción que también se ofrecía con anuncio.
  // Errores: accion, no_resta y sin_oferta (los del dominio): en esos casos no cambia nada
  function deja(id) {
    const r = D.dejada(C, estado(), id, sinAnuncios());
    if (r.ok) guarda(r.valor);
    return r.ok ? ok(barra()) : r;
  }
  return ok({ oferta, ver, deja, barra, config: C });
};

;
// Fans Of · MEDIDOR DE ANUNCIOS (pantalla): la barra con sus niveles, para que el jugador vea cuánto le falta y por qué sube o baja
// (ADR 123, docs/guia/core/anuncios.md). Solo pinta: recibe la configuración validada y lo que devuelve barra() del medidor.
// El juego la coloca donde quiera y carga su hoja (core/css/medidor-anuncios.css); los colores se cambian con variables CSS.
// Uso: raiz.innerHTML = MEDIDOR_ANUNCIOS.pantalla.html(medidor.config, medidor.barra()).
'use strict';
MEDIDOR_ANUNCIOS.pantalla = (() => {
  const texto = (t, d) => (typeof tr === 'function' ? tr(t, d) : t);
  const pct = (puntos, tope) => Math.round(Math.min(1, Math.max(0, puntos / tope)) * 1000) / 10 + '%';
  // una raya en la barra por cada nivel que se alcanza (el primero empieza en 0 y no lleva raya)
  const rayas = cfg => cfg.umbrales.slice(1).map(u => `<s style="left:${pct(u, cfg.tope)}"></s>`).join('');
  const frase = b => (b.fija
    ? texto('Sin anuncios: siempre en el nivel máximo.')
    : texto('Cada anuncio que ves sube la barra. Si recoges un premio sin verlo, baja un poco.'));
  function html(cfg, b) {
    return `<div class="med-an${b.fija ? ' fija' : ''}" data-nivel="${b.nivel}">`
      + `<div class="med-an-cab"><span>${texto('NIVEL DE ANUNCIOS')}</span><b>${texto('Nivel {n} de {m}', { n: b.nivel, m: b.niveles })}</b></div>`
      + `<div class="med-an-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${b.tope}" aria-valuenow="${b.puntos}"><i style="width:${pct(b.puntos, b.tope)}"></i>${rayas(cfg)}</div>`
      + `<small>${frase(b)}</small></div>`;
  }
  return { html };
})();

;
// Fans Of · MEDIDOR DE ANUNCIOS (tienda): la oferta «Sin anuncios» de un juego (ADR 123, docs/guia/core/anuncios.md). Quien la compra
// recibe al momento los premios de los anuncios, con el mismo tope de cada día, y tiene siempre el nivel de anuncios máximo.
// El juego coloca el bloque en su tienda y pone su producto y su precio; el derecho comprado se llama igual en todos: 'sin-anuncios'.
// Sin globales: todo entra por puertos.
//   oferta      { producto: '<juego>_sin_anuncios', precio: 6.99 }, de los ajustes del juego
//   derechos    lo comprado en la cuenta, como DERECHOS.crea (tiene, llega)
//   comprar     como MONEDAS.compraReal(titulo, html, alComprar, producto): en desarrollo es una compra de prueba
//   sePuede()   ¿se puede comprar aquí? (MEDIDOR_ANUNCIOS.sePuedeComprar vale): donde no, el bloque no sale
//   idioma()    el idioma de la pantalla, para escribir el precio
'use strict';
MEDIDOR_ANUNCIOS.DERECHO = 'sin-anuncios';
// solo donde de verdad se puede comprar: la app (Google Play), la web con el pago abierto o el modo desarrollo (compra de prueba).
// En otro sitio, un botón con euros solo llevaría a «aún no está a la venta»
MEDIDOR_ANUNCIOS.sePuedeComprar = () => (typeof NUCLEO !== 'undefined' && !!NUCLEO.desarrollo)
  || (typeof PAGOS !== 'undefined' && PAGOS.disponible()) || (typeof PAGOS_WEB !== 'undefined' && PAGOS_WEB.disponible());
MEDIDOR_ANUNCIOS.creaTienda = ({ oferta, derechos, comprar, sePuede, idioma = () => 'es' }) => {
  const texto = (t, d) => (typeof tr === 'function' ? tr(t, d) : t);
  const DERECHO = MEDIDOR_ANUNCIOS.DERECHO;
  const euros = v => (idioma() === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + ' €');
  const comprado = () => derechos.tiene(DERECHO);
  const QUE_DA = 'Los premios de los anuncios te llegan al momento, sin verlos, y tu nivel de anuncios es siempre el máximo. El tope de cada día sigue igual.';
  // el bloque de la tienda: comprado, dice que ya lo tiene; si no, el botón con el precio (data-med-an-compra), solo donde se puede comprar.
  // atributos: lo que el juego necesite añadir al botón para enterarse del toque (por ejemplo 'data-acc="sin-anuncios"')
  function html(atributos = '') {
    if (!comprado() && !sePuede()) return '';
    const derecha = comprado() ? `<em>${texto('Ya lo tienes')}</em>` : `<button type="button" class="med-an-compra" data-med-an-compra${atributos ? ' ' + atributos : ''}>${euros(oferta.precio)}</button>`;
    return `<div class="med-an-oferta${comprado() ? ' tuya' : ''}"><div><b>${texto('Sin anuncios')}</b> <span class="med-an-siempre">${texto('PARA SIEMPRE')}</span>`
      + `<p>${texto(QUE_DA)}</p></div>${derecha}</div>`;
  }
  // abre la compra; al terminar apunta el derecho y avisa con el resultado. No hace nada si ya lo tiene o si aquí no se puede comprar
  function compra(alComprar = () => {}) {
    if (comprado() || !sePuede()) return false;
    const cuerpo = `${texto('Sin anuncios')}<span class="big">${texto('PARA SIEMPRE')}</span><b>${euros(oferta.precio)}</b><small>${texto(QUE_DA)}</small>`;
    comprar(texto('¿COMPRAR?'), cuerpo, r => { derechos.llega(r, DERECHO); alComprar(r); }, oferta.producto);
    return true;
  }
  return { html, compra, comprado, euros };
};

;
// Fans Of · CAOS PRIMORDIAL por anuncio: el botón «ver un anuncio y ganar caos primordial» (el servidor da +1 y pone el tope diario: pvp_energia_anuncio).
// El anuncio lo pone la capa común ANUNCIOS (core/js/sistema/anuncios.js): de prueba, de verdad o el nuestro de reserva. Nunca es obligatorio.
// Uso: ENERGIA.botonAnuncio() devuelve el HTML del botón (vacío si no toca) y ENERGIA.enlazaAnuncio(raiz) lo activa.
'use strict';
(() => {
  // ¿se puede ofrecer ahora? (energía en marcha, sin ilimitada, no llena y con anuncios hoy)
  const toca = () => { const e = ENERGIA.estado; return !!(ENERGIA.activa && !ENERGIA.ilimitada && e && e.energia < e.max && (e.anuncios_quedan || 0) > 0); };
  const verAnuncio = async alAcabar => { const r = await ANUNCIOS.ver('caos'); if (r.visto) alAcabar(); };
  const pedir = async () => {
    try { await CUENTA.rpc('pvp_energia_anuncio', { p_juego: AJUSTES.id }); play('win'); toast(tr('+1 caos primordial'), true); }
    catch (e) { play('deny'); toast(/sin_anuncios/.test(String(e && e.message)) ? tr('Hoy ya no quedan más anuncios. ¡Mañana más!') : /energia_llena/.test(String(e && e.message)) ? tr('Ya tienes el caos primordial lleno') : tr('No se ha podido dar el premio: inténtalo luego'), true); }
    await ENERGIA.cargar(); ENERGIA.refresca();
  };
  ENERGIA.botonAnuncio = () => !toca() ? '' : `<button class="btn-big ol en-ad-btn" type="button" data-en-ad>${tr('▶ VER UN ANUNCIO: +1 CAOS PRIMORDIAL')}<small>${tr('quedan {n} hoy', { n: ENERGIA.estado.anuncios_quedan })}</small></button>`;
  ENERGIA.enlazaAnuncio = raiz => {
    const b = raiz && raiz.querySelector('[data-en-ad]'); if (!b) return;
    b.onclick = () => { const c = document.getElementById('scr-confirm'); if (c && c.contains(b)) c.hidden = true; play('select'); verAnuncio(pedir); };
  };
})();

;
// Fans Of · CAOS PRIMORDIAL de premio: quien gana una partida online recupera el punto que gastó (lo decide el servidor: el resultado trae `energia_premio`).
// Aquí solo se celebra: un estallido dorado con el icono encima de la pantalla de victoria.
// Uso: ENERGIA.premioVictoria(respuestaDelServidor) → true si salió la celebración (una vez por partida aunque se llame varias veces).
'use strict';
(() => {
  let ultimo = null;
  const chispas = () => Array.from({ length: 14 }, (_, i) => `<i style="--a:${Math.round(i * 360 / 14)}deg;--d:${(i % 3) * 0.08}s"></i>`).join('');
  ENERGIA.premioVictoria = r => {
    if (!r || !(r.energia_premio > 0) || r.error) return false;
    const clave = String(r.sala || '') + ':' + String(r.puntos == null ? '' : r.puntos) + ':' + Math.floor(Date.now() / 60000);
    if (ultimo && Date.now() - ultimo.t < 20000) return false;   // la misma respuesta llega varias veces mientras se espera al rival
    ultimo = { k: clave, t: Date.now() };
    ENERGIA.cargar().catch(() => { /* el contador se pondrá al día en cuanto se pueda */ });
    let ov = document.getElementById('en-premio'); if (ov) ov.remove();
    document.body.insertAdjacentHTML('beforeend', `<section id="en-premio" class="en-premio" role="status" aria-live="polite"><div class="en-pr-rayos"></div><div class="en-pr-centro"><div class="en-pr-ico">${ENERGIA.icono(120)}</div><div class="en-pr-chispas">${chispas()}</div><b class="en-pr-mas ol">+${r.energia_premio}</b><b class="en-pr-t ol">${tr('CAOS PRIMORDIAL RECUPERADO')}</b><span class="en-pr-s">${tr('Quien gana, no paga: el caos primordial de esta partida vuelve a ti.')}</span></div></section>`);
    ov = document.getElementById('en-premio'); try { play('levelup'); setTimeout(() => play('crown'), 350); } catch (e) { /* sin sonido */ }
    const quita = () => { if (!ov.isConnected) return; ov.classList.add('sale'); setTimeout(() => ov.remove(), 400); };
    ov.onclick = quita; setTimeout(quita, 4200);
    return true;
  };
})();
