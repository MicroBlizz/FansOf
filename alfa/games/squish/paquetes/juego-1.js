// Fans Of · paquete games/squish/paquetes/juego-1.js (construir, ADR 276): 26 archivos; la tabla de líneas va en games/squish/paquetes/juego-1.js.lineas.json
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

;
// Fans of Squish · DATOS · PUZLES de la cocina, en orden. R y C: filas y columnas; tapa: casillas ocupadas por trastos; zana: la zanahoria; ks: qué
// piezas hay y dónde esperan en el suelo (centro, en casillas). Los 8 primeros son de Pepins y Claude; los demás los eligió el buscador.
'use strict';
SQ.PUZLES = SQ.congela([
  { R: 3, C: 3, tapa: [], zana: [2, 2], ks: { bunny: [3, 8.5] } },
  { R: 3, C: 3, tapa: [], zana: [1, 0], ks: { bunny: [1.6, 8.4], sq1: [3.9, 8.3], sq2: [4.9, 9.6] } },
  { R: 4, C: 4, tapa: [[0, 0]], zana: [1, 0], ks: { cow: [1.95, 8.2], bunny: [4.3, 10.2] } },
  { R: 4, C: 4, tapa: [[0, 0], [0, 2]], zana: [1, 3], ks: { cow: [1.8, 8.1], bunny: [4.7, 8.2], sq1: [1.3, 10.4], sq2: [4.2, 10.5] } },
  { R: 4, C: 4, tapa: [[2, 2], [3, 1]], zana: null, ks: { fox: [2.1, 8.3], sq1: [4.8, 8.2], sq2: [3.7, 10.3] } },
  { R: 4, C: 5, tapa: [[2, 3], [3, 1], [2, 4]], zana: [3, 0], ks: { fox: [1.65, 8.1], bunny: [4.75, 8], cow: [2.6, 10.4] } },
  { R: 4, C: 4, tapa: [[1, 2], [0, 2]], zana: [2, 0], ks: { beaver: [1.6, 8], bunny: [4.2, 9.6] } },
  { R: 4, C: 5, tapa: [[1, 4], [2, 4]], zana: [1, 3], ks: { cow: [1.75, 10.4], beaver: [4.75, 10.4], fox: [1.65, 8], bunny: [4.8, 8] } },
  { R: 4, C: 4, tapa: [[0, 3], [2, 3], [0, 2], [1, 3], [3, 3], [0, 1]], zana: [1, 2], ks: { bunny: [3.5, 9.71], meer: [1.18, 8.69], beaver: [1.16, 10.68] } },
  { R: 4, C: 4, tapa: [[0, 3], [2, 3], [3, 1], [2, 2], [3, 2], [0, 0]], zana: null, ks: { fox: [1.63, 9.14], meer: [5.3, 10.3], sq1: [3.75, 10.12], sq2: [3.57, 7.98] } },
  { R: 4, C: 4, tapa: [[0, 1], [3, 0], [3, 3], [2, 0], [3, 1], [0, 3]], zana: null, ks: { coon: [4.36, 9.55], sq1: [5.26, 7.61], sq2: [2.04, 7.97] } },
  { R: 4, C: 4, tapa: [[0, 0], [0, 3], [2, 2]], zana: null, ks: { coon: [4.57, 9.57], fox: [2.68, 10.35], meer: [2.79, 8.14] } },
  { R: 4, C: 5, tapa: [[1, 2], [0, 0], [3, 0], [1, 1], [0, 4]], zana: [3, 1], ks: { cow: [3.04, 8.4], conejoC: [1.52, 10.27], beaver: [3.88, 10.7] } },
  { R: 4, C: 4, tapa: [[3, 3], [0, 3], [0, 2], [0, 1], [3, 1]], zana: null, ks: { cow: [3.57, 9.96], vaca: [0.58, 9.89], sq1: [4.29, 8.23], sq2: [1.88, 7.55] } },
  { R: 4, C: 4, tapa: [[0, 2], [0, 3]], zana: null, ks: { cow: [1.61, 10.47], fox: [1.78, 8.06], vaca: [4.29, 9.52] } },
  { R: 4, C: 4, tapa: [[0, 0], [3, 0], [2, 3]], zana: null, ks: { cow: [4.32, 8.18], conejoZ: [1.89, 10.22] } },
  { R: 4, C: 4, tapa: [[3, 0], [2, 3], [0, 0], [0, 3]], zana: null, ks: { conejoZ: [4.11, 8.66], fox: [1.68, 10.35], sq1: [1.86, 9.4], sq2: [4.84, 10.58] } },
  { R: 4, C: 4, tapa: [[3, 0], [0, 3], [0, 0], [2, 1], [1, 3]], zana: null, ks: { perro1: [1.45, 8.34], perro2: [4.39, 9.75], vaca: [3.41, 8.31] } },
  { R: 4, C: 5, tapa: [[0, 3], [3, 2], [2, 0], [0, 2], [2, 2]], zana: null, ks: { fox: [2.04, 8.04], perro1: [2.76, 10.44], perro2: [4.82, 9.63], meer: [4.17, 8.1] } },
  { R: 5, C: 5, tapa: [[0, 4], [4, 2], [2, 1], [4, 4]], zana: [4, 3], ks: { cow: [4.19, 10.42], fox: [1.59, 10.29], conejoQ: [2.3, 8.53], vaca: [5.12, 8.64], meer: [3.96, 8.63] } },
  { R: 4, C: 4, tapa: [[0, 3], [0, 0], [2, 2], [2, 3]], zana: [0, 2], ks: { huron: [3.2, 8.21], bunny: [3.99, 10.45], sq1: [0.68, 10.4], sq2: [1.77, 10.75] } },
  { R: 4, C: 5, tapa: [[0, 3], [2, 3], [1, 4], [0, 4]], zana: null, ks: { cow: [4.13, 10.32], huron: [3.77, 8.09], vaca: [2.03, 10.11], sq1: [0.84, 8.02], sq2: [0.63, 10.91] } },
  { R: 4, C: 5, tapa: [[0, 2], [2, 1], [2, 4], [2, 2], [1, 4], [2, 3]], zana: null, ks: { huron: [3.63, 8.2], fox: [1.62, 9.27], beaver: [4.33, 10.66] } },
  { R: 4, C: 5, tapa: [[3, 2], [3, 0], [0, 4], [0, 2], [3, 3]], zana: null, ks: { castorT: [4.87, 8.99], fox: [3.06, 10.39], sq1: [3.21, 7.82], sq2: [0.99, 9.42] } },
  { R: 4, C: 5, tapa: [[0, 2], [1, 2], [0, 0], [0, 3]], zana: null, ks: { cow: [3.96, 10.36], castorT: [1.12, 8.63], meer: [5.38, 8.23] } },
  { R: 4, C: 4, tapa: [[0, 0], [0, 3], [3, 3], [2, 3]], zana: null, ks: { ardillaB: [4.15, 8.8], fox: [2.09, 10.41], sq2: [1.27, 7.89] } },
  { R: 5, C: 5, tapa: [[0, 4], [4, 3], [4, 0], [3, 2], [3, 3], [4, 1]], zana: null, ks: { cow: [1.79, 10.01], ardillaB: [4.55, 9.47], beaver: [2.5, 8.14], sq2: [5.21, 8.07] } },
  { R: 4, C: 5, tapa: [[1, 2], [0, 1]], zana: [0, 3], ks: { coon: [2.49, 8.65], fox: [1.7, 10.21], bunny: [4.57, 9.95], meer: [5.21, 8.58] } },
  { R: 4, C: 5, tapa: [[3, 0], [0, 0], [0, 3], [1, 2], [3, 4]], zana: null, ks: { conejoZ: [2.98, 9.48], perro1: [1.25, 8.06], perro2: [4.84, 8.41], sq1: [3.76, 7.58], sq2: [5.2, 10.38] } },
  { R: 5, C: 5, tapa: [[3, 4], [0, 4], [4, 0], [3, 0], [1, 1]], zana: null, ks: { cow: [3.23, 9.64], huron: [2.52, 8.07], fox: [2.05, 10.45], vaca: [5.43, 10.49] } },
  { R: 5, C: 5, tapa: [[4, 4], [3, 3], [0, 2], [3, 1], [4, 1]], zana: [4, 0], ks: { castorT: [2.82, 9.29], fox: [1.71, 10.21], conejoC: [4.85, 10.43], meer: [5.34, 8.8] } },
  { R: 4, C: 5, tapa: [[2, 4]], zana: [3, 4], ks: { huron: [3.93, 10.85], perro1: [3.56, 8.18], perro2: [4.84, 9.33], bunny: [1.19, 8.07] } },
  { R: 5, C: 5, tapa: [[1, 2], [1, 4], [3, 0], [0, 3], [0, 1]], zana: null, ks: { ardillaB: [1.25, 9.66], conejoZ: [4.18, 8.7], fox: [3.84, 10.47], sq2: [2.46, 8.29] } },
  { R: 5, C: 5, tapa: [[3, 1], [4, 2], [1, 0], [4, 4], [0, 3], [4, 1]], zana: null, ks: { cow: [4.23, 10.39], fox: [1.7, 9.7], vaca: [2.23, 8.55], meer: [4.82, 8.58], sq1: [1.17, 8.15], sq2: [3.43, 8.39] } },
  { R: 5, C: 5, tapa: [[0, 2], [3, 1], [2, 0], [4, 4], [0, 0], [4, 1], [1, 3], [0, 3]], zana: null, ks: { coon: [2.68, 9.52], castorT: [4.93, 9.54], meer: [0.91, 8.65], sq1: [3.36, 8.24], sq2: [1.22, 10.76] } },
  { R: 5, C: 5, tapa: [[4, 2], [3, 2], [3, 3], [2, 4]], zana: null, ks: { ardillaB: [1.15, 9.03], huron: [3.62, 8.27], perro1: [4.76, 10.34], perro2: [3.15, 10.44], sq2: [2.68, 9.75] } },
  { R: 5, C: 5, tapa: [[4, 1], [4, 0]], zana: null, ks: { cow: [2.51, 9.53], conejoZ: [4.3, 10.48], huron: [3.48, 8.03], fox: [1.59, 10.1], vaca: [5.24, 9.26] } },
  { R: 5, C: 5, tapa: [[2, 4], [0, 0], [2, 1], [2, 2]], zana: null, ks: { coon: [1.18, 9.46], fox: [3.83, 8.73], huron: [3.93, 10.86], meer: [5.29, 8.77], sq1: [1.74, 8.16], sq2: [4.14, 8.21] } },
  { R: 5, C: 5, tapa: [[1, 2], [2, 2]], zana: [4, 0], ks: { castorT: [4.88, 9.66], huron: [2.7, 10.89], fox: [1.92, 9.04], bunny: [3.75, 8.81], meer: [2.1, 8.54] } },
  { R: 5, C: 5, tapa: [[2, 0]], zana: [0, 3], ks: { cow: [2.69, 9.77], fox: [1.62, 10.35], huron: [2.15, 8.02], conejoQ: [4.77, 9.38], vaca: [5.29, 8.59], meer: [4.66, 10.39] } },
]);

;
// Fans of Squish · DATOS · GRUPOS de animales que pueden salir en el Reto sin fin, de más fácil a más difícil (un escalón cada 4 rondas).
'use strict';
SQ.GRUPOS = SQ.congela([
  [
    ['bunny', 'sq1', 'sq2'],
    ['fox', 'bunny'],
    ['conejoC', 'meer', 'beaver'],
    ['cow', 'sq1', 'sq2'],
    ['conejoQ', 'beaver'],
  ],
  [
    ['fox', 'sq1', 'sq2', 'meer'],
    ['cow', 'bunny', 'sq1', 'sq2'],
    ['coon', 'bunny', 'meer'],
    ['cow', 'vaca', 'sq1', 'sq2'],
    ['fox', 'beaver', 'conejoC'],
    ['conejoZ', 'fox', 'sq1', 'sq2'],
  ],
  [
    ['perro1', 'perro2', 'fox', 'meer'],
    ['huron', 'cow', 'vaca'],
    ['huron', 'conejoQ', 'sq1', 'sq2', 'vaca'],
    ['coon', 'fox', 'meer', 'bunny'],
    ['castorT', 'fox', 'meer'],
    ['conejoZ', 'cow', 'sq1', 'sq2'],
  ],
  [
    ['ardillaB', 'sq2', 'cow', 'bunny'],
    ['huron', 'perro1', 'perro2', 'fox'],
    ['cow', 'vaca', 'fox', 'conejoC', 'meer'],
    ['castorT', 'cow', 'meer', 'sq1', 'sq2'],
    ['perro1', 'perro2', 'conejoZ', 'cow'],
    ['huron', 'fox', 'coon', 'meer', 'sq1', 'sq2'],
  ],
]);

