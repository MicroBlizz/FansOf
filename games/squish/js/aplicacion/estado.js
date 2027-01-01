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
