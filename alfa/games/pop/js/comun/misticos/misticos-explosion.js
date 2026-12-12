// Fans of Pop · LAS EXPLOSIONES DE LOS MÍSTICOS (dominio; tarea 835 del tablero): qué burbujas golpea cada patrón y cuánto. Cada patrón se elige con una burbuja `i`:
// · cruz: su fila y su columna enteras · x: las dos diagonales enteras que pasan por ella · bomba: el cuadrado de 3x3 · superbomba: el círculo de radio 2 (dx² + dy² <= 2²)
// · lluvia: 8 burbujas levantadas repartidas por el tablero, sin elegir (se ordenan por índice y se cogen exactamente 8, o todas si hay menos, a partes iguales)
// Cruz, x y lluvia dan un golpe a cada una (las dobles se resquebrajan); bomba y superbomba las revientan del todo. Solo cuentan las que existen (mask) y siguen levantadas (up > 0).
// El mítico no tiene patrón: gana el nivel (lo aplica js/comun/misticos/misticos-juego.js). Sin reloj, azar, SAVE ni dibujo. Cifras: PP_COMP.MISTICOS (con repuesto aquí).
// · celdas(tipo, n, mask, up, i) → { celdas: [índices], todo } · toquesPesadilla(tipo)
'use strict';
const PP_MIS_EXP = (() => {
  const TIPOS = Object.freeze(['cruz', 'x', 'lluvia', 'bomba', 'superbomba']);
  const TODO = Object.freeze({ cruz: false, x: false, lluvia: false, bomba: true, superbomba: true });
  const DEFECTO = Object.freeze({ lluvia: 8, radio: 2, pesadilla: Object.freeze({ cruz: 2, x: 2, lluvia: 3, bomba: 3, superbomba: 4 }) });
  const ajustes = () => PP_COMP.MISTICOS || DEFECTO;
  // la forma de cada patrón alrededor de (x0, y0): ¿entra la casilla (x, y)?
  const FORMAS = Object.freeze({
    cruz: (x0, y0) => (x, y) => x === x0 || y === y0,
    x: (x0, y0) => (x, y) => Math.abs(x - x0) === Math.abs(y - y0),
    bomba: (x0, y0) => (x, y) => Math.abs(x - x0) <= 1 && Math.abs(y - y0) <= 1,
    superbomba: (x0, y0, r) => (x, y) => (x - x0) ** 2 + (y - y0) ** 2 <= r * r,
  });
  // exactamente min(cuantas, total) de las levantadas, repartidas a partes iguales por orden de índice (la k-ésima es la de la posición floor(k · total / cuantas))
  function repartidas(levantadas, cuantas) {
    const total = levantadas.length, n = Math.min(cuantas, total);
    return Array.from({ length: n }, (_, k) => levantadas[Math.floor((k * total) / n)]);
  }
  function celdas(tipo, n, mask, up, i) {
    if (!TIPOS.includes(tipo)) return Object.freeze({ celdas: Object.freeze([]), todo: false });
    const A = ajustes(), x0 = i % n, y0 = Math.floor(i / n), dentro = tipo === 'lluvia' ? () => true : FORMAS[tipo](x0, y0, A.radio);
    const vivas = [];
    for (let j = 0; j < n * n; j++) if (mask[j] && up[j] > 0 && dentro(j % n, Math.floor(j / n))) vivas.push(j);
    return Object.freeze({ celdas: Object.freeze(tipo === 'lluvia' ? repartidas(vivas, A.lluvia) : vivas), todo: TODO[tipo] });
  }
  // en Pesadilla no se rompe nada: cuántos toques gratis de la solución vale cada explosión
  const toquesPesadilla = tipo => ajustes().pesadilla[tipo] || 0;
  return Object.freeze({ TIPOS, celdas, toquesPesadilla });
})();
