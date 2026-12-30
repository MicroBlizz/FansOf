// Fans of Squish · dominio · PROGRESO: lo que se guarda de quien juega. Lo leído de fuera (el móvil o la nube) se repasa campo a campo: lo
// que no vale se queda como al empezar.
'use strict';
SQ.progreso = (leido, total, reglas) => {
  const g = leido && typeof leido === 'object' ? leido : {};
  const numero = (v, base) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : base);
  const lista = (v, tope) => Array.from({ length: total }, (_, i) => Math.min(tope, numero(Array.isArray(v) ? v[i] : 0, 0)));
  return {
    monedas: numero(g.monedas, reglas.monedas), racha: numero(g.racha, 0), record: numero(g.record, 0),
    estrellas: lista(g.estrellas, 3), corona: lista(g.corona, 1),
    sabe: g.sabe && typeof g.sabe === 'object' ? { ...g.sabe } : {},   // las manías ya descubiertas, por especie
    musica: g.musica !== false, tunel: numero(g.tunel, 0),   // cuántos túneles del huerto lleva: van cambiando
    nombre: typeof g.nombre === 'string' ? g.nombre : '',   // el del ranking
  };
};
