// Fans of Pop · RAID, la FIESTA de la superbomba (tarea 460; Pepins, 29-11-2026: «para ver el alcance», «nada violento, algo kawaii y cozy»,
// «con mucho arcoíris, más grande y más largo», «las tres, al azar»). Tres dibujos de FIESTA.dura segundos, uno al azar cada vez:
// · 'burbuja': una burbuja gigante tornasolada del tamaño del alcance que se infla con carita feliz, tiembla y hace pop soltando corazones,
//   estrellas y brillos;
// · 'arcoiris': un arcoíris que crece de lado a lado del alcance, con una nube con carita en cada pie, y una lluvia suave de corazones y estrellas;
// · 'flor': una flor enorme con pétalos de los colores del arcoíris que se abre desde el centro, con carita, y al final suelta los pétalos.
// Las tres empiezan con el ARO de arcoíris que marca el alcance. Usan los dibujos del juego (f-nube, i-vida, fx-estrellita, fx-estrella); si uno
// no ha llegado, una bolita pastel de su color. pinta(c, f, px, py, radio, imagen): `f` = { tipo, t } (t en segundos); (px, py) = la casilla en
// pantalla; `radio` = el del alcance en píxeles. Sin estado, reloj ni azar: el tipo lo elige efectos.js.
'use strict';
const PP_RAID_SUPERFX = (() => {
  const TAU = Math.PI * 2;
  const FIESTA = Object.freeze({ dura: 3, tipos: Object.freeze(['burbuja', 'arcoiris', 'flor']) });
  const ARCOIRIS = Object.freeze(['#ff8fb1', '#ffb36b', '#ffe36e', '#9be58a', '#8fd4ff', '#c9a8ff']);
  const LLUVIA = Object.freeze(['i-vida', 'fx-estrellita', 'fx-estrella', 'i-vida', 'fx-estrellita']);
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const suave = k => 1 - Math.pow(1 - k, 3);
  const rebote = k => (k <= 0 ? 0 : k >= 1 ? 1 : suave(k) * (1 + 0.15 * Math.sin(k * Math.PI)));   // crece pasándose un poco, como un globo

  // un dibujo del juego centrado en (x, y) con lado `tam`; si no ha llegado, una bolita de su color con brillo
  function pieza(c, imagen, k, x, y, tam, col) {
    if (tam <= 0) return;
    const im = imagen(k);
    if (im) { c.drawImage(im, x - tam / 2, y - tam / 2, tam, tam); return; }
    c.fillStyle = col; c.beginPath(); c.arc(x, y, tam / 2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.beginPath(); c.arc(x - tam * 0.15, y - tam * 0.15, tam * 0.14, 0, TAU); c.fill();
  }
  // una carita kawaii (ojos, mofletes y sonrisa) de tamaño `s` centrada en (x, y)
  function carita(c, x, y, s) {
    c.fillStyle = '#5a3a4a';
    for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * 0.32, y - s * 0.05, s * 0.09, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255, 130, 170, 0.6)';
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * s * 0.5, y + s * 0.14, s * 0.13, s * 0.08, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#5a3a4a'; c.lineWidth = Math.max(2, s * 0.06); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + s * 0.06, s * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // el anillo de arcoíris en el borde del alcance: seis tramos de colores que giran
  function aro(c, px, py, r, t, ancho) {
    if (r <= 0) return;
    c.lineWidth = ancho; c.lineCap = 'round';
    ARCOIRIS.forEach((col, i) => {
      const a = t * 0.8 + (i / ARCOIRIS.length) * TAU;
      c.strokeStyle = col; c.beginPath(); c.arc(px, py, r, a, a + TAU / ARCOIRIS.length - 0.08); c.stroke();
    });
  }
  // corazones y estrellas que salen del centro hacia fuera al ritmo `k` (0 a 1) y se apagan
  function brillos(c, imagen, px, py, radio, k, n) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.globalAlpha *= 1 - k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + i * 0.37, d = radio * (0.2 + 1.1 * suave(k)) * (0.8 + (i % 3) * 0.15);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], px + Math.cos(a) * d, py + Math.sin(a) * d, radio * 0.3, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la burbuja gigante: se infla, tiembla y hace pop ---------- */
  function burbuja(c, imagen, px, py, radio, t) {
    const infla = rebote(tramo(t, 0.1, 1.1)), tiembla = Math.sin(t * 18) * 0.04 * tramo(t, 1.1, 1.3) * (1 - tramo(t, 1.9, 2.1));
    if (t < 2.1 && infla > 0) {
      const r = radio * 0.95 * infla, a0 = c.globalAlpha;   // a0: el desvanecido de toda la fiesta, que se respeta
      c.save(); c.translate(px, py); c.scale(1 + tiembla, 1 - tiembla);
      // relleno rosa crema tornasolado (unos aros pastel de dentro afuera) y el borde de arcoíris, grueso, alrededor de toda la burbuja
      ARCOIRIS.forEach((col, i) => { c.globalAlpha = a0 * 0.16; c.fillStyle = col; c.beginPath(); c.arc(-r * 0.05 * i / 6, -r * 0.05 * i / 6, r * (1 - i * 0.12), 0, TAU); c.fill(); });
      c.globalAlpha = a0 * 0.4; c.fillStyle = '#fff0f8'; c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); c.fill();
      c.globalAlpha = a0;
      ARCOIRIS.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = Math.max(4, r * 0.07); c.beginPath(); c.arc(0, 0, r, (i / 6) * TAU + t, ((i + 1) / 6) * TAU + t); c.stroke(); });
      c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, TAU); c.fill();
      carita(c, 0, r * 0.05, r * 0.55);
      c.restore();
    }
    // el POP: un aro blanco que se abre de golpe y una lluvia de corazones y estrellas hacia fuera
    const pop = tramo(t, 2.1, 2.45);
    if (pop > 0 && pop < 1) { c.save(); c.globalAlpha *= 1 - pop; c.strokeStyle = '#ffffff'; c.lineWidth = radio * 0.08 * (1 - pop) + 2; c.beginPath(); c.arc(px, py, radio * (0.95 + 0.4 * pop), 0, TAU); c.stroke(); c.restore(); }
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 24);
  }

  /* ---------- el arcoíris con dos nubes y lluvia de corazones ---------- */
  function arcoiris(c, imagen, px, py, radio, t) {
    const crece = suave(tramo(t, 0.15, 1.1)), base = py + radio * 0.35, ancho = radio * 0.1;
    ARCOIRIS.forEach((col, i) => {
      c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round';
      c.beginPath(); c.arc(px, base, radio * 1.05 - i * ancho, Math.PI, Math.PI + Math.PI * crece); c.stroke();
    });
    const nube = suave(tramo(t, 0.05, 0.5)) * radio * 0.6;
    for (const d of [-1, 1]) {
      const x = px + d * (radio * 1.05 - ancho * 2.5);
      pieza(c, imagen, 'f-nube', x, base, nube, '#fff6fb');
      if (!imagen('f-nube') && nube > 0) carita(c, x, base, nube * 0.6);
    }
    const llueve = tramo(t, 0.9, 1.2) * (1 - tramo(t, FIESTA.dura - 0.4, FIESTA.dura));
    if (llueve <= 0) return;
    c.save(); c.globalAlpha *= llueve;
    for (let i = 0; i < 16; i++) {
      const x = px + ((i + 0.5) / 16 * 2 - 1) * radio * 0.9, cae = (t * radio * 0.5 + i * radio * 0.29) % (radio * 1.3);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], x + Math.sin(t * 3 + i) * radio * 0.04, base - radio * 0.95 + cae, radio * 0.18, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la flor gigante: se abre, gira despacio y suelta los pétalos ---------- */
  function flor(c, imagen, px, py, radio, t) {
    const abre = rebote(tramo(t, 0.1, 1.1)), suelta = suave(tramo(t, 2.1, FIESTA.dura)), n = 8;
    c.save();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * 0.4, d = radio * 0.45 * abre + radio * 0.9 * suelta;
      c.save(); c.globalAlpha *= 1 - suelta; c.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); c.rotate(a + suelta * 3);
      c.fillStyle = ARCOIRIS[i % ARCOIRIS.length]; c.beginPath(); c.ellipse(0, 0, radio * 0.42 * abre, radio * 0.24 * abre, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.45)'; c.beginPath(); c.ellipse(-radio * 0.08 * abre, -radio * 0.06 * abre, radio * 0.16 * abre, radio * 0.07 * abre, 0, 0, TAU); c.fill();
      c.restore();
    }
    const centro = radio * 0.32 * abre * (1 - suelta);
    if (centro > 0) {
      c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(px, py, centro, 0, TAU); c.fill();
      c.fillStyle = '#ffd03a'; c.beginPath(); c.arc(px, py + centro * 0.1, centro * 0.85, 0, Math.PI); c.fill();
      carita(c, px, py, centro);
    }
    c.restore();
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 12);
  }

  const DIBUJA = Object.freeze({ burbuja, arcoiris, flor });
  function pinta(c, f, px, py, radio, imagen) {
    c.save();
    c.globalAlpha = 1 - tramo(f.t, FIESTA.dura - 0.35, FIESTA.dura);
    aro(c, px, py, radio * suave(tramo(f.t, 0, 0.4)), f.t, Math.max(4, radio * 0.06));
    (DIBUJA[f.tipo] || burbuja)(c, imagen, px, py, radio, f.t);
    c.restore();
  }
  return Object.freeze({ FIESTA, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SUPERFX;
