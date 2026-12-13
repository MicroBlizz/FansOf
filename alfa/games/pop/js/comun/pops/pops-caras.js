// Fans of Pop · Los trazos nuevos de las CARAS TEMÁTICAS de los pops de la biblioteca (tarea 708, ADR 422): ojos de planeta que tiritan,
// de diamante, de flor, de píxel; bocas que tiritan o se relamen; vaho, copos, sudor, gafas de sol, pétalos, corona… Se suman a los de
// siempre (js/comun/dibujo/caritas-variadas.js) y se buscan primero aquí. Qué caras lleva cada pop: pops-caras-temas.js. Solo dibujo.
'use strict';
const PP_POPS_TRAZOS = (() => {
  const disco = (c, x, y, rx, ry, color) => ppCaraDisco(c, x, y, rx, ry, color);
  const trazo = (c, r, g, tinta) => ppCaraTrazo(c, r, g, tinta);
  function estrella5(c, x, y, R, rIn, relleno, borde) {
    c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rIn : R; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fillStyle = relleno; c.fill();
    if (borde) { c.lineWidth = Math.max(1.5, R * 0.18); c.strokeStyle = borde; c.stroke(); }
  }
  const tirita = t => Math.sin(t * 40);

  const OJOS = {
    // el planeta con su anillo, que tirita (Pepins: «ojos de planeta con frío»)
    planeta: (c, x, r, lado, abre, tinta, t = 0) => {
      const d = tirita(t) * r * 0.02;
      disco(c, x + d, 0, r * 0.19, r * 0.19, '#8fd3ff'); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x + d - r * 0.05, -r * 0.06, r * 0.06, r * 0.06, '#fff');
      c.save(); c.translate(x + d, 0); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, r * 0.32, r * 0.09, 0, Math.PI * 0.05, Math.PI * 0.95);
      c.lineWidth = r * 0.06; c.strokeStyle = '#ffd86b'; c.stroke(); c.restore();
    },
    estrella: (c, x, r, lado, abre, tinta) => estrella5(c, x, 0, r * 0.22, r * 0.1, '#ffd23f', tinta),
    diamante: (c, x, r, lado, abre, tinta, t = 0) => {
      const s = r * 0.2; c.beginPath(); c.moveTo(x, -s); c.lineTo(x + s * 0.8, 0); c.lineTo(x, s); c.lineTo(x - s * 0.8, 0); c.closePath();
      c.fillStyle = '#7ff0e6'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x - s * 0.25, -s * 0.3, s * 0.18, s * 0.18, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(t * 5 + lado)) + ')');
    },
    corazon: (c, x, r) => {
      const s = r * 0.12; c.beginPath(); c.moveTo(x, s * 1.2);
      c.bezierCurveTo(x - s * 2, -s * 0.2, x - s * 0.8, -s * 1.6, x, -s * 0.4); c.bezierCurveTo(x + s * 0.8, -s * 1.6, x + s * 2, -s * 0.2, x, s * 1.2);
      c.fillStyle = '#ff5c8a'; c.fill();
    },
    // con ceja de escarcha
    escarcha: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta); trazo(c, r, 0.06, '#bfe9ff'); ppCaraLinea(c, [[x - r * 0.17, -r * 0.27], [x + r * 0.17, -r * 0.3]]); },
    flor: (c, x, r, lado, abre, tinta, t = 0) => {
      c.save(); c.translate(x, 0); c.rotate(t * 0.8 * lado);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; disco(c, Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, r * 0.09, r * 0.09, '#ffb3d1'); }
      c.restore(); disco(c, x, 0, r * 0.08, r * 0.08, '#ffcf3f');
    },
    pixel: (c, x, r, lado, abre, tinta) => { const s = r * 0.18, h = s * Math.max(0.2, abre); c.fillStyle = tinta; c.fillRect(x - s / 2, -h / 2, s, h); },
    equis: (c, x, r, lado, abre, tinta) => { const s = r * 0.12; trazo(c, r, 0.09, tinta); ppCaraLinea(c, [[x - s, -s], [x + s, s]]); ppCaraLinea(c, [[x + s, -s], [x - s, s]]); },
    gafotas: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.15, abre, tinta); trazo(c, r, 0.05, tinta); c.beginPath(); c.arc(x, 0, r * 0.22, 0, Math.PI * 2); c.stroke(); },
  };
  const BOCAS = {
    tirita: (c, r, tinta, t = 0) => {
      const o = tirita(t) > 0 ? r * 0.03 : 0;
      c.beginPath(); c.roundRect(-r * 0.2, -r * 0.02 + o, r * 0.4, r * 0.16, r * 0.04); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.05, tinta); c.stroke();
      ppCaraLinea(c, [[-r * 0.2, r * 0.06 + o], [-r * 0.1, o], [0, r * 0.12 + o], [r * 0.1, o], [r * 0.2, r * 0.06 + o]]);
    },
    inflada: (c, r, tinta) => {
      disco(c, -r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)'); disco(c, r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)');
      PP_CARA_BOCAS.punto(c, r, tinta);
    },
    dientes: (c, r, tinta) => { c.beginPath(); c.arc(0, -r * 0.02, r * 0.22, 0, Math.PI); c.closePath(); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke(); },
    // se relame: la lengua asoma por un lado y va y viene
    relame: (c, r, tinta, t = 0) => {
      PP_CARA_BOCAS.sonrisa(c, r, tinta);
      const x = r * (0.1 + 0.06 * Math.sin(t * 3));
      c.beginPath(); c.arc(x, r * 0.1, r * 0.08, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill();
    },
    pixel: (c, r, tinta) => { c.fillStyle = tinta; const s = r * 0.08; for (const [x, y] of [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]]) c.fillRect(x * s - s / 2, y * s - s / 2, s, s); },
  };
  const EXTRAS = {
    vaho: (c, r, k) => {
      c.save(); c.globalAlpha = 0.8 * (1 - k);
      for (let j = 0; j < 3; j++) disco(c, r * (0.25 + k * 0.5) + j * r * 0.1, r * (0.3 - k * 0.2) - j * r * 0.06, r * (0.08 + j * 0.03), r * (0.07 + j * 0.03), '#ffffff');
      c.restore();
    },
    copo: (c, r, k) => {
      c.save(); c.translate(-r * 0.62, r * 0.25); c.rotate(k * Math.PI); c.lineWidth = r * 0.04; c.strokeStyle = '#ffffff';
      for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); ppCaraLinea(c, [[-r * 0.12, 0], [r * 0.12, 0]]); }
      c.restore();
    },
    narizroja: (c, r) => disco(c, 0, r * 0.08, r * 0.08, r * 0.07, '#ff5b5b'),
    sudor: (c, r, k, tinta) => { c.save(); c.translate(0, k * r * 0.2); c.globalAlpha = 1 - k * 0.6; PP_CARA_EXTRAS.gota(c, r, 0, tinta); c.restore(); },
    gafas: (c, r) => {
      c.save(); c.translate(0, -r * 0.08);
      for (const l of [-1, 1]) {
        c.beginPath(); c.roundRect(l * r * 0.36 - r * 0.2, -r * 0.13, r * 0.4, r * 0.26, r * 0.1); c.fillStyle = '#2b1e2e'; c.fill();
        disco(c, l * r * 0.36 - r * 0.08, -r * 0.05, r * 0.05, r * 0.03, 'rgba(255,255,255,.8)');
      }
      trazo(c, r, 0.06, '#2b1e2e'); ppCaraLinea(c, [[-r * 0.16, -r * 0.05], [r * 0.16, -r * 0.05]]); c.restore();
    },
    salpicon: (c, r, k) => {
      for (let j = 0; j < 4; j++) {
        const a = -Math.PI * (0.15 + j * 0.23), d = r * (0.75 + k * 0.35);
        c.save(); c.globalAlpha = 1 - k; disco(c, Math.cos(a) * d, Math.sin(a) * d * 0.8, r * 0.06, r * 0.08, '#8fe3ff'); c.restore();
      }
    },
    destellos: (c, r, k) => {
      for (let j = 0; j < 3; j++) {
        const f = (k + j / 3) % 1;
        c.save(); c.globalAlpha = Math.sin(f * Math.PI); estrella5(c, [-0.75, 0.75, 0.6][j] * r, [-0.5, -0.55, 0.45][j] * r, r * 0.1, r * 0.04, '#ffffff'); c.restore();
      }
    },
    eco: (c, r, k, tinta) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = tinta; c.font = '900 ' + (r * (0.3 + k * 0.2)) + 'px system-ui'; c.textAlign = 'center';
      c.fillText('!', r * 0.7, -r * 0.4 - k * r * 0.3); c.restore();
    },
    virutas: (c, r) => {
      const v = [[-0.62, 0.18, 0.5, '#ff6fa8'], [-0.5, 0.32, -0.4, '#7fd6ff'], [0.55, 0.2, -0.6, '#ffd23f'], [0.66, 0.34, 0.3, '#8be08b']];
      for (const [x, y, a, col] of v) { c.save(); c.translate(x * r, y * r); c.rotate(a); c.fillStyle = col; c.fillRect(-r * 0.07, -r * 0.025, r * 0.14, r * 0.05); c.restore(); }
    },
    petalo: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.translate(r * (0.55 - k * 0.2), -r * 0.6 + k * r * 0.9); c.rotate(k * 4);
      disco(c, 0, 0, r * 0.1, r * 0.06, '#ffb3d1'); c.restore();
    },
    corona: (c, r) => {
      const y = -r * 0.62, s = r * 0.16; c.beginPath(); c.moveTo(-s * 1.4, y + s); c.lineTo(-s * 1.4, y - s * 0.3); c.lineTo(-s * 0.7, y + s * 0.3);
      c.lineTo(0, y - s * 0.6); c.lineTo(s * 0.7, y + s * 0.3); c.lineTo(s * 1.4, y - s * 0.3); c.lineTo(s * 1.4, y + s); c.closePath();
      c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = Math.max(1.5, r * 0.04); c.strokeStyle = '#b8860b'; c.stroke();
    },
    antenas: (c, r, k) => {
      const b = Math.sin(k * Math.PI * 2) * r * 0.04;
      for (const l of [-1, 1]) {
        c.lineWidth = Math.max(1.5, r * 0.05); c.strokeStyle = '#7be08f'; ppCaraLinea(c, [[l * r * 0.2, -r * 0.5], [l * r * 0.32 + b, -r * 0.8]]);
        disco(c, l * r * 0.32 + b, -r * 0.82, r * 0.07, r * 0.07, '#ffe066');
      }
    },
    chispa: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#ffffff'; const s = r * 0.08;
      for (const [x, y] of [[0.7, -0.5], [-0.72, -0.45], [0.62, 0.42]]) c.fillRect(x * r - s / 2, y * r - s / 2 - k * r * 0.2, s, s);
      c.restore();
    },
  };
  // las tablas para ppPintaCaraPartes (js/comun/dibujo/caritas-variadas.js): primero los trazos de aquí, si no, los de siempre
  const tablas = Object.freeze({
    ojo: k => OJOS[k] || PP_CARA_OJOS[k],
    boca: k => BOCAS[k] || PP_CARA_BOCAS[k],
    extra: k => EXTRAS[k] || PP_CARA_EXTRAS[k],
  });
  const nombres = Object.freeze({ ojos: Object.keys(OJOS), bocas: Object.keys(BOCAS), extras: Object.keys(EXTRAS) });
  return Object.freeze({ tablas, nombres });
})();
