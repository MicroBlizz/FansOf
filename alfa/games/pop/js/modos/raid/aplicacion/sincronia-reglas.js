// Fans of Pop · RAID, lo de la sincronía que depende de las REGLAS de la raid (aplicación, tarea 626, nodo n3; docs/pop/tarea-626/diseno.md).
// Piezas puras que usa PP_RAID_SINCRONIA para no crecer: las burbujas que desaparecen entre dos versiones de un trozo (muertas), cuántos toques mete
// el objeto «+3 toques» según las reglas, las sorpresas de una raid (la lista de la semilla y su índice por casilla), el filtro de las ya avisadas y, con
// reglas 3 (tarea 656), los pops salpicados (popsDe, salDe, toquesConchas). Con reglas 1 (o sin `reglas` en el estado) todo vale como antes de la tarea 626.
// Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_TABLERO, PP_RAID_TIPOS, PP_RAID_SORPRESA y PP_RAID_POPS (se cargan antes).
'use strict';
const PP_RAID_SINCRONIA_REGLAS = (() => {
  const T = PP_RAID_TABLERO;

  // las burbujas que estaban vivas en `viejo` y no en `nuevo` (dos versiones de los 128 bytes del trozo n): [[x, y], ...]
  function muertas(viejo, nuevo, n) {
    const salen = [];
    const bx = (n % T.TROZOS_LADO) * T.TROZO, by = Math.floor(n / T.TROZOS_LADO) * T.TROZO;
    for (let j = 0; j < T.BYTES_TROZO; j++) {
      const m = viejo[j] & ~nuevo[j] & 255;
      if (m) for (let k = 0; k < 8; k++) if (m & (1 << k)) salen.push([bx + ((j * 8 + k) & 31), by + ((j * 8 + k) >> 5)]);
    }
    return salen;
  }
  // las reglas del estado del servidor (1, 2 o 3); sin ellas, un servidor de antes: 1
  const reglasDe = r => (r && r.reglas >= 3 ? 3 : r && r.reglas >= 2 ? 2 : 1);
  // cuántos toques mete el objeto «+3 toques» en la raid: 10 con reglas 2, los de siempre con reglas 1
  const toques3 = (reglas, cfg) => (reglas >= 2 ? cfg.reglas2.objetos.toques3 : cfg.objetos.toques3);
  // la cfg de las sorpresas de esa raid (la de prueba va en su bloque, con menos), o null con reglas 1
  function cfgSorpresa(reglas, id, cfg) {
    if (reglas < 2) return null;
    const r2 = cfg.reglas2;
    return id === 'prueba' ? { ...r2.sorpresa, ...r2.prueba.sorpresa } : r2.sorpresa;
  }
  // { lado, indice } con las sorpresas de la semilla (el índice dice el premio de cada casilla); con reglas 1, ninguna
  function sorpresasDe(semilla, reglas, id, cfg) {
    const c = cfgSorpresa(reglas, id, cfg);
    if (!c || !Number.isInteger(semilla)) return { lado: T.LADO, indice: new Map() };
    return { lado: c.lado, indice: PP_RAID_SORPRESA.indexar(PP_RAID_SORPRESA.generar(semilla, c), c.lado) };
  }
  // la cfg de los pops salpicados de esa raid (la de prueba, en su bloque y con menos), o null con reglas < 3
  function cfgPops(reglas, id, cfg) {
    if (reglas < 3) return null;
    const { pops, prueba } = cfg.reglas3;
    if (id !== 'prueba') return pops;
    return { ...pops, zona: prueba.pops.zona, tipos: pops.tipos.map((t, i) => ({ ...t, cantidad: prueba.pops.cantidades[i] })) };
  }
  // { lado, indice, cfg } con los pops salpicados de la semilla (el índice dice el código de cada casilla); sin ellos, cfg null
  function popsDe(semilla, reglas, id, cfg) {
    const c = cfgPops(reglas, id, cfg);
    if (!c || !Number.isInteger(semilla)) return { lado: T.LADO, indice: new Map(), cfg: null };
    return { lado: c.lado, indice: PP_RAID_POPS.indexar(PP_RAID_POPS.generar(semilla, c), c.lado), cfg: c };
  }
  // el `sal` de PP_RAID_TIPOS.aplica para esos pops (con el filtro de casillas, si se da); sin pops, undefined
  const salDe = (pops, filtro) => (pops.cfg ? PP_RAID_POPS.paraAplica(pops.indice, pops.cfg, filtro) : undefined);
  // al reponer lo pendiente sobre los trozos `aqui`: las casillas de dentro (sin hielo) a las que llega el efecto de los pops salpicados que la acción
  // reventó fuera de ellos, para que su cadena vuelva a caer dentro
  function cadenaDesde(pops, zonas, fuera, aqui) {
    if (!pops.cfg) return [];
    const sal = PP_RAID_POPS.paraAplica(pops.indice, pops.cfg);
    return fuera.flatMap(([x, y]) => sal.efecto(x, y) || []).filter(c => aqui(c) && PP_RAID_TIPOS.tipoEn(zonas, c[0], c[1]) !== PP_RAID_TIPOS.HIELO);
  }
  // los toques que dan las conchas entre esas casillas reventadas [[x, y], ...] (pops.cfg.concha cada una)
  function toquesConchas(pops, celdas) {
    if (!pops.cfg) return 0;
    return pops.cfg.concha * celdas.filter(([x, y]) => PP_RAID_POPS.enCasilla(pops.indice, x, y, pops.lado) === PP_RAID_POPS.CODIGOS.concha).length;
  }
  // de las sorpresas [[x, y, premio], ...] que llegan, las que aún no se habían avisado (apunta las nuevas en `vistas`, un Set de «x,y»)
  function nuevas(vistas, ...listas) {
    const salen = [];
    for (const l of listas) for (const s of Array.isArray(l) ? l : []) {
      const k = s[0] + ',' + s[1];
      if (!vistas.has(k)) { vistas.add(k); salen.push([s[0], s[1], s[2]]); }
    }
    return salen;
  }
  return Object.freeze({ muertas, reglasDe, toques3, cfgSorpresa, sorpresasDe, cfgPops, popsDe, salDe, cadenaDesde, toquesConchas, nuevas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_REGLAS;
