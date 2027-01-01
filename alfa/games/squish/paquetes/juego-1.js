// Fans Of · paquete games/squish/paquetes/juego-1.js (construir, ADR 276): 55 archivos; la tabla de líneas va en games/squish/paquetes/juego-1.js.lineas.json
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
  conejoN: { w: 1, h: 3, cara: 'bunny', voz: 'bunny', huerto: true, casillas: [[0, 0], [1, 0], [2, 0]] },
  sqA: { w: 1, h: 2, cara: 'sq1', voz: 'sq1', huerto: true, casillas: [[0, 0], [1, 0]] },
  zorroB: { w: 2, h: 2, cara: 'fox', voz: 'fox', huerto: true, casillas: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  castorV: { w: 2, h: 2, cara: 'beaver', voz: 'beaver', huerto: true, casillas: [[0, 0], [1, 0], [1, 1]] },
  mapacheD: { w: 3, h: 3, cara: 'coon', voz: 'coon', huerto: true, casillas: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]] },
  huronR: { w: 5, h: 1, cara: 'huron', voz: 'coon', huerto: true, casillas: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]] },
  ardillaB: { w: 2, h: 3, especie: 'sq', cara: 'sq1', voz: 'sq1', casillas: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]] },
});
SQ.CARAS = SQ.congela(['bunny', 'fox', 'beaver', 'cow', 'sq1', 'sq2', 'vaca', 'huron', 'perro1', 'perro2', 'meer', 'coon']);   // el orden de las filas de img/caras.webp
SQ.TRASTOS = SQ.congela(['caja', 'maceta', 'olla', 'zana', 'estrella']);   // lo que tapa casillas, la zanahoria y las estrellas de la fiesta
// lo que solo hace falta en el huerto (y los animales con `huerto`): se trae después, con el juego ya abierto
SQ.DEL_HUERTO = SQ.congela(['topo', 'topera', 'monton', 'brote', 'seta', 'calabaza', 'lechuga', 'regadera', 'barro', 'valla', 'nube', 'bombR', 'bombA', 'bombV', 'bombC', 'gusano', 'hueso', 'moneda', 'gema', 'cofre', 'ojos', 'raiz']);

;
// Fans of Squish · DATOS · TIENDA: lo que se vende y lo que da cada cosa (tarea 1070). Los precios son propuesta y las compras, de mentira:
// solo existe en la alfa (SQ.puertos.dinero) hasta que haya cómo cobrar.
'use strict';
SQ.TRAJES = SQ.congela({
  astronauta: { de: ['bunny'], nombre: 'Astronauta', quien: 'CrazyBunny', precio: '1,99 €' },
  sevillana: { de: ['sq1', 'sq2'], nombre: 'Sevillana', quien: 'MadSquirrel', precio: '1,99 €' },
  bombero: { de: ['beaver'], nombre: 'Bombero', quien: 'BoomBeaver', precio: '1,99 €' },
  ninja: { de: ['fox'], nombre: 'Ninja', quien: 'SlyFox', precio: '1,99 €' },
  rey: { de: ['coon'], nombre: 'Rey de las latas', quien: 'JunkCoon', precio: '1,99 €' },
  super: { de: ['meer'], nombre: 'Superheroína', quien: 'MeerCat', precio: '1,99 €' },
  bailarina: { de: ['cow'], nombre: 'Bailarina', quien: 'MechaVaca', precio: '1,99 €' },
  // estos no se venden sueltos
  fundadora: { de: ['bunny'], nombre: 'Fundadora', quien: 'CrazyBunny', solo: 'fundador' },
  buzo: { de: ['bunny'], nombre: 'Buzo', quien: 'CrazyBunny', solo: 'pase' },
  cocinero: { de: ['coon'], nombre: 'Cocinero', quien: 'JunkCoon', solo: 'pase' },
});
// ocho huecos de la cocina, con tres muebles a elegir en cada uno: [color, monedas]. El cuarto color es el del pack dorado
SQ.HUECOS = SQ.congela([
  { id: 'nevera', nombre: 'Nevera', ops: [['#e9edf2', 100], ['#e2331f', 300], ['#37a9f0', 500]] },
  { id: 'mesa', nombre: 'Mesa', ops: [['#c98a4b', 100], ['#37a9f0', 250], ['#e2331f', 400]] },
  { id: 'lampara', nombre: 'Lámpara', ops: [['#73d32c', 100], ['#ff8a1f', 200], ['#37a9f0', 350]] },
  { id: 'olla', nombre: 'Olla', ops: [['#2fb7a8', 100], ['#e2331f', 200], ['#e9edf2', 300]] },
  { id: 'silla', nombre: 'Silla', ops: [['#c98a4b', 100], ['#73d32c', 200], ['#ff7fb0', 300]] },
  { id: 'alfombra', nombre: 'Alfombra', ops: [['#ff8a1f', 100], ['#37a9f0', 250], ['#73d32c', 400]] },
  { id: 'reloj', nombre: 'Reloj', ops: [['#fff5e2', 150], ['#ff7fb0', 300], ['#73d32c', 450]] },
  { id: 'planta', nombre: 'Planta', ops: [['#e8801c', 100], ['#37a9f0', 250], ['#ff7fb0', 500]] },
]);
SQ.DORADO = '#ffc21a';
// lo que se paga en euros
SQ.PRODUCTOS = SQ.congela({
  fundador: { nombre: 'Pack Fundador', precio: '4,99 €', unaVez: true, monedas: 2000, pistas: 10, traje: 'fundadora' },
  tarjeta: { nombre: 'Tarjeta de 30 días', precio: '4,99 €', monedas: 500, dias: 30, alDia: 200 },
  sinAnuncios: { nombre: 'Sin anuncios', precio: '3,99 €', unaVez: true, pistasAlDia: 3 },
  leche: { nombre: 'Un vaso de leche', precio: '1,99 €' },
  jarra: { nombre: 'Jarra de leche', precio: '4,99 €' },
  siete: { nombre: 'Los siete trajes', precio: '7,99 €', unaVez: true, trajes: ['astronauta', 'sevillana', 'bombero', 'ninja', 'rey', 'super', 'bailarina'] },
  dorada: { nombre: 'Cocina de oro', precio: '2,99 €', unaVez: true, dorados: true },
  saco1: { nombre: '600 monedas', precio: '0,99 €', monedas: 600 },
  saco2: { nombre: '2.000 monedas', precio: '2,49 €', monedas: 2000 },
  saco3: { nombre: '5.000 monedas', precio: '4,99 €', monedas: 5000 },
  pase: { nombre: 'Pase', precio: '4,99 €' },
});
SQ.CUPOS = SQ.congela({ video: { monedas: 50, alDia: 3 }, entre: { cada: 4 }, oferta: { primera: 3, cada: 10 } });
SQ.PASE = SQ.congela({ premios: 50, porPremio: 3, alDia: 5, dias: 60 });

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
// Fans of Squish · DATOS · PUZLES del huerto, del 41 al 70. Los campos están en dominio/huerto.js; ks: qué animales y dónde esperan en el suelo; sol: maneras de
// tenerlos a todos contentos, [fila, columna, cuartos de vuelta]. Los hizo el buscador, que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.PUZLES = SQ.congela([...SQ.PUZLES, ...[
  // 41
  { R: 5, C: 5, tapa: [[2, 1], [4, 0], [1, 1], [1, 4], [4, 3], [1, 0], [3, 0], [3, 4], [2, 0], [0, 4]], zana: null, ks: { cow: [2.6, 8.64], bunny: [1.07, 10.1] }, sol: [{ bunny: [3, 1], cow: [0, 2, 1] }, { bunny: [3, 1], cow: [1, 2, 1] }] },
  // 42
  { R: 5, C: 5, tapa: [[3, 2], [4, 4], [3, 3], [3, 1], [2, 3], [1, 4], [0, 4], [2, 4], [1, 0], [0, 3]], zana: null, ks: { fox: [1.9, 10.4], bunny: [2.49, 8.67], beaver: [4.2, 8.14] }, sol: [{ fox: [3, 0], bunny: [1, 2, 1], beaver: [0, 0] }, { fox: [3, 0], bunny: [1, 1, 3], beaver: [0, 0] }] },
  // 43
  { R: 5, C: 5, tapa: [[3, 3], [1, 0], [1, 3], [0, 0], [4, 3], [0, 4], [2, 3], [0, 1]], zana: null, sombra: { c: 1, n: 3 }, ks: { cow: [1.62, 8.75], meer: [3.66, 8.91] }, sol: [{ meer: [2, 4], cow: [1, 1, 3] }, { meer: [1, 4], cow: [1, 1, 1] }] },
  // 44
  { R: 5, C: 5, tapa: [[0, 2], [2, 3], [1, 1], [4, 0], [4, 3]], zana: null, sombra: { c: 1, n: 2 }, ks: { cow: [1.73, 10.41], fox: [2.68, 8.6], bunny: [4.88, 8.61], meer: [0.61, 8.64] }, sol: [{ meer: [2, 4], cow: [2, 1, 3], fox: [0, 0, 1], bunny: [0, 3] }, { meer: [2, 4], cow: [2, 1, 1], fox: [0, 0, 1], bunny: [0, 3] }] },
  // 45
  { R: 5, C: 5, tapa: [[0, 4], [2, 2], [1, 2], [2, 4], [4, 4]], zana: null, sombra: { c: 0, n: 2 }, ks: { cow: [1.71, 10.34], coon: [3.6, 9.07], bunny: [1.45, 8.59], meer: [4.26, 8.58], sq1: [2.2, 8.36], sq2: [5.37, 8.6] }, sol: [{ cow: [2, 0, 3], coon: [0, 0, 1], bunny: [3, 2, 1], sq1: [1, 4], sq2: [2, 3], meer: [0, 3] }, { cow: [0, 0, 1], coon: [3, 0, 1], bunny: [1, 3, 1], sq1: [0, 2], sq2: [0, 3], meer: [3, 3] }] },
  // 46
  { R: 5, C: 5, tapa: [[1, 3], [4, 0], [2, 0], [0, 4], [4, 1], [0, 3], [1, 4], [2, 4]], zana: null, agujeros: [[4, 4], [1, 2]], ks: { cow: [2.62, 8.83], fox: [1.56, 10.41] }, sol: [{ cow: [3, 2], fox: [0, 0] }, { cow: [0, 0], fox: [3, 2] }] },
  // 47
  { R: 5, C: 5, tapa: [[1, 1], [1, 0], [3, 0], [3, 2], [0, 1], [2, 3]], zana: null, sombra: { c: 2, n: 3 }, agujeros: [[4, 3], [0, 2], [1, 4]], ks: { cow: [1.87, 8.55], perro1: [3.31, 10.43], perro2: [1.24, 10.43], meer: [5.17, 8.54] }, sol: [{ cow: [0, 2], meer: [2, 0, 1], perro1: [3, 0], perro2: [3, 2] }, { cow: [0, 2], meer: [2, 0, 1], perro1: [3, 0], perro2: [3, 3] }] },
  // 48
  { R: 5, C: 5, tapa: [[0, 4], [1, 0], [0, 0], [4, 1], [2, 4], [1, 3], [3, 3], [2, 3]], zana: [4, 0], ks: { fox: [1.66, 9.34], conejoN: [3.71, 9.45], sq1: [5.15, 8.46], sq2: [2.27, 8.13] }, sol: [{ conejoN: [0, 1], fox: [3, 2], sq1: [0, 2], sq2: [0, 3] }, { conejoN: [0, 1], fox: [3, 2], sq1: [0, 2], sq2: [1, 2] }] },
  // 49
  { R: 5, C: 5, tapa: [[2, 4], [2, 2], [1, 3]], zana: [0, 0], sombra: { c: 4, n: 3, mueve: 1 }, ks: { cow: [2.68, 10.47], fox: [2.62, 8.6], conejoN: [0.6, 9.67], meer: [4.04, 8.55], vaca: [5.22, 8.62] }, sol: [{ conejoN: [2, 3], cow: [2, 0, 3], meer: [3, 2], vaca: [0, 1], fox: [0, 2, 2] }, { conejoN: [2, 3], cow: [2, 0, 1], meer: [3, 2], vaca: [0, 1], fox: [0, 2, 2] }] },
  // 50
  { R: 7, C: 7, tapa: [[4, 3], [6, 3], [3, 0], [2, 6], [4, 6]], zana: null, vacio: [[0, 0], [0, 1], [0, 5], [0, 6], [1, 0], [1, 1], [1, 5], [1, 6], [5, 0], [5, 1], [5, 5], [5, 6], [6, 0], [6, 1], [6, 5], [6, 6]], agujeros: [[2, 0], [0, 3], [6, 4], [2, 4], [5, 2]], ks: { cow: [3.47, 14.27], perro1: [-0.02, 11.35], perro2: [4.19, 11.56], bunny: [0.68, 13.89], conejoN: [6.03, 11.72], meer: [2.77, 11.19], vaca: [1.71, 11.84] }, sol: [{ cow: [0, 2], perro1: [2, 3], perro2: [5, 3, 3], bunny: [2, 5], meer: [2, 2], conejoN: [4, 2], vaca: [2, 0, 1] }, { cow: [0, 2], perro1: [3, 4], perro2: [5, 3, 3], bunny: [2, 0, 2], meer: [5, 2], conejoN: [2, 2], vaca: [2, 4] }] },
  // 51
  { R: 5, C: 5, tapa: [[1, 4], [0, 3], [3, 0], [4, 3], [0, 2], [3, 4], [3, 1], [3, 2], [2, 1], [4, 2]], zana: null, brotes: [[1, 2]], ks: { fox: [2.09, 10.45], bunny: [2.81, 8.7] }, sol: [{ bunny: [1, 3], fox: [0, 0] }, { bunny: [2, 2, 2], fox: [0, 0] }] },
  // 52
  { R: 5, C: 5, tapa: [[4, 1], [0, 0], [1, 0], [4, 0], [0, 1], [0, 3], [2, 0]], zana: null, brotes: [[4, 3], [1, 1], [3, 2]], tirones: 1, ks: { cow: [2.27, 8.56], fox: [1.93, 10.34], bunny: [4.91, 8.56] }, sol: [{ bunny: [2, 3, 3], cow: [1, 1], fox: [3, 2] }, { bunny: [2, 0, 3], cow: [1, 2], fox: [3, 2] }] },
  // 53
  { R: 5, C: 5, tapa: [[2, 4], [0, 2], [2, 3], [1, 0], [0, 0]], zana: null, ks: { cow: [2.64, 9.84], huronR: [2.7, 8.07], bunny: [1.09, 10.38] }, sol: [{ huronR: [0, 1, 1], cow: [3, 2], bunny: [0, 3] }, { huronR: [0, 1, 1], cow: [3, 2], bunny: [0, 3, 1] }] },
  // 54
  { R: 6, C: 5, tapa: [[1, 1], [2, 0], [5, 2], [3, 0], [0, 1], [5, 3], [0, 0], [1, 0], [0, 2], [4, 0]], zana: null, agujeros: [[1, 4], [3, 2]], brotes: [[4, 4], [4, 1], [3, 1]], ks: { huronR: [2.44, 9.35], fox: [2.77, 11.32], bunny: [0.83, 11.31], sq1: [3.67, 10.61], sq2: [5.57, 9.54] }, sol: [{ huronR: [1, 4, 3], bunny: [3, 2], fox: [3, 0, 3], sq1: [0, 3], sq2: [1, 3] }, { huronR: [0, 4, 1], bunny: [3, 2], fox: [3, 0, 3], sq1: [0, 3], sq2: [1, 3] }] },
  // 55
  { R: 6, C: 5, tapa: [[4, 1], [0, 2], [5, 1], [0, 1], [2, 3], [2, 2]], zana: null, sombra: { c: 2, n: 2, mueve: 1 }, brotes: [[1, 0], [5, 3], [2, 0]], tirones: 1, ks: { cow: [2.44, 9.97], huronR: [2.34, 11.7], coon: [0.84, 10.52], bunny: [4.77, 9.7], meer: [5.27, 9.77] }, sol: [{ huronR: [0, 0, 3], bunny: [1, 1, 1], coon: [0, 3], cow: [3, 2, 1], meer: [3, 4] }, { huronR: [0, 0, 1], bunny: [1, 1, 1], coon: [0, 3], cow: [3, 2, 1], meer: [3, 4] }] },
  // 56
  { R: 5, C: 5, tapa: [[2, 2], [1, 3], [4, 0], [1, 4], [0, 4], [3, 0], [2, 0], [3, 1], [2, 3]], zana: null, barro: [[0, 0], [0, 1], [0, 2]], ks: { coon: [3.15, 9.06], fox: [1.62, 9.65] }, sol: [{ coon: [0, 0], fox: [3, 2] }, { coon: [0, 0], fox: [3, 2, 2] }] },
  // 57
  { R: 6, C: 5, tapa: [[1, 3], [0, 2], [1, 0], [0, 1], [0, 3], [3, 4], [0, 0], [0, 4], [4, 4]], zana: null, agujeros: [[5, 4], [2, 3], [4, 0]], barro: [[3, 2], [4, 2], [5, 2]], ks: { cow: [2.37, 9.71], coon: [0.96, 10.93], perro1: [4.96, 9.86], perro2: [3.07, 11.32] }, sol: [{ coon: [1, 1], cow: [3, 0, 3], perro1: [1, 3], perro2: [4, 3, 1] }, { coon: [1, 1], cow: [3, 0, 1], perro1: [1, 3], perro2: [4, 3, 1] }] },
  // 58
  { R: 5, C: 5, tapa: [[3, 4], [3, 1], [0, 3], [2, 2], [1, 2], [1, 4]], zana: null, ks: { cow: [2.39, 10.49], bunny: [3.78, 8.55], sqA: [5.14, 8.62], sq1: [1.07, 8.21], sq2: [2.23, 8.23] }, sol: [{ sqA: [1, 3], sq1: [3, 0], sq2: [4, 0], cow: [0, 0, 1], bunny: [3, 2] }, { sqA: [3, 2], sq1: [3, 0], sq2: [4, 0], cow: [0, 0, 1], bunny: [1, 3] }] },
  // 59
  { R: 6, C: 5, tapa: [[5, 3], [3, 4], [0, 2], [5, 2], [0, 4], [2, 3], [4, 0], [1, 3], [0, 3]], zana: null, brotes: [[4, 2], [3, 2]], barro: [[2, 1], [3, 1], [3, 0]], ks: { coon: [3.39, 10.9], fox: [1.37, 11.13], bunny: [1.93, 9.83], sqA: [5.71, 9.77], beaver: [4.52, 9.37] }, sol: [{ sqA: [1, 4], coon: [2, 1], bunny: [3, 3], fox: [0, 0], beaver: [5, 0] }, { sqA: [1, 4], coon: [2, 0, 1], bunny: [3, 3], fox: [0, 0], beaver: [5, 0] }] },
  // 60
  { R: 7, C: 7, tapa: [[4, 1], [2, 0]], zana: null, vacio: [[0, 0], [0, 3], [0, 6], [4, 0], [4, 6], [5, 0], [5, 1], [5, 5], [5, 6], [6, 0], [6, 1], [6, 2], [6, 4], [6, 5], [6, 6]], agujeros: [[3, 0], [0, 2], [3, 5], [4, 3]], barro: [[5, 3], [5, 4], [5, 2], [4, 4]], ks: { cow: [1.56, 11.92], coon: [3.91, 14.56], perro1: [0.77, 14.62], perro2: [5.83, 12.56], bunny: [2.89, 14.84], sqA: [4.96, 11.76], vaca: [3.86, 11.3], meer: [-0.48, 12.69] }, sol: [{ cow: [1, 3, 3], coon: [3, 2, 2], perro1: [0, 0], perro2: [2, 0], sqA: [2, 5], vaca: [0, 2], meer: [2, 6], bunny: [0, 5] }] },
  // 61
  { R: 5, C: 5, tapa: [[2, 4], [1, 2], [2, 2], [0, 3], [4, 4], [4, 1], [1, 3], [4, 0]], zana: null, oscuro: true, ks: { cow: [2.63, 8.58], bunny: [1.11, 10.34], sq1: [5.11, 8.36], sq2: [2.58, 10.68] }, sol: [{ cow: [0, 0, 1], bunny: [2, 3], sq1: [0, 4], sq2: [1, 4] }, { cow: [0, 0, 1], bunny: [3, 2], sq1: [0, 4], sq2: [1, 4] }] },
  // 62
  { R: 5, C: 5, tapa: [[3, 3], [2, 0], [4, 1], [0, 4], [3, 0], [1, 3]], zana: null, sombra: { c: 1, n: 3, mueve: 1 }, oscuro: true, ks: { cow: [1.61, 8.65], fox: [1.91, 10.48], meer: [5.11, 8.61], vaca: [3.73, 9.52] }, sol: [{ cow: [0, 0], meer: [1, 4], fox: [3, 2], vaca: [2, 1] }, { cow: [0, 0], meer: [2, 4], fox: [3, 2], vaca: [2, 1] }] },
  // 63
  { R: 5, C: 5, tapa: [[0, 2], [2, 0], [4, 1], [0, 3], [1, 0], [3, 0], [4, 4]], zana: null, ks: { zorroB: [2.61, 8.76], fox: [1.78, 10.14], bunny: [4.72, 8.54] }, sol: [{ zorroB: [1, 1], fox: [0, 3, 3], bunny: [3, 2] }, { zorroB: [2, 1], fox: [0, 3, 3], bunny: [0, 1] }] },
  // 64
  { R: 6, C: 6, tapa: [[4, 0], [3, 0], [4, 4], [5, 1], [5, 5], [5, 4], [3, 2], [5, 3], [3, 5], [2, 0]], zana: null, agujeros: [[2, 4], [1, 3], [0, 5]], oscuro: true, ks: { cow: [4.37, 10.33], huronR: [1.97, 13.16], zorroB: [0.63, 10.72], bunny: [2.79, 11.66] }, sol: [{ zorroB: [2, 3], huronR: [0, 1, 1], cow: [0, 3], bunny: [4, 2, 1] }, { zorroB: [1, 1], huronR: [0, 3, 1], cow: [0, 4, 1], bunny: [3, 1] }] },
  // 65
  { R: 6, C: 6, tapa: [[0, 1], [2, 2], [2, 3], [2, 4], [5, 3], [4, 1]], zana: null, sombra: { c: 2, n: 3, mueve: 1 }, agujeros: [[5, 1], [3, 5]], brotes: [[3, 3], [1, 5]], barro: [[1, 0], [3, 1], [3, 0], [0, 0]], ks: { cow: [1.02, 10.12], zorroB: [1.73, 12.66], coon: [4.45, 10.37], fox: [4, 12.76], bunny: [3.64, 10.74], sqA: [0.24, 12.68], meer: [5.89, 10.18] }, sol: [{ zorroB: [3, 2], coon: [0, 0], sqA: [5, 4, 1], cow: [0, 3], bunny: [2, 4, 3], fox: [4, 0], meer: [0, 2] }, { zorroB: [3, 2], coon: [1, 0], sqA: [5, 4, 1], cow: [0, 3], bunny: [2, 4, 3], fox: [4, 0], meer: [0, 2] }] },
  // 66
  { R: 5, C: 5, tapa: [[0, 1], [3, 1], [2, 0], [1, 0], [1, 1], [4, 0]], zana: null, calabaza: [3, 0], ks: { cow: [2.61, 8.6], fox: [1.56, 10.28] }, sol: [{ cow: [0, 2], fox: [3, 2] }, { cow: [1, 2], fox: [3, 2] }] },
  // 67
  { R: 6, C: 5, tapa: [[4, 0], [4, 2], [3, 4], [5, 4], [0, 0], [0, 3], [0, 1]], zana: null, barro: [[1, 2], [2, 3], [3, 3]], calabaza: [3, 2], ks: { cow: [1.42, 11.54], coon: [3.46, 10.97], perro1: [4.97, 9.78], perro2: [1.25, 9.93] }, sol: [{ coon: [0, 2], cow: [1, 0, 1], perro1: [4, 0], perro2: [4, 2] }, { coon: [0, 2], cow: [1, 0, 1], perro1: [4, 2], perro2: [4, 0] }] },
  // 68
  { R: 5, C: 5, tapa: [[4, 0], [2, 3], [3, 3], [0, 2], [2, 0]], zana: null, ks: { cow: [1.59, 8.55], fox: [1.72, 10.38], castorV: [4.19, 8.55], bunny: [3.34, 10.26] }, sol: [{ castorV: [0, 3], cow: [2, 1, 3], fox: [2, 3, 3], bunny: [0, 1] }, { castorV: [0, 1], cow: [2, 1, 1], fox: [2, 3, 3], bunny: [0, 3] }] },
  // 69
  { R: 6, C: 6, tapa: [[5, 3], [2, 3], [1, 5], [3, 0], [0, 1], [2, 5], [5, 4], [2, 4], [2, 0]], zana: [0, 3], agujeros: [[2, 2], [1, 3]], calabaza: [0, 0], ks: { cow: [1.17, 10.01], huronR: [2.1, 13.07], castorV: [5.52, 9.99], conejoN: [3.36, 10.43] }, sol: [{ castorV: [0, 2], conejoN: [2, 2], cow: [3, 3], huronR: [1, 1, 3] }, { castorV: [0, 2], conejoN: [2, 2], cow: [3, 3], huronR: [1, 1, 1] }] },
  // 70
  { R: 7, C: 7, tapa: [[6, 2], [4, 4]], zana: null, vacio: [[0, 0], [0, 1], [0, 2], [0, 4], [0, 5], [0, 6], [1, 0], [1, 6], [6, 0], [6, 3], [6, 6]], agujeros: [[5, 0], [3, 6], [4, 1], [1, 1], [3, 4], [3, 2]], calabaza: [1, 5], ks: { cow: [0.49, 14.67], coon: [4.22, 12], perro1: [0.76, 12.52], perro2: [3.94, 14.76], castorV: [0.03, 11.32], conejoN: [2.45, 11.82], vaca: [6.52, 11.46], sqA: [5.35, 11.61], meer: [2.99, 14.58] }, sol: [{ cow: [2, 2], vaca: [1, 1, 1], coon: [4, 0], perro1: [4, 4], perro2: [4, 2], castorV: [2, 5, 1], sqA: [3, 1], conejoN: [3, 6], meer: [2, 0] }, { cow: [1, 1], vaca: [3, 1], coon: [1, 4], perro1: [3, 5], perro2: [5, 4], castorV: [5, 0, 2], sqA: [3, 2], conejoN: [2, 0], meer: [3, 3, 1] }] },
].map(l => ({ ...l, tema: 'huerto', gira: true }))]);