;
// Fans of Squish · DATOS · OJOS: por dónde se recorta cada ojo en la cara (lienzo de 1000 x 1000) y cuánto se mueve la pupila (mx, my).
// Generado al dibujar las caras (docs/guia/juegos/squish/README.md): no se retoca a mano.
'use strict';
SQ.OJOS = SQ.congela({
  bunny: [
    { cx: 320.905, cy: 458.35, ang: 0, d: 'M-105.28 0A105.28 117.60000000000001 0 1 1 105.28 0A105.28 117.60000000000001 0 1 1 -105.28 0Z', mx: 0, my: 0, t: 'espiral' },
    { cx: 679.095, cy: 475.01, ang: -4, d: 'M-88 -16.2C-89.76 -120.96000000000001 89.76 -120.96000000000001 88 -16.2C89.76 81 48.400000000000006 108 0 108C-48.400000000000006 108 -89.76 81 -88 -16.2Z', mx: 21.119999999999997, my: 17.28, t: 'iris' },
  ],
  fox: [
    { cx: 320.905, cy: 462.515, ang: 9, d: 'M-96 -12.9C-97.92 -96.32000000000001 97.92 -96.32000000000001 96 -12.9C97.92 64.5 52.800000000000004 86 0 86C-52.800000000000004 86 -97.92 64.5 -96 -12.9Z', mx: 23.04, my: 13.76, t: 'iris' },
    { cx: 679.095, cy: 462.515, ang: -9, d: 'M-96 -12.9C-97.92 -96.32000000000001 97.92 -96.32000000000001 96 -12.9C97.92 64.5 52.800000000000004 86 0 86C-52.800000000000004 86 -97.92 64.5 -96 -12.9Z', mx: 23.04, my: 13.76, t: 'iris' },
  ],
  beaver: [
    { cx: 329.235, cy: 475.01, ang: 0, d: 'M-84 -15C-85.68 -112.00000000000001 85.68 -112.00000000000001 84 -15C85.68 75 46.2 100 0 100C-46.2 100 -85.68 75 -84 -15Z', mx: 20.16, my: 16, t: 'iris' },
    { cx: 670.765, cy: 475.01, ang: 0, d: 'M-84 -15C-85.68 -112.00000000000001 85.68 -112.00000000000001 84 -15C85.68 75 46.2 100 0 100C-46.2 100 -85.68 75 -84 -15Z', mx: 20.16, my: 16, t: 'iris' },
  ],
  cow: [
    { cx: 341.73, cy: 450.02, ang: 0, d: 'M-84 -15.6C-85.68 -116.48000000000002 85.68 -116.48000000000002 84 -15.6C85.68 78 46.2 104 0 104C-46.2 104 -85.68 78 -84 -15.6Z', mx: 20.16, my: 16.64, t: 'iris' },
    { cx: 658.27, cy: 450.02, ang: 0, d: 'M-84 -15.6C-85.68 -116.48000000000002 85.68 -116.48000000000002 84 -15.6C85.68 78 46.2 104 0 104C-46.2 104 -85.68 78 -84 -15.6Z', mx: 20.16, my: 16.64, t: 'iris' },
  ],
  sq1: [
    { cx: 320.905, cy: 458.35, ang: 0, d: 'M-106.39999999999999 0A106.39999999999999 118.72 0 1 1 106.39999999999999 0A106.39999999999999 118.72 0 1 1 -106.39999999999999 0Z', mx: 53.76, my: 58.24, t: 'iris' },
    { cx: 679.095, cy: 458.35, ang: 0, d: 'M-95 0A95 106 0 1 1 95 0A95 106 0 1 1 -95 0Z', mx: 48, my: 52, t: 'iris' },
  ],
  sq2: [
    { cx: 320.905, cy: 466.68, ang: 0, d: 'M-92 -16.8C-93.84 -125.44000000000001 93.84 -125.44000000000001 92 -16.8C93.84 84 50.6 112 0 112C-50.6 112 -93.84 84 -92 -16.8Z', mx: 22.08, my: 17.92, t: 'iris' },
    { cx: 679.095, cy: 466.68, ang: 0, d: 'M-92 -16.8C-93.84 -125.44000000000001 93.84 -125.44000000000001 92 -16.8C93.84 84 50.6 112 0 112C-50.6 112 -93.84 84 -92 -16.8Z', mx: 22.08, my: 17.92, t: 'iris' },
  ],
  vaca: [
    { cx: 320.905, cy: 466.68, ang: 0, d: 'M-86 -15.899999999999999C-87.72 -118.72000000000001 87.72 -118.72000000000001 86 -15.899999999999999C87.72 79.5 47.300000000000004 106 0 106C-47.300000000000004 106 -87.72 79.5 -86 -15.899999999999999Z', mx: 20.64, my: 16.96, t: 'iris' },
    { cx: 679.095, cy: 466.68, ang: 0, d: 'M-86 -15.899999999999999C-87.72 -118.72000000000001 87.72 -118.72000000000001 86 -15.899999999999999C87.72 79.5 47.300000000000004 106 0 106C-47.300000000000004 106 -87.72 79.5 -86 -15.899999999999999Z', mx: 20.64, my: 16.96, t: 'iris' },
  ],
  huron: [
    { cx: 320.905, cy: 475.01, ang: 12, d: 'M-94 -12C-95.88 -89.60000000000001 95.88 -89.60000000000001 94 -12C95.88 60 51.7 80 0 80C-51.7 80 -95.88 60 -94 -12Z', mx: 22.56, my: 12.8, t: 'iris' },
    { cx: 679.095, cy: 475.01, ang: -12, d: 'M-94 -12C-95.88 -89.60000000000001 95.88 -89.60000000000001 94 -12C95.88 60 51.7 80 0 80C-51.7 80 -95.88 60 -94 -12Z', mx: 22.56, my: 12.8, t: 'iris' },
  ],
  perro1: [
    { cx: 329.235, cy: 458.35, ang: 0, d: 'M-84 -13.799999999999999C-85.68 -103.04 85.68 -103.04 84 -13.799999999999999C85.68 69 46.2 92 0 92C-46.2 92 -85.68 69 -84 -13.799999999999999Z', mx: 20.16, my: 14.72, t: 'iris' },
    { cx: 670.765, cy: 458.35, ang: 0, d: 'M-84 -13.799999999999999C-85.68 -103.04 85.68 -103.04 84 -13.799999999999999C85.68 69 46.2 92 0 92C-46.2 92 -85.68 69 -84 -13.799999999999999Z', mx: 20.16, my: 14.72, t: 'iris' },
  ],
  perro2: [
    { cx: 329.235, cy: 458.35, ang: 0, d: 'M-87.39999999999999 0A87.39999999999999 97.52000000000001 0 1 1 87.39999999999999 0A87.39999999999999 97.52000000000001 0 1 1 -87.39999999999999 0Z', mx: 44.16, my: 47.84, t: 'iris' },
    { cx: 670.765, cy: 458.35, ang: 0, d: 'M-87.39999999999999 0A87.39999999999999 97.52000000000001 0 1 1 87.39999999999999 0A87.39999999999999 97.52000000000001 0 1 1 -87.39999999999999 0Z', mx: 44.16, my: 47.84, t: 'iris' },
  ],
  meer: [
    { cx: 320.905, cy: 475.01, ang: 0, d: 'M-84 -15C-85.68 -112.00000000000001 85.68 -112.00000000000001 84 -15C85.68 75 46.2 100 0 100C-46.2 100 -85.68 75 -84 -15Z', mx: 20.16, my: 16, t: 'iris' },
    { cx: 679.095, cy: 475.01, ang: 0, d: 'M-84 -15C-85.68 -112.00000000000001 85.68 -112.00000000000001 84 -15C85.68 75 46.2 100 0 100C-46.2 100 -85.68 75 -84 -15Z', mx: 20.16, my: 16, t: 'iris' },
  ],
  coon: [
    { cx: 320.905, cy: 475.01, ang: 7, d: 'M-98 -13.799999999999999C-99.96000000000001 -103.04 99.96000000000001 -103.04 98 -13.799999999999999C99.96000000000001 69 53.900000000000006 92 0 92C-53.900000000000006 92 -99.96000000000001 69 -98 -13.799999999999999Z', mx: 23.52, my: 14.72, t: 'iris' },
    { cx: 679.095, cy: 475.01, ang: -7, d: 'M-98 -13.799999999999999C-99.96000000000001 -103.04 99.96000000000001 -103.04 98 -13.799999999999999C99.96000000000001 69 53.900000000000006 92 0 92C-53.900000000000006 92 -99.96000000000001 69 -98 -13.799999999999999Z', mx: 23.52, my: 14.72, t: 'iris' },
  ],
});

;
// Fans of Squish · DATOS · INICIO: dónde está cada cosa en el dibujo de la Madriguera (img/inicio.webp). Todo en casillas de pantalla: 6 de
// ancho, desde arriba a la izquierda.
'use strict';
SQ.INICIO = SQ.congela({
  tamano: 0.7,                 // cuánto mide aquí un animal respecto al tablero
  ventana: [0, 3, 6, 5.8],    // el trozo de la casa donde pueden estar: [x, y, ancho, alto]
  maximo: 4,                    // cuántos hay a la vez (o uno menos)
  // dónde puede estar cada uno, quién cabe y, si el sitio la pide, qué trastada hace. Los fijos salen siempre; del resto, uno o dos
  sitios: [
    { x: 2.74, y: 7.12, fijo: true, quienes: ['fox', 'cow', 'coon', 'perro1', 'conejoZ', 'bunny'] },
    { x: 4.1, y: 6.8, fijo: true, quienes: ['bunny', 'conejoC', 'conejoQ', 'perro2', 'beaver'] },
    { x: 1.22, y: 5.98, quienes: ['sq1', 'sq2', 'meer'], trastada: 'cocina' },
    { x: 1.4, y: 4.8, quienes: ['meer', 'vaca'], trastada: 'trepa' },
    { x: 3.35, y: 4.95, quienes: ['sq1', 'sq2', 'vaca'], trastada: 'resbala' },
  ],
  // la vuelta entera: baja del huerto por el tobogán amarillo, da un bote hasta la mesa y se va por el rojo
  toboganes: [
    [[3.38, 4.85], [3.05, 5.25], [2.9, 5.85]],
    [[4.3, 7.3], [4.95, 7.45], [5.2, 7.85], [5.2, 8.25]],
  ],
  // lo que hace cada especie; `todas` vale para cualquiera
  trastadas: {
    todas: ['duerme', 'baila', 'salta'],
    bunny: ['rebota'], beaver: ['explota'], fox: ['desaparece'], coon: ['tira'], cow: ['pisa'], perro: ['persigue'], sq: [], meer: [], vaca: [],
  },
  ojos: [
    { x: 3.98, y: 3.72, color: '#ffe27a' }, { x: 4.78, y: 8.52, color: '#ffc65c' }, { x: 2.04, y: 9.88, color: '#ffc65c' }, { x: 4.78, y: 11.4, color: '#9dffb0' },
  ],
  faroles: [{ x: 2.77, y: 5.3 }, { x: 4.12, y: 5.9 }],   // de dónde cuelgan
  nubes: [{ x: 0.3, y: 0.05, w: 1.5, n: 1 }, { x: 3.2, y: 0.35, w: 0.9, n: 2 }],
  humo: { x: 1.22, y: 5.75 },
  // las piezas del título, en % de su caja; `alto`, lo que mide respecto al ancho de la caja
  letras: [
    { img: 'letra-1', x: 0, y: 33.7, w: 23.52, alto: 0.280 }, { img: 'letra-2', x: 20.09, y: 45.65, w: 22.7, alto: 0.296 },
    { img: 'letra-3', x: 37, y: 47.17, w: 22.81, alto: 0.204 }, { img: 'letra-4', x: 55.56, y: 43.26, w: 10.64, alto: 0.213 },
    { img: 'letra-5', x: 60.52, y: 47.39, w: 19.15, alto: 0.212 }, { img: 'letra-6', x: 75.65, y: 28.48, w: 24.35, alto: 0.312 },
  ],
  lema: { img: 'fans-of', x: 7.45, y: 6.3, w: 43.26 },
  cabeza: { img: 'conejo', cierra: 'conejo-cierra', x: 51.42, y: 0, w: 21.39, sobre: 3 },   // va subida a la letra número `sobre`
});

;
// Fans of Squish · dominio · FORMAS: qué casillas ocupa cada pieza puesta en un sitio, de qué especie es y si dos piezas se tocan.
'use strict';
SQ.especie = k => SQ.ANIMALES[k].especie || k;
SQ.tamano = k => SQ.ANIMALES[k].casillas.length;
SQ.celdas = (k, [fila, columna]) => SQ.ANIMALES[k].casillas.map(([r, c]) => [fila + r, columna + c]);
SQ.pega = (a, b) => a.some(([r, c]) => b.some(([x, y]) => Math.abs(r - x) + Math.abs(c - y) === 1));

