// Fans of Pop · REGIÓN 2, «Valle Arcoíris» (mundos 11 a 20; tarea #152, nodo B2; diseño en docs/pop/tarea-152/region-2-diseno.md). Su truco es el ASPA
// (PP_TRUCOS.aspa, regiones/trucos.js): cada mundo estrena una pieza o una mezcla y sube el tablero, de 7x7 a 10x10 (con zoom de dedos desde 8x8).
// SOLO SE REGISTRA EN LA ALFA Y EN DESARROLLO: la release sigue con los 10 mundos de la región 1 hasta que se abra a todos (al abrirla, se quita la condición).
// Mismas claves que la región 1 (r01-dulce-hogar.js) y dos más de esta: `lado`, `esp` (parte de cada tipo de burbuja especial, al empezar y al acabar
// el mundo) y `aspas`: los tipos de aspa que lleva el mundo, en la lista [{ tipo, doble }] (tipo: aspa, hielo, grande, larga o camaleon; `doble`: con 2 golpes);
// sin `aspas`, aspas normales. Cuántas salen, en ppAspasCuantas. La camaleona no se mezcla con los cohetes (regiones/camaleon.js).
// Las formas de cada mundo, en PP_FORMAS_MUNDO (js/comun/dibujo/formas.js, índices 10 a 19). El rival de los duelos, el de su puesto en la región (PP_RIVALES).
// `amigos: []`: los compañeros de rescate de la región 2 van en otro nodo (B3): sus niveles se ponen aquí en `amigos` (como en la región 1) y su
// compañero, en PP_RESCATES (js/comun/partida/tablero.js), en el puesto 11 a 20; mientras tanto no sale ninguno atrapado.
'use strict';
if (typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo)) ppRegistraRegion(2, [
  { nombre: 'Prado de las Mariposas', art: 'el', fondo: 'fondo-prado', niveles: 20, amigos: [], lado: [7, 7], esp: {} },   // mundo 11: el aspa
  { nombre: 'Colina de los Molinos', art: 'la', fondo: 'fondo-molinos', niveles: 20, amigos: [], lado: [7, 7], esp: { doble: [0.08, 0.15] }, aspas: [{ tipo: 'aspa', doble: true }] },   // 12: aspa doble
  { nombre: 'Lago de los Nenúfares', art: 'el', fondo: 'fondo-lago', niveles: 20, amigos: [], lado: [8, 8], esp: { doble: [0.08, 0.15] }, aspas: [{ tipo: 'hielo' }] },   // 13: aspa de hielo
  { nombre: 'Huerto de las Fresas', art: 'el', fondo: 'fondo-huerto', niveles: 20, amigos: [], lado: [8, 8], esp: { doble: [0.08, 0.15], hielo: [0.03, 0.08] }, aspas: [{ tipo: 'grande' }] },   // 14: aspa grande
  { nombre: 'Campo de Girasoles', art: 'el', fondo: 'fondo-girasoles', niveles: 20, amigos: [], lado: [8, 8], esp: { doble: [0.08, 0.15], hielo: [0.03, 0.08] }, aspas: [{ tipo: 'larga' }] },   // 15: aspa larga
  { nombre: 'Colmena Dorada', art: 'la', fondo: 'fondo-colmena', niveles: 20, amigos: [], lado: [9, 9], esp: { doble: [0.06, 0.12] }, aspas: [{ tipo: 'camaleon' }] },   // 16: aspa camaleón
  { nombre: 'Puente de Piedra', art: 'el', fondo: 'fondo-puente', niveles: 20, amigos: [], lado: [9, 9], esp: { burbujas: [0.04, 0.08], doble: [0.06, 0.12] }, aspas: [{ tipo: 'aspa', doble: true }] },   // 17: burbujeante sobre aspas dobles
  { nombre: 'Mirador de los Globos', art: 'el', fondo: 'fondo-mirador', niveles: 20, amigos: [], lado: [10, 10], esp: { cohete: [0.04, 0.08], petalo: [0.04, 0.08], doble: [0.06, 0.1] }, aspas: [{ tipo: 'aspa' }, { tipo: 'grande' }] },   // 18: aspas con cohete y pétalo
  { nombre: 'Campo de Lavanda', art: 'el', fondo: 'fondo-lavanda', niveles: 20, amigos: [], lado: [10, 10], esp: { cohete: [0.03, 0.06], burbujas: [0.03, 0.06], petalo: [0.03, 0.06], doble: [0.06, 0.1], hielo: [0.03, 0.06] }, aspas: [{ tipo: 'aspa' }, { tipo: 'hielo' }, { tipo: 'grande' }, { tipo: 'larga', doble: true }] },   // 19: todo mezclado
  { nombre: 'Cascada Arcoíris', art: 'la', fondo: 'fondo-cascada', niveles: 20, amigos: [], lado: [10, 10], esp: { cohete: [0.04, 0.07], burbujas: [0.04, 0.07], petalo: [0.04, 0.07], doble: [0.08, 0.12], hielo: [0.04, 0.08] }, aspas: [{ tipo: 'aspa', doble: true }, { tipo: 'hielo' }, { tipo: 'grande' }, { tipo: 'larga' }] },   // 20: la mezcla del jefazo
]);
