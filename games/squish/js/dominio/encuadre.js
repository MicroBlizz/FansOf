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
