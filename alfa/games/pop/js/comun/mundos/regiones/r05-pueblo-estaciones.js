// Fans of Pop · REGIÓN 5, «Pueblo de las Estaciones» (mundos 41 a 50; tarea 949). Su regla (regiones/gigante.js, ADR 451): la BURBUJA GIGANTE de 2x2 y 2 toques,
// truco `gigante`: una por nivel en los mundos 41 a 43 y dos desde el 44. Los tres primeros llevan poco más (dobles, hielo); del 44 al 47, conchas y triples;
// del 48 al 50, todo mezclado. Sin cohetes ni aspas camaleón: con la gigante el orden de los toques contaría (ADR 451). Tableros de 14x14 y 15x15; las formas
// de cada mundo, en js/comun/dibujo/formas-region5.js (PP_FORMAS_MUNDO 40 a 49). El mundo 41 usa el fondo «nevada»: «fondo-nieve» ya es del Mundo de Nieve del evento.
// Los mundos 41, 44 y 45 no llevan gigante: traen su mecánica (bola de nieve, carrusel y tetera; mundos/mecanicas/mecanicas.js, tarea 1012).
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js) hasta que se abra a todos (tarea 952). Mismas claves que la región 4 (r04-espacio-profundo.js).
'use strict';
if (ppEsPruebas()) ppRegistraRegion(5, [
  { nombre: 'Valle Nevado', art: 'el', fondo: 'fondo-nevada', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.08, 0.14], hielo: [0.02, 0.05] } },   // 41: la gigante
  { nombre: 'Fábrica de Chocolate', art: 'la', fondo: 'fondo-chocolate', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.1, 0.16], hielo: [0.03, 0.06], concha: [0.01, 0.03] } },   // 42
  { nombre: 'Torre de los Relojes', art: 'la', fondo: 'fondo-relojes', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], hielo: [0.04, 0.07], concha: [0.02, 0.04] } },   // 43
  { nombre: 'Plaza del Carrusel', art: 'la', fondo: 'fondo-carrusel', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.1, 0.16], triple: [0.03, 0.05], hielo: [0.03, 0.06], concha: [0.03, 0.06] } },   // 44: dos gigantes, conchas y triples
  { nombre: 'Jardín del Té', art: 'el', fondo: 'fondo-te', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], triple: [0.04, 0.06], hielo: [0.04, 0.07], concha: [0.03, 0.06] } },   // 45
  { nombre: 'Granja Amapola', art: 'la', fondo: 'fondo-granja', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], triple: [0.04, 0.07], hielo: [0.04, 0.07], concha: [0.04, 0.07] } },   // 46
  { nombre: 'Bosque de Otoño', art: 'el', fondo: 'fondo-otono', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.12, 0.18], triple: [0.04, 0.07], hielo: [0.05, 0.08], concha: [0.04, 0.07] } },   // 47
  { nombre: 'Colinas de la Luna', art: 'las', fondo: 'fondo-luna', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.03, 0.05], burbujas: [0.02, 0.04], doble: [0.1, 0.16], triple: [0.04, 0.06], hielo: [0.04, 0.07], concha: [0.03, 0.06] } },   // 48: todo mezclado
  { nombre: 'Playa de las Cometas', art: 'la', fondo: 'fondo-cometas', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.04, 0.06], burbujas: [0.03, 0.05], doble: [0.1, 0.16], triple: [0.04, 0.06], hielo: [0.05, 0.08], concha: [0.03, 0.06] } },   // 49
  { nombre: 'Gran Árbol de las Estaciones', art: 'el', fondo: 'fondo-arbol', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.04, 0.06], burbujas: [0.03, 0.05], doble: [0.12, 0.17], triple: [0.04, 0.07], hielo: [0.05, 0.08], concha: [0.04, 0.06] } },   // 50: el jefazo
]);
