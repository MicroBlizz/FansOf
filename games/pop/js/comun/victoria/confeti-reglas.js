// Fans of Pop · REGLAS DEL CONFETI de la victoria (tarea 458): dominio puro, sin pantalla, sin azar propio y sin reloj. Dice cómo
// cae cada trocito (la curva cubic-bezier(.25,.6,.5,1) de antes, en código) y dónde está cuando han pasado t segundos.
// Lo pinta en un solo lienzo js/comun/victoria/confeti-lienzo.js.
'use strict';
const PP_CONFETI_R = (() => {
  const X1 = 0.25, Y1 = 0.6, X2 = 0.5, Y2 = 1;   // la curva de la caída
  const CAIDA = 1.05;       // cae 105 % del alto de la pantalla
  const DESVANECE = 0.85;   // desde aquí del tiempo se va apagando
  const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  const dbez = (t, a, b) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  // t de la curva cuya x vale p: Newton y, si se atasca, bisección
  function resuelve(p) {
    let t = p;
    for (let i = 0; i < 8; i++) {
      const e = bez(t, X1, X2) - p, d = dbez(t, X1, X2);
      if (Math.abs(e) < 1e-7) return t;
      if (d < 1e-6) break;
      t -= e / d;
    }
    let a = 0, b = 1; t = p;
    for (let i = 0; i < 40; i++) {
      t = (a + b) / 2;
      if (bez(t, X1, X2) < p) a = t; else b = t;
    }
    return t;
  }
  // la curva evaluada en p (0 a 1)
  const curva = p => {
    if (!(p > 0)) return 0;
    if (p >= 1) return 1;
    return bez(resuelve(p), Y1, Y2);
  };
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const mezcla = (a, b, u) => a + u * (b - a);
  // n piezas con su sitio, tamaño, color, recorrido, giro, cuándo salen (desde, en s) y cuánto duran (dura, en s)
  function piezas(n, colores, retraso, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Array.isArray(colores) || !colores.length || typeof azar !== 'function') return Object.freeze([]);
    const r = num(retraso, 0), lista = [];
    for (let k = 0; k < n; k++) {
      const l = mezcla(0, 100, azar()), giro = mezcla(-540, 540, azar()), dx = mezcla(-60, 60, azar());
      const desde = r + mezcla(0.8, 1.8, azar()), dura = mezcla(2.2, 3.6, azar()), tam = mezcla(8, 16, azar());
      lista.push(Object.freeze({ l, tam, color: colores[k % colores.length], dx, giro, desde, dura }));
    }
    return Object.freeze(lista);
  }
  // dónde está la pieza a los t segundos de lanzar la tanda; null si aún no sale o ya acabó. giro en radianes
  function en(pieza, t, alto) {
    const local = t - pieza.desde;
    if (!(local >= 0) || local >= pieza.dura) return null;
    const p = local / pieza.dura, c = curva(p);
    const alfa = p <= DESVANECE ? 1 : 1 - curva((p - DESVANECE) / (1 - DESVANECE));
    return { dx: c * pieza.dx, dy: c * CAIDA * num(alto, 0), giro: c * pieza.giro * Math.PI / 180, alfa };
  }
  const acabada = (lista, t) => lista.every(p => t - p.desde >= p.dura);
  return Object.freeze({ curva, piezas, en, acabada });
})();
