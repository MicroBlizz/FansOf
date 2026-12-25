// Fans of Pop · LA CASITA en el juego (aplicación; tarea 959, ADR 465): une las reglas de js/comun/casita/casita-reglas.js con la partida
// guardada (SAVE.casita), tus estrellas y tu colección. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_CASITA = (() => {
  const R = PP_CASITA_R;
  const CABEN = 3;   // compañeros a la vista en la habitación
  const estrellas = () => R.estrellasDe(SAVE.mejor);
  const ganados = () => (ppEsPruebas() ? R.ganados(estrellas()) : []);
  const estado = () => R.lee(SAVE.casita);
  const puesto = hueco => R.enHueco(estado(), hueco, ganados());
  function pon(hueco, estilo) {
    const r = R.pon(estado(), hueco, estilo, ganados());
    if (r.ok) { SAVE.casita = r.estado; ppGuarda(); }
    return r;
  }
  const nuevos = () => R.nuevos(estado(), ganados());
  function ve() {
    if (!nuevos().length) return;
    SAVE.casita = R.ve(estado(), ganados()); ppGuarda();
  }
  // quién está en casa: tu equipo de Niveles primero y, si sobran sitios, otros tuyos
  function enCasa() {
    const tiene = ppCole().tiene, equipo = ppEquipoDe('N').filter(id => tiene[id]);
    return [...new Set([...equipo, ...PP_COMP.IDS.filter(id => tiene[id])])].slice(0, CABEN);
  }
  return Object.freeze({ estrellas, ganados, puesto, pon, nuevos, ve, enCasa });
})();
