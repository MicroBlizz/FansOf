// Fans Of · paquete juegos/paquetes/catalogo-1.js (construir, ADR 276): 2 archivos; la tabla de líneas va en juegos/paquetes/catalogo-1.js.lineas.json
// Fans Of · SPLASH DE LA WEB · las reglas de la caja que se abre en las páginas de la web (portada, Lore, Privacidad…), como funciones puras
// (sin DOM ni reloj): si sale, qué apertura toca (entera, corta o quieta) y cuándo se abre. splash-web.js las usa para pintar;
// tests/core/splash-web.test.mjs las prueba. Guía: docs/guia/core/splash-web.md. ADR 331.
'use strict';
const SPLASH_WEB_REGLAS = (() => {
  const TOPE_MS = 8000;                                    // pase lo que pase, la caja se abre a los 8 s (como el velo de idioma)
  const ABRE_MS = Object.freeze({ entera: 600, corta: 350, quieta: 200 });   // lo que tarda en abrirse (quieta: un fundido)

  // ¿sale? Siempre, salvo en un navegador automatizado (comparador, pruebas), que no la ve si no se fuerza con ?splash=1, como la de los juegos
  function sale({ automatizado, forzada }) { return !!forzada || !automatizado; }

  // qué apertura: con «reducir movimiento», quieta (logo quieto y fundido); si la página ya la sirve el service worker de la web (ya hubo
  // visita y está guardado), la corta, sin entrada del logo; si no, la entera: el logo entra, funde al de temporada y la caja se parte
  function modo({ controlada, reducido }) {
    if (reducido) return 'quieta';
    return controlada ? 'corta' : 'entera';
  }

  // ¿se abre ya? lista: la página está lista (su código ha corrido y, en otro idioma, ya está traducida) · logoHecho: el logo ha entrado y
  // fundido (solo se espera en la entera: el tiempo de la animación es el de cargar) · ms: desde que salió. Al tope, siempre.
  function seAbre({ lista, logoHecho, modo: m, ms }) {
    if (ms >= TOPE_MS) return true;
    return !!lista && (m !== 'entera' || !!logoHecho);
  }

  return Object.freeze({ sale, modo, seAbre, TOPE_MS, ABRE_MS });
})();
if (typeof module !== 'undefined') module.exports = SPLASH_WEB_REGLAS;

