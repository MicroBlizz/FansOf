// Fans Of · paquete games/rouflage/paquetes/juego-11.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-11.js.lineas.json
// Fans of Rouflage · TU ESCENARIO: el estado de Mi escenario (MIESC), cuál es el tuyo, lo que tiene dentro (escenarioSala, hecho de
// SAVE.escenario) y cómo se guarda (escGuarda: { v: 2, id, m: [[mueble, x, y, variante, volteado]], p o pz: la pintura, lz, g, yo }). Lo usan
// el editor (modos/editor/escenario.js), la tienda, el armario, la guía y la sala; el editor es quien lo abre y lo cambia.
'use strict';

const MIESC = { abierto: false, modo: 'decorar', tab: 'muebles', sala: null, sel: null, poner: null, drag: null, sucio: true, vista: { ox: 0, oy: 0, k: 1, dpr: 1 },
  cam: { x: 0, y: 0, z: 1, sigue: true }, yo: null, camino: null, teclas: new Set(), ropa: null, t: 0, ult: 0, puntero: null, avisoT: 0, pops: [], chispas: [], cerca: false, alArmario: false };

const escTiene = (cat, id) => { const it = arItem(cat, id); return !!it && arTiene(cat, it); };
function escenarioActual() { const s = SAVE.escenario; return s && ESCENARIOS[s.id] && escTiene('escenarios', s.id) ? s.id : 'oficina'; }
// lo de dentro (para dibujar y editar), hecho de SAVE.escenario; lo que ya no es tuyo no sale. Lo de la sala pequeña de antes se pasa al mapa grande
function escenarioSala() {
  if (MIESC.sala) return MIESC.sala;
  const s = SAVE.escenario || {}, viejo = s.v !== 2 && ((s.m && s.m.length) || s.p);
  const d = salaDeDatos({ v: s.v, e: escenarioActual(), m: s.m || [], p: s.p, pz: s.pz, lz: s.lz, g: s.g }) || { id: 'oficina', muebles: [], pint: null, ver: 0 };
  if (escBase(d.id) === 'lienzo') d.id = lzMio();      // el lienzo propio se edita como 'lienzo~mio' (escenario-lienzo.js)
  d.muebles = d.muebles.filter(m => escTiene('muebles', m.id));
  d.pint = !d.pint ? pinturaNueva() : d.pint.r === SALA.PR ? d.pint : pinturaRemuestra(d.pint, SALA.PR);
  MIESC.sala = d;
  if (viejo) escGuarda();
  return d;
}
const escMundoAct = () => escMundo(escenarioSala().id);
function escGuarda() {
  const sala = escenarioSala(), yo = MIESC.yo;
  // la pintura, comprimida si así ocupa menos (escenario-comprime.js); la partida no engorda: como mucho ~30 KB de pintura
  const pinta = r => { const t = pinturaCodifica(r ? pinturaRemuestra(sala.pint, r) : sala.pint), z = escComprime(t); return z && z.length < t.length ? { pz: z } : { p: t }; };
  let p = pinta(0);
  for (const r of [4, 8, 12]) if ((p.pz || p.p).length > 30000) p = pinta(r);
  SAVE.escenario = Object.assign({ v: 2, id: escBase(sala.id), m: sala.muebles.map(m => [m.id, Math.round(m.x), Math.round(m.y), m.v || 0, m.f ? 1 : 0]) }, p);
  const lz = lzMioTexto(); if (lz) SAVE.escenario.lz = lz;
  if (sala.peg && sala.peg.length) SAVE.escenario.g = pegADatos(sala.peg);      // las pegatinas (escenario-pegatinas.js)      // la forma de tu lienzo se guarda aunque ahora uses otro escenario
  if (yo) SAVE.escenario.yo = [Math.round(yo.x), Math.round(yo.y)];
  guardaPartida();
}
// algo de los muebles ha cambiado: el camino y lo que se enseña se recalculan
function escCambio() { const s = escenarioSala(); s.ver = (s.ver || 0) + 1; s._centro = null; MIESC.sucio = true; }
const escenarioAbierto = () => MIESC.abierto;

;
// Fans of Rouflage · MI ESCENARIO (el editor): tu escenario es un mapa grande como los del juego (escenario-mundo.js), donde paseas con tu
// galleta vestida con lo del armario (la cámara te sigue), lo decoras con tus muebles y lo pintas. Abajo, la BANDEJA (escenario-bandeja.js):
// Muebles, Plantas, Decoración (tocas una tarjeta y el mueble sale donde miras, o la arrastras al suelo), Escenario (el escenario base: el
// estilo y la forma del mapa) y Pintar (escenario-pincel.js). Al tocar un mueble puesto sale su burbuja (mover, voltear, color, quitar).
// El ARMARIO está en tu escenario para cambiarte de ropa. La cámara (arrastrar, zoom con dos dedos o la rueda) está en escenario-camara.js.
// Se guarda solo en SAVE.escenario ({ v: 2, id, m: [[mueble, x, y, variante, volteado]], p: la pintura en texto, yo: [x, y] }); la nube ya sube SAVE.
// El estado (MIESC), cuál es tu escenario y cómo se guarda están en comun/escenarios/escenario-sala.js.
'use strict';
Object.assign(ICONOS, {
  mueble: '<path d="M7 3.5h10v8H7z"/><path d="M5 11.5h14v3H5zM6.5 14.5V21M17.5 14.5V21"/>',
  planta: '<path d="M12 21v-8"/><path d="M12 13c-5 0-7-3-7-8 4 0 7 2 7 8zM12 11c0-4 2-7 7-7 0 5-3 7-7 7z" fill="currentColor"/><path d="M8 21h8"/>',
  deco: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
  goma: '<path d="M14.5 4.5l5 5-9 9H6l-2.5-2.5z"/><path d="M9.5 9.5l5 5" /><path d="M10.5 18.5H20"/>',
  voltear: '<path d="M12 3v18" stroke-dasharray="2 2.6"/><path d="M9 7 3.5 17H9zM15 7l5.5 10H15z" fill="currentColor"/>',
  quitar: '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5"/><path d="M6.5 6.5l1 13.5h9l1-13.5M10 10v6.5M14 10v6.5"/>',
  paleta: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.8-1 1.4-2-.5-1.3.3-2.5 1.7-2.5h2.2a3.2 3.2 0 0 0 3.2-3.2C20.5 7.6 16.7 3.5 12 3.5z"/><circle cx="8" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="16" cy="10" r="1.3" fill="currentColor"/>',
  escoba: '<path d="M19 3l-7 8"/><path d="M12.5 10.5l3 3-2 6.5c-3.5.3-7.5-1.4-10-4.5l5-4z"/><path d="M8 15.5l-2 2.5M11 17l-1.5 2.5"/>',
  bolsa: '<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
  sala: '<path d="M3.5 20.5V9l8.5-5.5L20.5 9v11.5z"/><path d="M9.5 20.5v-6h5v6"/>',
  hecho: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3.2"/>',
  mas: '<path d="M12 5v14M5 12h14" stroke-width="3.2"/>',
  menos: '<path d="M5 12h14" stroke-width="3.2"/>',
  centrar: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  armario: '<path d="M5 3.5h14v17H5z"/><path d="M12 3.5v17M10 11h.01M14 11h.01" stroke-width="2.6"/><path d="M5 20.5v1M19 20.5v1"/>',
});

