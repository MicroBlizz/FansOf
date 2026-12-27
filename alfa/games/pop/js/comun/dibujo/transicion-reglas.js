// Fans of Pop · LA TRANSICIÓN A COMBATE, reglas puras (tarea 1010): al pulsar un compañero escondido los pops tapan la pantalla con una
// forma (espiral, círculo, cuadrado o cortinilla, por turnos) y al destaparla sale su duelo. Aquí: qué forma toca, cuándo sale cada pop y
// en qué momento va cada fase. Sin reloj, azar ni DOM; lo dibuja transicion.js.
'use strict';
const PP_TRANS_R = (() => {
  const FORMAS = Object.freeze(['espiral', 'circulo', 'cuadrado', 'cortinilla']);
  // milisegundos: dos destellos, tapar, un respiro con todo tapado y destapar. `ENTRA`: lo que tarda cada pop en crecer o encoger
  const T = Object.freeze({ destello: 360, tapa: 760, respiro: 180, destapa: 460, entra: 150 });
  const CUBIERTA = T.destello + T.tapa + T.respiro / 2;   // aquí ya no se ve nada de debajo: se abre la ventana
  const TOTAL = T.destello + T.tapa + T.respiro + T.destapa;

  // la forma número `n` (se turnan, así se ven las cuatro)
  const forma = n => FORMAS[((Math.floor(n) % FORMAS.length) + FORMAS.length) % FORMAS.length] || FORMAS[0];

  const acota = v => Math.min(1, Math.max(0, v));
  // Cuándo tapa la forma `f` la celda (x, y) de la pantalla (de 0 a 1 cada una): 0 la primera, 1 la última. `fila`: su fila en la rejilla;
  // `asp`: alto entre ancho de la pantalla (para que el círculo sea redondo)
  const ORDEN = {
    espiral(x, y, fila, asp) {   // un remolino de dos brazos que engordan hasta taparlo todo
      const dx = x - 0.5, dy = (y - 0.5) * asp, r = Math.hypot(dx, dy) / Math.hypot(0.5, 0.5 * asp);
      return acota((((Math.atan2(dy, dx) / Math.PI + r * 1.6) % 1) + 1) % 1);
    },
    circulo: (x, y, fila, asp) => acota(Math.hypot(x - 0.5, (y - 0.5) * asp) / Math.hypot(0.5, 0.5 * asp)),   // un redondel que crece desde el centro
    cuadrado: (x, y) => acota(Math.floor((1 - Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)) * 2) * 6) / 5),   // marcos, uno dentro de otro
    cortinilla: (x, y, fila) => acota(Math.floor(fila / 3) % 2 ? 1 - x : x),   // tiras que entran una por cada lado
  };
  const orden = (f, x, y, fila = 0, asp = 1) => ORDEN[f](x, y, fila, asp);
  const SIGUE = Object.freeze(['circulo', 'cortinilla']);   // destapan en el mismo orden en que taparon: el hueco sigue su camino

  // El tamaño (0 a 1) del pop de orden `o` en el instante `t`. Destapa al revés de como tapó, menos las de `SIGUE`
  function escala(f, o, t) {
    const sale = T.destello + o * (T.tapa - T.entra);
    if (t < sale) return 0;
    const quita = T.destello + T.tapa + T.respiro + (SIGUE.includes(f) ? o : 1 - o) * (T.destapa - T.entra);
    if (t < quita) return acota((t - sale) / T.entra);
    return acota(1 - (t - quita) / T.entra);
  }
  // lo blanco de los dos destellos del principio (0 a 1)
  const destello = t => (t >= 0 && t < T.destello ? Math.abs(Math.sin((t / T.destello) * Math.PI * 2)) : 0);

  // La rejilla al tresbolillo que cubre `ancho` x `alto` con huecos imposibles (discos de radio `radio`): { paso, radio, celdas: [{ x, y, fila }] }
  function rejilla(ancho, alto) {
    const paso = Math.max(36, Math.min(ancho, alto) / 6), alta = paso * 0.86, celdas = [];
    for (let fila = 0; (fila - 1) * alta < alto; fila++) {
      for (let x = fila % 2 ? paso / 2 : 0; x < ancho + paso / 2; x += paso) celdas.push({ x, y: fila * alta, fila });
    }
    return { paso, radio: paso * 0.66, celdas };
  }

  return Object.freeze({ FORMAS, T, CUBIERTA, TOTAL, forma, orden, escala, destello, rejilla });
})();
if (typeof module !== 'undefined') module.exports = PP_TRANS_R;
