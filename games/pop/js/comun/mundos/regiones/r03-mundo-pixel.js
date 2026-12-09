// Fans of Pop · REGIÓN 3, «Mundo Píxel» (mundos 21 a 30; tarea 614). Su truco es el TÚNEL (PP_TRUCOS.tunel, regiones/tunel.js): lo que sale
// por un borde entra por el otro. Reglas, tamaños y formas en docs/pop/region-3/reglas.md (ADR 310 y 314); las formas de cada mundo, en
// js/comun/dibujo/formas-region3.js (PP_FORMAS_MUNDO 20 a 29).
// SOLO EN PRUEBAS (alfa y desarrollo) y en la app con el flag pop-mundo-pixel (ppRegionPixel, partida/entorno.js) hasta la tarea 621, que la abre a todos cuando estén su arte (615), compañeros (616), jefes (617),
// efectos (618), presentación de Lola (619) y música (620). El compañero de rescate de cada mundo, en su nivel 7 (PP_RESCATES, puestos 20 a 29; tarea 616).
// Mismas claves que la región 2 (r02-valle-arcoiris.js) y una más: `tunel`, qué da la vuelta en ese mundo: { filas: 'algunas' | 'todas' | null,
// columnas: 'todas' | null }. La moneda píxel es el tipo 'moneda' de `esp` (y 'monedaDoble', escondida en una burbuja doble).
// Y `pocas` (tarea 730, Pepins 09-12-2026, idea A): piezas contadas ([al empezar, al acabar el mundo], ppArma en mundos/niveles.js) para que cada compañero
// de rescate sirva desde su mundo: aspas del Tucán (22 a 26), pétalos del Cactus (23 a 27), cohetes del Dinosaurito (24 a 27) y aspas grandes del Juguete (27 a 29).
'use strict';
if (ppRegionPixel()) (() => {
  const FILAS = { filas: 'todas', columnas: null }, COLUMNAS = { filas: null, columnas: 'todas' }, TODO = { filas: 'todas', columnas: 'todas' };
  ppRegistraRegion(3, [
    { nombre: 'Cueva de Cristales', art: 'la', fondo: 'fondo-cueva', niveles: 20, amigos: [7], lado: [11, 11], tunel: { filas: 'algunas', columnas: null }, esp: { doble: [0.04, 0.1] } },   // 21: túnel en algunas filas
    { nombre: 'Selva de los Tucanes', art: 'la', fondo: 'fondo-selva', niveles: 20, amigos: [7], lado: [11, 11], tunel: FILAS, esp: { doble: [0.06, 0.12] }, pocas: { aspa: [1, 3] } },   // 22: todas las filas
    { nombre: 'Oasis del Desierto', art: 'el', fondo: 'fondo-desierto', niveles: 20, amigos: [7], lado: [11, 12], tunel: COLUMNAS, esp: { doble: [0.06, 0.12], hielo: [0.03, 0.06] }, pocas: { aspa: [1, 2], petalo: [1, 3] } },   // 23: columnas
    { nombre: 'Volcán de Gominola', art: 'el', fondo: 'fondo-volcan', niveles: 20, amigos: [7], lado: [12, 12], tunel: TODO, esp: { doble: [0.06, 0.12], triple: [0.02, 0.05] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 3] } },   // 24: sin bordes
    { nombre: 'Montaña de la Aurora', art: 'la', fondo: 'fondo-aurora', niveles: 20, amigos: [7], lado: [12, 12], tunel: FILAS, nueva: 'moneda', esp: { moneda: [0.02, 0.04], doble: [0.06, 0.12] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 2] } },   // 25: moneda píxel
    { nombre: 'Isla del Tesoro', art: 'la', fondo: 'fondo-tesoro', niveles: 20, amigos: [7], lado: [12, 12], tunel: COLUMNAS, nueva: 'monedaDoble', esp: { monedaDoble: [0.02, 0.04], doble: [0.06, 0.12], hielo: [0.02, 0.05] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 2] } },   // 26: monedas escondidas
    { nombre: 'Fábrica de Juguetes', art: 'la', fondo: 'fondo-juguetes', niveles: 20, amigos: [7], lado: [12, 13], tunel: TODO, esp: { moneda: [0.02, 0.03], doble: [0.06, 0.1] }, pocas: { petalo: [1, 2], cohete: [1, 2], aspaGrande: [1, 2] }, aspas: [{ tipo: 'aspa' }] },   // 27: aspas con túnel
    { nombre: 'Biblioteca Mágica', art: 'la', fondo: 'fondo-biblioteca', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.03, 0.06], petalo: [0.03, 0.06], moneda: [0.02, 0.03], doble: [0.06, 0.1] }, pocas: { aspaGrande: [1, 2] } },   // 28: cohetes y pétalos
    { nombre: 'Salón Recreativo', art: 'el', fondo: 'fondo-arcade', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.03, 0.05], petalo: [0.03, 0.05], monedaDoble: [0.02, 0.03], doble: [0.06, 0.1], hielo: [0.03, 0.05] }, pocas: { aspaGrande: [1, 2] }, aspas: [{ tipo: 'aspa' }, { tipo: 'hielo' }] },   // 29: todo mezclado
    { nombre: 'Castillo Píxel', art: 'el', fondo: 'fondo-castillo', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.04, 0.06], petalo: [0.03, 0.05], doble: [0.08, 0.12], hielo: [0.03, 0.06] }, aspas: [{ tipo: 'aspa', doble: true }, { tipo: 'grande' }] },   // 30: el jefazo, el CEO rey
  ]);
})();
