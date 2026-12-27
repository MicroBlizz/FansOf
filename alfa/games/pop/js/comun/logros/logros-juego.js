// Fans of Pop · LOS LOGROS en la partida (tarea #1013): lee de SAVE lo que cuenta cada uno (casi todo ya estaba guardado, así que lo jugado
// antes también vale), guarda en SAVE.logros y paga en monedas. Las reglas, en js/comun/logros/logros-reglas.js. Solo en la alfa y en desarrollo.
'use strict';
const PP_LOGROS = (() => {
  const R = PP_LOGROS_R;
  const activo = () => ppEsPruebas();
  const claves = o => Object.keys(o || {});
  const cuentaSi = o => claves(o).filter(k => o[k]).length;
  const comboTotal = () => (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.total) || {};
  function valores() {
    const mejor = Object.entries(SAVE.mejor || {}), cole = ppCole(), pops = SAVE.pops || {}, combo = comboTotal();
    const normales = mejor.filter(([k]) => /^\d+$/.test(k)), con = letra => mejor.filter(([k, v]) => k[0] === letra && v > 0).length;
    return {
      nivel: Math.max(0, ...normales.map(([k]) => Number(k) + 1)), estrellas: normales.reduce((s, x) => s + (x[1] || 0), 0),
      jefes: (cole.cont && cole.cont.jefes) || 0, dificil: con('d'), pesadilla: con('p'),
      amigos: claves(cole.tiene).length, mejoras: Object.values(cole.tiene).reduce((s, x) => s + Math.max(0, (x.est || 1) - 1), 0),
      paginas: cuentaSi(cole.pags), casita: cuentaSi(SAVE.casita && SAVE.casita.puesto), gorros: cuentaSi(SAVE.traje && SAVE.traje.puesto),
      combo: combo.comboMax || 0, combos: combo.combos || 0, combopes: combo.comboMaxP || 0,
      pops: cuentaSi(pops.tiene), brillo: cuentaSi(pops.brillo),
      sellos: cuentaSi(SAVE.retos && SAVE.retos.sellos),
      duelos: ((SAVE.duelo && SAVE.duelo.gan) || 0) + ((SAVE.pvp && SAVE.pvp.gan) || 0) + (SAVE.dueloNivel || 0),
      dias: (SAVE.diasSeguidos && SAVE.diasSeguidos.total) || 0,
      memoria: (SAVE.memoria && SAVE.memoria.record) || 0, victorias: SAVE.victorias || 0,
    };
  }
  // los logros de combo que ya se cobraron en la ventana del Pase no se pagan otra vez
  const COMBO_VIEJOS = Object.freeze({ x5: ['combo', 1], x8: ['combo', 2], cien: ['combos', 1], p5: ['combopes', 2] });
  function estado() {
    let e = R.sube(SAVE.logros, valores());
    const cobrados = (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.logros) || {};
    for (const [viejo, [id, n]] of Object.entries(COMBO_VIEJOS)) if (cobrados[viejo]) e = R.yaCobradas(e, id, n);
    SAVE.logros = e;
    return e;
  }
  const lista = () => R.lista(estado());
  const porCobrar = () => (activo() ? lista().filter(x => x.listo).length : 0);
  // cobra un logro, o todos los pendientes sin `id`; devuelve las monedas
  function cobra(id) {
    let total = 0;
    for (const x of lista()) {
      if (!x.listo || (id && x.id !== id)) continue;
      const r = R.cobra(SAVE.logros, x.id);
      if (r.ok) { SAVE.logros = r.estado; total += r.monedas; }
    }
    if (total) { SAVE.monedas += total; ppGuarda(); }
    return total;
  }
  const medallas = () => R.medallas(estado());
  const nuevas = () => R.nuevas(estado());
  function vistas() { SAVE.logros = R.vistas(estado()); ppGuarda(); }
  const perfil = () => (activo() ? R.perfil(estado()) : {});
  return Object.freeze({ activo, lista, porCobrar, cobra, medallas, nuevas, vistas, perfil });
})();
