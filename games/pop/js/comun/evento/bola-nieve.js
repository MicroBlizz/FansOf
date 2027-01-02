// Fans of Pop · BOLA DE NIEVE, la ANIMACIÓN (tarea 1024; Pepins, «una animación única espectacular navideña»): el Muñeco de Nieve salta
// encima del tablero entre campanas, canta, hace rodar una bola enorme y la lanza; al caer revienta las burbujas que ha elegido entre copos
// y estrellas. No para el juego: solo se pinta. Los momentos, en bola-nieve-reglas.js; el canto, en bola-nieve-canto.js.
'use strict';
const PP_BOLA_NIEVE = (() => {
  const R = PP_BOLA_REGLAS, TAU = Math.PI * 2, suave = k => k * k * (3 - 2 * k);
  // empieza: el muñeco `id` del hueco k lanza a las burbujas `objetivos` de un tablero de n. Da los segundos que tarda en caer
  function lanza(id, k, objetivos, n) {
    const g = ppGeom(n), cs = objetivos.map(i => ppCentro(g, i));
    const x = cs.reduce((s, c) => s + c[0], 0) / cs.length, y = cs.reduce((s, c) => s + c[1], 0) / cs.length;
    PP_FX.bola = { t: 0, id, k, n, x, y, cs, lado: g.celda, caida: false };
    PP_BOLA_CANTO.canta();
    return R.T.llega;
  }
  // el estallido: copos y estrellas, dos ondas y el temblor
  function estalla(b) {
    for (let j = 0; j < 70; j++) {
      const a = rand(0, TAU), v = rand(120, 620);
      PP_FX.parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: rand(4, 10), t: 0, vida: rand(0.7, 1.3),
        col: ['#ffffff', '#d6eeff', '#ffffff', '#ffd64a', '#ff5a6e', '#7fe08a'][j % 6], forma: j % 3 ? 'copo' : 'estrella' });
    }
    PP_FX.ondas.push({ x: b.x, y: b.y, t: 0, r: 260 }, { x: b.x, y: b.y, t: 0, r: 150 });
    PP_FX.temblor = Math.max(PP_FX.temblor, 1.3);
    ppVibra([40, 30, 80]);
  }
  function avanza(dt) {
    const b = PP_FX.bola; if (!b) return;
    b.t += dt;
    if (!b.caida && b.t >= R.T.llega) { b.caida = true; estalla(b); }
    if (b.t >= R.T.fin) PP_FX.bola = null;
  }
  // dónde está el muñeco: de su hueco a la escena (encima del tablero), y de vuelta
  function sitio(b) {
    const g = ppGeom(b.n), [x0, y0] = ppHuecoEquipo(b.k, b.n), x1 = PP_V.W / 2, y1 = g.y + 6;
    const k = suave(R.tramo(b.t, 0, R.T.sube) - R.tramo(b.t, R.T.vuelve, R.T.fin));
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 90, k };
  }
  function campana(c, x, y, r, giro) {
    c.save(); c.translate(x, y - r); c.rotate(giro); c.translate(0, r);
    c.lineWidth = 3; c.strokeStyle = '#a86a00'; c.fillStyle = '#ffcf3f';
    c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 0.55, r * 0.4, -r * 0.55, -r * 0.2);
    c.bezierCurveTo(-r * 0.55, -r, r * 0.55, -r, r * 0.55, -r * 0.2); c.quadraticCurveTo(r * 0.55, r * 0.4, r, r * 0.55); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, r * 0.75, r * 0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.globalAlpha *= 0.7; c.beginPath(); c.ellipse(-r * 0.22, -r * 0.3, r * 0.1, r * 0.28, 0.3, 0, TAU); c.fill(); c.globalAlpha /= 0.7;
    c.fillStyle = '#e8364f';   // el lazo
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.82); c.lineTo(s * r * 0.62, -r * 1.12); c.lineTo(s * r * 0.55, -r * 0.62); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, -r * 0.82, r * 0.16, 0, TAU); c.fill(); c.restore();
  }
  // las notas de música que suben del muñeco mientras canta
  function notas(c, x, y, t) {
    for (let j = 0; j < R.notas.length; j++) {
      const e = t - R.notas[j].t; if (e < 0 || e > 1) continue;
      const lado = j % 2 ? 1 : -1, nx = x + lado * (56 + e * 80) + Math.sin(e * 7) * 8, ny = y - 6 - e * 90;
      c.save(); c.globalAlpha = 1 - e; c.translate(nx, ny); c.rotate(lado * 0.2);
      c.fillStyle = c.strokeStyle = ['#ffffff', '#ffd64a', '#ff8fa3'][j % 3]; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, 0, 8, 6, -0.4, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(7, -1); c.lineTo(7, -26); c.quadraticCurveTo(17, -22, 16, -13); c.stroke(); c.restore();
    }
  }
  function bolaDeNieve(c, x, y, r, giro) {
    c.save(); c.translate(x, y); c.rotate(giro);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9defa');
    c.fillStyle = g; c.strokeStyle = '#6fa9d8'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff';
    for (let j = 0; j < 5; j++) { const a = j * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.13, 0, TAU); c.fill(); }
    c.restore();
  }
  // las bolitas de cada tiempo: vuelan en arco desde el muñeco y se estampan en el tablero
  function bolitas(c, b, s) {
    const g = ppGeom(b.n);
    for (const q of R.bolitas) {
      const e = b.t - q.t; if (e < 0 || e > R.VUELA + 0.3) continue;
      const x1 = g.x + q.x * g.lado, y1 = g.y + q.y * g.lado, k = Math.min(1, e / R.VUELA), x0 = s.x + q.lado * 40;
      if (k < 1) { bolaDeNieve(c, x0 + (x1 - x0) * k, s.y + (y1 - s.y) * k - Math.sin(k * Math.PI) * 120, 23 + Math.sin(k * Math.PI) * 11, e * 14 * q.lado); continue; }
      const p = (e - R.VUELA) / 0.3;   // el «plof»
      c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - p)})`; c.beginPath(); c.arc(x1, y1, 26 + p * 30, 0, TAU); c.fill();
      c.strokeStyle = `rgba(111, 169, 216, ${1 - p})`; c.lineWidth = 6 * (1 - p); c.beginPath(); c.arc(x1, y1, 30 + p * 48, 0, TAU); c.stroke();
      for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + q.lado; c.beginPath(); c.arc(x1 + Math.cos(a) * (28 + p * 66), y1 + Math.sin(a) * (28 + p * 66) + p * p * 30, 10 * (1 - p), 0, TAU); c.fill(); }
      PP_NAVIDAD_FX.forma(c, { x: x1, y: y1, t: e, forma: 'estrella', col: `rgba(255, 214, 74, ${1 - p})` }, 15);
    }
  }
  function pinta(c, t) {
    const b = PP_FX.bola; if (!b) return;
    const s = sitio(b), p = R.pulso(b.t), T = R.T;
    c.save();
    // la noche de nieve: el tablero se oscurece un momento (hasta que cae la bola) y nieva fuerte mientras canta
    const noche = R.tramo(b.t, 0, 0.3) - R.tramo(b.t, T.llega, T.llega + 0.35);
    if (noche > 0) { c.fillStyle = `rgba(16, 36, 92, ${0.42 * noche})`; c.fillRect(0, 0, PP_V.W, PP_V.H); }
    const nieve = R.tramo(b.t, 0, 0.4) - R.tramo(b.t, T.vuelve, T.fin);
    c.fillStyle = `rgba(255, 255, 255, ${0.9 * nieve})`;
    for (const q of PP_NAVIDAD_FX.copos(b.t * 3.5 + 9, PP_V.H, PP_V.W)) { c.beginPath(); c.arc(q.x, q.y, q.r * 1.3, 0, TAU); c.fill(); }
    // la escarcha donde ha caído
    const hielo = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 1.4) : 0;
    if (hielo > 0) for (const [x, y] of b.cs) {
      c.fillStyle = `rgba(214, 240, 255, ${0.65 * hielo})`; c.beginPath(); c.arc(x, y, b.lado * 0.52, 0, TAU); c.fill();
      PP_NAVIDAD_FX.forma(c, { x, y, t: b.t * 0.3, forma: 'copo', col: `rgba(255, 255, 255, ${hielo})` }, b.lado * 0.2);
    }
    // el muñeco: un foco detrás, las campanas a los lados y él, que bota con cada nota
    if (s.k > 0.05) {
      const luz = c.createRadialGradient(s.x, s.y, 10, s.x, s.y, 130);
      luz.addColorStop(0, `rgba(255, 240, 170, ${0.55 * s.k})`); luz.addColorStop(1, 'rgba(255, 240, 170, 0)');
      c.fillStyle = luz; c.beginPath(); c.arc(s.x, s.y, 130, 0, TAU); c.fill();
      for (const lado of [-1, 1]) campana(c, s.x + lado * 112 * s.k, s.y - 4, 30 * s.k, lado * 0.15 + p.fuerza * p.lado * 0.55);
    }
    ppSlimeRepuestoOImagen(c, b.id, s.x, s.y - p.fuerza * 9 * s.k, 34 + 32 * s.k + p.fuerza * 3, t, 1);
    notas(c, s.x, s.y, b.t);
    bolitas(c, b, s);
    // la bola: crece sobre su cabeza y vuela dando vueltas hasta las burbujas
    if (b.t > T.sube && b.t < T.llega) {
      const hace = R.tramo(b.t, T.sube, T.lanza), v = R.tramo(b.t, T.lanza, T.llega), x0 = s.x, y0 = s.y - 100;
      for (let e = 5; e >= 0; e--) {
        const k = Math.max(0, v - e * 0.07), x = x0 + (b.x - x0) * k, y = y0 + (b.y - y0) * k - Math.sin(k * Math.PI) * 130;
        const r = 14 + 30 * suave(hace) + Math.sin(k * Math.PI) * 12;
        if (!e) bolaDeNieve(c, x, y, r, b.t * 9);
        else if (v > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.55 - e * 0.09})`; c.beginPath(); c.arc(x, y, r * (1 - e * 0.13), 0, TAU); c.fill(); }
      }
    }
    // el fogonazo al caer
    const flash = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 0.3) : 0;
    if (flash > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.6 * flash})`; c.beginPath(); c.arc(b.x, b.y, b.lado * (1.2 + (1 - flash) * 1.6), 0, TAU); c.fill(); }
    c.restore();
  }
  // hace pop en las casillas donde cae, sin salpicar a sus vecinas; da lo mismo que un toque (lo usa también el vídeo de la jugada)
  function golpea(T, celdas) {
    const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, celdas);
    T.pops += pops.length;
    T.hecho = ppResuelto(T);
    return { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length, slime: true };
  }
  // la habilidad: el muñeco `id` del hueco k revienta `cuantas` burbujas juntas (solo esas, sin salpicar a sus vecinas; como la bomba de
  // las ayudas, pero más pequeña). Se apunta a las levantadas; si al caer ya no queda alguna, se vuelve a mirar cuáles son
  function suelta(id, k, cuantas) {
    const T = PP_P.T, elige = () => { const g = ppGeom(T.n); return R.bloque([...T.up.keys()].filter(i => T.mask[i] && T.up[i] && !(T.mec && PP_MEC.detras(T.mec, T.up).includes(i))), cuantas, i => ppCentro(g, i)); };
    const apunta = elige(); if (!apunta.length) return;
    ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);
    const cae = lanza(id, k, apunta, T.n);
    T.bolas = (T.bolas || 0) + 1;
    setTimeout(() => {
      T.bolas--;
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      const celdas = apunta.every(i => T.up[i]) ? apunta : elige(); if (!celdas.length) return ppMiraSinToques(T);
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.mira(T);
      const r = golpea(T, celdas);
      if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
      const i = celdas[0];
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.salto(T, i, r, { id, hueco: k, dur: cae, celdas });
      ppFxToque(T, i, r); PP_ATAQUE_FX.golpe(T, i, id);
      ppManitaSigue(T);
      ppComboAmigo(T, r, i);
      ppTrasToque(T, i, r);
      if (!T.hecho) ppMiraSinToques(T);   // si era el último toque, ahora se ofrece seguir
    }, cae * 1000);
  }
  return Object.freeze({ lanza, golpea, suelta, avanza, pinta });
})();
