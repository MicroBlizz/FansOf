// Fans Of Tapas · dominio · COMIDA: qué salta en cada turno, igual para todo el mundo. La suerte sale de una semilla (la dificultad y el
// turno), no del azar del aparato: dos móviles con la misma canción ven la misma tapa, en el mismo sitio y con el mismo giro.
'use strict';
FT.dado = semilla => {   // como Math.random, pero repetible
  let a = [...semilla].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
// cada cuántas tapas cae la guindilla trampa, y en cuál del grupo
FT.GUINDILLA = Object.freeze({ cada: 7, en: 4 });
// { indice: qué tapa de `total`, guindilla, dado }. Salen en bolsa barajada: ninguna se repite en la misma vuelta (la guindilla ocupa el sitio de la que tocaba)
FT.repartoDe = (nivel, turno, total) => {
  const vuelta = Math.floor(turno / total), azar = FT.dado(`${nivel}:bolsa:${vuelta}`);
  const bolsa = Array.from({ length: total }, (_, i) => [azar(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  return { indice: bolsa[turno % total], guindilla: turno % FT.GUINDILLA.cada === FT.GUINDILLA.en, dado: FT.dado(`${nivel}:${turno}`) };
};