;
// Fans of Squish · dominio · GUSTOS: la manía de cada especie. `puestos` es { pieza: [fila, columna] }. true, contento; false, enfadado;
// null, todavía no se sabe (falta su pareja). Contrato de las manías: docs/guia/juegos/squish/README.md.
'use strict';
SQ.GUSTOS = (() => {
  const { celdas, pega, especie } = SQ;
  const otros = (k, puestos) => Object.keys(puestos).filter(q => q !== k && puestos[q]);
  const pareja = (k, puestos) => otros(k, puestos).find(q => especie(q) === especie(k));
  const aSuAire = ({ k, puestos, suyas }) => !otros(k, puestos).some(q => pega(suyas, celdas(q, puestos[q])));

  // dos casillas se ven si están en la misma fila o columna y no hay nada en medio
  function seVen([r, c], [x, y], llenas) {
    if (r !== x && c !== y) return false;
    const dr = Math.sign(x - r), dc = Math.sign(y - c);
    for (let i = r + dr, j = c + dc; i !== x || j !== y; i += dr, j += dc) if (llenas.has(i + ',' + j)) return false;
    return true;
  }
  function perro({ l, k, puestos, suyas }) {
    const o = pareja(k, puestos);
    if (!o) return null;
    const llenas = new Set(l.tapa.map(String)), delOtro = celdas(o, puestos[o]);
    for (const q of otros(k, puestos)) if (q !== o) for (const c of celdas(q, puestos[q])) llenas.add(String(c));
    return suyas.some(a => delOtro.some(b => seVen(a, b, llenas)));
  }
  return {
    bunny: ({ l, k, suyas }) => k === 'conejoZ' || !l.zana || pega(suyas, [l.zana]),   // conejoZ ya lleva su zanahoria
    sq({ k, puestos, suyas }) { const o = pareja(k, puestos); return o ? pega(suyas, celdas(o, puestos[o])) : null; },
    fox: ({ l, suyas }) => suyas.some(([r, c]) => (r === 0 || r === l.R - 1) && (c === 0 || c === l.C - 1)),
    beaver: aSuAire,
    coon: aSuAire,
    vaca({ l, puestos, suyas }) {
      if (!l.ks.cow) return true;
      return puestos.cow ? pega(suyas, celdas('cow', puestos.cow)) : null;
    },
    huron: ({ l, suyas }) => suyas.every(([r]) => r === 0) || suyas.every(([r]) => r === l.R - 1),
    perro,
  };
})();
SQ.gusto = (l, k, puestos) => {
  const suyo = SQ.GUSTOS[SQ.especie(k)];
  return suyo ? suyo({ l, k, puestos, suyas: SQ.celdas(k, puestos[k]) }) : true;
};
// MeerCat calma a quien tenga al lado
SQ.contento = (l, k, puestos) => {
  if (!puestos[k]) return null;
  const v = SQ.gusto(l, k, puestos);
  const calma = v === false && k !== 'meer' && puestos.meer && SQ.pega(SQ.celdas(k, puestos[k]), SQ.celdas('meer', puestos.meer));
  return calma ? true : v;
};
SQ.cabe = (l, k, sitio, puestos) => {
  const ocupadas = new Set([...l.tapa, ...(l.zana ? [l.zana] : [])].map(String));
  for (const q in puestos) if (q !== k && puestos[q]) for (const c of SQ.celdas(q, puestos[q])) ocupadas.add(String(c));
  return SQ.celdas(k, sitio).every(([r, c]) => r >= 0 && c >= 0 && r < l.R && c < l.C && !ocupadas.has(r + ',' + c));
};
// una menos por cada especie enfadada (las parejas cuentan como una), y una como mínimo
SQ.estrellas = (l, puestos) => {
  const mal = new Set(Object.keys(puestos).filter(k => SQ.contento(l, k, puestos) === false).map(SQ.especie));
  return Math.max(1, 3 - mal.size);
};

;
// Fans of Squish · dominio · SOLUCIONES: todas las maneras de que quepan contentos, y la pista que sale de ahí. Cada pieza es un número con
// un bit por casilla, así que se recorren miles de colocaciones en milésimas.
'use strict';
(() => {
  const SOLOS = ['bunny', 'fox', 'huron'];   // a estos les basta con su sitio: lo que no les gusta se descarta antes de recorrer
  const bit = (l, [r, c]) => 1 << (r * l.C + c);

  function sitios(l, k, base) {
    const exige = !l.ks.meer && SOLOS.includes(SQ.especie(k)), salida = [];
    for (let r = 0; r < l.R; r++) for (let c = 0; c < l.C; c++) {
      const suyas = SQ.celdas(k, [r, c]), dentro = suyas.every(([x, y]) => x < l.R && y < l.C);
      const bits = dentro ? suyas.reduce((s, q) => s | bit(l, q), 0) : 0;
      if (dentro && !(bits & base)) salida.push({ sitio: [r, c], bits, vale: !exige || SQ.gusto(l, k, { [k]: [r, c] }) });
    }
    return salida;
  }
  // llama a `ve(puestos)` con cada manera de que quepan; si devuelve true, para
  function recorre(l, ve) {
    const base = [...l.tapa, ...(l.zana ? [l.zana] : [])].reduce((s, c) => s | bit(l, c), 0), puestos = {};
    const piezas = Object.keys(l.ks).map(k => ({ k, suyos: sitios(l, k, base) })).sort((a, b) => a.suyos.length - b.suyos.length);   // primero la que menos sitios tiene
    const sigue = (i, ocupadas) => {
      if (i === piezas.length) return ve(puestos);
      const { k, suyos } = piezas[i];
      for (const q of suyos) {
        if (!q.vale || q.bits & ocupadas) continue;
        puestos[k] = q.sitio;
        if (sigue(i + 1, ocupadas | q.bits)) return true;
        delete puestos[k];
      }
      return false;
    };
    sigue(0, base);
  }
  SQ.soluciones = (l, maximo = 4000) => {
    const ks = Object.keys(l.ks), salida = [];
    recorre(l, p => {
      if (ks.every(k => SQ.contento(l, k, p))) salida.push(Object.fromEntries(ks.map(k => [k, p[k]])));
      return salida.length >= maximo;
    });
    return salida;
  };
  // cuántos quedarían enfadados al poner `k` en su sitio (los que estorban se quitan)
  function enfadados(l, k, sitio, puestos) {
    const suyas = new Set(SQ.celdas(k, sitio).map(String)), quedan = { [k]: sitio };
    for (const q in puestos) if (q !== k && puestos[q] && !SQ.celdas(q, puestos[q]).some(c => suyas.has(String(c)))) quedan[q] = puestos[q];
    return Object.keys(quedan).filter(q => SQ.contento(l, q, quedan) === false).length;
  }
  // la siguiente pieza que conviene poner, cambiando lo menos posible de lo ya puesto y sin que nadie se enfade por el camino (MeerCat, antes
  // que aquellos a los que calma); null si ya está todo
  SQ.pista = (l, puestos) => {
    const igual = (s, k) => String(puestos[k]) === String(s[k]);
    let mejor = null, iguales = -1;
    for (const s of SQ.soluciones(l)) {
      const n = Object.keys(s).filter(k => puestos[k] && igual(s, k)).length;
      if (n > iguales) { iguales = n; mejor = s; }
    }
    if (!mejor) return null;
    const faltan = Object.keys(mejor).filter(k => !igual(mejor, k)).map(k => ({ k, sitio: mejor[k], mal: enfadados(l, k, mejor[k], puestos) }));
    faltan.sort((a, b) => a.mal - b.mal || SQ.tamano(b.k) - SQ.tamano(a.k));
    return faltan.length ? { k: faltan[0].k, sitio: faltan[0].sitio } : null;
  };
})();

;
// Fans of Squish · dominio · CREADOR: puzles nuevos para el Reto sin fin. El azar llega de fuera (`azar()`, de 0 a 1): con la misma semilla
// sale el mismo puzle.
'use strict';
(() => {
  const PEGAZANA = ['bunny', 'conejoC', 'conejoQ'];
  const medidas = k => [Math.max(...SQ.ANIMALES[k].casillas.map(q => q[1])) + 1, Math.max(...SQ.ANIMALES[k].casillas.map(q => q[0])) + 1];
  // cuánto se pisan dos nubes de casillas
  const pisa = (suyas, puestas) => {
    let coste = 0;
    for (const [u, v] of suyas) for (const [s, q] of puestas) coste += Math.max(0, 1.04 - Math.abs(u - s)) * Math.max(0, 1.04 - Math.abs(v - q));
    return coste;
  };
  // un sitio en el suelo para `k`: de catorce al azar, el que menos pisa a los que ya hay
  function hueco(k, puestas, y0, y1, azar) {
    const [w, h] = medidas(k), oreja = [-0.35, SQ.ANIMALES[k].casillas[0][1]];
    let mejor = null, menos = 1e9;
    for (let i = 0; i < 14; i++) {
      const x = w / 2 + 0.06 + azar() * (5.88 - w), y = y0 + 0.3 + h / 2 + azar() * Math.max(0, y1 - y0 - 0.3 - h);
      const suyas = [...SQ.ANIMALES[k].casillas, oreja].map(([r, c]) => [y - h / 2 + r + 0.5, x - w / 2 + c + 0.5]), coste = pisa(suyas, puestas);
      if (coste < menos) { menos = coste; mejor = { x, y, suyas }; }
    }
    return { ...mejor, coste: menos };
  }
  // dónde esperan en el suelo, lo más separados que se pueda
  SQ.espera = (ks, R, azar) => {
    const y0 = 2.1 + (4 - R) / 2 + R + 0.62, orden = [...ks].sort((a, b) => SQ.tamano(b) - SQ.tamano(a));
    let mejor = null, menos = 1e9;
    for (let t = 0; t < 500 && menos > 0.02; t++) {
      const sitios = {}, puestas = [];
      let coste = 0;
      for (const k of orden) {
        const q = hueco(k, puestas, y0, 11.5, azar);
        coste += q.coste; sitios[k] = [+q.x.toFixed(2), +q.y.toFixed(2)]; puestas.push(...q.suyas);
      }
      if (coste < menos) { menos = coste; mejor = sitios; }
    }
    return mejor;
  };
  function barajadas(R, C, azar) {
    const cs = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cs.push([r, c]);
    for (let i = cs.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [cs[i], cs[j]] = [cs[j], cs[i]]; }
    return cs;
  }
  // un puzle con estas piezas, `libres` casillas de sobra y entre 1 y `maximo` maneras de tenerlos a todos contentos
  SQ.creaPuzle = ({ ks, R, C, libres, maximo, intentos }, azar) => {
    const zana = ks.some(k => PEGAZANA.includes(k)), tapas = R * C - ks.reduce((s, k) => s + SQ.tamano(k), 0) - (zana ? 1 : 0) - libres;
    if (tapas < 0) return null;
    let facil = null;
    const acaba = l => ({ ...l, ks: SQ.espera(ks, R, azar) });
    for (let t = 0; t < intentos; t++) {
      const cs = barajadas(R, C, azar), l = { R, C, tapa: cs.slice(0, tapas), zana: zana ? cs[tapas] : null, ks: Object.fromEntries(ks.map(k => [k, [3, 9]])) };
      const n = SQ.soluciones(l, maximo + 1).length;
      if (n >= 1 && n <= maximo) return acaba(l);
      if (n > maximo && !facil) facil = l;
    }
    return facil && acaba(facil);
  };
  // lo que pide cada ronda: más piezas, menos casillas libres y menos maneras de colocarlas
  function encargo(i, escalon, ks) {
    const n = ks.reduce((s, k) => s + SQ.tamano(k), 0) + 1, R = n > 15 ? 5 : 4, C = n > 11 ? 5 : 4;
    const ariscos = ks.some(k => ['beaver', 'coon', 'perro'].includes(SQ.especie(k)));   // con estos hace falta sitio de más
    const libres = Math.max(1, (escalon < 2 ? 4 : 3) - Math.floor(i / 9) + (ariscos ? 2 : 0));
    return { ks, R, C, libres: Math.min(libres, R * C - n), maximo: [14, 9, 6, 4][escalon], intentos: 60 };
  }
  // la ronda i (la primera es la 0); `antes` es el puzle que se acaba de jugar, para no repetir los mismos animales
  SQ.ronda = (i, antes, azar) => {
    const escalon = Math.min(3, Math.floor(i / 4)), grupos = SQ.GRUPOS[i >= 20 ? 2 + Math.floor(azar() * 2) : escalon];
    for (let t = 0; t < 12; t++) {
      const ks = grupos[Math.floor(azar() * grupos.length)];
      if (antes && String(Object.keys(antes.ks)) === String(ks) && t < 8) continue;
      const l = SQ.creaPuzle(encargo(i, escalon, ks), azar);
      if (l) return l;
    }
    return SQ.PUZLES[0];
  };
})();

;
// Fans of Squish · dominio · PREMIOS: qué se gana al acabar un puzle o una ronda, y cuál toca después. Recibe las reglas (AJUSTES.reglas) y
// devuelve lo nuevo: no guarda nada.
'use strict';
SQ.esDuro = i => i >= 9 && (i + 1) % 5 === 0;   // uno de cada cinco es difícil y paga el doble
SQ.siguiente = estrellas => Math.max(0, estrellas.findIndex(q => !q));

