// Fans of Pop · el DIBUJO de las mecánicas de mundo (tarea 1012): la bola de nieve y sus flechas, el aro del carrusel y la tetera con su nivel de té;
// de la región 6 (tarea 744), las escondidas, los números de los expedientes, las cerradas atenuadas y el destello al destaparse
// (la muralla, las antorchas y la grúa, en mecanicas-r6-dibujo.js; los charcos, en mecanicas-r6b-dibujo.js; las islas espejo y
// la serpiente, en mecanicas-r6c-dibujo.js; la torre y las cartas, en mecanicas-r6d-dibujo.js).
// Con los dibujos de Yoshi (mec-bola, mec-tetera, mec-carrusel) si han llegado; si no, pintados aquí. Las reglas, en mundos/mecanicas/mecanicas.js.
// Lo llaman ppPintaTablero (pintar.js: pinta y centro) y ppFxToque (efectos.js: toque).
'use strict';
const PP_MEC_DIBUJO = (() => {
  const RODAR = 0.4, GIRAR = 0.35, CHORRO = 0.7, TE = '#d9962f', BORDE = '#7a4a8a';
  const DESTAPAR = 0.6, TINTA = '#4a2a6a';
  let anim = null;   // la última animación: { e, tipo, desde, celdas, t0 } (t0 se pone al pintarla)
  let brillo = null;   // las casillas recién destapadas o abiertas: { e, celdas, t0 }
  const avance = (e, tipo, t, dura) => {
    if (!anim || anim.e !== e || anim.tipo !== tipo) return 1;
    if (anim.t0 === null) anim.t0 = t;
    return Math.min(1, (t - anim.t0) / dura);
  };
  function destapa(T, celdas) {
    if (!T.mec || !celdas.length) return;
    brillo = { e: T.mec, celdas, t0: null };
    if (T.mec.muro) { ppFlota(tr('¡Se abre la muralla!'), null, 'medio', '#e07a00'); play('ppPremio'); }
  }
  function toque(T, r) {
    const e = T.mec; if (!e) return;
    if (r.destapadas) destapa(T, r.destapadas);
    if (r.resbala) PP_MEC_R6B_DIBUJO.resbala(e, r.resbala);
    PP_MEC_R6C_DIBUJO.toque(e, r);
    PP_MEC_R6D_DIBUJO.toque(e, r);
    if (r.camino) anim = { e, tipo: 'rueda', desde: r.desde, t0: null };
    else if (r.chorro !== null) anim = { e, tipo: 'chorro', fila: r.chorro, t0: null };
    else if (r.gira) anim = { e, tipo: 'gira', t0: null };
  }
  // el centro de la casilla i; las del carrusel, mientras gira, van llegando desde la anterior
  function centro(g, T, i, t) {
    const fin = ppCentro(g, i), e = T.mec;
    if (!e || !e.aro) return fin;
    const k = e.aro.indexOf(i), f = k < 0 ? 1 : avance(e, 'gira', t, GIRAR);
    if (f >= 1) return fin;
    const ini = ppCentro(g, e.aro[(k + e.aro.length - 1) % e.aro.length]), s = f * f * (3 - 2 * f);
    return [ini[0] + (fin[0] - ini[0]) * s, ini[1] + (fin[1] - ini[1]) * s];
  }
  function dibujo(c, nombre, r) {
    const im = PP_IMG[nombre]; if (!im) return false;
    const w = r * 2, h = w * im.height / im.width;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, -r, -h / 2, w, h);
    return true;
  }
  const disco = (c, x, y, r, color, borde = null) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); if (borde) { c.lineWidth = r * 0.12; c.strokeStyle = borde; c.stroke(); } };
  function carita(c, r) {
    for (const s of [-1, 1]) { disco(c, s * r * 0.3, -r * 0.05, r * 0.09, '#3a2a44'); disco(c, s * r * 0.5, r * 0.18, r * 0.13, 'rgba(255,120,150,0.55)'); }
    c.beginPath(); c.arc(0, r * 0.08, r * 0.17, 0.2, Math.PI - 0.2); c.lineWidth = r * 0.08; c.strokeStyle = '#3a2a44'; c.lineCap = 'round'; c.stroke();
  }
  // las 4 flechitas de las casillas pegadas a la bola: tocar ahí la empuja hacia allá
  function flechas(c, T, g, t) {
    const e = T.mec, x0 = e.c % g.n, y0 = Math.floor(e.c / g.n), late = 1 + 0.1 * Math.sin(t * 5);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = x0 + dx, y = y0 + dy, i = y * g.n + x;
      if (x < 0 || y < 0 || x >= g.n || y >= g.n || !T.mask[i]) continue;
      const [cx, cy] = ppCentro(g, i), s = g.celda * 0.26 * late;
      c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dy, dx));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.55, -s * 0.85); c.lineTo(-s * 0.2, 0); c.lineTo(-s * 0.55, s * 0.85); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = s * 0.45; c.strokeStyle = '#2f6fb0'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
  }
  function bola(c, T, g, t) {
    const e = T.mec, f = avance(e, 'rueda', t, RODAR), fin = ppCentro(g, e.c), ini = f < 1 ? ppCentro(g, anim.desde) : fin;
    if (f >= 1 && !T.hecho) flechas(c, T, g, t);
    const x = ini[0] + (fin[0] - ini[0]) * f, y = ini[1] + (fin[1] - ini[1]) * f, grande = PP_MEC.grande(e), r = g.celda * (grande ? 1.35 : 0.8);
    c.save(); c.translate(x, y); if (f < 1) c.rotate(f * Math.PI * 2);
    disco(c, 0, r * 0.12, r, 'rgba(60,90,140,0.25)');
    if (!dibujo(c, 'mec-bola', r * 1.25)) { disco(c, 0, 0, r, '#fff', '#8fc3ea'); disco(c, -r * 0.35, -r * 0.4, r * 0.2, '#e3f3ff'); carita(c, r); }
    c.restore();
  }
  function aro(c, T, g, t) {
    const e = T.mec, p = e.aro.map(i => ppCentro(g, i));
    c.save(); c.lineJoin = c.lineCap = 'round';
    const traza = () => { c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    traza(); c.lineWidth = g.celda * 0.3; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    traza(); c.setLineDash([g.celda * 0.45, g.celda * 0.45]); c.lineDashOffset = -t * g.celda * 0.7; c.lineWidth = g.celda * 0.18; c.strokeStyle = '#e8364f'; c.stroke(); c.setLineDash([]);
    for (let k = 0; k < p.length; k += 4) {   // cuatro flechas: hacia dónde gira
      const [ax, ay] = p[k], [bx, by] = p[(k + 1) % p.length], s = g.celda * 0.26;
      c.save(); c.translate((ax + bx) / 2, (ay + by) / 2); c.rotate(Math.atan2(by - ay, bx - ax));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.8); c.lineTo(-s * 0.7, s * 0.8); c.closePath();
      c.lineWidth = s * 0.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#e8364f'; c.fill(); c.restore();
    }
    c.restore();
  }
  // el nivel de té: una barrita bajo la tetera, con la marca a partir de la que ya se puede servir
  function barra(c, e, g) {
    const w = g.celda * 2.4, h = g.celda * 0.42, y = g.celda * 0.95;
    c.beginPath(); c.roundRect(-w / 2, y, w, h, h / 2); c.fillStyle = '#fff6e6'; c.fill();
    if (e.te) { c.beginPath(); c.roundRect(-w / 2, y, w * e.te / PP_MEC.TE_MAX, h, h / 2); c.fillStyle = TE; c.fill(); }
    c.beginPath(); c.roundRect(-w / 2, y, w, h, h / 2); c.lineWidth = h * 0.18; c.strokeStyle = BORDE; c.stroke();
    const m = -w / 2 + w * PP_MEC.TE_CHORRO / PP_MEC.TE_MAX;
    c.beginPath(); c.moveTo(m, y - h * 0.3); c.lineTo(m, y + h * 1.3); c.stroke();
  }
  function tetera(c, T, g, t) {
    const e = T.mec, lista = e.te >= PP_MEC.TE_CHORRO, [x, y] = ppCentro(g, e.c), r = g.celda * 1.15;
    if (e.armada) for (let fila = 0; fila < g.n; fila++) {   // eligiendo fila: todas se ofrecen
      const v = PP_MEC.fila(g.n, T.mask, fila); if (!v.length) continue;
      const [ax, ay] = ppCentro(g, v[0]), [bx] = ppCentro(g, v[v.length - 1]);
      c.beginPath(); c.roundRect(ax - g.celda * 0.45, ay - g.celda * 0.38, bx - ax + g.celda * 0.9, g.celda * 0.76, g.celda * 0.38);
      c.fillStyle = `rgba(217,150,47,${0.16 + 0.1 * Math.sin(t * 5 + fila * 0.6)})`; c.fill();
    }
    c.save(); c.translate(x, y);
    c.beginPath(); c.ellipse(0, r * 0.72, r * 1.05, r * 0.34, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = r * 0.09; c.strokeStyle = BORDE; c.stroke();   // un platito debajo
    if (lista) disco(c, 0, 0, r * (1.2 + 0.08 * Math.sin(t * 6)), 'rgba(255,214,74,0.55)');
    c.save(); if (e.armada) c.rotate(-0.4); else if (lista) c.translate(0, -Math.abs(Math.sin(t * 4)) * g.celda * 0.12);
    if (!dibujo(c, 'mec-tetera', r * 1.5)) {
      c.strokeStyle = BORDE; c.lineWidth = r * 0.22; c.lineCap = 'round';
      c.beginPath(); c.arc(r * 0.75, 0, r * 0.38, -1.4, 1.4); c.stroke(); c.beginPath(); c.moveTo(-r * 0.6, r * 0.15); c.quadraticCurveTo(-r, 0, -r * 1.05, -r * 0.45); c.stroke();
      disco(c, 0, r * 0.05, r * 0.78, '#ffe39a', BORDE); disco(c, 0, -r * 0.75, r * 0.17, '#7cc7f0', BORDE); carita(c, r * 0.8);
    }
    c.restore(); barra(c, e, g); c.restore();
  }
  // el chorro: una ola de té que cruza la fila, con su vapor
  function chorro(c, T, g, t) {
    const e = T.mec, f = avance(e, 'chorro', t, CHORRO); if (f >= 1) return;
    const v = PP_MEC.fila(g.n, T.mask, anim.fila), [ax, ay] = ppCentro(g, v[0]), [bx] = ppCentro(g, v[v.length - 1]), punta = ax + (bx - ax) * Math.min(1, f * 1.8);
    c.save(); c.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1;
    c.beginPath(); c.moveTo(ax, ay);
    for (let x = ax; x <= punta; x += g.celda / 4) c.lineTo(x, ay + Math.sin(x / g.celda * 3 - t * 14) * g.celda * 0.12);
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = g.celda * 0.55; c.strokeStyle = TE; c.stroke(); c.lineWidth = g.celda * 0.16; c.strokeStyle = '#ffe1a0'; c.stroke();
    for (let k = 0; k < 6; k++) disco(c, ax + (punta - ax) * (k + 0.5) / 6, ay - g.celda * (0.4 + f * 1.2 + (k % 2) * 0.3), g.celda * 0.16, 'rgba(255,255,255,0.7)');
    c.restore();
  }
  // una escondida o una de detrás de la muralla: en vez de burbuja, un hueco a trazos o un sillar (true: no pintes la burbuja)
  function tapa(c, T, g, i, x, y) {
    if (T.mec && T.mec.muro && T.mec.muro.includes(i)) { PP_MEC_R6_DIBUJO.piedra(c, g, i, x, y); return true; }
    if (!T.mec || !T.mec.ocultas || !T.mec.ocultas.includes(i)) return false;
    const r = g.celda * 0.4;
    c.save();
    disco(c, x, y, r, 'rgba(70,40,100,0.22)');
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.setLineDash([r * 0.55, r * 0.35]); c.lineCap = 'round';
    c.lineWidth = r * 0.3; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.14; c.strokeStyle = TINTA; c.stroke();
    c.restore();
    return true;
  }
  // los expedientes: cada numerada lleva su número bien grande; las cerradas van atenuadas
  function numeros(c, T, g, t) {
    const e = T.mec, cerradas = PP_MEC.cerradas(e, T.up);
    e.nums.forEach((i, k) => {
      if (!T.up[i]) return;
      const [x, y] = ppCentro(g, i), cerrada = cerradas.includes(i), late = cerrada ? 1 : 1 + 0.08 * Math.sin(t * 5), r = g.celda * 0.66 * late;
      c.save();
      if (cerrada) disco(c, x, y, g.celda * 0.5, 'rgba(60,45,80,0.55)');
      disco(c, x, y, r, cerrada ? '#cfc6da' : '#ffd64a', cerrada ? '#6a5a7a' : TINTA);
      c.font = `700 ${Math.round(r * 1.55)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = cerrada ? '#5a4a6a' : TINTA; c.fillText(String(k + 1), x, y + r * 0.08);
      c.restore();
    });
  }
  // al destapar (o abrir): un aro que crece y se apaga
  function destello(c, T, g, t) {
    if (!brillo || brillo.e !== T.mec) return;
    if (brillo.t0 === null) brillo.t0 = t;
    const f = (t - brillo.t0) / DESTAPAR; if (f >= 1) { brillo = null; return; }
    c.save(); c.globalAlpha = 1 - f;
    for (const i of brillo.celdas) {
      const [x, y] = ppCentro(g, i), r = g.celda * (0.35 + f * 0.8);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.lineWidth = g.celda * 0.22; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = g.celda * 0.1; c.strokeStyle = '#ffd64a'; c.stroke();
    }
    c.restore();
  }
  const PINTA = {
    bola, carrusel: aro, tetera: (c, T, g, t) => { tetera(c, T, g, t); chorro(c, T, g, t); },
    camuflaje: destello, orden: (c, T, g, t) => { numeros(c, T, g, t); destello(c, T, g, t); },
    grua: (c, T, g, t) => { destello(c, T, g, t); PP_MEC_R6_DIBUJO.grua(c, T, g, t); },
    muralla: (c, T, g, t) => { PP_MEC_R6_DIBUJO.antorchas(c, T, g, t); destello(c, T, g, t); },
    charco: (c, T, g, t) => PP_MEC_R6B_DIBUJO.charcos(c, T, g, t),
    horda: () => {},   // lo suyo va fuera del tablero: el marcador (ppPintaSala) y la ventana (partida/horda.js)
    espejo: (c, T, g, t) => PP_MEC_R6C_DIBUJO.espejo(c, T, g, t),
    serpiente: (c, T, g, t) => PP_MEC_R6C_DIBUJO.serpiente(c, T, g, t),
    torre: (c, T, g, t) => PP_MEC_R6D_DIBUJO.torre(c, T, g, t),
    cartas: (c, T, g, t) => PP_MEC_R6D_DIBUJO.cartas(c, T, g, t),
  };
  function pinta(c, T, g, t) { if (T.mec) PINTA[T.mec.tipo](c, T, g, t); }
  return Object.freeze({ pinta, centro, toque, tapa, destapa });
})();