;
// Fans Of · SPLASH DE LA WEB · la caja que se abre al entrar en una página de la web (portada, Lore, Privacidad, Condiciones…): el logo FOG
// de temporada sobre el azul de la noche y, cuando la página está lista, la caja se parte en dos y deja ver la web (ADR 331, tarea 665).
// Va lo PRIMERO del <body>, detrás de splash-web-reglas.js, para tapar desde el primer pintado (también el salto del español al otro idioma).
// El logo y la estación son los de la splash de los juegos (SPLASH_LOGO y SPLASH_REGLAS.temporada, ADR 252): en la portada y en Lore los trae
// nucleo.js; en las páginas sin core, esta pieza los pide al acabar de leer la página. Lista = el código de la página ha corrido
// (PUERTA_CARGA.alCodigo, después del velo de idioma) o, sin core, el load de la página. Guía: docs/guia/core/splash-web.md.
'use strict';
const SPLASH_WEB = (() => {
  const R = SPLASH_WEB_REGLAS;
  const yo = document.currentScript;
  const REBOTE_MS = 500, FUNDIDO_MS = 700, CARGA_MAX_MS = 3000;
  const CSS = `#fog-web{position:fixed;inset:0;z-index:2147483000;visibility:visible!important;overflow:hidden}
#fog-web .fw-mitad{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 80% at 50% 42%,#1c3566 0%,#0b1730 60%,#081123 100%);transition:transform var(--fw-ms) cubic-bezier(.72,0,.18,1) .1s}
#fog-web .fw-arriba{clip-path:inset(0 0 calc(50% - 1px) 0)}
#fog-web .fw-abajo{clip-path:inset(calc(50% - 1px) 0 0 0)}
#fog-web .fog-logo{width:min(70vw,52vh,320px);height:auto;filter:drop-shadow(0 10px 24px #0009)}
#fog-web .fog-temporada{opacity:0;transition:opacity ${FUNDIDO_MS}ms ease-in-out}
#fog-web.fw-funde .fog-temporada{opacity:1}
#fog-web.fw-ya .fog-temporada{opacity:1;transition:none}
#fog-web.fw-entra .fog-logo{animation:fw-rebote ${REBOTE_MS}ms ease-out both}
#fog-web .fw-costura{position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1.5px;background:linear-gradient(90deg,transparent,#ffd21f,#fff,#ffd21f,transparent);box-shadow:0 0 18px #ffd21f;opacity:0}
#fog-web.fw-abre{pointer-events:none}
#fog-web.fw-abre .fw-costura{animation:fw-costura .3s ease-out}
#fog-web.fw-abre .fw-arriba{transform:translateY(-104%) rotate(-2deg)}
#fog-web.fw-abre .fw-abajo{transform:translateY(104%) rotate(2deg)}
#fog-web.fw-quieta .fw-mitad{transition:none}
#fog-web.fw-quieta.fw-abre{opacity:0;transition:opacity var(--fw-ms)}
#fog-web.fw-quieta.fw-abre .fw-mitad{transform:none}
#fog-web.fw-quieta .fw-costura{display:none}
@keyframes fw-rebote{0%{opacity:0;transform:scale(.3) rotate(-12deg)}60%{opacity:1;transform:scale(1.08) rotate(3deg)}100%{opacity:1;transform:none}}
@keyframes fw-costura{0%{opacity:0;transform:scaleX(0)}50%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1)}}`;

  const estado = { lista: false, logo: false, logoHecho: false, ido: false, t0: 0, modo: 'entera' };
  let caja = null, estilo = null;

  function monta() {
    estilo = document.createElement('style'); estilo.textContent = CSS;
    caja = document.createElement('div'); caja.id = 'fog-web'; caja.setAttribute('aria-hidden', 'true');
    caja.className = 'fw-' + estado.modo;
    caja.style.setProperty('--fw-ms', R.ABRE_MS[estado.modo] + 'ms');
    caja.innerHTML = '<div class="fw-mitad fw-arriba"></div><div class="fw-mitad fw-abajo"></div><div class="fw-costura"></div>';
    document.head.appendChild(estilo);
    yo.after(caja);
  }

  // el logo de la estación en las dos mitades, en cuanto han llegado SPLASH_LOGO y SPLASH_REGLAS
  function pintaLogo() {
    if (estado.logo || typeof SPLASH_LOGO === 'undefined' || typeof SPLASH_REGLAS === 'undefined') return;
    estado.logo = true;
    const hoy = new Date(), zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const svg = SPLASH_LOGO(SPLASH_REGLAS.temporada(hoy.getMonth(), hoy.getDate(), zona));
    caja.querySelectorAll('.fw-mitad').forEach(m => { m.innerHTML = svg; });
    if (estado.modo !== 'entera') { caja.classList.add('fw-ya'); estado.logoHecho = true; return; }
    caja.classList.add('fw-entra');
    preparaFundido(caja.querySelector('.fog-temporada'));
  }

  // la entera: el FOG oficial rebota y, cuando ha llegado el de la estación, funde a él (como en los juegos, ADR 252); si no llega, se queda el oficial
  function preparaFundido(img) {
    const t0 = performance.now();
    const tras = (ms, fn) => setTimeout(fn, Math.max(0, ms - (performance.now() - t0)));
    if (!img) { tras(REBOTE_MS, () => { estado.logoHecho = true; }); return; }
    img.addEventListener('load', () => tras(REBOTE_MS, () => {
      caja.classList.add('fw-funde');
      setTimeout(() => { estado.logoHecho = true; }, FUNDIDO_MS);
    }), { once: true });
    img.addEventListener('error', () => tras(REBOTE_MS, () => { estado.logoHecho = true; }), { once: true });
  }

  // sin core (Privacidad, Condiciones…): las piezas del logo que falten se piden aquí, de la misma carpeta que esta y con su misma ?v=,
  // al acabar de leer la página. Cada una solo si no está: en la portada, nucleo.js pudo traer una y fallar la otra.
  function pideLogo() {
    if (typeof SPLASH_LOGO !== 'undefined' || !yo.src) return;
    const v = new URL(yo.src).searchParams.get('v');
    const pide = (archivo, luego) => {
      const u = new URL(archivo, yo.src); if (v) u.searchParams.set('v', v);
      const s = document.createElement('script'); s.src = u.href;
      s.onload = luego; s.onerror = () => { estado.logoHecho = true; };   // sin logo, la caja se abre igual cuando la página esté lista
      document.head.appendChild(s);
    };
    const logo = () => pide('splash-logo.js', pintaLogo);
    if (typeof SPLASH_REGLAS === 'undefined') pide('splash-reglas.js', logo); else logo();
  }

  function alListo() { estado.lista = true; }
  // con core, cuando ha corrido su código (detrás del velo de idioma); sin core, con el load de la página (ya con su letra), como mucho 3 s
  function esperaLista() {
    if (typeof PUERTA_CARGA !== 'undefined') { PUERTA_CARGA.alCodigo(alListo); return; }
    if (document.readyState === 'complete') { alListo(); return; }
    window.addEventListener('load', alListo, { once: true });
    setTimeout(alListo, CARGA_MAX_MS);
  }

  function abre() {
    estado.ido = true;
    caja.classList.add('fw-abre');
    setTimeout(() => { caja.remove(); estilo.remove(); }, R.ABRE_MS[estado.modo] + 200);
  }

  function cuadro() {
    if (estado.ido) return;
    pintaLogo();
    if (R.seAbre({ lista: estado.lista, logoHecho: estado.logoHecho, modo: estado.modo, ms: performance.now() - estado.t0 })) abre();
    else requestAnimationFrame(cuadro);
  }

  function inicia() {
    const forzada = /[?&]splash=1\b/.test(location.search);
    if (!yo || !R.sale({ automatizado: !!navigator.webdriver, forzada })) { estado.ido = true; return; }
    const reducido = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const controlada = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    estado.modo = R.modo({ controlada, reducido });
    estado.t0 = performance.now();
    monta();
    const alLeer = () => { pideLogo(); esperaLista(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alLeer, { once: true }); else alLeer();
    requestAnimationFrame(cuadro);
  }

  inicia();
  return { get visible() { return !estado.ido; }, get modo() { return estado.modo; } };
})();