/* ---------- abrir, cerrar y el bucle ---------- */
function abreEscenario(conMueble) {
  if (MIESC.sala && escBase(MIESC.sala.id) !== escenarioActual()) MIESC.sala = null;      // volviendo del armario o del gachapón con otro escenario
  const sala = escenarioSala(), M = escMundo(sala.id);
  MIESC.abierto = true; MIESC.sel = null; MIESC.poner = null; MIESC.drag = null; MIESC.camino = null; MIESC.alArmario = false; MIESC.toques && MIESC.toques.clear();
  MIESC.ropa = ropaDe();
  if (!MIESC.yo || MIESC.yo.mundo !== M.id) {
    const g = (SAVE.escenario || {}).yo, [x, y] = Array.isArray(g) && escLibre(sala, M, g[0], g[1]) ? g : M.salida;
    MIESC.yo = { x, y, dir: 1, anda: 0, paso: 0, mundo: M.id };
    Object.assign(MIESC.cam, { x, y: y - 30, sigue: true, z: 0 });
  }
  pantalla('p-escenario'); escHuecoBoton(); escAjusta(); escModo(MIESC.modo, true); musica('rfTitulo');      // (MIS ESCENARIOS: escenario-huecos.js)
  if (conMueble) { const it = arItem('muebles', conMueble); if (it && arTiene('muebles', it)) { MIESC.tab = MUEBLES_SALA[it.id].g; escModo('decorar', true); escPonDondeMiras(it); } }
  cancelAnimationFrame(MIESC.raf); MIESC.ult = performance.now(); MIESC.raf = requestAnimationFrame(escBucle);
}
function cierraEscenario() { if (SEL_ESC.s) escSelSuelta(); if (MIESC.yo) escGuarda(); if (typeof escPublica === 'function') escPublica();      // tus amigos lo verán así (visita.js)
  MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; play('select'); irTitulo(); }
// salir de Mi escenario hacia otro menú (armario, tienda…): se guarda, se publica para los amigos y se para su bucle
function escDeja() { escGuarda(); if (typeof escPublica === 'function') escPublica(); MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; }
// común (la tienda, el armario, el gachapón, la tarjeta del título) no conoce el editor: avisa y el editor se abre o se cierra (ADR 285)
hook('rf-abre-escenario', conMueble => { abreEscenario(conMueble); });
hook('rf-deja-escenario', () => { escDeja(); });
function escAbreArmario() { if (!MIESC.abierto) return; play('select'); escDeja(); abreArmario(null, 'escenario'); }
function escBucle(ahora) {
  if (!MIESC.abierto) return;
  const dt = Math.min(0.05, (ahora - MIESC.ult) / 1000 || 0); MIESC.ult = ahora; MIESC.t += dt;
  MIESC.pops = MIESC.pops.filter(p => MIESC.t - p.t0 < 0.35);
  for (const q of MIESC.chispas) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; q.vida -= dt; }
  MIESC.chispas = MIESC.chispas.filter(q => q.vida > 0);
  const anda = escAnda(dt), mueve = escCamaraAvanza(dt);
  const anima = anda || mueve || MIESC.pops.length || MIESC.chispas.length || (ESCENARIOS[escBase(escenarioSala().id)] || {}).zumbido || MIESC.modo === 'pasear' || (typeof OBRA !== 'undefined' && !!OBRA.malas);
  if (MIESC.sucio || anima) { MIESC.sucio = escDibuja() > 0; }
  if (MIESC.avisoT && ahora > MIESC.avisoT) { MIESC.avisoT = 0; E('esc-aviso').classList.remove('ve'); }
  MIESC.raf = requestAnimationFrame(escBucle);
}
// la rejilla suave y la huella (verde si cabe, roja si no) del mueble que estás colocando
function escPintaHuella(c, m, cabe) {
  const T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t], gx = Math.round(m.x / CEL) * CEL, gy = Math.round(m.y / CEL) * CEL;
  c.save();
  const gr = c.createRadialGradient(m.x, m.y - T.d / 2, 10, m.x, m.y - T.d / 2, 120); gr.addColorStop(0, 'rgba(255,246,234,0.35)'); gr.addColorStop(1, 'rgba(255,246,234,0)');
  c.strokeStyle = gr; c.lineWidth = 1.2; c.beginPath();
  for (let x = gx - 120; x <= gx + 120; x += CEL) { c.moveTo(x, gy - 120); c.lineTo(x, gy + 120); }
  for (let y = gy - 120; y <= gy + 120; y += CEL) { c.moveTo(gx - 120, y); c.lineTo(gx + 120, y); }
  c.stroke(); c.restore();
  c.fillStyle = cabe ? 'rgba(126,224,74,0.35)' : 'rgba(255,75,92,0.4)'; c.strokeStyle = cabe ? '#7ee04a' : '#ff4b5c'; c.lineWidth = 2.5;
  c.beginPath(); rrPathRF(c, m.x - T.w / 2 - 3, m.y - T.d, T.w + 6, T.d + 4, 6); c.fill(); c.stroke();
}
function escDibuja() {
  const cv = E('esc-lienzo'), c = cv.getContext('2d'), sala = escenarioSala(), M = escMundo(sala.id), v = escVista(), dpr = v.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0b0f1c'; c.fillRect(0, 0, cv.width, cv.height);
  const s = v.k * dpr, ox = v.ox * dpr, oy = v.oy * dpr;
  const faltan = escPintaFondo(c, sala, M, { s, ox, oy, w: cv.width, h: cv.height });
  c.setTransform(s, 0, 0, s, ox, oy);
  const R = { x0: -ox / s - 60, y0: -oy / s - 60, x1: (cv.width - ox) / s + 60, y1: (cv.height - oy) / s + 140 }, kc = escKs(s), d = MIESC.drag;
  pegPintaSala(c, sala, R);      // las pegatinas, pegadas al suelo y a las paredes (escenario-pegatinas.js)
  if (d && d.movido) escPintaHuella(c, d.m, escCabeEn(sala, d.m));
  const pops = {}; for (const p of MIESC.pops) { const q = (MIESC.t - p.t0) / 0.35; pops[sala.muebles.indexOf(p.m)] = 1 + Math.sin(q * Math.PI) * 0.22 * (1 - q); }
  const pers = [{ y: M.armario.y, pinta: g => escPintaArmario(g, M.armario, MIESC.t, MIESC.cerca) }];
  if (MIESC.yo) pers.push({ y: MIESC.yo.y, pinta: escPintaYo });
  salaPintaCosas(c, sala, R, { k: kc, personajes: pers, sel: MIESC.modo === 'decorar' ? MIESC.sel : null, pops });
  salaZumbido(c, sala, R, MIESC.t);
  escPintaChispas(c);
  const pt = MIESC.puntero;
  if (MIESC.modo === 'decorar' && MIESC.poner && pt && escEnSuelo(pt)) {      // el mueble que vas a poner, en fantasma con su huella
    const Mu = MUEBLES_SALA[MIESC.poner.id], sp = muebleSprite(Mu.t, 0, kc), m = { id: MIESC.poner.id, x: pt.x, y: pt.y };
    escPintaHuella(c, m, escCabeEn(sala, m));
    c.globalAlpha = 0.7; c.drawImage(sp.cv, m.x - sp.ox, m.y - sp.oy, sp.w, sp.h); c.globalAlpha = 1;
  }
  if (MIESC.modo === 'pintar' && typeof escPintaCursor === 'function') escPintaCursor(c, pt);      // (sin dedo encima también: la rejilla, el espejo y lo seleccionado)
  if (typeof obraPintaEncima === 'function' && (MIESC.modo === 'obra' || OBRA.malas)) obraPintaEncima(c, pt);      // CONSTRUIR (escenario-obra.js)
  const fin = MIESC.camino && MIESC.camino[MIESC.camino.length - 1];
  if (fin) { c.strokeStyle = 'rgba(255,246,234,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(fin[0], fin[1], 11 + Math.sin(MIESC.t * 6), 5, 0, 0, TAU); c.stroke(); }
  escColocaBurbuja();
  return faltan;
}
// las chispas al poner un mueble (estrellitas de colores) o el polvo al quitarlo
function escChispas(m, polvo) {
  const T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t], cy = m.y - Math.min(30, (T.d + T.h) / 2);
  for (let i = 0; i < (polvo ? 9 : 12); i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * (polvo ? 3 : 2.6), v = (polvo ? 50 : 120) + Math.random() * 90;
    MIESC.chispas.push({ x: m.x + (Math.random() - 0.5) * T.w * 0.6, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (polvo ? 0 : 40), vida: 0.5 + Math.random() * 0.35,
      col: polvo ? '#cdb9ea' : ['#ffcb3d', '#ff6fb5', '#39d5e8', '#7ee04a', '#fff6ea'][i % 5], r: polvo ? 5 + Math.random() * 4 : 3 + Math.random() * 2.5, polvo });
  }
}
function escPintaChispas(c) {
  for (const q of MIESC.chispas) {
    c.globalAlpha = Math.min(1, q.vida / 0.3);
    if (q.polvo) { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (1.6 - q.vida), 0, TAU); c.fill(); continue; }
    c.beginPath(); starPath(c, q.x, q.y, q.r * 1.7, q.r * 0.75); c.fillStyle = q.col; c.fill(); c.lineWidth = 1.4; c.strokeStyle = OL; c.stroke();
  }
  c.globalAlpha = 1;
}
function escAviso(txt) { const a = E('esc-aviso'); a.textContent = txt; a.classList.add('ve'); MIESC.avisoT = performance.now() + 2600; }