;
// Fans of Squish · DATOS · PUZLES del huerto, del 71 al 100. Los campos están en dominio/huerto.js; ks: qué animales y dónde esperan en el suelo; sol: maneras de
// tenerlos a todos contentos, [fila, columna, cuartos de vuelta]. Los hizo el buscador, que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.PUZLES = SQ.congela([...SQ.PUZLES, ...[
  // 71
  { R: 5, C: 5, tapa: [[0, 4], [2, 4], [2, 0], [3, 4], [1, 4], [2, 2]], zana: null, setas: [[1, 3, 0, -1]], cerca: [[1, 2], [1, 1], [1, 0]], ks: { cow: [2.62, 8.56], fox: [1.65, 10.16] }, sol: [{ cow: [0, 0], fox: [3, 0] }, { cow: [0, 0], fox: [3, 2] }] },
  // 72
  { R: 6, C: 5, tapa: [[2, 0], [5, 2], [5, 3], [4, 0], [0, 1], [1, 3], [2, 1], [0, 3]], zana: null, agujeros: [[1, 2], [3, 2]], setas: [[3, 4, -1, 0]], cerca: [[2, 4], [1, 4], [0, 4]], ks: { cow: [2.02, 9.7], fox: [1.39, 11.39], bunny: [4.67, 9.72], sq1: [4.03, 11.83], sq2: [5.53, 9.32] }, sol: [{ cow: [3, 1], bunny: [1, 3, 3], sq1: [4, 4], sq2: [5, 4], fox: [0, 0] }, { cow: [3, 1], bunny: [1, 3, 3], sq1: [5, 0], sq2: [5, 1], fox: [0, 0] }] },
  // 73
  { R: 5, C: 5, tapa: [[4, 0], [0, 2], [4, 1], [0, 0], [0, 4], [3, 1], [0, 1]], zana: null, ks: { mapacheD: [2.19, 9.14], fox: [1.74, 10.47], bunny: [4.77, 8.55] }, sol: [{ mapacheD: [1, 2], fox: [3, 2], bunny: [1, 0] }, { mapacheD: [1, 2], fox: [3, 2], bunny: [1, 0, 1] }] },
  // 74
  { R: 6, C: 6, tapa: [[2, 5], [4, 0], [0, 5], [5, 3], [3, 0], [5, 2], [0, 0], [1, 0]], zana: null, barro: [[4, 2], [2, 1], [4, 3]], setas: [[1, 1, 0, 1]], cerca: [[1, 2], [1, 3], [1, 4]], oscuro: true, ks: { cow: [1.58, 12.78], mapacheD: [4.11, 10.6], coon: [1.75, 10.43], bunny: [0.62, 10.14], sq1: [5.9, 9.7], sq2: [2.87, 9.72] }, sol: [{ mapacheD: [0, 2], coon: [2, 1], cow: [3, 4, 1], sq1: [0, 1], sq2: [0, 2], bunny: [4, 0, 3] }, { mapacheD: [0, 2], coon: [2, 1], cow: [3, 4, 1], sq1: [0, 2], sq2: [0, 1], bunny: [4, 0, 3] }] },
  // 75
  { R: 6, C: 6, tapa: [[5, 0], [5, 4], [2, 4], [0, 5], [5, 2]], zana: null, brotes: [[4, 5], [2, 0], [4, 3]], setas: [[5, 1, -1, 0]], cerca: [[4, 1], [3, 1], [2, 1]], tirones: 1, ks: { cow: [1.11, 9.96], mapacheD: [4.75, 10.42], huronR: [2.09, 13.28], fox: [1.82, 11.86], bunny: [2.77, 11.53], castorV: [3.76, 10.46] }, sol: [{ mapacheD: [2, 0], huronR: [1, 5, 1], bunny: [3, 3, 2], cow: [0, 2], castorV: [4, 2, 2], fox: [0, 0, 1] }, { mapacheD: [2, 0], huronR: [1, 5, 1], bunny: [3, 3, 2], cow: [0, 2, 1], castorV: [4, 2, 2], fox: [0, 0, 1] }] },
  // 76
  { R: 6, C: 6, tapa: [[2, 5], [3, 2], [5, 0], [3, 1], [1, 5], [0, 5]], zana: [3, 5], agujeros: [[5, 4], [0, 1], [2, 4]], ks: { cow: [3.54, 10.04], zorroB: [3.38, 12.43], fox: [1.03, 9.98], conejoN: [5.75, 10.42], bunny: [1.69, 12.61], sqA: [0.25, 12.43] }, sol: [{ zorroB: [1, 3], sqA: [4, 1], conejoN: [0, 0], cow: [0, 1, 3], fox: [4, 3], bunny: [3, 4] }, { zorroB: [1, 1], sqA: [4, 1], conejoN: [0, 4], cow: [4, 3], fox: [0, 0, 1], bunny: [2, 3] }] },
  // 77
  { R: 6, C: 6, tapa: [[0, 3], [1, 0], [1, 2], [4, 5], [5, 2], [2, 0], [3, 4]], zana: null, sombra: { c: 3, n: 3, mueve: 1 }, calabaza: [0, 1], oscuro: true, ks: { cow: [2.59, 12.76], huronR: [2.04, 9.4], fox: [3.57, 11.01], castorV: [0.53, 10.94], meer: [5.3, 10.03], vaca: [0.5, 12.76] }, sol: [{ cow: [1, 3], meer: [4, 0], vaca: [0, 4, 1], huronR: [1, 1, 3], castorV: [2, 2], fox: [4, 3] }, { cow: [1, 3], meer: [3, 0], vaca: [0, 4, 1], huronR: [1, 1, 1], castorV: [2, 2], fox: [4, 3] }] },
  // 78
  { R: 6, C: 6, tapa: [[1, 0], [4, 4], [5, 0], [0, 0], [5, 2], [0, 1], [4, 5]], zana: null, agujeros: [[1, 2], [3, 4]], brotes: [[0, 3], [1, 3], [2, 4]], barro: [[3, 0], [3, 1], [3, 2], [2, 2]], ks: { cow: [3.53, 9.95], coon: [0.56, 11.65], fox: [3.08, 12.56], bunny: [1.56, 10.37], perro1: [5.45, 10.54], perro2: [3.52, 11.59] }, sol: [{ coon: [3, 0], bunny: [0, 4], fox: [4, 3], perro1: [0, 2], perro2: [1, 0], cow: [2, 3] }, { coon: [3, 0], bunny: [0, 4], fox: [4, 3], perro1: [1, 0], perro2: [0, 2], cow: [2, 3] }] },
  // 79
  { R: 6, C: 6, tapa: [[4, 5], [3, 5], [0, 2], [1, 2], [1, 3], [3, 0], [0, 3], [1, 4]], zana: null, agujeros: [[2, 1], [3, 3], [0, 4]], setas: [[2, 5, -1, 0]], cerca: [[1, 5], [0, 5]], ks: { cow: [1.05, 10.19], mapacheD: [3.03, 12.21], zorroB: [4.74, 10.5], bunny: [1.8, 12.48], sqA: [0.09, 12.58], sq1: [3.2, 9.75], sq2: [5.39, 9.42] }, sol: [{ mapacheD: [3, 1], zorroB: [2, 3], sq1: [4, 0], sq2: [5, 0], cow: [0, 0, 1], sqA: [0, 4, 1], bunny: [4, 4] }, { mapacheD: [3, 1], zorroB: [2, 3], sq1: [4, 4], sq2: [5, 4], cow: [0, 0, 1], sqA: [0, 4, 1], bunny: [4, 0] }] },
  // 80
  { R: 7, C: 7, tapa: [], zana: null, vacio: [[0, 0], [0, 1], [0, 2], [0, 4], [0, 5], [0, 6], [1, 0], [1, 1], [1, 5], [1, 6], [3, 0], [3, 6], [4, 0], [4, 6], [5, 3], [6, 2], [6, 3], [6, 4]], brotes: [[3, 3], [4, 2], [2, 4]], barro: [[1, 2], [2, 2]], tirones: 1, ks: { cow: [1.32, 13.85], coon: [4.03, 11.93], fox: [0.42, 11.78], bunny: [-0.12, 14.89], perro1: [1.84, 11.3], perro2: [3.11, 14.8], sqA: [6.61, 11.2] }, sol: [{ cow: [3, 1], coon: [1, 1, 3], bunny: [3, 4], fox: [5, 4, 2], perro1: [1, 3], perro2: [2, 5, 2], sqA: [5, 0] }] },
  // 81
  { R: 6, C: 6, tapa: [[1, 1], [5, 1], [1, 4], [4, 5], [0, 4], [3, 5], [5, 0], [2, 2]], zana: null, calabaza: [3, 1], setas: [[3, 2, 0, -1]], cerca: [[3, 1], [3, 0]], ks: { cow: [5, 10.2], fox: [0.99, 10.25], huron: [2.43, 11.84], castorV: [2.87, 9.93], bunny: [0.51, 12.73], sq1: [3.32, 12.75], sq2: [1.26, 9.74] }, sol: [{ castorV: [2, 3], fox: [0, 4, 3], cow: [4, 2], sq1: [1, 0], sq2: [2, 0], huron: [0, 0], bunny: [3, 0] }] },
  // 82
  { R: 6, C: 6, tapa: [[3, 4], [0, 2], [4, 3], [2, 4], [3, 0], [0, 1], [5, 2]], zana: null, sombra: { c: 0, n: 3, mueve: 1 }, barro: [[0, 5], [1, 3], [0, 3]], ks: { cow: [1.59, 10.37], huronR: [2.02, 12.99], zorroB: [5.54, 10.19], coon: [4.09, 10.5], bunny: [0.62, 11.34], meer: [3.41, 12.4] }, sol: [{ huronR: [1, 5, 3], zorroB: [3, 1], coon: [0, 3, 3], bunny: [4, 0], meer: [2, 3], cow: [1, 0] }] },
  // 83
  { R: 6, C: 6, tapa: [[4, 5], [2, 5], [4, 2], [2, 3], [5, 1]], zana: [5, 2], agujeros: [[1, 5], [5, 5], [5, 3]], oscuro: true, ks: { cow: [2.52, 9.94], huronR: [2.1, 13.08], fox: [1.45, 11.39], conejoN: [0.05, 10.44], perro1: [5.41, 10.42], perro2: [3.65, 11.03], sqA: [5.1, 9.92] }, sol: [{ conejoN: [2, 1], cow: [0, 1], perro1: [2, 4, 1], perro2: [2, 2, 1], sqA: [0, 5], fox: [4, 3], huronR: [1, 0, 3] }] },
  // 84
  { R: 6, C: 6, tapa: [[1, 0], [0, 1], [4, 5], [0, 2], [3, 5]], zana: null, barro: [[5, 2], [5, 3]], calabaza: [0, 0], ks: { cow: [1.85, 10.08], mapacheD: [4.19, 11.07], zorroB: [2.74, 12.57], castorV: [1.26, 12.71], bunny: [0.47, 10.49], vaca: [5.74, 9.89] }, sol: [{ mapacheD: [0, 3], castorV: [4, 0], zorroB: [1, 1], cow: [3, 1], vaca: [2, 0], bunny: [4, 4] }] },
  // 85
  { R: 6, C: 6, tapa: [[1, 1], [3, 3], [5, 5], [2, 1], [0, 3], [2, 2]], zana: null, agujeros: [[2, 0], [4, 5]], brotes: [[4, 3], [4, 2], [2, 4], [5, 4]], barro: [[1, 4], [1, 5], [2, 5], [3, 5]], tirones: 1, ks: { cow: [3.12, 11.54], huronR: [2.1, 13.22], coon: [5.5, 10.38], fox: [0.98, 11.62], bunny: [1.18, 9.98], castorV: [4.65, 10.64], sq1: [2.9, 9.48], sq2: [1.63, 9.99] }, sol: [{ huronR: [1, 0, 1], bunny: [3, 4], coon: [0, 4], castorV: [1, 3], fox: [0, 0, 2], sq1: [3, 1], sq2: [3, 2], cow: [4, 1] }] },
  // 86
  { R: 6, C: 6, tapa: [[1, 2], [2, 2], [2, 5], [4, 0], [4, 5], [1, 1], [4, 4]], zana: null, sombra: { c: 2, n: 3, mueve: 1 }, setas: [[2, 0, -1, 0]], cerca: [[1, 0], [0, 0]], ks: { cow: [0.96, 12.59], zorroB: [5.24, 10.31], fox: [2.44, 10.12], bunny: [0.65, 9.9], meer: [3.9, 12.29], sqA: [2.8, 12.4], beaver: [3.38, 9.79] }, sol: [{ cow: [0, 3], meer: [2, 1], sqA: [3, 2], zorroB: [2, 3], fox: [4, 3], beaver: [0, 0], bunny: [4, 1] }] },
  // 87
  { R: 6, C: 6, tapa: [[5, 5], [5, 4], [2, 1], [0, 0], [4, 0], [5, 2], [5, 3]], zana: null, agujeros: [[4, 4], [3, 0]], calabaza: [2, 2], oscuro: true, ks: { cow: [4.93, 10.01], ardillaB: [1.67, 10.51], conejoZ: [3.26, 12.67], coon: [0.58, 10.38], castorV: [0.56, 12.4], sq2: [2.77, 9.43] }, sol: [{ ardillaB: [0, 4], sq2: [0, 5], cow: [0, 1], castorV: [3, 4, 3], conejoZ: [2, 3, 1], coon: [2, 0] }] },
  // 88
  { R: 6, C: 6, tapa: [[5, 3], [0, 0], [1, 4], [0, 4], [0, 1], [1, 1]], zana: null, agujeros: [[2, 0], [5, 5], [3, 2]], brotes: [[4, 5], [3, 4]], barro: [[1, 3], [2, 4], [0, 3], [0, 2]], ks: { mapacheD: [2.96, 10.46], huronR: [2.35, 13.17], coon: [0.47, 11.03], fox: [2.86, 11.67], bunny: [5.39, 10.69], sqA: [6.02, 10.26] }, sol: [{ mapacheD: [2, 1], coon: [1, 3], huronR: [0, 5, 3], bunny: [4, 4], sqA: [1, 0], fox: [4, 0] }] },
  // 89
  { R: 6, C: 6, tapa: [[1, 5], [5, 5], [5, 0], [4, 0]], zana: null, agujeros: [[2, 4], [5, 4], [3, 2]], setas: [[0, 3, 0, 1]], cerca: [[0, 4], [0, 5]], oscuro: true, ks: { cow: [3.06, 12.03], zorroB: [1.84, 9.87], huron: [1.5, 13.12], castorV: [0.53, 11.31], perro1: [4.89, 9.94], perro2: [3.78, 9.89], sq1: [0.3, 9.6], sq2: [1.07, 11.94] }, sol: [{ zorroB: [3, 1], castorV: [3, 3], perro1: [2, 4, 2], perro2: [0, 4, 2], cow: [1, 1], huron: [5, 1], sq1: [0, 1], sq2: [0, 2] }] },
  // 90
  { R: 7, C: 7, tapa: [[6, 1], [0, 6], [0, 0], [2, 0], [6, 0]], zana: null, sombra: { c: 4, n: 3, mueve: 1 }, vacio: [[0, 2], [0, 3], [0, 4], [1, 3], [3, 0], [3, 6], [5, 3], [6, 2], [6, 3], [6, 4]], agujeros: [[2, 4], [4, 5], [1, 1]], brotes: [[1, 2], [3, 2], [1, 4]], barro: [[3, 5], [2, 5], [2, 6]], tirones: 1, ks: { cow: [2.15, 11.32], coon: [1.78, 14.52], bunny: [-0.1, 14.75], castorV: [4.1, 14.12], perro1: [5.28, 12.17], perro2: [4.25, 11.65], conejoC: [-0.04, 11.45], sqA: [0.27, 13.6], meer: [6.14, 11.34], vaca: [2.42, 13.84] }, sol: [{ cow: [4, 0, 2], coon: [1, 4], bunny: [0, 5], castorV: [1, 1, 3], perro1: [5, 5], perro2: [4, 4], sqA: [2, 3], meer: [3, 4], vaca: [3, 1, 1], conejoC: [0, 0, 3] }] },
  // 91
  { R: 5, C: 5, tapa: [[4, 3], [0, 4], [0, 3], [0, 1]], zana: null, setas: [[1, 1, 1, 0]], cerca: [[2, 1], [3, 1], [4, 1]], ks: { cow: [1.83, 8.72], fox: [1.75, 10.46], bunny: [4.81, 8.6], sqA: [3.66, 10.44] }, sol: [{ cow: [1, 2], bunny: [2, 1], fox: [3, 0], sqA: [0, 0] }] },
  // 92
  { R: 6, C: 5, tapa: [[5, 3], [3, 4], [0, 4], [0, 2], [5, 4], [2, 2], [5, 2]], zana: null, brotes: [[1, 2], [2, 0]], barro: [[4, 1], [5, 1], [5, 0]], ks: { zorroB: [3.24, 9.74], coon: [1.22, 10.45], perro1: [2.62, 11.5], perro2: [4.89, 9.71], bunny: [0.88, 11.35] }, sol: [{ zorroB: [3, 2], coon: [2, 0], perro1: [0, 2], perro2: [1, 3], bunny: [0, 0] }] },
  // 93
  { R: 6, C: 6, tapa: [[2, 5], [5, 1], [0, 4], [4, 4], [0, 5], [3, 5], [1, 4], [5, 4], [5, 5]], zana: [1, 1], calabaza: [0, 0], oscuro: true, ks: { cow: [2.28, 11.14], huronR: [2.12, 12.78], conejoN: [0.04, 10.4], vaca: [5.79, 10.68], beaver: [4.19, 9.46] }, sol: [{ huronR: [1, 3, 1], conejoN: [3, 0], cow: [2, 1, 3], vaca: [1, 0], beaver: [0, 1] }] },
  // 94
  { R: 6, C: 6, tapa: [[3, 2], [4, 5], [0, 1], [3, 1], [5, 5], [5, 1], [4, 1], [2, 0], [0, 5]], zana: null, agujeros: [[0, 0], [0, 3], [5, 0]], oscuro: true, ks: { cow: [1.03, 12.73], mapacheD: [3.99, 10.67], fox: [1.35, 10.09], bunny: [3.3, 12.48], sq1: [1.58, 9.46], sq2: [5.81, 11.08] }, sol: [{ mapacheD: [1, 3], cow: [4, 2], fox: [0, 0], sq1: [4, 0], sq2: [5, 0], bunny: [0, 3, 1] }] },
  // 95
  { R: 6, C: 6, tapa: [[0, 1], [1, 0], [4, 1], [5, 0], [4, 0], [4, 5], [0, 0], [1, 1], [2, 3], [3, 5]], zana: null, brotes: [[0, 4], [0, 5], [3, 4]], barro: [[4, 3], [5, 3], [5, 2], [5, 1]], tirones: 1, ks: { cow: [3.04, 12.54], coon: [0.5, 10.57], fox: [3.24, 10.08], castorV: [0.47, 12.77], bunny: [4.21, 10.29], sqA: [5.08, 9.91] }, sol: [{ castorV: [0, 2], sqA: [5, 4, 1], coon: [3, 2, 3], fox: [0, 3, 2], cow: [2, 0], bunny: [1, 4] }] },
  // 96
  { R: 5, C: 5, tapa: [[4, 4], [2, 4], [2, 0], [3, 2], [3, 3], [3, 1]], zana: null, sombra: { c: 2, n: 3, mueve: 1 }, ks: { cow: [2.15, 10.48], fox: [3.13, 8.57], meer: [0.58, 8.6], vaca: [5.23, 8.71] }, sol: [{ meer: [0, 0], cow: [0, 1], fox: [3, 0], vaca: [0, 4] }] },
  // 97
  { R: 6, C: 6, tapa: [[2, 1], [5, 3], [3, 3], [0, 0], [0, 3], [1, 5], [2, 5], [0, 5], [1, 4]], zana: null, brotes: [[1, 2]], setas: [[4, 0, -1, 0]], cerca: [[3, 0], [2, 0], [1, 0]], ks: { ardillaB: [1.12, 12.22], zorroB: [3.18, 10.15], bunny: [5.39, 10.27], perro1: [3.48, 12.46], perro2: [0.66, 9.94], sq2: [5.96, 9.64] }, sol: [{ ardillaB: [3, 4], sq2: [4, 3], zorroB: [1, 2], bunny: [1, 0, 1], perro1: [3, 1, 3], perro2: [4, 0] }] },
  // 98
  { R: 6, C: 6, tapa: [[2, 3], [3, 0], [5, 2], [0, 5], [0, 1], [1, 0], [2, 0], [4, 0], [3, 2], [0, 0]], zana: [1, 5], agujeros: [[2, 4], [5, 1], [0, 3]], barro: [[4, 4], [3, 4], [3, 5]], ks: { cow: [5.02, 10.47], coon: [3.04, 12.22], conejoN: [0.09, 11.65], castorV: [1.71, 12.39], vaca: [1.42, 10.1] }, sol: [{ conejoN: [3, 1], coon: [3, 4], cow: [0, 2], castorV: [1, 1], vaca: [2, 4, 3] }] },
  // 99
  { R: 6, C: 6, tapa: [[3, 4], [3, 5], [0, 4], [4, 2], [5, 2], [0, 5], [1, 4], [5, 4]], zana: null, sombra: { c: 1, n: 3, mueve: 1 }, oscuro: true, ks: { cow: [3.13, 10.06], huronR: [2.3, 13.23], mapacheD: [1.44, 11.58], sqA: [5.23, 10.47], meer: [0.15, 9.96] }, sol: [{ huronR: [0, 3, 1], mapacheD: [0, 0], sqA: [1, 5], meer: [4, 5], cow: [3, 0, 3] }] },
  // 100
  { R: 7, C: 7, tapa: [[1, 4], [1, 2], [4, 3]], zana: null, sombra: { c: 6, n: 3, mueve: 1 }, vacio: [[0, 2], [0, 3], [0, 4], [1, 3], [3, 0], [3, 6], [5, 3], [6, 2], [6, 3], [6, 4]], agujeros: [[0, 0], [5, 4], [6, 1], [0, 6]], brotes: [[1, 1], [2, 3], [5, 5]], barro: [[3, 1], [5, 2], [5, 1]], tirones: 1, ks: { cow: [1.46, 13.31], coon: [3.71, 11.85], zorroB: [4.02, 14.82], bunny: [0.08, 14.88], castorV: [1.36, 11.25], perro1: [5.89, 12.46], perro2: [2.34, 14.35], conejoC: [4.78, 11.5], sqA: [-0.43, 11.31], meer: [2.18, 11.52] }, sol: [{ cow: [2, 2], coon: [3, 1], bunny: [1, 0], castorV: [2, 5, 1], zorroB: [4, 4], perro1: [0, 0, 3], perro2: [0, 5], sqA: [6, 0, 1], meer: [4, 0], conejoC: [5, 5, 3] }] },
].map(l => ({ ...l, tema: 'huerto', gira: true }))]);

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
  maximo: 3,                    // cuántos hay a la vez (o uno menos)
  // dónde puede estar cada uno, quién cabe y, si el sitio la pide, qué trastada hace. Los fijos salen siempre; del resto, uno o dos
  sitios: [
    { x: 3.2, y: 3.9, fijo: true, sala: 1, quienes: ['meer', 'sqA', 'zorroB', 'castorV'], trastada: 'baila' },   // el huerto, si ya está abierto
    { x: 2.2, y: 7.25, fijo: true, quienes: ['fox', 'cow', 'coon', 'perro1', 'conejoZ', 'bunny'] },
    { x: 4.45, y: 6.9, quienes: ['bunny', 'conejoC', 'conejoQ', 'perro2', 'beaver'] },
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
    { x: 5.45, y: 1.46, color: '#ffe27a' },   // en la copa del árbol: algún día se subirá
    { x: 3.98, y: 3.72, color: '#ffe27a', sala: 'huerto' }, { x: 4.78, y: 8.52, color: '#ffc65c' }, { x: 2.04, y: 9.88, color: '#ffc65c' }, { x: 4.78, y: 11.4, color: '#9dffb0' },
  ],
  faroles: [{ x: 2.77, y: 5.3 }, { x: 4.12, y: 5.9 }],   // de dónde cuelgan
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
// Fans of Squish · DATOS · ÁLBUM (tarea 1086): las páginas con su premio, cómo se llama cada ficha, la manía dibujada de cada animal y los tres
// pasos de cada truco. Los nombres de las manías son los de dominio/gustos.js.
'use strict';
// cada página: de qué pestaña es, qué fichas pide y cuántas monedas da al completarla
SQ.ALBUM_PAGINAS = SQ.congela([
  { id: 'cocina', tab: 'animales', titulo: 'La cocina', premio: 100, fichas: ['bunny', 'sq', 'fox', 'beaver', 'cow', 'coon', 'meer', 'vaca', 'huron', 'perro'] },
  { id: 'raros', tab: 'animales', titulo: 'Los raros del huerto', premio: 150, fichas: ['conejoN', 'sqA', 'zorroB', 'castorV', 'mapacheD', 'huronR'] },
  { id: 'trucos', tab: 'trucos', titulo: 'En la cocina', premio: 100, fichas: ['arrastrar', 'acariciar', 'trastos'] },
  { id: 'huerto', tab: 'trucos', titulo: 'En el huerto', premio: 200, fichas: ['girar', 'agujeros', 'zanahorias', 'setas', 'barro', 'oscuro', 'calabaza', 'sol'] },
]);
// `con`: lo que se dibuja junto al animal contento; `formas`: las otras piezas de su misma familia
SQ.ALBUM_ANIMALES = SQ.congela({
  bunny: { nombre: 'CrazyBunny', pieza: 'bunny', con: 'zana', bien: 'Con zanahoria', mal: 'Sin ella, brinca', formas: ['conejoC', 'conejoQ', 'conejoZ', 'conejoN'] },
  sq: { nombre: 'MadSquirrel', pieza: 'sq1', con: 'sq2', bien: 'Las dos juntas', mal: 'Separadas, llora', formas: ['ardillaB', 'sqA'] },
  fox: { nombre: 'SlyFox', pieza: 'fox', bien: 'En una esquina', mal: 'Si no, se esconde', formas: ['zorroB'] },
  beaver: { nombre: 'BoomBeaver', pieza: 'beaver', bien: 'A su aire', mal: 'Con vecinos, explota', formas: ['castorT', 'castorV'] },
  cow: { nombre: 'MechaVaca', pieza: 'cow', bien: 'Siempre contenta', formas: [] },
  coon: { nombre: 'JunkCoon', pieza: 'coon', bien: 'A su aire', mal: 'Con vecinos, tira basura', formas: ['mapacheD'] },
  meer: { nombre: 'MeerCat', pieza: 'meer', bien: 'Calma a sus vecinos', formas: [] },
  vaca: { nombre: 'Vaquita', pieza: 'vaca', con: 'cow', bien: 'Junto a MechaVaca', mal: 'Lejos, se enfada', formas: [] },
  huron: { nombre: 'HurónNinja', pieza: 'huron', bien: 'Arriba o abajo del todo', mal: 'En medio, no', formas: ['huronR'] },
  perro: { nombre: 'SuchDog', pieza: 'perro1', con: 'perro2', bien: 'Que se vean', mal: 'Con algo en medio, no', formas: [] },
  conejoN: { nombre: 'Coneja negra', pieza: 'conejoN', bien: 'Lejos de las zanahorias', mal: 'Junto a una, no', formas: [] },
  sqA: { nombre: 'Ardilla azul', pieza: 'sqA', bien: 'Sola', mal: 'Con vecinos, no', formas: [] },
  zorroB: { nombre: 'Zorro blanco', pieza: 'zorroB', bien: 'Sin tocar los bordes', mal: 'En el borde, no', formas: [] },
  castorV: { nombre: 'Castor verde', pieza: 'castorV', bien: 'Con dos vecinos', mal: 'Con menos, no', formas: [] },
  mapacheD: { nombre: 'Mapache de oro', pieza: 'mapacheD', bien: 'Lejos del barro y los trastos', mal: 'Junto a ellos, no', formas: [] },
  huronR: { nombre: 'Hurón rojo', pieza: 'huronR', bien: 'De pie', mal: 'Tumbado, no', formas: [] },
});
SQ.ALBUM_FORMAS = SQ.congela({ conejoC: 'Cojín', conejoQ: 'Queso', conejoZ: 'Zanahorión', conejoN: 'La negra', ardillaB: 'Bellota', sqA: 'La azul', zorroB: 'El blanco', castorT: 'Tronco', castorV: 'El verde', mapacheD: 'El de oro', huronR: 'El rojo' });
// cada paso: [dibujo, cara, cosa que acompaña, cómo se mueve, texto]. `dibujo` es una pieza de animales.js o un trasto
SQ.ALBUM_TRUCOS = SQ.congela({
  arrastrar: { nombre: 'Arrastrar', icono: 'sq1', pasos: [['sq1', '', '', 'dedo', 'Cógelo'], ['sq1', '', '', 'viaja', 'Arrástralo'], ['sq1', 'mimo', '', 'cae', '¡Suelta!']] },
  acariciar: { nombre: 'Acariciar', icono: 'fox', cara: 'mimo', pasos: [['fox', '', '', 'dedo', 'Pon el dedo'], ['fox', '', '', 'frota', 'Frota suave'], ['fox', 'mimo', '', 'late', '¡Le encanta!']] },
  trastos: { nombre: 'Trastos en medio', icono: 'caja', pasos: [['caja', '', '', '', 'Ocupan sitio'], ['sq1', 'enfado', 'caja', 'viaja', 'Ahí no cabe'], ['sq1', 'mimo', 'caja', 'cae', 'Al lado, sí']] },
  girar: { nombre: 'Girar', icono: 'beaver', giro: true, pasos: [['conejoN', '', '', 'dedo', 'Un toque'], ['conejoN', '', '', 'gira', 'Da la vuelta'], ['conejoN', 'mimo', '', 'tumbada', '¡Ya cabe!']] },
  agujeros: { nombre: 'Agujeros', icono: 'monton', pasos: [['monton', '', '', 'late', 'El topo cava'], ['sq1', '', 'monton', 'viaja', 'Tápalos'], ['sq1', 'mimo', '', 'cae', '¡Todos tapados!']] },
  zanahorias: { nombre: 'Zanahorias enterradas', icono: 'brote', pasos: [['brote', '', '', 'late', 'Bajo tierra'], ['bunny', '', 'brote', 'viaja', 'Pon al conejo'], ['bunny', 'mimo', 'zana', 'late', '¡La arranca!']] },
  setas: { nombre: 'Setas', icono: 'seta', pasos: [['seta', '', '', 'late', 'Mira la flecha'], ['sq1', '', 'seta', 'viaja', 'Suéltalo encima'], ['sq1', 'mimo', '', 'vuela', '¡Sale volando!']] },
  barro: { nombre: 'Barro', icono: 'barro', pasos: [['barro', '', '', '', 'Ensucia'], ['sq1', 'enfado', 'barro', 'late', 'Se enfadan'], ['coon', 'mimo', 'barro', 'frota', 'JunkCoon feliz']] },
  oscuro: { nombre: 'A oscuras', icono: 'bombA', pasos: [['bombA', '', '', 'late', 'No se ve nada'], ['sq1', 'mimo', '', 'cae', 'Contento, da luz'], ['bunny', 'mimo', 'bombA', 'late', '¡Se ve todo!']] },
  calabaza: { nombre: 'Calabaza', icono: 'calabaza', pasos: [['calabaza', '', '', '', 'Es pequeña'], ['calabaza', '', '', 'crece', 'Sola, crece'], ['sq1', '', 'calabaza', 'viaja', 'Con vecino, no']] },
  sol: { nombre: 'Sol y sombra', icono: 'nube', pasos: [['meer', 'mimo', '', 'late', 'MeerCat, al sol'], ['cow', 'mimo', 'nube', 'late', 'La vaca, a la sombra'], ['nube', '', '', 'viaja', 'La sombra avanza']] },
});

