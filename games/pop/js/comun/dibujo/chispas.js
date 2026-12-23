// Fans of Pop · CHISPAS (tarea #110, «vida al hacer pop»): las cuentas de las chispas de cada pop, del botecito de la bandeja y
// del confeti de fin de nivel. Dominio puro: sin pantalla, sin reloj y sin azar suelto (el azar entra por parámetro, una función
// que da un número de 0 a 1). Devuelve partículas con la misma forma que las de PP_FX.parts (js/comun/dibujo/efectos.js), que las mueve y pinta.
'use strict';
const PP_CHISPAS = (() => {
  // pastel: blanco, amarillo, rosa, azul cielo y verde menta (nada de gris ni lila)
  const COLORES = Object.freeze(['#ffffff', '#fff3a0', '#ffb3d9', '#9fdcff', '#a8f0c6']);
  const VIDA = 0.45, TOPE = 400, BOTE_DUR = 0.18, BOTE_PX = 5, VUELTA = Math.PI * 2;
  const entre = (azar, a, b) => a + azar() * (b - a);

  // las chispas de UN pop: de 6 a 8, repartidas en círculo desde el centro de la burbuja, sin gravedad; `colores`, los del pop puesto (tarea 708)
  // `formas`: si se dan, cada chispa lleva la suya por turnos (el copo y la estrella del Mundo de Nieve, js/comun/dibujo/navidad-fx.js)
  function chispas(cx, cy, azar, colores = COLORES, formas = null) {
    const n = 6 + Math.min(2, Math.floor(azar() * 3)), giro = azar() * VUELTA, res = [];
    for (let k = 0; k < n; k++) {
      const a = giro + k * VUELTA / n, v = entre(azar, 150, 230);
      res.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: entre(azar, 2.5, 4.5), t: 0, vida: VIDA, g: 0, col: colores[k % colores.length], ...(formas ? { forma: formas[k % formas.length] } : {}) });
    }
    return res;
  }

  // el confeti de fin de nivel: de 60 a 80 papelitos que caen despacio desde encima de la pantalla, a lo ancho
  function confeti(ancho, azar) {
    const n = 60 + Math.min(20, Math.floor(azar() * 21)), res = [];
    for (let k = 0; k < n; k++) {
      res.push({ x: entre(azar, 0, ancho), y: entre(azar, -160, -10), vx: entre(azar, -60, 60), vy: entre(azar, 120, 320), r: entre(azar, 4, 8), t: 0, vida: entre(azar, 1.6, 2.6), g: 260, col: COLORES[k % COLORES.length] });
    }
    return res;
  }

  // el botecito de la bandeja: cuántos píxeles de diseño baja el tablero a los t segundos del toque (baja y vuelve; fuera de tiempo, 0)
  function bote(t) {
    if (!(t >= 0) || t >= BOTE_DUR) return 0;
    return BOTE_PX * Math.sin(t / BOTE_DUR * Math.PI);
  }

  // el tope de partículas vivas: si hay más, se quedan las más nuevas (las últimas de la lista)
  function recorta(parts, tope = TOPE) {
    return parts.length > tope ? parts.slice(parts.length - tope) : parts;
  }

  // en un mundo píxel (región 3, tarea 618, Pepins eligió «cuadraditos» el 08-12-2026) cada partícula es un cuadrado de la rejilla de
  // PIXEL px que encoge a saltos: dónde va y cuánto mide
  const PIXEL = 4;
  const enRejilla = (v, u) => Math.round(v / u) * u;
  function cuadro(p, u = PIXEL) {
    const f = Math.max(0, 1 - p.t / p.vida), lado = Math.max(u, Math.ceil(p.r * 2 * f / u) * u);
    return { x: enRejilla(p.x - lado / 2, u), y: enRejilla(p.y - lado / 2, u), lado };
  }
  // la onda de un golpe en un mundo píxel: un anillo de cuadrados de 2 píxeles de lado, de radio `r`; a partir de 2/3 de su vida (`k`), a media luz
  function anillo(x, y, r, k, u = PIXEL) {
    const radio = enRejilla(r, u), n = Math.max(16, Math.floor(radio / 2)), puntos = [];
    for (let i = 0; i < n; i++) { const a = i * VUELTA / n; puntos.push({ x: enRejilla(x + Math.cos(a) * radio, u), y: enRejilla(y + Math.sin(a) * radio, u) }); }
    return { lado: 2 * u, luz: k < 2 / 3 ? 1 : 0.5, puntos };
  }

  return Object.freeze({ COLORES, VIDA, TOPE, BOTE_DUR, BOTE_PX, PIXEL, chispas, confeti, bote, recorta, cuadro, anillo });
})();