/* ---------- los muebles ---------- */
const escEnSuelo = p => escTipoEn(escMundoAct(), p.x, p.y) === SUELO;
// el mueble dentro del mapa (si cabe o no lo dice la huella)
function escLimita(m) { const M = escMundoAct(); m.x = limita(m.x, 30, M.W - 30); m.y = limita(m.y, 40, M.H - 10); return m; }
// qué mueble hay bajo el dedo: con margen (unos 22 px de pantalla, para el pulgar) y, si no hay ninguno, el más cercano a menos de 40 px
function escMuebleEn(p) {
  const lista = escenarioSala().muebles.slice().sort((a, b) => b.y - a.y), z = MIESC.cam.z || 1, mg = Math.max(6, 22 / z);
  const dentro = lista.find(m => { const T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t]; return p.x > m.x - T.w / 2 - mg && p.x < m.x + T.w / 2 + mg && p.y > m.y - (T.tope || T.d + T.h) - mg && p.y < m.y + mg; });
  if (dentro) return dentro;
  let mejor = null, dm = 40 / z;
  for (const m of lista) { const T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t], d = Math.hypot(p.x - m.x, p.y - (m.y - (T.tope || T.d + T.h) / 2)); if (d < dm) { dm = d; mejor = m; } }
  return mejor;
}
const escEnArmario = p => { const a = escMundoAct().armario; return Math.abs(p.x - a.x) < 34 && p.y > a.y - 96 && p.y < a.y + 8; };
// pone un mueble nuevo en p (o en el hueco libre más cercano, si está a mano): con su «pop», sus chispas y marcado
function escPon(it, p, lejos = 90) {
  const sala = escenarioSala();
  if (sala.muebles.length >= SALA.MAX_MUEBLES) { play('deny'); escAviso(tr('Ya no caben más muebles: quita alguno')); return null; }
  if (muebleQuedan(sala, it.id) <= 0) { muebleSinUnidades(it); return null; }      // sin unidades (muebles-unidades.js)
  const m = escLimita({ id: it.id, x: Math.round(p.x), y: Math.round(p.y), v: 0, f: 0 });
  if (!escCabeEn(sala, m)) { const h = escHueco(sala, m, m.x, m.y, lejos); if (!h) { play('deny'); escAviso(tr('Ahí no cabe: busca un hueco libre')); return null; } [m.x, m.y] = h; }
  sala.muebles.push(m); MIESC.pops.push({ m, t0: MIESC.t }); escChispas(m); MIESC.sel = m; play('pop'); escCambio(); escGuarda(); escBandeja();
  return m;
}
// tocar una tarjeta: el mueble sale donde miras (en el hueco libre más cercano al centro de la pantalla)
function escPonDondeMiras(it) {
  const c = MIESC.cam, yo = MIESC.yo, p = { x: c.x, y: c.y + 20 };
  if (yo && Math.hypot(p.x - yo.x, p.y - yo.y) < 60) p.x = yo.x + (yo.x + 70 < escMundoAct().W - 40 ? 70 : -70);      // nunca encima de tu galleta: a su lado
  const m = escPon(it, p, 700);
  if (m && MIESC.modo === 'decorar') escAviso(tr('Arrástralo a donde quieras'));
  return m;
}
function escEmpiezaArrastre(m, p) { MIESC.sel = m; MIESC.drag = { m, dx: m.x - p.x, dy: m.y - p.y, x0: m.x, y0: m.y, movido: false }; E('esc-burbuja').hidden = true; }
function escArrastra(p) {
  const d = MIESC.drag; if (!d) return;
  const nx = p.x + d.dx, ny = p.y + d.dy;
  if (d.movido || Math.hypot(nx - d.x0, ny - d.y0) > 4) { d.m.x = Math.round(nx); d.m.y = Math.round(ny - (d.levanta || 0)); escLimita(d.m); d.movido = true; }      // con el dedo, un poco por encima para verlo
  MIESC.sucio = true;
}
function escSuelta() {
  const d = MIESC.drag; MIESC.drag = null; if (!d) return;
  if (d.movido) {
    const sala = escenarioSala();
    if (escCabeEn(sala, d.m)) { MIESC.pops.push({ m: d.m, t0: MIESC.t }); escChispas(d.m); play('pop'); escCambio(); escGuarda(); }
    else { d.m.x = d.x0; d.m.y = d.y0; play('deny'); escAviso(tr('Ahí no cabe: busca un hueco libre')); }
  }
  MIESC.sucio = true;
}
// cambiar el escenario base: el estilo y la forma del mapa; lo que no quepa en la forma nueva se va al hueco más cercano
function escCambiaBase(id) {
  const sala = escenarioSala(); if (escBase(sala.id) === id) return;
  if (id === 'lienzo') id = lzMio();      // tu lienzo, como lo dejaste (escenario-lienzo.js)
  sala.id = id; const M = escMundo(id), n = escRecoloca(sala); escCambio(); escTilesFuera(sala);
  const yo = MIESC.yo; if (yo && !escLibre(sala, M, yo.x, yo.y)) { [yo.x, yo.y] = M.salida; Object.assign(MIESC.cam, { x: yo.x, y: yo.y - 30 }); }
  if (yo) yo.mundo = M.id; MIESC.camino = null;
  play('pop'); escGuarda(); escBandeja();
  if (n) escAviso(tr('{n} muebles no cabían y se han movido al hueco más cercano', { n }));
}

