// Fans of Pop · LAS EXCURSIONES, las reglas (tareas 960 y 978, ADR 461 y 463): mandas a un compañero a un sitio, vuelve al rato y trae un
// regalo. Una plaza (dos con la tarjeta de 30 días) y tres salidas al día por plaza; un anuncio le quita una hora y otro dobla el regalo.
// El compañero sigue ayudando en su equipo. Dominio puro: el reloj (ms), el día (AAAA-MM-DD), el azar y lo
// guardado entran por parámetro; lo conecta js/comun/excursion/excursion-juego.js.
'use strict';
const PP_EXCURSION_R = (() => {
  const HORA = 3600000;
  const MAX_DIA = 3;   // por plaza
  const ADELANTO = HORA;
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
  const viajeVale = v => !!v && existeSitio(v.sitio) && Number.isFinite(v.vuelve);
  // lo guardado con el contador de hoy: un día nuevo vuelve a cero (un reloj atrasado no da excursiones de más) y los viajes siguen.
  // `viaje` es como se guardaba antes de la segunda plaza
  function delDia(g, hoy) {
    const viajes = ((g && (g.viajes || [g.viaje])) || []).filter(viajeVale);
    if (g && g.dia >= hoy) return { dia: g.dia, hechas: g.hechas || 0, viajes };
    return { dia: hoy, hechas: 0, viajes };
  }
  // los viajes puestos en orden: fuera el de quien ya no tienes y, si el reloj iba adelantado al mandarlo, ninguno tarda más de lo que dura
  function ajusta(e, ahora, tiene) {
    const viajes = e.viajes.filter(v => tiene(v.id)).map(v => {
      const tope = ahora + SITIOS[v.sitio].ms;
      return v.vuelve > tope ? { ...v, vuelve: tope } : v;
    });
    const igual = viajes.length === e.viajes.length && viajes.every((v, i) => v === e.viajes[i]);
    return igual ? e : { ...e, viajes };
  }
  const tope = plazas => MAX_DIA * plazas;
  function sale(e, id, sitio, ahora, plazas = 1) {
    if (!existeSitio(sitio)) return error('sitio');
    if (e.viajes.length >= plazas || e.viajes.some(v => v.id === id)) return error('fuera');
    if (e.hechas >= tope(plazas)) return error('tope');
    return ok({ estado: { ...e, hechas: e.hechas + 1, viajes: [...e.viajes, { id, sitio, vuelve: ahora + SITIOS[sitio].ms }] } });
  }
  // los ms que faltan para que vuelva; nunca más de lo que dura el viaje (si el reloj se atrasa)
  const falta = (viaje, ahora) => Math.min(SITIOS[viaje.sitio].ms, Math.max(0, viaje.vuelve - ahora));
  const listos = (e, ahora) => e.viajes.filter(v => falta(v, ahora) === 0).length;
  const viajeDe = (e, id) => e.viajes.find(v => v.id === id);
  // el anuncio de volver antes: una vez por viaje y solo si aún falta
  const puedeAdelantar = (v, ahora) => !v.antes && falta(v, ahora) > 0;
  function adelanta(e, id, ahora) {
    const v = viajeDe(e, id);
    if (!v || !puedeAdelantar(v, ahora)) return error('no');
    const antes = { ...v, vuelve: ahora + Math.max(0, falta(v, ahora) - ADELANTO), antes: true };
    return ok({ estado: { ...e, viajes: e.viajes.map(x => (x === v ? antes : x)) } });
  }
  // lo que trae; `azar` en [0, 1) elige la ayuda. `mistico`: su repetido se cambia por monedas. `doble`: el anuncio dobla monedas y ayudas
  function regalo(sitio, azar, mistico, doble = false) {
    const s = SITIOS[sitio], extra = s.repetido && mistico ? MISTICO_EXTRA : 0, x = doble ? 2 : 1;
    const r = { monedas: (s.monedas + extra) * x, repetido: !!s.repetido && !mistico };
    if (s.ayuda) r.ayudas = { [AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar * AYUDAS.length))]]: x };
    return r;
  }
  function vuelve(e, id, ahora, azar, mistico, doble) {
    const v = viajeDe(e, id);
    if (!v || falta(v, ahora) > 0) return error('aun_no');
    return ok({ estado: { ...e, viajes: e.viajes.filter(x => x !== v) }, id, sitio: v.sitio, regalo: regalo(v.sitio, azar, mistico, doble) });
  }
  // «3 h 12 min» en trozos; al menos 1 minuto mientras falte algo
  function horaMin(ms) {
    const min = Math.ceil(ms / 60000);
    return { h: Math.floor(min / 60), min: min % 60 };
  }
  return Object.freeze({ MAX_DIA, ADELANTO, AYUDAS, SITIOS, delDia, ajusta, tope, sale, falta, listos, puedeAdelantar, adelanta, regalo, vuelve, horaMin });
})();
if (typeof module !== 'undefined') module.exports = PP_EXCURSION_R;
