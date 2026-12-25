// Fans of Pop · LAS EXCURSIONES en el juego (aplicación; tarea 960, ADR 461): une las reglas de js/comun/excursion/excursion-reglas.js
// con la partida guardada (SAVE.excursion), el reloj, el azar y los premios. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_EXCURSION = (() => {
  const R = PP_EXCURSION_R;
  function estado() {
    const g = R.delDia(SAVE.excursion, ppHoy()), e = R.ajusta(g, Date.now(), id => !!ppCole().tiene[id]);
    if (e !== g) { SAVE.excursion = e; ppGuarda(); }
    return e;
  }
  function manda(id, sitio) {
    if (!ppCole().tiene[id]) return { ok: false, error: 'no_tiene' };
    const r = R.sale(estado(), id, sitio, Date.now());
    if (r.ok) { SAVE.excursion = r.estado; ppGuarda(); }
    return r;
  }
  // recoger el regalo: el viaje se cierra antes de dar nada, así no se puede cobrar dos veces
  function recoge() {
    const e = estado();
    if (!e.viaje) return { ok: false, error: 'aun_no' };
    const r = R.vuelve(e, Date.now(), Math.random(), PP_COLE.esMistico(e.viaje.id));
    if (!r.ok) return r;
    SAVE.excursion = r.estado;
    ppDaPremio({ monedas: r.regalo.monedas, ayudas: r.regalo.ayudas });
    const rep = r.regalo.repetido ? ppColeGana(r.id) : null;
    return { ...r, sobra: rep && rep.ok ? rep.sobra : 0, repetido: !!(rep && rep.ok && !rep.sobra) };
  }
  const hayRegalo = () => ppEsPruebas() && R.listo(estado(), Date.now());
  // panel DEV: que el que está fuera vuelva ya
  function fuerza() {
    const e = estado();
    if (!e.viaje) return false;
    SAVE.excursion = { ...e, viaje: { ...e.viaje, vuelve: Date.now() } }; ppGuarda();
    return true;
  }
  return Object.freeze({ estado, manda, recoge, hayRegalo, fuerza });
})();
