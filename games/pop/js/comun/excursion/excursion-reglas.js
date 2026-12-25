// Fans of Pop · LAS EXCURSIONES, las reglas (tarea 960, ADR 461): mandas a un compañero a un sitio, vuelve al rato y trae un regalo.
// Una a la vez y tres al día; el compañero sigue ayudando en su equipo. Dominio puro: el reloj (ms), el día (AAAA-MM-DD), el azar y lo
// guardado entran por parámetro; lo conecta js/comun/excursion/excursion-juego.js.
'use strict';
const PP_EXCURSION_R = (() => {
  const HORA = 3600000;
  const MAX_DIA = 3;
  const AYUDAS = Object.freeze(['martillo', 'pista', 'deshacer']);
  const SITIOS = Object.freeze({
    parque: Object.freeze({ ms: HORA, monedas: 25 }),
    playa: Object.freeze({ ms: 4 * HORA, monedas: 15, ayuda: true }),
    montana: Object.freeze({ ms: 8 * HORA, monedas: 30, repetido: true }),
  });
  const MISTICO_EXTRA = 30;   // un místico no tiene repetidos: en su lugar, más monedas
  const ok = v => ({ ok: true, ...v });
  const error = e => ({ ok: false, error: e });
  const existeSitio = s => Object.prototype.hasOwnProperty.call(SITIOS, s);
  // lo guardado con el contador de hoy: un día nuevo vuelve a cero (un reloj atrasado no da excursiones de más) y el viaje sigue
  function delDia(g, hoy) {
    const viaje = g && g.viaje && existeSitio(g.viaje.sitio) && Number.isFinite(g.viaje.vuelve) ? g.viaje : null;
    if (g && g.dia >= hoy) return { dia: g.dia, hechas: g.hechas || 0, viaje };
    return { dia: hoy, hechas: 0, viaje };
  }
  // el viaje guardado, puesto en orden: se descarta si ya no tienes a quien fue y, si el reloj iba adelantado al mandarlo, no tarda más de lo que dura
  function ajusta(e, ahora, tiene) {
    const v = e.viaje;
    if (!v) return e;
    if (!tiene(v.id)) return { ...e, viaje: null };
    const tope = ahora + SITIOS[v.sitio].ms;
    return v.vuelve > tope ? { ...e, viaje: { ...v, vuelve: tope } } : e;
  }
  function sale(e, id, sitio, ahora) {
    if (!existeSitio(sitio)) return error('sitio');
    if (e.viaje) return error('fuera');
    if (e.hechas >= MAX_DIA) return error('tope');
    return ok({ estado: { ...e, hechas: e.hechas + 1, viaje: { id, sitio, vuelve: ahora + SITIOS[sitio].ms } } });
  }
  // los ms que faltan para que vuelva; nunca más de lo que dura el viaje (si el reloj se atrasa)
  const falta = (viaje, ahora) => Math.min(SITIOS[viaje.sitio].ms, Math.max(0, viaje.vuelve - ahora));
  const listo = (e, ahora) => !!e.viaje && falta(e.viaje, ahora) === 0;
  // lo que trae; `azar` en [0, 1) elige la ayuda. `mistico`: su repetido se cambia por monedas
  function regalo(sitio, azar, mistico) {
    const s = SITIOS[sitio], extra = s.repetido && mistico ? MISTICO_EXTRA : 0;
    const r = { monedas: s.monedas + extra, repetido: !!s.repetido && !mistico };
    if (s.ayuda) r.ayudas = { [AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar * AYUDAS.length))]]: 1 };
    return r;
  }
  function vuelve(e, ahora, azar, mistico) {
    if (!listo(e, ahora)) return error('aun_no');
    const { id, sitio } = e.viaje;
    return ok({ estado: { ...e, viaje: null }, id, sitio, regalo: regalo(sitio, azar, mistico) });
  }
  // «3 h 12 min» en trozos; al menos 1 minuto mientras falte algo
  function horaMin(ms) {
    const min = Math.ceil(ms / 60000);
    return { h: Math.floor(min / 60), min: min % 60 };
  }
  return Object.freeze({ MAX_DIA, AYUDAS, SITIOS, delDia, ajusta, sale, falta, listo, regalo, vuelve, horaMin });
})();
if (typeof module !== 'undefined') module.exports = PP_EXCURSION_R;
