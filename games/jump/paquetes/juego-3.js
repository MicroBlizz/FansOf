// Fans Of · paquete games/jump/paquetes/juego-3.js (construir, ADR 276): 12 archivos; la tabla de líneas va en games/jump/paquetes/juego-3.js.lineas.json
// Fans of Jump · El reto del día y el fantasma del récord.
// · Reto del día: el río sale de una semilla con la fecha, así que ese día es el mismo para todo el mundo; se guarda tu
//   mejor marca de hoy (GUARDA.reto) y su fantasma. Sin tutorial. Prepara las carreras PvP (PLAN-JUMP.md).
// · Fantasma: se apunta dónde caes en cada salto (la huella) y, si es récord, se guarda; en la siguiente partida un conejito
//   lila transparente repite tu mejor partida a tu lado (en el reto, tu mejor de hoy).
'use strict';

const RETO = { activo: false, dia: '' };   // dia: el del reto que se está jugando (se fija al empezar: si pasa la medianoche, la marca va a ese día)
const FANTASMA = { huella: [], t0: 0 };
function semillaDe(txt) { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
function azarFijo(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// antes de hacer el río: en el reto, el azar del día
function preparaAzar() { if (RETO.activo) RETO.dia = hoy(); rnd = RETO.activo ? azarFijo(semillaDe('fansof-jump-' + RETO.dia)) : Math.random; }
const retoDeHoy = () => GUARDA.reto && GUARDA.reto.dia === (RETO.activo ? RETO.dia : hoy()) ? GUARDA.reto : null;
function empiezaReto() { RETO.activo = true; nuevaPartida('listo'); SONIDO.boton(); }
function vuelveAlMenu() { RETO.activo = false; nuevaPartida('menu'); SONIDO.boton(); }

/* ---------- la huella y el fantasma ---------- */
function empiezaHuella() { const c = JUEGO.conejo; FANTASMA.huella = [[0, Math.round(c.x), Math.round(c.wy)]]; FANTASMA.t0 = JUEGO.t; }
function apuntaHuella(x, wy) { if (FANTASMA.huella.length < 800) FANTASMA.huella.push([Math.round((JUEGO.t - FANTASMA.t0) * 100) / 100, Math.round(x), Math.round(wy)]); }
// al acabar: guarda la huella si es récord (o el mejor del reto de hoy)
function cierraRetoYHuella(record) {
  const J = JUEGO;
  if (RETO.activo) {
    const r = retoDeHoy();
    if (!r || J.puntos > r.mejor) { GUARDA.reto = { dia: RETO.dia, mejor: J.puntos, metros: J.metros, seg: J.t - FANTASMA.t0, fantasma: FANTASMA.huella, subida: false }; J.recordReto = true; subeMarcaReto(); }   // y a la clasificación del día (ranking.js)
  } else if (record) GUARDA.fantasma = FANTASMA.huella;
}
const huellaFantasma = () => RETO.activo ? (retoDeHoy() || {}).fantasma : GUARDA.fantasma;
// dónde va el fantasma ahora: espera en cada tronco y salta justo a tiempo de caer cuando cayó
function posFantasma() {
  const h = huellaFantasma(), J = JUEGO;
  if (!h || h.length < 2 || (J.modo !== 'juego' && J.modo !== 'casi')) return null;
  const tt = J.t - FANTASMA.t0;
  let i = 0; while (i < h.length - 1 && h[i + 1][0] <= tt) i++;
  if (i >= h.length - 1) { const f = h[h.length - 1], se = tt - f[0]; return se > 1 ? null : { x: f[1], wy: f[2], z: 0, alfa: 1 - se }; }
  const a = h[i], b = h[i + 1], d = Math.hypot(b[1] - a[1], b[2] - a[2]), T = Math.min(b[0] - a[0], 0.32 + d / 380), sale = b[0] - T;
  if (tt < sale) return { x: a[1], wy: a[2], z: 0, alfa: 1 };
  const k = (tt - sale) / T;
  return { x: a[1] + (b[1] - a[1]) * k, wy: a[2] + (b[2] - a[2]) * k, z: Math.sin(Math.PI * k) * (6 + d * 0.14), alfa: 1 };
}
function pintaFantasma() {
  const p = posFantasma(); if (!p) return;
  const y = pantY(p.wy); if (y < -40 || y > PAN.H + 20) return;
  const antes = G.globalAlpha;
  G.globalAlpha = 0.38 * p.alfa;
  spriteConejo(p.z > 1 ? 'salto2' : 'quieto0', p.x, y - p.z, TAM_CONEJO, 0, 1, 1, '#cdb6f7', '#b49ae8');
  G.globalAlpha = 0.8 * p.alfa;
  letras(RETO.activo ? tr('Tu mejor de hoy') : tr('Tu récord'), p.x, y - p.z - 38, 6, '#ffffff', { borde: PASTEL.lilaO, bw: 2, peso: 700 });
  G.globalAlpha = antes;
}

;
// Fans of Jump · El dron de Microblizz: desde los 200 m, de vez en cuando entra por un lado, vuela hasta un tronco que tienes
// delante, le suelta su cubo de barro y se va. Caer en un tronco embarrado resbala: se te cae un amigo (si llevas) y se
// pierde la racha; ahí no hay ¡Perfecto!.
'use strict';

const DRON = { activo: false, espera: 12, x: 0, wy: 0, lado: 1, fase: 0, t: 0, tronco: null, gota: null };
const DRON_ALTO = 34;
function reiniciaDron() { Object.assign(DRON, { activo: false, espera: 10 + Math.random() * 6, gota: null, tronco: null }); }

function avanzaDron(dt) {
  const J = JUEGO, c = J.conejo, D = DRON;
  if (D.gota) {
    D.gota.z -= dt * 70;
    if (D.gota.z <= 0) { const t = D.gota.tronco; if (RIO.troncos.includes(t)) { t.barro = true; salpica(t.x, t.wy, 10, '#9a6a40'); onda(t.x, t.wy, t.r * 0.8); } D.gota = null; }
  }
  if (!D.activo) {
    if (J.metros < 200 || tutoActivo()) return;
    D.espera -= dt;
    if (D.espera > 0) return;
    // elige un tronco libre que tengas delante
    const libres = RIO.troncos.filter(t => t.wy > c.wy + 60 && t.wy < c.wy + 200 && !t.amigo && !t.barro && t !== c.tronco);
    if (!libres.length) { D.espera = 2; return; }
    const t = libres[Math.floor(Math.random() * libres.length)];
    D.lado = Math.random() < 0.5 ? -1 : 1;
    Object.assign(D, { activo: true, fase: 0, t: 0, tronco: t, x: D.lado < 0 ? -30 : PAN.W + 30, wy: t.wy });
    SONIDO.dron();
    return;
  }
  D.t += dt;
  const t = D.tronco, vivo = RIO.troncos.includes(t);
  if (D.fase === 0) {                       // va hacia el tronco
    const ob = vivo ? t.x : PAN.W / 2;
    D.x += (ob - D.x) * Math.min(1, dt * 2.6); if (vivo) D.wy += (t.wy - D.wy) * Math.min(1, dt * 3);
    if (Math.abs(ob - D.x) < 2 || D.t > 2.4) { D.fase = 1; D.t = 0; }
  } else if (D.fase === 1) {                // suelta el barro
    if (vivo) { D.x = t.x; D.wy = t.wy; }
    if (D.t > 0.35) { if (vivo) D.gota = { tronco: t, z: 12 }; D.fase = 2; D.t = 0; }
  } else {                                  // y se va por el otro lado
    D.x += D.lado * -1 * dt * 110; D.wy += dt * 20;
    if (D.x < -40 || D.x > PAN.W + 40) { D.activo = false; D.espera = Math.max(5, 13 - J.metros / 150) + Math.random() * 5; }
  }
}
function pintaDron(t) {
  const D = DRON;
  if (D.gota && RIO.troncos.includes(D.gota.tronco)) { const g = D.gota, y = pantY(g.tronco.wy) - g.z; elipse(g.tronco.x, y, 3.2, 3.8, vol(g.tronco.x, y, 3.2, 3.8, '#8a5530'), '#4a2a14', 0.6); }
  if (!D.activo) return;
  const y = pantY(D.wy);
  elipse(D.x + 4, y + 2, 15, 5, 'rgba(30,70,80,0.25)', null);
  sprite('dron' + Math.floor(t * 20) % 2, D.x, y - DRON_ALTO + 24 + Math.sin(t * 6) * 1.5, 16, D.fase === 0 ? -D.lado * -0.12 : D.fase === 2 ? D.lado * 0.15 : 0);
}
// el barro encima de un tronco embarrado
function pintaBarroTronco(tr, y) {
  blanda([tr.x - tr.r * 0.55, y - 1, tr.x - tr.r * 0.2, y - tr.r * 0.35, tr.x + tr.r * 0.3, y - tr.r * 0.3, tr.x + tr.r * 0.6, y - 0.5, tr.x + tr.r * 0.2, y + tr.r * 0.2, tr.x - tr.r * 0.35, y + tr.r * 0.18], COL_RIO.barro, COL_RIO.barroO, 0.8);
  elipse(tr.x - tr.r * 0.15, y - tr.r * 0.12, tr.r * 0.14, tr.r * 0.06, 'rgba(255,255,255,0.35)', null);
}

;
// Fans of Jump · Cuando CrazyBunny cae al agua (o lo pilla la ola): una escena corta y divertida, para todos los públicos.
// Nadie se hunde: un instante a cámara lenta, un salpicón de verdad (corona de gotas del color del agua, columna, espuma y
// ondas), «¡Plaf!», y CrazyBunny asoma enseguida dentro de un flotador rosa, meciéndose tan contento. Se le escurre la capa,
// que queda flotando a su lado, y su corona (la de verdad, en 3D) sale disparada y le cae encima a la capa: ¡CLONK!
// Los amigos que llevaba a cuestas salen despedidos y flotan cada uno en su flotador pequeño, con corazones.
// Si lo pilla la ola, todo es de barro y caen manchas de barro en la pantalla que resbalan. También en la segunda oportunidad.
'use strict';

const MUERTE = { activa: false, t: 0, x: 0, wy: 0, barro: false, corona: null, burbujas: [], manchas: [], amigos: [], aplasta: 0, plaf: false, lado: 1 };
const LENTO_SEG = 0.4;    // lo que dura la cámara lenta del principio
const CAPA_DX = 16;       // la capa queda flotando a este lado del conejo
const FLOTADOR_T = 0.45;  // cuándo sale el flotador
// cuánto está metido en el agua (0 = fuera): se zambulle un momento y asoma con el flotador, con el agua por la cintura
const HUNDE = [[0, 0], [0.12, 0.45], [0.34, 0.52], [0.55, 0.16], [0.7, 0.24], [0.9, 0.2], [99, 0.2]];
function hundido(t) {
  let i = 0; while (i < HUNDE.length - 2 && HUNDE[i + 1][0] < t) i++;
  const [a, va] = HUNDE[i], [b, vb] = HUNDE[i + 1], k = Math.max(0, Math.min(1, (t - a) / (b - a))), e = k * k * (3 - 2 * k);
  return va + (vb - va) * e;
}

function empiezaMuerte(motivo) {
  const c = JUEGO.conejo, M = MUERTE;
  if (M.activa) return;
  const barro = motivo === 'ola', lado = c.x > PAN.W / 2 ? -1 : 1;
  Object.assign(M, { activa: true, t: 0, x: c.x, wy: c.wy, barro, lado, burbujas: [], manchas: [], aplasta: 0, plaf: false });
  // los amigos de la espalda salen despedidos, cada uno hacia un lado
  M.amigos = JUEGO.cuestas.slice(-3).map((id, i) => ({ id, x: c.x, wy: c.wy, z: 26 + i * 8, vx: (i % 2 ? 1 : -1) * (32 + Math.floor(i / 2) * 20) + azar(-4, 4), vwy: azar(-4, 10),   // a los lados, nunca delante de su cara
    vz: azar(45, 65), giro: 0, vgiro: azar(-8, 8), flota: false, fase: Math.random() * 6 }));
  // las gotas, del color del agua donde cae (más turbia cerca de la ola)
  const agua = barro ? '#9a6a40' : colorAgua(c.wy), brillo = barro ? '#d8a878' : colorAgua(c.wy, 0.85, 1);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + Math.random() * 0.2, s = azar(16, 42);
    FX.push({ t: 'gotaG', x: c.x, wy: c.wy, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.55, z: azar(2, 6), vz: azar(55, 105), r: azar(0.9, 1.9), color: agua, luz: brillo, v: 2 });
  }
  FX.push({ t: 'columna', x: c.x, wy: c.wy, color: agua, v: 0.7, v0: 0.7 });
  FX.push({ t: 'espuma', x: c.x, wy: c.wy, color: barro ? 'rgba(160,110,70,0.9)' : colorAgua(c.wy, 0.8, 0.95), v: 1.1, v0: 1.1 });
  onda(c.x, c.wy, 10, barro ? 'rgba(255,230,200,0.7)' : 'rgba(255,255,255,0.85)');
  for (let i = 0; i < 6; i++) M.burbujas.push({ x: c.x + azar(-7, 7), r: azar(1, 2.2), t: -i * 0.05, sube: azar(0.25, 0.45) });
  // la corona sale disparada de la cabeza y cae, justo, encima de la capa
  M.corona = { x: c.x, wy: c.wy, z: 26, vx: lado * CAPA_DX / 1.58, vz: 118, giro: 0, vgiro: azar(-9, 9), flota: false, fase: 0 };
  if (barro) for (let i = 0; i < 7; i++) M.manchas.push({ x: azar(10, PAN.W - 10), y: azar(30, PAN.H * 0.6), r: azar(6, 14), t: -i * 0.06, forma: Array.from({ length: 9 }, () => azar(0.75, 1.15)) });
  JUEGO.lento = LENTO_SEG;
}
function acabaMuerte() { Object.assign(MUERTE, { activa: false, corona: null, burbujas: [], manchas: [], amigos: [] }); }

function avanzaMuerte(dt) {
  const M = MUERTE; if (!M.activa) return;
  M.t += dt;
  for (const k of [0.25, 0.5]) if (M.t - dt < k && M.t >= k) onda(M.x, M.wy, 12, M.barro ? 'rgba(255,230,200,0.6)' : 'rgba(255,255,255,0.75)');
  // asoma con el flotador
  if (!M.plaf && M.t >= FLOTADOR_T) { M.plaf = true; aviso(tr('¡Plaf!'), M.x, M.wy + 18, '#ffffff', 11); onda(M.x, M.wy, 9); SONIDO.boing(); }
  const C = M.corona;
  if (C && !C.flota) {
    C.x += C.vx * dt; C.z += C.vz * dt; C.vz -= 170 * dt; C.giro += C.vgiro * dt;
    if (C.z <= 0) {
      C.z = 0; C.flota = true; C.giro = 0.2;
      M.aplasta = 1; aviso(tr('¡CLONK!'), C.x, M.wy + 8, '#ffd86a', 12); estrellas(C.x, M.wy, 5); SONIDO.clonk(); vibra(40);
    }
  } else if (C) C.fase += dt;
  for (const b of M.burbujas) b.t += dt;
  M.burbujas = M.burbujas.filter(b => b.t < b.sube + 0.2);
  for (const m of M.manchas) m.t += dt;
  M.aplasta = Math.max(0, M.aplasta - dt * 2.2);
  for (const a of M.amigos) {
    if (!a.flota) {
      a.x += a.vx * dt; a.wy += a.vwy * dt; a.z += a.vz * dt; a.vz -= 160 * dt; a.giro += a.vgiro * dt;
      if (a.z <= 0) {
        a.z = 0; a.flota = true; a.tronco = RIO.troncos.find(t => dentroTronco(t, a.x, a.wy) <= 1);
        if (a.tronco) { a.giro = 0; continue; }
        onda(a.x, a.wy, 6, M.barro ? 'rgba(255,230,200,0.6)' : 'rgba(255,255,255,0.8)'); salpica(a.x, a.wy, 7, M.barro ? '#9a6a40' : colorAgua(a.wy, 0.5)); corazones(a.x, a.wy + 6, 2); SONIDO.cae();
      }
    } else if (!a.tronco) { a.fase += dt; a.giro += (Math.sin(a.fase * 2.4) * 0.18 - a.giro) * Math.min(1, dt * 4); }
  }
}
// el conejo en el agua: cuánto bajarlo y cómo se mece
function hundeConejo() {
  const M = MUERTE;
  if (!M.activa) return { baja: JUEGO.conejo.hunde, giro: 0 };
  return { baja: hundido(M.t) + Math.sin(M.t * 3) * 0.02, giro: Math.sin(M.t * (M.t < 0.6 ? 17 : 2.4)) * (M.t < 0.6 ? 0.13 : 0.09) };
}
// el flotador de plástico (dibujo 3D, en dos mitades: la de atrás va detrás del que flota y la de delante lo tapa);
// r: el radio por fuera, en medidas del mundo
function flotador(x, y, r, delante, k = 1) {
  if (!delante) elipse(x + 1, y + 2, r * 1.05 * k, r * 0.4 * k, 'rgba(30,70,80,0.22)', null);   // su sombra en el agua
  sprite(delante ? 'flotador_delante' : 'flotador_atras', x, y, r / 1.02 * k);
}
// la parte de atrás del flotador (antes del conejo) y la de delante (después)
function flotadorConejo(delante) {
  const M = MUERTE; if (!M.activa || M.t < FLOTADOR_T) return;
  const k = Math.min(1, (M.t - FLOTADOR_T) / 0.15), s = k < 1 ? 0.6 + k * 0.5 : 1 + Math.sin((M.t - FLOTADOR_T) * 3) * 0.02;
  flotador(JUEGO.conejo.x, pantY(M.wy) + 1 + Math.sin(M.t * 3) * 0.6, 15, delante, s);
}

// en el agua, debajo de todo: un brillo claro donde ha caído
function pintaMuerteAgua() {
  const M = MUERTE; if (!M.activa) return;
  G.globalAlpha = 0.25 * Math.max(0, 1 - M.t / 2);
  elipse(M.x, pantY(M.wy) + 2, 18, 7, M.barro ? '#c99060' : '#ffffff', null);
  G.globalAlpha = 1;
}
// encima: unas burbujitas al zambullirse, la capa flotando, los amigos en sus flotadores y la corona
function pintaMuerteAire(t) {
  const M = MUERTE; if (!M.activa) return;
  const y0 = pantY(M.wy);
  for (const b of M.burbujas) {
    if (b.t < 0) continue;
    const k = Math.min(1, b.t / b.sube), y = y0 + 3 - k * 4;
    if (b.t > b.sube) { G.globalAlpha = Math.max(0, 1 - (b.t - b.sube) / 0.2); elipse(b.x, y, b.r * 1.6, b.r * 0.8, null, '#ffffff', 0.6); G.globalAlpha = 1; continue; }
    elipse(b.x, y, b.r, b.r, 'rgba(220,250,255,0.35)', '#ffffff', 0.6); elipse(b.x - b.r * 0.35, y - b.r * 0.35, b.r * 0.3, b.r * 0.3, '#ffffff', null);
  }
  // la capa, que se le escurre y queda flotando a su lado
  const tc = M.t - 0.5, cx = M.x + M.lado * CAPA_DX;
  if (tc > 0) {
    const e = Math.min(1, tc / 0.5), s = 0.7 + 0.3 * e * e * (3 - 2 * e), f = Math.floor(M.t * 1.6) % 2, y = y0 + 3 + Math.sin(M.t * 1.8) * 0.8;
    const antes = G.globalAlpha; G.globalAlpha = antes * e;
    elipse(cx, y + 1, 13 * s, 4 * s, 'rgba(30,70,80,0.2)', null);
    const ang = Math.sin(M.t * 0.9) * 0.08, sq = 1 - M.aplasta * 0.3 * Math.cos(M.aplasta * 14);   // el golpe de la corona la aplasta y rebota
    spriteTeñido('capaflota' + f, GUARDA.capa || '#ff7a1a', cx, y, 9 * s, ang, 1 + (1 - sq) * 0.5, sq);
    sprite('capaflota' + f + 'oro', cx, y, 9 * s, ang, 1 + (1 - sq) * 0.5, sq);
    G.globalAlpha = antes;
  }
  for (const a of M.amigos) {
    const ya = pantY(a.wy), f = Math.floor(t * 3 + a.fase) % 2;
    if (a.tronco) { sprite(a.id + '_susto' + f, a.tronco.x + (a.x - a.tronco.x) * 0.5, pantY(a.tronco.wy) + 1, 9); continue; }   // sentado en un tronco
    if (!a.flota) { sprite(a.id + '_susto' + f, a.x, ya - a.z, 9, a.giro); continue; }
    const bob = Math.sin(a.fase * 3) * 0.7;
    flotador(a.x, ya + 1 + bob, 7.5, false);
    sprite(a.id + '_susto' + f, a.x, ya + 2 + bob, 9, a.giro);
    flotador(a.x, ya + 1 + bob, 7.5, true);
  }
  const C = M.corona;
  if (C) {
    const y = C.flota ? y0 + 3 + Math.sin(M.t * 1.8) * 0.8 - 1 + M.aplasta * 2 : y0 - C.z;
    sprite('corona_suelta', C.flota ? cx : C.x, y, TAM_CONEJO, C.giro);
  }
}
// las manchas de barro en la pantalla: salen de golpe, resbalan despacio y se van
function pintaManchas() {
  const M = MUERTE; if (!M.activa || !M.manchas.length) return;
  for (const m of M.manchas) {
    if (m.t < 0) continue;
    const s = Math.min(1, m.t / 0.08), baja = m.t * 7, alfa = Math.max(0, Math.min(0.9, 2.4 - m.t));
    if (alfa <= 0) continue;
    G.globalAlpha = alfa;
    const p = [];
    m.forma.forEach((f, i) => { const a = i / m.forma.length * Math.PI * 2; p.push(m.x + Math.cos(a) * m.r * f * s, m.y + baja + Math.sin(a) * m.r * f * s * 0.85); });
    blanda(p, COL_RIO.barro, COL_RIO.barroO, 0.8);
    elipse(m.x + m.r * 0.3, m.y + baja + m.r * 0.9 + baja * 0.6, m.r * 0.2, m.r * 0.3 + baja * 0.3, COL_RIO.barro, null);   // la gota que chorrea
    elipse(m.x - m.r * 0.3, m.y + baja - m.r * 0.35, m.r * 0.25, m.r * 0.13, 'rgba(255,255,255,0.35)', null);
    G.globalAlpha = 1;
  }
}

;
// Fans of Jump · El FINAL VERDADERO: a los 9.999 m se acaba el río. Tras el último tronco está la madriguera de CrazyBunny
// (una colina con su puerta redonda) y un montón de animales esperándole y aplaudiendo. CrazyBunny salta hasta la puerta,
// la fiesta de la Fiebre se pone a tope (fiesta.js) y sale CONGRATULATIONS en letras de arcoíris. La marca se apunta como
// siempre (apuntaPartida) y el ranking del servidor rechaza las imposibles (servidor/63-jump-ranking.sql): sin trampas.
'use strict';

const FINAL_M = 9999, FINAL_WY = FINAL_M * 10;
const ORILLA_FINAL = FINAL_WY + 12;     // donde acaba el agua y empieza la pradera
const CASA_WY = FINAL_WY + 118;         // la madriguera
const PUERTA_WY = FINAL_WY + 62;        // donde se queda CrazyBunny, delante de la puerta
const FINAL = { gente: [], letras: 0 };

// el público: muchos animales en filas a los dos lados del camino hasta la puerta (siempre el mismo orden)
function preparaPublico() {
  const W = PAN.W, ids = ['zorro', 'castor', 'suricata', 'mapache', 'ardilla'], g = [];
  let k = 0;
  for (let fila = 0; fila < 5; fila++) {
    const wy = FINAL_WY + 26 + fila * 22, n = 4 + (fila % 2);
    for (let i = 0; i < n; i++) for (const lado of [-1, 1]) {
      const x = W / 2 + lado * (26 + i * (W * 0.42 - 26) / Math.max(1, n - 1) + (fila % 2) * 6);
      if (fila >= 3 && Math.abs(x - W / 2) < W * 0.3) continue;   // detrás, la colina
      g.push({ id: ids[k++ % ids.length], x, wy, tam: 9.5 - fila * 0.5, f: (k * 0.37) % 1 * 6, lado });
    }
  }
  FINAL.gente = g.sort((a, b) => b.wy - a.wy);   // de lo más lejano a lo más cercano
}

function empiezaFinal() {
  const J = JUEGO, c = J.conejo;
  if (J.modo !== 'juego') return;
  J.modo = 'final'; J.tFin = 0; APUNTA.activo = false;
  GUARDA.finales = (GUARDA.finales || 0) + 1;
  apuntaPartida('final');
  preparaPublico();
  FIESTA.nivel = 5; llamaFans(6);   // la fiesta a tope, sin su letrero (aquí manda el CONGRATULATIONS)
  // el último salto, solo, hasta la puerta
  c.tronco = null;
  c.salto = { x0: c.x, wy0: c.wy, x1: PAN.W / 2, wy1: PUERTA_WY, t: 0, T: 0.9, alto: 26 };
  SONIDO.salto();
}
function llegaMadriguera() {
  telFin('final');
  const J = JUEGO, c = J.conejo, s = c.salto;
  c.salto = null; c.x = s.x1; c.wy = s.wy1; c.cae = 1; c.ang = 0;
  confeti(PAN.W / 2, c.wy, 120); for (let i = 0; i < 6; i++) FIESTA.globos.push(globo(true)); for (let i = 0; i < 4; i++) fuego();
  SONIDO.fiesta(5); vibra([40, 60, 40, 60, 120]);
}
const camaraFinal = () => CASA_WY - PAN.H * 0.6;

/* ---------- pintar ---------- */
// la pradera del final, la madriguera y su público (encima del río, debajo de los troncos)
function pintaPradera(t) {
  const W = PAN.W, y0 = pantY(ORILLA_FINAL);
  if (y0 < -10) return;
  // la hierba con su orilla de arena ondulada
  G.beginPath(); G.moveTo(0, -5);
  for (let x = 0; x <= W; x += 5) G.lineTo(x, y0 + 4 + Math.sin(x / 13) * 2.5);
  G.lineTo(W, -5); G.closePath(); G.fillStyle = COL_RIO.arena; G.fill();
  G.beginPath(); G.moveTo(0, -5);
  for (let x = 0; x <= W; x += 5) G.lineTo(x, y0 - 2 + Math.sin(x / 13 + 1) * 2.5);
  G.lineTo(W, -5); G.closePath(); G.fillStyle = COL_RIO.hierba; G.fill();
  // el caminito de piedras hasta la puerta y unas flores
  for (let i = 0; i < 5; i++) elipse(W / 2 + Math.sin(i * 1.7) * 3, pantY(FINAL_WY + 20 + i * 9), 5 - i * 0.4, 2, COL_RIO.piedra, null);
  for (let i = 0; i < 24; i++) { const x = (i * 53) % W, wy = FINAL_WY + 18 + (i * 37) % 150; sprite(i % 2 ? 'flor0' : 'flor1', x, pantY(wy), 4.5); }
  const atras = FINAL.gente.filter(g => g.wy > CASA_WY - 20), delante = FINAL.gente.filter(g => g.wy <= CASA_WY - 20);
  atras.forEach(g => pintaFan(g, t));
  sprite('madriguera', W / 2, pantY(CASA_WY), W * 0.24);
  delante.forEach(g => pintaFan(g, t));
}
// cada animal del público bota y aplaude (las dos fotos de «animando», muy deprisa)
function pintaFan(g, t) {
  const y = pantY(g.wy), bote = Math.abs(Math.sin(t * 6 + g.f)) * 3.5;
  elipse(g.x, y + 1, g.tam * 0.45, g.tam * 0.16, 'rgba(60,90,40,0.25)', null);
  sprite(g.id + '_anima' + (Math.floor(t * 8 + g.f) % 2), g.x, y - bote, g.tam, Math.sin(t * 6 + g.f) * 0.06, g.lado < 0 ? 1 : -1, 1);
}

// CONGRATULATIONS en letras de arcoíris que saltan una a una, y luego la tarjeta con la marca y los botones
function pintaFinalVerdadero() {
  const J = JUEGO, W = PAN.W, H = PAN.H, t = J.tFin;
  if (t < 1.1) return;
  const txt = 'CONGRATULATIONS!', tam = Math.min(16, W / 12.5), anchos = [...txt].map(l => anchoLetras(l, tam, { logo: true }) * 0.98);
  let x = W / 2 - anchos.reduce((a, b) => a + b, 0) / 2;
  const y = H * 0.13;
  [...txt].forEach((l, i) => {
    const k = Math.max(0, Math.min(1, (t - 1.1 - i * 0.05) / 0.3)), pop = k < 1 ? 0.3 + k * 0.9 : 1.2 - Math.min(0.2, (t - 1.4 - i * 0.05) * 0.8);
    if (k > 0) aqui(x + anchos[i] / 2, y + Math.sin(t * 4 + i * 0.6) * 2.5, Math.sin(t * 3 + i) * 0.08, pop, pop, () => letras(l, 0, 0, tam, ARCOIRIS[i % 7], { logo: true, borde: '#ffffff', bw: 3.4 }));
    x += anchos[i];
  });
  if (t > 1.9) {
    G.globalAlpha = Math.min(1, (t - 1.9) * 3);
    letras(tr('¡Has llegado a la madriguera!'), W / 2, y + 20, 9.5, '#ffffff', { borde: OLC, bw: 2.6 });
    letras(tr('El final verdadero'), W / 2, y + 31, 7.5, PASTEL.oro, { borde: OLC, bw: 2.2 });
    G.globalAlpha = 1;
  }
  if (t < 4.5) return;
  // la tarjeta de abajo: la marca y otra vez o a la portada
  const e = Math.min(1, (t - 4.5) / 0.3), cw = W - 40, chh = 74, cx = 20, cy = H - chh - 18 + (1 - e) * 30;
  G.globalAlpha = e;
  caja(cx + 2, cy + 3, cw, chh, 6, 'rgba(40,25,60,0.35)', null);
  caja(cx, cy, cw, chh, 6, PASTEL.papel, OLC, 1);
  letras(tr('Huida') + ': ' + J.metros.toLocaleString('es-ES') + ' m', W / 2, cy + 11, 8, PASTEL.texto);
  letras(tr('Pérdidas de Microblizz') + ': ' + J.puntos.toLocaleString('es-ES') + ' €', W / 2, cy + 22, 7.5, PASTEL.texto);
  const bw = 96, bh = 20, bx = W / 2 - bw / 2 + 16, by = cy + chh - 28;
  caja(bx, by + 2, bw, bh, 5, OLC, null); caja(bx, by, bw, bh, 5, PASTEL.melocoton, OLC, 1);
  letras(tr('¡Más caos!'), bx + bw / 2, by + 10.5, 12, '#ffffff', { logo: true, borde: PASTEL.melocotonO, bw: 2.6 });
  const mx = bx - 36, mw = 28;
  caja(mx, by + 2, mw, bh, 5, OLC, null); caja(mx, by, mw, bh, 5, PASTEL.papel, OLC, 1); iconoCasa(mx + mw / 2, by + 10);
  G.globalAlpha = 1;
  if (e >= 1) boton(bx - 6, by - 6, bw + 12, bh + 12, () => { nuevaPartida('listo'); SONIDO.boton(); });
  if (e >= 1) boton(mx - 4, by - 4, mw + 8, bh + 8, vuelveAlMenu);
}

;
// Fans of Jump · El RANKING MUNDIAL (servidor/63-jump-ranking.sql), en la pestaña «Ranking mundial» de Mis récords: los 50 primeros
// y, si estás más abajo, tu puesto aparte (de cuántos), sin cargar a todos. Tu mejor marca se sube al acabar una partida con récord
// (y al arrancar, si aún no está subida); el servidor rechaza las imposibles. En el ranking solo sale tu apodo y tu marca: el nombre
// que pongas aquí (sin palabrotas ni datos de contacto: lo filtra el servidor) o, si no, «Fan#XXXX». Con cuenta es el nombre de la cuenta: cambiarlo
// pasa por el caso de uso de core (CUENTA_NOMBRE_CASOS, tarea 787), que el servidor deja una vez cada 7 días; si dice que no, la ventana dice por qué.
'use strict';

const RANKING = { datos: null, cargando: false, error: false, t: -99, reto: { datos: null, cargando: false, error: false, t: -99, dia: '' } };   // reto: la clasificación del reto del día (73)
const hayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
const ahoraS = () => performance.now() / 1000;

function subeMarca(puntos, metros, seg) {
  if (!hayRanking() || puntos <= 0) return;
  CUENTA.rpc('jump_marca', { p_puntos: Math.round(puntos), p_metros: Math.round(metros), p_segundos: Math.max(1, Math.round(seg)) })
    .then(() => { GUARDA.marcaSubida = Math.max(GUARDA.marcaSubida || 0, puntos); salvaGuarda(); RANKING.t = -99; })
    .catch(e => {
      // el servidor dice que la marca es imposible: se da por subida (no se reintenta para siempre); sin red, se reintenta al volver la conexión
      if (/marca_imposible/.test(String(e && (e.message || e)))) { GUARDA.marcaSubida = Math.max(GUARDA.marcaSubida || 0, puntos); salvaGuarda(); }
    });
}
if (window.addEventListener) window.addEventListener('online', () => setTimeout(subePendiente, 1500));
// la marca del reto del día (servidor/73-jump-reto.sql): se sube al acabar un reto con récord del día; si no hay red, al arrancar o al volver la red
function subeMarcaReto() {
  const r = GUARDA.reto;
  if (!hayRanking() || !r || !r.mejor || r.subida) return;
  CUENTA.rpc('jump_reto_marca', { p_dia: r.dia, p_puntos: Math.round(r.mejor), p_metros: Math.round(r.metros || 0), p_segundos: Math.max(1, Math.round(r.seg || Math.max(10, (r.metros || 0) / 3))) })
    .then(() => { if (GUARDA.reto === r) { r.subida = true; salvaGuarda(); } RANKING.reto.t = -99; })
    .catch(e => { if (/marca_imposible|dia_no_vale/.test(String(e && (e.message || e)))) { r.subida = true; salvaGuarda(); } });
}
// al arrancar: la mejor marca que aún no esté en el servidor (las de antes del ranking no tienen su tiempo: se estima por lo alto)
function subePendiente() {
  subeMarcaReto();
  if ((GUARDA.marcaSubida || 0) < GUARDA.mejor) subeMarca(GUARDA.mejor, GUARDA.mejorM, GUARDA.mejorSeg || Math.max(10, GUARDA.mejorM / 3));
}
// cual: RANKING (mundial) o RANKING.reto (el día de hoy: si cambia el día, se vuelve a pedir)
function cargaRanking(cual = RANKING) {
  const reto = cual === RANKING.reto, dia = hoy();
  if (reto && cual.dia !== dia) { cual.dia = dia; cual.datos = null; cual.t = -99; }
  if (!hayRanking() || cual.cargando || ahoraS() - cual.t < 30) return;
  cual.cargando = true;
  (reto ? CUENTA.rpc('jump_reto_ranking', { p_dia: dia }) : CUENTA.rpc('jump_ranking', {}))
    .then(d => { cual.datos = d; cual.error = false; cual.t = ahoraS(); })
    .catch(() => { cual.error = true; cual.t = ahoraS() - 20; })
    .then(() => { cual.cargando = false; });
}

/* ---------- tu nombre (una ventanita encima del juego) ---------- */
function pideNombre() {
  if (document.getElementById('jm-nombre')) return;
  const d = document.createElement('div');
  d.id = 'jm-nombre';
  d.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:rgba(40,25,60,.45);z-index:50;font-family:"Baloo 2",system-ui,sans-serif';
  d.innerHTML = `<form style="background:#fbf4ff;border:3px solid #3d2a5c;border-radius:18px;padding:16px 18px;width:min(84vw,320px);box-shadow:0 5px 0 rgba(40,25,60,.35);text-align:center;color:#4a3070">
    <div style="font:800 18px/1.1 'Baloo 2',sans-serif;margin-bottom:6px">${tr('Tu nombre en el ranking')}</div>
    <div style="font:700 13px/1.25 'Baloo 2',sans-serif;color:#7a62a0;margin-bottom:10px">${tr('De 3 a 14 letras. Sin tu nombre real ni datos de contacto: lo verá todo el mundo.')}</div>
    <input maxlength="14" style="width:100%;box-sizing:border-box;font:800 18px 'Baloo 2',sans-serif;padding:8px 10px;border:2px solid #cdb6f7;border-radius:12px;background:#fff;color:#4a3070;text-align:center;outline:none">
    <div data-aviso role="status" style="font:700 12px/1.25 'Baloo 2',sans-serif;color:#c0503a;margin-top:6px;min-height:0"></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button type="button" data-no style="flex:1;font:800 15px 'Baloo 2',sans-serif;padding:8px;border:2px solid #3d2a5c;border-radius:12px;background:#f1e8fb;color:#7a62a0">${tr('Cancelar')}</button>
    <button style="flex:1;font:800 15px 'Baloo 2',sans-serif;padding:8px;border:2px solid #3d2a5c;border-radius:12px;background:#ffb38a;color:#fff">${tr('Guardar')}</button></div></form>`;
  document.body.appendChild(d);
  const f = d.querySelector('form'), i = d.querySelector('input');
  i.value = GUARDA.name || '';
  setTimeout(() => i.focus(), 50);
  const cierra = () => d.remove();
  d.querySelector('[data-no]').onclick = cierra;
  const aviso = d.querySelector('[data-aviso]'), boton = f.querySelector('button:not([data-no])');
  let ocupado = false;
  const guardaSinCerrar = n => { GUARDA.name = n; salvaGuarda(); RANKING.t = -99; RANKING.reto.t = -99; setTimeout(cargaRanking, 1500); };
  const guarda = n => { guardaSinCerrar(n); SONIDO.compra(); cierra(); };
  f.onsubmit = async e => {
    e.preventDefault();
    const limpio = CUENTA_NOMBRE.limpiar(i.value);
    if (!limpio.ok) { i.style.borderColor = '#e0703e'; return; }
    const n = limpio.valor;
    // con cuenta, el nombre es el de la cuenta: se cambia gratis una vez cada 7 días y primero lo dice el servidor (servidor/299, tarea 787)
    const conCuenta = hayRanking() && CUENTA.invitado === false;
    if (!conCuenta || n === GUARDA.name) { guarda(n); return; }
    if (ocupado) return;
    ocupado = true; boton.disabled = true; aviso.textContent = tr('Comprobando…');
    let r = null, yaTiene = '';
    try {
      if (!GUARDA.name) { const p = await CUENTA.perfil(); yaTiene = (p && p.nombre) || ''; }   // la primera vez: ¿la cuenta ya tiene nombre?
      if (!GUARDA.name && !yaTiene) { guarda(n); CUENTA.ponNombre(n).catch(() => { /* sin red: vale el de la partida */ }); return; }   // no: el escrito (la primera vez no cuenta)
      if (yaTiene && yaTiene !== n) { guardaSinCerrar(yaTiene); i.value = yaTiene; aviso.textContent = tr('Tu cuenta ya se llama {n}: es tu nombre en todos los juegos.', { n: yaTiene }); return; }
      if (yaTiene) { guarda(n); return; }
      r = await CUENTA_NOMBRE_CASOS.sesion.cambiar(n);
    } finally { ocupado = false; boton.disabled = false; }
    if (r.ok) { guarda(r.nombre); return; }   // aunque cerrara la ventana mientras contestaba: el servidor ya lo cambió
    i.style.borderColor = '#e0703e';
    aviso.textContent = tr(CUENTA_NOMBRE.aviso(r.motivo), { f: CUENTA_NOMBRE.cuando(r.desde, IDIOMA.actual) });
  };
  i.oninput = () => { aviso.textContent = ''; i.style.borderColor = '#cdb6f7'; };
}

/* ---------- la pestaña ---------- */
function filaRanking(f, x, y, w) {
  const yo = f.yo;
  if (yo) caja(x - 2, y - 6, w + 4, 12.5, 4, 'rgba(205,182,247,0.55)', null);
  const medalla = ['#ffd86a', '#dfe3ee', '#f0b48a'][f.puesto - 1];
  if (medalla) { elipse(x + 7, y, 5.4, 5.4, vol(x + 7, y, 5.4, 5.4, medalla), OLC, 0.6); letras(String(f.puesto), x + 7, y + 0.5, 6.4, PASTEL.texto); }
  else letras(f.puesto.toLocaleString('es-ES') + '.º', x + 7, y + 0.4, 6.2, PASTEL.suave, { peso: 800 });
  letras(f.nombre, x + 16, y + 0.4, 7.2, yo ? PASTEL.lilaO : PASTEL.texto, { alin: 'left', peso: yo ? 800 : 700 });
  letras(f.puntos.toLocaleString('es-ES') + ' €', x + w - 2, y + 0.4, 7.2, PASTEL.texto, { alin: 'right' });
}
function pintaRanking(x, y, w, h, cual = RANKING) {
  cargaRanking(cual);
  const D = cual.datos, W = PAN.W;
  // tu nombre, arriba
  const nom = (D && D.yo && D.yo.nombre) || GUARDA.name || tr('sin nombre');
  letras(tr('Tu nombre') + ': ' + nom, x + 4, y + 6, 7, PASTEL.texto, { alin: 'left', peso: 800 });
  const bt = tr('Cambiar'), bw = anchoLetras(bt, 6.6) + 12;
  caja(x + w - bw, y, bw, 12, 4, PASTEL.melocoton, OLC, 0.7); letras(bt, x + w - bw / 2, y + 6.4, 6.6, '#ffffff', { borde: PASTEL.melocotonO, bw: 1.6 });
  boton(x + w - bw - 3, y - 3, bw + 6, 18, pideNombre);
  const y0 = y + 17;
  const aviso = t => envuelve(t, w - 10, 7).forEach((l, i) => letras(l, W / 2, y0 + 26 + i * 9, 7, PASTEL.suave, { peso: 700 }));
  if (!hayRanking()) return aviso(tr('El ranking necesita conexión a internet.'));
  if (!D) return aviso(cual.error ? tr('Sin conexión: el ranking vuelve cuando haya red.') : tr('Cargando…'));
  const lista = D.lista || [], yo = D.yo, fuera = yo && yo.puesto > lista.length;
  if (!lista.length) return aviso(cual === RANKING.reto ? tr('Hoy aún no hay nadie. ¡Juega el reto del día y sé el primero!') : tr('Aún no hay nadie. ¡Juega una partida y sé el primero!'));
  const pie = fuera ? 26 : 12;
  contenido(x, y0, w, h - 17 - pie, z => { lista.forEach((f, i) => filaRanking(f, x + 2, z + 7 + i * 13, w - 4)); return z + 7 + lista.length * 13; });
  // abajo: tu puesto, aunque estés muy abajo, y cuántos hay
  const yp = y + h - pie;
  caja(x, yp - 3, w, 0.6, 0, PASTEL.raya, null);
  if (fuera) filaRanking(yo, x + 2, yp + 6, w - 4);
  letras(yo ? tr('Tu puesto: {p} de {n}', { p: yo.puesto.toLocaleString('es-ES'), n: (+D.total || 0).toLocaleString('es-ES') }) : cual === RANKING.reto ? tr('Juega el reto del día para salir aquí.') : tr('Juega una partida para salir en el ranking.'), W / 2, yp + (fuera ? 18 : 5), 6.6, PASTEL.suave, { peso: 700 });
}

;
// Fans of Jump · DATOS DE PARTIDA ANÓNIMOS (core/js/sistema/telemetria.js → servidor/74-jump-telemetria.sql): para saber dónde cae la gente,
// cuánto dura una partida y si la dificultad está bien cuando haya jugadores de verdad. Sin nombre ni cuenta: cada partida es un UUID al azar.
// Solo manda si el grifo «jump-telemetria» está abierto y el jugador no ha apagado «Datos de partida anónimos» (está en Mi cuenta).
// Qué se manda: al empezar, la partida (reto y tutorial sí o no); en cada caída al agua o alcance de la ola, dónde y por qué; al acabar, el resumen.
'use strict';

TELEMETRIA.configurar({ rpc: 'enviar_jump', grifo: 'jump-telemetria', abiertoSinFila: false, descripcion: 'Mandar datos anónimos de cada partida de Fans of Jump (dónde cae la gente y cuánto dura) para afinar la dificultad' });

function telResumen(estado) {
  const J = JUEGO;
  return { estado, version: typeof VERSION !== 'undefined' ? String(VERSION) : '', alfa: !!NUCLEO.alfa, reto: !!RETO.activo, tutorial: !!tutoActivo() || !!J.tutoHecho,
    metros: J.metros, segundos: Math.round(J.t), puntos: J.puntos, saltos: J.saltos, perfectos: J.perfectos, rescatados: J.rescatados, zanas: J.zanas, seguidos: J.seguidos };
}
function telEmpieza() { JUEGO.tel = { id: TELEMETRIA.nueva(), n: 0 }; TELEMETRIA.estado(JUEGO.tel.id, telResumen('en curso')); }
// una caída: dónde (metros) y por qué (barro, ola, tortuga, crac, resbala)
function telCaida(causa) { const t = JUEGO.tel; if (t) TELEMETRIA.evento(t.id, { n: t.n++, m: JUEGO.metros, c: String(causa || 'barro').slice(0, 12) }); }
function telFin(estado) { const t = JUEGO.tel; if (t) { TELEMETRIA.estado(t.id, telResumen(estado), true); JUEGO.tel = null; } }

;
// Fans of Jump · Compartir una partida desde el parte de incidencias: una tarjeta (foto de la pantalla con tus cifras encima) por el menú
// del móvil si deja mandar imágenes (Android, iPhone); si no, se descarga la imagen y el texto se copia al portapapeles. Lleva el enlace
// del juego. En el reto del día, el texto reta a batirte en el mismo río.
'use strict';

const COMPARTE_URL = 'https://fansof.games/games/jump/';

// la tarjeta: la pantalla de ahora (el parte se ve detrás) con una franja abajo con las cifras y el enlace
function tarjetaComparte() {
  const J = JUEGO, k = 2, c2 = document.createElement('canvas'), W = PAN.W, H = PAN.H;
  c2.width = W * k; c2.height = H * k;
  const g = c2.getContext('2d');
  g.drawImage(cv, 0, 0, c2.width, c2.height);
  g.scale(k, k);
  const fh = 58, y = H - fh;
  g.fillStyle = 'rgba(61,42,92,0.92)'; g.fillRect(0, y, W, fh);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 11px ${FUENTE}`;
  g.fillText((RETO.activo ? tr('Reto del día') + ' · ' : '') + tr('{m} m de huida', { m: J.metros }) + ' · ' + J.puntos.toLocaleString('es-ES') + ' €', W / 2, y + 14);
  g.font = `22px ${FUENTE_LOGO}`; g.fillText('FANS OF JUMP', W / 2, y + 33);
  g.font = `700 7px ${FUENTE}`; g.fillStyle = '#ffd86a'; g.fillText('fansof.games', W / 2, y + 49);
  return c2;
}
function textoComparte() {
  const J = JUEGO, p = J.puntos.toLocaleString('es-ES');
  return (RETO.activo
    ? tr('Reto del día de Fans of Jump: he huido {m} m y Microblizz ha perdido {p} €. Mismo río para todos: ¿me ganas?', { m: J.metros, p })
    : tr('He huido {m} m de Microblizz en Fans of Jump y le he costado {p} €. ¿Me ganas?', { m: J.metros, p })) + ' ' + COMPARTE_URL;
}
function comparte() {
  if (JUEGO.modo !== 'fin') return;
  SONIDO.boton();
  const texto = textoComparte();
  tarjetaComparte().toBlob(blob => {
    const archivo = blob && new File([blob], 'fans-of-jump.png', { type: 'image/png' });
    if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) { navigator.share({ files: [archivo], title: 'Fans of Jump', text: texto }).catch(() => { /* cancelado */ }); return; }
    if (navigator.share) { navigator.share({ title: 'Fans of Jump', text: texto, url: COMPARTE_URL }).catch(() => { /* cancelado */ }); return; }
    // en el PC: se descarga la imagen y el texto va al portapapeles
    if (blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = archivo.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).catch(() => { /* sin permiso */ });
    toast(tr('Imagen guardada y texto copiado: mándaselo a tus amigos'));
  }, 'image/png');
}
// el icono: una flecha que sale de una caja
function iconoComparte(x, y) {
  caja(x - 5, y - 1, 10, 6.5, 1.2, null, PASTEL.texto, 1);
  trazo(x, y + 1.5, x, y - 6, 1.1, PASTEL.texto, null);
  trazo(x, y - 6, x - 3, y - 3, 1.1, PASTEL.texto, null); trazo(x, y - 6, x + 3, y - 3, 1.1, PASTEL.texto, null);
}

;
// Fans of Jump · Lo que se ve en la partida: el río, las cintas de obra, los troncos, el conejo con sus amigos a la espalda,
// la ola, la puntería (puntitos y zanahoria de fuerza), el marcador (la RABIA) y el parte de incidencias del final. También
// recoge el dedo: los botones y los paneles primero; si no, arrastrar hacia atrás para apuntar y soltar para saltar.
'use strict';

const TAM_CONEJO = 14, TAM_JINETE = 10;

// parte un texto en líneas que caben en «ancho»
function envuelve(s, ancho, size) {
  const out = []; let linea = '';
  for (const p of s.split(' ')) {
    const prueba = linea ? linea + ' ' + p : p;
    if (!linea || anchoLetras(prueba, size, { peso: 700 }) <= ancho) linea = prueba; else { out.push(linea); linea = p; }
  }
  if (linea) out.push(linea);
  return out;
}

// el fotograma del conejo: quieto (la capa se mece), agachado al apuntar, el salto (según lo que lleva de vuelo) y la caída
function cuadroConejo() {
  const J = JUEGO, c = J.conejo, s = c.salto;
  if (s) return 'salto' + Math.min(5, Math.floor(Math.min(1, s.t / s.T) * 6));
  if (J.modo === 'fin') return 'aterriza0';
  if (c.cae > 0) return 'aterriza' + Math.min(3, Math.floor((1 - c.cae) * 4));
  if (APUNTA.activo && saltoApuntado()) return 'agacha';
  return 'quieto' + Math.floor(J.t * 7) % 8;
}
function pintaConejo() {
  const J = JUEGO, c = J.conejo, s = c.salto, t = J.t;
  let y = pantY(c.wy), h = 0, sx = 1, sy = 1;
  if (s) {
    const k = Math.min(1, s.t / s.T), arco = Math.sin(Math.PI * k), cerca = 1 + arco * (GUARDA.suave ? 0.12 : 0.32);   // al subir se acerca a la cámara: crece
    h = arco * s.alto; sx = sy = cerca;
  } else if (APUNTA.activo) { const f = (saltoApuntado() || { fuerza: 0 }).fuerza; sx = 1 + f * 0.06; sy = 1 - f * 0.08; }
  if (c.tronco) y += 1.2;
  // la sombra en el agua (se encoge y se aclara al subir)
  if (J.modo !== 'fin') { const lejos = Math.min(1, h / 30); elipse(c.x + 1.5, y + 2, 13 * (1 - lejos * 0.35), 5.5 * (1 - lejos * 0.35), `rgba(30,70,80,${0.3 - lejos * 0.14})`, null); }
  // en la Fiebre, un aro de arcoíris a sus pies; con el casco de obra, el casco amarillo encima
  if (J.fiebre > 0 && J.modo !== 'fin') ARCOIRIS.forEach((col, i) => elipse(c.x, y - h * 0.3, 15 + i * 1.2 + Math.sin(t * 8) * 0.8, 6 + i * 0.5, null, col, 0.8));
  const dibuja = () => {
    spriteConejo(cuadroConejo(), c.x, y - h, TAM_CONEJO, c.ang, sx, sy);
    // los amigos rescatados, montados a la espalda: se balancean más cuanto más arriba
    const base = altoModelo(0.95, TAM_CONEJO) * sy, paso = altoModelo(1.15, TAM_JINETE);
    if (!MUERTE.activa) J.cuestas.slice(-3).forEach((id, i) => {   // a la espalda caben 3 (al caer salen despedidos: muerte.js)
      const mece = Math.sin(t * 3 + i) * (i + 1) * 0.5 - (s ? Math.sin(c.ang) * (i + 1) * 1.2 : 0);
      const dx = Math.sin(c.ang) * (base + i * paso), dy = Math.cos(c.ang) * (base + i * paso);
      sprite(id + '_espalda', c.x + dx + mece, y - h - dy + 6, TAM_JINETE * (sx + 1) / 2, c.ang + mece * 0.03);
    });
  };
  if (J.modo === 'fin' || J.modo === 'casi') {
    // en el agua (muerte.js): se zambulle y asoma en su flotador, mirando a la cámara, mareado (ojos en espiral) y meciéndose;
    // sin corona (le ha salido volando) ni capa (flota a su lado)
    const h = hundeConejo();
    flotadorConejo(false);
    G.save(); G.beginPath(); G.rect(0, 0, PAN.W, y + 3); G.clip(); G.translate(c.x, y + h.baja * 46); G.rotate(h.giro); G.translate(-c.x, -y);
    if (MUERTE.activa) spriteConejo('flota' + Math.floor(t * 5) % 3, c.x, y, TAM_CONEJO); else dibuja();
    G.restore();
    flotadorConejo(true);
    return;
  }
  dibuja();
  if (J.casco) {
    const hy = y - h - altoModelo(2.35, TAM_CONEJO);
    blanda([c.x - 7, hy + 2, c.x - 6, hy - 3, c.x, hy - 5.5, c.x + 6, hy - 3, c.x + 7, hy + 2], vol(c.x, hy - 2, 7, 5, '#ffd84a'));
    caja(c.x - 8.5, hy + 1, 17, 2.2, 1.1, '#f0b414');
  }
}

function pintaCaen() {
  for (const f of JUEGO.caen) sprite(f.id + '_susto0', f.x, pantY(f.wy) - f.z, 7, f.giro, 1, 1, Math.max(0, Math.min(1, f.v * 2)));
}

// las metas: una cinta de obra de orilla a orilla (amarilla y negra; la de tu mejor marca, lila y oro) con su cartelito;
// al cruzarla se rompe y quedan los dos cabos colgando de las orillas
function pintaMetas(t) {
  for (const m of JUEGO.metas) {
    const y = pantY(m.wy);
    if (y < -20 || y > PAN.H + 10) continue;
    const [L, R] = orillas(m.wy), [c1, c2] = m.tipo === 'record' ? [PASTEL.lila, PASTEL.oro] : ['#ffd84a', '#3d2a5c'];
    const tramo = (a, b) => {
      G.save(); G.beginPath(); G.rect(a, y - 2, b - a, 4); G.clip();
      G.fillStyle = c1; G.fillRect(a, y - 2, b - a, 4); G.fillStyle = c2;
      for (let x = a - 8; x < b; x += 8) { G.beginPath(); G.moveTo(x, y + 2); G.lineTo(x + 4, y - 2); G.lineTo(x + 8, y - 2); G.lineTo(x + 4, y + 2); G.fill(); }
      G.restore(); caja(a, y - 2, b - a, 4, 1, null, OLC, 0.5);
    };
    if (!m.hecha) tramo(L, R);
    else { m.rota = Math.min(1, (m.rota || 0) + 0.04); const cae = 18 + m.rota * 10; tramo(L, L + cae); tramo(R - cae, R); }
    for (const px of [L - 2, R + 2]) { caja(px - 1.5, y - 8, 3, 12, 1, '#f0f0f6', OLC, 0.5); caja(px - 1.5, y - 5, 3, 2, 0, '#ff7a3a', null); }
    const w = anchoLetras(m.txt, 7) + 10;
    caja(R - w - 6, y - 15, w, 10, 2, m.tipo === 'record' ? PASTEL.oro : '#fff4b8', OLC, 0.7);
    if (m.tipo === 'record') forma([R - w - 2, y - 13, R - w + 1, y - 11, R - w + 4, y - 13, R - w + 4, y - 9, R - w - 2, y - 9], PASTEL.oroO, null);
    letras(m.txt, R - 6 - w / 2 + (m.tipo === 'record' ? 2 : 0), y - 9.6, 7, PASTEL.texto);
  }
}

function pintaPunteria() {
  const s = APUNTA.activo && saltoApuntado(), c = JUEGO.conejo;
  if (!s) return;
  const x0 = c.x, y0 = pantY(c.wy) - 6, x1 = s.x, y1 = pantY(s.wy), n = Math.max(3, Math.floor(s.d / 7));
  // al máximo, los puntitos se vuelven arcoíris; con la mirilla se ve el salto entero
  const max = s.fuerza > 0.97, arco = max || JUEGO.fiebre > 0, mira = JUEGO.mirilla > 0;
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1); if (k > 0.5 && !mira) break;
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * s.d * 0.14;
    G.globalAlpha = mira ? 1 : Math.min(1, (0.55 - k) * 3);
    elipse(x, y, max ? 1.9 : 1.6, max ? 1.9 : 1.6, arco ? ARCOIRIS[(i + Math.floor(JUEGO.t * 12)) % 7] : '#ffffff', OLC, 0.7);
  }
  G.globalAlpha = 1;
  if (mira) { elipse(x1, y1, 7, 5, null, '#ffffff', 1.6); elipse(x1, y1, 7, 5, null, OLC, 0.5); iconoObjeto('mirilla', x1, y1, 3); }
  pintaFuerza(s.fuerza, max);
}
// la fuerza, a la derecha: la zanahoria 3D de pie, en gris, que se llena de color desde la punta; con marcas al 25, 50 y 75 %
// para calcular el salto, y al máximo brilla y suelta destellos
const FUERZA = { x: 0, y: 0, alto: 0 };
function pintaFuerza(f, max) {
  // la zanahoria 3D de la fuerza (fuerza_icono): de pie, larga, con las hojas siempre verdes; el cuerpo se llena de la punta
  // hacia arriba (lo que falta, en gris) y tiene marcas al 25, 50 y 75 %
  const c = ATLAS.cuadros.fuerza_icono, t = JUEGO.t, HOJAS = 0.41;   // HOJAS: hasta dónde llegan las hojas (desde arriba)
  if (!c || !laminaLista) return;
  const alto = PAN.H * 0.34, w = alto * c[2] / c[3], x = PAN.W - 8 - w / 2, y = PAN.H * 0.22;
  const arriba = y + alto * HOJAS, punta = y + alto, lleno = punta - (punta - arriba) * f;
  const dibuja = () => G.drawImage(LAMINA, c[0], c[1], c[2], c[3], x - w / 2, y, w, alto);
  const trozo = (y0, y1, fn) => { G.save(); G.beginPath(); G.rect(x - w, y0, w * 2, y1 - y0); G.clip(); fn(); G.restore(); };
  if (max) { const g = G.createRadialGradient(x, (punta + arriba) / 2, 2, x, (punta + arriba) / 2, alto * 0.45); g.addColorStop(0, `rgba(255,230,140,${0.55 + Math.sin(t * 14) * 0.2})`); g.addColorStop(1, 'rgba(255,230,140,0)'); G.fillStyle = g; G.fillRect(x - alto * 0.45, y, alto * 0.9, alto); }
  trozo(y - 2, arriba, dibuja);                                                                       // las hojas, siempre
  trozo(arriba, lleno, () => { G.filter = 'grayscale(1) brightness(1.25)'; G.globalAlpha = 0.55; dibuja(); });   // lo que falta
  trozo(lleno, punta + 4, dibuja);                                                                    // lo cargado
  // las marcas: rayitas blancas con borde, a la izquierda de la zanahoria
  [0.25, 0.5, 0.75].forEach(k => {
    const yy = punta - (punta - arriba) * k, ya = f >= k;
    trazo(x - w * 0.3 - 5, yy, x - w * 0.3 - 1, yy, 1.1, ya ? '#ffffff' : 'rgba(255,255,255,0.75)', OLC);
    letras(Math.round(k * 100) + '', x - w * 0.3 - 6.5, yy + 0.3, 4.8, ya ? '#ffffff' : 'rgba(255,255,255,0.8)', { alin: 'right', borde: OLC, bw: 1.4 });
  });
  if (max) for (let i = 0; i < 3; i++) { const k = (t * 1.8 + i / 3) % 1; estrellita(x + Math.cos(i * 2.1 + t) * 4, arriba + (punta - arriba) * (1 - k), 2.4 * Math.sin(k * Math.PI), 0.95); }
}

function pintaMarcador() {
  const J = JUEGO, W = PAN.W;
  // las pérdidas para Microblizz (los puntos), en una etiqueta dorada
  const p = J.puntos.toLocaleString('es-ES') + ' €', wp = Math.max(52, anchoLetras(p, 13) + 20);
  caja(W / 2 - wp / 2, 8, wp, 18, 4, OLC, null); caja(W / 2 - wp / 2, 6.5, wp, 18, 4, J.fiebre > 0 ? '#ffe8f6' : '#fff2c0', OLC, 0.9);
  letras(p, W / 2, 16, 13, PASTEL.texto);
  letras(tr('Pérdidas de Microblizz'), W / 2, 29, 6, PASTEL.texto, { borde: '#ffffff', bw: 2, peso: 700 });
  // los metros, en una estaca
  const m = J.metros + ' m', wm = anchoLetras(m, 9) + 10;
  caja(W - wm - 6, 9, wm, 13, 2, PASTEL.menta, OLC, 0.8); letras(m, W - 6 - wm / 2, 15.8, 9, PASTEL.texto);
  // la RABIA (el multiplicador): las caras de los que llevas a la espalda
  // (si no cabe junto a las pérdidas, se quitan las caras y luego se encoge la letra)
  const n = J.cuestas.length, r = tr('Rabia') + ' x' + (1 + n), hueco = W / 2 - wp / 2 - 10, ar = Math.min(anchoLetras(r, 8.5), hueco - 12);
  const caras = Math.max(0, Math.min(3, n, Math.floor((hueco - ar - 12) / 7))), wr = ar + 12 + caras * 7;
  caja(6, 9, wr, 13, 2, n ? PASTEL.lila : PASTEL.papel, OLC, 0.8);
  letras(r, 12, 15.8, 8.5, PASTEL.texto, { alin: 'left', max: ar });
  J.cuestas.slice(-caras).forEach((id, i) => { if (caras) spriteEnCaja(id + '_susto0', 12 + ar + 3.5 + i * 7, 9.5, 7, 12, 0.3); });
  let yy = 26;
  if (J.zanas) { const z = String(J.zanas); caja(6, yy, anchoLetras(z, 8.5) + 22, 13, 4, '#ffe6d2', OLC, 0.8); iconoZana(13.5, yy + 6.5, 12); letras(z, 21, yy + 6.9, 8.5, PASTEL.melocotonO, { alin: 'left' }); }
  // la racha y la fiebre
  if (J.racha >= 2) { const rr = tr('Racha') + ' x' + J.racha; letras(rr, W / 2, 39, 8.5, J.racha >= 10 ? '#ff5a6e' : J.racha >= 5 ? '#ff9a3c' : '#ffffff', { borde: OLC, bw: 2.4 }); }
  if (J.fiebre > 0) {
    const w = 60, k = J.fiebre / FIEBRE_SEG, g = G.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0); ARCOIRIS.forEach((c, i) => g.addColorStop(i / 6, c));
    caja(W / 2 - w / 2, 45, w, 5, 2.5, 'rgba(251,244,255,0.85)'); caja(W / 2 - w / 2 + 0.8, 45.8, (w - 1.6) * k, 3.4, 1.7, g, null);
  }
  pintaObjetosMarcador();
  if (J.cafe > 0) letras(tr('Pausa del café') + ' ' + Math.ceil(J.cafe), W - 8, 30, 7.5, PASTEL.texto, { alin: 'right', borde: '#ffffff', bw: 2 });
}

/* ---------- el final: el parte de incidencias de Microblizz ---------- */
const MOTIVO_FIN = { barro: 'Se cayó al agua', ola: 'Lo alcanzó el barro' };
const CONSEJOS = [
  ['Lola', 'Cae en el centro del tronco y nadie se te caerá de la espalda.'],
  ['MeerCat', 'Si saltas enseguida, la racha sube. ¡Y la rabia también!'],
  ['SlyFox', 'Tres ¡Perfecto! seguidos y llega la Fiebre arcoíris.'],
  ['JunkCoon', 'Las zanahorias se gastan en el puesto de Lola. Yo me las comería.'],
  ['BoomBeaver', 'Rescátame y verás lo que le pasa a esa ola.'],
];
function pintaFinal() {
  const J = JUEGO, W = PAN.W, H = PAN.H, F_ = J.fin;
  if (J.tFin < 2.6) return;   // antes, la escena de la caída (muerte.js), con la capa ya a flote
  const e = Math.min(1, (J.tFin - 2.6) / 0.25), sube = (1 - e) * 30;
  G.fillStyle = `rgba(40,25,60,${0.42 * e})`; G.fillRect(0, 0, W, H);
  G.globalAlpha = e;
  const res = J.resumenMisiones || [], cw = W - 26, faltan = (J.antesM || 0) - J.metros, chh = 186 + res.length * 10 + (hayAnuncios() && J.ganadas > 0 ? 18 : 0) + (faltan > 0 ? 10 : 0), cx = 13, cy = Math.max(22, H / 2 - chh / 2) + sube;
  // la hoja del parte, con su cinta de arriba
  caja(cx + 2, cy + 3, cw, chh, 4, 'rgba(40,25,60,0.35)', null);
  caja(cx, cy, cw, chh, 4, PASTEL.papel, OLC, 1);
  caja(cx, cy, cw, 15, [4, 4, 0, 0], PASTEL.lila, OLC, 1);
  letras(tr('MICROBLIZZ · PARTE DE INCIDENCIAS'), W / 2, cy + 8, 7, PASTEL.texto);
  let y = cy + 26;
  letras(tr('Empleado') + ': CrazyBunny', cx + 10, y, 8, PASTEL.texto, { alin: 'left' });
  letras(tr('Motivo') + ': ' + tr(MOTIVO_FIN[F_.motivo]), cx + 10, y + 10, 7.5, PASTEL.suave, { alin: 'left', peso: 700 });
  if (RETO.activo && retoDeHoy()) letras(tr('Reto del día') + ': ' + retoDeHoy().mejor.toLocaleString('es-ES') + ' €', cx + 10, y + 19, 6.6, PASTEL.lilaO, { alin: 'left', peso: 800 });
  // el sello
  aqui(cx + cw - 28, y + 4, -0.15, 1, 1, () => {
    const s = F_.record ? tr('¡RÉCORD!') : tr('¡ESCAPÓ!'), col = F_.record ? PASTEL.oroO : '#e0463e', ws = anchoLetras(s, 8, { logo: true }) + 10;
    caja(-ws / 2, -6.5, ws, 13, 3, 'rgba(255,255,255,0.55)', col, 1.2); letras(s, 0, 0.6, 8, col, { logo: true });
  });
  y += 26;
  letras(tr('Pérdidas para Microblizz'), W / 2, y, 7.5, PASTEL.suave, { peso: 700 });
  letras(J.puntos.toLocaleString('es-ES') + ' €', W / 2, y + 15, 21, PASTEL.texto, { logo: true });
  y += 32;
  letras(tr('Huida') + ': ' + J.metros + ' m', cx + 10, y, 8, PASTEL.texto, { alin: 'left' });
  letras(tr('Mejor') + ': ' + GUARDA.mejor.toLocaleString('es-ES') + ' €', cx + cw - 10, y, 8, PASTEL.texto, { alin: 'right' });
  y += 12;
  // si casi bates tu huida más larga, te lo dice: dan ganas de otra
  if (faltan > 0) { letras(tr('¡Te faltaron {n} m para tu huida más larga!', { n: faltan }), W / 2, y - 1, 7, PASTEL.melocotonO, { peso: 800 }); y += 10; }
  letras(tr('Empleados liberados') + ':', cx + 10, y, 8, PASTEL.texto, { alin: 'left' });
  if (J.liberados.length) J.liberados.forEach((id, i) => spriteEnCaja(id + '_susto0', cx + 86 + i * 13, y - 6.5, 12, 13, 0.3));
  else letras(tr('ninguno'), cx + 92, y, 7.5, PASTEL.flojo, { alin: 'left', peso: 700 });
  y += 14;
  // las órdenes incumplidas, como pósits
  letras(tr('Órdenes incumplidas'), cx + 10, y, 8, PASTEL.texto, { alin: 'left' });
  res.forEach((m, i) => {
    const yy = y + 10 + i * 10;
    caja(cx + 10, yy - 3.5, 7, 7, 1, m.hecha ? PASTEL.menta : PASTEL.fondo, OLC, 0.5);
    if (m.hecha) { trazo(cx + 11.6, yy, cx + 13, yy + 1.6, 0.7, PASTEL.mentaO, null); trazo(cx + 13, yy + 1.6, cx + 15.6, yy - 1.6, 0.7, PASTEL.mentaO, null); }
    letras(m.txt, cx + 21, yy, 6.6, m.hecha ? PASTEL.texto : PASTEL.flojo, { alin: 'left', peso: 700 });
    letras(m.hecha ? '+' + m.premio : m.va + '/' + m.n, cx + cw - 10, yy, 7, m.hecha ? PASTEL.melocotonO : PASTEL.flojo, { alin: 'right' });
  });
  y += 12 + res.length * 10;
  iconoZana(cx + 15, y, 12);
  letras(tr('Zanahorias') + ': +' + J.ganadas, cx + 23, y, 8.5, PASTEL.melocotonO, { alin: 'left' });
  if (hayAnuncios() && J.ganadas > 0) {
    // el anuncio con premio (de prueba): duplica las zanahorias de esta partida
    y += 16;
    const ya = J.duplicado, quedan = anunciosQuedan(), t2 = ya ? tr('¡Duplicadas!') : quedan ? tr('Duplícalas con un anuncio') : tr('Mañana más anuncios'), aw = Math.min(cw - 20, anchoLetras(t2, 6.8) + 24);
    caja(W / 2 - aw / 2, y - 7.5, aw, 15, 5, ya || !quedan ? PASTEL.fondo : PASTEL.menta, OLC, 0.7);
    if (!ya && quedan) iconoTele(W / 2 - aw / 2 + 10, y);
    letras(t2, W / 2 + (ya || !quedan ? 0 : 5), y + 0.4, 6.8, ya || !quedan ? PASTEL.suave : '#ffffff', ya || !quedan ? { max: aw - 10 } : { borde: PASTEL.mentaO, bw: 1.8, max: aw - 24 });
    if (!ya && quedan && e >= 1) boton(W / 2 - aw / 2 - 4, y - 10, aw + 8, 20, duplicaZanas);
    y += 2;
  }
  // un consejo de alguien de la pandilla
  const [quien, dice] = J.tutoHecho ? ['Lola', 'Las zanahorias que ganes, gástalas en mi puesto: tengo amigos que te ayudarán.'] : CONSEJOS[GUARDA.partidas % CONSEJOS.length];
  y += 12;
  envuelve(quien + ': «' + tr(dice) + '»', cw - 24, 6.8).slice(0, 2).forEach((l, i) => letras(l, W / 2, y + i * 8, 6.8, PASTEL.suave, { peso: 700 }));
  const bw = 90, bh = 20, bx = W / 2 - bw / 2 + 32, by = cy + chh - 26;
  caja(bx, by + 2, bw, bh, 5, OLC, null);
  caja(bx, by, bw, bh, 5, PASTEL.melocoton, OLC, 1);
  letras(tr('¡Más caos!'), bx + bw / 2, by + 10.5, 12, '#ffffff', { logo: true, borde: PASTEL.melocotonO, bw: 2.6 });
  // y para volver a la portada
  const mx = bx - 36, mw = 28;
  caja(mx, by + 2, mw, bh, 5, OLC, null); caja(mx, by, mw, bh, 5, PASTEL.papel, OLC, 1); iconoCasa(mx + mw / 2, by + 10);
  // y compartir la partida (compartir.js)
  const sx = mx - 32, sw = 28;
  caja(sx, by + 2, sw, bh, 5, OLC, null); caja(sx, by, sw, bh, 5, PASTEL.menta, OLC, 1); iconoComparte(sx + sw / 2, by + 11);
  G.globalAlpha = 1;
  if (e >= 1) boton(bx - 6, by - 6, bw + 12, bh + 12, () => { nuevaPartida('listo'); SONIDO.boton(); });
  if (e >= 1) boton(mx - 4, by - 4, mw + 8, bh + 8, vuelveAlMenu);
  if (e >= 1) boton(sx - 4, by - 4, sw + 8, bh + 8, comparte);
}

function pintaTodo() {
  const J = JUEGO, t = J.t;
  BOTONES = [];
  G.save();
  if (J.temblor > 0) G.translate((Math.random() - 0.5) * 3 * J.temblor / 0.1, (Math.random() - 0.5) * 2 * J.temblor / 0.1);
  pintaRio(t);
  pintaPradera(t);
  pintaFans(t);
  pintaFx('agua');
  pintaFauna(t);
  pintaMuerteAgua();
  pintaBonitoAgua(t);
  if (J.modo !== 'menu' && !PANEL.abierto) pintaMetas(t);
  pintaTroncos(t, J.conejo.tronco);
  pintaRotura();
  pintaGuiaTuto(t);
  pintaCaen();
  pintaFantasma();
  pintaConejo();
  pintaVienen();
  pintaMuerteAire(t);
  pintaDron(t);
  pintaOla(t);
  pintaFx('aire');
  pintaNoche(t);
  pintaLuz(t);
  pintaArcos(t);
  if (!GUARDA.suave) pintaBonitoAire(t);
  pintaFiestaAire(t);
  G.restore();
  pintaPunteria();
  pintaBanderas();
  if (J.modo === 'menu') pintaPortada();
  else if (J.modo === 'listo') pintaListo(t);
  else if (J.modo !== 'final') pintaMarcador();
  pintaZanasVuelan();
  pintaManchas();
  pintaTuto(t);
  if (J.modo === 'fin') pintaFinal();
  if (J.modo === 'final') pintaFinalVerdadero();
  pintaCasi();
  pintaPanel();
}

/* ---------- el dedo ---------- */
const DEDO = { boton: null, x0: 0, y0: 0, mueve: false, scroll0: 0 };
function dedoBaja(x, y) {
  const c = JUEGO.conejo;
  Object.assign(DEDO, { boton: botonEn(x, y), x0: x, y0: y, mueve: false, scroll0: PANEL.scroll });
  if (PANEL.abierto || DEDO.boton || ANUNCIO.activo || (JUEGO.modo !== 'listo' && JUEGO.modo !== 'juego') || c.salto || !c.tronco) return;
  Object.assign(APUNTA, { activo: true, x0: x, y0: y, x, y });
}
function dedoMueve(x, y) {
  if (APUNTA.activo) { APUNTA.x = x; APUNTA.y = y; return; }
  if (Math.hypot(x - DEDO.x0, y - DEDO.y0) > 4) DEDO.mueve = true;
  if (PANEL.abierto && DEDO.mueve) PANEL.scroll = Math.max(0, Math.min(PANEL.alto, DEDO.scroll0 - (y - DEDO.y0)));
}
function dedoSube(x, y) {
  if (APUNTA.activo) { APUNTA.x = x; APUNTA.y = y; salta(); return; }
  // los botones se apuntan de nuevo en cada fotograma: es el mismo si está en el mismo sitio
  const b = botonEn(x, y), a = DEDO.boton;
  if (b && a && !DEDO.mueve && Math.abs(b.x - a.x) < 1 && Math.abs(b.y - a.y) < 1 && b.w === a.w) b.fn(x, y);
  DEDO.boton = null;
}

;
// Fans of Jump · Los menús: la portada (zanahorias, mejor marca, sonido, cuatro carteles y las órdenes de Microblizz en
// pósits) y lo que se abre encima, como fichas de carpeta: los expedientes de Lola (guía), la hoja de reclamaciones (ajustes) y mis
// récords (el puesto de Lola, la tienda, está en puesto.js). Los botones se apuntan cada vez que se
// pintan (BOTONES) y el dedo los busca ahí; lo largo se mueve arrastrando.
'use strict';

const PANEL = { abierto: null, scroll: 0, alto: 0, pestana: 'amigos' };
let BOTONES = [];
const boton = (x, y, w, h, fn) => BOTONES.push({ x, y, w, h, fn });
function botonEn(x, y) { for (let i = BOTONES.length - 1; i >= 0; i--) { const b = BOTONES[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; }

/* ---------- iconos dibujados ---------- */
function iconoCarpeta(x, y) { caja(x - 5, y - 3.5, 10, 7.5, 1, '#f6c56a', OLC, 0.7); caja(x - 5, y - 5, 4.5, 2.4, 0.8, '#f6c56a', OLC, 0.7); caja(x - 3, y - 1, 6, 1, 0, '#c99316', null); }
function iconoCorona(x, y) { forma([x - 5, y + 3, x + 5, y + 3, x + 5.6, y - 3, x + 2.4, y - 0.6, x, y - 4.4, x - 2.4, y - 0.6, x - 5.6, y - 3], vol(x, y, 6, 5, '#ffd86a'), OLC, 0.7); }
function iconoCasa(x, y) { forma([x - 5, y - 0.5, x, y - 5.5, x + 5, y - 0.5], PASTEL.melocoton, OLC, 0.8); caja(x - 3.6, y - 1, 7.2, 5.6, 0.8, '#ffffff', OLC, 0.8); caja(x - 1.1, y + 1.4, 2.2, 3.2, 0.5, PASTEL.lilaO, null); }
// el calendario del reto del día, con el número de hoy
function iconoCalendario(x, y) { caja(x - 5, y - 4.5, 10, 9.5, 1.5, '#ffffff', OLC, 0.8); caja(x - 5, y - 4.5, 10, 3.2, [1.5, 1.5, 0, 0], '#ff7a8a', OLC, 0.8); letras(String(new Date().getDate()), x, y + 1.8, 5, PASTEL.texto); }
function iconoHoja(x, y) { caja(x - 4, y - 5, 8, 10, 1, '#ffffff', OLC, 0.7); for (const d of [-2.4, 0, 2.4]) caja(x - 2.4, y + d, 4.8, 0.7, 0, PASTEL.lilaO, null); }
function iconoSonido(x, y, on) {
  forma([x - 4, y - 1.5, x - 2, y - 1.5, x + 1, y - 4, x + 1, y + 4, x - 2, y + 1.5, x - 4, y + 1.5], PASTEL.texto, null);
  G.lineWidth = 0.9; G.strokeStyle = PASTEL.texto; G.lineCap = 'round';
  if (on) { G.beginPath(); G.arc(x + 1.5, y, 2.4, -0.8, 0.8); G.stroke(); G.beginPath(); G.arc(x + 1.5, y, 4.2, -0.8, 0.8); G.stroke(); }
  else { G.beginPath(); G.moveTo(x + 2.5, y - 2); G.lineTo(x + 6, y + 2); G.moveTo(x + 6, y - 2); G.lineTo(x + 2.5, y + 2); G.stroke(); }
}
// los del kit de sabotaje: dibujos 3D del estudio (casco_icono, cafe_icono, suerte_icono, mirilla_icono)
const iconoKit = (id, x, y) => spriteEnCaja(id + '_icono', x - 12, y - 12, 24, 24, 0);
function pastillaZanas(x, y) {
  const z = String(GUARDA.zanas), w = anchoLetras(z, 9.5) + 27;
  caja(x, y, w, 15, 5, '#ffe6d2', OLC, 0.8); iconoZana(x + 10, y + 7.5, 13.5); letras(z, x + w - 7 - anchoLetras(z, 9.5) / 2, y + 8, 9.5, PASTEL.melocotonO);
  return w;
}

/* ---------- la portada ---------- */
// un cartel: tablilla pastel inclinada con su icono y su nombre
function cartel(x, y, w, h, color, icono, txt, ang, fn) {
  aqui(x + w / 2, y + h / 2, ang, 1, 1, () => {
    caja(-w / 2 + 1, -h / 2 + 2, w, h, 3, 'rgba(61,42,92,0.35)', null);
    caja(-w / 2, -h / 2, w, h, 3, color, OLC, 1);
    elipse(-w / 2 + 3.5, -h / 2 + 3.5, 0.9, 0.9, OLC, null); elipse(w / 2 - 3.5, -h / 2 + 3.5, 0.9, 0.9, OLC, null);
    icono(-w / 2 + 11, 0.5);
    letras(tr(txt), -w / 2 + 20, 0.8, 8, PASTEL.texto, { alin: 'left' });
  });
  boton(x, y, w, h, fn);
}
// una orden de Microblizz colgada como un pósit
function posit(x, y, w, h, color, ang, m) {
  aqui(x + w / 2, y + h / 2, ang, 1, 1, () => {
    caja(-w / 2 + 1, -h / 2 + 1.5, w, h, 1, 'rgba(61,42,92,0.25)', null);
    caja(-w / 2, -h / 2, w, h, 1, color, null);
    caja(-5, -h / 2 - 2, 10, 4, 0.5, 'rgba(255,255,255,0.65)', null);   // el celo
    const ls = envuelve(m.txt, w - 8, 6.2).slice(0, 3), y0 = -6 - (ls.length - 1) * 3.5;
    ls.forEach((l, i) => letras(l, 0, y0 + i * 7, 6.2, PASTEL.texto, { peso: 700 }));
    const pr = '+' + m.premio, pw = anchoLetras(pr, 7.5) + 8;
    iconoZana(-pw / 2 + 2, h / 2 - 7.5, 10); letras(pr, 4, h / 2 - 7, 7.5, PASTEL.melocotonO);
  });
}
function pintaPortada() {
  const W = PAN.W, H = PAN.H, t = JUEGO.t;
  pastillaZanas(7, 8);
  pintaCofre(20, 46, t);   // el regalo diario de Lola, gratis (regalo.js)
  if (GUARDA.mejor) {
    const r = tr('Mejor') + ' ' + GUARDA.mejor.toLocaleString('es-ES') + ' €', w = anchoLetras(r, 8.5) + 22;
    caja(W / 2 - w / 2, 8, w, 15, 3, PASTEL.oro, OLC, 0.8); iconoCorona(W / 2 - w / 2 + 9, 15.5); letras(r, W / 2 + 5, 15.8, 8.5, PASTEL.texto);
  }
  caja(W - 24, 8, 17, 15, 3, PASTEL.papel, OLC, 0.8); iconoSonido(W - 15.5, 15.5, !sonidoApagado());
  boton(W - 26, 6, 21, 19, () => { const on = sonidoApagado(); GUARDA.efectos = on ? 1 : 0; GUARDA.musica = on ? 0.6 : 0; salvaGuarda(); applyVolume(); });
  letras('FANS OF', W / 2, 40, 10, '#ffffff', { borde: OLC, bw: 3 });
  aqui(W / 2, 62 + Math.sin(t * 2.5) * 1.5, Math.sin(t * 1.5) * 0.03, 1, 1, () => {
    letras('JUMP', 0, 3, 32, OLC, { logo: true, borde: OLC, bw: 7 });
    const gr = G.createLinearGradient(-50, 0, 50, 0); ARCOIRIS.forEach((c, k) => gr.addColorStop(k / 6, c));
    letras('JUMP', 0, 0, 32, gr, { logo: true, borde: OLC, bw: 5 });
  });
  if (!GUARDA.partidas) {
    const txt = envuelve(tr('Microblizz está arrasando el bosque. ¡Salta por el río y rescata a tus amigos antes de que te pille la ola de barro!'), W - 56, 8.5);
    const ch = txt.length * 10.5 + 12;
    caja(20, 86 + 1.5, W - 40, ch, 4, 'rgba(61,42,92,0.3)', null); caja(20, 86, W - 40, ch, 4, PASTEL.papel, OLC, 1);
    txt.forEach((l, i) => letras(l, W / 2, 97 + i * 10.5, 8.5, PASTEL.texto, { peso: 700 }));
  }
  // las órdenes de Microblizz (pósits) y los cuatro carteles encima
  const ms = misionesActivas(), pw = (W - 30) / 3, py = H - 54;
  letras(tr('Órdenes de Microblizz'), W / 2, py - 8, 7.5, '#ffffff', { borde: OLC, bw: 2.4 });
  ms.forEach((m, i) => posit(10 + i * (pw + 5), py, pw, 46, ['#fff4a8', '#ffd6e6', '#d6ecff'][i], (i - 1) * 0.05, m));
  const cw = (W - 30) / 2, cy2 = py - 52;
  cartel(10, cy2, cw, 15, '#ffe6d2', (x, y) => iconoZana(x, y, 14), 'Puesto de Lola', -0.03, () => abrePanel('tienda'));
  cartel(20 + cw, cy2, cw, 15, PASTEL.menta, iconoCarpeta, 'Expedientes', 0.03, () => abrePanel('guia'));
  cartel(10, cy2 + 18, cw, 15, PASTEL.oro, iconoCorona, 'Mis récords', 0.02, () => abrePanel('records'));
  cartel(20 + cw, cy2 + 18, cw, 15, PASTEL.lila, iconoHoja, 'Reclamaciones', -0.02, () => abrePanel('ajustes'));
  // el botón de empezar: grande, en el centro, botando un poco
  // y a su lado, el reto del día (el mismo río para todos hoy)
  const bt = tr('¡A JUGAR!'), bw = W - 20 - 66 - 6, bh = 26, bx = 10, by = cy2 - 36 + Math.abs(Math.sin(t * 3)) * -2;
  pintaFranjaPase(10, cy2 - 58, W - 20, t);   // el contrato de obra (pase.js)
  caja(bx, by + 2.5, bw, bh, 8, OLC, null); caja(bx, by, bw, bh, 8, PASTEL.melocoton, OLC, 1.1);
  caja(bx + 4, by + 3, bw - 8, 6, 3, 'rgba(255,255,255,0.35)', null);
  letras(bt, bx + bw / 2, by + 14, 15, '#ffffff', { logo: true, borde: PASTEL.melocotonO, bw: 3.2 });
  boton(bx - 4, by - 4, bw + 8, bh + 8, aJugar);
  const rx = bx + bw + 6, rw = 66, ry = cy2 - 36, hoyR = retoDeHoy();
  caja(rx, ry + 2.5, rw, bh, 8, OLC, null); caja(rx, ry, rw, bh, 8, PASTEL.lila, OLC, 1.1);
  iconoCalendario(rx + 10, ry + 13);
  letras(tr('Reto del día'), rx + 18, ry + (hoyR ? 9.5 : 13.5), 7, '#ffffff', { alin: 'left', borde: PASTEL.lilaO, bw: 2, max: rw - 22 });
  if (hoyR) letras(hoyR.mejor.toLocaleString('es-ES') + ' €', rx + 18, ry + 18.5, 6.4, PASTEL.texto, { alin: 'left', peso: 800 });
  boton(rx - 3, ry - 4, rw + 6, bh + 8, empiezaReto);
}

/* ---------- lo que se abre encima: fichas de carpeta ---------- */
function abrePanel(p) { PANEL.abierto = p; PANEL.scroll = 0; SONIDO.boton(); }
// la ficha: una pestaña con el título arriba a la izquierda, la hoja con un borde cosido y el botón de cerrar
function marco(titulo, x, y, w, h, color = PASTEL.lila) {
  G.fillStyle = 'rgba(40,25,60,0.42)'; G.fillRect(0, 0, PAN.W, PAN.H);
  boton(0, 0, PAN.W, PAN.H, () => {});   // lo de detrás no se toca
  const t = tr(titulo), tw = anchoLetras(t, 11, { logo: true }) + 18;
  caja(x + 8, y - 12, tw, 16, [5, 5, 0, 0], color, OLC, 1);
  letras(t, x + 8 + tw / 2, y - 3.5, 11, '#ffffff', { logo: true, borde: OLC, bw: 2.4 });
  caja(x + 2, y + 3, w, h, 6, 'rgba(40,25,60,0.35)', null);
  caja(x, y, w, h, 6, PASTEL.papel, OLC, 1);
  G.setLineDash([2, 2]); caja(x + 3, y + 3, w - 6, h - 6, 4, null, color, 0.8); G.setLineDash([]);
  caja(x + w - 17, y - 9, 14, 12, 3, PASTEL.melocoton, OLC, 0.9);
  trazo(x + w - 12.5, y - 5.5, x + w - 7.5, y - 0.5, 1, '#ffffff', null); trazo(x + w - 7.5, y - 5.5, x + w - 12.5, y - 0.5, 1, '#ffffff', null);
  boton(x + w - 20, y - 12, 20, 18, () => { PANEL.abierto = null; SONIDO.boton(); });
}
// la parte que se mueve arrastrando: dentro, «fn» pinta a partir de y0 y devuelve hasta dónde llegó
function contenido(x, y, w, h, fn) {
  G.save(); G.beginPath(); G.rect(x, y, w, h); G.clip();
  const n0 = BOTONES.length, fin = fn(y - PANEL.scroll);
  G.restore();
  BOTONES = BOTONES.filter((b, i) => i < n0 || (b.y + b.h > y && b.y < y + h));   // lo que no se ve no se toca
  PANEL.alto = Math.max(0, fin + PANEL.scroll - y - h + 6);
  PANEL.scroll = Math.max(0, Math.min(PANEL.alto, PANEL.scroll));
}
// los expedientes de Lola: una ficha de personal por cada uno (los que no has visto, clasificados)
function pintaGuia() {
  const W = PAN.W, H = PAN.H, x = 10, y = 34, w = W - 20, h = H - 48;
  marco('Expedientes de Lola', x, y, w, h, PASTEL.menta);
  const FICHAS = [
    ['ardilla', 'Puesto: distraer a las torres', 'Nerviosa y rapidísima. Siempre con hambre.'],
    ['zorro', 'Puesto: espía', 'Invisible hasta que ataca. No sale sin su antifaz morado.'],
    ['mapache', 'Puesto: reciclaje explosivo', 'Lanza bolsas de basura. La suya no la suelta nunca.'],
    ['suricata', 'Puesto: enfermería', 'Cura a todo el mundo. Las alas son de verdad.'],
    ['castor', 'Puesto: demoliciones', 'Lleva dinamita. Siempre. Nadie sabe de dónde la saca.'],
    ['topadora0', 'Propiedad de Microblizz', 'Empuja la ola de barro. Al final se queda atrás.'],
  ];
  contenido(x + 4, y + 8, w - 8, h - 12, y0 => {
    FICHAS.forEach(([id, puesto, desc], i) => {
      const fy = y0 + 2 + i * 38, visto = id === 'topadora0' || GUARDA.visto[id];
      caja(x + 8, fy, w - 16, 34, 3, '#ffffff', OLC, 0.7);
      caja(x + 12, fy + 4, 26, 26, 2, PASTEL.fondo, OLC, 0.6);
      if (visto) spriteEnCaja(id === 'topadora0' ? id : id + '_susto0', x + 12, fy + 4, 26, 26);
      else letras('?', x + 25, fy + 17.5, 14, PASTEL.flojo, { logo: true });
      letras(visto ? (id === 'topadora0' ? tr('Topadora gigante') : nombreAmigo(id)) : '???', x + 44, fy + 8, 8.5, PASTEL.texto, { alin: 'left' });
      letras(visto ? tr(puesto) : '', x + 44, fy + 17, 6.4, PASTEL.lilaO, { alin: 'left', peso: 700 });
      envuelve(visto ? tr(desc) : tr('Rescátalo para abrir su expediente.'), w - 60, 5.8).slice(0, 2).forEach((l, k) => letras(l, x + 44, fy + 24 + k * 6.4, 5.8, PASTEL.suave, { alin: 'left', peso: 700 }));
      if (!visto) aqui(x + w - 34, fy + 10, -0.15, 1, 1, () => { caja(-21, -5, 42, 10, 2, null, '#e0463e', 1); letras(tr('CLASIFICADO'), 0, 0.5, 6, '#e0463e', { logo: true }); });
    });
    return y0 + 2 + FICHAS.length * 38;
  });
}
// la hoja de reclamaciones (los ajustes)
function barra(txt, clave, x, y, w) {
  letras(tr(txt), x, y, 8, PASTEL.texto, { alin: 'left' });
  const by = y + 10, v = GUARDA[clave];
  caja(x, by - 2, w, 4, 2, PASTEL.raya, null); caja(x, by - 2, w * v, 4, 2, PASTEL.lilaO, null);
  elipse(x + w * v, by, 4, 4, PASTEL.melocoton, OLC, 0.8);
  boton(x - 4, by - 8, w + 8, 16, (px) => { GUARDA[clave] = Math.round(Math.max(0, Math.min(1, (px - x) / w)) * 10) / 10; salvaGuarda(); applyVolume(); SONIDO.boton(); });
}
// un interruptor de la hoja de reclamaciones (encendido en verde menta)
function interruptor(sx, sy, clave, alEncender) {
  const on = GUARDA[clave];
  caja(sx, sy, 18, 10, 5, on ? PASTEL.menta : PASTEL.raya, OLC, 0.6); elipse(on ? sx + 13 : sx + 5, sy + 5, 3.6, 3.6, '#ffffff', OLC, 0.6);
  boton(sx - 4, sy - 4, 26, 18, () => { GUARDA[clave] = !GUARDA[clave]; salvaGuarda(); SONIDO.boton(); if (GUARDA[clave] && alEncender) alEncender(); });
}
function pintaAjustes() {
  const W = PAN.W, x = 16, y = PAN.H / 2 - 102, w = W - 32, h = 206;
  marco('Hoja de reclamaciones', x, y, w, h, PASTEL.lila);
  barra('Queja n.º 1: los ruiditos', 'efectos', x + 12, y + 16, w - 24);
  barra('Queja n.º 2: la música', 'musica', x + 12, y + 42, w - 24);
  letras(tr('Queja n.º 3: me mareo'), x + 12, y + 72, 8, PASTEL.texto, { alin: 'left', max: w - 50 });
  letras(tr('Menos temblores y menos cosas volando.'), x + 12, y + 81, 6.4, PASTEL.suave, { alin: 'left', peso: 700, max: w - 50 });
  interruptor(x + w - 30, y + 68, 'suave');
  letras(tr('Queja n.º 4: el móvil tiembla'), x + 12, y + 98, 8, PASTEL.texto, { alin: 'left', max: w - 50 });
  letras(tr('Vibra al caer, al rescatar y al chocar.'), x + 12, y + 107, 6.4, PASTEL.suave, { alin: 'left', peso: 700, max: w - 50 });
  interruptor(x + w - 30, y + 94, 'vibra', () => vibra(40));
  // el tutorial de Lola otra vez
  const rt = tr('Repetir el tutorial de Lola'), rw = anchoLetras(rt, 7.5) + 18;
  caja(W / 2 - rw / 2, y + 119, rw, 15, 4, OLC, null); caja(W / 2 - rw / 2, y + 117.5, rw, 15, 4, PASTEL.melocoton, OLC, 0.8);
  letras(rt, W / 2, y + 125.5, 7.5, '#ffffff', { borde: PASTEL.melocotonO, bw: 2 });
  boton(W / 2 - rw / 2 - 4, y + 114, rw + 8, 22, () => { GUARDA.tuto = false; salvaGuarda(); PANEL.abierto = null; nuevaPartida('listo'); SONIDO.boton(); });
  // la cuenta: guardarla con email o Google, o entrar en una (la ventana es la común de core, cuenta-pantalla.js)
  if (window.filaCuenta) {
    const invitado = typeof CUENTA === 'undefined' || CUENTA.invitado, ct = invitado ? tr('Guardar mi progreso (cuenta)') : tr('Mi cuenta') + ': ' + (CUENTA.email || ''), cw2 = Math.min(w - 20, anchoLetras(ct, 7.5) + 18);
    caja(W / 2 - cw2 / 2, y + 140, cw2, 15, 4, OLC, null); caja(W / 2 - cw2 / 2, y + 138.5, cw2, 15, 4, invitado ? PASTEL.oro : PASTEL.menta, OLC, 0.8);
    letras(ct, W / 2, y + 146.5, 7.5, PASTEL.texto, { peso: 800, max: cw2 - 10 });
    boton(W / 2 - cw2 / 2 - 4, y + 135, cw2 + 8, 22, abreCuenta);
  }
  envuelve(tr('Tus quejas se quedan en este móvil. Microblizz no las leerá.'), w - 30, 6.4).forEach((l, i) => letras(l, W / 2, y + 166 + i * 8, 6.4, PASTEL.flojo, { peso: 700 }));
  aqui(W / 2, y + h - 14, -0.06, 1, 1, () => { const r = tr('Recibido: Lola'), rw = anchoLetras(r, 7, { logo: true }) + 12; caja(-rw / 2, -5.5, rw, 11, 2, null, PASTEL.lilaO, 0.9); letras(r, 0, 0.6, 7, PASTEL.lilaO, { logo: true }); });
}
function pintaRecords() {
  const W = PAN.W, mundial = PANEL.pestanaR === 'mundial' || PANEL.pestanaR === 'reto', x = 14, w = W - 28, h = mundial ? Math.min(PAN.H - 70, 300) : 146, y = PAN.H / 2 - h / 2;
  marco('Mis récords', x, y, w, h, PASTEL.oro);
  // las dos pestañas: lo tuyo y el ranking mundial (ranking.js)
  [['mias', 'Mis marcas'], ['mundial', 'Mundial'], ['reto', 'Reto del día']].forEach(([id, txt], i) => {
    const on = (PANEL.pestanaR || 'mias') === id, tw = (w - 32) / 3, px = x + 10 + i * (tw + 6);
    caja(px, y + 8, tw, 13, 4, on ? PASTEL.oro : PASTEL.fondo, OLC, 0.7);
    letras(tr(txt), px + tw / 2, y + 14.8, 7.2, on ? PASTEL.texto : PASTEL.suave, { peso: 800, max: tw - 6 });
    boton(px, y + 6, tw, 17, () => { PANEL.pestanaR = id; PANEL.scroll = 0; SONIDO.boton(); });
  });
  if (mundial) return pintaRanking(x + 8, y + 28, w - 16, h - 34, PANEL.pestanaR === 'reto' ? RANKING.reto : RANKING);
  const filas = [['Mayores pérdidas', GUARDA.mejor.toLocaleString('es-ES') + ' €'], ['Huida más larga', GUARDA.mejorM + ' m'], ['Partidas', GUARDA.partidas], ['Empleados liberados', GUARDA.rescatados], ['Zanahorias', GUARDA.zanas]];
  filas.forEach(([k, v], i) => {
    letras(tr(k), x + 12, y + 40 + i * 20, 7.8, PASTEL.suave, { alin: 'left', peso: 700 });
    letras(String(v), x + w - 12, y + 40 + i * 20, 9, PASTEL.texto, { alin: 'right' });
    if (i < filas.length - 1) caja(x + 10, y + 49 + i * 20, w - 20, 0.5, 0, PASTEL.raya, null);
  });
}
// la ventana de la cuenta: la fila común de core (email, Google, cerrar sesión, borrar) dentro de una ventana HTML encima del juego
function abreCuenta() {
  if (document.getElementById('jm-cuenta') || !window.filaCuenta) return;
  SONIDO.boton();
  const d = document.createElement('div');
  d.id = 'jm-cuenta';
  d.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:rgba(40,25,60,.45);z-index:50;font-family:"Baloo 2",system-ui,sans-serif';
  d.innerHTML = `<div style="background:#fbf4ff;border:3px solid #3d2a5c;border-radius:18px;padding:14px 16px;width:min(88vw,360px);box-shadow:0 5px 0 rgba(40,25,60,.35);color:#4a3070">
    <div style="font:800 18px/1.1 'Baloo 2',sans-serif;margin-bottom:8px;text-align:center">${tr('Tu cuenta')}</div>
    <div class="opt-list" id="jm-cuenta-fila" style="font-size:14px"></div>
    <div style="text-align:center;margin-top:10px"><button type="button" class="btn-ghost ol" id="jm-cuenta-cerrar" style="font-size:16px;padding:8px 16px 5px">${tr('Cerrar')}</button></div></div>`;
  document.body.appendChild(d);
  document.getElementById('jm-cuenta-fila').appendChild(window.filaCuenta);
  document.getElementById('jm-cuenta-cerrar').onclick = () => { d.remove(); SONIDO.boton(); };
}
function pintaPanel() {
  if (PANEL.abierto === 'tienda') pintaTienda();
  else if (PANEL.abierto === 'guia') pintaGuia();
  else if (PANEL.abierto === 'ajustes') pintaAjustes();
  else if (PANEL.abierto === 'records') pintaRecords();
  else if (PANEL.abierto === 'regalo') pintaRegalo();
  else if (PANEL.abierto === 'pase') pintaPase();
}

;
// Fans of Jump · El puesto de Lola (la tienda): lo que vende (PUESTO), sus pestañas en dos filas (amigos, pelaje, capas, troncos,
// estelas y kit de sabotaje), las tarjetas con su dibujo, su nombre y su precio en zanahorias, y comprar o ponérselo.
'use strict';

// lo que vende Lola: [clave, precio, nombre, qué hace]
const PUESTO = {
  amigos: [['ardilla', 0, 'MadSquirrel', 'Va contigo desde el principio. +5 en cada tronco.'], ['zorro', 100, 'SlyFox', 'Esquiva el primer ¡Uy! de cada partida.'],
    ['mapache', 250, 'JunkCoon', 'Contigo, las zanahorias valen el doble.'], ['suricata', 450, 'MeerCat', 'La enfermera: te saca del agua una vez.'],
    ['castor', 700, 'BoomBeaver', 'Al rescatarlo, ¡BUM!: la ola retrocede.']],
  pelaje: [['#ffffff', 0, 'Blanco'], ['#cfd0dc', 200, 'Gris oficina'], ['#b98a66', 600, 'Chocolate'], ['#f4c886', 1200, 'Miel'], ['#ffc4dc', 2200, 'Rosa chicle'], ['#d8c0ff', 4000, 'Morado caos']],
  capas: [['#ff7a1a', 0, 'Naranja'], ['#e8343e', 200, 'Roja rebelde'], ['#3a86ff', 600, 'Azul Phony'], ['#3fbf6a', 1100, 'Verde bosque'], ['#a04ae0', 2000, 'Morada'], ['#ffc93a', 4500, 'Dorada CEO']],
  troncos: [['madera', 0, 'Troncos de madera'], ['nenufar', 300, 'Nenúfares'], ['galleta', 700, 'Galletas'], ['sandia', 1200, 'Sandías'], ['tarta', 2000, 'Tartas'], ['nube', 3000, 'Nubes']],
  estelas: [['arcoiris', 0, 'Arcoíris de racha'], ['corazones', 300, 'Corazones'], ['burbujas', 700, 'Burbujas'], ['chispas', 1200, 'Chispas'], ['notas', 2000, 'Notas musicales']],
  kit: [['casco', 40, 'Casco de obra', 'Te saca del agua una vez en toda la partida.'], ['cafe', 30, 'Pausa del café', 'La ola espera 8 s antes de salir.'], ['suerte', 60, 'Zanahoria de la suerte', 'Empiezas la partida con racha de 3.'], ['mirilla', 50, 'Mirilla', 'Ves dónde caes en tus 8 primeros saltos.']],
};

// la etiqueta del precio, con forma de zanahoria tumbada; o el estado si ya es tuyo
function etiqueta(x, y, cuanto, estado) {
  if (estado === 'puesto') { caja(x - 17, y - 5, 34, 10, 5, PASTEL.menta, OLC, 0.6); letras(tr('Puesto'), x, y + 0.4, 6.6, PASTEL.texto); return; }
  if (estado === 'tengo') { caja(x - 17, y - 5, 34, 10, 5, PASTEL.fondo, OLC, 0.6); letras(tr('Ponérselo'), x, y + 0.4, 6.6, PASTEL.suave); return; }
  if (estado === 'mio') { caja(x - 17, y - 5, 34, 10, 5, PASTEL.menta, OLC, 0.6); letras(tr('En la pandilla'), x, y + 0.4, 5.6, PASTEL.texto); return; }
  if (estado === 'pase') { caja(x - 17, y - 5, 34, 10, 5, PASTEL.oro, OLC, 0.6); letras(tr('Contrato'), x, y + 0.4, 6, PASTEL.texto, { peso: 800 }); return; }   // del pase (pase.js): no se vende
  const da = GUARDA.zanas >= cuanto;
  caja(x - 17, y - 5, 34, 10, 5, da ? '#ffa45c' : PASTEL.raya, OLC, 0.6);
  iconoZana(x - 10, y, 10);
  letras(String(cuanto), x + 4, y + 0.4, 7.2, da ? '#ffffff' : PASTEL.flojo, da ? { borde: PASTEL.melocotonO, bw: 1.8 } : {});
}
// la categoría y el id del servidor a partir de la clave de lo comprado (pelo#…, capa#…, piel…, estela… o el amigo)
function catDe(clave) {
  return clave.startsWith('pelo#') ? ['pelaje', clave.slice(4)] : clave.startsWith('capa#') ? ['capas', clave.slice(4)] : clave.startsWith('piel') ? ['troncos', clave.slice(4)]
    : clave.startsWith('estela') ? ['estelas', clave.slice(6)] : ['amigos', clave];
}
function compra(clave, cuanto, alComprar) {
  if (GUARDA.tengo[clave] || cuanto === 0) { alComprar(); salvaGuarda(); SONIDO.boton(); return; }
  if (cuanto < 0) { SONIDO.uy(); abrePanel('pase'); return; }   // solo con el contrato de obra
  if (GUARDA.zanas < cuanto) { SONIDO.uy(); return; }
  GUARDA.zanas -= cuanto; GUARDA.tengo[clave] = true; alComprar(); salvaGuarda(); SONIDO.compra();
  const [cat, id] = catDe(clave); JS.pide('comprar', { cat, id });
  confeti(PAN.W / 2, CAM.y + PAN.H * 0.5, 16);
}
// una tarjeta del puesto: el dibujo arriba, el nombre, lo que hace y el precio
// extra: lo que la tarjeta crece para llenar el panel (el hueco del dibujo se agranda y el dibujo con él)
function tarjeta(x, y, w, h, dibujo, nombre, desc, cuanto, estado, fn, extra = 0) {
  const s = 1 + extra / 32, alto = 26 + extra;
  caja(x, y, w, h, 4, '#ffffff', OLC, 0.8);
  caja(x + 3, y + 3, w - 6, alto, 3, PASTEL.fondo, null);
  aqui(x + w / 2, y + 3 + alto / 2 + 3 * s, 0, s, s, () => dibujo(0, -3));
  letras(tr(nombre), x + w / 2, y + 35 + extra, 7.6, PASTEL.texto);
  if (desc) envuelve(tr(desc), w - 8, 5.8).slice(0, 2).forEach((l, i) => letras(l, x + w / 2, y + 43 + extra + i * 6.5, 5.8, PASTEL.suave, { peso: 700 }));
  etiqueta(x + w / 2, y + h - 8, cuanto, estado);
  if (fn) boton(x, y, w, h, fn);
}
function pintaTienda() {
  const W = PAN.W, H = PAN.H, x = 8, y = 34, w = W - 16, h = H - 48;
  marco('El puesto de Lola', x, y, w, h, PASTEL.melocoton);
  pastillaZanas(x + 6, y + 7);
  spriteConejo('quieto' + Math.floor(JUEGO.t * 7) % 8, x + w - 18, y + 22, 3.6);
  if (tiendaReal()) {   // los packs con euros (anuncios.js), de momento solo en desarrollo
    const on = PANEL.pestana === 'packs';
    caja(x + w - 64, y + 8, 30, 12, 4, on ? PASTEL.oro : PASTEL.fondo, OLC, 0.7); letras(tr('Packs'), x + w - 49, y + 14.4, 6.6, on ? PASTEL.texto : PASTEL.suave, { max: 26 });
    boton(x + w - 66, y + 6, 34, 16, () => { PANEL.pestana = 'packs'; PANEL.scroll = 0; SONIDO.boton(); });
  }
  // las pestañas
  // las pestañas, en dos filas de tres
  const P = [['amigos', 'Amigos'], ['pelaje', 'Pelaje'], ['capas', 'Capas'], ['troncos', 'Troncos'], ['estelas', 'Estelas'], ['kit', 'Kit']];
  const tw = (w - 18) / 3;
  P.forEach(([id, txt], i) => {
    const on = PANEL.pestana === id, px = x + 6 + (i % 3) * (tw + 3), py = y + 26 + Math.floor(i / 3) * 15;
    caja(px, py, tw, 12, 3, on ? PASTEL.melocoton : PASTEL.fondo, OLC, 0.7);
    letras(tr(txt), px + tw / 2, py + 6.4, 7, on ? '#ffffff' : PASTEL.suave, on ? { borde: PASTEL.melocotonO, bw: 1.6 } : {});
    boton(px, py - 2, tw, 16, () => { PANEL.pestana = id; PANEL.scroll = 0; SONIDO.boton(); });
  });
  if (PANEL.pestana === 'packs') { if (!tiendaReal()) PANEL.pestana = 'amigos'; else return pintaPacks(x + 4, y + 57, w - 8, h - 61); }
  contenido(x + 4, y + 57, w - 8, h - 61, y0 => {
    // las tarjetas crecen hasta llenar el panel (con un tope), y el dibujo con ellas
    const base = ['pelaje', 'capas', 'estelas', 'troncos'].includes(PANEL.pestana) ? 52 : 66, filas = Math.ceil(PUESTO[PANEL.pestana].length / 2);
    const pie = PANEL.pestana === 'amigos' ? 24 : PANEL.pestana === 'kit' ? 14 : 4, cabe = (h - 61 - pie) / filas - 4;
    const cw = (w - 20) / 2, ch = Math.max(base, Math.min(base * 1.9, cabe)), extra = ch - base;
    const lista = PUESTO[PANEL.pestana];
    lista.forEach((it, i) => {
      const cx = x + 6 + (i % 2) * (cw + 4), cy = y0 + 2 + Math.floor(i / 2) * (ch + 4);
      if (PANEL.pestana === 'amigos') {
        const [id, cuanto, nombre, desc] = it, mio = tengoAmigo(id);
        tarjeta(cx, cy, cw, ch, (X, Y) => spriteEnCaja(id + '_susto0', X - 13, Y - 12, 26, 25), nombre, desc, cuanto, mio ? 'mio' : 'compra', mio ? null : () => compra(id, cuanto, () => {}), extra);
      } else if (PANEL.pestana === 'kit') {
        const [id, cuanto, nombre, desc] = it, n = GUARDA.kit[id] || 0;
        tarjeta(cx, cy, cw, ch, (X, Y) => { iconoKit(id, X, Y); if (n) letras('×' + n, X + 14, Y - 6, 8, PASTEL.texto); }, nombre, desc, cuanto, 'compra',
          () => { if (GUARDA.zanas < cuanto || n >= 9) return SONIDO.uy(); GUARDA.zanas -= cuanto; GUARDA.kit[id] = n + 1; salvaGuarda(); SONIDO.compra(); JS.pide('comprar', { cat: 'kit', id }); }, extra);
      } else if (PANEL.pestana === 'troncos') {
        const [id, cuanto, nombre] = it, clave = 'piel' + id, puesto = (GUARDA.piel || 'madera') === id, tengo = cuanto === 0 || GUARDA.tengo[clave];
        tarjeta(cx, cy, cw, ch, (X, Y) => sprite(id === 'madera' ? 'tronco1' : 'piel_' + id, X, Y + 4, 11), nombre, '', cuanto, puesto ? 'puesto' : tengo ? 'tengo' : 'compra', puesto ? null : () => compra(clave, cuanto, () => { GUARDA.piel = id; }), extra);
        if (!tengo) chipProbar(cx + cw, cy, 'piel', id);
      } else if (PANEL.pestana === 'estelas') {
        const [id, cuanto, nombre] = it, clave = 'estela' + id, puesto = GUARDA.estela === id, tengo = cuanto === 0 || GUARDA.tengo[clave];
        tarjeta(cx, cy, cw, ch, (X, Y) => {
          if (id === 'arcoiris') ARCOIRIS.forEach((c, k) => { G.beginPath(); G.arc(X, Y + 8, 14 - k * 1.5, Math.PI, 0); G.lineWidth = 1.5; G.strokeStyle = c; G.stroke(); });
          else for (let k = 0; k < 3; k++) pintaMotaEstela(id, X - 10 + k * 10, Y + 2 - Math.sin(k * 1.4) * 4, 3.4, k);
        }, nombre, '', cuanto, puesto ? 'puesto' : tengo ? 'tengo' : 'compra', puesto ? null : () => compra(clave, cuanto, () => { GUARDA.estela = id; }), extra);
        if (!tengo) chipProbar(cx + cw, cy, 'estela', id);
      } else {
        const [col, cuanto, nombre] = it, pelo = PANEL.pestana === 'pelaje', clave = (pelo ? 'pelo' : 'capa') + col;
        const puesto = (pelo ? GUARDA.pelaje : GUARDA.capa) === col, tengo = cuanto === 0 || GUARDA.tengo[clave];
        tarjeta(cx, cy, cw, ch, (X, Y) => pelo ? spriteConejo('quieto0', X, Y + 12, 4.2, 0, 1, 1, col, GUARDA.capa) : spriteConejo('quieto0', X, Y + 12, 4.2, 0, 1, 1, GUARDA.pelaje, col),
          nombre, '', cuanto, puesto ? 'puesto' : tengo ? 'tengo' : cuanto < 0 ? 'pase' : 'compra', puesto ? null : () => compra(clave, cuanto, () => { if (pelo) GUARDA.pelaje = col; else GUARDA.capa = col; }), extra);
        if (!tengo && cuanto >= 0) chipProbar(cx + cw, cy, pelo ? 'pelaje' : 'capa', col);
      }
    });
    const fin = y0 + 2 + Math.ceil(lista.length / 2) * (ch + 4);
    if (PANEL.pestana === 'kit') letras(tr('Se usa en la siguiente partida.'), x + w / 2, fin + 6, 6.6, PASTEL.flojo, { peso: 700 });
    if (PANEL.pestana === 'amigos') { const ls = envuelve(tr('Todos salen atrapados en el río; contrátalos y usarán su poder.'), w - 24, 6.6); ls.forEach((l, i) => letras(l, x + w / 2, fin + 6 + i * 8, 6.6, PASTEL.flojo, { peso: 700 })); return fin + 8 + ls.length * 8; }
    return fin + 14;
  });
}

;
// Fans of Jump · EL CONTRATO DE OBRA (el pase de temporada): Microblizz te «contrata» 4 semanas. Cada partida da experiencia (metros, órdenes
// incumplidas y rescates) y con ella subes de nivel (30). Cada nivel tiene su premio en la pista GRATIS (zanahorias, kit y, en los grandes,
// un pelaje o una capa) y en la pista del CONTRATO FIRMADO (de pago, 2,99 €: pack 'pase' de anuncios.js, apagado hasta Google Play Billing):
// cosméticos exclusivos (colores de obra) y zanahorias que devuelven casi lo que cuesta. Se puede cobrar lo de abajo cuando se firma, aunque
// sea tarde. Al acabar la temporada, el contrato se renueva: la experiencia vuelve a 0 y lo cobrado se queda. Con cuenta, el servidor (75) lleva
// la cuenta de la experiencia y de lo cobrado; sin cuenta, va en la partida local. Precios de pelajes/capas del pase en el puesto: -1 (no se venden).
'use strict';

const PASE = {
  inicio: '2026-10-26', dias: 28,   // la temporada 0 empieza ese lunes; cada 28 días, otra
  xpNivel: 1500, niveles: 30, xpMetro: 1, xpOrden: 25, xpRescate: 10, topeXpDia: 6000,
  // la pista gratis y la del contrato: por nivel (1..30), { z } zanahorias, { kit } un objeto, { pelaje } o { capa } un color exclusivo
  gratis: { 1: { z: 30 }, 2: { kit: 'cafe' }, 3: { z: 40 }, 4: { z: 40 }, 5: { kit: 'casco' }, 6: { z: 50 }, 7: { z: 50 }, 8: { kit: 'mirilla' }, 9: { z: 60 }, 10: { capa: '#c6ff3a' },
    11: { z: 60 }, 12: { kit: 'suerte' }, 13: { z: 70 }, 14: { z: 70 }, 15: { kit: 'casco' }, 16: { z: 80 }, 17: { z: 80 }, 18: { kit: 'cafe' }, 19: { z: 90 }, 20: { pelaje: '#9aa6b2' },
    21: { z: 90 }, 22: { kit: 'mirilla' }, 23: { z: 100 }, 24: { z: 100 }, 25: { kit: 'casco' }, 26: { z: 120 }, 27: { z: 120 }, 28: { kit: 'suerte' }, 29: { z: 150 }, 30: { z: 300 } },
  contrato: { 1: { pelaje: '#ffd34d' }, 2: { z: 60 }, 3: { z: 60 }, 4: { kit: 'casco' }, 5: { capa: '#ffe600' }, 6: { z: 80 }, 7: { z: 80 }, 8: { kit: 'suerte' }, 9: { z: 90 }, 10: { z: 100 },
    11: { z: 100 }, 12: { kit: 'casco' }, 13: { z: 110 }, 14: { z: 110 }, 15: { capa: '#2f2f2f' }, 16: { z: 120 }, 17: { z: 120 }, 18: { kit: 'mirilla' }, 19: { z: 130 }, 20: { z: 150 },
    21: { z: 150 }, 22: { kit: 'casco' }, 23: { z: 160 }, 24: { z: 160 }, 25: { pelaje: '#ff8c42' }, 26: { z: 180 }, 27: { z: 180 }, 28: { kit: 'suerte' }, 29: { z: 200 }, 30: { z: 400 } },
};
// los colores del pase en el puesto (no se venden: precio -1; el nombre sale en la tarjeta y en el pase)
const PASE_PIELES = { pelaje: [['#9aa6b2', 'Hormigón'], ['#ffd34d', 'Amarillo de obra'], ['#ff8c42', 'Naranja de obra']], capas: [['#c6ff3a', 'Chaleco reflectante'], ['#ffe600', 'Capa de capataz'], ['#2f2f2f', 'Negro Microblizz']] };
for (const [col, nombre] of PASE_PIELES.pelaje) PUESTO.pelaje.push([col, -1, nombre]);
for (const [col, nombre] of PASE_PIELES.capas) PUESTO.capas.push([col, -1, nombre]);
const nombrePiel = col => (PASE_PIELES.pelaje.concat(PASE_PIELES.capas).find(p => p[0] === col) || [])[1] || col;

// la temporada de hoy y cuántos días le quedan (por la fecha local del móvil; el servidor usa la de Madrid)
function temporadaDe(fecha) { const d0 = new Date(PASE.inicio + 'T00:00:00'), n = Math.floor((fecha - d0) / 864e5); return n < 0 ? -1 : Math.floor(n / PASE.dias); }
const temporadaPase = () => temporadaDe(new Date());
function diasQuedanPase() { const t = temporadaPase(); if (t < 0) return 0; const fin = new Date(PASE.inicio + 'T00:00:00'); fin.setDate(fin.getDate() + (t + 1) * PASE.dias); return Math.max(0, Math.ceil((fin - Date.now()) / 864e5)); }
// el estado del pase en la partida (si cambió la temporada, uno nuevo)
function estadoPase() {
  const t = temporadaPase();
  if (!GUARDA.pase || GUARDA.pase.temporada !== t) GUARDA.pase = { temporada: t, xp: 0, premium: false, cobrados: [], cobradosP: [], dia: '', xpHoy: 0 };
  return GUARDA.pase;
}
const nivelPase = () => Math.min(PASE.niveles, 1 + Math.floor(estadoPase().xp / PASE.xpNivel));
// al acabar una partida (partida.js): la experiencia (con tope del día), sin servidor; con servidor, lo manda el servidor en jump_partida
function xpPartida(J) { return J.metros * PASE.xpMetro + J.hechas.length * PASE.xpOrden + J.rescatados * PASE.xpRescate; }
function sumaXpPase(xp) {
  if (JS.activo() || temporadaPase() < 0) return;
  const p = estadoPase(), d = hoy();
  if (p.dia !== d) { p.dia = d; p.xpHoy = 0; }
  const cabe = Math.max(0, Math.min(xp, PASE.topeXpDia - p.xpHoy));
  p.xp += cabe; p.xpHoy += cabe;
}
// cobrar un nivel: lo da al momento y, con servidor, lo pide (jump_pase_cobrar); si el servidor dice que no, se corrige solo
function cobraPase(nivel, premium) {
  const p = estadoPase(), lista = premium ? p.cobradosP : p.cobrados, premio = (premium ? PASE.contrato : PASE.gratis)[nivel];
  if (!premio || nivel > nivelPase() || lista.includes(nivel) || (premium && !p.premium)) return SONIDO.uy();
  lista.push(nivel);
  if (premio.z) GUARDA.zanas += premio.z;
  if (premio.kit) GUARDA.kit[premio.kit] = (GUARDA.kit[premio.kit] || 0) + 1;
  if (premio.pelaje) GUARDA.tengo['pelo' + premio.pelaje] = true;
  if (premio.capa) GUARDA.tengo['capa' + premio.capa] = true;
  salvaGuarda(); JS.pide('pase', { nivel, premium: !!premium });
  bandera(premio.z ? '+' + premio.z : premio.kit ? tr('¡Kit para tu próxima partida!') : tr(nombrePiel(premio.pelaje || premio.capa)), PASTEL.oro);
  confeti(PAN.W / 2, CAM.y + PAN.H * 0.5, 24); SONIDO.compra();
}
// ¿hay algo que cobrar? (para el aviso de la portada)
function pasePendiente() { const p = estadoPase(), n = nivelPase(); for (let i = 1; i <= n; i++) { if (PASE.gratis[i] && !p.cobrados.includes(i)) return true; if (p.premium && PASE.contrato[i] && !p.cobradosP.includes(i)) return true; } return false; }

/* ---------- el dibujo ---------- */
function iconoPremio(premio, x, y, s = 1) {
  if (!premio) return;
  if (premio.z) { iconoZana(x, y - 1, 13 * s); letras('+' + premio.z, x, y + 9, 6, PASTEL.melocotonO); }
  else if (premio.kit) aqui(x, y, 0, 0.8 * s, 0.8 * s, () => iconoKit(premio.kit, 0, 0));
  else if (premio.pelaje) spriteConejo('quieto0', x, y + 9, 3.2 * s, 0, 1, 1, premio.pelaje, GUARDA.capa);
  else if (premio.capa) spriteConejo('quieto0', x, y + 9, 3.2 * s, 0, 1, 1, GUARDA.pelaje, premio.capa);
}
// la franja de la portada: nivel y barra, y si hay algo que cobrar, brilla
function pintaFranjaPase(x, y, w, t) {
  if (temporadaPase() < 0) return;
  const p = estadoPase(), n = nivelPase(), k = n >= PASE.niveles ? 1 : (p.xp % PASE.xpNivel) / PASE.xpNivel, hay = pasePendiente();
  caja(x, y + 1.5, w, 15, 4, OLC, null); caja(x, y, w, 15, 4, hay ? PASTEL.oro : PASTEL.papel, OLC, 0.9);
  letras(tr('Contrato de obra'), x + 6, y + 7.8, 7, PASTEL.texto, { alin: 'left', peso: 800, max: w * 0.45 });
  letras(tr('Nivel {n}', { n }), x + w - 6, y + 7.8, 7, PASTEL.texto, { alin: 'right', peso: 800 });
  const bx = x + w * 0.5, bw = w * 0.5 - 34;
  caja(bx, y + 5, bw, 5, 2.5, PASTEL.raya, null); caja(bx, y + 5, bw * k, 5, 2.5, PASTEL.lilaO, null);
  if (hay) estrellita(x + w - 2, y - 2, 2.2 + Math.sin(t * 7), 0.9);
  boton(x, y - 3, w, 21, () => abrePanel('pase'));
}
function pintaPase() {
  const W = PAN.W, H = PAN.H, x = 8, y = 34, w = W - 16, h = H - 48, p = estadoPase(), n = nivelPase();
  marco('Contrato de obra', x, y, w, h, PASTEL.oro);
  pastillaZanas(x + 6, y + 7);
  // cabecera: temporada, nivel y barra
  const k = n >= PASE.niveles ? 1 : (p.xp % PASE.xpNivel) / PASE.xpNivel;
  letras(tr('Quedan {d} días', { d: diasQuedanPase() }), x + w - 8, y + 14, 6.6, PASTEL.suave, { alin: 'right', peso: 800 });
  letras(tr('Nivel {n}', { n }) + ' · ' + (n >= PASE.niveles ? tr('¡Completo!') : tr('{x} / {t} de experiencia', { x: p.xp % PASE.xpNivel, t: PASE.xpNivel })), x + 10, y + 30, 7.2, PASTEL.texto, { alin: 'left', peso: 800, max: w - 20 });
  caja(x + 10, y + 35, w - 20, 6, 3, PASTEL.raya, null); caja(x + 10, y + 35, (w - 20) * k, 6, 3, PASTEL.lilaO, null);
  envuelve(tr('Cada partida da experiencia: un punto por metro, 25 por orden incumplida y 10 por rescate.'), w - 20, 5.6).forEach((l, i) => letras(l, W / 2, y + 48 + i * 7, 5.6, PASTEL.suave, { peso: 700 }));
  // las dos columnas: gratis y contrato
  const cx1 = x + 34, cx2 = x + w - 34, top = y + 62;
  letras(tr('Gratis'), cx1, top, 6.6, PASTEL.texto, { peso: 800 }); letras(tr('Contrato firmado'), cx2, top, 6.6, p.premium ? PASTEL.texto : PASTEL.flojo, { peso: 800, max: 60 });
  const pie = p.premium ? 6 : 30;
  contenido(x + 4, top + 6, w - 8, h - (top + 6 - y) - pie, y0 => {
    const fh = 34;
    for (let i = 1; i <= PASE.niveles; i++) {
      const fy = y0 + 2 + (i - 1) * fh, llega = i <= n, g = PASE.gratis[i], c = PASE.contrato[i];
      caja(x + 6, fy, w - 12, fh - 3, 4, llega ? '#ffffff' : PASTEL.fondo, OLC, llega ? 0.8 : 0.5);
      elipse(W / 2, fy + fh / 2 - 1.5, 7.5, 7.5, llega ? PASTEL.oro : PASTEL.raya, OLC, 0.7); letras(String(i), W / 2, fy + fh / 2 - 1, 6.6, PASTEL.texto);
      for (const [premio, cx, prem, lista] of [[g, cx1, false, p.cobrados], [c, cx2, true, p.cobradosP]]) {
        if (!premio) continue;
        const cobrado = lista.includes(i), puede = llega && !cobrado && (!prem || p.premium);
        G.globalAlpha = cobrado ? 0.4 : (prem && !p.premium) ? 0.55 : 1;
        iconoPremio(premio, cx, fy + fh / 2 - 7);
        G.globalAlpha = 1;
        if (cobrado) { trazo(cx - 6, fy + fh / 2, cx - 1, fy + fh / 2 + 5, 1.6, PASTEL.mentaO, null); trazo(cx - 1, fy + fh / 2 + 5, cx + 8, fy + fh / 2 - 7, 1.6, PASTEL.mentaO, null); }
        else if (puede) { caja(cx - 14, fy + fh - 11, 28, 8, 4, PASTEL.menta, OLC, 0.6); letras(tr('Cobrar'), cx, fy + fh - 6.8, 5.6, PASTEL.texto, { peso: 800 }); boton(cx - 16, fy, 32, fh, () => cobraPase(i, prem)); }
      }
    }
    return y0 + 4 + PASE.niveles * fh;
  });
  if (!p.premium) {
    const bt = tr('Firmar el contrato') + ' · ' + euros(2.99), bw = Math.min(w - 20, anchoLetras(bt, 8) + 20), by = y + h - 24;
    caja(W / 2 - bw / 2, by + 2, bw, 18, 5, OLC, null); caja(W / 2 - bw / 2, by, bw, 18, 5, PASTEL.melocoton, OLC, 1);
    letras(bt, W / 2, by + 9.5, 8, '#ffffff', { borde: PASTEL.melocotonO, bw: 2, max: bw - 10 });
    boton(W / 2 - bw / 2 - 4, by - 4, bw + 8, 26, () => { const pk = PACKS.find(q => q[0] === 'pase'); if (pk) compraPack(pk); });
  }
}

;
// Fans of Jump · Arranque y bucle: el mundo mide unos 200 de ancho y el canvas va a la resolución real de la pantalla (con
// la densidad de píxeles del móvil), así el dibujo se ve suave y nítido. También recoge el dedo (o el ratón).
'use strict';

const PAN = { W: 200, H: 400, k: 1 };
const cv = document.getElementById('juego');
G = cv.getContext('2d');

function ajusta() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), r = document.getElementById('caja').getBoundingClientRect();
  // ancho fijo del mundo; el alto, el que dé la pantalla (entre 330 y 470); si sobra, se centra
  const W = 200, H = Math.max(330, Math.min(470, Math.round(r.height / r.width * W)));
  const css = Math.min(r.width / W, r.height / H);
  PAN.W = W; PAN.H = H; PAN.k = css * dpr;
  cv.width = Math.round(W * PAN.k); cv.height = Math.round(H * PAN.k);
  cv.style.width = Math.round(W * css) + 'px'; cv.style.height = Math.round(H * css) + 'px';
}

let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  // un error en un fotograma se apunta (core/errores.js lo manda al servidor) y el siguiente fotograma sigue: así nunca se congela la pantalla
  try { avanzaJuego(dt); vigilaMusica(); G.setTransform(PAN.k, 0, 0, PAN.k, 0, 0); pintaTodo(); }
  catch (e) { console.error(e); G.setTransform(PAN.k, 0, 0, PAN.k, 0, 0); if (typeof ERRORES !== 'undefined' && ERRORES.registrar) ERRORES.registrar('js', 'jump/fotograma', String(e && e.stack || e)); }
  requestAnimationFrame(fotograma);
}

async function arranca() {
  cargaGuarda();
  ajusta();
  // espera a la letra (Baloo 2 y Luckiest Guy); sin conexión, sigue con la del sistema
  try { await Promise.race([Promise.all([document.fonts.load('800 20px "Baloo 2"'), document.fonts.load('20px "Luckiest Guy"')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sin letra propia */ }
  await cargaLamina();
  iniciaBonito();
  JS.arranca();   // la cuenta en el servidor (servidor.js): no se espera, lo que llegue sustituye lo local
  nuevaPartida();
  setTimeout(subePendiente, 4000);   // la mejor marca que no esté aún en el ranking mundial
  document.getElementById('carga').hidden = true; NUCLEO.listo();   // la splash de core (ADR 091) espera a esto para irse
  const punto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height]; };
  cv.addEventListener('pointerdown', e => { audioInit(); cv.setPointerCapture(e.pointerId); dedoBaja(...punto(e)); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { dedoMueve(...punto(e)); e.preventDefault(); });
  cv.addEventListener('pointerup', e => { dedoSube(...punto(e)); e.preventDefault(); });
  cv.addEventListener('pointercancel', () => { APUNTA.activo = false; });
  window.addEventListener('resize', ajusta);
  requestAnimationFrame(fotograma);
}
arranca();
