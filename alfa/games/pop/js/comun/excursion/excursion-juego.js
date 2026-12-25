// Fans of Pop · LAS EXCURSIONES en el juego (aplicación; tareas 960 y 978, ADR 461 y 463): une las reglas de js/comun/excursion/excursion-reglas.js
// con la partida guardada (SAVE.excursion), el reloj, el azar y los premios. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_EXCURSION = (() => {
  const R = PP_EXCURSION_R;
  function estado() {
    const g = R.delDia(SAVE.excursion, ppHoy()), e = R.ajusta(g, Date.now(), id => !!ppCole().tiene[id]);
    if (e !== g) { SAVE.excursion = e; ppGuarda(); }
    return e;
  }
  // dos plazas con la tarjeta de 30 días en marcha (js/comun/tienda/tarjeta-juego.js); en pruebas, también con el panel DEV
  function conTarjeta() {
    if (ppEsPruebas() && SAVE.devDosPlazas) return true;
    const s = ppTarjetaEstado();
    return !!(s && s.tarjeta && !s.tarjeta.comprable);
  }
  const plazas = () => (conTarjeta() ? 2 : 1);
  function guarda(r) {
    if (r.ok) { SAVE.excursion = r.estado; ppGuarda(); }
    return r;
  }
  function manda(id, sitio) {
    if (!ppCole().tiene[id]) return { ok: false, error: 'no_tiene' };
    return guarda(R.sale(estado(), id, sitio, Date.now(), plazas()));
  }
  const adelanta = id => guarda(R.adelanta(estado(), id, Date.now()));
  // recoger el regalo: el viaje se cierra antes de dar nada, así no se puede cobrar dos veces. `doble`: ya se vio el anuncio
  function recoge(id, doble = false) {
    const r = guarda(R.vuelve(estado(), id, Date.now(), Math.random(), PP_COLE.esMistico(id), doble));
    if (!r.ok) return r;
    ppDaPremio({ monedas: r.regalo.monedas, ayudas: r.regalo.ayudas });
    const rep = r.regalo.repetido ? ppColeGana(r.id) : null;
    return { ...r, sobra: rep && rep.ok ? rep.sobra : 0, repetido: !!(rep && rep.ok && !rep.sobra) };
  }
  const hayRegalo = () => (ppEsPruebas() ? R.listos(estado(), Date.now()) : 0);
  // panel DEV: que los que están fuera vuelvan ya
  function fuerza() {
    const e = estado();
    if (!e.viajes.length) return false;
    SAVE.excursion = { ...e, viajes: e.viajes.map(v => ({ ...v, vuelve: Date.now() })) }; ppGuarda();
    return true;
  }
  // panel DEV: probar la segunda plaza sin comprar la tarjeta
  function fuerzaPlazas() { SAVE.devDosPlazas = !SAVE.devDosPlazas; ppGuarda(); }
  return Object.freeze({ estado, conTarjeta, plazas, manda, adelanta, recoge, hayRegalo, fuerza, fuerzaPlazas });
})();
