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