// `hechas`: estrellas de ahora; `ayuda`: si se usó la pista; `limpio`: sin líos ni pista
SQ.premioPuzle = (guarda, { n, hechas, ayuda, limpio }, reglas) => {
  const antes = guarda.estrellas[n], salida = { pago: Math.max(0, reglas.premio[hechas] - reglas.premio[antes]) * (SQ.esDuro(n) ? 2 : 1), racha: guarda.racha, extraRacha: 0, corona: false, mejor: Math.max(antes, hechas) };
  if (antes < 3) salida.racha = hechas === 3 && !ayuda ? guarda.racha + 1 : 0;
  if (antes < 3 && salida.racha > 1) {
    salida.extraRacha = Math.min(salida.racha, reglas.racha.tope) * reglas.racha.paso;
    salida.pago += salida.extraRacha;
  }
  salida.corona = limpio && hechas === 3 && !guarda.corona[n];
  return salida;
};
SQ.premioRonda = (ronda, vidas, reglas) => ({ pago: reglas.reto.base + ronda, vida: ronda % reglas.reto.cada === 0 && vidas < reglas.reto.vidas });

// qué se dice al acabar el reto: `hechas` rondas ganadas y el récord de antes
SQ.finalReto = (hechas, antes) => {
  const falta = antes - hechas;
  if (falta < 0) return { tipo: 'record' };
  if (!hechas) return { tipo: 'nada', antes };
  if (falta === 0) return { tipo: 'igual' };
  return falta <= 2 ? { tipo: 'casi', falta: falta + 1 } : { tipo: 'nada', antes };
};

;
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
    musica: g.musica !== false,
    nombre: typeof g.nombre === 'string' ? g.nombre : '',   // el del ranking
  };
};

;
// Fans of Squish · dominio · VISITA: quién está en la cocina al entrar, dónde y qué trastada hace. Puro: el azar llega de fuera.
'use strict';
(() => {
  const elige = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const prefiere = (lista, vale) => { const buenos = lista.filter(vale); return buenos.length ? buenos : lista; };
  function baraja(lista, azar) {
    const q = [...lista];
    for (let i = q.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(azar() * (i + 1))); [q[i], q[j]] = [q[j], q[i]]; }
    return q;
  }
  // los sitios de esta vez: los fijos y, del resto, los que falten
  function sitios({ sitios: todos, maximo }, azar) {
    const cuantos = azar() < 0.7 ? maximo : maximo - 1, fijos = todos.filter(s => s.fijo);
    return [...fijos, ...baraja(todos.filter(s => !s.fijo), azar).slice(0, cuantos - fijos.length)];
  }
  function trastada({ trastadas }, sitio, especie, usadas, azar) {
    if (sitio.trastada) return sitio.trastada;
    const suyas = trastadas[especie] || [];
    return elige(prefiere([...suyas, ...suyas, ...trastadas.todas], t => !usadas.includes(t)), azar);   // las suyas salen el doble
  }
  // `antes`: lo que devolvió la vez anterior. No repite especie ni, si puede, animal ni trastada
  SQ.visita = (casa, antes, azar) => {
    const sale = [], eran = antes.map(q => q.k), usadas = antes.map(q => q.trastada);
    for (const sitio of sitios(casa, azar)) {
      const libres = sitio.quienes.filter(k => !sale.some(q => SQ.especie(q.k) === SQ.especie(k)));
      if (!libres.length) continue;
      const k = elige(prefiere(libres, q => !eran.includes(q)), azar), que = trastada(casa, sitio, SQ.especie(k), usadas, azar);
      usadas.push(que);
      sale.push({ k, x: sitio.x, y: sitio.y, trastada: que });
    }
    return sale;
  };
})();

;
// Fans of Squish · dominio · GELATINA: las letras del título. Cada una cae, rebota, se aplasta y empuja a las de al lado. Puro: el reloj y el
// azar llegan de fuera. Medidas en alturas de letra: x, y, lo que se ha movido; a, cuánto está aplastada (1 sería del todo); g, inclinación.
'use strict';
(() => {
  const TOPE = 0.42, FUERZA = { x: 150, a: 210, g: 130 }, FRENO = { x: 9, a: 8.5, g: 8 }, PESO = 26;
  const muelle = (q, eje, meta, dt) => { const v = 'v' + eje; q[v] += ((meta - q[eje]) * FUERZA[eje] - q[v] * FRENO[eje]) * dt; q[eje] += q[v] * dt; };
  SQ.creaGelatina = (cuantas, cae = true) => Array.from({ length: cuantas }, (_, i) => ({
    x: 0, y: cae ? -3.4 : 0, a: 0, g: 0, vx: 0, vy: 0, va: 0, vg: 0, espera: cae ? 0.15 + i * 0.13 : 0,
  }));
  // al llegar al suelo se aplasta y rebota un poco
  function vuela(q, dt) {
    if (q.y === 0 && q.vy === 0) return false;
    q.vy += PESO * dt; q.y += q.vy * dt;
    if (q.y < 0) return false;
    const golpe = q.vy;
    q.y = 0; q.vy = golpe > 2.4 ? -golpe * 0.3 : 0; q.va += golpe * 0.62;
    return golpe > 2.4;
  }
  // avanza `dt` segundos; devuelve las que acaban de caer
  SQ.pasaGelatina = (L, tau, dt) => {
    const caen = [];
    L.forEach((q, i) => {
      if (q.espera > 0) { q.espera -= dt; return; }
      if (vuela(q, dt)) caen.push(i);
      const gorda = j => (L[j] && L[j].y > -0.3 ? L[j].a : 0);                        // la de al lado, aplastada, ocupa más y empuja
      muelle(q, 'x', (gorda(i - 1) - gorda(i + 1)) * 0.22, dt);
      muelle(q, 'a', 0.022 * Math.sin(tau * 1.9 + i * 0.75), dt);                     // respira
      muelle(q, 'g', q.x * 0.35 + 0.012 * Math.sin(tau * 1.1 + i * 1.7), dt);
      q.a = SQ.entre(q.a, -TOPE, TOPE);
    });
    return caen;
  };
  SQ.aprieta = (L, i, lado) => {
    L[i].va += 5.4; L[i].vg += lado * 1.6;
    for (const [j, s] of [[i - 1, -1], [i + 1, 1]]) if (L[j]) { L[j].vx += s * 1.1; L[j].va -= 1.2; }
  };
  const SORPRESAS = {
    salta(L, i) { L[i].vy = -5; L[i].va -= 3.4; },
    empuja(L, i, lado) { L[i].vx += lado * 2.6; L[i].vg += lado * 2; if (L[i + lado]) { L[i + lado].va += 2.6; L[i + lado].vx += lado * 1.6; } },
    ola(L) { L.forEach((q, i) => { q.espera = 0.001 + i * 0.07; q.vy = -3.6; q.y = Math.min(q.y, -0.001); }); },
  };
  // cada pocos segundos, una da la sorpresa
  SQ.sorprende = (L, azar) => {
    const r = azar(), cual = r < 0.5 ? 'salta' : r < 0.85 ? 'empuja' : 'ola';
    SORPRESAS[cual](L, Math.min(L.length - 1, Math.floor(azar() * L.length)), azar() < 0.5 ? -1 : 1);
    return cual;
  };
})();

;
// Fans of Squish · aplicación · ESTADO: lo que está pasando ahora (SQ.E) y las preguntas que se le hacen. Los animales son objetos de
// adaptadores/animal.js; aquí solo se miran sus datos (dónde están, si están puestos, si están contentos).
'use strict';
SQ.E = {
  escena: '', todos: [], A: [],           // qué pantalla hay, todos los animales y los de este puzle
  n: 0, puzle: null, reto: null, ronda: null,   // número (-1 en el reto) y datos del puzle; del reto, { r, vidas, ganado, antes } y su último puzle
  OX: 0.5, OY: 2.1,                       // esquina del tablero, en casillas
  suj: null,                              // lo que hay cogido: { a, x, y, modo... }
  lio: null, cola: [], lios: 0, ayuda: false,   // el lío en marcha, los que esperan turno, cuántos van y si se usó la pista
  vuelos: [], tun: null, fin: null, hechas: 0, entrada: 0,
  tau: 0, tiembla: 0, tab: { s: 1, oculto: false }, mano: { quieto: 0, t: 0 },
  part: [], tiros: [], humos: [], bums: [], papel: [], charcos: [{ t: 9, a: null }, { t: 9, a: null }],   // corazones, basura, humo, explosiones, confeti y charcos
  guarda: null,                           // el progreso (dominio/progreso.js)
};
SQ.libre = () => SQ.E.escena === 'juego' && !SQ.E.lio && !SQ.E.vuelos.length && SQ.E.entrada <= 0;
SQ.puestos = () => Object.fromEntries(SQ.E.A.filter(a => a.puesto).map(a => [a.k, a.puesto]));
SQ.sitio = (a, p) => [SQ.E.OX + p[1] + a.w / 2, SQ.E.OY + p[0] + a.h / 2];
// qué pasaría si se soltara aquí: su casilla, sus casillas, si hay alguna dentro, si la mitad está dentro y si cabe
SQ.prueba = a => {
  const { E } = SQ, l = E.puzle, sitio = [Math.round(a.y - E.OY - a.h / 2), Math.round(a.x - E.OX - a.w / 2)], c = SQ.celdas(a.k, sitio);
  const den = c.filter(([r, q]) => r >= 0 && q >= 0 && r < l.R && q < l.C).length;
  return { sitio, c, den, sobre: den * 2 >= c.length, ok: SQ.cabe(l, a.k, sitio, SQ.puestos()) };
};
SQ.salva = () => SQ.puertos.almacen.salva(SQ.E.guarda);

;
// Fans of Squish · aplicación · ÁNIMO: quién está contento y quién no después de cada movimiento, y lo que se contagia a los demás.
'use strict';
SQ.corazon = (x, y, espera = 0) => {
  const { azar } = SQ.puertos;
  SQ.E.part.push({ x, y, t: -espera, v: 0.8 + azar() * 0.5, k: 0.30 + azar() * 0.14, f: azar() * 6 });
};
SQ.corazones = (a, cuantos) => {
  const [x, y] = a.b.donde();
  for (let i = 0; i < cuantos; i++) SQ.corazon(x + (SQ.puertos.azar() - 0.5) * 0.8, y - 0.2, i * 0.09);
};
// los de al lado notan el golpe
SQ.vecinos = (a, fuerza) => {
  for (const b of SQ.E.A) if (b !== a && Math.hypot(b.x - a.x, b.y - a.y) < 2.6) b.b.golpe(a.x, a.y, fuerza);
};
(() => {
  // la música suma un instrumento por cada especie contenta
  function llenaMusica() {
    const { A } = SQ.E, especies = [...new Set(A.map(a => SQ.especie(a.k)))];
    SQ.puertos.musica.llena(especies.filter(e => A.every(a => SQ.especie(a.k) !== e || a.bien)).length / especies.length);
  }
  function mira(a, puestos) {
    const v = SQ.contento(SQ.E.puzle, a.k, puestos);
    a.bien = v === true; a.mal = v === false;
  }
  // al levantar uno, los demás se recalculan sin liarla
  SQ.calla = () => {
    const puestos = SQ.puestos();
    for (const a of SQ.E.A) mira(a, puestos);
    llenaMusica();
  };
  // al soltarlo: si alguien no lo está, que la líe; si están todos, se ha ganado
  SQ.revisa = () => {
    const { E } = SQ, puestos = SQ.puestos();
    E.cola = [];
    for (const a of E.A) {
      const antes = a.bien;
      mira(a, puestos);
      if (a.bien && !antes && a.puesto) { a.contento = 1.1; SQ.corazones(a, 3); SQ.puertos.voz.habla(a.k, 'bien'); }
      if (a.mal && !a.liado && !E.cola.some(b => SQ.especie(b.k) === SQ.especie(a.k))) E.cola.push(a);
    }
    llenaMusica();
    if (E.cola.length) SQ.empiezaLio(E.cola[0]);
    else if (E.A.every(a => a.puesto)) SQ.gana();
  };
})();

;
// Fans of Squish · aplicación · LÍOS de uno en uno: cuando un animal no tiene lo que quiere, monta el número una sola vez por puzle. Cada lío
// dice cuánto dura, qué pasa al empezar, en cada instante t y al acabar. Los que se llevan a los vecinos por delante, en lios-vecinos.js.
'use strict';
SQ.LIOS = {};
SQ.quita = a => { a.puesto = null; a.mal = a.bien = false; };
SQ.otroDe = a => SQ.E.A.find(b => b !== a && SQ.especie(b.k) === SQ.especie(a.k)) || a;
SQ.tiemblaTodo = v => { SQ.E.tiembla = Math.max(SQ.E.tiembla, v); };
SQ.charco = a => { const q = SQ.E.charcos.find(c => c.t > 5) || SQ.E.charcos[0]; q.t = 0; q.a = a; };

