// Fans of Pop · LAS COSITAS EN AGUA, las reglas (dominio: sin reloj, azar, SAVE ni dibujo; tarea 655, ADR 320). Lo que flota por el fondo
// de los mundos se mueve como en el juego de agua con aros: al inclinar el móvil se desliza hacia el lado que baja, se balancea y vuelve
// solo a su sitio. Cada cosita es un muelle en agua: la inclinación la empuja (más a las pesadas), el muelle la devuelve y el agua la frena.
// Las burbujitas pesan «al revés»: suben hacia el lado contrario, como el aire. Lo pinta js/comun/dibujo/fondo.js.
'use strict';
const PP_AGUA_REGLAS = (() => {
  // el agua que eligió Pepins (06-12-2026): empuje con el móvil a tope (px/s² del lienzo de 540), fuerza del muelle y freno del agua
  const AGUA = Object.freeze({ empuje: 600, muelle: 6, freno: 3.5 });
  const DT_MAX = 0.05, PASOS = 4;   // un fotograma lento no hace saltar nada: como mucho 50 ms, en 4 pasitos
  const QUIETA = Object.freeze({ dx: 0, dy: 0, vx: 0, vy: 0 });
  /** El peso de la cosita `i` de las que flotan (tres tamaños: la grande pesa más) y de las burbujitas (negativo: suben). */
  const pesoFigura = i => 0.8 + (i % 3) * 0.25;
  const PESO_BURBUJITA = -0.7;
  /** Unas cositas quietas en su sitio. */
  const quietas = n => Object.freeze(Array.from({ length: n }, () => QUIETA));
  function pasito(o, peso, inc, h, a) {
    const ax = a.empuje * peso * inc.x - a.muelle * o.dx - a.freno * o.vx;
    const ay = -a.empuje * peso * inc.y - a.muelle * o.dy - a.freno * o.vy;   // bajar la parte de arriba (y > 0) las lleva hacia arriba de la pantalla
    const vx = o.vx + ax * h, vy = o.vy + ay * h;
    return { dx: o.dx + vx * h, dy: o.dy + vy * h, vx, vy };
  }
  /** Avanza `dt` segundos: cositas de antes, sus pesos (función del índice), la inclinación { x, y } de -1 a 1 → cositas nuevas. */
  function avanza(cositas, peso, inc, dt, a = AGUA) {
    const h = Math.min(DT_MAX, Math.max(0, dt || 0)) / PASOS;
    return Object.freeze(cositas.map((o, i) => {
      let r = o;
      for (let k = 0; k < PASOS; k++) r = pasito(r, peso(i), inc, h, a);
      return Object.freeze(r);
    }));
  }
  return Object.freeze({ AGUA, quietas, avanza, pesoFigura, PESO_BURBUJITA });
})();
