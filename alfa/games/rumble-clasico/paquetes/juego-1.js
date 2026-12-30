// Fans Of · paquete games/rumble-clasico/paquetes/juego-1.js (construir, ADR 276): 21 archivos; la tabla de líneas va en games/rumble-clasico/paquetes/juego-1.js.lineas.json
// Fans of Rumble · El campo: sus medidas (río, puentes, límites, zonas), el tiempo y el CAOS de la partida, las torres y la dificultad, los caminos y el fondo pintado (los colores de cada facción, THEMES, están en core/js/serie/arte/fondos.js)
'use strict';
// medidas del campo (540 × 960: W, H y RES siguen en core/js/serie/config.js)
const TRAY_Y = 790;
const FIELD_DY = 40;   // v0.9.11: el campo se dibuja 40 px más abajo para que la base enemiga no quede bajo el marcador
const RIVER = { y: 420, top: 401, bottom: 439 };
const BRIDGES = [110, 430];   // v0.9.19: los campos de jefe pueden cambiar cuántos puentes hay y dónde (ver 17a-campos.js)
const BASE_BRIDGES = [110, 430];
let RIVER_OPEN = false;      // v0.9.19: río helado: se puede cruzar por cualquier sitio
let BRIDGE_STYLE = null;     // v0.9.19: colores de los puentes (null = madera)
const BRIDGE_HALF = 27;
const BOUNDS = { x0: 18, x1: 522, y0: 58, y1: 782 };   // v0.9.82: el campo es simétrico respecto al río (y' = 840 - y): los dos lados, y PvP y PvE, tienen lo mismo
const ZONE = { p: { y0: 452, y1: 738 }, e: { y0: 102, y1: 388 } };
// el tiempo y el CAOS de la partida, los edificios y la dificultad: se añaden a CFG
Object.assign(CFG, {
  matchTime: 240,          // 4:00
  doubleAt: 60,            // último minuto: CAOS x2
  chaosStart: 5,
  chaosMax: 10,
  chaosEvery: 2.8,         // segundos por punto de CAOS
  structs: {
    tower: { hp: 1000, dmg: 20, cd: 0.9, range: 130, r: 24 },
    base:  { hp: 1800, dmg: 28, cd: 1.1, range: 100, r: 46 },
  },
  diff: {
    easy:   { aiIncome: 0.9, think: [1.0, 1.7], bossCd: 20, stun: 2.0, despido: 28 },   // v2: antes [1.3-2.3 s, CAOS 0,8]: la IA parecía tonta; ahora piensa a tiempo y sigue siendo fácil de ganar
    normal: { aiIncome: 1.25, think: [0.5, 1.0], bossCd: 14, stun: 2.5, despido: 40 },
    ceo:    { aiIncome: 1.45, think: [0.35, 0.8], bossCd: 11, stun: 2.8, despido: 48 },   // v0.9.71: partida rápida CEO (más la ruleta de cada partida: js/10c-rapida-ceo.js)
  },
});
const PATHS = [[[270, 644], [110, 575], [110, 265], [270, 196]]];
PATHS.push(PATHS[0].map(([a, b]) => [W - a, b]));
function distToSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)); }
function nearPath(x, y, m) { for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) if (distToSeg(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]) < m) return true; return false; }
const STRUCT_SPOTS = [[110, 575, 34], [430, 575, 34], [270, 644, 62], [110, 265, 34], [430, 265, 34], [270, 196, 70]];
function freeSpot(x, y, m = 32) {
  if (nearPath(x, y, m)) return false;
  if (y > RIVER.top - 14 && y < RIVER.bottom + 14) return false;
  for (const [sx, sy, sr] of STRUCT_SPOTS) if (Math.hypot(x - sx, y - sy) < sr + 14) return false;
  return true;
}
function buildBG(fac = 'animales', plaza = 'mb') {
  const undead = fac === 'nomuertos', TH = THEMES[fac] || THEMES.animales, ph = plaza === 'ph', ia = plaza === 'ia';   // v0.9.23: plaza de IAhorro
  const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
  const c = cv.getContext('2d'); c.scale(BG_RES, BG_RES); c.lineJoin = 'round'; c.lineCap = 'round';
  const R = mulberry32(37), r = (a, b) => a + R() * (b - a);
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#a7a77a'); g.addColorStop(0.2, '#9fae69'); g.addColorStop(0.33, '#84b452');
  if (undead) { g.addColorStop(0.43, '#6a9a52'); g.addColorStop(0.5, '#587f4c'); g.addColorStop(0.7, '#4c6e47'); g.addColorStop(1, '#3d5a40'); }
  else { g.addColorStop(0.43, TH.grad[0]); g.addColorStop(0.6, TH.grad[1]); g.addColorStop(1, TH.grad[2]); }
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let y = 60; y < H; y += 44) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, y, W, 22); }
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(176,160,96,${r(0.12, 0.3)})`; c.beginPath(); c.ellipse(r(0, W), r(220, 395), r(14, 42), r(8, 18), r(0, 3), 0, Math.PI * 2); c.fill(); }
  const greens = TH.greens;
  c.lineWidth = 1.2;
  for (let i = 0; i < 2800; i++) {
    const px = r(0, W), py = r(60, 800);
    c.strokeStyle = py < RIVER.y ? (R() < 0.5 ? '#8c9a55' : '#6f9a45') : greens[(R() * greens.length) | 0];
    c.globalAlpha = r(0.35, 0.75); c.beginPath(); c.moveTo(px, py); c.lineTo(px + r(-1.5, 1.5), py - r(2.5, 5.5)); c.stroke();
  }
  c.globalAlpha = 1;
  // Microblizz corporate plaza eating the meadow
  const edge = px => 200 + Math.sin(px * 0.045) * 8 + Math.sin(px * 0.13) * 4 + (Math.abs(px - 270) < 120 ? 34 * Math.cos(((px - 270) / 120) * Math.PI / 2) : 0);
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let px = W; px >= 0; px -= 6) c.lineTo(px, edge(px)); c.closePath();
  c.fillStyle = ia ? '#3d4f5c' : ph ? '#5b6475' : '#a9b1bf'; c.fill(); c.clip();
  c.strokeStyle = ia ? 'rgba(34,227,255,.25)' : ph ? 'rgba(255,203,61,.22)' : 'rgba(70,80,100,.22)'; c.lineWidth = 1; c.beginPath();
  for (let px = 0; px <= W; px += 26) { c.moveTo(px, 0); c.lineTo(px, 270); }
  for (let py = 0; py <= 270; py += 26) { c.moveTo(0, py); c.lineTo(W, py); }
  c.stroke();
  for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(60,70,95,${r(0.05, 0.13)})`; c.fillRect(Math.floor(r(0, 21)) * 26, Math.floor(r(0, 10)) * 26, 26, 26); }
  c.strokeStyle = 'rgba(30,36,54,.5)'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) { const sx = r(20, 520); c.beginPath(); c.moveTo(sx, 50); c.bezierCurveTo(sx + r(-80, 80), 120, sx + r(-80, 80), 170, sx + r(-60, 60), 250); c.stroke(); }
  c.restore();
  c.beginPath(); for (let px = 0; px <= W; px += 6) { px ? c.lineTo(px, edge(px)) : c.moveTo(px, edge(px)); } c.strokeStyle = ia ? '#22e3ff' : ph ? '#ffcb3d' : '#7d8597'; c.lineWidth = 3; c.stroke();
  if (ia) for (let i = 0; i < 26; i++) { const px = r(20, 520), py = r(70, 190); if (Math.abs(px - 270) < 70 && py > 120) continue; c.fillStyle = R() < 0.5 ? 'rgba(125,243,255,.55)' : 'rgba(255,255,255,.35)'; c.font = '9px monospace'; c.fillText(R() < 0.5 ? '0' : '1', px, py); }   // ceros y unos por el suelo
  if (ph) for (let i = 0; i < 18; i++) { const px = r(20, 520), py = r(70, 190); if (Math.abs(px - 270) < 70 && py > 120) continue; c.save(); c.translate(px, py); c.rotate(r(-0.6, 0.6)); c.fillStyle = 'rgba(229,231,235,.75)'; c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(32,16,44,.7)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(32,16,44,.7)'; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore(); }   // discos tirados por el suelo
  // dusk sky + skyline behind HQ
  const sky = c.createLinearGradient(0, 0, 0, 62); sky.addColorStop(0, '#24133a'); sky.addColorStop(1, '#5b4a80');
  c.fillStyle = sky; c.fillRect(0, 0, W, 62);
  let bx = -10;
  while (bx < W) { const bw = r(34, 64), bh = r(26, 58); c.fillStyle = ia ? '#16222c' : ph ? '#2a3140' : '#41506f'; c.fillRect(bx, 62 - bh, bw, bh); c.strokeStyle = OL; c.lineWidth = 1.5; c.strokeRect(bx, 62 - bh, bw, bh);
    c.fillStyle = ia ? 'rgba(125,243,255,.6)' : ph ? 'rgba(255,203,61,.6)' : 'rgba(255,230,140,.55)'; for (let wy = 62 - bh + 6; wy < 56; wy += 9) for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) if (R() < 0.45) c.fillRect(wx, wy, 4, 4);
    bx += bw + 2; }
  c.fillStyle = '#5a6582'; c.fillRect(0, 60, W, 5);
  // dirt lanes
  for (const p of PATHS) {
    c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.strokeStyle = 'rgba(115,80,42,.55)'; c.lineWidth = 50; c.stroke();
    c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.strokeStyle = '#d9b77e'; c.lineWidth = 40; c.stroke();
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx2, by] = p[i + 1]; const L = Math.hypot(bx2 - ax, by - ay); const nx = -(by - ay) / L, ny = (bx2 - ax) / L;
      for (let k = 0; k < L / 7; k++) { const t = R(), o = r(-16, 16); c.fillStyle = R() < 0.5 ? '#b8935e' : '#ead3a3'; c.beginPath(); c.ellipse(ax + (bx2 - ax) * t + nx * o, ay + (by - ay) * t + ny * o, r(1, 2.4), r(0.8, 1.6), 0, 0, Math.PI * 2); c.fill(); }
    }
  }
  // river
  c.fillStyle = '#5b3d24'; c.fillRect(0, RIVER.top - 6, W, RIVER.bottom - RIVER.top + 12);
  const rg = c.createLinearGradient(0, RIVER.top, 0, RIVER.bottom); rg.addColorStop(0, '#1f7f9c'); rg.addColorStop(0.5, '#3cc0cf'); rg.addColorStop(1, '#238aa6');
  c.fillStyle = rg; c.fillRect(0, RIVER.top, W, RIVER.bottom - RIVER.top);
  for (const by of [RIVER.top - 3, RIVER.bottom + 3]) { let px = -6; while (px < W + 6) { c.beginPath(); c.ellipse(px, by + r(-1, 1), r(5, 9), r(3, 5), 0, 0, Math.PI * 2); c.fillStyle = R() < 0.5 ? '#8e8a86' : '#a39e97'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#4a3a30'; c.stroke(); px += r(10, 17); } }
  // flowers & mushrooms (meadow side), tombstones & boxes (corporate side)
  const fcols = ['#ffffff', '#ffd84d', '#ff8fb1', '#b98cff'];
  for (let i = 0; i < 90; i++) {
    const px = r(26, W - 26), py = r(250, 785); if (!freeSpot(px, py)) continue;
    if (!undead && fac !== 'animales' && py > RIVER.y && decor(c, fac, px, py, R, r)) continue;
    if (undead && py > RIVER.y) {
      const k = R();
      if (k < 0.45) { dot(c, px, py, 2.6, 'rgba(94,242,160,.25)'); dot(c, px, py, 1.2, '#7dffb8'); }
      else if (k < 0.75) { line(c, [px - 4, py - 1, px + 4, py + 1], OL, 3); line(c, [px - 4, py - 1, px + 4, py + 1], '#e8e2d0', 1.6); dot(c, px - 4.4, py - 1.4, 1.5, '#e8e2d0'); dot(c, px + 4.4, py + 1.4, 1.5, '#e8e2d0'); }
      else { shape(c, rr(px - 1.6, py - 6, 3.2, 6, 0.8), '#f3e6cc', 1); shape(c, el(px, py - 7.6, 1.2, 2), '#5ef2a0', 0); }
      continue;
    }
    const col = fcols[(R() * 4) | 0]; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; dot(c, px + Math.cos(a) * 2.3, py + Math.sin(a) * 2.3, 1.7, col); } dot(c, px, py, 1.3, '#ffb020');
  }
  for (let i = 0; i < 9; i++) { const px = R() < 0.5 ? r(28, 70) : r(470, 512), py = r(470, 780); if (!freeSpot(px, py)) continue;
    const cap = TH.cap;
    shape(c, rr(px - 2.2, py - 7, 4.4, 7, 1.5), '#f3e6cc', 1.3); shape(c, c => { c.moveTo(px - 7, py - 6); c.quadraticCurveTo(px, py - 16, px + 7, py - 6); c.closePath(); }, cap, 1.4); dot(c, px - 2.5, py - 9, 1.2, TH.capDot); dot(c, px + 2, py - 10.5, 1, TH.capDot); }
  if (!undead && fac !== 'animales') for (let i = 0; i < 10; i++) { const px = R() < 0.5 ? r(30, 90) : r(450, 510), py = r(470, 780); if (!freeSpot(px, py, 30)) continue; bigDecor(c, fac, px, py, R, r); }
  if (undead) for (let i = 0; i < 10; i++) { const px = R() < 0.5 ? r(30, 90) : r(450, 510), py = r(470, 780); if (!freeSpot(px, py, 30)) continue;
    line(c, [px, py, px, py - 14], OL, 4); line(c, [px - 5, py - 10, px + 5, py - 10], OL, 4); line(c, [px, py, px, py - 14], '#7a5a3a', 2.2); line(c, [px - 5, py - 10, px + 5, py - 10], '#7a5a3a', 2.2);
    shape(c, el(px, py + 1, 8, 2.4), 'rgba(40,60,40,.5)', 0); }
  for (let i = 0; i < 14; i++) { const px = R() < 0.5 ? r(30, 82) : r(458, 510), py = r(215, 385); if (!freeSpot(px, py, 30)) continue;
    shape(c, c => { c.moveTo(px - 7, py); c.lineTo(px - 7, py - 9); c.arc(px, py - 9, 7, Math.PI, 0); c.lineTo(px + 7, py); c.closePath(); }, '#b9bfcc', 1.6);
    c.fillStyle = OL; c.font = '6px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RIP', px, py - 8);
    shape(c, el(px, py + 1, 9, 2.5), 'rgba(90,120,50,.6)', 0); }
  for (const [px, py] of [[196, 238], [352, 240], [400, 214]]) { shape(c, rr(px - 9, py - 11, 18, 11, 1.5), '#c9955a', 1.5); shape(c, poly(px - 9, py - 11, px - 5, py - 15, px + 13, py - 15, px + 9, py - 11), '#ddb07a', 1.3); line(c, [px, py - 11, px, py], '#e8d2a0', 2); }
  // hedges on both sides
  for (let y = 70; y < 800; y += 21) {
    for (const side of [0, 1]) {
      const px = side ? W - r(-4, 8) : r(-4, 8); const cold = y < RIVER.y;
      for (let k = 0; k < 3; k++) { const ox = r(-7, 7), oy = r(-6, 6), rad = r(9, 14);
        c.beginPath(); c.arc(px + ox, y + oy, rad, 0, Math.PI * 2); c.fillStyle = cold ? '#5d7f3c' : TH.hedge[0]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = OL; c.stroke();
        c.beginPath(); c.arc(px + ox - rad * 0.3, y + oy - rad * 0.3, rad * 0.45, 0, Math.PI * 2); c.fillStyle = cold ? '#77964f' : TH.hedge[1]; c.fill(); }
    }
  }
  paintLight(c);
  return cv;
}
// small props scattered on your half (true = drawn)
function decor(c, fac, px, py, R, r) {
  const k = R();
  if (fac === 'streamers') {
    if (k < 0.35) { const col = ['#ff3df0', '#22e3ff', '#a855f7', '#ffe14d'][(R() * 4) | 0]; dot(c, px, py, 4, col + '44'); dot(c, px, py, 1.8, col); return true; }
    if (k < 0.5) { shape(c, rr(px - 2.4, py - 6, 4.8, 6, 1), '#7be04a', 1.1); line(c, [px - 2, py - 4.4, px + 2, py - 4.4], '#1f2937', 0.8); return true; }
    if (k < 0.62) { c.beginPath(); c.moveTo(px - 10, py); c.bezierCurveTo(px - 4, py - 5, px + 2, py + 5, px + 10, py - 1); c.strokeStyle = 'rgba(30,20,40,.55)'; c.lineWidth = 1.6; c.stroke(); return true; }
    return false;
  }
  if (fac === 'heroes') {
    if (k < 0.3) { shape(c, el(px, py, 2.6, 2.6), '#ffcb3d', 1.1); line(c, [px - 0.8, py - 1, px + 0.8, py + 1], '#ca8a04', 0.8); return true; }
    if (k < 0.45) { shape(c, el(px, py, 3.6, 1.6, -0.4), '#4d7c0f', 0.9); shape(c, el(px + 4, py - 1.6, 3.2, 1.4, 0.5), '#65a30d', 0.9); return true; }
    if (k < 0.55) { shape(c, rr(px - 6, py - 3, 12, 4, 1.4), '#f5f3ee', 1.1); return true; }
    return false;
  }
  if (fac === 'ciber') {
    if (k < 0.32) { const L = r(10, 22), dir = R() < 0.5 ? 1 : -1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + L * dir, py); c.lineTo(px + L * dir + 5 * dir, py - 5); c.strokeStyle = 'rgba(34,227,255,.55)'; c.lineWidth = 1.4; c.stroke(); dot(c, px, py, 1.6, '#22e3ff'); dot(c, px + L * dir + 5 * dir, py - 5, 1.6, '#ff3df0'); return true; }
    if (k < 0.45) { shape(c, rr(px - 6, py - 4, 12, 8, 1.4), '#5a6b70', 1.1); dot(c, px - 4, py - 2, 0.7, OL); dot(c, px + 4, py + 2, 0.7, OL); return true; }
    if (k < 0.55) { dot(c, px, py, 6, 'rgba(255,61,240,.18)'); dot(c, px, py, 2.4, 'rgba(255,61,240,.5)'); return true; }
    return false;
  }
  if (fac === 'gamer') {
    if (k < 0.22) { shape(c, rr(px - 2.2, py - 6, 4.4, 6, 1), '#a3e635', 1.1); line(c, [px - 1.8, py - 4.6, px + 1.8, py - 4.6], '#14532d', 0.8); return true; }
    if (k < 0.36) { c.beginPath(); c.moveTo(px - 10, py); c.bezierCurveTo(px - 4, py - 6, px + 2, py + 5, px + 10, py - 1); c.strokeStyle = 'rgba(20,20,40,.6)'; c.lineWidth = 1.6; c.stroke(); dot(c, px + 10, py - 1, 1.4, '#22e3ff'); return true; }
    if (k < 0.46) { shape(c, poly(px - 5, py + 2, px + 5, py + 2, px, py - 7), '#fbbf24', 1.1); dot(c, px - 1, py - 1, 1, '#dc2626'); dot(c, px + 1.4, py + 0.4, 1, '#dc2626'); return true; }
    return false;
  }
  if (fac === 'olvidados') {
    if (k < 0.22) { shape(c, rr(px - 4, py - 4, 8, 8, 0.8), '#1e3a8a', 1); shape(c, rr(px - 2, py - 4, 4, 2.6, 0.4), '#cbd5e1', 0); shape(c, rr(px - 2.6, py + 0.6, 5.2, 3, 0.4), '#fff', 0); return true; }
    if (k < 0.36) { shape(c, rr(px - 5, py - 4, 10, 7, 1), '#6b7280', 1); shape(c, rr(px - 3.6, py - 3, 7.2, 3, 0.6), '#d6cfc0', 0); return true; }
    if (k < 0.5) { dot(c, px, py, 3, 'rgba(214,207,192,.35)'); dot(c, px + 3, py - 1, 2, 'rgba(214,207,192,.3)'); return true; }
    return false;
  }
  if (fac === 'pop') {
    if (k < 0.24) { for (const [ox, oy] of [[0, 0], [2.4, -1], [1, 2]]) dot(c, px + ox, py + oy, 1.9, '#fff7e0'); dot(c, px + 1, py, 0.8, '#fbbf24'); return true; }
    if (k < 0.36) { c.save(); c.translate(px, py); c.rotate(R() - 0.5); shape(c, rr(-5, -2.6, 10, 5.2, 0.8), '#dc2626', 0.9); line(c, [-2, -2.6, -2, 2.6], '#fecaca', 0.8); c.restore(); return true; }
    if (k < 0.46) { shape(c, c => starPath(c, px, py, 3.4, 1.5), '#ffcb3d', 0.9); return true; }
    return false;
  }
  if (fac === 'memes') {
    if (k < 0.3) { shape(c, el(px, py, 3.6, 3.6), '#ffe14d', 1.1); dot(c, px - 1.3, py - 0.8, 0.6, OL); dot(c, px + 1.3, py - 0.8, 0.6, OL); c.beginPath(); c.arc(px, py + 0.4, 1.6, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 0.7; c.stroke(); return true; }
    if (k < 0.42) { c.save(); c.globalAlpha = 0.5; txt(c, pick(['LOL', 'XD', 'GG', '+1']), px, py, 7, '#ffffff'); c.restore(); return true; }
    return false;
  }
  return false;
}
function bigDecor(c, fac, px, py, R, r) {
  if (fac === 'streamers') { shape(c, rr(px - 5, py - 12, 10, 12, 2), '#4c1d95', 1.4); shape(c, el(px, py - 5, 3.4, 3.4), '#2b2d3a', 1); dot(c, px, py - 10, 1.2, '#22e3ff'); shape(c, el(px, py + 1, 8, 2.4), 'rgba(30,60,30,.4)', 0); }
  else if (fac === 'heroes') { shape(c, rr(px - 5, py - 14, 10, 14, 1.4), '#f5f3ee', 1.4); line(c, [px - 2, py - 13, px - 2, py - 1], '#cfcac0', 0.9); line(c, [px + 2, py - 13, px + 2, py - 1], '#cfcac0', 0.9); shape(c, poly(px - 6, py - 14, px - 2, py - 18, px + 3, py - 15, px + 6, py - 17, px + 6, py - 14), '#e7e5df', 1.2); shape(c, el(px, py + 1, 9, 2.4), 'rgba(60,80,30,.45)', 0); }
  else if (fac === 'ciber') { line(c, [px, py, px, py - 18], OL, 3.6); line(c, [px, py, px, py - 18], '#6b7280', 2); dot(c, px, py - 19, 2.4, R() < 0.5 ? '#22e3ff' : '#ff3df0'); dot(c, px, py - 19, 6, 'rgba(34,227,255,.18)'); shape(c, el(px, py + 1, 6, 2), 'rgba(20,40,40,.45)', 0); }
  else if (fac === 'gamer') { shape(c, rr(px - 5, py - 18, 10, 12, 3), '#dc2626', 1.4); shape(c, rr(px - 3, py - 15, 6, 4, 1.2), '#111827', 0); shape(c, rr(px - 6, py - 7, 12, 4, 1.4), '#1f2937', 1.2); line(c, [px, py - 3, px, py], OL, 2); shape(c, el(px, py + 1, 8, 2.4), 'rgba(20,40,30,.4)', 0); }
  else if (fac === 'olvidados') { shape(c, rr(px - 8, py - 9, 16, 9, 1), '#b98a55', 1.3); shape(c, rr(px - 5, py - 16, 11, 7, 1), '#c9955a', 1.3); line(c, [px - 8, py - 5, px + 8, py - 5], '#8a6a3a', 0.9); shape(c, el(px, py + 1, 10, 2.4), 'rgba(60,50,30,.45)', 0); }
  else if (fac === 'pop') { line(c, [px - 5, py, px, py - 12], OL, 2); line(c, [px + 5, py, px, py - 12], OL, 2); line(c, [px, py, px, py - 12], OL, 2); c.save(); c.translate(px, py - 15); c.rotate(-0.4); shape(c, rr(-5, -4, 9, 8, 2), '#1f2937', 1.3); shape(c, el(4.6, 0, 1.8, 3.6), '#fff7d6', 1); c.restore(); shape(c, el(px, py + 1, 7, 2.2), 'rgba(30,60,30,.4)', 0); }
  else if (fac === 'memes') { shape(c, rr(px - 7, py - 12, 14, 11, 2), '#e7dcc4', 1.4); shape(c, rr(px - 5, py - 10.5, 10, 7, 1.4), '#1e3a8a', 1); dot(c, px - 2, py - 7.5, 0.8, '#7be04a'); dot(c, px + 2, py - 7.5, 0.8, '#7be04a'); shape(c, el(px, py + 1, 9, 2.4), 'rgba(30,60,30,.4)', 0); }
}
function buildBridges() {   // v0.9.19: con BRIDGE_STYLE se cambian los colores (piedra, metal, galleta, oro…)
  const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
  const c = cv.getContext('2d'); c.scale(BG_RES, BG_RES);
  const S2 = BRIDGE_STYLE || { deck: '#a8703f', plank: '#7d4f2a', rail: '#6e4424', post: '#5a361b' };
  for (const bx of BRIDGES) {
    const L = bx - 34, T = RIVER.top - 12, B = RIVER.bottom + 12, Wd = 68;
    c.fillStyle = 'rgba(10,40,50,.35)'; c.fillRect(L + 5, T + 6, Wd, B - T);
    c.fillStyle = S2.deck; c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.rect(L, T, Wd, B - T); c.fill(); c.stroke();
    c.strokeStyle = S2.plank; c.lineWidth = 1.2; for (let y = T + 6; y < B; y += 7) { c.beginPath(); c.moveTo(L + 6, y); c.lineTo(L + Wd - 6, y); c.stroke(); }
    if (S2.dots) { c.fillStyle = S2.dots; for (let y = T + 9; y < B - 4; y += 9) for (let x = L + 14; x < L + Wd - 10; x += 12) { c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill(); } }
    for (const rx of [L, L + Wd - 6]) {
      c.fillStyle = S2.rail; c.fillRect(rx, T - 2, 6, B - T + 4); c.strokeStyle = OL; c.lineWidth = 1.6; c.strokeRect(rx, T - 2, 6, B - T + 4);
      for (const py of [T - 3, (T + B) / 2, B - 3]) { c.fillStyle = S2.post; c.fillRect(rx - 1.5, py - 3.5, 9, 7); c.strokeRect(rx - 1.5, py - 3.5, 9, 7); }
    }
  }
  return cv;
}


;
// Fans of Rumble · Las cifras de las unidades: vida, daño, alcance y velocidad, el equilibrio por facción y las pasivas. Son de este juego: cambiarlas aquí no toca al TD.
'use strict';
// vida, daño, alcance, velocidad… de cada unidad (core solo fija qué unidades hay y en qué orden)
// Animales Locos
Object.assign(CFG.units, {
    squirrel: { hp: 150, dmg: 15, cd: 0.9, range: 8,   speed: 52, r: 12, sight: 120 },
    fox:      { hp: 200, dmg: 18, cd: 1.2, range: 8,   speed: 42, r: 14, sight: 130, stealth: 8, surprise: 3, restealth: 3 },
    bunny:    { hp: 500, dmg: 25, cd: 1.1, range: 10,  speed: 36, r: 20, sight: 150, jumpCd: 8, jumpDmg: 50, jumpR: 72, jumpRange: 210 },
    beaver:   { hp: 100, dmg: 180, cd: 1, range: 6,  speed: 58, r: 12, sight: 140, buildings: true, kamikaze: true, splash: 50, splashDmg: 60 },
    meercat:  { hp: 190, dmg: 8,  cd: 1.0, range: 8,   speed: 32, r: 12, sight: 110, healer: true, heal: 14, healCd: 1.7, healR: 95 },
    junkcoon: { hp: 240, dmg: 26, cd: 1.7, range: 115, speed: 36, r: 14, sight: 150, ranged: 'trash', splash: 42 },
    mechavaca:{ hp: 950, dmg: 24, cd: 1.3, range: 10,  speed: 26, r: 22, sight: 140, eject: 'vaca' },
    vaca:     { hp: 160, dmg: 12, cd: 0.9, range: 8,   speed: 46, r: 12, sight: 120 },
    // v0.9.15: mata-sanadores (saltan por encima de la primera línea a por el sanador o el tirador)
    huron: { hp: 230, dmg: 24, cd: 0.9, range: 8, speed: 50, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// No-Muertos
Object.assign(CFG.units, {
    necrolord:   { hp: 560, dmg: 26, cd: 1.4, range: 100, speed: 32, r: 18, sight: 150, ranged: 'shadow', summon: 'skeleton', summonN: 2, summonCd: 8 },
    skeleton:    { hp: 75,  dmg: 12, cd: 0.8, range: 6,   speed: 52, r: 9,  sight: 110 },
    zombie:      { hp: 140, dmg: 16, cd: 1.1, range: 8,   speed: 32, r: 12, sight: 110 },
    ghostmage:   { hp: 170, dmg: 28, cd: 1.5, range: 110, speed: 36, r: 13, sight: 150, ranged: 'frost', slow: { f: 0.5, t: 1.2 } },
    banshee:     { hp: 220, dmg: 18, cd: 1.2, range: 80,  speed: 38, r: 13, sight: 140, ranged: 'wave', splash: 34, pulse: { cd: 7, r: 80, stun: 1.2, kind: 'daze', text: '¡AAAAAH!', color: 'rgba(230,220,255,.9)', tc: '#e6dcff', sfx: 'wail' } },
    skullknight: { hp: 520, dmg: 32, cd: 1.3, range: 10,  speed: 36, r: 18, sight: 140, slow: { f: 0.5, t: 1.6 } },
    stitchbrute: { hp: 1050, dmg: 50, cd: 1.4, range: 10, speed: 27, r: 24, sight: 140, buildings: true, deathBlast: { r: 70, dmg: 90 } },
    sombra: { hp: 220, dmg: 26, cd: 1.0, range: 8, speed: 46, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Streamers
Object.assign(CFG.units, {
    // Streamers
    twitchking:  { hp: 600, dmg: 30, cd: 1.1, range: 10,  speed: 36, r: 19, sight: 150, aura: { r: 110, mult: 1.3 } },
    subswarm:    { hp: 110, dmg: 14, cd: 0.8, range: 6,   speed: 54, r: 9,  sight: 110 },
    hypebeast:   { hp: 360, dmg: 22, cd: 0.65, range: 8,   speed: 54, r: 12, sight: 130 },
    viralbot:    { hp: 190, dmg: 20, cd: 1.1, range: 110, speed: 38, r: 13, sight: 150, ranged: 'clip', stunOnHit: 0.4 },
    snackmom:    { hp: 220, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 16, healCd: 1.7, healR: 95 },
    hypetrain:   { hp: 580, dmg: 50, cd: 1.3, range: 8,   speed: 48, r: 18, sight: 140, buildings: true },
    banhammer:   { hp: 1000, dmg: 32, cd: 1.4, range: 12,  speed: 26, r: 21, sight: 140, knock: 22, cleave: { r: 38, f: 0.7 } },
    hater: { hp: 240, dmg: 24, cd: 0.95, range: 8, speed: 48, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Héroes
Object.assign(CFG.units, {
    // Héroes
    epicchampion:{ hp: 640, dmg: 32, cd: 1.2, range: 10,  speed: 36, r: 20, sight: 150, teamFight: { cd: 8, r: 110 } },
    cupidarcher: { hp: 125, dmg: 15, cd: 0.8, range: 115, speed: 44, r: 11, sight: 150, ranged: 'arrow' },
    hoplite:     { hp: 160, dmg: 16, cd: 1.0, range: 14,  speed: 36, r: 11, sight: 120 },
    shieldmaiden:{ hp: 420, dmg: 18, cd: 1.1, range: 10,  speed: 34, r: 15, sight: 130, armor: 0.35 },
    thundergod:  { hp: 240, dmg: 28, cd: 1.6, range: 105, speed: 34, r: 15, sight: 150, chain: { n: 2, r: 75, f: 0.7 } },
    medusa:      { hp: 240, dmg: 18, cd: 1.2, range: 90,  speed: 36, r: 13, sight: 140, ranged: 'venom', pulse: { cd: 8, r: 90, stun: 1.4, kind: 'stone', text: '¡MIRADA DE PIEDRA!', color: 'rgba(200,215,190,.95)', tc: '#d4f5c4', sfx: 'womp' } },
    minotaur:    { hp: 950, dmg: 38, cd: 1.4, range: 10,  speed: 30, r: 21, sight: 140, charge: { dist: 70, mult: 2.2, stun: 0.8 } },
    arpia: { hp: 210, dmg: 26, cd: 0.95, range: 8, speed: 50, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Ciberpunks
Object.assign(CFG.units, {
    // Ciberpunks
    cybermarine: { hp: 560, dmg: 13, cd: 0.45, range: 100, speed: 34, r: 19, sight: 150, ranged: 'bullet', summon: 'drone', summonN: 2, summonCd: 9, summonDrop: true },
    drone:       { hp: 80,  dmg: 8,  cd: 0.6, range: 90,  speed: 50, r: 8,  sight: 140, ranged: 'bullet' },
    nanobot:     { hp: 70,  dmg: 9,  cd: 0.7, range: 6,   speed: 56, r: 8,  sight: 110 },
    cyberninja:  { hp: 280, dmg: 24, cd: 0.8, range: 8,   speed: 46, r: 12, sight: 150, blink: { cd: 5, dist: 80 } },
    techdroid:   { hp: 200, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 14, healCd: 1.7, healR: 95 },
    hackerkid:   { hp: 150, dmg: 12, cd: 1.0, range: 90,  speed: 40, r: 11, sight: 140, ranged: 'code', hack: { cd: 8, r: 170, t: 3.5 } },
    neonsniper:  { hp: 150, dmg: 60, cd: 2.4, range: 170, speed: 34, r: 12, sight: 190, ranged: 'snipe' },
    siegemech:   { hp: 820, dmg: 38, cd: 2.0, range: 120, speed: 24, r: 22, sight: 150, ranged: 'shell', splash: 45 },
    dron: { hp: 190, dmg: 24, cd: 0.8, range: 8, speed: 54, r: 12, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Memes
Object.assign(CFG.units, {
    // Memes
    memelord:    { hp: 540, dmg: 24, cd: 1.2, range: 90,  speed: 34, r: 18, sight: 150, ranged: 'card', viral: { cd: 7 } },
    suchdog:     { hp: 150, dmg: 16, cd: 0.8, range: 8,   speed: 56, r: 11, sight: 120 },
    gifblaster:  { hp: 200, dmg: 11, cd: 0.45, range: 100, speed: 44, r: 12, sight: 140, ranged: 'gif' },
    synthcat:    { hp: 210, dmg: 24, cd: 1.4, range: 100, speed: 36, r: 13, sight: 140, ranged: 'note', splash: 36 },
    trollbot:    { hp: 680, dmg: 16, cd: 1.0, range: 8,   speed: 34, r: 16, sight: 130, taunt: { r: 110 } },
    stonks:      { hp: 460, dmg: 30, cd: 1.1, range: 8,   speed: 40, r: 14, sight: 140, buildings: true, stonks: { step: 0.15, max: 10 } },
    chonkcat:    { hp: 1100, dmg: 26, cd: 1.4, range: 10, speed: 26, r: 23, sight: 140, pulse: { cd: 6, r: 55, stun: 0.6, dmg: 30, kind: 'daze', text: '¡SE SIENTA!', color: 'rgba(255,220,150,.95)', tc: '#ffd28a', sfx: 'slam' } },
    clickbait: { hp: 220, dmg: 25, cd: 0.95, range: 8, speed: 48, r: 14, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Comunidad Gamer
Object.assign(CFG.units, {
    // Comunidad Gamer (v0.9.13)
    progamer:    { hp: 560, dmg: 17, cd: 0.7, range: 10,  speed: 38, r: 18, sight: 150, combo: { n: 4, mult: 3, stun: 0.6 } },
    noobs:       { hp: 90,  dmg: 11, cd: 0.9, range: 6,   speed: 48, r: 10, sight: 110 },
    speedrunner: { hp: 230, dmg: 28, cd: 0.8, range: 8,   speed: 70, r: 12, sight: 140, buildings: true },
    modder:      { hp: 200, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 15, healCd: 1.7, healR: 95 },
    coleccionista:{ hp: 210, dmg: 24, cd: 1.25, range: 110, speed: 36, r: 13, sight: 150, ranged: 'disc', bounce: 0.6 },
    ragequitter: { hp: 480, dmg: 24, cd: 1.0, range: 8,   speed: 40, r: 15, sight: 130, deathBlast: { r: 70, dmg: 100, txt: '¡RAGE QUIT!', rgb: '255,90,90', c1: '#ff6b6b', c2: '#ffd0d0', tc: '#ff8a8a' } },
    recreativa:  { hp: 950, dmg: 26, cd: 1.3, range: 10,  speed: 26, r: 22, sight: 140, eject: 'noobs', ejectN: 2, ejectTxt: '¡INSERT COIN!' },
    campero: { hp: 250, dmg: 24, cd: 1.0, range: 8, speed: 44, r: 14, sight: 140, stealth: 4, leap: { range: 250, cd: 9, mult: 2 } },
});
// Olvidados
Object.assign(CFG.units, {
    // Olvidados (v0.9.13)
    vikingo:     { hp: 620, dmg: 26, cd: 1.1, range: 10,  speed: 34, r: 19, sight: 150, shieldUp: { cd: 8, r: 100, amt: 80, t: 6 } },
    swarmbug:    { hp: 65,  dmg: 10, cd: 0.6, range: 6,   speed: 60, r: 8,  sight: 110 },
    vikingsquad: { hp: 170, dmg: 15, cd: 1.0, range: 10,  speed: 38, r: 11, sight: 120 },
    retromarine: { hp: 230, dmg: 9,  cd: 0.4, range: 100, speed: 36, r: 13, sight: 150, ranged: 'bullet' },
    ghostagent:  { hp: 170, dmg: 62, cd: 2.4, range: 165, speed: 36, r: 12, sight: 190, ranged: 'snipe', stealth: 8, surprise: 2, restealth: 3 },
    rockracer:   { hp: 420, dmg: 36, cd: 1.3, range: 95,  speed: 56, r: 16, sight: 150, buildings: true, ranged: 'missile' },
    titanbeta:   { hp: 1150, dmg: 34, cd: 1.4, range: 12, speed: 26, r: 23, sight: 140, fury: { f: 0.5, mult: 1.5, spd: 1.3 } },
    espia: { hp: 220, dmg: 26, cd: 0.95, range: 8, speed: 48, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Cultura Pop
Object.assign(CFG.units, {
    // Cultura Pop (v0.9.13)
    directora:   { hp: 520, dmg: 22, cd: 1.1, range: 95,  speed: 34, r: 18, sight: 150, ranged: 'wave', action: { cd: 8, r: 110, t: 4 } },
    extras:      { hp: 70,  dmg: 9,  cd: 0.7, range: 6,   speed: 54, r: 9,  sight: 110 },
    doble:       { hp: 300, dmg: 22, cd: 0.8, range: 8,   speed: 46, r: 12, sight: 150, blink: { cd: 5, dist: 80, col: '#ffcb3d', ring: 'rgba(255,203,61,.9)', txt: '¡ACROBACIA!' } },
    detective:   { hp: 190, dmg: 18, cd: 1.1, range: 110, speed: 36, r: 12, sight: 150, ranged: 'bullet', mark: { t: 4, f: 0.25 } },
    heroe:       { hp: 520, dmg: 26, cd: 1.0, range: 8,   speed: 44, r: 14, sight: 140, armor: 0.3 },
    spoiler:     { hp: 230, dmg: 16, cd: 1.1, range: 80,  speed: 38, r: 13, sight: 140, ranged: 'paper', pulse: { cd: 7, r: 85, stun: 1.3, kind: 'daze', text: '¡SPOILER!', color: 'rgba(255,240,180,.95)', tc: '#ffe9a8', sfx: 'wail' } },
    kaiju:       { hp: 1100, dmg: 40, cd: 1.5, range: 12, speed: 25, r: 24, sight: 140, buildings: true, cleave: { r: 44, f: 0.6 } },
    paparazzi: { hp: 220, dmg: 22, cd: 1.0, range: 8, speed: 48, r: 13, sight: 140, flash: 1, leap: { range: 250, cd: 9, mult: 2 } },
});
// Microblizz
Object.assign(CFG.units, {
    becario:  { hp: 130, dmg: 13, cd: 1.0, range: 8,   speed: 44, r: 12, sight: 120 },
    starbot:  { hp: 170, dmg: 18, cd: 1.3, range: 105, speed: 36, r: 14, sight: 150, ranged: 'plasma' },
    fallen:   { hp: 800, dmg: 34, cd: 1.6, range: 10,  speed: 26, r: 21, sight: 170, buildings: true },
    cajabotin:  { hp: 320, dmg: 10, cd: 1.0, range: 8,  speed: 30, r: 15, sight: 120, eject: 'becario', ejectN: 3, ejectTxt: '¡BOTÍN!' },
    soportebot: { hp: 200, dmg: 8,  cd: 1.0, range: 8,  speed: 30, r: 13, sight: 110, healer: true, heal: 14, healCd: 1.8, healR: 95 },
    parchebot:  { hp: 760, dmg: 22, cd: 1.3, range: 10, speed: 28, r: 20, sight: 140, armor: 0.3 },    // 6-11-2026: SurvivalBot, el jefe de Microblizz que sale de su sede en el Modo Jefe (14f-jefes-campo.js): golpes en área y «crunch», que congela
    survivalbot: { hp: 2600, dmg: 48, cd: 1.5, range: 12, speed: 24, r: 26, sight: 170, armor: 0.2, knock: 20, cleave: { r: 48, f: 0.6 },
      pulse: { cd: 8, r: 120, stun: 3, kind: 'ip', text: '¡CRUNCH!', color: 'rgba(159,179,214,.9)', tc: '#cfe0ff', sfx: 'womp' } },
});
// Phony
Object.assign(CFG.units, {
    // Phony (v0.9.13)
    descargabot: { hp: 110, dmg: 12, cd: 0.9, range: 6,   speed: 50, r: 11, sight: 110 },
    licenciabot: { hp: 230, dmg: 22, cd: 1.2, range: 105, speed: 36, r: 13, sight: 150, ranged: 'contract', life: 22 },
    plusbot:     { hp: 210, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 15, healCd: 1.8, healR: 95 },
    cobradlc:    { hp: 520, dmg: 40, cd: 1.3, range: 8,   speed: 40, r: 16, sight: 140, buildings: true, steal: 0.4 },
    servidorbot: { hp: 900, dmg: 24, cd: 1.3, range: 10,  speed: 26, r: 21, sight: 140, pulse: { cd: 9, r: 75, stun: 1, kind: 'daze', text: '¡SIN CONEXIÓN!', color: 'rgba(120,170,255,.95)', tc: '#a9c8ff', sfx: 'womp' } },
    remasterbot: { hp: 700, dmg: 30, cd: 1.3, range: 10,  speed: 30, r: 20, sight: 140, remaster: 0.5 },
});

// v0.9.20: ajuste de equilibrio por facción, medido con miles de partidas automáticas (facción contra facción).
// Multiplica la vida (hp) y el daño (dmg) de TODAS las unidades de esa facción, juegue quien juegue con ella. 1 = sin cambios.
const FAC_BAL = {
  animales:  { hp: 1.32, dmg: 1.25 },
  nomuertos: { hp: 0.80, dmg: 0.88 },
  streamers: { hp: 1.00, dmg: 1.00 },
  heroes:    { hp: 1.05, dmg: 1.04 },
  ciber:     { hp: 0.95, dmg: 0.94 },
  memes:     { hp: 0.92, dmg: 0.94 },
  gamer:     { hp: 1.38, dmg: 1.33 },
  olvidados: { hp: 1.07, dmg: 1.06 },
  pop:       { hp: 1.09, dmg: 1.08 },
};

// pasivas de facción: sus números y sus textos
Object.assign(CFG, {
  passives: {
    animales:  { name: 'RABIA', radius: 85, perAlly: 0.10, maxStacks: 5 },   // +10 % de daño por aliado cerca, máx +50 %
    nomuertos: { name: 'RENACER', hpFrac: 0.6, delay: 1.1 },                 // cada unidad revive una vez con el 60 % de vida
    streamers: { name: 'HYPE', per: 3, step: 0.05, max: 5 },                 // cada 5 bajas, +5 % de velocidad de ataque (máx +25 %)
    heroes:    { name: 'EXPERIENCIA', per: 3, step: 0.05, max: 5 },           // cada 4 bajas, +5 % de vida y daño (máx nivel 5)
    ciber:     { name: 'ESCUDOS', frac: 0.25, delay: 3, regen: 0.5 },         // escudo del 25 % de la vida; se recarga tras 3 s sin daño
    memes:     { name: 'RNG', muts: [                                         // mutación al azar al salir
      { id: 'giant', txt: '¡GIGANTE!', color: '#ffb347', hp: 1.5, dmg: 1.25, speed: 0.85, cd: 1, scale: 1.3 },
      { id: 'turbo', txt: '¡TURBO!', color: '#ffe14d', hp: 1, dmg: 1, speed: 1.4, cd: 0.75, scale: 1 },
      { id: 'glass', txt: '¡DE CRISTAL!', color: '#9ff0ff', hp: 0.6, dmg: 1.6, speed: 1, cd: 1, scale: 1 },
      { id: 'normal', txt: 'normal…', color: '#d1d5db', hp: 1, dmg: 1, speed: 1, cd: 1, scale: 1 },
    ] },
    e: { name: 'DESPIDOS RENTABLES', refund: 0.4 },                          // cada bot despedido devuelve el 40 % de su coste
    // v0.9.13
    olvidados: { name: 'NOSTALGIA', t: 3 },                                  // las torres enemigas tardan 3 s en acordarse de cada unidad
    pop: { name: 'SECUELA', chance: 0.3, hp: 0.5, scale: 0.82 },             // 3 de cada 10 vuelven en versión «2», más pequeña y con media vida
    gamer: { name: 'COMUNIDAD', step: 0.05, max: 6 },                        // +5 % de daño por cada tipo distinto de unidad en el campo (hasta +30 %)
    phony: { name: 'SUSCRIPCIÓN OBLIGATORIA', every: 20, take: 0.5, gain: 1 },   // cada 20 s te cobra 0,5 de CAOS
  },
});

;
// Fans of Rumble · Las cifras de las cartas: coste de CAOS, cuántas salen, reaparición y hechizos. Son de este juego y se añaden a las cartas de core (nombre, rareza y texto).
'use strict';
const HEALER_SPELL = 1.5;   // v0.9.15: los hechizos de daño hacen un 50 % más a los sanadores
(() => {
  const poner = (obj, tabla) => { for (const k in tabla) Object.assign(obj[k], tabla[k]); };
  poner(CFG.cards, {
    // Animales Locos
    bunny: { cost: 5, count: 1, respawn: 12 },
    squirrel: { cost: 2, count: 2 },
    beaver: { cost: 2, count: 1 },
    fox: { cost: 3, count: 1 },
    meercat: { cost: 3, count: 1 },
    junkcoon: { cost: 4, count: 1 },
    mechavaca: { cost: 5, count: 1 },
    huron: { cost: 3, count: 1 },
    sp_bellotas: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.35, fx: "acorn", col: "#c0742e" } },
    sp_botiquin: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 170, fx: "leaf", col: "#7be04a" } },
    sp_pulgas: { cost: 3, count: 1, spell: { side: "foe", kind: "disarm", r: 85, t: 4, fx: "flea", col: "#8b5530", label: "¡QUÉ PICOR!" } },
    // No-Muertos
    necrolord: { cost: 5, count: 1, respawn: 12 },
    skeleton: { cost: 2, count: 4 },
    zombie: { cost: 3, count: 3 },
    ghostmage: { cost: 3, count: 1 },
    banshee: { cost: 4, count: 1 },
    skullknight: { cost: 4, count: 1 },
    stitchbrute: { cost: 5, count: 1 },
    sombra: { cost: 3, count: 1 },
    sp_lapidas: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 70, amt: 170, bld: 0.35, stun: 0.5, fx: "tomb", col: "#9aa3b2" } },
    sp_formol: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 150, fx: "potion", col: "#7dffb8" } },
    sp_eternas: { cost: 3, count: 1, spell: { side: "foe", kind: "slow", r: 90, t: 6, fx: "clock", col: "#7d5fff", label: "HORAS EXTRA" } },
    sp_crunch: { cost: 3, count: 1, spell: { side: "ally", kind: "crunch", r: 85, t: 6, drain: 0.04, fx: "clock", col: "#ff8a3d", label: "¡CRUNCH!" } },
    // Streamers
    twitchking: { cost: 5, count: 1, respawn: 12 },
    subswarm: { cost: 2, count: 3 },
    hypebeast: { cost: 3, count: 1 },
    viralbot: { cost: 3, count: 1 },
    snackmom: { cost: 3, count: 1 },
    hypetrain: { cost: 4, count: 1 },
    banhammer: { cost: 5, count: 1 },
    hater: { cost: 3, count: 1 },
    sp_donaciones: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 85, amt: 130, bld: 0.3, gain: 0.3, fx: "coin", col: "#ffcb3d" } },
    sp_merienda: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "sandwich", col: "#ffb04f" } },
    sp_baneo: { cost: 4, count: 1, spell: { side: "foe", kind: "ban", r: 75, t: 3, fx: "hammer", col: "#a855f7", label: "BANEADO" } },
    // Héroes
    epicchampion: { cost: 5, count: 1, respawn: 12 },
    cupidarcher: { cost: 2, count: 1 },
    hoplite: { cost: 3, count: 3 },
    shieldmaiden: { cost: 3, count: 1 },
    thundergod: { cost: 4, count: 1 },
    medusa: { cost: 4, count: 1 },
    minotaur: { cost: 5, count: 1 },
    arpia: { cost: 3, count: 1 },
    sp_rayo: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 55, amt: 260, bld: 0.4, fx: "bolt", col: "#ffe14d" } },
    sp_ambrosia: { cost: 4, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 200, fx: "goblet", col: "#ffd166" } },
    sp_nerfeo: { cost: 3, count: 1, spell: { side: "foe", kind: "shrink", r: 85, t: 6, f: 0.6, fx: "arrow", col: "#63cfe0", label: "¡NERFEADO!" } },
    // Ciberpunks
    cybermarine: { cost: 5, count: 1, respawn: 12 },
    nanobot: { cost: 2, count: 4 },
    cyberninja: { cost: 3, count: 1 },
    techdroid: { cost: 3, count: 1 },
    hackerkid: { cost: 3, count: 1 },
    neonsniper: { cost: 4, count: 1 },
    siegemech: { cost: 5, count: 1 },
    dron: { cost: 3, count: 1 },
    sp_orbital: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 65, amt: 240, bld: 0.5, delay: 1.2, fx: "laser", col: "#22e3ff" } },
    sp_nanobots: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 130, shield: 60, fx: "chip", col: "#7df3ff" } },
    sp_update: { cost: 4, count: 1, spell: { side: "foe", kind: "stun", r: 80, t: 3, sk: "update", fx: "bar", col: "#22e3ff", label: "INSTALANDO 1/47…" } },
    // Memes
    memelord: { cost: 5, count: 1, respawn: 12 },
    suchdog: { cost: 2, count: 2 },
    gifblaster: { cost: 3, count: 1 },
    synthcat: { cost: 3, count: 1 },
    trollbot: { cost: 4, count: 1 },
    stonks: { cost: 4, count: 1 },
    chonkcat: { cost: 5, count: 1 },
    clickbait: { cost: 3, count: 1 },
    sp_gatos: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 95, amt: 120, bld: 0.3, crit: 0.25, fx: "cat", col: "#ffb04f" } },
    sp_likes: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 100, amt: 140, fx: "heart", col: "#ff5fa8" } },
    sp_confusion: { cost: 4, count: 1, spell: { side: "foe", kind: "confuse", r: 80, t: 3, fx: "swirl", col: "#ff3df0", label: "¿EH?" } },
    // Comunidad Gamer
    progamer: { cost: 5, count: 1, respawn: 12 },
    noobs: { cost: 2, count: 3 },
    speedrunner: { cost: 3, count: 1 },
    modder: { cost: 3, count: 1 },
    coleccionista: { cost: 4, count: 1 },
    ragequitter: { cost: 4, count: 1 },
    recreativa: { cost: 5, count: 1 },
    campero: { cost: 3, count: 1 },
    sp_critico: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 45, amt: 300, bld: 0.45, fx: "sword", col: "#ff4b5c" } },
    sp_review: { cost: 3, count: 1, spell: { side: "foe", kind: "review", r: 80, t: 8, amp: 0.4, fx: "letter", col: "#ffcb3d", label: "★☆☆☆☆" } },
    sp_energetica: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 120, haste: 5, fx: "can", col: "#7be04a" } },
    sp_ping: { cost: 3, count: 1, spell: { side: "foe", kind: "knock", r: 85, d: 80, t: 1, fx: "wifi", col: "#ff4b5c", label: "LAG" } },
    // Olvidados
    vikingo: { cost: 5, count: 1, respawn: 12 },
    swarmbug: { cost: 2, count: 4 },
    vikingsquad: { cost: 3, count: 3 },
    retromarine: { cost: 3, count: 1 },
    ghostagent: { cost: 4, count: 1 },
    rockracer: { cost: 4, count: 1 },
    titanbeta: { cost: 5, count: 1 },
    espia: { cost: 3, count: 1 },
    sp_cartuchos: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.35, fx: "cart", col: "#a16207" } },
    sp_parchefan: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "patch", col: "#fde68a" } },
    sp_cancelado: { cost: 4, count: 1, spell: { side: "foe", kind: "stun", r: 80, t: 3, sk: "stone", fx: "stamp", col: "#9aa3a0", label: "CANCELADO" } },
    // Cultura Pop
    directora: { cost: 5, count: 1, respawn: 12 },
    extras: { cost: 2, count: 4 },
    doble: { cost: 3, count: 1 },
    detective: { cost: 3, count: 1 },
    heroe: { cost: 4, count: 1 },
    spoiler: { cost: 4, count: 1 },
    kaiju: { cost: 5, count: 1 },
    paparazzi: { cost: 3, count: 1 },
    sp_taquilla: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 95, amt: 170, bld: 0.35, fx: "boom", col: "#ff7a1a" } },
    sp_maquillaje: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "brush", col: "#ff9ab8" } },
    sp_remake: { cost: 4, count: 1, spell: { side: "foe", kind: "remake", r: 90, t: 10, f: 0.6, cut: 0.35, fx: "clap", col: "#ff9ab8", label: "REMAKE" } },
  });
  poner(CFG.enemyCards, {
    // Microblizz
    becario: { cost: 2, count: 2 },
    starbot: { cost: 3, count: 1 },
    fallen: { cost: 5, count: 1 },
    cajabotin: { cost: 3, count: 1 },
    soportebot: { cost: 3, count: 1 },
    parchebot: { cost: 4, count: 1 },
    sp_despido: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 70, amt: 170, bld: 0.3, fx: "letter", col: "#fff6ea", label: "¡DESPEDIDO!" } },
    // Phony
    descargabot: { cost: 2, count: 3 },
    licenciabot: { cost: 3, count: 1 },
    plusbot: { cost: 3, count: 1 },
    cobradlc: { cost: 4, count: 1 },
    servidorbot: { cost: 5, count: 1 },
    remasterbot: { cost: 5, count: 1 },
    sp_cobro: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.3, steal: 0.5, fx: "card9", col: "#ffcb3d", label: "-9,99 €" } },
  });
})();
// los hechizos de daño hacen más a los sanadores, y la carta lo dice
for (const k in CFG.cards) { const c = CFG.cards[k]; if (c.spell && c.spell.kind === 'dmg') c.desc += ' A los sanadores, un 50 % más.'; }

;
// Fans of Rumble · Progresión (1/5): las habilidades y los objetos de este juego, sus rarezas y el cofre
'use strict';
/* =========================================================
   PROGRESIÓN Y ECONOMÍA (v0.9): niveles, oro, gemas, gashapón, campaña
   ========================================================= */
const CARD_RAR = { rare: RARITY.rare, epic: RARITY.epic, legendary: RARITY.legendary };   // colores de las cartas del gashapón (v0.9.62: los de siempre)
// QUÉ HACE CADA HABILIDAD Y CADA OBJETO EN ESTE JUEGO (sus nombres, rarezas e iconos son de la serie: core/js/serie/catalogo.js).
// Habilidades: una por carta, de cualquier facción. vals: [flojo, valor central, fuerte]; desc: el texto, con {v} donde va el número.
const ABILITIES = catalogo('ab', {
  cafeina:  { desc: 'Se mueve un {v} % más rápido.', vals: [15, 22, 30] },
  piel:     { desc: '+{v} % de vida.', vals: [15, 22, 30] },
  punos:    { desc: '+{v} % de daño.', vals: [12, 18, 24] },
  reflejos: { desc: 'Ataca un {v} % más rápido.', vals: [12, 18, 24] },
  plasma:   { desc: 'Escudo del {v} % de su vida que se recarga.', vals: [20, 25, 30] },
  sigilo:   { desc: 'Sale invisible {v} s y su primer golpe hace el doble.', vals: [5, 7, 9] },
  escarcha: { desc: 'Sus golpes frenan al enemigo {v} s.', vals: [1, 1.3, 1.6] },
  vampiro:  { desc: 'Se cura el {v} % del daño que hace.', vals: [15, 20, 25] },
  cadena:   { desc: 'Cada golpe salta a otro enemigo con el {v} % del daño.', vals: [50, 60, 70] },
  provoca:  { desc: 'Los enemigos cercanos (a {v}) le atacan a él.', vals: [80, 95, 110], dec: 0 },
  renacer:  { desc: 'Revive una vez con el {v} % de su vida.', vals: [40, 50, 60] },
  grito:    { desc: 'Cada 9 s aturde {v} s a los enemigos cercanos.', vals: [0.8, 1, 1.2] },
  clon:     { desc: 'Al morir se divide en 2 copias pequeñas con el {v} % de su vida. No funciona en los líderes. Si la carta saca varias unidades, las copias son más pequeñas.', vals: [6, 8, 10] },
  furia:    { desc: 'Con menos de la mitad de vida: +{v} % de daño y velocidad.', vals: [30, 40, 50] },
  // v0.9.12: habilidades con efectos nuevos
  speedrun:   { desc: 'Los primeros {v} s va al triple de velocidad.', vals: [2, 3, 4] },
  hitbox:     { desc: 'Esquiva el {v} % de los golpes. Nadie sabe cómo.', vals: [10, 15, 20] },
  microtrans: { desc: 'Al entrar en el campo le roba {v} de CAOS al rival. Si la carta saca varias unidades, se lo reparten.', vals: [0.1, 0.15, 0.2] },
  ragequit:   { desc: 'Al caer se enfada y explota: {v} de daño alrededor. Si la carta saca varias unidades, se lo reparten.', vals: [30, 40, 50] },
  modofoto:   { desc: 'Al entrar congela {v} s a los enemigos de alrededor. ¡Sonreíd!', vals: [0.8, 1.2, 1.6] },
  dlc:        { desc: 'Al caer te devuelve {v} de CAOS. Si la carta saca varias unidades, se lo reparten.', vals: [0.35, 0.5, 0.65] },
  gigante:    { desc: 'Se hace enorme: +{v} % de vida y de daño, pero va más lento.', vals: [10, 15, 20] },
  iman:       { desc: 'Cada enemigo que derrota te da {v} de CAOS.', vals: [0.3, 0.45, 0.6] },
  // octubre de 2026: habilidades locas (06h-habilidades-locas.js)
  ceo:      { desc: 'Al caer, el CEO baja del cielo y da un manotazo: {v} de daño alrededor y aturde. Si la carta saca varias unidades, se lo reparten.', vals: [35, 50, 65] },
  super:    { desc: 'Con poca vida se transforma {v} s: +50 % de daño, +30 % de velocidad y ataca más rápido.', vals: [4, 5, 6] },
  wallhack: { desc: 'Al entrar se teletransporta hacia delante (hasta {v} de distancia) y llega invisible: su primer golpe hace el doble.', vals: [90, 120, 150], dec: 0 },
  ragdoll:  { desc: 'Al caer sale volando como un muñeco y aplasta al enemigo donde cae: {v} de daño y aturde. Si la carta saca varias unidades, se lo reparten.', vals: [30, 45, 60] },
  lag:      { desc: 'Cada 6 s le da lag: vuelve a donde estaba hace 2 s y recupera un {v} % de vida.', vals: [10, 15, 20] },
  dios:     { desc: 'Al entrar, {v} s sin recibir daño. Es un bug, pero no lo arreglan.', vals: [2, 3, 4] },
  bullet:   { desc: 'Con poca vida, los enemigos de alrededor van a cámara lenta {v} s.', vals: [2, 2.5, 3] },
  lootbox:  { desc: 'Al caer suelta una caja: el primer aliado que la coge gana una mejora al azar ({v} % de potencia).', vals: [35, 50, 65] },
  emotes:   { desc: 'Cada 7 s se pone a bailar y los enemigos de alrededor se quedan mirando {v} s.', vals: [0.5, 0.7, 0.9] },
  ping:     { desc: 'Sus golpes llegan 1 s tarde, pero hacen un {v} % más.', vals: [28, 40, 52] },
  clipping: { desc: 'Al entrar, {v} s fuera del mapa: atraviesa a todos y nadie le puede atacar (él sí pega).', vals: [2, 3, 4] },
  p2w:      { desc: '+{v} % de daño, pero cada golpe te cuesta un poco de CAOS.', vals: [45, 60, 75] },
});
// gashapón de equipamiento: solo para el líder (arma, cabeza y accesorio)
const FAC_ITEM = { animales: 'zanahoria_oro', nomuertos: 'corona_huesos', streamers: 'microfono_oro', heroes: 'yelmo_olimpo', ciber: 'nucleo_plasma', memes: 'gafas_pixel', gamer: 'raton_campeon', olvidados: 'cartucho_dorado', pop: 'claqueta_oro' };   // v0.9.15
const worldFac = wi => (wi === 0 ? 'animales' : WORLDS[wi].unlock || null);   // de qué facción es el objeto que da el jefe de cada mundo en Difícil
const ITEMS = catalogo('eq', {   // st: valor central de cada efecto; cada copia sale entre el 50 % y el 150 % de ese valor
  espada_carton: { st: [10], desc: '+{0} % de daño. Hecha a mano en una convención.' },
  raton_dpi:     { st: [20, 10], desc: '+{0} % de alcance y +{1} % de daño.' },
  teclado_rgb:   { st: [25], desc: 'Ataca un {0} % más rápido. Clic, clic, clic.' },
  banhammer_oro: { st: [25], desc: '+{0} % de daño y cada golpe aparta al enemigo.' },
  cuernos:       { st: [15], desc: '+{0} % de vida.' },
  corona_carton: { st: [10, 10], desc: '+{0} % de vida y +{1} % de daño.' },
  gorro_aluminio:{ st: [10], desc: 'Inmune a las habilidades del jefe y +{0} % de vida.' },
  auriculares:   { st: [15], desc: 'Inmune a aturdimientos y frenazos, y +{0} % de vida.' },
  taza:          { st: [1], desc: 'Se cura un {0} % de su vida cada segundo.' },
  pase_caducado: { st: [3], desc: '+{0} % a todo. Algo es algo.' },
  almohada:      { st: [40], desc: 'Si cae, vuelve un {0} % antes.' },
  silla_gamer:   { st: [15], desc: 'Recibe un {0} % menos de daño.' },
  cofre:         { st: [100], desc: 'Cada partida, un efecto sorpresa (o ninguno) con un {0} % de potencia.' },
  diploma:       { st: [8, 8], desc: '+{0} % de vida y +{1} % de daño. Enmarcado en plástico. Exclusivo del pase.' },
  corbata_ceo:   { st: [15, 15, 10], desc: '+{0} % de vida, +{1} % de daño y +{2} % de velocidad. Viste como el que te despide. Exclusivo del Pase Ejecutivo.' },
  // v0.9.12: objetos con efectos nuevos
  mando_cable:  { st: [25], desc: '+{0} % de alcance. El cable llega a todas partes.' },
  baguette:     { st: [20], desc: 'El {0} % de sus golpes son críticos y hacen el triple. Está durísima.' },
  lanzaconfeti: { st: [40], desc: 'Cada golpe salpica el {0} % del daño a los enemigos de alrededor.' },
  gorra_reves:  { st: [12], desc: '+{0} % de velocidad. Más estilo, más rápido.' },
  casco_vr:     { st: [25], desc: 'No ve el peligro: +{0} % de daño, pero un 10 % menos de vida.' },
  orejas_gato:  { st: [20], desc: 'Los enemigos de alrededor pegan un {0} % menos. Es que es muy mono.' },
  bebida_xxl:   { st: [30], desc: 'Los primeros 10 s: +{0} % de daño y de velocidad.' },
  disco_fisico: { st: [18], desc: '+{0} % de vida. Es suyo para siempre: nadie se lo puede quitar.' },
  alfombrilla:  { st: [2], desc: 'Los aliados de alrededor se curan un {0} % de su vida cada segundo.' },
  // v0.9.15: objetos de facción: más fuertes, pero solo los puede llevar el líder de su facción
  zanahoria_oro:   { st: [22, 30], desc: '+{0} % de daño y su Chaos Jump vuelve un {1} % antes.' },
  corona_huesos:   { st: [22, 1.5], desc: '+{0} % de vida y se cura un {1} % de su vida cada segundo.' },
  microfono_oro:   { st: [18, 1.5], desc: '+{0} % de daño y los aliados de alrededor se curan un {1} % cada segundo.' },
  yelmo_olimpo:    { st: [20, 14], desc: '+{0} % de vida y recibe un {1} % menos de daño.' },
  nucleo_plasma:   { st: [45, 15], desc: 'Escudo de plasma del {0} % de su vida y +{1} % de daño.' },
  gafas_pixel:     { st: [22, 15], desc: 'El {0} % de sus golpes son críticos (triple) y +{1} % de velocidad. Deal with it.' },
  raton_campeon:   { st: [28, 25], desc: 'Ataca un {0} % más rápido y +{1} % de alcance.' },
  cartucho_dorado: { st: [15, 2], desc: '+{0} % de vida y de daño, y las torres tardan {1} s más en acordarse de él.' },
  claqueta_oro:    { st: [18, 35], desc: '+{0} % de daño y cada golpe salpica el {1} % a los de alrededor.' },
  boton_pausa:  { st: [3], desc: 'Una vez por vida, cuando va a caer, se pausa y es invulnerable {0} s.' },
  // octubre de 2026: tanda grande para el gashapón
  palo_selfie:      { st: [20, 8], desc: '+{0} % de alcance y +{1} % de daño. Para salir en todas las fotos.' },
  cable_hdmi:       { st: [30], desc: 'Cada golpe salta a otro enemigo con el {0} % del daño. Nadie sabe cuál es el bueno.' },
  pincho_kebab:     { st: [20], desc: 'Se cura el {0} % del daño que hace. Con todo, por favor.' },
  micro_karaoke:    { st: [1.2], desc: 'Cada 7 s canta fatal y aturde {0} s a los enemigos de alrededor.' },
  mazo_hotfix:      { st: [15, 1.5], desc: '+{0} % de daño y sus golpes frenan al enemigo {1} s. Arreglado en el próximo parche.' },
  joystick:         { st: [20, 8], desc: 'Ataca un {0} % más rápido y esquiva el {1} % de los golpes.' },
  katana_steam:     { st: [22, 13], desc: '+{0} % de daño y el {1} % de sus golpes son críticos (triple). Comprada al 90 % de descuento.' },
  gorro_abuela:     { st: [16], desc: '+{0} % de vida. Abriga muchísimo.' },
  gorro_cumple:     { st: [10, 1.2], desc: '+{0} % de vida, y cada 10 s grita «¡SORPRESA!» y congela {1} s a los enemigos de alrededor.' },
  casco_moto:       { st: [10], desc: 'Recibe un {0} % menos de daño. Homologado.' },
  mascara_luchador: { st: [40], desc: 'Con menos de la mitad de vida: +{0} % de daño y de velocidad. ¡Lucha libre!' },
  corona_troll:     { st: [30], desc: 'Los enemigos de alrededor solo le atacan a él, y +{0} % de vida. Problem?' },
  patinete:         { st: [15, 8], desc: '+{0} % de velocidad y ataca un {1} % más rápido. Sin carril bici.' },
  bolsa_pipas:      { st: [0.3], desc: 'Cada enemigo que derrota te da {0} de CAOS.' },
  llavero_suerte:   { st: [10], desc: 'Esquiva el {0} % de los golpes. Es de la suerte, lo pone en la etiqueta.' },
  mochila_ruedas:   { st: [15, 8], desc: '+{0} % de vida y +{1} % de velocidad.' },
  powerbank:        { st: [1.2], desc: 'Cuando cae, te devuelve {0} de CAOS. Batería al 100 %.' },
  capa_heroe:       { st: [30], desc: 'Revive una vez con el {0} % de su vida. Lavar a mano.' },
});
const COFRE = [[p => `¡+${Math.round(30 * p)} % DE DAÑO!`, (u, p) => { u.mDmg *= 1 + 0.3 * p; }], [p => `¡+${Math.round(40 * p)} % DE VIDA!`, (u, p) => { u.mHp *= 1 + 0.4 * p; }], [() => '¡TURBO!', (u, p) => { u.mSpeed *= 1 + 0.3 * p; u.mCd *= 1 - 0.2 * p; }], [() => '¡REGENERACIÓN!', (u, p) => { u.regen = (u.regen || 0) + 0.02 * p; }], [() => '…estaba vacío', () => {}]];

;
// Fans of Rumble · Progresión (2/5): los mundos de las dos campañas y el Modo Jefe
'use strict';

// campaña 1 "La Rebelión de los Fans" (mundos 1-8) y campaña 2 "La Era Digital" (9-12): 4 niveles por mundo (el 4.º es el jefe)
const WORLDS = [
  { name: 'Oficinas de Microblizz', efac: 'microblizz', story: 'Microblizz, una empresa millonaria, ha comprado el estudio que hacía tus juegos favoritos. Lo primero: despedir a la gente y poner robots.', levels: [
    { name: 'La compra', elvl: 1, income: 0.6, deck: ['becario', 'starbot'] },
    { name: 'Cartas de despido', elvl: 1, income: 0.65, deck: ['becario', 'starbot', 'fallen'] },
    { name: 'Cierre del estudio', elvl: 1, income: 0.7, deck: ['becario', 'starbot', 'fallen', 'cajabotin'] },
    { name: 'SurvivalBot', elvl: 2, income: 0.75, boss: 'SurvivalBot', deck: ['becario', 'starbot', 'fallen', 'cajabotin'] }] },
  { name: 'Cementerio de juegos', efac: 'nomuertos', unlock: 'nomuertos', story: 'Aquí entierra Microblizz los juegos que cierra. Los No-Muertos trabajan para ellos… sin cobrar.', levels: [
    { name: 'Tumbas sin nombre', elvl: 2, income: 0.5 }, { name: 'Fosa de las horas extra', elvl: 2, income: 0.53 }, { name: 'Mausoleo de juegos cerrados', elvl: 3, income: 0.56 }, { name: 'NecroLord corrupto', elvl: 3, income: 0.55, boss: 'NecroLord corrupto' }] },
  { name: 'Plató Abandonado', efac: 'streamers', unlock: 'streamers', story: 'Un plató vacío. Microblizz compró el canal, echó al público y ahora solo pone anuncios.', levels: [
    { name: 'Directo sin audio', elvl: 3, income: 0.55 }, { name: 'Caída del chat', elvl: 3, income: 0.58 }, { name: 'Oleada de baneos', elvl: 4, income: 0.6 }, { name: 'StreamKing corrupto', elvl: 4, income: 0.6, boss: 'StreamKing corrupto' }] },
  { name: 'Olimpo Abandonado', efac: 'heroes', unlock: 'heroes', story: 'Desde que Microblizz compró a los dioses, nadie arregla su juego. Están de muy mal humor.', levels: [
    { name: 'Templo en obras', elvl: 4, income: 0.58 }, { name: 'Laberinto de quejas', elvl: 4, income: 0.6 }, { name: 'Monte olvidado', elvl: 5, income: 0.62 }, { name: 'EpicChampion corrupto', elvl: 5, income: 0.62, boss: 'EpicChampion corrupto' }] },
  { name: 'Sector Neón', efac: 'ciber', unlock: 'ciber', story: 'Una ciudad de neón que Microblizz compró entera. Ahora todo es de pago, hasta las farolas.', levels: [
    { name: 'Callejón de neón', elvl: 5, income: 0.6 }, { name: 'Red de drones', elvl: 5, income: 0.62 }, { name: 'Servidor central', elvl: 6, income: 0.65 }, { name: 'CyberMarine corrupto', elvl: 6, income: 0.64, boss: 'CyberMarine corrupto' }] },
  { name: 'El Foro Infinito', efac: 'memes', unlock: 'memes', story: 'El foro de los fans. Microblizz lo compró, borró las quejas y lo llenó de anuncios.', levels: [
    { name: 'Hilo infinito', elvl: 6, income: 0.62 }, { name: 'Borrado de quejas', elvl: 6, income: 0.65 }, { name: 'Lluvia de anuncios', elvl: 7, income: 0.68 }, { name: 'MemeLord corrupto', elvl: 7, income: 0.68, boss: 'MemeLord corrupto' }] },
  { name: 'Torre de Microblizz', efac: 'microblizz', story: 'La sede de la empresa. En el último piso, el CEO cuenta sus millones mientras decide qué juego cerrar.', levels: [
    { name: 'Recepción', elvl: 7, income: 0.8 }, { name: 'Planta de las cajas de botín', elvl: 8, income: 0.88 }, { name: 'Despacho de los despidos', elvl: 8, income: 0.95 }, { name: 'El CEO de Microblizz', elvl: 9, income: 1, boss: 'El CEO de Microblizz', baseHp: 2600 }] },
  // v0.9.13: epílogo de la campaña 1
  { name: 'El Sótano de Microblizz', efac: 'olvidados', unlock: 'olvidados', story: 'Con el CEO despedido, encuentras una puerta al sótano. Ahí guardaba Microblizz los juegos que canceló antes de que salieran. Llevan años a oscuras… y están muy enfadados.', levels: [
    { name: 'Cajas sin abrir', elvl: 8, income: 0.85 }, { name: 'Proyectos en pausa', elvl: 8, income: 0.88 }, { name: 'La sala de los cancelados', elvl: 9, income: 0.92 }, { name: 'VikingoPerdido corrupto', elvl: 9, income: 0.95, boss: 'VikingoPerdido corrupto' }] },
  // v0.9.13: Campaña 2 «La Era Digital», contra Phony y su PayStation (se abre al ganar al CEO)
  { camp: 2, openAfter: '7-4', name: 'Tiendas sin discos', efac: 'phony', story: 'Phony ha quitado el lector de discos de su consola, la PayStation, para ahorrarse millones. Ahora todo es digital, todo es de alquiler… y lo que compras te lo pueden borrar.', levels: [
    { name: 'La última tienda', elvl: 7, income: 0.75, deck: ['descargabot', 'licenciabot', 'plusbot'] },
    { name: 'Estanterías vacías', elvl: 7, income: 0.8, deck: ['descargabot', 'licenciabot', 'plusbot', 'cobradlc'] },
    { name: 'Devoluciones imposibles', elvl: 8, income: 0.85, deck: ['descargabot', 'licenciabot', 'plusbot', 'cobradlc', 'servidorbot'] },
    { name: 'PayStation sin lector', elvl: 8, income: 0.88, boss: 'PayStation sin lector' }] },
  { camp: 2, name: 'La LAN Party', efac: 'gamer', unlock: 'gamer', story: 'Phony ha comprado los servidores de la comunidad: ahora para jugar online hay que pagar. A los gamers les ha obligado a firmar contratos de exclusividad y ya no juegan por diversión.', levels: [
    { name: 'Mesas sin cables', elvl: 8, income: 0.82 }, { name: 'Torneo de pago', elvl: 8, income: 0.86 }, { name: 'Servidores cerrados', elvl: 9, income: 0.9 }, { name: 'ProGamer corrupto', elvl: 9, income: 0.92, boss: 'ProGamer corrupto' }] },
  { camp: 2, name: 'Estudios Phony', efac: 'pop', unlock: 'pop', story: 'Phony también tiene estudios de cine. Allí solo se ruedan secuelas, remakes y anuncios de la PayStation. Los de Cultura Pop están hartos de repetir la misma película.', levels: [
    { name: 'Rodaje del remake', elvl: 9, income: 0.85 }, { name: 'La secuela de la secuela', elvl: 9, income: 0.9 }, { name: 'Pase de prensa', elvl: 10, income: 0.94 }, { name: 'LaDirectora corrupta', elvl: 10, income: 0.96, boss: 'LaDirectora corrupta' }] },
  { camp: 2, name: 'Sede de Phony', efac: 'phony', story: 'La sede de Phony. En el último piso, el Presidente sube otra vez la suscripción mientras los fans protestan en la puerta. Es hora de recuperar los discos.', levels: [
    { name: 'Atención al cliente', elvl: 9, income: 0.92 }, { name: 'Departamento de precios', elvl: 10, income: 0.96 }, { name: 'Sala de licencias', elvl: 10, income: 1 }, { name: 'El Presidente de Phony', elvl: 10, income: 1.05, boss: 'El Presidente de Phony', baseHp: 2800 }] },
];
const CEO_WI = 6;   // el mundo del CEO de Microblizz (final de la campaña 1)
WORLDS.forEach((w, wi) => w.levels.forEach((l, li) => { l.id = `${wi + 1}-${li + 1}`; l.wi = wi; l.li = li; }));
// Modo Jefe: el CEO de Microblizz, sin torres, 3 minutos para hacerle todo el daño posible
const BOSS_MODE = { name: 'El CEO de Microblizz', hp: 12000, time: 240, income: 0.95, tiers: [[1500, 10], [4000, 25], [8000, 50]] };
// v0.9.15: los 12 jefes de la campaña (se abren al ganarles allí; el CEO, siempre), 3 dificultades y 4 minutos
const BOSS_HP = [5000, 6000, 7000, 8000, 9000, 10000, 12000, 12500, 11000, 12500, 13500, 14000];
const BOSS_ART = ['e_base', 'necrolord', 'twitchking', 'epicchampion', 'cybermarine', 'memelord', 'ceo', 'vikingo', 'y_base', 'progamer', 'directora', 'presi'];
const BOSS_SHORT = ['SurvivalBot', 'NecroLord', 'StreamKing', 'EpicChampion', 'CyberMarine', 'MemeLord', 'El CEO', 'Vikingo', 'PayStation', 'ProGamer', 'Directora', 'Presidente'];
const BDIFF = {
  n: { name: 'Normal', lvl: 0, inc: 1, hp: 1, elite: 1, pay: 1, cd: 14, stun: 2, think: [0.7, 1.3] },
  h: { name: 'Difícil', lvl: 2, inc: 1.2, hp: 1.5, elite: 1.1, pay: 2, gear: 'h', q: 0.6, cd: 12, stun: 2.3, think: [0.5, 1] },
  m: { name: 'Mítica', lvl: 4, inc: 1.4, hp: 2, elite: 1.25, pay: 3, gear: 'm', q: 1, cd: 10, stun: 2.6, think: [0.35, 0.8] },
};
const BOSS_TIERS = [0.25, 0.5, 0.75], BOSS_TGEMS = [5, 10, 15], BOSS_KGEMS = 20, BOSS_KGOLD = 150;   // gemas por llegar al 25/50/75 % y por derrotarlo (x2 en Difícil, x3 en Mítica)
const bossOf = wi => { const L = WORLDS[wi].levels[3]; return { wi, id: L.id, name: L.boss, efac: WORLDS[wi].efac, art: BOSS_ART[wi], short: BOSS_SHORT[wi], inc: Math.min(BOSS_MODE.income, L.income + 0.05) }; };
const bossHp = (wi, d) => Math.round(BOSS_HP[wi] * BDIFF[d || 'n'].hp);
const bossOpen = wi => wi === CEO_WI || !!SAVE.testAll || ['n', 'h', 'x', 'm'].some(d => starsD(WORLDS[wi].levels[3].id, d) > 0);


;
// Fans of Rumble · Progresión (3/5): el pack de bienvenida y las frases del chat y de las despedidas
'use strict';

/* ---------- v0.9.5: tienda, pase de batalla y sátira ---------- */
// La tienda es común (core/js/sistema/progreso.js); este juego le añade el pack de bienvenida
SHOP.starter = { gems: 600, gold: 5000, eur: 4.99 };   // v0.9.11: solo una vez; vale casi el doble que por separado
// frases de despedida al caer (humor)
const QUIPS = {
  microblizz: ['¿Me han despedido?', 'Me llevo la grapadora', '¿Y mi finiquito?', '¿Me puedo quedar la taza?', 'Me cambian por un robot más barato', 'Ocho años aquí y me echan por correo', 'Me faltaban 2 años para ser fijo', '¿Esto cuenta como vacaciones?', 'Error 404: trabajo no encontrado', 'Mi jefe dijo que éramos una familia', 'Dejo el juego a medias', 'El CEO se ha comprado otro yate'],
  corrupt: ['¡Por fin libre!', 'Microblizz me prometió fama', 'Mi contrato tenía letra pequeña', 'Gracias, necesitaba vacaciones', 'Dile a Microblizz que me voy', 'Volveré… en el DLC', '¡Que cierren otro juego, no a mí!'],
  // v0.9.13
  phony: ['¡Mi licencia ha caducado!', 'Me han dado de baja', 'Solo era un alquiler', 'Error: se requiere conexión', 'Vuelvo en la próxima suscripción', 'Me han borrado de la biblioteca', 'Contenido no disponible', 'Pagué 70 € por esto'],
  corruptPh: ['¡Por fin libre!', 'Phony me prometió fama', 'Mi contrato tenía letra pequeña', 'Gracias, necesitaba vacaciones', 'Dile a Phony que me voy', 'Volveré… en el remake', '¡Que suban el precio a otro!'],
  player: ['¡Ha sido el lag!', 'Nerfeadme esto', 'GG', 'Me han reportado', 'Vuelvo en 5 minutos', 'Era un plan', 'Respawn, por favor'],
};
// v0.9.13: en la campaña 2 el chat se queja de Phony (estas frases sustituyen a las de Microblizz)
const CHAT_PH = {
  start: ['¡Empieza! A ver si hoy alguien le gana a Phony', 'primer', 'hola desde el trabajo 👀', 'llego tarde, ¿qué me he perdido?', '¡vamos rebelión! #DevolvedLosDiscos'],
  idle: ['mi abuela tenía discos y era feliz', 'POV: eres un becario de Phony', 'el chat está más vivo que los servidores de Phony', 'yo solo vengo por la música', '¿dónde se compra el CAOS? ¿hace falta suscripción?', 'Phony ha subido otra vez la suscripción', 'nerf Phony', '¿esto es pay to win?', 'mod, banéalo', 'LOL', '¿quién va ganando?', 'pon música', '¿la PayStation lee discos? (no)', 'hype hype hype', '¿alguien ha leído los términos de la suscripción?', 'mi juego favorito ha desaparecido de la tienda 😭', 'Kappa', 'ese carril está solo', 'más discos, menos suscripciones', 'Phony ha borrado otra película de mi biblioteca', 'le di a comprar y era un alquiler', 'mi consola vieja sigue funcionando sin internet'],
  towerP: ['¡a por la siguiente!', 'una torre menos para Phony', '¡TORRE! 🔥', 'Phony: «esa torre era una exclusiva temporal»', 'F por la torre', 'clip it!!', 'eso le ha dolido a Phony en la cartera', 'torre cancelada, como mi suscripción'],
  towerE: ['eso ha dolido', 'bueno… quedan más torres', 'uff', 'skill issue', 'eso pasa por no pagar la suscripción', 'F', '¡defiende ese carril!', 'Phony lo celebra subiendo los precios'],
  boss: ['¿otra subida de precios?', 'el jefe cobra hasta por respirar', 'eso es pay to win', 'el jefe está chetado', 'nerf jefe ya'],
  stun: ['¡los ha desconectado a todos! 📵', 'servidores caídos, cómo no', 'Phony: «estamos en mantenimiento»', 'sin conexión, como siempre'],
  baseLowE: ['¡que se cae la sede! 🔥', '¡último empujón!', 'la sede está temblando', 'Phony ya prepara el comunicado'],
  enemyBig: ['¡cuidado, que viene {X}!', 'ojo con ese {X}', 'Phony saca a {X}, se viene lo gordo', '{X} en camino, ¡defiende!'],
  multikill: ['¡MULTIKILL! 🔥', '¡triple cancelación!', 'eso ha sido un reembolso, pero al revés', 'clip it, clip it', '¡qué limpieza!'],
  heal: ['¡la curandera está en todo!', 'curas gratis, sin suscripción', 'menos mal que hay curas', 'esa curación ha salvado la partida'],
  win: ['Phony va a subir la suscripción por envidia', 'el Presidente ha tirado su café', 'GG EZ', '¡VAMOOOS!', '#DevolvedLosDiscos', 'clip para TikTok', 'GG WP', '¡los discos vuelven!'],
  lose: ['mañana más', 'Phony: «lo arreglamos en la próxima suscripción»', 'GG', 'nerf Phony', 'la culpa es de los servidores', 'en la próxima sí', 'F en el chat', 'paga la suscripción (es broma)'],
};
// v0.9.8: el chat habla de tu facción, de la facción enemiga y de cada jefe
const CHAT_FAC = {
  animales: {
    idle: ['¿la ardilla tiene seguro médico?', 'el conejo da miedo, no sé si es de los buenos', 'BoomBeaver: héroe sin capa (ni futuro)', 'Rabia x5 = paz mundial', 'que alguien le quite el café a MadSquirrel', 'la MechaVaca es mi animal espiritual', 'SlyFox ha ido a por tabaco y no vuelve', '¿quién deja a un mapache tirar basura? ah, que es su trabajo', 'más zanahorias para CrazyBunny', 'Animales Locos > cualquier DLC', 'MeerCat cura mejor que mi médico de cabecera'],
    leader: ['¡CONEJO! ¡CONEJO!', 'CrazyBunny ha puesto los ojos en espiral', 'que salte, que salte'],
    towerP: ['¡el castor lo ha vuelto a hacer!', 'rabia nivel: torre derribada', 'esa torre era de madera de pino barato'],
    win: ['la granja le gana al capitalismo', 'zanahorias para todos 🥕', 'el mapache se lleva la basura de Microblizz'],
    lose: ['los animales vuelven a la madriguera 😢', 'el conejo necesita unas vacaciones'],
  },
  nomuertos: {
    idle: ['los zombis de las horas extra tienen mejor horario que yo', '¿Renacer cuenta como horas extra?', 'NecroLord, ¿quieres una bufanda?', 'huele a cripta desde aquí', 'la Banshee necesita un micro con menos ganancia', 'esto me recuerda a cierto rey con corona de pinchos 👀', 'morir y volver: el ciclo de vida de un parche', 'StitchBrute solo quiere abrazos (y torres)', 'esqueletos piratas > esqueletos normales', 'ningún no-muerto ha leído los términos y condiciones'],
    leader: ['¡se levanta el NecroLord!', 'ojo, que invoca', 'el rey de la cripta en directo'],
    towerP: ['torre enviada a la cripta ⚰️', 'RIP torre', 'esa torre no tiene Renacer'],
    win: ['ni la muerte para a estos', 'Microblizz enterrado (otra vez)', 'Renacer GOD'],
    lose: ['vuelta a la tumba… hasta la próxima', 'ni Renacer arregla esto'],
  },
  streamers: {
    idle: ['StreamKing, ¿me saludas?', 'SUB HYPE', 'cuidado, que el moderador es el BanHammer', 'la madre del streamer cura más que mi seguro', 'ese HypeBeast va con 3 bebidas energéticas', '¡que suene el Hype Train! 🚂', 'dono 5 € si tiras la torre', 'pon la cámara, que no se ve', 'ViralBot me está grabando sin permiso', 'más viewers = más daño, es ciencia'],
    leader: ['¡EN DIRECTO!', 'ha llegado el rey del streaming', 'StreamKing modo hype ON'],
    towerP: ['¡RAID A LA TORRE!', 'eso va directo a los destacados', 'clip, clip, CLIP'],
    win: ['récord de viewers', 'clip del año', 'el chat ha ganado esta partida'],
    lose: ['se ha caído el directo', 'el chat se va a otro canal 😢'],
  },
  heroes: {
    idle: ['¿Héroes no lo había cerrado Microblizz?', 'el Minotauro aún busca la salida de su laberinto', 'Medusa, unas gafas de sol, por favor', '¡TEAM FIGHT! ¡TEAM FIGHT!', 'los Hoplitas son el grupo de WhatsApp de la familia', 'ThunderGod lleva años pidiendo un parche', 'el querubín me ha enamorado de este juego', 'la ShieldMaiden aguanta más que mi portátil', 'héroes a nivel 5 sin pagar nada', 'esto es más épico que la última cinemática de Microblizz'],
    leader: ['¡HA LLEGADO EL CAMPEÓN!', 'EpicChampion, el carry de la partida', 'que empiece la team fight'],
    towerP: ['¡torre al Olimpo!', 'eso ha sido mitológico', 'XP para todos'],
    win: ['leyendas de verdad', 'los dioses vuelven a casa', 'MVP para todos'],
    lose: ['Microblizz vuelve a cerrar el Olimpo', 'necesitamos un parche urgente'],
  },
  ciber: {
    idle: ['los escudos son mi única defensa contra los lunes', 'HackerKid ha hackeado mi wifi', 'NeonSniper dispara desde la otra punta del mapa', 'en el Sector Neón hay más neón que gente', 'CyberNinja, teletranspórtate a mi trabajo', '¿los NanoBots pagan IVA?', 'esto me suena a un juego de 1998…', 'drones del cielo: envío urgente versión guerra', 'ese mecha tiene más RGB que mi PC', 'beep boop, GG'],
    leader: ['¡Orbital Drop!', 'CyberMarine en el campo: todos a cubierto', 'ese casco tiene wifi'],
    towerP: ['torre desconectada', '404: torre no encontrada', 'firewall atravesado'],
    win: ['sistema de Microblizz hackeado ✅', 'Ctrl+Alt+Victoria', 'firewall de Microblizz 0, rebelión 1'],
    lose: ['pantalla azul…', 'reiniciando la rebelión'],
  },
  memes: {
    idle: ['¿mutación gigante? mi suerte de siempre: normal', 'el RNG manda', 'Stonks 📈', 'such wow, very rumble', 'ChonkCat se ha sentado y no hay quien lo levante', 'TrollBot va ganando sin hacer nada', 'esto es un meme y aun así juega mejor que yo', 'el GifBlaster tiene más GIFs que mi grupo de amigos', 'MemeLord ha vuelto a sacar carta al azar', 'el perrito dice wow, y tiene razón'],
    leader: ['¡MEMELORD! ¡MEMELORD!', 'que saque carta, que saque carta', 'ha llegado el señor de los memes'],
    towerP: ['torre memeada', 'eso merece un GIF', 'stonks ↑'],
    win: ['GG, very victory, much wow', 'stonks para la rebelión 📈', 'Microblizz ha sido memeado'],
    lose: ['not stonks 📉', 'el RNG nos odia'],
  },
  // v0.9.13
  gamer: {
    idle: ['GG desde ya', 'los noobs juegan peor que yo, y mira que es difícil', 'la Recreativa tiene más vidas que yo', 'el Coleccionista tira sus discos… ¡los físicos! 💿', 'nadie corre más que la Speedrunner', 'el Modder arregla lo que Phony rompe', 'RageQuitter, respira hondo', 'Comunidad al máximo = +30 %', 'esto es mejor que cualquier torneo de pago', '¡insert coin!'],
    leader: ['¡PROGAMER! ¡PROGAMER!', 'ha entrado el campeón', 'a ver ese combo'],
    towerP: ['¡GG, torre!', 'speedrun de torre', 'esa torre era de un noob'],
    win: ['GG WP 🎮', 'la comunidad ha hablado', 'y ahora, devolvednos los discos'],
    lose: ['rage quit 😤', 'lag, seguro que es el lag'],
  },
  olvidados: {
    idle: ['¿os acordáis de ellos? yo tampoco', 'el RetroMarine lleva hombreras de 1998', 'TitánBeta: cancelado pero con ganas', 'los SwarmBugs dan un poco de asco, la verdad', 'ese coche tenía un juego increíble (que nunca salió)', 'el GhostAgent está aquí… creo', 'nostalgia nivel: torre que no te ve', 'el VikingoPerdido aún busca la salida del sótano', 'los juegos cancelados también tienen sentimientos', 'esto huele a cartucho viejo'],
    leader: ['¡VIKINGO! ¡VIKINGO!', 'muro de escudos en camino', 'el vikingo ha encontrado la salida'],
    towerP: ['la torre ni lo vio venir', '¿y ese quién era? ¡BUM!', 'nostalgia 1, torre 0'],
    win: ['los cancelados han vuelto', 'nadie se acordaba de ellos… hasta hoy', 'Microblizz, ¿a que ahora sí te acuerdas?'],
    lose: ['vuelta al sótano…', 'otra vez cancelados 😢'],
  },
  pop: {
    idle: ['¿esto es la secuela o el remake?', 'al Kaiju se le ve la cremallera', 'el HéroeDeSaldo vuela con una capa de cortina', 'Spoiler: gana la rebelión (o no)', 'los Extras cobran en bocadillos', 'el Detective ya sabe quién es el culpable: Phony', '¡ACCIÓN! 🎬', 'palomitas listas 🍿', 'esto pide una tercera parte', 'el DobleDeAcción se lleva todos los golpes'],
    leader: ['¡LA DIRECTORA! 🎬', '¡silencio, se rueda!', 'que grite ¡acción!'],
    towerP: ['¡corten! torre derribada', 'escena de acción de 10', 'esa torre era de cartón piedra'],
    win: ['¡y el premio es para…!', 'final feliz 🍿', 'la secuela será aún mejor'],
    lose: ['fracaso de taquilla 📉', 'directa al olvido de las plataformas'],
  },
};

;
// Fans of Rumble · Progresión (4/5): lo que comenta el chat del rival y de los jefes, las frases de cada carta y los titulares
'use strict';

// lo que comenta el chat de la facción enemiga (Microblizz o las corrompidas)
const CHAT_VS = {
  microblizz: ['los becarios de Microblizz trabajan gratis', 'SurvivalBot, ¿quién te ha diseñado?', 'esos servidores gastan más luz que mi pueblo', 'Microblizz despide gente para pagar el yate del CEO', '¿la CajaBotín da algo bueno? (no)', 'el Parche Día 1 pesa 80 GB', 'SoporteBot: «¿ha probado a apagar y encender?»'],
  nomuertos: ['¡libéralos!', 'Microblizz les hace trabajar hasta muertos (literal)', 'ojos rojos = ahora son de Microblizz', 'Microblizz les cobra el alquiler de la tumba'],
  streamers: ['¡libéralos!', 'esos streamers corrompidos solo hacen directos de anuncios', 'el StreamKing corrupto: «usa mi código de descuento»', 'el chat de ese lado son todo bots'],
  heroes: ['¡libéralos!', 'Microblizz compró a los dioses y dejó de arreglar su juego', 'el Minotauro corrupto se ha perdido en su propio laberinto', 'esa Medusa petrifica con cartas de despido'],
  ciber: ['¡libéralos!', 'Microblizz les ha metido anuncios en el cerebro', 'ese HackerKid ahora trabaja para la empresa', 'la NeonSniper corrupta cobra por disparo'],
  memes: ['¡libéralos!', 'los Memes corrompidos ya no hacen gracia: son anuncios', 'el Stonks corrupto solo sube para el CEO', 'MemeLord corrupto: «este meme es de pago»'],
  // v0.9.13: la comunidad gamer, harta de Phony
  phony: ['¿dónde está mi disco? 😡', 'pagué 80 € por un juego que ya no existe', 'Phony: «el futuro es digital». El futuro es alquilar', 'devolvednos el formato físico', 'sin lector no hay segunda mano ni préstamos', 'mi juego ha desaparecido de la biblioteca de un día para otro', '#DevolvedLosDiscos', 'otra subida de la suscripción…', '¿pagar para jugar online? ¿otra vez?', 'el mando cuesta más que la consola', 'Phony se ahorra millones y nos sube los precios', 'mi colección de discos vale más que toda su consola', 'la caja de mi juego viene vacía, solo trae un código'],
  olvidados: ['¡libéralos!', 'Microblizz los canceló y los encerró en el sótano', 'esos juegos nunca llegaron a salir 😢', 'un MMO entero cancelado… y ahí está, enfadado'],
  gamer: ['¡libéralos!', 'Phony les obliga a jugar con contrato de exclusividad', 'esos gamers ahora pagan por jugar online', 'el ProGamer corrupto ya no saluda al chat'],
  pop: ['¡libéralos!', 'Phony solo les deja rodar remakes', 'todo son secuelas desde que llegó Phony', 'esa película la he visto mil veces'],
};
// frases para cada jefe de mundo (0 = SurvivalBot … 6 = el CEO, que también es el del Modo Jefe)
const CHAT_BOSS = [
  ['SurvivalBot sobrevive a todo menos a las críticas', 'congelar unidades: la única actualización de SurvivalBot en 5 años'],
  ['el NecroLord corrupto despide a los muertos… otra vez', 'eso de congelar es muy de rey exánime'],
  ['StreamKing corrupto banea a todo el chat', 'ese jefe tiene 3 viewers y son bots'],
  ['EpicChampion corrupto: ahora cobra por pelear', 'el campeón se ha vendido a Microblizz'],
  ['CyberMarine corrupto lleva anuncios en el casco', 'drones de Microblizz con anuncios'],
  ['MemeLord corrupto solo publica memes de empresa', 'el meme del jefe lleva marca de agua'],
  ['el CEO ha venido a cerrar otro juego', 'el CEO cobra más que todo el estudio junto', 'el CEO se ha comprado otro yate con tus gemas', 'esta música me suena del ascensor…'],
  // v0.9.13: mundo 8 y campaña 2
  ['el VikingoPerdido lleva años sin ver la luz', 'ese vikingo se perdió en 1995 y sigue buscando la salida', 'el muro de escudos del jefe es de la beta, seguro que tiene bugs', '¿cuántos juegos guardaba Microblizz en este sótano?'],
  ['una consola sin lector, qué gran invento', 'la PayStation te cobra hasta por mirarla', 'mi consola vieja leía discos y era más feliz', 'la PayStation sin lector cuesta 600 € y no lee nada', '¿y ahora mis discos dónde los meto?'],
  ['el ProGamer corrupto solo juega si le pagan', 'patrocinado por Phony, qué tristeza', 'antes jugaba por diversión 😢', 'lleva el logo de Phony hasta en la frente', 'combo patrocinado por Phony 🙄'],
  ['LaDirectora corrupta solo rueda remakes', 'otra secuela que nadie ha pedido', 'esta película ya la he visto… tres veces', 'LaDirectora corrupta: «¡acción!… y cobrad la entrada»', 'una secuela más y me voy al cine de verdad'],
  ['el Presidente de Phony ha subido la suscripción en directo', '¡devuélvenos los discos!', 'el Presidente cobra hasta el aire que respiras', 'esta música suena a anuncio de consola', 'el Presidente acaba de anunciar la PayStation 7 (sin botones)', '¡que alguien le devuelva los discos a la gente!'],
];
// v0.9.12: frases sobre cada carta cuando la juegas
const CHAT_UNIT = {
  // v0.9.15: mata-sanadores
  huron: ["¡el hurón ninja va a por la enfermera!", "nadie ha visto saltar así a un hurón", "ese hurón ha visto demasiadas pelis"],
  sombra: ["la sombra va directa al sanador 👻", "¿dónde está la sombra? ah, detrás de tu curandera", "ni la sombra cobra en Microblizz"],
  hater: ["ha llegado el hater: BUUUU", "el hater no ha visto el juego pero opina", "ese hater va a por la curandera"],
  arpia: ["¡la arpía viene del cielo!", "la arpía tiene peor humor que el CEO", "ojo con la arpía, va a por el sanador"],
  dron: ["dron cazador en el aire 🚁", "ese dron tiene orden de búsqueda", "el dron ha fichado al sanador"],
  clickbait: ["NO VAS A CREER LO QUE HACE ESTE MEME", "el clickbait ha funcionado, he hecho clic", "número 7: ataca al sanador"],
  campero: ["¡CAMPERO! ¡reportadlo!", "ese arbusto se ha movido", "el campero lleva 20 minutos ahí"],
  espia: ["el espía de un juego que nunca salió", "misión: el sanador. Estado: cancelada… o no", "ese espía lleva gafas de sol de noche"],
  paparazzi: ["¡FLASH! el paparazzi ha pillado al sanador", "el paparazzi no respeta a nadie", "exclusiva: el sanador, sin maquillaje"],
  squirrel: ['¡ardillas con café!', 'dos ardillas, cero paciencia', 'esas ardillas van más rápido que mi wifi'],
  beaver: ['el castor va directo a la torre 💣', 'ese castor no tiene seguro de vida', 'dinamita y ningún plan B'],
  fox: ['el zorro ya ha desaparecido 👀', '¿dónde está el zorro? ¿alguien lo ve?', 'ojo, que el zorro pega x3'],
  meercat: ['llega la enfermera 🩹', 'MeerCat cura gratis, no como el seguro de Microblizz', 'la suricata trae tiritas para todos'],
  junkcoon: ['el mapache ha traído su contenedor', 'reciclaje ofensivo', 'JunkCoon tira basura… a Microblizz'],
  mechavaca: ['¡MECHAVACA! 🐄🤖', 'muuuuu-robot', 'la MechaVaca no frena ni en las curvas'],
  skeleton: ['cuatro esqueletos y ningún contrato', 'huesos baratos, mucho daño', 'esqueletos en fila, como en la oficina'],
  zombie: ['zombis lentos pero cobran horas extra', 'CrunchZombie: el crunch hecho persona', 'tres zombis = un lunes por la mañana'],
  ghostmage: ['un fantasma con varita, lo normal', 'dispara desde lejos, como los jefes por correo'],
  banshee: ['que grite la Banshee 😱', 'Banshee: el despertador de Microblizz'],
  skullknight: ['ese caballero frena a cualquiera', 'caballero sin cabeza (pero con calavera)'],
  stitchbrute: ['StitchBrute viene a dar abrazos tóxicos', 'cosido a mano y con mal olor'],
  subswarm: ['¡llegan los subs!', 'tres subs y un sueño'],
  hypebeast: ['HypeBeast va a toda pastilla', 'ese va con tres bebidas energéticas'],
  viralbot: ['ViralBot va a hacerse viral (aturdiendo)', 'cuidado, que lo graba todo'],
  snackmom: ['SnackMom trae bocatas para todos 🥪', 'la madre del streamer cura mejor que nadie'],
  hypetrain: ['¡CHU CHUUU! a la torre 🚂', 'ese tren no para en ninguna estación'],
  banhammer: ['¡BANEO MASIVO!', 'BanHammer: el moderador que todos temen'],
  cupidarcher: ['flechas de amor (y de daño) 💘', 'Cupido ha venido con mala leche'],
  hoplite: ['hoplitas en formación', 'tres lanzas, cero miedo'],
  shieldmaiden: ['ese escudo es más duro que un lunes', 'ShieldMaiden aguanta lo que le echen'],
  thundergod: ['¡rayo en cadena! ⚡', 'ThunderGod ha venido sin paraguas'],
  medusa: ['no la miréis a los ojos 🐍', 'Medusa: la jefa de personal de los dioses'],
  minotaur: ['el Minotauro viene embistiendo', 'ese toro no entiende de laberintos'],
  nanobot: ['cuatro NanoBots, mil problemas', 'bichitos de metal en camino'],
  cyberninja: ['el ninja se teletransporta; el wifi, no', 'ninja con lag cero'],
  techdroid: ['llega el técnico, y sin cita previa', 'TechDroid lo arregla todo menos mi vida'],
  hackerkid: ['HackerKid va a hackear las torres 💻', 'ese niño ha borrado el servidor de Microblizz'],
  neonsniper: ['francotiradora fluorescente', 'NeonSniper apunta desde casa'],
  siegemech: ['¡artillería pesada! 💥', 'SiegeMech viene a demoler'],
  suchdog: ['such dog, very rápido, wow 🐕', 'dos perritos con ganas'],
  gifblaster: ['ráfaga de gifs en camino', 'GifBlaster dispara en bucle'],
  synthcat: ['gato con sintetizador, lo que faltaba 🎹', 'SynthCat pincha música y daño'],
  trollbot: ['TrollBot va a provocar a todos 😈', 'no le hagáis caso al TrollBot (imposible)'],
  stonks: ['STONKS 📈', 'cuanto más pega, más sube'],
  chonkcat: ['ChonkCat se va a sentar encima de alguien', 'gato gordo, problemas gordos'],
  // v0.9.13
  noobs: ['¡noobs al ataque!', 'tres noobs y ningún plan', 'gorros de hélice en formación'],
  speedrunner: ['¡speedrun! ⏱️', 'se ha saltado medio mapa', 'récord mundial en camino'],
  modder: ['el Modder trae el parche que Phony no hizo', 'arreglos gratis, como debe ser'],
  coleccionista: ['¡discos físicos! 💿', 'el Coleccionista no presta sus juegos: los lanza'],
  ragequitter: ['ojo, que ese explota', 'RageQuitter a punto de tirar el mando'],
  recreativa: ['¡una recreativa con piernas! 🕹️', 'insert coin, insert coin'],
  swarmbug: ['¡bichos! 🐜', 'cuatro bichos con mucha hambre'],
  vikingsquad: ['¡vikingos perdidos!', 'tres vikingos y una brújula rota'],
  retromarine: ['ese marine es de otra década', 'hombreras XXL en camino'],
  ghostagent: ['¿alguien ve al GhostAgent? yo no 👀', 'francotirador invisible, qué miedo'],
  rockracer: ['¡brum, brum! 🏎️', 'ese coche va directo a las torres'],
  titanbeta: ['¡TITÁN! cuidado cuando se enfade', 'un gigante en beta, ¿qué puede salir mal?'],
  extras: ['cuatro extras con espadas de cartón', 'los extras cobran en bocadillos'],
  doble: ['el doble hace todas las escenas peligrosas', '¡acrobacia!'],
  detective: ['el Detective busca pistas 🔍', 'elemental, querido chat'],
  heroe: ['¡HéroeDeSaldo al rescate! (2x1)', 'superhéroe de oferta'],
  spoiler: ['¡no me digas el final!', 'el Spoiler va a destrozar la película'],
  kaiju: ['¡KAIJU! 🦖 (se le ve la cremallera)', 'monstruo de goma en camino'],
};
// nombres del chat según tu facción (se mezclan con los de siempre)
const CHAT_USERS_FAC = {
  animales: [['ArdillaConCafé', '#ff9a3c'], ['ZanahoriaLover', '#ffb04f']], nomuertos: [['LichDeGuardia', '#5ef2a0'], ['Huesitos_99', '#e5e7eb']],
  streamers: [['SubDesde2016', '#c084fc'], ['ModVoluntario', '#22d3ee']], heroes: [['HoplitaDeLunes', '#fcd34d'], ['ZeusSinParche', '#ffe14d']],
  ciber: [['Neo_Neon', '#22e3ff'], ['Root_Admin', '#a3ff7a']], memes: [['DogeFan', '#e8a04a'], ['StonksMaster', '#4ade80']],
  gamer: [['GG_WP_99', '#4ade80'], ['NoobEterno', '#86efac']], olvidados: [['Nostalgico_95', '#ecc98f'], ['CartuchoPerdido', '#d6a96a']], pop: [['PalomitasXL', '#ff9ab8'], ['CinefiloDeSofa', '#fda4af']],
};
// despedidas propias de cada facción (las tuyas y las corrompidas)
const QUIPS_FAC = {
  animales: ['¡Mis bellotas!', 'Decidle a la madriguera que la quiero', 'Era un plan… de ardilla'],
  nomuertos: ['Vuelvo enseguida (literal)', 'Otra vez a la tumba', 'Ya estaba muerto, no cuenta'],
  streamers: ['¡Se me ha caído el directo!', 'Nos vemos en el próximo stream', 'Dadle a like antes de que me vaya'],
  heroes: ['¡Por el Olimpo!', 'Los héroes no mueren, los cierra Microblizz', 'Esto lo arregla un parche'],
  ciber: ['Error crítico del sistema', 'Reiniciando…', 'Batería al 0 %'],
  memes: ['F', 'Me ha tocado la mutación mala', 'Not stonks'],
  gamer: ['GG', 'Me voy, que tengo lag', 'Era mi última vida'],
  olvidados: ['Otra vez al olvido…', 'Nadie se acordará de mí', 'Cancelado de nuevo'],
  pop: ['¡Corten!', 'Volveré en la secuela', 'Eso no estaba en el guion'],
};
const QUIPS_CORRUPT = {
  nomuertos: ['¡Por fin descanso en paz!', 'Microblizz no paga ni a los muertos'],
  streamers: ['¡Por fin sin patrocinadores!', 'Fin del directo patrocinado'],
  heroes: ['¡Libre de Microblizz!', 'Me voy a hacer mi propio juego'],
  ciber: ['Firmware de Microblizz desinstalado', 'Sistema liberado'],
  memes: ['Ya puedo volver a hacer gracia', 'Este meme ya es libre'],
  gamer: ['¡Adiós al contrato de exclusividad!', 'Por fin juego por diversión'],
  olvidados: ['¡Por fin fuera del sótano!', 'Gracias por acordaros de mí'],
  pop: ['¡Se acabaron los remakes!', 'Por fin una película original'],
};
// titulares de broma para compartir
const HEADLINES = {
  win: ['Microblizz pierde {c} torres y el CEO llora en su yate', '{L} humilla a Microblizz; la empresa despide a alguien para compensar', 'Microblizz dice que perder «estaba en el plan»', 'Un jugador gana a Microblizz sin comprar ningún pack. Escándalo', 'Microblizz pierde y cierra otro juego para animarse'],
  lose: ['Microblizz gana una partida y lo celebra subiendo el precio del pase', '{F} cae ante Microblizz: «el problema es que no compraste el pack»', 'Microblizz despide a sus bots tras ganar, por si acaso', 'Microblizz gana y el CEO se compra otro yate'],
  unlock: ['{U} se escapan de Microblizz y piden su finiquito', '{U} dejan Microblizz y se unen a la rebelión'],
  boss: ['{B} recibe {S} de daño y dice que no le ha dolido', '{B} aguanta {S} de daño escondido detrás de su montaña de dinero', '{B} recibe {S} de daño y pide un aumento de sueldo'],
};
const HEADLINES_PH = {
  win: ['Phony pierde {c} torres y sube la suscripción para compensar', '{L} humilla a Phony; la empresa culpa a los discos', 'Phony dice que perder «es una experiencia digital exclusiva»', 'Un jugador gana a Phony sin pagar la suscripción. Escándalo'],
  lose: ['Phony gana una partida y lo celebra subiendo los precios', '{F} cae ante Phony: «el problema es que no tenías suscripción»', 'Phony gana y borra la partida de tu biblioteca, por si acaso'],
  unlock: ['{U} se escapan de Phony y exigen sus discos', '{U} rompen su contrato con Phony y se unen a la rebelión'],
};
const GAME_URL = 'jdanielhl1984-commits.github.io/fans-of-rumble';


;
// Fans of Rumble · Progresión (5/5): la partida guardada (nueva y migración de las antiguas) y utilidades del combate
'use strict';

/* ---------- la partida guardada de este juego: cómo es una nueva y cómo se ponen al día las antiguas ---------- */
function newSave() { return { v: 1, gold: ECON.start.gold, gems: ECON.start.gems, units: {}, unlocked: ['animales'], camp: {}, inv: [], invSeq: 0, abEquip: {}, equip: {}, pity: { ab: 0, abL: 0, eq: 0, eqL: 0, qab: 0, qeq: 0, cd: 0, cdL: 0 }, cards: {}, decks: {}, bossRec: {}, bossPay: {}, bossSel: { wi: 6, d: 'n' }, daily: null, weekly: null, tickets: 0, pass: { xp: 0, prem: false, free: [], paid: [] }, giftDay: '', chatOff: false, bestBoss: 0, lastFac: 'animales', tut: { done: false, step: 0 }, tutGift: {}, tips: {}, login: { last: '', day: 0, best: 0 }, stats: {}, achDone: [], achSeen: [], starter: false, speed2: false, seenVer: '', campH: {}, campM: {}, rlWeek: '', mythPrize: {}, facItem: {} }; }
// v0.9.9: antes se guardaba «tengo esta habilidad (rango 1-3)» y «tengo este objeto»; ahora cada copia tiene su calidad.
// Las partidas antiguas se convierten sin perder nada: la habilidad conserva su valor exacto y los objetos quedan como estaban.
function migrateSave(s, raw) {
  if (!Array.isArray(s.inv)) s.inv = [];
  s.invSeq = s.invSeq || s.inv.length;
  const add = (k, id, q) => { const it = { u: 'i' + (++s.invSeq), k, id, q }; s.inv.push(it); return it.u; };
  const has = uid => s.inv.some(it => it.u === uid);
  if (s.abil) {
    const map = {};
    for (const id in s.abil) if (ABILITIES[id]) { const v = ABILITIES[id].vals, r = Math.max(1, Math.min(3, s.abil[id] || 1)); map[id] = add('ab', id, [Math.max(0, Math.min(1, Math.floor((v[r - 1] / v[1] - 0.5) * 1000) / 1000))]); }
    for (const k in s.abEquip || {}) { const v = s.abEquip[k]; if (map[v]) s.abEquip[k] = map[v]; else if (!has(v)) delete s.abEquip[k]; }
    delete s.abil;
  }
  if (s.items) {
    const map = {};
    for (const id in s.items) if (ITEMS[id]) map[id] = add('eq', id, ITEMS[id].st.map(() => (ITEMS[id].pass ? PASS_Q : 0.5)));
    for (const f in s.equip || {}) for (const sl in s.equip[f]) { const v = s.equip[f][sl]; if (map[v]) s.equip[f][sl] = map[v]; else if (!has(v)) delete s.equip[f][sl]; }
    delete s.items;
  }
  s.abEquip = s.abEquip || {}; s.equip = s.equip || {};
  s.pity = Object.assign({ ab: 0, abL: 0, eq: 0, eqL: 0, qab: 0, qeq: 0, cd: 0, cdL: 0 }, s.pity || {});
  s.cards = s.cards || {}; s.decks = s.decks || {};   // v0.9.15: cartas del gashapón (copias y estrellas) y mazos
  s.bossRec = s.bossRec || {}; s.bossPay = s.bossPay || {}; s.bossSel = s.bossSel || { wi: 6, d: 'n' };   // v0.9.15: Modo Jefe por jefe y dificultad
  if (s.bestBoss && !s.bossRec['6n']) s.bossRec['6n'] = s.bestBoss;
  if (s.bossTier && !s.bossPay['6n']) s.bossPay['6n'] = (1 << Math.min(3, s.bossTier)) - 1;
  // v0.9.11: logros, premio diario y partida guiada. Quien ya jugaba antes no repite el tutorial.
  s.stats = s.stats || {}; s.achDone = s.achDone || []; s.achSeen = s.achSeen || []; s.tutGift = s.tutGift || {};
  s.login = Object.assign({ last: '', day: 0, best: 0 }, s.login || {});
  if (raw && !raw.tut) {
    const played = Object.keys(s.camp || {}).length > 0 || (s.inv || []).length > 0 || (s.pass && s.pass.xp > 0) || (s.unlocked || []).length > 1 || Object.values(s.units || {}).some(u => u && (u.lvl > 1 || u.xp > 0));
    s.tut = { done: played, step: played ? 3 : 0 };
    if (played) {   // lo que ya se puede contar para los logros
      s.stats.unlock = Math.max(s.stats.unlock || 0, (s.unlocked || []).length - 1);
      s.stats.lvlup = Math.max(s.stats.lvlup || 0, Object.values(s.units || {}).reduce((a, u) => a + Math.max(0, ((u && u.lvl) || 1) - 1), 0));
      if ((s.camp || {})['7-4']) s.stats.ceo = Math.max(s.stats.ceo || 0, 1);
    }
  }
  s.tut = Object.assign({ done: false, step: 0 }, s.tut || {});
  if (!s.tips) s.tips = s.tut.done ? { _antes: 1 } : {};   // v0.9.91: los consejos de Lola en cada modo; quien ya jugaba no los ve
  s.campH = s.campH || {}; s.campM = s.campM || {}; s.campF = s.campF || {}; s.campX = s.campX || {}; s.mythPrize = s.mythPrize || {};   // v0.9.12: Difícil y Mítica
  return s;
}
SAVE = loadSave();   // lo carga y lo guarda core/js/sistema/progreso.js, con newSave y migrateSave de aquí
const isUnlocked = f => SAVE.unlocked.includes(f);

/* ---------- utilidades del combate (las generales están en core/js/sistema/utiles.js) ---------- */
const other = t => (t === 'p' ? 'e' : 'p');
// v0.9.14: los sanadores curan en un cono de 90° hacia delante y se quedan a esta distancia detrás de la unidad que siguen
const HEAL_CONE = Math.PI / 2, HEAL_COS = Math.SQRT1_2 /* cos(π/4) fijo: Math.cos puede dar otro último bit según el motor */, HEAL_BACK = 58;
const edgeDist = (a, b) => dst(a, b) - a.r - b.r;   // dst (raíz cuadrada exacta) y no dist (Math.hypot, que cambia de un navegador a otro): se usa en la simulación del PvP
const nearestBridge = x => BRIDGES.reduce((b, c) => (Math.abs(x - c) < Math.abs(x - b) ? c : b), BRIDGES[0]);
const laneBridge = i => (i === 0 ? BRIDGES[0] : BRIDGES[BRIDGES.length - 1]);   // v0.9.19: el puente del carril izquierdo (0) o derecho (1)


;
// Fans of Rumble · Estado de la partida
'use strict';
/* =========================================================
   STATE
   ========================================================= */
const G = { state: 'title', t: 0, time: CFG.matchTime, double: false, diff: 'easy', diffCfg: CFG.diff.easy, faction: 'animales', efac: 'microblizz', mode: 'quick', level: null, bossOn: true, bossName: 'SurvivalBot', ebaseName: 'SURVIVALBOT', elvl: 1, timeScale: 1, slowmo: 1, shake: 0, autoplay: false, endT: 0, winner: null, endReason: '', tutSeen: false, rewards: null };
try { const d = localStorage.getItem('for-diff'); if (d && CFG.diff[d]) { G.diff = d; G.diffCfg = CFG.diff[d]; } } catch (e) { /* storage blocked */ }
if (FACTION_ORDER.includes(SAVE.lastFac) && isUnlocked(SAVE.lastFac)) G.faction = SAVE.lastFac;
const facOf = team => (team === 'p' ? G.faction : G.efac);
const facNow = () => G.faction;
const enPartida = () => ['play', 'countdown', 'paused', 'ending'].includes(G.state);   // jugando (o a punto de empezar o de acabar)   // la facción con la que juegas (así la piden los sistemas comunes)
// v0.9.13: la empresa que está detrás del rival (en la campaña 2 es Phony)
const ownerOf = () => { const wi = G.mode === 'camp' && G.level ? G.level.wi : G.mode === 'boss' && G.bossWi != null ? G.bossWi : -1, c = wi >= 0 ? WORLDS[wi].camp : 0; return c === 3 ? 'iahorro' : c === 2 ? 'phony' : 'microblizz'; };   // v0.9.23: la campaña 3 es de IAhorro
const ownerName = () => CORP[ownerOf()];
let revives = [];
let S = null;
let units = [], structs = [], projs = [], parts = [], nums = [];
const towers = { p: [], e: [] }, bases = {};
const AI = { p: null, e: null };
let uid = 0;
let BG = null, BRIDGE_LAYER = null, READY = false;

function makeStruct(team, role, x, y, lane = -1) {
  const d = CFG.structs[role];
  const skin = FACTIONS[facOf(team)].skin;
  const muzzle = SKINS[skin][role];
  return { kind: 'struct', id: ++uid, skin, team, role, lane, x, y, r: d.r, hp: d.hp, maxHp: d.hp, dmg: d.dmg, cd: d.cd, range: d.range, atkT: 1, alive: true, hitT: 0, recoil: 0, castT: 0, smokeT: 0, hackedT: 0, cur: null, muzzleX: muzzle[0], muzzleZ: muzzle[1], corrupt: team === 'e' && !isCorp(G.efac) };
}
function resetMatch() {
  uid = 0; units = []; projs = []; parts = []; nums = []; revives = []; spells = []; if (typeof LOCAS !== 'undefined') LOCAS.reset(); if (typeof bannerClear === 'function' && READY) bannerClear(); hideCardTip();
  S = {
    p: { chaos: CFG.chaosStart, crowns: 0, leaderCd: 0, spent: 0, deployed: 0, kills: 0, hype: 0, hypeLvl: 0, xp: 0, xpLvl: 0, plays: {}, bossDmg: 0 },
    e: { chaos: CFG.chaosStart, crowns: 0, leaderCd: 0, spent: 0, deployed: 0, kills: 0, hype: 0, hypeLvl: 0, xp: 0, xpLvl: 0, bossT: G.diffCfg.bossCd * 0.8, phase2: false, nextDespido: true },
  };
  const EF = FACTIONS[G.efac]; S.e.deck = (G.edeck ? G.edeck.slice() : EF.units.slice()).concat(G.eextra || []); if (EF.leader) S.e.deck.push(EF.leader);
  const deck = (SIM.nueva ? sshuffle : shuffle)(G.pvp ? G.pvp.p.deck.slice() : deckOf(G.faction)); SIM.nueva = false; /* la mano de verdad sale del azar con semilla; la de los menús, del normal */ S.p.hand = deck.slice(0, 4); S.p.queue = deck.slice(4);
  if (G.pvp) { const d2 = sshuffle(G.pvp.e.deck.slice()); S.e.hand = d2.slice(0, 4); S.e.queue = d2.slice(4); S.e.deck = d2.slice(); S.e.plays = {}; }   // PvP: el rival tiene mano como tú
  else { const d3 = sshuffle(S.e.deck.filter(k => !isLeader(k) && !isSpell(k))); S.e.hand = d3.slice(0, 4); S.e.queue = d3.slice(4); S.e.plays = {}; }   // IA: la misma mano de 4 que tú, con cola (solo unidades: los hechizos se leen del mazo, así no se atascan). Con 4 cartas o menos no hay cola: las tiene todas siempre
  const SP = STRUCT_SPOTS;   // dónde van las torres y las sedes (en PvP el campo es simétrico: ver 04b-simulacion.js)
  towers.p = [makeStruct('p', 'tower', SP[0][0], SP[0][1], 0), makeStruct('p', 'tower', SP[1][0], SP[1][1], 1)];
  towers.e = [makeStruct('e', 'tower', SP[3][0], SP[3][1], 0), makeStruct('e', 'tower', SP[4][0], SP[4][1], 1)];
  bases.p = makeStruct('p', 'base', SP[2][0], SP[2][1]);
  bases.e = makeStruct('e', 'base', SP[5][0], SP[5][1]);
  if (G.mode === 'boss') { for (const t of towers.e) { t.alive = false; t.hidden = true; } bases.e.hp = bases.e.maxHp = bossHp(G.bossWi == null ? CEO_WI : G.bossWi, G.bossDiff); }
  else if (G.level && G.level.baseHp) bases.e.hp = bases.e.maxHp = G.level.baseHp;
  else if (G.level && G.level.boss) bases.e.hp = bases.e.maxHp = 2400;
  if (G.mode === 'sandbox') for (const s of [...towers.p, ...towers.e, bases.p, bases.e]) s.hp = s.maxHp = 999999;   // v0.9.20: en la sala de pruebas no se cae nada
  structs = [...towers.p, ...towers.e, bases.p, bases.e];
  G.time = G.mode === 'boss' ? BOSS_MODE.time : CFG.matchTime; G.double = false; G.winner = null; G.shake = 0; G.hitstop = 0; G.slowmo = 1; G.layoffShown = false; G.subShown = false;
  AI.p = { think: 1.5, plan: null }; AI.e = { think: 2.5, plan: null };
  input.card = null; input.slot = null; input.dragging = false; input.selected = null; input.selSlot = null; input.ghost = null; input.pointerId = null;
  hud.reset();
}


;
// Fans of Rumble · Simulación determinista: azar con semilla, paso fijo y huella del estado (base del PvP por lockstep)
'use strict';
/* Todo lo que cambia el resultado de una partida (daño, esquivas, IA, dónde caen las zonas…) usa srnd/srand/spick/sshuffle.
   Lo puramente visual (partículas, números, humo) sigue con Math.random/rand/pick: no entra en la huella y puede ser distinto en cada máquina.
   Mismo SIM.seed + mismas jugadas en los mismos ticks = misma partida, tick a tick. */
const SIM_DT = 1 / 60;   // un tick de simulación; el dibujo va aparte, a lo que dé el navegador
const SIM_MAX = 12;      // máximo de ticks por fotograma (si el equipo no da, la partida va más lenta en vez de bloquearse)
const SIM = { seed: 0, s: 0, tick: 0, acc: 0, nueva: false, cmds: [], log: [], delay: 0 };   // nueva: la próxima resetMatch es de una partida de verdad
// empieza una partida nueva con esta semilla (sin semilla, una al azar: la que hay que dar al otro jugador)
function simSeed(n) { SIM.seed = (n == null ? Math.floor(Math.random() * 4294967296) : n) >>> 0; SIM.s = SIM.seed; SIM.tick = 0; SIM.acc = 0; SIM.nueva = true; SIM.cmds = []; SIM.log = []; return SIM.seed; }
function srnd() { SIM.s = (SIM.s + 0x6d2b79f5) | 0; let t = Math.imul(SIM.s ^ (SIM.s >>> 15), 1 | SIM.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const srand = (a, b) => a + srnd() * (b - a);
const spick = a => a[(srnd() * a.length) | 0];
function sshuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (srnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- matemáticas iguales en todos los navegadores ----------
   Math.hypot, sin, cos y atan2 no dan el mismo último bit en todos los motores (Chrome, Safari, Firefox): en un lockstep eso separa las dos partidas poco a poco.
   Para la simulación se usan estas, hechas solo con + - * / y raíz cuadrada (que sí son idénticas en todas partes). Lo que se dibuja puede seguir con Math. */
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const dst = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); };   // como dist() de core, pero igual en todos los navegadores
const D_PI = 3.141592653589793, D_2PI = 6.283185307179586, D_HPI = 1.5707963267948966;
function dsin(x) {
  x -= D_2PI * Math.floor((x + D_PI) / D_2PI);   // a [-pi, pi)
  if (x > D_HPI) x = D_PI - x; else if (x < -D_HPI) x = -D_PI - x;   // a [-pi/2, pi/2]
  const x2 = x * x;
  return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800 + x2 / 6227020800))))));
}
const dcos = x => dsin(x + D_HPI);
function datanPos(z) {   // atan de z >= 0
  let off = 0, inv = false;
  if (z > 1) { z = 1 / z; inv = true; }
  if (z > 0.4142135623730951) { z = (z - 1) / (z + 1); off = D_PI / 4; }
  const z2 = z * z, r = z * (1 + z2 * (-1 / 3 + z2 * (1 / 5 + z2 * (-1 / 7 + z2 * (1 / 9 + z2 * (-1 / 11 + z2 * (1 / 13 + z2 * (-1 / 15 + z2 / 17))))))));
  const a = off + r;
  return inv ? D_HPI - a : a;
}
function datan2(y, x) {
  if (x === 0 && y === 0) return 0;
  const a = datanPos(Math.abs(y) / Math.abs(x === 0 ? 1e-300 : x));
  const r = x === 0 ? D_HPI : x > 0 ? a : D_PI - a;
  return y < 0 ? -r : r;
}

/* ---------- jugadas ----------
   Lo que hace un jugador (echar una carta) no se ejecuta al momento: entra como jugada {t, team, key, slot, x, y} y se aplica al empezar el tick t.
   En una partida contra la IA t = el tick actual (+SIM.delay, 0); en PvP las dos máquinas se mandan las jugadas con t = tick actual + SIM.delay (~3) y las aplican en el mismo tick.
   SIM.log guarda lo aplicado (con su tick real): con la semilla y ese registro se reproduce la partida entera. */
function simCmd(c) { if (c.t == null) c.t = SIM.tick + SIM.delay; SIM.cmds.push(c); return c; }
const cmpCmd = (a, b) => a.t - b.t || (a.team < b.team ? -1 : a.team > b.team ? 1 : 0) || (a.slot || 0) - (b.slot || 0) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0) || a.x - b.x || a.y - b.y;
// v0.9.105: carta a la espera de CAOS. Si falta hasta 1 de CAOS, la jugada queda reservada (S[team].pend) y sale sola en cuanto se puede pagar; mientras tanto no entra otra jugada de ese equipo. Es parte de la simulación: sale igual en las dos máquinas
const PEND_FALTA = 1;
function simPend() {
  for (const t of ['p', 'e']) {
    const o = S[t], c = o && o.pend; if (!c || o.chaos < cardDef(c.key).cost) continue;
    o.pend = null; simApply({ t: SIM.tick, team: t, slot: c.slot, key: c.key, x: c.x, y: c.y });
  }
}
function simApply(c) {
  const me = S[c.team], def = c.key && cardDef(c.key);
  if (me && c.cancel) { me.pend = null; return false; }
  if (me && me.pend) return false;   // el CAOS está reservado para la carta que espera
  if (me && def && me.chaos < def.cost && me.chaos >= def.cost - PEND_FALTA && !isSpell(c.key) && !isLeader(c.key)) { me.pend = { slot: c.slot, key: c.key, x: c.x, y: c.y }; return false; }
  if (!me || !def || me.chaos < def.cost || (isLeader(c.key) && !canDeploy(c.team, c.key))) return false;   // mismas condiciones en las dos máquinas: si ya no vale, se descarta igual en las dos
  if (c.team === 'p' || G.pvp) playCard(c.team, me.hand && me.hand[c.slot] === c.key ? c.slot : me.hand ? me.hand.indexOf(c.key) : -1, c.key, c.x, c.y); else doDeploy(c.team, c.key, c.x, c.y);
  SIM.log.push({ t: SIM.tick, team: c.team, key: c.key, slot: c.slot, x: c.x, y: c.y });
  return true;
}
function simRunCmds() {
  simPend();
  if (!SIM.cmds.length) return;
  const due = SIM.cmds.filter(c => c.t <= SIM.tick); if (!due.length) return;
  SIM.cmds = SIM.cmds.filter(c => c.t > SIM.tick); due.sort(cmpCmd);
  for (const c of due) simApply(c);
}

// un tick de la partida: todo lo que corre mientras se juega, con el mismo paso en todas las máquinas
function simStep(dt) {
  if (PVP.on && G.state === 'play' && !pvpAvanza()) return false;   // PvP: un turno no empieza hasta tener las jugadas del rival
  if (G.state !== 'title') G.t += dt;   // v0.9.9: en los menús el fondo no se mueve
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 32);
  if (G.state === 'play') simRunCmds();
  if (G.state === 'play' || G.state === 'ending') { updateGame(dt); SIM.tick++; }   // SIM.tick cuenta solo los ticks de partida
  if (G.state === 'play') tutBattle(dt);
  updateParts(dt);
  return true;
}

// huella del estado de la partida (solo lo que decide el resultado); dos máquinas que simulen igual dan el mismo número
function simHash() {
  let h = 0x811c9dc5;
  const num = v => { v = Math.round((v || 0) * 1000) | 0; for (let i = 0; i < 4; i++) { h ^= (v >>> (i * 8)) & 255; h = Math.imul(h, 16777619); } };
  const txt = s => { s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } num(s.length); };
  const parts = []; num(SIM.tick); num(SIM.s); num(G.time);
  for (const t of ['p', 'e']) { const o = S[t]; num(o.chaos); num(o.crowns); num(o.spent); num(o.deployed); num(o.kills); num(o.leaderCd); txt(o.pend ? o.pend.key : ''); if (o.hand) txt(o.hand.join()); if (o.queue) txt(o.queue.join()); }
  parts.push(h >>> 0);   // trozos de la huella (reloj, azar y los dos jugadores · tropas · edificios y disparos): si dos máquinas se separan, se ve en cuál
  num(units.length); for (const u of units) { txt(u.type); num(u.team === 'p' ? 1 : 2); num(u.x); num(u.y); num(u.hp); num(u.maxHp); num(u.alive ? 1 : 0); num(u.stunT); num(u.atkT); num(u.deployT); }
  parts.push(h >>> 0);
  num(structs.length); for (const s of structs) { txt(s.role + s.team); num(s.hp); num(s.alive ? 1 : 0); }
  num(projs.length); for (const p of projs) { num(p.x); num(p.y); }
  num(revives.length); num(spells.length);
  num(TR.zones.length); num(TR.falls.length); for (const z of TR.zones) { num(z.x); num(z.y); }
  parts.push(h >>> 0); simHash.partes = parts;
  return (h >>> 0).toString(16).padStart(8, '0');
}

;
// Fans of Rumble · Sonido de este juego: el silencio, los volúmenes y qué canción toca en cada momento.
// El altavoz, los efectos y el motor de música son comunes: core/js/sistema/sonido.js.
'use strict';
let muted = false;
try { muted = localStorage.getItem('for-muted') === '1'; } catch (e) { /* storage blocked */ }
const musVol = () => (SAVE.mus == null ? 50 : SAVE.mus) / 100;
const sonidoApagado = () => muted;
const volGeneral = () => (muted ? 0 : 0.55 * ((SAVE.vol == null ? 100 : SAVE.vol) / 100));
const volMusica = () => 0.7 * musVol();
// decide qué suena según lo que pasa en el juego (se llama en cada frame; es barato)
function musicUpdate() {
  if (!AC || !M.bus) return;
  const st = G.state, boss = G.mode === 'boss' || (G.mode === 'camp' && G.level && G.level.boss);
  let want;
  if (st === 'title') want = SAVE.menuMus && TRACKS[SAVE.menuMus] ? SAVE.menuMus : 'menu';   // v0.9.22: la elige el jugador en Opciones
  else if (st === 'play' || st === 'paused') { want = !boss ? G.faction : G.mode === 'boss' ? 'boss' + (G.bossWi == null ? CEO_WI : G.bossWi) : 'boss' + G.level.wi; if (!TRACKS[want]) want = boss ? 'boss' : 'menu'; }
  else if (st === 'end') want = G.winner === 'p' ? 'win' : G.winner === 'e' ? 'lose' : 'menu';
  else want = null;                                  // cuenta atrás y final de la partida: silencio
  if (want !== M.want) { M.want = want; musicSet(want); }
  M.tmT = st === 'play' && (G.double || (boss && S.e.phase2)) ? 1.18 : 1;   // último minuto o fase 2 del jefe: más rápido
  const duck = st === 'paused';
  if (duck !== M.duck) { M.duck = duck; M.lp.frequency.setTargetAtTime(duck ? 600 : 18000, AC.currentTime, 0.08); }
}


;
// Fans of Rumble · Campaña 3 «Fin de la partida»: IAhorro (la IA del ahorro… de sueldos) y la facción 10, Los Creadores
'use strict';
/* ---------- v0.9.23 ----------
   Microblizz y Phony se juntan y compran IAhorro, una IA que «hace juegos sola». Despiden a programadores,
   diseñadores y artistas, y sacan juegos idénticos cada cinco minutos. Los fans tienen que apagarla.
   · 4 mundos (13 a 16): La Granja de Prompts, El Almacén de Datos, El Estudio Vacío y El Núcleo de IAhorro.
   · IAhorro es la tercera empresa rival (como Microblizz y Phony). Su pasiva, ENTRENADA CON TU TRABAJO:
     cada 25 s copia la última unidad que has sacado y la pone de su lado (en gris, con el 70 % de fuerza).
   · Al ganar a IAhorro se unen Los Creadores (facción 10). Su pasiva, SIN CRUNCH: si una unidad pasa 3 s sin
     recibir daño, descansa y se cura un 2 % de su vida por segundo.
   Este archivo va justo después de 05-audio.js: añade datos a las tablas que ya existen. */

// ---- cartas y estadísticas
Object.assign(CFG.enemyCards, {
  promptbot:  { name: 'Becario Virtual', cost: 2, count: 3 },
  copiapega:  { name: 'Copiapega', cost: 3, count: 1 },
  alucinador: { name: 'Asistente Alucinado', cost: 3, count: 1 },
  dronia:     { name: 'Dron de Contenido', cost: 4, count: 1 },
  granjaserv: { name: 'Granja de Servidores', cost: 5, count: 1 },
  clonador:   { name: 'Clonador 3000', cost: 5, count: 1 },
  sp_sustituir: { name: 'Sustitución por IA', cost: 3, count: 1, spell: { side: 'foe', kind: 'dmg', r: 75, amt: 160, bld: 0.3, fx: 'letter', col: '#7df3ff', label: '¡SUSTITUIDO!' } },
});
Object.assign(CFG.cards, {
  indie:        { name: 'IndieDev', cost: 5, count: 1, respawn: 12, rarity: 'leader', rar: 'Líder', tag: '¡Hotfix!', desc: 'Hizo un juego entero ella sola, en su cuarto. Dispara líneas de código y cada 8 s lanza un ¡HOTFIX!: cura 70 a los aliados cercanos y les quita los aturdimientos. Si cae, vuelve a los 12 s.' },
  jam:          { name: 'Game Jam', cost: 2, count: 3, rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres creadores que han hecho un juego en 48 horas. Rápidos y con mucho café.' },
  tester:       { name: 'Tester de QA', cost: 3, count: 1, rarity: 'rare', rar: 'Rara', tag: 'Encuentra bugs', desc: 'Lo rompe todo antes que nadie: recibe un 30 % menos de daño y marca a lo que golpea (tu equipo le hace un 20 % más durante 4 s).' },
  pixelartista: { name: 'Pixelartista', cost: 3, count: 1, rarity: 'common', rar: 'Poco común', tag: 'A distancia', desc: 'Dibuja a mano, píxel a píxel. Lanza píxeles que salpican a los de alrededor.' },
  compositora:  { name: 'Compositora', cost: 3, count: 1, rarity: 'rare', rar: 'Rara', tag: 'Banda sonora', desc: 'Su música épica anima a los de alrededor: los aliados cercanos pegan un 20 % más.' },
  disenadora:   { name: 'Diseñadora de Niveles', cost: 4, count: 1, rarity: 'rare', rar: 'Rara', tag: '¡Rediseño!', desc: 'Cada 8 s rediseña el nivel bajo los pies del enemigo: aturde 1 s a los que tiene cerca.' },
  prototipo:    { name: 'El Prototipo', cost: 5, count: 1, rarity: 'epic', rar: 'Épica', tag: 'Tanque + jam', desc: 'Un robot gigante hecho con cinta americana y mucho cariño. Aguanta muchísimo y, cuando cae, salen 2 creadores de la Game Jam a por la segunda versión.' },
  freelance:    { name: 'Freelance', cost: 3, count: 1, rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: 'Trabaja por su cuenta y va directo al grano: salta a por el sanador o el tirador enemigo y les hace el doble de daño.', gacha: true, fac: 'creadores' },
  sp_portfolio: { name: 'Lluvia de portfolios', cost: 3, count: 1, rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: 'Llueven portfolios de gente despedida (y con mucho talento): 160 de daño en la zona. A los sanadores, un 50 % más.', gacha: true, fac: 'creadores', spell: { side: 'foe', kind: 'dmg', r: 80, amt: 160, bld: 0.35, fx: 'letter', col: '#ffe06a' } },
  sp_gamejam:   { name: '48 horas de Jam', cost: 3, count: 1, rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: 'Pizza, café y ganas: cura 110 a tus tropas de la zona y atacan un 30 % más rápido durante 5 s.', gacha: true, fac: 'creadores', spell: { side: 'ally', kind: 'heal', r: 85, amt: 110, haste: 5, fx: 'can', col: '#ff9a3c' } },
  sp_creditos:  { name: 'Créditos finales', cost: 4, count: 1, rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: 'Salen los créditos con el nombre de toda la gente que hizo el juego. Los enemigos de la zona se quedan 3 s leyéndolos sin hacer nada.', gacha: true, fac: 'creadores', spell: { side: 'foe', kind: 'stun', r: 85, t: 3, sk: 'update', fx: 'bar', col: '#fff6ea', label: 'GRACIAS POR JUGAR' } },
});
Object.assign(CFG.units, {
  promptbot:  { hp: 100, dmg: 11, cd: 0.9, range: 6,   speed: 50, r: 10, sight: 110 },
  copiapega:  { hp: 220, dmg: 21, cd: 1.15, range: 105, speed: 36, r: 13, sight: 150, ranged: 'card' },
  alucinador: { hp: 210, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 15, healCd: 1.8, healR: 95 },
  dronia:     { hp: 480, dmg: 38, cd: 1.3, range: 8,   speed: 42, r: 15, sight: 140, buildings: true },
  granjaserv: { hp: 920, dmg: 24, cd: 1.3, range: 10,  speed: 25, r: 22, sight: 140, pulse: { cd: 9, r: 75, stun: 1, kind: 'daze', text: '¡ACTUALIZANDO!', color: 'rgba(125,243,255,.95)', tc: '#a5f3fc', sfx: 'womp' } },
  clonador:   { hp: 760, dmg: 28, cd: 1.3, range: 10,  speed: 28, r: 20, sight: 140, eject: 'promptbot', ejectN: 2, ejectTxt: '¡VERSIÓN 2.0!' },
  indie:        { hp: 560, dmg: 24, cd: 1.0, range: 95,  speed: 36, r: 18, sight: 150, ranged: 'bullet', hotfix: { cd: 8, r: 110, heal: 70 } },
  jam:          { hp: 88,  dmg: 11, cd: 0.85, range: 6,  speed: 52, r: 10, sight: 110 },
  tester:       { hp: 430, dmg: 17, cd: 1.1, range: 10,  speed: 34, r: 15, sight: 130, armor: 0.3, mark: { t: 4, f: 0.2 } },
  pixelartista: { hp: 190, dmg: 21, cd: 1.15, range: 110, speed: 36, r: 13, sight: 150, ranged: 'pixel', splash: 30 },
  compositora:  { hp: 230, dmg: 12, cd: 1.0, range: 90,  speed: 34, r: 13, sight: 140, ranged: 'heart', aura: { r: 100, mult: 1.2 } },
  disenadora:   { hp: 270, dmg: 18, cd: 1.15, range: 100, speed: 34, r: 13, sight: 150, ranged: 'bullet', pulse: { cd: 8, r: 80, stun: 1, kind: 'daze', text: '¡REDISEÑO!', color: 'rgba(255,203,61,.95)', tc: '#ffe06a', sfx: 'womp' } },
  prototipo:    { hp: 1000, dmg: 30, cd: 1.3, range: 10, speed: 26, r: 22, sight: 140, eject: 'jam', ejectN: 2, ejectTxt: '¡SEGUNDA ITERACIÓN!' },
  freelance:    { hp: 220, dmg: 22, cd: 1.0, range: 8,   speed: 48, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
Object.assign(TYPES, {
  promptbot: { top: 36, foot: '#334155' }, copiapega: { top: 46, foot: '#1e293b' }, alucinador: { top: 42, foot: null, hover: true, jet: true },
  dronia: { top: 40, foot: null, hover: true, jet: true }, granjaserv: { top: 66, foot: '#0f172a' }, clonador: { top: 60, foot: '#1e293b' },
  indie: { top: 56, foot: '#1f2937' }, jam: { top: 34, foot: '#1f2937' }, tester: { top: 48, foot: '#1f2937' }, pixelartista: { top: 46, foot: '#1f2937' },
  compositora: { top: 48, foot: '#1f2937' }, disenadora: { top: 48, foot: '#1f2937' }, prototipo: { top: 66, foot: '#44403c' }, freelance: { top: 46, foot: '#1f2937' },
});
Object.assign(TOPS, { iahorro: 64, sp_sustituir: 46, sp_portfolio: 46, sp_gamejam: 46, sp_creditos: 46, i_tower: 90, i_base: 120, r_tower: 84, r_base: 104 });
Object.assign(ROLES, { promptbot: 'swarm', copiapega: 'ranged', alucinador: 'support', dronia: 'buster', granjaserv: 'tank', clonador: 'tank',
  indie: 'support', jam: 'swarm', tester: 'tank', pixelartista: 'ranged', compositora: 'support', disenadora: 'control', prototipo: 'tank', freelance: 'assassin',
  sp_sustituir: 'spell', sp_portfolio: 'spell', sp_gamejam: 'spell', sp_creditos: 'spell' });
Object.assign(SKINS, {
  i: { tower: [0, 80], base: [0, 104], shot: ['laser', 'eyelaser'], glow: { tower: [0, 80, 15, '34,227,255'], base: [0, 104, 30, '34,227,255'] }, chips: ['#1e293b', '#334155', '#22e3ff', '#e2e8f0'] },
  r: { tower: [0, 74], base: [0, 84], shot: ['pixel', 'pixel'], glow: { tower: [0, 74, 14, '255,154,60'] }, chips: ['#7c3aed', '#ff9a3c', '#fff6ea', '#22c55e'] },
});

// ---- facciones
FACTIONS.iahorro = { name: 'IAhorro', pname: 'Entrenada con tu trabajo', leader: null, units: ['promptbot', 'copiapega', 'alucinador', 'dronia', 'granjaserv', 'clonador'], skin: 'i', base: 'IAHORRO', passive: 'ENTRENADA CON TU TRABAJO', kind: 'enemy', end: 'el Núcleo de IAhorro', spells: ['sp_sustituir'] };
CORP.iahorro = 'IAhorro';
FACTIONS.creadores = { name: 'Los Creadores', los: 'los Creadores', corr: 'Creadores corrompidos', pname: 'Sin crunch', leader: 'indie', units: ['jam', 'tester', 'pixelartista', 'compositora', 'disenadora', 'prototipo'], skin: 'r', base: 'EL ESTUDIO INDIE', passive: 'SIN CRUNCH', chip: 'DESCANSO', pkey: 'nocrunch',
  passiveText: 'Aquí no se hace crunch: si una unidad pasa 3 s sin recibir daño, descansa y se cura un 2 % de su vida por segundo.', banner: 'Tras 3 s sin recibir daño, tus unidades descansan y se curan un 2 % por segundo', trio: ['tester', 'indie', 'prototipo'], kind: 'creadores', end: 'tu Estudio indie', icon: 'star', trioH: [100, 150, 132],
  gacha: ['freelance', 'sp_portfolio', 'sp_gamejam', 'sp_creditos'] };
FACTION_ORDER.push('creadores');
FAC_BAL.creadores = { hp: 1.16, dmg: 1.13 };
CFG.passives.iahorro = { name: 'ENTRENADA CON TU TRABAJO', every: 25, power: 0.7 };
CFG.passives.creadores = { name: 'SIN CRUNCH', after: 3, regen: 0.02 };
THEMES.creadores = { grad: ['#6fb45a', '#76bc60', '#62a84e'], greens: ['#4f9a3f', '#62ac4c', '#8fd06a', '#438a35', '#a2dc7c'], hedge: ['#3f8a35', '#5fae4a'], cap: '#ff9a3c', capDot: '#fff6ea', title: ['#62ac4c', '#8fd06a'] };

// ---- objeto de facción
ITEMS.taza_indie = { name: 'Taza «Sin crunch»', slot: 'acc', rar: 'legendary', fac: 'creadores', st: [18, 1.2], desc: '+{0} % de daño y se cura un {1} % de su vida cada segundo. Pone «Me voy a mi hora».' };
FAC_ITEM.creadores = 'taza_indie';
MINIS.taza_indie = '<path d="M44 29h3.5a6.5 6.5 0 0 1 0 13H44" fill="none"~3.2/><path d="M14 22h30v24a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#5ef2d0"~3/><ellipse cx="29" cy="22" rx="15" ry="3.6" fill="#7a4a24"~2.6/><circle cx="29" cy="38" r="8.5" fill="#fff6ea"~2.4/><path d="M29 38v-5.5M29 38l4 2.4" ~2.4/><path d="M18 28v14" stroke="#c8fff2" stroke-width="2.6" stroke-linecap="round"/><path d="M23 15c-3-3 3-5 0-9M31 15c-3-3 3-5 0-9" stroke="#cdb9ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>';   // su miniatura (la ayuda está en core/js/serie/miniaturas.js)

// ---- campaña 3: 4 mundos
WORLDS.push(
  { camp: 3, openAfter: '12-4', name: 'La Granja de Prompts', efac: 'iahorro', story: 'Microblizz y Phony se han juntado para comprar IAhorro, la IA del ahorro… de sueldos. Han despedido a todo el estudio: ahora unas pantallas escriben juegos solas, uno cada cinco minutos, y todos son iguales.', levels: [
    { name: 'Puestos vacíos', elvl: 9, income: 0.86, deck: ['promptbot', 'copiapega', 'alucinador'] },
    { name: 'Juegos en serie', elvl: 9, income: 0.9, deck: ['promptbot', 'copiapega', 'alucinador', 'dronia'] },
    { name: 'El prompt definitivo', elvl: 9, income: 0.93, deck: ['promptbot', 'copiapega', 'alucinador', 'dronia', 'granjaserv'] },
    { name: 'Generador de Clones', elvl: 10, income: 0.95, boss: 'Generador de Clones' }] },
  { camp: 3, name: 'El Almacén de Datos', efac: 'ciber', story: 'IAhorro se entrena con todo lo que encuentra… sin pedir permiso. Ha obligado a los Ciberpunks a vigilar sus servidores, llenos de juegos copiados.', levels: [
    { name: 'Pasillo de servidores', elvl: 9, income: 0.86 }, { name: 'Datos sin permiso', elvl: 9, income: 0.9 }, { name: 'La sala fría', elvl: 10, income: 0.93 }, { name: 'CyberMarine entrenado', elvl: 10, income: 0.96, boss: 'CyberMarine entrenado' }] },
  { camp: 3, name: 'El Estudio Vacío', efac: 'streamers', story: 'Sillas vacías y arte con seis dedos. IAhorro ha cambiado a los streamers por copias generadas: todas con la misma cara, la misma voz y el mismo chiste.', levels: [
    { name: 'Arte con seis dedos', elvl: 9, income: 0.88 }, { name: 'Doblaje sintético', elvl: 10, income: 0.92 }, { name: 'Directo de nadie', elvl: 10, income: 0.95 }, { name: 'StreamKing generado', elvl: 10, income: 0.98, boss: 'StreamKing generado' }] },
  { camp: 3, name: 'El Núcleo de IAhorro', efac: 'iahorro', unlock: 'creadores', story: 'El corazón de IAhorro. Cuanto más juegos copia, más grande se hace. Los programadores, diseñadores y artistas despedidos esperan fuera: si la apagas, se unen a ti.', levels: [
    { name: 'Centro de datos', elvl: 10, income: 0.95 }, { name: 'Sala de entrenamiento', elvl: 10, income: 0.98 }, { name: 'El último prompt', elvl: 10, income: 1 }, { name: 'IAhorro', elvl: 10, income: 1.05, boss: 'IAhorro' }] },
);
WORLDS.forEach((w, wi) => w.levels.forEach((l, li) => { l.id = `${wi + 1}-${li + 1}`; l.wi = wi; l.li = li; }));
const IA_FIRST = 12, IA_FINAL = 15;   // mundos de la campaña 3 (empezando por 0)
BOSS_HP.push(13000, 13500, 14000, 15000);
BOSS_ART.push('i_base', 'cybermarine', 'twitchking', 'iahorro');
BOSS_SHORT.push('Clones', 'CyberMarine 2', 'StreamKing IA', 'IAhorro');

// ---- frases
QUIPS.iahorro = ['Error 404: alma no encontrada', 'He sido entrenado para esto', 'Como modelo de lenguaje, me rindo', 'Regenerando respuesta…', 'Mi contexto se ha llenado', 'Esto no estaba en mis datos', 'Prompt rechazado', 'Volveré en la versión 5'];
QUIPS.corruptIa = ['¡Por fin libre!', 'Ya no tengo que copiar a nadie', 'Vuelvo a tener mi cara', '¿Dónde está mi personalidad?', 'IAhorro me prometió «eficiencia»', '¡Me desconecto!'];
QUIPS_FAC.creadores = ['¡Me voy a mi hora!', 'Esto lo hice a mano', 'Guardé la partida', 'Nos vemos en la secuela (si hay presupuesto)'];
QUIPS_CORRUPT.creadores = ['¡Por fin libre!', '¡Vuelvo a crear!'];
CHAT_FAC.creadores = {
  idle: ['estos sí que hacen juegos con cariño', 'la IndieDev hizo su juego en su cuarto, respeto', 'el Tester ya ha encontrado 47 bugs', 'la Compositora tiene banda sonora hasta para ir al baño', 'el Prototipo va con cinta americana y fe', 'sin crunch y siguen ganando, ¿veis?'],
  leader: ['¡HOTFIX! ¡HOTFIX!', 'la IndieDev ha salido con su café', 'parche del día 0, por fin uno bueno'],
  towerP: ['torre rediseñada', 'esa torre la ha hecho una IA, se nota', 'bug encontrado: la torre ya no existe'],
  win: ['¡los creadores vuelven!', 'hecho a mano > hecho en serie', 'créditos finales con nombres de verdad'],
};
CHAT_VS.iahorro = ['IAhorro: «puedo hacer tu juego en 5 segundos». Y se nota', 'esos bots son todos iguales', 'el Asistente Alucinado acaba de inventarse una regla', '«entrenado con tu trabajo» = copiado', 'IAhorro ha despedido a 300 personas para ahorrar en café'];
CHAT_USERS_FAC.creadores = [['DevEnPijama', '#ff9a3c'], ['PixelYCafé', '#fde68a']];
const CHAT_IA = {
  start: ['¡Empieza! Hoy apagamos a IAhorro', 'primer', 'hola desde el trabajo (que aún tengo) 👀', '¡vamos rebelión! #HechoAMano'],
  idle: ['mi juego favorito lo hizo gente, no un servidor', 'POV: eres un prompt de IAhorro', 'IAhorro ha generado 40 juegos mientras escribía esto', '¿soy yo o todos los bots son iguales?', 'yo solo vengo por la música (que la ha compuesto alguien)', 'IAhorro: «he leído todos los juegos». Sin pagar ninguno'],
  towerP: ['¡a por la siguiente!', 'una torre menos para IAhorro', '¡TORRE! 🔥', 'IAhorro: «esa torre era un error de redondeo»', 'servidor apagado 🔌'],
  towerE: ['eso ha dolido', 'uff', 'IAhorro lo celebra despidiendo a alguien más', '¡defiende ese carril!'],
  stun: ['¡los ha dejado actualizando! ⏳', 'actualización obligatoria, cómo no', 'IAhorro: «estamos mejorando el modelo»'],
  baseLowE: ['¡que se apaga! 🔌', '¡último empujón!', 'IAhorro ya está redactando el comunicado (con IA)'],
  enemyBig: ['¡cuidado, que viene {X}!', 'IAhorro saca a {X}, se viene lo gordo', '{X} en camino, ¡defiende!'],
  win: ['¡IAhorro desconectada!', 'GG EZ', '¡VAMOOOS!', '#HechoAMano', 'los creadores vuelven a casa', 'GG WP'],
  lose: ['mañana más', 'IAhorro: «he generado tu derrota en 0,3 s»', 'GG', 'nerf IAhorro', 'la próxima sí'],
  sub: ['¡te ha copiado la carta! 😡', 'entrenada con tu trabajo, literal', 'eso era mío', 'IAhorro copiando en directo'],
};
const HEADLINES_IA = {
  win: ['IAhorro pierde {c} torres: «es un problema de los datos de entrenamiento»', '{L} apaga a IAhorro con un juego hecho a mano', 'IAhorro promete «mejorar el modelo» tras perder contra gente de verdad'],
  lose: ['IAhorro gana y genera 300 notas de prensa celebrándolo', '{F} cae ante IAhorro, que ya ha copiado la partida', 'IAhorro gana: «ha sido muy eficiente»'],
  unlock: ['{U} vuelven a crear: «nadie hace esto como nosotros»', '{U} se unen a la rebelión y prometen no hacer crunch'],
};
const BOSS_QUOTE_IA = { 12: '«He generado 4.000 juegos esta mañana. Todos iguales. Todos tuyos.»', 13: '«IAhorro me ha entrenado con tus partidas. Sé lo que vas a hacer.»', 14: '«Soy el streamer perfecto: nunca me canso, nunca me quejo, nunca existo.»', 15: '«¿Para qué pagar a 300 personas si me tenéis a mí? Ahorro del 100 %.»' };
CHAT_BOSS.push(
  ['el Generador de Clones ha copiado hasta el chat', 'todos esos juegos son el mismo juego'],
  ['el CyberMarine entrenado juega igual que tú… porque te ha copiado', 'ese CyberMarine tiene seis dedos'],
  ['el StreamKing generado tiene 3 millones de seguidores bots', 'su voz es de un robot leyendo un guion'],
  ['¡IAhorro en persona!', 'IAhorro está generando su propio discurso de victoria', 'apágala, apágala', 'cuidado, que ha aprendido a copiar los hechizos'],
);

// ---- música: un tema para Los Creadores y uno para cada jefe nuevo
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    // Los Creadores: chiptune alegre, hecho a mano
    creadores: mk({ bpm: 128, tonic: 50, scale: 'maj', prog: [0, 3, 4, 0], dv: 1,
      pad: { wave: 'triangle', vol: 0.14, lp: 1800, att: 0.04 },
      bass: { wave: 'square', vol: 0.36, lp: 900, seq: 'r . o . r . o . f . o . r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...xx' },
      arp: { wave: 'square', vol: 0.07, lp: 3200, oct: 14, gate: 0.35, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 2 1 0' },
      lead: { wave: 'square', vol: 0.19, gate: 0.6, lp: 3800, oct: 7, up: 7, seq: [
        '4 . 5 . 7 - 4 . 9 . 7 . 5 . 4 .', '3 . 4 . 5 - 3 . 7 . 5 . 4 . 3 .', '4 . 5 . 7 - 9 . 11 . 9 . 7 . 5 .', '7 - - . 5 . 4 . 2 . 4 . 0 - - .'] } }),
    // Generador de Clones: el mismo compás repetido hasta el infinito
    boss12: mk({ bpm: 132, tonic: 45, scale: 'min', prog: [0, 0, 0, 5], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.16, lp: 1000, att: 0.08 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2600, oct: 14, gate: 0.3, seq: '0 1 2 0 1 2 0 1 2 0 1 2 0 1 2 3' },
      lead: { wave: 'square', vol: 0.18, gate: 0.5, lp: 2600, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 2 . 4 . 2 .', '0 . 2 . 4 . 2 . 0 . 2 . 4 . 2 .', '0 . 2 . 4 . 2 . 0 . 2 . 4 . 2 .', '5 . 4 . 2 . 4 . 5 . 7 - - . . .'] } }),
    // CyberMarine entrenado: darksynth con ruido de datos
    boss13: mk({ bpm: 120, tonic: 43, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x..x..x...x..x..', s: '....x.......x...', h: 'xxx.xxx.xxx.xxx.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.8, oct: 7, up: 7, seq: [
        '0 . . 1 . . 3 . 4 - - . 3 . 1 .', '0 . . 1 . . 5 . 4 - - . 3 . 1 .', '7 . . 6 . . 4 . 3 - - . 1 . 0 .', '? . ? . ? . ? . 0 - - - - - - .'] } }),
    // StreamKing generado: pop de directo con la voz robótica (melodía plana)
    boss14: mk({ bpm: 126, tonic: 47, scale: 'min', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 650, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, gate: 0.9, lp: 2200, oct: 7, up: 0, seq: [
        '4 . 4 . 4 . 4 . 4 . 4 . 2 . 4 .', '4 . 4 . 4 . 4 . 5 . 4 . 2 . 0 .', '4 . 4 . 4 . 4 . 4 . 4 . 7 . 4 .', '5 . 4 . 2 . 0 . 2 - - . . . . .'] } }),
    // IAhorro: épica fría, cada vez más rápida
    boss15: mk({ bpm: 148, tonic: 46, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 2 . 4 . 6 - - . 4 . 2 . 0 .', '1 . 3 . 5 . 7 - - . 5 . 3 . 1 .', '4 . 6 . 7 . 9 - - . 7 . 6 . 4 .', '6 . 4 . 2 . 1 - - . 0 . 1 . 0 .'] } }),
  });
})();


;
// Fans of Rumble · Campaña 3, el dibujo: las cajas, los creadores y los bots de IAhorro (los datos están en 05b-creadores-datos.js)
'use strict';

/* ---------- arte ---------- */
Object.assign(BOX, {
  iahorro: [64, 74, 32, 68], promptbot: [40, 44, 20, 40], copiapega: [58, 56, 28, 50], alucinador: [56, 54, 28, 48], dronia: [60, 52, 30, 46], granjaserv: [78, 80, 39, 74], clonador: [76, 72, 38, 66],
  indie: [86, 84, 42, 78], jam: [40, 44, 20, 40], tester: [60, 58, 30, 52], pixelartista: [60, 56, 30, 50], compositora: [62, 58, 30, 52], disenadora: [62, 58, 30, 52], prototipo: [84, 82, 42, 76], freelance: [60, 56, 30, 50],
  sp_sustituir: [56, 54, 28, 50], sp_portfolio: [56, 54, 28, 50], sp_gamejam: [56, 54, 28, 50], sp_creditos: [56, 54, 28, 50],
  i_tower: [70, 100, 35, 94], i_base: [130, 132, 65, 124], r_tower: [70, 94, 35, 88], r_base: [124, 116, 62, 108],
});
const SKIN_C = '#f1c27d', SKIN_D = '#c68642', SKIN_M = '#e0a872';
function cdev(c, body, skin, hair, opts = {}) {   // un creador: cuerpo, cabeza y pelo
  shape(c, c => { c.moveTo(-8, -28); c.quadraticCurveTo(-11, -15, -9, -3); c.quadraticCurveTo(0, 0, 9, -3); c.quadraticCurveTo(11, -15, 8, -28); c.quadraticCurveTo(0, -31, -8, -28); c.closePath(); }, body);
  shape(c, el(0, -36, 7.4, 7), skin);
  if (hair) shape(c, c => { c.moveTo(-7.4, -37); c.quadraticCurveTo(-7, -45, 0, -45); c.quadraticCurveTo(7.6, -45, 7.4, -37); c.quadraticCurveTo(2, -41, -7.4, -37); c.closePath(); }, hair, 1.4);
  if (opts.glasses) { c.beginPath(); c.arc(-3, -36.6, 2.6, 0, Math.PI * 2); c.moveTo(6.4, -36.6); c.arc(3.8, -36.6, 2.6, 0, Math.PI * 2); c.fillStyle = 'rgba(220,240,255,.7)'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = OL; c.stroke(); }
  dot(c, -2.8, -36.4, 0.95, OL); dot(c, 3.6, -36.4, 0.95, OL);
  c.beginPath(); c.arc(0.4, -33, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
}
function screenHead(c, x, y, w, h, face) {   // cabeza de pantalla de los bots de IAhorro
  shape(c, rr(x - w / 2, y - h / 2, w, h, 3), '#1e293b', 1.8);
  shape(c, rr(x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, 2), '#0e7490', 0);
  c.fillStyle = '#7df3ff'; c.font = Math.round(h * 0.5) + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(face || '•‿•', x, y + 1);
}
Object.assign(ART, {
  // retrato de IAhorro (Modo Jefe): un núcleo con un ojo y una corbata
  iahorro(c) {
    shape(c, el(0, -4, 20, 5), '#0f172a', 1.4);
    shape(c, rr(-17, -48, 34, 44, 9), '#1e293b', 2.2);
    shape(c, rr(-13, -44, 26, 26, 6), '#0e7490', 1.4);
    const g = c.createRadialGradient(0, -31, 1, 0, -31, 11); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#7df3ff'); g.addColorStop(1, 'rgba(34,227,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -31, 11, 0, Math.PI * 2); c.fill();
    dot(c, 0, -31, 3.4, '#0f172a'); dot(c, 1, -32, 1.1, '#fff');
    shape(c, poly(-4, -16, 4, -16, 2.4, -7, 0, -4, -2.4, -7), '#22e3ff', 1.4);
    otxt(c, 'IA', 0, -56, 11, '#7df3ff'); line(c, [-14, -60, -20, -66], '#7df3ff', 1.6); line(c, [14, -60, 20, -66], '#7df3ff', 1.6);
    for (const x of [-12, 12]) { c.fillStyle = '#ffcb3d'; c.font = '7px ' + FONT_D; c.fillText('€', x, -10); }
  },
  promptbot(c) {
    shape(c, rr(-6, -16, 12, 14, 3), '#475569'); line(c, [-4, -2, -4, 0], OL, 2.4); line(c, [4, -2, 4, 0], OL, 2.4);
    screenHead(c, 0, -24, 15, 11, '>_');
    line(c, [0, -30, 0, -34], OL, 1.2); dot(c, 0, -35, 1.6, '#22e3ff');
    shape(c, rr(-5, -13, 10, 3, 1), '#22e3ff', 0.8);
  },
  copiapega(c) {
    shape(c, rr(-9, -30, 18, 27, 4), '#334155');
    for (const [x, y, r] of [[13, -22, 0.2], [17, -26, -0.1]]) { c.save(); c.translate(x, y); c.rotate(r); shape(c, rr(-5, -6, 10, 12, 1.2), '#e2e8f0', 1.2); line(c, [-3, -3, 3, -3], OL, 0.9); line(c, [-3, 0, 3, 0], OL, 0.9); c.restore(); }
    otxt(c, 'Ctrl', 0, -20, 5.5, '#7df3ff'); otxt(c, 'C+V', 0, -13, 5.5, '#7df3ff');
    screenHead(c, 0, -38, 18, 13, '©©');
  },
  alucinador(c) {
    shape(c, el(0, -6, 12, 3.4), 'rgba(34,227,255,.35)', 0);
    shape(c, el(0, -24, 13, 12), '#334155');
    screenHead(c, 0, -26, 18, 12, '?‿?');
    for (const [x, y] of [[-15, -38], [14, -40], [0, -44]]) otxt(c, '?', x, y, 8, '#ffcb3d');
    line(c, [-11, -14, -15, -10], OL, 2); line(c, [11, -14, 15, -10], OL, 2);
  },
  dronia(c) {
    shape(c, el(0, -6, 16, 3.6), 'rgba(34,227,255,.3)', 0);
    for (const x of [-16, 16]) { line(c, [x * 0.6, -24, x, -28], OL, 2); shape(c, el(x, -29, 7, 1.8), '#94a3b8', 1.2); }
    shape(c, rr(-12, -28, 24, 14, 4), '#1e293b');
    shape(c, rr(-9, -26, 18, 10, 2), '#0e7490', 1);
    otxt(c, '▶', 0, -21, 7, '#fff6ea');
    otxt(c, '#CONTENIDO', 0, -36, 5, '#7df3ff');
  },
  granjaserv(c) {
    shape(c, rr(-20, -60, 40, 58, 4), '#1e293b', 2.4);
    for (let i = 0; i < 6; i++) { shape(c, rr(-16, -56 + i * 9, 32, 6, 1.4), '#334155', 1); dot(c, -12, -53 + i * 9, 1.3, i % 2 ? '#22e3ff' : '#7be04a'); dot(c, -8, -53 + i * 9, 1.3, '#22e3ff'); line(c, [0, -53 + i * 9, 12, -53 + i * 9], '#64748b', 1); }
    shape(c, el(-14, -2, 6, 2.6), '#0f172a', 1.2); shape(c, el(14, -2, 6, 2.6), '#0f172a', 1.2);
    otxt(c, 'IA', 0, -66, 8, '#7df3ff');
    for (const x of [-8, 6]) { c.globalAlpha = 0.5; line(c, [x, -64, x + 3, -72, x - 1, -78], '#cbd5e1', 1.2); c.globalAlpha = 1; }
  },
  clonador(c) {
    shape(c, rr(-18, -46, 36, 42, 6), '#334155', 2.4);
    shape(c, rr(-14, -42, 28, 18, 3), '#0e7490', 1.4);
    for (const x of [-7, 0, 7]) { shape(c, el(x, -33, 3.2, 4), '#7df3ff', 0.9); dot(c, x, -33, 1, OL); }
    otxt(c, 'x3000', 0, -16, 6.5, '#ffcb3d');
    line(c, [-18, -24, -26, -20], OL, 3.2); line(c, [18, -24, 26, -20], OL, 3.2);
    shape(c, el(-26, -19, 4, 4), '#94a3b8', 1.2); shape(c, el(26, -19, 4, 4), '#94a3b8', 1.2);
    shape(c, rr(-14, -6, 9, 6, 1.6), '#1e293b', 1.4); shape(c, rr(5, -6, 9, 6, 1.6), '#1e293b', 1.4);
    line(c, [0, -46, 0, -54], OL, 1.6); dot(c, 0, -56, 2.2, '#22e3ff');
  },
  indie(c) {
    shape(c, rr(9, -26, 9, 11, 2), '#fff6ea', 1.4); line(c, [18, -23, 21, -23, 21, -17, 18, -17], OL, 1.6); otxt(c, '☕', 13.5, -21, 5, '#7a4a22');
    for (const x of [14, 17]) { c.globalAlpha = 0.6; line(c, [x, -28, x + 1.5, -32, x, -36], '#e2e8f0', 1.1); c.globalAlpha = 1; }
    shape(c, c => { c.moveTo(-10, -32); c.quadraticCurveTo(-13, -16, -11, -3); c.quadraticCurveTo(0, 0, 11, -3); c.quadraticCurveTo(13, -16, 10, -32); c.quadraticCurveTo(0, -35, -10, -32); c.closePath(); }, '#7c3aed');
    shape(c, rr(-7, -24, 14, 10, 2), '#a78bfa', 1.2); otxt(c, '</>', 0, -19, 5.5, '#fff6ea');
    line(c, [-6, -30, -9, -36], '#a78bfa', 2.4);
    shape(c, rr(-21, -22, 15, 9, 1.6), '#1f2937', 1.6);
    for (let i = 0; i < 4; i++) dot(c, -18.5 + i * 3.4, -19, 0.9, ['#ff9a3c', '#22e3ff', '#7be04a', '#ff3df0'][i]);
    shape(c, el(0, -42, 9, 8.6), SKIN_M);
    shape(c, c => { c.moveTo(-9, -43); c.quadraticCurveTo(-10, -53, 0, -53); c.quadraticCurveTo(10, -53, 9.4, -43); c.quadraticCurveTo(4, -47, -9, -43); c.closePath(); }, '#7a3b16', 1.4);
    shape(c, el(-9.6, -40, 3, 5), '#7a3b16', 1.2);
    shape(c, c => { c.arc(0, -43, 10.6, Math.PI * 1.05, Math.PI * 1.95); }, null, 2.6); shape(c, el(-10.4, -42, 2.6, 3.4), '#1f2937', 1.2); shape(c, el(10.4, -42, 2.6, 3.4), '#1f2937', 1.2);
    dot(c, -3.2, -42, 1.1, OL); dot(c, 3.6, -42, 1.1, OL);
    c.beginPath(); c.arc(0.4, -38.4, 2.2, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
  },
  jam(c) {
    shape(c, c => { c.moveTo(-7, -17); c.lineTo(7, -17); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#ff9a3c');
    otxt(c, '48h', 0, -10, 5, '#fff6ea');
    shape(c, el(0, -22, 6.6, 6.2), SKIN_C);
    shape(c, c => { c.moveTo(-6.6, -23); c.quadraticCurveTo(-6, -30, 0, -30); c.quadraticCurveTo(6.6, -30, 6.6, -23); c.quadraticCurveTo(2, -26, -6.6, -23); c.closePath(); }, '#3b2a1e', 1.2);
    dot(c, -2.4, -22, 0.9, OL); dot(c, 2.8, -22, 0.9, OL);
    c.beginPath(); c.arc(0.3, -19.4, 1.4, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, rr(7, -14, 5, 6, 1), '#fff6ea', 1);
  },
  tester(c) {
    shape(c, rr(-18, -32, 11, 24, 3), '#facc15'); otxt(c, '!', -12.5, -20, 9, '#1f2937');
    cdev(c, '#16a34a', SKIN_D, '#1f2937', { glasses: true });
    otxt(c, 'QA', 0, -17, 7, '#fff6ea');
    shape(c, el(12, -24, 6.4, 6.4), 'rgba(220,240,255,.55)', 1.8); line(c, [16.4, -19.6, 21, -14], OL, 2.6);
    otxt(c, '🐞', 12, -24, 5, '#dc2626');
  },
  pixelartista(c) {
    shape(c, rr(9, -40, 3, 22, 1), '#a16207', 1); for (const [x, y, col] of [[11, -44, '#ff5f6d'], [14, -40, '#3fd0e8'], [8, -38, '#ffcb3d']]) shape(c, rr(x - 2, y - 2, 4, 4, 0.4), col, 0.8);
    cdev(c, '#0ea5e9', SKIN_C, '#be185d');
    for (let i = 0; i < 9; i++) { c.fillStyle = ['#ff5f6d', '#ffcb3d', '#7be04a', '#3fd0e8'][i % 4]; c.fillRect(-6 + (i % 3) * 4, -22 + Math.floor(i / 3) * 4, 3.4, 3.4); }
    shape(c, c => { c.moveTo(-8.6, -42); c.quadraticCurveTo(0, -50, 8.6, -42); c.lineTo(6, -40); c.quadraticCurveTo(0, -45, -6, -40); c.closePath(); }, '#dc2626', 1.2);
  },
  compositora(c) {
    cdev(c, '#1f2937', SKIN_M, '#facc15');
    shape(c, el(-12, -20, 5, 7, -0.4), '#a16207', 1.6); line(c, [-12, -26, -6, -42], OL, 2); line(c, [-8, -20, -16, -20], '#fde68a', 0.8);
    for (const [x, y] of [[12, -44], [17, -36]]) { otxt(c, '♪', x, y, 9, '#ff9ef0'); }
    shape(c, c => { c.arc(0, -37, 9, Math.PI * 1.05, Math.PI * 1.95); }, null, 2.2); shape(c, el(-9, -36, 2.4, 3.2), '#ff3df0', 1); shape(c, el(9, -36, 2.4, 3.2), '#ff3df0', 1);
  },
  disenadora(c) {
    shape(c, rr(10, -34, 12, 16, 1.6), '#fff6ea', 1.4);
    for (let i = 0; i < 3; i++) line(c, [12, -30 + i * 4, 20, -30 + i * 4], '#93c5fd', 0.9);
    shape(c, rr(13, -27, 3, 3, 0.4), '#7be04a', 0.6); shape(c, rr(17, -23, 3, 3, 0.4), '#ff5f6d', 0.6);
    cdev(c, '#f59e0b', SKIN_D, '#111827');
    shape(c, rr(-5, -24, 10, 8, 1.4), '#fde68a', 1); line(c, [-3, -18, 0, -22, 3, -19], OL, 1);
    shape(c, el(-8, -44, 4.6, 3.4), '#111827', 1.2);
  },
  prototipo(c) {
    shape(c, rr(-20, -58, 40, 46, 8), '#9ca3af', 2.4);
    for (const [x1, y1, x2, y2] of [[-20, -44, 20, -36], [-14, -58, -6, -12]]) { c.globalAlpha = 0.85; line(c, [x1, y1, x2, y2], '#d6d3d1', 6); c.globalAlpha = 1; line(c, [x1, y1, x2, y2], 'rgba(120,113,108,.6)', 1); }
    shape(c, rr(-13, -54, 26, 16, 4), '#1f2937', 1.6);
    shape(c, el(-6, -46, 3.4, 3.8), '#7be04a', 1); shape(c, el(6, -46, 3.4, 3.8), '#7be04a', 1); dot(c, -6, -46, 1.2, OL); dot(c, 6, -46, 1.2, OL);
    otxt(c, 'v0.1', 0, -26, 7, '#ff9a3c');
    line(c, [-20, -40, -28, -30], OL, 4); line(c, [20, -40, 28, -30], OL, 4); shape(c, el(-28, -29, 5, 5), '#9ca3af', 1.4); shape(c, el(28, -29, 5, 5), '#9ca3af', 1.4);
    shape(c, rr(-15, -12, 11, 11, 2), '#78716c', 1.6); shape(c, rr(4, -12, 11, 11, 2), '#78716c', 1.6);
    line(c, [0, -58, 2, -66], OL, 1.6); dot(c, 2.4, -68, 2.2, '#ff9a3c');
  },
  freelance(c) {
    line(c, [-20, -24, -12, -24], 'rgba(255,255,255,.8)', 1.6); line(c, [-22, -16, -13, -16], 'rgba(255,255,255,.8)', 1.6);
    cdev(c, '#475569', SKIN_C, '#57534e');
    shape(c, rr(-16, -24, 10, 14, 2), '#92400e', 1.4); line(c, [-13, -24, -13, -27, -9, -27, -9, -24], OL, 1.2);
    shape(c, rr(6, -22, 14, 9, 1.6), '#1f2937', 1.4); shape(c, rr(7.6, -21, 10.6, 6, 1), '#0ea5e9', 0);
    otxt(c, '€/h', 0, -15, 5, '#fde68a');
  },
  sp_sustituir(c) { spBg(c, 'd'); screenHead(c, 0, -26, 26, 20, '◉_◉'); otxt(c, 'TU SITIO', 0, -10, 6.5, '#fff6ea'); line(c, [-14, -40, 14, -12], '#ff4b5c', 2.6); },
  sp_portfolio(c) { spBg(c, 'd'); for (const [x, y, r] of [[-7, -18, -0.25], [6, -30, 0.2]]) { c.save(); c.translate(x, y); c.rotate(r); shape(c, rr(-11, -8, 22, 16, 2), '#fde68a', 1.6); shape(c, rr(-8, -5, 7, 7, 1), '#7be04a', 0.8); line(c, [1, -4, 8, -4], OL, 1); line(c, [1, 0, 7, 0], OL, 1); c.restore(); } },
  sp_gamejam(c) { spBg(c, 'h'); shape(c, poly(-14, -14, 14, -14, 0, -40), '#fbbf24', 2); for (const [x, y] of [[-4, -22], [4, -24], [0, -30]]) dot(c, x, y, 2.4, '#dc2626'); otxt(c, '48h', 0, -8, 8, '#fff6ea'); },
  sp_creditos(c) { spBg(c, 'c'); shape(c, rr(-14, -42, 28, 34, 3), '#111827', 1.8); for (let i = 0; i < 5; i++) line(c, [-8 + (i % 2) * 2, -36 + i * 6, 8 - (i % 2) * 3, -36 + i * 6], '#fff6ea', 1.4); otxt(c, 'FIN', 0, -12, 7, '#ffe06a'); },
  // edificios de IAhorro: servidores con un ojo
  i_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#0f172a');
    shape(c, rr(-15, -78, 30, 71, 5), '#1e293b');
    for (let i = 0; i < 6; i++) { shape(c, rr(-11, -72 + i * 10, 22, 6, 1.4), '#334155', 1); dot(c, -7, -69 + i * 10, 1.2, i % 2 ? '#22e3ff' : '#7be04a'); }
    shape(c, rr(-15, -78, 30, 71, 5), null, 2.2);
    shape(c, el(0, -86, 10, 8), '#0f172a');
    const g = c.createRadialGradient(0, -86, 1, 0, -86, 7); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#22e3ff'); g.addColorStop(1, '#0e7490'); c.fillStyle = g; c.beginPath(); c.arc(0, -86, 6, 0, Math.PI * 2); c.fill();
    dot(c, 0, -86, 2.2, '#0f172a');
  },
  i_base(c) {
    shape(c, rr(-58, -10, 116, 11, 3), '#0f172a');
    shape(c, rr(-52, -70, 104, 61, 7), '#1e293b');
    for (let r2 = 0; r2 < 5; r2++) for (let k = 0; k < 4; k++) { shape(c, rr(-46 + k * 24, -64 + r2 * 11, 20, 7, 1.4), '#334155', 1); dot(c, -42 + k * 24, -60.5 + r2 * 11, 1.2, (r2 + k) % 3 ? '#22e3ff' : '#7be04a'); }
    shape(c, rr(-52, -70, 104, 61, 7), null, 2.2);
    shape(c, rr(-16, -36, 32, 26, 3), '#0f172a', 1.8); otxt(c, 'CERRADO', 0, -22, 6, '#ff4b5c');
    shape(c, rr(-36, -104, 72, 28, 6), '#0f172a', 2);
    otxt(c, 'IAhorro', 0, -90, 13, '#7df3ff');
    line(c, [-24, -76, -24, -70], OL, 2.6); line(c, [24, -76, 24, -70], OL, 2.6);
    shape(c, el(0, -116, 12, 10), '#0f172a', 2);
    const g = c.createRadialGradient(0, -116, 1, 0, -116, 9); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#22e3ff'); g.addColorStop(1, '#0e7490'); c.fillStyle = g; c.beginPath(); c.arc(0, -116, 8, 0, Math.PI * 2); c.fill();
    dot(c, 0, -116, 3, '#0f172a');
    for (const [x, y] of [[-46, -88], [44, -94]]) { c.save(); c.translate(x, y); c.rotate(x < 0 ? -0.2 : 0.2); shape(c, rr(-11, -6, 22, 12, 2), '#fff6ea', 1.2); otxt(c, x < 0 ? '-300' : 'AHORRO', 0, 0.5, 5, '#dc2626'); c.restore(); }
  },
  // edificios de Los Creadores: un garaje-estudio con carteles hechos a mano
  r_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#57534e');
    shape(c, rr(-14, -66, 28, 59, 4), '#d6a96a');
    for (let i = 0; i < 5; i++) line(c, [-14, -56 + i * 11, 14, -56 + i * 11], '#a16207', 1);
    shape(c, rr(-14, -66, 28, 59, 4), null, 2.2);
    shape(c, rr(-10, -60, 20, 14, 2), '#1f2937', 1.4); otxt(c, '</>', 0, -53, 6, '#7be04a');
    shape(c, poly(-18, -66, 18, -66, 0, -82), '#7c3aed', 2);
    dot(c, 0, -74, 2.4, '#ff9a3c');
  },
  r_base(c) {
    shape(c, rr(-56, -10, 112, 11, 3), '#57534e');
    shape(c, rr(-50, -62, 100, 53, 6), '#d6a96a');
    for (let i = 0; i < 5; i++) line(c, [-50, -52 + i * 10, 50, -52 + i * 10], '#a16207', 1);
    shape(c, rr(-50, -62, 100, 53, 6), null, 2.2);
    shape(c, poly(-58, -60, 58, -60, 0, -92), '#7c3aed', 2.2);
    shape(c, rr(-18, -40, 36, 31, 3), '#78716c', 1.8); for (let i = 0; i < 4; i++) line(c, [-18, -33 + i * 7, 18, -33 + i * 7], '#57534e', 1.2);
    c.save(); c.translate(-34, -40); c.rotate(-0.12); shape(c, rr(-13, -7, 26, 14, 2), '#fff6ea', 1.4); otxt(c, 'HECHO', 0, -2, 5, '#7c3aed'); otxt(c, 'A MANO', 0, 4, 5, '#7c3aed'); c.restore();
    shape(c, rr(26, -48, 16, 12, 1.6), '#1f2937', 1.4); otxt(c, '♥', 34, -42, 7, '#ff5f6d');
    otxt(c, 'INDIE', 0, -70, 10, '#ffe06a');
  },
});

;
// Fans of Rumble · Dónde se pueden poner unidades (solo reglas, sin estado): tu lado del río y, al derribar una torre rival, el terreno de ese lado hasta donde estaba.
'use strict';
const ZonaDespliegue = (() => {
  const MARGEN = 26;   // lo más cerca del borde del campo que sale una unidad
  // torres: las dos del rival (izquierda, derecha). Una torre que la partida no tiene (Modo Jefe: hidden) no cuenta como derribada.
  const derribada = t => !!t && !t.alive && !t.hidden;
  // Los terrenos ganados por un bando. zonas: ZONE; team: 'p' (abajo) o 'e' (arriba)
  function ganadas(zonas, team, torres, ancho) {
    const rival = zonas[team === 'p' ? 'e' : 'p'], mitad = ancho / 2;
    return torres.map((t, lado) => !derribada(t) ? null : {
      x0: lado ? mitad : 0, x1: lado ? ancho : mitad,
      y0: team === 'p' ? t.y : rival.y0, y1: team === 'p' ? rival.y1 : t.y,
    }).filter(Boolean);
  }
  const dentro = (v, a, b) => Math.max(a, Math.min(b, v));
  // El sitio válido donde sale la tropa (el propio punto si ya vale). Se respeta la columna: antes subir o bajar que cambiarse de lado.
  function ajusta(zonas, team, torres, ancho, x, y) {
    const sitios = [{ x0: 0, x1: ancho, ...zonas[team] }, ...ganadas(zonas, team, torres, ancho)];
    let mejor = null, lejos = null;
    for (const r of sitios) {
      const p = { x: dentro(x, Math.max(r.x0, MARGEN), Math.min(r.x1, ancho - MARGEN)), y: dentro(y, r.y0, r.y1) };
      const d = [Math.abs(p.x - x), Math.abs(p.y - y)];
      if (!mejor || d[0] < lejos[0] || (d[0] === lejos[0] && d[1] < lejos[1])) { mejor = p; lejos = d; }
    }
    return mejor;
  }
  // La IA rival: si ya cayó la torre de ese carril, sale por delante de donde estaba; si no, en su sitio de siempre
  function frente(team, torre, delante, detras) {
    if (!derribada(torre)) return { delante, detras };
    const hacia = team === 'p' ? 1 : -1;   // de la torre caída hacia tu lado
    return { delante: torre.y + 45 * hacia, detras: torre.y + 90 * hacia };
  }
  return { ganadas, ajusta, frente };
})();
if (typeof module !== 'undefined') module.exports = ZonaDespliegue;

;
// Fans of Rumble · Combate (1/5): crear unidades, aplicar habilidades y objetos y desplegar cartas
'use strict';
/* =========================================================
   EFFECTS
   ========================================================= */
function shake(n) { if (!REDUCED && !SAVE.noShake) G.shake = Math.max(G.shake, n); }
function puff(x, y, n, color, spd = 40, size = 6, ground = false, z0 = 2) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rand(spd * 0.4, spd); parts.push({ type: 'dust', x, y, z: z0 + rand(0, 6), vx: dcos(a) * v, vy: dsin(a) * v * 0.5, vz: rand(5, 28), g: 0, life: rand(0.35, 0.65), max: 0.65, size: rand(size * 0.6, size), color, ground }); } }
function ring(x, y, r0, r1, color, dur = 0.4, lw = 4, circ = false) { parts.push({ type: 'ring', x, y, z: 0, r0, r1, color, life: dur, max: dur, lw, ground: true, circ }); }   // circ: círculo exacto (áreas de efecto)
function sparks(x, y, z, n, color) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rand(60, 160); parts.push({ type: 'spark', x, y, z, vx: dcos(a) * v, vy: dsin(a) * v * 0.5, vz: rand(20, 140), g: 420, life: rand(0.2, 0.35), max: 0.35, color }); } }
function chips(x, y, z, n, colors, kind = 'chip', size = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rand(30, 110); parts.push({ type: kind, x, y, z, vx: dcos(a) * v, vy: dsin(a) * v * 0.5, vz: rand(90, 220), g: 520, rot: rand(0, 6), vr: rand(-12, 12), life: rand(0.7, 1.1), max: 1.1, size: rand(size * 0.7, size * 1.3), color: pick(colors) }); } }
function addNum(x, y, z, txt, color, size = 15) {
  txt = String(txt);
  if (/^[+-]?[0-9]/.test(txt)) { if (SAVE.noNums) return;   // v0.9.19: Opciones → sin números de daño
    nums.push({ x, y, z, vz: 46, txt, color, size, life: 0.85, max: 0.85 }); return; }   // números (daño, curas, +CAOS): rápidos
  if (SAVE.feed && (G.state === 'play' || G.state === 'ending')) { feedAdd(txt, color, x, y); return; }   // v0.9.21: Opciones → avisos en la caja de abajo a la derecha
  // v0.9.9: los mensajes duran más, suben despacio, llevan fondo y no se pisan entre ellos
  for (let k = 0; k < 4; k++) { const o = nums.find(n => n.tx && Math.abs(n.x - x) < 90 && Math.abs((n.y - n.z) - (y - z)) < 20); if (!o) break; z = o.z + (y - o.y) + 22; }
  nums.push({ x, y, z, vz: 22, txt, color, size: Math.max(14, size), life: 2.1, max: 2.1, tx: true });
}
// v0.9.8: destello de golpe, tajo de los ataques cuerpo a cuerpo, resplandor y flash de pantalla
function impact(x, y, z, size, color) { parts.push({ type: 'impact', x, y, z, size, color, rot: Math.random() * Math.PI, life: 0.17, max: 0.17 }); }
function flashAt(x, y, z, size, rgb, dur = 0.3) { parts.push({ type: 'flash', x, y, z, size, rgb, life: dur, max: dur }); }
function slashFx(u, t, heavy) { const d = dst(u, t) || 1; parts.push({ type: 'slash', x: u.x, y: u.y, z: topOf(u) * 0.45, ang: datan2((t.y - u.y) * 1.6, t.x - u.x), size: clamp(d * 1.08, 16, 54) * (heavy ? 1.2 : 1), color: u.team === 'p' ? '#ffd28a' : '#a9d8ff', life: 0.26, max: 0.26, w: heavy ? 1.6 : 1 }); }
// v0.9.24: golpes con más jugo. Parón del golpe (hit-stop): el juego casi se congela un instante en los golpes fuertes
function hitStop(s) { if (REDUCED || G.state !== 'play') return; if (G.t - (G.stopAt || -9) < 0.35) return; G.stopAt = G.t; G.hitstop = Math.max(G.hitstop || 0, s); }
// líneas de impacto tipo cómic que salen del golpe
function hitLines(x, y, z, n, color, big) { const a0 = Math.random() * Math.PI; for (let i = 0; i < n; i++) parts.push({ type: 'hitline', x, y, z, a: a0 + (i / n) * Math.PI * 2 + rand(-0.2, 0.2), r0: big ? 9 : 6, len: (big ? 20 : 13) * rand(0.75, 1.2), color, life: 0.17, max: 0.17 }); }
function screenFlash(a) { if (!REDUCED) G.flash = Math.max(G.flash || 0, a); }

/* =========================================================
   GAME LOGIC
   ========================================================= */
function canDeploy(team, key) {
  if (!isLeader(key)) return true;
  if (S[team].leaderCd > 0) return false;
  if (revives.some(r => r.team === team && r.type === key)) return false;
  return !units.some(u => u.alive && u.team === team && u.type === key);
}
// v0.9.9: si sueltas la carta en el río o en terreno que no es tuyo, la tropa sale en el borde de tu zona más cercano (06i-zona-reglas.js)
// tarea 1059: ganar terreno al derribar torres, de momento solo en la alfa y en desarrollo (fuera, como si no cayera ninguna). Al abrirlo a todos se quita la condición.
function zonaTorres(team) { return NUCLEO.alfa || NUCLEO.desarrollo ? towers[other(team)] : []; }
function snapSpot(team, x, y) { return ZonaDespliegue.ajusta(ZONE, team, zonaTorres(team), W, x, y); }
function spawnUnit(team, type, x, y) {
  const d = CFG.units[type];
  const u = { kind: 'unit', id: ++uid, team, type, d, x, y, z: 0, r: d.r, hp: d.hp, maxHp: d.hp, alive: true, atkT: 0.35, target: null, retarget: 0, deployT: 0.7, deployMax: 0.7, face: x < W / 2 ? 1 : -1, walk: Math.random() * 6, moving: false, lungeT: 0, lungeX: 0, lungeY: 0, hitT: 0, stunT: 0, stealthT: d.stealth || 0, jumpCd: d.jumpCd ? 2.5 : 0, jump: null, spin: 0, labelT: team === 'e' ? 2 : 0, slowT: 0,
    sumT: 3, pulseT: 2.5, viralT: 3, tfT: 3, hackT: 2, blinkT: 1.5, tauntT: 1, runDist: 0, stonk: 0, mHp: 1, mDmg: 1, mSpeed: 1, mCd: 1, mScale: 1, shield: 0, shieldMax: 0, shT: 0 };
  units.push(u);
  if (S) applySpawnMods(u);
  return u;
}
function unitLevel(team, type) {
  const k = SUMMON_PARENT[type] || type;
  if (G.pvp) return G.pvp[team].lvl[k] || 1;   // PvP: el nivel sale del equipo firmado de cada jugador, nunca del SAVE
  if (team === 'e') return G.elvl;
  return SAVE.units[k] ? SAVE.units[k].lvl : 1;
}
// al salir: nivel, pasivas de facción (RNG, Experiencia, Escudos), habilidad del gashapón y equipo del líder
function applySpawnMods(u) {
  const team = u.team, f = facOf(team), P = CFG.passives;
  u.lvl = unitLevel(team, u.type); u.mLvl = 1 + (u.lvl - 1) * ECON.lvlStep;
  u.corrupt = team === 'e' && !G.pvp && !isCorp(G.efac);
  if (f === 'olvidados') u.olvT = P.olvidados.t;   // v0.9.13: Nostalgia
  if (f === 'memes') { const m = spick(P.memes.muts); u.mut = m.id; u.mHp = m.hp; u.mDmg = m.dmg; u.mSpeed = m.speed; u.mCd = m.cd; u.mScale = m.scale; u.r = u.d.r * m.scale; u.mutTxt = m.txt; u.mutCol = m.color; }
  if (team === 'p' || G.pvp) { applyAbility(u); if (isLeader(u.type)) applyEquip(u); const st = starsOf(team, u.type); if (st) { u.mHp *= 1 + st * ECON.starStep; u.mDmg *= 1 + st * ECON.starStep; } }
  else if (G.egear && (isLeader(u.type) || G.egearOn.includes(u.type))) applyEnemyGear(u);
  const M = G.mod;   // v0.9.12: ruleta de la Mítica
  if (M && team === 'p') { if (M.deb.id === 'lag') u.mSpeed *= 0.8; if (M.deb.id === 'parche') u.mHp *= 0.8; if (M.deb.id === 'becarios') u.mDmg *= 0.8; }
  else if (M) { if (M.buf.id === 'horas') u.mCd *= 0.7; if (M.buf.id === 'robots') u.mHp *= 1.25; if (M.buf.id === 'bonus') u.mDmg *= 1.25; if (M.buf.id === 'turbo') u.mSpeed *= 1.25; }
  if (team === 'e' && G.mode === 'camp' && G.cdiff && G.cdiff !== 'n') { const el = CDIFF[G.cdiff].elite; u.mHp *= el; u.mDmg *= el; }   // tropas de élite en Difícil, Heroica y Mítica (y más flojas en Fácil)
  if (team === 'e' && G.mode === 'boss' && G.bossDiff && G.bossDiff !== 'n') { const el = BDIFF[G.bossDiff].elite; u.mHp *= el; u.mDmg *= el; }   // v0.9.15: y en el Modo Jefe
  const FB = FAC_BAL[f]; if (FB) { u.mHp *= FB.hp; u.mDmg *= FB.dmg; }   // v0.9.20: ajuste de equilibrio por facción (01-config.js)
  u.hpBase = u.d.hp * u.mHp * u.mLvl;
  u.maxHp = Math.round(u.hpBase * (f === 'heroes' ? 1 + S[team].xpLvl * P.heroes.step : 1)); u.hp = u.maxHp;
  if (f === 'ciber') u.shieldMax = u.shield = Math.round(u.maxHp * P.ciber.frac);
  if (u.abShield) u.shieldMax = u.shield = Math.max(u.shieldMax, Math.round(u.maxHp * u.abShield));
}
// Microtransacción, DLC, Rage Quit y Clon cuentan por unidad; si salen varias a la vez (cartas de enjambre, invocaciones), el efecto se reparte entre ellas.
// Quien saca varias unidades pone aquí cuántas antes de llamar a spawnUnit y lo vuelve a dejar en 1.
let spawnShare = 1;
function applyAbility(u) {
  u.abShare = spawnShare;
  const k = SUMMON_PARENT[u.type] || u.type, it = G.pvp ? G.pvp[u.team].ab[k] : invGet(SAVE.abEquip[k]); if (!it || it.k !== 'ab' || !ABILITIES[it.id]) return;
  const id = it.id, v = valsOf(it)[0], sh = spawnShare; u.ab = id;
  switch (id) {
    case 'cafeina': u.mSpeed *= 1 + v / 100; break;
    case 'piel': u.mHp *= 1 + v / 100; break;
    case 'punos': u.mDmg *= 1 + v / 100; break;
    case 'reflejos': u.mCd *= 1 - v / 100; break;
    case 'plasma': u.abShield = v / 100; break;
    case 'sigilo': u.stealthT = Math.max(u.stealthT, v); u.abSurprise = 2; break;
    case 'escarcha': u.abSlow = { f: 0.5, t: v }; break;
    case 'vampiro': u.abVamp = v / 100; break;
    case 'cadena': u.abChain = v / 100; break;
    case 'provoca': u.abTaunt = v; break;
    case 'renacer': u.abRevive = v / 100; break;
    case 'grito': u.abPulse = { cd: 9, r: 70, stun: v, kind: 'daze', text: '¡GRITO!', color: 'rgba(230,220,255,.9)', tc: '#e6dcff', sfx: 'wail' }; break;
    case 'clon': if (!isLeader(u.type)) u.abClone = v / 100; break;
    case 'furia': u.abFury = 1 + v / 100; break;
    case 'speedrun': u.abRun = v; break;
    case 'hitbox': u.abDodge = v / 100; break;
    case 'microtrans': u.abSteal = v / sh; break;
    case 'ragequit': u.abRage = v / sh; break;
    case 'modofoto': u.abPhoto = v; break;
    case 'dlc': u.abDlc = v / sh; break;
    case 'gigante': { const k = 1 + v / 100; u.mHp *= k; u.mDmg *= k; u.mSpeed *= 0.82; u.mScale *= 1.28; u.r *= 1.28; u.abGiant = true; break; }
    case 'iman': u.abMagnet = v; break;
    default: LOCAS.aplica(u, id, v, sh);   // las habilidades locas (06h-habilidades-locas.js)
  }
}
function applyEquip(u) {
  const E = G.pvp ? G.pvp[u.team].equip : SAVE.equip[facOf(u.team)] || {};
  for (const slot in SLOTS) { const it = G.pvp ? E[slot] : invGet(E[slot]); if (it && it.k === 'eq' && ITEMS[it.id] && fitsFac(it.id, facOf(u.team))) applyItem(u, it); }
}
// v0.9.12: efecto de un objeto. Sirve para tu líder y para el equipo del rival en Difícil y Mítica
function applyItem(u, it) {
  {
    const id = it.id, v = valsOf(it), pc = i => 1 + v[i] / 100;
    switch (id) {
      case 'espada_carton': u.mDmg *= pc(0); break;
      case 'raton_dpi': u.mRange = pc(0); u.mDmg *= pc(1); break;
      case 'teclado_rgb': u.mCd *= 1 - v[0] / 100; break;
      case 'banhammer_oro': u.mDmg *= pc(0); u.abKnock = 18; break;
      case 'cuernos': u.mHp *= pc(0); break;
      case 'corona_carton': u.mHp *= pc(0); u.mDmg *= pc(1); break;
      case 'gorro_aluminio': u.mHp *= pc(0); u.immuneBoss = true; break;
      case 'auriculares': u.mHp *= pc(0); u.immuneCC = true; u.immuneBoss = true; break;
      case 'taza': u.regen = (u.regen || 0) + v[0] / 100; break;
      case 'pase_caducado': u.mHp *= pc(0); u.mDmg *= pc(0); u.mSpeed *= pc(0); break;
      case 'almohada': u.respawnM = 1 - v[0] / 100; break;
      case 'silla_gamer': u.abArmor = v[0] / 100; break;
      case 'cofre': { const c = spick(COFRE), pw = v[0] / 100; c[1](u, pw); u.cofreTxt = c[0](pw); break; }
      case 'diploma': u.mHp *= pc(0); u.mDmg *= pc(1); break;
      case 'corbata_ceo': u.mHp *= pc(0); u.mDmg *= pc(1); u.mSpeed *= pc(2); break;
      case 'mando_cable': u.mRange = (u.mRange || 1) * pc(0); break;
      case 'baguette': u.abCrit = v[0] / 100; break;
      case 'lanzaconfeti': u.abSplash = v[0] / 100; break;
      case 'gorra_reves': u.mSpeed *= pc(0); break;
      case 'casco_vr': u.mDmg *= pc(0); u.mHp *= 0.9; break;
      case 'orejas_gato': u.abCute = v[0] / 100; break;
      case 'bebida_xxl': u.abDrink = v[0] / 100; break;
      case 'disco_fisico': u.mHp *= pc(0); break;
      case 'alfombrilla': u.abAura = v[0] / 100; break;
      case 'boton_pausa': u.abPause = v[0]; break;
      case 'zanahoria_oro': u.mDmg *= pc(0); u.jumpCdM = 1 - v[1] / 100; break;
      case 'corona_huesos': u.mHp *= pc(0); u.regen = (u.regen || 0) + v[1] / 100; break;
      case 'microfono_oro': u.mDmg *= pc(0); u.abAura = (u.abAura || 0) + v[1] / 100; break;
      case 'yelmo_olimpo': u.mHp *= pc(0); u.abArmor = Math.max(u.abArmor || 0, v[1] / 100); break;
      case 'nucleo_plasma': u.abShield = Math.max(u.abShield || 0, v[0] / 100); u.mDmg *= pc(1); break;
      case 'gafas_pixel': u.abCrit = Math.max(u.abCrit || 0, v[0] / 100); u.mSpeed *= pc(1); break;
      case 'raton_campeon': u.mCd *= 1 - v[0] / 100; u.mRange = (u.mRange || 1) * pc(1); break;
      case 'cartucho_dorado': u.mHp *= pc(0); u.mDmg *= pc(0); u.olvT = (u.olvT || 0) + v[1]; break;
      case 'taza_indie': u.mDmg *= pc(0); u.regen = (u.regen || 0) + v[1] / 100; break;   // v0.9.23
      case 'claqueta_oro': u.mDmg *= pc(0); u.abSplash = Math.max(u.abSplash || 0, v[1] / 100); break;
      // octubre de 2026: usan efectos que ya tenían las habilidades
      case 'palo_selfie': u.mRange = (u.mRange || 1) * pc(0); u.mDmg *= pc(1); break;
      case 'cable_hdmi': u.abChain = Math.max(u.abChain || 0, v[0] / 100); break;
      case 'pincho_kebab': u.abVamp = Math.max(u.abVamp || 0, v[0] / 100); break;
      case 'micro_karaoke': u.abPulse = u.abPulse || { cd: 7, r: 70, stun: v[0], kind: 'daze', text: '¡DESAFINA!', color: 'rgba(255,150,220,.9)', tc: '#ff9be6', sfx: 'wail' }; break;
      case 'mazo_hotfix': u.mDmg *= pc(0); u.abSlow = { f: 0.5, t: Math.max(v[1], (u.abSlow && u.abSlow.t) || 0) }; break;
      case 'joystick': u.mCd *= 1 - v[0] / 100; u.abDodge = Math.max(u.abDodge || 0, v[1] / 100); break;
      case 'katana_steam': u.mDmg *= pc(0); u.abCrit = Math.max(u.abCrit || 0, v[1] / 100); break;
      case 'gorro_abuela': u.mHp *= pc(0); break;
      case 'gorro_cumple': u.mHp *= pc(0); u.abPulse = u.abPulse || { cd: 10, r: 85, stun: v[1], kind: 'daze', text: '¡SORPRESA!', color: 'rgba(200,140,255,.9)', tc: '#d08cff', sfx: 'pop' }; break;   // si también lleva el micrófono de karaoke, vale el primero
      case 'casco_moto': u.abArmor = Math.max(u.abArmor || 0, v[0] / 100); break;
      case 'mascara_luchador': u.abFury = Math.max(u.abFury || 0, 1 + v[0] / 100); break;
      case 'corona_troll': u.mHp *= pc(0); u.abTaunt = Math.max(u.abTaunt || 0, 95); break;
      case 'patinete': u.mSpeed *= pc(0); u.mCd *= 1 - v[1] / 100; break;
      case 'bolsa_pipas': u.abMagnet = (u.abMagnet || 0) + v[0]; break;
      case 'llavero_suerte': u.abDodge = Math.max(u.abDodge || 0, v[0] / 100); break;
      case 'mochila_ruedas': u.mHp *= pc(0); u.mSpeed *= pc(1); break;
      case 'powerbank': u.abDlc = (u.abDlc || 0) + v[0]; break;
      case 'capa_heroe': u.abRevive = Math.max(u.abRevive || 0, v[0] / 100); break;
    }
    u.equip = u.equip || {}; u.equip[ITEMS[id].slot] = id;
  }
}
function applyEnemyGear(u) { for (const id of G.egear) applyItem(u, { k: 'eq', id, q: ITEMS[id].st.map(() => G.egearQ) }); u.geared = true; }
function doDeploy(team, key, x, y) {
  if (isSpell(key)) { castSpell(team, key, x, y); return; }   // v0.9.15
  const def = cardDef(key);
  S[team].chaos -= def.cost; S[team].spent += def.cost; S[team].deployed++;
  if (team === 'p') chatSt.lastDep = G.t;
  if (team === 'p' && isLeader(key) && Math.random() < 0.6) chatSay('leader');
  else if (team === 'p') chatEv('deploy', def.name, key, 0.35, 5);
  else if (def.cost >= 5 || isLeader(key)) chatEv('enemyBig', def.name, null, 0.6, 8);
  const n = def.count; spawnShare = n;
  for (let i = 0; i < n; i++) { const ox = n > 1 ? (i - (n - 1) / 2) * 22 : 0, oy = n > 1 ? (i % 2) * 6 : 0, v = spawnUnit(team, key, clamp(x + ox, 24, W - 24), y + oy); if (team === 'p' && G.pDeployAdd) { v.deployT += G.pDeployAdd; v.deployMax = v.deployT; } }
  spawnShare = 1;
  play('deploy', team === 'p' ? 1 : 0.5);
}
function playerPlay(slot, key, x, y) { playCard('p', slot, key, x, y); }
// echar una carta de la mano de un jugador: gasta el CAOS, saca las tropas y rota la mano (en PvP los dos lados juegan así)
function playCard(team, slot, key, x, y) {
  doDeploy(team, key, x, y); S[team].plays[key] = (S[team].plays[key] || 0) + 1;
  if (team === 'p' && G.tutMatch && G.tutB === 0) { G.tutB = 1; G.tutAt = G.tutT; tipBattle('¡Muy bien! Cada carta gasta <b>CAOS</b>: la barra morada de abajo. Se recarga sola.', 7); }
  if (slot >= 0) { const H = S[team], used = H.hand[slot]; H.hand[slot] = H.queue.shift(); H.queue.push(used); }
}
function tryPlayerDeploy(slot, key, x, y) {
  if (G.state !== 'play' || !key) return false;
  const team = verEquipo(), me = S[team], card = CFG.cards[key];
  if (verAbajo()) y = VISTA_YC - y;   // quien juega desde el asiento de arriba ve el campo reflejado (19c-vista.js): la jugada va en coordenadas de la simulación
  if (card.spell) { x = clamp(x, BOUNDS.x0, BOUNDS.x1); y = clamp(y, BOUNDS.y0, BOUNDS.y1); }   // v0.9.15: los hechizos se lanzan en cualquier sitio
  else { const sp = snapSpot(team, x, y); x = sp.x; y = sp.y; }
  if (isLeader(key) && !canDeploy(team, key)) { const nm = CFG.cards[key].name; toast(me.leaderCd > 0 ? `${nm} vuelve en ${Math.ceil(me.leaderCd)} s` : `${nm} ya está en el campo`); play('deny'); return false; }
  if (me.pend) { toast('Ya hay una carta esperando CAOS'); play('deny'); return false; }
  if (me.chaos < card.cost && (card.spell || isLeader(key) || me.chaos < card.cost - PEND_FALTA)) { toast(`Te falta CAOS: ${Math.ceil(card.cost - me.chaos)} más`); play('deny'); return false; }
  if (PVP.on) pvpJugar(slot, key, x, y); else simCmd({ team, slot, key, x, y });   // la jugada se aplica al empezar el siguiente tick (SIM.delay), igual que en PvP
  hideTut();
  return true;
}
function targetable(t) { return t && t.alive && !(t.kind === 'unit' && (t.stealthT > 0 || t.jump || t.deployT > 0.2 || t.banT > 0 || t.clipT > 0)); }   // clipT: Clipping
function laneStruct(u) {
  const foe = other(u.team); const li = u.x < W / 2 ? 0 : 1;
  const tw = towers[foe][li]; if (tw.alive) return tw;
  return bases[foe];
}
const tauntR = o => (o.d.taunt ? o.d.taunt.r : o.abTaunt || 0);
const rangeOf = u => u.d.range * (u.mRange || 1);

;
// Fans of Rumble · Combate (2/5): buscar objetivo, moverse, atacar, cadenas de rayos y pasivas
'use strict';

function acquire(u) {
  if (u.confT > 0) {   // v0.9.15: Confusión: se pelea con el aliado más cercano
    let b = null, bd2 = Infinity; for (const o of units) if (o !== u && o.alive && o.team === u.team && o.deployT <= 0 && !o.jump) { const d = edgeDist(u, o); if (d < bd2) { bd2 = d; b = o; } }
    if (b) return b;
  }
  const foe = other(u.team); let best = null, bd = Infinity;
  const ign = o => u.ignT > 0 && o === u.ign;   // v0.9.15: el que ha dejado de perseguir
  if (!u.d.buildings) {
    for (const o of units) if (o.team === foe && tauntR(o) && targetable(o) && edgeDist(u, o) <= tauntR(o)) return o;   // TrollBot y Provocación
    for (const o of units) if (o.team === foe && targetable(o) && !ign(o)) { const d = edgeDist(u, o); if (d < u.d.sight && d < bd) { bd = d; best = o; } }
  }
  for (const s of structs) if (s.team === foe && s.alive) { const d = edgeDist(u, s); if (d < u.d.sight * 0.55 && d < bd) { bd = d; best = s; } }
  return best || laneStruct(u);
}
function moveToward(u, tx, ty, dt) {
  let gx = tx, gy = ty;
  const inBand = u.y > RIVER.top - 2 && u.y < RIVER.bottom + 2;
  const uN = u.y < RIVER.y, tN = ty < RIVER.y;
  // puentes: cada unidad cruza por su sitio dentro del ancho del puente (antes todas iban al centro exacto
  // y, si llegaban dos juntas, se empujaban y se quedaban atascadas en la entrada)
  const bx = nearestBridge(u.x), lim = Math.max(4, BRIDGE_HALF - u.r * 0.6), ex = clamp(u.x, bx - lim, bx + lim);
  if (RIVER_OPEN) { /* río helado: se cruza por donde sea */ }
  else if (inBand) { gx = ex; gy = tN ? RIVER.top - 18 : RIVER.bottom + 18; }
  else if (uN !== tN) {
    const ey = uN ? RIVER.top - 8 : RIVER.bottom + 8;
    const atMouth = Math.abs(u.y - ey) <= 30 && Math.abs(u.x - bx) <= BRIDGE_HALF + u.r;   // ya está en la entrada: a cruzar
    gx = ex; gy = atMouth ? (uN ? RIVER.bottom + 18 : RIVER.top - 18) : ey;
  }
  const dx = gx - u.x, dy = gy - u.y, dl = hyp(dx, dy) || 1;
  const step = Math.min(dl, u.d.speed * (u.slowT > 0 ? 0.5 : 1) * u.mSpeed * (u.tSpd || 1) * (u.abFury && u.hp < u.maxHp * 0.5 ? u.abFury : 1) * (u.runT > 0 ? 3 : 1) * (u.drinkT > 0 ? 1 + u.abDrink : 1) * (u.actT > 0 ? 1.2 : 1) * (u.d.fury && u.hp < u.maxHp * u.d.fury.f ? u.d.fury.spd : 1) * dt);
  u.x += (dx / dl) * step; u.y += (dy / dl) * step; u.runDist += step;
  if (Math.abs(dx) > 3) u.face = dx > 0 ? 1 : -1;
  u.moving = true; u.walk += dt * u.d.speed * u.mSpeed * 0.2;
  if (u.mut === 'turbo' && Math.random() < dt * 14) parts.push({ type: 'dust', x: u.x - u.face * u.r, y: u.y, z: rand(2, 10), vx: -u.face * 20, vy: 0, vz: 4, g: 0, life: 0.35, max: 0.35, size: 2.4, color: '#ffe14d' });
}
function explodeBeaver(u, t) {
  const m = dmgMult(u);
  u.alive = false; u.hp = 0;
  hurt(t, u.d.dmg * m, u, 'aoe');
  for (const o of units) if (o.alive && o.team !== u.team && hyp(o.x - u.x, o.y - u.y) - o.r <= u.d.splash) hurt(o, u.d.splashDmg * m, u, 'aoe');
  ring(u.x, u.y, 8, u.d.splash * 1.6, 'rgba(255,170,60,.95)', 0.5, 7);
  puff(u.x, u.y, 14, '#ffb347', 90, 10, false, 10); puff(u.x, u.y, 8, '#8a8f9c', 60, 9, false, 16);
  chips(u.x, u.y, 12, 10, ['#e2463b', '#8a5a33', '#ffcb3d'], 'chip', 4); sparks(u.x, u.y, 14, 10, '#ffd34d'); flashAt(u.x, u.y, 14, 80, '255,160,60', 0.35); screenFlash(0.12);
  addNum(u.x, u.y, 62, '¡BUM!', '#ffb347', 22); if (u.team === 'p') chatEv('kamikaze', null, null, 0.5, 8);
  parts.push({ type: 'ghost', x: u.x, y: u.y, z: 26, vz: 30, life: 1.4, max: 1.4 });
  shake(8); play('boom');
}
function attack(u, t) {
  if (u.d.kamikaze) { explodeBeaver(u, t); return; }
  const surpriseM = u.stealthT > 0 ? u.d.surprise || u.abSurprise || 0 : 0, surprise = surpriseM > 0;
  u.stealthT = 0;
  let mult = dmgMult(u); const st = u.rage > 0 ? 'rage' : 'hit';
  const critHit = !!u.abCrit && srnd() < u.abCrit; if (critHit) { mult *= 3; addNum(t.x, t.y, topOf(t) + 30, '¡CRÍTICO!', '#ffd23f', 14); }
  const tf = u.tfBoost; if (tf) { mult *= 1.5; u.tfBoost = false; }
  if (u.d.leap && t.kind === 'unit' && (t.d.healer || t.d.ranged || ROLES[t.type] === 'support')) mult *= u.d.leap.mult;   // v0.9.15: mata-sanadores
  if (surprise && u.d.ranged) { mult *= surpriseM; addNum(t.x, t.y, topOf(t) + 22, '¡SORPRESA!', '#e6a8ff', 15); if (u.team === 'p') chatEv('stealth', null, null, 0.5, 12); }   // v0.9.13: GhostAgent
  if (u.d.chain) { zapChain(u, t, u.d.dmg * mult); u.lungeT = u.lungeMax = 0.16; const d = dst(u, t) || 1; u.lungeX = -(t.x - u.x) / d * 0.5; u.lungeY = -(t.y - u.y) / d * 0.5; return; }
  if (u.d.ranged) { shoot(u, t, u.d.ranged, u.d.dmg * mult, tf || critHit || surprise ? 'crit' : st); u.lungeT = u.lungeMax = 0.16; const d = dst(u, t) || 1; u.lungeX = -(t.x - u.x) / d * 0.85; u.lungeY = -(t.y - u.y) / d * 0.85; flashAt(u.x + (t.x - u.x) / d * 13, u.y + (t.y - u.y) / d * 4, topOf(u) * 0.6, 20, u.team === 'p' ? '255,220,140' : '170,215,255', 0.12); puff(u.x - (t.x - u.x) / d * 5, u.y, 2, '#e9dcc0', 22, 3.5, true); return; }
  u.lungeT = u.lungeMax = 0.24; const d = dst(u, t) || 1; u.lungeX = (t.x - u.x) / d; u.lungeY = (t.y - u.y) / d;
  puff(u.x - u.lungeX * 4, u.y, 3, '#e9dcc0', 34, 4.5, true);   // v0.9.24: levanta polvo al lanzarse
  let dmg = u.d.dmg * mult, crit = surprise || tf || critHit;
  if (surprise) { dmg *= surpriseM; addNum(t.x, t.y, topOf(t) + 22, '¡SORPRESA!', '#e6a8ff', 15); if (u.team === 'p') chatEv('stealth', null, null, 0.5, 12); }
  if (u.d.charge && u.runDist >= u.d.charge.dist) {   // Minotaur: embestida si llega corriendo
    const C = u.d.charge; dmg *= C.mult; crit = true;
    if (t.kind === 'unit') { t.stunT = Math.max(t.stunT, C.stun); t.stunKind = 'daze'; }
    addNum(t.x, t.y, topOf(t) + 24, '¡EMBESTIDA!', '#ffb347', 15); puff(u.x, u.y, 8, '#e9dcc0', 60, 7, true); shake(4); play('slam');
  }
  u.runDist = 0;
  if (u.d.combo) {   // v0.9.13: ProGamer, cada 4.º golpe es un combo
    const C = u.d.combo; u.comboN = (u.comboN || 0) + 1;
    if (u.comboN >= C.n) { u.comboN = 0; dmg *= C.mult; crit = true; if (t.kind === 'unit' && !t.immuneCC) { t.stunT = Math.max(t.stunT, C.stun); t.stunKind = 'daze'; } addNum(t.x, t.y, topOf(t) + 26, '¡COMBO x' + C.n + '!', '#7be04a', 16); flashAt(t.x, t.y, topOf(t) * 0.5, 40, '123,224,74', 0.25); play('hype'); }
  }
  if (u.d.steal && t.kind === 'struct' && S) {   // v0.9.13: CobraDLC te cobra CAOS en cada golpe a un edificio
    const foe = other(u.team), n = Math.min(S[foe].chaos, u.d.steal);
    if (n > 0.05) { S[foe].chaos -= n; S[u.team].chaos = Math.min(CFG.chaosMax, S[u.team].chaos + n); addNum(t.x, t.y, topOf(t) + 30, `¡COBRADO! -${fmtV(rnd(n, 1))} CAOS`, '#ffcb3d', 13); play('card'); }
  }
  if (u.d.stonks && t.kind === 'struct') {   // Stonks: cada golpe a un edificio pega más
    const K = u.d.stonks; dmg *= 1 + u.stonk * K.step; if (u.stonk < K.max) u.stonk++;
    if (u.stonk % 3 === 0) addNum(u.x, u.y, topOf(u) + 16, 'STONKS ↑', '#4ade80', 13);
  }
  const sl = u.d.slow || u.abSlow;
  if (sl && t.kind === 'unit' && t.alive && !t.immuneCC) { t.slowT = sl.t; chips(t.x, t.y, topOf(t) * 0.5, 3, ['#9fe3ff', '#ffffff'], 'chip', 2.5); }
  const heavy = isLeader(u.type) || u.r >= 18 || dmg >= 40;   // v0.9.24: golpe pesado (líderes, gigantes y golpes de 40+)
  slashFx(u, t, heavy || crit);
  hurt(t, dmg, u, crit ? 'crit' : st);
  if (crit) { hitStop(0.09); shake(3.5); } else if (heavy) { hitStop(0.05); shake(2); }
  if (u.abSplash) confetti(u, t, dmg * u.abSplash);
  if (u.abChain) chainOne(u, t, dmg * u.abChain);
  if (u.d.cleave) {   // BanHammer: el martillazo también da a los de alrededor
    for (const o of units) if (o !== t && o.alive && o.team !== u.team && targetable(o) && dst(o, t) - o.r <= u.d.cleave.r) { hurt(o, dmg * u.d.cleave.f, u, 'aoe'); knockBack(u, o); }
    ring(t.x, t.y, 6, u.d.cleave.r, 'rgba(255,255,255,.85)', 0.3, 4);
  }
  if ((u.d.knock || u.abKnock) && t.kind === 'unit') knockBack(u, t);
}
// habilidad Rayo en cadena: el golpe salta a otro enemigo cercano
function chainOne(u, t, dmg) {
  let best = null, bd = 75;
  for (const o of units) if (o !== t && o.team !== u.team && targetable(o)) { const dd = dst(o, t); if (dd < bd) { bd = dd; best = o; } }
  if (!best) return;
  parts.push({ type: 'zap', pts: [[t.x, t.y, topOf(t) * 0.5], [best.x, best.y, topOf(best) * 0.5]], life: 0.22, max: 0.22, seed: Math.random() * 1000 });
  hurt(best, dmg, u, 'aoe');
}
function knockBack(u, t) {
  if (!t.alive || t.jump || t.immuneCC) return;
  const kn = u.d.knock || u.abKnock || 0, dd = dst(u, t) || 1; t.x += (t.x - u.x) / dd * kn; t.y += (t.y - u.y) / dd * kn * 0.7;
  puff(t.x, t.y, 4, '#e9dcc0', 30, 5, true);
}
// ThunderGod: rayo que salta entre enemigos
function zapChain(u, t, dmg) {
  const C = u.d.chain; const pts = [[u.x + u.face * 14, u.y, topOf(u) * 1.05], [t.x, t.y, topOf(t) * 0.5]];
  const hit = [t]; let cur = t, d = dmg;
  hurt(t, dmg, u, 'hit');
  for (let i = 0; i < C.n; i++) {
    d *= C.f; let best = null, bd = C.r;
    for (const o of units) if (o.team !== u.team && targetable(o) && !hit.includes(o)) { const dd = dst(o, cur); if (dd < bd) { bd = dd; best = o; } }
    if (!best) break;
    pts.push([best.x, best.y, topOf(best) * 0.5]); hurt(best, d, u, 'aoe'); hit.push(best); cur = best;
  }
  parts.push({ type: 'zap', pts, life: 0.3, max: 0.3, seed: Math.random() * 1000 });
  sparks(t.x, t.y, topOf(t) * 0.5, 5, '#ffe14d'); play('zap');
}
// cada frame: aura de StreamKing y Rabia de los Animales Locos
function updatePassives() {
  const R = CFG.passives.animales;
  if (S) for (const tm of ['p', 'e']) if (facOf(tm) === 'gamer') {   // v0.9.13: Comunidad
    const set = new Set(); for (const u of units) if (u.alive && u.team === tm && u.deployT <= 0) set.add(u.type);
    const n = Math.min(CFG.passives.gamer.max, set.size), St = S[tm];
    if (n === CFG.passives.gamer.max && (St.comm || 0) < n && tm === 'p' && !St.commMax) { St.commMax = true; banner('¡COMUNIDAD AL MÁXIMO!', '6 tipos de unidad en el campo: +30 % de daño para todos', 'gamer'); play('hype'); }
    St.comm = n;
  }
  const auras = units.filter(a => a.alive && a.d.aura && a.deployT <= 0);
  for (const u of units) {
    u.aura = 0;
    if (auras.length && u.alive && u.deployT <= 0) for (const a of auras) if (a.team === u.team && dst(a, u) <= a.d.aura.r) { u.aura = a.d.aura.mult; break; }
    if (facOf(u.team) !== 'animales') { u.rage = 0; continue; }
    let n = 0;
    if (u.alive && u.deployT <= 0) for (const o of units) { if (o !== u && o.alive && o.team === u.team && o.deployT <= 0 && Math.abs(o.x - u.x) < R.radius && Math.abs(o.y - u.y) < R.radius && dst(o, u) <= R.radius) n++; }
    n = Math.min(R.maxStacks, n);
    if (n === R.maxStacks && !u.rageShown) { u.rageShown = true; addNum(u.x, u.y, TYPES[u.type].top + 20, '¡RABIA MÁXIMA!', '#ff8a3d', 13); }
    u.rage = n;
  }
}
function dmgMult(u) {
  let m = (u.mDmg || 1) * (u.mLvl || 1);
  if (S) {
    const f = facOf(u.team);
    if (f === 'animales') m *= 1 + (u.rage || 0) * CFG.passives.animales.perAlly;
    else if (f === 'heroes') m *= 1 + S[u.team].xpLvl * CFG.passives.heroes.step;
    else if (f === 'gamer') m *= 1 + (S[u.team].comm || 0) * CFG.passives.gamer.step;
  }
  if (u.d.fury && u.hp < u.maxHp * u.d.fury.f) m *= u.d.fury.mult;
  if (u.aura) m *= u.aura;
  if (u.abFury && u.hp < u.maxHp * 0.5) m *= u.abFury;
  if (u.drinkT > 0) m *= 1 + u.abDrink;
  if (u.shrinkT > 0) m *= u.shrinkF || 0.6;   // v0.9.15: Nerfeo divino y Remake
  return m;
}
// Hype (Streamers), Turbo (Memes) y equipo/habilidades aceleran los ataques
const cdMult = u => (u.mCd || 1) * (u.actT > 0 ? 0.7 : 1) * (u.zombT > 0 ? 2 : 1) * (u.hasteT > 0 ? 0.7 : 1) * (u.crunchT > 0 ? 0.5 : 1) / (S && facOf(u.team) === 'streamers' ? 1 + S[u.team].hypeLvl * CFG.passives.streamers.step : 1);
function topOf(e) { return e.kind === 'unit' ? TYPES[e.type].top * (e.mScale || 1) * (e.shrinkT > 0 ? e.shrinkF || 0.6 : 1) : TOPS[e.skin + '_' + e.role]; }

;
// Fans of Rumble · Combate (3/5): daño, muertes, proyectiles y su vuelo
'use strict';

function hurt(t, amount, src, style = 'hit') {
  if (!t || !t.alive) return;
  if ((t.loca || (src && src.loca)) && LOCAS.golpe(t, amount, src, style)) return;   // Modo Dios, Ping 999 y Pay to Win
  if (t.kind === 'struct' && t.reviewUntil > G.t) amount *= 1 + (t.reviewAmp || 0.4);   // v0.9.20: Review bombing
  if (t.kind === 'unit') t.hitAt = G.t;   // v0.9.23: para la pasiva SIN CRUNCH
  if (src && src.kind === 'unit') for (const c of units) if (c.abCute && c.alive && c.team !== src.team && dst(c, src) <= 75) { amount *= 1 - c.abCute; break; }   // orejas de gato
  if (t.kind === 'unit') {
    if (t.jump) return;
    if (t.invulnT > 0) { if (Math.random() < 0.25) addNum(t.x, t.y, topOf(t) + 12, 'PAUSA', '#7df3ff', 12); return; }
    if (t.abDodge && src && srnd() < t.abDodge) { addNum(t.x + rand(-6, 6), t.y, topOf(t) + 12, '¡ESQUIVA!', '#7df3ff', 13); return; }
    if (t.markT > 0) amount *= 1 + (t.markF || 0);   // marcado por el Detective
    if (t.d.armor) amount *= 1 - t.d.armor;
    if (t.abArmor) amount *= 1 - t.abArmor;
    t.shT = 0;
    if (t.bshield > 0) {   // v0.9.13: barrera dorada del muro de escudos (VikingoPerdido)
      const ab = Math.min(t.bshield, amount); t.bshield -= ab; amount -= ab; t.hitT = 0.12;
      if (ab >= 1) addNum(t.x + rand(-7, 7), t.y, topOf(t) * 0.75 + 10, Math.round(ab), '#ffe08a', 13);
      if (t.bshield <= 0.01) { t.bshield = 0; t.bshT = 0; ring(t.x, t.y, 6, t.r * 2.4, 'rgba(255,203,61,.95)', 0.3, 4); sparks(t.x, t.y, topOf(t) * 0.5, 6, '#ffe08a'); play('shield'); }
      if (amount < 0.5) { sparks(t.x, t.y, topOf(t) * 0.45, 2, '#ffe08a'); return; }
    }
    if (t.shield > 0) {   // Escudos de plasma: absorben primero
      const ab = Math.min(t.shield, amount); t.shield -= ab; amount -= ab; t.hitT = 0.12;
      if (ab >= 1) addNum(t.x + rand(-7, 7), t.y, topOf(t) * 0.75 + 10, Math.round(ab), '#7df3ff', 13);
      if (t.shield <= 0.01) { t.shield = 0; ring(t.x, t.y, 6, t.r * 2.4, 'rgba(34,227,255,.95)', 0.3, 4); sparks(t.x, t.y, topOf(t) * 0.5, 6, '#7df3ff'); play('shield'); }
      if (amount < 0.5) { sparks(t.x, t.y, topOf(t) * 0.45, 2, '#7df3ff'); return; }
    }
  }
  if (t.kind === 'unit' && t.abPause && !t.pauseUsed && t.hp - amount <= t.maxHp * 0.2) {   // Botón de pausa
    t.pauseUsed = true; t.invulnT = t.abPause; addNum(t.x, t.y, topOf(t) + 24, '¡PAUSA!', '#7df3ff', 16); ring(t.x, t.y, 6, t.r * 3, 'rgba(125,243,255,.95)', 0.4, 5); play('shield');
    if (t.team === 'p') chatEv('ability', null, null, 0.5, 15);
    return;
  }
  amount = Math.round(amount);
  if (G.mode === 'boss' && t === bases.e) S.p.bossDmg += Math.min(amount, Math.max(0, t.hp));
  if (G.mode === 'sandbox' && t.team === 'e') sbDamage(amount);   // v0.9.20: contador de daño
  t.hp -= amount; t.hitT = 0.12;
  if (t.kind === 'unit' && src && src.x !== undefined) { const kd = hyp(t.x - src.x, t.y - src.y) || 1; t.kbX = (t.x - src.x) / kd; t.kbY = (t.y - src.y) / kd; t.kbT = 0.18; }   // v0.9.24: retroceso visual
  if (src && src.abVamp && src.alive && src.kind === 'unit') { const hv = Math.min(src.maxHp - src.hp, amount * src.abVamp); src.hp += hv; if (hv >= 2 && Math.random() < 0.45) addNum(src.x + rand(-5, 5), src.y, topOf(src) * 0.75 + 8, '+' + Math.round(hv), '#8cf05a', 13); }
  const col = style === 'crit' ? '#ffd23f' : style === 'aoe' ? '#f3a6ff' : style === 'boss' ? '#ff6b7a' : style === 'rage' ? '#ff8a3d' : '#ffffff';
  addNum(t.x + rand(-7, 7), t.y, topOf(t) * 0.75 + 6, amount, col, style === 'crit' ? 22 : style === 'rage' ? 16 : t.kind === 'struct' ? 14 : 15);
  sparks(t.x, t.y, topOf(t) * 0.45, style === 'hit' ? 3 : 6, t.team === 'e' ? '#bfe9ff' : '#ffe7a8');
  if (SAVE.blood && t.kind === 'unit') for (let i = 0; i < (style === 'hit' ? 3 : 5); i++)   // v0.9.19: Opciones → sangre: una niebla roja pequeña que se va (sin charcos)
    parts.push({ type: 'dust', x: t.x + rand(-5, 5), y: t.y + rand(-2, 2), z: topOf(t) * rand(0.35, 0.65), vx: rand(-22, 22), vy: 0, vz: rand(4, 16), g: 0, life: rand(0.35, 0.55), max: 0.55, size: rand(2.6, 4.2), color: 'rgba(200,16,32,.75)' });
  if (!t.fxT || G.t - t.fxT > 0.07) { t.fxT = G.t; const big = style === 'crit'; impact(t.x + rand(-4, 4), t.y, topOf(t) * 0.5 + rand(-4, 4), big ? 23 : style === 'aoe' ? 15 : t.kind === 'struct' ? 15 : 14, big ? '#ffd23f' : t.team === 'e' ? '#d8f1ff' : '#fff0c2'); hitLines(t.x, t.y, topOf(t) * 0.5, big ? 8 : 5, big ? '#ffd23f' : '#ffffff', big); if (big) flashAt(t.x, t.y, topOf(t) * 0.5, 36, '255,210,63', 0.25); }
  play(t.kind === 'unit' && t.team === 'e' ? 'clank' : 'hit');
  if (t.kind === 'struct') shake(style === 'aoe' ? 5 : 1.2);
  if (t.kind === 'struct' && t.role === 'base' && !t.lowSaid && t.hp > 0 && t.hp < t.maxHp * 0.35) { t.lowSaid = true; chatEv(t.team === 'e' ? 'baseLowE' : 'baseLowP', null, null, 1, 0); }
  if (t.hp <= 0) kill(t, src);
}
function kill(t, src) {
  t.alive = false; t.hp = 0;
  if (t.kind === 'unit') {
    deathFx(t, src);
    // Renacer (No-Muertos): revive una vez, salvo los invocados
    const nm = facOf(t.team) === 'nomuertos';
    const live = G.state === 'play' || G.state === 'ending';
    const willRevive = (nm || t.abRevive || t.d.remaster) && !t.revived && !t.summon && live;
    if (willRevive) {
      const rm = !nm && !t.abRevive;   // v0.9.13: Remaster 70 € vuelve una vez (el mismo juego, otra vez a precio completo)
      revives.push({ team: t.team, type: t.type, x: t.x, y: t.y, face: t.face, share: t.abShare, t: CFG.passives.nomuertos.delay, frac: nm ? CFG.passives.nomuertos.hpFrac : rm ? t.d.remaster : t.abRevive, txt: rm ? '¡REMASTER!' : null, col: rm ? '#ffcb3d' : null, rgb: rm ? '255,203,61' : null });
      if (rm) { addNum(t.x, t.y, topOf(t) + 20, 'VUELVE A 70 €', '#ffcb3d', 13); if (t.team === 'e') chatEv('remaster', null, null, 0.7, 10); }
      else parts.push({ type: 'grave', x: t.x, y: t.y, z: 0, life: CFG.passives.nomuertos.delay + 0.3, max: CFG.passives.nomuertos.delay + 0.3 });
    }
    // v0.9.13: Secuela (Cultura Pop): 3 de cada 10 vuelven en versión «2»
    const PP = CFG.passives.pop, seq = !willRevive && facOf(t.team) === 'pop' && !t.sequel && !t.summon && !t.isClone && live && srnd() < PP.chance;
    if (seq) {
      revives.push({ team: t.team, type: t.type, x: t.x, y: t.y, face: t.face, share: t.abShare, t: 0.9, frac: 1, seq: true, txt: '¡SECUELA!', col: '#ff9ab8', rgb: '255,154,184' });
      parts.push({ type: 'clapper', x: t.x, y: t.y, z: topOf(t) * 0.6 + 14, life: 1.1, max: 1.1 });
    }
    if (t.jefeCampo) jefeCampoCae(t, src);   // el jefe del Modo Jefe: al caer, golpe a su sede
    deathExtras(t, src);
    if (t.d.deathBlast) {
      const B = t.d.deathBlast, rgb = B.rgb || '123,224,74';
      for (const o of units) if (o.alive && o.team !== t.team && hyp(o.x - t.x, o.y - t.y) - o.r <= B.r) hurt(o, B.dmg * (t.mLvl || 1), null, 'aoe');
      ring(t.x, t.y, 10, B.r * 1.3, `rgba(${rgb},.9)`, 0.55, 7); puff(t.x, t.y, 16, B.c1 || '#7be04a', 80, 10, false, 14); puff(t.x, t.y, 8, B.c2 || '#c6a4c9', 50, 8, false, 20);
      addNum(t.x, t.y, 64, B.txt || '¡NUBE TÓXICA!', B.tc || '#9cf06a', 16); flashAt(t.x, t.y, 14, 90, rgb, 0.4); shake(6); play('trash');
      if (B.txt && t.team === 'p') chatEv('ability', null, null, 0.4, 12);
    }
    if (isLeader(t.type) && !willRevive && !seq) { const sec = Math.round(CFG.cards[t.type].respawn * (t.respawnM || 1) * (t.team === 'p' ? G.pRespawnM || 1 : 1)); S[t.team].leaderCd = sec; if (t.team === 'p') toast(`${CFG.cards[t.type].name} ha caído. Vuelve en ${sec} s`); }
    if (t.abClone && !t.isClone && (G.state === 'play' || G.state === 'ending')) {   // Clon viral
      const sh = t.abShare || 1;   // si su carta saca varias unidades, las copias son más pequeñas: vida y daño repartidos
      for (const ox of [-12, 12]) { const c = spawnUnit(t.team, t.type, clamp(t.x + ox, 24, W - 24), t.y); c.isClone = true; c.summon = true; c.abClone = 0; c.labelT = 0; c.mScale *= 0.7; c.r *= 0.7; c.maxHp = Math.max(1, Math.round(c.maxHp * t.abClone / sh)); c.hp = c.maxHp; c.mDmg /= sh; c.deployT = c.deployMax = 0.3; c.rising = true; }
      addNum(t.x, t.y, topOf(t) + 20, '¡CLON VIRAL!', '#ffe14d', 15); play('pop');
    }
    if (src && src.alive && src.kind === 'unit' && src.d.restealth) src.stealthT = src.d.restealth;   // SlyFox y GhostAgent vuelven a desaparecer
    if (facOf(t.team) === 'microblizz' && G.state === 'play' && CFG.enemyCards[t.type]) {
      const card = CFG.enemyCards[t.type]; const refund = (card.cost / card.count) * CFG.passives.e.refund;
      S[t.team].chaos = Math.min(CFG.chaosMax, S[t.team].chaos + refund);
      addNum(t.x, t.y, TYPES[t.type].top + 34, '+' + String(Math.round(refund * 10) / 10).replace('.', ',') + ' CAOS', '#8fc2ff', 11);
      if (!G.layoffShown) { G.layoffShown = true; banner('DESPIDOS RENTABLES', 'Pasiva de Microblizz: cada bot despedido le devuelve CAOS', 'enemy'); }
    }
    if (t.d.eject) {
      const n = t.d.ejectN || 1; spawnShare = n;
      for (let i = 0; i < n; i++) { const v = spawnUnit(t.team, t.d.eject, clamp(t.x + (n > 1 ? (i - (n - 1) / 2) * 18 : 0), 24, W - 24), t.y); v.deployT = v.deployMax = 0.35; v.face = t.face; v.labelT = 0; v.summon = true; }
      spawnShare = 1; addNum(t.x, t.y, 70, t.d.ejectTxt || '¡EYECCIÓN!', '#ff8fc8', 18); play('eject');
    }
    if (G.state === 'play' && !t.summon && G.t >= (G.quipT || 0) && Math.random() < (t.team === 'p' ? 0.12 : 0.4)) {   // frase de despedida
      const pool = t.team === 'p' ? QUIPS.player.concat(QUIPS_FAC[G.faction] || []) : isCorp(facOf(t.team)) ? QUIPS[facOf(t.team)] : (ownerOf() === 'phony' ? QUIPS.corruptPh : ownerOf() === 'iahorro' ? QUIPS.corruptIa : QUIPS.corrupt).concat(QUIPS_CORRUPT[facOf(t.team)] || []);
      parts.push({ type: 'quip', x: clamp(t.x, 70, W - 70), y: t.y, z: topOf(t) + 24, vz: 9, txt: pick(pool), life: 3.3, max: 3.3 }); G.quipT = G.t + 3.2;
    }
    S[other(t.team)].kills++; if (G.state === 'play') passiveKill(other(t.team));
    if (t.team === 'e' && !t.summon) { const sp = S.p; sp.kb = sp.kb || {}; sp.kb[t.type] = (sp.kb[t.type] || 0) + 1; if (isLeader(t.type)) sp.kl = (sp.kl || 0) + 1; }   // v0.9.14: para los logros
    if (t.team === 'e' && G.state === 'play') { chatSt.kq = (chatSt.kq || []).filter(x => G.t - x < 2.5); chatSt.kq.push(G.t); if (chatSt.kq.length >= 3) { chatSt.kq = []; chatEv('multikill', null, null, 1, 10); } }
    if (isLeader(t.type) && !willRevive && !seq) chatEv(t.team === 'p' ? 'leaderDown' : 'eLeaderDown', CFG.cards[t.type].name, null, 0.85, 8);
    return;
  }
  structDeathFx(t);
  if (G.state !== 'play') return;
  const winner = other(t.team);
  if (t.role === 'base') { S[winner].crowns = 3; endMatch(winner, 'base'); return; }
  S[winner].crowns++;
  let lostHype = false;
  if (winner === 'p') { if (facOf('e') === 'streamers') { S.e.hype = 0; S.e.hypeLvl = 0; } }   // quien pierde la torre pierde su hype (esto es la simulación)
  else { lostHype = facOf('p') === 'streamers' && S.p.hype > 0; if (lostHype) { S.p.hype = 0; S.p.hypeLvl = 0; } }
  if (winner === verEquipo()) { banner('¡TORRE DERRIBADA!', 'Microblizz dice que esa torre le sobraba', 'player'); play('crown'); chatBurst(S.p.crowns === S.e.crowns && S.e.crowns > 0 ? 'comeback' : 'towerP', 2); }   // y esto, lo que ve quien juega (en PvP, el de arriba ve lo suyo como propio)
  else {
    chatBurst('towerE', 2);
    banner('TE HAN TIRADO UNA TORRE', lostHype ? 'El chat se va: tu HYPE vuelve a 0' : 'Protege ese carril con más unidades', 'enemy'); play('sad');
  }
}
// Hype (Streamers) y Experiencia (Héroes) suben con cada bot despedido
function passiveKill(team) {
  const f = facOf(team), St = S[team], mine = team === 'p';
  if (f === 'streamers') {
    const P = CFG.passives.streamers; St.hype++;
    const lvl = Math.min(P.max, Math.floor(St.hype / P.per));
    if (lvl > St.hypeLvl) {
      St.hypeLvl = lvl; if (mine) { banner('HYPE ' + lvl, `El chat está que arde: tu equipo ataca un ${lvl * 5} % más rápido`, 'stream'); play('hype'); }
      for (const u of units) if (u.alive && u.team === team) ring(u.x, u.y, 4, u.r * 2.4, 'rgba(192,132,252,.95)', 0.45, 4);
    }
  } else if (f === 'heroes') {
    const P = CFG.passives.heroes; St.xp++;
    const lvl = Math.min(P.max, Math.floor(St.xp / P.per));
    if (lvl > St.xpLvl) {
      St.xpLvl = lvl;
      for (const u of units) if (u.alive && u.team === team) { const old = u.maxHp; u.maxHp = Math.round(u.hpBase * (1 + lvl * P.step)); u.hp += u.maxHp - old; ring(u.x, u.y, 4, u.r * 2.4, 'rgba(255,203,61,.95)', 0.45, 4); }
      if (mine) { banner('¡NIVEL ' + lvl + '!', `Tu ejército sube de nivel: +${lvl * 5} % de vida y daño`, 'hero'); play('levelup'); }
    }
  }
}
// proyectiles: velocidad, parábola (lob), sonido, chispa y aro de impacto
const PROJ = {
  acorn: { v: 300, lob: 0.12, sfx: 'acorn' }, carrot: { v: 280, lob: 0.12, sfx: 'carrot' }, trash: { v: 250, lob: 0.25, sfx: 'carrot' }, soulfire: { v: 290, lob: 0.12, sfx: 'carrot', spark: '#7dffb8' },
  laser: { v: 720, sfx: 'laser', spark: '#33e0ff' }, eyelaser: { v: 640, sfx: 'eyelaser' }, plasma: { v: 360, sfx: 'plasma', spark: '#a98bff' }, shadow: { v: 380, sfx: 'plasma', spark: '#b27dff' }, frost: { v: 400, sfx: 'plasma', spark: '#bff6ff' }, wave: { v: 300, sfx: 'plasma', spark: '#e6dcff', ring: 'rgba(230,220,255,.9)' },
  heart: { v: 330, sfx: 'pop', spark: '#ff8fd0' }, bolt: { v: 640, sfx: 'zap', spark: '#ffe14d' }, neon: { v: 700, sfx: 'laser', spark: '#ff3df0' }, meme: { v: 300, lob: 0.08, sfx: 'pop', spark: '#ffe14d' },
  clip: { v: 420, sfx: 'pop', spark: '#ffffff' }, bullet: { v: 820, sfx: 'gun', spark: '#ffe66b' }, snipe: { v: 1300, sfx: 'snipe', spark: '#ff3df0' }, code: { v: 380, sfx: 'gun', spark: '#7be04a' },
  venom: { v: 360, sfx: 'plasma', spark: '#7be04a' }, arrow: { v: 520, sfx: 'acorn', spark: '#ff8fd0' }, card: { v: 400, sfx: 'card', spark: '#ffffff' }, gif: { v: 460, sfx: 'pop', spark: '#ffe14d' },
  shell: { v: 260, lob: 0.3, sfx: 'carrot', ring: 'rgba(255,170,60,.95)' }, note: { v: 300, sfx: 'note', spark: '#ff8fd0', ring: 'rgba(255,143,208,.9)' }, fireball: { v: 300, lob: 0.15, sfx: 'card', ring: 'rgba(255,120,40,.95)' },
  // v0.9.13
  pixel: { v: 420, sfx: 'blip', spark: '#ff9a3c' }, payray: { v: 680, sfx: 'laser', spark: '#ffcb3d' }, popcorn: { v: 300, lob: 0.15, sfx: 'pop', spark: '#fff7e0' }, rgb: { v: 720, sfx: 'laser', spark: '#22e3ff' },
  missile: { v: 360, sfx: 'missile', spark: '#ffb347' }, disc: { v: 430, sfx: 'pop', spark: '#e5e7eb' }, contract: { v: 380, sfx: 'card', spark: '#ffffff' }, paper: { v: 360, sfx: 'card', spark: '#f5f0e1' },
};
function shoot(src, tgt, kind, dmg, style = 'hit') {
  const sx = src.x + (src.kind === 'unit' ? src.face * 12 * (src.mScale || 1) : src.muzzleX), sy = src.y;
  const sz = src.kind === 'struct' ? src.muzzleZ : topOf(src) * 0.5;
  const d = hyp(tgt.x - sx, tgt.y - sy); const P = PROJ[kind];
  const pr = { kind, x: sx, y: sy, z: sz, sx, sy, sz, tgt, tx: tgt.x, ty: tgt.y, t: 0, dur: Math.max(0.1, d / P.v), dmg, team: src.team, src, arc: P.lob ? 30 + d * P.lob : 0, splash: src.kind === 'unit' ? src.d.splash || 0 : 0, style };
  projs.push(pr); play(P.sfx); return pr;
}
function bounceShot(p) {
  const from = p.tgt; let best = null, bd = 95;
  for (const o of units) if (o !== from && o.team !== p.team && targetable(o)) { const d = dst(o, from); if (d < bd) { bd = d; best = o; } }
  if (!best) return;
  const sz = topOf(from) * 0.45;
  projs.push({ kind: p.kind, x: from.x, y: from.y, z: sz, sx: from.x, sy: from.y, sz, tgt: best, tx: best.x, ty: best.y, t: 0, dur: Math.max(0.08, bd / PROJ[p.kind].v), dmg: p.dmg * p.src.d.bounce, team: p.team, src: p.src, arc: 0, splash: 0, style: 'aoe', bounced: true });
}
function updateProjs(dt) {
  for (const p of projs) {
    p.t += dt; if (p.tgt.alive) { p.tx = p.tgt.x; p.ty = p.tgt.y; }
    const k = Math.min(1, p.t / p.dur); const tz = p.tgt.alive ? topOf(p.tgt) * 0.45 : 6;
    p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k); p.z = lerp(p.sz, tz, k) + dsin(Math.PI * k) * p.arc;
    if (k >= 1) {
      p.done = true;
      const P = PROJ[p.kind];
      if (p.splash) {
        for (const o of units) if (o.alive && o.team !== p.team && hyp(o.x - p.x, o.y - p.y) - o.r <= p.splash) hurt(o, p.dmg, p.src, 'aoe');
        if (p.tgt.kind === 'struct' && p.tgt.alive) hurt(p.tgt, p.dmg, p.src, 'aoe');
        ring(p.x, p.y, 6, p.splash, P.ring || 'rgba(255,170,60,.9)', 0.35, 5);
        if (p.kind === 'note') { for (let i = 0; i < 3; i++) parts.push({ type: 'note', x: p.x + rand(-14, 14), y: p.y, z: rand(8, 20), vx: 0, vy: 0, vz: 30, g: 0, life: 0.7, max: 0.7, col: pick(['#ff8fd0', '#22e3ff', '#ffe14d']) }); play('note'); }
        else if (p.kind === 'wave') sparks(p.x, p.y, 8, 5, '#e6dcff');
        else { puff(p.x, p.y, 8, p.kind === 'fireball' ? '#ff8a1f' : '#ffb347', 60, 7, false, 6); if (p.kind === 'trash') chips(p.x, p.y, 6, 6, ['#2a2e3a', '#7be04a', '#c9cbd3', '#ffcb3d'], 'chip', 3.5); else sparks(p.x, p.y, 8, 8, '#ffd34d'); play('trash'); }
        continue;
      }
      if (p.tgt.alive && p.tgt.kind === 'unit' && p.src && p.src.d) {
        const sl = p.src.d.slow || p.src.abSlow; if (sl && !p.tgt.immuneCC) p.tgt.slowT = sl.t;
        if (p.src.d.stunOnHit) { p.tgt.stunT = Math.max(p.tgt.stunT, p.src.d.stunOnHit); p.tgt.stunKind = 'daze'; }
        if (p.src.d.mark) { if (!(p.tgt.markT > 0)) addNum(p.tgt.x, p.tgt.y, topOf(p.tgt) + 18, '¡PISTA!', '#ffe14d', 12); p.tgt.markT = p.src.d.mark.t; p.tgt.markF = p.src.d.mark.f; }
      }
      if (p.tgt.alive) { hurt(p.tgt, p.dmg, p.src, p.style); if (p.src && p.src.abChain && p.src.kind === 'unit') chainOne(p.src, p.tgt, p.dmg * p.src.abChain); }
      if (p.src && p.src.d && p.src.d.bounce && !p.bounced && p.tgt.kind === 'unit') bounceShot(p);   // v0.9.13: el disco del Coleccionista rebota
      if (p.src && p.src.abSplash && p.src.kind === 'unit') confetti(p.src, p.tgt, p.dmg * p.src.abSplash);
      if (p.kind === 'acorn' || p.kind === 'carrot') chips(p.x, p.y, p.z, 3, p.kind === 'acorn' ? ['#9a6a33', '#5b3a1c'] : ['#ff8a1f', '#5cc23a'], 'chip', 3);
      else sparks(p.x, p.y, p.z, 4, P.spark || '#ff3348');
    }
  }
  projs = projs.filter(p => !p.done);
}

;
// Fans of Rumble · Combate (4/5): el turno de cada unidad, edificio y jefe, y la separación entre unidades
'use strict';

function updateUnit(u, dt) {
  u.hitT = Math.max(0, u.hitT - dt); u.lungeT = Math.max(0, u.lungeT - dt); u.kbT = Math.max(0, (u.kbT || 0) - dt); u.labelT = Math.max(0, u.labelT - dt);
  if (u.deployT > 0) {
    u.deployT -= dt;
    if (u.deployT <= 0) {
      u.deployT = 0; u.rising = false; puff(u.x, u.y, 8, '#efe2c4', 50, 6, true); ring(u.x, u.y, 6, u.r * 2.6, 'rgba(255,255,255,.8)', 0.3, 3); play('land', u.team === 'p' ? 1 : 0.5);
      if (u.type === 'bunny' || u.mut === 'giant') shake(5);
      if (u.mutTxt) { addNum(u.x, u.y, topOf(u) + 18, u.mutTxt, u.mutCol, 14); play('roll'); }
      if (u.cofreTxt) addNum(u.x, u.y, topOf(u) + 32, 'COFRE: ' + u.cofreTxt, '#ffe06a', 13);
      onLand(u);
    }
    return;
  }
  tickExtras(u, dt);
  if (u.banT > 0) { u.banT -= dt; u.moving = false; return; }   // v0.9.15: baneado: ni se mueve ni hace nada
  if (u.d.life) { u.lifeT = (u.lifeT || 0) + dt; if (u.lifeT >= u.d.life) { expireUnit(u); return; } }   // v0.9.13: la licencia caduca
  if (u.olvT > 0) {   // v0.9.13: Nostalgia: las torres no se acuerdan de él durante 3 s
    u.olvOn = structs.some(s => s.alive && s.team !== u.team && edgeDist(s, u) <= s.range);
    if (u.olvOn) { u.olvT -= dt; if (!u.olvSaid) { u.olvSaid = true; const St = S[u.team]; if (G.t - (St.olvSaidT || -9) > 2.5) { St.olvSaidT = G.t; addNum(u.x, u.y, topOf(u) + 18, '¿Y ESTE QUIÉN ES?', '#ecc98f', 13); } } }
  }
  if (u.immuneCC) { u.stunT = 0; u.slowT = 0; }
  if (u.regen && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * u.regen * dt);
  if (u.shieldMax) {   // Escudos de plasma: se recargan tras unos segundos sin daño
    const P = CFG.passives.ciber; u.shT += dt;
    if (u.shT >= P.delay && u.shield < u.shieldMax) { if (u.shield === 0) { ring(u.x, u.y, 4, u.r * 2.2, 'rgba(34,227,255,.9)', 0.35, 3); play('shield'); } u.shield = Math.min(u.shieldMax, u.shield + u.shieldMax * P.regen * dt); }
  }
  if (u.slowT > 0) u.slowT -= dt;
  if (u.jump && u.d.leap) { leapTick(u, dt); return; }   // v0.9.15: el salto del mata-sanadores no se corta
  if (u.stunT > 0) { u.stunT -= dt; u.moving = false; return; }
  if (u.stealthT > 0) { u.stealthT -= dt; if (Math.random() < dt * 6) parts.push({ type: 'dust', x: u.x + rand(-10, 10), y: u.y, z: rand(4, 30), vx: 0, vy: 0, vz: 18, g: 0, life: 0.5, max: 0.5, size: 2, color: '#d9a8ff' }); }
  u.atkT -= dt;
  if (u.d.healer) { healAim(u, dt); if (!(u.disarmT > 0)) healPulse(u, dt); if (followAlly(u, dt)) return; }
  if (u.d.summon) summonTick(u, dt);
  if (u.d.pulse || u.abPulse) pulseTick(u, dt);
  if (u.d.viral) viralTick(u, dt);
  if (u.d.teamFight) teamFightTick(u, dt);
  if (u.d.hack) hackTick(u, dt);
  if (u.d.taunt) tauntTick(u, dt);
  if (u.d.shieldUp) shieldUpTick(u, dt);
  if (u.d.action) actionTick(u, dt);
  if (u.type === 'bunny' && bunnyJump(u, dt)) return;
  if (u.d.leap && !(u.confT > 0) && leapTick(u, dt)) return;   // v0.9.15: mata-sanadores
  u.retarget -= dt;
  if (!targetable(u.target) || u.retarget <= 0) { u.target = acquire(u); u.retarget = 0.3; }
  const t = u.target; if (!t) { u.moving = false; return; }
  if (u.d.blink) blinkTick(u, t, dt);
  if (edgeDist(u, t) <= rangeOf(u)) {
    u.moving = false; u.chaseT = 0; if (Math.abs(t.x - u.x) > 2) u.face = t.x > u.x ? 1 : -1;
    if (u.atkT <= 0 && !(u.disarmT > 0)) { attack(u, t); u.atkT = u.d.cd * cdMult(u); }   // v0.9.15: con pulgas no ataca
  } else {
    // v0.9.15: si persigue a una unidad más de 4 s sin alcanzarla, la deja estar 5 s y sigue con lo suyo (antes se iban muy lejos)
    if (t.kind === 'unit') { if (u.chaseOf !== t) { u.chaseOf = t; u.chaseT = 0; } u.chaseT += dt; if (u.chaseT > 4) { u.ign = t; u.ignT = 5; u.chaseT = 0; u.target = acquire(u); u.retarget = 0.3; return; } }
    moveToward(u, t.x, t.y, dt); if (u.atkT < 0.25) u.atkT = 0.25;
  }
}
// NecroLord levanta esqueletos; CyberMarine pide drones del cielo
function summonTick(u, dt) {
  u.sumT -= dt; if (u.sumT > 0) return; u.sumT = u.d.summonCd;
  const back = u.team === 'p' ? 16 : -16, drop = u.d.summonDrop;
  spawnShare = u.d.summonN;
  for (let i = 0; i < u.d.summonN; i++) {
    const s = spawnUnit(u.team, u.d.summon, clamp(u.x + (i ? 20 : -20), 24, W - 24), u.y + back);
    s.summon = true; s.labelT = 0;
    if (drop) s.deployT = s.deployMax = 0.6; else { s.rising = true; s.deployT = s.deployMax = 0.5; }
  }
  spawnShare = 1;
  if (drop) { ring(u.x, u.y + back, 10, 50, 'rgba(34,227,255,.9)', 0.5, 5); addNum(u.x, u.y, topOf(u) + 18, '¡ORBITAL DROP!', '#7df3ff', 15); play('deploy', 0.7); }
  else { ring(u.x, u.y + back, 10, 50, 'rgba(94,242,160,.9)', 0.5, 5); puff(u.x, u.y + back, 10, '#7dffb8', 40, 6, true); addNum(u.x, u.y, topOf(u) + 18, '¡LEVANTAOS!', '#7dffb8', 15); play('summon'); }
}
// onda de área que aturde: Banshee (grito), Medusa (piedra), ChonkCat (se sienta)
function pulseTick(u, dt) {
  u.pulseT -= dt; if (u.pulseT > 0) return;
  const P = u.d.pulse || u.abPulse; const hit = units.filter(o => o.alive && o.team !== u.team && o.deployT <= 0 && !o.jump && !o.immuneCC && dst(o, u) - o.r <= P.r);
  if (!hit.length) { u.pulseT = 0.4; return; }
  for (const o of hit) { o.stunT = Math.max(o.stunT, P.stun); o.stunKind = P.kind; if (P.dmg) hurt(o, P.dmg * dmgMult(u), u, 'aoe'); }
  for (let i = 0; i < 3; i++) parts.push({ type: 'ring', x: u.x, y: u.y, z: 0, r0: 8 + i * 6, r1: P.r * (1 + i * 0.12), color: P.color, life: 0.45 + i * 0.1, max: 0.45 + i * 0.1, lw: 4, ground: true, circ: true });
  if (P.kind === 'stone') for (const o of hit) chips(o.x, o.y, topOf(o) * 0.5, 4, ['#9aa3a0', '#c9cfc6'], 'chip', 3);
  if (P.dmg) { puff(u.x, u.y, 14, '#efe2c4', 80, 8, true); shake(6); }
  addNum(u.x, u.y, topOf(u) + 18, P.text, P.tc, 15); play(P.sfx);
  u.pulseT = P.cd;
}
// MemeLord: cada pocos segundos juega una carta al azar
const VIRAL = { heal: ['¡CARTA: CURA!', '#8cf05a'], stun: ['¡CARTA: ATURDIR!', '#ffe14d'], fire: ['¡CARTA: FUEGO!', '#ff9a3c'], dogs: ['¡CARTA: PERRITOS!', '#ffcf8a'] };
function viralTick(u, dt) {
  u.viralT -= dt; if (u.viralT > 0) return;
  const foes = units.filter(o => o.team !== u.team && targetable(o) && dst(o, u) < 150);
  const fs = structs.find(s => s.alive && s.team !== u.team && edgeDist(u, s) < 120);
  if (!foes.length && !fs) { u.viralT = 0.5; return; }
  const hurtAllies = units.some(a => a.alive && a.team === u.team && a.deployT <= 0 && a.hp < a.maxHp * 0.7 && dst(a, u) < 130);
  let opts = foes.length ? ['stun', 'fire', 'dogs'] : ['fire', 'dogs']; if (hurtAllies) opts.push('heal', 'heal');
  const k = spick(opts);
  parts.push({ type: 'card', x: u.x, y: u.y, z: topOf(u) + 30, k, life: 1.1, max: 1.1 });
  if (k === 'heal') {
    for (const a of units) if (a.alive && a.team === u.team && a.deployT <= 0 && dst(a, u) < 130) { const amt = Math.min(60, a.maxHp - a.hp); a.hp += amt; if (amt >= 4) addNum(a.x + rand(-5, 5), a.y, topOf(a) * 0.75 + 4, '+' + Math.round(amt), '#8cf05a', 13); }
    ring(u.x, u.y, 10, 130, 'rgba(123,224,74,.85)', 0.5, 5, true); play('heal');
  } else if (k === 'stun') {
    for (const o of foes) if (dst(o, u) - o.r < 110) { o.stunT = Math.max(o.stunT, 1.2); o.stunKind = 'daze'; }
    ring(u.x, u.y, 10, 110, 'rgba(255,225,77,.9)', 0.5, 5, true); play('wail');
  } else if (k === 'fire') {
    const tg = targetable(u.target) && dst(u, u.target) < 170 ? u.target : foes[0] || fs;
    const pr = shoot(u, tg, 'fireball', 80 * dmgMult(u), 'aoe'); pr.splash = 55;
  } else {
    spawnShare = 2; for (let i = 0; i < 2; i++) { const s = spawnUnit(u.team, 'suchdog', clamp(u.x + (i ? 18 : -18), 24, W - 24), u.y + (u.team === 'p' ? -14 : 14)); s.summon = true; s.labelT = 0; s.deployT = s.deployMax = 0.45; }
    spawnShare = 1; play('deploy', 0.7);
  }
  addNum(u.x, u.y, topOf(u) + 16, VIRAL[k][0], VIRAL[k][1], 14);
  u.viralT = u.d.viral.cd;
}
// EpicChampion: ¡Team Fight! — los aliados cercanos golpean ya, con +50 %
function teamFightTick(u, dt) {
  u.tfT -= dt; if (u.tfT > 0) return;
  const R = u.d.teamFight.r;
  const engaged = units.some(o => o.team !== u.team && targetable(o) && dst(o, u) < R + 20) || (u.target && u.target.kind === 'struct' && edgeDist(u, u.target) <= u.d.range + 6);
  if (!engaged) { u.tfT = 0.5; return; }
  for (const a of units) if (a.alive && a.team === u.team && a.deployT <= 0 && !a.d.healer && dst(a, u) <= R) { a.atkT = Math.min(a.atkT, 0); a.tfBoost = true; ring(a.x, a.y, 4, a.r * 2, 'rgba(255,203,61,.9)', 0.35, 3); }
  ring(u.x, u.y, 10, R, 'rgba(255,203,61,.95)', 0.5, 6, true); addNum(u.x, u.y, topOf(u) + 20, '¡TEAM FIGHT!', '#ffcb3d', 17); play('horn');
  u.tfT = u.d.teamFight.cd;
}
// HackerKid: deja una torre sin disparar unos segundos
function hackTick(u, dt) {
  u.hackT -= dt; if (u.hackT > 0) return;
  let best = null, bd = u.d.hack.r;
  for (const s of structs) if (s.alive && s.team !== u.team && s.hackedT <= 0) { const d = edgeDist(u, s); if (d < bd) { bd = d; best = s; } }
  if (!best) { u.hackT = 0.5; return; }
  best.hackedT = u.d.hack.t; best.cur = null;
  parts.push({ type: 'beam', x0: u.x, y0: u.y, z0: topOf(u) * 0.6, x1: best.x, y1: best.y, z1: topOf(best) * 0.6, color: '#7be04a', life: 0.4, max: 0.4 });
  addNum(best.x, best.y, topOf(best) + 20, '¡HACKEADO!', '#7be04a', 15); play('hack');
  u.hackT = u.d.hack.cd;
}
// CyberNinja: se teletransporta hacia su objetivo
function blinkTick(u, t, dt) {
  u.blinkT -= dt; if (u.blinkT > 0) return;
  const gap = edgeDist(u, t) - u.d.range;
  if (gap < 25 || gap > u.d.sight + 40 || (u.y < RIVER.y) !== (t.y < RIVER.y)) return;
  const d = dst(u, t) || 1, step = Math.min(u.d.blink.dist, gap + 4);
  const BK = u.d.blink; puff(u.x, u.y, 8, BK.col || '#ff3df0', 40, 5, false, 12);
  u.x += (t.x - u.x) / d * step; u.y += (t.y - u.y) / d * step; u.face = t.x > u.x ? 1 : -1;
  ring(u.x, u.y, 4, 30, BK.ring || 'rgba(34,227,255,.9)', 0.3, 4); play('blink'); if (BK.txt && Math.random() < 0.5) addNum(u.x, u.y, topOf(u) + 16, BK.txt, BK.col, 13);
  u.blinkT = u.d.blink.cd; u.atkT = Math.min(u.atkT, 0.1);
}
// v0.9.13: VikingoPerdido levanta un muro de escudos: barrera dorada para él y sus aliados cercanos
function shieldUpTick(u, dt) {
  u.shUpT = (u.shUpT == null ? 2 : u.shUpT) - dt; if (u.shUpT > 0) return;
  const D = u.d.shieldUp, engaged = units.some(o => o.team !== u.team && targetable(o) && dst(o, u) < D.r + 40) || (u.target && u.target.kind === 'struct' && edgeDist(u, u.target) <= rangeOf(u) + 10);
  if (!engaged) { u.shUpT = 0.5; return; }
  const amt = Math.round(D.amt * (u.mLvl || 1));
  for (const a of units) if (a.alive && a.team === u.team && a.deployT <= 0 && !a.jump && dst(a, u) <= D.r) { a.bshield = Math.max(a.bshield || 0, amt); a.bshT = D.t; ring(a.x, a.y, 4, a.r * 2.2, 'rgba(255,203,61,.9)', 0.35, 3); }
  ring(u.x, u.y, 10, D.r, 'rgba(255,203,61,.95)', 0.5, 6, true); addNum(u.x, u.y, topOf(u) + 20, '¡MURO DE ESCUDOS!', '#ffcb3d', 15); play('shield'); play('horn');
  if (u.team === 'p') chatEv('shieldwall', null, null, 0.35, 15);
  u.shUpT = D.cd;
}
// v0.9.13: LaDirectora grita ¡ACCIÓN!: sus aliados cercanos atacan más rápido y corren más durante unos segundos
function actionTick(u, dt) {
  u.actCd = (u.actCd == null ? 2.5 : u.actCd) - dt; if (u.actCd > 0) return;
  const A = u.d.action, engaged = units.some(o => o.team !== u.team && targetable(o) && dst(o, u) < A.r + 60) || (u.target && u.target.kind === 'struct' && edgeDist(u, u.target) <= rangeOf(u) + 10);
  if (!engaged) { u.actCd = 0.5; return; }
  for (const a of units) if (a.alive && a.team === u.team && a.deployT <= 0 && dst(a, u) <= A.r) { a.actT = A.t; ring(a.x, a.y, 4, a.r * 2, 'rgba(255,154,184,.9)', 0.35, 3); }
  ring(u.x, u.y, 10, A.r, 'rgba(255,154,184,.95)', 0.5, 6, true); addNum(u.x, u.y, topOf(u) + 20, '¡ACCIÓN!', '#ff9ab8', 17);
  parts.push({ type: 'clapper', x: u.x, y: u.y, z: topOf(u) + 36, life: 0.9, max: 0.9 }); play('card');
  if (u.team === 'p') chatEv('action', null, null, 0.35, 15);
  u.actCd = A.cd;
}
// v0.9.13: LicenciaBot: su licencia caduca y desaparece (no cuenta como baja)
function expireUnit(u) {
  u.alive = false; u.hp = 0;
  parts.push({ type: 'stamp', x: u.x, y: u.y, z: topOf(u) + 12, txt: 'CADUCADA', color: '#ff3348', life: 1.1, max: 1.1 });
  puff(u.x, u.y, 10, '#c7d2fe', 50, 7, false, topOf(u) * 0.4); play('poof');
  if (u.team === 'e') chatEv('expire', null, null, 0.6, 12);
}
// TrollBot: se ríe de vez en cuando (la provocación está en acquire y en las torres)
function tauntTick(u, dt) {
  u.tauntT -= dt; if (u.tauntT > 0) return;
  if (!units.some(o => o.team !== u.team && targetable(o) && dst(o, u) < u.d.taunt.r)) { u.tauntT = 0.6; return; }
  addNum(u.x, u.y, topOf(u) + 16, '¡JAJAJA!', '#7be04a', 14); ring(u.x, u.y, 8, u.d.taunt.r, 'rgba(123,224,74,.6)', 0.5, 3, true); play('laugh');
  u.tauntT = 6;
}
// los sanadores (cono, curar, a quién siguen y qué hacen solos) están en 06f-sanadores.js (v0.9.72)
function bunnyJump(u, dt) {
  if (u.jump) {
    const j = u.jump; j.t += dt; const k = Math.min(1, j.t / j.dur);
    u.x = lerp(j.x0, j.x1, k); u.y = lerp(j.y0, j.y1, k); u.z = dsin(Math.PI * k) * j.h; u.spin = k * Math.PI * 2 * u.face;
    if (k >= 1) {
      u.jump = null; u.z = 0; u.spin = 0; u.moving = false;
      const jd = u.d.jumpDmg * dmgMult(u);
      for (const o of units) if (o.alive && o.team !== u.team && hyp(o.x - u.x, o.y - u.y) - o.r <= u.d.jumpR) { const d = hyp(o.x - u.x, o.y - u.y) || 1; o.x += (o.x - u.x) / d * 16; o.y += (o.y - u.y) / d * 16; hurt(o, jd, u, 'aoe'); }
      for (const s of structs) if (s.alive && s.team !== u.team && hyp(s.x - u.x, s.y - u.y) - s.r <= u.d.jumpR) hurt(s, jd, u, 'aoe');
      ring(u.x, u.y, 10, u.d.jumpR * 1.15, 'rgba(212,60,255,.95)', 0.45, 7); ring(u.x, u.y, 6, u.d.jumpR * 0.7, 'rgba(255,255,255,.9)', 0.3, 4);
      puff(u.x, u.y, 18, '#e9dcc0', 90, 9, true); chips(u.x, u.y, 4, 10, ['#6eb646', '#8b5530', '#d9b77e'], 'chip', 4);
      addNum(u.x, u.y, 90, '¡CHAOS JUMP!', '#f3a6ff', 20); flashAt(u.x, u.y, 10, 95, '212,60,255', 0.35); screenFlash(0.1);
      shake(9); play('slam');
    }
    return true;
  }
  u.jumpCd -= dt;
  if (u.jumpCd > 0) return false;
  let best = null, bestScore = 0;
  for (const o of units) {
    if (o.team === u.team || !targetable(o)) continue;
    const d = dst(u, o); if (d > u.d.jumpRange) continue;
    let sc = 0.001 * (u.d.jumpRange - d);
    for (const q of units) if (q.alive && q.team !== u.team && hyp(q.x - o.x, q.y - o.y) < u.d.jumpR) sc += 1;
    if (sc > bestScore) { bestScore = sc; best = o; }
  }
  if (!best) for (const s of structs) if (s.alive && s.team !== u.team && edgeDist(u, s) < 90) best = s;
  if (!best) { u.jumpCd = 0.5; return false; }
  const ang = datan2(u.y - best.y, u.x - best.x); const off = best.kind === 'struct' ? best.r + u.r - 4 : 0;
  u.jump = { x0: u.x, y0: u.y, x1: best.x + dcos(ang) * off, y1: best.y + dsin(ang) * off, t: 0, dur: 0.7, h: 95 };
  u.face = u.jump.x1 > u.x ? 1 : -1; u.jumpCd = u.d.jumpCd * (u.jumpCdM || 1); play('jump');
  return true;
}
// humo de las ruinas de un edificio caído (partículas); el arte pintado lo sustituye por su vídeo de humo (pintado/derrumbe.js)
function ruinSmoke(s, dt) {
  s.smokeT -= dt; if (s.smokeT > 0) return;
  s.smokeT = rand(0.25, 0.5); parts.push({ type: 'smoke', x: s.x + rand(-12, 12), y: s.y, z: rand(6, 16), vx: rand(-4, 4), vy: 0, vz: rand(14, 24), g: 0, life: rand(1.2, 1.8), max: 1.8, size: rand(5, 10) });
}
function updateStruct(s, dt) {
  s.hitT = Math.max(0, s.hitT - dt); s.recoil = Math.max(0, s.recoil - dt); s.castT = Math.max(0, s.castT - dt);
  if (!s.alive) { if (!s.hidden) ruinSmoke(s, dt); return; }
  if (s.hackedT > 0) { s.hackedT -= dt; return; }
  s.atkT -= dt; if (s.atkT > 0) return;
  const seen = u => targetable(u) && !(u.olvT > 0);   // v0.9.13: Nostalgia
  let best = seen(s.cur) && edgeDist(s, s.cur) <= s.range ? s.cur : null;
  if (!best) { let bd = Infinity; for (const u of units) if (u.team !== s.team && seen(u)) { const d = edgeDist(s, u); if (d <= s.range && d < bd) { bd = d; best = u; } } }
  for (const u of units) if (u.team !== s.team && u.d.taunt && seen(u) && edgeDist(s, u) <= s.range) { best = u; break; }
  if (!best) return;
  s.cur = best; s.atkT = s.cd; s.recoil = 0.15;
  shoot(s, best, SKINS[s.skin].shot[s.role === 'tower' ? 0 : 1], s.dmg);
}
function updateBoss(dt) {
  const b = bases.e; if (!b.alive || !G.bossOn) return;
  const D = G.diffCfg, nm = G.bossName;
  const ph = ownerOf() === 'phony', ia = ownerOf() === 'iahorro', own = ownerName();
  if (!S.e.phase2 && b.hp < b.maxHp * 0.5) { S.e.phase2 = true; S.e.bossT = Math.min(S.e.bossT, 3); banner(ia ? 'FASE 2: SUSTITUCIÓN TOTAL' : ph ? 'FASE 2: SUBIDA DE PRECIOS' : 'FASE 2: DESPIDOS MASIVOS', `${nm} está a media vida y se ha enfadado`, 'enemy'); play('womp'); chatBurst('phase2', 2); }
  if (b.hackedT > 0) return;   // hackeado: tampoco lanza habilidades
  S.e.bossT -= dt; if (S.e.bossT > 0) return;
  const near = units.filter(u => u.alive && u.team === 'p' && u.y < RIVER.y + 30 && !u.jump && u.deployT <= 0 && !u.immuneBoss);
  const all = units.filter(u => u.alive && u.team === 'p' && !u.jump && u.deployT <= 0 && !u.immuneBoss);
  let cast = null;
  if (S.e.phase2 && S.e.nextDespido && all.length) cast = 'despido';
  else if (near.length) cast = 'entierro';
  else if (S.e.phase2 && all.length) cast = 'despido';
  if (!cast) { S.e.bossT = 1; return; }
  b.castT = 0.9; ring(b.x, b.y, 20, 260, 'rgba(255,51,72,.8)', 0.7, 6); if (cast === 'entierro') chatEv('stun', null, null, 0.75, 6); else if (Math.random() < 0.6) chatSay('boss');
  if (cast === 'entierro') {
    for (const u of near) { u.stunT = D.stun; u.stunKind = ph || ia ? 'net' : 'ip'; puff(u.x, u.y, 6, '#9fb3d6', 30, 5); }
    if (ia) banner(G.efac === 'iahorro' ? 'ACTUALIZACIÓN OBLIGATORIA' : 'ORDEN DE IAHORRO', `${nm} ha dejado «actualizando» a tus unidades de su lado`, 'enemy');
    else if (ph) banner(G.efac === 'phony' ? '¡SERVIDORES EN MANTENIMIENTO!' : 'ORDEN DE PHONY', `${nm} ha dejado sin conexión a tus unidades de su lado`, 'enemy');
    else banner(G.efac === 'microblizz' ? '¡JUEGO CERRADO!' : 'ORDEN DE MICROBLIZZ', `${nm} ha congelado a tus unidades de su lado`, 'enemy');
    play('womp');
  } else {
    for (const u of all) parts.push({ type: 'env', k: ph ? 'lic' : 'env', tgt: u, x: u.x, y: u.y, z: 170, t: srand(-0.25, 0), dur: 0.6, dmg: D.despido, life: 2, max: 2, rot: rand(-0.4, 0.4) });
    if (ia) banner('SUSTITUIDOS POR IA', G.efac === 'iahorro' ? 'IAhorro quiere cambiar a todas tus unidades por bots' : 'IAhorro le obliga a sustituir a todas tus unidades', 'enemy');
    else if (ph) banner('LICENCIAS REVOCADAS', G.efac === 'phony' ? 'Phony borra la licencia de todas tus unidades' : 'Phony le obliga a revocar la licencia de todas tus unidades', 'enemy');
    else banner('DESPIDOS MASIVOS', G.efac === 'microblizz' ? 'Carta de despido para todas tus unidades' : `${own} le obliga a despedir a todas tus unidades`, 'enemy');
    play('despido');
  }
  S.e.nextDespido = S.e.phase2 ? cast !== 'despido' : true;
  S.e.bossT = S.e.phase2 ? D.bossCd * 0.8 : D.bossCd;
}
function separate() {
  const n = units.length;
  for (let i = 0; i < n; i++) {
    const a = units[i]; if (!a.alive || a.jump || a.clipT > 0) continue;   // con Clipping atraviesa a los demás
    for (let j = i + 1; j < n; j++) {
      const b = units[j]; if (!b.alive || b.jump || b.clipT > 0) continue;
      let dx = b.x - a.x, dy = b.y - a.y; const min = (a.r + b.r) * 0.9;
      if (dx > min || dx < -min || dy > min || dy < -min) continue;
      let d = hyp(dx, dy); if (d >= min) continue;
      if (d < 0.01) { dx = srnd() - 0.5; dy = srnd() - 0.5; d = hyp(dx, dy); }
      const push = (min - d) * 0.5; const ma = a.r * a.r, mb = b.r * b.r; const wa = mb / (ma + mb), wb = ma / (ma + mb);
      a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa; b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
    }
    for (const s of structs) { if (!s.alive) continue; const dx = a.x - s.x, dy = a.y - s.y; const d = hyp(dx, dy) || 0.01; const min = a.r + s.r * 0.82; if (d < min) { a.x = s.x + (dx / d) * min; a.y = s.y + (dy / d) * min; } }
  }
}
function constrain(u) {
  u.x = clamp(u.x, BOUNDS.x0 + u.r * 0.5, BOUNDS.x1 - u.r * 0.5); u.y = clamp(u.y, BOUNDS.y0, BOUNDS.y1);
  const m = u.r * 0.3;
  if (!RIVER_OPEN && u.y > RIVER.top - m && u.y < RIVER.bottom + m) {
    const bx = nearestBridge(u.x); const lim = BRIDGE_HALF - u.r * 0.55;
    if (Math.abs(u.x - bx) <= BRIDGE_HALF + 3) u.x = clamp(u.x, bx - lim, bx + lim);
    else u.y = u.y < RIVER.y ? RIVER.top - m : RIVER.bottom + m;
  }
}

;
// Fans of Rumble · Sanadores (MeerCat, SnackMom, TechDroid, Modder, SoporteBot, PayPlus…): su cono, a quién curan y qué hacen cuando van solos.
// Venían de 06d-unidades.js. v0.9.72:
// · también curan las torres y la sede de su equipo (igual que a una unidad: si están dentro del cono y les falta vida);
// · a quién siguen: primero los que pelean cuerpo a cuerpo; a los de distancia (que ya van atrás) solo si no hay otro;
// · si no hay a quién seguir, ya no van solos al puente: se ponen detrás de su torre más tocada y la curan (o esperan a salvo detrás de una torre).
'use strict';
const healFwd = u => (u.team === 'p' ? -Math.PI / 2 : Math.PI / 2);   // hacia el rival
const HEAL_RANGED_PEN = 70;   // cuánto menos apetece seguir a una unidad de distancia
const HEAL_TOWER_BACK = 40;   // a qué distancia se pone detrás de la torre que cura
// a quién apunta el cono: la unidad que sigue o el edificio que cura; si no, hacia delante
function healAim(u, dt) {
  const f = u.follow && u.follow.alive ? u.follow : u.healTgt && u.healTgt.alive ? u.healTgt : null;
  const ta = f && dst(f, u) > 8 ? datan2(f.y - u.y, f.x - u.x) : healFwd(u);
  if (u.healAng === undefined) { u.healAng = ta; return; }
  let d = ta - u.healAng; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  u.healAng += d * Math.min(1, dt * 6);
}
// ¿está dentro del cono de curación? (delante, a menos de su alcance; ni ella misma ni lo que tiene al lado)
function inHealCone(u, a) {
  const dx = a.x - u.x, dy = a.y - u.y, d = hyp(dx, dy); if (d < 4 || d > u.d.healR + a.r * 0.5) return false;
  const an = u.healAng === undefined ? healFwd(u) : u.healAng;
  return (dx * dcos(an) + dy * dsin(an)) / d >= HEAL_COS;
}
function healOne(u, a) {
  const amt = Math.min(u.d.heal, a.maxHp - a.hp); a.hp += amt;
  // v0.9.9: que se vea a quién cura: rayo verde, círculo y «+N» más grande
  parts.push({ type: 'beam', x0: u.x, y0: u.y, z0: topOf(u) * 0.6, x1: a.x, y1: a.y, z1: topOf(a) * 0.5, color: '#8cf05a', life: 0.5, max: 0.5 });
  ring(a.x, a.y, 4, a.r * 2.2, 'rgba(140,240,90,.9)', 0.4, 3);
  if (amt >= 1) addNum(a.x + rand(-5, 5), a.y, topOf(a) * 0.75 + 4, '+' + Math.round(amt), '#8cf05a', 16);
}
function healPulse(u, dt) {
  u.healT = (u.healT === undefined ? 0.6 : u.healT) - dt; if (u.healT > 0) return;
  u.healT = u.d.healCd; let any = false;
  for (const a of units) {
    if (a === u || !a.alive || a.team !== u.team || a.deployT > 0 || a.jump || a.hp >= a.maxHp || !inHealCone(u, a)) continue;
    healOne(u, a); any = true;
  }
  for (const s of structs) {   // v0.9.72: las torres y la sede de su equipo también
    if (!s.alive || s.team !== u.team || s.hp <= 0 || s.hp >= s.maxHp || !inHealCone(u, s)) continue;
    const antes = s.hp; healOne(u, s); any = true;
    if (u.team === 'p') stat('towerheal', Math.round(s.hp - antes));   // v0.9.112: para el logro «Mantenimiento de edificios»
  }
  if (!any) return;
  u.healGlowT = G.t;   // v0.9.18: enciende el cono un momento
  if (u.team === 'p') chatEv('heal', null, null, 0.18, 15);
  parts.push({ type: 'cone', x: u.x, y: u.y, z: 0, a: u.healAng === undefined ? healFwd(u) : u.healAng, r0: 14, r1: u.d.healR, color: 'rgba(150,245,120,.4)', life: 0.6, max: 0.6, lw: 2, ground: true });
  for (let i = 0; i < 4; i++) parts.push({ type: 'plus', x: u.x + rand(-22, 22), y: u.y + rand(-6, 6), z: rand(10, 30), vx: 0, vy: 0, vz: 26, g: 0, life: 0.8, max: 0.8 });
  flashAt(u.x, u.y, 12, 40, '120,255,140', 0.3);
  play('heal');
}
// v0.9.9: la curandera va detrás de sus aliados (primero los heridos y los cercanos, nunca delante del grupo)
// v0.9.14: a más distancia (HEAL_BACK) y recordando a quién sigue, para apuntarle el cono
// v0.9.72: prefiere a los de cuerpo a cuerpo y, si está sola, cura las torres desde detrás (nunca va sola al puente)
function followAlly(u, dt) {
  const home = u.team === 'p' ? 1 : -1; let best = null, bs = -Infinity;
  for (const a of units) {
    if (a === u || !a.alive || a.team !== u.team || a.deployT > 0 || a.d.healer || a.d.kamikaze || a.jump || dst(a, u) > 230) continue;   // v0.9.15: solo aliados cercanos
    const sc = (1 - a.hp / a.maxHp) * 150 - dst(a, u) * 0.5 - Math.abs(a.x - u.x) * 0.3 + a.y * home * 0.2 - (a.d.buildings ? 40 : 0) - (a.d.ranged ? HEAL_RANGED_PEN : 0);
    if (sc > bs) { bs = sc; best = a; }
  }
  u.follow = best;
  if (best) {
    u.healTgt = null;
    const tx = clamp(best.x, 24, W - 24), ty = clamp(best.y + home * HEAL_BACK, BOUNDS.y0, BOUNDS.y1);
    if (hyp(tx - u.x, ty - u.y) > 10) moveToward(u, tx, ty, dt); else { u.moving = false; if (Math.abs(best.x - u.x) > 3) u.face = best.x > u.x ? 1 : -1; }
    return true;
  }
  if (units.some(o => o.alive && o.team !== u.team && targetable(o) && dst(o, u) < u.d.sight)) { u.healTgt = null; return false; }   // la atacan: se defiende
  // sola: la torre (o la sede) de su equipo a la que más vida le falta; si ninguna está tocada, la torre más cercana, para esperar a salvo
  const mine = structs.filter(s => s.alive && s.team === u.team && s.hp > 0);
  let tgt = null, falta = 0;
  for (const s of mine) { const f = s.maxHp - s.hp; if (f > falta) { falta = f; tgt = s; } }
  const hurt = !!tgt;
  if (!tgt) for (const s of mine) if (s.role === 'tower' && (!tgt || dst(s, u) < dst(tgt, u))) tgt = s;
  u.healTgt = hurt ? tgt : null;
  if (!tgt) { u.moving = false; return true; }
  const tx = clamp(tgt.x, 24, W - 24), ty = clamp(tgt.y + home * (tgt.r + HEAL_TOWER_BACK), BOUNDS.y0, BOUNDS.y1);
  if (hyp(tx - u.x, ty - u.y) > 10) moveToward(u, tx, ty, dt); else u.moving = false;
  return true;
}

;
// Fans of Rumble · Combate (5/5): la IA rival, el final de la partida, el bucle de juego y los efectos de muerte
'use strict';

/* ---------- enemy brain (also drives your side in autoplay tests) ---------- */
function chooseLane(team) {
  const t = towers[other(team)];
  if (!t[0].alive && t[1].alive) return 0; if (!t[1].alive && t[0].alive) return 1;
  const a = t[0].alive ? t[0].hp / t[0].maxHp : 0, b = t[1].alive ? t[1].hp / t[1].maxHp : 0;
  if (Math.abs(a - b) > 0.15) return a < b ? 0 : 1;
  return srnd() < 0.5 ? 0 : 1;
}
function aiUpdate(team, dt) {
  const A = AI[team]; A.think -= dt; if (A.think > 0) return;
  const D = G.diffCfg; A.think = team === 'e' ? srand(D.think[0], D.think[1]) : srand(0.6, 1.2);
  const me = S[team], foe = other(team); const cards = team === 'e' ? CFG.enemyCards : CFG.cards; const zone = ZONE[team];
  if (aiSpell(team, me.deck.filter(isSpell).map(k => ({ k, slot: -2 })), (c, x, y) => doDeploy(team, c.k, x, y))) return;   // v0.9.15
  const can = k => me.deck.includes(k) && me.chaos >= cards[k].cost && canDeploy(team, k);
  const myHalf = u => (team === 'e' ? u.y < RIVER.y + 24 : u.y > RIVER.y - 24);
  const myBase = bases[team];
  const threats = units.filter(u => u.alive && u.team === foe && u.deployT <= 0 && u.stealthT <= 0 && myHalf(u)).sort((a, b) => dst(a, myBase) - dst(b, myBase));
  if (threats.length) {
    const t = threats[0];
    const mine = units.filter(u => u.alive && u.team === team && !u.d.buildings && dst(u, t) < 130).length;
    if (mine < threats.length + 1) {
      const pref = team === 'e' ? (t.hp > 300 ? ['starbot', 'becario'] : ['becario', 'starbot']) : ['squirrel', 'fox', 'bunny'];
      const k = pref.find(can);
      if (k) { const x = clamp(t.x + srand(-20, 20), 34, W - 34), y = clamp(t.y + (team === 'e' ? -70 : 70), zone.y0 + 8, zone.y1 - 8); doDeploy(team, k, x, y); }
      return;
    }
  }
  if (!A.plan) {
    const plans = team === 'e' ? [['fallen', 'starbot'], ['becario', 'starbot'], ['fallen', 'becario'], ['starbot', 'becario', 'becario']] : [['bunny', 'squirrel'], ['fox', 'squirrel'], ['squirrel', 'fox', 'squirrel']];
    const ok = plans.map(pl => pl.filter(k => me.deck.includes(k))).filter(pl => pl.length);
    A.plan = { seq: (ok.length ? spick(ok) : [me.deck[0]]).slice(), lane: chooseLane(team), wait: srand(6, 9.5), started: false };
  }
  const P = A.plan; const k = P.seq[0];
  if (!canDeploy(team, k)) { P.seq.shift(); if (!P.seq.length) A.plan = null; return; }
  const total = P.seq.reduce((a, c) => a + cards[c].cost, 0);
  if (me.chaos < cards[k].cost) return;
  if (P.started || me.chaos >= Math.min(P.wait, total) || me.chaos >= CFG.chaosMax - 0.3) {
    const bx = laneBridge(P.lane); const tank = k === 'fallen' || k === 'bunny';
    const y = ZonaDespliegue.frente(team, zonaTorres(team)[P.lane], team === 'e' ? 330 : 495, team === 'e' ? 296 : 530), sp = snapSpot(team, clamp(bx + srand(-16, 16), 34, W - 34), P.started && !tank ? y.detras : y.delante);
    doDeploy(team, k, sp.x, sp.y);
    P.started = true; P.seq.shift(); if (!P.seq.length) A.plan = null;
  }
}
// B (lee el campo): contra qué papel te conviene responder, según lo que tengas más en el campo
const CONTRA = { tank: ['assassin', 'control', 'buster'], swarm: ['control', 'ranged', 'buster', 'tank'], ranged: ['assassin', 'swarm', 'buster'], support: ['assassin', 'swarm', 'buster'], assassin: ['tank', 'support', 'ranged'], control: ['buster', 'assassin', 'swarm'], buster: ['tank', 'swarm', 'control'] };
function foeRoleDom(team) {
  const foe = other(team), cuenta = {};
  for (const u of units) if (u.alive && u.team === foe && u.deployT <= 0 && ROLES[u.type]) cuenta[ROLES[u.type]] = (cuenta[ROLES[u.type]] || 0) + 1;
  let dom = null, best = 0; for (const r in cuenta) if (cuenta[r] > best) { best = cuenta[r]; dom = r; }
  return dom;
}
// B (reparte): el carril donde tienes menos unidades; si están igual, el de la torre más débil
function laneLess(team) {
  const foe = other(team), n = [0, 1].map(l => units.filter(u => u.alive && u.team === foe && u.deployT <= 0 && Math.abs(u.x - laneBridge(l)) < 90).length);
  if (n[0] !== n[1]) return n[0] < n[1] ? 0 : 1;
  return chooseLane(team);
}
// IA por papeles (tanque, enjambre, distancia...): juega cualquier mazo. La usan los rivales y el modo automático de pruebas.
// v3: con tácticas según la dificultad (06g-ia-tacticas.js): castigo, hechizos con paciencia, ataque combinado, espera y presión en dos carriles
function aiGeneric(team, dt) {
  const A = AI[team], niv = aiNivel(team);
  if (niv) aiEstima(team, dt);   // cada tick: cuánto CAOS te queda, calculado como lo haría una persona
  A.think -= dt; if (A.think > 0) return;
  const D = G.diffCfg; A.think = team === 'e' ? srand(D.think[0], D.think[1]) : srand(0.6, 1.2);
  const me = S[team], foe = other(team), F = FACTIONS[facOf(team)], zone = ZONE[team], dir = team === 'p' ? 1 : -1;
  const avail = me.hand.map((k, i) => ({ k, slot: i })).filter(a => a.k);   // v1: la IA juega con la misma mano de 4 que el jugador (sin huecos si su mazo tiene menos de 4)
  if (F.leader && canDeploy(team, F.leader)) avail.push({ k: F.leader, slot: -1 });
  const find = roles => { for (const role of roles) { const c = avail.find(a => ROLES[a.k] === role && me.chaos >= cardDef(a.k).cost); if (c) return c; } return null; };
  const go = (c, x, y) => playCard(team, team === 'e' && !me.queue.length ? -2 : c.slot, c.k, x, y);   // gasta la carta y la rota en la mano, igual que tú (sin cola, con mazos de 4 o menos, la carta no se va de la mano)
  // v2: los hechizos de la IA salen de su mazo (no de la mano), así no se quedan atascados esperando un objetivo
  const hechizos = team === 'p' ? [] : sshuffle(me.deck.filter(k => isSpell(k)).map(k => ({ k, slot: -2 })));
  if (aiSpell(team, avail.concat(hechizos), go, AI_PACIENCIA[niv])) return;   // v0.9.15: hechizos (sobre todo contra tus sanadores); v3: con paciencia desde Normal
  const myHalf = u => (team === 'e' ? u.y < RIVER.y + 24 : u.y > RIVER.y - 24);
  const bh = team === 'e' && G.mode === 'boss' && !!G.bossDiff && G.bossDiff !== 'n';
  const hard = bh || (team === 'e' && G.mode === 'camp' && cdHard(G.cdiff)), myth = hard && (bh ? G.bossDiff === 'm' : G.cdiff === 'm');
  const threats = units.filter(u => u.alive && u.team === foe && u.deployT <= 0 && u.stealthT <= 0 && myHalf(u)).sort((a, b) => dst(a, bases[team]) - dst(b, bases[team]));
  if (threats.length) {
    // defiende si la amenaza está cerca de una torre (o le sobra CAOS); si no, ahorra para atacar
    const t = threats[0];
    const foeHp = threats.filter(o => dst(o, t) < 120).reduce((a, o) => a + o.hp, 0);
    const myHp = units.filter(u => u.alive && u.team === team && !u.d.buildings && !u.d.healer && dst(u, t) < 140).reduce((a, u) => a + u.hp, 0);
    const close = structs.some(s => s.alive && s.team === team && dst(s, t) < 170);
    if (myHp < foeHp * (hard ? 1.6 : 1.2) && (close || me.chaos >= (hard ? 6 : 9))) {
      const c = find([...(CONTRA[ROLES[t.type]] || []), 'ranged', 'swarm', 'control', 'assassin', 'tank', 'support']);   // v2: defiende con el contrario de lo que le atacas
      if (c) { go(c, clamp(t.x + srand(-20, 20), 34, W - 34), clamp(t.y + 70 * dir, zone.y0 + 8, zone.y1 - 8)); A.plan = { lane: [0, 1].reduce((b, l) => Math.abs(t.x - laneBridge(l)) < Math.abs(t.x - laneBridge(b)) ? l : b, 0), n: 0 }; }   // v2: tras defender, contraataca en ese mismo carril
      return;
    }
  }
  if (niv >= 2 && A.doble && aiDoble(team, avail, go)) return;   // v3: la carta barata al otro carril, en los segundos después del combo
  if (!A.plan) A.plan = { lane: laneLess(team), n: 0 };
  const P = A.plan, T = aiTac(A);
  let castigo = false;
  if (P.n === 0) {
    castigo = niv >= 1 && A.est <= AI_CASTIGO;   // v3: te has quedado sin CAOS: ataca ya, y por donde no estás
    let falta = hard ? 6.5 : 8;
    if (niv >= 2) falta = Math.max(falta, aiCombo(avail));   // v3: ahorra para soltar la que abre y el apoyo casi a la vez
    if (castigo) { falta = Math.min(falta, 4); P.lane = aiLaneCastigo(team); }
    else if (niv >= 2 && A.est >= AI_ESPERA && me.chaos < CFG.chaosMax - 0.5) { if (!P.espera) { P.espera = true; T.espera++; } return; }   // v3: tienes el CAOS lleno: que gastes tú primero
    if (me.chaos < falta) return;
  }
  const dom = foeRoleDom(team), contra = dom ? CONTRA[dom] || [] : [];
  let c = P.n === 0 ? find(['tank', 'assassin', 'swarm']) : find([...contra, 'support', 'ranged', 'control', 'buster', 'swarm', 'assassin']);
  if (!c && me.chaos >= CFG.chaosMax - 1) c = avail.find(a => me.chaos >= cardDef(a.k).cost) || null;   // v2: con el CAOS casi lleno no lo dejes desperdiciar: juega lo que puedas pagar
  if (!c) { if (P.n > 0 && me.chaos >= 9) A.plan = null; return; }
  const y = ZonaDespliegue.frente(team, zonaTorres(team)[P.lane], team === 'p' ? 495 : 330, team === 'p' ? 530 : 296), sp = snapSpot(team, clamp(laneBridge(P.lane) + srand(-16, 16), 34, W - 34), P.n === 0 ? y.delante : y.detras);
  go(c, sp.x, sp.y);
  if (P.n === 0) { P.t0 = G.t; if (castigo) T.castigo++; if (niv >= 2) A.think = srand(0.2, 0.35); }   // v3: con combo, el apoyo sale enseguida detrás
  else if (P.n === 1 && niv >= 2 && G.t - P.t0 < 1.6) { T.combo++; aiDoblePrepara(A, 1 - P.lane); }   // v3: combo hecho; después, presión en el otro carril
  P.n++; if (P.n >= (myth ? 4 : 3)) A.plan = null;
}
/* ---------- match flow ---------- */
function timeUp() {
  if (G.mode === 'boss') { endMatch('p', 'score'); return; }
  const pc = S.p.crowns, ec = S.e.crowns; let w = null;
  if (pc !== ec) w = pc > ec ? 'p' : 'e';
  else { const hp = t => structs.filter(s => s.team === t).reduce((a, s) => a + Math.max(0, s.hp) / s.maxHp, 0); const a = hp('p'), b = hp('e'); if (Math.abs(a - b) > 0.01) w = a > b ? 'p' : 'e'; }
  endMatch(w, pc !== ec ? 'crowns' : w ? 'hp' : 'draw');
}
function endMatch(w, reason) {
  if (G.state !== 'play') return;
  if (PVP.on) PVP.fin = { tick: SIM.tick, h: simHash() };   // lo que se compara con el rival: el mismo tick, la misma huella
  G.state = 'ending'; G.winner = w; G.endReason = reason; G.endT = 1.9; G.slowmo = 0.35;
  input.card = null; input.dragging = false; input.selected = null; input.ghost = null; hideTut(); $('#tut-tip').hidden = true;
  if (w === verEquipo()) { play('win'); for (let i = 0; i < 140; i++) parts.push({ type: 'conf', x: rand(0, W), y: rand(80, 780), z: rand(250, 700), vx: rand(-20, 20), vy: 0, vz: -rand(90, 160), g: 0, rot: rand(0, 6), vr: rand(-8, 8), life: 6, max: 6, color: pick(['#ff7a1a', '#ffcb3d', '#d43cff', '#63cfe0', '#ffffff', '#7be04a']) }); }
  else if (w) play('lose'); else play('tick');
  chatBurst(w === 'e' ? 'lose' : 'win', 3);
}
function updateGame(dt) {
  if (G.state === 'play') {
    if (G.mode !== 'sandbox') G.time -= dt;   // v0.9.20: en la sala de pruebas el tiempo no corre
    if (!G.double && G.time <= CFG.doubleAt) { G.double = true; $('#x2').hidden = false; banner('¡CAOS x2!', 'Último minuto: el CAOS se recarga el doble de rápido', 'chaos'); play('go'); chatSay('x2'); }
    chatTick(dt); chatWatch(dt);
    const rate = (G.double ? 2 : 1) / CFG.chaosEvery;
    S.p.chaos = Math.min(CFG.chaosMax, S.p.chaos + dt * rate * (G.pInc || 1));
    S.e.chaos = Math.min(CFG.chaosMax, S.e.chaos + dt * rate * G.diffCfg.aiIncome);
    for (const t of ['p', 'e']) if (S[t].leaderCd > 0) S[t].leaderCd = Math.max(0, S[t].leaderCd - dt);
    if (G.mode === 'sandbox') { S.p.chaos = CFG.chaosMax; S.e.chaos = CFG.chaosMax; if (SB.ai) aiGeneric('e', dt); sbTick(dt); }
    else if (G.pvp) { /* el rival juega por jugadas (simCmd), no con la IA */ }
    else if (G.classicAI) aiUpdate('e', dt); else aiGeneric('e', dt);
    terrainUpdate(dt);   // v0.9.18
    iaUpdate(dt);   // v0.9.23: pasivas de IAhorro y de Los Creadores, y el ¡Hotfix! de la IndieDev
    if (G.efac === 'phony') {   // v0.9.13: cada 20 s Phony te cobra la suscripción
      const PS = CFG.passives.phony; if (S.e.subT == null) S.e.subT = PS.every;
      S.e.subT -= dt;
      if (S.e.subT <= 0) {
        S.e.subT = PS.every; const take = Math.min(S.p.chaos, PS.take); S.p.chaos -= take; S.e.chaos = Math.min(CFG.chaosMax, S.e.chaos + PS.gain);
        const b = bases.p; addNum(b.x, b.y, TOPS[b.skin + '_base'] + 26, `SUSCRIPCIÓN: -${fmtV(rnd(take, 1))} CAOS`, '#ffcb3d', 14); play('card');
        if (!G.subShown) { G.subShown = true; banner('SUSCRIPCIÓN OBLIGATORIA', 'Pasiva de Phony: cada 20 s te cobra 0,5 de CAOS', 'enemy'); } else chatEv('sub', null, null, 0.5, 30);
      }
    }
    if (G.autoplay) aiGeneric('p', dt);
    updateBoss(dt);
    jefeCampoTick();   // 6-11-2026: en el Modo Jefe, el jefe sale de su sede al 30 % (14f-jefes-campo.js)
    if (G.time <= 0) { G.time = 0; timeUp(); }
  }
  for (const r of revives) {
    r.t -= dt; if (r.t > 0) continue;
    spawnShare = r.share || 1; const v = spawnUnit(r.team, r.type, r.x, r.y); spawnShare = 1;   // vuelve con su parte del reparto de habilidades
    v.hp = Math.round(v.maxHp * (r.frac || CFG.passives.nomuertos.hpFrac)); v.revived = true; v.rising = true; v.deployT = v.deployMax = 0.5; v.face = r.face; v.labelT = 0;
    if (r.seq) { const PP = CFG.passives.pop; v.sequel = true; v.mScale *= PP.scale; v.r *= PP.scale; v.maxHp = v.hp = Math.max(1, Math.round(v.maxHp * PP.hp)); v.labelT = 2.2; }
    const rgb = r.rgb || '94,242,160';
    ring(r.x, r.y, 8, 46, `rgba(${rgb},.9)`, 0.5, 5); puff(r.x, r.y, 10, r.col || '#7dffb8', 40, 6, true);
    addNum(r.x, r.y, TYPES[r.type].top + 16, r.txt || '¡RENACE!', r.col || '#7dffb8', 15); play(r.seq ? 'card' : 'revive'); r.done = true;
    if (r.team === 'p') chatEv(r.seq ? 'sequel' : 'revive', null, null, 0.5, 12);
  }
  if (revives.length) revives = revives.filter(r => !r.done);
  updatePassives();
  for (const u of units) if (u.alive) updateUnit(u, dt);
  for (const s of structs) updateStruct(s, dt);
  updateProjs(dt);
  updateSpells(dt);   // v0.9.15
  LOCAS.update(dt);   // habilidades locas: la mano del CEO, los ragdolls, las lootbox, los pings…
  separate();
  for (const u of units) if (u.alive && !u.jump) constrain(u);
  units = units.filter(u => u.alive);
}
function updateParts(dt) {
  for (const p of parts) {
    p.life -= dt;
    if (p.type === 'env') {
      p.t += dt; const tg = p.tgt; if (tg.alive) { p.x = tg.x; p.y = tg.y; }
      const k = clamp(p.t / p.dur, 0, 1); p.z = lerp(170, TYPES[tg.type].top * 0.8, k * k);
      if (k >= 1) { p.life = 0; if (tg.alive && (G.state === 'play' || G.state === 'ending')) hurt(tg, p.dmg, null, 'boss'); puff(p.x, p.y, 5, '#ffffff', 30, 4, false, p.z); }
      continue;
    }
    if (p.vx !== undefined) { p.x += p.vx * dt; p.y += (p.vy || 0) * dt; }
    if (p.vz !== undefined) { p.vz -= (p.g || 0) * dt; p.z += p.vz * dt; if (p.z < 0) { if (p.type === 'conf') p.life = 0; else if (p.g) { p.z = 0; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } else p.z = 0; } }
    if (p.vr) p.rot += p.vr * dt;
  }
  parts = parts.filter(p => p.life > 0);
  if (parts.length > 700) parts.splice(0, parts.length - 700);
  for (const n of nums) { n.life -= dt; n.z += n.vz * dt; n.vz *= Math.pow(0.05, dt); }
  nums = nums.filter(n => n.life > 0);
}
const FUR = { bunny: ['#f7f3ff', '#ffb3cf', '#ff7a1a'], fox: ['#e8702a', '#fff4e6', '#7b2cbf'], squirrel: ['#b14d1c', '#f6d7a7'], beaver: ['#8a5a33', '#ffcb3d'], meercat: ['#d9b07a', '#ffffff'], junkcoon: ['#8d8f99', '#2b2d3a'], mechavaca: ['#ff8fc8', '#9fe3ff', '#3b3d47'], vaca: ['#ffffff', '#2b2d3a', '#ffb3cf'], necrolord: ['#3b2457', '#efeadf', '#5ef2d0'], skeleton: ['#efeadf'], zombie: ['#8fbf6a', '#bcd3e8'], ghostmage: ['#bef0eb', '#6a3fb0'], banshee: ['#e3def5', '#ffffff'], skullknight: ['#4a5677', '#efeadf', '#9fe3ff'], stitchbrute: ['#9cb88a', '#c6a4c9'],
  twitchking: ['#8b5cf6', '#e11d74', '#ffcb3d'], subswarm: ['#8b5cf6', '#22d3ee'], hypebeast: ['#f97316', '#111827'], viralbot: ['#4b4b66', '#8b5cf6', '#ff3348'], snackmom: ['#60a5fa', '#fde68a'], hypetrain: ['#8b5cf6', '#ffcb3d', '#2b2d3a'], banhammer: ['#16a34a', '#6b7280'],
  epicchampion: ['#facc15', '#2563eb', '#ef4444'], cupidarcher: ['#fbcfe8', '#ffffff', '#fcd34d'], hoplite: ['#d97706', '#dc2626'], shieldmaiden: ['#9ca3af', '#a16207', '#fcd34d'], thundergod: ['#f5f5f4', '#ffe14d'], medusa: ['#86efac', '#a855f7'], minotaur: ['#92400e', '#d1d5db'],
  cybermarine: ['#4b5563', '#22e3ff', '#0e7490'], drone: ['#4b5563', '#22e3ff'], nanobot: ['#cbd5e1', '#22e3ff'], cyberninja: ['#1f2937', '#ff3df0', '#22e3ff'], techdroid: ['#eef2f7', '#22d3ee'], hackerkid: ['#374151', '#a3ff7a'], neonsniper: ['#312e81', '#ff3df0'], siegemech: ['#6b7280', '#ffcb3d', '#22e3ff'],
  memelord: ['#7c3aed', '#16a34a', '#ffcb3d'], suchdog: ['#e8a04a', '#fff7ea'], gifblaster: ['#f97316', '#e5e7eb', '#8b5cf6'], synthcat: ['#f59e0b', '#ec4899'], trollbot: ['#6b7280', '#9ca3af', '#ff3348'], stonks: ['#1e3a8a', '#dc2626', '#16a34a'], chonkcat: ['#f59e0b', '#fde7c0'],
  progamer: ['#111827', '#22c55e', '#7c3aed'], noobs: ['#f97316', '#3b82f6'], speedrunner: ['#16a34a', '#dc2626'], modder: ['#0d9488', '#57534e'], coleccionista: ['#f59e0b', '#e5e7eb', '#2563eb'], ragequitter: ['#4b5563', '#f87171'], recreativa: ['#7c3aed', '#ffe14d', '#7be04a'],
  vikingo: ['#7c4a1e', '#e2572b', '#aab4c4'], swarmbug: ['#7c3aed', '#c4b5fd'], vikingsquad: ['#3b5b8a', '#f2c94c'], retromarine: ['#4d7c0f', '#fb923c'], ghostagent: ['#374151', '#22e3ff'], rockracer: ['#dc2626', '#ffffff', '#1f2937'], titanbeta: ['#78716c', '#ffe14d', '#65a30d'],
  directora: ['#d97706', '#dc2626', '#1f2937'], extras: ['#9ca3af', '#d6b07a'], doble: ['#f5f5f4', '#dc2626'], detective: ['#c8a97e', '#5b4636'], heroe: ['#2563eb', '#dc2626', '#facc15'], spoiler: ['#16a34a', '#f5f0e1'], kaiju: ['#8b5cf6', '#f472b6', '#facc15'] , huron: ["#9a6634", "#f3dfc0", "#e63946"], sombra: ["#3b1d5c", "#7dffb8"], hater: ["#6b7280", "#f1c9a5", "#e63946"], arpia: ["#9a6634", "#4a2f6b", "#ffb04f"], dron: ["#334155", "#ff3348", "#22e3ff"], clickbait: ["#ffe14d", "#ff3348", "#fff6ea"], campero: ["#65a30d", "#3f6212", "#a3e635"], espia: ["#c8a46e", "#4b5563", "#111827"], paparazzi: ["#78716c", "#e63946", "#ffe14d"] };
const BIG = ['mechavaca', 'stitchbrute', 'banhammer', 'minotaur', 'siegemech', 'chonkcat', 'hypetrain', 'recreativa', 'titanbeta', 'kaiju'];
const CORP_BIG = ['fallen', 'parchebot', 'cobradlc', 'servidorbot', 'remasterbot', 'granjaserv', 'clonador'];
function deathFx(u, src) {
  const top = topOf(u);
  if (SPR[u.type]) parts.push({ type: 'body', key: u.type, x: u.x, y: u.y, face: u.face || 1, ms: (u.mScale || 1) * (u.shrinkT > 0 ? u.shrinkF || 0.6 : 1), cor: !!u.corrupt, life: 0.6, max: 0.6, ground: true });   // v0.9.15
  if (!isCorp(facOf(u.team))) {
    if (u.team === 'e') parts.push({ type: 'stamp', x: u.x, y: u.y, z: top + 12, txt: src && src.type === 'banhammer' ? 'BANEADO' : 'LIBERADO', color: '#7c3aed', life: 0.9, max: 0.9 });
    puff(u.x, u.y, 10, '#ffffff', 60, 8, false, top * 0.4); flashAt(u.x, u.y, top * 0.5, BIG.includes(u.type) ? 64 : 34, '255,255,255', 0.28);
    const fur = FUR[u.type] || ['#ffffff'];
    chips(u.x, u.y, top * 0.5, BIG.includes(u.type) ? 14 : 6, fur, 'chip', BIG.includes(u.type) ? 5 : 3.5);
    parts.push({ type: 'ghost', x: u.x, y: u.y, z: top * 0.6, vz: 30, life: 1.4, max: 1.4 });
    play('poof');
  } else {
    const ph = facOf(u.team) === 'phony', ia = facOf(u.team) === 'iahorro', big = CORP_BIG.includes(u.type);
    sparks(u.x, u.y, top * 0.5, 10, '#ffd34d'); flashAt(u.x, u.y, top * 0.5, big ? 60 : 34, '255,200,80', 0.28);
    chips(u.x, u.y, top * 0.5, big ? 8 : 4, ['#9aa5ba'], 'gear', 4);
    if (ph) chips(u.x, u.y, top * 0.5, big ? 8 : 4, ['#ffcb3d', '#e5e7eb'], 'chip', 3.5);   // monedas y discos
    puff(u.x, u.y, 8, '#9aa3b2', 50, 7, false, top * 0.4);
    parts.push({ type: 'stamp', x: u.x, y: u.y, z: top + 12, txt: src && src.type === 'banhammer' ? 'BANEADO' : ia ? 'DESCONECTADO' : ph ? 'CANCELADO' : 'DESPEDIDO', color: '#ff3348', life: 0.9, max: 0.9 });
    play('clank');
  }
}
function structDeathFx(s) {
  const top = TOPS[s.skin + '_' + s.role];
  for (let i = 0; i < 4; i++) puff(s.x + rand(-s.r, s.r) * 0.6, s.y, 10, i % 2 ? '#ffb347' : '#8a8f9c', 120, 14, false, rand(10, top * 0.7));
  ring(s.x, s.y, 20, s.r * 4, 'rgba(255,190,80,.9)', 0.6, 8);
  chips(s.x, s.y, top * 0.5, 22, SKINS[s.skin].chips, 'chip', 7);
  sparks(s.x, s.y, top * 0.5, 16, '#ffd34d');
  flashAt(s.x, s.y, top * 0.5, s.role === 'base' ? 190 : 140, '255,190,80', 0.5); screenFlash(s.role === 'base' ? 0.5 : 0.3); s.smokeUntil = G.t + 8;
  shake(14); play('boom');
}


;
// Fans of Rumble · IA rival: las tácticas según la dificultad (las usa aiGeneric, en 06e-ia-y-partida.js)
// Normal: te castiga cuando te quedas sin CAOS y lanza los hechizos con paciencia.
// Difícil, Heroica, Mítica, CEO y jefes duros: además, ataques combinados, no ataca contra un rival con el CAOS lleno y presiona los dos carriles.
'use strict';

// nivel de tácticas del rival: 0 = ninguna (Fácil), 1 = Normal, 2 = Difícil o más. Solo el rival de la máquina:
// el PvP (y con él la prueba de balance), el modo automático del jugador y la sala de pruebas juegan sin tácticas
function aiNivel(team) {
  if (team !== 'e' || G.pvp || G.mode === 'pvp' || G.mode === 'sandbox') return 0;
  if (G.mode === 'quick') return G.diff === 'ceo' ? 2 : G.diff === 'normal' ? 1 : 0;
  if (G.mode === 'camp') return G.cdiff === 'f' ? 0 : cdHard(G.cdiff) ? 2 : 1;
  if (G.mode === 'boss') return G.bossDiff && G.bossDiff !== 'n' ? 2 : 1;
  if (G.mode === 'arena') { const R = SAVE.arena && SAVE.arena.rivals, i = R ? R.indexOf(G.arenaRival) : -1; return i < 0 ? 1 : Math.min(i, 2); }   // el rival FÁCIL, IGUALADO o DIFÍCIL (ARENA_TAG)
  return 1;
}

const AI_PACIENCIA = [1, 1.8, 2.2];   // cuánto más valor pide para lanzar un hechizo de daño o de control (con 1 le basta pillar una unidad y media)
const AI_CASTIGO = 2.5;   // si cree que te queda esto o menos de CAOS, ataca ya (Normal o más)
const AI_ESPERA = 8.5;    // si cree que tienes esto o más, no empieza un ataque: que gastes tú primero (Difícil o más)
const AI_ABRE = ['tank', 'assassin', 'swarm'], AI_APOYA = ['support', 'ranged', 'control', 'buster', 'swarm', 'assassin'];

function aiTac(A) { return A.tac || (A.tac = { castigo: 0, combo: 0, doble: 0, espera: 0 }); }

// cuánto CAOS cree la IA que te queda, calculado como lo haría una persona: lo que se recarga (lo normal, el doble en el último minuto)
// menos lo que te ha visto gastar. No mira tu barra: si te roban CAOS o llevas algo que recarga más deprisa, se equivoca, como tú con el suyo
function aiEstima(team, dt) {
  const A = AI[team], F = S[other(team)];
  if (A.est === undefined) { A.est = CFG.chaosStart; A.visto = F.spent; }
  A.est += dt * (G.double ? 2 : 1) / CFG.chaosEvery;
  A.est -= F.spent - A.visto; A.visto = F.spent;
  A.est = clamp(A.est, 0, CFG.chaosMax);
  return A.est;
}

// el carril donde menos fuerza tienes (vida de tus unidades), contando también lo que acabas de soltar: lo que te ha dejado sin CAOS
function aiLaneCastigo(team) {
  const foe = other(team), n = [0, 1].map(l => units.filter(u => u.alive && u.team === foe && Math.abs(u.x - laneBridge(l)) < 90).reduce((a, u) => a + u.hp, 0));
  return n[0] === n[1] ? laneLess(team) : n[0] < n[1] ? 0 : 1;
}

// la primera carta de la mano con el primer papel de la lista (sin mirar el CAOS)
function aiPapel(avail, roles, sin) {
  for (const r of roles) { const c = avail.find(a => a !== sin && !isLeader(a.k) && ROLES[a.k] === r); if (c) return c; }
  return null;
}
// lo que hay que ahorrar para un ataque combinado: la carta que abre (un tanque, o lo que haya) más el apoyo que va detrás
function aiCombo(avail) {
  const a = aiPapel(avail, AI_ABRE), b = a && aiPapel(avail, AI_APOYA, a);
  return a && b ? Math.min(cardDef(a.k).cost + cardDef(b.k).cost, CFG.chaosMax - 0.5) : 0;
}

// presión en el otro carril: después del combo, en cuanto gastes para defenderte (o si tiene ventaja de CAOS), una carta barata al carril
// contrario para que tengas que repartirte. Tiene AI_DOBLE segundos para hacerlo; si no se da, lo deja
const AI_DOBLE = 8;
function aiDoblePrepara(A, lane) { A.doble = { lane, hasta: G.t + AI_DOBLE }; }
function aiDoble(team, avail, go) {
  const A = AI[team], me = S[team], D = A.doble;
  if (G.t > D.hasta) { A.doble = undefined; return false; }
  if (A.est > 4 && me.chaos - A.est < 2) return false;   // aún no: que gastes tú primero
  const c = avail.find(a => !isLeader(a.k) && cardDef(a.k).cost <= 3 && me.chaos >= cardDef(a.k).cost && ['swarm', 'assassin', 'buster', 'ranged'].includes(ROLES[a.k]));
  if (!c) return false;
  go(c, clamp(laneBridge(D.lane) + srand(-16, 16), 34, W - 34), team === 'p' ? 495 : 330);
  A.doble = undefined; aiTac(A).doble++; return true;
}
