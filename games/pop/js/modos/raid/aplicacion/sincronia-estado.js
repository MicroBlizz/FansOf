// Fans of Pop · RAID, cómo se pone al día el ESTADO de la sincronía con lo que llega del servidor (aplicación, tarea 626: sale de sincronia.js para que no
// crezca). Piezas puras: el depósito local (depositoDe), los anuncios vistos (anunciosDe) y el estado con lo aún sin enviar sumado (estadoDe). Sin reloj,
// azar, SAVE ni DOM. Depende de PP_RAID_DEPOSITO y PP_RAID_OBJETOS (se cargan antes).
// · depositoDe(r, extra, pend): `r` = la respuesta del servidor; `extra` = los toques de los «+3 toques» aún sin enviar; `pend` = los toques y golpes sin enviar.
// · anunciosDe(r, vistos): los anuncios del servidor sin bajar de los que ya apuntó la sincronía (una respuesta anterior no quita el hueco).
// · resumenDe(e, ahora, activo): el resumen del estado para la pantalla (con el depósito a esa hora).
// · estadoDe(r, { pb, golpes, objetos }): `pb` = burbujas reventadas aún sin enviar, `golpes` = vida del jefe ya quitada en local, `objetos` = los objetos sin enviar.
'use strict';
const PP_RAID_SINCRONIA_ESTADO = (() => {
  const D = PP_RAID_DEPOSITO, O = PP_RAID_OBJETOS;
  // el depósito local desde el del servidor: lo que ya ganó, más los «+3 toques» y menos los toques y golpes que aún no hemos enviado
  function depositoDe(r, extra, pend) {
    const resto = r.yo.toques >= r.deposito.capacidad ? 0 : (r.ahora - r.yo.desde) % r.deposito.cadaMs;
    let dep = { toques: r.yo.toques, desde: r.ahora - resto };
    if (extra) dep = D.meter(dep, extra, r.ahora, r.deposito).estado;
    if (!pend) return dep;
    const g = D.gastar(dep, pend, r.ahora, r.deposito);
    return g.ok ? g.estado : { toques: 0, desde: dep.desde };
  }
  function anunciosDe(r, vistos) {
    const a = { ...O.cero(), ...(r.yo.anuncios || {}) };
    return Object.fromEntries(O.TIPOS.map(k => [k, Math.max(a[k], vistos[k])]));
  }
  function estadoDe(r, { pb, golpes, objetos, vistos }) {
    return {
      inicio: r.inicio, fin: r.fin, semilla: r.semilla, total: r.total, vivas: Math.max(0, r.vivas - pb), vaciada: r.vaciada,
      jefe: { vida: r.jefe.vida, golpes: Math.min(r.jefe.vida, r.jefe.golpes + golpes), ...(r.jefe.equipo ? { equipo: r.jefe.equipo } : {}) },
      yo: { burbujas: r.yo.burbujas + pb, golpes: r.yo.golpes + Math.min(golpes, Math.max(0, r.jefe.vida - r.jefe.golpes)), cobrado: r.yo.cobrado, objetos: O.suma({ ...O.cero(), ...r.yo.objetos }, objetos), anuncios: anunciosDe(r, vistos) },
    };
  }
  // el resumen que ve la pantalla: `e` = el estado de la sincronía (id, s, dep, cfgDep, acabada), `ahora` = la hora del servidor estimada, `activo` = si el jefe está fuera
  function resumenDe(e, ahora, activo) {
    const deposito = { toques: D.toquesAhora(e.dep, ahora, e.cfgDep), capacidad: e.cfgDep.capacidad, cadaMs: e.cfgDep.cadaMs, faltaMs: D.faltaMs(e.dep, ahora, e.cfgDep) };
    return {
      id: e.id, ahora, inicio: e.s.inicio, fin: e.s.fin, semilla: e.s.semilla, total: e.s.total, vivas: e.s.vivas, vaciada: e.s.vaciada, acabada: e.acabada,
      jefe: { activo, vida: e.s.jefe.vida, golpes: e.s.jefe.golpes, ...(e.s.jefe.equipo ? { equipo: { ...e.s.jefe.equipo } } : {}) }, deposito, yo: { ...e.s.yo, objetos: { ...e.s.yo.objetos }, anuncios: { ...e.s.yo.anuncios } },
    };
  }
  return Object.freeze({ depositoDe, anunciosDe, estadoDe, resumenDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_ESTADO;