// sale rebotando por toda la habitación y acaba despatarrado en el suelo
SQ.LIOS.bunny = a => {
  const { voz } = SQ.puertos, P = [[a.x, a.y], [5.0, 3.0], [1.1, 5.6], [4.9, 7.6], [1.2, 9.6], [3.6, 6.4], a.en], D = 0.36, CAE = (P.length - 1) * D;
  let n = 0;
  const bote = () => { voz.tono(300, 760, 0.13, 0.22); voz.ruido(0.10, 900, 200, 0.25); a.b.golpe(a.x, a.y, 3); SQ.vecinos(a, 1.5); };
  function rebota(t) {
    const i = Math.min(P.length - 2, Math.floor(t / D)), k = Math.min(1, (t - i * D) / D);
    a.x = SQ.mezcla(P[i][0], P[i + 1][0], k); a.y = SQ.mezcla(P[i][1], P[i + 1][1], k);
    a.salto = Math.sin(k * Math.PI) * 1.5; a.gy = t * 7; a.s = 1 + Math.sin(k * Math.PI) * 0.08;
    if (i > n) { n = i; bote(); }
  }
  function despatarrado(q) {
    if (n < 99) { n = 99; bote(); SQ.tiemblaTodo(0.16); }
    [a.x, a.y] = a.en;
    a.salto = 0; a.gy = Math.max(0, 0.5 - q) * 0.5; a.sy = 1 - 0.45 * Math.exp(-q * 7); a.s = 1 + 0.12 * Math.exp(-q * 7); a.estrellas = true;
  }
  return {
    dur: P.length * D + 0.75,
    empieza() { SQ.quita(a); voz.habla('bunny', 'no'); },
    paso(t) { a.cara = 'mareo'; if (t < CAE) rebota(t); else despatarrado(t - CAE); },
    acaba() { a.b.pon(a.x, a.y, 0); },
  };
};
// las dos lloran a chorros y dejan un charco
SQ.LIOS.sq = a => {
  const { voz } = SQ.puertos, o = SQ.otroDe(a);
  let n = 0;
  return {
    dur: 2.7,
    empieza() { SQ.charco(a); SQ.charco(o); },
    paso(t) {
      for (const q of [a, o]) { q.cara = 'lloro'; q.chorros = t > 0.2 && t < 2.5; q.salto = Math.abs(Math.sin(t * 14 + q.fila)) * 0.05; }
      if (t > n * 0.42) { n++; voz.habla(n % 2 ? 'sq1' : 'sq2', 'no'); voz.ruido(0.3, 2600, 1200, 0.05); }
    },
    acaba() {},
  };
};
// desaparece: solo quedan los ojos y la sonrisa
SQ.LIOS.fox = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  const seVe = t => (t < 0.5 ? 1 - t / 0.5 : t < 2.5 ? 0 : (t - 2.5) / 0.5);
  return {
    dur: 3.1,
    empieza() { voz.tono(900, 240, 0.5, 0.14); },
    paso(t) {
      const k = seVe(t);
      a.nitidez = Math.min(1, k); a.cara = k < 0.6 ? 'fantasma' : 'enfado'; a.salto = k < 0.2 ? Math.sin(t * 5) * 0.10 + 0.12 : 0;
      if (t > 0.8 && !n) { n = 1; voz.habla('fox', 'mimo'); }
      if (t > 2.5 && n < 2) { n = 2; voz.tono(300, 900, 0.4, 0.12); }
    },
    acaba() { a.nitidez = 1; },
  };
};
// echa de menos su armadura
SQ.LIOS.vaca = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  return {
    dur: 2.6,
    empieza() { SQ.charco(a); },
    paso(t) {
      a.cara = 'lloro'; a.chorros = t > 0.2 && t < 2.4; a.salto = Math.abs(Math.sin(t * 12)) * 0.05;
      if (t > n * 0.6) { n++; voz.habla('cow', 'no'); voz.ruido(0.3, 2600, 1200, 0.05); }
    },
    acaba() {},
  };
};
// sin pared detrás se siente vigilado: bomba de humo y al suelo
SQ.LIOS.huron = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  const humo = (dur, f, vol) => { SQ.E.humos.push({ x: a.x, y: a.y, t: 0 }); voz.ruido(dur, f, 200, vol); };
  return {
    dur: 2.3,
    empieza() { voz.habla('coon', 'no'); },
    paso(t) {
      if (t < 0.6) { a.cara = 'susto'; a.tiembla = true; return; }
      if (!n) { n = 1; humo(0.5, 2400, 0.5); SQ.quita(a); a.tiembla = false; }
      if (t < 1.2) { a.nitidez = 0; a.cara = 'cerr'; return; }
      if (n < 2) { n = 2; [a.x, a.y] = a.en; a.b.pon(a.x, a.y, 0); humo(0.4, 2000, 0.4); }
      a.nitidez = Math.min(1, (t - 1.2) / 0.3); a.cara = 'mareo';
    },
    acaba() { a.nitidez = 1; },
  };
};
// no se ven: se ponen a aullar
SQ.LIOS.perro = a => {
  const o = SQ.otroDe(a);
  let n = 0;
  return {
    dur: 2.6,
    empieza() {},
    paso(t) {
      for (const q of [a, o]) { q.cara = 'lloro'; q.chorros = t > 0.7 && t < 2.3; q.gy = Math.sin(t * 5 + q.fila) * 0.10; q.salto = Math.abs(Math.sin(t * 5 + q.fila)) * 0.14; }
      if (t > n * 0.65) { n++; SQ.puertos.voz.tono(n % 2 ? 420 : 360, n % 2 ? 760 : 640, 0.5, 0.16, 'triangle'); }
    },
    acaba() {},
  };
};

;
// Fans of Squish · aplicación · LÍOS CON VECINOS: los que echan al suelo a quien tengan pegado (BoomBeaver explota y JunkCoon tira basura).
'use strict';
SQ.pegados = a => SQ.E.A.filter(b => b !== a && b.puesto && SQ.pega(SQ.celdas(a.k, a.puesto), SQ.celdas(b.k, b.puesto)));
// los vecinos vuelan desde donde estaban hasta su sitio del suelo; k de 0 a 1
SQ.echa = (vecinos, desde, k, alto) => vecinos.forEach((v, i) => {
  v.x = SQ.mezcla(desde[i][0], v.en[0], SQ.suave(k)); v.y = SQ.mezcla(desde[i][1], v.en[1], SQ.suave(k)); v.salto = Math.sin(k * Math.PI) * alto;
});
// se hincha, se pone rojo, explota y los vecinos salen volando
SQ.LIOS.beaver = a => {
  const { voz } = SQ.puertos, V = SQ.pegados(a), desde = V.map(v => [v.x, v.y]);
  let fase = 0, pita = 0;
  function seHincha(t) {
    const k = t / 1.35;
    a.cara = 'enfado'; a.s = 1 + 0.42 * k * k + Math.sin(t * 50) * 0.02 * k; a.rojo = k; a.salto = k * 0.25;
    SQ.tiemblaTodo(k * 0.05);
    for (const v of V) { v.cara = 'susto'; v.tiembla = true; }
    if (t > pita) { pita = t + Math.max(0.07, 0.3 - k * 0.24); voz.tono(700 + k * 700, 900 + k * 800, 0.06, 0.10, 'triangle'); }
  }
  function explota() {
    fase = 1; SQ.tiemblaTodo(0.42); SQ.E.bums.push({ x: a.x, y: a.y, t: 0 });
    voz.ruido(0.9, 3000, 60, 0.9); voz.tono(140, 38, 0.6, 0.6);
    V.forEach(SQ.quita); SQ.vecinos(a, 3);
  }
  function caen(q) {
    const k = Math.min(1, q / 0.75);
    Object.assign(a, { rojo: 0, hollin: q > 1.1 ? Math.max(0, 1 - (q - 1.1) / 0.5) : 1, s: 1, salto: 0, cara: 'mareo' });
    SQ.echa(V, desde, k, 2.2);
    V.forEach((v, i) => { v.cara = k < 1 ? 'susto' : 'mareo'; v.gy = k < 1 ? k * Math.PI * 2 * (i % 2 ? 1 : -1) : 0; v.sucio = 1; });
    if (k < 1 || fase > 1) return;
    fase = 2; SQ.tiemblaTodo(0.14); voz.chof();
    for (const v of V) v.b.golpe(v.x, v.y, 3);
  }
  return {
    dur: 3.0,
    empieza() { voz.habla('beaver', 'no'); },
    paso(t) { if (t < 1.35) { seHincha(t); return; } if (!fase) explota(); caen(t - 1.35); },
    acaba() { a.hollin = 0; for (const v of V) v.b.pon(v.x, v.y, 0); },
  };
};
// les tira la basura a los vecinos, que se apartan con asco
SQ.LIOS.coon = a => {
  const { voz } = SQ.puertos, V = SQ.pegados(a), desde = V.map(v => [v.x, v.y]);
  let tiradas = 0, fase = 0;
  function tira(t) {
    const b = V[tiradas % V.length] || a;
    a.cara = 'enfado'; a.gy = Math.sin(t * 16) * 0.12; a.salto = Math.abs(Math.sin(t * 10)) * 0.18;
    if (t > tiradas * 0.2 && tiradas < 6) { SQ.E.tiros.push({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, t: 0, d: 0.42, tipo: tiradas % 3 }); tiradas++; voz.ruido(0.08, 1800, 700, 0.18); }
    for (const v of V) { v.cara = t > 0.4 ? 'apre' : 'susto'; v.sucio = Math.min(1, t); v.tiembla = t > 0.4; }
  }
  function seApartan(k) {
    if (!fase) { fase = 1; V.forEach(SQ.quita); voz.pop(); }
    a.cara = 'mimo'; a.gy = 0; a.salto = 0;
    SQ.echa(V, desde, k, 1.6);
    for (const v of V) { v.tiembla = false; v.cara = 'apre'; v.sucio = 1 - k * 0.6; }
    if (k < 1 || fase > 1) return;
    fase = 2; voz.chof();
    for (const v of V) v.b.golpe(v.x, v.y, 3);
  }
  return {
    dur: 2.7,
    empieza() { voz.habla('coon', 'no'); },
    paso(t) { if (t < 1.3) tira(t); else seApartan(Math.min(1, (t - 1.3) / 0.7)); },
    acaba() { for (const v of V) v.b.pon(v.x, v.y, 0); },
  };
};

;
// Fans of Squish · aplicación · PARTIDA: poner un puzle, el Reto sin fin y el turno de cada lío.
'use strict';
SQ.coloca = (l, n) => {
  const { E } = SQ, { escena, pantalla, musica } = SQ.puertos, repite = l === E.puzle;
  Object.assign(E, { n, OX: (SQ.W - l.C) / 2, OY: 2.1 + (4 - l.R) / 2, lio: null, suj: null, fin: null, tun: null, lios: 0, ayuda: false });
  Object.assign(E, { part: [], bums: [], tiros: [], humos: [], vuelos: [], papel: [], cola: [], mano: { quieto: 0, t: 0, visto: false } });
  for (const a of E.todos) a.b.ve(false);
  E.A = Object.keys(l.ks).map(k => E.todos.find(a => a.k === k));
  if (!repite) for (const a of E.A) a.gesto();   // al repetir, cada uno sigue como estaba
  E.puzle = l;
  for (const a of E.A) { a.en = l.ks[a.k]; a.reset(); }
  escena.tablero(l, E.OX, E.OY);
  E.tab.oculto = false; E.tab.hueco = 0;
  for (const q of E.charcos) { q.t = 9; q.a = null; }
  pantalla.cartel(E);
  musica.llena(0);
};
// los animales caen del techo, uno detrás de otro
SQ.abrePuzle = (l, n) => {
  const { E } = SQ;
  SQ.coloca(l, n);
  SQ.muestra('juego');
  E.entrada = 0.55 + E.A.length * 0.13; E.tab.s = 0.001; E.tab.t = 0;
  E.A.forEach((a, j) => { a.b.ve(false); a.cae = -0.18 - j * 0.13; });
};
SQ.abre = n => SQ.abrePuzle(SQ.PUZLES[n], n);
SQ.abreRonda = l => { SQ.E.ronda = l; SQ.abrePuzle(l, -1); };
SQ.abreReto = () => {
  const { E } = SQ;
  E.reto = { r: 1, vidas: AJUSTES.reglas.reto.vidas, ganado: 0, antes: E.guarda.record };
  SQ.abreRonda(SQ.ronda(0, E.ronda, SQ.puertos.azar));
};
SQ.muestra = escena => { SQ.E.escena = escena; SQ.puertos.pantalla.muestra(escena, SQ.E); };
SQ.alInicio = () => {
  if (SQ.E.reto) SQ.puertos.ranking.sube();   // si se sale a medias, el récord también cuenta
  Object.assign(SQ.E, { reto: null, suj: null, vuelos: [] });   // nada a medias: soltar o aterrizar desde el inicio daría por ganado el puzle
  SQ.abreCasa();
  SQ.muestra('inicio');
};
SQ.acabaReto = () => {
  const { E } = SQ, { voz, musica, pantalla, ranking } = SQ.puertos, hechas = E.reto.r - 1, final = SQ.finalReto(hechas, E.reto.antes);
  SQ.muestra('fin');
  pantalla.final(hechas, final, E.reto.ganado);
  musica.llena(0);
  if (final.tipo === 'record') voz.campana(3);
  ranking.sube();
};
// ---- el lío que toca
SQ.empiezaLio = a => {
  const { E } = SQ, especie = SQ.especie(a.k);
  E.lios++;
  if (E.reto) { E.reto.vidas--; SQ.puertos.pantalla.vidas(E.reto.vidas); }
  for (const b of E.A) if (SQ.especie(b.k) === especie) b.liado = true;
  if (!E.guarda.sabe[especie]) { E.guarda.sabe[especie] = 1; SQ.salva(); }
  E.lio = { l: SQ.LIOS[especie](a), t: 0, a, espera: 0.25 };
};
SQ.sigueLio = dt => {
  const { E } = SQ, { lio } = E;
  if (!lio) return;
  if (lio.espera > 0) { lio.espera -= dt; if (lio.espera <= 0) lio.l.empieza(); return; }
  lio.t += dt;
  if (lio.t < lio.l.dur) { lio.l.paso(lio.t); return; }
  lio.l.paso(lio.l.dur - 0.001);
  for (const a of E.A) a.limpio();
  lio.l.acaba();
  E.lio = null; E.mano.quieto = 0;
  if (E.reto && E.reto.vidas <= 0) SQ.acabaReto(); else SQ.revisa();
};

