// Fans of Pop · RAID, las REGLAS 2 del servidor de mentira (adaptador, tarea 626, nodo n3; docs/pop/tarea-626/diseno.md): lo que hace el SQL con los tipos de
// trozo (caramelo, pinchos, cristal) y las burbujas sorpresa, en memoria y con el dominio (PP_RAID_TIPOS y PP_RAID_SORPRESA). Lo usa servidor-local.js.
// Una «raid» aquí es el objeto de servidor-local.js; este archivo solo lee y escribe sus campos `reglas`, `zonas` (tipo de cada trozo), `grietas` y
// `sorpresas` (un Map «x,y» → { premio, usuario, cuando }: gana la primera que la revienta, una sola vez). Con reglas 1 todo queda como antes: zonas de
// nata, sin grietas ni sorpresas. Sin monedero: de una sorpresa de perlas solo se apunta que está ganada (el SQL real sí las paga).
// REGLAS 3 (tarea 656): además hielo (la cruz de un toque, TP.cruz), los pops salpicados (campo `salpicados` = { lado, indice, cfg }, sin viajar: salen de la semilla) con su
// cadena en pops() y los toques de las conchas reventadas (toquesDe, tras gastar los de la tanda).
// Depende de PP_RAID_TABLERO, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS y PP_RAID_SINCRONIA_REGLAS (cfg de las sorpresas y los pops de la raid de prueba y de la semanal).
'use strict';
const PP_RAID_SERVIDOR_LOCAL_REGLAS = (() => {
  const T = PP_RAID_TABLERO;
  const TP = PP_RAID_TIPOS;
  const clave = (x, y) => x + ',' + y;

  // los datos de reglas de una raid nueva: { reglas, zonas, grietas, sorpresas, salpicados }
  function nueva(cfg, reglas, id, semilla) {
    const c = PP_RAID_SINCRONIA_REGLAS.cfgSorpresa(reglas, id, cfg);
    const sorpresas = new Map();
    if (c) for (const s of PP_RAID_SORPRESA.generar(semilla, c)) sorpresas.set(clave(s.x, s.y), { premio: s.premio, usuario: null, cuando: null });
    return { reglas, zonas: TP.zonas(semilla, reglas, cfg), grietas: TP.crearGrietas(), sorpresas, salpicados: PP_RAID_SINCRONIA_REGLAS.popsDe(semilla, reglas, id, cfg) };
  }
  // cuántos toques del depósito cuestan estos toques [[x, y], ...] (2 cada uno que cae en pinchos)
  const coste = (r, toques) => toques.reduce((a, [x, y]) => a + TP.coste(r.zonas, x, y), 0);
  // las casillas de un toque en (x, y): la cruz, sin las vecinas de hielo
  const cruz = (r, x, y) => TP.cruz(r.zonas, x, y);
  // los pops de la tanda: los de los toques y los de los objetos por separado (el cristal no aguanta objetos) y la cadena de los pops salpicados:
  // { reventadas, tocadas, conchas? }
  const pops = (r, deToques, deObjetos) => TP.aplica(r.tablero, r.tocadas, r.grietas, r.zonas, deToques, deObjetos, PP_RAID_SINCRONIA_REGLAS.salDe(r.salpicados));

  // las sorpresas que revienta `u` en esta tanda y aún no tenían dueño pasan a ser suyas: [[x, y, premio], ...]
  function gana(r, u, reventadas, ahora) {
    const ganadas = [];
    for (const [x, y] of reventadas) {
      const s = r.sorpresas.get(clave(x, y));
      if (!s || s.usuario !== null) continue;
      s.usuario = u;
      s.cuando = ahora;
      ganadas.push([x, y, s.premio]);
    }
    return ganadas;
  }
  // los toques que dan las sorpresas ganadas (el premio «toques») y las conchas reventadas: se suman al depósito tras gastar los de la tanda
  function toquesDe(cfg, ganadas, conchas = 0) {
    const premios = cfg.reglas2.sorpresa.premios;
    return ganadas.reduce((a, [, , p]) => a + (premios[p].tipo === 'toques' ? premios[p].n : 0), conchas * (conchas ? cfg.reglas3.pops.concha : 0));
  }
  // todas las sorpresas que ha ganado `u` en la raid, por si una respuesta se perdió
  function deJugador(r, u) {
    return [...r.sorpresas].filter(([, s]) => s.usuario === u).map(([k, s]) => [...k.split(',').map(Number), s.premio]);
  }
  // las grietas de un trozo como viajan (base64, solo si alguna hay)
  function grietasDe(r, n) {
    const g = T.bytesTrozo(r.grietas, n);
    return g.some(b => b) ? { grietas: T.aBase64(g) } : {};
  }

  // guardar y recuperar (para compartir entre pestañas): las grietas y las sorpresas viajan como JSON
  const exporta = r => ({ grietas: T.aBase64(r.grietas), sorpresas: [...r.sorpresas], salpicados: undefined });
  // una raid guardada antes de las reglas 2 no las trae: nace con reglas 1
  function importa(cfg, r) {
    const reglas = PP_RAID_SINCRONIA_REGLAS.reglasDe(r);
    const base = nueva(cfg, reglas, r.id, r.semilla);
    return { reglas, zonas: base.zonas, salpicados: base.salpicados, grietas: r.grietas ? T.deBase64(r.grietas) : base.grietas, sorpresas: r.sorpresas ? new Map(r.sorpresas) : base.sorpresas };
  }
  return Object.freeze({ nueva, coste, cruz, pops, gana, toquesDe, deJugador, grietasDe, exporta, importa });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL_REGLAS;