/* ---------- pasear ---------- */
function escVaA(x, y, alArmario) {
  const sala = escenarioSala(), M = escMundo(sala.id), yo = MIESC.yo; if (!yo) return;
  const c = escCamino(sala, M, yo.x, yo.y, x, y);
  MIESC.camino = c && c.length ? c : null; MIESC.alArmario = !!(alArmario && MIESC.camino); MIESC.cam.sigue = true;
  if (!MIESC.camino && alArmario) escAbreArmario();
}
// hacia dónde quiere ir: las teclas y la palanca (solo al pasear) o el siguiente punto del camino; [0, 0] si está quieto
function escAndaRumbo(yo, K) {
  let vx = 0, vy = 0;
  if (MIESC.modo === 'pasear') {
    if (K.has('ArrowLeft') || K.has('a')) vx--; if (K.has('ArrowRight') || K.has('d')) vx++; if (K.has('ArrowUp') || K.has('w')) vy--; if (K.has('ArrowDown') || K.has('s')) vy++;
    const pv = escPalancaVector(); if (pv) [vx, vy] = pv;      // la palanca del dedo (escenario-palanca.js)
  }
  if (vx || vy) { MIESC.camino = null; MIESC.alArmario = false; MIESC.cam.sigue = true; }
  else if (MIESC.camino) {
    const [tx, ty] = MIESC.camino[0], dx = tx - yo.x, dy = ty - yo.y, d = Math.hypot(dx, dy);
    if (d < 5) { MIESC.camino.shift(); if (!MIESC.camino.length) { MIESC.camino = null; if (MIESC.alArmario) { MIESC.alArmario = false; escAbreArmario(); } } }
    else { vx = dx / d; vy = dy / d; }
  }
  return [vx, vy];
}
// al acercarse al armario sale el aviso (y el botón se enciende); al alejarse, se apaga
function escAndaArmario(yo, M) {
  const a = M.armario, cerca = lejos(yo.x, yo.y, a.x, a.y) < 80;
  if (cerca === MIESC.cerca) return;
  MIESC.cerca = cerca; E('b-esc-armario').classList.toggle('cerca', cerca); if (cerca && MIESC.modo === 'pasear') escAviso(tr('Toca el armario para cambiarte de ropa')); MIESC.sucio = true;
}
// un paso hacia (vx, vy): si choca, desliza por un eje; devuelve false si no se mueve
function escAndaPaso(yo, sala, M, vx, vy, dt) {
  const l = Math.hypot(vx, vy);
  if (!l) { if (yo.anda > 0) { yo.anda = Math.max(0, yo.anda - dt * 6); return true; } return false; }
  const v = 170 * dt / l, nx = yo.x + vx * v, ny = yo.y + vy * v;
  if (escLibre(sala, M, nx, ny)) { yo.x = nx; yo.y = ny; } else if (escLibre(sala, M, nx, yo.y)) yo.x = nx; else if (escLibre(sala, M, yo.x, ny)) yo.y = ny; else if (!MIESC.camino) { yo.anda = 0; return false; }
  if (Math.abs(vx) > 0.2) yo.dir = vx > 0 ? 1 : -1;
  yo.anda = Math.min(1, yo.anda + dt * 6); yo.paso = (yo.paso || 0) + dt * 11;
  return true;
}
function escAnda(dt) {
  const yo = MIESC.yo; if (!yo) return false;
  const sala = escenarioSala(), M = escMundo(sala.id);
  const [vx, vy] = escAndaRumbo(yo, MIESC.teclas);
  escAndaArmario(yo, M);
  return escAndaPaso(yo, sala, M, vx, vy, dt);
}
// escPintaYo (la galleta, con el cuerpo de la partida): escenario-palanca.js

function preparaEscenario() {
  PANTALLAS.push('p-escenario');
  E('b-escenario').onclick = () => { play('select'); abreEscenario(); };
  E('b-esc-volver').onclick = cierraEscenario;
  E('b-esc-pasear').onclick = () => escModo(MIESC.modo === 'pasear' ? 'decorar' : 'pasear');
  E('b-esc-clase').onclick = escCambiaClase;
  E('b-esc-armario').onclick = escAbreArmario;
  preparaCamaraEsc(); preparaBandejaEsc(); preparaPincelEsc();
}

;
// Fans of Rouflage · MI ESCENARIO (la cámara y los dedos): la cámara mira a un punto del mapa con un zoom (MIESC.cam); al pasear sigue a tu
// galleta, como en la partida. Al pasear, un dedo arrastrado lleva la galleta con una palanca (escenario-palanca.js); si no, un dedo en el suelo arrastra la vista (o el mueble que tocas, o pinta en PINTAR); dos dedos (o la rueda, o
// los botones + y −) hacen zoom; tocar sin arrastrar va andando (PASEAR), suelta el mueble marcado o abre el armario. Al llevar un mueble
// cerca del borde, la vista se mueve sola. Va después de escenario.js.
'use strict';
MIESC.toques = new Map(); MIESC.area = { x0: 0, y0: 0, x1: 320, y1: 480 }; MIESC.pinza = null; MIESC.ptCli = null;
function escAjusta() {
  if (!MIESC.abierto) return;
  const cv = E('esc-lienzo'), W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, typeof dprGraficos === 'function' ? dprGraficos() : (window.devicePixelRatio || 1));
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const paseo = E('p-escenario').classList.contains('paseando');      // al pasear no hay bandeja: todo el mapa
  const pr = E('esc-panel').getBoundingClientRect(), lado = !paseo && pr.left > W / 2;      // la bandeja abajo (móvil) o a la derecha (pantalla ancha)
  const arriba = E('esc-arriba').getBoundingClientRect().bottom + 4, abajo = paseo ? H : lado ? H : pr.top, der = lado ? pr.left : W;
  MIESC.area = { x0: 0, y0: arriba, x1: der, y1: abajo }; Object.assign(MIESC.vista, { dpr, lado });
  const z = E('esc-zoom'), hueco = abajo - arriba - 16;      // + − y centrar: en columna; si no caben (apaisado bajo), en fila, y si tampoco, más pequeños
  z.classList.toggle('fila', hueco < 3 * 44 + 2 * 7); z.classList.toggle('mini', hueco < 44);
  z.style.right = (W - der + 10) + 'px'; z.style.bottom = (H - abajo + (hueco < 44 ? 6 : 12)) + 'px';
  MIESC.sucio = true;
}
// el zoom de partida (se ven unas 520 unidades a lo ancho en el móvil) y los topes: de ver casi todo el mapa a ver muy de cerca
function escZoomBase() { const a = MIESC.area, w = a.x1 - a.x0, h = a.y1 - a.y0; return limita(Math.min(w / 520, h / 440), 0.6, 1.25); }
function escZoomTopes() { const a = MIESC.area, M = escMundoAct(); return [Math.max(0.18, Math.min((a.x1 - a.x0) / M.W, (a.y1 - a.y0) / M.H) * 0.92), MIESC.modo === 'pintar' ? 7 : 3]; }      // al pintar, mucho más cerca (el píxel a píxel)
function escVista() {
  const a = MIESC.area, c = MIESC.cam, v = MIESC.vista, k = c.z || escZoomBase(), d = v.dpr || 1;
  v.k = k; v.ox = Math.round(((a.x0 + a.x1) / 2 - c.x * k) * d) / d; v.oy = Math.round(((a.y0 + a.y1) / 2 - c.y * k) * d) / d;
  return v;
}
// de la pantalla al mundo
function escAMundo(e) { const v = escVista(); return { x: (e.clientX - v.ox) / v.k, y: (e.clientY - v.oy) / v.k }; }
// sin enseñar mucho más allá del mapa
function escCamLimita() {
  const a = MIESC.area, c = MIESC.cam, M = escMundoAct(), [z0, z1] = escZoomTopes(); c.z = limita(c.z || escZoomBase(), z0, z1);
  const hw = (a.x1 - a.x0) / 2 / c.z, hh = (a.y1 - a.y0) / 2 / c.z, m = 50;
  c.x = hw * 2 >= M.W + m * 2 ? M.W / 2 : limita(c.x, hw - m, M.W - hw + m);
  c.y = hh * 2 >= M.H + m * 2 ? M.H / 2 : limita(c.y, hh - m, M.H - hh + m);
}
// al pasear, la cámara sigue a tu galleta
function escCamSigue(c, yo, dt) {
  if (MIESC.modo === 'pasear' && c.sigue && yo) { const k = Math.min(1, dt * 6); c.x += (yo.x - c.x) * k; c.y += (yo.y - 30 - c.y) * k; }
}
// las flechas (o WASD) mueven la vista cuando no se pasea
function escCamTeclas(c, dt) {
  if (MIESC.modo === 'pasear') return;
  const K = MIESC.teclas, v = 620 * dt / c.z;
  if (K.has('ArrowLeft') || K.has('a')) c.x -= v; if (K.has('ArrowRight') || K.has('d')) c.x += v; if (K.has('ArrowUp') || K.has('w')) c.y -= v; if (K.has('ArrowDown') || K.has('s')) c.y += v;
}
// un mueble cerca del borde: la vista va hacia allí
function escCamBorde(c, dt) {
  const lleva = MIESC.drag || (MIESC.arrastra && MIESC.arrastra.ya), p = MIESC.ptCli, a = MIESC.area;
  if (!(lleva && p && p.x >= a.x0 && p.x <= a.x1 && p.y >= a.y0 && p.y <= a.y1)) return;
  const B = 46, v = 520 * dt / c.z;
  const vx = p.x < a.x0 + B ? -1 : p.x > a.x1 - B ? 1 : 0, vy = p.y < a.y0 + B ? -1 : !MIESC.arrastra && p.y > a.y1 - B ? 1 : 0;
  if (vx || vy) {
    c.x += vx * v; c.y += vy * v; c.sigue = false; escCamLimita();
    const q = escAMundo({ clientX: p.x, clientY: p.y - (MIESC.arrastra && MIESC.arrastra.toque ? 36 : 0) });
    if (MIESC.drag) escArrastra(q); else MIESC.puntero = q;
  }
}
function escCamaraAvanza(dt) {
  const c = MIESC.cam, x = c.x, y = c.y, z = c.z, yo = MIESC.yo;
  if (!c.z) c.z = escZoomBase();
  escCamSigue(c, yo, dt);
  escCamTeclas(c, dt);
  escCamBorde(c, dt);
  escCamLimita();
  return c.x !== x || c.y !== y || c.z !== z;
}
// zoom con el punto (sx, sy) de la pantalla quieto
function escZoom(f, sx, sy) {
  const a = MIESC.area, c = MIESC.cam; if (sx === undefined) { sx = (a.x0 + a.x1) / 2; sy = (a.y0 + a.y1) / 2; }
  const w = escAMundo({ clientX: sx, clientY: sy }), [z0, z1] = escZoomTopes();
  c.z = limita((c.z || escZoomBase()) * f, z0, z1);
  c.x = w.x - (sx - (a.x0 + a.x1) / 2) / c.z; c.y = w.y - (sy - (a.y0 + a.y1) / 2) / c.z;
  if (MIESC.modo !== 'pasear') c.sigue = false;
  escCamLimita(); MIESC.sucio = true;
}
function escCentra() { const yo = MIESC.yo; if (!yo) return; Object.assign(MIESC.cam, { x: yo.x, y: yo.y - 30, sigue: true }); escCamLimita(); MIESC.sucio = true; play('tick'); }

