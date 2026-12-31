// Fans of Squish · dominio · FORMAS: qué casillas ocupa cada pieza puesta en un sitio, de qué especie es y si dos piezas se tocan. Un sitio
// es [fila, columna] o [fila, columna, giro]: el giro son los cuartos de vuelta que lleva (0 a 3) y solo cuenta donde se puede girar.
'use strict';
SQ.especie = k => SQ.ANIMALES[k].especie || k;
SQ.tamano = k => SQ.ANIMALES[k].casillas.length;
// lo que ocupa a lo ancho y a lo alto
SQ.medida = (k, giro = 0) => { const { w, h } = SQ.ANIMALES[k]; return giro % 2 ? [h, w] : [w, h]; };
SQ.forma = (() => {
  const hechas = {};
  const unCuarto = (casillas, h) => casillas.map(([r, c]) => [c, h - 1 - r]);
  return (k, giro = 0) => {
    if (!giro) return SQ.ANIMALES[k].casillas;
    const clave = k + giro;
    if (!hechas[clave]) hechas[clave] = unCuarto(SQ.forma(k, giro - 1), SQ.medida(k, giro - 1)[1]);
    return hechas[clave];
  };
})();
SQ.celdas = (k, [fila, columna, giro]) => SQ.forma(k, giro).map(([r, c]) => [fila + r, columna + c]);
SQ.pega = (a, b) => a.some(([r, c]) => b.some(([x, y]) => Math.abs(r - x) + Math.abs(c - y) === 1));
