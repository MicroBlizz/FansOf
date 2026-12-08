// Fans of Armada · dominio · SISTEMA: el mapa del primer sistema solar de la campaña (ADR 347). Sus nodos (ARMADA.sistema.nodos) se
// juegan en orden; el que toca es el `nodo` de la flota (AR.astillero). Un nodo sin escenario en ARMADA.campana todavía no se puede jugar.
'use strict';
AR.sistema = {
  // los nodos con su estado: 'superado', 'siguiente' (el que toca) o 'cerrado'; jugable = tiene escenario
  nodos(f, cfg) {
    return cfg.sistema.nodos.map((id, i) => ({ id, estado: AR.sistema.estadoDe(i, f.nodo), jugable: Object.hasOwn(cfg.campana, id) }));
  },
  estadoDe(i, nodo) {
    if (i < nodo) return 'superado';
    return i === nodo ? 'siguiente' : 'cerrado';
  },
  // el id del escenario que toca jugar, o null si el sistema está acabado o el nodo aún no tiene escenario
  actual(f, cfg) {
    const id = cfg.sistema.nodos[f.nodo];
    return id && Object.hasOwn(cfg.campana, id) ? id : null;
  },
  // si ya se han superado todos los nodos
  acabado(f, cfg) {
    return f.nodo >= cfg.sistema.nodos.length;
  },
};