/* ---------- los dedos en el lienzo ---------- */
function escPinzaDatos() { const [a, b] = [...MIESC.toques.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
function escPinzaEmpieza() {
  for (const t of MIESC.toques.values()) {      // lo que hacía el primer dedo se deshace
    if (t.pinta) { escPincelCancela(); t.pinta = false; }
    if (t.obra) { obraCancela(); t.obra = false; }
    if (t.mueble && MIESC.drag) { const d = MIESC.drag; d.m.x = d.x0; d.m.y = d.y0; MIESC.drag = null; t.mueble = false; }
    t.pan = false; t.palanca = false;
  }
  if (MIESC.palanca) escPalancaSuelta();
  const q = escPinzaDatos(); MIESC.pinza = { d0: q.d, z0: MIESC.cam.z || escZoomBase(), w: escAMundo({ clientX: q.x, clientY: q.y }) };
  MIESC.puntero = null; MIESC.sucio = true;
}
function escPinzaMueve() {
  const q = escPinzaDatos(), P = MIESC.pinza, a = MIESC.area, c = MIESC.cam, [z0, z1] = escZoomTopes();
  c.z = limita(P.z0 * q.d / P.d0, z0, z1);
  c.x = P.w.x - (q.x - (a.x0 + a.x1) / 2) / c.z; c.y = P.w.y - (q.y - (a.y0 + a.y1) / 2) / c.z;
  c.sigue = false; escCamLimita(); MIESC.sucio = true;
}
function escAbajo(e) {
  try { E('esc-lienzo').setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
  MIESC.toques.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, movido: false });
  MIESC.ptCli = { x: e.clientX, y: e.clientY };
  if (MIESC.toques.size === 2) { escPinzaEmpieza(); return; }
  if (MIESC.toques.size > 2) return;
  const t = MIESC.toques.get(e.pointerId), p = escAMundo(e); MIESC.puntero = p; MIESC.sucio = true;
  if (e.button === 1 || e.button === 2) { t.pan = true; t.movido = true; return; }      // la rueda o el botón derecho: siempre mueven la vista
  if (MIESC.modo === 'pintar') { t.pinta = true; escPincelAbajo(p); return; }
  if (MIESC.modo === 'obra') { t.obra = true; obraAbajo(p); return; }      // CONSTRUIR (escenario-obra.js)
  if (MIESC.modo === 'pegar') { t.pan = true; t.pegar = true; return; }      // PEGATINAS: al soltar sin arrastrar se pega (escenario-pegar.js)
  if (MIESC.modo === 'decorar') { const m = escMuebleEn(p); if (m) { escEmpiezaArrastre(m, p); if (e.pointerType !== 'mouse') MIESC.drag.levanta = 34 / (MIESC.cam.z || 1); t.mueble = true; play('tick'); return; } }
  if (MIESC.modo === 'pasear') { t.palanca = true; return; }      // PASEAR: arrastrar lleva la galleta (escenario-palanca.js)
  t.pan = true;
}
function escMueve(e) {
  const t = MIESC.toques.get(e.pointerId), p = escAMundo(e);
  MIESC.ptCli = { x: e.clientX, y: e.clientY };
  if (!t) { if (e.pointerType === 'mouse') { MIESC.puntero = p; if (MIESC.modo === 'pintar') MIESC.sucio = true; } return; }
  const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY;
  if (MIESC.pinza) { escPinzaMueve(); return; }
  MIESC.puntero = p;
  if (t.pinta) { escPincelMueve(p); MIESC.sucio = true; return; }
  if (t.obra) { obraMueve(p); return; }
  if (t.mueble) { escArrastra(p); return; }
  if (t.palanca) { if (!t.movido && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 10) return; t.movido = true; escPalancaMueve(t, e.clientX, e.clientY); return; }
  if (t.pan) {
    if (!t.movido && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 9) return;
    t.movido = true;
    const c = MIESC.cam; c.x -= dx / c.z; c.y -= dy / c.z; c.sigue = false; escCamLimita(); MIESC.sucio = true;
  }
}
function escArriba(e) {
  const t = MIESC.toques.get(e.pointerId); MIESC.toques.delete(e.pointerId);
  if (MIESC.pinza) {
    if (MIESC.toques.size < 2) { MIESC.pinza = null; for (const q of MIESC.toques.values()) { q.pan = true; q.movido = true; } }
    return;
  }
  if (!t) return;
  if (t.pinta) escPincelArriba();
  if (t.obra) obraArriba();
  if (t.mueble) escSuelta();
  if (t.palanca && MIESC.palanca) escPalancaSuelta();
  if (t.pegar && !t.movido && e.type === 'pointerup') { pegToca(escAMundo(e)); MIESC.sucio = true; return; }
  if ((t.pan || t.palanca) && !t.movido && e.type === 'pointerup') escToca(escAMundo(e));
  if (e.pointerType !== 'mouse') MIESC.puntero = null;
  MIESC.sucio = true;
}
// tocar sin arrastrar: el armario se abre (en PASEAR, vas andando hasta él); al pasear, vas andando; al decorar, se suelta el marcado
function escToca(p) {
  if (escEnArmario(p)) {
    if (MIESC.modo !== 'pasear' || MIESC.cerca) escAbreArmario();
    else { const a = escMundoAct().armario; escVaA(a.x, a.y + 34, true); }
    return;
  }
  if (MIESC.modo === 'pasear') { escVaA(p.x, p.y); return; }
  if (MIESC.modo === 'decorar' && MIESC.sel) { MIESC.sel = null; play('tick'); }
}

function preparaCamaraEsc() {
  const cv = E('esc-lienzo');
  cv.addEventListener('pointerdown', escAbajo); cv.addEventListener('pointermove', escMueve);
  cv.addEventListener('pointerup', escArriba); cv.addEventListener('pointercancel', escArriba);
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !MIESC.toques.size && !MIESC.arrastra) { MIESC.puntero = null; MIESC.sucio = true; } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); escZoom(Math.exp(-limita(e.deltaY, -120, 120) * 0.0022), e.clientX, e.clientY); }, { passive: false });
  E('b-esc-mas').onclick = () => { play('tick'); escZoom(1.3); };
  E('b-esc-menos').onclick = () => { play('tick'); escZoom(1 / 1.3); };
  E('b-esc-yo').onclick = escCentra;
  window.addEventListener('resize', () => { escAjusta(); escCamLimita(); });
  window.addEventListener('keydown', e => {
    if (!MIESC.abierto || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (/^(Arrow|[wasd]$)/.test(k)) { MIESC.teclas.add(k); e.preventDefault(); }
    else if (k === '+' || k === '=') escZoom(1.2);
    else if (k === '-') escZoom(1 / 1.2);
    else if (MIESC.modo === 'pintar' && (e.ctrlKey || e.metaKey) && k === 'z') { escDeshace(); e.preventDefault(); }
    else if (k === 'Escape' && MIESC.sel) { MIESC.sel = null; MIESC.sucio = true; }
    else if ((k === 'Delete' || k === 'Backspace') && MIESC.sel) escAccionSel('quitar');
  });
  window.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; MIESC.teclas.delete(k); });
}

