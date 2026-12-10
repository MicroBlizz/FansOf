// Fans of Pop · REGIÓN 4, «Espacio Profundo» (mundos 31 a 40; tarea 745). Sus reglas (regiones/espacio.js): el PLANETA CON ANILLO, tipo 'planeta' de
// `esp`, que al tocarlo revienta su anillo a dos casillas, y los AGUJEROS NEGROS GEMELOS, truco `gemelos` (PP_TRUCOS.gemelos): la cruz que entra por
// uno sale por el otro. Reparto elegido por Pepins (09-12-2026): planetas desde el 31, agujeros desde el 34 y del 38 al 40 todo mezclado. Tableros de
// 13x13 a 15x15; las formas de cada mundo, en js/comun/dibujo/formas-region4.js (PP_FORMAS_MUNDO 30 a 39).
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js) hasta la tarea 755, que la abre a todos. El compañero de rescate de cada mundo, en su nivel 7 (`amigos: [7]`;
// PP_RESCATES, puestos 30 a 39; tarea 747). Mismas claves que la región 3 (r03-mundo-pixel.js) y una más: `gemelos`, si el mundo lleva la pareja de agujeros.
'use strict';
if (ppEsPruebas()) ppRegistraRegion(4, [
  { nombre: 'Nebulosa de Algodón', art: 'la', fondo: 'fondo-nebulosa', niveles: 20, amigos: [7], lado: [13, 13], nueva: 'planeta', esp: { planeta: [0.02, 0.03], doble: [0.04, 0.1] } },   // 31: el planeta
  { nombre: 'Planeta de los Anillos', art: 'el', fondo: 'fondo-anillos', niveles: 20, amigos: [7], lado: [13, 13], esp: { planeta: [0.03, 0.05], doble: [0.06, 0.12] } },   // 32: más planetas
  { nombre: 'Lluvia de Meteoritos', art: 'la', fondo: 'fondo-meteoritos', niveles: 20, amigos: [7], lado: [13, 14], esp: { planeta: [0.03, 0.05], doble: [0.06, 0.12], triple: [0.02, 0.04] } },   // 33: planetas y triples
  { nombre: 'Estación Orbital', art: 'la', fondo: 'fondo-estacion', niveles: 20, amigos: [7], lado: [14, 14], gemelos: true, esp: { planeta: [0.02, 0.03], doble: [0.06, 0.12] } },   // 34: los agujeros gemelos
  { nombre: 'Cometa Helado', art: 'el', fondo: 'fondo-cometa', niveles: 20, amigos: [7], lado: [14, 14], gemelos: true, esp: { planeta: [0.02, 0.03], doble: [0.06, 0.12], hielo: [0.03, 0.06] } },   // 35: agujeros y hielo
  { nombre: 'Asteroides de Gominola', art: 'los', fondo: 'fondo-asteroides', niveles: 20, amigos: [7], lado: [14, 15], gemelos: true, esp: { planeta: [0.02, 0.04], doble: [0.06, 0.12], triple: [0.02, 0.05] } },   // 36: agujeros y triples
  { nombre: 'Agujeros Gemelos', art: 'los', fondo: 'fondo-agujero', niveles: 20, amigos: [7], lado: [14, 15], gemelos: true, esp: { doble: [0.08, 0.14], hielo: [0.02, 0.05] } },   // 37: solo agujeros, que se piensen
  { nombre: 'Galaxia de Piruleta', art: 'la', fondo: 'fondo-galaxia', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.03, 0.05], cohete: [0.02, 0.04], petalo: [0.02, 0.04], doble: [0.06, 0.1] } },   // 38: todo mezclado
  { nombre: 'Jardín de Estrellas', art: 'el', fondo: 'fondo-jardin-estrellas', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.03, 0.05], cohete: [0.02, 0.04], petalo: [0.02, 0.04], doble: [0.06, 0.1], hielo: [0.02, 0.05] } },   // 39: todo mezclado
  { nombre: 'Portal de las Constelaciones', art: 'el', fondo: 'fondo-portal', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.04, 0.06], cohete: [0.03, 0.05], petalo: [0.03, 0.05], doble: [0.08, 0.12], hielo: [0.03, 0.05] } },   // 40: el jefazo
]);