;
// Fans of Squish · aplicación · VICTORIA: lo que se gana al caber todos, la fiesta y a dónde se va después.
'use strict';
(() => {
  function ganaRonda(E) {
    const { r, vidas } = E.reto, premio = SQ.premioRonda(r, vidas, AJUSTES.reglas);
    E.reto.ganado += premio.pago;
    if (premio.vida) E.reto.vidas++;
    E.guarda.record = Math.max(E.guarda.record, r);
    E.reto.sig = SQ.ronda(r, E.puzle, SQ.puertos.azar);
    return { pago: premio.pago, vida: premio.vida };
  }
  function ganaPuzle(E) {
    const { guarda, n, hechas, ayuda } = E, premio = SQ.premioPuzle(guarda, { n, hechas, ayuda, limpio: !E.lios && !ayuda }, AJUSTES.reglas);
    guarda.racha = premio.racha; guarda.estrellas[n] = premio.mejor;
    if (premio.corona) guarda.corona[n] = 1;
    return premio;
  }
  SQ.gana = () => {
    const { E } = SQ, { voz, musica, pantalla, azar } = SQ.puertos;
    E.hechas = SQ.estrellas(E.puzle, SQ.puestos());
    const premio = E.reto ? ganaRonda(E) : ganaPuzle(E);
    E.guarda.monedas += premio.pago;
    SQ.salva();
    E.fin = { pago: premio.pago, t: 0, sale: 0 };
    SQ.muestra('fiesta');
    for (const a of E.A) { a.contento = a.mal ? 0 : 99; a.sueno = 0; }
    musica.llena(1);
    pantalla.fiesta(E, premio);
    E.papel = SQ.papelitos(E.hechas === 3 ? 70 : 30, azar);
    E.A.forEach((a, i) => setTimeout(() => voz.habla(a.k, a.mal ? 'no' : 'bien'), 160 * i));
  };
  // las estrellas salen una a una
  SQ.sigueFiesta = dt => {
    const { E } = SQ, { fin, hechas } = E;
    if (E.escena !== 'fiesta' || !fin) return;
    fin.t += dt;
    const toca = Math.min(hechas, Math.floor((fin.t - 0.1) / 0.32));
    while (fin.sale < toca) { SQ.puertos.pantalla.saleEstrella(fin.sale); SQ.puertos.voz.campana(fin.sale); fin.sale++; }
    if (fin.t > 0.1 + hechas * 0.32) SQ.puertos.pantalla.saleEstrella(-1);
  };
  SQ.dobla = () => {
    const { fin, guarda } = SQ.E;
    if (!fin || fin.doble) return false;
    fin.doble = true; guarda.monedas += fin.pago;
    SQ.salva();
    return true;
  };
  // de la fiesta se pasa por la foto si están todos contentos, y luego al túnel
  SQ.sigue = () => {
    const { reto, hechas, n } = SQ.E;
    if (!reto && hechas === 3) SQ.puertos.pantalla.foto(); else SQ.alTunel(reto ? 'ronda' : n + 1);
  };
  const COLORES = ['#ff5a4d', '#ffb41f', '#3ecf5a', '#2fb7d8', '#ff7fb0', '#fff3a8'];
  SQ.papelitos = (cuantos, azar) => Array.from({ length: cuantos }, (_, i) => ({ x: azar() * SQ.W, y: -azar() * 5, v: 2.2 + azar() * 2, f: azar() * 9, c: COLORES[i % 6], a: 0.09 + azar() * 0.08 }));
})();

;
// Fans of Squish · aplicación · AYUDA: la pista (coloca bien un animal; los que estorban vuelven al suelo) y Repetir.
'use strict';
SQ.vuela = (a, x, y, alLlegar) => { SQ.E.vuelos.push({ a, x0: a.x, y0: a.y, x, y, t: 0, d: 0.5, alLlegar }); };
SQ.ponPista = () => {
  const { E } = SQ, { voz } = SQ.puertos, q = SQ.pista(E.puzle, SQ.puestos());
  if (!q) return false;
  const a = E.A.find(b => b.k === q.k), mias = new Set(SQ.celdas(a.k, q.sitio).map(String));
  a.puesto = null;
  for (const b of E.A) if (b !== a && b.puesto && SQ.celdas(b.k, b.puesto).some(c => mias.has(String(c)))) { SQ.quita(b); SQ.vuela(b, ...b.en); }
  SQ.vuela(a, ...SQ.sitio(a, q.sitio), () => { a.puesto = q.sitio; SQ.revisa(); });
  voz.pop(); voz.habla(a.k, 'coge');
  return true;
};
SQ.sigueVuelos = dt => {
  const { E } = SQ;
  if (!E.vuelos.length) return;
  for (const v of E.vuelos) {
    v.t += dt;
    const k = Math.min(1, v.t / v.d), q = SQ.suave(k);
    v.a.x = v.x0 + (v.x - v.x0) * q; v.a.y = v.y0 + (v.y - v.y0) * q; v.a.salto = Math.sin(k * Math.PI) * 1.6;
  }
  const ya = E.vuelos.filter(v => v.t >= v.d);
  if (!ya.length) return;
  E.vuelos = E.vuelos.filter(v => v.t < v.d);
  for (const v of ya) { v.a.salto = 0; v.a.b.golpe(v.a.x, v.a.y, 2.4); }
  SQ.puertos.voz.chof();
  if (!E.vuelos.length) for (const v of ya) if (v.alLlegar) v.alLlegar();
};
SQ.repite = () => {
  const { E } = SQ;
  if (E.lio || E.vuelos.length || E.entrada > 0) return;
  SQ.puertos.voz.giro();
  E.suj = null;
  for (const a of E.A) {
    const fuera = a.puesto || a.x !== a.en[0] || a.y !== a.en[1];
    a.liado = false; a.nocabe = false;
    SQ.quita(a);
    if (fuera) SQ.vuela(a, ...a.en);
  }
  E.lios = 0;
  SQ.calla();
};
// 'pagada'; 'anuncio', si no hay monedas (de momento sale gratis); 'sin_monedas' en el reto, que va al ranking y no las regala; null si no hay pista que dar
SQ.compraPista = () => {
  const { E } = SQ, { pista } = AJUSTES.reglas, paga = E.guarda.monedas >= pista;
  if (!SQ.libre() || E.suj) return null;
  if (E.reto && !paga) return 'sin_monedas';
  if (!SQ.ponPista()) return null;
  E.ayuda = true;
  if (!paga) return 'anuncio';
  E.guarda.monedas -= pista;
  SQ.salva();
  return 'pagada';
};

;
// Fans of Squish · aplicación · TÚNEL: el paso de un puzle al siguiente. Se abre un agujero, se cuelan, se atascan apretujados y salen de golpe.
'use strict';
(() => {
  const T1 = 0.62, T2 = 1.35, T3 = 2.05, T4 = 2.5;   // cuándo acaba cada trozo, en segundos
  const LADO = [-0.25, 0.62, -0.72, 0.3, -0.2];

  SQ.alTunel = sig => {   // sig: el puzle que viene, o 'ronda' en el reto
    const { E } = SQ;
    for (const a of E.A) { a.limpio(); a.mal = false; a.contento = 0; a.tx = a.x; a.ty = a.y; }
    E.tun = { t: 0, sig, cx: E.OX + E.puzle.C / 2, cy: E.OY + E.puzle.R / 2, y: 0, fase: 0, pita: 0, agujero: 0 };
    E.suj = null;
    SQ.muestra('tunel');
    SQ.puertos.voz.tono(420, 90, 0.6, 0.2);
  };
  // se cuelan dando vueltas por el agujero
  function seCuelan(E, u, k) {
    u.agujero = Math.min(1, k * 2.2); E.tab.hueco = Math.min(1, k * 1.3) ** 2;
    E.A.forEach((a, i) => {
      const q = SQ.entre(k * 1.5 - i * 0.5 / E.A.length, 0, 1), d = 1 - q, g = q * 4, dx = a.tx - u.cx, dy = a.ty - u.cy;
      a.x = u.cx + (dx * Math.cos(g) - dy * Math.sin(g)) * d; a.y = u.cy + (dx * Math.sin(g) + dy * Math.cos(g)) * d;
      a.s = 1 - 0.85 * q * q; a.gy = -g * 1.5; a.cara = 'susto';
    });
  }
  function entran(E, u) {
    u.fase = 1; u.agujero = 0; E.tab.oculto = true;
    const orden = [...E.A].sort((a, b) => b.c.length - a.c.length), ALTO = [1.35, E.A.length > 3 ? 2.45 : 1.75, 2.75, 3.7, 4.6];
    u.g = orden[0]; u.z = Math.min(1.42, 3.05 / u.g.w);   // el más grande hace de tapón
    E.A.forEach((a, i) => {
      const o = orden.indexOf(a) - 1;
      a.fx = 3 + (o < 0 ? 0 : LADO[o]); a.fy = 9.3 - (o < 0 ? 0 : ALTO[o]);
      a.x = 3 + Math.sin(i * 2.4) * 0.7; a.y = -1.5 - i * 1.5; a.s = 0.92;
      a.b.pon(a.x, a.y, 0);
    });
    SQ.puertos.voz.ruido(1.1, 900, 300, 0.22);
  }
  function bajan(E, u, k, dt) {
    u.y += dt * 17;
    E.A.forEach((a, i) => {
      a.x = a.fx + Math.sin(u.t * 9 + i * 2) * 0.35 * (1 - k); a.y = -1.5 - i * 0.7 + (a.fy + 1.5 + i * 0.7) * k * k;
      a.gy = Math.sin(u.t * 7 + i) * 0.5 * (1 - k); a.cara = i % 2 ? 'susto' : 'mimo';
    });
  }
  function atascan(E, u) {
    const { voz } = SQ.puertos;
    u.fase = 2; u.tapon = true; E.tiembla = 0.25;
    voz.chof(); voz.ruido(0.2, 500, 90, 0.5);
    for (const a of E.A) a.b.golpe(3, 9.5, 3);
  }
  function aprietan(E, u, k) {
    const { t } = u;
    E.A.forEach((a, i) => {
      const tapon = a === u.g;
      a.x = a.fx + Math.sin(t * 46 + i * 2) * 0.05 * (0.4 + k); a.y = a.fy + (tapon ? 0 : 0.16 * Math.sin(k * Math.PI));
      a.sy = 1.2; a.s = u.z * (1.02 + Math.sin(t * 30 + i) * 0.025); a.gy = tapon ? 0.07 : (i % 2 ? -0.42 : 0.42) + Math.sin(t * 38 + i) * 0.05; a.cara = 'apre';
    });
    if (!u.pita || t - T2 > u.pita * 0.16) { u.pita++; SQ.puertos.voz.tono(180 + u.pita * 30, 240 + u.pita * 40, 0.09, 0.10, 'triangle'); }
  }
  function taponazo(E, u) {
    const { voz } = SQ.puertos;
    u.fase = 3; u.tapon = false; E.tiembla = 0.4;
    voz.tono(180, 900, 0.12, 0.5); voz.ruido(0.25, 2500, 300, 0.5);
    for (const a of E.A) voz.habla(a.k, 'coge');
  }
  function salen(E, u, k, dt) {
    u.y += dt * 26;
    E.A.forEach((a, i) => { a.y = a.fy + k * (9 + i); a.gy += dt * 9 * (i % 2 ? 1 : -1); a.sy = 1; a.s = 0.92; a.cara = 'susto'; });
  }
  SQ.sigueTunel = dt => {
    const { E } = SQ, u = E.tun;
    if (!u) return;
    u.t += dt;
    if (u.t < T1) { seCuelan(E, u, u.t / T1); return; }
    if (!u.fase) entran(E, u);
    if (u.t < T2) { bajan(E, u, (u.t - T1) / (T2 - T1), dt); return; }
    if (u.t < T3) { if (u.fase < 2) atascan(E, u); aprietan(E, u, (u.t - T2) / (T3 - T2)); return; }
    if (u.t < T4) { if (u.fase < 3) taponazo(E, u); salen(E, u, (u.t - T3) / (T4 - T3), dt); return; }
    SQ.salTunel();
  };
  // al acabar o al tocar la pantalla
  SQ.salTunel = () => {
    const { E } = SQ, { sig } = E.tun;
    E.tun = null;
    for (const a of E.A) a.limpio();
    if (sig === 'ronda') { E.reto.r++; SQ.abreRonda(E.reto.sig); }
    else if (sig < SQ.PUZLES.length) SQ.abre(sig);
    else SQ.alInicio();
  };
})();