;
// Fans of Rouflage · MI ESCENARIO (la palanca): en PASEAR llevas tu galleta como en la partida. Un dedo arrastrado (o el ratón) saca una palanca
// bajo el dedo y la galleta va hacia donde la empujas, con la cámara detrás; tocar sin arrastrar sigue yendo andando a ese sitio; dos dedos, zoom.
// La galleta se dibuja con el mismo cuerpo que en la partida (pintaAlubia: anda moviendo brazos y piernas, respira y parpadea), vestida con lo del
// armario y con su mascota detrás; al DECORAR o PINTAR, casi transparente para que no estorbe. Lo usan escenario-camara.js (los dedos), escenario.js (escAnda y escPintaYo). Va después de escenario-camara.js.
'use strict';
const ESCPAL = { el: null, radio: 46 };

function escPalancaPrepara() {
  if (ESCPAL.el) return;
  const d = ESCPAL.el = document.createElement('div');
  d.className = 'esc-palanca'; d.hidden = true; d.innerHTML = '<i></i>';
  E('p-escenario').appendChild(d);
}
// el dedo se mueve: la palanca sale donde empezó y, si te alejas mucho, la base te sigue (como en la partida)
function escPalancaMueve(t, x, y) {
  let p = MIESC.palanca;
  if (!p) p = MIESC.palanca = { x0: t.x0, y0: t.y0, x, y };
  p.x = x; p.y = y;
  const dx = x - p.x0, dy = y - p.y0, d = Math.hypot(dx, dy), max = ESCPAL.radio * 1.4;
  if (d > max) { p.x0 = x - dx / d * max; p.y0 = y - dy / d * max; }
  MIESC.cam.sigue = true; MIESC.camino = null; MIESC.alArmario = false;
  escPalancaPinta();
}
function escPalancaSuelta() { MIESC.palanca = null; escPalancaPinta(); }
function escPalancaPinta() {
  escPalancaPrepara();
  const p = MIESC.palanca, d = ESCPAL.el;
  d.hidden = !p; if (!p) return;
  const dx = p.x - p.x0, dy = p.y - p.y0, l = Math.hypot(dx, dy), k = l > ESCPAL.radio ? ESCPAL.radio / l : 1;
  d.style.left = p.x0 + 'px'; d.style.top = p.y0 + 'px';
  d.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
}
// hacia dónde empuja la palanca (para escAnda): [vx, vy] o null si no hay o está en el centro
function escPalancaVector() {
  const p = MIESC.palanca; if (!p) return null;
  const dx = p.x - p.x0, dy = p.y - p.y0; return Math.hypot(dx, dy) < 10 ? null : [dx, dy];
}

// ---------- la galleta, con el cuerpo de la partida ----------
// al pasear se puede ir de COLADO o de BECARIO (el botón de arriba): se recuerda para la próxima vez
function escClase() { if (!MIESC.clase) MIESC.clase = opLee('esc-clase', 'camaleon') === 'cazador' ? 'cazador' : 'camaleon'; return MIESC.clase; }
function escCambiaClase() {
  MIESC.clase = escClase() === 'cazador' ? 'camaleon' : 'cazador'; opGuarda('esc-clase', MIESC.clase); play('select');
  escClaseBoton(); MIESC.sucio = true;
}
function escClaseBoton() {
  const b = E('b-esc-clase'); if (!b) return;
  const caz = escClase() === 'cazador';
  b.className = 'boton peq esc-clase ' + (caz ? 'becario' : 'colado');
  b.querySelector('b').textContent = caz ? tr('BECARIO') : tr('COLADO');
  const c = b.querySelector('canvas').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 44, 56);
  c.setTransform(0.82, 0, 0, 0.82, 22, 53); c.beginPath(); trazaAlubia(c, null, 'firmes');
  c.fillStyle = caz ? '#aab4c4' : '#f4f1fa'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
}
function escYoEnte() {
  const yo = MIESC.yo, ropa = MIESC.ropa || ropaDe(), clase = escClase(), clave = clase + JSON.stringify(ropa.ids || {});
  let e = MIESC.ente;
  if (!e || e._clave !== clave) {
    const [piel, pctx] = nuevaPiel(clase === 'cazador' ? '#aab4c4' : BLANCO_PIEL);
    e = MIESC.ente = { clase, tipo: 'fan', x: 0, y: 0, mira: 1, dir: 0, hielo: 0, piel, pctx, pasos: [], semilla: 3, anda: 0, alerta: 0, ciego: 0, balas: 5, moviendo: false, _clave: clave };
    e.ropa = ropa; ponPapel(e);
  }
  e.mira = yo.dir || 1; e.dir = e.mira > 0 ? 0 : Math.PI; e.moviendo = yo.anda > 0.35; if (e.moviendo) e.anda = (yo.paso || 0) / 12;
  return e;
}
function escPintaYo(c) {
  const yo = MIESC.yo, e = escYoEnte(), ropa = MIESC.ropa || {};
  c.save(); c.translate(yo.x, yo.y); c.scale(0.9, 0.9);
  const tenue = MIESC.modo !== 'pasear' && escTenue(c, 0.35);      // al decorar o pintar, casi transparente: no tapa los muebles
  if (ropa.mascota && ARD.MASCOTAS && ARD.MASCOTAS[ropa.mascota]) {      // su mascota, detrás
    c.save(); c.translate(-e.mira * 24, 0); c.scale(e.mira, 1); ARD.MASCOTAS[ropa.mascota](c, { t: MIESC.t, mov: e.moviendo ? 1 : 0, susto: false, sem: 0 }); c.restore();
  }
  pintaAlubia(c, e, MIESC.t);
  if (tenue) delete c.globalAlpha;
  c.restore();
}
// pintaAlubia pone su propia transparencia: mientras dura, cada globalAlpha que ponga se multiplica por k (se quita con delete c.globalAlpha)
function escTenue(c, k) {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha'); if (!d || !d.set) return false;
  Object.defineProperty(c, 'globalAlpha', { configurable: true, get() { return d.get.call(c) / k; }, set(v) { d.set.call(c, v * k); } });
  c.globalAlpha = 1; return true;
}

