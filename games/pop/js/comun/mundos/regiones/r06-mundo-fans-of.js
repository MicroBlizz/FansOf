// Fans of Pop · REGIÓN 6, «Mundo Fans Of» (mundos 51 a 60; tarea 744). Cada mundo trae su mecánica (PP_MEC, mundos/mecanicas/mecanicas.js; la pone el
// truco `fans`, regiones/trucos.js): el 51, el CAMUFLAJE (burbujas escondidas); el 52, los EXPEDIENTES EN ORDEN (numeradas 1, 2 y 3); el 53, la GRÚA IMÁN
// (arrastrar para cambiar dos vecinas); el 54, la MURALLA Y LAS ANTORCHAS; el 55,
// el CHARCO DE ACEITE; el 56, SUBES DE NIVEL (un poder a elegir cada 25 burbujas); el 57, las ISLAS ESPEJO; el 58, la SERPIENTE; el 59, TU TORRE; el 60, las CARTAS
// boca abajo. Mezclan
// las especiales de siempre, cada vez más. Tableros de 16x16 (Pepins), con las formas de js/comun/dibujo/formas-region6.js.
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js). Mismas claves que la región 5 (r05-pueblo-estaciones.js).
'use strict';
if (ppEsPruebas()) ppRegistraRegion(6, [
  { nombre: 'Estación de los Colados', art: 'la', fondo: 'fondo-colados', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.05, 0.14], hielo: [0.01, 0.05], concha: [0, 0.04], triple: [0, 0.03] } },   // 51: camuflaje
  { nombre: 'Archivo del Papeleo', art: 'el', fondo: 'fondo-archivo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 52: expedientes
  { nombre: 'Chatarrería Espacial', art: 'la', fondo: 'fondo-chatarra', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 53: grúa imán
  { nombre: 'Altar de las Runas', art: 'el', fondo: 'fondo-altar', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 54: muralla y antorchas
  { nombre: 'Circuito de los Karts', art: 'el', fondo: 'fondo-circuito', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 55: charco de aceite
  { nombre: 'Pradera de la Horda', art: 'la', fondo: 'fondo-horda', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 56: subes de nivel
  { nombre: 'Cielo de las Islas', art: 'el', fondo: 'fondo-cielo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 57: islas espejo
  { nombre: 'Tablero de la Serpiente', art: 'el', fondo: 'fondo-serpiente', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 58: la serpiente
  { nombre: 'Laberinto de las Torres', art: 'el', fondo: 'fondo-laberinto', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 59: tu torre
  { nombre: 'Torre del Jefazo', art: 'la', fondo: 'fondo-jefazo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 60: cartas boca abajo
]);