;
// Fans of Squish · aplicación · COGER: tocar, acariciar, llevar y soltar un animal. Los adaptadores traducen el dedo a casillas.
'use strict';
// el que está bajo el dedo: primero los sueltos y los de más abajo; si no, con un poco de manga ancha
SQ.encima = (x, y) => {
  const orden = [...SQ.E.A].sort((a, b) => (!!a.puesto - !!b.puesto) || b.y - a.y);
  return orden.find(a => a.toca(x, y, 0)) || orden.find(a => a.toca(x, y, 0.14));
};
// devuelve true si se ha cogido algo
SQ.coge = (x, y, id) => {
  const { E } = SQ;
  if (E.suj || !SQ.libre()) return false;
  E.mano.quieto = 0;
  for (const b of E.A) b.sueno = b.quieto = 0;
  const a = SQ.encima(x, y);
  if (!a) { SQ.puertos.escena.saltaTrasto(Math.floor(y - E.OY), Math.floor(x - E.OX)); return false; }
  E.suj = { a, id, x0: x, y0: y, x, y, t: SQ.puertos.ahora(), lx: x - a.x, ly: y - a.y, dx: a.x - x, dy: a.y - y, modo: 'toque', roce: 0, habla: 0, antes: { x: a.x, y: a.y, puesto: a.puesto } };
  a.b.golpe(a.x, a.y, 0.5);
  return true;
};
SQ.arrastra = (x, y) => {
  const s = SQ.E.suj, { a } = s, { voz } = SQ.puertos;
  s.roce += Math.hypot(x - s.x, y - s.y); s.x = x; s.y = y;
  // un animal suelto se coge enseguida; uno colocado aguanta más, para poder acariciarlo
  if (s.modo !== 'lleva' && Math.hypot(x - s.x0, y - s.y0) > (a.puesto ? 0.72 : 0.34)) {
    s.modo = 'lleva'; SQ.E.mano.visto = true; a.mimo = 0;
    SQ.quita(a);
    voz.pop(); voz.habla(a.k, 'coge');
    SQ.vecinos(a, 1.4); SQ.calla();
  } else if (s.modo === 'toque' && s.roce > 0.12) s.modo = 'mimo';
};
(() => {
  // MechaVaca pesa: tiembla todo, los demás dan un botecito y saltan los trastos
  function pesa(a) {
    const { E } = SQ, l = E.puzle;
    E.tiembla = 0.18;
    SQ.puertos.voz.tono(110, 45, 0.28, 0.5);
    for (const b of E.A) if (b !== a) b.brinco = 0.38;
    for (const c of [...l.tapa, ...(l.zana ? [l.zana] : [])]) SQ.puertos.escena.saltaTrasto(...c);
  }
  function encaja(a, sitio) {
    a.puesto = sitio; [a.x, a.y] = SQ.sitio(a, sitio);
    SQ.puertos.voz.chof(); a.b.golpe(a.x, a.y, 3.2); SQ.vecinos(a, 1.6);
    if (a.k === 'cow') pesa(a);
    SQ.revisa();
  }
  function noCabe(a, antes) {
    a.x = antes.x; a.y = antes.y; a.puesto = antes.puesto; a.susto = 0.8;
    SQ.puertos.voz.habla(a.k, 'no');
    SQ.calla();
  }
  function alSuelo(a) {
    const { E } = SQ;
    a.x = SQ.entre(a.x, a.w / 2 - 0.1, SQ.W + 0.1 - a.w / 2); a.y = SQ.entre(a.y, E.OY + E.puzle.R + 0.55 + a.h / 2, AJUSTES.reglas.suelo - a.h / 2);
    SQ.puertos.voz.chof(); a.b.golpe(a.x, a.y, 2.6);
  }
  function deja(s) {
    const { a } = s, p = SQ.prueba(a);
    a.nocabe = false;
    if (p.ok) encaja(a, p.sitio); else if (p.den) noCabe(a, s.antes); else alSuelo(a);
  }
  SQ.suelta = () => {
    const { E } = SQ, s = E.suj;
    if (!s) return;
    E.suj = null; E.mano.quieto = 0;
    if (s.modo === 'lleva') deja(s);
    else if (s.modo === 'toque' && SQ.puertos.ahora() - s.t < 260) { s.a.b.golpe(s.x, s.y, 1.5); s.a.mimo = 0.7; SQ.puertos.voz.habla(s.a.k, 'mimo'); }
  };
})();

;
// Fans of Squish · aplicación · GESTO: lo que siente cada animal a cada instante. Mimos, sustos, sueño, a dónde mira y cuánto se inclina.
'use strict';
(() => {
  const SIN_GUINO = ['bunny', 'sq1', 'perro2'];

  function llevado(a, s, dt) {
    if (s.lleva) { a.x = s.suj.x + s.suj.dx; a.y = s.suj.y + s.suj.dy; }
    a.alza += ((s.lleva ? 1 : 0) - a.alza) * Math.min(1, dt * 14);
  }
  // ronronea y suelta corazones mientras se le acaricia
  function mimos(a, s, dt) {
    if (!s.mima) { a.mimo = Math.max(0, a.mimo - dt * 1.8); return; }
    const { suj } = s;
    a.mimo = Math.min(1, a.mimo + dt * 4);
    suj.habla -= dt * (0.7 + Math.min(2.2, suj.roce * 1.3)); suj.roce *= Math.pow(0.12, dt);
    if (suj.habla > 0) return;
    suj.habla = 1.5;
    SQ.puertos.voz.habla(a.k, 'mimo');
    SQ.corazon(suj.x + (SQ.puertos.azar() - 0.5) * 0.5, suj.y - 0.2);
  }
  function parpadea(a, s, dt) {
    const { azar } = SQ.puertos;
    a.susto = Math.max(0, a.susto - dt); a.contento = Math.max(0, a.contento - dt); a.brinco = Math.max(0, a.brinco - dt);
    a.parp -= dt; a.cierra -= dt;
    if (a.parp >= 0) return;
    a.parp = 2 + azar() * 4; a.guina = !SIN_GUINO.includes(a.d) && azar() < 0.3; a.cierra = a.guina ? 0.7 : 0.13;
  }
  // en el suelo, si nadie les hace caso, se duermen o dan un brinquito
  function seAburre(a, s, dt) {
    if (SQ.E.escena !== 'juego' || a.puesto || s.suj || SQ.E.lio) { a.sueno = a.quieto = 0; return; }
    a.quieto += dt;
    if (a.quieto > 9 + a.fila * 2.5) a.sueno = 1; else if (SQ.puertos.azar() < dt * 0.05) a.brinco = 0.4;
  }
  // mientras se le lleva: se enciende donde cabe y protesta donde no
  function protesta(a, s, dt) {
    a.esp += dt * (s.lleva ? 9 : 1.1); a.nocabe = false;
    if (s.lleva) {
      const p = SQ.prueba(a);
      a.nocabe = p.sobre && !p.ok;
      if (a.nocabe && !a.quejado) SQ.puertos.voz.habla(a.k, 'no');
      a.quejado = a.nocabe ? 1 : 0;
      if (p.ok) for (const [r, c] of p.c) SQ.puertos.escena.enciende(r, c);
    }
    a.nube += ((a.nocabe ? 1 : 0) - a.nube) * Math.min(1, dt * 12);
  }
  const tieneMania = a => a.k !== 'conejoZ' && a.k !== 'meer' && (a.k !== 'vaca' || SQ.E.A.some(b => b.k === 'cow'));
  // el bocadillo con lo que quiere: al cogerlo, si ya se sabe su manía; y en la fiesta, el primero que siga enfadado
  function pideAlgo(a, s, dt) {
    const { E } = SQ, avisa = s.lleva && E.guarda.sabe[SQ.especie(a.k)] && !a.nocabe && tieneMania(a);
    const reprocha = E.escena === 'fiesta' && a.mal && E.fin.t > 1.1 && a === E.A.find(b => b.mal);
    a.boca += ((avisa || reprocha ? 1 : 0) - a.boca) * Math.min(1, dt * 12);
  }
  // al dedo si lo hay, hacia donde lo llevan si lo llevan; si no, a su aire
  function hacia(a, s, c) {
    const { suj, tau } = SQ.E;
    if (s.lleva) return [-a.vx * 0.25, -0.5 - a.vy * 0.2];
    if (suj) return [suj.x - c[0], suj.y - c[1]];
    return [Math.sin(tau * 0.31 + a.fila * 1.9) * 1.6, Math.sin(tau * 0.23 + a.fila * 2.7)];
  }
  function mira(a, s, dt) {
    const c = a.b.donde(), [tx, ty] = hacia(a, s, c), l = Math.max(1, Math.hypot(tx, ty)), q = Math.min(1, dt * 9);
    a.mira[0] += (tx / l - a.mira[0]) * q; a.mira[1] += (ty / l - a.mira[1]) * q;
    if (s.mima) a.lado += (SQ.entre((s.suj.x - c[0]) * 2.2, -1, 1) - a.lado) * Math.min(1, dt * 6);
  }
  function corre(a, s, dt) {
    const { azar } = SQ.puertos, f = Math.min(1, dt * 12), va = s.lleva || a.salto > 0;
    if (a.ox === null) { a.ox = a.x; a.oy = a.y; }
    a.vx += ((va ? a.x - a.ox : 0) / dt - a.vx) * f; a.vy += ((va ? a.y - a.oy : 0) / dt - a.vy) * f;
    a.ox = a.x; a.oy = a.y;
    if (azar() < dt * 0.25) a.tic = a.tic !== undefined ? undefined : 1 + Math.floor(azar() * 2);   // una oreja que se mueve sola
    a.tira = s.lleva ? { x: s.suj.lx, y: s.suj.ly } : null;
  }
  const PASOS = [llevado, mimos, parpadea, seAburre, protesta, pideAlgo, mira, corre];
  SQ.siente = (a, dt) => {
    const suj = SQ.E.suj && SQ.E.suj.a === a ? SQ.E.suj : null, lleva = !!suj && suj.modo === 'lleva';
    const s = { suj, lleva, mima: !!suj && !lleva && SQ.puertos.ahora() - suj.t > 230 };
    for (const paso of PASOS) paso(a, s, dt);
  };
})();

;
// Fans of Squish · aplicación · MUEVE: lo que avanza en cada cuadro, en orden. `dt`, segundos desde el anterior (0,04 como mucho).
'use strict';
(() => {
  function tablero(E, dt) {
    const { tab } = E;
    tab.t = (tab.t || 0) + dt;
    if (E.escena === 'juego' || E.escena === 'fiesta') { const q = Math.min(1, tab.t / 0.45); tab.s = q < 1 ? 1 - Math.pow(1 - q, 3) * Math.cos(q * 7) : 1; } else if (E.escena === 'tunel' && E.tun && !E.tun.fase) tab.s = 1;
  }
  function cae(a, dt) {
    a.cae += dt;
    if (a.cae <= 0) return;
    const k = Math.min(1, a.cae / 0.36);
    a.b.ve(true);
    a.y = a.en[1] - (1 - k * k) * (a.en[1] + 2); a.salto = 0.6 * (1 - k); a.cara = k < 1 ? 'susto' : '';
    if (k < 1) return;
    delete a.cae;
    a.salto = 0; a.y = a.en[1]; a.brinco = 0.26;
    a.b.golpe(a.x, a.y, 3); SQ.puertos.voz.tono(230 + a.fila * 30, 80, 0.14, 0.22);
  }
  function entrada(E, dt) {
    if (E.entrada > 0) E.entrada -= dt;
    for (const a of E.A) if (a.cae !== undefined) cae(a, dt);
  }
  // cuánto lleva sin tocar nada: la mano de ayuda sale sola
  function espera(E, dt) {
    if (E.escena === 'juego' && !E.suj && SQ.libre()) { E.mano.quieto += dt; E.mano.t += dt; } else E.mano.t = 0;
  }
  const fijos = E => E.lio || E.tun || E.vuelos.length;   // en un lío, en el túnel o volando, el cuerpo va clavado a su sitio
  SQ.mueveCuerpo = (a, dt) => {
    const { E } = SQ, N = Math.max(1, Math.round(dt * 200)), feliz = a.contento > 0, asusta = a.susto > 0 || a.nocabe, redondea = v => Math.round(v * 20) / 20;
    if (fijos(E)) a.b.pon(a.x, a.y, 0); else for (let i = 0; i < N; i++) a.b.paso(dt / N, a.x, a.y, 0, a.tira);
    a.b.pinta({ rojo: redondea(a.rojo), hollin: redondea(Math.max(a.hollin, a.sucio * 0.45)), nitidez: redondea(a.nitidez) });
    const brinca = a.brinco > 0 ? Math.abs(Math.sin(a.brinco / 0.4 * Math.PI)) * 0.45 : 0, baila = feliz ? Math.abs(Math.sin(E.tau * 6.5 + a.fila * 0.7)) * 0.35 : 0;
    a.b.huesos({
      dt, tau: E.tau, alza: a.alza, mira: a.mira, mimo: a.mimo, lado: a.lado, baila: feliz, tiembla: asusta || a.tiembla, susto: asusta, tapa: a.nocabe,
      vx: a.vx, vy: a.vy, cx: a.x, cy: a.y, fase: a.fila * 1.7, tic: a.tic, s: a.s, sy: a.sy, gy: a.gy, bota: a.salto + brinca + baila,
    });
  };
  const viven = (lista, dt, dura) => lista.filter(q => (q.t += dt) < (dura || q.d));
  SQ.mueveEfectos = dt => {
    const { E } = SQ;
    for (const q of E.charcos) q.t += dt;
    E.part = viven(E.part, dt, 1.3); E.tiros = viven(E.tiros, dt); E.humos = viven(E.humos, dt, 0.9); E.bums = viven(E.bums, dt, 1.15);
  };
  function tiembla(E, dt) {
    SQ.puertos.escena.tiembla(E.tiembla);
    E.tiembla *= Math.pow(0.02, dt);
    if (E.tiembla < 0.004) E.tiembla = 0;
  }
  SQ.mueve = dt => {
    const { E } = SQ, { voz, escena } = SQ.puertos;
    E.tau += dt;
    if (E.escena === 'inicio') { SQ.sigueCasa(dt); return; }
    if (E.escena === 'foto') return;
    SQ.sigueLio(dt); SQ.sigueVuelos(dt); SQ.sigueTunel(dt);
    tablero(E, dt); entrada(E, dt); SQ.sigueFiesta(dt); espera(E, dt);
    for (const a of E.A) SQ.siente(a, dt);
    voz.ronronea(E.suj && E.suj.modo !== 'lleva' ? E.suj.a.mimo : 0, E.suj ? E.suj.a.d : '');
    for (const a of E.A) SQ.mueveCuerpo(a, dt);
    SQ.mueveEfectos(dt);
    escena.charcos(E.charcos); escena.agujero(E.tun); escena.anima(dt, E.tab);
    tiembla(E, dt);
  };
})();