// al volver a PASEAR: si al decorar le has puesto un mueble encima, la galleta sale al sitio libre más cercano
function escSacaYo() {
  const yo = MIESC.yo; if (!yo) return;
  const sala = escenarioSala(), M = escMundo(sala.id);
  if (escLibre(sala, M, yo.x, yo.y)) return;
  for (let r = 16; r < 400; r += 16) for (let a = 0; a < 16; a++) {
    const x = yo.x + Math.cos(a / 16 * TAU) * r, y = yo.y + Math.sin(a / 16 * TAU) * r;
    if (escLibre(sala, M, x, y)) { yo.x = x; yo.y = y; MIESC.sucio = true; return; }
  }
}

;
// Fans of Rouflage · MI ESCENARIO (la bandeja): el menú de abajo del editor, hecho para el pulgar. Pestañas Muebles, Plantas, Decoración,
// Escenario y Pintar, cada una con su contador (lo que tienes de lo que hay); tarjetas con el dibujo del objeto y el borde del color de su
// rareza. Al TOCAR una tarjeta, el mueble sale donde miras (en el hueco libre más cercano) y se puede arrastrar; también se ARRASTRA la
// tarjeta hacia arriba hasta el suelo (sale su fantasma con la huella verde si cabe o roja si no). Lo que no tienes sale con candado y te dice
// cómo se consigue. Al tocar un mueble puesto sale su BURBUJA: mover, voltear, color (si tiene) y quitar. Va después de escenario.js.
'use strict';
const ESC_PESTANAS = [['muebles', 'Muebles', 'mueble'], ['plantas', 'Plantas', 'planta'], ['deco', 'Decoración', 'deco'], ['escenarios', 'Escenario', 'sala'], ['obra', 'Construir', 'ladrillo'], ['pegar', 'Pegatinas', 'deco'], ['pintar', 'Pintar', 'pincel']];      // PEGATINAS: escenario-pegatinas.js      // CONSTRUIR: solo con el lienzo (escenario-obra.js)
// lo de una pestaña: [{ cat, it }]
function escCosasDe(tab) {
  if (tab === 'escenarios') return arCat('escenarios').items.filter(it => !it.lz && !it.hueco).map(it => ({ cat: 'escenarios', it }));      // (los tamaños del lienzo y los huecos no son escenarios: escenario-obra2.js, escenario-huecos.js)
  return arCat('muebles').items.filter(it => MUEBLES_SALA[it.id] && MUEBLES_SALA[it.id].g === tab).map(it => ({ cat: 'muebles', it }));
}
function escModo(m, sinSonido) {
  if (m !== 'pintar' && typeof SEL_ESC !== 'undefined' && SEL_ESC.s) escSelSuelta();      // lo seleccionado que flotaba se queda donde está (escenario-pincel3.js)
  MIESC.modo = m; MIESC.poner = null; MIESC.drag = null; if (m !== 'pasear') { MIESC.camino = null; MIESC.alArmario = false; } else { MIESC.cam.sigue = true; escSacaYo(); } if (m !== 'decorar') MIESC.sel = null;
  const panel = ['pintar', 'obra', 'pegar'];      // las pestañas que son un modo con su propio panel
  if (panel.includes(m)) MIESC.tab = m; else if (panel.includes(MIESC.tab)) MIESC.tab = 'muebles';
  if (m !== 'obra') obraArriba();
  if (!sinSonido) play('select');
  preparaObra(); preparaPeg(); E('esc-pegar').hidden = m !== 'pegar'; preparaProbar(); E('b-esc-probar').querySelector('b').textContent = tr('PROBAR'); E('esc-decorar').hidden = m !== 'decorar'; E('esc-pintar').hidden = m !== 'pintar'; E('esc-obra').hidden = m !== 'obra'; E('esc-pasear').hidden = m !== 'pasear';
  E('b-esc-pasear').classList.toggle('activo', m === 'pasear'); E('esc-panel').classList.toggle('paseo', m === 'pasear');
  // al PASEAR se esconde todo el menú (la bandeja y el zoom): arriba quedan VOLVER, COLADO / BECARIO y DECORAR
  const antes = E('p-escenario').classList.contains('paseando');
  E('p-escenario').classList.toggle('paseando', m === 'pasear'); E('b-esc-clase').hidden = m !== 'pasear'; escClaseBoton();
  if (m === 'pasear' && !antes && !sinSonido) escAviso(tr('Arrastra el dedo para llevar tu galleta o toca el suelo para ir andando (o usa las flechas). Con dos dedos, zoom.'));
  E('b-esc-pasear').querySelector('b').textContent = m === 'pasear' ? tr('DECORAR') : tr('PASEAR');
  if (m === 'pintar' && typeof escPincelRefresca === 'function') escPincelRefresca();
  if (m === 'obra') obraRefresca();
  if (m === 'pegar') pegRefresca();
  escBandeja(); MIESC.sucio = true; requestAnimationFrame(escAjusta);
}
function escBandeja() {
  const sala = escenarioSala(), fila = E('esc-pestanas'); fila.innerHTML = '';
  for (const [id, nombre, icono] of ESC_PESTANAS) escPestana(sala, fila, id, nombre, icono);
  if (MIESC.modo !== 'decorar') return;
  escTira(sala);
}
// una pestaña de la bandeja: lo que lleva puesto o conseguido de ese tipo
function escPestana(sala, fila, id, nombre, icono) {
  if (id === 'obra' && escBase(sala.id) !== 'lienzo') return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'esc-pest-' + id; b.className = 'esc-pest' + (MIESC.modo !== 'pasear' && MIESC.tab === id ? ' activa' : '');
  b.innerHTML = '<i></i><b></b><small></small>'; ponIcono(b.children[0], icono); b.children[1].textContent = tr(nombre);
  if (id === 'pegar') b.children[2].textContent = (sala.peg || []).length + '/' + ESC_PEG.MAX;
  else if (id !== 'pintar' && id !== 'obra') { const l = escCosasDe(id); b.children[2].textContent = l.filter(x => arTiene(x.cat, x.it)).length + '/' + l.length; } else b.children[2].remove();
  b.onclick = () => { if (id === 'pintar' || id === 'obra' || id === 'pegar') { if (MIESC.modo !== id) escModo(id); return; } MIESC.tab = id; play('select'); if (MIESC.modo !== 'decorar') escModo('decorar', true); else escBandeja(); };
  fila.appendChild(b);
}
// la tira de cartas de lo que se puede poner (la primera, MIS ESCENARIOS), con la cuenta, la pista y CONSEGUIR MÁS al final
function escTira(sala) {
  const lista = escCosasDe(MIESC.tab), tira = E('esc-tira'), viejo = tira.scrollLeft; tira.innerHTML = '';
  if (MIESC.tab === 'escenarios') escHuecoCarta(tira);      // la primera: MIS ESCENARIOS (escenario-huecos.js)
  lista.sort((a, b) => (arTiene(b.cat, b.it) ? 1 : 0) - (arTiene(a.cat, a.it) ? 1 : 0));
  const tienes = lista.filter(x => arTiene(x.cat, x.it)).length;
  E('esc-cuenta').textContent = MIESC.tab === 'escenarios' ? tr('Tienes {n} de {t}', { n: tienes, t: lista.length }) + ' · ' + tr(arItem('escenarios', escBase(sala.id)).n)
    : tr('Tienes {n} de {t}', { n: tienes, t: lista.length }) + ' · ' + tr('{n} de {t} puestos', { n: sala.muebles.length, t: SALA.MAX_MUEBLES });
  E('esc-pista').textContent = MIESC.tab === 'escenarios' ? tr('Toca uno para cambiar el estilo y la forma del mapa') : tr('Toca una tarjeta: sale donde miras');
  for (const cosa of lista) escCartaCosa(sala, tira, cosa);
  const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'esc-carta mas';
  mas.innerHTML = '<i></i><small></small>'; ponIcono(mas.firstChild, 'bolsa'); mas.lastChild.textContent = tr('CONSEGUIR MÁS');
  mas.onclick = () => { play('select'); escGuarda(); MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; abreArmario(MIESC.tab === 'escenarios' ? 'escenarios' : 'muebles', 'escenario'); };
  tira.appendChild(mas); tira.scrollLeft = viejo;
}
// la carta de un mueble o un escenario: dibujo, nombre, rareza, unidades y candado si no es tuyo
function escCartaCosa(sala, tira, { cat, it }) {
  const tuyo = arTiene(cat, it);
  const marcado = cat === 'escenarios' ? escBase(sala.id) === it.id : false;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta r-' + it.r + (tuyo ? '' : ' bloq') + (marcado ? ' activa' : '');
  const k = arLienzo(64, 64); arPinta(k, (c, w) => it.x(c, w)); b.appendChild(k);
  const s = document.createElement('small'); s.textContent = tr(it.n); b.appendChild(s);
  const r = document.createElement('i'); r.className = 'esc-rar'; r.textContent = tr(RAREZA_AR[it.r]); b.appendChild(r);
  const cuenta = cat === 'muebles' && tuyo ? muebleCuentaTexto(sala, it.id) : '', agotado = cat === 'muebles' && tuyo && muebleQuedan(sala, it.id) <= 0;      // unidades (muebles-unidades.js)
  if (cuenta) { const n = document.createElement('em'); n.textContent = cuenta; b.appendChild(n); }
  if (agotado) b.classList.add('agotada');
  if (!tuyo) { const cd = arLienzo(22, 22, 'ar-candado'); arPinta(cd, (c, w) => ARD.ICONOS.candado(c, w)); b.appendChild(cd); }
  b.addEventListener('pointerdown', e => { if (cat === 'muebles' && tuyo && !agotado) MIESC.arrastra = { it, x: e.clientX, y: e.clientY, ya: false, b, toque: e.pointerType !== 'mouse' }; });
  b.onclick = () => { if (MIESC.arrastrado) { MIESC.arrastrado = false; return; } escTocaCosa(cat, it, tuyo); };
  tira.appendChild(b);
}
function escTocaCosa(cat, it, tuyo) {
  if (!tuyo) { play('tick'); escAviso(tr('Aún no es tuyo') + ' · ' + tr(it.n) + ': ' + arTextoDe(it)); return; }
  if (cat === 'escenarios' && it.id === 'lienzo') { play('select'); obraElige(); return; }      // en blanco, desde una plantilla o seguir con el tuyo (escenario-obra.js)
  if (cat === 'escenarios') { escCambiaBase(it.id); return; }
  if (cat === 'muebles' && muebleQuedan(escenarioSala(), it.id) <= 0) { muebleSinUnidades(it); return; }      // sin unidades: a por más
  escPonDondeMiras(it);
}
// arrastrar una tarjeta de la bandeja: hacia arriba la coge (de lado mueve la tira); al soltarla en el suelo se pone si cabe
function escArrastraMueve(e) {
  const a = MIESC.arrastra; if (!a) { if (MIESC.drag && MIESC.drag.burbuja) { MIESC.ptCli = { x: e.clientX, y: e.clientY }; escArrastra(escAMundo(e)); } return; }
  MIESC.ptCli = { x: e.clientX, y: e.clientY };
  const dx = e.clientX - a.x, dy = e.clientY - a.y;
  const haciaSala = MIESC.vista.lado ? dx < -10 && Math.abs(dx) > Math.abs(dy) : dy < -10 && Math.abs(dy) > Math.abs(dx);      // hacia la sala: arriba, o a la izquierda si la bandeja está al lado
  if (!a.ya && haciaSala) { a.ya = true; MIESC.poner = a.it; MIESC.sel = null; a.b.classList.add('cogida'); play('tick'); }
  if (a.ya) { const p = escAMundo({ clientX: e.clientX, clientY: e.clientY - (a.toque ? 36 : 0) }); MIESC.puntero = p; MIESC.sucio = true; e.preventDefault(); }
}
function escArrastraSuelta(e) {
  const a = MIESC.arrastra; MIESC.arrastra = null;
  if (!a) { if (MIESC.drag && MIESC.drag.burbuja) escSuelta(); return; }
  if (!a.ya) return;
  MIESC.arrastrado = true; setTimeout(() => { MIESC.arrastrado = false; }, 0); a.b.classList.remove('cogida');
  const p = MIESC.puntero, ar = MIESC.area;
  if (p && e.clientY < ar.y1 && e.clientX < ar.x1 && escEnSuelo(p)) escPon(a.it, p); else play('tick');
  MIESC.poner = null; MIESC.puntero = null; escBandeja(); MIESC.sucio = true;
}
// la burbuja del mueble marcado, encima de él (o debajo si no cabe arriba)
function escColocaBurbuja() {
  const m = MIESC.modo === 'decorar' && !MIESC.drag ? MIESC.sel : null, bu = E('esc-burbuja');
  if (!m) { bu.hidden = true; return; }
  const M = MUEBLES_SALA[m.id], T = TIPOS_MUEBLE[M.t], { k, ox, oy } = MIESC.vista;
  if (bu.hidden || bu.dataset.id !== m.id) { E('esc-sel-n').textContent = tr(arItem('muebles', m.id).n); E('b-esc-color').hidden = !(M.vars > 1); bu.dataset.id = m.id; }
  bu.hidden = false;
  const w = bu.offsetWidth, h = bu.offsetHeight, x = ox + m.x * k, arriba = oy + (m.y - (T.tope || T.d + T.h) - 8) * k - h, abajo = oy + (m.y + 10) * k;
  const tope = MIESC.area.y0, fondo = MIESC.area.y1, fuera = x < -20 || x > MIESC.area.x1 + 20 || abajo < tope || arriba > fondo;
  bu.style.visibility = fuera ? 'hidden' : '';      // el mueble se ha quedado fuera de la vista
  bu.style.left = limita(x - w / 2, 6, MIESC.area.x1 - w - 6) + 'px'; bu.style.top = limita(arriba > tope ? arriba : abajo, tope, Math.max(tope, fondo - h - 4)) + 'px';
  bu.classList.toggle('abajo', arriba <= tope);
}
function escAccionSel(que) {
  const sala = escenarioSala(), m = MIESC.sel; if (!m) return;
  if (que === 'voltear') m.f = m.f ? 0 : 1;
  else if (que === 'color') m.v = ((m.v || 0) + 1) % MUEBLES_SALA[m.id].vars;
  else if (que === 'quitar') { escChispas(m, true); sala.muebles.splice(sala.muebles.indexOf(m), 1); MIESC.sel = null; escCambio(); }
  if (que !== 'quitar') MIESC.pops.push({ m, t0: MIESC.t });
  play(que === 'quitar' ? 'tick' : 'pop'); escGuarda(); MIESC.sucio = true; escBandeja();
}
function preparaBandejaEsc() {
  for (const [id, q] of [['b-esc-voltear', 'voltear'], ['b-esc-color', 'color'], ['b-esc-quitar', 'quitar']]) E(id).onclick = () => escAccionSel(q);
  E('b-esc-mover').addEventListener('pointerdown', e => {
    const m = MIESC.sel; if (!m) return; e.preventDefault();
    escEmpiezaArrastre(m, escAMundo(e)); MIESC.drag.burbuja = true; MIESC.drag.movido = true; play('tick'); MIESC.sucio = true;
  });
  E('b-esc-mover').onclick = () => {};
  window.addEventListener('pointermove', escArrastraMueve, { passive: false });
  window.addEventListener('pointerup', escArrastraSuelta); window.addEventListener('pointercancel', e => { if (MIESC.arrastra && !MIESC.arrastra.ya) MIESC.arrastra = null; else escArrastraSuelta(e); });
}
