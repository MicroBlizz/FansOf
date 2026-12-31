// Fans of Squish · dominio · HABITACIONES: qué puzles tiene cada una y cuándo se abre. `pide`, las estrellas de la anterior que hacen falta.
'use strict';
SQ.HABITACIONES = SQ.congela([
  { id: 'cocina', desde: 0, hasta: 40, pide: 0 },
  { id: 'huerto', desde: 40, hasta: 100, pide: AJUSTES.reglas.huerto.abre },
]);
(() => {
  const suma = (estrellas, { desde, hasta }) => estrellas.slice(desde, hasta).reduce((s, q) => s + q, 0);
  SQ.habitacionDe = n => SQ.HABITACIONES.findIndex(h => n >= h.desde && n < h.hasta);
  // las estrellas que faltan para abrirla; 0, ya está abierta
  SQ.faltanEstrellas = (cual, estrellas) => (cual ? Math.max(0, SQ.HABITACIONES[cual].pide - suma(estrellas, SQ.HABITACIONES[cual - 1])) : 0);
  // el puzle que toca en una habitación: el primero sin pasar o, si ya están todos, el primero al que le falte alguna estrella
  SQ.tocaEn = (cual, estrellas) => {
    const { desde, hasta } = SQ.HABITACIONES[cual], suyas = estrellas.slice(desde, hasta), nuevo = suyas.findIndex(q => !q), flojo = suyas.findIndex(q => q < 3);
    return desde + Math.max(0, nuevo >= 0 ? nuevo : flojo);
  };
  // el siguiente de todo el juego; `abierta(cual)` dice si se puede entrar en esa habitación
  SQ.tocaAhora = (estrellas, abierta) => {
    const cual = SQ.HABITACIONES.findIndex((h, i) => abierta(i) && estrellas.slice(h.desde, h.hasta).some(q => !q));
    return SQ.tocaEn(Math.max(0, cual), estrellas);
  };
})();
