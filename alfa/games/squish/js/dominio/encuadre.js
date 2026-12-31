// Fans of Squish · dominio · ENCUADRE: cuánto mundo se ve para que quepa el tablero. `z`: 1 es lo de siempre (6 x 12,9 casillas); los tableros
// grandes se ven de más lejos. OX y OY, la esquina del tablero; x0 y x1, los bordes; suelo, hasta dónde esperan los animales.
'use strict';
SQ.encuadre = ({ R, C, sombra }) => {
  const z = Math.max(1, C / 5, R / 5.5), W = 6 * z;
  const alto = z > 1 ? 1.62 * z : 2.1 + (4 - R) / 2, OY = sombra ? Math.max(alto, 2.25 * z) : alto;   // con sombra, la nube pide sitio sobre el tablero
  return { z, OX: 3 - C / 2, OY, x0: 3 - W / 2, x1: 3 + W / 2, suelo: 11.5 * z };
};
// el rincón donde duerme el topo: [x, y, tamaño]
SQ.rincon = ({ z }) => [3 + 2.1 * z, 10.45 * z, 0.72];
