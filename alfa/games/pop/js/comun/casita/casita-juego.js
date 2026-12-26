// Fans of Pop · LA CASITA en el juego (aplicación; tarea 959, ADR 465): une las reglas de js/comun/casita/casita-reglas.js con la partida
// guardada (SAVE.casita), tus estrellas y tu colección. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_CASITA = (() => {
  const R = PP_CASITA_R;
  const CABEN = 3;   // compañeros a la vista en la habitación
  const estrellas = () => R.estrellasDe(SAVE.mejor);
  const M = PP_CASITA_MUNDOS_R;
  // lo que dan los mundos (tarea 987): superado, con todas sus estrellas y lo comprado con perlas
  const comprados = () => PP_SRV.comprados().filter(c => c.startsWith('fijo:casa:')).map(c => c.slice('fijo:'.length));
  function perfecto(i) {
    const desde = ppInicioMundo(i), mejor = SAVE.mejor || {};
    return Array.from({ length: PP_MUNDOS[i].niveles }, (_, k) => mejor[desde + k]).every(v => v >= 3);
  }
  function mundos() {
    const con = f => M.MUNDOS.filter((m, i) => i < PP_MUNDOS.length && f(i)).map(m => m.id);
    return { superados: con(PP_TRAJE.superado), perfectos: con(perfecto), comprados: comprados() };
  }
  const ganados = () => (ppEsPruebas() ? [...R.ganados(estrellas()), ...M.ganados(mundos())] : []);
  const regalosNuevos = () => nuevos().filter(id => M.esRegalo(id));
  async function compra(tipo, mundo) {
    const art = M.articulo(tipo, mundo);
    if (!art) return { ok: false, error: 'no_se_vende' };
    if (comprados().includes(art.id)) return { ok: false, error: 'ya_lo_tienes' };
    return PP_SRV.compra(art.id, art.precio);
  }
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
  return Object.freeze({ estrellas, mundos, ganados, puesto, pon, nuevos, regalosNuevos, compra, ve, enCasa });
})();
