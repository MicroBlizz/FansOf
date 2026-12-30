// Fans of Squish · DATOS · ANIMALES: cada pieza con sus casillas [fila, columna], lo que ocupa, su dibujo y su voz. Dos piezas de la misma
// `especie` comparten manía; `cara` es de quién toma la cara y `modelo`, su cuerpo si no se llama como ella. `gestos`, otras posturas con la misma forma.
'use strict';
SQ.ANIMALES = SQ.congela({
  bunny: { w: 2, h: 2, casillas: [[0, 0], [1, 0], [1, 1]], gestos: ['conejoC', 'conejoQ'] },
  fox: { w: 3, h: 2, casillas: [[0, 0], [1, 0], [1, 1], [1, 2]], gestos: ['zorroG'] },
  beaver: { w: 2, h: 1, casillas: [[0, 0], [0, 1]], gestos: ['castorG'] },
  cow: { w: 3, h: 2, casillas: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]] },
  sq1: { w: 1, h: 1, especie: 'sq', casillas: [[0, 0]], gestos: ['nuezG'] },
  sq2: { w: 1, h: 1, especie: 'sq', modelo: 'sq1', casillas: [[0, 0]], gestos: ['colaG'] },
  vaca: { w: 1, h: 2, voz: 'cow', casillas: [[0, 0], [1, 0]], gestos: ['vacaG'] },
  huron: { w: 4, h: 1, voz: 'coon', casillas: [[0, 0], [0, 1], [0, 2], [0, 3]], gestos: ['huronG'] },
  perro1: { w: 2, h: 2, especie: 'perro', modelo: 'perro', voz: 'fox', casillas: [[0, 1], [1, 0], [1, 1]], gestos: ['pelotaG'] },
  perro2: { w: 2, h: 2, especie: 'perro', modelo: 'perro', voz: 'fox', casillas: [[0, 1], [1, 0], [1, 1]], gestos: ['zapaG'] },
  meer: { w: 1, h: 2, casillas: [[0, 0], [1, 0]], gestos: ['suriG'] },
  coon: { w: 2, h: 3, casillas: [[0, 0], [1, 0], [1, 1], [2, 1]], gestos: ['mapaG'] },
  conejoC: { w: 2, h: 2, especie: 'bunny', cara: 'bunny', voz: 'bunny', casillas: [[0, 0], [1, 0], [1, 1]] },
  conejoQ: { w: 2, h: 2, especie: 'bunny', cara: 'bunny', voz: 'bunny', casillas: [[0, 0], [1, 0], [1, 1]] },
  conejoZ: { w: 3, h: 2, especie: 'bunny', cara: 'bunny', voz: 'bunny', casillas: [[0, 1], [1, 0], [1, 1], [1, 2]] },
  castorT: { w: 2, h: 3, especie: 'beaver', cara: 'beaver', voz: 'beaver', casillas: [[1, 0], [0, 1], [1, 1], [2, 1]] },
  ardillaB: { w: 2, h: 3, especie: 'sq', cara: 'sq1', voz: 'sq1', casillas: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]] },
});
SQ.CARAS = SQ.congela(['bunny', 'fox', 'beaver', 'cow', 'sq1', 'sq2', 'vaca', 'huron', 'perro1', 'perro2', 'meer', 'coon']);   // el orden de las filas de img/caras.webp
SQ.TRASTOS = SQ.congela(['caja', 'maceta', 'olla', 'zana']);   // lo que tapa casillas, y la zanahoria
