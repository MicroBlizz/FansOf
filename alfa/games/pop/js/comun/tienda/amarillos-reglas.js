// Fans of Pop · CORAZONES AMARILLOS, las reglas puras (tarea 699): los corazones «para jugar». Son 5, vuelve 1 cada 10 minutos y cada
// nivel del camino gasta 1 al entrar, ganes o pierdas. Sin reloj, SAVE ni DOM: todo recibe el estado { n, t } y la hora, y devuelve estado nuevo.
// El adaptador con SAVE y Date.now es js/comun/tienda/amarillos.js.
'use strict';
const PP_AMARILLOS = (() => {
  const CFG = { max: 5, recarga: 10 * 60000, regaloMin: 120 };   // regaloMin: los minutos de corazones infinitos que regala Lola la primera vez
  // pone al día según el tiempo pasado (como los rojos, ppVidasPropias en monedero.js); un reloj cambiado hacia atrás cuenta desde ahora
  function alDia(e, ahora) {
    if (e.n >= CFG.max) return { n: e.n, t: e.t };   // lleno: no corre la recarga (gasta pone el reloj al empezar)
    const t = !e.t || e.t > ahora ? ahora : e.t;
    const k = Math.floor((ahora - t) / CFG.recarga);
    if (k <= 0) return { n: e.n, t };
    const n = Math.min(CFG.max, e.n + k);
    return { n, t: n >= CFG.max ? ahora : t + k * CFG.recarga };
  }
  // gasta uno: { ok, estado }; si estaba lleno, el reloj de la recarga empieza ahora
  function gasta(e, ahora) {
    const s = alDia(e, ahora);
    if (s.n <= 0) return { ok: false, estado: s };
    return { ok: true, estado: { n: s.n - 1, t: s.n >= CFG.max ? ahora : s.t } };
  }
  const suma = (e, k) => ({ n: Math.max(0, Math.min(CFG.max, e.n + k)), t: e.t });
  const llena = (e, ahora) => ({ n: CFG.max, t: ahora });
  // milisegundos hasta el siguiente (0 si están todos)
  function falta(e, ahora) {
    const s = alDia(e, ahora);
    return s.n >= CFG.max ? 0 : Math.max(0, s.t + CFG.recarga - ahora);
  }
  return Object.freeze({ CFG: Object.freeze(CFG), alDia, gasta, suma, llena, falta });
})();
