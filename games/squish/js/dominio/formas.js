// Fans of Squish · dominio · FORMAS: qué casillas ocupa cada pieza puesta en un sitio, de qué especie es y si dos piezas se tocan.
'use strict';
SQ.especie = k => SQ.ANIMALES[k].especie || k;
SQ.tamano = k => SQ.ANIMALES[k].casillas.length;
SQ.celdas = (k, [fila, columna]) => SQ.ANIMALES[k].casillas.map(([r, c]) => [fila + r, columna + c]);
SQ.pega = (a, b) => a.some(([r, c]) => b.some(([x, y]) => Math.abs(r - x) + Math.abs(c - y) === 1));
