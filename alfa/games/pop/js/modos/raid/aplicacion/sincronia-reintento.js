// Fans of Pop · RAID, el REINTENTO de una tanda que falló por red (aplicación, tareas 695, ADR 418: sale de sincronia.js para que no crezca). Piezas puras, sin reloj,
// azar, SAVE ni DOM. Depende de PP_RAID_OBJETOS (se carga antes).
// · espera(n): los ms que se espera antes del intento n+1 tras n fallos seguidos: 1, 2, 4 y 8 s, y desde ahí cada 8 s.
// · pendiente(t): lo que una tanda por reintentar aún tiene sin confirmar, con la forma de lo «aún sin enviar» de la sincronía:
//   { acciones, golpes, debiles, danoDebil, sueltos } (todo a cero si no hay tanda). `danoDebil` = la vida que ya quitó en local con sus golpes al punto débil.
// · crea({ e, programa, cancela, emit, envia }): el ciclo de reintento sobre el estado `e` de la sincronía (e.retry = { t, n, listo, timer } o null; e.cerrando):
//   pospone(t) deja la tanda t por reintentar (avisa 'error' 'sin_red' solo la primera vez, y programa el intento si no se está cerrando); para() cancela el temporizador;
//   arranca() lo vuelve a programar si quedó parado.
'use strict';
const PP_RAID_SINCRONIA_REINTENTO = (() => {
  const ESPERAS_MS = Object.freeze([1000, 2000, 4000, 8000]);
  const espera = n => ESPERAS_MS[Math.min(Math.max(n, 1), ESPERAS_MS.length) - 1];
  const pendiente = t => (t
    ? { acciones: t.acciones, golpes: t.golpes, debiles: t.debiles, danoDebil: t.danoDebil || 0, sueltos: t.sueltos }
    : { acciones: [], golpes: 0, debiles: 0, danoDebil: 0, sueltos: PP_RAID_OBJETOS.cero() });
  function crea({ e, programa, cancela, emit, envia }) {
    function programaIntento() {
      const h = e.retry;
      h.timer = programa(() => { h.timer = null; h.listo = true; return envia(); }, espera(h.n));
    }
    function pospone(t) {
      const primera = !e.retry;
      if (primera) e.retry = { t, n: 0, listo: false, timer: null };
      e.retry.n++;
      e.retry.listo = false;
      if (primera) emit('error', 'sin_red');
      if (!e.cerrando) programaIntento();
    }
    function para() { if (e.retry) { cancela(e.retry.timer); e.retry.timer = null; } }
    function arranca() { if (e.retry && !e.retry.timer && !e.retry.listo) programaIntento(); }
    return Object.freeze({ pospone, para, arranca });
  }
  return Object.freeze({ espera, pendiente, crea, ESPERAS_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_REINTENTO;