;
// Fans of Squish · aplicación · TRASTADAS: lo que hace cada animal en la cocina del inicio. `t`, segundos que lleva; `c`, sus cosas:
// { x, y, t, antes (el t del cuadro anterior) }. Antes de cada paso el animal vuelve a estar normal (a.limpio()).
'use strict';
(() => {
  const { entre, suave, TAU } = SQ;
  const pasa = (c, cuando) => c.antes < cuando && c.t >= cuando;                  // solo el cuadro en que toca
  const vuelta = (c, dura) => { const n = Math.floor(c.t / dura); return { t: c.t - n * dura, antes: c.antes - n * dura, n }; };
  const rampa = (t, de, a) => suave(entre((t - de) / (a - de), 0, 1));
  const otros = a => SQ.E.A.filter(b => b !== a);

  // se encoge, salta y al caer se aplasta. `alto` en casillas; avisa al tocar el suelo
  function bote(a, q, de, alto, alCaer) {
    const t = q.t - de, aire = 0.34 + alto * 0.22;
    if (t < 0 || t > 0.6 + aire) return;
    if (t < 0.22) { a.sy = 1 - 0.22 * rampa(t, 0, 0.22); return; }
    const k = (t - 0.22) / aire;
    if (k < 1) { a.salto = 4 * alto * k * (1 - k); a.sy = 1.12; return; }
    if (pasa({ t, antes: q.antes - de }, 0.22 + aire)) { a.b.golpe(a.x, a.y, 2.4); if (alCaer) alCaer(); }
    a.sy = 1 - 0.26 * Math.exp(-(t - 0.22 - aire) * 9) * Math.cos((t - 0.22 - aire) * 26);
  }
  function explota(a, q) {
    const { E } = SQ;
    if (q.t < 3) return;
    if (q.t < 5) { const k = rampa(q.t, 3, 5); a.rojo = k; a.s = 1 + 0.24 * k; a.tiembla = k > 0.4; a.cara = 'enfado'; return; }
    if (pasa(q, 5)) {
      E.bums.push({ x: a.x, y: a.y, t: 0, k: 0.62 });
      for (const b of otros(a)) { b.susto = 1; b.brinco = 0.38; }
    }
    a.hollin = 1 - rampa(q.t, 7, 8.6); a.cara = q.t < 7.6 ? 'mareo' : ''; a.estrellas = q.t > 5.5 && q.t < 7.6;
  }
  function tira(a, q) {
    const { E } = SQ, victima = otros(a)[q.n % Math.max(1, otros(a).length)];
    if (!victima) return;
    a.gy = 0.22 * Math.sin(rampa(q.t, 1.6, 2.1) * TAU);
    if (pasa(q, 1.9)) E.tiros.push({ x0: a.x, y0: a.y - 0.3, x1: victima.x, y1: victima.y, t: 0, d: 0.55, tipo: q.n % 3 });
    if (pasa(q, 2.45)) { victima.susto = 0.9; victima.b.golpe(victima.x, victima.y, 2.6); a.contento = 0.8; }
  }
  // se hace invisible, solo quedan los ojos, y aparece un poco más allá
  function desaparece(a, q, c) {
    a.nitidez = 1 - rampa(q.t, 2, 2.6) + rampa(q.t, 4.6, 5.1);
    if (a.nitidez < 0.5) a.cara = 'fantasma';
    const de = q.n % 2 ? 0.35 : -0.35;
    a.x = c.x + SQ.mezcla(de, -de, rampa(q.t, 2.8, 4.2));
  }
  function persigue(a, q) {
    if (q.t < 1.6) return;
    if (q.t < 3.4) { a.gy = TAU * 2 * rampa(q.t, 1.6, 3.4); a.salto = 0.12 * Math.abs(Math.sin(q.t * 14)); return; }
    a.estrellas = q.t < 5; a.cara = a.estrellas ? 'mareo' : '';
  }
  function punto(camino, k) {
    const q = entre(k, 0, 0.9999) * (camino.length - 1), i = Math.floor(q);
    return [0, 1].map(e => SQ.mezcla(camino[i][e], camino[i + 1][e], q - i));
  }
  // baja por un tobogán, da un bote hasta el otro, baja y vuelve a salir arriba
  function resbala(a, c) {
    const q = vuelta(c, 6), { toboganes: [uno, dos] } = SQ.INICIO, acelera = k => k * k * 0.35 + k * 0.65;
    const baja = entre((q.t - 1) / 1.1, 0, 1), bota = entre((q.t - 2.1) / 0.75, 0, 1), sigue = entre((q.t - 2.85) / 1.2, 0, 1);
    const fin = uno[uno.length - 1], sitio = sigue > 0 ? punto(dos, acelera(sigue)) : bota > 0 ? [0, 1].map(e => SQ.mezcla(fin[e], dos[0][e], bota)) : punto(uno, acelera(baja));
    [a.x, a.y] = SQ.enLaCasa(...sitio);
    a.salto = 6 * bota * (1 - bota); a.sy = bota > 0 && bota < 1 ? 1.1 : 1;
    a.s = Math.max(0.001, Math.min(rampa(q.t, 0, 0.35), 1 - rampa(q.t, 4, 4.3)));
    if (baja > 0 && q.t < 4.3) { a.cara = 'mimo'; a.gy = 0.22 * Math.sin(q.t * 9) - (bota > 0 && bota < 1 ? TAU * suave(bota) : 0); }
    if (q.t < 0.1) a.b.pon(a.x, a.y, 0);
    if (pasa(q, 2.1) || pasa(q, 2.85)) a.b.golpe(a.x, a.y, 2.2);
  }
  SQ.TRASTADAS = {
    duerme(a, c) { if (c.despierto > 0) return; a.sueno = 1; a.sy = 1 + 0.045 * Math.sin(c.t * 1.9); },
    baila(a, c) { const q = vuelta(c, 5); if (q.t < 2.6) { a.contento = 0.1; a.gy = 0.2 * Math.sin(q.t * 6.5); } },
    salta(a, c) { bote(a, vuelta(c, 2.8), 1.2, 0.9); },
    rebota(a, c) {
      const q = vuelta(c, 4.4), lado = q.n % 2 ? 1 : -1;
      for (const [de, alto] of [[0.8, 0.7], [1.8, 1], [2.8, 0.7]]) bote(a, q, de, alto);
      a.x = c.x + lado * SQ.mezcla(-0.3, 0.3, rampa(q.t, 1, 3.4));
    },
    pisa(a, c) { bote(a, vuelta(c, 5), 2, 0.8, () => { for (const b of otros(a)) b.brinco = 0.38; SQ.vecinos(a, 2); }); },
    explota: (a, c) => explota(a, vuelta(c, 10)),
    tira: (a, c) => tira(a, vuelta(c, 4.2)),
    desaparece: (a, c) => desaparece(a, vuelta(c, 6), c),
    persigue: (a, c) => persigue(a, vuelta(c, 6)),
    // asomado a la olla: se mete, sale con un bote y se relame
    cocina(a, c) { const q = vuelta(c, 4); bote(a, q, 1.4, 0.45); if (q.t > 2.2 && q.t < 3.2) a.cara = 'mimo'; if (pasa(q, 2.2)) SQ.corazones(a, 2); },
    trepa(a, c) {
      const q = vuelta(c, 7), k = rampa(q.t, 0.6, 2.6) - rampa(q.t, 4.4, 6), sube = (q.t > 0.6 && q.t < 2.6) || (q.t > 4.4 && q.t < 6);
      a.y = c.y - k * 0.95; a.x = c.x - k * 0.12;
      if (sube) a.gy = 0.16 * Math.sin(q.t * 11);
    },
    resbala,
  };
})();

;
// Fans of Squish · aplicación · CASA: los animales que hay en la cocina del inicio. Cada vez que se entra son otros (dominio/visita.js) y hacen
// otra trastada (trastadas.js). Se les puede tocar y acariciar.
'use strict';
(() => {
  let visita = [];
  // de casillas de la pantalla de inicio a casillas del mundo 3D, y al revés
  const [vx, vy, vw, vh] = SQ.INICIO.ventana, cx = vx + vw / 2, cy = vy + vh / 2, K = SQ.INICIO.tamano;
  SQ.enLaCasa = (x, y) => [SQ.W / 2 + (x - cx) / K, SQ.H / 2 + (y - cy) / K];
  SQ.ventanaCasa = () => [...SQ.enLaCasa(vx, vy), vw / K, vh / K];

  SQ.abreCasa = () => {
    const { E } = SQ, { azar } = SQ.puertos;
    visita = SQ.visita(SQ.INICIO, visita, azar);
    Object.assign(E, { part: [], bums: [], tiros: [], humos: [], lio: null, tun: null, cola: [] });
    E.tab.oculto = true; E.tiembla = 0;
    SQ.puertos.escena.tiembla(0);   // si se sale en pleno temblor, la cámara vuelve a su sitio
    for (const q of E.charcos) { q.t = 9; q.a = null; }
    for (const a of E.todos) a.b.ve(false);
    E.A = visita.map(({ k, x, y, trastada }) => {
      const a = E.todos.find(b => b.k === k);
      a.gesto();
      a.en = SQ.enLaCasa(x, y); a.reset();
      a.casa = { x: a.en[0], y: a.en[1], t: azar() * 1.2, antes: 0, trastada, despierto: 0, toque: 9 };
      return a;
    });
  };
  function vive(a, dt) {
    const c = a.casa;
    SQ.siente(a, dt);
    a.limpio(); a.sueno = 0;
    c.despierto = Math.max(0, c.despierto - dt); c.toque += dt;
    c.antes = c.t;
    if (!SQ.E.suj || SQ.E.suj.a !== a) c.t += dt;   // mientras se le acaricia, espera
    SQ.TRASTADAS[c.trastada](a, c, dt);
    if (c.toque < 1) a.sy *= 1 - 0.34 * Math.exp(-c.toque * 5) * Math.cos(c.toque * 22);   // el apretón
    SQ.mueveCuerpo(a, dt);
  }
  SQ.sigueCasa = dt => {
    const { E } = SQ, { escena, voz } = SQ.puertos;
    for (const a of E.A) vive(a, dt);
    voz.ronronea(E.suj ? E.suj.a.mimo : 0, E.suj ? E.suj.a.d : '');
    SQ.mueveEfectos(dt);
    escena.charcos(E.charcos); escena.agujero(null); escena.anima(dt, E.tab);
  };
  // devuelve true si había alguien debajo del dedo
  SQ.tocaCasa = (x, y, id) => {
    const { E } = SQ, { voz, ahora } = SQ.puertos, a = E.suj ? null : SQ.encima(x, y);
    if (!a || a.s < 0.5) return false;
    E.suj = { a, id, x, y, t: ahora(), modo: 'mimo', roce: 0, habla: 0.6 };
    a.b.golpe(x, y, 2.6); a.casa.toque = 0; a.casa.despierto = 5; a.contento = 0.9; a.mimo = 0.8;
    voz.habla(a.k, 'mimo'); SQ.corazones(a, 3);
    return true;
  };
  SQ.rozaCasa = (x, y) => { const s = SQ.E.suj; s.roce += Math.hypot(x - s.x, y - s.y); s.x = x; s.y = y; };
  SQ.dejaCasa = () => { SQ.E.suj = null; };
})();
