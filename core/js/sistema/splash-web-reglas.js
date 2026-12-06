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
