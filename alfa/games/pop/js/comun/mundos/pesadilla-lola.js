// Fans of Pop · LOLA EXPLICA LA REGLA DE LA PESADILLA DEL VALLE (adaptador; tarea 574, sigue a la 572 y a PP_PES_REGLA, regiones/pesadilla-reglas.js).
// La primera vez que juegas la Pesadilla de cada regla (aspa, aspa grande, larga, damero, aspa y cruz) Lola dice UNA frase corta y la manita señala una
// burbuja con sus casillas brillando (lo que cambiaría): enseñar jugando, sin leer (Pepins, 09-12-2026, boceto A). Desaparece con el primer toque. Aparte, en
// el mundo del damero cada burbuja lleva su marca durante todo el nivel: X = aspa, + = cruz (boceto C). Sin arte nuevo: solo trazos. Las frases están en
// PP_TUTO (js/comun/pantallas/lola.js, claves pes_<regla>); lo llaman ppTutorialesCamino (js/comun/partida/partida.js) y ppPesPinta (pesadilla-pinta.js).
'use strict';
const PP_PES_LOLA = (() => {
  const COLOR = Object.freeze({ brillo: '#ffd23f', tinta: '#1a1030', marca: '#ffffff' });
  // la clave de la frase de una regla (null si esa Pesadilla es la de siempre y no hay nada nuevo que explicar)
  const claveDe = reg => (reg && PP_TUTO['pes_' + reg] ? 'pes_' + reg : null);
  // al empezar un nivel de Pesadilla: si Lola dice la frase ahora (primera vez), el tablero guarda su demostración: la burbuja de la solución y lo que cambiaría
  function explica(T, d) {
    const k = claveDe(d.reg); if (!T || !d.lo || !k) return;
    const antes = !!SAVE.tuto[k]; ppTutorial(k);
    if (antes || !SAVE.tuto[k] || !T.sol.size) return;
    const i = [...T.sol][0];
    T.demo = { i, celdas: ppAfectaLO(T.reg, T.n, T.mask, i) };
  }
  // ¿se ve ahora la demostración? Hasta el primer toque, y no mientras entra el tablero
  const verDemo = T => !!(T.demo && !T.tocado && !T.hecho);
  // la marca de una burbuja del damero: X (aspa) o + (cruz), con borde oscuro para verse sobre cualquier color
  function marca(c, cx, cy, r, aspa) {
    const k = r * 0.36; c.lineCap = 'round';
    for (const [col, ancho] of [[COLOR.tinta, 9], [COLOR.marca, 5]]) {
      c.lineWidth = ancho; c.strokeStyle = col; c.beginPath();
      if (aspa) { c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); }
      else { c.moveTo(cx - k * 1.2, cy); c.lineTo(cx + k * 1.2, cy); c.moveTo(cx, cy - k * 1.2); c.lineTo(cx, cy + k * 1.2); }
      c.stroke();
    }
  }
  function pintaMarcas(c, T, g, r) {
    c.save(); c.globalAlpha = 0.85;
    for (let i = 0; i < T.up.length; i++) { if (!T.mask[i]) continue; const [cx, cy] = ppCentro(g, i); marca(c, cx, cy, r, (i % T.n + Math.floor(i / T.n)) % 2 === 0); }
    c.restore();
  }
  // las casillas que cambiarían: aro amarillo que late, y en la que se toca, la manita
  function pintaDemo(c, T, g, r, t) {
    const pulso = 0.5 + 0.5 * Math.sin(t * 5);
    c.save();
    for (const i of T.demo.celdas) {
      const [cx, cy] = ppCentro(g, i);
      c.beginPath(); c.arc(cx, cy, r * (1.02 + 0.06 * pulso), 0, Math.PI * 2); c.fillStyle = 'rgba(255,210,63,' + (0.25 + 0.2 * pulso) + ')'; c.fill();
      c.lineWidth = 7; c.strokeStyle = COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = COLOR.brillo; c.stroke();
    }
    c.restore();
    const [mx, my] = ppCentro(g, T.demo.i); ppMano(c, mx, my, t);
  }
  // lo que se pinta encima del tablero de Pesadilla (lo llama ppPesPinta)
  function pinta(c, T, t) {
    if (!T.lo || !T.reg || T.hecho || PP_FX.entrada > 0.02) return;
    const g = ppGeom(T.n), r = g.celda * 0.4;
    if (T.reg === 'damero') pintaMarcas(c, T, g, r);
    if (verDemo(T)) pintaDemo(c, T, g, r, t);
  }
  return Object.freeze({ claveDe, explica, verDemo, pinta });
})();
