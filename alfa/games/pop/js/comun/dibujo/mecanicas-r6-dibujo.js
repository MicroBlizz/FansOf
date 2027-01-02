// Fans of Pop · el DIBUJO de las mecánicas de los mundos 53 y 54 (tarea 744): la grúa imán (el contador, las dos burbujas que se van a cambiar, el
// destello del cambio y la manita que enseña a arrastrar) y la muralla con sus antorchas. La antorcha es la cosita f-altar-antorcha de Yoshi (pálida
// hasta que se revienta su burbuja; después, encendida); si no ha llegado, se pinta aquí. Las reglas, en mundos/mecanicas/mecanicas.js. Lo llaman mecanicas-dibujo.js y partida/grua.js.
'use strict';
const PP_MEC_R6_DIBUJO = (() => {
  const CAMBIO = 0.35, IMAN = '#e8364f', TINTA = '#4a2a6a';
  let anim = null;   // el último cambio: { e, a, b, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

  // un imán de herradura de tamaño r, con las puntas hacia abajo
  function iman(c, x, y, r) {
    c.save(); c.translate(x, y); c.lineCap = 'butt';
    const herradura = () => { c.beginPath(); c.moveTo(-r * 0.55, r * 0.55); c.lineTo(-r * 0.55, -r * 0.1); c.arc(0, -r * 0.1, r * 0.55, Math.PI, 0); c.lineTo(r * 0.55, r * 0.55); };
    herradura(); c.lineWidth = r * 0.62; c.strokeStyle = TINTA; c.stroke();
    herradura(); c.lineWidth = r * 0.44; c.strokeStyle = IMAN; c.stroke();
    c.fillStyle = '#fff'; for (const s of [-1, 1]) c.fillRect(s * r * 0.55 - r * 0.22, r * 0.27, r * 0.44, r * 0.26);
    c.restore();
  }
  // el botón con el imán y los cambios que quedan; cogido (e.armada), en amarillo
  function boton(c, { x, y, r }, e) {
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(74,42,106,0.4)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = !e.usos ? '#cfc6da' : e.armada ? '#ffd64a' : '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = e.armada ? TINTA : '#fff'; c.stroke();
    iman(c, x, y - r * 0.02, r * 0.75);
    const bx = x + r * 0.75, by = y + r * 0.65;
    circulo(c, bx, by, r * 0.48); c.fillStyle = e.usos ? '#ff8a2a' : '#8a7a9a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.68)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(String(e.usos), bx, by + 2);
    c.restore();
  }
  // un marco alrededor de la casilla i
  function marco(c, g, i, color) {
    const [x, y] = ppCentro(g, i), m = g.celda * 0.5;
    c.beginPath(); c.roundRect(x - m, y - m, m * 2, m * 2, m * 0.5); c.lineWidth = g.celda * 0.2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = g.celda * 0.1; c.strokeStyle = color; c.stroke();
  }
  const cambio = (T, a, b) => { anim = { e: T.mec, a, b, t0: null }; };
  function destelloCambio(c, T, g, t) {
    if (!anim || anim.e !== T.mec) return;
    if (anim.t0 === null) anim.t0 = t;
    const f = (t - anim.t0) / CAMBIO; if (f >= 1) { anim = null; return; }
    c.save(); c.globalAlpha = 1 - f;
    marco(c, g, anim.a, '#ffd64a'); marco(c, g, anim.b, '#ffd64a');
    c.restore();
  }
  // dos vecinas vivas y distintas, lo más cerca del centro: las que enseña la manita
  function ejemplo(T) {
    const n = T.n, m = (n - 1) / 2, vivas = i => i >= 0 && i < n * n && T.mask[i] && T.up[i];
    const distinta = (a, b) => T.up[a] !== T.up[b] || (T.esp && T.esp[a] !== T.esp[b]);
    const pares = [...Array(n * n).keys()].filter(a => vivas(a) && a % n < n - 1 && vivas(a + 1) && distinta(a, a + 1));
    const lejos = a => (a % n + 0.5 - m) ** 2 + (Math.floor(a / n) - m) ** 2;
    return pares.length ? pares.reduce((a, b) => (lejos(b) < lejos(a) ? b : a)) : -1;
  }
  // primer nivel, hasta el primer toque o cambio: la manita arrastra una burbuja hasta su vecina
  function manita(c, T, g, t) {
    if (!T.mec.demo || T.toques) return;
    const a = ejemplo(T); if (a < 0) return;
    const [ax, ay] = ppCentro(g, a), [bx] = ppCentro(g, a + 1), f = Math.min(1, (t % 1.6) / 1.1);
    marco(c, g, a, IMAN); marco(c, g, a + 1, IMAN);
    ppMano(c, ax + (bx - ax) * f * f * (3 - 2 * f), ay, t);
  }
  function grua(c, T, g, t) {
    destelloCambio(c, T, g, t);
    const h = PP_GRUA.enCurso(T);
    if (!h) { manita(c, T, g, t); return; }
    marco(c, g, h.a, IMAN);
    if (h.b >= 0) marco(c, g, h.b, '#ffd64a');
    const [x, y] = ppCentro(g, h.b >= 0 ? h.b : h.a);
    iman(c, x, y - g.celda * 1.5, g.celda * 0.8);
  }
  // un sillar de la muralla en la casilla i (las hiladas van contrapeadas)
  function piedra(c, g, i, x, y) {
    const m = g.celda * 0.5, par = Math.floor(i / g.n) % 2;
    c.save();
    c.beginPath(); c.roundRect(x - m, y - m, m * 2, m * 2, m * 0.24); c.fillStyle = (i % 3 ? '#9aa3bd' : '#8b94b0'); c.fill(); c.lineWidth = g.celda * 0.07; c.strokeStyle = '#454a66'; c.stroke();
    c.beginPath(); c.moveTo(x - m, y); c.lineTo(x + m, y);
    c.moveTo(x + (par ? -m : m) * 0.35, y - m); c.lineTo(x + (par ? -m : m) * 0.35, y); c.moveTo(x + (par ? m : -m) * 0.35, y); c.lineTo(x + (par ? m : -m) * 0.35, y + m);
    c.stroke();
    c.beginPath(); c.moveTo(x - m * 0.7, y - m * 0.7); c.lineTo(x - m * 0.1, y - m * 0.7); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineCap = 'round'; c.stroke();
    c.restore();
  }
  function llama(c, x, y, r, t) {
    const a = r * (1 + 0.12 * Math.sin(t * 9 + x));
    for (const [k, color] of [[1, '#ff7a2a'], [0.6, '#ffd64a']]) {
      c.beginPath(); c.moveTo(x, y - a * 1.5 * k); c.quadraticCurveTo(x + a * k, y - a * 0.2 * k, x, y + a * 0.5 * k); c.quadraticCurveTo(x - a * k, y - a * 0.2 * k, x, y - a * 1.5 * k);
      c.fillStyle = color; c.fill();
    }
  }
  // la antorcha de Yoshi con alto `h`, centrada en (x, y); si el dibujo no ha llegado, la pintada por código (apagada o con llama)
  function palo(c, x, y, h, encendida, t) {
    const im = PP_IMG['f-altar-antorcha'];
    if (im) { const w = h * im.width / im.height; c.drawImage(im, x - w / 2, y - h / 2, w, h); return; }
    const s = h / 1.35;
    c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.12); c.lineTo(x + s * 0.3, y - s * 0.12); c.lineTo(x + s * 0.12, y + s * 0.62); c.lineTo(x - s * 0.12, y + s * 0.62); c.closePath();
    c.fillStyle = '#b8743a'; c.fill(); c.lineWidth = s * 0.1; c.strokeStyle = '#5a2a1a'; c.stroke();
    if (encendida) llama(c, x, y - s * 0.4, s * 0.42, t);
    else { circulo(c, x, y - s * 0.26, s * 0.23); c.fillStyle = '#4a3a4a'; c.fill(); c.stroke(); }
  }
  // apagada (la burbuja sigue arriba): un aro amarillo de borde rojo que la marca y, dentro, la antorcha pálida
  function apagada(c, x, y, s, t) {
    circulo(c, x, y, s * (0.72 + 0.07 * Math.sin(t * 5))); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = s * 0.2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = s * 0.11; c.strokeStyle = '#e8364f'; c.stroke();
    c.globalAlpha = 0.45; palo(c, x, y, s * 1.2, false, t);
  }
  // encendida (reventada): sin aro, más grande, a todo color, con un resplandor que late y chispas que suben
  function encendida(c, x, y, s, t) {
    const r = s * (1.35 + 0.12 * Math.sin(t * 6)), luz = c.createRadialGradient(x, y - s * 0.2, s * 0.2, x, y - s * 0.2, r);
    luz.addColorStop(0, 'rgba(255,255,210,1)'); luz.addColorStop(0.55, 'rgba(255,190,30,0.9)'); luz.addColorStop(1, 'rgba(255,120,20,0)');
    circulo(c, x, y - s * 0.2, r); c.fillStyle = luz; c.fill();
    palo(c, x, y - s * 0.2, s * (2 + 0.08 * Math.sin(t * 9 + x)), true, t);
    c.fillStyle = '#fff3a0';
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.9 + k / 3) % 1;
      c.globalAlpha = 1 - f; circulo(c, x + (k - 1) * s * 0.55, y - s * (0.35 + f * 0.9), s * 0.09); c.fill();
    }
  }
  // una antorcha en su casilla: apagada mientras la burbuja sigue arriba; al reventar, encendida
  function antorcha(c, T, g, i, t) {
    const [x, y] = ppCentro(g, i);
    c.save();
    (T.up[i] ? apagada : encendida)(c, x, y, g.celda, t);
    c.restore();
  }
  function antorchas(c, T, g, t) { for (const i of T.mec.antorchas) antorcha(c, T, g, i, t); }
  return Object.freeze({ boton, grua, cambio, piedra, antorchas });
})();