;
// Fans of Squish · DATOS · FÁCILES: el puzle facilito que va después de uno rojo, en los sitios donde no lo había (tarea 1066 del tablero).
// Salen de los de puzles*.js dejando dos o tres animales por colocar; el resto de sus sitios pasa a tener trastos. La clave es el índice (0 = puzle 1).
'use strict';
SQ.FACILES = SQ.congela({
  30: { R: 5, C: 5, tapa: [[4, 4], [3, 3], [0, 2], [3, 1], [4, 1], [0, 1], [1, 1], [1, 2], [1, 3], [1, 0], [2, 0], [2, 1]], zana: [4, 0], ks: { castorT: [2.82, 9.29], meer: [5.34, 8.8] } },
  35: { R: 5, C: 5, tapa: [[4, 2], [3, 2], [3, 3], [2, 4], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [1, 0]], zana: null, ks: { huron: [3.62, 8.27], perro1: [4.76, 10.34], perro2: [3.15, 10.44] } },
  75: { R: 6, C: 6, tapa: [[2, 5], [3, 2], [5, 0], [3, 1], [1, 5], [0, 5], [1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [3, 3], [3, 4], [4, 1], [5, 1]], zana: [3, 5], agujeros: [[5, 4], [0, 1], [2, 4]], ks: { cow: [3.54, 10.04], fox: [1.03, 9.98], conejoN: [5.75, 10.42] }, tema: 'huerto', gira: true, sol: [{ cow: [4, 2], fox: [0, 0, 1], conejoN: [0, 4] }, { cow: [4, 3], fox: [0, 0, 1], conejoN: [0, 4] }] },
  80: { R: 6, C: 6, tapa: [[1, 1], [5, 1], [1, 4], [4, 5], [0, 4], [3, 5], [5, 0], [2, 2], [2, 4], [2, 5], [1, 5], [0, 5], [0, 0], [0, 1], [0, 2], [0, 3], [2, 3], [3, 3], [3, 4], [3, 0], [4, 0], [4, 1]], zana: null, calabaza: [3, 1], setas: [[3, 2, 0, -1]], cerca: [[3, 1], [3, 0]], ks: { cow: [5, 10.2], sq1: [3.32, 12.75], sq2: [1.26, 9.74] }, tema: 'huerto', gira: true, sol: [{ cow: [4, 2], sq1: [1, 0], sq2: [2, 0] }, { cow: [4, 2], sq1: [1, 2], sq2: [1, 3] }, { cow: [4, 2], sq1: [1, 3], sq2: [1, 2] }, { cow: [4, 2], sq1: [2, 0], sq2: [1, 0] }, { cow: [4, 2], sq1: [2, 0], sq2: [2, 1] }, { cow: [4, 2], sq1: [2, 1], sq2: [2, 0] }] },
  85: { R: 6, C: 6, tapa: [[1, 2], [2, 2], [2, 5], [4, 0], [4, 5], [1, 1], [4, 4], [0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [3, 3], [3, 4], [4, 3], [5, 3], [5, 4], [5, 5], [0, 0], [0, 1]], zana: null, sombra: { c: 2, n: 3, mueve: 1 }, setas: [[2, 0, -1, 0]], cerca: [[1, 0], [0, 0]], ks: { bunny: [0.65, 9.9], meer: [3.9, 12.29], sqA: [2.8, 12.4] }, tema: 'huerto', gira: true, sol: [{ bunny: [4, 1], meer: [3, 2], sqA: [2, 1] }, { bunny: [4, 0, 3], meer: [3, 2], sqA: [2, 1] }, { bunny: [2, 0, 3], meer: [3, 2], sqA: [4, 1] }, { bunny: [4, 1], meer: [3, 2], sqA: [3, 0, 1] }, { bunny: [4, 0, 3], meer: [3, 2], sqA: [3, 0, 1] }, { bunny: [2, 0, 3], meer: [3, 2], sqA: [5, 0, 1] }] },
  90: { R: 5, C: 5, tapa: [[4, 3], [0, 4], [0, 3], [0, 1], [3, 0], [4, 0], [4, 1], [4, 2]], zana: null, setas: [[1, 1, 1, 0]], cerca: [[2, 1], [3, 1], [4, 1]], ks: { cow: [1.83, 8.72], bunny: [4.81, 8.6], sqA: [3.66, 10.44] }, tema: 'huerto', gira: true, sol: [{ cow: [1, 2], bunny: [2, 1], sqA: [0, 0] }, { cow: [1, 2], bunny: [3, 3, 2], sqA: [0, 0] }, { cow: [1, 2], bunny: [3, 3, 2], sqA: [1, 0] }, { cow: [2, 1], bunny: [0, 2], sqA: [0, 0] }, { cow: [2, 1], bunny: [1, 3, 2], sqA: [0, 0] }, { cow: [2, 2], bunny: [0, 2], sqA: [0, 0] }] },
  95: { R: 5, C: 5, tapa: [[4, 4], [2, 4], [2, 0], [3, 2], [3, 3], [3, 1], [3, 0], [4, 0], [4, 1], [4, 2]], zana: null, sombra: { c: 2, n: 3, mueve: 1 }, ks: { cow: [2.15, 10.48], meer: [0.58, 8.6], vaca: [5.23, 8.71] }, tema: 'huerto', gira: true, sol: [{ cow: [0, 0], meer: [0, 3], vaca: [0, 4] }, { cow: [0, 0], meer: [0, 3], vaca: [2, 1, 1] }, { cow: [0, 0], meer: [0, 3], vaca: [2, 2, 1] }, { cow: [0, 0], meer: [0, 4], vaca: [0, 3] }, { cow: [0, 0], meer: [0, 4], vaca: [1, 3] }, { cow: [0, 0], meer: [0, 4], vaca: [2, 1, 1] }] },
});
// los de los puzles 21 y 61 (tarea 1078), de momento solo en la alfa
SQ.FACILES_PRUEBAS = SQ.congela({
  20: { R: 4, C: 4, tapa: [[0, 3], [0, 0], [2, 2], [2, 3], [0, 1], [1, 1], [1, 2]], zana: [0, 2], ks: { huron: [3.2, 8.21], sq1: [0.68, 10.4], sq2: [1.77, 10.75] } },
  60: { R: 5, C: 5, tapa: [[2, 4], [1, 2], [2, 2], [0, 3], [4, 4], [4, 1], [1, 3], [4, 0], [2, 3], [3, 3], [3, 4]], zana: null, oscuro: true, ks: { cow: [2.63, 8.58], sq1: [5.11, 8.36], sq2: [2.58, 10.68] }, tema: 'huerto', gira: true, sol: [{ cow: [0, 0, 1], sq1: [0, 4], sq2: [1, 4] }, { cow: [0, 0, 1], sq1: [1, 4], sq2: [0, 4] }, { cow: [0, 0, 1], sq1: [3, 0], sq2: [3, 1] }, { cow: [0, 0, 1], sq1: [3, 1], sq2: [3, 0] }, { cow: [0, 0, 1], sq1: [3, 1], sq2: [3, 2] }, { cow: [0, 0, 1], sq1: [3, 2], sq2: [3, 1] }] },
});

;
// Fans of Squish · DATOS · RETO DEL HUERTO, escalón 1 de 4 (tarea 1068): puzles sueltos para sus rondas. Mismos campos que puzles-huerto-*.js. Los hizo el
// buscador de niveles (archivos del proyecto de Pepins, puzle-animales/huerto/banco-reto/), que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.RETO_HUERTO = [];
SQ.RETO_HUERTO[0] = SQ.congela([
  {"R":5,"C":5,"tapa":[[4,1],[3,2],[3,0],[0,4],[2,0],[4,4],[0,2],[4,2],[4,0],[1,0]],"zana":null,"ks":{"cow":[2.71,9],"bunny":[1.17,10.35]},"gira":true,"sol":[{"bunny":[3,3,1],"cow":[1,1]},{"bunny":[2,3,3],"cow":[1,1]},{"bunny":[3,3,1],"cow":[1,2]}]},
  {"R":5,"C":5,"tapa":[[4,1],[0,3],[4,0],[0,2],[1,4],[0,1],[3,1],[3,0]],"zana":null,"ks":{"cow":[2.62,8.54],"fox":[1.57,10.47]},"gira":true,"agujeros":[[1,2],[3,3]],"sol":[{"cow":[2,2],"fox":[0,0]},{"cow":[3,2],"fox":[0,0]},{"cow":[2,2,1],"fox":[0,0]}]},
  {"R":5,"C":5,"tapa":[[3,4],[0,4],[4,4],[1,3],[0,0],[1,4],[1,2],[2,2],[1,0],[0,1]],"zana":null,"ks":{"cow":[2.66,8.56],"bunny":[1.1,9.87]},"gira":true,"sol":[{"bunny":[3,2],"cow":[2,0,3]},{"bunny":[2,3,1],"cow":[3,0]},{"bunny":[1,0,3],"cow":[3,0]}]},
  {"R":5,"C":5,"tapa":[[4,1],[0,0],[1,0],[0,3],[3,0],[0,1],[0,2],[4,0]],"zana":null,"ks":{"cow":[2.69,8.8],"fox":[1.67,9.91]},"gira":true,"agujeros":[[3,2],[4,3]],"sol":[{"cow":[1,1],"fox":[3,2]},{"cow":[1,2],"fox":[3,2]},{"cow":[1,3,1],"fox":[3,2]}]},
  {"R":5,"C":5,"tapa":[[3,2],[4,3],[4,0],[1,1],[3,4],[0,0],[4,2],[1,4],[3,3],[2,4]],"zana":null,"ks":{"cow":[2.68,8.59],"bunny":[1.13,10.1]},"gira":true,"sol":[{"bunny":[1,0],"cow":[0,2,1]},{"bunny":[2,0],"cow":[0,2,1]},{"bunny":[2,0,1],"cow":[0,2,1]}]},
  {"R":5,"C":5,"tapa":[[0,0],[3,4],[2,2],[1,0],[3,3],[4,3],[4,4],[0,1]],"zana":null,"ks":{"cow":[2.7,8.69],"fox":[1.64,9.96]},"gira":true,"agujeros":[[0,4],[4,1]],"sol":[{"cow":[0,2],"fox":[3,0]},{"cow":[0,2],"fox":[2,0,3]},{"cow":[3,0],"fox":[0,3,1]}]},
  {"R":5,"C":5,"tapa":[[0,1],[0,2],[2,0],[3,0],[4,0],[3,2],[3,1],[4,4],[0,4],[1,0]],"zana":null,"ks":{"cow":[2.67,8.78],"bunny":[1.18,10.08]},"gira":true,"sol":[{"bunny":[3,3,1],"cow":[1,1]},{"bunny":[2,3,3],"cow":[1,1]},{"bunny":[3,2,3],"cow":[1,1]}]},
  {"R":5,"C":5,"tapa":[[1,1],[4,4],[0,0],[0,4],[1,0],[4,3],[0,2],[0,3]],"zana":null,"ks":{"cow":[2.68,8.62],"fox":[1.6,10.01]},"gira":true,"agujeros":[[3,0],[2,3]],"sol":[{"cow":[1,2],"fox":[3,0]},{"cow":[2,1],"fox":[3,0]},{"cow":[2,2],"fox":[3,0]}]},
  {"R":5,"C":5,"tapa":[[0,4],[4,4],[1,4],[2,1],[2,4],[4,2],[4,3],[3,3],[2,0],[4,0]],"zana":null,"ks":{"cow":[2.66,9.09],"bunny":[1.1,10.33]},"gira":true,"sol":[{"bunny":[2,2,1],"cow":[0,0]},{"bunny":[3,1,1],"cow":[0,0]},{"bunny":[3,0,2],"cow":[0,0]}]},
  {"R":5,"C":5,"tapa":[[0,0],[2,0],[1,0],[1,1],[4,0],[3,0],[4,1],[3,1]],"zana":null,"ks":{"cow":[2.65,9.29],"fox":[1.57,10.46]},"gira":true,"agujeros":[[1,3],[4,3]],"sol":[{"cow":[0,2],"fox":[3,2]},{"cow":[1,2],"fox":[3,2]},{"cow":[0,2,1],"fox":[3,2]}]},
  {"R":5,"C":5,"tapa":[[0,2],[4,4],[4,1],[2,4],[2,0],[3,0],[3,4],[3,3],[1,0],[4,2]],"zana":null,"ks":{"fox":[2.02,9.96],"bunny":[2.59,8.88],"beaver":[4.69,8.49]},"gira":true,"sol":[{"fox":[0,3,1],"bunny":[2,1],"beaver":[0,0]},{"fox":[0,3,1],"bunny":[0,1],"beaver":[3,1]},{"fox":[0,3,1],"bunny":[2,1,1],"beaver":[0,0]}]},
  {"R":5,"C":5,"tapa":[[3,0],[1,4],[0,1],[1,3],[3,4],[3,1],[2,4],[4,0]],"zana":[0,0],"ks":{"fox":[1.6,9.71],"conejoN":[3.63,9.09],"sq1":[4.74,8.61],"sq2":[1.76,9.12]},"gira":true,"sol":[{"conejoN":[0,2],"fox":[3,2],"sq1":[0,3],"sq2":[0,4]},{"conejoN":[0,2],"fox":[3,2],"sq1":[0,4],"sq2":[0,3]},{"conejoN":[0,2],"fox":[3,2],"sq1":[1,0],"sq2":[1,1]}]},
  {"R":5,"C":5,"tapa":[[1,0],[1,3],[0,4],[4,3],[3,2],[2,0],[3,3],[1,1],[4,2],[0,2]],"zana":null,"ks":{"fox":[2.05,10.25],"bunny":[2.75,9.01],"beaver":[4.2,8.42]},"gira":true,"sol":[{"fox":[2,0,3],"bunny":[1,2],"beaver":[0,0]},{"fox":[2,0,3],"bunny":[1,2],"beaver":[3,4,1]},{"fox":[2,0,3],"bunny":[2,3,2],"beaver":[0,0]}]},
  {"R":5,"C":5,"tapa":[[0,4],[0,1],[3,1],[3,2],[2,3],[2,1],[2,2],[3,3]],"zana":[1,1],"ks":{"fox":[1.57,8.94],"conejoN":[3.61,9.58],"sq1":[4.85,8.55],"sq2":[1.69,10.92]},"gira":true,"sol":[{"conejoN":[1,4],"fox":[3,0],"sq1":[0,0],"sq2":[1,0]},{"conejoN":[1,4],"fox":[3,0],"sq1":[0,2],"sq2":[0,3]},{"conejoN":[1,4],"fox":[3,0],"sq1":[0,2],"sq2":[1,2]}]},
  {"R":5,"C":5,"tapa":[[1,0],[0,2],[0,0],[4,3],[2,2],[3,0],[2,4],[1,1],[1,3],[0,1]],"zana":null,"ks":{"fox":[1.79,10.48],"bunny":[3.06,9.43],"beaver":[4.18,8.03]},"gira":true,"sol":[{"fox":[3,2,2],"bunny":[3,1],"beaver":[0,3]},{"fox":[2,0,3],"bunny":[2,3],"beaver":[0,3]},{"fox":[3,2,2],"bunny":[3,1],"beaver":[0,4,1]}]},
  {"R":5,"C":5,"tapa":[[1,1],[3,2],[1,3],[0,0],[0,3],[0,4],[0,1],[2,0]],"zana":[2,4],"ks":{"fox":[1.58,9.73],"conejoN":[3.7,9.92],"sq1":[5.12,8.32],"sq2":[2.04,8.21]},"gira":true,"sol":[{"conejoN":[0,2],"fox":[3,0],"sq1":[2,1],"sq2":[3,1]},{"conejoN":[0,2],"fox":[3,0],"sq1":[2,3],"sq2":[3,3]},{"conejoN":[0,2],"fox":[3,0],"sq1":[3,1],"sq2":[2,1]}]},
  {"R":5,"C":5,"tapa":[[0,2],[3,1],[1,0],[3,0],[2,3],[1,4],[0,0],[2,2],[4,3],[2,0]],"zana":null,"ks":{"fox":[1.99,10.33],"bunny":[2.55,9.12],"beaver":[3.61,8.54]},"gira":true,"sol":[{"fox":[3,2,2],"bunny":[0,1],"beaver":[0,3]},{"fox":[3,2,2],"bunny":[0,1],"beaver":[4,0]},{"fox":[3,2,2],"bunny":[0,3,1],"beaver":[4,0]}]},
  {"R":5,"C":5,"tapa":[[0,2],[2,4],[3,3],[1,3],[2,0],[4,3],[4,4],[2,2]],"zana":[2,3],"ks":{"fox":[2.64,10.06],"conejoN":[0.57,9.96],"sq1":[3.72,9.27],"sq2":[5.02,8.16]},"gira":true,"sol":[{"conejoN":[2,1],"fox":[0,0],"sq1":[0,3],"sq2":[0,4]},{"conejoN":[2,1],"fox":[0,0],"sq1":[0,4],"sq2":[0,3]},{"conejoN":[2,1],"fox":[0,0],"sq1":[0,4],"sq2":[1,4]}]},
  {"R":5,"C":5,"tapa":[[2,3],[3,0],[3,1],[2,2],[2,0],[3,3],[1,2],[1,3],[2,1],[4,2]],"zana":null,"ks":{"fox":[1.86,9.75],"bunny":[2.65,8.72],"beaver":[4.65,8.29]},"gira":true,"sol":[{"fox":[0,2,2],"bunny":[0,0],"beaver":[4,0]},{"fox":[0,2,2],"bunny":[0,0],"beaver":[4,3]},{"fox":[2,3,3],"bunny":[0,0],"beaver":[0,2]}]},
  {"R":5,"C":5,"tapa":[[3,1],[0,4],[4,3],[1,3],[0,3],[4,0],[2,1],[3,4]],"zana":[0,2],"ks":{"fox":[2.69,9.8],"conejoN":[0.62,9.56],"sq1":[4.05,8.65],"sq2":[5.15,8.33]},"gira":true,"sol":[{"conejoN":[2,2],"fox":[0,0],"sq1":[1,4],"sq2":[2,4]},{"conejoN":[2,2],"fox":[0,0],"sq1":[2,0],"sq2":[3,0]},{"conejoN":[2,2],"fox":[0,0],"sq1":[2,3],"sq2":[2,4]}]},
  {"R":5,"C":5,"tapa":[[3,3],[2,2],[1,2],[4,4],[3,4],[0,4],[0,0],[1,3]],"zana":null,"ks":{"cow":[1.57,8.99],"meer":[3.65,9.43]},"gira":true,"sombra":{"c":4,"n":3},"sol":[{"meer":[3,2],"cow":[2,0,3]},{"meer":[3,2],"cow":[1,0,1]},{"meer":[3,2],"cow":[2,0,1]}]},
  {"R":5,"C":5,"tapa":[[0,2],[4,3],[0,4],[1,1],[0,1]],"zana":null,"ks":{"cow":[2.64,10.14],"huronR":[3.33,8.09],"bunny":[1.06,9.71]},"gira":true,"sol":[{"huronR":[0,0,3],"cow":[2,1],"bunny":[0,3]},{"huronR":[0,0,1],"cow":[1,2],"bunny":[2,1]},{"huronR":[0,0,1],"cow":[1,2],"bunny":[3,1]}]},
  {"R":5,"C":5,"tapa":[[0,1],[1,1],[3,2],[4,2],[3,3],[0,0],[1,0],[1,4]],"zana":null,"ks":{"cow":[1.56,9.57],"meer":[3.73,8.63]},"gira":true,"sombra":{"c":1,"n":3},"sol":[{"meer":[2,0],"cow":[0,2,1]},{"meer":[2,4],"cow":[0,2,1]},{"meer":[3,0],"cow":[0,2,1]}]},
  {"R":5,"C":5,"tapa":[[0,1],[2,2],[3,3],[0,2],[0,0]],"zana":null,"ks":{"cow":[2.69,10.08],"huronR":[3.4,8.04],"bunny":[1.11,10.45]},"gira":true,"sol":[{"huronR":[0,4,1],"cow":[3,0],"bunny":[1,0]},{"huronR":[0,4,1],"cow":[3,0],"bunny":[1,0,1]},{"huronR":[0,4,1],"cow":[3,0],"bunny":[1,1,1]}]},
  {"R":5,"C":5,"tapa":[[4,2],[2,4],[3,4],[3,3],[4,1],[0,4],[0,3],[2,3]],"zana":null,"ks":{"cow":[2.7,8.8],"meer":[0.62,9.18]},"gira":true,"sombra":{"c":0,"n":3},"sol":[{"meer":[1,3,1],"cow":[0,0]},{"meer":[4,3,1],"cow":[0,0]},{"meer":[1,3,1],"cow":[1,0]}]},
  {"R":5,"C":5,"tapa":[[2,3],[2,2],[4,1],[2,4],[3,3]],"zana":null,"ks":{"cow":[2.63,10.05],"huronR":[3.05,8.02],"bunny":[1.07,10.38]},"gira":true,"sol":[{"huronR":[0,0,1],"cow":[0,1],"bunny":[2,1]},{"huronR":[0,0,1],"cow":[0,1],"bunny":[3,2]},{"huronR":[0,0,1],"cow":[0,2],"bunny":[2,1]}]},
  {"R":5,"C":5,"tapa":[[3,3],[4,0],[4,3],[0,1],[0,3],[1,0],[4,4],[2,3]],"zana":null,"ks":{"cow":[1.65,10.37],"meer":[3.67,8.69]},"gira":true,"sombra":{"c":1,"n":3},"sol":[{"meer":[2,0],"cow":[1,1,3]},{"meer":[0,4],"cow":[1,1,1]},{"meer":[1,4],"cow":[1,1,1]}]},
  {"R":5,"C":5,"tapa":[[1,4],[3,4],[3,3],[4,1],[2,4]],"zana":null,"ks":{"cow":[2.7,9.68],"huronR":[3.1,8.05],"bunny":[1.07,9.99]},"gira":true,"sol":[{"huronR":[0,0,1],"cow":[0,1],"bunny":[2,1]},{"huronR":[0,0,1],"cow":[0,1],"bunny":[3,2]},{"huronR":[0,0,1],"cow":[1,1],"bunny":[3,2]}]},
  {"R":5,"C":5,"tapa":[[3,0],[4,1],[4,4],[0,2],[1,1],[2,2],[1,0],[0,0]],"zana":null,"ks":{"cow":[1.63,9.74],"meer":[3.74,8.75]},"gira":true,"sombra":{"c":2,"n":3},"sol":[{"meer":[2,1],"cow":[0,3,3]},{"meer":[2,1],"cow":[0,3,1]},{"meer":[2,1],"cow":[1,3,1]}]},
  {"R":5,"C":5,"tapa":[[0,1],[1,3],[1,0],[2,0],[4,3]],"zana":null,"ks":{"cow":[2.66,9.7],"huronR":[2.78,8.11],"bunny":[1.11,10.43]},"gira":true,"sol":[{"huronR":[0,4,3],"cow":[3,0],"bunny":[1,1]},{"huronR":[0,4,1],"cow":[2,1],"bunny":[3,0]},{"huronR":[0,4,1],"cow":[3,0],"bunny":[1,1]}]},
  {"R":5,"C":5,"tapa":[[1,4],[3,1],[1,1],[0,3],[4,0]],"zana":null,"ks":{"cow":[2.28,8.53],"fox":[2.58,10.26],"bunny":[1.07,10.47],"meer":[5.35,8.76]},"gira":true,"sombra":{"c":2,"n":2},"sol":[{"meer":[2,4],"cow":[2,2,3],"fox":[0,0,2],"bunny":[1,0]},{"meer":[2,4],"cow":[2,2,1],"fox":[0,0,1],"bunny":[0,2]},{"meer":[3,4],"cow":[2,2,1],"fox":[0,0,1],"bunny":[0,2]}]},
  {"R":5,"C":5,"tapa":[[3,3],[4,4],[1,3],[0,4],[4,2]],"zana":null,"ks":{"cow":[2.32,10.48],"fox":[3.18,8.53],"bunny":[1.23,8.57],"meer":[5.28,8.67]},"gira":true,"sombra":{"c":0,"n":2},"sol":[{"meer":[2,4],"cow":[2,0,3],"fox":[0,0],"bunny":[2,2,1]},{"meer":[2,2],"cow":[0,0],"fox":[2,0,1],"bunny":[2,3,2]},{"meer":[2,2],"cow":[0,0],"fox":[2,0,1],"bunny":[1,3,3]}]},
  {"R":5,"C":5,"tapa":[[3,3],[4,4],[2,3],[4,0],[1,2]],"zana":null,"ks":{"cow":[1.96,8.83],"fox":[1.6,10.4],"bunny":[4.51,8.54],"meer":[3.88,10.46]},"gira":true,"sombra":{"c":1,"n":2},"sol":[{"meer":[2,0],"cow":[2,1,3],"fox":[0,2,2],"bunny":[0,0]},{"meer":[2,4],"cow":[2,1,1],"fox":[0,0,1],"bunny":[0,3]},{"meer":[0,4],"cow":[2,1,1],"fox":[0,1,2],"bunny":[0,0]}]},
  {"R":5,"C":5,"tapa":[[2,1],[0,1],[2,4],[3,3],[1,4]],"zana":null,"ks":{"cow":[2.33,8.59],"fox":[1.64,10.45],"bunny":[3.46,10.49],"meer":[4.63,8.58]},"gira":true,"sombra":{"c":2,"n":2},"sol":[{"meer":[3,4],"cow":[0,2,1],"fox":[3,0],"bunny":[0,0]},{"meer":[2,0],"cow":[0,2,1],"fox":[3,1],"bunny":[0,0]},{"meer":[3,0],"cow":[0,2,1],"fox":[3,1],"bunny":[0,0]}]},
  {"R":5,"C":5,"tapa":[[3,3],[1,4],[4,2],[1,1],[0,1]],"zana":null,"ks":{"cow":[1.79,8.74],"fox":[1.62,10.42],"bunny":[4.76,8.55],"meer":[3.51,10.44]},"gira":true,"sombra":{"c":0,"n":2},"sol":[{"meer":[0,2],"cow":[2,0],"fox":[0,3,1],"bunny":[3,3,3]},{"meer":[0,2],"cow":[2,0],"fox":[2,3,3],"bunny":[0,3,1]},{"meer":[1,3],"cow":[2,0],"fox":[2,3,3],"bunny":[0,2,1]}]},
  {"R":5,"C":5,"tapa":[[2,0],[0,4],[0,1],[1,3],[4,2],[2,4]],"zana":null,"ks":{"cow":[1.7,10.46],"bunny":[2.44,8.62],"sqA":[4.32,8.56],"sq1":[5.36,8.05],"sq2":[3.36,8.42]},"gira":true,"sol":[{"sqA":[0,0],"sq1":[0,2],"sq2":[0,3],"cow":[2,1],"bunny":[3,0]},{"sqA":[0,0],"sq1":[0,2],"sq2":[1,2],"cow":[2,1],"bunny":[3,0]},{"sqA":[0,0],"sq1":[0,3],"sq2":[0,2],"cow":[2,1],"bunny":[3,0]}]},
  {"R":5,"C":5,"tapa":[[2,0],[0,4],[4,2],[2,2],[1,1]],"zana":null,"ks":{"cow":[2.69,8.57],"fox":[1.62,10.35],"bunny":[3.78,10.45],"meer":[5.34,8.6]},"gira":true,"sombra":{"c":3,"n":2},"sol":[{"meer":[2,1],"cow":[1,3,1],"fox":[0,0,2],"bunny":[3,0]},{"meer":[3,0],"cow":[1,3,1],"fox":[0,0,2],"bunny":[2,1]},{"meer":[0,0,1],"cow":[2,3,1],"fox":[0,2],"bunny":[2,1]}]},
  {"R":5,"C":5,"tapa":[[3,0],[1,3],[3,2],[4,3],[0,3]],"zana":null,"ks":{"cow":[2.37,10.39],"fox":[1.57,8.56],"bunny":[4.08,8.61],"meer":[5.22,8.53]},"gira":true,"sombra":{"c":1,"n":2},"sol":[{"meer":[0,0],"cow":[0,1,1],"fox":[0,3,3],"bunny":[3,1]},{"meer":[1,0],"cow":[0,1,1],"fox":[0,3,3],"bunny":[3,1]},{"meer":[3,4],"cow":[0,1,1],"fox":[0,3,3],"bunny":[3,1]}]},
  {"R":5,"C":5,"tapa":[[1,1],[3,1],[4,3],[0,1],[4,1]],"zana":null,"ks":{"cow":[2.16,8.55],"fox":[1.88,10.35],"bunny":[4.84,8.73],"meer":[3.61,10.44]},"gira":true,"sombra":{"c":3,"n":2},"sol":[{"meer":[2,2],"cow":[0,2],"fox":[2,0,1],"bunny":[2,3]},{"meer":[0,2],"cow":[2,2],"fox":[2,0,1],"bunny":[0,3]},{"meer":[0,2],"cow":[0,3,1],"fox":[2,2],"bunny":[1,0]}]},
  {"R":5,"C":5,"tapa":[[3,3],[1,4],[2,1],[0,1],[3,1]],"zana":null,"ks":{"cow":[2.07,10.48],"fox":[3.69,8.58],"bunny":[1.35,8.57],"meer":[5.24,8.63]},"gira":true,"sombra":{"c":2,"n":2},"sol":[{"meer":[2,4],"cow":[0,2,1],"fox":[3,0],"bunny":[0,0]},{"meer":[3,4],"cow":[0,2,1],"fox":[3,0],"bunny":[0,0]},{"meer":[2,0],"cow":[0,2,1],"fox":[3,2],"bunny":[0,0]}]},
].map(l => ({ ...l, tema: 'huerto', gira: true })));

;
// Fans of Squish · DATOS · RETO DEL HUERTO, escalón 2 de 4 (tarea 1068): puzles sueltos para sus rondas. Mismos campos que puzles-huerto-*.js. Los hizo el
// buscador de niveles (archivos del proyecto de Pepins, puzle-animales/huerto/banco-reto/), que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.RETO_HUERTO[1] = SQ.congela([
  {"R":5,"C":5,"tapa":[[4,2],[0,4],[3,0],[3,4],[0,1],[2,0]],"zana":null,"ks":{"cow":[2.59,10.49],"perro1":[3.93,8.63],"perro2":[1.12,8.56],"meer":[2.85,8.6]},"gira":true,"sombra":{"c":2,"n":3},"agujeros":[[4,0],[3,2],[2,3]],"sol":[{"cow":[1,1],"meer":[0,0],"perro1":[3,0],"perro2":[3,2,3]},{"cow":[1,1],"meer":[0,0],"perro1":[3,2,3],"perro2":[3,0]},{"cow":[1,2],"meer":[0,0],"perro1":[3,0],"perro2":[3,2,3]}]},
  {"R":6,"C":5,"tapa":[[0,0],[3,3],[1,0],[2,1],[4,3],[1,3],[2,4],[3,4],[0,1],[4,1]],"zana":null,"ks":{"huronR":[2.51,9.49],"fox":[2.75,11.35],"bunny":[0.84,11.32],"sq1":[5.64,9.51],"sq2":[3.84,10.91]},"gira":true,"brotes":[[5,2]],"agujeros":[[3,0],[3,2]],"sol":[{"huronR":[0,2,3],"bunny":[4,3,3],"fox":[4,0],"sq1":[3,0],"sq2":[2,0]},{"huronR":[0,2,1],"bunny":[4,3,3],"fox":[4,0],"sq1":[2,0],"sq2":[3,0]},{"huronR":[0,2,1],"bunny":[4,3,3],"fox":[4,0],"sq1":[3,0],"sq2":[2,0]}]},
  {"R":5,"C":5,"tapa":[[4,0],[0,2],[3,1],[3,0],[2,3],[0,3],[3,4]],"zana":null,"ks":{"zorroB":[2.32,9.06],"fox":[1.62,10.05],"bunny":[4.4,8.54]},"gira":true,"sol":[{"zorroB":[1,1],"fox":[3,2],"bunny":[0,0,1]},{"zorroB":[1,1],"fox":[3,2],"bunny":[1,3,2]},{"zorroB":[1,1],"fox":[3,2],"bunny":[0,3,3]}]},
  {"R":5,"C":5,"tapa":[[3,1],[2,1],[4,3],[2,0],[0,2],[3,4],[4,0],[4,4],[4,2],[2,2]],"zana":null,"ks":{"fox":[2.25,10.48],"bunny":[3.16,8.96]},"gira":true,"brotes":[[1,2]],"sol":[{"bunny":[0,3],"fox":[0,0]},{"bunny":[1,3],"fox":[0,0]},{"bunny":[0,3,1],"fox":[0,0]}]},
  {"R":6,"C":5,"tapa":[[0,4],[0,0],[5,4],[3,4],[3,3],[0,3],[5,0],[2,3],[0,2]],"zana":null,"ks":{"cow":[1.54,11.53],"coon":[3.27,10.64],"perro1":[4.64,9.71],"perro2":[0.98,9.83]},"gira":true,"barro":[[5,1],[4,1],[4,0]],"agujeros":[[1,1],[1,3],[2,0]],"sol":[{"coon":[4,1,3],"cow":[2,0],"perro1":[1,3,3],"perro2":[0,0]},{"coon":[4,1,1],"cow":[2,0],"perro1":[0,0],"perro2":[1,3,3]},{"coon":[4,1,1],"cow":[2,0],"perro1":[1,3,3],"perro2":[0,0]}]},
  {"R":5,"C":5,"tapa":[[1,2],[0,1],[3,1],[4,1],[0,0],[4,0]],"zana":null,"ks":{"cow":[2.54,10.44],"perro1":[2.55,8.54],"perro2":[4.71,8.76],"meer":[0.64,8.56]},"gira":true,"sombra":{"c":2,"n":3},"agujeros":[[2,2],[3,4],[4,2]],"sol":[{"cow":[3,2],"meer":[1,0],"perro1":[1,2],"perro2":[0,3,3]},{"cow":[3,2],"meer":[1,0],"perro1":[1,3],"perro2":[1,1,1]},{"cow":[3,2],"meer":[1,0],"perro1":[1,1,1],"perro2":[1,3]}]},
  {"R":6,"C":5,"tapa":[[2,4],[2,1],[0,2],[1,2],[4,4],[5,0],[2,2],[3,2],[3,3],[1,4]],"zana":null,"ks":{"huronR":[3.45,9.19],"fox":[2.96,11.33],"bunny":[0.95,11.09],"sq1":[0.38,9.36],"sq2":[3.53,10.82]},"gira":true,"brotes":[[5,3],[4,0]],"agujeros":[[5,2],[1,0]],"sol":[{"huronR":[0,0,3],"bunny":[4,1],"fox":[0,3,1],"sq1":[4,3],"sq2":[5,3]},{"huronR":[0,0,1],"bunny":[3,1],"fox":[0,3,1],"sq1":[5,1],"sq2":[5,2]},{"huronR":[0,0,1],"bunny":[3,1],"fox":[0,3,1],"sq1":[5,2],"sq2":[5,1]}]},
  {"R":5,"C":5,"tapa":[[2,4],[1,3],[0,0],[4,1],[4,3],[2,0],[3,1]],"zana":null,"ks":{"zorroB":[3.2,8.99],"fox":[1.77,10.49],"bunny":[1.29,8.55]},"gira":true,"sol":[{"zorroB":[1,1],"fox":[0,2,2],"bunny":[2,3]},{"zorroB":[2,2],"fox":[0,2,2],"bunny":[0,1]},{"zorroB":[1,1],"fox":[0,2,2],"bunny":[3,2,1]}]},
  {"R":5,"C":5,"tapa":[[1,4],[1,3],[2,4],[0,4],[3,0],[0,2],[0,0],[1,0],[0,1],[2,1]],"zana":null,"ks":{"fox":[1.97,10.37],"bunny":[2.76,9.05]},"gira":true,"brotes":[[3,2]],"sol":[{"bunny":[1,2],"fox":[3,2]},{"bunny":[2,3],"fox":[3,2]},{"bunny":[1,1,2],"fox":[3,2]}]},
  {"R":6,"C":5,"tapa":[[0,4],[3,0],[3,2],[3,1],[2,4],[1,3],[0,3],[2,2],[1,4]],"zana":null,"ks":{"cow":[1.43,11.53],"coon":[3.27,10.51],"perro1":[0.88,9.8],"perro2":[5.17,9.78]},"gira":true,"barro":[[5,4],[5,3]],"agujeros":[[4,4],[1,1],[5,2]],"sol":[{"coon":[3,3],"cow":[0,0],"perro1":[4,1],"perro2":[4,0,2]},{"coon":[3,3],"cow":[0,0],"perro1":[4,0,2],"perro2":[4,1]},{"coon":[3,3],"cow":[4,0],"perro1":[0,1],"perro2":[1,0,1]}]},
  {"R":5,"C":5,"tapa":[[4,1],[3,0],[2,4]],"zana":[3,3],"ks":{"cow":[1.67,8.53],"fox":[3.12,10.46],"conejoN":[3.71,9.79],"meer":[4.81,8.52],"vaca":[0.87,10.47]},"gira":true,"sombra":{"c":2,"n":3,"mueve":1},"sol":[{"conejoN":[0,0],"cow":[0,1],"meer":[2,1],"vaca":[0,4],"fox":[3,2]},{"conejoN":[0,0],"cow":[0,2],"meer":[0,1],"vaca":[2,1],"fox":[3,2]},{"conejoN":[0,0],"cow":[0,2],"meer":[2,1],"vaca":[0,1],"fox":[3,2]}]},
  {"R":5,"C":5,"tapa":[[0,1],[3,0],[2,0],[2,4],[0,2],[1,3],[0,3],[0,4],[4,0]],"zana":null,"ks":{"coon":[3.15,9.24],"fox":[1.57,9.9]},"gira":true,"barro":[[3,2],[2,1],[2,2]],"sol":[{"coon":[2,1],"fox":[0,0]},{"coon":[2,2],"fox":[0,0]},{"coon":[2,1,1],"fox":[0,0]}]},
  {"R":5,"C":5,"tapa":[[3,1],[3,2],[0,0],[1,3],[4,3]],"zana":null,"ks":{"cow":[2,8.54],"fox":[1.56,10.18],"castorV":[4.57,8.78],"bunny":[3.08,10.27]},"gira":true,"sol":[{"castorV":[2,3,1],"cow":[1,0],"fox":[3,0],"bunny":[0,3,2]},{"castorV":[2,3,2],"cow":[1,0],"fox":[3,0],"bunny":[0,3,2]},{"castorV":[1,3,3],"cow":[1,0],"fox":[3,0],"bunny":[3,3,2]}]},
  {"R":5,"C":5,"tapa":[[0,4],[4,0],[3,4],[4,1],[3,0],[4,4],[0,3]],"zana":null,"ks":{"cow":[1.97,8.58],"fox":[2.42,10.5],"bunny":[4.62,8.69]},"gira":true,"brotes":[[2,2],[2,4]],"tirones":1,"sol":[{"bunny":[3,2],"cow":[1,1],"fox":[0,0,1]},{"bunny":[2,1],"cow":[1,2],"fox":[0,0,1]},{"bunny":[3,2],"cow":[1,2],"fox":[0,0,1]}]},
  {"R":6,"C":5,"tapa":[[3,4],[2,1],[0,1],[5,3],[2,3],[2,2],[2,4],[2,0],[0,4]],"zana":null,"ks":{"coon":[2.73,11],"fox":[1.4,11.49],"bunny":[3.58,9.7],"sqA":[0.9,9.84],"beaver":[4.51,9.3]},"gira":true,"brotes":[[1,2]],"barro":[[4,0],[5,0]],"sol":[{"sqA":[4,4],"coon":[3,0],"bunny":[0,3],"fox":[0,0],"beaver":[3,2]},{"sqA":[4,4],"coon":[3,0],"bunny":[0,2,2],"fox":[0,0],"beaver":[3,2]},{"sqA":[3,2,1],"coon":[3,0],"bunny":[0,3],"fox":[0,0],"beaver":[4,4,1]}]},
  {"R":5,"C":5,"tapa":[[1,0],[1,4],[1,1]],"zana":[2,3],"ks":{"cow":[1.7,8.58],"fox":[2.82,10.24],"conejoN":[3.75,9.16],"meer":[4.91,8.82],"vaca":[0.71,10.49]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"sol":[{"conejoN":[2,0],"cow":[3,1],"meer":[2,4],"vaca":[2,1,1],"fox":[0,0,2]},{"conejoN":[2,0],"cow":[3,1],"meer":[3,4],"vaca":[2,1,1],"fox":[0,0,2]},{"conejoN":[0,0,1],"cow":[3,1],"meer":[2,4],"vaca":[1,2],"fox":[2,0,1]}]},
  {"R":5,"C":5,"tapa":[[4,3],[2,0],[0,4],[3,2],[4,4],[1,4],[0,0],[2,4],[2,1]],"zana":null,"ks":{"coon":[3.16,9.09],"fox":[1.59,9.78]},"gira":true,"barro":[[2,2],[1,2],[1,3]],"sol":[{"coon":[0,1],"fox":[3,0]},{"coon":[0,2],"fox":[3,0]},{"coon":[1,2],"fox":[3,0]}]},
  {"R":5,"C":5,"tapa":[[0,2],[3,0],[1,3],[2,3],[0,3]],"zana":null,"ks":{"cow":[1.85,8.55],"fox":[3.45,10.4],"castorV":[4.75,8.53],"bunny":[1.13,10.49]},"gira":true,"sol":[{"castorV":[3,0,3],"cow":[1,0],"fox":[3,2],"bunny":[2,3,3]},{"castorV":[1,1],"cow":[3,2],"fox":[0,0,1],"bunny":[3,0,3]},{"castorV":[3,0,3],"cow":[3,2],"fox":[0,0,1],"bunny":[1,1]}]},
  {"R":5,"C":5,"tapa":[[2,4],[2,1],[4,4],[0,2],[1,4],[0,3],[3,4]],"zana":null,"ks":{"cow":[2.23,8.55],"fox":[1.63,10.47],"bunny":[4.83,8.61]},"gira":true,"brotes":[[1,2],[3,2]],"tirones":1,"sol":[{"bunny":[0,0],"cow":[1,2,3],"fox":[3,0]},{"bunny":[2,2,2],"cow":[3,0],"fox":[0,0]},{"bunny":[1,2,3],"cow":[3,0],"fox":[0,0]}]},
  {"R":6,"C":5,"tapa":[[4,3],[1,3],[2,0],[2,4],[1,0],[5,0],[5,1],[3,2],[3,1]],"zana":null,"ks":{"coon":[2.55,10.84],"fox":[1.35,11.45],"bunny":[3.67,9.71],"sqA":[0.87,9.89],"beaver":[4.95,9.42]},"gira":true,"brotes":[[4,2]],"barro":[[0,1],[0,2],[0,0]],"sol":[{"sqA":[0,4],"coon":[0,1],"bunny":[3,0],"fox":[4,2],"beaver":[3,3]},{"sqA":[0,3,1],"coon":[0,1],"bunny":[3,0],"fox":[4,2],"beaver":[3,3]},{"sqA":[3,3,1],"coon":[0,1],"bunny":[3,0],"fox":[4,2],"beaver":[0,3]}]},
  {"R":5,"C":5,"tapa":[[0,2],[0,0],[4,1],[3,1],[1,4],[4,0],[1,1],[1,0],[2,4],[1,3]],"zana":null,"ks":{"fox":[2.35,9.8],"bunny":[2.96,8.58]},"gira":true,"brotes":[[3,2]],"sol":[{"bunny":[1,2],"fox":[3,2]},{"bunny":[2,3],"fox":[3,2]},{"bunny":[2,2,2],"fox":[3,2]}]},
  {"R":6,"C":5,"tapa":[[1,4],[0,0],[2,4],[4,0],[4,1],[1,0],[3,3],[5,1],[5,0]],"zana":null,"ks":{"cow":[1.36,11.52],"coon":[3.35,10.47],"perro1":[0.94,9.85],"perro2":[4.49,9.7]},"gira":true,"barro":[[2,2],[1,2]],"agujeros":[[4,3],[1,1],[3,2]],"sol":[{"coon":[2,1,3],"cow":[4,2],"perro1":[0,2,3],"perro2":[1,0]},{"coon":[2,1,1],"cow":[4,2],"perro1":[1,0],"perro2":[0,3,2]},{"coon":[2,1,1],"cow":[4,2],"perro1":[1,0],"perro2":[0,2,3]}]},
  {"R":5,"C":5,"tapa":[[2,2],[1,1],[4,4],[0,0],[2,0],[2,4]],"zana":null,"ks":{"cow":[2.04,8.56],"perro1":[2.84,10.47],"perro2":[1.14,10.34],"meer":[4.27,8.62]},"gira":true,"sombra":{"c":1,"n":3},"agujeros":[[3,0],[0,4],[4,1]],"sol":[{"cow":[3,1],"meer":[3,0],"perro1":[0,3],"perro2":[0,2,2]},{"cow":[3,1],"meer":[3,0],"perro1":[0,3],"perro2":[0,1,3]},{"cow":[3,1],"meer":[3,0],"perro1":[0,2,2],"perro2":[0,3]}]},
  {"R":6,"C":5,"tapa":[[3,0],[0,3],[2,4],[1,3],[0,0],[4,4],[2,0],[1,2],[1,4],[4,0]],"zana":null,"ks":{"huronR":[2.34,9.32],"fox":[1.55,11.43],"bunny":[3.6,11.32],"sq1":[2.1,10.87],"sq2":[5.38,9.63]},"gira":true,"brotes":[[4,2],[5,3],[3,1]],"agujeros":[[4,3],[5,1]],"sol":[{"huronR":[0,1,1],"bunny":[3,2,2],"fox":[4,2],"sq1":[5,0],"sq2":[5,1]},{"huronR":[0,1,1],"bunny":[3,2,2],"fox":[4,2],"sq1":[5,1],"sq2":[5,0]},{"huronR":[1,1,1],"bunny":[3,2,2],"fox":[4,2],"sq1":[0,1],"sq2":[0,2]}]},
  {"R":5,"C":5,"tapa":[[4,1],[2,0],[4,2],[1,0],[4,3],[3,3],[4,4]],"zana":null,"ks":{"zorroB":[2.48,8.7],"fox":[1.67,9.84],"bunny":[4.69,8.53]},"gira":true,"sol":[{"zorroB":[1,1],"fox":[0,2,2],"bunny":[1,3]},{"zorroB":[1,2],"fox":[0,2,2],"bunny":[2,1]},{"zorroB":[2,1],"fox":[0,3,1],"bunny":[0,1]}]},
  {"R":5,"C":5,"tapa":[[3,4],[3,2],[4,2],[4,0],[3,0],[4,3],[0,4],[2,0],[2,1],[0,1]],"zana":null,"ks":{"fox":[2.16,9.91],"bunny":[2.99,8.65]},"gira":true,"brotes":[[1,2]],"sol":[{"bunny":[0,3],"fox":[0,0]},{"bunny":[1,3],"fox":[0,0]},{"bunny":[1,3,1],"fox":[0,0]}]},
  {"R":6,"C":5,"tapa":[[1,4],[1,0],[0,4],[0,0],[1,3],[3,3],[0,2],[0,3],[3,4]],"zana":null,"ks":{"cow":[2.51,9.71],"coon":[0.92,10.92],"perro1":[3.4,11.26],"perro2":[5.21,9.72]},"gira":true,"barro":[[3,0],[5,1],[2,0]],"agujeros":[[4,2],[3,1],[0,1]],"sol":[{"coon":[3,0],"cow":[4,2],"perro1":[2,1],"perro2":[0,1,1]},{"coon":[3,0],"cow":[4,2],"perro1":[0,1,1],"perro2":[2,1]},{"coon":[3,0,2],"cow":[4,2],"perro1":[2,1],"perro2":[0,1,1]}]},
  {"R":5,"C":5,"tapa":[[1,3],[3,0],[4,1],[4,0],[4,2],[1,4]],"zana":null,"ks":{"cow":[2.65,10.4],"perro1":[2.93,8.53],"perro2":[4.91,8.59],"meer":[0.69,9.75]},"gira":true,"sombra":{"c":1,"n":3},"agujeros":[[0,2],[3,4],[1,1]],"sol":[{"cow":[2,1],"meer":[2,4],"perro1":[0,0],"perro2":[0,2,2]},{"cow":[2,1],"meer":[2,4],"perro1":[0,1],"perro2":[0,0,2]},{"cow":[2,1],"meer":[2,4],"perro1":[0,0,2],"perro2":[0,1]}]},
  {"R":6,"C":5,"tapa":[[0,4],[1,3],[0,3],[2,0],[4,0],[2,3],[3,3],[3,0],[0,1],[1,0]],"zana":null,"ks":{"huronR":[3.69,9.33],"fox":[2.87,11.39],"bunny":[0.96,9.81],"sq1":[0.34,11.93],"sq2":[3.73,10.84]},"gira":true,"brotes":[[3,1],[5,3],[4,4]],"agujeros":[[4,2],[0,2]],"sol":[{"huronR":[1,1,3],"bunny":[3,2],"fox":[3,3,3],"sq1":[0,2],"sq2":[1,2]},{"huronR":[1,1,1],"bunny":[3,2],"fox":[3,3,3],"sq1":[0,2],"sq2":[1,2]},{"huronR":[1,1,1],"bunny":[3,2],"fox":[3,3,3],"sq1":[1,2],"sq2":[0,2]}]},
  {"R":5,"C":5,"tapa":[[1,3],[0,1],[4,3],[4,2],[4,1],[2,0],[2,3]],"zana":null,"ks":{"zorroB":[1.81,8.75],"fox":[1.6,10.46],"bunny":[3.9,8.62]},"gira":true,"sol":[{"zorroB":[2,1],"fox":[0,0],"bunny":[0,3,2]},{"zorroB":[2,1],"fox":[0,0],"bunny":[3,3,2]},{"zorroB":[2,1],"fox":[0,0],"bunny":[2,3,3]}]},
  {"R":5,"C":5,"tapa":[[2,2],[4,3],[4,0],[2,4],[4,2],[0,4],[0,0]],"zana":null,"ks":{"cow":[2.49,8.77],"fox":[1.56,9.95],"bunny":[4.86,8.63]},"gira":true,"brotes":[[1,1],[3,2]],"tirones":1,"sol":[{"bunny":[1,0],"cow":[0,1],"fox":[3,2,2]},{"bunny":[2,0],"cow":[0,1],"fox":[3,2,2]},{"bunny":[2,0,1],"cow":[0,1],"fox":[3,2,2]}]},
  {"R":6,"C":5,"tapa":[[4,3],[4,2],[1,3],[3,0],[3,2],[4,1],[2,4],[3,1],[5,4]],"zana":null,"ks":{"coon":[3.09,10.86],"fox":[1.32,11.37],"bunny":[1.81,9.73],"sqA":[3.48,9.75],"beaver":[5.13,9.39]},"gira":true,"brotes":[[1,1],[2,2]],"barro":[[0,1],[0,2],[0,3]],"sol":[{"sqA":[0,4],"coon":[0,1],"bunny":[1,0],"fox":[4,0],"beaver":[3,3]},{"sqA":[0,4],"coon":[0,1],"bunny":[1,0],"fox":[4,0],"beaver":[3,4,1]},{"sqA":[3,4],"coon":[0,1],"bunny":[1,0],"fox":[4,0],"beaver":[0,4,1]}]},
  {"R":5,"C":5,"tapa":[[4,0],[1,3],[3,3]],"zana":[0,2],"ks":{"cow":[1.81,8.6],"fox":[2.95,10.46],"conejoN":[3.56,9.08],"meer":[5.04,8.62],"vaca":[0.58,10.15]},"gira":true,"sombra":{"c":4,"n":3,"mueve":1},"sol":[{"conejoN":[0,4],"cow":[2,0],"meer":[4,2,1],"vaca":[3,4],"fox":[0,0]},{"conejoN":[0,4],"cow":[0,0,1],"meer":[1,2],"vaca":[3,1],"fox":[3,2]},{"conejoN":[1,4],"cow":[0,0,1],"meer":[1,2],"vaca":[3,1],"fox":[3,2]}]},
  {"R":5,"C":5,"tapa":[[4,4],[3,1],[3,2],[3,4],[2,4],[3,3],[1,4],[0,3],[0,0]],"zana":null,"ks":{"coon":[3.16,9.53],"fox":[1.58,10.33]},"gira":true,"barro":[[1,1],[2,1],[2,0]],"sol":[{"coon":[0,1],"fox":[3,0]},{"coon":[0,0,1],"fox":[3,0]},{"coon":[1,0,1],"fox":[3,0]}]},
  {"R":5,"C":5,"tapa":[[0,0],[1,0],[3,0],[1,2],[0,2]],"zana":null,"ks":{"cow":[1.6,8.54],"fox":[1.76,10.48],"castorV":[4.37,8.55],"bunny":[3.36,9.61]},"gira":true,"sol":[{"castorV":[1,1],"cow":[0,3,1],"fox":[3,2],"bunny":[3,0,3]},{"castorV":[3,0,3],"cow":[0,3,1],"fox":[3,2],"bunny":[1,1]},{"castorV":[1,1],"cow":[1,3,1],"fox":[3,2],"bunny":[3,0,3]}]},
  {"R":5,"C":5,"tapa":[[4,0],[4,3],[0,0],[4,4],[3,4],[0,1],[4,1]],"zana":null,"ks":{"cow":[2.19,8.8],"fox":[1.56,10.46],"bunny":[4.86,8.61]},"gira":true,"brotes":[[0,3],[2,1],[1,2]],"tirones":1,"sol":[{"bunny":[1,3],"cow":[1,0],"fox":[0,2,2]},{"bunny":[1,3],"cow":[2,0],"fox":[0,2,2]},{"bunny":[0,1,3],"cow":[2,0],"fox":[0,3,1]}]},
  {"R":6,"C":5,"tapa":[[2,4],[3,3],[0,4],[0,3],[5,4],[4,3],[0,2],[2,0],[1,0]],"zana":null,"ks":{"coon":[3.4,10.25],"fox":[2.97,11.47],"bunny":[0.8,11.07],"sqA":[1.46,9.71],"beaver":[5.08,9.53]},"gira":true,"brotes":[[2,1],[3,2]],"barro":[[3,1],[4,1],[3,0]],"sol":[{"sqA":[3,4],"coon":[2,1],"bunny":[1,2],"fox":[4,0],"beaver":[0,0]},{"sqA":[3,4],"coon":[2,1],"bunny":[1,2,1],"fox":[4,0],"beaver":[0,0]},{"sqA":[3,4],"coon":[2,1],"bunny":[1,2,3],"fox":[4,0],"beaver":[0,0]}]},
  {"R":5,"C":5,"tapa":[[3,4],[4,2],[2,3]],"zana":[0,4],"ks":{"cow":[2.33,10.48],"fox":[2.68,8.58],"conejoN":[0.64,9.71],"meer":[3.75,8.68],"vaca":[4.8,8.58]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"sol":[{"conejoN":[0,0],"cow":[0,1],"meer":[3,0],"vaca":[1,4],"fox":[2,1]},{"conejoN":[0,0],"cow":[0,1],"meer":[3,0],"vaca":[1,4],"fox":[2,1,1]},{"conejoN":[0,0],"cow":[0,1],"meer":[3,0],"vaca":[1,4],"fox":[3,1,2]}]},
  {"R":5,"C":5,"tapa":[[0,0],[0,1],[4,3],[4,4],[2,0],[1,2],[3,3],[1,1],[3,2]],"zana":null,"ks":{"coon":[3.13,9.11],"fox":[1.57,9.78]},"gira":true,"barro":[[1,4],[0,4]],"sol":[{"coon":[0,3],"fox":[3,0]},{"coon":[0,3],"fox":[2,0,3]},{"coon":[1,2,1],"fox":[3,0]}]},
  {"R":5,"C":5,"tapa":[[4,4],[4,2],[1,0],[4,3],[2,3]],"zana":null,"ks":{"cow":[1.83,8.52],"fox":[1.91,10.49],"castorV":[4.89,8.6],"bunny":[3.11,10.42]},"gira":true,"sol":[{"castorV":[2,2],"cow":[0,2],"fox":[2,0,1],"bunny":[0,0,2]},{"castorV":[0,0,2],"cow":[0,2],"fox":[2,0,1],"bunny":[2,2]},{"castorV":[0,3],"cow":[2,0],"fox":[0,0,2],"bunny":[2,3,3]}]},
].map(l => ({ ...l, tema: 'huerto', gira: true })));

;
// Fans of Squish · DATOS · RETO DEL HUERTO, escalón 3 de 4 (tarea 1068): puzles sueltos para sus rondas. Mismos campos que puzles-huerto-*.js. Los hizo el
// buscador de niveles (archivos del proyecto de Pepins, puzle-animales/huerto/banco-reto/), que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.RETO_HUERTO[2] = SQ.congela([
  {"R":5,"C":5,"tapa":[[1,1],[3,0],[1,3],[3,4],[4,2],[1,0],[1,4],[0,0]],"zana":null,"ks":{"cow":[2.67,8.58],"bunny":[1.13,10.39],"sq1":[3.63,10.84],"sq2":[4.8,8.42]},"gira":true,"oscuro":true,"sol":[{"cow":[2,1],"bunny":[0,1,2],"sq1":[0,3],"sq2":[0,4]},{"cow":[2,1],"bunny":[0,1,2],"sq1":[0,4],"sq2":[0,3]},{"cow":[2,1],"bunny":[0,2,1],"sq1":[4,0],"sq2":[4,1]}]},
  {"R":6,"C":5,"tapa":[[4,0],[5,2],[0,0],[3,2],[5,3],[3,4],[2,2]],"zana":null,"ks":{"cow":[1.86,9.69],"coon":[0.79,10.86],"perro1":[3.14,11.42],"perro2":[5.15,9.77]},"gira":true,"calabaza":[2,3],"barro":[[0,3],[0,4],[0,2]],"sol":[{"coon":[0,3],"cow":[1,0,1],"perro1":[3,2],"perro2":[4,0]},{"coon":[0,3],"cow":[1,0,1],"perro1":[4,0],"perro2":[3,2]},{"coon":[0,3],"cow":[1,0,1],"perro1":[4,0],"perro2":[3,3,1]}]},
  {"R":5,"C":5,"tapa":[[1,4],[2,0],[0,2],[0,3],[0,4],[0,1],[4,0]],"zana":null,"ks":{"mapacheD":[2.45,9.12],"fox":[1.65,10.48],"bunny":[4.85,8.6]},"gira":true,"sol":[{"mapacheD":[2,1],"fox":[0,0],"bunny":[1,3]},{"mapacheD":[2,2],"fox":[0,0],"bunny":[3,1]},{"mapacheD":[2,1],"fox":[0,0],"bunny":[2,3,2]}]},
  {"R":5,"C":5,"tapa":[[4,3],[0,2],[1,4],[3,0],[3,2],[1,2],[3,1],[4,4]],"zana":null,"ks":{"cow":[2.66,8.57],"bunny":[1.2,10.04],"sq1":[5.33,8.14],"sq2":[3.32,10.91]},"gira":true,"oscuro":true,"sol":[{"cow":[0,0,3],"bunny":[2,3],"sq1":[0,3],"sq2":[0,4]},{"cow":[0,0,1],"bunny":[1,3],"sq1":[0,3],"sq2":[0,4]},{"cow":[0,0,1],"bunny":[1,3],"sq1":[0,4],"sq2":[0,3]}]},
  {"R":6,"C":5,"tapa":[[5,3],[0,0],[2,0],[0,4],[4,0],[5,0],[2,2]],"zana":null,"ks":{"cow":[2.48,9.71],"coon":[1.07,10.9],"perro1":[5.19,9.75],"perro2":[3.3,11.31]},"gira":true,"calabaza":[2,1],"barro":[[1,3],[2,3],[1,4]],"sol":[{"coon":[1,3],"cow":[3,1],"perro1":[0,0],"perro2":[0,2,2]},{"coon":[1,3],"cow":[3,1],"perro1":[0,2,2],"perro2":[0,0]},{"coon":[0,2],"cow":[3,2],"perro1":[0,0],"perro2":[4,1,1]}]},
  {"R":5,"C":5,"tapa":[[0,2],[0,4],[4,4],[2,0],[3,1],[0,1]],"zana":null,"ks":{"mapacheD":[2.51,9.03],"fox":[2.1,10.5],"bunny":[4.14,8.56]},"gira":true,"sol":[{"mapacheD":[1,2],"fox":[0,0],"bunny":[3,0]},{"mapacheD":[1,2],"fox":[0,0],"bunny":[3,2]},{"mapacheD":[1,2],"fox":[3,0],"bunny":[0,0]}]},
  {"R":5,"C":5,"tapa":[[1,4],[3,0],[0,1],[3,1],[1,1],[2,4],[0,2],[4,3]],"zana":null,"ks":{"cow":[2.63,8.55],"bunny":[1.37,10.49],"sq1":[3.22,10.41],"sq2":[5.03,8.43]},"gira":true,"oscuro":true,"sol":[{"cow":[1,2,1],"bunny":[1,0],"sq1":[0,3],"sq2":[0,4]},{"cow":[1,2,1],"bunny":[1,0],"sq1":[0,4],"sq2":[0,3]},{"cow":[1,2,1],"bunny":[1,0],"sq1":[3,4],"sq2":[4,4]}]},
  {"R":6,"C":5,"tapa":[[5,0],[5,4],[0,4],[1,0],[2,2],[2,4],[3,4]],"zana":null,"ks":{"cow":[1.78,11.53],"coon":[3.42,10.3],"perro1":[4.69,9.73],"perro2":[1.2,9.73]},"gira":true,"calabaza":[4,2],"barro":[[3,0],[3,1],[2,1]],"sol":[{"coon":[2,0],"cow":[0,1],"perro1":[2,2],"perro2":[4,2]},{"coon":[2,0],"cow":[0,1],"perro1":[4,2],"perro2":[2,2]},{"coon":[3,0],"cow":[0,1],"perro1":[2,2],"perro2":[4,2]}]},
  {"R":5,"C":5,"tapa":[[3,3],[4,1],[3,4],[0,0],[4,0],[2,4],[0,4]],"zana":null,"ks":{"mapacheD":[2.34,9.07],"fox":[1.89,10.47],"bunny":[4.76,8.61]},"gira":true,"sol":[{"mapacheD":[0,1],"fox":[3,2],"bunny":[1,0]},{"mapacheD":[0,1],"fox":[3,2],"bunny":[2,0]},{"mapacheD":[0,1],"fox":[3,2],"bunny":[2,0,1]}]},
  {"R":5,"C":5,"tapa":[[4,3],[1,1],[3,4],[1,4],[1,3],[2,0],[2,1],[1,2]],"zana":null,"ks":{"cow":[2.58,8.76],"bunny":[1.07,10.04],"sq1":[3.28,10.99],"sq2":[5.22,8.24]},"gira":true,"oscuro":true,"sol":[{"cow":[3,0],"bunny":[0,0,1],"sq1":[0,2],"sq2":[0,3]},{"cow":[3,0],"bunny":[0,0,1],"sq1":[0,3],"sq2":[0,2]},{"cow":[3,0],"bunny":[0,0,1],"sq1":[0,3],"sq2":[0,4]}]},
  {"R":5,"C":5,"tapa":[[0,2],[3,0],[0,4],[4,0],[2,0],[2,2]],"zana":null,"ks":{"cow":[2.56,8.72],"fox":[1.66,9.91],"meer":[5.07,8.52],"vaca":[3.69,10.49]},"gira":true,"sombra":{"c":2,"n":3,"mueve":1},"oscuro":true,"sol":[{"cow":[3,1],"meer":[1,4],"fox":[0,0],"vaca":[0,3]},{"cow":[3,1],"meer":[1,4],"fox":[0,0],"vaca":[1,3]},{"cow":[3,1],"meer":[1,4],"fox":[0,0],"vaca":[3,4]}]},
  {"R":6,"C":6,"tapa":[[5,3],[0,0],[3,5],[4,0],[4,5],[5,5],[4,4],[3,3],[0,3]],"zana":[4,1],"ks":{"cow":[1.83,10.97],"huronR":[2.05,13],"castorV":[5.49,9.97],"conejoN":[3.87,10.82]},"gira":true,"calabaza":[4,3],"agujeros":[[2,1],[2,3]],"sol":[{"castorV":[2,0],"conejoN":[0,1],"cow":[1,3],"huronR":[0,2,3]},{"castorV":[2,0],"conejoN":[0,1],"cow":[1,3],"huronR":[0,2,1]},{"castorV":[2,0],"conejoN":[0,1],"cow":[1,3],"huronR":[1,2,1]}]},
  {"R":6,"C":6,"tapa":[[0,2],[3,2],[5,4],[2,0],[2,4],[0,0]],"zana":[0,3],"ks":{"cow":[2.77,11.95],"zorroB":[2.77,9.88],"fox":[1.7,12.75],"conejoN":[0,10.48],"bunny":[4.85,9.9],"sqA":[0.98,10.29]},"gira":true,"agujeros":[[1,1],[1,4],[4,0]],"sol":[{"zorroB":[1,2],"sqA":[3,5],"conejoN":[0,1],"cow":[4,1],"fox":[3,0,1],"bunny":[0,4]},{"zorroB":[1,2],"sqA":[4,5],"conejoN":[0,1],"cow":[4,1],"fox":[3,0,1],"bunny":[0,4]},{"zorroB":[1,1],"sqA":[4,5],"conejoN":[0,5],"cow":[4,1],"fox":[3,0,1],"bunny":[1,3,1]}]},
  {"R":5,"C":5,"tapa":[[0,3],[0,1],[0,4],[3,3],[2,1],[2,0]],"zana":null,"ks":{"cow":[1.78,8.57],"fox":[2.45,10.49],"meer":[4.22,8.68],"vaca":[5.33,8.56]},"gira":true,"sombra":{"c":3,"n":3,"mueve":1},"oscuro":true,"sol":[{"cow":[1,2],"meer":[0,0],"fox":[3,0],"vaca":[3,4]},{"cow":[1,2],"meer":[3,0],"fox":[3,1],"vaca":[3,4]},{"cow":[1,2],"meer":[3,0],"fox":[3,2],"vaca":[3,1]}]},
  {"R":6,"C":6,"tapa":[[5,0],[0,4],[5,5],[0,1],[5,3],[0,5],[5,1],[4,1],[1,1]],"zana":[3,3],"ks":{"cow":[4.37,10.17],"huronR":[2.15,13.2],"castorV":[1.74,10.3],"conejoN":[0.19,10.5]},"gira":true,"calabaza":[0,3],"agujeros":[[2,3],[2,5]],"sol":[{"castorV":[2,1],"conejoN":[1,5],"cow":[1,2],"huronR":[0,0,1]},{"castorV":[3,4],"conejoN":[1,5],"cow":[1,2],"huronR":[0,0,1]},{"castorV":[2,1],"conejoN":[2,5],"cow":[1,2],"huronR":[0,0,1]}]},
  {"R":6,"C":6,"tapa":[[3,4],[1,4],[0,5],[5,5],[2,1],[5,4]],"zana":[0,2],"ks":{"cow":[0.98,10.15],"zorroB":[3.23,12.74],"fox":[0.99,12.56],"conejoN":[4.2,10.4],"bunny":[3.42,10.59],"sqA":[5.22,9.96]},"gira":true,"agujeros":[[5,0],[1,1],[0,0]],"sol":[{"zorroB":[1,2],"sqA":[1,5],"conejoN":[1,0],"cow":[3,1],"fox":[4,0],"bunny":[0,0,2]},{"zorroB":[1,2],"sqA":[2,5],"conejoN":[1,0],"cow":[3,1],"fox":[4,0],"bunny":[0,0,2]},{"zorroB":[1,2],"sqA":[3,5],"conejoN":[1,0],"cow":[3,1],"fox":[4,0],"bunny":[0,0,2]}]},
  {"R":5,"C":5,"tapa":[[4,1],[2,3],[1,1],[0,0],[1,0],[3,3]],"zana":null,"ks":{"cow":[1.85,8.75],"fox":[1.66,10.38],"meer":[3.97,8.54],"vaca":[5.2,8.57]},"gira":true,"sombra":{"c":3,"n":3,"mueve":1},"oscuro":true,"sol":[{"cow":[0,2],"meer":[2,0],"fox":[3,2],"vaca":[2,1]},{"cow":[0,2],"meer":[2,0],"fox":[3,2],"vaca":[2,4]},{"cow":[0,2],"meer":[2,1],"fox":[3,2],"vaca":[2,0]}]},
  {"R":6,"C":6,"tapa":[[5,5],[1,5],[2,0],[0,4],[0,2],[4,4],[1,0],[4,5],[0,5]],"zana":[3,5],"ks":{"cow":[4.92,10.13],"huronR":[2.04,13.07],"castorV":[2.6,11.24],"conejoN":[0.17,10.69]},"gira":true,"calabaza":[1,2],"agujeros":[[3,0],[3,2]],"sol":[{"castorV":[4,2],"conejoN":[3,0],"cow":[2,2],"huronR":[0,1,1]},{"castorV":[4,2],"conejoN":[3,0],"cow":[2,2],"huronR":[1,1,1]},{"castorV":[4,2,1],"conejoN":[3,0],"cow":[2,2],"huronR":[0,1,1]}]},
  {"R":6,"C":6,"tapa":[[3,0],[0,4],[2,3],[1,3],[4,2],[0,5]],"zana":[1,4],"ks":{"cow":[2.2,10.05],"zorroB":[4.76,9.9],"fox":[2.73,12.64],"conejoN":[0.13,11.85],"bunny":[3.66,12.21],"sqA":[6.03,10.28]},"gira":true,"agujeros":[[4,5],[3,2],[2,0]],"sol":[{"zorroB":[2,1],"sqA":[0,2,1],"conejoN":[0,0],"cow":[4,3],"fox":[4,0],"bunny":[2,4]},{"zorroB":[1,1],"sqA":[4,0],"conejoN":[3,1,1],"cow":[4,3],"fox":[0,0,1],"bunny":[2,4]},{"zorroB":[2,1],"sqA":[0,2,1],"conejoN":[0,0],"cow":[4,3],"fox":[4,0],"bunny":[2,4,1]}]},
  {"R":5,"C":5,"tapa":[[2,1],[3,2],[2,3],[2,0],[3,1],[3,3]],"zana":null,"ks":{"cow":[2.55,10.47],"fox":[1.74,8.53],"meer":[3.78,8.53],"vaca":[5.13,8.53]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"oscuro":true,"sol":[{"cow":[0,0],"meer":[0,3],"fox":[3,0],"vaca":[0,4]},{"cow":[0,0],"meer":[0,3],"fox":[3,0],"vaca":[1,4]},{"cow":[0,0],"meer":[0,4],"fox":[3,0],"vaca":[0,3]}]},
  {"R":6,"C":6,"tapa":[[3,3],[5,5],[3,2],[0,4],[0,2],[3,1],[2,4],[5,1],[2,1],[0,0]],"zana":null,"ks":{"cow":[4.97,10.23],"huronR":[2.18,12.88],"zorroB":[2.34,10.05],"bunny":[1.01,11.01]},"gira":true,"agujeros":[[1,3],[4,4],[2,0]],"oscuro":true,"sol":[{"zorroB":[1,2],"huronR":[0,5,3],"cow":[4,2],"bunny":[1,0,1]},{"zorroB":[1,2],"huronR":[0,5,1],"cow":[4,2],"bunny":[1,0,1]},{"zorroB":[1,2],"huronR":[1,0,1],"cow":[4,2],"bunny":[1,4,2]}]},
  {"R":5,"C":5,"tapa":[[4,0],[1,4],[0,4],[0,3],[3,4],[0,2]],"zana":null,"ks":{"cow":[2.67,9.3],"fox":[1.61,10.37]},"gira":true,"setas":[[2,3,1,0]],"cerca":[[3,3],[4,3]],"sol":[{"cow":[2,0],"fox":[0,0]},{"cow":[3,1],"fox":[0,0]},{"cow":[1,0],"fox":[3,2]}]},
  {"R":6,"C":6,"tapa":[[2,4],[3,3],[3,2],[4,4],[2,0],[1,2],[0,3]],"zana":null,"ks":{"cow":[2.38,11.75],"huronR":[2.1,13.22],"fox":[2.88,9.9],"castorV":[5.45,9.87],"meer":[0.06,10.66],"vaca":[4.37,11.91]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"calabaza":[0,0],"oscuro":true,"sol":[{"cow":[4,1],"meer":[0,4],"vaca":[1,3],"huronR":[1,5,3],"castorV":[1,1],"fox":[3,0,1]},{"cow":[4,1],"meer":[0,4],"vaca":[1,3],"huronR":[0,5,1],"castorV":[1,1],"fox":[3,0,1]},{"cow":[4,1],"meer":[0,4],"vaca":[1,3],"huronR":[1,5,1],"castorV":[1,1],"fox":[3,0,1]}]},
  {"R":6,"C":6,"tapa":[[5,2],[5,5],[4,3],[2,0],[0,0],[3,2],[2,2],[4,1],[5,0],[1,0]],"zana":null,"ks":{"cow":[2.99,12.42],"huronR":[2.11,9.99],"zorroB":[5.48,9.89],"bunny":[0.48,12.28]},"gira":true,"agujeros":[[3,1],[1,5],[1,3]],"oscuro":true,"sol":[{"zorroB":[2,3],"huronR":[0,5,1],"cow":[0,1],"bunny":[3,0,1]},{"zorroB":[2,3],"huronR":[0,5,1],"cow":[0,1],"bunny":[2,0,3]},{"zorroB":[2,3],"huronR":[0,5,1],"cow":[0,2],"bunny":[3,0,1]}]},
  {"R":5,"C":5,"tapa":[[2,4],[4,1],[1,4],[3,1],[4,0],[0,4]],"zana":null,"ks":{"cow":[2.62,8.81],"fox":[1.57,10.35]},"gira":true,"setas":[[0,3,1,0]],"cerca":[[1,3],[2,3],[3,3]],"sol":[{"cow":[0,0],"fox":[3,2]},{"cow":[1,0],"fox":[3,2]},{"cow":[1,1],"fox":[3,2]}]},
  {"R":6,"C":6,"tapa":[[5,1],[1,3],[3,5],[4,5],[2,5],[4,0],[0,4]],"zana":null,"ks":{"cow":[1.66,9.86],"huronR":[2.22,13.15],"fox":[1.14,11.32],"castorV":[3.89,11.45],"meer":[5.51,9.92],"vaca":[4.46,10.59]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"calabaza":[0,1],"oscuro":true,"sol":[{"cow":[2,1],"meer":[0,5],"vaca":[2,0],"huronR":[1,4,1],"castorV":[4,2],"fox":[0,0]},{"cow":[2,1],"meer":[0,5],"vaca":[4,3],"huronR":[1,4,3],"castorV":[4,1,2],"fox":[0,0]},{"cow":[3,1],"meer":[1,4,1],"vaca":[5,2,1],"huronR":[2,0],"castorV":[4,4],"fox":[0,0]}]},
  {"R":6,"C":6,"tapa":[[5,2],[0,3],[0,4],[0,5],[5,1],[4,0],[3,5],[2,5],[2,2],[5,3]],"zana":null,"ks":{"cow":[4.84,9.94],"huronR":[2.22,13.03],"zorroB":[0.57,10.46],"bunny":[2.8,11.17]},"gira":true,"agujeros":[[3,4],[1,4],[2,1]],"oscuro":true,"sol":[{"zorroB":[1,3],"huronR":[0,1,1],"cow":[3,2],"bunny":[4,4,3]},{"zorroB":[3,1],"huronR":[1,4,1],"cow":[0,0],"bunny":[2,0,1]},{"zorroB":[3,1],"huronR":[1,4,1],"cow":[0,0,1],"bunny":[0,2]}]},
  {"R":5,"C":5,"tapa":[[0,3],[4,4],[0,4],[1,3],[3,4],[2,2]],"zana":null,"ks":{"cow":[2.65,8.61],"fox":[1.59,10.08]},"gira":true,"setas":[[4,3,0,-1]],"cerca":[[4,2],[4,1],[4,0]],"sol":[{"cow":[0,0],"fox":[3,0]},{"cow":[3,0],"fox":[0,0]},{"cow":[0,0],"fox":[2,0,1]}]},
  {"R":6,"C":6,"tapa":[[5,2],[4,5],[4,2],[1,2],[0,2],[1,5],[2,4]],"zana":null,"ks":{"cow":[1.86,9.94],"huronR":[2.22,13.24],"fox":[1.06,11.66],"castorV":[4.46,10.09],"meer":[5.85,10.58],"vaca":[3.24,12.27]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"calabaza":[1,1],"oscuro":true,"sol":[{"cow":[2,1],"meer":[0,4],"vaca":[0,3],"huronR":[0,0,1],"castorV":[3,4,1],"fox":[4,3]},{"cow":[2,1],"meer":[0,4],"vaca":[0,3],"huronR":[0,0,1],"castorV":[4,0,3],"fox":[4,3]},{"cow":[2,1],"meer":[0,4],"vaca":[3,4],"huronR":[0,0,1],"castorV":[4,0,3],"fox":[4,3]}]},
  {"R":6,"C":6,"tapa":[[5,1],[1,2],[0,1],[0,5],[2,0],[1,1],[5,2],[4,2],[0,4],[1,0]],"zana":null,"ks":{"cow":[5.03,10.11],"huronR":[2.29,12.18],"zorroB":[0.61,10.22],"bunny":[2.71,10.55]},"gira":true,"agujeros":[[3,5],[2,2],[4,1]],"oscuro":true,"sol":[{"zorroB":[2,1],"huronR":[1,5,3],"cow":[3,3,1],"bunny":[3,0]},{"zorroB":[2,1],"huronR":[0,3,1],"cow":[1,4,1],"bunny":[3,0]},{"zorroB":[2,1],"huronR":[0,3,1],"cow":[2,4,1],"bunny":[3,0]}]},
  {"R":5,"C":5,"tapa":[[4,4],[4,1],[4,2],[0,4],[0,2],[4,0]],"zana":null,"ks":{"cow":[2.65,8.86],"fox":[1.6,10.17]},"gira":true,"calabaza":[1,3],"sol":[{"cow":[2,0],"fox":[0,0]},{"cow":[2,1],"fox":[0,0]},{"cow":[2,2],"fox":[0,0]}]},
  {"R":6,"C":5,"tapa":[[5,2],[1,2],[1,0],[2,1],[0,1],[4,1],[5,3],[5,1]],"zana":null,"ks":{"cow":[2.41,10.24],"fox":[1.31,11.24],"bunny":[4.93,9.73],"sq1":[5.47,9.43],"sq2":[0.3,9.54]},"gira":true,"setas":[[5,0,-1,0]],"cerca":[[4,0],[3,0],[2,0]],"agujeros":[[3,2],[1,4]],"sol":[{"cow":[3,2],"bunny":[1,3],"sq1":[3,0],"sq2":[4,0],"fox":[0,2,2]},{"cow":[3,2],"bunny":[1,3],"sq1":[4,0],"sq2":[3,0],"fox":[0,2,2]},{"cow":[2,2],"bunny":[0,3],"sq1":[3,0],"sq2":[4,0],"fox":[4,2,2]}]},
  {"R":6,"C":6,"tapa":[[5,2],[0,2],[4,2],[0,5],[1,5],[3,5],[0,1]],"zana":null,"ks":{"cow":[1.44,12.61],"coon":[2.94,10.74],"fox":[1.01,9.86],"bunny":[4.79,10.11],"perro1":[3.88,12.52],"perro2":[5.28,9.91]},"gira":true,"brotes":[[2,3],[2,1],[3,1]],"barro":[[1,3],[2,4],[2,5],[0,3]],"agujeros":[[3,4],[3,2]],"sol":[{"coon":[1,3],"bunny":[2,2],"fox":[0,0],"perro1":[2,0],"perro2":[4,0],"cow":[4,3]},{"coon":[1,3],"bunny":[2,2],"fox":[0,0],"perro1":[4,0],"perro2":[2,0],"cow":[4,3]},{"coon":[0,3],"bunny":[2,2],"fox":[0,0],"perro1":[3,3],"perro2":[4,4],"cow":[2,0,1]}]},
  {"R":5,"C":5,"tapa":[[1,4],[2,0],[4,1],[4,0],[3,0],[0,1]],"zana":null,"ks":{"cow":[2.59,9.4],"fox":[1.57,10.47]},"gira":true,"calabaza":[2,1],"sol":[{"cow":[2,2],"fox":[0,0]},{"cow":[3,2],"fox":[0,0]},{"cow":[2,2,1],"fox":[0,0]}]},
  {"R":6,"C":5,"tapa":[[1,3],[4,1],[1,2],[5,1],[2,4],[4,3],[1,4],[0,2]],"zana":null,"ks":{"cow":[1.37,9.81],"fox":[2.93,11.47],"bunny":[4.01,9.9],"sq1":[5.64,9.7],"sq2":[0.77,12]},"gira":true,"setas":[[0,1,1,0]],"cerca":[[1,1],[2,1],[3,1]],"agujeros":[[4,0],[3,4]],"sol":[{"cow":[1,0,3],"bunny":[2,3],"sq1":[4,0],"sq2":[5,0],"fox":[4,2]},{"cow":[1,0,1],"bunny":[2,3],"sq1":[4,0],"sq2":[5,0],"fox":[4,2]},{"cow":[1,0,1],"bunny":[2,3],"sq1":[5,0],"sq2":[4,0],"fox":[4,2]}]},
  {"R":6,"C":6,"tapa":[[1,0],[2,5],[0,4],[0,0],[4,4],[4,5],[5,0]],"zana":null,"ks":{"cow":[1.02,12.34],"coon":[2.83,10.78],"fox":[4.73,9.96],"bunny":[0.8,9.92],"perro1":[3.32,12.72],"perro2":[5.35,10.01]},"gira":true,"brotes":[[4,2],[3,1]],"barro":[[2,1],[3,2],[2,2],[2,3]],"agujeros":[[0,5],[4,0]],"sol":[{"coon":[2,1],"bunny":[3,0],"fox":[4,3],"perro1":[0,4],"perro2":[2,3],"cow":[0,1]},{"coon":[2,1],"bunny":[3,0],"fox":[4,3],"perro1":[2,3],"perro2":[0,4],"cow":[0,1]},{"coon":[2,1],"bunny":[3,0],"fox":[4,3],"perro1":[0,4],"perro2":[2,4,1],"cow":[0,1]}]},
  {"R":5,"C":5,"tapa":[[0,4],[4,3],[2,0],[1,0],[4,4],[3,3]],"zana":null,"ks":{"cow":[2.67,8.97],"fox":[1.6,10.22]},"gira":true,"calabaza":[3,2],"sol":[{"cow":[0,1],"fox":[3,0]},{"cow":[1,1],"fox":[3,0]},{"cow":[1,2],"fox":[3,0]}]},
  {"R":6,"C":5,"tapa":[[4,2],[3,2],[5,4],[3,3],[0,3],[0,2],[3,0],[4,1]],"zana":null,"ks":{"cow":[1.36,11.42],"fox":[2.67,9.69],"bunny":[3.9,11.54],"sq1":[3.93,9.19],"sq2":[5.65,9.35]},"gira":true,"setas":[[2,1,0,1]],"cerca":[[2,2],[2,3],[2,4]],"agujeros":[[3,4],[4,3]],"sol":[{"cow":[1,2],"bunny":[3,3,3],"sq1":[0,0],"sq2":[0,1],"fox":[4,0]},{"cow":[1,2],"bunny":[3,3,3],"sq1":[0,0],"sq2":[1,0],"fox":[4,0]},{"cow":[1,2],"bunny":[3,3,3],"sq1":[0,1],"sq2":[0,0],"fox":[4,0]}]},
  {"R":6,"C":6,"tapa":[[2,2],[1,5],[0,5],[0,1],[5,1],[2,4],[0,0]],"zana":null,"ks":{"cow":[2.24,10.11],"coon":[0.51,11.13],"fox":[1.14,12.73],"bunny":[4.84,10.46],"perro1":[3.63,12.63],"perro2":[2.58,12.01]},"gira":true,"brotes":[[3,0],[3,1],[1,1]],"barro":[[4,4],[4,5],[3,5],[2,5]],"agujeros":[[5,4],[2,0]],"sol":[{"coon":[2,3],"bunny":[1,0],"fox":[4,3],"perro1":[0,1],"perro2":[0,3],"cow":[3,0]},{"coon":[2,3],"bunny":[1,0],"fox":[4,3],"perro1":[0,3],"perro2":[0,1],"cow":[3,0]},{"coon":[2,3],"bunny":[1,0],"fox":[4,3],"perro1":[3,1],"perro2":[3,0,2],"cow":[0,2]}]},
  {"R":5,"C":5,"tapa":[[0,4],[3,4],[4,3],[4,2],[1,4],[4,4]],"zana":null,"ks":{"cow":[2.71,9.08],"fox":[1.6,10.21]},"gira":true,"calabaza":[2,3],"sol":[{"cow":[2,0],"fox":[0,0]},{"cow":[2,0,1],"fox":[0,0]},{"cow":[0,0],"fox":[2,0,1]}]},
].map(l => ({ ...l, tema: 'huerto', gira: true })));

;
// Fans of Squish · DATOS · RETO DEL HUERTO, escalón 4 de 4 (tarea 1068): puzles sueltos para sus rondas. Mismos campos que puzles-huerto-*.js. Los hizo el
// buscador de niveles (archivos del proyecto de Pepins, puzle-animales/huerto/banco-reto/), que comprueba que se pueden pasar con 3 estrellas.
'use strict';
SQ.RETO_HUERTO[3] = SQ.congela([
  {"R":6,"C":6,"tapa":[[0,5],[4,0],[0,2],[1,5],[5,0],[0,4],[0,1],[3,5]],"zana":null,"ks":{"cow":[2.82,12.66],"mapacheD":[4.25,10.43],"coon":[0.55,10.42],"bunny":[0.55,12.71],"sq1":[2.82,9.38],"sq2":[5.42,9.51]},"gira":true,"setas":[[0,0,1,0]],"cerca":[[1,0],[2,0],[3,0]],"barro":[[4,4],[5,4],[5,3]],"oscuro":true,"sol":[{"mapacheD":[1,2],"coon":[3,4],"cow":[3,1,1],"sq1":[1,1],"sq2":[1,2],"bunny":[1,0]},{"mapacheD":[1,2],"coon":[3,4],"cow":[3,1,1],"sq1":[1,2],"sq2":[1,1],"bunny":[1,0]},{"mapacheD":[1,2,1],"coon":[3,4],"cow":[3,1,1],"sq1":[1,2],"sq2":[1,1],"bunny":[1,0]}]},
  {"R":6,"C":6,"tapa":[[5,1],[4,0],[2,0],[0,0],[1,0],[5,3],[0,3]],"zana":null,"ks":{"cow":[0.99,9.89],"huronR":[2.08,13.29],"zorroB":[5.51,10.12],"coon":[3.66,11.13],"bunny":[1.76,11.75],"meer":[0.14,11.48]},"gira":true,"sombra":{"c":4,"n":3,"mueve":1},"barro":[[0,4],[2,5],[0,5]],"sol":[{"huronR":[0,1,3],"zorroB":[3,2],"coon":[0,4],"bunny":[1,3],"meer":[1,2],"cow":[3,4,1]},{"huronR":[2,1],"zorroB":[3,1],"coon":[0,3,1],"bunny":[0,1],"meer":[3,3],"cow":[3,4,1]},{"huronR":[2,1],"zorroB":[3,2],"coon":[0,3,1],"bunny":[0,1],"meer":[3,1],"cow":[3,4,1]}]},
  {"R":6,"C":6,"tapa":[[1,2],[3,5],[2,5],[1,0],[4,3],[5,5],[3,4]],"zana":null,"ks":{"cow":[3.1,10.04],"ardillaB":[0.61,12.13],"conejoZ":[3.02,12.16],"coon":[1.63,11.96],"castorV":[5.53,10],"sq2":[0.61,9.55]},"gira":true,"calabaza":[0,4],"agujeros":[[0,3],[0,0]],"oscuro":true,"sol":[{"ardillaB":[3,0],"sq2":[2,0],"cow":[2,1],"castorV":[0,3],"conejoZ":[0,0,2],"coon":[4,3,1]},{"ardillaB":[3,0],"sq2":[4,2],"cow":[2,1],"castorV":[0,3],"conejoZ":[0,0,2],"coon":[4,3,1]},{"ardillaB":[0,3],"sq2":[0,2],"cow":[2,0],"castorV":[0,0,2],"conejoZ":[4,0,2],"coon":[4,3,1]}]},
  {"R":6,"C":6,"tapa":[[0,3],[4,1],[5,4],[5,1],[1,3],[3,4],[1,2],[0,2],[3,5]],"zana":[5,3],"ks":{"cow":[4.34,10.24],"huronR":[2.03,13.09],"conejoN":[0.02,10.63],"vaca":[1.21,11.51],"beaver":[2.82,11.95]},"gira":true,"calabaza":[2,2],"oscuro":true,"sol":[{"huronR":[1,0,3],"conejoN":[0,1],"cow":[0,4,3],"vaca":[2,3],"beaver":[4,4]},{"huronR":[0,0,1],"conejoN":[0,1],"cow":[0,4,1],"vaca":[2,3],"beaver":[4,4]},{"huronR":[0,0,1],"conejoN":[1,1],"cow":[0,4,1],"vaca":[2,3],"beaver":[4,4]}]},
  {"R":6,"C":6,"tapa":[[5,1],[5,0],[1,1],[2,1],[3,2],[4,1],[5,2],[5,4]],"zana":null,"ks":{"cow":[1.1,9.92],"huronR":[1.97,13.17],"mapacheD":[3.22,10.88],"sqA":[4.94,9.89],"meer":[5.92,10.58]},"gira":true,"sombra":{"c":4,"n":3,"mueve":1},"oscuro":true,"sol":[{"huronR":[0,0,1],"mapacheD":[0,3],"sqA":[1,2],"meer":[0,1,1],"cow":[3,3]},{"huronR":[0,0,1],"mapacheD":[0,3],"sqA":[0,1,1],"meer":[1,2],"cow":[3,3]},{"huronR":[0,0,1],"mapacheD":[0,3],"sqA":[0,2,1],"meer":[1,2],"cow":[3,3]}]},
  {"R":6,"C":6,"tapa":[[4,1],[0,0],[5,4],[0,1],[1,0],[1,3],[5,5]],"zana":null,"ks":{"cow":[2.99,12.63],"zorroB":[0.49,9.92],"fox":[4.07,10.23],"bunny":[1.3,12.74],"meer":[6.02,10.01],"sqA":[1.99,10.58],"beaver":[5.27,9.8]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"setas":[[3,5,-1,0]],"cerca":[[2,5],[1,5],[0,5]],"sol":[{"cow":[3,2],"meer":[0,5],"sqA":[0,4],"zorroB":[1,1],"fox":[4,0],"beaver":[2,4],"bunny":[2,0]},{"cow":[3,2],"meer":[1,5],"sqA":[0,4],"zorroB":[1,1],"fox":[4,0],"beaver":[2,3],"bunny":[2,0]},{"cow":[3,2],"meer":[1,5],"sqA":[1,4],"zorroB":[1,1],"fox":[4,0],"beaver":[0,4],"bunny":[2,0]}]},
  {"R":6,"C":5,"tapa":[[5,3],[0,4],[5,2],[5,4],[0,2],[3,4],[5,1]],"zana":null,"ks":{"zorroB":[1.17,9.69],"coon":[3.2,10.9],"perro1":[3.17,9.96],"perro2":[5.07,9.74],"bunny":[1.07,11.37]},"gira":true,"brotes":[[2,0],[3,1]],"barro":[[2,1],[2,2],[1,1]],"sol":[{"zorroB":[3,2],"coon":[0,0],"perro1":[0,2],"perro2":[1,3],"bunny":[3,0]},{"zorroB":[3,2],"coon":[0,0],"perro1":[1,3],"perro2":[0,2],"bunny":[3,0]},{"zorroB":[3,2],"coon":[1,0],"perro1":[0,2],"perro2":[1,3],"bunny":[3,0]}]},
  {"R":6,"C":6,"tapa":[[0,2],[2,2],[0,5],[0,4],[5,2],[0,1],[1,0],[4,2],[1,2],[0,0]],"zana":[3,2],"ks":{"cow":[2.76,9.87],"coon":[1.65,12.03],"conejoN":[0.02,11.76],"castorV":[5.37,10.07],"vaca":[4.02,12.55]},"gira":true,"barro":[[5,5],[5,4],[5,3]],"agujeros":[[0,3],[3,0],[1,4]],"sol":[{"conejoN":[0,3],"coon":[3,4],"cow":[3,0,3],"castorV":[1,4],"vaca":[1,1]},{"conejoN":[0,3],"coon":[3,4],"cow":[3,0,1],"castorV":[1,4],"vaca":[1,1]},{"conejoN":[0,3],"coon":[3,4],"cow":[2,0,1],"castorV":[1,4],"vaca":[5,0,1]}]},
  {"R":6,"C":6,"tapa":[[0,3],[0,5],[0,2],[5,5],[3,0],[1,1],[0,1],[0,0]],"zana":null,"ks":{"cow":[3.1,12.75],"mapacheD":[1.36,10.46],"zorroB":[5.25,10.02],"bunny":[0.53,12.14],"sqA":[3.35,11],"sq1":[3.5,9.39],"sq2":[-0.04,9.5]},"gira":true,"setas":[[4,1,0,1]],"cerca":[[4,2],[4,3],[4,4]],"agujeros":[[2,4],[4,0],[2,2]],"sol":[{"mapacheD":[3,2],"zorroB":[1,2],"sq1":[1,0],"sq2":[2,0],"cow":[1,4,1],"sqA":[4,0],"bunny":[2,1]},{"mapacheD":[3,2],"zorroB":[1,2],"sq1":[2,0],"sq2":[1,0],"cow":[1,4,1],"sqA":[4,0],"bunny":[2,1]},{"mapacheD":[3,2],"zorroB":[1,2],"sq1":[3,1],"sq2":[3,2],"cow":[1,4,1],"sqA":[1,0],"bunny":[4,0]}]},
  {"R":6,"C":6,"tapa":[[5,4],[0,1],[3,0],[4,1],[5,5],[0,5]],"zana":null,"ks":{"cow":[2.65,12.49],"mapacheD":[3.14,10.41],"zorroB":[5.27,10.08],"castorV":[0.51,10.07],"bunny":[0.58,12.62],"vaca":[1.22,9.88]},"gira":true,"calabaza":[0,0],"barro":[[1,0],[2,0]],"sol":[{"mapacheD":[0,2],"castorV":[4,2],"zorroB":[2,1],"cow":[3,3],"vaca":[1,5],"bunny":[4,0]},{"mapacheD":[0,2],"castorV":[1,4,3],"zorroB":[2,1],"cow":[3,3],"vaca":[4,2],"bunny":[4,0]},{"mapacheD":[0,2],"castorV":[4,2],"zorroB":[2,1],"cow":[3,3],"vaca":[2,4,1],"bunny":[4,0]}]},
  {"R":6,"C":6,"tapa":[[3,5],[3,3],[4,5],[4,4]],"zana":null,"ks":{"cow":[3.05,10.1],"mapacheD":[1.04,11.79],"huronR":[1.99,13.28],"fox":[1.08,10.34],"bunny":[5.53,10.07],"castorV":[3.71,11.57]},"gira":true,"setas":[[5,2,-1,0]],"cerca":[[4,2],[3,2],[2,2]],"brotes":[[2,0],[4,0],[1,1]],"tirones":1,"sol":[{"mapacheD":[0,3],"huronR":[0,2,3],"bunny":[0,0,1],"cow":[3,0,3],"castorV":[1,0,3],"fox":[4,3]},{"mapacheD":[0,3],"huronR":[0,2,1],"bunny":[0,0,1],"cow":[3,0,1],"castorV":[1,0,3],"fox":[4,3]}]},
  {"R":6,"C":6,"tapa":[[2,1],[1,4],[1,3],[1,1],[4,4]],"zana":[4,0],"ks":{"cow":[2.95,10.2],"huronR":[2.41,12.88],"fox":[2.21,11.17],"conejoN":[-0.02,11.26],"perro1":[5.37,10.09],"perro2":[3.3,12.74],"sqA":[4.66,9.95]},"gira":true,"agujeros":[[0,3],[3,4],[3,1]],"oscuro":true,"sol":[{"conejoN":[0,3,1],"cow":[2,3],"perro1":[4,2],"perro2":[4,4],"sqA":[1,0],"fox":[3,0,3],"huronR":[0,2,3]},{"conejoN":[0,3,1],"cow":[2,3],"perro1":[4,2],"perro2":[4,4],"sqA":[0,0],"fox":[3,0,3],"huronR":[0,2,1]},{"conejoN":[0,3,1],"cow":[2,3],"perro1":[4,4],"perro2":[4,2],"sqA":[0,0],"fox":[3,0,3],"huronR":[0,2,1]}]},
  {"R":6,"C":6,"tapa":[[5,3],[0,0],[2,4],[1,1],[0,3],[0,1]],"zana":null,"ks":{"mapacheD":[2.71,12.05],"huronR":[2.03,9.39],"coon":[5.51,10.37],"fox":[1.16,12.78],"bunny":[1.53,10.92],"sqA":[3.92,11.61]},"gira":true,"brotes":[[4,5]],"barro":[[0,2],[1,3],[1,4],[0,4]],"agujeros":[[0,5],[2,5],[1,2]],"sol":[{"mapacheD":[2,1],"coon":[0,2],"huronR":[0,5,3],"bunny":[4,4],"sqA":[1,0],"fox":[4,0]},{"mapacheD":[2,1],"coon":[0,2],"huronR":[0,5,1],"bunny":[4,4],"sqA":[1,0],"fox":[4,0]},{"mapacheD":[2,1],"coon":[0,2],"huronR":[0,5,1],"bunny":[4,3,2],"sqA":[1,0],"fox":[4,0]}]},
  {"R":6,"C":6,"tapa":[[5,4],[0,4],[3,4],[0,1],[3,5],[0,3],[4,0],[5,0],[5,5]],"zana":null,"ks":{"cow":[5.01,10.13],"mapacheD":[1.26,10.76],"fox":[1.1,12.74],"bunny":[3.29,12.02],"sq1":[0.12,9.57],"sq2":[3.22,9.8]},"gira":true,"agujeros":[[4,1],[3,0],[4,3]],"oscuro":true,"sol":[{"mapacheD":[1,1],"cow":[4,1],"fox":[0,4,3],"sq1":[0,0],"sq2":[1,0],"bunny":[2,0]},{"mapacheD":[1,1],"cow":[4,1],"fox":[0,4,3],"sq1":[1,0],"sq2":[0,0],"bunny":[2,0]},{"mapacheD":[1,1],"cow":[4,1],"fox":[0,4,3],"sq1":[1,0],"sq2":[1,1],"bunny":[2,0]}]},
  {"R":6,"C":6,"tapa":[[3,3],[3,0],[2,5],[5,3],[2,3],[3,5],[5,2],[4,3]],"zana":null,"ks":{"cow":[3.11,12.4],"mapacheD":[4.13,10.48],"coon":[0.49,10.74],"bunny":[0.61,12.57],"sq1":[1.74,9.57],"sq2":[3.16,9.7]},"gira":true,"setas":[[3,1,1,0]],"cerca":[[4,1],[5,1]],"barro":[[4,2],[5,0],[3,2]],"oscuro":true,"sol":[{"mapacheD":[0,0],"coon":[4,0,1],"cow":[0,3],"sq1":[2,4],"sq2":[3,4],"bunny":[4,4]},{"mapacheD":[0,0],"coon":[4,0,1],"cow":[0,3],"sq1":[3,4],"sq2":[2,4],"bunny":[4,4]},{"mapacheD":[0,0],"coon":[4,0,1],"cow":[0,3],"sq1":[5,4],"sq2":[5,5],"bunny":[3,4]}]},
  {"R":6,"C":6,"tapa":[[4,3],[0,2],[0,4],[3,1],[0,1],[5,1],[1,5]],"zana":null,"ks":{"cow":[2.32,9.91],"huronR":[1.99,13.04],"zorroB":[0.59,11.51],"coon":[2.8,11.99],"bunny":[5.3,9.96],"meer":[5.94,10.15]},"gira":true,"sombra":{"c":3,"n":3,"mueve":1},"barro":[[5,4],[5,5]],"sol":[{"huronR":[0,0,1],"zorroB":[1,1],"coon":[4,3,1],"bunny":[0,3],"meer":[3,2],"cow":[2,3]},{"huronR":[0,0,1],"zorroB":[1,1],"coon":[4,3,1],"bunny":[0,3],"meer":[4,2],"cow":[2,3]},{"huronR":[1,0,1],"zorroB":[1,1],"coon":[4,3,1],"bunny":[0,3],"meer":[3,2],"cow":[2,3]}]},
  {"R":6,"C":6,"tapa":[[5,1],[4,2],[3,4],[0,0],[3,2],[0,5],[5,2]],"zana":null,"ks":{"cow":[4.98,9.99],"ardillaB":[0.61,11.15],"conejoZ":[2.94,12.43],"coon":[1.46,10.68],"castorV":[3,9.9],"sq2":[4.15,11.57]},"gira":true,"calabaza":[0,4],"agujeros":[[0,2],[3,5]],"oscuro":true,"sol":[{"ardillaB":[2,0],"sq2":[1,0],"cow":[0,1,3],"castorV":[0,3],"conejoZ":[1,4,3],"coon":[3,3]},{"ardillaB":[1,4,2],"sq2":[4,5],"cow":[0,1],"castorV":[2,2,2],"conejoZ":[4,3],"coon":[2,0]},{"ardillaB":[1,3,3],"sq2":[3,3],"cow":[0,1],"castorV":[4,3],"conejoZ":[3,4,3],"coon":[2,0]}]},
  {"R":6,"C":6,"tapa":[[5,1],[5,5],[1,5],[1,1],[5,2],[2,0],[5,4],[0,0],[0,2]],"zana":[0,1],"ks":{"cow":[3.03,10.01],"huronR":[2.12,13.22],"conejoN":[0.87,10.59],"vaca":[5.67,10.24],"beaver":[3.34,11.8]},"gira":true,"calabaza":[3,1],"oscuro":true,"sol":[{"huronR":[0,4,1],"conejoN":[2,5],"cow":[1,2,3],"vaca":[4,3],"beaver":[4,0]},{"huronR":[0,3,1],"conejoN":[1,2],"cow":[2,4,1],"vaca":[0,4],"beaver":[4,0]},{"huronR":[0,4,1],"conejoN":[2,5],"cow":[1,2,1],"vaca":[4,3],"beaver":[4,0]}]},
  {"R":6,"C":6,"tapa":[[1,4],[2,0],[3,5],[4,4],[5,3],[3,4],[4,5],[2,4]],"zana":null,"ks":{"cow":[3.66,10.11],"huronR":[2.04,13.07],"mapacheD":[1.6,11.3],"sqA":[0.3,11.03],"meer":[5.94,10.35]},"gira":true,"sombra":{"c":1,"n":3,"mueve":1},"oscuro":true,"sol":[{"huronR":[0,3,1],"mapacheD":[3,0],"sqA":[0,5],"meer":[5,4,3],"cow":[0,0]},{"huronR":[0,3,1],"mapacheD":[3,0],"sqA":[0,5],"meer":[5,4,1],"cow":[0,0]},{"huronR":[0,3,1],"mapacheD":[3,0],"sqA":[1,5],"meer":[0,4,1],"cow":[0,0]}]},
  {"R":6,"C":5,"tapa":[[5,4],[0,2],[1,4],[4,4],[2,3],[1,0],[5,3]],"zana":null,"ks":{"zorroB":[3.02,9.79],"coon":[0.86,10.71],"perro1":[4.01,9.95],"perro2":[0.96,9.89],"bunny":[2.97,11.44]},"gira":true,"brotes":[[4,1],[3,0]],"barro":[[3,1],[2,0],[2,1]],"sol":[{"zorroB":[3,2],"coon":[2,0],"perro1":[0,2],"perro2":[0,0,3],"bunny":[4,0]},{"zorroB":[3,2],"coon":[2,0],"perro1":[0,0,3],"perro2":[0,2],"bunny":[4,0]},{"zorroB":[3,2],"coon":[2,0],"perro1":[0,1,1],"perro2":[0,3,2],"bunny":[4,0]}]},
  {"R":6,"C":6,"tapa":[[2,0],[4,0],[5,0],[3,0],[4,5],[1,0],[0,0],[5,3]],"zana":null,"ks":{"cow":[0.98,12.47],"mapacheD":[3.95,10.45],"zorroB":[1.59,10.02],"bunny":[3.46,12.52],"sqA":[-0.01,9.99],"sq1":[5.87,9.41],"sq2":[2.8,9.44]},"gira":true,"setas":[[2,1,1,0]],"cerca":[[3,1],[4,1],[5,1]],"agujeros":[[2,3],[2,5],[4,3]],"sol":[{"mapacheD":[1,3],"zorroB":[3,2],"sq1":[0,4],"sq2":[0,5],"cow":[0,1],"sqA":[5,4,1],"bunny":[4,1]},{"mapacheD":[1,3],"zorroB":[3,2],"sq1":[0,5],"sq2":[0,4],"cow":[0,1],"sqA":[5,4,1],"bunny":[4,1]},{"mapacheD":[1,3],"zorroB":[3,2],"sq1":[0,5],"sq2":[1,5],"cow":[0,1],"sqA":[5,4,1],"bunny":[4,1]}]},
  {"R":6,"C":6,"tapa":[[1,0],[0,1],[3,2],[0,5],[4,5]],"zana":null,"ks":{"cow":[2.28,12.66],"mapacheD":[3.67,10.58],"zorroB":[0.71,10.04],"castorV":[0.66,12.4],"bunny":[5.41,10.14],"vaca":[2.15,10.3]},"gira":true,"calabaza":[0,0],"barro":[[0,2],[0,3]],"sol":[{"mapacheD":[1,3],"castorV":[2,0],"zorroB":[1,1],"cow":[4,0],"vaca":[3,3],"bunny":[4,4]},{"mapacheD":[1,3],"castorV":[4,4],"zorroB":[1,1],"cow":[4,0],"vaca":[3,3],"bunny":[2,0]},{"mapacheD":[1,3],"castorV":[2,0],"zorroB":[1,1],"cow":[4,0],"vaca":[4,3],"bunny":[4,4]}]},
  {"R":6,"C":6,"tapa":[[1,1],[4,5],[0,0],[2,2],[5,5],[1,2],[0,2],[4,2],[0,1]],"zana":null,"ks":{"ardillaB":[2.73,11.57],"zorroB":[3.79,9.89],"bunny":[0.48,10.49],"perro1":[5.44,10.1],"perro2":[0.5,12.76],"sq2":[0.96,9.82]},"gira":true,"setas":[[5,3,-1,0]],"cerca":[[4,3],[3,3],[2,3]],"brotes":[[2,4],[0,4]],"sol":[{"ardillaB":[1,0],"sq2":[3,2],"zorroB":[3,3],"bunny":[0,3],"perro1":[0,4,3],"perro2":[2,4,3]},{"ardillaB":[1,0],"sq2":[3,2],"zorroB":[3,3],"bunny":[0,3],"perro1":[2,4,3],"perro2":[0,4,3]},{"ardillaB":[1,0],"sq2":[4,0],"zorroB":[3,3],"bunny":[0,3],"perro1":[0,4,3],"perro2":[2,4,3]}]},
  {"R":6,"C":6,"tapa":[[3,2],[5,5],[4,1],[5,4],[0,5]],"zana":null,"ks":{"cow":[2,9.92],"mapacheD":[3.92,11.07],"huronR":[1.99,13.14],"fox":[2.05,11.7],"bunny":[5.26,10.19],"castorV":[0.48,10.68]},"gira":true,"setas":[[0,3,1,0]],"cerca":[[1,3],[2,3],[3,3]],"brotes":[[5,0],[3,0],[5,3]],"tirones":1,"sol":[{"mapacheD":[0,0],"huronR":[1,3,1],"bunny":[4,1,3],"cow":[2,4,1],"castorV":[0,4],"fox":[3,0,1]}]},
  {"R":6,"C":6,"tapa":[[5,2],[3,5],[5,3],[2,3],[1,1]],"zana":[2,0],"ks":{"cow":[2.71,10.41],"huronR":[1.98,13.23],"fox":[1.76,11.72],"conejoN":[0.15,10.75],"perro1":[5.48,10.33],"perro2":[4.53,10.06],"sqA":[3.43,12.45]},"gira":true,"agujeros":[[4,4],[3,1],[0,4]],"oscuro":true,"sol":[{"conejoN":[0,5],"cow":[3,0,3],"perro1":[2,3],"perro2":[0,3],"sqA":[0,0],"fox":[4,3,2],"huronR":[0,2,1]},{"conejoN":[0,5],"cow":[3,0,1],"perro1":[0,3],"perro2":[2,3],"sqA":[0,0],"fox":[4,3,2],"huronR":[0,2,1]},{"conejoN":[0,5],"cow":[3,0,1],"perro1":[2,3],"perro2":[0,3],"sqA":[0,0],"fox":[4,3,2],"huronR":[0,2,1]}]},
  {"R":6,"C":6,"tapa":[[5,0],[3,1],[2,5],[4,2],[0,4]],"zana":null,"ks":{"mapacheD":[2.31,10.89],"huronR":[2.1,13.23],"coon":[4.11,10.42],"fox":[1.3,11.42],"bunny":[0.61,9.97],"sqA":[5.63,10.08]},"gira":true,"brotes":[[5,3],[4,0]],"barro":[[3,4],[3,3],[4,4]],"agujeros":[[1,5],[5,2],[3,5]],"sol":[{"mapacheD":[0,1],"coon":[2,4],"huronR":[0,0,3],"bunny":[4,1],"sqA":[0,5],"fox":[4,3]},{"mapacheD":[0,1],"coon":[2,4],"huronR":[0,0,1],"bunny":[4,1],"sqA":[0,5],"fox":[4,3]},{"mapacheD":[0,1],"coon":[2,3],"huronR":[0,0,1],"bunny":[4,1],"sqA":[0,5],"fox":[3,4,3]}]},
  {"R":6,"C":6,"tapa":[[0,1],[5,0],[4,0],[1,1],[1,0],[0,0],[2,0],[3,5],[2,2]],"zana":null,"ks":{"cow":[4.72,9.86],"mapacheD":[1.32,10.94],"fox":[1.36,12.75],"bunny":[3.53,11.42],"sq1":[2.43,9.59],"sq2":[0.29,9.39]},"gira":true,"agujeros":[[2,5],[0,5],[5,1]],"oscuro":true,"sol":[{"mapacheD":[3,2],"cow":[0,2],"fox":[0,4,3],"sq1":[2,1],"sq2":[3,1],"bunny":[4,1]},{"mapacheD":[3,2],"cow":[0,2],"fox":[0,4,3],"sq1":[3,0],"sq2":[3,1],"bunny":[4,1]},{"mapacheD":[3,2],"cow":[0,2],"fox":[0,4,3],"sq1":[3,1],"sq2":[2,1],"bunny":[4,1]}]},
  {"R":6,"C":6,"tapa":[[1,0],[0,5],[2,2],[0,2],[0,0],[1,3],[0,3],[2,0]],"zana":null,"ks":{"cow":[3.08,12.76],"mapacheD":[4.16,10.74],"coon":[0.84,10.73],"bunny":[0.58,12.66],"sq1":[1.54,10.17],"sq2":[5.88,9.76]},"gira":true,"setas":[[2,1,-1,0]],"cerca":[[1,1],[0,1]],"barro":[[4,4],[4,5],[5,5]],"oscuro":true,"sol":[{"mapacheD":[3,0],"coon":[3,3],"cow":[1,4,1],"sq1":[5,2],"sq2":[5,3],"bunny":[0,1]},{"mapacheD":[3,0],"coon":[3,3],"cow":[1,4,1],"sq1":[5,3],"sq2":[5,2],"bunny":[0,1]},{"mapacheD":[3,0],"coon":[4,2,1],"cow":[2,3],"sq1":[0,1],"sq2":[1,1],"bunny":[0,4]}]},
  {"R":6,"C":6,"tapa":[[0,3],[4,0],[5,0],[5,2],[0,4],[2,2],[3,4]],"zana":null,"ks":{"cow":[5.03,10.16],"huronR":[2.37,13],"zorroB":[1.42,10.05],"coon":[3.56,11.42],"bunny":[0.71,11.26],"meer":[2.08,12.34]},"gira":true,"sombra":{"c":5,"n":3,"mueve":1},"barro":[[2,4],[2,5],[1,5]],"sol":[{"huronR":[1,3,3],"zorroB":[3,1],"coon":[1,4],"bunny":[4,4],"meer":[0,2],"cow":[0,0,3]},{"huronR":[1,3,1],"zorroB":[3,1],"coon":[1,4],"bunny":[4,4],"meer":[0,2],"cow":[0,0,1]},{"huronR":[1,3,1],"zorroB":[3,1],"coon":[1,4],"bunny":[4,4,1],"meer":[0,2],"cow":[0,0,1]}]},
  {"R":6,"C":6,"tapa":[[4,3],[0,5],[0,0],[5,0],[0,1],[0,2],[2,5]],"zana":null,"ks":{"cow":[5,10.1],"ardillaB":[1.67,12.26],"conejoZ":[1.46,10.01],"coon":[3.47,12.25],"castorV":[0.51,12.66],"sq2":[2.91,9.84]},"gira":true,"calabaza":[3,1],"agujeros":[[1,4],[4,1]],"oscuro":true,"sol":[{"ardillaB":[0,2,3],"sq2":[1,5],"cow":[2,2],"castorV":[1,0,2],"conejoZ":[4,3],"coon":[3,0]},{"ardillaB":[4,3,3],"sq2":[3,5],"cow":[2,2],"castorV":[1,0,2],"conejoZ":[0,2],"coon":[3,0]},{"ardillaB":[4,3,3],"sq2":[3,5],"cow":[2,2],"castorV":[1,1,1],"conejoZ":[0,3],"coon":[3,0]}]},
  {"R":6,"C":6,"tapa":[[0,0],[5,5],[1,2],[1,1],[4,2],[2,1],[3,1]],"zana":null,"ks":{"cow":[2.95,10.09],"fox":[0.98,11.12],"huron":[2.59,12.97],"castorV":[5.51,9.96],"bunny":[0.99,10.1],"sq1":[0.09,12.69],"sq2":[3.66,12.19]},"gira":true,"calabaza":[4,4],"setas":[[0,1,0,1]],"cerca":[[0,2],[0,3],[0,4]],"sol":[{"castorV":[2,2],"fox":[4,0],"cow":[1,3],"sq1":[1,0],"sq2":[2,0],"huron":[0,2],"bunny":[4,3]},{"castorV":[4,3],"fox":[4,0],"cow":[1,3],"sq1":[1,0],"sq2":[2,0],"huron":[0,2],"bunny":[2,2]},{"castorV":[2,2],"fox":[4,0],"cow":[1,3],"sq1":[2,0],"sq2":[1,0],"huron":[0,2],"bunny":[4,3]}]},
  {"R":6,"C":6,"tapa":[[2,2],[5,2],[4,5],[3,3],[0,0],[3,4],[3,0]],"zana":null,"ks":{"cow":[1.93,10.58],"zorroB":[4.54,10.22],"fox":[1,11.61],"bunny":[3.73,12.7],"meer":[5.99,9.92],"sqA":[4.37,12.64],"beaver":[0.74,13.24]},"gira":true,"sombra":{"c":0,"n":3,"mueve":1},"setas":[[3,5,-1,0]],"cerca":[[2,5],[1,5],[0,5]],"sol":[{"cow":[0,1],"meer":[0,4],"sqA":[1,5],"zorroB":[3,1],"fox":[4,3],"beaver":[2,3],"bunny":[1,0]},{"cow":[0,1],"meer":[0,4],"sqA":[1,5],"zorroB":[3,1],"fox":[4,3],"beaver":[2,3],"bunny":[4,0]},{"cow":[0,1],"meer":[1,5],"sqA":[0,4],"zorroB":[3,1],"fox":[4,3],"beaver":[2,3],"bunny":[1,0]}]},
  {"R":6,"C":5,"tapa":[[1,4],[3,3],[3,4],[3,0],[1,1],[0,4],[2,4]],"zana":null,"ks":{"zorroB":[2.15,9.71],"coon":[0.94,10.75],"perro1":[3.11,11.22],"perro2":[5.17,9.78],"bunny":[4.3,9.73]},"gira":true,"brotes":[[3,1],[4,2]],"barro":[[0,2],[0,1],[0,3]],"sol":[{"zorroB":[2,1],"coon":[0,2],"perro1":[4,1],"perro2":[4,3],"bunny":[4,0,1]},{"zorroB":[2,1],"coon":[0,2],"perro1":[4,3],"perro2":[4,1],"bunny":[4,0,1]},{"zorroB":[2,1],"coon":[0,2],"perro1":[4,1],"perro2":[4,3,1],"bunny":[4,0,1]}]},
  {"R":6,"C":6,"tapa":[[5,0],[4,0],[2,5],[1,5],[4,3],[0,3],[1,4],[0,4],[0,5],[0,0]],"zana":[4,4],"ks":{"cow":[2.01,10.16],"coon":[0.52,12.29],"conejoN":[4.05,11.17],"castorV":[2.96,12.6],"vaca":[5.18,10]},"gira":true,"barro":[[1,1],[1,2],[1,3]],"agujeros":[[2,2],[2,4],[0,2]],"sol":[{"conejoN":[2,1],"coon":[0,0,1],"cow":[2,2],"castorV":[4,2],"vaca":[3,5]},{"conejoN":[3,1],"coon":[0,0,1],"cow":[2,2],"castorV":[4,2],"vaca":[3,5]},{"conejoN":[2,1],"coon":[0,0,1],"cow":[2,2],"castorV":[4,1,3],"vaca":[3,5]}]},
  {"R":6,"C":6,"tapa":[[3,1],[2,1],[5,5],[1,0],[2,0],[0,0],[1,1],[3,0]],"zana":null,"ks":{"cow":[1.02,9.88],"mapacheD":[4.11,10.72],"zorroB":[2.32,12.38],"bunny":[0.69,12.1],"sqA":[5.95,10.14],"sq1":[3.87,12.88],"sq2":[2.57,9.7]},"gira":true,"setas":[[5,4,-1,0]],"cerca":[[4,4],[3,4],[2,4]],"agujeros":[[1,2],[5,3],[4,1]],"sol":[{"mapacheD":[0,3],"zorroB":[2,2],"sq1":[4,3],"sq2":[5,3],"cow":[4,0],"sqA":[3,5],"bunny":[0,2,1]},{"mapacheD":[0,3],"zorroB":[2,2],"sq1":[4,3],"sq2":[5,3],"cow":[4,0],"sqA":[3,5],"bunny":[0,1,2]},{"mapacheD":[0,3],"zorroB":[2,2],"sq1":[5,3],"sq2":[4,3],"cow":[4,0],"sqA":[3,5],"bunny":[0,2,1]}]},
  {"R":6,"C":6,"tapa":[[5,5],[5,0],[0,3],[4,0],[0,1],[0,5],[3,5]],"zana":null,"ks":{"cow":[3.05,12.75],"mapacheD":[4.13,10.42],"zorroB":[0.59,12.35],"castorV":[0.59,9.99],"bunny":[2.22,9.92],"vaca":[5.77,10.21]},"gira":true,"calabaza":[0,4],"barro":[[2,5],[1,5]],"sol":[{"mapacheD":[3,2],"castorV":[0,0],"zorroB":[1,3],"cow":[2,0],"vaca":[0,2],"bunny":[4,1]},{"mapacheD":[3,2],"castorV":[4,1],"zorroB":[1,3],"cow":[2,0],"vaca":[0,2],"bunny":[0,0]},{"mapacheD":[3,2],"castorV":[4,1],"zorroB":[1,3],"cow":[2,0],"vaca":[0,0],"bunny":[0,1,3]}]},
  {"R":6,"C":6,"tapa":[[5,2],[2,3],[0,1],[5,0],[0,2]],"zana":null,"ks":{"cow":[1.18,9.87],"mapacheD":[4.78,10.4],"huronR":[2.04,13.15],"fox":[2.17,11.93],"bunny":[3.19,11.36],"castorV":[3.65,9.92]},"gira":true,"setas":[[2,0,-1,0]],"cerca":[[1,0],[0,0]],"brotes":[[1,1],[3,1],[1,4]],"tirones":1,"sol":[{"mapacheD":[2,0],"huronR":[1,5,1],"bunny":[1,2,1],"cow":[3,3,1],"castorV":[0,0],"fox":[0,4,1]},{"mapacheD":[2,0],"huronR":[1,5,1],"bunny":[0,2,3],"cow":[3,3,1],"castorV":[0,0],"fox":[0,4,1]}]},
  {"R":6,"C":6,"tapa":[[3,0],[0,1],[0,5],[5,0],[5,1]],"zana":[1,3],"ks":{"cow":[3.15,9.89],"huronR":[2.45,13.24],"fox":[1.05,11.23],"conejoN":[0.97,10.41],"perro1":[5.3,9.98],"perro2":[2.62,12.6],"sqA":[4.12,11.85]},"gira":true,"agujeros":[[4,2],[2,1],[2,3]],"oscuro":true,"sol":[{"conejoN":[2,1],"cow":[2,2],"perro1":[4,3],"perro2":[4,2,2],"sqA":[0,3,1],"fox":[0,0],"huronR":[1,5,1]},{"conejoN":[2,1],"cow":[2,2],"perro1":[4,2,2],"perro2":[4,3],"sqA":[0,3,1],"fox":[0,0],"huronR":[1,5,1]},{"conejoN":[2,1],"cow":[4,2],"perro1":[2,3],"perro2":[2,2,2],"sqA":[0,3,1],"fox":[0,0],"huronR":[1,5,1]}]},
  {"R":6,"C":6,"tapa":[[0,5],[0,1],[0,4],[4,4],[3,4],[4,5],[1,5]],"zana":null,"ks":{"mapacheD":[1.88,11.94],"huronR":[3.24,9.37],"coon":[3.52,11.41],"fox":[1.61,12.76],"bunny":[0.48,9.98],"sqA":[5.97,10.27]},"gira":true,"brotes":[[2,3],[1,2]],"barro":[[4,1],[5,2],[5,1],[5,0]],"agujeros":[[2,0],[5,3],[1,4]],"sol":[{"mapacheD":[1,1],"coon":[3,1],"huronR":[0,0,3],"bunny":[0,3],"sqA":[2,5],"fox":[4,3]},{"mapacheD":[1,1],"coon":[3,1],"huronR":[0,0,1],"bunny":[0,3],"sqA":[2,5],"fox":[4,3]},{"mapacheD":[1,1],"coon":[4,0,1],"huronR":[0,0,1],"bunny":[0,3],"sqA":[2,5],"fox":[4,3]}]},
  {"R":6,"C":6,"tapa":[[2,0],[0,3],[2,5],[5,5],[1,5],[5,4],[0,5],[3,0],[0,2]],"zana":null,"ks":{"cow":[1.05,9.93],"mapacheD":[4.18,10.86],"fox":[3.1,12.25],"bunny":[0.89,12.28],"sq1":[6,10.08],"sq2":[3.21,9.37]},"gira":true,"agujeros":[[4,5],[0,0],[1,4]],"oscuro":true,"sol":[{"mapacheD":[2,2],"cow":[4,0],"fox":[0,0],"sq1":[0,4],"sq2":[1,4],"bunny":[3,4,3]},{"mapacheD":[2,2],"cow":[4,0],"fox":[0,0],"sq1":[1,3],"sq2":[1,4],"bunny":[3,4,3]},{"mapacheD":[2,2],"cow":[4,0],"fox":[0,0],"sq1":[1,4],"sq2":[0,4],"bunny":[3,4,3]}]},
].map(l => ({ ...l, tema: 'huerto', gira: true })));

;
// Fans of Squish · dominio · ENCUADRE: cuánto mundo se ve para que quepa el tablero. `z`: 1 es lo de siempre (6 x 12,9 casillas); los tableros
// grandes se ven de más lejos. OX y OY, la esquina del tablero; x0 y x1, los bordes; suelo, hasta dónde esperan los animales.
// `alto`: las casillas de alto que se ven. En un navegador con barras son menos, y los que esperan se aprietan sobre los botones.
'use strict';
SQ.encuadre = ({ R, C, sombra }, alto = SQ.H) => {
  const z = Math.max(1, C / 5, R / 5.5), W = 6 * z;
  const arriba = z > 1 ? 1.62 * z : 2.1 + (4 - R) / 2, OY = sombra ? Math.max(arriba, 2.25 * z) : arriba;   // con sombra, la nube pide sitio sobre el tablero
  return { z, OX: 3 - C / 2, OY, x0: 3 - W / 2, x1: 3 + W / 2, suelo: (alto - 1.4) * z };
};
// el rincón donde duerme el topo: [x, y, tamaño]
SQ.rincon = ({ z, alto = SQ.H }) => [3 + 2.1 * z, (alto - 2.45) * z, 0.72];
// dónde y a qué tamaño esperan los animales de un puzle si se ven `alto` casillas; en el huerto, sin pisar el rincón del topo
SQ.esperaDe = (l, alto) => {
  const { z, x0, x1, OY, suelo } = SQ.encuadre(l, alto), [tx, ty] = SQ.rincon({ z, alto });
  const piezas = Object.entries(l.ks).map(([k, [x, y]]) => { const [w, h] = SQ.medida(k); return { k, w, h, x, y }; });
  return SQ.acomoda(piezas, { x0, x1, y0: OY + l.R + 0.5, y1: suelo }, l.tema ? [[tx - 0.55, ty - 0.75, tx + 0.55, ty + 0.45]] : []);
};
// cuántas casillas de alto se enseñan: `cabe`, las que dejan el tablero a lo ancho, o todas (tablero más pequeño) si con esas los que esperan
// quedarían tan chicos que costaría cogerlos
SQ.altoPara = (l, cabe) => (SQ.esperaDe(l, cabe).talla < 0.55 ? SQ.H : cabe);

;
// Fans of Squish · dominio · PISTAS: cuánto cuesta la siguiente. `dadas`, las que ya se han usado en este puzle; `monedas`, las que se tienen.
'use strict';
// { cuesta, paga, anuncio }: si llegan las monedas y si vale un anuncio en su lugar. No hay tope: pasada la tabla, cada una cuesta el doble que la
// anterior. En el reto, que va al ranking, nunca hay anuncio y solo están las de la tabla (null: ya no quedan)
SQ.precioPista = (dadas, monedas, reto, precios) => {
  if (reto && dadas >= precios.length) return null;
  const ultima = precios.length - 1, cuesta = dadas <= ultima ? precios[dadas] : precios[ultima] * 2 ** (dadas - ultima), paga = monedas >= cuesta;
  return { cuesta, paga, anuncio: !reto && (dadas > 0 || !paga) };
};

;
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

;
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

;
// Fans of Squish · dominio · HUERTO: lo que cambia solo en el tablero. Todo sale del puzle `l` y de quién está puesto; nada se guarda aquí.
// Un puzle del huerto puede llevar:
//   sombra {c, n, mueve}   n columnas en sombra desde la c; `mueve`, las que avanza por cada animal puesto
//   agujeros [[r, c]...]   los del topo: hay que taparlos todos
//   brotes [[r, c]...]     zanahorias enterradas; `sacadas`, las que ya han salido, y `tirones`, las que se pueden sacar con el dedo
//   barro [[r, c]...]      casillas que manchan
//   calabaza [r, c]        crece hasta ocupar 2 x 2 hacia abajo y a la derecha si nadie la vigila
//   setas [[r, c, dr, dc]...]   lanzan hacia donde apuntan; `cerca`, las casillas a las que solo se llega así
//   vacio [[r, c]...]      casillas que no existen: el tablero no es un rectángulo
//   oscuro, gira           a oscuras; y si los animales se pueden girar
'use strict';
(() => {
  const VACIO = [];
  const puestosDe = puestos => Object.keys(puestos).filter(k => puestos[k]);
  const todas = (puestos, menos) => puestosDe(puestos).filter(k => k !== menos).flatMap(k => SQ.celdas(k, puestos[k]));

  // ---- sol y sombra
  SQ.enSombra = (l, puestos) => {
    const { c, n, mueve = 0 } = l.sombra, da = mueve * puestosDe(puestos).length;
    return new Set(Array.from({ length: n }, (_, i) => (c + i + da) % l.C));
  };

  // ---- los agujeros del topo: con cada animal que se pone asoma por otro que siga libre; null si no le queda ninguno
  SQ.agujerosLibres = (l, puestos) => {
    const tapadas = new Set(todas(puestos).map(String));
    return (l.agujeros || VACIO).filter(q => !tapadas.has(String(q)));
  };
  SQ.dondeTopo = (l, puestos) => {
    const libres = SQ.agujerosLibres(l, puestos);
    return libres.length ? libres[puestosDe(puestos).length % libres.length] : null;
  };
  SQ.completo = (l, puestos) => Object.keys(l.ks).every(k => puestos[k]) && !SQ.agujerosLibres(l, puestos).length;

  // ---- la calabaza
  const crece = ([r, c]) => [[r, c + 1], [r + 1, c], [r + 1, c + 1]];
  SQ.calabazaGrande = (l, puestos, menos) => {
    if (!l.calabaza) return false;
    const suyas = todas(puestos, menos), llenas = new Set(suyas.map(String));
    return suyas.length > 0 && !SQ.pega(suyas, [l.calabaza]) && !crece(l.calabaza).some(q => llenas.has(String(q)));
  };

  // ---- qué casillas están ocupadas para `k`
  SQ.fijas = l => [...l.tapa, ...(l.vacio || VACIO), ...(l.zana ? [l.zana] : VACIO), ...(l.calabaza ? [l.calabaza] : VACIO), ...(l.setas || VACIO).map(q => q.slice(0, 2))];
  function ocupadas(l, k, puestos) {
    const grande = SQ.calabazaGrande(l, puestos, k) ? crece(l.calabaza) : VACIO;
    return new Set([...SQ.fijas(l), ...(l.brotes || VACIO), ...grande, ...todas(puestos, k)].map(String));
  }
  const dentro = (l, celdas) => celdas.every(([r, c]) => r >= 0 && c >= 0 && r < l.R && c < l.C);
  const libre = (l, k, sitio, llenas) => { const suyas = SQ.celdas(k, sitio); return dentro(l, suyas) && !suyas.some(q => llenas.has(String(q))); };
  const enCerca = (l, k, sitio) => !!l.cerca && SQ.pisa(l.cerca, SQ.celdas(k, sitio));
  SQ.pisa = (unas, otras) => { const s = new Set(unas.map(String)); return otras.some(q => s.has(String(q))); };
  // si se puede dejar justo ahí
  SQ.cabe = (l, k, sitio, puestos) => libre(l, k, sitio, ocupadas(l, k, puestos)) && !enCerca(l, k, sitio);

  // ---- las setas: la primera que pisa lo lanza hasta el primer hueco en su dirección
  function rebota(l, k, sitio, llenas, [, , dr, dc]) {
    const [r, c, giro] = sitio;
    for (let d = 1; d < Math.max(l.R, l.C); d++) {
      const s = giro ? [r + dr * d, c + dc * d, giro] : [r + dr * d, c + dc * d];
      if (!dentro(l, SQ.celdas(k, s))) return null;
      if (libre(l, k, s, llenas)) return s;
    }
    return null;
  }
  // dónde acaba si se suelta en `sitio`: ahí mismo, rebotado por una seta o en ninguna parte (null)
  SQ.destino = (l, k, sitio, puestos) => {
    if (SQ.cabe(l, k, sitio, puestos)) return sitio;
    const suyas = SQ.celdas(k, sitio), seta = (l.setas || VACIO).find(q => SQ.pisa([q.slice(0, 2)], suyas));
    if (!seta) return null;
    const llenas = ocupadas(l, k, puestos), sinSetas = new Set(llenas);
    for (const q of l.setas) sinSetas.delete(q[0] + ',' + q[1]);
    return libre(l, k, sitio, sinSetas) ? rebota(l, k, sitio, llenas, seta) : null;
  };

  // ---- las zanahorias enterradas: devuelven el puzle como queda después
  SQ.saca = (l, celdas) => {
    const fuera = new Set(celdas.map(String));
    return { ...l, brotes: l.brotes.filter(q => !fuera.has(String(q))), sacadas: [...(l.sacadas || VACIO), ...celdas] };
  };
  // las que arranca CrazyBunny al ponerse al lado
  SQ.arranca = (l, k, sitio) => (l.brotes && SQ.especie(k) === 'bunny' ? l.brotes.filter(q => SQ.pega(SQ.celdas(k, sitio), [q])) : VACIO);
  SQ.trasPoner = (l, k, sitio) => { const salen = SQ.arranca(l, k, sitio); return salen.length ? SQ.saca(l, salen) : l; };
  SQ.puedeTirar = (l, celda) => !!l.tirones && !!l.brotes && SQ.pisa(l.brotes, [celda]);
  SQ.tira = (l, celda) => ({ ...SQ.saca(l, [celda]), tirones: l.tirones - 1 });
})();

;
// Fans of Squish · dominio · GUSTOS: la manía de cada especie. `puestos` es { pieza: sitio }. true, contento; false, enfadado;
// null, todavía no se sabe (falta su pareja o algo que aún va a cambiar). Contrato de las manías: docs/guia/juegos/squish/README.md.
'use strict';
SQ.GUSTOS = (() => {
  const { celdas, pega, especie } = SQ;
  const otros = (k, puestos) => Object.keys(puestos).filter(q => q !== k && puestos[q]);
  const pareja = (k, puestos) => otros(k, puestos).find(q => especie(q) === especie(k));
  const vecinos = ({ k, puestos, suyas }) => otros(k, puestos).filter(q => pega(suyas, celdas(q, puestos[q])));
  const aSuAire = q => !vecinos(q).length;
  const faltanPorPoner = ({ l, k, puestos }) => otros(k, puestos).length + 1 < Object.keys(l.ks).length;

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
  const zanahorias = l => [...(l.zana ? [l.zana] : []), ...(l.brotes || [])];
  return {
    // le vale una zanahoria a la vista, una enterrada o la que ya se ha comido; conejoZ lleva la suya
    bunny({ l, k, suyas }) { const hay = [...zanahorias(l), ...(l.sacadas || [])]; return k === 'conejoZ' || !hay.length || pega(suyas, hay); },
    sq({ k, puestos, suyas }) { const o = pareja(k, puestos); return o ? pega(suyas, celdas(o, puestos[o])) : null; },
    fox: ({ l, suyas }) => suyas.some(([r, c]) => (r === 0 || r === l.R - 1) && (c === 0 || c === l.C - 1)),
    beaver: aSuAire,
    coon: q => (q.l.barro ? SQ.pisa(q.l.barro, q.suyas) : aSuAire(q)),   // si hay barro, se le olvida todo lo demás
    vaca({ l, puestos, suyas }) {
      if (!l.ks.cow) return true;
      return puestos.cow ? pega(suyas, celdas('cow', puestos.cow)) : null;
    },
    huron: ({ l, suyas }) => suyas.every(([r]) => r === 0) || suyas.every(([r]) => r === l.R - 1),
    perro,
    // ---- las variantes: el mismo animal con la manía al revés
    conejoN: ({ l, suyas }) => !pega(suyas, zanahorias(l)),
    sqA: aSuAire,
    zorroB: ({ l, suyas }) => suyas.every(([r, c]) => r > 0 && c > 0 && r < l.R - 1 && c < l.C - 1),
    castorV(q) { return vecinos(q).length > 1 || (faltanPorPoner(q) ? null : false); },
    mapacheD: ({ l, suyas }) => !pega(suyas, [...l.tapa, ...(l.barro || [])]),
    huronR: ({ suyas }) => suyas.every(([, c]) => c === suyas[0][1]),
  };
})();
(() => {
  // lo que pide el huerto, además de su manía. Mientras la sombra siga avanzando no se enfadan: se ve al final
  function sol(l, k, puestos, suyas) {
    if (!l.sombra || (k !== 'meer' && k !== 'cow')) return true;
    const sombra = SQ.enSombra(l, puestos), bien = suyas.every(([, c]) => sombra.has(c) === (k === 'cow'));
    return bien || (l.sombra.mueve && Object.keys(l.ks).some(q => !puestos[q]) ? null : false);
  }
  const barro = (l, k, suyas) => !l.barro || SQ.especie(k) === 'coon' || !SQ.pisa(l.barro, suyas);
  function mania(l, k, puestos, suyas) {
    const suya = SQ.GUSTOS[SQ.especie(k)];
    return suya ? suya({ l, k, puestos, suyas }) : true;
  }
  // por qué está enfadado: 'barro', 'sol' o 'mania'; '' si no lo está
  SQ.porque = (l, k, puestos) => {
    const suyas = SQ.celdas(k, puestos[k]);
    if (!barro(l, k, suyas)) return 'barro';
    if (sol(l, k, puestos, suyas) === false) return 'sol';
    return mania(l, k, puestos, suyas) === false ? 'mania' : '';
  };
  SQ.gusto = (l, k, puestos) => {
    if (SQ.porque(l, k, puestos)) return false;
    const suyas = SQ.celdas(k, puestos[k]);
    return sol(l, k, puestos, suyas) === null || mania(l, k, puestos, suyas) === null ? null : true;
  };
})();
// MeerCat calma a quien tenga al lado, si no se ha quedado frita
SQ.contento = (l, k, puestos) => {
  if (!puestos[k]) return null;
  const v = SQ.gusto(l, k, puestos);
  const calma = v === false && k !== 'meer' && puestos.meer && SQ.gusto(l, 'meer', puestos) !== false && SQ.pega(SQ.celdas(k, puestos[k]), SQ.celdas('meer', puestos.meer));
  return calma ? true : v;
};
// una menos por cada especie enfadada (las parejas cuentan como una), y una como mínimo
SQ.estrellas = (l, puestos) => {
  const mal = new Set(Object.keys(puestos).filter(k => SQ.contento(l, k, puestos) === false).map(SQ.especie));
  return Math.max(1, 3 - mal.size);
};

;
// Fans of Squish · dominio · SOLUCIONES: todas las maneras de que quepan contentos, y la pista que sale de ahí. Cada pieza son dos números
// con un bit por casilla (25 en cada uno: caben tableros de hasta 7 x 7), así que se recorren miles de colocaciones en milésimas. En el huerto, además, tiene que haber un orden para ponerlas.
'use strict';
(() => {
  const MEDIO = 25;
  function suma(l, celdas) {
    let a = 0, b = 0;
    for (const [r, c] of celdas) { const n = r * l.C + c; if (n < MEDIO) a |= 1 << n; else b |= 1 << (n - MEDIO); }
    return { a, b };
  }
  const chocan = (p, a, b) => (p.a & a) !== 0 || (p.b & b) !== 0;

  // todas las posturas de una pieza que no se salen del tablero
  function dentro(l, k) {
    const todas = [];
    for (let giro = 0; giro < (l.gira ? 4 : 1); giro++) for (let n = 0; n < l.R * l.C; n++) todas.push([Math.floor(n / l.C), n % l.C, ...(giro ? [giro] : [])]);
    return todas.filter(sitio => SQ.celdas(k, sitio).every(([r, c]) => r < l.R && c < l.C));
  }
  // los sitios de una pieza, con sus giros si se puede girar (sin repetir los que ocupan lo mismo). Si no hay quien calme, fuera los que ya no gustan
  function sitios(l, k, base) {
    const exige = !l.ks.meer, salida = [], vistos = new Set();
    for (const sitio of dentro(l, k)) {
      const suyas = SQ.celdas(k, sitio);
      const { a, b } = suma(l, suyas), clave = a + '/' + b;
      if (chocan(base, a, b) || vistos.has(clave)) continue;
      vistos.add(clave);
      if (!exige || SQ.gusto(l, k, { [k]: sitio }) !== false) salida.push({ sitio, a, b });
    }
    return salida;
  }
  // llama a `ve(puestos)` con cada manera de que quepan; si devuelve true o se dan más de `pasos` pasos, para
  function recorre(l, ve, pasos) {
    let quedan = pasos;
    const base = suma(l, SQ.fijas(l)), puestos = {};
    const piezas = Object.keys(l.ks).map(k => ({ k, suyos: sitios(l, k, base) })).sort((a, b) => a.suyos.length - b.suyos.length);   // primero la que menos sitios tiene
    const sigue = (i, a, b) => {
      if (i === piezas.length) return ve(puestos);
      if (--quedan < 0) return true;
      const { k, suyos } = piezas[i];
      for (const q of suyos) {
        if (chocan(q, a, b)) continue;
        puestos[k] = q.sitio;
        if (sigue(i + 1, a | q.a, b | q.b)) return true;
        delete puestos[k];
      }
      return false;
    };
    sigue(0, base.a, base.b);
  }
  // desde dónde hay que soltar `k` para que acabe en `meta`: ahí mismo o encima de una seta que lo lance
  function desde(l, k, meta, puestos) {
    if (SQ.cabe(l, k, meta, puestos)) return meta;
    for (const [, , dr, dc] of l.setas || []) for (let d = 1; d < Math.max(l.R, l.C); d++) {
      const s = [meta[0] - dr * d, meta[1] - dc * d, ...meta.slice(2)];
      if (String(SQ.destino(l, k, s, puestos)) === String(meta)) return s;
    }
    return null;
  }
  const conOrden = l => !!(l.brotes || l.calabaza || l.setas);
  // los pasos para llegar a la solución `s` desde lo puesto: { k, suelta, sitio } o { tira: casilla }; null si no se puede
  SQ.orden = (l, s, puestos = {}) => sigue(l, s, puestos, new Set());
  // `sinSalida` recuerda lo ya probado que no lleva a nada, para no repetirlo
  function sigue(l, s, puestos, sinSalida) {
    const faltan = Object.keys(s).filter(k => !puestos[k]);
    if (!faltan.length) return [];
    const clave = JSON.stringify([faltan, l.brotes, l.tirones]);
    if (sinSalida.has(clave)) return null;
    const pasos = poniendo(l, s, puestos, faltan, sinSalida) || tirando(l, s, puestos, faltan, sinSalida);
    if (!pasos) sinSalida.add(clave);
    return pasos;
  }
  function poniendo(l, s, puestos, faltan, sinSalida) {
    const mal = Object.fromEntries(faltan.map(k => [k, enfadados(l, k, s[k], puestos)]));
    for (const k of [...faltan].sort((a, b) => mal[a] - mal[b])) {   // primero quien no enfada a nadie por el camino
      const suelta = desde(l, k, s[k], puestos), resto = suelta && sigue(SQ.trasPoner(l, k, s[k]), s, { ...puestos, [k]: s[k] }, sinSalida);
      if (resto) return [{ k, suelta, sitio: s[k] }, ...resto];
    }
    return null;
  }
  function tirando(l, s, puestos, faltan, sinSalida) {
    for (const q of l.tirones ? l.brotes || [] : []) {
      const resto = faltan.some(k => SQ.pisa([q], SQ.celdas(k, s[k]))) && sigue(SQ.tira(l, q), s, puestos, sinSalida);
      if (resto) return [{ tira: q }, ...resto];
    }
    return null;
  }
  SQ.soluciones = (l, maximo = 4000, puestos = {}, pasos = Infinity) => {
    const ks = Object.keys(l.ks), salida = [];
    recorre(l, p => {
      if (!SQ.completo(l, p) || !ks.every(k => SQ.contento(l, k, p))) return false;
      const s = Object.fromEntries(ks.map(k => [k, p[k]]));
      if (!conOrden(l) || SQ.orden(l, s) || (Object.keys(puestos).length && SQ.orden(l, s, quietos(s, puestos)))) salida.push(s);
      return salida.length >= maximo;
    }, pasos);
    return salida;
  };
  const igual = (s, puestos, k) => !!puestos[k] && String(SQ.celdas(k, puestos[k])) === String(SQ.celdas(k, s[k]));
  const quietos = (s, puestos) => Object.fromEntries(Object.keys(s).filter(k => igual(s, puestos, k)).map(k => [k, puestos[k]]));
  // cuántos quedarían enfadados al poner `k` en su sitio (los que estorban se quitan)
  function enfadados(l, k, sitio, puestos) {
    const suyas = SQ.celdas(k, sitio), quedan = { [k]: sitio };
    for (const q in puestos) if (q !== k && puestos[q] && !SQ.pisa(suyas, SQ.celdas(q, puestos[q]))) quedan[q] = puestos[q];
    return Object.keys(quedan).filter(q => SQ.contento(l, q, quedan) === false).length;
  }
  // cuando lo ya puesto no deja seguir: el primer paso que falta empezando de cero; `fuera`, los que van después y ahora estorban
  function rehace(l, s, puestos) {
    const pasos = SQ.orden(l, s), n = pasos ? pasos.findIndex(q => q.tira || !igual(s, puestos, q.k)) : -1;
    return n < 0 ? null : { ...pasos[n], fuera: pasos.slice(n + 1).map(q => q.k).filter(k => k && puestos[k]) };
  }
  // si los que están mal puestos impiden dar el paso, también vuelven al suelo
  function despeja(l, s, puestos, paso) {
    if (!paso || paso.tira) return paso || null;
    const mal = Object.keys(puestos).filter(k => puestos[k] && k !== paso.k && !igual(s, puestos, k)), suyas = SQ.celdas(paso.k, paso.sitio);
    const quedan = Object.fromEntries(Object.entries(puestos).filter(([k, q]) => q && k !== paso.k && !SQ.pisa(suyas, SQ.celdas(k, q))));
    return String(SQ.destino(l, paso.k, paso.suelta, quedan)) === String(paso.sitio) ? paso : { ...paso, fuera: mal };
  }
  function porOrden(l, posibles, puestos) {
    for (const s of posibles) { const pasos = SQ.orden(l, s, quietos(s, puestos)); if (pasos) return despeja(l, s, puestos, pasos[0]); }
    for (const s of posibles) { const paso = rehace(l, s, puestos); if (paso) return paso; }
    return null;
  }
  // la siguiente pieza que conviene poner, cambiando lo menos posible de lo ya puesto y sin que nadie se enfade por el camino (MeerCat, antes
  // que aquellos a los que calma); en el huerto puede ser { tira }, una zanahoria que hay que sacar. null si ya está todo o si ya no se puede
  SQ.pista = (l, puestos) => {
    const iguales = s => Object.keys(quietos(s, puestos)).length;
    // los del huerto traen sus soluciones: son demasiado grandes para buscarlas en el móvil
    const posibles = (l.sol || SQ.soluciones(l, 4000, puestos)).map(s => ({ s, n: iguales(s) })).sort((a, b) => b.n - a.n).map(q => q.s), [mejor] = posibles;
    if (!mejor) return null;
    if (conOrden(l)) return porOrden(l, posibles, puestos);
    const faltan = Object.keys(mejor).filter(k => !igual(mejor, puestos, k)).map(k => ({ k, sitio: mejor[k], mal: enfadados(l, k, mejor[k], puestos) }));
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
  function hueco(k, puestas, { y0, y1, z }, azar) {
    const [w, h] = medidas(k), oreja = [-0.35, SQ.ANIMALES[k].casillas[0][1]];
    let mejor = null, menos = 1e9;
    for (let i = 0; i < 14; i++) {
      const x = 3 - 3 * z + w / 2 + 0.06 + azar() * (6 * z - 0.12 - w), y = y0 + 0.3 + h / 2 + azar() * Math.max(0, y1 - y0 - 0.3 - h);
      const suyas = [...SQ.ANIMALES[k].casillas, oreja].map(([r, c]) => [y - h / 2 + r + 0.5, x - w / 2 + c + 0.5]), coste = pisa(suyas, puestas);
      if (coste < menos) { menos = coste; mejor = { x, y, suyas }; }
    }
    return { ...mejor, coste: menos };
  }
  // dónde esperan en el suelo, lo más separados que se pueda y sin pisar las casillas `ocupado` (donde duerme el topo)
  SQ.espera = (ks, { R, C }, azar, ocupado = []) => {
    const { z, OY, suelo } = SQ.encuadre({ R, C }), sitio = { y0: OY + R + 0.62, y1: suelo, z }, orden = [...ks].sort((a, b) => SQ.tamano(b) - SQ.tamano(a));
    let mejor = null, menos = 1e9;
    for (let t = 0; t < 500 && menos > 0.02; t++) {
      const sitios = {}, puestas = [...ocupado];
      let coste = 0;
      for (const k of orden) {
        const q = hueco(k, puestas, sitio, azar);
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
    const acaba = l => ({ ...l, ks: SQ.espera(ks, { R, C }, azar) });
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
// Fans of Squish · dominio · ESPERA: que los animales que esperan en el suelo no se monten unos encima de otros. Si los sitios del puzle ya
// valen, se dejan como están; si no, se ordenan en filas y, cuando no caben a su tamaño, esperan un poco encogidos (`talla`, de 0,34 a 1).
'use strict';
(() => {
  const TALLAS = [1, 0.92, 0.85, 0.78, 0.72, 0.66, 0.6, 0.55, 0.5, 0.46, 0.42, 0.38, 0.34];
  const caja = p => [p.x - p.w / 2, p.y - p.h / 2, p.x + p.w / 2, p.y + p.h / 2];
  const pisa = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.1;
  const fuera = ([x0, y0, x1, y1], z) => x0 < z.x0 - 0.2 || x1 > z.x1 + 0.2 || y0 < z.y0 - 0.2 || y1 > z.y1 + 0.2;
  const yaValen = (piezas, zona, vetos) => piezas.every((p, i) => {
    const suya = caja(p);
    return !fuera(suya, zona) && !vetos.some(v => pisa(suya, v)) && !piezas.slice(i + 1).some(q => pisa(suya, caja(q)));
  });
  // de dónde a dónde llega una fila: un veto (el rincón del topo) la acorta por su lado
  function tramo(zona, vetos, y, alto) {
    let { x0, x1 } = zona;
    for (const [a, b, c, d] of vetos) {
      if (Math.min(y + alto, d) - Math.max(y, b) <= 0) continue;
      if (a + c > x0 + x1) x1 = Math.min(x1, a); else x0 = Math.max(x0, c);
    }
    return [x0, x1];
  }
  // filas de arriba abajo, los más altos primero; null si no caben a esa talla. El 0,28 de alto es el sitio de las orejas
  function filas(piezas, zona, vetos, t) {
    const hechas = [];
    let y = zona.y0;
    for (const p of [...piezas].sort((a, b) => b.h - a.h || b.w - a.w)) {
      const ancho = p.w * t + 0.08, alto = (p.h + 0.28) * t;
      let fila = hechas.find(f => f.lleno + ancho <= f.x1 - f.x0 && alto <= f.alto);
      if (!fila) {
        const [x0, x1] = tramo(zona, vetos, y, alto);
        if (y + alto > zona.y1 || ancho > x1 - x0) return null;
        fila = { y, alto, x0, x1, lleno: 0, suyas: [] };
        hechas.push(fila); y += alto;
      }
      fila.suyas.push(p); fila.lleno += ancho;
    }
    return hechas;
  }
  // cada fila, centrada, y `aire` de separación entre ellas
  function reparte(hechas, t, aire) {
    const donde = {};
    hechas.forEach((f, i) => {
      const hueco = Math.min(0.35, (f.x1 - f.x0 - f.lleno) / (f.suyas.length + 1));
      let x = (f.x0 + f.x1 - f.lleno - hueco * (f.suyas.length - 1)) / 2;
      for (const p of f.suyas) {
        const ancho = p.w * t + 0.08;
        donde[p.k] = [x + ancho / 2, f.y + aire * (i + 1) + f.alto - p.h * t / 2];
        x += ancho + hueco;
      }
    });
    return donde;
  }
  // el alto que sobra se reparte entre las filas, salvo que así alguno acabe encima de un veto
  function colocadas(piezas, hechas, zona, vetos, t) {
    const usado = hechas.reduce((s, f) => s + f.alto, 0), abiertas = reparte(hechas, t, (zona.y1 - zona.y0 - usado) / (hechas.length + 1));
    const libres = piezas.every(p => { const [x, y] = abiertas[p.k]; return !vetos.some(v => pisa(caja({ w: p.w * t, h: p.h * t, x, y }), v)); });
    return libres ? abiertas : reparte(hechas, t, 0);
  }
  // `piezas`: [{ k, w, h, x, y }] con su sitio de siempre; `zona`: { x0, x1, y0, y1 }; `vetos`: cajas [x0, y0, x1, y1] que no se pisan
  SQ.acomoda = (piezas, zona, vetos = []) => {
    const deSiempre = { talla: 1, donde: Object.fromEntries(piezas.map(p => [p.k, [p.x, p.y]])) };
    if (yaValen(piezas, zona, vetos)) return deSiempre;
    for (const talla of TALLAS) {
      const hechas = filas(piezas, zona, vetos, talla);
      if (hechas) return { talla, donde: colocadas(piezas, hechas, zona, vetos, talla) };
    }
    return deSiempre;
  };
})();

;
// Fans of Squish · dominio · PREMIOS: qué se gana al acabar un puzle o una ronda, y cuál toca después. Recibe las reglas (AJUSTES.reglas) y
// devuelve lo nuevo: no guarda nada.
'use strict';
SQ.esDuro = i => i >= 9 && (i + 1) % 5 === 0;   // uno de cada cinco es difícil y paga el doble
SQ.esFacil = i => SQ.esDuro(i - 1);   // el de después de uno difícil es facilito (tarea 1066)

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
// Fans of Squish · dominio · TIENDA: qué se compra, qué da y los cupos del día (tarea 1070). Puro: el día ('AAAA-MM-DD') llega de fuera.
'use strict';
(() => {
  const numero = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const marcas = v => Object.fromEntries(Object.keys(v && typeof v === 'object' ? v : {}).map(k => [k, v[k]]));
  const texto = v => (typeof v === 'string' ? v : '');
  // lo guardado, repasado campo a campo
  SQ.tiendaLeida = leido => {
    const t = marcas(leido), tarjeta = marcas(t.tarjeta), dia = marcas(t.dia);
    return {
      comprado: marcas(t.comprado), trajes: marcas(t.trajes), puesto: marcas(t.puesto), muebles: marcas(t.muebles), sala: marcas(t.sala),
      tarjeta: { quedan: numero(tarjeta.quedan), cobrado: texto(tarjeta.cobrado) },
      dia: { hoy: texto(dia.hoy), videos: numero(dia.videos), pistas: numero(dia.pistas) },
      leche: numero(t.leche), ganados: numero(t.ganados), entre: numero(t.entre), pase: SQ.paseLeido(t.pase),
    };
  };
  // los cupos empiezan de cero cada día
  const delDia = (t, hoy) => { if (t.dia.hoy !== hoy) t.dia = { hoy, videos: 0, pistas: 0 }; return t.dia; };
  // la tarjeta da lo suyo una vez al día; devuelve las monedas
  SQ.cobraTarjeta = (g, hoy) => {
    const t = g.tienda.tarjeta;
    if (!t.quedan || t.cobrado === hoy) return 0;
    t.quedan--; t.cobrado = hoy; g.monedas += SQ.PRODUCTOS.tarjeta.alDia;
    return SQ.PRODUCTOS.tarjeta.alDia;
  };
  // ¿se puede comprar ahora?
  SQ.sePuede = (g, id) => {
    const t = g.tienda;
    if (id === 'pase') return !t.pase.pago;
    if (id === 'tarjeta') return !t.tarjeta.quedan;
    const q = SQ.PRODUCTOS[id];
    if (q.trajes && q.trajes.every(k => t.trajes[k])) return false;   // ya los tiene todos
    return !(q.unaVez && t.comprado[id]);
  };
  const ENTREGA = {
    monedas: (g, v) => { g.monedas += v; },
    pistas: (g, v) => { g.pistasGratis += v; },
    traje: (g, v) => { g.tienda.trajes[v] = 1; SQ.viste(g, v); },
    trajes: (g, v) => { v.forEach(k => { g.tienda.trajes[k] = 1; }); },
    dorados: g => { for (const h of SQ.HUECOS) { g.tienda.muebles[h.id + '-3'] = 1; g.tienda.sala[h.id] = h.id + '-3'; } },
    dias: (g, v, hoy) => { g.tienda.tarjeta = { quedan: v, cobrado: '' }; SQ.cobraTarjeta(g, hoy); },
  };
  // compra (de mentira) un producto en euros y lo entrega; false si no tocaba
  SQ.compraProducto = (g, id, hoy) => {
    if (!SQ.PRODUCTOS[id] || !SQ.sePuede(g, id)) return false;
    for (const [que, v] of Object.entries(SQ.PRODUCTOS[id])) if (ENTREGA[que]) ENTREGA[que](g, v, hoy);
    g.tienda.comprado[id] = 1;
    if (id === 'leche' || id === 'jarra') g.tienda.leche++;
    if (id === 'pase') { g.tienda.pase.pago = true; SQ.paseEntrega(g); }
    return true;
  };
  SQ.compraTraje = (g, id) => {
    const q = SQ.TRAJES[id];
    if (!q || q.solo || g.tienda.trajes[id]) return false;
    g.tienda.trajes[id] = 1;
    SQ.viste(g, id);
    return true;
  };
  // se pone o, si ya lo lleva, se lo quita
  SQ.viste = (g, id) => {
    const { puesto } = g.tienda, de = SQ.TRAJES[id].de, lleva = puesto[de[0]] === id;
    for (const k of de) if (lleva) delete puesto[k]; else puesto[k] = id;
  };
  // un mueble: se paga con monedas la primera vez y luego se pone cuando se quiera. `n` es la opción (0 a 3)
  SQ.ponMueble = (g, hueco, n) => {
    const h = SQ.HUECOS.find(q => q.id === hueco), id = `${hueco}-${n}`, t = g.tienda;
    if (!h) return 'no';
    if (!t.muebles[id]) {
      if (!h.ops[n]) return 'no';
      if (g.monedas < h.ops[n][1]) return 'sin_monedas';
      g.monedas -= h.ops[n][1]; t.muebles[id] = 1;
    }
    t.sala[hueco] = id;
    return 'puesto';
  };
  SQ.quedanVideos = (g, hoy) => SQ.CUPOS.video.alDia - delDia(g.tienda, hoy).videos;
  SQ.cobraVideo = (g, hoy) => {
    if (SQ.quedanVideos(g, hoy) <= 0) return false;
    g.tienda.dia.videos++; g.monedas += SQ.CUPOS.video.monedas;
    return true;
  };
  // con «Sin anuncios», unas pocas pistas gratis al día (no sin límite: las pistas no tienen tope)
  SQ.quedanPistasDia = (g, hoy) => (g.tienda.comprado.sinAnuncios ? SQ.PRODUCTOS.sinAnuncios.pistasAlDia - delDia(g.tienda, hoy).pistas : 0);
  // al ganar un puzle: cuenta para el anuncio (nunca en la cocina) y para la oferta. Devuelve lo que toca enseñar
  SQ.trasGanar = (g, enCocina) => {
    const t = g.tienda, { entre, oferta } = SQ.CUPOS, sale = [];
    t.ganados++;
    if (!enCocina && !t.comprado.sinAnuncios && ++t.entre >= entre.cada) { t.entre = 0; sale.push('anuncio'); }
    else if (!t.tarjeta.quedan && t.ganados % oferta.cada === oferta.primera) sale.push('oferta');
    return sale;
  };
})();

;
// Fans of Squish · dominio · PASE: el túnel de 50 premios. Cada puzle pasado da una zanahoria (con tope al día), 3 abren un premio y dura dos
// meses. La fila gratis se cobra sola; la de pago, al comprarlo, incluido lo ya desenterrado. Puro: el día llega de fuera.
'use strict';
(() => {
  const numero = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const texto = v => (typeof v === 'string' ? v : '');
  SQ.paseLeido = leido => {
    const p = leido && typeof leido === 'object' ? leido : {};
    return { inicio: texto(p.inicio), dia: texto(p.dia), hoy: numero(p.hoy), zanahorias: numero(p.zanahorias), pago: p.pago === true, gratis: numero(p.gratis), conPase: numero(p.conPase) };
  };
  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  // si ha pasado la temporada, empieza otra; devuelve los días que quedan
  SQ.paseDias = (g, hoy) => {
    const t = g.tienda;
    if (!t.pase.inicio || dias(t.pase.inicio, hoy) >= SQ.PASE.dias) t.pase = { ...SQ.paseLeido(null), inicio: hoy };
    return SQ.PASE.dias - Math.max(0, dias(t.pase.inicio, hoy));
  };
  SQ.paseNivel = p => Math.min(SQ.PASE.premios, Math.floor(p.zanahorias / SQ.PASE.porPremio));
  const GRATIS = [{ monedas: 100 }, { pistas: 1 }, { monedas: 100 }, { pistas: 1 }, { mueble: true }];
  const PAGO = [{ monedas: 250 }, { pistas: 2 }, { monedas: 250 }, { pistas: 3 }, { mueble: true }];
  const UNICOS = { 11: { traje: 'buzo' }, 30: { traje: 'cocinero' } };
  // el premio del escalón `n` (de 1 a 50). Los muebles van saliendo por huecos
  SQ.premioPase = (n, deEse) => {
    const q = (deEse && UNICOS[n]) || (deEse ? PAGO : GRATIS)[(n - 1) % 5];
    if (!q.mueble) return q;
    const k = Math.floor((n - 1) / 5) + (deEse ? 4 : 0);
    return { mueble: [SQ.HUECOS[k % SQ.HUECOS.length].id, deEse ? 2 : 1] };
  };
  const YA = 150;   // si el mueble ya se tiene, monedas en su lugar
  function da(g, q) {
    g.monedas += q.monedas || 0; g.pistasGratis += q.pistas || 0;
    if (q.traje) g.tienda.trajes[q.traje] = 1;
    if (!q.mueble) return;
    const id = q.mueble.join('-');
    if (g.tienda.muebles[id]) g.monedas += YA; else g.tienda.muebles[id] = 1;
  }
  SQ.paseEntrega = g => {
    const p = g.tienda.pase, nivel = SQ.paseNivel(p);
    while (p.gratis < nivel) da(g, SQ.premioPase(++p.gratis, false));
    if (p.pago) while (p.conPase < nivel) da(g, SQ.premioPase(++p.conPase, true));
  };
  // la zanahoria de un puzle pasado; devuelve cuántos premios se abren
  SQ.paseSuma = (g, hoy) => {
    SQ.paseDias(g, hoy);
    const p = g.tienda.pase, antes = SQ.paseNivel(p);
    if (p.dia !== hoy) { p.dia = hoy; p.hoy = 0; }
    if (p.hoy >= SQ.PASE.alDia) return 0;
    p.hoy++; p.zanahorias++;
    SQ.paseEntrega(g);
    return SQ.paseNivel(p) - antes;
  };
})();

;
// Fans of Squish · dominio · PROGRESO: lo que se guarda de quien juega. Lo leído de fuera (el móvil o la nube) se repasa campo a campo: lo
// que no vale se queda como al empezar.
'use strict';
SQ.progreso = (leido, total, reglas) => {
  const g = leido && typeof leido === 'object' ? leido : {};
  const numero = (v, base) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : base);
  const lista = (v, tope) => Array.from({ length: total }, (_, i) => Math.min(tope, numero(Array.isArray(v) ? v[i] : 0, 0)));
  return {
    monedas: numero(g.monedas, reglas.monedas), racha: numero(g.racha, 0), record: numero(g.record, 0), recordHuerto: numero(g.recordHuerto, 0),
    estrellas: lista(g.estrellas, 3), corona: lista(g.corona, 1),
    sabe: g.sabe && typeof g.sabe === 'object' ? { ...g.sabe } : {},   // las manías ya descubiertas, por especie
    // lo de la tarea 1066: cofres de tramo ya abiertos, pistas de regalo, la siesta, el puzle de hoy y la trastada
    cofres: lista(g.cofres, 1), pistasGratis: numero(g.pistasGratis, 0),
    seguidos: numero(g.seguidos, 0), ultimo: numero(g.ultimo, 0), dormidos: numero(g.dormidos, 0), dobles: numero(g.dobles, 0),
    hoy: typeof g.hoy === 'string' ? g.hoy : '', dias: numero(g.dias, 0), trastada: typeof g.trastada === 'string' ? g.trastada : '',
    musica: g.musica !== false, tunel: numero(g.tunel, 0),   // cuántos túneles del huerto lleva: van cambiando
    // para el ranking del puzle de hoy (dominio/marca-hoy.js): el reloj a medias, el día que ya no cuenta y la marca por subir
    reloj: g.reloj && typeof g.reloj.dia === 'string' ? { dia: g.reloj.dia, s: numero(g.reloj.s, 0) } : null,
    hoyFuera: typeof g.hoyFuera === 'string' ? g.hoyFuera : '',
    marcaHoy: g.marcaHoy && typeof g.marcaHoy.dia === 'string' && g.marcaHoy.s >= 1 && g.marcaHoy.e >= 1 ? { dia: g.marcaHoy.dia, s: numero(g.marcaHoy.s, 1), e: Math.min(3, numero(g.marcaHoy.e, 1)) } : null,
    nombre: typeof g.nombre === 'string' ? g.nombre : '',   // el del ranking
    tienda: SQ.tiendaLeida(g.tienda),   // compras, trajes, muebles y pase (tarea 1070)
    album: SQ.albumLeido(g.album),   // lo visto y cobrado del álbum (tarea 1086)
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
// Fans of Squish · dominio · DESCANSO: lo que se hace para que no empache (tarea 1066): el cofre de cada tramo, el cansancio y la siesta, y el
// puzle de hoy. Recibe lo guardado, la hora y las reglas; devuelve lo que cambia y no guarda nada.
'use strict';
(() => {
  const dos = v => String(v).padStart(2, '0');
  // el día de quien juega, a partir de la hora en milisegundos
  SQ.dia = ahora => { const f = new Date(ahora); return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`; };
  // un azar que sale igual para todo el mundo con el mismo texto: así el puzle de hoy es el mismo
  SQ.azarDe = texto => {
    let q = [...texto].reduce((s, c) => Math.imul(s ^ c.charCodeAt(0), 16777619), -2128831035);
    return () => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  // el cofre que toca al pasar el puzle `n`, si es el último de su tramo, están los diez hechos y no se había abierto
  SQ.cofreDeTramo = ({ estrellas, cofres }, n, { largo, monedas, pistas }) => {
    const t = Math.floor(n / largo), desde = t * largo, suyos = estrellas.slice(desde, desde + largo);
    if (n < 0 || (n + 1) % largo || cofres[t] || suyos.length < largo || !suyos.every(q => q)) return null;
    return { tramo: t, desde: desde + 1, hasta: desde + largo, monedas, pistas };
  };
  // los puzles seguidos tras ganar uno: una pausa larga los pone a cero. `sueno`: ya toca siesta
  SQ.cansancio = ({ seguidos, ultimo }, ahora, { niveles, minutos }) => {
    const van = (ahora - ultimo >= minutos * 60000 ? 0 : seguidos) + 1;
    return { seguidos: van, ultimo: ahora, sueno: van >= niveles };
  };
  // true si se les dejó dormir y ya ha pasado la siesta entera
  SQ.haDormido = ({ dormidos }, ahora, { minutos }) => !!dormidos && ahora - dormidos >= minutos * 60000;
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
// Fans of Squish · dominio · RETO DEL HUERTO: cuál toca en cada ronda. Los puzles del huerto son demasiado grandes para crearlos en el móvil, así
// que salen de un banco (datos/reto-huerto-*.js) en cuatro escalones: uno cada cuatro rondas. El azar llega de fuera.
'use strict';
SQ.RONDAS_POR_ESCALON = 4;
// la ronda i (la primera es la 0); `jugados`, los que ya han salido en esta partida: no repite hasta gastar el escalón
SQ.rondaHuerto = (i, jugados, azar) => {
  const banco = SQ.RETO_HUERTO[Math.min(SQ.RETO_HUERTO.length - 1, Math.floor(i / SQ.RONDAS_POR_ESCALON))];
  const nuevos = banco.filter(l => !jugados.includes(l)), donde = nuevos.length ? nuevos : banco;
  return donde[Math.min(donde.length - 1, Math.floor(azar() * donde.length))];
};

;
// Fans of Squish · dominio · RETO A UN AMIGO (tarea 1068): lo que viaja en el enlace (qué puzle, en cuánto y con cuántas estrellas) y quién gana.
// Sin cuenta ni servidor: todo va en la dirección, así que lo que llega se repasa entero y lo que no vale se descarta.
'use strict';
(() => {
  const TOPE = 3600, LARGO = 16;
  const entero = (v, min, max) => (/^\d{1,4}$/.test(v || '') && +v >= min && +v <= max ? +v : null);
  const limpia = nombre => String(nombre || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, LARGO);
  // `n`: el puzle (desde 0) o -2, el de hoy, que entonces lleva su `dia`
  SQ.enlaceReto = (base, { n, dia, s, e, de }) => {
    const datos = new URLSearchParams({ reto: n === -2 ? 'hoy' : n + 1, ...(n === -2 ? { dia } : {}), s, e });
    if (limpia(de)) datos.set('de', limpia(de));
    return `${base}?${datos}`;
  };
  SQ.leeReto = (busca, total) => {
    const q = new URLSearchParams(busca), hoy = q.get('reto') === 'hoy', nivel = hoy ? null : entero(q.get('reto'), 1, total);
    const s = entero(q.get('s'), 1, TOPE), e = entero(q.get('e'), 1, 3), dia = q.get('dia');
    if (s === null || e === null || (hoy ? !/^\d{4}-\d{1,2}-\d{1,2}$/.test(dia || '') : nivel === null)) return null;
    return { n: hoy ? -2 : nivel - 1, ...(hoy ? { dia } : {}), s, e, de: limpia(q.get('de')) };
  };
  // igual que en el ranking: mandan las estrellas y, si empatan, el tiempo
  SQ.duelo = (mio, suyo) => {
    const dif = mio.e - suyo.e || suyo.s - mio.s;
    return dif > 0 ? 'ganas' : dif < 0 ? 'pierdes' : 'empate';
  };
  SQ.segundos = crono => Math.min(TOPE, Math.max(1, Math.round(crono)));
})();

;
// Fans of Squish · dominio · MARCA DE HOY (tarea 1068): qué puzle de hoy cuenta para el ranking y la liga. Solo el primero que se acaba, sin pista;
// el reloj se guarda para que salir y volver a entrar no lo ponga a cero.
'use strict';
// lo ya gastado en el puzle de ese día
SQ.relojDeHoy = (g, dia) => (g.reloj && g.reloj.dia === dia ? g.reloj.s : 0);
// ese día ya no cuenta: se pidió pista o ya se acabó una vez
SQ.sinMarca = (g, dia) => g.hoyFuera === dia;
// la marca que se apunta al acabarlo; null si ya no cuenta
SQ.marcaDeHoy = (g, { dia, s, e }) => (SQ.sinMarca(g, dia) ? null : { dia, s, e });

;
// Fans of Squish · dominio · ÁLBUM (tarea 1086): qué se ha visto, qué le falta a cada página y cuándo se cobra. `album` es lo guardado:
// { visto: {ficha:1}, nuevo: {ficha:1}, cobrado: {pagina:1} }.
'use strict';
SQ.albumLeido = leido => {
  const g = leido && typeof leido === 'object' ? leido : {};
  const marcas = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([, q]) => q).map(([k]) => [k, 1]));
  return { visto: marcas(g.visto), nuevo: marcas(g.nuevo), cobrado: marcas(g.cobrado) };
};
(() => {
  const HUERTO = { girar: l => l.gira, agujeros: l => l.agujeros, zanahorias: l => l.brotes, setas: l => l.setas, barro: l => l.barro, oscuro: l => l.oscuro, calabaza: l => l.calabaza, sol: l => l.sombra };
  const hay = v => (Array.isArray(v) ? v.length > 0 : !!v);
  // la ficha de la página: las variantes van por su nombre y las demás, por su especie
  const fichaDe = k => (SQ.ANIMALES[k].huerto ? k : SQ.especie(k));
  // todo lo que enseña un puzle: sus animales (y sus piezas) y sus trucos
  SQ.albumDePuzle = l => {
    const piezas = Object.keys(l.ks), trucos = Object.keys(HUERTO).filter(t => hay(HUERTO[t](l)));
    return [...new Set([...piezas, ...piezas.map(fichaDe), 'arrastrar', 'acariciar', ...(hay(l.tapa) ? ['trastos'] : []), ...trucos])];
  };
  // apunta lo de un puzle que se abre; lo que no estaba sale como nuevo. Devuelve si cambió algo
  SQ.albumApunta = (album, l) => {
    const nuevas = SQ.albumDePuzle(l).filter(q => !album.visto[q]);
    for (const q of nuevas) album.visto[q] = album.nuevo[q] = 1;
    return nuevas.length > 0;
  };
  // lo jugado antes de que hubiera álbum también cuenta, sin marcarlo como nuevo
  SQ.albumDeAntes = (album, estrellas, puzles) => {
    puzles.forEach((l, i) => { if (estrellas[i]) for (const q of SQ.albumDePuzle(l)) album.visto[q] = 1; });
  };
  SQ.albumPagina = (album, pagina) => {
    const tengo = pagina.fichas.filter(q => album.visto[q]).length;
    return { tengo, de: pagina.fichas.length, cobrada: !!album.cobrado[pagina.id], lista: tengo === pagina.fichas.length && !album.cobrado[pagina.id] };
  };
  SQ.albumHayPremio = album => SQ.ALBUM_PAGINAS.some(p => SQ.albumPagina(album, p).lista);
  // cobra una página completa una sola vez; devuelve las monedas dadas
  SQ.albumCobra = (guarda, id) => {
    const p = SQ.ALBUM_PAGINAS.find(q => q.id === id);
    if (!p || !SQ.albumPagina(guarda.album, p).lista) return 0;
    guarda.album.cobrado[id] = 1;
    guarda.monedas += p.premio;
    return p.premio;
  };
  // los últimos puzles de 3 estrellas en que salió: son sus fotos
  SQ.albumFotos = (estrellas, puzles, ficha, cuantas = 2) => puzles
    .map((l, i) => ({ n: i, piezas: Object.keys(l.ks) }))
    .filter(q => estrellas[q.n] === 3 && q.piezas.some(k => fichaDe(k) === ficha))
    .slice(-cuantas);
  // el primer puzle abierto que tenga el truco, para jugarlo; -1 si no hay ninguno
  SQ.albumPuzleDe = (puzles, truco, vale) => puzles.findIndex((l, i) => vale(i) && SQ.albumDePuzle(l).includes(truco));
})();

;
// Fans of Squish · aplicación · ESTADO: lo que está pasando ahora (SQ.E) y las preguntas que se le hacen. Los animales son objetos de
// adaptadores/animal.js; aquí solo se miran sus datos (dónde están, si están puestos, si están contentos).
'use strict';
SQ.E = {
  escena: '', todos: [], A: [],           // qué pantalla hay, todos los animales y los de este puzle
  n: 0, puzle: null, reto: null, ronda: null,   // número (-1 en el reto) y datos del puzle; del reto, { r, vidas, ganado, antes } y su último puzle
  base: null, huerto: false,              // el puzle como empieza (en el huerto cambia al jugar) y si es del huerto
  cabe: SQ.H, alto: SQ.H, encuadrado: SQ.H,                 // casillas de alto que caben con el tablero a lo ancho (interfaz/lienzo.js) y las que se ven
  z: 1, talla: 1, OX: 0.5, OY: 2.1, x0: 0, x1: 6, suelo: 11.5,   // desde dónde se mira (dominio/encuadre.js)
  suj: null,                              // lo que hay cogido: { a, x, y, modo... }
  lio: null, cola: [], lios: 0, ayuda: false, pistas: 0,   // el lío en marcha, los que esperan turno, cuántos van, si se usó la pista y cuántas
  vuelos: [], tun: null, fin: null, hechas: 0, entrada: 0,
  topo: null, iris: 1,                    // el topo del huerto y cuánto se ha abierto el círculo al salir de su túnel
  tau: 0, tiembla: 0, tab: { s: 1, oculto: false }, mano: { quieto: 0, t: 0 },
  part: [], tiros: [], humos: [], bums: [], papel: [], charcos: [{ t: 9, a: null }, { t: 9, a: null }],   // corazones, basura, humo, explosiones, confeti y charcos
  guarda: null,                           // el progreso (dominio/progreso.js)
  crono: 0, marca: 0, duelo: null, diaHoy: '',   // segundos en este puzle, el último cuadro contado y el reto de un amigo que se está jugando
  pendiente: [],                          // cofre, mimos y siesta que se enseñan al salir de la fiesta (aplicacion/descanso.js)
};
SQ.libre = () => SQ.E.escena === 'juego' && !SQ.E.lio && !SQ.E.vuelos.length && SQ.E.entrada <= 0;
SQ.puestos = () => Object.fromEntries(SQ.E.A.filter(a => a.puesto).map(a => [a.k, a.puesto]));
SQ.sitio = (a, p) => [SQ.E.OX + p[1] + a.w / 2, SQ.E.OY + p[0] + a.h / 2];
// qué pasaría si se soltara aquí: su casilla, sus casillas, si hay alguna dentro, si la mitad está dentro
// y dónde acaba (`va`: ahí mismo, donde lo lance una seta, o null si no cabe)
SQ.prueba = a => {
  const { E } = SQ, l = E.puzle, puestos = SQ.puestos();
  const sitio = SQ.conGiro(Math.round(a.y - E.OY - a.h / 2), Math.round(a.x - E.OX - a.w / 2), a.giro), c = SQ.celdas(a.k, sitio);
  const den = c.filter(([r, q]) => r >= 0 && q >= 0 && r < l.R && q < l.C).length;
  return { sitio, c, den, sobre: den * 2 >= c.length, va: SQ.destino(l, a.k, sitio, puestos) };
};
SQ.salva = () => SQ.puertos.almacen.salva(SQ.E.guarda);

;
// Fans of Squish · aplicación · GIRAR: un toque da a un animal un cuarto de vuelta. En el suelo gira siempre; en el tablero, si ahí le cabe.
'use strict';
SQ.ponGiro = (a, giro) => { a.giro = giro; [a.w, a.h] = SQ.medida(a.k, giro); a.c = SQ.forma(a.k, giro); };
SQ.conGiro = (r, c, giro) => (giro ? [r, c, giro] : [r, c]);
(() => {
  // dónde queda si gira sobre su centro: el hueco que mejor le pilla, o null
  function encima(a, giro) {
    const { E } = SQ, [w, h] = SQ.medida(a.k, giro), r = a.y - E.OY - h / 2, c = a.x - E.OX - w / 2, puestos = SQ.puestos();
    const cerca = [[Math.floor(r + 0.01), Math.floor(c + 0.01)], [Math.floor(r + 0.01), Math.ceil(c - 0.01)], [Math.ceil(r - 0.01), Math.floor(c + 0.01)], [Math.ceil(r - 0.01), Math.ceil(c - 0.01)]];
    const sitio = cerca.find(([y, x]) => SQ.cabe(E.puzle, a.k, SQ.conGiro(y, x, giro), puestos));
    return sitio ? SQ.conGiro(...sitio, giro) : null;
  }
  SQ.gira = a => {
    const { voz } = SQ.puertos, giro = (a.giro + 1) % 4, sitio = a.puesto && encima(a, giro);
    if (a.puesto && !sitio) { a.susto = 0.6; a.b.golpe(a.x, a.y, 2); voz.habla(a.k, 'no'); return; }
    SQ.ponGiro(a, giro); a.quiereAng += Math.PI / 2;
    SQ.E.mano.visto = true; SQ.E.mano.quieto = 0;
    voz.giro(); a.brinco = 0.3;
    a.mareado = Math.min(3, a.mareado + 0.75);   // se marea un poco; cuantas más vueltas seguidas, más. Es solo gracia
    if (sitio) SQ.encaja(a, sitio); else SQ.alSuelo(a);
  };
  SQ.sigueGiro = (a, dt) => { a.ang += (a.quiereAng + SQ.ladea(a) - a.ang) * Math.min(1, dt * 16); a.mareado = Math.max(0, a.mareado - dt); };
})();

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
    else if (SQ.completo(E.puzle, puestos)) SQ.gana();
    else if (E.A.every(a => a.puesto)) SQ.burlaTopo();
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
// Fans of Squish · aplicación · ENSEÑA: que a los animales se les gira y que las zanahorias enterradas se arrancan, sin una palabra. En el
// primer puzle del huerto, bocadillo y mano; en los dos siguientes, solo el bocadillo; después nada, y si te atascas ladea la cabeza al que le toca.
'use strict';
(() => {
  const CON_MANO = 1, CON_BOCADILLO = 3, ATASCO = 14;
  const jugando = E => E.escena === 'juego' && E.huerto && !E.suj && !E.reto && SQ.libre();
  const enElHuerto = E => E.n - SQ.HABITACIONES[1].desde;
  // de las soluciones guardadas, la que más se parece a lo que ya hay puesto
  function laSuya({ sol }, puestos) {
    const iguales = s => Object.keys(puestos).filter(k => s[k] && String(SQ.celdas(k, s[k])) === String(SQ.celdas(k, puestos[k]))).length;
    return sol && sol.reduce((mejor, s) => (iguales(s) > iguales(mejor) ? s : mejor));
  }
  // el primero sin colocar que, tal como está girado, no encaja en ella
  function leFalta(E) {
    const sol = laSuya(E.base, SQ.puestos());
    return sol && E.A.find(a => !a.puesto && sol[a.k] && String(SQ.forma(a.k, a.giro)) !== String(SQ.forma(a.k, sol[a.k][2] || 0)));
  }
  SQ.pideGirar = a => { const { E } = SQ; return jugando(E) && enElHuerto(E) < CON_BOCADILLO && leFalta(E) === a; };
  SQ.ladea = a => { const { E } = SQ; return jugando(E) && enElHuerto(E) >= CON_BOCADILLO && E.mano.quieto > ATASCO && leFalta(E) === a ? Math.sin(E.tau * 2.6) * 0.3 : 0; };
  // a dónde señala la mano: { a } al animal que hay que tocar, { brote } a la zanahoria de la que tirar, o null
  SQ.senala = () => {
    const { E } = SQ;
    if (!jugando(E) || E.mano.t < 0.7) return null;
    const a = enElHuerto(E) < CON_MANO && leFalta(E);
    if (a) return { a };
    const l = E.puzle;
    return !E.mano.visto && E.n === SQ.PUZLES.findIndex(p => p.tirones) && SQ.puedeTirar(l, l.brotes[0]) ? { brote: l.brotes[0] } : null;
  };
})();

;
// Fans of Squish · aplicación · HUERTO: lo que pasa en el tablero mientras se juega (zanahorias que salen, el topo que cambia de agujero, la
// calabaza que crece) y los líos que solo hay aquí. Las reglas están en dominio/huerto.js; cómo se ve, en adaptadores/huerto/.
'use strict';
// lo que el puzle tiene de vivo ahora, para pintarlo: la sombra (en la fiesta sale el sol para todos), la calabaza, dónde asoma el topo y dónde se rebozan
SQ.vivoHuerto = () => {
  const { E } = SQ, l = E.puzle, puestos = SQ.puestos();
  return { sombra: l.sombra ? (E.escena === 'fiesta' ? new Set() : SQ.enSombra(l, puestos)) : null, grande: SQ.calabazaGrande(l, puestos), topo: l.agujeros ? SQ.dondeTopo(l, puestos) : null };
};
SQ.montaHuerto = () => {
  const { E } = SQ;
  E.topo = E.huerto ? SQ.creaTopo(E) : null;
  if (E.huerto) SQ.puertos.escena.vivo(SQ.vivoHuerto());
};
// después de colocar a uno: CrazyBunny arranca las zanahorias que toca
SQ.cambiaHuerto = a => {
  const { E } = SQ;
  if (!E.huerto) return;
  const salen = SQ.arranca(E.puzle, a.k, a.puesto);
  E.puzle = SQ.trasPoner(E.puzle, a.k, a.puesto);
  salen.forEach((q, i) => SQ.puertos.escena.saca(q, i * 0.12));
  if (salen.length) { SQ.puertos.voz.pop(); SQ.corazones(a, 2 + salen.length); }
};
SQ.tiraZanahoria = q => {
  const { E } = SQ;
  E.puzle = SQ.tira(E.puzle, q);
  SQ.puertos.escena.saca(q, 0); SQ.puertos.voz.pop(); SQ.puertos.voz.tono(260, 880, 0.18, 0.25);
};
// el dedo en una casilla sin animal: saca la zanahoria si aún queda un tirón; si no, el trasto da un botecito
SQ.tocaSuelo = (r, c) => {
  if (SQ.puedeTirar(SQ.E.puzle, [r, c])) SQ.tiraZanahoria([r, c]); else SQ.puertos.escena.saltaTrasto(r, c);
};
SQ.sigueHuerto = dt => {
  const { E } = SQ;
  if (!E.huerto || E.escena === 'tunel') return;
  const vivo = SQ.vivoHuerto();
  SQ.puertos.escena.vivo(vivo, dt);
  if (E.escena === 'juego' || E.escena === 'fiesta') SQ.sigueTopo(E, vivo.topo, dt);
};
(() => {
  const llora = (a, cara, voz) => { a.cara = cara; a.salto = Math.abs(Math.sin(SQ.E.tau * 14)) * 0.08; if (voz) SQ.puertos.voz.habla(a.k, 'no'); };
  // pringado: se sacude y salpica de barro
  function barro(a) {
    let n = 0;
    return {
      dur: 1.9,
      empieza() { SQ.puertos.voz.ruido(0.3, 700, 160, 0.5); },
      paso(t) {
        a.sucio = Math.min(1, t * 3); a.gy = Math.sin(t * 34) * 0.16 * (t < 1.5 ? 1 : 0);
        llora(a, t < 1.4 ? 'apre' : 'enfado');
        if (t > n * 0.3 && n < 5) { n++; SQ.puertos.escena.salpica(a.x, a.y); SQ.puertos.voz.ruido(0.1, 900, 260, 0.25); }
      },
      acaba() {},
    };
  }
  // MechaVaca al sol se recalienta; MeerCat a la sombra se queda frita
  function sol(a) {
    let n = 0;
    if (a.k === 'meer') return { dur: 1.7, empieza() { SQ.puertos.voz.tono(420, 150, 0.9, 0.16); }, paso(t) { a.cara = 'cerr'; a.gy = Math.sin(t * 2.4) * 0.12; a.sueno = 1; }, acaba() {} };
    return {
      dur: 2.1,
      empieza() { SQ.puertos.voz.habla('cow', 'no'); },
      paso(t) {
        a.cara = t < 1.6 ? 'apre' : 'mareo'; a.rojo = Math.min(1, t) * (t < 1.7 ? 1 : 0.4); a.tiembla = t < 1.6;
        if (t > n * 0.35) { SQ.E.humos.push({ x: a.x + (n % 2 ? 0.5 : -0.5), y: a.y - 0.4, t: 0 }); n++; SQ.puertos.voz.ruido(0.25, 3200, 1500, 0.12); }
      },
      acaba() { a.rojo = 0; },
    };
  }
  const PROPIOS = { barro, sol }, COMO = { conejoN: 'bunny', sqA: 'sq', zorroB: 'fox', castorV: 'beaver', mapacheD: 'coon', huronR: 'huron' };
  SQ.lioDe = a => PROPIOS[SQ.porque(SQ.E.puzle, a.k, SQ.puestos())] || SQ.LIOS[COMO[a.k] || SQ.especie(a.k)];
})();

;
// Fans of Squish · aplicación · TOPO: el minero dormilón. Duerme en su rincón o, si hay agujeros, asoma por ellos y se burla. Aquí solo están
// sus datos (dónde está, qué cara pone); lo dibuja adaptadores/huerto/topo.js.
'use strict';
(() => {
  const ENTRA = 0.16, SALE = 0.30, CELDA = 0.50;
  const sitioDe = (E, q) => (q ? [E.OX + q[1] + 0.5, E.OY + q[0] + 0.62, CELDA] : SQ.rincon(E));
  SQ.creaTopo = E => {
    const donde = E.puzle.agujeros ? SQ.dondeTopo(E.puzle, SQ.puestos()) : null, [x, y, tam] = sitioDe(E, donde);
    return { x, y, tam, s: tam, sy: 1, gy: 0, bota: 0, cara: donde ? 'base' : 'dormido', tiembla: false, ve: true, donde: String(donde), cambia: 0, risa: 0, casa: SQ.rincon(E) };
  };
  // se mete en la tierra y sale por otro sitio
  function cambia(E, u, meta, dt) {
    u.cambia += dt;
    if (u.cambia < ENTRA) { u.s = Math.max(0.001, u.tam * (1 - u.cambia / ENTRA)); u.cara = 'susto'; return; }
    if (u.donde !== String(meta)) { [u.x, u.y, u.tam] = sitioDe(E, meta); u.donde = String(meta); SQ.puertos.escena.terrones(u.x, u.y, 8, 2.4); SQ.puertos.voz.pop(); }
    const k = Math.min(1, (u.cambia - ENTRA) / SALE);
    u.s = Math.max(0.001, u.tam * SQ.suave(Math.min(1, k * 1.4))); u.sy = 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k); u.cara = meta ? 'feliz' : 'susto';
    if (k >= 1) { u.cambia = 0; u.sy = 1; }
  }
  function quieto(E, u, meta, dt) {
    u.risa = Math.max(0, u.risa - dt);
    u.bota = u.risa > 0 ? Math.abs(Math.sin(u.risa * 13)) * 0.35 : 0;
    if (u.risa > 0) u.cara = 'loco'; else u.cara = meta ? (Math.sin(E.tau * 0.9) > 0.8 ? 'feliz' : 'base') : 'dormido';
  }
  // recién salido del túnel, cae del techo en su sitio
  function aterriza(E, u, dt) {
    u.cae -= dt;
    const k = SQ.entre(u.cae / 0.45, 0, 1);
    u.bota = k * (2 - k) * 7; u.gy = k * 7; u.cara = 'loco'; u.sy = 1.1;
    if (u.cae > 0) return;
    Object.assign(u, { bota: 0, gy: 0, sy: 1, cara: 'apre' });
    E.tiembla = 0.16; SQ.puertos.voz.chof(); SQ.puertos.escena.terrones(u.x, u.y, 10, 2.8);
  }
  SQ.sigueTopo = (E, meta, dt) => {
    const u = E.topo;
    if (u.cae > 0) { aterriza(E, u, dt); return; }
    if (u.cambia > 0 || u.donde !== String(meta)) cambia(E, u, meta, dt); else quieto(E, u, meta, dt);
  };
  // están todos, pero aún le queda algún agujero: se parte de risa
  SQ.burlaTopo = () => {
    const { E } = SQ;
    if (!E.topo) return;
    E.topo.risa = 1.4;
    SQ.puertos.voz.tono(520, 760, 0.12, 0.2, 'triangle'); SQ.puertos.voz.tono(420, 640, 0.3, 0.16, 'triangle');
  };
})();

;
// Fans of Squish · aplicación · PARTIDA: poner un puzle, el Reto sin fin y el turno de cada lío.
'use strict';
// la pantalla ha cambiado de alto con un puzle abierto: los que esperan y el topo se recolocan; los puestos no se mueven. Se mira en cada
// cuadro: con un animal cogido o en otra pantalla, espera a que se suelte o se vuelva
SQ.reencuadra = () => {
  const { E } = SQ;
  if (E.alto === E.encuadrado || E.escena !== 'juego' || E.suj) return;
  E.encuadrado = E.alto;
  E.suelo = SQ.encuadre(E.base, E.alto).suelo;
  const espera = SQ.esperaDe(E.base, E.alto);
  E.talla = espera.talla;
  for (const a of E.A) { a.en = espera.donde[a.k]; if (!a.puesto) { [a.x, a.y] = a.en; a.talla = E.talla; } }
  if (!E.topo) return;
  E.topo.casa = SQ.rincon(E);
  if (E.topo.donde === 'null') [E.topo.x, E.topo.y] = E.topo.casa;
};
SQ.coloca = (l, n) => {
  const { E } = SQ, { escena, pantalla, musica } = SQ.puertos, repite = l === E.base;
  const sigue = repite && E.escena === 'juego';   // «Repetir» a medias no pone el cronómetro a cero
  E.alto = E.encuadrado = SQ.altoPara(l, E.cabe);
  Object.assign(E, { n, ...SQ.encuadre(l, E.alto), base: l, huerto: !!l.tema, pistas: repite ? E.pistas : 0, lio: null, suj: null, fin: null, tun: null, lios: 0, ayuda: false, crono: sigue ? E.crono : 0 });
  Object.assign(E, { part: [], bums: [], tiros: [], humos: [], vuelos: [], papel: [], cola: [], mano: { quieto: 0, t: 0, visto: false } });
  for (const a of E.todos) a.b.ve(false);
  E.A = Object.keys(l.ks).map(k => E.todos.find(a => a.k === k));
  if (!repite) for (const a of E.A) a.gesto();   // al repetir, cada uno sigue como estaba
  E.puzle = l;
  if (SQ.puertos.album && SQ.albumApunta(E.guarda.album, l)) SQ.salva();
  const espera = SQ.esperaDe(l, E.alto);
  E.talla = espera.talla;
  for (const a of E.A) { a.en = espera.donde[a.k]; SQ.ponGiro(a, 0); a.reset(); a.talla = E.talla; }
  escena.tablero(l, E.OX, E.OY);
  E.tab.oculto = false; E.tab.hueco = 0;
  for (const q of E.charcos) { q.t = 9; q.a = null; }
  SQ.montaHuerto();
  SQ.seAcabaLaSiesta();
  pantalla.cartel(E);
  musica.entra(E.huerto ? 'huerto' : 'cocina'); musica.llena(0);
};
// los animales caen del techo, uno detrás de otro
SQ.abrePuzle = (l, n) => {
  const { E } = SQ;
  SQ.coloca(l, n);
  SQ.muestra('juego');
  E.entrada = 0.55 + E.A.length * 0.13; E.tab.s = 0.001; E.tab.t = 0;
  E.A.forEach((a, j) => { a.b.ve(false); a.cae = -0.18 - j * 0.13; });
};
SQ.abre = n => {
  const l = SQ.PUZLES[n], { huerto } = SQ.puertos;
  if (!l.tema || huerto.listo) { SQ.abrePuzle(l, n); return; }
  if (SQ.E.escena !== 'inicio') SQ.alInicio();
  huerto.pide(() => SQ.abre(n));   // aún no ha llegado: se abre en cuanto esté
};
SQ.abreRonda = l => {
  const { E } = SQ;
  if (E.reto.huerto) E.reto.jugados.push(l); else E.ronda = l;   // el último de la cocina, para no repetir animales
  SQ.abrePuzle(l, -1);
};
// un Reto por habitación, cada uno con su récord
SQ.abreReto = (huerto = false) => {
  const { E } = SQ, puerto = SQ.puertos.huerto;
  if (huerto && !puerto.listo) { puerto.pide(() => SQ.abreReto(true)); return; }
  E.duelo = null;
  E.reto = { r: 1, vidas: AJUSTES.reglas.reto.vidas, ganado: 0, huerto, jugados: [], antes: E.guarda[SQ.campoRecord(huerto)] };
  SQ.abreRonda(SQ.siguienteRonda(0));
};
SQ.campoRecord = huerto => (huerto ? 'recordHuerto' : 'record');
SQ.siguienteRonda = i => {
  const { E } = SQ, { azar } = SQ.puertos;
  return E.reto.huerto ? SQ.rondaHuerto(i, E.reto.jugados, azar) : SQ.ronda(i, i ? E.puzle : E.ronda, azar);
};
// el reto de un amigo: el mismo puzle, y al ganar se compara
SQ.abreDuelo = duelo => {
  const { E } = SQ;
  E.reto = null; E.duelo = duelo;
  if (duelo.n === -2) SQ.abreHoy(); else SQ.abre(duelo.n);
};
SQ.muestra = escena => { SQ.E.escena = escena; if (escena !== 'fiesta') SQ.puertos.escena.estrellas.quita(); SQ.puertos.pantalla.muestra(escena, SQ.E); };
// sin puerto `huerto` (no llega a montarse) el juego acaba en la cocina
SQ.existe = cual => !cual || !!SQ.puertos.huerto;
// quien prueba la alfa entra en todas las habitaciones (SQ.puertos.todoAbierto); los demás, con sus estrellas
SQ.abierta = cual => SQ.existe(cual) && (!!SQ.puertos.todoAbierto || !SQ.faltanEstrellas(cual, SQ.E.guarda.estrellas));
SQ.seAbre = n => SQ.abierta(SQ.habitacionDe(n));
SQ.alInicio = () => {
  SQ.guardaReloj();
  if (SQ.E.reto) SQ.puertos.ranking.sube();   // si se sale a medias, el récord también cuenta
  Object.assign(SQ.E, { reto: null, duelo: null, suj: null, vuelos: [], pendiente: [] });   // nada a medias: soltar o aterrizar desde el inicio daría por ganado el puzle
  SQ.puertos.musica.entra('cocina');
  SQ.abreCasa();
  SQ.muestra('inicio');
  SQ.despierta();
  SQ.dineroEnCasa();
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
  E.lio = { l: SQ.lioDe(a)(a), t: 0, a, espera: 0.25 };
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
    const campo = SQ.campoRecord(E.reto.huerto);
    E.guarda[campo] = Math.max(E.guarda[campo], r);
    E.reto.sig = SQ.siguienteRonda(r);
    return { pago: premio.pago, vida: premio.vida };
  }
  function ganaPuzle(E) {
    const { guarda, n, hechas, ayuda } = E, premio = SQ.premioPuzle(guarda, { n, hechas, ayuda, limpio: !E.lios && !ayuda }, AJUSTES.reglas);
    guarda.racha = premio.racha; guarda.estrellas[n] = premio.mejor;
    if (premio.corona) guarda.corona[n] = 1;
    SQ.descansoGana(E, premio);
    return premio;
  }
  // lo que se puede mandar a un amigo (sin pista, que si no el tiempo no dice nada) y, si se venía de su reto, quién ha ganado
  function marca(E) {
    if (E.reto || E.ayuda) return { mia: null, duelo: null };
    const mia = { n: E.n, s: SQ.segundos(E.crono), e: E.hechas, ...(E.n === -2 ? { dia: E.diaHoy } : {}) };
    const d = E.duelo && E.duelo.n === E.n ? E.duelo : null;
    return { mia, duelo: d && { que: SQ.duelo(mia, d), de: d.de, suyo: d.s, mio: mia.s } };
  }
  SQ.gana = () => {
    const { E } = SQ, { voz, musica, pantalla, azar } = SQ.puertos;
    E.hechas = SQ.estrellas(E.puzle, SQ.puestos());
    const premio = E.reto ? ganaRonda(E) : E.n === -2 ? SQ.ganaHoy(E) : ganaPuzle(E);
    E.guarda.monedas += premio.pago;
    SQ.dineroGana(E);
    SQ.salva();
    if (E.n === -2 && !E.reto) SQ.puertos.ranking.sube();
    E.fin = { pago: premio.pago, t: 0, sale: 0, ...marca(E) };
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
    while (fin.sale < toca) { SQ.puertos.pantalla.saleEstrella(fin.sale); SQ.puertos.escena.estrellas.sale(fin.sale); SQ.puertos.voz.campana(fin.sale); fin.sale++; }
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
    if (!reto && hechas === 3) SQ.puertos.pantalla.foto(); else if (reto) SQ.alTunel('ronda'); else SQ.siguiente(n);
  };
  // tras la fiesta (y la foto): primero el descanso que toque; del puzle de hoy se vuelve al inicio
  SQ.siguiente = n => SQ.trasDescansar(() => SQ.trasVender(() => (n === -2 ? SQ.puertos.descansoUi.hoy(SQ.E, SQ.alInicio) : SQ.alTunel(n + 1))));
  const COLORES = ['#ff5a4d', '#ffb41f', '#3ecf5a', '#2fb7d8', '#ff7fb0', '#fff3a8'];
  SQ.papelitos = (cuantos, azar) => Array.from({ length: cuantos }, (_, i) => ({ x: azar() * SQ.W, y: -azar() * 5, v: 2.2 + azar() * 2, f: azar() * 9, c: COLORES[i % 6], a: 0.09 + azar() * 0.08 }));
})();

;
// Fans of Squish · aplicación · DINERO: engancha la tienda y el pase a la partida (tarea 1070). Todo va tras SQ.puertos.dinero (solo alfa).
'use strict';
(() => {
  const hoy = () => SQ.dia(SQ.puertos.hora());
  SQ.hoyDinero = hoy;
  SQ.trajeDe = cara => (SQ.puertos.dinero && SQ.E.guarda.tienda.puesto[cara]) || '';
  SQ.hayPistaDelDia = ({ guarda, reto }) => !!SQ.puertos.dinero && !reto && SQ.quedanPistasDia(guarda, hoy()) > 0;
  // al ganar un puzle (no en el reto): su zanahoria del pase y lo que toque enseñar después
  SQ.dineroGana = E => {
    E.venta = [];
    if (!SQ.puertos.dinero || E.reto) return;
    SQ.paseSuma(E.guarda, hoy());
    E.venta = SQ.trasGanar(E.guarda, E.n === -2 || SQ.habitacionDe(E.n) === 0);
  };
  SQ.trasVender = despues => {
    const q = (SQ.E.venta || []).shift();
    if (!q) { despues(); return; }
    SQ.puertos.tiendaUi[q](() => SQ.trasVender(despues));
  };
  SQ.dineroEnCasa = () => {
    if (!SQ.puertos.dinero) return;
    const dado = SQ.cobraTarjeta(SQ.E.guarda, hoy());
    if (dado) SQ.salva();
    SQ.puertos.tiendaUi.enCasa(dado);
  };
})();

;
// Fans of Squish · aplicación · DESCANSO: aplica a la partida lo de dominio/descanso.js. Los premios se guardan al ganar; lo que hay que enseñar
// (cofre, mimos, siesta) espera en SQ.E.pendiente hasta que se sale de la fiesta. Solo si SQ.puertos.descanso (tarea 1066).
'use strict';
(() => {
  function cofre(E, premio) {
    E.guarda.cofres[premio.tramo] = 1;
    regala(E, premio);
    E.pendiente.push({ que: 'cofre', ...premio }, { que: 'mimos' });
  }
  function regala(E, { monedas, pistas }) { E.guarda.monedas += monedas; E.guarda.pistasGratis += pistas; }
  // al ganar un puzle (no en el reto): monedas dobles de la siesta, cofre del tramo y cansancio
  SQ.descansoGana = (E, premio) => {
    const g = E.guarda, reglas = AJUSTES.reglas;
    E.pendiente = [];
    if (!SQ.puertos.descanso) return;
    if (g.dobles > 0 && premio.pago > 0) { premio.pago *= 2; g.dobles--; }
    const toca = SQ.cofreDeTramo(g, E.n, reglas.tramo);
    if (toca) cofre(E, toca);
    const { seguidos, ultimo, sueno } = SQ.cansancio(g, SQ.puertos.hora(), reglas.siesta);
    Object.assign(g, { seguidos, ultimo });
    if (sueno) E.pendiente.push({ que: 'siesta' });
  };
  // al poner cualquier puzle: quien juega sin haber dormido lo suyo se queda sin el regalo de la siesta
  SQ.seAcabaLaSiesta = () => {
    SQ.despierta();
    const g = SQ.E.guarda;
    if (g.dormidos) { g.dormidos = 0; SQ.salva(); }
  };
  // enseña lo pendiente, una cosa tras otra, y luego sigue con `despues`
  SQ.trasDescansar = despues => {
    const { E } = SQ, q = E.pendiente.shift();
    if (!q) { despues(); return; }
    if (q.que !== 'siesta') { SQ.puertos.descansoUi[q.que](q, () => SQ.trasDescansar(despues)); return; }
    const g = E.guarda;
    g.dormidos = SQ.puertos.hora(); g.seguidos = 0; SQ.salva();   // si se cierra aquí mismo, también cuenta
    SQ.puertos.descansoUi.siesta(q, duerme => {
      if (duerme) { E.pendiente = []; SQ.alInicio(); return; }
      g.dormidos = 0; SQ.salva(); SQ.trasDescansar(despues);
    });
  };
  // al volver al inicio: si han dormido lo suyo, el regalo
  SQ.despierta = () => {
    const { E } = SQ, g = E.guarda, reglas = AJUSTES.reglas.siesta;
    if (!SQ.puertos.descanso || !SQ.haDormido(g, SQ.puertos.hora(), reglas)) return;
    Object.assign(g, { dormidos: 0, seguidos: 0, dobles: reglas.dobles });
    SQ.salva();
    SQ.puertos.descansoUi.despierto(reglas);
  };
  // ---- el puzle de hoy (n = -2): el mismo para todo el mundo
  SQ.abreHoy = () => {
    const { E } = SQ;
    E.reto = null;
    E.diaHoy = SQ.dia(SQ.puertos.hora());   // el del puzle que se juega, aunque se acabe pasada la medianoche
    SQ.abrePuzle(SQ.ronda(AJUSTES.reglas.hoy.ronda, null, SQ.azarDe(E.diaHoy)), -2);
    E.crono = SQ.relojDeHoy(E.guarda, E.diaHoy);
  };
  // se guarda al salir o al esconder el juego con el puzle de hoy a medias
  SQ.guardaReloj = () => {
    const { E } = SQ;
    if (E.n !== -2 || E.escena !== 'juego') return;
    E.guarda.reloj = { dia: E.diaHoy, s: Math.round(E.crono) };
    SQ.salva();
  };
  // la primera vez que se acaba cuenta para el ranking y la liga (si no se pidió pista)
  function apuntaMarca(E) {
    const g = E.guarda, marca = SQ.marcaDeHoy(g, { dia: E.diaHoy, s: SQ.segundos(E.crono), e: E.hechas });
    g.hoyFuera = E.diaHoy;
    if (marca) g.marcaHoy = marca;
  }
  // la primera vez de cada día da monedas; cada siete días hechos, además un cofre
  SQ.ganaHoy = E => {
    const g = E.guarda, dia = SQ.dia(SQ.puertos.hora()), { monedas, semana } = AJUSTES.reglas.hoy, premio = { pago: 0, extraRacha: 0, corona: false, mejor: E.hechas };
    E.pendiente = [];
    apuntaMarca(E);
    if (g.hoy === dia) return premio;
    g.hoy = dia; g.dias++; premio.pago = monedas;
    if (g.dias % semana === 0) { const c = { ...AJUSTES.reglas.tramo, semana }; regala(E, c); E.pendiente.push({ que: 'cofre', ...c }); }
    return premio;
  };
  // ---- la trastada: una al día
  SQ.hayTrastada = () => SQ.E.guarda.trastada !== SQ.dia(SQ.puertos.hora());
  SQ.abreTrastada = () => {
    if (!SQ.hayTrastada()) return false;
    const reglas = AJUSTES.reglas.trastada;
    SQ.puertos.descansoUi.trastada(reglas, () => {
      const g = SQ.E.guarda;
      g.trastada = SQ.dia(SQ.puertos.hora()); g.monedas += reglas.monedas;
      SQ.salva(); SQ.alInicio();
    });
    return true;
  };
})();

;
// Fans of Squish · aplicación · AYUDA: la pista (coloca bien un animal; los que estorban vuelven al suelo) y Repetir.
'use strict';
SQ.vuela = (a, x, y, alLlegar) => { SQ.E.vuelos.push({ a, x0: a.x, y0: a.y, x, y, t: 0, d: 0.5, alLlegar }); };
(() => {
  // saca a tirones una zanahoria enterrada, o lleva a un animal a su sitio (los que estorban vuelven al suelo)
  function lleva(E, q) {
    const a = E.A.find(b => b.k === q.k), { voz } = SQ.puertos, suelta = q.suelta || q.sitio, mias = SQ.celdas(a.k, q.sitio);
    a.puesto = null;
    for (const b of E.A) if (b !== a && b.puesto && ((q.fuera || []).includes(b.k) || SQ.pisa(mias, SQ.celdas(b.k, b.puesto)))) { SQ.quita(b); SQ.vuela(b, ...b.en); }
    const vueltas = ((suelta[2] || 0) - a.giro + 4) % 4;
    if (vueltas) { SQ.ponGiro(a, suelta[2] || 0); a.quiereAng += vueltas * Math.PI / 2; }
    SQ.vuela(a, ...SQ.sitio(a, suelta), () => SQ.asienta(a, suelta, q.sitio));
    voz.pop(); voz.habla(a.k, 'coge');
  }
  SQ.ponPista = () => {
    const { E } = SQ, q = SQ.pista(E.puzle, SQ.puestos());
    if (!q) return false;
    if (q.tira) SQ.tiraZanahoria(q.tira); else lleva(E, q);
    return true;
  };
})();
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
    if (a.giro) { SQ.ponGiro(a, 0); a.quiereAng = Math.round(a.quiereAng / SQ.TAU) * SQ.TAU; }
    SQ.quita(a);
    if (fuera) SQ.vuela(a, ...a.en);
  }
  E.lios = 0;
  if (E.puzle !== E.base) { E.puzle = E.base; SQ.puertos.escena.tablero(E.base, E.OX, E.OY); }
  SQ.montaHuerto();
  SQ.calla();
};
// Lo que se ofrece ahora (dominio/pistas.js); null si no se puede pedir o, en el reto, si ya no quedan
SQ.ofrecePista = () => {
  const { E } = SQ;
  if (!SQ.libre() || E.suj) return null;
  if (E.guarda.pistasGratis > 0 && !E.reto) return { cuesta: 0, paga: true, anuncio: false, gratis: true };
  if (SQ.hayPistaDelDia(E)) return { cuesta: 0, paga: true, anuncio: false, gratis: true, delDia: true };
  return SQ.precioPista(E.pistas, E.guarda.monedas, !!E.reto, AJUSTES.reglas.pistas);
};
// la compra con 'monedas' o con 'anuncio' (de momento sale gratis); true si la ha puesto
SQ.compraPista = como => {
  const { E } = SQ, oferta = SQ.ofrecePista();
  if (!oferta || !(como === 'anuncio' ? oferta.anuncio : oferta.paga) || !SQ.ponPista()) return false;
  E.ayuda = true;
  if (E.n === -2 && !E.reto) E.guarda.hoyFuera = E.diaHoy;
  if (oferta.delDia) E.guarda.tienda.dia.pistas++;
  else if (oferta.gratis) E.guarda.pistasGratis--;   // la de regalo no encarece la siguiente
  else { E.pistas++; if (como === 'monedas') E.guarda.monedas -= oferta.cuesta; }
  SQ.salva();
  return true;
};

;
// Fans of Squish · aplicación · EXCAVAR: en la cocina, el agujero para pasar al siguiente puzle lo hace CrazyBunny. Si está en el puzle, brinca
// al centro; si no, aparece cada vez de una manera: entra derrapando por un lado, sale de debajo del suelo o cae del techo.
'use strict';
(() => {
  const LLEGA = 0.55, DURA = 1.10;   // cuánto tarda en llegar al centro y cuándo acaba de escarbar, en segundos
  let ultima = -1;
  const VIENE = [
    // por un lado: corre, se pasa de largo y vuelve
    (a, u, k) => {
      const m = u.lado, x0 = m < 0 ? u.x0 - 1.4 : u.x1 + 1.4, pasa = u.cx - m * 1.3;
      a.y = u.cy + 0.2; a.x = k < 0.65 ? SQ.mezcla(x0, pasa, SQ.suave(k / 0.65)) : SQ.mezcla(pasa, u.cx, SQ.suave((k - 0.65) / 0.35));
      a.salto = Math.abs(Math.sin(k * 16)) * 0.35; a.gy = m * (k < 0.65 ? 0.25 : -0.5 * (1 - k) / 0.35); a.cara = k < 0.65 ? 'susto' : 'mareo';
    },
    // de debajo del suelo
    (a, u, k) => { [a.x, a.y] = [u.cx, u.cy]; a.s = Math.max(0.001, SQ.suave(SQ.entre((k - 0.35) / 0.4, 0, 1))); a.salto = Math.sin(SQ.entre((k - 0.35) / 0.65, 0, 1) * Math.PI) * 1.6; a.gy = k * 6; a.cara = 'susto'; if (k < 0.6) tierra(u, 0.05); },
    // del techo
    (a, u, k) => { const q = Math.min(1, k / 0.72); [a.x, a.y] = [u.cx, u.cy]; a.salto = (1 - q * q) * 9; a.gy = (1 - q) * 5; a.sy = q < 1 ? 1.15 : 1 - 0.4 * Math.sin((k - 0.72) / 0.28 * Math.PI); a.cara = q < 1 ? 'susto' : 'apre'; },
  ];
  // ya estaba: un brinco desde su sitio
  const brinca = (a, u, k) => { const q = SQ.suave(k); a.x = SQ.mezcla(a.tx, u.cx, q); a.y = SQ.mezcla(a.ty, u.cy, q); a.salto = Math.sin(k * Math.PI) * 2.6; a.gy = q * SQ.TAU; a.cara = 'mimo'; };

  function tierra(u, cada) {
    if (u.t - u.antes < cada) return;
    u.antes = u.t;
    SQ.puertos.escena.terrones(u.cx, u.cy, 3, 4.2);
  }
  function escarba(a, u, k) {
    Object.assign(a, { x: u.cx + Math.sin(u.t * 40) * 0.07, y: u.cy, salto: 0.12 + Math.abs(Math.sin(u.t * 30)) * 0.14, gy: Math.sin(u.t * 34) * 0.42, s: 1, sy: 1, cara: 'mareo' });
    u.agujero = 0.75 * SQ.suave(k); SQ.tiemblaTodo(0.07);
    tierra(u, 0.045);
    if (u.t > u.suena) { u.suena = u.t + 0.09; SQ.puertos.voz.ruido(0.07, 1300, 300, 0.24); }
  }
  // quién escarba y cómo llega. Si viene de fuera, se añade a los que caen
  SQ.preparaCava = (E, u) => {
    let a = E.A.find(b => SQ.especie(b.k) === 'bunny');
    Object.assign(u, { antes: 0, suena: 0, x0: E.x0, x1: E.x1, llega: brinca, dura: DURA });
    if (!a) {
      a = E.todos.find(b => b.k === 'bunny');
      const { azar } = SQ.puertos;
      ultima = (ultima + 1 + Math.floor(azar() * 2)) % 3;   // nunca dos veces seguidas la misma
      Object.assign(u, { llega: VIENE[ultima], lado: azar() < 0.5 ? -1 : 1, prestada: a });
      a.en = [u.cx, u.cy]; SQ.ponGiro(a, 0); a.reset(); a.tx = u.cx; a.ty = u.cy;
      E.A = [...E.A, a];
    }
    u.cava = a;
    SQ.puertos.voz.habla('bunny', 'coge');
  };
  SQ.cava = (E, u) => {
    const a = u.cava;
    if (u.t < LLEGA) u.llega(a, u, u.t / LLEGA); else { escarba(a, u, (u.t - LLEGA) / (DURA - LLEGA)); a.tx = u.cx; a.ty = u.cy; }
    for (const b of E.A) if (b !== a) { b.cara = u.t < LLEGA ? '' : 'susto'; b.salto = u.t < LLEGA ? 0 : Math.abs(Math.sin(u.t * 24 + b.fila)) * 0.10; }
  };
  // la que vino solo a excavar no cabe en el túnel: se queda en el agujero
  SQ.sueltaCava = (E, u) => { if (!u.prestada) return; u.prestada.b.ve(false); E.A = E.A.filter(a => a !== u.prestada); };
})();

;
// Fans of Squish · aplicación · ESPIRAL: el paso de un puzle a otro en el huerto. El topo se despierta de golpe, se lanza al centro, hace un
// agujero, caen todos y el túnel gira alrededor mientras ellos se quedan en medio. Aquí se decide qué hace cada uno; el túnel, en adaptadores/huerto/.
'use strict';
(() => {
  const T = { salta: 0.42, cava: 0.80, traga: 1.15, tunel: 1.70, sal: 3.30, fin: 3.60 }, VARIANTES = 6;
  const HUECOS = [[-1.35, 0.75], [1.35, 0.60], [-0.75, 2.75], [1.2, 2.55], [0.1, 4.3], [-1.6, 4.5], [1.7, 4.4], [0.2, 6.0], [-1.6, 6.2], [1.7, 6.1]];
  const { entre, mezcla, suave } = SQ, tramo = (t, a, b) => entre((t - a) / (b - a), 0, 1);

  SQ.alEspiral = (E, u) => {
    const { topo } = E, [cx, cy] = SQ.rincon(E);
    Object.assign(u, { espiral: true, variante: (E.guarda.tunel || 0) % VARIANTES, iris: 1, antes: 0, hecho: 0, topo: { x: topo.x, y: topo.y, tam: topo.tam }, rincon: [cx, cy] });
    E.guarda.tunel = u.variante + 1; SQ.salva();
    topo.cambia = 0; topo.risa = 0;
  };
  // una sola vez al llegar a cada momento
  function alLlegar(u, n, haz) { if (u.hecho < n) { u.hecho = n; haz(); } }
  function despierta(E, u, k) {
    const { topo } = E, { voz, escena } = SQ.puertos;
    alLlegar(u, 1, () => { voz.tono(300, 900, 0.16, 0.3); escena.terrones(topo.x, topo.y, 9, 2.4); });
    topo.cara = k < 0.55 ? 'susto' : 'loco'; topo.tiembla = k < 0.55;
    topo.bota = k < 0.55 ? Math.sin(k / 0.55 * Math.PI) * 0.8 : 0; topo.sy = k > 0.6 ? 1 - 0.28 * suave((k - 0.6) / 0.4) : 1; topo.s = topo.tam;
  }
  function seLanza(E, u, k) {
    const { topo } = E;
    alLlegar(u, 2, () => { SQ.puertos.voz.tono(240, 980, 0.4, 0.3); SQ.puertos.escena.terrones(topo.x, topo.y, 14, 3.4); });
    topo.tiembla = false; topo.x = mezcla(u.topo.x, u.cx, k); topo.y = mezcla(u.topo.y, u.cy, k) - Math.sin(k * Math.PI) * 1.6;
    topo.bota = Math.sin(k * Math.PI) * 6; topo.gy = -k * Math.PI * 4; topo.sy = 1.1; topo.s = mezcla(topo.tam, 1.05, k);
  }
  function escarba(E, u, k) {
    const { topo } = E, { voz, escena } = SQ.puertos;
    alLlegar(u, 3, () => { E.tiembla = 0.45; escena.terrones(u.cx, u.cy, 24, 5); voz.chof(); voz.ruido(0.4, 1400, 200, 0.5); });
    Object.assign(topo, { x: u.cx, y: u.cy, bota: 0, sy: 1, gy: -u.t * 26, s: 1.05 - 0.19 * k, cara: 'loco' });
    u.agujero = 1.15 * suave(k);
    if (u.t - u.antes > 0.05) { u.antes = u.t; escena.terrones(u.cx, u.cy, 3, 4.5); voz.ruido(0.06, 1500, 400, 0.2); }
    for (const a of E.A) { a.cara = 'susto'; a.salto = Math.abs(Math.sin(u.t * 24 + a.fila)) * 0.12; }
  }
  function traga(E, u, q) {
    const { topo } = E;
    alLlegar(u, 4, () => SQ.puertos.voz.tono(520, 70, 0.8, 0.28));
    u.agujero = 1.15 + q * q * 9; topo.s = Math.max(0.001, 0.86 * (1 - q * 2.2)); topo.ve = q < 0.45; E.tab.hueco = Math.min(1, q * 1.2) ** 2; topo.casaSeVe = q < 0.6;
    E.A.forEach((a, i) => {
      const z = entre(q * 1.7 - i * 0.09, 0, 1), g = z * 5, d = 1 - z * z, dx = a.tx - u.cx, dy = a.ty - u.cy;
      a.x = u.cx + (dx * Math.cos(g) - dy * Math.sin(g)) * d; a.y = u.cy + (dx * Math.sin(g) + dy * Math.cos(g)) * d;
      a.s = Math.max(0.001, 1 - z); a.gy = -g; a.cara = 'susto'; a.salto = 0;
    });
  }
  function entra(E, u) {
    Object.assign(E, { z: 1, x0: 0, x1: SQ.W }); Object.assign(u, { fase: 1, agujero: 0, iris: 0 });
    E.tab.oculto = true; E.tab.hueco = 0; E.topo.casaSeVe = false;
    E.A.forEach(a => { a.ang = a.quiereAng = 0; SQ.ponGiro(a, 0); });
    u.chico = E.A.length > 7 ? 0.62 : E.A.length > 4 ? 0.74 : 0.86;
    SQ.puertos.voz.ruido(2.2, 900, 260, 0.2);
  }
  // giran las paredes; ellos, apretujados en medio, solo se bambolean
  function cae(E, u, t) {
    if (!u.fase) entra(E, u);
    const { topo } = E, dt = t - T.tunel, crece = suave(entre(dt / 0.35, 0, 1));
    u.reloj = dt; u.iris = t > T.sal ? 1 - suave(tramo(t, T.sal, T.fin)) : crece;
    Object.assign(topo, { ve: true, x: 3 + Math.sin(dt * 5) * 0.08, y: 5 + Math.sin(dt * 6.2) * 0.06, s: 0.95 * Math.max(0.001, crece), sy: 1, bota: 0, tiembla: true, gy: Math.sin(dt * 5) * 0.12, cara: dt < 0.9 ? 'loco' : 'feliz' });
    const filas = Math.ceil(E.A.length / 2), aprieta = filas > 2 ? 2 / filas + 0.12 : 1;
    E.A.forEach((a, j) => {
      const [hx, hy] = HUECOS[j];
      a.x = 3 + hx + Math.sin(dt * 7 + j * 2) * 0.05; a.y = 5.5 + (hy + 0.5) * aprieta + Math.cos(dt * 6 + j) * 0.05; a.s = u.chico * Math.min(1, 2.4 / Math.max(a.w, a.h)) * Math.max(0.001, crece);
      a.gy = Math.sin(dt * 7 + j * 2) * 0.10 + (j % 2 ? -0.14 : 0.16); a.salto = 0; a.cara = Math.floor(dt * 1.4 + j) % 2 ? 'susto' : 'mimo';
    });
    if (dt > u.antes2) { u.antes2 += 0.36; SQ.puertos.voz.tono(260 + (u.antes2 * 137) % 200, 420 + (u.antes2 * 211) % 300, 0.12, 0.10, 'triangle'); }
  }
  // true cuando ha llegado al otro lado
  SQ.sigueEspiral = (E, u) => {
    const { t } = u;
    if (u.antes2 === undefined) u.antes2 = 0.2;
    if (t < T.salta) despierta(E, u, t / T.salta); else if (t < T.cava) seLanza(E, u, tramo(t, T.salta, T.cava));
    else if (t < T.traga) escarba(E, u, tramo(t, T.cava, T.traga)); else if (t < T.tunel) traga(E, u, tramo(t, T.traga, T.tunel));
    else if (t < T.fin) cae(E, u, t); else return true;
    return false;
  };
})();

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
    if (E.huerto) { SQ.alEspiral(E, E.tun); SQ.puertos.musica.prisa(true); } else SQ.preparaCava(E, E.tun);
    SQ.muestra('tunel');
    SQ.puertos.voz.tono(420, 90, 0.6, 0.2);
  };
  // se cuelan dando vueltas por el agujero
  function seCuelan(E, u, k) {
    u.agujero = 0.75 + Math.min(0.25, k); E.tab.hueco = Math.min(1, k * 1.3) ** 2;
    E.A.forEach((a, i) => {
      const q = SQ.entre(k * 1.5 - i * 0.5 / E.A.length, 0, 1), d = 1 - q, g = q * 4, dx = a.tx - u.cx, dy = a.ty - u.cy;
      a.x = u.cx + (dx * Math.cos(g) - dy * Math.sin(g)) * d; a.y = u.cy + (dx * Math.sin(g) + dy * Math.cos(g)) * d;
      a.s = 1 - 0.85 * q * q; a.gy = -g * 1.5; a.cara = 'susto';
    });
  }
  function entran(E, u) {
    SQ.sueltaCava(E, u);
    Object.assign(E, { z: 1, x0: 0, x1: SQ.W });
    for (const a of E.A) { a.ang = a.quiereAng = 0; SQ.ponGiro(a, 0); }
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
  function aprietan(E, u, k, t) {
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
    if (u.espiral) { if (SQ.sigueEspiral(E, u)) SQ.salTunel(); return; }
    if (u.t < u.dura) { SQ.cava(E, u); return; }
    cuela(E, u, dt);
  };
  // `t`: lo que ha pasado desde que el agujero está hecho
  function cuela(E, u, dt) {
    const t = u.t - u.dura;
    if (t < T1) { seCuelan(E, u, t / T1); return; }
    if (!u.fase) entran(E, u);
    if (t < T2) { bajan(E, u, (t - T1) / (T2 - T1), dt); return; }
    if (t < T3) { if (u.fase < 2) atascan(E, u); aprietan(E, u, (t - T2) / (T3 - T2), t); return; }
    if (t < T4) { if (u.fase < 3) taponazo(E, u); salen(E, u, (t - T3) / (T4 - T3), dt); return; }
    SQ.salTunel();
  }
  // al acabar o al tocar la pantalla
  SQ.salTunel = () => {
    const { E } = SQ, { sig, espiral } = E.tun;
    SQ.sueltaCava(E, E.tun);
    E.tun = null; SQ.puertos.musica.prisa(false);
    for (const a of E.A) a.limpio();
    if (sig === 'ronda') { E.reto.r++; SQ.abreRonda(E.reto.sig); }
    else if (sig < SQ.PUZLES.length && SQ.seAbre(sig)) SQ.abre(sig);
    else { SQ.alInicio(); if (sig < SQ.PUZLES.length && SQ.existe(SQ.habitacionDe(sig))) SQ.puertos.pantalla.puerta(SQ.habitacionDe(sig), E.guarda.estrellas); }
    if (espiral) { E.iris = 0; if (E.topo) E.topo.cae = 0.55; }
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
  if (!a) { SQ.tocaSuelo(Math.floor(y - E.OY), Math.floor(x - E.OX)); return false; }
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
    SQ.cambiaHuerto(a);
    SQ.revisa();
  }
  // cae en una seta y sale disparado hasta su hueco
  function rebota(a, desde, hasta) {
    [a.x, a.y] = SQ.sitio(a, desde);
    SQ.puertos.escena.botaSeta(SQ.celdas(a.k, desde)); SQ.puertos.voz.tono(220, 900, 0.22, 0.3);
    SQ.vuela(a, ...SQ.sitio(a, hasta), () => encaja(a, hasta));
  }
  function noCabe(a, antes) {
    a.x = antes.x; a.y = antes.y; a.puesto = antes.puesto; a.susto = 0.8;
    SQ.puertos.voz.habla(a.k, 'no');
    SQ.calla();
  }
  function alSuelo(a) {
    const { E } = SQ;
    a.x = SQ.entre(a.x, E.x0 + a.w / 2 - 0.1, E.x1 + 0.1 - a.w / 2); a.y = SQ.entre(a.y, E.OY + E.puzle.R + 0.55 + a.h / 2, E.suelo - a.h / 2);
    SQ.puertos.voz.chof(); a.b.golpe(a.x, a.y, 2.6);
  }
  function deja(s) {
    const { a } = s, p = SQ.prueba(a);
    a.nocabe = false;
    if (p.va === p.sitio) encaja(a, p.sitio); else if (p.va) rebota(a, p.sitio, p.va); else if (p.den) noCabe(a, s.antes); else alSuelo(a);
  }
  Object.assign(SQ, { encaja, alSuelo, asienta: (a, suelta, sitio) => { if (String(suelta) === String(sitio)) encaja(a, sitio); else rebota(a, suelta, sitio); } });
  function toque(s) {
    if (SQ.E.puzle.gira) { SQ.gira(s.a); return; }
    s.a.b.golpe(s.x, s.y, 1.5); s.a.mimo = 0.7; SQ.puertos.voz.habla(s.a.k, 'mimo');
  }
  SQ.suelta = () => {
    const { E } = SQ, s = E.suj;
    if (!s) return;
    E.suj = null; E.mano.quieto = 0;
    if (s.modo === 'lleva') deja(s);
    else if (s.modo === 'toque' && SQ.puertos.ahora() - s.t < 260) toque(s);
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
      a.nocabe = p.sobre && !p.va;
      if (a.nocabe && !a.quejado) SQ.puertos.voz.habla(a.k, 'no');
      a.quejado = a.nocabe ? 1 : 0;
      if (p.va) for (const [r, c] of SQ.celdas(a.k, p.va)) SQ.puertos.escena.enciende(r, c);   // si lo va a lanzar una seta, se ve dónde cae
    }
    a.nube += ((a.nocabe ? 1 : 0) - a.nube) * Math.min(1, dt * 12);
  }
  const tieneMania = a => a.k !== 'conejoZ' && (!['meer', 'cow'].includes(a.k) || !!SQ.E.puzle.sombra) && (a.k !== 'vaca' || SQ.E.A.some(b => b.k === 'cow'));
  // qué dibujo lleva el bocadillo: su manía o, en el huerto, lo que le ha molestado
  function dice(a, reprocha) {
    const { puzle } = SQ.E;
    if (reprocha && SQ.porque(puzle, a.k, SQ.puestos()) === 'barro') return 'barroNo';
    return SQ.especie(a.k) === 'coon' && puzle.barro ? 'barroSi' : SQ.especie(a.k);
  }
  // el bocadillo con lo que quiere: al cogerlo, si ya se sabe su manía; y en la fiesta, el primero que siga enfadado
  function pideAlgo(a, s, dt) {
    const { E } = SQ, avisa = s.lleva && E.guarda.sabe[SQ.especie(a.k)] && !a.nocabe && tieneMania(a);
    const reprocha = E.escena === 'fiesta' && a.mal && E.fin.t > 1.1 && a === E.A.find(b => b.mal);
    const gira = SQ.pideGirar(a);
    if (gira) a.dice = 'gira'; else if (avisa || reprocha) a.dice = dice(a, reprocha);
    a.boca += ((gira || avisa || reprocha ? 1 : 0) - a.boca) * Math.min(1, dt * 12);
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
  // por dónde lo tiene el dedo, en medidas del cuerpo sin girar
  const enReposo = ({ lx, ly }, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return { x: lx * c + ly * s, y: ly * c - lx * s }; };
  function corre(a, s, dt) {
    const { azar } = SQ.puertos, f = Math.min(1, dt * 12), va = s.lleva || a.salto > 0;
    if (a.ox === null) { a.ox = a.x; a.oy = a.y; }
    a.vx += ((va ? a.x - a.ox : 0) / dt - a.vx) * f; a.vy += ((va ? a.y - a.oy : 0) / dt - a.vy) * f;
    a.ox = a.x; a.oy = a.y;
    if (azar() < dt * 0.25) a.tic = a.tic !== undefined ? undefined : 1 + Math.floor(azar() * 2);   // una oreja que se mueve sola
    a.tira = s.lleva ? enReposo(s.suj, a.ang) : null;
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
    E.iris = Math.min(1, E.iris + dt / 0.4);
    for (const a of E.A) if (a.cae !== undefined) cae(a, dt);
  }
  // cuánto lleva sin tocar nada: la mano de ayuda sale sola
  function espera(E, dt) {
    if (E.escena === 'juego' && !E.suj && SQ.libre()) { E.mano.quieto += dt; E.mano.t += dt; } else E.mano.t = 0;
  }
  const fijos = E => E.lio || E.tun || E.vuelos.length;   // en un lío, en el túnel o volando, el cuerpo va clavado a su sitio
  SQ.mueveCuerpo = (a, dt) => {
    const { E } = SQ, N = Math.max(1, Math.round(dt * 200)), feliz = a.contento > 0, asusta = a.susto > 0 || a.nocabe, redondea = v => Math.round(v * 20) / 20;
    if (fijos(E)) a.b.pon(a.x, a.y, a.ang); else for (let i = 0; i < N; i++) a.b.paso(dt / N, a.x, a.y, a.ang, a.tira);
    a.b.pinta({ rojo: redondea(a.rojo), hollin: redondea(Math.max(a.hollin, a.sucio * 0.45)), nitidez: redondea(a.nitidez) });
    // en el suelo esperan a la talla que quepa; en la mano o puestos, a la suya
    const haciaElTablero = E.vuelos.some(v => v.a === a && v.y < E.OY + E.puzle.R);
    const suelto = E.escena === 'juego' && !a.puesto && !haciaElTablero && !(E.suj && E.suj.a === a && E.suj.modo === 'lleva');
    a.talla += ((suelto ? E.talla : 1) - a.talla) * Math.min(1, dt * 14);
    const brinca = a.brinco > 0 ? Math.abs(Math.sin(a.brinco / 0.4 * Math.PI)) * 0.45 : 0, baila = feliz ? Math.abs(Math.sin(E.tau * 6.5 + a.fila * 0.7)) * 0.35 : 0;
    a.b.huesos({
      dt, tau: E.tau, alza: a.alza, mira: a.mira, mimo: a.mimo, lado: a.lado, baila: feliz, tiembla: asusta || a.tiembla, susto: asusta, tapa: a.nocabe,
      vx: a.vx, vy: a.vy, cx: a.x, cy: a.y, fase: a.fila * 1.7, tic: a.tic, s: a.s * a.talla, sy: a.sy, gy: a.gy + Math.sin(E.tau * 7 + a.fila) * 0.09 * Math.min(1.6, a.mareado || 0), bota: a.salto + brinca + baila,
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
  // segundos de juego de verdad (no los de `dt`, que se recorta si el móvil va justo); medio segundo como mucho por cuadro, para no contar las pausas
  function cronometra(E) {
    const t = SQ.puertos.ahora();
    if (E.escena === 'juego' && E.entrada <= 0 && E.marca) E.crono += Math.min(0.5, (t - E.marca) / 1000);
    E.marca = t;
  }
  SQ.mueve = dt => {
    const { E } = SQ, { voz, escena } = SQ.puertos;
    E.tau += dt;
    cronometra(E);
    if (E.escena === 'inicio') { SQ.sigueCasa(dt); return; }
    if (E.escena === 'foto') return;
    SQ.sigueLio(dt); SQ.sigueVuelos(dt); SQ.sigueTunel(dt);
    tablero(E, dt); entrada(E, dt); SQ.sigueFiesta(dt); espera(E, dt);
    SQ.sigueHuerto(dt);
    for (const a of E.A) { SQ.siente(a, dt); SQ.sigueGiro(a, dt); }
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
    const { huerto } = SQ.puertos, conHuerto = SQ.abierta(1) && huerto.listo;
    visita = SQ.visita({ ...SQ.INICIO, maximo: SQ.INICIO.maximo + (conHuerto ? 1 : 0), sitios: SQ.INICIO.sitios.filter(q => !q.sala || conHuerto) }, visita, azar);
    Object.assign(E, { part: [], bums: [], tiros: [], humos: [], lio: null, tun: null, cola: [] });
    Object.assign(E, { huerto: false, topo: null, z: 1, x0: 0, x1: SQ.W });
    E.tab.oculto = true; E.tiembla = 0;
    SQ.puertos.escena.tiembla(0);   // si se sale en pleno temblor, la cámara vuelve a su sitio
    for (const q of E.charcos) { q.t = 9; q.a = null; }
    for (const a of E.todos) a.b.ve(false);
    E.A = visita.map(({ k, x, y, trastada }) => {
      const a = E.todos.find(b => b.k === k);
      a.gesto();
      a.en = SQ.enLaCasa(x, y); SQ.ponGiro(a, 0); a.reset();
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
