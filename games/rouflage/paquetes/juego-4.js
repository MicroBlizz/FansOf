// Fans Of · paquete games/rouflage/paquetes/juego-4.js (construir, ADR 276): 27 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-4.js.lineas.json
// Fans of Rouflage (prototipo) · LOS SEÑUELOS: un colado puede pintar en el SUELO, fuera de su cuerpo, con la herramienta «Señuelo» del taller. Cada uno tiene una tinta limitada (100) que gasta
// según lo largo y gordo que pinte, y no llega más lejos de su alcance. Lo pintado es de todos (se ve igual para quien juega y para los becarios) y los becarios de la máquina pueden picar:
// se acercan a mirar un garabato que les parece sospechoso y, si disparan, fallan y pierden una carta (como con un extintor). En el PvP se mandan los trazos (sz) a los demás.
'use strict';

const SEN = { teselas: new Map(), puntos: [], pinta: null, pend: [], tPend: 0, max: 100, alcance: 240 };
const SEN_ESC = 0.5;      // la capa se guarda a la mitad de tamaño
// la capa va en TESELAS (cuadrados de SEN_TES píxeles, cada uno su lienzo, solo donde se ha pintado): con un lienzo del tamaño del mapa, cada trazo
// nuevo obligaba al navegador a copiarlo entero para dibujarlo, y en el móvil se notaba mucho
const SEN_TES = 256, SEN_TES_W = SEN_TES / SEN_ESC;      // (en el mundo, 512 de lado)
function olvidaSenuelos() { limpiaSenuelos(); SEN.teselas.clear(); }   // al cambiar de mapa
function limpiaSenuelos() { SEN.puntos.length = 0; SEN.pend.length = 0; SEN.pinta = null; for (const t of SEN.teselas.values()) t.c.clearRect(0, 0, SEN_TES, SEN_TES); }
function senueloTesela(tx, ty) {
  const k = tx + ',' + ty; let t = SEN.teselas.get(k);
  if (!t) { const [cv, c] = lienzo(SEN_TES, SEN_TES); t = { cv, c, tx, ty }; SEN.teselas.set(k, t); }
  return t;
}

// un trazo entre dos puntos del mundo: se estampa solo donde hay suelo
function senueloTraza(x0, y0, x1, y1, r, col, cab) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(0.6, r * 0.45))), sellos = []; let ult = null;
  for (let k = 0; k <= n; k++) {
    const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (celdaEn(x, y) !== SUELO) continue;
    sellos.push(x, y);
    if (!ult || lejos(ult[0], ult[1], x, y) > 22) { ult = [x, y]; SEN.puntos.push({ x, y, r, bots: new Set() }); }
  }
  if (SEN.puntos.length > 600) SEN.puntos.splice(0, SEN.puntos.length - 600);
  if (!sellos.length) return;
  let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
  for (let i = 0; i < sellos.length; i += 2) { ax = Math.min(ax, sellos[i]); bx = Math.max(bx, sellos[i]); ay = Math.min(ay, sellos[i + 1]); by = Math.max(by, sellos[i + 1]); }
  for (let ty = Math.max(0, Math.floor((ay - r - 1) / SEN_TES_W)); ty <= Math.floor((by + r + 1) / SEN_TES_W); ty++) {
    for (let tx = Math.max(0, Math.floor((ax - r - 1) / SEN_TES_W)); tx <= Math.floor((bx + r + 1) / SEN_TES_W); tx++) {
      const c = senueloTesela(tx, ty).c;
      c.save(); c.setTransform(SEN_ESC, 0, 0, SEN_ESC, -tx * SEN_TES, -ty * SEN_TES); c.fillStyle = col;
      for (let i = 0; i < sellos.length; i += 2) { const x = sellos[i], y = sellos[i + 1]; if (cab === 'cuadrado') c.fillRect(x - r, y - r, r * 2, r * 2); else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
      c.restore();
    }
  }
}
const senueloCoste = (dist, r) => dist * r * 0.05 + 0.12;

// ---------- pintar desde el taller (x, y ya son del mundo) ----------
function senueloAbajo(id, x, y) {
  const yo = J.yo; if (!yo || !senueloDentro(yo, x, y)) { pista(tr('Ahí no llegas: acércate'), 1.6); play('deny'); return; }
  if (yo.tinta <= 0) { pista(tr('Sin tinta'), 1.6); play('deny'); return; }
  SEN.pinta = { id, x, y }; senueloPunto(yo, x, y, x, y);
}
function senueloMueve(x, y) {
  const p = SEN.pinta, yo = J.yo; if (!p || !yo) return;
  if (yo.tinta <= 0 || !senueloDentro(yo, x, y)) return;
  senueloPunto(yo, p.x, p.y, x, y); p.x = x; p.y = y;
}
function senueloArriba() { SEN.pinta = null; senueloFlush(); refrescaTinta(); }
const senueloDentro = (yo, x, y) => lejos(yo.x, yo.y - 20, x, y) <= alcanceSen(yo);      // (con el señuelo pintado de los talentos, más lejos)
function senueloPunto(yo, x0, y0, x1, y1) {
  const coste = senueloCoste(Math.hypot(x1 - x0, y1 - y0), TALLER.radio); if (coste > yo.tinta) { yo.tinta = 0; refrescaTinta(); return; }
  yo.tinta -= coste; senueloTraza(x0, y0, x1, y1, TALLER.radio, TALLER.color, TALLER.cabezal);
  SEN.pend.push([Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), TALLER.radio, TALLER.color, TALLER.cabezal === 'cuadrado' ? 1 : 0]);
  if (Math.random() < 0.05) play('pincel'); refrescaTinta();
}
// los trazos que faltan por contar a los demás (cada medio segundo y al soltar)
function senueloFlush() {
  if (!SEN.pend.length) return;
  const l = SEN.pend.splice(0, 80);
  if (J.pvp && RFP.activo && !RFP.vuelta) rfpManda({ t: 'sz', l });
  if (SEN.pend.length) senueloFlush();
}
function senueloPaso(dt) { SEN.tPend -= dt; if (SEN.tPend <= 0) { SEN.tPend = 0.5; senueloFlush(); } }
// trazos que llegan de otro jugador (se comprueba que sean números, colores y pocos)
function senueloRecibe(l) {
  if (!Array.isArray(l)) return;
  for (const s of l.slice(0, 80)) {
    if (!Array.isArray(s) || s.length < 7 || s.slice(0, 5).some(n => typeof n !== 'number' || !isFinite(n)) || !/^#[0-9a-f]{6}$/i.test(s[5])) continue;
    senueloTraza(s[0], s[1], s[2], s[3], limita(s[4], 0.5, 9), s[5], s[6] ? 'cuadrado' : 'redondo');
  }
}

// ---------- verlos (sobre el suelo, por debajo de los personajes) ----------
// solo las teselas que se ven
function pintaSenuelos(c) {
  if (!SEN.teselas.size || !SEN.puntos.length) return;
  const x0 = -CAM.ox / CAM.esc, y0 = -CAM.oy / CAM.esc, x1 = (cv.width - CAM.ox) / CAM.esc, y1 = (cv.height - CAM.oy) / CAM.esc;
  for (const t of SEN.teselas.values()) {
    const wx = t.tx * SEN_TES_W, wy = t.ty * SEN_TES_W;
    if (wx < x1 && wx + SEN_TES_W > x0 && wy < y1 && wy + SEN_TES_W > y0) c.drawImage(t.cv, wx, wy, SEN_TES_W, SEN_TES_W);
  }
}

// ---------- los becarios de la máquina pican: un garabato a la vista les resulta sospechoso ----------
function senueloGarabato(e) {
  const b = e.bot;
  for (const p of SEN.puntos) {
    if (p.bots.has(e) || lejos(e.x, e.y, p.x, p.y) < 60 || !veCazador(e, p.x, p.y - 4)) continue;
    for (const q of SEN.puntos) if (lejos(p.x, p.y, q.x, q.y) < 70) q.bots.add(e);      // el que ha mirado ese garabato no vuelve a picar con él
    if (Math.random() > 0.65) return null;
    return { senuelo: true, x: p.x, y: p.y, hielo: 1, nombre: tr('un garabato') };
  }
  return null;
}

;
// Fans of Rouflage · ESPECTADOR: un camaleón despedido no se queda mirando su sello: se hace un fantasma (su galleta con cola de fantasma) que se pasea por el mapa (sin chocar con nada) para ver qué pasa,
// (y el cazador sin cartas igual) con las mismas teclas o la misma palanca de siempre. La partida sigue sin él; para irse, el menú de pausa (Salir al menú / Rendirse). El fantasma solo lo ve quien lo lleva.
'use strict';

const FANTASMA = { vel: 250, espera: 1.3 };      // velocidad (puntos por segundo) y segundos que se ve el sello antes de soltarse
// sin juego: camaleón despedido o cazador sin cartas (en los dos casos pasa a mirar)
const sinJuego = e => e.clase === 'cazador' ? e.balas <= 0 : !!e.fuera;
const espectando = () => J.fase === 'caza' && !J.pausa && !!J.yo && sinJuego(J.yo) && (J.yo.clase === 'cazador' || J.yo.tFuera > FANTASMA.espera);

// cada fotograma, desde controlaJugador: lo mueve según las teclas o la palanca
function mueveFantasma(dt) {
  const yo = J.yo;
  if (!J.fantasma) {
    J.fantasma = { x: yo.x, y: yo.y - 20, t: 0, poder: null, enfria: 0, usado: 0 };
    poderElige(J.fantasma);      // le toca un poder de fantasma (fantasma-poder.js), que irá cambiando al usarlo
    avisa(yo.clase === 'cazador' ? (yo.cuerpo && yo.cuerpo.fuera ? tr('Estás fuera: ayuda a los tuyos con tu poder de fantasma') : tr('Sin cartas: ayuda a los tuyos con tu poder de fantasma')) : tr('Estás despedido: ayuda a los tuyos con tu poder de fantasma'), 'aviso'); refrescaHud(true);
    tutoDi(yo.clase === 'cazador' ? 'fantasma-bec' : 'fantasma-col');      // la primera vez, la explicación (tutorial.js)
  }
  const f = J.fantasma, [mx, my] = vectorMueve();
  f.t += dt; f.mueve = Math.hypot(mx, my) > 0.1; if (Math.abs(mx) > 0.15) f.mira = mx > 0 ? 1 : -1;
  f.x = limita(f.x + mx * FANTASMA.vel * dt, 6, ANCHO - 6); f.y = limita(f.y + my * FANTASMA.vel * dt, 6, ALTO - 6);
}
// el fantasma: tu misma galleta (cabeza, brazos, cara y las orejas de tu animal) pero con la parte de abajo en cola de fantasma,
// como Casper: flota, mueve los brazos y la cola se menea (al ir de lado, se queda atrás). Se pinta entero en un lienzo aparte y
// luego se pone medio transparente, para que no se vean las juntas entre las piezas.
const LIENZO_FANTASMA = { cv: null, c: null, esc: 4, w: 84, h: 112 };
// el cuerpo con la cola: tronco de la galleta que se estrecha hacia abajo y acaba en una punta enroscada
function trazaColaFantasma(c, t, mira, mueve) {
  const meneo = Math.sin(t * 3.2) * 2.6, atras = (mueve ? -mira * 5 : 0) + meneo;
  c.moveTo(-9, -32); c.bezierCurveTo(-3, -34, 3, -34, 9, -32);
  c.bezierCurveTo(13.5, -24, 14, -14, 11, -7);
  c.bezierCurveTo(8, -1, 6 + atras * 0.5, 3, 2 + atras, 6);
  c.bezierCurveTo(-1 + atras * 1.3, 9, -6 + atras * 1.4, 7, -4 + atras * 1.2, 3);   // la punta, enroscada
  c.bezierCurveTo(-3 + atras * 0.8, 1, -9 + atras * 0.4, 2, -11, -6);
  c.bezierCurveTo(-14, -14, -13.5, -24, -9, -32); c.closePath();
}
function pintaFantasma(c, t) {
  const f = J.fantasma; if (!f || !espectando()) return;
  pintaFantasmaEn(c, t, f, J.yo, 0.8, tr('TÚ'), '#ffcb3d');
}
// un fantasma cualquiera (el tuyo, el de otro jugador o el del susto): `yo` es de quién es (su animal y su ropa), `alfa` lo transparente que
// se ve y, si hay `nombre`, el rótulo de encima
function pintaFantasmaEn(c, t, f, yo, alfa, nombre, color) {
  if (yo.ropa && yo.ropa.fantasma && yo.ropa.fantasma !== 'galleta') return pintaFantasmaArmario(c, t, f, yo.ropa.fantasma, alfa, nombre, color);
  const L = LIENZO_FANTASMA, mira = f.mira || 1, bote = Math.sin(t * 3.4) * 3;
  if (!L.cv) [L.cv, L.c] = lienzo(L.w * L.esc, L.h * L.esc);
  const g = L.c;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.cv.width, L.cv.height);
  g.setTransform(L.esc, 0, 0, L.esc, (L.w / 2) * L.esc, (L.h - 26) * L.esc);   // los «pies» (la punta de la cola) cerca de abajo
  g.rotate(Math.sin(t * 1.7) * 0.06 + (f.mueve ? mira * 0.1 : 0));            // se balancea al flotar y se inclina al avanzar
  // los brazos: abiertos hacia arriba, «¡buuu!», moviéndose un poco
  const brazos = [['brazoI', 0.55 + Math.sin(t * 4) * 0.18], ['brazoD', -0.25 + Math.sin(t * 4 + 1.6) * 0.18]];
  const traza = gg => { gg.beginPath(); for (const [k, giro] of brazos) capsula(gg, PIEZAS[k], giro); trazaColaFantasma(gg, t, mira, f.mueve); trazaCabeza(gg); };
  // primero el contorno grueso de todo y luego el relleno encima: así queda una sola silueta
  traza(g); g.lineWidth = 6; g.strokeStyle = OL; g.lineJoin = 'round'; g.stroke();
  traza(g); g.fillStyle = '#f4f1fa'; g.fill();
  // un poco de sombra en el lado contrario a la cara
  g.save(); traza(g); g.clip(); g.globalAlpha = 0.12; g.fillStyle = OL; g.beginPath(); g.rect(-30, -60, 60, 80); g.ellipse(4 * mira, -30, 15, 26, 0, 0, TAU); g.fill('evenodd'); g.restore();
  // la cara (mirando hacia donde va) y los adornos de tu animal
  g.save(); g.scale(mira, 1);
  const cx = CABEZA.x + 2, cy = CABEZA.y, parp = (t * 0.9) % 3.4 < 0.12;
  for (const s of [-1, 1]) {
    if (parp) raya(g, [cx + s * 4.4 - 1.8, cy - 0.5, cx + s * 4.4 + 1.8, cy - 0.5], OL, 1.6);
    else { g.beginPath(); g.ellipse(cx + s * 4.4, cy - 0.5, 1.9, 2.5, 0, 0, TAU); g.fillStyle = OL; g.fill(); punto(g, cx + s * 4.4 + 0.7, cy - 1.5, 0.7, '#ffffff'); }
    g.beginPath(); g.ellipse(cx + s * 7.2, cy + 3.4, 2, 1.2, 0, 0, TAU); g.fillStyle = 'rgba(255,120,150,0.45)'; g.fill();
  }
  g.beginPath(); g.ellipse(cx, cy + 4.4, 1.6, 2 + Math.sin(t * 2.5) * 0.4, 0, 0, TAU); g.fillStyle = OL; g.fill();   // la boca en «o»: ¡buuu!
  const ad = ADORNOS[yo.tipo];
  if (ad) { if (yo.clase === 'cazador') ad.delante(g, yo); else { g.save(); g.translate(0, CABEZA.y); g.scale(0.8, 0.8); g.translate(0, 33); ad.delante(g, yo); g.restore(); } }
  g.restore();
  // al mundo, medio transparente y flotando
  const x = f.x, y = f.y + 30 + bote;
  c.save(); c.globalAlpha = alfa;
  c.drawImage(L.cv, x - L.w / 2, y - (L.h - 26), L.w, L.h);
  c.restore();
  if (nombre) rotulo(c, nombre, x, y - 78, 10, color, OL, LETRA_UI);
}
// el fantasma que elegiste en el armario (sábana, globo, nube…), flotando y medio transparente como el de siempre
function pintaFantasmaArmario(c, t, f, tipo, alfa = 0.85, nombre = tr('TÚ'), color = '#ffcb3d') {
  const x = f.x, y = f.y + 30 + Math.sin(t * 3.4) * 3, mira = f.mira || 1;
  // vivo y al tamaño del de galleta (fantasmas-vivos.js); se inclina al avanzar y mira hacia donde va
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(Math.sin(t * 1.7) * 0.05 + (f.mueve ? mira * 0.1 : 0)); c.scale(mira * 1.1, 1.1);
  fantasmaVivo(c, tipo, t, { mueve: !!f.mueve }); c.restore();
  if (nombre) rotulo(c, nombre, x, y - 78, 10, color, OL, LETRA_UI);
}

// ---------- LOS DEMÁS FANTASMAS (PvP) ----------
// Cada fantasma manda dónde está (fg) cinco veces por segundo y los que también son fantasmas lo ven, medio transparente y con su nombre:
// así se hacen compañía, van juntos y se organizan los sustos. Los vivos no los ven (salvo el instante del susto, abajo).
const FANTASMAS_RED = {}, FG = { cada: 0.2, t: 0 };
function fantasmaRecibido(sl, m) {
  if (J.fase !== 'caza' || !sl.ente) return;
  const g = FANTASMAS_RED[m.de] || (FANTASMAS_RED[m.de] = { x: m.x, y: m.y });
  g.ax = m.x; g.ay = m.y; g.mira = m.m === -1 ? -1 : 1; g.mueve = !!m.v; g.visto = RELOJ; g.ente = sl.ente;
}
// cada fotograma: manda el tuyo, acerca suave los de los demás a donde dicen y olvida los que callan; y los sustos se apagan
function fantasmasAvanza(dt) {
  for (let i = SUSTOS.length - 1; i >= 0; i--) if ((SUSTOS[i].t += dt) > SUSTOS[i].dura) SUSTOS.splice(i, 1);
  if (!J.pvp || J.fase !== 'caza') { for (const k in FANTASMAS_RED) delete FANTASMAS_RED[k]; return; }
  for (const k in FANTASMAS_RED) {
    const g = FANTASMAS_RED[k]; if (RELOJ - g.visto > 3) { delete FANTASMAS_RED[k]; continue; }
    g.x += (g.ax - g.x) * Math.min(1, dt * 10); g.y += (g.ay - g.y) * Math.min(1, dt * 10);
  }
  const f = J.fantasma; if (!f || !espectando() || (FG.t -= dt) > 0) return;
  FG.t = FG.cada; rfpManda({ t: 'fg', x: Math.round(f.x), y: Math.round(f.y), m: f.mira === -1 ? -1 : 1, v: f.mueve ? 1 : 0 });
}
// los demás fantasmas se pintan encima de la oscuridad (dibujo.js, tras pintaLuces): los del mismo bando se tienen que ver siempre
function pintaOtrosFantasmas(c, t) { if (!J.fantasma || !espectando()) return; for (const k in FANTASMAS_RED) { const g = FANTASMAS_RED[k]; pintaFantasmaEn(c, t + +k, g, g.ente, 0.6, g.ente.nombre, '#fff6ea'); } }

// ---------- EL SUSTO ----------
// Cuando un fantasma usa un poder de tocar (Apagón, Mano fría), todos lo ven un instante junto al becario: «¡BUUU!». Da risa y se sabe de
// dónde viene la broma. El silbido falso no: si se viera al fantasma, se sabría que el silbido es falso.
const SUSTOS = [];
function fantasmaSusto(x, y, quien) { if (quien) SUSTOS.push({ x, y, quien, t: 0, dura: 1.4 }); }
function pintaSustos(c, t) {
  for (const s of SUSTOS) {
    const a = s.t < 0.15 ? s.t / 0.15 : 1 - Math.max(0, s.t - 0.9) / (s.dura - 0.9);
    pintaFantasmaEn(c, t, { x: s.x, y: s.y - s.t * 10, mira: 1, mueve: false }, s.quien, 0.75 * a, null);
    c.save(); c.globalAlpha = a; rotulo(c, tr('¡BUUU!'), s.x, s.y - 58 - s.t * 10, 16, '#cfe9ff', OL, LETRA_UI); c.restore();
  }
}

;
// Fans of Rouflage · LOS PODERES DEL FANTASMA: quien se queda sin jugar (colado despedido o becario sin cartas) no solo mira: lleva UN poder para
// echar una mano a los suyos y, cada vez que lo usa, cambia a otro al azar (nunca repite el que acaba de usar; el botón ya enseña el siguiente).
// Entre usos hay espera (PODER.cada; AVISAR, la suya corta). Los de colado molestan a los becarios o ayudan a otro colado; los de becario
// ayudan a encontrar colados. Lo que dejan en el mapa (vaho, charco, foco) y sus dibujos están en fantasma-efectos.js; los iconos, en fantasma-iconos.js.
// Se dispara con el botón PODER (o Espacio / Q). En el PvP se avisa a todos con `fp` (AVISAR, con `bz`, baliza.js) y cada navegador se lo aplica
// a lo SUYO: a su propio personaje o, el anfitrión, a los de la máquina. Quien cambia una piel (retoque, soplo) la vuelve a mandar.
'use strict';

// papel: de quién es el fantasma. alcance: a qué distancia tiene que estar el objetivo (0: se usa donde estás). a: a quién (becario o colado)
const PODERES = {
  apagon: { papel: 'colado', nombre: 'APAGÓN', n: 'Apagón', alcance: 150, a: 'becario', dura: 1, d: 'Apagas la linterna de un becario 1 s.', pista: 'Apagón: acércate a un becario y apágale la linterna 1 segundo' },
  silbido: { papel: 'colado', nombre: 'SILBIDO', n: 'Silbido falso', alcance: 0, d: 'Los becarios van a mirar donde estás.', pista: 'Silbido falso: silba desde donde estés y los becarios irán a mirar ahí' },
  mano: { papel: 'colado', nombre: 'MANO FRÍA', n: 'Mano fría', alcance: 110, a: 'becario', dura: 2, d: 'Le tiembla la linterna a un becario 2 s.', pista: 'Mano fría: toca a un becario y le temblará la linterna 2 segundos' },
  retoque: { papel: 'colado', nombre: 'RETOQUE', n: 'Retoque', alcance: 130, a: 'colado', d: 'Mejoras el camuflaje de un colado cercano.', pista: 'Retoque: acércate a un colado escondido y mejora su camuflaje' },
  vaho: { papel: 'colado', nombre: 'VAHO', n: 'Vaho', alcance: 0, dura: 3, d: 'Una nube fría tapa las linternas 3 s.', pista: 'Vaho: echas una nube fría donde estás que tapa las linternas 3 segundos' },
  charco: { papel: 'colado', nombre: 'CHARCO', n: 'Charco', alcance: 0, d: 'El becario que lo pisa va más lento.', pista: 'Charco: dejas un charco de pintura y el becario que lo pise irá más lento' },
  susto: { papel: 'colado', nombre: 'SUSTO', n: 'Susto', alcance: 120, a: 'becario', dura: 1.6, d: 'Un becario se da la vuelta de golpe.', pista: 'Susto: sopla en la nuca a un becario y se dará la vuelta de golpe' },
  portazo: { papel: 'colado', nombre: 'PORTAZO', n: 'Portazo', alcance: 0, d: 'Cierras de golpe la puerta más cercana 4 s.', pista: 'Portazo: cierras de golpe la puerta más cercana unos segundos y los becarios irán a mirar' },
  avisar: { papel: 'becario', nombre: 'AVISAR', n: 'Avisar', alcance: 0, cada: 6, d: 'Dejas una marca: «aquí hay un colado».', pista: 'Avisar: deja una marca para tus compañeros donde creas que hay un colado' },
  soplo: { papel: 'becario', nombre: 'SOPLO', n: 'Soplo', alcance: 130, a: 'colado', d: 'Le quitas un poco de pintura a un colado.', pista: 'Soplo: acércate a un colado y sóplale: se le irá un poco la pintura' },
  foco: { papel: 'becario', nombre: 'FOCO', n: 'Foco', alcance: 0, dura: 2.5, d: 'Alumbras una zona 2 s para todos los becarios.', pista: 'Foco: alumbras la zona donde estás para todos los becarios' },
};
const PODER = { cada: 15, primero: { colado: 4, becario: 1 } };      // la espera entre usos, y la del principio (al hacerse fantasma)
const poderesDe = papel => Object.keys(PODERES).filter(k => PODERES[k].papel === papel && !(k === 'apagon' && extraOn('apagon')));      // en el Apagón total no hay linternas que apagar
const papelFantasma = () => (J.yo && J.yo.clase === 'cazador' ? 'becario' : 'colado');
// uno al azar de ese papel que no sea `menos`
const poderAzar = (papel, menos) => { const op = poderesDe(papel).filter(k => k !== menos); return op.length ? pick(op) : menos; };

// al hacerse fantasma: le toca uno, y ya se sabe cuál viene después
function poderElige(f) {
  const papel = papelFantasma();
  f.poder = poderAzar(papel, null); f.sig = poderAzar(papel, f.poder); f.enfria = f.espera = PODER.primero[papel];
}
const poderDe = () => (J.fantasma && J.yo && J.fantasma.poder) ? PODERES[J.fantasma.poder] : null;
// el más cercano al fantasma del bando que toca, si está al alcance del poder
function poderObjetivo(p) {
  const f = J.fantasma; let mejor = null, md = p.alcance;
  if (p.a === 'becario') { for (const h of J.cazadores) { if (h.fuera || h.balas <= 0) continue; const d = lejos(f.x, f.y, h.x, h.y - 20); if (d < md) { md = d; mejor = h; } } }
  else for (const k of J.camaleones) {
    if (k.fuera || k === J.yo || k.invis > 0) continue;
    if (p === PODERES.retoque && !(k.congelado && k.pintado)) continue;      // retocar solo a quien está escondido y pintado
    const d = lejos(f.x, f.y, k.x, k.y - 20); if (d < md) { md = d; mejor = k; }
  }
  return mejor;
}

function accionPoder() {
  const p = poderDe(), f = J.fantasma; if (!p || !espectando()) return;
  if (f.enfria > 0) { play('deny'); pista(tr('Poder recargándose: {n} s', { n: Math.ceil(f.enfria) }), 1.5); return; }
  const k = f.poder, h = p.alcance ? poderObjetivo(p) : k === 'portazo' ? fpPuertaCerca(f.x, f.y) : null;      // el portazo cierra el paso más cercano, si hay
  if (p.alcance && !h) { play('deny'); pista(tr(p.a === 'colado' ? (k === 'retoque' ? 'Acércate más a un colado escondido' : 'Acércate más a un colado') : 'Acércate más a un becario'), 1.5); return; }
  f.enfria = f.espera = p.cada || PODER.cada; f.usado = (f.usado || 0) + 1;
  f.poder = f.sig || poderAzar(p.papel, k); f.sig = poderAzar(p.papel, f.poder);      // cambia: el siguiente nunca es el que acabas de usar
  misionEvento('poder');      // misiones y logros (misiones.js)
  if (k === 'avisar') { balizaPon(f.x, f.y, J.yo.nombre, true); if (J.pvp) rfpManda({ t: 'bz', x: Math.round(f.x), y: Math.round(f.y) }); }
  else {
    poderAplica(k, h, f.x, f.y, true, J.yo);
    if (J.pvp) rfpManda(Object.assign({ t: 'fp', p: k, s: h && h.slot != null ? h.slot : -1, x: Math.round(f.x), y: Math.round(f.y) }, k === 'portazo' && h ? { pu: [h.x, h.y, h.w, h.h, h.hor ? 1 : 0] } : {}));
  }
  refrescaPoder();
}
// ¿lleva este navegador a ese personaje? (el suyo, o los de la máquina si juega solo o es el anfitrión)
const poderMio = e => !!e && (e.jugador || (e.bot && (!J.pvp || RFP.soyHost)));
// el efecto en sí (aquí y en los demás navegadores): `mio` si lo ha lanzado este fantasma; `quien`, de quién es el fantasma (para el susto)
function poderAplica(k, h, x, y, mio, quien) {      // (en el PORTAZO, `h` es la puerta que se cierra: { x, y, w, h, hor })
  if (k === 'silbido') {
    ondaSilbido(x, y, null);
    const antes = REGLAS.oido; if (extraOn('apagon')) REGLAS.oido = antes * 2;      // Apagón total: el silbido falso se oye el doble
    if (!J.pvp || RFP.soyHost) for (const b of J.cazadores) if (b.bot && !b.fuera) oyeSilbido(b, x, y);
    REGLAS.oido = antes;
    if (mio) { fxTexto(x, y - 60, tr('¡Fiuuu!'), '#fff6ea'); play('silbido'); }
    return;
  }
  if (k === 'vaho' || k === 'charco' || k === 'foco' || k === 'portazo') { fpZonaPon(k, x, y, h); return; }      // lo que se queda en el mapa (fantasma-efectos.js); en el portazo, `h` es la puerta
  if (!h) return;
  if (k === 'retoque' || k === 'soplo') { fpPiel(k, h, x, y, mio, quien); return; }
  if (k === 'apagon') { h.apagada = Math.max(h.apagada, PODERES.apagon.dura); play('apagon'); if (h.jugador) avisa(tr('¡Un fantasma te ha apagado la linterna!'), 'malo'); }
  else if (k === 'mano') { h.manoFria = Math.max(h.manoFria, PODERES.mano.dura); play('manoFria'); if (h.jugador) avisa(tr('¡Una mano fría! Te tiembla la linterna'), 'malo'); }
  else if (k === 'susto') { h.vuelta = PODERES.susto.dura; play('fpSusto'); if (h.jugador) avisa(tr('¡BUUU! Del susto te das la vuelta'), 'malo'); }
  fxSalpica(h.x, h.y - 30, '#cfe9ff', 8); fxTexto(h.x, h.y - 70, tr(k === 'susto' ? '¡Ay!' : '¡Brrr!'), '#cfe9ff');
  if (!mio) fantasmaSusto(x, y, quien);      // los demás lo ven un instante (espectador.js); el que lo lanza ya se ve
}
// PvP: un fantasma ha usado su poder. Cada navegador se lo aplica a lo suyo; a lo de los demás, solo lo que se ve
function rfpPoderRecibido(m) {
  if (J.fase !== 'caza' || !(m.p in PODERES)) return;
  const sl = RFP.slots[m.s], h = sl && sl.ente, de = RFP.slots[m.de], quien = de && de.ente, p = PODERES[m.p];
  if (!p.alcance) { const pu = m.p === 'portazo' && Array.isArray(m.pu) && m.pu.length === 5 ? { x: +m.pu[0], y: +m.pu[1], w: Math.min(+m.pu[2], 6 * CEL), h: Math.min(+m.pu[3], 6 * CEL), hor: !!m.pu[4] } : null; poderAplica(m.p, pu, m.x, m.y, false, quien); return; }
  if (!h || h.clase !== (p.a === 'colado' ? 'camaleon' : 'cazador')) return;
  if (!(poderMio(h) || h.remoto)) { fantasmaSusto(m.x, m.y, quien); return; }      // no es mío ni de la máquina: solo el susto
  poderAplica(m.p, h, m.x, m.y, false, quien);
}
// hacia dónde apunta de verdad la linterna de un becario: con la mano fría, tiembla; con el susto, mira para atrás
const dirLuz = e => (e.vuelta > 0 ? Math.PI : 0) + (e.manoFria > 0 ? e.dir + Math.sin(J.t * 41) * 0.38 + Math.sin(J.t * 23) * 0.2 : e.dir);

// cada fotograma: la espera del poder
function poderAvanza(dt) { const f = J.fantasma; if (f) f.enfria = Math.max(0, (f.enfria || 0) - dt); }
// el botón: el dibujo del poder que llevas, su nombre, la espera y, debajo, el que viene
function refrescaPoder() {
  const b = E('b-poder'), p = poderDe(), ver = !!p && espectando();
  if (b.hidden === ver) b.hidden = !ver;
  if (!ver) return;
  const f = J.fantasma, carga = f.enfria > 0;
  if (!b.querySelector('canvas')) {
    const i = b.querySelector('i'); if (i) i.remove();
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; b.prepend(cv);
    const s = document.createElement('span'); s.className = 'fp-sig'; b.appendChild(s);
  }
  if (b.dataset.poder !== f.poder) {
    b.dataset.poder = f.poder; b.dataset.papel = p.papel;
    const c = b.querySelector('canvas').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 96, 96); pintaPoderIcono(c, 96, f.poder);
    b.querySelector('b').textContent = tr(p.nombre);
  }
  b.classList.toggle('cargando', carga);
  b.style.setProperty('--carga', carga ? Math.round(360 * f.enfria / (f.espera || PODER.cada)) + 'deg' : '0deg');
  b.querySelector('small').textContent = carga ? Math.ceil(f.enfria) + ' s' : tr('¡Listo!');
  const sig = f.sig && PODERES[f.sig] ? tr('Siguiente: {p}', { p: tr(PODERES[f.sig].nombre) }) : '';
  const s = b.querySelector('.fp-sig'); if (s.textContent !== sig) s.textContent = sig;
}

;
// Fans of Rouflage · LO QUE DEJAN LOS PODERES DEL FANTASMA (fantasma-poder.js) y lo que hacen a la piel de un colado:
//  · VAHO: una nube fría donde está el fantasma; quien esté dentro se queda sin linterna y lo de dentro no se ve (veCazador, bot-cazador.js).
//  · CHARCO: un charco de pintura en el suelo; el becario que lo pisa va más lento un rato (entes.js multiplica por FPZ.charcoVel).
//  · FOCO: un foco redondo que alumbra la zona para todos (se suma a los focos del mapa: eventoFocos, eventos.js).
//  · PORTAZO: un «¡PAM!» que se oye lejos (los becarios bot van a mirar) y CIERRA DE VERDAD el paso más cercano (un hueco en un muro, de 2 a 6
//    casillas) unos segundos: nadie pasa, la linterna no lo cruza y los bots buscan otro camino. Se abre sola. La calcula quien la lanza y la manda.
//  · RETOQUE y SOPLO: un brochazo que copia el fondo en la piel de un colado (mejor camuflaje) o un soplido que le desgasta la pintura.
// En el PvP todos los navegadores ponen la zona; el efecto en cada personaje lo aplica quien lo lleva (poderMio) y la piel se vuelve a mandar.
'use strict';

const FPZ = { portazo: { oido: 1.8, dura: 4, busca: 220, abre: 0.5 }, vaho: { r: 95 }, charco: { r: 34, dura: 12, lento: 2.5 }, charcoVel: 0.5, foco: { r: 140 }, retoque: 0.25, soplo: { manchas: 3, radio: 6, fuerza: 70 }, lista: [] };
const FPZ_COL = ['#39d5e8', '#ff7a1a', '#7ee04a', '#ff5fa8'];      // los charcos, de un color que sale del sitio (igual en todos los navegadores)

function fpZonasLimpia() { FPZ.lista.length = 0; }
// pone lo que se queda en el mapa (aquí y en los demás navegadores)
function fpZonaPon(k, x, y, puerta) {
  if (k === 'portazo') {
    if (puerta && puerta.w > 0 && puerta.h > 0) FPZ.lista.push({ k, x, y, t: 0, dura: FPZ.portazo.dura, p: puerta });
    fxTexto(x, y - 40, tr('¡PAM!'), '#ffcb3d', 24); suenaEn('fpPortazo', x, y, 1.3);
    for (let i = 0; i < 8; i++) fxGota(x + rand(-20, 20), y - rand(0, 30), '#c9b48a', rand(-90, 90), rand(-120, -30));
    if (!J.pvp || RFP.soyHost) {      // los bots del navegador que los lleva van corriendo a mirar, desde más lejos que a un silbido
      const antes = REGLAS.oido; REGLAS.oido = antes * FPZ.portazo.oido;
      for (const b of J.cazadores) if (b.bot && !b.fuera) { oyeSilbido(b, x, y); if (b.bot.estado === 'investiga' && b.marca === '?') b.marca = '!'; }
      REGLAS.oido = antes;
    }
    return;
  }
  const dura = k === 'charco' ? FPZ.charco.dura : PODERES[k].dura;
  FPZ.lista.push({ k, x, y, t: 0, dura, col: FPZ_COL[(Math.round(x) + Math.round(y)) % FPZ_COL.length] });
  if (k === 'vaho') { play('fpVaho'); fxTexto(x, y - 50, tr('¡Fffff!'), '#e6f2ff'); }
  else if (k === 'charco') { suenaEn('fpCharco', x, y); fxSalpica(x, y, FPZ_COL[(Math.round(x) + Math.round(y)) % FPZ_COL.length], 10); }
  else if (k === 'foco') { suenaEn('fpFoco', x, y); }
}
// EL PORTAZO: el hueco de muro más cercano a (x, y) que se puede cerrar: una fila (o columna) de 2 a 6 casillas de suelo con muro a los dos
// lados y paso libre por delante y por detrás. Sin nadie dentro (ni muebles). Devuelve { x, y, w, h, hor } en el mundo, o null si no hay ninguno cerca
const fpSuelo = (i, j) => i >= 0 && j >= 0 && i < MW && j < MH && GRID[j * MW + i] === SUELO;
function fpPuertaCerca(x, y) {
  const R = Math.ceil(FPZ.portazo.busca / CEL), ci = Math.floor(x / CEL), cj = Math.floor(y / CEL), cand = [];
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
    if (!fpSuelo(i, j)) continue;
    const h = fpHuecoHorizontal(i, j), v = fpHuecoVertical(i, j);
    if (h) cand.push(h);
    if (v) cand.push(v);
  }
  cand.sort((a, b) => lejos(x, y, a.x + a.w / 2, a.y + a.h / 2) - lejos(x, y, b.x + b.w / 2, b.y + b.h / 2));
  return cand.find(q => lejos(x, y, q.x + q.w / 2, q.y + q.h / 2) <= FPZ.portazo.busca && fpPortazoLibre(q)) || null;
}
// hueco en un muro horizontal (se cruza de arriba abajo): el tramo de suelo de la fila j, cerrado por muro a izquierda y derecha
function fpHuecoHorizontal(i, j) {
  const S = fpSuelo; if (S(i - 1, j)) return null;
  let i1 = i; while (i1 - i < 7 && S(i1 + 1, j)) i1++;
  const w = i1 - i + 1;
  if (w >= 2 && w <= 6 && !S(i1 + 1, j) && S(i, j - 1) && S(i, j + 1) && S(i1, j - 1) && S(i1, j + 1) && !S(i - 1, j + 1) && !S(i1 + 1, j + 1)) return { x: i * CEL, y: j * CEL, w: w * CEL, h: CEL, hor: true };
  return null;
}
// hueco en un muro vertical (se cruza de lado a lado)
function fpHuecoVertical(i, j) {
  const S = fpSuelo; if (S(i, j - 1)) return null;
  let j1 = j; while (j1 - j < 7 && S(i, j1 + 1)) j1++;
  const h = j1 - j + 1;
  if (h >= 2 && h <= 6 && !S(i, j1 + 1) && S(i - 1, j) && S(i + 1, j) && S(i - 1, j1) && S(i + 1, j1) && !S(i + 1, j - 1) && !S(i + 1, j1 + 1)) return { x: i * CEL, y: j * CEL, w: CEL, h: h * CEL, hor: false };
  return null;
}
// ¿está libre el hueco? Ni la puerta del mapa cerrada, ni gente, ni muebles, ni otro portazo
function fpPortazoLibre(q) {
  return !(PUERTA.cerrada && q.x < PUERTA.x + PUERTA.w && q.x + q.w > PUERTA.x && q.y < PUERTA.y + PUERTA.h && q.y + q.h > PUERTA.y)
    && !J.entes.some(e => !e.fuera && e.x + MEDIO_PIE > q.x - 4 && e.x - MEDIO_PIE < q.x + q.w + 4 && e.y > q.y - 4 && e.y - FONDO_PIE < q.y + q.h + 4)
    && !MUEBLES.some(m => m.pisa && q.x < m.pisa.x1 && q.x + q.w > m.pisa.x0 && q.y < m.pisa.y1 && q.y + q.h > m.pisa.y0)
    && !FPZ.lista.some(z => z.k === 'portazo' && z.p.x === q.x && z.p.y === q.y);
}
// ¿hay una puerta cerrada de un portazo en esa caja (mapa.js: chocaCaja) o en esa casilla (celdaLibre, rayoMapa)?
const portazoCaja = (x0, y0, x1, y1) => FPZ.lista.length > 0 && FPZ.lista.some(z => z.k === 'portazo' && x0 < z.p.x + z.p.w && x1 > z.p.x && y0 < z.p.y + z.p.h && y1 > z.p.y);
const portazoCelda = (i, j) => FPZ.lista.length > 0 && portazoCaja(i * CEL + CEL / 2 - 0.5, j * CEL + CEL / 2 - 0.5, i * CEL + CEL / 2 + 0.5, j * CEL + CEL / 2 + 0.5);
// la puerta en sí, ordenada con los demás (dibujo.js): una hoja de madera con su marco que se cierra de golpe y, al final, se abre sola
function pintaPortazo(c, t, z) {
  const q = z.p, cierra = Math.min(1, z.t / 0.12), abre = Math.max(0, (z.t - (z.dura - FPZ.portazo.abre)) / FPZ.portazo.abre), k = cierra * (1 - abre);
  if (k <= 0.01) return;
  const tiembla = z.t < 0.3 ? Math.sin(z.t * 70) * 2 * (1 - z.t / 0.3) : 0;
  c.save();
  if (q.hor) {      // de frente: la hoja levantada delante del hueco del muro
    const alto = ALTO_CARA * CEL, x = q.x + tiembla, w = q.w * k, y = q.y + q.h - alto;
    forma(c, caja(x, y, w, alto, 2), '#b9783f', 3);
    if (w > 14) {
      forma(c, caja(x + 5, y + 6, w - 10, alto / 2 - 9, 2), '#a5672f', 2); forma(c, caja(x + 5, y + alto / 2 + 3, w - 10, alto / 2 - 9, 2), '#a5672f', 2);
      forma(c, ovalo(x + w - 9, y + alto / 2, 2.6, 2.6), '#ffcb3d', 1.5);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 7, y + 8, 3, alto - 16);
    }
  } else {      // de lado: la hoja vista desde arriba, de punta a punta del hueco, con el canto que asoma
    const h = q.h * k, x = q.x + q.w / 2 - 5 + tiembla, y = q.y;
    forma(c, caja(x, y - 18, 10, h + 18, 2), '#a5672f', 3);
    forma(c, caja(x, y - 18, 10, 10, 2), '#c98a4a', 2);
    if (h > 14) forma(c, ovalo(x + 10, y + h / 2, 2.6, 2.6), '#ffcb3d', 1.5);
  }
  c.restore();
}

// los focos de los fantasmas, para la oscuridad y para la vista de los bots (eventoFocos los suma a los del mapa)
const fpFocos = () => FPZ.lista.filter(z => z.k === 'foco').map(z => ({ x: z.x, y: z.y, dir: 0, ang: Math.PI, largo: FPZ.foco.r * Math.min(1, z.t / 0.15, (z.dura - z.t) / 0.3 + 0.3) }));
// ¿tapa el vaho el punto (x, y)?
const vahoTapa = (x, y) => FPZ.lista.some(z => z.k === 'vaho' && lejos(z.x, z.y, x, y) < FPZ.vaho.r);

// cada fotograma: pasa el tiempo de cada cosa y se aplica a los becarios de este navegador
function fpZonasAvanza(dt) {
  if (J.fase !== 'caza') { if (FPZ.lista.length) fpZonasLimpia(); return; }
  for (let i = FPZ.lista.length - 1; i >= 0; i--) if ((FPZ.lista[i].t += dt) > FPZ.lista[i].dura) FPZ.lista.splice(i, 1);
  if (!FPZ.lista.length) return;
  for (const h of J.cazadores) {
    if (h.fuera || !poderMio(h)) continue;
    for (const z of FPZ.lista) {
      if (z.k === 'vaho' && lejos(z.x, z.y, h.x, h.y - 10) < FPZ.vaho.r) h.apagada = Math.max(h.apagada, 0.15);
      else if (z.k === 'charco' && lejos(z.x, z.y, h.x, h.y) < FPZ.charco.r) {
        if (!(h.lento > 0)) { fxSalpica(h.x, h.y, z.col, 6); if (h.jugador) { avisa(tr('¡Has pisado un charco de pintura! Vas más lento'), 'malo'); play('fpCharco'); } }
        h.lento = FPZ.charco.lento;
      }
    }
  }
}
// el retoque y el soplo: lo aplica quien lleva a ese colado, que mide su camuflaje y vuelve a mandar su piel
function fpPiel(k, h, x, y, mio, quien) {
  if (k === 'retoque') { fxSalpica(h.x, h.y - 26, '#b6f58a', 10); fxTexto(h.x, h.y - 70, tr('¡Retocado!'), '#b6f58a'); play('fpRetoque'); }
  else { fxSalpica(h.x, h.y - 26, '#e6f2ff', 8); fxTexto(h.x, h.y - 70, tr('¡Fuuu!'), '#e6f2ff'); play('fpSoplo'); }
  if (!mio) fantasmaSusto(x, y, quien);
  if (!poderMio(h)) return;
  if (k === 'retoque') afinaBot(h, FPZ.retoque);
  else { desgasta(h, () => Math.random(), FPZ.soplo.manchas, FPZ.soplo.radio, FPZ.soplo.fuerza); mideCamuflaje(h); }
  if (h.jugador) { avisa(tr(k === 'retoque' ? '¡Un fantasma amigo te ha retocado la pintura!' : '¡Un fantasma te ha soplado y se te va la pintura!'), k === 'retoque' ? 'aviso' : 'malo'); refrescaHud(); }
  if (J.pvp && RFP.activo) rfpMandaPiel(h);
}

// ---------- los dibujos ----------
// el charco, en el suelo (antes que los personajes): una mancha de pintura con su borde y su brillo, que se seca al final
function fpPintaSuelo(c, t) {
  for (const z of FPZ.lista) {
    if (z.k !== 'charco') continue;
    const a = Math.min(1, z.t / 0.2, (z.dura - z.t) / 1.5), r = FPZ.charco.r * (0.6 + 0.4 * Math.min(1, z.t / 0.25));
    c.save(); c.globalAlpha = a; c.translate(z.x, z.y);
    const traza = () => { c.beginPath(); for (let i = 0; i <= 14; i++) { const an = i / 14 * TAU, rr = r * (1 + 0.14 * Math.sin(an * 3 + z.x) + 0.08 * Math.sin(an * 5 + z.y)); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr * 0.55); } c.closePath(); };
    traza(); c.fillStyle = z.col; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.ellipse(-r * 0.3, -r * 0.14, r * 0.28, r * 0.08, -0.2, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
    c.restore();
  }
}
// la nube del vaho, por encima de los personajes y por debajo de la oscuridad: bolas de nube con su contorno grueso, que se hinchan y se van
function fpPintaNubes(c, t) {
  for (const z of FPZ.lista) {
    if (z.k !== 'vaho') continue;
    const a = Math.min(1, z.t / 0.25, (z.dura - z.t) / 0.5), R = FPZ.vaho.r * (0.7 + 0.3 * Math.min(1, z.t / 0.4));
    c.save(); c.globalAlpha = 0.92 * a; c.translate(z.x, z.y - 14);
    const bolas = [[0, 0, 0.55], [-0.5, 0.08, 0.42], [0.5, 0.06, 0.44], [-0.24, -0.3, 0.4], [0.28, -0.28, 0.38], [-0.7, -0.1, 0.3], [0.72, -0.12, 0.3]];
    const traza = (m) => { c.beginPath(); for (const [bx, by, br] of bolas) { const x = bx * R + Math.sin(t * 1.3 + bx * 5) * 3, y = by * R * 0.7 + Math.cos(t * 1.1 + by * 7) * 2; c.moveTo(x + br * R + m, y); c.arc(x, y, br * R + m, 0, TAU); } };
    traza(3); c.fillStyle = OL; c.fill();
    traza(0); c.fillStyle = '#e6f2ff'; c.fill();
    c.globalAlpha = 0.5 * a; c.beginPath(); c.ellipse(-R * 0.2, -R * 0.25, R * 0.3, R * 0.1, -0.2, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
  }
}

// ---------- los sonidos ----------
Object.assign(SFX, {
  fpVaho: () => { noise(0.7, 0.09, 1400, 'lowpass'); noise(0.4, 0.05, 3200, 'bandpass', 0.1); },
  fpCharco: (v = 1, out = master) => { ruidoEn(out, 0.12, 0.14 * v, 700, 'bandpass'); tonoEn(out, 320, 120, 0.16, 'sine', 0.1 * v); tonoEn(out, 520, 260, 0.1, 'sine', 0.05 * v, 0.08); },
  fpFoco: (v = 1, out = master) => { ruidoEn(out, 0.03, 0.12 * v, 4000, 'highpass'); tonoEn(out, 180, 180, 0.5, 'triangle', 0.05 * v, 0.03); },
  fpPortazo: (v = 1, out = master) => { ruidoEn(out, 0.22, 0.42 * v, 300); tonoEn(out, 110, 40, 0.3, 'sine', 0.35 * v); ruidoEn(out, 0.08, 0.15 * v, 2200, 'bandpass', 0.12); },
  fpSusto: () => { tone(300, 900, 0.12, 'square', 0.06); tone(900, 500, 0.2, 'triangle', 0.06, 0.12); },
  fpRetoque: () => { noise(0.09, 0.05, 2600, 'bandpass'); [1318, 1760, 2349].forEach((f, i) => tone(f, f, 0.1, 'sine', 0.05, 0.08 + i * 0.06)); },
  fpSoplo: () => { noise(0.6, 0.08, 900, 'bandpass'); tone(260, 180, 0.4, 'sine', 0.03); },
});
Object.assign(THROTTLE, { fpCharco: 120 });

;
// Fans of Rouflage · LA BALIZA DEL BECARIO FANTASMA: un cazador sin cartas (o fuera) no solo mira: ve todo con luz normal (luz.js) y, cuando le toca el poder
// AVISAR (uno de los tres del becario fantasma, que se van turnando: fantasma-poder.js), deja una marca especial donde está para decirle a sus compañeros
// «aquí hay un colado». Solo la ven los cazadores (los colados no); los bots del anfitrión van a mirar.
// En el PvP se avisa con `bz` y cada navegador la dibuja. Las balizas duran BALIZA.dura segundos (la espera entre usos es la de PODERES.avisar).
'use strict';

const BALIZA = { dura: 14, max: 3 };
const BALIZAS = [];      // { x, y, t, de } (t: segundos que lleva puesta)

// la baliza en sí (aquí y en los demás navegadores). Los bots solo la atienden en el navegador que los lleva (solo o anfitrión)
function balizaPon(x, y, nombre, mio) {
  BALIZAS.push({ x, y, t: 0, de: nombre || '' }); while (BALIZAS.length > BALIZA.max) BALIZAS.shift();
  if (J.yo && J.yo.clase === 'cazador' && !mio) { avisa(tr('{a} avisa: ¡hay un colado por aquí!', { a: nombre || tr('Tu compañero') }), 'aviso'); }
  play('pop');
  if (!J.pvp || RFP.soyHost) for (const b of J.cazadores) if (b.bot && !b.fuera && b.balas > 0) balizaBot(b, x, y);
}
// un becario de la máquina va a mirar al sitio avisado
function balizaBot(e, x, y) {
  const b = e.bot; if (!b || !['ronda', 'mira', 'investiga'].includes(b.estado)) return;
  const c = casillaCerca(x, y); if (!c) return;
  b.destino = [c[0] * CEL + 10, c[1] * CEL + 14];
  if (ponRumbo(e, b.destino[0], b.destino[1])) { b.estado = 'investiga'; b.t = 0; b.atento = 2.4; e.marca = '!'; e.alerta = 0.5; }
}
function balizaRecibida(m, sl) { if (J.fase !== 'caza' || !sl || !sl.ente || sl.ente.clase !== 'cazador') return; balizaPon(+m.x || 0, +m.y || 0, sl.ente.nombre, false); }

function balizaAvanza(dt) {
  for (const z of BALIZAS) z.t += dt;
  while (BALIZAS.length && BALIZAS[0].t > BALIZA.dura) BALIZAS.shift();
  if (J.fase !== 'caza' && BALIZAS.length) BALIZAS.length = 0;
}
// se dibuja por encima de la oscuridad y solo la ven los cazadores. Si queda fuera de la pantalla, una flecha en el borde señala hacia dónde
function pintaBalizas(c, t) {
  if (!J.yo || J.yo.clase !== 'cazador') return;
  const mw = VW / CAM.z / 2 - 30 / CAM.z, mh = VH / CAM.z / 2 - 60 / CAM.z;
  for (const z of BALIZAS) {
    const vida = 1 - z.t / BALIZA.dura, pulso = (t * 1.6) % 1, al = Math.min(1, vida * 3);
    c.save(); c.globalAlpha = al;
    const dx = z.x - CAM.x, dy = z.y - CAM.y, fuera = Math.abs(dx) > mw || Math.abs(dy) > mh;
    if (fuera) {
      const k = Math.min(mw / Math.abs(dx || 1e-6), mh / Math.abs(dy || 1e-6)), ax = CAM.x + dx * k, ay = CAM.y + dy * k, a = Math.atan2(dy, dx), s = 1 / CAM.z;
      c.translate(ax, ay); c.rotate(a); c.scale(s, s);
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-8, -12); c.lineTo(-8, 12); c.closePath();
      c.fillStyle = '#7fe8ff'; c.strokeStyle = OL; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fill();
    } else {
      c.translate(z.x, z.y);
      c.beginPath(); c.ellipse(0, 0, 14 + pulso * 46, (14 + pulso * 46) * 0.55, 0, 0, TAU); c.strokeStyle = '#7fe8ff'; c.lineWidth = 3; c.globalAlpha = al * (1 - pulso); c.stroke(); c.globalAlpha = al;
      const b = Math.sin(t * 5) * 3;      // el rombo con su exclamación, botando
      c.beginPath(); c.moveTo(0, -46 + b); c.lineTo(13, -30 + b); c.lineTo(0, -14 + b); c.lineTo(-13, -30 + b); c.closePath();
      c.fillStyle = '#7fe8ff'; c.strokeStyle = OL; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fill();
      c.fillStyle = OL; c.fillRect(-1.6, -39 + b, 3.2, 8); c.fillRect(-1.6, -28 + b, 3.2, 3.2);
    }
    c.restore();
  }
}

;
// Fans of Rouflage (prototipo) · EL BECARIO BOT: el cazador que lleva la máquina cuando tú eres camaleón. Hace la ronda sala por sala
// con su linterna y acude a los silbidos. No sabe dónde estás: solo «ve» con la misma medida de camuflaje que tu marcador.
// Cómo ve: a cada distancia hay un mínimo de «cantar» para que te distinga (de cerca le basta con poco; de lejos tienes que cantar
// mucho). Su sospecha sube hacia lo que cantas dividido por ese mínimo: con 0,5 le pica la curiosidad y se acerca a mirar («?»);
// con 1 te ha visto, apunta («!») y dispara. Si estás bien pintado, por mucho que mire no pasa de la curiosidad y se va.
// Y se equivoca como una persona: a veces despide a un extintor, y a los medio bien pintados les puede plantar el sello al lado.
'use strict';

function cerebroCazador(e) {
  e.bot = { estado: 'espera', t: 0, camino: null, i: 0, atasco: 0, ax: e.x, ay: e.y, puntos: [], sala: null, visitadas: [], sosp: new Map(), ignora: new Map(),
    objetivo: null, destino: null, base: 0, dura: 0, ancho: 1, punto: null, tRuta: 0, falsos: 0, tSenuelo: rand(8, 15), atento: 1, pisados: new Set(), ojo: new Map(), visto: null, tCerca: 0 };
}
// ¿ve este cazador el punto (x, y)? Devuelve a qué distancia lo ve, o 0 si no lo ve (fuera de su luz o con un muro en medio)
function veCazador(e, x, y) {
  const ox = e.x, oy = e.y - 6, d = lejos(ox, oy, x, y), largo = REGLAS.luzLargo * (e.ciego > 0 ? 0.5 : 1) * eventoVisibilidad();
  if (e.apagada > 0) return 0;      // con la linterna apagada por un fantasma no ve nada
  if (vahoTapa(x, y)) return 0;      // ni a través del vaho de un fantasma (fantasma-efectos.js)
  if (d <= largo * 1.6 && focoAlumbra(x, y) && seVen(ox, oy, x, y)) return Math.max(d, 0.01);      // alumbrado por un foco del mapa (los faros de un coche, una ventana): se le ve sin linterna
  if (d > largo) return 0;
  if (d > REGLAS.luzCerca && Math.abs(giro(dirLuz(e), Math.atan2(y - oy, x - ox))) > REGLAS.luzAngulo) return 0;
  return seVen(ox, oy, x, y) ? Math.max(d, 0.01) : 0;
}
// lo que tiene que «cantar» un camaleón (de 0 a 1) para que un becario lo distinga a esa distancia; si va atento (tras un silbido), algo menos
const minimoVista = (d, atento) => RF.Sospecha.minimoVista(d, atento, REGLAS.vistaCerca, REGLAS.vistaLejos, REGLAS.luzLargo);
// cada vez que un becario se fija en alguien lo hace con mejor o peor ojo (de 0,55 a 1,45 veces el mínimo): así el mismo camuflaje
// unas veces cuela y otras no, y no hay una cifra mágica a partir de la cual seas invisible
const ojoPara = (b, k) => { let o = b.ojo.get(k); if (!o) { o = rand(0.55, 1.45); b.ojo.set(k, o); } return o; };

/* ---------- andar por un camino (lo usan también los camaleones bot) ---------- */
function ponRumbo(e, x, y) { const b = e.bot; b.camino = buscaCamino(e.x, e.y, x, y); b.i = 0; b.atasco = 0; b.ax = e.x; b.ay = e.y; return !!b.camino; }
// si alguien se queda trabado contra una esquina: se le coloca en el centro de la casilla libre más cercana (son unos píxeles) y sigue
function destraba(e) { const c = casillaCerca(e.x, e.y); if (c && cabe(c[0] * CEL + 10, c[1] * CEL + 14)) { e.x = c[0] * CEL + 10; e.y = c[1] * CEL + 14; } }
// da un paso por su camino; devuelve true cuando ha llegado
function sigueCamino(e, dt) {
  const b = e.bot;
  if (!b.camino || b.i >= b.camino.length) { e.vx = e.vy = 0; return true; }
  const [tx, ty] = b.camino[b.i], d = lejos(e.x, e.y, tx, ty);
  if (d < 7) { b.i++; if (b.i >= b.camino.length) { e.vx = e.vy = 0; return true; } return false; }
  e.vx = (tx - e.x) / d; e.vy = (ty - e.y) / d;
  b.atasco += dt;   // si lleva un rato sin avanzar, busca otro camino al mismo sitio; si ni así, se le destraba
  if (b.atasco > 0.7) {
    if (lejos(b.ax, b.ay, e.x, e.y) < 6) { const f = b.camino[b.camino.length - 1]; b.trabado = (b.trabado || 0) + 1; if (b.trabado > 1) destraba(e); if (!ponRumbo(e, f[0], f[1])) b.camino = null; }
    else b.trabado = 0;
    b.atasco = 0; b.ax = e.x; b.ay = e.y;
  }
  return false;
}
const giraHacia = (e, a, dt, vel = 7) => { e.dir += giro(e.dir, a) * Math.min(1, dt * vel); };

/* ---------- la ronda ---------- */
function puntosDe(z, n) { const pts = []; if (z) for (let k = 0; k < n; k++) { const p = sitioLibre({ sala: z, lejosDe: pts, min: 130, intentos: 60 }); if (p) pts.push(p); } return pts; }
function nuevaSala(e) {
  const b = e.bot, aqui = salaDe(e.x, e.y), otro = J.cazadores.find(h => h !== e && h.bot && !h.fuera);
  let cand = SALAS.filter(z => z !== aqui && !b.visitadas.includes(z.id) && !(otro && otro.bot.sala === z));
  if (!cand.length) { b.visitadas = aqui ? [aqui.id] : []; cand = SALAS.filter(z => z !== aqui); }
  // la más cercana de las que le quedan, con algo de azar para que no haga siempre el mismo recorrido
  let mejor = cand[0], md = 1e9;
  for (const z of cand) { const d = lejos(e.x, e.y, z.px + z.pw / 2, z.py + z.ph / 2) + rand(0, 380) + (z === salaEspera() ? 500 : 0); if (d < md) { md = d; mejor = z; } }
  if (!mejor) mejor = aqui || SALAS[0];      // un escenario con una sola sala (Mi escenario): se queda rondando la suya
  if (!mejor) { b.sala = null; b.puntos = []; return; }
  b.sala = mejor; b.visitadas.push(mejor.id); b.puntos = puntosDe(mejor, mejor.pw * mejor.ph > 150000 ? 3 : 2);
}
function ronda(e) { const b = e.bot; b.estado = 'ronda'; b.t = 0; b.objetivo = null; b.camino = null; b.atento = 1; e.marca = ''; e.alerta = 0; e.prisa = 1; }
function mira(e, dura, ancho) { const b = e.bot; b.estado = 'mira'; b.t = 0; b.base = e.dir; b.dura = dura; b.ancho = ancho; e.vx = e.vy = 0; }
function sospecha(e, k) { const b = e.bot; b.estado = 'sospecha'; b.t = 0; b.tCerca = 0; b.objetivo = k; b.visto = [k.x, k.y]; b.tRuta = 0; e.marca = '?'; e.alerta = 0.5; e.prisa = 1; if (k.jugador) play('blip'); }

// oye un silbido (o recibe un chivatazo en la recta final): deja la ronda y va a mirar por esa zona
function oyeSilbido(e, x, y) {
  const b = e.bot; if (!b || e.fuera || e.balas <= 0 || !['ronda', 'mira', 'investiga'].includes(b.estado)) return;
  const d = lejos(e.x, e.y, x, y); if (d > REGLAS.oido) return;
  if (b.estado === 'investiga' && b.destino && lejos(e.x, e.y, b.destino[0], b.destino[1]) < d) return;   // ya va a por uno más cercano
  const c = casillaCerca(x, y); if (!c) return;
  b.destino = [c[0] * CEL + 10, c[1] * CEL + 14];
  if (ponRumbo(e, b.destino[0], b.destino[1])) { b.estado = 'investiga'; b.t = 0; b.atento = 1.8; e.marca = '?'; e.alerta = 0.5; }
}

// de vez en cuando un becario se fija en algo con forma de alubia que no lo es
const NOMBRE_SENUELO = { extintor: 'un extintor', papelera: 'una papelera', cono: 'un cono', maniqui: 'el Empleado del Mes' };
function senueloCerca(e, dt) {
  const b = e.bot; b.tSenuelo -= dt;
  if (b.tSenuelo > 0 || b.falsos >= 2 || e.balas <= 2 || e.enfria > 0) return false;
  b.tSenuelo = rand(7, 13);
  const g = senueloGarabato(e) || talSenueloBot(e); if (g) { sospecha(e, g); return true; }      // (y los señuelos pintados: talentos-partida.js)      // un garabato pintado por un colado
  const m = MUEBLES.find(m => m.T.senuelo && lejos(e.x, e.y, m.x, m.y) > 60 && veCazador(e, m.x, m.y - 6));
  if (!m || Math.random() > 0.55) return false;
  sospecha(e, { senuelo: true, x: m.x, y: m.y, hielo: 1, nombre: tr(NOMBRE_SENUELO[m.t]) });
  return true;
}

function disparaBot(e) {
  const b = e.bot, k = b.objetivo; let [x, y] = b.punto;
  e.enfria = REGLAS.enfria; e.alerta = 0;
  if (k.senuelo) {
    if (k.talSen) talSenueloRompe(k.talSen, e);
    fxDisparo(e, x, y); fxMancha(x, y); e.balas--; b.falsos++; e.pts.fallos++; e.ciego = REGLAS.ciego; e.enfria = REGLAS.enfriaFallo; play('clank');
    if (J.pvp) rfpTiroIA(e, x, y, null, 2);
    avisa(tr('{a} ha despedido a {b}. Despido improcedente.').replace('{a}', e.nombre).replace('{b}', k.nombre), 'bueno');
    b.estado = 'confuso'; b.t = 0; return;
  }
  const corre = k.hielo < 0.85 && (k.moviendo || k.movido > 0);
  // cuanto mejor pintado está, más fácil es que el sello caiga al lado
  if (!corre && k.congelado && Math.random() < limita((k.camo - 50) / 60, 0, 0.4)) { const a = rand(0, TAU), d = rand(32, 46); x = k.x + Math.cos(a) * d; y = k.y - 24 + Math.sin(a) * d * 0.8; }
  fxDisparo(e, x, y);
  if (k.invis <= 0 && dentroDeAlubia(k, x, y, 3)) {
    despide(k, e); e.balas = Math.min(REGLAS.balas, e.balas + 1); b.sosp.delete(k); b.estado = 'confuso'; b.t = 0.9; e.marca = '';
    if (J.pvp) rfpTiroIA(e, x, y, k, 0);
  } else if (corre) { b.estado = 'sospecha'; b.t = 0; fxMancha(x, y); play('gun'); if (J.pvp) rfpTiroIA(e, x, y, null, 1); }   // a quien huye se le puede disparar sin gastar
  else {
    e.balas--; e.pts.fallos++; e.ciego = REGLAS.ciego; e.enfria = REGLAS.enfriaFallo; b.ignora.set(k, 10); b.sosp.set(k, 0); b.ojo.delete(k); b.estado = 'confuso'; b.t = 0;
    fxMancha(x, y); play('clank'); if (J.pvp) rfpTiroIA(e, x, y, null, 2);
    avisa(tr('{a} ha fallado. Despido improcedente.').replace('{a}', e.nombre), 'bueno');
    if (k.jugador) fxTexto(k.x, k.y - 72, tr('¡Uf!'), '#7ee04a');
  }
}

// cada becario piensa una vez por fotograma: según su estado hace lo que toca (cada estado, en su función)
function piensaCazador(e, dt) {
  const b = e.bot; b.t += dt;
  if (b.estado === 'espera' || e.fuera) return;
  if (e.balas <= 0 && b.estado !== 'fuera') seQuedaSinCartas(e);
  if (b.estado === 'fuera') { if (!sigueCamino(e, dt)) giraHacia(e, Math.atan2(e.vy, e.vx), dt); return; }
  const { top, topS } = miraAlrededor(e, dt);
  const algo = top && topS >= 0.5;
  switch (b.estado) {
    case 'ronda': return estadoRonda(e, dt, algo, top);
    case 'mira': return estadoMira(e, algo, top);
    case 'investiga': return estadoInvestiga(e, dt, algo, top);
    case 'sospecha': return estadoSospecha(e, dt);
    case 'apunta': return estadoApunta(e, dt);
    case 'confuso': return estadoConfuso(e);
  }
}
// sin cartas de despido: se vuelve a Recursos Humanos
function seQuedaSinCartas(e) {
  const b = e.bot;
  b.estado = 'fuera'; e.marca = ''; e.alerta = 0; e.prisa = 0.8;
  const s = SALIDA_CAZADORES[J.cazadores.indexOf(e) % SALIDA_CAZADORES.length]; ponRumbo(e, s[0], s[1]);
  avisa(tr('{a} se ha quedado sin cartas de despido').replace('{a}', e.nombre), 'bueno');
}
// lo que ve: la sospecha de cada camaleón que tiene en la luz sube hacia su «nivel» (lo que canta entre el mínimo para verlo desde ahí).
// Devuelve el camaleón más sospechoso y cuánto
function miraAlrededor(e, dt) {
  const b = e.bot; let top = null, topS = 0;
  for (const k of J.camaleones) {
    if (k === e.cuerpo) continue;      // Ida y vuelta: su propio cuerpo no lo busca
    if (k.invis > 0 || k.fuera) { b.sosp.delete(k); continue; }
    const ign = b.ignora.get(k) || 0; if (ign > 0) { b.ignora.set(k, ign - dt); if (k.hielo >= RF.Sospecha.CONTORNO) continue; b.ignora.set(k, 0); }   // si se mueve, deja de ignorarlo
    const s = sospechaHacia(e, k, dt);
    b.sosp.set(k, s);
    if (s > topS) { topS = s; top = k; }
  }
  return { top, topS };
}
// la sospecha nueva del becario hacia el camaleón k (la que tenía, subida o bajada según lo vea o no)
function sospechaHacia(e, k, dt) {
  const b = e.bot, d = veCazador(e, k.x, k.y - 8); let s = b.sosp.get(k) || 0;
  if (!d) return RF.Sospecha.pierde(s, dt);
  k.enVista = true;
  const nivel = RF.Sospecha.nivel({ d, canta: loQueCanta(k), minimo: minimoVista(d, b.atento), ojo: k.hielo >= RF.Sospecha.CONTORNO ? ojoPara(b, k) : 1, hielo: k.hielo, camo: k.camo, uv: e.uv > 0 ? TALENTOS.uvVista : 1 });      // la linterna ultravioleta (talentos) ve mejor la pintura
  s = RF.Sospecha.avanza(s, nivel, k.hielo < RF.Sospecha.CONTORNO && !(k.gato > 0), dt);
  if (d < 14 && e.moviendo && !b.pisados.has(k)) { b.pisados.add(k); s = RF.Sospecha.tropieza(s); }   // se ha tropezado con él: se para a mirar
  return s;
}
function estadoRonda(e, dt, algo, top) {
  const b = e.bot;
  if (algo) { sospecha(e, top); return; }
  if (senueloCerca(e, dt)) return;
  if (!b.puntos.length) nuevaSala(e);
  if (!b.camino) { const p = b.puntos[0]; if (!p || !ponRumbo(e, p[0], p[1])) { b.puntos.shift(); return; } }
  if (sigueCamino(e, dt)) { b.puntos.shift(); b.camino = null; mira(e, 1.5, 1.25); } else giraHacia(e, Math.atan2(e.vy, e.vx), dt);
}
// parado, barriendo con la linterna a un lado y a otro
function estadoMira(e, algo, top) {
  const b = e.bot;
  if (algo) { sospecha(e, top); return; }
  e.dir = b.base + Math.sin(b.t * 2.4) * b.ancho;
  if (b.t > b.dura) { b.estado = 'ronda'; b.t = 0; b.atento = 1; e.marca = ''; e.alerta = 0; }
}
// va a donde ha oído el silbido y, al llegar, mira bien alrededor
function estadoInvestiga(e, dt, algo, top) {
  const b = e.bot;
  e.prisa = 1.12;
  if (algo) { sospecha(e, top); return; }
  if (sigueCamino(e, dt)) { e.prisa = 1; b.puntos = puntosDe(salaDe(e.x, e.y), 1); b.camino = null; mira(e, 2.8, 1.9); } else giraHacia(e, Math.atan2(e.vy, e.vx), dt);
}
// se acerca al último sitio donde lo ha visto, sin quitarle la luz de encima; devuelve lo que sabe (d: distancia hasta ahí; s: lo sospechoso que es)
function sospechaAcerca(e, dt, b, k, loVe) {
  const [vx, vy] = b.visto, s = k.senuelo ? b.t / 1.5 : b.sosp.get(k) || 0, d = lejos(e.x, e.y, vx, vy), corre = !k.senuelo && k.hielo < 0.85;
  e.marca = '?'; e.alerta = 0.5;
  giraHacia(e, Math.atan2(vy - 8 - (e.y - 6), vx - e.x), dt, 9);
  if (d > (corre ? 44 : 70)) { b.tRuta -= dt; if (b.tRuta <= 0) { ponRumbo(e, vx, vy); b.tRuta = 0.45; } sigueCamino(e, dt); } else { e.vx = e.vy = 0; b.tCerca += dt; }
  return { d, s };
}
// falsa alarma: lo ha mirado bien de cerca un rato y no lo distingue; lo deja estar una temporada
function sospechaFalsaAlarma(e, b, k) {
  if (!k.senuelo) { b.ignora.set(k, 14); b.sosp.set(k, 0.2); b.ojo.delete(k); if (k.jugador && k.congelado) fxTexto(k.x, k.y - 72, tr('¡Uf!'), '#7ee04a'); }
  ronda(e);
}
// algo le ha llamado la atención: se acerca sin quitarle la luz de encima
function estadoSospecha(e, dt) {
  const b = e.bot, k = b.objetivo;
  if (!k || k.fuera) { ronda(e); return; }
  // va hacia el último sitio donde lo ha visto: si el otro dobla una esquina, no sabe por dónde ha tirado
  const loVe = k.senuelo || veCazador(e, k.x, k.y - 8) > 0; if (loVe) b.visto = [k.x, k.y];
  const { d, s } = sospechaAcerca(e, dt, b, k, loVe);
  if (loVe && s >= 1 && e.enfria <= 0 && d < REGLAS.alcance) { b.estado = 'apunta'; b.t = 0; b.punto = null; e.marca = '!'; e.alerta = 1; e.vx = e.vy = 0; if (k.jugador) play('hype'); return; }
  if (!loVe && d <= 46) { b.sosp.set(k, 0.3); mira(e, 2.2, 1.9); return; }   // ha llegado y ya no está: mira alrededor y sigue la ronda
  if ((b.tCerca > (k.senuelo ? 9 : 2.8) || b.t > 11) && s < 1) sospechaFalsaAlarma(e, b, k);
}
// medio segundo de aviso (el «!»): quien sale corriendo a tiempo puede librarse
function estadoApunta(e, dt) {
  const b = e.bot, k = b.objetivo; e.vx = e.vy = 0;
  if (!k || k.fuera) { ronda(e); return; }
  giraHacia(e, Math.atan2(k.y - 8 - (e.y - 6), k.x - e.x), dt, 10);
  if (b.t < 0.55 || !b.punto) b.punto = [k.x, k.y - (k.senuelo ? 14 : 24)];
  if (b.t >= 0.75) disparaBot(e);
}
// tras disparar: un momento parado antes de seguir la ronda
function estadoConfuso(e) { e.vx = e.vy = 0; if (e.bot.t > 1.7) ronda(e); }

;
// Fans of Rouflage (prototipo) · EL CAMALEÓN BOT: tus compañeros cuando te escondes y tus presas cuando buscas. Cada uno elige un
// sitio, va hasta él, se pinta con más o menos maña y se congela. Si le aprietan mucho se pone nervioso: tiembla, suda y, los más
// torpes, salen corriendo a otro sitio (con la pintura del anterior, así que cantan más).
'use strict';

function cerebroCamaleon(e, mana) { e.bot = { estado: 'ir', mana, t: 0, camino: null, i: 0, atasco: 0, ax: e.x, ay: e.y, nervios: 0, huidas: 0, tPinta: 0 }; }
// dónde esconderse: lejos de los demás y, una de cada tres veces, pegado a una pared (pintado como el papel)
function eligeSitio(e, ocupados) {
  const salas = SALAS.filter(z => z !== salaEspera());
  for (let n = 0; n < 30; n++) { const p = sitioLibre({ sala: pick(salas), lejosDe: ocupados, min: 130, pared: Math.random() < 0.32, intentos: 40 }); if (p) return p; }
  return sitioLibre({ lejosDe: ocupados, min: 60 }) || [e.x, e.y];
}
// sin andar: aparece en su sitio, ya pintado y congelado
function escondeYa(e) {
  if (e.sitio) { e.x = e.sitio[0]; e.y = e.sitio[1]; }
  e.vx = e.vy = 0; if (!e.pintado) { pintaBotDados(e); e.pintado = true; }
  congela(e); e.hielo = 1; e.bot.estado = 'quieto';
}
function huye(e) {
  const b = e.bot, p = sitioLibre({ lejosDe: J.cazadores.filter(h => !h.fuera).map(h => [h.x, h.y]), min: 280, intentos: 200 });
  if (!p) return;
  descongela(e); e.sitio = p; b.huidas++; b.nervios = 0; e.prisa = 1.06;
  if (ponRumbo(e, p[0], p[1])) { b.estado = 'huir'; fxTexto(e.x, e.y - 70, tr('¡Ay!'), '#fff6ea'); play('pop'); } else congela(e);
}

// un estado por función; piensaCamaleon solo reparte
function camaleonVa(e, dt) {         // camino de su escondite
  const b = e.bot;
  if (!b.camino && !ponRumbo(e, e.sitio[0], e.sitio[1])) { escondeYa(e); return; }
  if (sigueCamino(e, dt)) { e.x = e.sitio[0]; e.y = e.sitio[1]; b.estado = 'pintar'; b.t = 0; b.tPinta = rand(1.8, 4); }
}
function camaleonPinta(e, dt) {      // un rato salpicando pintura y luego, de golpe, pintado y congelado
  const b = e.bot;
  e.vx = e.vy = 0;
  if (!idaOculto(e) && Math.random() < dt * 10) fxGota(e.x + rand(-16, 16), e.y - rand(6, 46), cuentagotas(e.x + rand(-20, 20), e.y - rand(0, 50)));
  if (b.t > b.tPinta) { pintaBotDados(e); e.pintado = true; congela(e); b.estado = 'quieto'; }
}
// contra un cazador de carne y hueso (tú, o en el PvP cualquier persona): si le tienen un rato en la luz y cerca, se le nota
function camaleonNervios(e, dt) {
  const b = e.bot, hs = J.cazadores.filter(h => !h.fuera && (h.jugador || h.humano));
  if (!hs.length) return;
  const cerca = hs.some(h => { const d = J.fase === 'caza' ? veCazador(h, e.x, e.y - 8) : 0; return d && d < 100; });
  if (!cerca) { b.nervios = Math.max(0, b.nervios - dt * 0.25); return; }
  b.nervios += dt * (0.2 + (1 - b.mana) * 0.42);
  if (b.nervios > 0.5 && botGranada(e, dt)) b.nervios = 0;
  if (b.nervios > 0.4 && Math.random() < dt * 2.4) { e.tiembla = 0.24; fxSudor(e); }
  if (b.nervios >= 1 && b.huidas < 1 && b.mana < 0.7) huye(e);
}
// contra los becarios bot: si uno está a punto de pillarle, a veces sale corriendo
function camaleonSospecha(e, dt) {
  const b = e.bot;
  let s = 0; for (const c of J.cazadores) if (c.bot && !c.fuera) s = Math.max(s, c.bot.sosp.get(e) || 0);
  if (s > 0.6 && botGranada(e, dt)) b.nervios = 0;
  else if (s > 0.72 && b.huidas < 1 && Math.random() < dt * 1.6 * (1 - b.mana)) huye(e);
}
function camaleonQuieto(e, dt) {
  if (invisible(e)) e.bot.nervios = 0;      // invisible no suda ni tiembla: los becarios no le ven
  else camaleonNervios(e, dt);
  if (!invisible(e) && J.cazadores.some(c => c.bot)) camaleonSospecha(e, dt);
}
function camaleonHuye(e, dt) {
  const b = e.bot;
  if (sigueCamino(e, dt)) { e.prisa = 1; b.estado = 'pintar'; b.t = 0; b.tPinta = rand(1.4, 3); e.pintado = false; }      // al pararse en el sitio nuevo, se vuelve a pintar
}
function camaleonPasea(e, dt) {      // en la pantalla de título: paseos sin prisa por la plaza del mapa (la cafetería, el vestíbulo…)
  const b = e.bot;
  if (b.espera > 0) { b.espera -= dt; e.vx = e.vy = 0; return; }
  if (!b.camino) { const p = sitioLibre({ sala: plazaTitulo(), intentos: 30 }); if (p) ponRumbo(e, p[0], p[1]); return; }
  e.prisa = 0.55; if (sigueCamino(e, dt)) { b.camino = null; b.espera = rand(0.6, 2.6); }
}
const CAMALEON_ESTADOS = { ir: camaleonVa, pintar: camaleonPinta, quieto: camaleonQuieto, huir: camaleonHuye, pasea: camaleonPasea };
function piensaCamaleon(e, dt) {
  const b = e.bot; b.t += dt; if (e.fuera) return;
  const estado = CAMALEON_ESTADOS[b.estado];
  if (estado) estado(e, dt);
}

// la granada cegadora de la máquina: cuando cree que le van a pillar (nervioso, o un becario sospecha ya de él) la lanza, en vez de sudar y temblar; una por partida
function botGranada(e, dt) {
  if (e.hab && e.hab !== 'granada') return habBotPeligro(e, dt);      // con otra habilidad (talentos-partida.js): señuelo, pasos de gato o cambiazo
  if (!(e.granada > 0) || J.fase !== 'caza' || Math.random() > dt * 3) return false;
  if (!lanzaGranada(e)) return false;
  // mientras es invisible hace algo para disimular: o se va a otro sitio, o se queda y se vuelve a pintar (para que no le reconozcan por cómo estaba)
  if (Math.random() < 0.5) huye(e);
  else { descongela(e); e.pintado = false; e.bot.estado = 'pintar'; e.bot.t = 0; e.bot.tPinta = rand(1.2, 2.6); }
  return true;
}

;
// Fans of Rouflage (prototipo) · LA LUZ: durante la caza Microblizz apaga las luces (para ahorrar) y cada cazador lleva una linterna.
// El abanico de luz se corta en los muros lanzando rayos; las paredes que se ven de frente sí se iluminan. La oscuridad es un velo
// sobre todo el mundo al que se le recortan los abanicos, pintado a la mitad de tamaño para que cueste poco en el móvil.
'use strict';

const LZ = { cv: null, c: null, w: 0, h: 0, pts: [] };

// el abanico de un cazador como lista de puntos del mundo: el foco y los extremos de cada rayo
// (soloMuros: el abanico que cortan solo las paredes, sin contar los muebles: la luz que se cuela entre ellos, difuminada)
function abanico(e, pts, soloMuros = false) {
  const ox = e.x, oy = e.y - 6, largo = REGLAS.luzLargo * (e.ciego > 0 ? 0.5 : 1) * eventoVisibilidad(), n = 30, medio = REGLAS.luzAngulo;
  pts.length = 0; pts.push(ox, oy);
  for (let k = 0; k <= n; k++) {
    const a = dirLuz(e) - medio + (2 * medio * k) / n, dx = Math.cos(a), dy = Math.sin(a);
    let d = soloMuros ? rayoMapa(ox, oy, dx, dy, largo) : rayo(ox, oy, dx, dy, largo);
    if (RAYO.cara && dy < -0.08) d = Math.min(largo, d + Math.min(76, 62 / -dy));   // la pared de frente se ilumina hasta arriba
    pts.push(ox + dx * d, oy + dy * d);
  }
  return pts;
}
const conLuz = e => !e.fuera && !(e.bot && e.bot.estado === 'espera') && e.balas > 0 && e.apagada <= 0;      // (apagada: el apagón de un fantasma)

function pintaLuces(c) {
  if (espectando() && J.yo.clase === 'cazador') return;      // el becario fantasma lo ve todo con luz normal (baliza.js)
  const a = J.oscuro * (extraOn('apagon') ? (J.modo === 'cazador' ? 0.985 : 0.86) : J.modo === 'cazador' ? 0.93 : 0.54); if (a < 0.01) return;      // Apagón total: casi nada
  const w = Math.ceil(cv.width / 2), h = Math.ceil(cv.height / 2);
  if (!LZ.cv || LZ.w !== w || LZ.h !== h) { [LZ.cv, LZ.c] = lienzo(w, h); LZ.w = w; LZ.h = h; }
  const g = LZ.c;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
  g.fillStyle = `rgba(10,6,28,${a})`; g.fillRect(0, 0, w, h);
  g.setTransform(CAM.esc / 2, 0, 0, CAM.esc / 2, CAM.ox / 2, CAM.oy / 2);
  g.globalCompositeOperation = 'destination-out';
  const haces = [];
  for (const e of J.cazadores) if (conLuz(e)) haces.push(luzCazador(g, e));
  for (const f of eventoFocos()) haces.push(luzFoco(g, f));      // los focos del mapa (faros, una ventana encendida…)
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(LZ.cv, 0, 0, cv.width, cv.height);
  // un velo cálido dentro de cada haz
  ponMundo(c);
  for (const hz of haces) luzVelo(c, hz);
}
// el haz de un becario: la luz que atraviesa lo flojo, el cono, el círculo de cerca; devuelve su polígono (con el tono y el borde de la linterna del armario, si lleva)
function luzCazador(g, e) {
  const largo = REGLAS.luzLargo * (e.ciego > 0 ? 0.5 : 1) * eventoVisibilidad(), x = e.x, y = e.y - 6, pts = abanico(e, []);
  const gr = g.createRadialGradient(x, y, 8, x, y, largo); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,0.94)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.globalAlpha = REGLAS.luzPaso; const tras = abanico(e, [], true);      // primero la luz que atraviesa mesas, conos y estanterías a medias: sombras suaves en vez de duras
  g.beginPath(); g.moveTo(tras[0], tras[1]); for (let k = 2; k < tras.length; k += 2) g.lineTo(tras[k], tras[k + 1]); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.closePath(); g.fill();
  const rc = REGLAS.luzCerca + 16, gc = g.createRadialGradient(x, y, 6, x, y, rc); gc.addColorStop(0, 'rgba(0,0,0,0.92)'); gc.addColorStop(0.6, 'rgba(0,0,0,0.7)'); gc.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gc; g.beginPath(); g.arc(x, y, rc, 0, TAU); g.fill();
  return (e.ropa && e.ropa.linterna ? { pts, col: e.ropa.linterna.color, borde: e.ropa.linterna.borde } : pts);      // la linterna del armario: su tono y su borde;
}
// un foco del mapa (faros, una ventana encendida…): devuelve su polígono
function luzFoco(g, f) {
  const pts = abanicoFoco(f, []), gr = g.createRadialGradient(f.x, f.y, 8, f.x, f.y, f.largo); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.closePath(); g.fill();
  return pts;
}
// el velo cálido de un haz (y el borde de la linterna, si lleva)
function luzVelo(c, hz) {
  const pts = hz.pts || hz, traza = () => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]); c.closePath(); };
  c.fillStyle = hz.col ? hz.col.replace(/,[^,]*\)$/, `,${0.1 * J.oscuro})`) : `rgba(255,236,170,${0.075 * J.oscuro})`; traza(); c.fill();
  if (hz.borde) {
    c.save(); c.globalAlpha = 0.75 * J.oscuro; c.strokeStyle = hz.col.replace(/,[^,]*\)$/, ',1)'); c.lineWidth = 2.4; c.lineJoin = 'round';
    if (hz.borde === 'puntos') c.setLineDash([3, 6]);
    traza(); c.stroke(); c.restore();
    if (hz.borde === 'estrellas') for (let k = 1; k < 4; k++) { const i = 2 * Math.floor(pts.length / 4) - (k % 2) * 2, a = k / 4; c.save(); c.globalAlpha = 0.8 * J.oscuro; c.translate(pts[0] + (pts[i] - pts[0]) * a, pts[1] + (pts[i + 1] - pts[1]) * a); c.rotate(RELOJ * 1.5 + k); c.fillStyle = '#ffcb3d'; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.2 : 5.5, g = j * Math.PI / 5; c.lineTo(Math.cos(g) * r, Math.sin(g) * r); } c.closePath(); c.fill(); c.restore(); }
  }
}

;
// Fans of Rouflage · EL BROCHAZO DE LA PINTURA RÁPIDA (idea de Daniel, 5-11-2026): al pulsar PINTURA RÁPIDA entra una brocha gigante cargada
// de pintura arcoíris y te pinta en dos pasadas, ida y vuelta (el «frus, fras» de su sonido, Daniel 6-11-2026), como quien pinta una pared deprisa: se inclina hacia donde va, las cerdas se doblan
// al arrastrar, salpica al cambiar de sentido y sale volando. La pintura mojada queda en franjas arcoíris recortadas a tu silueta, gotea y se
// escurre, y debajo aparece tu camuflaje nuevo. Solo lo ves tú, en tu taller (no delata a nadie). No frena: la piel ya está pintada desde
// el primer momento; esto solo se dibuja encima (pintaYoEnTaller, dibujo.js). Coordenadas: las de la galleta (pies en 0, 0; mide 48 x 60).
'use strict';

const BROCHAZO_DURA = 1.5;                       // segundos que dura todo
const BROCHAZO_ARCO = ['#ff4b5c', '#ff9a3d', '#ffd23d', '#7ee04a', '#39d5e8', '#4a7dff'];
// el camino de la brocha: entra, pasa de ida (arriba) y de vuelta (en diagonal hasta abajo) y sale; cada tramo con su parte del tiempo
// (0..1). Los tiempos van con el sonido (snd/brochazo.mp3): el «frus» suena de 0,06 a 0,36 s y el «fras» hasta 0,7 s.
const BROCHAZO_CAMINO = [
  { de: [-80, -96], a: [-34, -52], t: [0, 0.04] },       // entra
  { de: [-34, -52], a: [34, -38], t: [0.04, 0.24] },     // ida: frus (arriba)
  { de: [34, -38], a: [-34, -4], t: [0.24, 0.47] },      // vuelta: fras (en diagonal hasta los pies)
  { de: [-34, -4], a: [-96, -70], t: [0.47, 0.63] },     // sale volando por donde acaba la vuelta (sin volver a cruzarte)
];
const BROCHAZO_SALE = BROCHAZO_CAMINO[BROCHAZO_CAMINO.length - 1].t[0];      // cuándo deja de pintar y empieza a escurrir
const BROCHAZO_FIN = BROCHAZO_CAMINO[BROCHAZO_CAMINO.length - 1].t[1];       // cuándo se ha ido
const brochazoPintaTramo = tramo => tramo >= 1 && tramo < BROCHAZO_CAMINO.length - 1;      // las pasadas (ni la entrada ni la salida)
const BROCHAZO = { activo: false, inicio: null, ultima: null, gotas: [], lienzo: null, ang: 0, doblez: 0 };

function brochazoEmpieza() {
  if (!BROCHAZO.lienzo) { BROCHAZO.lienzo = document.createElement('canvas'); BROCHAZO.lienzo.width = 160; BROCHAZO.lienzo.height = 160; }
  BROCHAZO.lienzo.getContext('2d').clearRect(0, 0, 160, 160);
  Object.assign(BROCHAZO, { activo: true, inicio: null, ultima: null, gotas: [], ang: -0.6, doblez: 0 });
}

const brochazoSuave = x => x * x * (3 - 2 * x);
// dónde va la brocha en el momento f (0..1) y en qué tramo
function brochazoSitio(f) {
  const tr = BROCHAZO_CAMINO.find(p => f < p.t[1]) || BROCHAZO_CAMINO[BROCHAZO_CAMINO.length - 1];
  const u = brochazoSuave(Math.min(1, Math.max(0, (f - tr.t[0]) / (tr.t[1] - tr.t[0]))));
  const comba = Math.sin(u * Math.PI) * 6;      // las pasadas hacen un poco de arco, como un brazo
  return { x: tr.de[0] + (tr.a[0] - tr.de[0]) * u, y: tr.de[1] + (tr.a[1] - tr.de[1]) * u + comba, tramo: BROCHAZO_CAMINO.indexOf(tr), u };
}

function brochazoPinta(c, yo, t) {
  if (!BROCHAZO.activo) return;
  if (BROCHAZO.inicio === null) BROCHAZO.inicio = t;
  const f = (t - BROCHAZO.inicio) / BROCHAZO_DURA;
  if (f >= 1) { BROCHAZO.activo = false; return; }
  const p = brochazoSitio(Math.min(f, BROCHAZO_FIN));
  brochazoMueve(p, f);
  c.save(); c.translate(yo.x, yo.y);
  brochazoMojado(c, yo, Math.max(0, (f - BROCHAZO_SALE) / (1 - BROCHAZO_SALE)));
  brochazoGotas(c, t);
  if (f < BROCHAZO_FIN) brochazoBrocha(c, p.x, p.y);
  c.restore();
}

// al moverse: pinta en el lienzo de la pintura mojada (franjas arcoíris, como las cerdas), se inclina, dobla las cerdas y salpica al girar
function brochazoMueve(p, f) {
  const u = BROCHAZO.ultima; BROCHAZO.ultima = { x: p.x, y: p.y, tramo: p.tramo };
  if (!u) return;
  const dx = p.x - u.x, dy = p.y - u.y, v = Math.hypot(dx, dy);
  if (v > 0.01) {
    const objetivo = Math.atan2(dy, dx);
    BROCHAZO.ang += Math.atan2(Math.sin(objetivo - BROCHAZO.ang), Math.cos(objetivo - BROCHAZO.ang)) * 0.35;      // gira con suavidad hacia donde va
  }
  BROCHAZO.doblez += (Math.min(1, v / 7) - BROCHAZO.doblez) * 0.4;
  if (brochazoPintaTramo(p.tramo) && u.tramo >= 1) brochazoRaya(u, p);
  if (u.tramo !== p.tramo && f < BROCHAZO_FIN) brochazoSalpica(u.x, u.y, 9);      // al cambiar de sentido, salpica
  else if (v > 3 && Math.random() < 0.35) brochazoSalpica(p.x, p.y, 1);
}
// una raya de pintura entre dos puntos: seis franjas paralelas, una por color, con el borde que tiembla; tan ancha como las cerdas (48 px),
// para que con dos pasadas quede pintada toda la galleta
function brochazoRaya(a, b) {
  const g = BROCHAZO.lienzo.getContext('2d'), n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
  g.save(); g.translate(80, 130); g.lineCap = 'round';
  BROCHAZO_ARCO.forEach((col, i) => {
    const o = (i - 2.5) * 8 + Math.sin((a.x + i) * 0.7) * 0.8, ox = Math.cos(n) * o, oy = Math.sin(n) * o;
    g.strokeStyle = col; g.lineWidth = 9;
    g.beginPath(); g.moveTo(a.x + ox, a.y + oy); g.lineTo(b.x + ox, b.y + oy); g.stroke();
  });
  g.restore();
}

// la pintura mojada, recortada a tu silueta; al final se escurre de arriba abajo con goterones y deja ver el camuflaje
function brochazoMojado(c, yo, escurre) {
  c.save(); c.beginPath(); trazaAlubia(c, null, yo.postura); c.clip();
  const e = brochazoSuave(escurre), baja = e * 70;
  c.globalAlpha = 1 - e * 0.95;
  c.drawImage(BROCHAZO.lienzo, -80, -130 + baja * 0.35);
  if (escurre > 0) {
    for (let i = 0; i < 7; i++) {
      const gx = -21 + i * 7, largo = 6 + ((i * 37) % 11) + baja * (0.4 + ((i * 13) % 5) / 8), gy = -50 + baja * 0.6;
      c.fillStyle = BROCHAZO_ARCO[i % 6];
      c.beginPath(); c.moveTo(gx - 2.4, gy); c.lineTo(gx + 2.4, gy); c.lineTo(gx + 2.4, gy + largo); c.arc(gx, gy + largo, 2.4, 0, Math.PI); c.closePath(); c.fill();
    }
  }
  c.restore();
}

// salpicaduras: gotas que salen despedidas, caen con peso y se desvanecen
function brochazoSalpica(x, y, n) {
  for (let i = 0; i < n && BROCHAZO.gotas.length < 60; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90;
    BROCHAZO.gotas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 1.4 + Math.random() * 2.6, col: BROCHAZO_ARCO[(Math.random() * 6) | 0], t0: null });
  }
}
function brochazoGotas(c, t) {
  for (const g of BROCHAZO.gotas) {
    if (g.t0 === null) g.t0 = t;
    const d = t - g.t0, vida = Math.max(0, 1 - d / 0.7); if (!vida) continue;
    const vy = g.vy + 260 * d, ang = Math.atan2(vy, g.vx), estira = 1 + Math.min(1.5, Math.hypot(g.vx, vy) / 120);
    c.save(); c.globalAlpha = vida; c.fillStyle = g.col;
    c.translate(g.x + g.vx * d, g.y + g.vy * d + 130 * d * d); c.rotate(ang);
    c.beginPath(); c.ellipse(0, 0, g.r * estira, g.r / Math.sqrt(estira), 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
}

// la brocha gigante: mango de madera, virola de metal y cerdas arcoíris empapadas, inclinada hacia donde va y con las cerdas dobladas por el
// arrastre (se curvan hacia atrás cuanto más deprisa va)
function brochazoBrocha(c, x, y) {
  const d = BROCHAZO.doblez * 9;
  c.save(); c.translate(x, y); c.rotate(BROCHAZO.ang + Math.PI / 2 + 0.5);
  c.lineWidth = 1.6; c.strokeStyle = '#0b0f1c'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(11,15,28,.18)'; c.beginPath(); c.ellipse(4, 6, 24, 7, 0, 0, Math.PI * 2); c.fill();      // su sombra
  // cerdas: abajo, con la punta deshilachada y doblada hacia atrás
  c.save();
  c.beginPath(); c.moveTo(-25, -14); c.lineTo(25, -14);
  c.quadraticCurveTo(26 + d * 0.3, -2, 26 + d, 6);
  for (let i = 0; i <= 10; i++) c.lineTo(26 + d - i * 5.2, 6 + (i % 2 ? 5 : 0) + Math.sin(i * 1.7) * 1.2);
  c.quadraticCurveTo(-26 + d * 0.3, -2, -25, -14); c.closePath();
  c.save(); c.clip();
  BROCHAZO_ARCO.forEach((col, i) => { c.fillStyle = col; c.fillRect(-27 + i * 9.4 + d * 0.5, -16, 9.6, 34); });
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) c.fillRect(-22 + i * 5.6 + d * 0.6, -12, 1.2, 16);
  c.restore();
  c.stroke(); c.restore();
  // virola y mango
  c.fillStyle = '#dfe6ef'; c.beginPath(); c.roundRect(-27, -26, 54, 13, 3); c.fill(); c.stroke();
  c.strokeStyle = '#8d97a8'; c.beginPath(); c.moveTo(-25, -20); c.lineTo(25, -20); c.stroke(); c.strokeStyle = '#0b0f1c';
  c.fillStyle = '#c98b4a'; c.beginPath(); c.moveTo(-6, -26); c.lineTo(-4.5, -64); c.quadraticCurveTo(0, -70, 4.5, -64); c.lineTo(6, -26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-3, -60, 2, 30);
  c.restore();
}

;
// Fans of Rouflage (prototipo) · DIBUJAR: la cámara (sigue al jugador y hace zoom al pintar) y cada fotograma: el fondo, los muebles y
// los personajes de atrás adelante, los efectos, la oscuridad con las linternas y las marcas (el «?» de los becarios, tu flecha…).
'use strict';

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let DPR = 1, VW = 320, VH = 480;   // la ventana, en píxeles CSS
// la cámara: (x, y) es el punto del mundo que cae en el centro de la pantalla; z, los píxeles CSS que mide una unidad del mundo
const CAM = { x: 840, y: 360, z: 1, tiembla: 0, ox: 0, oy: 0, esc: 1 };

// el zoom normal: en el móvil se ven unas 400 unidades a lo ancho; en pantallas grandes, unas 560 a lo alto
function zoomJuego() {
  const z = limita(Math.max(Math.max(VW, VH) / 860, Math.min(VW, VH) / 560), 0.8, 2.2);
  return J.fase !== 'titulo' && J.modo === 'cazador' ? z * 0.92 * (zoomCazadorVale() ? ZOOMC.f : 1) : z;      // el zoom del cazador (zoom-cazador.js)
}
function avanzaCamara(dt, deGolpe) {
  let tx = CAM.x, ty = CAM.y, tz = zoomJuego();
  if (TALLER.abierto) [tx, ty, tz] = TALLER.cam;
  else if (J.fase === 'titulo') { const a = J.t * 0.07; tx = 840 + Math.cos(a) * 250; ty = 330 + Math.sin(a * 1.3) * 110; }
  else if (J.yo) {
    tx = J.yo.x; ty = J.yo.y - 26;
    if (J.fantasma && espectando()) { tx = J.fantasma.x; ty = J.fantasma.y; }      // el fantasma de un despedido lleva la cámara
  }
  const k = deGolpe ? 1 : Math.min(1, dt * 7);
  CAM.z += (tz - CAM.z) * (deGolpe ? 1 : Math.min(1, dt * 9)); CAM.x += (tx - CAM.x) * k; CAM.y += (ty - CAM.y) * k;
  if (!TALLER.abierto) {   // sin enseñar más allá del mundo (dejando sitio a los botones de arriba y de abajo)
    const mw = VW / CAM.z / 2, mh = VH / CAM.z / 2, lado = 30 / CAM.z, arriba = margenArriba() / CAM.z, abajo = 150 / CAM.z;
    CAM.x = mw * 2 >= ANCHO + lado * 2 ? ANCHO / 2 : limita(CAM.x, mw - lado, ANCHO - mw + lado);
    CAM.y = mh * 2 >= ALTO + arriba + abajo ? ALTO / 2 : limita(CAM.y, mh - arriba, ALTO - mh + abajo);
  }
  CAM.tiembla = Math.max(0, CAM.tiembla - dt);
}
// prepara el paso de mundo a pantalla de este fotograma (con el desplazamiento redondeado, para que el fondo no baile)
function calculaVista() {
  if (TALLER.abierto && TALLER.capas) { [CAM.ox, CAM.oy, CAM.esc] = TALLER.fija; return; }
  CAM.esc = CAM.z * DPR; const tm = CAM.tiembla > 0 ? CAM.tiembla * 16 * DPR : 0;
  CAM.ox = Math.round(cv.width / 2 - CAM.x * CAM.esc + rand(-tm, tm)); CAM.oy = Math.round(cv.height / 2 - CAM.y * CAM.esc + rand(-tm, tm));
}
const ponMundo = c => c.setTransform(CAM.esc, 0, 0, CAM.esc, CAM.ox, CAM.oy);
const aMundo = (sx, sy) => [(sx * DPR - CAM.ox) / CAM.esc, (sy * DPR - CAM.oy) / CAM.esc];   // de la pantalla (CSS) al mundo
const aPantalla = (x, y) => [(x * CAM.esc + CAM.ox) / DPR, (y * CAM.esc + CAM.oy) / DPR];

// la barrera de Recursos Humanos: dos postes y un haz rojo que se apaga al abrirse
const COSA_PUERTA = { y: 0, puerta: true };   // su y la pone cargaMapa()
function pintaPuerta(c, t) {
  const x = PUERTA.x + PUERTA.w / 2, y0 = PUERTA.y + 6, y1 = PUERTA.y + PUERTA.h - 4, a = 1 - PUERTA.abierta;
  if (PUERTA.estilo === 'madera') {   // una puerta de madera vieja de canto, con su letrero de EXIT; al abrirse gira hacia dentro
    const w = PUERTA.w, h = PUERTA.h, giro = (1 - a) * 0.9;
    c.save(); c.translate(PUERTA.x + w / 2, PUERTA.y + 2); c.scale(1, Math.max(0.08, Math.cos(giro)));
    forma(c, caja(-w / 2 + 6, -4, w - 12, h, 3), '#8f6a3a', 3); c.fillStyle = '#6e4f28'; c.fillRect(-w / 2 + 12, 6, w - 24, h - 20);
    forma(c, caja(-w / 2 + 16, 10, w - 32, h / 2 - 16, 2), '#a67c48', 2); forma(c, caja(-w / 2 + 16, h / 2 + 2, w - 32, h / 2 - 16, 2), '#a67c48', 2);
    punto(c, w / 2 - 15, h / 2 - 2, 3.2, '#e9c46a'); c.restore();
    forma(c, caja(x - 20, PUERTA.y - 18, 40, 12, 2), '#191430', 2.5); rotulo(c, 'EXIT', x, PUERTA.y - 12, 9, a > 0.5 ? '#ff4b5c' : '#7ee04a');
    return;
  }
  if (a > 0.02) {
    c.globalAlpha = a * (0.75 + Math.sin(t * 9) * 0.1);
    for (const dx of [-7, 0, 7]) { raya(c, [x + dx, y0, x + dx, y1], '#ff4b5c', 5); raya(c, [x + dx, y0, x + dx, y1], '#ffd0d4', 1.6); }
    c.globalAlpha = 1;
  }
  for (const y of [y0, y1]) { forma(c, caja(x - 13, y - 9, 26, 12, 3), '#3d4063', 3); punto(c, x, y - 3, 2.6, a > 0.5 ? '#ff4b5c' : '#7ee04a'); }
}

// tú, mientras te pintas: solo la piel (medio transparente con el calco puesto) y el borde de la silueta en línea de puntos
function pintaYoEnTaller(c, yo, t) {
  c.save(); c.translate(yo.x, yo.y);
  c.globalAlpha = TALLER.calco ? 0.5 : 1; c.drawImage(yo.piel, -PIE_X, -PIE_Y, CAJA_W, CAJA_H); c.globalAlpha = 1;
  pintaFiguraPrevia(c, yo);
  c.beginPath(); trazaAlubia(c, null, yo.postura); c.lineWidth = 0.8; c.setLineDash([2.5, 2.5]);
  c.lineDashOffset = -t * 6; c.strokeStyle = 'rgba(32,16,44,0.95)'; c.stroke();
  c.lineDashOffset = -t * 6 + 2.5; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke();
  c.setLineDash([]);
  if (TALLER.herr === 'senuelo') { c.beginPath(); c.arc(0, -20, alcanceSen(J.yo), 0, TAU); c.lineWidth = 1.4; c.setLineDash([6, 6]); c.lineDashOffset = -t * 8; c.strokeStyle = 'rgba(255,246,234,0.55)'; c.stroke(); c.setLineDash([]); }      // hasta dónde llega el brazo
  c.restore();
  brochazoPinta(c, yo, t);      // la brocha gigante de la pintura rápida (brochazo.js), si está pasando
}

// un bocadillo pequeño con un signo encima de alguien
function pintaSigno(c, x, y, s, color, t) {
  const bote = Math.abs(Math.sin(t * 6)) * 2.5;
  forma(c, c => { rrPathRF(c, x - 11, y - 22 - bote, 22, 22, 7); }, '#fff6ea', 2.6);
  forma(c, poli(x - 4, y - 1 - bote, x + 4, y - 1 - bote, x, y + 5 - bote), '#fff6ea', 0);
  rotulo(c, s, x, y - 10 - bote, 17, color);
}
// las marcas que van por encima de la oscuridad: signos de los becarios, sus cartas, nombres, tu flecha
// el nombre, las cartas y las marcas de cada personaje
function pintaMarcaEnte(c, t, e, yo) {
  if (e.fuera && e.tFuera > 2.6 || idaOculto(e)) return;
  if (e.clase === 'cazador') pintaMarcaCazador(c, t, e);
  else if (!e.fuera && e.hielo < 0.4 && J.fase !== 'titulo' && !(e === yo && TALLER.abierto) && !invisible(e)) pintaMarcaCamaleon(c, e);
}
// el becario: las cartas que le quedan, su nombre (siempre, a todos) y su signo
function pintaMarcaCazador(c, t, e) {
  if (J.fase !== 'prep' && !e.jugador && J.fase !== 'titulo') pintaCartasBecario(c, e);
  if (J.fase !== 'titulo') rotulo(c, e.jugador ? tr('TÚ') : e.nombre, e.x, e.y - 92, 10, e.jugador ? '#ffcb3d' : '#9fd0ff', OL, LETRA_UI);   // el cazador siempre enseña su nombre, a todos
  if (e.marca) pintaSigno(c, e.x, e.y - 106, e.marca, e.marca === '!' ? '#ff4b5c' : '#e8731a', t);
}
// las cartas de despido que le quedan a cada becario
function pintaCartasBecario(c, e) {
  for (let k = 0; k < REGLAS.balas; k++) {   // la misma cartita de despido que en el panel del cazador: sobre oscuro con su raya roja, gris si ya se gastó
    const bx = e.x - 20 + k * 8, by = e.y - 78, viva = k < e.balas;
    c.fillStyle = OL; c.fillRect(bx, by, 7, 10); c.fillStyle = viva ? '#fff6ea' : '#5a5f7a'; c.fillRect(bx + 1, by + 1, 5, 8);
    if (viva) { c.fillStyle = '#ff4b5c'; c.fillRect(bx + 1, by + 4, 5, 2); }
  }
}
// el colado: su nombre (más tenue según se congela) y, si eres tú, la barrita de aguante
function pintaMarcaCamaleon(c, e) {
  c.globalAlpha = 1 - e.hielo / 0.4; rotulo(c, e.jugador ? tr('TÚ') : e.nombre, e.x, e.y - 76, 10, e.jugador ? '#ffcb3d' : '#fff6ea', OL, LETRA_UI);
  if (e.jugador && e.aguante < 0.999) {      // tu aguante: una barrita bajo los pies, amarilla; roja mientras estás agotado
    c.fillStyle = OL; c.fillRect(e.x - 16, e.y + 5, 32, 6); c.fillStyle = e.cansado ? '#ff4b5c' : '#ffcb3d'; c.fillRect(e.x - 15, e.y + 6, 30 * e.aguante, 4);
  }
  c.globalAlpha = 1;
}
// «TOCA AQUÍ» hasta el primer disparo del cazador
function pintaTocaAqui(c, t, yo) {
  // hasta su primer disparo, delante del cazador late un aro con «TOCA AQUÍ»: aquí no hay botón de matar (como en otros juegos), se toca donde está el colado
  if (yo && yo.clase === 'cazador' && !yo.fuera && yo.balas > 0 && (J.fase === 'caza' || (J.fase === 'prep' && PRACTICA.activa)) && !(SAVE.tuto && SAVE.tuto.disparo)) {
    // en las prácticas, encima del camaleón de prácticas más cercano (se ve claro: «toco aquí y lo despido»); en la caza, delante de la linterna
    let px = yo.x + Math.cos(dirLuz(yo)) * 110, py = yo.y - 6 + Math.sin(dirLuz(yo)) * 110, md = 1e9;
    if (J.fase === 'prep') for (const m of PRACTICA.munecos) { const d = m.fuera ? 1e9 : lejos(yo.x, yo.y, m.x, m.y); if (d < md) { md = d; px = m.x; py = m.y - 26; } }
    const k = (t * 1.3) % 1;
    c.save(); c.lineWidth = 3; c.strokeStyle = '#ffcb3d';
    for (const q of [k, (k + 0.5) % 1]) { c.globalAlpha = 1 - q; c.beginPath(); c.arc(px, py, 10 + q * 26, 0, TAU); c.stroke(); }
    c.globalAlpha = 1; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fillStyle = '#ffcb3d'; c.fill(); c.restore();
    rotulo(c, ENTRADA.tactil || matchMedia('(pointer: coarse)').matches ? tr('TOCA AQUÍ') : tr('HAZ CLIC AQUÍ'), px, py - 42, 13, '#ffcb3d', OL, LETRA_UI);
  }
}
// la ayuda del cazador: el contorno del camaleón que se pasa de listo
function pintaContorno(c, t, yo) {
  if (yo && yo.clase === 'cazador' && J.fase === 'caza') {
    // la ayuda del cazador: SOLO al camaleón que se pasa de listo (100 % de camuflaje, imposible de ver) y está cerca y en la luz le brilla el contorno; al 99 % ya no. Para el resto están los señuelos
    for (const k of J.camaleones) {
      if (k.fuera || invisible(k) || k.hielo < 0.85 || (k.camo || 0) < 100) continue;
      const d = lejos(yo.x, yo.y, k.x, k.y); if (d > 110 || !veCazador(yo, k.x, k.y - 8)) continue;
      c.save(); c.translate(k.x, k.y); c.beginPath(); trazaAlubia(c, null, k.postura); c.globalAlpha = (1 - d / 110) * (0.35 + 0.2 * Math.sin(t * 5));
      c.lineWidth = 1.6; c.setLineDash([3, 4]); c.lineDashOffset = -t * 6; c.strokeStyle = '#fff6ea'; c.stroke(); c.restore();
    }
    c.globalAlpha = 1; c.setLineDash([]);
  }
}
// congelado no te ves ni tú: una flecha y el borde de puntos
function pintaTuSitio(c, t, yo) {
  if (yo && !yo.fuera && yo.clase === 'camaleon' && yo.hielo > 0.3 && !TALLER.abierto) {
    // congelado no te ves ni tú: una flecha y el borde de puntos te dicen dónde estás (solo los ves tú)
    const a = Math.min(1, (yo.hielo - 0.3) / 0.5), by = yo.y - 62 - Math.abs(Math.sin(t * 3.2)) * 5;
    c.globalAlpha = a; forma(c, poli(yo.x - 8, by - 9, yo.x + 8, by - 9, yo.x, by + 2), '#ffcb3d', 2.6);
    c.globalAlpha = a * 0.55; c.save(); c.translate(yo.x, yo.y); c.beginPath(); trazaAlubia(c, null, yo.postura); c.lineWidth = 1.2; c.setLineDash([3, 4]); c.lineDashOffset = -t * 5; c.strokeStyle = '#fff6ea'; c.stroke(); c.setLineDash([]); c.restore();
    c.globalAlpha = 1;
  }
}
// la mira del ratón del cazador
function pintaMira(c, yo) {
  if (yo && yo.clase === 'cazador' && J.fase === 'caza' && ENTRADA.raton && !ENTRADA.tactil) {
    // la mira del ratón: verde si llegas, roja si no
    const [x, y] = aMundo(ENTRADA.raton[0], ENTRADA.raton[1]), llega = lejos(yo.x, yo.y - 6, x, y) <= REGLAS.alcance && yo.enfria <= 0;
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke();
    c.strokeStyle = llega ? '#7ee04a' : '#ff4b5c'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.moveTo(x - 14, y); c.lineTo(x - 5, y); c.moveTo(x + 5, y); c.lineTo(x + 14, y); c.moveTo(x, y - 14); c.lineTo(x, y - 5); c.moveTo(x, y + 5); c.lineTo(x, y + 14); c.stroke();
  }
}
function pintaMarcas(c, t) {
  const yo = J.yo;
  for (const e of J.entes) pintaMarcaEnte(c, t, e, yo);
  pintaFantasma(c, t); pintaSustos(c, t);
  pintaTocaAqui(c, t, yo);
  pintaGestos(c);      // los bocadillos de los gestos del armario (armario-partida.js)
  pintaContorno(c, t, yo);
  pintaTuSitio(c, t, yo);
  pintaMira(c, yo);
}

// una flecha en el borde de la pantalla que señala algo que queda fuera (un silbido, un becario que se acerca)
function flechaBorde(c, x, y, color, alfa) {
  const [sx, sy] = aPantalla(x, y), m = 30, bajita = VH < 520, arriba = bajita ? 64 : 124, abajo = VH - (bajita ? 24 : 120);
  if (sx > m && sx < VW - m && sy > arriba && sy < abajo) return;
  const bx = limita(sx, m, VW - m), by = limita(sy, arriba, abajo), a = Math.atan2(sy - by, sx - bx);
  c.save(); c.translate(bx, by); c.rotate(a); c.globalAlpha = alfa;
  forma(c, poli(13, 0, -7, -11, -2, 0, -7, 11), color, 3);
  c.restore();
}
// la palanca que aparece bajo el dedo, las flechas del borde y el pincel o el cuentagotas en el taller (en píxeles de pantalla)
function pintaEncima(c, t) {
  if (!TALLER.abierto && J.fase === 'caza' && J.yo && !extraOn('apagon')) {      // Apagón total: sin pistas en pantalla
    for (const f of FX.lista) if (f.k === 'onda') flechaBorde(c, f.x, f.y, '#ffcb3d', Math.min(1, (1 - f.t / f.dur) * 2));
    if (J.yo.clase === 'camaleon') for (const h of J.cazadores) { const d = lejos(h.x, h.y, J.yo.x, J.yo.y); if (!h.fuera && h.balas > 0 && d < 620) flechaBorde(c, h.x, h.y - 26, h.alerta >= 1 ? '#ff4b5c' : '#6fa8ff', limita(1.25 - d / 620, 0.25, 1)); }
  }
  const p = ENTRADA.palanca;
  if (p && !TALLER.abierto) {
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy) || 1, f = Math.min(44, d);
    c.globalAlpha = 0.5; c.fillStyle = 'rgba(255,246,234,0.25)'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(p.x0, p.y0, 46, 0, TAU); c.fill(); c.stroke();
    c.globalAlpha = 0.85; c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(p.x0 + dx / d * f, p.y0 + dy / d * f, 21, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1;
  }
  if (TALLER.abierto && TALLER.puntero) {
    const [x, y] = TALLER.puntero, r = TALLER.herr === 'gota' ? 5 : TALLER.radio * CAM.z;
    const cuadrado = TALLER.cabezal === 'cuadrado' && (TALLER.herr === 'pincel' || TALLER.herr === 'linea');      // el cursor es la punta elegida
    const forma = () => { c.beginPath(); if (cuadrado) c.rect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2); else c.arc(x, y, r + 1, 0, TAU); };
    c.lineWidth = 3; c.strokeStyle = 'rgba(32,16,44,0.9)'; forma(); c.stroke();
    c.lineWidth = 1.4; c.strokeStyle = '#fff'; forma(); c.stroke();
    if (TALLER.herr === 'gota') { c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.stroke(); }
  }
}

// un camaleón ya congelado (o congelándose) se comporta como el suelo al dibujar el orden de las cosas
const esSuelo = e => e.clase === 'camaleon' && !e.fuera && e.hielo > 0.3;
// mientras los colados se pintan, los becarios no ven nada fuera de su sala de espera
// el PvP, antes de abrirse la barrera: el becario solo ve su sala, con la pared de frente que tiene encima (el cartel de «Recursos Humanos», la del vestíbulo…) y el canto del muro que la rodea
function tapaFueraDeSala(c, x0, y0, vw, vh) {
  const z = salaEspera(); if (!z) return;
  const zi = ZONAS.indexOf(z); let arriba = z.py;
  for (let y = Math.max(0, z.y - ALTO_CARA); y < z.y; y++) for (let x = z.x; x < z.x + z.w; x++) if (ZONA_DE[y * MW + x] === zi && GRID[y * MW + x] === CARA) arriba = Math.min(arriba, y * CEL);
  const r = 10;      // lo que sobresale el contorno del canto (paredes.js); por arriba más: carteles y máquinas asoman sobre la pared
  ponMundo(c); c.fillStyle = '#0b0718'; c.beginPath(); c.rect(x0 - 60, y0 - 60, vw + 120, vh + 120); c.rect(z.px - r, arriba - 28, z.pw + 2 * r, z.py + z.ph - arriba + r + 28); c.fill('evenodd');
}
// el becario con linterna se repinta encima de la oscuridad: los muebles que tiene DELANTE (columnas, pilares, coches…) se vuelven a
// pintar encima de él, solo dentro de su caja, para que pase por detrás igual que los colados
function repintaDelante(c, e, cosas) {
  const bx = e.x - 46, by = e.y - 124, bw = 92, bh = 140;
  const oy = e.ordenY ?? e.y; let hay = false;
  for (const k of cosas) {
    if (!k.T || k.vuela || k.ordenY <= oy) continue;
    const d = k.dib;
    if (d.x0 > bx + bw || d.x0 + d.w < bx || d.y0 > by + bh || d.y0 + d.h < by) continue;
    if (!hay) { c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip(); hay = true; }
    c.drawImage(k.dibujo.cv, d.x0, d.y0, d.w, d.h);
  }
  if (hay) c.restore();
}

// el suelo: el mapa entero, o las capas de atrás del taller
function dibujaFondo(c, capas, x0, y0, vw, vh) {
  if (capas) c.drawImage(TALLER.detras, 0, 0);
  else {
    c.fillStyle = COLOR_MURO; c.fillRect(0, 0, cv.width, cv.height);
    const sx = Math.max(0, x0), sy = Math.max(0, y0), sw = Math.min(ANCHO, x0 + vw) - sx, sh = Math.min(ALTO, y0 + vh) - sy;
    ponMundo(c);
    if (sw > 0 && sh > 0) c.drawImage(MAPA.fondo, sx * ESC_FONDO, sy * ESC_FONDO, sw * ESC_FONDO, sh * ESC_FONDO, sx, sy, sw, sh);
  }
}
// todo lo que se pinta entre el suelo y la oscuridad, sin ordenar
function dibujaJunta(c, capas, x0, y0, vw, vh) {
  const cosas = [];
  if (!capas) for (const m of MAPA.porY) if (m.dib.x0 < x0 + vw && m.dib.x0 + m.dib.w > x0 && m.dib.y0 < y0 + vh && m.dib.y0 + m.dib.h > y0) cosas.push(m);
  for (const e of J.entes) if (dibujaEntra(e, x0, y0, vw, vh)) cosas.push(e);
  talentosCosas(cosas, x0, y0, vw, vh);      // los señuelos pintados (talentos-efectos.js)
  for (const m of MASC.lista) if (m.x > x0 - 40 && m.x < x0 + vw + 40 && m.y > y0 - 10 && m.y < y0 + vh + 40) cosas.push(m);      // las mascotas del armario (mascotas.js)
  for (const e of PRACTICA.munecos) cosas.push(e);      // los camaleones de prácticas de la sala de espera
  dibujaJuntaPuertas(cosas);
  return cosas;
}
// ¿cae este personaje en el encuadre (con margen)? Sin los que llevan fuera más de 3 s ni los ocultos de «Ida y vuelta»
const dibujaEntra = (e, x0, y0, vw, vh) => !(e.fuera && e.tFuera > 3) && !idaOculto(e) && e.x > x0 - 60 && e.x < x0 + vw + 60 && e.y > y0 - 20 && e.y < y0 + vh + 90;
// la puerta del mapa, las barreras de Mi escenario y los portazos de los fantasmas: se ordenan con los demás por su borde de abajo
function dibujaJuntaPuertas(cosas) {
  if (PUERTA.abierta < 1) cosas.push(COSA_PUERTA);
  if (BARRERAS.length && PUERTA.abierta < 1 && J.fase !== 'sala') for (const b of BARRERAS) cosas.push({ y: b.y + b.h, puerta: true, barrera: b });      // Mi escenario (barreras.js)
  for (const z of FPZ.lista) if (z.k === 'portazo') cosas.push({ y: z.p.y + z.p.h, puerta: true, portazo: z });      // el portazo de un fantasma (fantasma-efectos.js)
}
// el orden de pintado: de atrás adelante, con los congelados como «parte del suelo»
function dibujaOrden(cosas) {
  // un camaleón congelado es «parte del suelo»: quien pase por detrás de él se pinta ENCIMA, no debajo. Si no, su pintura
  // de suelo quedaría sobre el becario y dejaría ver su silueta recortada (y sería facilísimo encontrarlo).
  for (const k of cosas) k.ordenY = k.y;
  for (const k of cosas) {
    if (k.T || k.puerta || k.armario || !esSuelo(k)) continue;
    for (const o of cosas) {
      if (o === k || o.T || o.puerta || o.armario || esSuelo(o) || o.y >= k.y) continue;
      if (Math.abs(o.x - k.x) < CAJA_W && k.y - o.y < CAJA_H + 4) o.ordenY = Math.max(o.ordenY, k.y + 0.5);
    }
  }
  cosas.sort((a, b) => a.ordenY - b.ordenY);
  cosas.sort((a, b) => a.ordenY - b.ordenY);
}
function dibujaCosas(c, t, cosas) {
  for (const k of cosas) {
    if (k.T) { if (!k.vuela) c.drawImage(k.dibujo.cv, k.dib.x0, k.dib.y0, k.dib.w, k.dib.h); }      // vuela: el coche del jefe en pleno salto (dibujo-roaster.js lo pinta en el aire)
    else if (k.puerta) { if (k.portazo) pintaPortazo(c, t, k.portazo); else if (k.barrera) pintaBarrera(c, t, k.barrera); else pintaPuerta(c, t); }
    else if (k.mascota) pintaMascota(c, k);
    else if (k === J.yo && TALLER.abierto) pintaYoEnTaller(c, k, t);
    else if (k.invis > 0) { if (k !== J.yo) continue; pintaAlubia(c, k, t, k.invis < 2 && Math.sin(t * 18) > 0 ? 0.65 : 0.3); c.globalAlpha = 1; }      // granada: nadie lo ve (ni becarios ni otros colados); solo él, como un fantasma
    else { pintaAlubia(c, k, t); c.globalAlpha = 1; }
  }
}
// la luz y los velos de la caza
function dibujaLuz(c, t, cosas) {
  if (!TALLER.abierto) {
    ponMundo(c); eventosPintaEncima(c, t); pintaLuces(c); ponMundo(c);
    for (const e of J.cazadores) if (conLuz(e)) { pintaAlubia(c, e, t); c.globalAlpha = 1; repintaDelante(c, e, cosas); }      // el haz nace DETRÁS del becario: se repinta encima del velo y del borde del cono
    eventosPintaVelo(c, t); talentosPintaLuz(c, t); ponMundo(c); pintaOtrosFantasmas(c, t);
  }
}

function dibuja(t) {
  const c = ctx; calculaVista();
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const x0 = -CAM.ox / CAM.esc, y0 = -CAM.oy / CAM.esc, vw = cv.width / CAM.esc, vh = cv.height / CAM.esc, capas = TALLER.abierto && TALLER.capas;
  dibujaFondo(c, capas, x0, y0, vw, vh);
  ponMundo(c);
  pintaFxSuelo(c); pintaSenuelos(c); eventosPintaSuelo(c, t); botePinta(c, t);
  // muebles, puerta y personajes, de atrás adelante
  const cosas = dibujaJunta(c, capas, x0, y0, vw, vh);
  dibujaOrden(cosas);
  fpPintaSuelo(c, t);      // los charcos de los fantasmas, en el suelo (fantasma-efectos.js)
  dibujaCosas(c, t, cosas);
  if (capas) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(TALLER.delante, 0, 0); ponMundo(c); }
  fpPintaNubes(c, t);      // el vaho de los fantasmas, encima de los personajes y debajo de la oscuridad
  dibujaLuz(c, t, cosas);
  ponMundo(c); pintaFx(c); pintaMarcas(c, t); pintaBalizas(c, t); idaPinta(c); talentosPinta(c, t); pintaChat(c, t); salaVivaNombres(c);
  if (J.pvp && J.yo && J.yo.clase === 'cazador' && (J.fase === 'prep' || J.fase === 'cuenta') && !capas) tapaFueraDeSala(c, x0, y0, vw, vh);
  c.setTransform(DPR, 0, 0, DPR, 0, 0); pintaEncima(c, t);
}

;
// Fans of Rouflage (prototipo) · EL TALLER: el modo de pintarse. La cámara se acerca a tu galleta y se pinta con el dedo (o el ratón):
// tocar el suelo coge su color (cuentagotas) y arrastrar sobre el cuerpo lo pinta, con cuatro gordos de pincel. También hay figuras
// (línea, cuadrado, círculo: se arrastra de un punto a otro), una paleta con los colores del mapa y la postura en la que te
// congelas. Con el CALCO puesto la piel se ve medio transparente para seguir el dibujo del suelo. Mientras tanto, el fondo se vuelve a pintar ampliado (dos capas: lo de detrás
// y los muebles de delante) para que se vea nítido de cerca.
'use strict';

const RADIOS = [0.7, 2.2, 4.5, 8];   // muy fino (para detalles), fino, medio y gordo
const FIGURAS = ['linea', 'cuadro', 'circulo'];
const TALLER = { plegado: false, abierto: false, herr: 'pincel', radio: RADIOS[2], cabezal: 'redondo', figura: null, color: BLANCO_PIEL, recientes: [BLANCO_PIEL], calco: true,
  cam: [0, 0, 1], capas: false, fija: null, detras: null, delante: null, trazo: null, duda: null, puntero: null, sucio: 0 };

function abreTaller() {
  const yo = J.yo;
  if (TALLER.abierto || !yo || yo.fuera || yo.clase !== 'camaleon' || (J.fase !== 'prep' && J.fase !== 'caza' && J.fase !== 'sala') || J.pausa) return;
  yo.vx = yo.vy = 0; yo.x = Math.round(yo.x); yo.y = Math.round(yo.y); yo.moviendo = false;
  if (J.fase !== 'paseo') lienzoBlanco(yo);      // el papel del armario se va: a pintarse en blanco (armario.js)
  TALLER.abierto = true; TALLER.capas = false; TALLER.trazo = null; TALLER.figura = null; TALLER.duda = null; TALLER.puntero = null; if (TALLER.herr !== 'senuelo') TALLER.herr = 'pincel';      // el señuelo se queda puesto hasta que lo vuelvas a apretar
  ENTRADA.palanca = null; ENTRADA.toques.clear(); TMENU.volar = null; if (!TMENU.sec && !(SAVE.tuto && SAVE.tuto.bcam)) TMENU.sec = 'color';   // con el tutorial a medias, la bandeja de color abierta (el bocadillo señala el cuentagotas)
  muestraTaller(true); encuadraTaller(); mideTaller(); play('select');
}
// dónde tiene que ponerse la cámara para que la alubia quede grande en el hueco que deja el panel de herramientas
function encuadraTaller() {
  const yo = J.yo, p = document.getElementById('taller').getBoundingClientRect(), deLado = matchMedia('(orientation: landscape) and (max-height: 520px)').matches;   // móvil tumbado: el panel va a un lado
  const h = !deLado && huecoMenuPintar(), arriba = h ? h.arriba : 66;      // con los menús nuevos, el medidor va arriba y en B hay columnas a los lados
  const libreW = deLado ? VW - p.width : VW - (h ? h.lados : 0), libreH = deLado ? VH - arriba : VH - p.height - arriba;
  // con el señuelo la cámara se abre para ver todo hasta donde llega el brazo (se pinta lejos de uno, no encima)
  // señuelo: la vista de entrada abarca el área entera del brazo (el panel puede tapar parte del área: se mueve la cámara con el ratón o los dedos)
  const z = TALLER.herr === 'senuelo' ? limita(Math.min(libreW, Math.max(libreH, 0.62 * (VH - arriba))) / (alcanceSen(J.yo) * 2 + 16), 0.3, 2.4) : limita(Math.min(libreW / (CAJA_W + 36), libreH / (CAJA_H + 26)), 2.4, 7.5);
  const sx = deLado ? libreW / 2 : VW / 2, sy = arriba + libreH / 2;
  TALLER.libre = [sx, sy, libreW, libreH]; if (TALLER.herr === 'senuelo') SENCAM.z0 = z;   // la vista de entrada es la del área entera: de ahí solo se acerca
  TALLER.cam = [yo.x - (sx - VW / 2) / z, yo.y - 26 - (sy - VH / 2) / z, z];
  TALLER.capas = false;
}
// cuando la cámara ya ha llegado, se pinta el fondo ampliado una sola vez
function preparaCapas() {
  const yo = J.yo;
  CAM.x = TALLER.cam[0]; CAM.y = TALLER.cam[1]; CAM.z = TALLER.cam[2]; CAM.tiembla = 0;
  TALLER.capas = false; calculaVista(); TALLER.fija = [CAM.ox, CAM.oy, CAM.esc];
  const R = { x0: -CAM.ox / CAM.esc - 2, y0: -CAM.oy / CAM.esc - 2, x1: (cv.width - CAM.ox) / CAM.esc + 2, y1: (cv.height - CAM.oy) / CAM.esc + 2 };
  const cerca = m => m.dib.x0 < R.x1 && m.dib.x0 + m.dib.w > R.x0 && m.dib.y0 < R.y1 && m.dib.y0 + m.dib.h > R.y0;
  let g;
  [TALLER.detras, g] = lienzo(cv.width, cv.height); ponMundo(g); pintaMundo(g, R);
  for (const m of MAPA.porY) if (m.y <= yo.y && cerca(m)) pintaMueble(g, m);
  [TALLER.delante, g] = lienzo(cv.width, cv.height); ponMundo(g);
  for (const m of MAPA.porY) if (m.y > yo.y && cerca(m)) pintaMueble(g, m);
  TALLER.capas = true;
}
function cierraTaller() {
  if (!TALLER.abierto) return;
  TALLER.abierto = false; TALLER.capas = false; TALLER.detras = TALLER.delante = null; TALLER.trazo = null; TALLER.figura = null; TALLER.duda = null; TALLER.puntero = null;
  const yo = J.yo; if (yo) { mideCamuflaje(yo); yo.pasos.length = Math.min(yo.pasos.length, 4); if (J.pvp && yo.congelado) rfpCongela(yo); }   // por internet, si te retocas congelado, los demás reciben la piel nueva
  muestraTaller(false);
}
// cada fotograma: espera a que la cámara llegue para pintar las capas, y mide el camuflaje mientras se pinta (sin pasarse)
function avanzaTaller(dt) {
  if (!TALLER.abierto) return;
  if (!TALLER.capas) {
    const [tx, ty, tz] = TALLER.cam;
    if (Math.abs(CAM.z - tz) < tz * 0.004 && Math.abs(CAM.x - tx) < 0.3 && Math.abs(CAM.y - ty) < 0.3) preparaCapas();
  }
  senCamTeclas(dt);
  refrescaRapida();
  if (TALLER.sucio > 0) { TALLER.sucio -= dt; if (TALLER.sucio <= 0) mideTaller(); }
}
function mideTaller() { if (J.yo) pintaMedidor(mideCamuflaje(J.yo)); }

function cogeColor(x, y) {
  const color = cuentagotas(x, y);
  ponColor(color); TALLER.herr = 'pincel';
  fxAro(x, y, color); play('gota'); refrescaTaller();
}
// la pintura es de bote, no de pantalla: cada color que coges sale con un pelín de tono distinto (así el 100 % exacto cuesta). El blanco se queda blanco
function colorDeBote(color) {
  if (color === BLANCO_PIEL) return color;
  const [r, g, b] = hexRgb(color), t = rand(-4, 4);
  return rgbHex(limita(r + t, 0, 255), limita(g + t, 0, 255), limita(b + t * 0.8, 0, 255));
}
function ponColor(color) {
  color = colorDeBote(color);
  TALLER.color = color;
  const i = TALLER.recientes.indexOf(color); if (i > 0) TALLER.recientes.splice(i, 1);
  if (i !== 0) { TALLER.recientes.splice(1, 0, color); TALLER.recientes.length = Math.min(TALLER.recientes.length, 7); }   // el blanco se queda siempre el primero
}

/* ---------- el dedo o el ratón sobre el lienzo ---------- */
// Un toque suelto fuera del cuerpo coge el color de ese punto; arrastrar pinta siempre (aunque el trazo empiece fuera: así se
// puede repasar el borde sin cambiar de color sin querer). Con el cuentagotas elegido, cualquier toque coge color.
const enCaja = (yo, x, y) => [x - (yo.x - PIE_X), y - (yo.y - PIE_Y)];
function empiezaTrazo(id, bx, by) {
  const yo = J.yo; guardaPaso(yo); TALLER.trazo = { id, x: bx, y: by };
  trazo(yo, bx, by, bx, by, TALLER.radio, TALLER.color, TALLER.cabezal); yo.pintado = true; TALLER.sucio = 0.2; play('pincel');
}
function tallerAbajo(ev) {
  if (senCamPuntero(ev, 'abajo')) return;
  const yo = J.yo, [x, y] = aMundo(ev.clientX, ev.clientY);
  TALLER.puntero = [ev.clientX, ev.clientY]; TALLER.duda = null;
  if (TALLER.herr === 'gota') { cogeColor(x, y); return; }
  if (TALLER.herr === 'senuelo') { senueloAbajo(ev.pointerId, x, y); return; }
  if (FIGURAS.includes(TALLER.herr)) { const [bx, by] = enCaja(yo, x, y); TALLER.figura = { id: ev.pointerId, x0: bx, y0: by, x1: bx, y1: by }; return; }
  if (!dentroDeAlubia(yo, x, y, TALLER.radio + 1.5)) { TALLER.duda = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x, y }; return; }   // ¿toque o trazo? se sabe al mover o soltar
  const [bx, by] = enCaja(yo, x, y); empiezaTrazo(ev.pointerId, bx, by);
}
function tallerMueve(ev) {
  if (senCamPuntero(ev, 'mueve')) return;
  TALLER.puntero = [ev.clientX, ev.clientY];
  const yo = J.yo, [x, y] = aMundo(ev.clientX, ev.clientY), [bx, by] = enCaja(yo, x, y), d = TALLER.duda;
  if (SEN.pinta && SEN.pinta.id === ev.pointerId) { senueloMueve(x, y); return; }
  const f = TALLER.figura; if (f && f.id === ev.pointerId) { f.x1 = bx; f.y1 = by; return; }
  if (d && d.id === ev.pointerId && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 9) { TALLER.duda = null; const [ix, iy] = enCaja(yo, d.x, d.y); empiezaTrazo(ev.pointerId, ix, iy); }
  const t = TALLER.trazo; if (!t || t.id !== ev.pointerId) return;
  trazo(yo, t.x, t.y, bx, by, TALLER.radio, TALLER.color, TALLER.cabezal); t.x = bx; t.y = by;
  if (TALLER.sucio <= 0) TALLER.sucio = 0.2;
  if (Math.random() < 0.06) play('pincel');
}
function tallerArriba(ev) {
  if (senCamPuntero(ev, 'arriba')) return;
  if (ev.pointerType !== 'mouse') TALLER.puntero = null;
  if (SEN.pinta && SEN.pinta.id === ev.pointerId) { senueloArriba(); return; }
  const f = TALLER.figura;
  if (f && f.id === ev.pointerId) {
    TALLER.figura = null;
    if (ev.type === 'pointerup' && Math.hypot(f.x1 - f.x0, f.y1 - f.y0) > 0.6) {
      const yo = J.yo; guardaPaso(yo); figura(yo, TALLER.herr, f.x0, f.y0, f.x1, f.y1, TALLER.radio, TALLER.color, TALLER.cabezal); yo.pintado = true; play('pincel'); mideTaller();
    }
    return;
  }
  const d = TALLER.duda;
  if (d && d.id === ev.pointerId) { TALLER.duda = null; if (ev.type === 'pointerup') cogeColor(d.x, d.y); }
  if (TALLER.trazo && TALLER.trazo.id === ev.pointerId) { TALLER.trazo = null; mideTaller(); }
}

/* ---------- los botones del panel ---------- */
// plegar el panel: se queda solo el medidor, el color y LISTO, para ver más el cuerpo (sobre todo en el móvil); la cámara se recoloca en el hueco que queda
function tallerPlegar() {
  TALLER.plegado = !TALLER.plegado; play('select'); refrescaTaller();
  if (TALLER.abierto) encuadraTaller();
}
function tallerHerramienta(h) {
  if (TALLER.herr === 'senuelo' && h !== 'senuelo') { pista(tr('Estás en señuelo: vuelve a pulsar SEÑUELO para usar otra herramienta'), 2.4); play('deny'); return; }      // fijado hasta volver a apretarlo
  TALLER.herr = TALLER.herr === h ? 'pincel' : h; if (TALLER.herr === 'senuelo') { tutoDi('cam-senuelo'); if (J.t >= PISTA.hasta) pista(tr('Zoom: rueda, + / - o pellizco. Mover cámara: WASD, botón derecho o dos dedos'), 3.2); } play('select'); refrescaTaller(); if (TALLER.abierto) encuadraTaller(); }      // el señuelo abre la cámara, el resto la cierra
function tallerRadio(i) { const antes = TALLER.herr; TALLER.radio = RADIOS[i]; if (TALLER.herr !== 'linea' && TALLER.herr !== 'senuelo') TALLER.herr = 'pincel'; play('select'); refrescaTaller(); if (antes !== TALLER.herr && TALLER.abierto) encuadraTaller(); }   // la línea usa el gordo del pincel
function tallerRellena() { const yo = J.yo; guardaPaso(yo); rellena(yo, TALLER.color); yo.pintado = true; play('cubo'); mideTaller(); }
// la pintura rápida: te pinta de golpe como un bot con maña (copia del fondo, con sus descuadres), una vez cada REGLAS.pintaRapida segundos. Luego se retoca a mano
function tallerRapida() {
  const yo = J.yo; if (!yo || !TALLER.abierto) return;
  if (yo.rapida > 0) { play('deny'); return; }
  guardaPaso(yo); pintaRapida(yo); brochazoEmpieza(); yo.pintado = true; yo.rapida = yo.hab === 'rapida' ? TALENTOS.rapidaEspera : REGLAS.pintaRapida; play('brochazo'); mideTaller(); refrescaTaller();
}
function tallerDeshace() { if (deshace(J.yo)) { play('pop'); mideTaller(); } else play('deny'); }
function tallerCalco() { TALLER.calco = !TALLER.calco; play('select'); refrescaTaller(); }
function tallerFigura(h) { tallerHerramienta(h); }
// el cabezal del pincel y de las líneas: redondo o cuadrado
function tallerCabezal(c) { TALLER.cabezal = c === 'cuadrado' ? 'cuadrado' : 'redondo'; play('select'); refrescaTaller(); }
// la postura en la que te congelas: la piel toma la forma nueva (lo pintado se queda donde coincide)
function tallerPostura(k) {
  const yo = J.yo; if (!yo) return;
  if (cambiaPostura(yo, k)) { yo.pz = null; play('select'); mideTaller(); } else play('select');
  refrescaTaller();
}
// la vista previa de una figura mientras se arrastra (sobre la galleta, sin salirse)
function pintaFiguraPrevia(c, yo) {
  const f = TALLER.figura; if (!f) return;
  c.save(); c.beginPath(); trazaAlubia(c, null, yo.postura); c.clip();
  c.translate(-PIE_X, -PIE_Y); trazaFigura(c, TALLER.herr, f.x0, f.y0, f.x1, f.y1);
  c.globalAlpha = 0.85;
  if (TALLER.herr === 'linea') { c.strokeStyle = TALLER.color; c.lineWidth = TALLER.radio * 2; c.lineCap = TALLER.cabezal === 'cuadrado' ? 'square' : 'round'; c.stroke(); } else { c.fillStyle = TALLER.color; c.fill(); }
  c.restore();
  // y su borde, para verla aunque el color sea casi el del suelo
  c.save(); c.translate(-PIE_X, -PIE_Y); trazaFigura(c, TALLER.herr, f.x0, f.y0, f.x1, f.y1);
  c.setLineDash([1.6, 1.6]); c.lineWidth = 0.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
}

/* ---------- la paleta: los colores de los suelos y las paredes del mapa (con lo que haya encima), calculados una vez al cargarlo ----------
   Antes eran los 18 que más se repetían y quedaban fuera muchos tonos (y casi todas las líneas finas: juntas de azulejos, rayas de alfombras).
   Ahora se eligen uno a uno los que cubren más trozos de mapa que todavía no tienen un color parecido en la paleta, hasta cubrir casi todo. */
const PALETA_MAX = 40, PALETA_PARECIDO = 13;      // hasta 13 de diferencia ni el medidor ni el ojo lo notan
let PALETA = null;
function olvidaPaleta() { PALETA = null; }   // al cambiar de mapa: la paleta sale de sus colores
function paletaDelMapa() {
  if (PALETA) return PALETA;
  const F = MAPA.px, cuenta = new Map(); let total = 0;
  for (let py = 0; py < ALTO; py += 2) for (let px = (py >> 1) & 1; px < ANCHO; px += 2) {
    const celda = GRID[((py / CEL) | 0) * MW + ((px / CEL) | 0)];
    if (celda !== SUELO && celda !== CARA) continue;   // solo suelos y paredes de frente: los muros por arriba no sirven para esconderse
    const i = (py * ANCHO + px) * 4, clave = ((F[i] >> 3) << 10) | ((F[i + 1] >> 3) << 5) | (F[i + 2] >> 3), v = cuenta.get(clave);
    if (v) { v.n++; v.r += F[i]; v.g += F[i + 1]; v.b += F[i + 2]; } else cuenta.set(clave, { n: 1, r: F[i], g: F[i + 1], b: F[i + 2] });
    total++;
  }
  // los tonos (sin las motas sueltas, que son mezclas de borde): su color medio y cuántos puntos tienen
  const tonos = [...cuenta.values()].filter(v => v.n >= 3).sort((a, b) => b.n - a.n).slice(0, 1600).map(v => ({ r: v.r / v.n, g: v.g / v.n, b: v.b / v.n, n: v.n, falta: true }));
  const cand = tonos.slice(0, 400), elegidos = [];
  let sinCubrir = tonos.reduce((s, t) => s + t.n, 0);
  while (elegidos.length < PALETA_MAX && sinCubrir > total * 0.01) {
    let mejor = null, gana = 0;
    for (const c of cand) {
      if (c.usado) continue;
      let g = 0; for (const t of tonos) if (t.falta && difColor(c.r, c.g, c.b, t.r, t.g, t.b) <= PALETA_PARECIDO) g += t.n;
      if (g > gana) { gana = g; mejor = c; }
    }
    if (!mejor || gana < total * 0.0008) break;      // lo que queda son motas que no merecen un hueco
    mejor.usado = true; elegidos.push([mejor.r, mejor.g, mejor.b]);
    for (const t of tonos) if (t.falta && difColor(mejor.r, mejor.g, mejor.b, t.r, t.g, t.b) <= PALETA_PARECIDO) { t.falta = false; sinCubrir -= t.n; }
  }
  // de oscuro a claro, para encontrar el tono enseguida
  elegidos.sort((a, b) => (a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11) - (b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11));
  return (PALETA = elegidos.map(([r, g, b]) => rgbHex(r, g, b)));
}

;
// Fans of Rouflage · LA CÁMARA DEL SEÑUELO: con la herramienta señuelo la cámara enfoca de entrada la zona a la que llega el brazo, y se puede
// hacer zoom (rueda del ratón o pellizco) y mover la cámara (dos dedos, o botón derecho/central del ratón) sin que se mueva el personaje.
// La cámara no sale de la zona del señuelo. Con un solo dedo o el botón izquierdo se sigue pintando.
'use strict';

const SENCAM = { toques: new Map(), gesto: false, pan: null, z0: 0.45, zMax: 3 };
const senCamActiva = () => TALLER.abierto && TALLER.herr === 'senuelo' && !!J.yo && !!TALLER.libre;

// pone la cámara del taller dentro de los límites: el punto del mundo que queda en el centro del hueco libre no sale del alcance del brazo
function senCamPon(x, y, z) {
  const yo = J.yo, [sx, sy, lw, lh] = TALLER.libre; z = limita(z, SENCAM.z0, SENCAM.zMax);
  let fx = x + (sx - VW / 2) / z, fy = y + (sy - VH / 2) / z;
  const cx = yo.x, cy = yo.y - 20, r = alcanceSen(yo) + 8, hw = lw / z / 2, hh = lh / z / 2;      // lo que se ve no sale del cuadrado del área del señuelo
  fx = hw >= r ? cx : limita(fx, cx - r + hw, cx + r - hw); fy = hh >= r ? cy : limita(fy, cy - r + hh, cy + r - hh);
  TALLER.cam = [fx - (sx - VW / 2) / z, fy - (sy - VH / 2) / z, z];
  TALLER.capas = false;      // el fondo congelado del taller (capas) ya no vale: la vista se repinta y, cuando la cámara llega, se vuelve a congelar
}
// zoom alrededor de un punto de la pantalla
function senCamZoom(px, py, factor) {
  const [x, y, z] = TALLER.cam, wx = x + (px - VW / 2) / z, wy = y + (py - VH / 2) / z, z2 = limita(z * factor, SENCAM.z0, SENCAM.zMax);
  senCamPon(wx - (px - VW / 2) / z2, wy - (py - VH / 2) / z2, z2);
}
function senCamPan(dx, dy) { const [x, y, z] = TALLER.cam; senCamPon(x - dx / z, y - dy / z, z); }

// devuelve true si el gesto es de la cámara y el taller no debe pintar con él
function senCamPuntero(ev, tipo) {
  if (!senCamActiva()) { SENCAM.toques.clear(); SENCAM.gesto = false; SENCAM.pan = null; return false; }
  const id = ev.pointerId, p = [ev.clientX, ev.clientY];
  if (tipo === 'abajo') {
    if (ev.pointerType === 'mouse' && ev.button !== 0) { SENCAM.pan = { id, x: p[0], y: p[1] }; return true; }
    SENCAM.toques.set(id, p);
    if (SENCAM.toques.size >= 2) { SEN.pinta = null; senueloFlush(); SENCAM.gesto = true; return true; }
    return false;
  }
  if (tipo === 'mueve') {
    if (SENCAM.pan && SENCAM.pan.id === id) { senCamPan(p[0] - SENCAM.pan.x, p[1] - SENCAM.pan.y); SENCAM.pan.x = p[0]; SENCAM.pan.y = p[1]; return true; }
    const antes = SENCAM.toques.get(id); if (!antes) return SENCAM.gesto;
    if (SENCAM.toques.size >= 2) {
      const [a, b] = Array.from(SENCAM.toques.values()), d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), c0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      SENCAM.toques.set(id, p);
      const [a1, b1] = Array.from(SENCAM.toques.values()), d1 = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]), c1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];
      senCamPan(c1[0] - c0[0], c1[1] - c0[1]); if (d0 > 8) senCamZoom(c1[0], c1[1], d1 / d0);
      return true;
    }
    SENCAM.toques.set(id, p); return SENCAM.gesto;
  }
  // arriba
  if (SENCAM.pan && SENCAM.pan.id === id) { SENCAM.pan = null; return true; }
  const estaba = SENCAM.toques.delete(id), gesto = SENCAM.gesto;
  if (!SENCAM.toques.size) SENCAM.gesto = false;
  return estaba && gesto;
}
// si la rueda está sobre el panel y el panel se desplaza (pantalla pequeña), se deja desplazar
function senCamPanelScroll(t) { const p = document.getElementById('taller'); return !!(p && t && p.contains(t) && p.scrollHeight > p.clientHeight + 2); }
// en el documento entero (no solo en el lienzo) para que la rueda funcione también sobre el HUD; el panel de herramientas sigue pudiendo desplazarse
document.addEventListener('wheel', ev => { if (!senCamActiva() || senCamPanelScroll(ev.target)) return; ev.preventDefault(); senCamZoom(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 33 : 1) * 0.0015)); }, { passive: false });
cv.addEventListener('contextmenu', ev => { if (TALLER.abierto) ev.preventDefault(); });

// con el teclado: WASD o flechas mueven la cámara y + / - (o Q / E) hacen zoom, mientras el señuelo está puesto
function senCamTeclas(dt) {
  if (!senCamActiva()) return;
  const t = ENTRADA.teclas, k = (...c) => c.some(x => t.has(x)), v = 520 * dt;
  const dx = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0), dy = (k('KeyS', 'ArrowDown') ? 1 : 0) - (k('KeyW', 'ArrowUp') ? 1 : 0);
  if (dx || dy) senCamPan(-dx * v, -dy * v);
  const zz = (k('Equal', 'NumpadAdd', 'KeyE') ? 1 : 0) - (k('Minus', 'NumpadSubtract', 'KeyQ') ? 1 : 0);
  if (zz) senCamZoom(TALLER.libre[0], TALLER.libre[1], Math.exp(zz * dt * 1.6));
}

;
// Fans of Rouflage · LOS MENÚS DE PINTAR: el jugador elige cómo quiere el panel del taller y se guarda en su partida (SAVE.menuPintar).
//   clásico: el panel de siempre (todo a la vista).
//   A · pestañas: cuatro pestañas por pasos (Postura, Color, Pincel, Formas) y abajo una barra fija con Deshacer, Calco, el color y LISTO.
//   B · lados: herramientas en una columna a la izquierda, tamaño y retoques a la derecha (donde caen los pulgares); abajo solo colores y LISTO.
//   C · bandejas: cinco botones grandes abajo; cada uno abre su bandeja encima y, al cerrarla, la galleta se ve más grande.
// No se duplica ningún botón: los de siempre (con sus onclick de interfaz.js) se cambian de sitio. En los tres nuevos, el medidor
// de camuflaje sube arriba, bajo el reloj, y la barra de tinta solo sale con el señuelo.
'use strict';

const MENUS_PINTAR = ['clasico', 'a', 'b', 'c'];
const TMENU = { id: 'clasico', sec: 'color', volar: null, listo: false, N: null, C: null };

const menuPintar = () => (MENUS_PINTAR.includes(SAVE.menuPintar) ? SAVE.menuPintar : 'clasico');
const elMenu = (tag, clase, hijos = []) => { const e = document.createElement(tag); if (clase) e.className = clase; e.append(...hijos); return e; };
function botonMenu(icono, texto, clase, accion) {
  const b = elMenu('button', clase); b.type = 'button';
  const i = document.createElement('i'); ponIcono(i, icono);
  const s = document.createElement('small'); s.textContent = tr(texto); s.dataset.es = texto;
  b.append(i, s); b.onclick = accion; return b;
}

// una sola vez: se apuntan los botones de siempre y su orden, y se crean los huecos y botones que usan los menús nuevos
function preparaMenusPintar() {
  ICONOS.postura = '<circle cx="12" cy="4.6" r="2.6" fill="currentColor"/><path d="M12 8v7.5M8.4 9.6v5.2M15.6 9.6v5.2M10.4 15.5v5.6M13.6 15.5v5.6" stroke-width="2.8"/>';
  ICONOS.menus = '<rect x="3.5" y="4" width="17" height="4" rx="1.5"/><rect x="3.5" y="10" width="17" height="4" rx="1.5"/><rect x="3.5" y="16" width="17" height="4" rx="1.5"/>';
  const T = E('taller'), Q = s => T.querySelector(s), QA = s => [...T.querySelectorAll(s)];
  const N = TMENU.N = {
    plegar: E('t-plegar'), medidor: Q('.t-medidor:not(.t-tinta)'), tinta: Q('.t-tinta'), ayuda: E('t-ayuda'), posturas: Q('.t-posturas'), herr: Q('.t-herr'),
    gota: E('t-gota'), radios: QA('.t-radio'), cabezales: QA('.t-cabezal'), cubo: E('t-cubo'), rapida: E('t-rapida'), figuras: QA('.t-figura'), senuelo: E('t-senuelo'),
    deshacer: E('t-deshacer'), calco: E('t-calco'), paleta: E('t-paleta'), colores: Q('.t-colores'), color: E('t-color'), recientes: E('t-recientes'), listo: E('t-listo'),
  };
  N.ordenTaller = [...T.children]; N.ordenHerr = [...N.herr.children]; N.ordenColores = [...N.colores.children];
  const C = TMENU.C = {};
  // la pestañita para elegir el menú (al lado de la de plegar)
  C.elige = elMenu('button', 't-menus'); C.elige.type = 'button'; C.elige.id = 't-menus';
  const ic = document.createElement('i'); ponIcono(ic, 'menus'); C.eligeTxt = document.createElement('b'); C.elige.append(ic, C.eligeTxt);
  C.elige.onclick = () => { play('select'); abreEligeMenu(); };
  C.arriba = elMenu('div', 't-arriba');
  C.nav = elMenu('div', 't-nav'); C.nav.setAttribute('role', 'tablist');
  C.cuerpo = elMenu('div', 't-cuerpo');
  C.sec = {}; for (const s of ['postura', 'color', 'pincel', 'formas']) { C.sec[s] = elMenu('div', 't-sec'); C.sec[s].dataset.sec = s; C.cuerpo.append(C.sec[s]); }
  C.filaColor = elMenu('div', 't-fila t-fila-color'); C.filaTam = elMenu('div', 't-fila t-fila-tam'); C.filaForma = elMenu('div', 't-fila t-fila-forma');
  C.barra = elMenu('div', 't-barra'); C.tira = elMenu('div', 't-tira');
  C.izq = elMenu('div', 't-riel t-izq'); C.der = elMenu('div', 't-riel t-der');
  C.volarPostura = elMenu('div', 't-volar t-volar-postura'); C.volarFormas = elMenu('div', 't-volar t-volar-formas');
  // al elegir algo dentro de un desplegable, se cierra (el onclick del botón ya ha hecho su trabajo)
  for (const v of [C.volarPostura, C.volarFormas]) v.addEventListener('click', e => { if (e.target.closest('button')) { TMENU.volar = null; refrescaMenuPintar(); } });
  // A: las pestañas por pasos
  C.tabs = [['postura', 'postura', '1 · Postura'], ['color', 'gota', '2 · Color'], ['pincel', 'pincel', '3 · Pincel'], ['formas', 'cuadro', '4 · Formas']]
    .map(([sec, ico, txt]) => { const b = botonMenu(ico, txt, 't-pest', () => { TMENU.sec = sec; play('select'); refrescaMenuPintar(); }); b.dataset.sec = sec; b.setAttribute('role', 'tab'); return b; });
  // B: los dos botones que abren desplegables
  C.bPostura = botonMenu('postura', 'Postura', 't-abre', () => { TMENU.volar = TMENU.volar === 'postura' ? null : 'postura'; play('select'); refrescaMenuPintar(); });
  C.bFormas = botonMenu('cuadro', 'Formas', 't-abre', () => { TMENU.volar = TMENU.volar === 'formas' ? null : 'formas'; play('select'); refrescaMenuPintar(); });
  // C: los botones grandes que abren su bandeja (el de color lleva dentro la muestra del color puesto)
  const bandeja = sec => () => { TMENU.sec = TMENU.sec === sec ? null : sec; play('select'); refrescaMenuPintar(); if (TALLER.abierto) encuadraTaller(); };
  C.cPostura = botonMenu('postura', 'Postura', 't-grande', bandeja('postura')); C.cPostura.dataset.sec = 'postura';
  C.cColor = botonMenu('gota', 'Color', 't-grande', bandeja('color')); C.cColor.dataset.sec = 'color'; C.cColor.querySelector('i').remove();
  C.cPincel = botonMenu('pincel', 'Pincel', 't-grande', bandeja('pincel')); C.cPincel.dataset.sec = 'pincel';
  TMENU.listo = true;
  ponMenuPintar(menuPintar(), false);
}

// coloca los botones según el menú elegido
function ponMenuPintar(id, guarda = true) {
  if (!TMENU.listo) return;
  if (!MENUS_PINTAR.includes(id)) id = 'clasico';
  const T = E('taller'), N = TMENU.N, C = TMENU.C;
  TMENU.id = id; TMENU.volar = null; TMENU.sec = 'color';
  if (guarda && SAVE.menuPintar !== id) { SAVE.menuPintar = id; guardaPartida(); }
  T.dataset.menu = id;
  for (const s of Object.values(C.sec)) s.textContent = '';
  for (const c of [C.arriba, C.nav, C.barra, C.tira, C.izq, C.der, C.volarPostura, C.volarFormas, C.filaColor, C.filaTam, C.filaForma]) c.textContent = '';
  if (id === 'clasico') {
    T.textContent = ''; T.append(C.elige, ...N.ordenTaller);
    N.herr.append(...N.ordenHerr); N.colores.append(...N.ordenColores);
  } else {
    T.textContent = '';
    C.arriba.append(N.medidor, N.tinta, N.ayuda);      // la ayuda se queda (oculta) para que refrescaTaller la encuentre
    if (id === 'a') {
      C.nav.append(...C.tabs);
      C.filaColor.append(N.gota, N.recientes);
      C.sec.postura.append(N.posturas); C.sec.color.append(C.filaColor, N.paleta);
      C.filaTam.append(...N.radios); C.sec.pincel.append(C.filaTam, elMenu('div', 't-fila t-fila-cab', N.cabezales));
      C.filaForma.append(...N.figuras, N.cubo, N.rapida, N.senuelo); C.sec.formas.append(C.filaForma);
      C.barra.append(N.deshacer, N.calco, N.color, N.listo);
      T.append(C.elige, N.plegar, C.arriba, C.nav, C.cuerpo, C.barra);
    } else if (id === 'b') {
      C.izq.append(C.bPostura, N.gota, C.bFormas, N.cubo, N.rapida, N.senuelo);
      C.der.append(...N.radios.slice().reverse(), ...N.cabezales, N.deshacer, N.calco);
      C.volarPostura.append(N.posturas); C.volarFormas.append(...N.figuras);
      C.tira.append(N.color, N.recientes, N.paleta);
      C.barra.append(C.tira, N.listo);
      T.append(C.elige, N.plegar, C.arriba, C.izq, C.der, C.volarPostura, C.volarFormas, C.barra);
    } else {
      C.filaColor.append(N.gota, N.recientes);
      C.sec.postura.append(N.posturas); C.sec.color.append(C.filaColor, N.paleta);
      C.filaTam.append(...N.radios, ...N.cabezales); C.filaForma.append(...N.figuras, N.cubo, N.rapida, N.senuelo);
      C.sec.pincel.append(C.filaTam, C.filaForma);
      C.cColor.prepend(N.color);
      C.nav.append(C.cPostura, C.cColor, C.cPincel, N.deshacer, N.listo);
      T.append(C.elige, N.plegar, C.arriba, N.calco, C.cuerpo, C.nav);      // en C no hay plegar (se cierra la bandeja), pero sigue ahí oculto
    }
  }
  refrescaMenuPintar();
  if (TALLER.abierto) { refrescaTaller(); encuadraTaller(); }
}

// lo que cambia con cada toque: pestaña o bandeja abierta, desplegables, botones encendidos y el nombre del menú en su pestañita
function refrescaMenuPintar() {
  if (!TMENU.listo) return;
  const T = E('taller'), C = TMENU.C, id = TMENU.id;
  T.dataset.sec = TMENU.sec || '';
  T.dataset.volar = TMENU.volar || '';
  T.classList.toggle('con-senuelo', TALLER.herr === 'senuelo');
  C.eligeTxt.textContent = id === 'clasico' ? tr('Menú') : tr('Menú') + ' ' + id.toUpperCase();
  C.elige.setAttribute('aria-label', tr('Elegir el menú de pintar'));
  for (const b of C.tabs) { const si = b.dataset.sec === TMENU.sec; b.classList.toggle('puesto', si); b.setAttribute('aria-selected', String(si)); }
  for (const b of [C.cPostura, C.cColor, C.cPincel]) { const si = b.dataset.sec === TMENU.sec; b.classList.toggle('abierto', si); b.setAttribute('aria-expanded', String(si)); }
  C.bPostura.classList.toggle('puesto', TMENU.volar === 'postura');
  C.bFormas.classList.toggle('puesto', TMENU.volar === 'formas' || FIGURAS.includes(TALLER.herr));
  // en C, el botón de pincel dice qué estás usando
  const nombres = { linea: 'Línea', cuadro: 'Cuadrado', circulo: 'Círculo', senuelo: 'Señuelo', gota: 'Color' }, tam = ['Muy fino', 'Fino', 'Medio', 'Gordo'][RADIOS.indexOf(TALLER.radio)] || 'Pincel';
  const s = C.cPincel.querySelector('small'), txt = nombres[TALLER.herr] || tam; s.dataset.es = txt; s.textContent = tr(txt);
  for (const sm of T.querySelectorAll('small[data-es]')) if (sm !== s) sm.textContent = tr(sm.dataset.es);
  // B: los desplegables salen al lado de su botón
  if (id === 'b' && TMENU.volar) {
    const boton = TMENU.volar === 'postura' ? C.bPostura : C.bFormas, v = TMENU.volar === 'postura' ? C.volarPostura : C.volarFormas, r = boton.getBoundingClientRect(), riel = C.izq.getBoundingClientRect();
    v.style.left = Math.round(riel.right + 6) + 'px'; v.style.top = Math.round(r.top - 6) + 'px';
  }
}

// la ventanita para elegir menú
function abreEligeMenu() {
  let caja = E('elige-menu');
  if (!caja) {
    caja = elMenu('div', 'elige-menu'); caja.id = 'elige-menu';
    caja.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === caja) cierraEligeMenu(); });
    const tarjeta = elMenu('div', 'elige-tarjeta'), h = elMenu('h3', 'ol'), p = elMenu('p');
    h.dataset.es = 'MENÚ DE PINTAR'; p.dataset.es = 'Elige cómo quieres las herramientas. Se guarda para tus próximas partidas.';
    const lista = elMenu('div', 'elige-lista');
    for (const [id, nombre, texto] of [['clasico', 'Clásico', 'Todo a la vista, como siempre.'], ['a', 'A · Pestañas', 'Cuatro pasos: postura, color, pincel y formas.'],
      ['b', 'B · A los lados', 'Herramientas a izquierda y derecha, donde caen los pulgares.'], ['c', 'C · Bandejas', 'Cinco botones grandes; cada uno abre su bandeja. Para jugar con una mano.']]) {
      const b = elMenu('button', 'elige-op'); b.type = 'button'; b.dataset.menu = id;
      const t = elMenu('b'), d = elMenu('span'); t.dataset.es = nombre; d.dataset.es = texto; b.append(t, d);
      b.onclick = () => { play('select'); ponMenuPintar(id); cierraEligeMenu(); };
      lista.append(b);
    }
    const cerrar = elMenu('button', 'boton peq'); cerrar.type = 'button'; cerrar.dataset.es = 'Cerrar'; cerrar.onclick = () => { play('select'); cierraEligeMenu(); };
    tarjeta.append(h, p, lista, cerrar); caja.append(tarjeta); document.body.append(caja);
  }
  for (const el of caja.querySelectorAll('[data-es]')) el.textContent = tr(el.dataset.es);
  for (const b of caja.querySelectorAll('.elige-op')) b.classList.toggle('puesto', b.dataset.menu === TMENU.id);
  caja.hidden = false;
}
function cierraEligeMenu() { const c = E('elige-menu'); if (c) c.hidden = true; }

// para encuadraTaller: lo que tapan arriba el medidor y, en B, las columnas de los lados (en vertical)
function huecoMenuPintar() {
  if (!TMENU.listo || TMENU.id === 'clasico') return null;
  const C = TMENU.C, arriba = C.arriba.getClientRects().length ? C.arriba.getBoundingClientRect().bottom + 8 : 66;
  const lados = TMENU.id === 'b' && C.izq.getClientRects().length && getComputedStyle(C.izq).position === 'fixed' ? Math.max(C.izq.getBoundingClientRect().right, VW - C.der.getBoundingClientRect().left) : 0;
  return { arriba, lados };
}

;
// Fans of Rouflage · EL TUTORIAL: jugando sin conexión (contra bots) salen, una sola vez cada uno, mensajes que enseñan las mecánicas en el momento en que
// sirven (también en el PvP, la primera vez), y al acabar se recomienda ganar con los dos bandos antes de entrar al PvP. Lo visto y las victorias se guardan en la partida (SAVE.tuto, SAVE.gana).
'use strict';

const TUTO_TEXTOS = {
  'cam-prep': ['Camaleón: toca PINTAR y copia los colores de lo que tienes detrás (o RÁPIDA, que te pinta como un bot y luego retocas). Cuanto más cerca del 100 %, menos te ven. Luego CONGÉLATE.', 9],
  'cam-senuelo': ['SEÑUELO: pinta garabatos en el suelo, lejos de ti, para que los becarios pierdan el tiempo mirándolos. Gasta tinta.', 8],
  'cam-caza': ['Quieto y callado. Cada cierto tiempo silbas sin querer. Si te ven, corre (el aguante dura unos segundos: parado se recupera) o lanza la granada de humo (una sola vez).', 10],
  'cam-grieta': ['La pintura se seca y se estropea: tu camuflaje baja poco a poco. Si te vas quedando corto, muévete y retoca (con cuidado).', 8],
  'mapa-turbo': ['El coche del jefe sopla aire cada rato: cuando le parpadeen los faros, apártate de los escapes y de las rejillas de los lados. Si estás congelado, no te mueve.', 9],
  'caz-prep': ['Cazador: solo ves lo que alumbra tu linterna. Practica con los camaleones de prácticas antes de que empiece la caza.', 9],
  'fantasma-col': ['Eres un fantasma: no te ven, pero puedes ayudar a los tuyos con el botón de abajo a la derecha. Cada vez que lo usas, cambia a otro poder.', 10],
  'fantasma-bec': ['Eres un fantasma: ayuda a tus compañeros becarios con el botón de abajo a la derecha. Cada vez que lo usas, cambia a otro poder.', 10],
  'caz-caza': ['Toca donde creas que hay un colado: acertar te devuelve la carta, fallar la gasta. Fíjate en las ondas de los silbidos.', 9],
};

function tutoDi(clave) {
  if (!TUTO_TEXTOS[clave]) return;      // también en el PvP: quien entra directo sin jugar contra bots aprende igual
  SAVE.tuto = SAVE.tuto || {}; if (SAVE.tuto[clave]) return;
  SAVE.tuto[clave] = 1; guardaPartida();
  const [texto, seg] = TUTO_TEXTOS[clave]; pista(tr(texto), seg);
}
// al cambiar de fase (la llama cambiaFase)
function tutoFase(f) {
  if (J.pvp || !J.yo) return;
  if (f === 'prep') bocadilloEmpieza();      // la primera vez con cada papel, los bocadillos (bocadillos.js) enseñan los botones uno a uno
}
// el PvP con desconocidos (BUSCAR PARTIDA) se desbloquea al JUGAR una partida contra bots con cada bando: no hace falta ganarla. Cuenta también
// quien ya ganó alguna o acabó los bocadillos de ese papel (los que jugaban antes de este cambio). Las salas con amigos y contra bots, siempre abiertas
const tutoJugado = m => !!((SAVE.jugado && SAVE.jugado[m]) || (SAVE.gana && SAVE.gana[m]) || (SAVE.tuto && SAVE.tuto[m === 'cazador' ? 'bcaz' : 'bcam']));
const tutoFaltan = () => ['camaleon', 'cazador'].filter(m => !tutoJugado(m));
const tutoRol = m => m === 'camaleon' ? tr('camaleón') : tr('cazador');
const tutoBoton = m => m === 'camaleon' ? tr('CAMALEÓN') : tr('CAZADOR');      // como se llaman los botones grandes de la pantalla de inicio
// al acabar una partida sin conexión: apunta que has jugado ese papel (y si ganaste) y devuelve la frase de consejo (o '')
function tutoFin(victoria) {
  if (J.pvp) return '';
  const antes = tutoFaltan().length;
  SAVE.jugado = SAVE.jugado || {}; SAVE.jugado[J.modo] = 1;
  if (victoria) { SAVE.gana = SAVE.gana || {}; SAVE.gana[J.modo] = 1; }
  guardaPartida();
  const f = tutoFaltan();
  return f.length ? tr('Juega también una partida de {rol} para desbloquear BUSCAR PARTIDA en el PvP.', { rol: tutoBoton(f[0]) }) : antes ? tr('¡PvP desbloqueado! Ya puedes BUSCAR PARTIDA.') : '';
}
// el consejo del menú del PvP
function tutoConsejoPvp() {
  const p = E('pvp-consejo'), f = tutoFaltan(); if (!p) return;
  p.hidden = !f.length;
  const b = E('b-pvp-buscar'), cerrado = f.length > 0 && !rfpSalaGuardada();      // si te dejaste una partida a medias, volver a ella siempre se puede
  if (b) { b.disabled = cerrado; b.classList.toggle('bloqueado', cerrado); }
  if (f.length) p.textContent = tr('Para desbloquear BUSCAR PARTIDA, juega en la pantalla de inicio una partida de {roles}.', { roles: f.map(tutoBoton).join(' ' + tr('y otra de') + ' ') });      // las del botón JUGAR CONTRA BOTS de aquí no cuentan: son salas en línea
}

;
// Fans of Rouflage · EL TUTORIAL CON BOCADILLOS: la primera vez que juegas contra bots con cada papel, un bocadillo señala el botón que toca
// (brilla en dorado y el resto se oscurece un poco) y espera a que lo hagas: pintarte, coger color, pintar el cuerpo, LISTO, congelarte, silbar…
// Los pasos solo informativos se cierran tocando el bocadillo o solos al rato. Se guarda al acabar cada papel (SAVE.tuto.bcam / bcaz); desde
// OPCIONES se puede repetir. Nunca sale en el PvP. Mientras hay bocadillo, la franja de pistas de abajo se calla (pistaDeAhora).
'use strict';

// cada paso: fase en la que sale, a qué apunta (selector, o null = al centro de la pantalla), el texto y cuándo se da por hecho
// (hecho(estado) → true; o `seg`: se cierra solo a los tantos segundos o al tocar el bocadillo)
const BOCADILLOS = {
  camaleon: [
    { fase: 'prep', a: '#b-pintar', t: '<b>¡PÍNTATE!</b> Toca aquí para pintarte con los colores del suelo que tienes detrás.', hecho: () => TALLER.abierto },
    { fase: 'prep', a: '#t-gota', t: '<b>CUENTAGOTAS</b>: tócalo y luego toca el suelo para coger su color.', empieza: s => { s.color = TALLER.color; }, hecho: s => TALLER.color !== s.color || !TALLER.abierto },
    { fase: 'prep', a: '#t-camo', t: 'Ahora pasa el dedo por tu cuerpo para pintarlo. Este número es tu <b>CAMUFLAJE</b>: cuanto más alto, menos te ven.', empieza: s => { s.camo = J.yo.camo || 0; }, hecho: s => (J.yo.camo || 0) >= s.camo + 8 || !TALLER.abierto, seg: 25 },
    { fase: 'prep', a: '#t-listo', t: 'Cuando te guste cómo has quedado, toca <b>LISTO</b>.', hecho: () => !TALLER.abierto },
    { fase: 'prep', a: '#b-congelar', t: '<b>CONGÉLATE</b>: te quedas quieto y desaparecen tu contorno y tus orejas. Solo queda la pintura.', hecho: () => J.yo.congelado },
    { fase: 'caza', a: '#e-silbo', t: 'Cada rato <b>SILBAS</b> sin querer y los becarios van a mirar. Aquí ves cuánto falta.', seg: 8 },
    { fase: 'caza', a: '#b-silbar', t: 'Si silbas tú cuando no hay becarios cerca, ese reloj vuelve a empezar. ¡Elige bien el momento!', empieza: s => { s.t0 = J.yo.silbido; }, hecho: s => J.yo.tSilbo > 0, seg: 12 },
    { fase: 'caza', a: '#b-granada', t: '¿Te han visto? La <b>GRANADA</b> te vuelve invisible un rato. Solo tienes una por partida.', seg: 8 },
  ],
  cazador: [
    { fase: 'prep', a: '#e-balas', t: 'Estas son tus <b>CARTAS DE DESPIDO</b>. Fallar gasta una; acertar te la devuelve.', seg: 8 },
    { fase: 'prep', a: null, t: 'Mientras los colados se pintan, <b>PRACTICA</b>: toca a los camaleones de prácticas que salen en la sala.', empieza: s => { s.n = PRACTICA.aciertos + J.cuenta.fallos; }, hecho: s => PRACTICA.aciertos + J.cuenta.fallos > s.n, seg: 20 },
    { fase: 'caza', a: null, t: '¡A buscar! <b>Toca</b> donde creas que hay un colado: busca colores que no casan y dibujos torcidos.', seg: 9 },
    { fase: 'caza', a: '#b-zoom', t: 'Con la <b>LUPA</b> (o pellizcando con dos dedos) te acercas para mirar de cerca. Vuelve a tocarla para alejarte.', empieza: s => { s.f = ZOOMC.f; }, hecho: s => ZOOMC.f !== s.f, seg: 10 },
    { fase: 'caza', a: '#e-quedan', t: 'Aquí ves cuántos colados <b>QUEDAN</b>. Las ondas de los silbidos te dicen por dónde andan.', seg: 8 },
  ],
};
const BOC = { lista: null, i: 0, estado: {}, t: 0, caja: null, foco: null, txt: '' };
const bocadilloActivo = () => !!(BOC.lista && BOC.caja && !BOC.caja.hidden);

function bocadilloPrepara() {
  if (BOC.caja) return;
  BOC.foco = document.createElement('div'); BOC.foco.className = 'foco-tuto'; BOC.foco.hidden = true;
  BOC.caja = document.createElement('div'); BOC.caja.className = 'bocadillo'; BOC.caja.hidden = true;
  BOC.caja.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (e.target.closest('.salta')) { bocadilloAcaba(true); return; }
    const p = BOC.lista && BOC.lista[BOC.i]; if (p && p.seg) bocadilloSigue();      // los pasos que solo cuentan algo se cierran al tocarlos
  });
  document.body.append(BOC.foco, BOC.caja);
}
// al empezar una partida contra bots (la llama tutoFase al entrar en 'prep')
function bocadilloEmpieza() {
  BOC.lista = null;
  if (J.pvp || !J.yo || J.fase === 'paseo') return;
  const rol = J.yo.clase, clave = rol === 'cazador' ? 'bcaz' : 'bcam';
  if (SAVE.tuto && SAVE.tuto[clave]) return;
  bocadilloPrepara();
  BOC.lista = BOCADILLOS[rol]; BOC.rol = clave; BOC.i = -1; bocadilloSigue();
}
function bocadilloSigue() {
  BOC.i++; BOC.t = 0; BOC.estado = {}; BOC.empezado = false; BOC.txt = '';
  if (!BOC.lista || BOC.i >= BOC.lista.length) bocadilloAcaba(false);
}
function bocadilloAcaba(saltado) {
  if (BOC.rol) { SAVE.tuto = SAVE.tuto || {}; SAVE.tuto[BOC.rol] = 1; guardaPartida(); }
  BOC.lista = null; if (BOC.caja) { BOC.caja.hidden = true; BOC.foco.hidden = true; }
  if (saltado) play('select');
}
// esconde el bocadillo y el foco
function bocadilloEsconde() { BOC.caja.hidden = BOC.foco.hidden = true; }
// ¿no toca enseñar nada ahora? (partida en línea, fuera de partida, sin jugador o eliminado)
function bocadilloFueraDeJuego() {
  if (!(J.pvp || J.fase === 'titulo' || J.fase === 'fin' || J.fase === 'paseo' || !J.yo || J.yo.fuera)) return false;
  if (J.fase === 'fin' || J.fase === 'titulo') BOC.lista = null;
  bocadilloEsconde(); return true;
}
// texto del paso: el aviso, el contador de pasos y, si se cierra tocándolo, el VALE
function bocadilloTexto(p) {
  return tr(p.t) + `<small><span>${tr('{n} de {t}', { n: BOC.i + 1, t: BOC.lista.length })}</span>` + (p.seg ? `<i>${tr('VALE')}</i>` : '') + `<u class="salta">${tr('Saltar tutorial')}</u></small>`;
}
// dónde: encima del botón (o debajo, si no cabe); sin botón, en el centro
function bocadilloColoca(el) {
  const vw = innerWidth, vh = innerHeight, r = BOC.caja.getBoundingClientRect();
  if (!el) {
    BOC.foco.hidden = true; BOC.caja.classList.remove('abajo'); BOC.caja.classList.add('centro');
    BOC.caja.style.left = (vw - r.width) / 2 + 'px'; BOC.caja.style.top = vh * 0.24 + 'px';
    return;
  }
  const b = el.getBoundingClientRect();
  Object.assign(BOC.foco.style, { left: (b.x - 6) + 'px', top: (b.y - 6) + 'px', width: (b.width + 12) + 'px', height: (b.height + 12) + 'px' }); BOC.foco.hidden = false;
  const x = limita(b.x + b.width / 2 - r.width / 2, 10, vw - r.width - 10), arriba = b.y - r.height - 26 > 8;
  BOC.caja.style.left = x + 'px'; BOC.caja.style.top = limita(arriba ? b.y - r.height - 26 : b.y + b.height + 26, 8, vh - r.height - 8) + 'px';      // nunca fuera de la pantalla
  BOC.caja.classList.toggle('abajo', !arriba); BOC.caja.style.setProperty('--flecha', limita(b.x + b.width / 2 - x, 22, r.width - 22) + 'px');
  BOC.caja.classList.remove('centro');
}
// cada fotograma (desde principal.js): coloca el bocadillo, mira si el paso está hecho y pasa al siguiente
function bocadilloAvanza(dt) {
  if (!BOC.lista || !BOC.caja) return;
  if (bocadilloFueraDeJuego()) return;
  const p = BOC.lista[BOC.i];
  const fase = J.fase === 'cuenta' ? 'prep' : J.fase;
  const tapado = J.pausa || document.querySelector('.pantalla:not([hidden])');
  if (!p || p.fase !== fase || tapado) { bocadilloEsconde(); if (p && p.fase === 'prep' && fase === 'caza') bocadilloSigue(); return; }
  const el = p.a ? document.querySelector(p.a) : null, seVe = !p.a || (el && el.offsetParent);
  if (!BOC.empezado) { if (!seVe) { bocadilloEsconde(); return; } BOC.empezado = true; if (p.empieza) p.empieza(BOC.estado); }      // empieza cuando se ve su botón
  // ¿ya está hecho? (se mira antes que si se ve el botón: al tocar PINTAR, por ejemplo, el botón se esconde)
  if (p.hecho && p.hecho(BOC.estado)) { play('select'); bocadilloSigue(); return; }
  BOC.t += dt;
  if (p.seg && BOC.t > p.seg) { bocadilloSigue(); return; }
  if (!seVe) { bocadilloEsconde(); return; }
  const txt = bocadilloTexto(p);
  if (BOC.txt !== txt) { BOC.txt = txt; BOC.caja.innerHTML = txt; }
  BOC.caja.hidden = false;
  bocadilloColoca(el);
}
// OPCIONES › Repetir tutorial
function bocadilloRepite() { SAVE.tuto = {}; guardaPartida(); avisa(tr('El tutorial saldrá otra vez en tu próxima partida contra bots'), 'bueno'); play('select'); }

;
// Fans of Rouflage (prototipo) · CONTROLES. Móvil: arrastrar en cualquier parte mueve (sale una palanca bajo el dedo) y, de cazador,
// un toque corto dispara a ese punto. Ordenador: WASD o flechas para andar, el ratón apunta la linterna y dispara, F pinta,
// Espacio congela, Q silba (las mismas teclas que el juego en el que se inspira). En el taller, el dedo o el ratón pintan.
'use strict';

const ENTRADA = { teclas: new Set(), toques: new Map(), palanca: null, raton: null, tactil: false };
const jugando = () => (J.fase === 'prep' || J.fase === 'caza' || J.fase === 'paseo' || J.fase === 'sala') && !J.pausa && J.yo && !J.yo.fuera;

// hacia dónde quiere andar el jugador: [x, y] entre -1 y 1
function vectorMueve() {
  const k = ENTRADA.teclas; let x = 0, y = 0;
  if (k.has('ArrowLeft') || k.has('KeyA')) x -= 1; if (k.has('ArrowRight') || k.has('KeyD')) x += 1;
  if (k.has('ArrowUp') || k.has('KeyW')) y -= 1; if (k.has('ArrowDown') || k.has('KeyS')) y += 1;
  if (x || y) { const n = Math.hypot(x, y); return [x / n, y / n]; }
  const p = ENTRADA.palanca;
  if (p) { const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy); if (d > 9) { const f = Math.min(1, d / 44); return [dx / d * f, dy / d * f]; } }
  return [0, 0];
}

// los botones de acción (PINTAR, CONGELAR, SILBAR, la habilidad…) responden al TOCAR, no al soltar: con otro dedo en la palanca el
// móvil no siempre manda el «click» del segundo dedo, y así se puede andar y usar una habilidad a la vez
// el «click» que el móvil manda detrás de un toque cae en lo que haya ahora bajo el dedo: si el botón ya actuó al tocar (PINTAR abre el taller y
// su LISTO sale justo ahí) ese click no debe pulsar otra cosa. Se tira si llega antes de 450 ms y no es del mismo botón.
const _toqueAccion = { t: -1e9, b: null };
window.addEventListener('click', e => { if (performance.now() - _toqueAccion.t < 450 && _toqueAccion.b && !_toqueAccion.b.contains(e.target)) { e.stopPropagation(); e.preventDefault(); _toqueAccion.t = -1e9; } }, true);
function botonAccion(b, fn) {
  if (!b) return;
  let tocado = -1e9;
  b.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') return; ev.preventDefault(); tocado = performance.now(); _toqueAccion.t = tocado; _toqueAccion.b = b; fn(); });
  b.onclick = () => { if (performance.now() - tocado > 700) fn(); };      // ratón y teclado (y el click que llega detrás del toque, que no repite)
}

cv.addEventListener('pointerdown', ev => {
  ev.preventDefault();
  if (ev.pointerType !== 'mouse') ENTRADA.tactil = true; else if (ENTRADA.tactil && ev.movementX !== undefined) ENTRADA.tactil = false;
  if (TALLER.abierto) { try { cv.setPointerCapture(ev.pointerId); } catch (_) { /* da igual */ } tallerAbajo(ev); return; }
  if (!jugando() && !espectando()) return;
  if (ev.pointerType === 'mouse') { ENTRADA.raton = [ev.clientX, ev.clientY]; if (ev.button === 0 && J.yo.clase === 'cazador') { const [x, y] = aMundo(ev.clientX, ev.clientY); disparaJugador(x, y, 4); } return; }
  try { cv.setPointerCapture(ev.pointerId); } catch (_) { /* da igual */ }
  ENTRADA.toques.set(ev.pointerId, { x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, t0: performance.now(), palanca: false });
  if (ENTRADA.toques.size >= 2 && zoomCazadorPinza(ENTRADA.toques)) { for (const t of ENTRADA.toques.values()) t.gesto = true; ENTRADA.palanca = null; }      // dos dedos de cazador: zoom
});
cv.addEventListener('pointermove', ev => {
  if (ev.pointerType === 'mouse') ENTRADA.raton = [ev.clientX, ev.clientY];
  if (TALLER.abierto) { tallerMueve(ev); return; }
  const t = ENTRADA.toques.get(ev.pointerId); if (!t) return;
  t.x = ev.clientX; t.y = ev.clientY;
  if (t.gesto) { zoomCazadorPinza(ENTRADA.toques); return; }
  if (!t.palanca && !ENTRADA.palanca && Math.hypot(t.x - t.x0, t.y - t.y0) > 10) { t.palanca = true; ENTRADA.palanca = t; }
});
function sueltaPuntero(ev) {
  if (TALLER.abierto) { tallerArriba(ev); return; }
  const t = ENTRADA.toques.get(ev.pointerId); if (!t) return;
  ENTRADA.toques.delete(ev.pointerId);
  if (t.gesto) { if (ENTRADA.toques.size < 2) ZOOMC.pinza = null; return; }      // el pellizco no dispara
  if (t === ENTRADA.palanca) ENTRADA.palanca = null;
  else if (ev.type === 'pointerup' && !t.palanca && performance.now() - t.t0 < 380 && Math.hypot(t.x - t.x0, t.y - t.y0) < 12 && jugando() && J.yo.clase === 'cazador') {
    const [x, y] = aMundo(t.x, t.y); disparaJugador(x, y, 9);
  }
}
cv.addEventListener('pointerup', sueltaPuntero);
cv.addEventListener('pointercancel', sueltaPuntero);
cv.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') { ENTRADA.raton = null; if (TALLER.abierto && !TALLER.trazo) TALLER.puntero = null; } });
cv.addEventListener('contextmenu', ev => ev.preventDefault());

// las teclas del taller de pintura (el escenario de dibujo) y las del juego: una tabla cada una
const cierraYSelecciona = () => { cierraTaller(); play('select'); };
const radioDe = ev => tallerRadio(+ev.code.slice(-1) - 1);
const TECLAS_TALLER = {
  KeyF: cierraYSelecciona, Enter: cierraYSelecciona, Escape: cierraYSelecciona,
  KeyI: () => tallerHerramienta('gota'), KeyR: () => tallerRellena(), KeyQ: () => tallerRapida(), KeyZ: () => tallerDeshace(), KeyC: () => tallerCalco(),
  Digit1: radioDe, Digit2: radioDe, Digit3: radioDe, Digit4: radioDe,
  KeyX: () => tallerCabezal(TALLER.cabezal === 'redondo' ? 'cuadrado' : 'redondo'),
  KeyL: () => tallerFigura('linea'), KeyB: () => tallerFigura('cuadro'), KeyO: () => tallerFigura('circulo'),
  Space: () => { cierraTaller(); accionCongelar(); },
};
const noEsBoton = ev => !ev.target.closest('button, a');
const TECLAS_JUEGO = {
  KeyF: () => accionPintar(),
  Space: ev => { if (noEsBoton(ev)) accionCongelar(); },
  KeyQ: () => accionSilbar(), Digit1: () => accionSilbar(),
  KeyE: () => accionHabilidad(), Digit2: () => accionHabilidad(),      // la habilidad elegida (talentos-partida.js; la granada si es esa)
  Enter: ev => { if (noEsBoton(ev)) accionListo(); },
  Escape: () => accionPausa(), KeyP: () => accionPausa(),
};
// el fantasma (el despedido que mira): su poder y su chivatazo (modos-fantasma.js); true si la tecla era suya
function teclaFantasma(ev) {
  if (!espectando() || !noEsBoton(ev)) return false;
  if (ev.code === 'Space' || ev.code === 'KeyQ') { accionPoder(); return true; }      // el poder del fantasma
  if (ev.code === 'KeyC') { accionChivato(); return true; }      // el chivatazo del fantasma
  return false;
}
function teclaAbajo(ev) {
  if (ev.repeat || ev.ctrlKey && ev.code !== 'KeyZ' || ev.metaKey && ev.code !== 'KeyZ' || ev.altKey) return;
  ENTRADA.teclas.add(ev.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code) && noEsBoton(ev)) ev.preventDefault();
  if (TALLER.abierto) { const t = TECLAS_TALLER[ev.code]; if (t) t(ev); return; }
  if (teclaFantasma(ev)) return;
  if (ev.code === 'KeyG' && gestoPuede()) { accionGesto(); return; }      // un gesto del armario (armario-partida.js)
  const t = TECLAS_JUEGO[ev.code]; if (t) t(ev);
}
window.addEventListener('keydown', teclaAbajo);
window.addEventListener('keyup', ev => ENTRADA.teclas.delete(ev.code));
window.addEventListener('blur', () => { ENTRADA.teclas.clear(); ENTRADA.palanca = null; ENTRADA.toques.clear(); });

// cada fotograma: lleva al jugador a donde quiere ir y apunta su linterna
function controlaJugador(dt) {
  const yo = J.yo; if (!yo) return;
  if (yo.fuera || (yo.clase === 'cazador' && yo.balas <= 0 && J.fase === 'caza')) { yo.vx = yo.vy = 0; if (espectando()) mueveFantasma(dt); return; }      // despedido: pasea como fantasma
  let [mx, my] = jugando() && !TALLER.abierto ? vectorMueve() : [0, 0];
  if (yo.congelado) {
    // congelado no se anda, pero un empujón sostenido de la palanca (o de las teclas) rompe el hielo: así se puede salir corriendo a tiempo
    if (Math.hypot(mx, my) > 0.6) { yo.tRompe = (yo.tRompe || 0) + dt; if (yo.tRompe > 0.22) { descongela(yo); yo.tRompe = 0; play('pop'); refrescaHud(true); } } else yo.tRompe = 0;
    if (yo.congelado) mx = my = 0;
  }
  yo.vx = mx; yo.vy = my;
  if (yo.clase !== 'cazador') return;
  yo.tApunta = Math.max(0, (yo.tApunta || 0) - dt);
  if (ENTRADA.raton && !ENTRADA.tactil) {          // con ratón, la linterna sigue al cursor
    const [x, y] = aMundo(ENTRADA.raton[0], ENTRADA.raton[1]); giraHacia(yo, Math.atan2(y - (yo.y - 6), x - yo.x), dt, 16);
    if (!(mx || my)) yo.mira = Math.cos(yo.dir) >= 0 ? 1 : -1;
  } else if (yo.tApunta <= 0 && (mx || my)) giraHacia(yo, Math.atan2(my, mx), dt, 9);   // con el dedo, hacia donde andas
}

// el jugador dispara (de cazador) a un punto del mundo
function disparaJugador(x, y, margen) {
  if (J.yo && J.yo.clase === 'cazador' && (J.fase === 'prep' || J.fase === 'caza') && !(SAVE.tuto && SAVE.tuto.disparo)) { SAVE.tuto = SAVE.tuto || {}; SAVE.tuto.disparo = 1; guardaPartida(); }      // ya sabe disparar: fuera el aro de «TOCA AQUÍ»
  if (J.fase === 'sala') { salaVivaDispara(x, y, margen); return; }      // la sala viva con amigos (sala-viva.js)
  if (J.fase === 'prep') { practicaDispara(x, y, margen); return; }      // en la sala de espera: las prácticas
  const yo = J.yo; if (J.fase !== 'caza' || !yo || yo.clase !== 'cazador' || yo.balas <= 0) return;
  if (yo.enfria > 0) { play('deny'); return; }
  if (!disparoAlcanza(yo, x, y)) return;
  yo.dir = Math.atan2(y - (yo.y - 6), x - yo.x); yo.mira = Math.cos(yo.dir) >= 0 ? 1 : -1; yo.tApunta = 0.7;
  fxDisparo(yo, x, y);
  if (J.pvp) { rfpDispara(x, y, margen); return; }      // por internet decide el anfitrión: el resultado llega en rfpAplicaTiro
  const k = J.camaleones.find(k => k !== yo.cuerpo && !k.fuera && !invisible(k) && dentroDeAlubia(k, x, y, margen));      // (en Ida y vuelta, tu cuerpo no cuenta)
  if (k) { despide(k, yo); yo.balas = Math.min(REGLAS.balas, yo.balas + 1); yo.enfria = REGLAS.enfria * 0.7; return; }
  fxMancha(x, y);
  if (disparoRozaAlQueCorre(x, y)) { yo.enfria = REGLAS.enfria * 0.7; play('gun'); return; }      // a quien va corriendo se le puede disparar sin gastar carta
  disparoFalla(yo, x, y, margen);
}
// ¿llega el tiro? Si no, lo dice (lejos o muro en medio) y no se dispara
function disparoAlcanza(yo, x, y) {
  const ox = yo.x, oy = yo.y - 6;
  if (lejos(ox, oy, x, y) > REGLAS.alcance) { pista(tr('Demasiado lejos: acércate más'), 1.6); play('deny'); return false; }
  // se dispara al suelo: si has tocado una pared de frente, cuenta el suelo que tiene al pie
  let sy = y; while (celdaEn(x, sy) === CARA) sy += CEL;
  if (celdaEn(x, sy) !== SUELO || !seVen(ox, oy, x, Math.min(sy, Math.max(y, Math.floor(sy / CEL) * CEL + 3)))) { pista(tr('Ahí no llegas: hay un muro en medio'), 1.6); play('deny'); return false; }
  return true;
}
// ¿hay alguien corriendo pegado al tiro fallido?
function disparoRozaAlQueCorre(x, y) {
  return J.camaleones.some(k => !k.fuera && !invisible(k) && k.hielo < 0.85 && (k.moviendo || k.movido > 0) && lejos(k.x, k.y - 24, x, y) < 60);
}
// el tiro no da a nadie: cuesta una carta, ciega un rato y avisa de qué se ha despedido (o de que no había nadie)
function disparoFalla(yo, x, y, margen) {
  yo.balas--; yo.ciego = REGLAS.ciego; yo.enfria = REGLAS.enfriaFallo; J.cuenta.fallos++; CAM.tiembla = 0.18; play('salpica'); play('deny');
  const m = MUEBLES.find(m => m.T.senuelo && x > m.dib.x0 + 8 && x < m.dib.x0 + m.dib.w - 8 && y > m.dib.y0 && y < m.y + 2);
  const sd = talSenueloEn(x, y, margen); if (sd) { talSenueloRompe(sd.id, yo); return; }      // un señuelo pintado (talentos)
  if (m) { J.cuenta.senuelos++; avisa(tr('Has despedido a {b}. Despido improcedente.').replace('{b}', tr(NOMBRE_SENUELO[m.t])), 'malo'); return; }
  avisa(tr('Ahí no había nadie. Despido improcedente: pierdes una carta.'), 'malo');
  if (J.camaleones.some(k => k !== yo.cuerpo && !k.fuera && !invisible(k) && lejos(k.x, k.y - 20, x, y) < 90)) avisa(tr('Caliente: hay alguien muy cerca de ahí'), 'aviso');   // una pista para no seguir a ciegas
}

;
// Fans of Rouflage · EL ZOOM DEL CAZADOR: de becario se puede acercar la cámara para mirar de cerca (o alejarla un poco). Pellizco con dos dedos,
// rueda del ratón, teclas + y −, o el botón de la lupa de la esquina, que pasa por tres niveles. El pellizco no dispara. Se recuerda en
// este navegador (rouflage-zoom-cazador). zoomJuego() (dibujo.js) lo multiplica.
'use strict';

const ZOOMC = { f: 1, min: 0.8, max: 2.2, niveles: [1, 1.4, 1.85], pinza: null };
try { const g = parseFloat(localStorage.getItem('rouflage-zoom-cazador')); if (g >= ZOOMC.min && g <= ZOOMC.max) ZOOMC.f = g; } catch (_) { /* sin guardar */ }

const zoomCazadorVale = () => J.fase !== 'titulo' && J.fase !== 'paseo' && J.modo === 'cazador' && !!J.yo && !TALLER.abierto;
function zoomCazadorPon(f) {
  ZOOMC.f = limita(f, ZOOMC.min, ZOOMC.max);
  try { localStorage.setItem('rouflage-zoom-cazador', ZOOMC.f.toFixed(2)); } catch (_) { /* sin guardar */ }
  const b = E('b-zoom'); if (b) b.classList.toggle('puesto', ZOOMC.f > 1.05);
}
// el botón de la lupa: 1 → 1,4 → 1,85 → 1
function zoomCazadorBoton() {
  const i = ZOOMC.niveles.findIndex(n => n > ZOOMC.f + 0.05);
  zoomCazadorPon(i < 0 ? ZOOMC.niveles[0] : ZOOMC.niveles[i]); play('select');
}
// el pellizco: lo llaman los controles con los dos dedos que hay en pantalla. Devuelve true si el gesto es del zoom
function zoomCazadorPinza(toques) {
  if (!zoomCazadorVale() || toques.size < 2) { ZOOMC.pinza = null; return false; }
  const [a, b] = Array.from(toques.values()), d = Math.hypot(a.x - b.x, a.y - b.y);
  if (!ZOOMC.pinza) ZOOMC.pinza = { d0: Math.max(20, d), f0: ZOOMC.f };
  else zoomCazadorPon(ZOOMC.pinza.f0 * d / ZOOMC.pinza.d0);
  return true;
}
cv.addEventListener('wheel', ev => { if (!zoomCazadorVale()) return; ev.preventDefault(); zoomCazadorPon(ZOOMC.f * Math.exp(-ev.deltaY * 0.0012)); }, { passive: false });
window.addEventListener('keydown', ev => {
  if (!zoomCazadorVale() || ev.repeat) return;
  if (ev.code === 'Equal' || ev.code === 'NumpadAdd' || ev.key === '+') zoomCazadorPon(ZOOMC.f * 1.15);
  else if (ev.code === 'Minus' || ev.code === 'NumpadSubtract' || ev.key === '-') zoomCazadorPon(ZOOMC.f / 1.15);
});
function preparaZoomCazador() { botonAccion(E('b-zoom'), zoomCazadorBoton); zoomCazadorPon(ZOOMC.f); }

;
// Fans of Rouflage · LAS PRÁCTICAS DE LOS CAZADORES: mientras los colados se pintan, en Recursos Humanos (la sala de espera de los
// becarios) aparecen camaleones de prácticas. Corren un momento, se esconden pintados a medias (se ven bien) y hay que dispararles
// con el mismo toque que en la caza. Al despedir a uno sale otro escondido en otro sitio. Fallar no gasta cartas. Cada
// PRACTICA_POR_CARTA aciertos dan una carta de despido extra, hasta REGLAS.balasExtra. No tiran granadas. Al acabar la preparación
// desaparecen todos. Son solo tuyos: no cuentan como colados y en el PvP los demás no los ven (al anfitrión solo se le avisa de
// cuántas extra has ganado, mensaje 'cg').
'use strict';

const PRACTICA_POR_CARTA = 3, PRACTICA_A_LA_VEZ = 2;
const PRACTICA = { activa: false, munecos: [], aciertos: 0, extra: 0, sig: 0 };

// un camaleón de prácticas: un colado de verdad, pero fuera de las listas de la partida
function practicaNuevo() {
  const z = salaEspera(), yo = J.yo; if (!z || !yo) return;
  const lejosDe = [[yo.x, yo.y], ...PRACTICA.munecos.filter(m => !m.fuera).map(m => [m.x, m.y])];
  const sitio = sitioLibre({ sala: z, lejosDe, min: 90, intentos: 300 }) || sitioLibre({ sala: z, intentos: 300 }); if (!sitio) return;
  const salida = sitioLibre({ sala: z, lejosDe: [[yo.x, yo.y]], min: 60, intentos: 200 }) || sitio;
  const e = nuevoEnte('camaleon', pick(Object.keys(NOMBRES)), tr('Camaleón de prácticas'), salida[0], salida[1]);
  J.entes.splice(J.entes.indexOf(e), 1); J.camaleones.splice(J.camaleones.indexOf(e), 1);
  cambiaPostura(e, posturaBot()); e.sitio = sitio; e.prisa = 1.15; e.tCorre = 0;
  PRACTICA.munecos.push(e);
}
// llega a su sitio (o se cansa de intentarlo) y se esconde pintado con poca maña: así se le encuentra
function practicaEsconde(e) {
  e.vx = e.vy = 0; pintaBot(e, 0.2); e.pintado = true;
  e.congelado = true; e.x = Math.round(e.x); e.y = Math.round(e.y); play('congela');      // sin congela(): no hay que avisar a nadie por internet
}

function practicaEmpieza() {
  practicaCierra();
  if (!J.yo || J.yo.clase !== 'cazador') return;
  Object.assign(PRACTICA, { activa: true, aciertos: 0, extra: 0, sig: 0.8 });
}
// se acabó el tiempo: desaparecen todos con una nubecita
function practicaCierra() {
  if (PRACTICA.activa) for (const e of PRACTICA.munecos) if (!e.fuera) fxSalpica(e.x, e.y - 24, '#fff6ea', 8);
  if (PRACTICA.activa) FX.suelo = FX.suelo.filter(f => !f.practica);      // los sellos y manchas de las prácticas también se van
  if (PRACTICA.activa && J.pvp && PRACTICA.extra > 0 && J.yo) rfpManda({ t: 'cg', n: PRACTICA.extra });      // al acabar las prácticas se repite lo ganado, por si el aviso se perdió
  PRACTICA.activa = false; PRACTICA.munecos.length = 0;
}

function practicaAvanza(dt) {
  if (!PRACTICA.activa) return;
  for (const e of PRACTICA.munecos) {
    if (!e.fuera && !e.congelado) {
      e.tCorre += dt;
      const dx = e.sitio[0] - e.x, dy = e.sitio[1] - e.y, d = Math.hypot(dx, dy);
      if (d < 6 || e.tCorre > 1.6) { if (d < 30 && cabe(e.sitio[0], e.sitio[1])) { e.x = e.sitio[0]; e.y = e.sitio[1]; } practicaEsconde(e); }
      else { e.vx = dx / d; e.vy = dy / d; }
    }
    avanzaEnte(e, dt);
  }
  PRACTICA.munecos = PRACTICA.munecos.filter(e => !e.fuera || e.tFuera < 3);
  PRACTICA.sig -= dt;
  if (PRACTICA.sig <= 0 && PRACTICA.munecos.filter(e => !e.fuera).length < PRACTICA_A_LA_VEZ) { practicaNuevo(); PRACTICA.sig = rand(0.3, 0.7); }
}

const marcaPractica = () => { const f = FX.suelo[FX.suelo.length - 1]; if (f) f.practica = true; };
// el cazador dispara en la sala de espera: a un camaleón de prácticas o al suelo (fallar no cuesta nada)
function practicaDispara(x, y, margen) {
  const yo = J.yo; if (!PRACTICA.activa || !yo || yo.clase !== 'cazador') return;
  if (yo.enfria > 0) return;
  const ox = yo.x, oy = yo.y - 6;
  if (lejos(ox, oy, x, y) > REGLAS.alcance) { pista(tr('Demasiado lejos: acércate más'), 1.6); play('deny'); return; }
  yo.dir = Math.atan2(y - oy, x - ox); yo.mira = Math.cos(yo.dir) >= 0 ? 1 : -1; yo.tApunta = 0.7;
  fxDisparo(yo, x, y); yo.enfria = 0.3;
  const k = PRACTICA.munecos.find(k => !k.fuera && dentroDeAlubia(k, x, y, margen + 4));
  if (!k) { fxMancha(x, y); marcaPractica(); play('salpica'); return; }
  k.fuera = true; k.tFuera = 2.2; k.congelado = false; k.hielo = 0;
  fxSello(k.x, k.y - 6); marcaPractica(); fxSalpica(k.x, k.y - 24, '#fff6ea', 10); play('diana');
  PRACTICA.aciertos++; PRACTICA.sig = Math.min(PRACTICA.sig, 0.25);      // frenético: enseguida sale otro
  if (PRACTICA.extra >= REGLAS.balasExtra) return;
  const falta = PRACTICA_POR_CARTA - PRACTICA.aciertos % PRACTICA_POR_CARTA;
  if (falta === PRACTICA_POR_CARTA) {
    PRACTICA.extra++; play('select');
    yo.balas = Math.min(REGLAS.balas, REGLAS.balasIni + PRACTICA.extra);
    if (J.pvp) rfpManda({ t: 'cg', n: PRACTICA.extra });
    if (PRACTICA.extra >= REGLAS.balasExtra) {
      // los bots se disfrazan enseguida: con las cartas al máximo no hay que esperar más (en el PvP, solo si todos los demás son bots)
      const solo = !J.pvp || (rfpSoyAnfitrion() && RFP.slots.filter(sl => sl.humano).length <= 1);
      if (solo && J.fase === 'prep') cambiaFase('cuenta'); else avisa(tr('¡Cartas al máximo! Sigue practicando hasta la caza'), 'bueno');
    } else avisa(tr('¡Carta de despido extra!'), 'bueno');
    refrescaHud(true);
  } else fxTexto(k.x, k.y - 70, `${PRACTICA_POR_CARTA - falta}/${PRACTICA_POR_CARTA}`, '#ffd34d');
}

;
// Fans of Rouflage · LOS MODOS DE JUEGO: un modo principal (Normal o Contagio) y unos extras que se encienden aparte (Apagón total), para las salas
// con amigos del PvP (el anfitrión los elige en la sala y el servidor se los cuenta a todos) y, para probar, en solitario con ?modo=contagio&extras=apagon.
// CONTAGIO: un colado despedido no se hace fantasma: le dan la camisa de becario, una linterna y dos cartas, y sale de Recursos Humanos a cazar a
// sus antiguos compañeros. APAGÓN TOTAL: la oficina mucho más oscura, la linterna más corta y estrecha, sin ranking en vivo, sin flechas ni ondas que
// delaten a nadie: solo el oído. Los fantasmas no pueden apagar linternas (ya está todo apagado) y su silbido falso se oye el doble.
'use strict';

const MODOS = {
  normal: { nombre: 'NORMAL', texto: 'Los colados se esconden, los becarios los buscan. Lo de siempre.' },
  contagio: { nombre: 'CONTAGIO', texto: 'Al despedirte te dan la camisa de becario: sales de Recursos Humanos a cazar a los tuyos.' },
  ida: { nombre: 'IDA Y VUELTA', texto: 'Todos se pintan y se esconden; luego todos salen de becario a cazar. Si encuentran tu cuerpo, fuera. Gana quien más puntos sume.' },
  retrato: { nombre: 'RETRATO ROBOT', texto: 'Los becarios ven la ficha de cada colado antes de salir. No hay bandos: gana quien más puntos sume.' },
};
const EXTRAS = {
  dia: { nombre: 'Jugar de día', texto: 'Con las luces encendidas: se ve toda la oficina, no solo lo que alumbra la linterna.', luz: true },
  apagon: { nombre: 'Apagón total', texto: 'Casi a oscuras, linterna corta, sin ranking ni pistas en pantalla: solo el oído.', luz: true },
  galeria: { nombre: 'Galería de disfraces', texto: 'Al acabar, cada colado sale en su pedestal y todos votan el mejor y el peor camuflaje.' },
  halcon: { nombre: 'Ojo de halcón', texto: 'Quedarse quieto dentro de la luz de un becario da muchos puntos; más cuanto más cerca. Gana quien se esconde a la vista.' },
  bufon: { nombre: 'El bufón', texto: 'Un colado es el bufón en secreto: solo gana si lo despiden en el último minuto. Antes, pierde.' },
  silbato: { nombre: 'Silbato caliente', texto: 'Un colado lleva un silbato que suena solo: pásaselo a otro tocándole antes de que explote.' },
  chivato: { nombre: 'Fantasmas chivatos', texto: 'Un fantasma puede chivarle una pista a un becario: si este despide a alguien en 20 s, el fantasma resucita.' },
  bote: { nombre: 'Llena el bote', texto: 'Hay gotas de pintura por el suelo: los colados ganan si llevan cinco al cubo de la cafetería.' },
  aguante: { nombre: 'Aguante infinito', texto: 'Los colados corren sin cansarse: sin barra de aguante: más pilla-pilla que escondite.' },
};
// LA LUZ de la partida: uno de tres, siempre uno marcado (se guarda como los extras: dia, apagon o ninguno)
const LUCES_SALA = [
  { k: 'dia', nombre: 'DÍA', texto: 'Luces encendidas: se ve toda la oficina, no solo lo que alumbra la linterna.' },
  { k: '', nombre: 'NORMAL', texto: 'De noche, como siempre: se ve lo que alumbran las linternas.' },
  { k: 'apagon', nombre: 'APAGÓN', texto: 'Casi a oscuras, linterna corta, sin ranking ni pistas en pantalla: solo el oído.' },
];
const luzDe = d => (d && d.x && d.x.dia) ? 'dia' : (d && d.x && d.x.apagon) ? 'apagon' : '';
// LAS REGLAS DE LA SALA: lo que el anfitrión ajusta además del modo y los extras. Van en el JSON de la sala
// (a = { s, c, b }: no hace falta tocar el servidor) y las versiones anteriores del juego las ignoran. La primera opción con `def` es la de siempre
const AJUSTES_SALA = {
  s: { nombre: 'SILBIDO', texto: 'Cada cuánto silban los colados a la fuerza. Silbar por gusto vuelve a empezar la cuenta.',
    opciones: [{ v: 28, nombre: 'CADA 28 s', def: true }, { v: 45, nombre: 'CADA 45 s' }, { v: 0, nombre: 'SIN SILBIDO', solo: true }] },
  c: { nombre: 'CAZA', texto: 'Lo que dura la caza.',
    opciones: [{ v: 120, nombre: '2:00' }, { v: 150, nombre: '2:30', def: true }, { v: 180, nombre: '3:00' }, { v: 240, nombre: '4:00' }] },
  b: { nombre: 'CARTAS', texto: 'Cartas de despido de cada becario como máximo: fallar gasta una y acertar la devuelve.',
    opciones: [{ v: 3, nombre: '3' }, { v: 5, nombre: '5', def: true }, { v: 8, nombre: '8' }] },
  // solo con amigos (amigos: true; BUSCAR PARTIDA va siempre con lo de siempre): cuántos becarios y colados hay (los que no son amigos, bots;
  // el servidor los cuenta igual, _rf_arranca en servidor/57-rouflage-sala-cuantos.sql) y cuándo gana el becario
  h: { nombre: 'BECARIOS', texto: 'Cuántos buscan. Si sois menos amigos, el resto son bots.', amigos: true,
    opciones: [{ v: 1, nombre: '1' }, { v: 2, nombre: '2', def: true }, { v: 3, nombre: '3' }] },
  k: { nombre: 'COLADOS', texto: 'Cuántos se esconden, con bots si faltan amigos. Como mucho sois 10: con 3 becarios, 7 colados.', amigos: true,
    opciones: [{ v: 3, nombre: '3' }, { v: 5, nombre: '5' }, { v: 8, nombre: '8', def: true }] },
  g: { nombre: 'GANAN LOS BECARIOS', texto: 'Al despedir a más de la mitad de los colados, o solo si los despiden a todos.', amigos: true,
    opciones: [{ v: 1, nombre: 'MÁS DE LA MITAD', def: true }, { v: 0, nombre: 'DESPEDIR A TODOS', solo: true }] },
  // los TALENTOS (talentos-partida.js): con ellos cada uno lleva su habilidad; sin ellos, nadie (la granada, como siempre). En BUSCAR PARTIDA lo elige
  // cada jugador y son colas separadas (servidor/64-rouflage-pvp-talentos.sql); el servidor lo pone en el modo de la sala como a.t
  t: { nombre: 'TALENTOS', texto: 'Con talentos, cada uno lleva la habilidad que eligió (y los bots, una al azar). En el clásico, nadie lleva habilidades.', amigos: true,
    opciones: [{ v: 0, nombre: 'CLÁSICO', def: true, solo: true }, { v: 1, nombre: 'CON TALENTOS', solo: true }] },
};
const ajusteSala = (a, k) => { const A = AJUSTES_SALA[k], v = a && a[k]; return A.opciones.some(o => o.v === v) ? v : A.opciones.find(o => o.def).v; };
// cuántos becarios y cuántos en total tiene una sala con amigos (lo mismo que el servidor): los amigos caben siempre, aunque pasen de la cuenta
const salaCuantos = (d, n) => { const h = ajusteSala(d && d.a, 'h'); return { ncaz: h, total: Math.max(n, Math.min(10, h + ajusteSala(d && d.a, 'k'))) }; };
// ¿han ganado los becarios? Si no queda ningún colado o, en el PvP, si han despedido a más de la mitad de los que había al empezar la caza
const cazaHecha = () => { const q = escondidos().length; return !q || (J.pvp && ajusteSala(MODO.a, 'g') === 1 && q < (J.coladosIni || 0) / 2); };
const MODO = { m: 'normal', x: {}, a: {} };          // la partida en curso
const REGLAS_BASE = { luzLargo: REGLAS.luzLargo, luzAngulo: REGLAS.luzAngulo, silbido: REGLAS.silbido, primerSilbido: REGLAS.primerSilbido, balasIni: REGLAS.balasIni };

// deja la partida en un modo (null: el normal). Viene del servidor ({ m, x: { apagon: 1 } }) o de la URL en solitario
// un modo al azar, como el que pone el servidor a las salas públicas (_rf_modo_azar en servidor/42-rouflage-publica.sql): lo usa la red de pruebas
function modoAzar() {
  const ms = ['normal', 'contagio', 'ida', 'retrato'], ex = ['galeria', 'halcon', 'bufon', 'silbato', 'chivato', 'bote'], x = {}, r = Math.random();
  if (Math.random() < 0.5) x[ex[Math.floor(Math.random() * ex.length)]] = 1;
  if (r < 0.2) x.apagon = 1; else if (r < 0.4) x.dia = 1;
  return { m: ms[Math.floor(Math.random() * ms.length)], x };
}
function modoPon(d) {
  MODO.m = d && MODOS[d.m] ? d.m : 'normal'; MODO.x = {};
  for (const k in (d && d.x) || {}) if (EXTRAS[k] && d.x[k]) MODO.x[k] = 1;
  if (MODO.x.dia) delete MODO.x.apagon;      // de día no hay apagón (si llegan los dos, gana el día)
  // la vista de los becarios: corta y estrecha en el apagón; de día ven más lejos y más abierto (con todo encendido)
  REGLAS.luzLargo = REGLAS_BASE.luzLargo * (MODO.x.apagon ? 0.75 : MODO.x.dia ? 1.35 : 1);
  REGLAS.luzAngulo = REGLAS_BASE.luzAngulo * (MODO.x.apagon ? 0.6 : MODO.x.dia ? 1.6 : 1);
  // las reglas de la sala (solo las que no son las de siempre quedan en MODO.a)
  MODO.a = {}; for (const k in AJUSTES_SALA) { const v = ajusteSala(d && d.a, k); if (v !== ajusteSala(null, k)) MODO.a[k] = v; }
  const s = ajusteSala(MODO.a, 's'), b = ajusteSala(MODO.a, 'b');
  REGLAS.silbido = s || 1e9; REGLAS.primerSilbido = s ? Math.round(REGLAS_BASE.primerSilbido * s / REGLAS_BASE.silbido) : 1e9;      // sin silbido: el reloj no llega nunca
  REGLAS.cazaPvp = ajusteSala(MODO.a, 'c');
  REGLAS.balas = b; REGLAS.balasIni = Math.min(REGLAS_BASE.balasIni, b); REGLAS.balasExtra = b - REGLAS.balasIni;
}
const modoEs = m => MODO.m === m;
const extraOn = k => !!MODO.x[k];
const modoNormal = () => MODO.m === 'normal' && !Object.keys(MODO.x).length && !Object.keys(MODO.a).length;
// el nombre de lo que se juega: «CONTAGIO · Apagón total» (vacío si es el normal sin extras)
function modoTexto(d) {
  d = d || MODO; const x = Object.keys(d.x || {}).filter(k => EXTRAS[k] && d.x[k]);
  const partes = (d.m && d.m !== 'normal' && MODOS[d.m] ? [tr(MODOS[d.m].nombre)] : []).concat(x.map(k => tr(EXTRAS[k].nombre)));
  for (const k in AJUSTES_SALA) { const v = ajusteSala(d.a, k); if (v === ajusteSala(null, k)) continue; const o = AJUSTES_SALA[k].opciones.find(o => o.v === v); partes.push(o.solo ? tr(o.nombre) : tr(AJUSTES_SALA[k].nombre) + ' ' + tr(o.nombre)); }      // «SIN SILBIDO» ya se entiende solo
  return partes.join(' · ');
}
// BUSCAR PARTIDA: todo al azar. El servidor elige el modo, la luz y a veces un extra (_rf_modo_azar); lo que falte (el modo y la luz, si
// no vienen, otro extra más y las reglas de la sala) sale de la semilla de la sala: lo mismo en todos los navegadores, sin tocar el servidor
function modoPublico(d, semilla) {
  const az = k => hash2(semilla | 0, k, 913), m = { m: d && MODOS[d.m] ? d.m : '', x: Object.assign({}, d && d.x), a: {} };
  if (!m.m) { const ms = Object.keys(MODOS); m.m = ms[Math.floor(az(1) * ms.length)]; const l = az(2); if (l < 0.2) m.x.apagon = 1; else if (l < 0.4) m.x.dia = 1; }
  const otros = Object.keys(EXTRAS).filter(k => !EXTRAS[k].luz && !m.x[k]);
  if (az(3) < 0.5 && otros.length) m.x[otros[Math.floor(az(4) * otros.length)]] = 1;
  Object.keys(AJUSTES_SALA).forEach((k, i) => { if (AJUSTES_SALA[k].amigos) return; const o = AJUSTES_SALA[k].opciones; m.a[k] = o[Math.floor(az(10 + i) * o.length)].v; });
  if (d && d.a && d.a.t === 1) m.a.t = 1;      // la cola CON TALENTOS (la elige cada jugador, no el azar)
  return m;
}
// en solitario (y para probar): ?modo=contagio&extras=apagon
function modoDesdeUrl() {
  const q = new URLSearchParams(location.search), m = q.get('modo'), x = {};
  for (const k of (q.get('extras') || '').split(',')) if (k) x[k] = 1;
  modoPon(m || Object.keys(x).length ? { m, x } : null);
}

// ---------- lo que el anfitrión elige en la sala de amigos (se recuerda para la próxima) ----------
const MODO_ELEGIDO = (() => { try { const d = JSON.parse(localStorage.getItem('rouflage-modo') || 'null'); return d && typeof d === 'object' ? { m: MODOS[d.m] ? d.m : 'normal', x: d.x || {}, a: d.a && typeof d.a === 'object' ? d.a : {}, mapa: typeof d.mapa === 'string' ? d.mapa : '' } : { m: 'normal', x: {}, a: {}, mapa: '' }; } catch (_) { return { m: 'normal', x: {}, a: {}, mapa: '' }; } })();
function modoElegidoGuarda() { try { localStorage.setItem('rouflage-modo', JSON.stringify(MODO_ELEGIDO)); } catch (_) { /* sin guardar */ } }

// ---------- CONTAGIO ----------
// un colado despedido (lo llama despide): se queda su sello un momento y luego se hace becario
function contagioDespedido(k) { if (modoEs('contagio')) k.contagio = 1.2; }
function modoAvanza(dt) {
  silbatoAvanza(dt); retratoAvanza(dt); chivatoAvanza(dt); boteAvanza(dt);
  if (!modoEs('contagio') || J.fase !== 'caza') return;
  for (const k of J.camaleones) if (k.fuera && k.contagio > 0 && (k.contagio -= dt) <= 0) contagia(k);
}
// de colado a becario: cambia de bando, piel gris de becario, linterna y dos cartas, y sale por Recursos Humanos (cada uno por un sitio distinto)
function contagia(k) {
  const i = J.camaleones.indexOf(k); if (i < 0) return;
  J.camaleones.splice(i, 1); J.cazadores.push(k);
  k.clase = 'cazador'; k.contagiado = true; k.contagio = 0; k.fuera = false; k.tFuera = 0;
  k.congelado = false; k.hielo = 0; k.vx = k.vy = 0; k.invis = 0; k.granada = 0; k.sitio = null;
  [k.piel, k.pctx] = nuevaPiel('#aab4c4'); k.pintado = false; k.vis = 1; k.tapada = 0;
  k.balas = REGLAS.balasIni; k.enfria = 1; k.ciego = 0; k.alerta = 0; k.marca = ''; k.dir = -Math.PI / 2; k.mira = 1;
  const n = Math.max(0, k.slot >= 0 ? k.slot : J.cazadores.length), p = SALIDA_CAZADORES[n % SALIDA_CAZADORES.length];
  k.x = p[0] + (n % 4) * 14 - 21; k.y = p[1];
  if (k.red) { k.red = { x: k.x, y: k.y, m: false, mi: 1, di: k.dir }; }
  if (k.bot) { k.bot = null; cerebroCazador(k); ronda(k); }      // la máquina: cerebro de becario desde Recursos Humanos
  fxSalpica(k.x, k.y - 30, '#aab4c4', 10); fxTexto(k.x, k.y - 70, tr('¡Ya es becario!'), '#cfe9ff');
  if (k.jugador) {
    J.modo = 'cazador'; J.fantasma = null; J.peligro = 0;
    if (TALLER.abierto) cierraTaller();
    cartel(tr('¡CONTAGIADO!'), tr('Te dan la camisa de becario: a cazar a tus antiguos compañeros'), true); play('recta');
    refrescaHud(true);
  } else avisa(tr('{a} ahora es becario', { a: k.nombre }), J.yo && J.yo.clase === 'camaleon' ? 'malo' : 'aviso');
}
// PvP: los contagiados que lleva el anfitrión (por si a alguien se le perdió el disparo)
const contagiados = () => J.cazadores.filter(e => e.contagiado).map(e => e.slot);
function contagiaSlots(lista) { for (const s of lista || []) { const e = RFP.slots[s] && RFP.slots[s].ente; if (e && e.clase === 'camaleon') contagia(e); } }

;
// Fans of Rouflage · MÁS EXTRAS de la sala con amigos (modos.js): OJO DE HALCÓN (los colados suman mucho más por quedarse quietos dentro de la luz
// de un becario, y más cuanto más cerca: gana quien se esconde a la vista), EL BUFÓN (un colado recibe en secreto el papel de bufón: solo gana si lo
// despiden en el último minuto; antes, pierde) y el SILBATO CALIENTE (un colado lleva un silbato que silba solo cada poco y se oye el doble; se lo
// pasa a otro colado tocándole, y quien lo recibe se queda clavado tres segundos; cada SILBATO.plazo segundos explota y quien lo tenga sale despedido).
// En el PvP el bufón sale de la semilla de la sala (igual en todos) y el silbato lo lleva el anfitrión (va en su «a» como `sb`).
'use strict';

const HALCON = { peso: 30, pesoNormal: 12 };            // lo que vale cada segundo delante de sus narices
const BUFON = { ultimo: 60, premio: 300, castigo: 100 };   // el último minuto, lo que gana si lo logra y lo que pierde si lo despiden antes
const SILBATO = { cada: 8, plazo: 45, roce: 44, pasmo: 3, t: 0, quien: null, tPase: 0 };

// ---------- al empezar la caza: se reparten los papeles secretos ----------
function modoEmpiezaCaza() {
  idaEmpieza();      // Ida y vuelta: de cada colado sale su becario (modos-ida.js)
  const vivos = escondidos(); if (!vivos.length) return;
  const azar = J.pvp ? rfpAzar(RFP.info.semilla + 7) : Math.random;
  if (extraOn('bufon')) {
    const b = vivos[Math.floor(azar() * vivos.length)]; b.bufon = true;
    if (b.jugador) { cartel(tr('ERES EL BUFÓN'), tr('Solo ganas si te despiden en el último minuto. Nadie más lo sabe.'), true); play('recta'); }
  }
  if (extraOn('silbato')) { SILBATO.t = SILBATO.plazo; SILBATO.tPase = 0; if (!J.pvp || RFP.soyHost) silbatoPon(vivos[Math.floor(Math.random() * vivos.length)], true); }
}
function modoLimpia() { SILBATO.quien = null; SILBATO.t = 0; CHIVATO.apuestas = []; BOTE.gotas = []; BOTE.cubo = null; BOTE.n = 0; BOTE.lleno = false; }

// ---------- OJO DE HALCÓN: lo que vale cada segundo congelado dentro de una luz (1 normal; en el modo, de 1 a 3 según lo cerca que esté el becario) ----------
function modoNarices(e) {
  if (!extraOn('halcon')) return 1;
  let md = 1e9; for (const h of J.cazadores) if (!h.fuera && h.balas > 0) md = Math.min(md, lejos(h.x, h.y, e.x, e.y));
  const f = 1 + 2 * limita(1 - md / REGLAS.luzLargo, 0, 1);
  if (e.jugador && Math.random() < 0.08) fxTexto(e.x + rand(-10, 10), e.y - 64, '+' + Math.round(f * HALCON.peso / 10), '#7ee04a', 12);
  return f;
}

// ---------- SILBATO CALIENTE ----------
function silbatoPon(e, primero) {
  if (!e || e.fuera || SILBATO.quien === e) return;
  const antes = SILBATO.quien; if (antes) { antes.silbato = false; }
  SILBATO.quien = e; e.silbato = true; e.silbido = Math.min(e.silbido, SILBATO.cada); SILBATO.tPase = 1.5;
  if (!primero) { congela(e); e.pasmo = SILBATO.pasmo; }      // quien lo recibe se queda clavado un momento
  fxTexto(e.x, e.y - 70, tr('¡El silbato!'), '#ff4b5c'); play(primero ? 'tick' : 'pop');
  if (e.jugador) { avisa(primero ? tr('Te toca el silbato caliente: pásaselo a otro colado tocándole') : tr('¡Te han pasado el silbato caliente!'), 'malo'); refrescaHud(true); }
  else if (antes && antes.jugador) avisa(tr('Le has pasado el silbato a {a}', { a: e.nombre }), 'bueno');
}
// un escondido al azar para que lo lleve (null si no queda ninguno)
function silbatoAlAzar() { const v = escondidos(); return v.length ? v[Math.floor(Math.random() * v.length)] : null; }
// el pase: el que lo lleva, en marcha, roza a otro colado
function silbatoRoce(q) {
  if (q.congelado || SILBATO.tPase > 0) return false;
  for (const e of J.camaleones) if (e !== q && !e.fuera && lejos(e.x, e.y, q.x, q.y) < SILBATO.roce) { silbatoPon(e, false); return true; }
  return false;
}
// un bot con el silbato se pone nervioso y va a buscar a otro colado para endosárselo
function silbatoNervios(q) {
  if (!(q.bot && SILBATO.t < 26 && q.bot.estado === 'quieto' && q.bot.mana > 0.3)) return;
  let cerca = null, md = 1e9; for (const e of J.camaleones) if (e !== q && !e.fuera) { const d = lejos(e.x, e.y, q.x, q.y); if (d < md) { md = d; cerca = e; } }
  if (!cerca) return;
  descongela(q); q.sitio = [cerca.x, cerca.y]; q.prisa = 1.06;
  if (ponRumbo(q, cerca.x, cerca.y)) { q.bot.estado = 'huir'; fxTexto(q.x, q.y - 70, tr('¡Ay!'), '#fff6ea'); } else congela(q);
}
// ¡BUM!: despide a quien lo lleva y, si queda más de uno escondido, lo pone en otro
function silbatoExplota(q) {
  fxSalpica(q.x, q.y - 26, '#ff4b5c', 24); play('sello');
  avisa(tr('¡El silbato ha explotado en manos de {a}!', { a: q.jugador ? tr('ti') : q.nombre }), q.jugador ? 'malo' : 'aviso');
  despide(q, null); q.silbato = false; SILBATO.quien = null; SILBATO.t = SILBATO.plazo;
  const v = escondidos(); if (v.length > 1) silbatoPon(v[Math.floor(Math.random() * v.length)], true);
}
function silbatoAvanza(dt) {
  if (!extraOn('silbato') || J.fase !== 'caza') return;
  for (const e of J.camaleones) if (e.pasmo > 0) { e.pasmo -= dt; if (!e.congelado && !e.fuera) congela(e); }
  SILBATO.tPase = Math.max(0, SILBATO.tPase - dt);
  const q = SILBATO.quien; if (!q) return;
  const manda = !J.pvp || RFP.soyHost;
  SILBATO.t -= dt;
  if (Math.floor(SILBATO.t) !== Math.floor(SILBATO.t + dt)) refrescaHud();
  if (!manda) return;
  if (q.fuera) { const nuevo = silbatoAlAzar(); if (nuevo) silbatoPon(nuevo, true); SILBATO.t = SILBATO.plazo; return; }
  if (silbatoRoce(q)) return;
  silbatoNervios(q);
  if (SILBATO.t <= 0) silbatoExplota(q);
}
// PvP: el anfitrión dice quién lleva el silbato (en su «a»): los demás se lo ponen
const silbatoSlot = () => extraOn('silbato') && SILBATO.quien ? SILBATO.quien.slot : undefined;
function silbatoRecibido(s) { if (s === undefined || !extraOn('silbato')) return; const e = RFP.slots[s] && RFP.slots[s].ente; if (e && e !== SILBATO.quien) silbatoPon(e, !SILBATO.quien); }
// lo que ve el que lo lleva, debajo del reloj
function silbatoTexto() { return extraOn('silbato') && SILBATO.quien ? tr('Silbato {n} s · {a}', { a: SILBATO.quien.jugador ? tr('TÚ') : SILBATO.quien.nombre, n: Math.max(0, Math.ceil(SILBATO.t)) }) : ''; }

// ---------- al terminar: lo que cambian los extras en el resultado ----------
function modoResultado(r, victoria) {
  const yo = J.yo;
  if (extraOn('bufon')) for (const e of J.entes) if (e.bufon) {
    const logro = e.fuera && e.tDespido != null && e.tDespido <= BUFON.ultimo, fallo = e.fuera && !logro;
    e.bonus = (e.bonus || 0) + (logro ? BUFON.premio : fallo ? -BUFON.castigo : 0);
    const quien = e.jugador ? tr('Tú') : e.nombre;
    r.sub += ' ' + (logro ? tr('El bufón era {a}: le han despedido en el último minuto y gana.', { a: quien }) : fallo ? tr('El bufón era {a}: le han despedido demasiado pronto.', { a: quien }) : tr('El bufón era {a}: nadie le ha hecho caso.', { a: quien }));
    if (e === yo) { r.titulo = logro ? tr('¡EL BUFÓN GANA!') : fallo ? tr('BUFÓN DESPEDIDO ANTES DE HORA') : r.titulo; if (logro) { r.victoria = true; r.estrellas = Math.max(r.estrellas, 2); } }
  }
  if (extraOn('halcon')) { r.ranking = clasificacion(); const top = r.ranking[0]; if (top) r.sub += ' ' + tr('Ojo de halcón: gana {a} con {n} puntos.', { a: top.nombre, n: top.puntos }); }
  if (modoEs('retrato') || modoEs('ida')) { r.ranking = clasificacion(); const top = r.ranking[0]; if (top) { r.titulo = top.jugador ? tr('¡GANAS TÚ!') : tr('¡GANA {a}!', { a: top.nombre }); r.sub = modoEs('ida') ? tr('Ida y vuelta: solo gana uno, y es quien más puntos suma.') : tr('Retrato robot: solo gana uno, y es quien más puntos suma.') + ' ' + r.sub; r.victoria = !!top.jugador; r.bando = false; r.estrellas = top.jugador ? 3 : Math.min(r.estrellas, 1); } }
  r.ranking = clasificacion(); r.puntos = marcadorDe(yo);
}

;
// Fans of Rouflage · RETRATO ROBOT (modo «retrato», modos.js): antes de salir a buscar, los becarios ven la ficha de cada colado (su pintura y su
// postura, tal como se congeló) en una tira debajo del reloj, y la tira se queda durante la caza (los despedidos se tachan). La cuenta atrás dura
// más para poder estudiarlas. No hay bandos: gana una sola persona, quien más puntos suma (cada becario cobra sus propios despidos; cada colado,
// lo que aguanta). En el PvP las pieles llegan como siempre (rfpMandaPiel al congelarse), así que la ficha enseña lo último que se sabe de cada uno.
'use strict';

const RETRATO = { cuenta: 8, t: 0, lista: [] };

// la tira: una ficha por colado (solo para los becarios)
function retratoPinta(fuerza) {
  const caja = E('retratos'); if (!caja) return;
  const ver = modoEs('retrato') && J.yo && J.yo.clase === 'cazador' && (J.fase === 'cuenta' || J.fase === 'caza');
  if (caja.hidden === ver) caja.hidden = !ver;
  if (!ver) { RETRATO.lista = []; E('ranking').style.top = ''; return; }
  // justo debajo de la fila de CARTAS / COLADOS (que puede ocupar dos filas si sale el silbato caliente), y la clasificación debajo de la tira
  const abajo = E('estado').getBoundingClientRect().bottom + 6; caja.style.top = Math.round(abajo) + 'px';
  E('ranking').style.top = Math.round(abajo + (caja.getBoundingClientRect().height || 84) + 6) + 'px';
  const colados = J.camaleones.filter(e => e.pintado || e.jugador || e.humano);
  if (fuerza || RETRATO.lista.length !== colados.length) {
    RETRATO.lista = colados;
    caja.innerHTML = colados.map((e, i) => `<figure data-i="${i}"><canvas width="64" height="76"></canvas><figcaption>${String(e.nombre).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</figcaption></figure>`).join('');
  }
  colados.forEach((e, i) => {
    const f = caja.children[i]; if (!f) return;
    f.classList.toggle('fuera', !!e.fuera);
    const cv = f.querySelector('canvas'), c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#2a1842'; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(1.15, 0, 0, 1.15, 32, 70);
    const falso = Object.assign({}, e, { x: 0, y: 0, fuera: false, tFuera: 0, hielo: 1, tiembla: 0, invis: 0, pz: null, mira: 1 });
    pintaAlubia(c, falso, 0);
  });
}
// cada fotograma: en la cuenta atrás las fichas se refrescan (en el PvP aún pueden estar llegando pieles); en la caza, cuando alguien cae
function retratoAvanza(dt) {
  if (!modoEs('retrato')) return;
  RETRATO.t += dt;
  if (J.fase === 'cuenta' && RETRATO.t > 0.5) { RETRATO.t = 0; retratoPinta(false); }
  else if (J.fase === 'caza' && RETRATO.t > 1) { RETRATO.t = 0; retratoPinta(false); }
  else if (J.fase !== 'cuenta' && J.fase !== 'caza' && !E('retratos').hidden) retratoPinta(false);
}

;
// Fans of Rouflage · FANTASMAS CHIVATOS (extra «chivato», modos.js): un fantasma (colado despedido) puede traicionar a los suyos. Con el botón
// CHIVARSE (tecla C) elige al becario más cercano y le manda una pista de un colado vivo al azar: su nombre y una onda cerca de donde está (a los
// bots se la cuela como un silbido). Si ese becario despide a ALGUIEN en los CHIVATO.plazo segundos siguientes, el fantasma resucita como colado
// (sale por la cafetería con su pintura, descongelado, a buscarse otro sitio). Si no, pierde su poder de fantasma el resto de la partida.
// En el PvP el fantasma manda `cv` (becario, colado, x, y); el anfitrión apunta la apuesta y, si sale bien, resucita y manda `rv` a todos.
'use strict';

const CHIVATO = { plazo: 20, alcance: 170, apuestas: [] };      // apuestas: { f: fantasma (ente), h: becario (ente), t: segundos que quedan }

// el botón: solo con el extra, siendo fantasma de colado y sin apuesta en marcha ni poder perdido
const chivatoPuedo = () => extraOn('chivato') && espectando() && J.yo && J.yo.clase === 'camaleon' && J.fantasma && !J.fantasma.chivado && !J.fantasma.perdido;
function accionChivato() {
  if (!chivatoPuedo()) return;
  const f = J.fantasma, h = chivatoBecario(f.x, f.y);
  if (!h) { play('deny'); pista(tr('Acércate más a un becario'), 1.5); return; }
  const vivos = escondidos().filter(e => e !== J.yo); if (!vivos.length) { play('deny'); return; }
  const k = pick(vivos), a = rand(0, TAU), d = rand(30, 70), x = k.x + Math.cos(a) * d, y = k.y - 22 + Math.sin(a) * d;
  f.chivado = true; play('select');
  avisa(tr('Le has chivado a {h} dónde anda {k}. Si despide a alguien en {n} s, resucitas.', { h: h.nombre, k: k.nombre, n: CHIVATO.plazo }), 'aviso');
  chivatoAplica(J.yo, h, k, x, y);
  if (J.pvp) rfpManda({ t: 'cv', h: h.slot, k: k.slot, x: Math.round(x), y: Math.round(y) });
  refrescaHud(true);
}
function chivatoBecario(x, y) {
  let mejor = null, md = CHIVATO.alcance;
  for (const h of J.cazadores) { if (h.fuera || h.balas <= 0) continue; const d = lejos(x, y, h.x, h.y - 20); if (d < md) { md = d; mejor = h; } }
  return mejor;
}
// la pista llega al becario (en cada navegador, para su becario o los de la máquina) y, quien manda, apunta la apuesta
function chivatoAplica(f, h, k, x, y) {
  if (h.jugador) { avisa(tr('Un fantasma chivato: {k} anda por aquí', { k: k.nombre }), 'bueno'); play('tick'); ondaSilbido(x, y, k); }
  else if (h.bot && (!J.pvp || RFP.soyHost)) { const antes = REGLAS.oido; REGLAS.oido = 1e9; oyeSilbido(h, x, y); REGLAS.oido = antes; }
  if (!J.pvp || RFP.soyHost) CHIVATO.apuestas.push({ f, h, t: CHIVATO.plazo });
}
function rfpChivatoRecibido(m, sl) {
  const f = sl.ente, h = RFP.slots[m.h] && RFP.slots[m.h].ente, k = RFP.slots[m.k] && RFP.slots[m.k].ente;
  if (!extraOn('chivato') || !f || !f.fuera || !h || h.clase !== 'cazador' || !k) return;
  chivatoAplica(f, h, k, m.x, m.y);
}
// cada fotograma (quien manda): las apuestas caducan
function chivatoAvanza(dt) {
  if (!extraOn('chivato') || !CHIVATO.apuestas.length) return;
  for (const a of CHIVATO.apuestas) a.t -= dt;
  const caducas = CHIVATO.apuestas.filter(a => a.t <= 0);
  for (const a of caducas) chivatoFalla(a.f);
  if (caducas.length) CHIVATO.apuestas = CHIVATO.apuestas.filter(a => a.t > 0);
}
// alguien ha despedido a alguien (lo llama despide): ¿cumple alguna apuesta?
function chivatoDespido(k, por) {
  if (!extraOn('chivato') || !por || !(!J.pvp || RFP.soyHost)) return;
  const hechas = CHIVATO.apuestas.filter(a => a.h === por && a.f !== k);
  if (!hechas.length) return;
  CHIVATO.apuestas = CHIVATO.apuestas.filter(a => a.h !== por);
  for (const a of hechas) { resucita(a.f); if (J.pvp) rfpManda({ t: 'rv', s: a.f.slot }); }
}
function chivatoFalla(f) {
  if (f.jugador && J.fantasma) { J.fantasma.perdido = true; J.fantasma.poder = null; avisa(tr('Tu chivatazo no ha servido: te quedas sin poderes'), 'malo'); refrescaHud(true); }
  if (J.pvp && !f.jugador) rfpManda({ t: 'rv', s: f.slot, no: 1 });
}
// ¡vuelve a la vida! Sale por la cafetería con su pintura, descongelado: que se busque otro sitio
function resucita(e) {
  if (!e || !e.fuera || e.clase !== 'camaleon') return;
  e.fuera = false; e.tFuera = 0; e.congelado = false; e.hielo = 0; e.vx = e.vy = 0; e.tDespido = null; e.silbido = REGLAS.primerSilbido; e.avisado = false; e.invis = 0;
  const n = Math.max(0, e.slot), p = SALIDA_CAMALEONES[n % SALIDA_CAMALEONES.length]; e.x = p[0]; e.y = p[1];
  if (e.red) e.red = { x: e.x, y: e.y, m: false, mi: 1, di: e.dir };
  if (e.bot) { e.bot.estado = 'ir'; e.bot.camino = null; e.sitio = eligeSitio(e, J.camaleones.filter(k => k !== e && k.sitio).map(k => k.sitio)); }
  fxSalpica(e.x, e.y - 30, '#cfe9ff', 14); fxTexto(e.x, e.y - 70, tr('¡Ha vuelto!'), '#cfe9ff'); play('crown');
  if (e.jugador) { J.fantasma = null; J.peligro = 0; cartel(tr('¡RESUCITADO!'), tr('Tu chivatazo ha funcionado: corre a esconderte otra vez'), true); refrescaHud(true); }
  else avisa(tr('{a} ha resucitado', { a: e.nombre }), J.yo && J.yo.clase === 'camaleon' ? 'bueno' : 'malo');
}
function rfpResucitaRecibido(m) {
  const e = RFP.slots[m.s] && RFP.slots[m.s].ente; if (!e || !extraOn('chivato')) return;
  if (m.no) { if (e.jugador) chivatoFalla(e); return; }
  resucita(e);
}
// el botón CHIVARSE (al lado del poder)
function refrescaChivato() {
  const b = E('b-chivato'); if (!b) return;
  const ver = chivatoPuedo(); if (b.hidden === ver) b.hidden = !ver;
}

;
// Fans of Rouflage · LLENA EL BOTE (extra «bote», modos.js): por la oficina hay gotas de pintura tiradas por el suelo y, en la cafetería (donde salen
// los colados), un cubo vacío. Un colado que pasa por encima de una gota se la lleva (solo una, y mientras la lleva no puede congelarse: se ve de lejos)
// y la suelta en el cubo al acercarse. Con BOTE.meta gotas el cubo se llena y ganan los colados, aunque los becarios hayan despedido a casi todos.
// Los bots pasan del bote (de momento). En el PvP lo lleva el anfitrión: quién coge qué y cuántas van en el cubo viajan en su «a» (`bt`).
'use strict';

const BOTE = { meta: 5, gotas: [], n: 0, cubo: null, radio: 34, radioCubo: 46, lleno: false };
const COLORES_GOTA = ['#ff4b5c', '#2e8bff', '#ffcb3d', '#7ee04a', '#ff7a1a', '#39d5e8', '#c96bff'];

// al empezar la partida (en la caza): el cubo donde salen los colados y las gotas repartidas por salas distintas (del azar de la sala en el PvP)
function botePrepara() {
  BOTE.gotas = []; BOTE.n = 0; BOTE.lleno = false; BOTE.cubo = null;
  if (!extraOn('bote')) return;
  const azar = J.pvp ? rfpAzar(RFP.info.semilla + 31) : Math.random, p0 = SALIDA_CAMALEONES[0];
  BOTE.cubo = { x: p0[0] + 60, y: p0[1] + 10 };
  const salas = SALAS.filter(z => z !== salaEspera()), usadas = [], n = BOTE.meta + 2;
  for (let i = 0; i < n * 6 && BOTE.gotas.length < n; i++) {
    const sala = salas[Math.floor(azar() * salas.length)];
    const p = sitioLibre({ sala, lejosDe: usadas.concat([[BOTE.cubo.x, BOTE.cubo.y]]), min: 160, intentos: 30 }); if (!p) continue;
    usadas.push(p); BOTE.gotas.push({ id: BOTE.gotas.length, x: p[0], y: p[1], color: COLORES_GOTA[BOTE.gotas.length % COLORES_GOTA.length], quien: null, hecha: false });
  }
}
// cada fotograma (quien manda): coger, llevar y soltar
function boteAvanza(dt) {
  if (!extraOn('bote') || J.fase !== 'caza' || BOTE.lleno || !BOTE.cubo) return;
  if (J.pvp && !RFP.soyHost) return;
  for (const k of J.camaleones) {
    if (k.fuera || k.bot) continue;
    const llevo = BOTE.gotas.find(g => g.quien === k);
    if (!llevo) { if (!k.congelado) for (const g of BOTE.gotas) if (!g.quien && !g.hecha && lejos(g.x, g.y, k.x, k.y) < BOTE.radio) { boteCoge(g, k); break; } }
    else if (lejos(BOTE.cubo.x, BOTE.cubo.y, k.x, k.y) < BOTE.radioCubo) boteSuelta(llevo, k);
  }
}
function boteCoge(g, k) {
  g.quien = k; if (k.congelado) descongela(k);
  fxSalpica(k.x, k.y - 30, g.color, 8); play('pop');
  if (k.jugador) avisa(tr('Llevas una gota: al cubo de la cafetería (no puedes congelarte)'), 'aviso');
  refrescaHud(true);
}
function boteSuelta(g, k) {
  g.quien = null; g.hecha = true; BOTE.n++;
  fxSalpica(BOTE.cubo.x, BOTE.cubo.y - 20, g.color, 14); play('crown');
  avisa(tr('{a} ha echado una gota al cubo: {n} / {m}', { a: k.jugador ? tr('Tú') : k.nombre, n: BOTE.n, m: BOTE.meta }), J.yo && J.yo.clase === 'camaleon' ? 'bueno' : 'malo');
  if (BOTE.n >= BOTE.meta) { BOTE.lleno = true; cartel(tr('¡CUBO LLENO!'), tr('Los colados han terminado el trabajo'), true); }
  refrescaHud(true);
}
// ¿han ganado ya los colados? (lo mira la partida; en el PvP, rfpComprueba del anfitrión)
const boteLleno = () => extraOn('bote') && BOTE.lleno;
const boteLleva = k => extraOn('bote') && !!BOTE.gotas.find(g => g.quien === k);
// PvP: lo que manda el anfitrión en su «a» y lo que aplican los demás
function boteEstado() { return extraOn('bote') && BOTE.cubo ? [BOTE.n, BOTE.gotas.map(g => g.hecha ? -2 : g.quien ? g.quien.slot : -1)] : undefined; }
function boteRecibido(bt) {
  if (!bt || !extraOn('bote') || !BOTE.cubo) return;
  const [n, lista] = bt, antes = BOTE.n; BOTE.n = n;
  lista.forEach((v, i) => { const g = BOTE.gotas[i]; if (!g) return; const quien = v >= 0 ? RFP.slots[v] && RFP.slots[v].ente : null; const hecha = v === -2;
    if (g.quien !== quien && quien && quien.jugador) avisa(tr('Llevas una gota: al cubo de la cafetería (no puedes congelarte)'), 'aviso');
    g.quien = quien || null; g.hecha = hecha; });
  if (BOTE.n !== antes) { avisa(tr('Cubo: {n} / {m}', { n: BOTE.n, m: BOTE.meta }), J.yo && J.yo.clase === 'camaleon' ? 'bueno' : 'malo'); refrescaHud(true); }
  if (BOTE.n >= BOTE.meta && !BOTE.lleno) { BOTE.lleno = true; cartel(tr('¡CUBO LLENO!'), tr('Los colados han terminado el trabajo'), true); }
}

// ---------- dibujo: las gotas por el suelo, la que lleva cada uno y el cubo ----------
function botePinta(c, t) {
  if (!extraOn('bote') || !BOTE.cubo || J.fase === 'prep') return;
  const b = BOTE.cubo, lleno = BOTE.n / BOTE.meta;
  c.save(); c.translate(b.x, b.y);
  c.fillStyle = '#20102c'; c.beginPath(); c.ellipse(0, 2, 24, 8, 0, 0, TAU); c.fill();
  c.fillStyle = '#5a3b7e'; c.strokeStyle = '#20102c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-20, -2); c.lineTo(-16, -38); c.lineTo(16, -38); c.lineTo(20, -2); c.closePath(); c.fill(); c.stroke();
  if (lleno > 0) { c.fillStyle = COLORES_GOTA[1]; c.beginPath(); c.moveTo(-19, -3); c.lineTo(-18 + lleno * 0, -3 - 34 * lleno); c.lineTo(18, -3 - 34 * lleno); c.lineTo(19, -3); c.closePath(); c.fill(); }
  c.fillStyle = '#3e2363'; c.beginPath(); c.ellipse(0, -38, 16, 5, 0, 0, TAU); c.fill(); c.stroke();
  rotulo(c, BOTE.n + ' / ' + BOTE.meta, 0, -52, 14, '#fff6ea', '#20102c', LETRA_GORDA);
  c.restore();
  for (const g of BOTE.gotas) {
    if (g.hecha) continue;
    const q = g.quien, x = q ? q.x : g.x, y = q ? q.y - 62 + Math.sin(t * 5) * 3 : g.y - 6 + Math.sin(t * 3 + g.id) * 2;
    c.save(); c.translate(x, y);
    if (!q) { c.fillStyle = 'rgba(32,16,44,0.35)'; c.beginPath(); c.ellipse(0, 8, 9, 3.5, 0, 0, TAU); c.fill(); }
    c.fillStyle = g.color; c.strokeStyle = '#20102c'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(7, -2, 8, 3, 8, 6); c.arc(0, 6, 8, 0, Math.PI); c.bezierCurveTo(-8, 3, -7, -2, 0, -12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(-3, 4, 2.2, 0, TAU); c.fill();
    c.restore();
  }
}

;
// Fans of Rouflage · IDA Y VUELTA (modo «ida», modos.js): no hay bandos. Todos salen de colados, se pintan y se congelan. Al empezar la caza, el CUERPO
// pintado de cada uno se queda escondido donde estaba y su dueño sale de Recursos Humanos con camisa de becario, linterna y IDA.balas cartas a buscar
// los cuerpos de los demás (el suyo no lo puede despedir). Si alguien despide tu cuerpo, estás fuera. Se acaba cuando solo queda un cuerpo, se acaba
// el tiempo o nadie tiene cartas, y gana una sola persona: la que más puntos sume (lo que aguantó su cuerpo más lo que cazó su becario).
// En el PvP cada plaza pasa a mover a su becario (los mensajes de siempre) y los cuerpos estrenan plazas nuevas detrás de las de siempre,
// iguales en todos los navegadores; los cuerpos no se mueven y sus silbidos los lleva el anfitrión.
'use strict';

const IDA = { balas: 3 };

// mientras se pintan (preparación y cuenta atrás) los colados no se ven entre ellos: cada uno se pinta a solas; a la caza ya salen los becarios y los cuerpos quietos
const idaOculto = e => modoEs('ida') && (J.fase === 'prep' || J.fase === 'cuenta') && e.clase === 'camaleon' && e !== J.yo;

// al empezar la caza (modoEmpiezaCaza): de cada colado sale su becario
function idaEmpieza() {
  if (!modoEs('ida')) return;
  const cuerpos = J.camaleones.slice(), base = J.pvp ? RFP.slots.length : 0;
  cuerpos.forEach((k, i) => {
    const p = SALIDA_CAZADORES[i % SALIDA_CAZADORES.length], v = Math.floor(i / SALIDA_CAZADORES.length);
    const h = nuevoEnte('cazador', 'becario', k.nombre, p[0] + (v % 2 ? 1 : -1) * 18 * Math.ceil(v / 2), p[1] + v * 6);
    if (k.ropa) { h.tipo = 'fan'; h.ropa = k.ropa; }      // su becario lleva lo mismo del armario
    h.cuerpo = k; k.dueno = h; h.balas = IDA.balas; h.dir = -Math.PI / 2; h.mira = i % 2 ? -1 : 1;
    // el cuerpo: quieto y congelado para siempre (sin cerebro), con sus puntos de colado
    if (!k.congelado) congela(k);
    k.hielo = 1; k.vx = k.vy = 0; k.bot = null; k.red = null;
    if (J.pvp) {
      const sl = RFP.slots[k.slot];
      h.slot = k.slot; h.humano = k.humano; sl.ente = h; sl.clase = 'cazador';
      k.slot = base + i; k.humano = false; k.remoto = !RFP.soyHost;
      RFP.slots.push({ s: k.slot, humano: false, clase: 'camaleon', tipo: k.tipo, nombre: k.nombre, mana: 0, yo: false, ente: k, cuerpo: true });
      if (k.jugador) { h.jugador = true; h.remoto = false; }
      else if (h.humano) h.remoto = true;
      else if (RFP.soyHost) { cerebroCazador(h); ronda(h); }
      else h.remoto = true;
    } else if (k.jugador) h.jugador = true;
    else { cerebroCazador(h); ronda(h); }
    if (k.jugador) { k.jugador = false; k.mio = true; J.yo = h; J.cuenta = h.pts; J.modo = 'cazador'; }
  });
  if (TALLER.abierto) cierraTaller();
  J.peligro = 0;
  cartel(tr('¡IDA Y VUELTA!'), tr('Tu cuerpo se queda escondido: despide a los demás antes de que encuentren el tuyo'), true);
  refrescaHud(true);
}
// han despedido un cuerpo (lo llama despide): su dueño queda fuera
function idaDespido(k) {
  const h = k.dueno; if (!h || h.fuera) return;
  h.fuera = true; h.tFuera = 0; h.balas = 0; h.vx = h.vy = 0; h.bot = null; h.marca = ''; h.alerta = 0;
  if (h.jugador) { avisa(tr('Han encontrado tu cuerpo: estás fuera'), 'malo'); refrescaHud(true); }
}
// ¿se acaba? (solo quien manda): queda un cuerpo, no hay tiempo o nadie tiene cartas
const idaAcaba = () => modoEs('ida') && (escondidos().length <= 1 || J.reloj <= 0 || !cazadoresVivos().length);

// tu cuerpo, para que no lo pierdas de vista: un «TÚ» flojito encima
function idaPinta(c) {
  if (!modoEs('ida') || J.fase !== 'caza' || !J.yo || !J.yo.cuerpo || J.yo.cuerpo.fuera) return;
  const k = J.yo.cuerpo; c.save(); c.globalAlpha = 0.55;
  rotulo(c, tr('TU CUERPO'), k.x, k.y - 66, 11, '#fff6ea', '#20102c', LETRA_GORDA);
  c.restore();
}

;
// Fans of Rouflage (prototipo) · LA PARTIDA: quién sale en cada papel, las fases (pintarse, cuenta atrás, caza y final), los silbidos
// obligatorios, la recta final, cuándo se gana o se pierde y los puntos. Las cifras están en REGLAS (entes.js).
'use strict';

function limpiaPartida() {
  E('esquina').hidden = false;
  if (J.pvp) rfpTermina();      // si era una partida por internet, se cierra el canal
  J.entes.length = 0; J.camaleones.length = 0; J.cazadores.length = 0; J.yo = null; J.resultado = null;
  J.cuenta = { narices: 0, silbidos: 0, aciertos: 0, fallos: 0, senuelos: 0, aguante: 0 };
  practicaCierra(); talentosLimpia(); modoPon(null); modoLimpia(); fpZonasLimpia(); J.fantasma = null; FOTO.cv = null; J.oscuro = 0; J.pings = 0; J.recta = false; J.peligro = 0; J.pausa = false; J.finMostrado = false; J.pvp = false;
  PUERTA.cerrada = true; PUERTA.abierta = 0;
  if (TALLER.abierto) cierraTaller();
  TALLER.herr = 'pincel'; TALLER.color = BLANCO_PIEL; TALLER.recientes = [BLANCO_PIEL]; TALLER.calco = true; TALLER.radio = RADIOS[2];
  limpiaFx(); limpiaAvisos();
  M.tmT = 1;
}

// la pantalla de título: el mapa de fondo con cinco alubias de paseo por la cafetería
function escenaTitulo() {
  if (MAPA.id !== mapaElegido()) cargaMapa(mapaElegido());
  limpiaPartida(); J.fase = 'titulo'; J.modo = 'camaleon'; J.t = 0;
  Object.keys(NOMBRES).forEach((tipo, i) => {
    const e = nuevoEnte('camaleon', tipo, NOMBRES[tipo], ...SALIDA_CAMALEONES[i]);
    e.bot = { estado: 'pasea', t: 0, camino: null, i: 0, atasco: 0, ax: e.x, ay: e.y, espera: rand(0, 1.5) };
  });
  musica('rfTitulo'); avanzaCamara(0, true);
}

// la postura de un colado bot: casi siempre firmes; a veces otra, para que no todos tengan la misma silueta
const posturaBot = () => pick(['firmes', 'firmes', 'firmes', 'bolita', 'estrella', 'saludo']);
function empiezaPartida(modo) {
  REPORTE.suceso('partida', { modo });
  limpiaPartida(); modoDesdeUrl(); if (modoEs('ida')) modo = 'camaleon'; J.modo = modo; J.t = 0; eventosPrepara();      // en solitario el modo sale de la URL (modos.js); en Ida y vuelta todos empiezan de colado
  if (modo === 'camaleon') {
    // tú eres CrazyBunny; tres compañeros se esconden por su cuenta y dos becarios esperan encerrados en Recursos Humanos
    const yo = nuevoEnte('camaleon', 'bunny', NOMBRES.bunny, ...SALIDA_CAMALEONES[0]); yo.jugador = true; J.yo = yo; J.cuenta = yo.pts; vistePartida(yo, ropaPartida());      // lo del armario (armario.js)
    const ocupados = [];
    [['squirrel', 0.2], ['fox', 0.86], ['meercat', 0.55]].forEach(([tipo, mana], i) => {
      const e = nuevoEnte('camaleon', tipo, NOMBRES[tipo], ...SALIDA_CAMALEONES[i + 1]);
      cambiaPostura(e, posturaBot()); cerebroCamaleon(e, mana); e.sitio = eligeSitio(e, ocupados); ocupados.push(e.sitio);
    });
    if (modoEs('ida')) { const e = nuevoEnte('camaleon', 'coon', NOMBRES.coon, ...SALIDA_CAMALEONES[4 % SALIDA_CAMALEONES.length]); cambiaPostura(e, posturaBot()); cerebroCamaleon(e, 0.4); e.sitio = eligeSitio(e, ocupados); ocupados.push(e.sitio); }
    else SALIDA_CAZADORES.slice(0, 2).forEach(([x, y], i) => { const h = nuevoEnte('cazador', 'becario', tr('Becario {n}').replace('{n}', [7, 12][i]), x, y);      // contra bots, siempre dos becarios (un escenario propio puede traer más salidas)
      cerebroCazador(h); h.dir = -Math.PI / 2 + (i ? 0.5 : -0.5); h.mira = i ? -1 : 1; });
    cambiaFase('prep');
  } else {
    // tú eres el becario; cinco colados ya están escondidos y pintados, cada uno con su maña
    const yo = nuevoEnte('cazador', 'becario', tr('Tú'), ...SALIDA_CAZADORES[1]); yo.jugador = true; J.yo = yo; J.cuenta = yo.pts; yo.dir = 0; vistePartida(yo, ropaPartida());
    const ocupados = [];
    baraja([['bunny', 0.5], ['squirrel', 0.2], ['fox', 0.88], ['meercat', 0.64], ['coon', 0.36]]).forEach(([tipo, mana]) => {
      const e = nuevoEnte('camaleon', tipo, NOMBRES[tipo], 0, 0);
      cambiaPostura(e, posturaBot());
      cerebroCamaleon(e, mana); e.sitio = eligeSitio(e, ocupados); ocupados.push(e.sitio); escondeYa(e);
    });
    cambiaFase('prep');      // en solitario la preparación son solo las prácticas en la sala de espera (REGLAS.prepCazador)
  }
  for (const e of J.entes) if (!e.sitio && !cabe(e.x, e.y)) [e.x, e.y] = sitioLibreCerca(e.x, e.y);      // nadie empieza encima de un mueble (se quedaría atascado)
  avanzaCamara(0, true);
  refrescaHud(true);
}

// lo que pasa al entrar en cada fase
function entraPrep() {
  J.reloj = J.modo === 'cazador' && !J.pvp ? REGLAS.prepCazador : REGLAS.prep; musica(temaDe('taller'));
  if (J.modo === 'cazador') { cartel(J.pvp ? tr('¡ERES CAZADOR!') : tr('¡CALENTAMIENTO!'), tr('Dispara a los camaleones de prácticas de la sala y gana cartas de despido')); practicaEmpieza(); }
  else cartel(tr('¡PÍNTATE!'), tr('Busca un sitio, cópiale los colores y congélate'));
}
function entraCuenta() {
  for (const h of J.cazadores) if (h.bot) h.balas = Math.min(REGLAS.balas, REGLAS.balasIni + Math.floor(rand(1, REGLAS.balasExtra + 1)));   // los becarios bot también hacen las prácticas (en el PvP manda lo que sincroniza el anfitrión)
  J.reloj = modoEs('retrato') ? RETRATO.cuenta : REGLAS.cuenta; J.digito = 0;
  if (modoEs('retrato')) { retratoPinta(true); if (J.modo === 'cazador') cartel(tr('SE BUSCAN'), tr('Memoriza sus fichas: ahí abajo tienes su pintura y su postura'), true); }   // el taller no se cierra: quien está pintando sigue (solo se le avisa)
  for (const e of J.camaleones) if (e.bot && e.bot.estado !== 'quieto') escondeYa(e);
  // si se te acaba el tiempo sin congelarte, te quedas congelado donde estés (luego puedes moverte, bajo tu cuenta y riesgo)
  if (J.modo === 'camaleon' && J.yo && !J.yo.congelado) { congela(J.yo); play('congela'); }
}
function entraCaza() {
  J.reloj = J.pvp ? REGLAS.cazaPvp : J.modo === 'camaleon' ? REGLAS.caza : REGLAS.cazaCazador;
  J.coladosIni = J.camaleones.length;      // para «más de la mitad» (cazaHecha, modos.js)
  if (J.modo === 'camaleon') fotoHaz(J.yo);      // la foto de tu escondite, para compartirla al acabar (foto.js)
  for (const e of J.camaleones) { e.silbido = REGLAS.primerSilbido + (e.jugador ? 0 : rand(0.05, 1.3)); e.avisado = false; }
  PUERTA.cerrada = false;
  for (const h of J.cazadores) if (h.bot) ronda(h);
  modoEmpiezaCaza(); botePrepara(); talentosCaza(); misionEvento('caza');      // los papeles secretos, el silbato (modos-extra.js) y el cubo (modos-bote.js)
  musica(temaDe('caza')); play('comienzaCaza');
  if (!modoEs('ida')) cartel(J.modo === 'camaleon' ? tr('¡QUE VIENEN!') : tr('¡A BUSCAR!'), modoNormal() ? (J.modo === 'camaleon' ? (TALLER.abierto ? tr('Los cazadores están sueltos: puedes seguir pintando') : tr('Microblizz apaga las luces para ahorrar')) : tr('Hay {n} colados. Toca donde creas que hay uno.').replace('{n}', escondidos().length)) : tr('Modo {m}', { m: modoTexto() }));
  if (J.pvp && !modoEs('ida') && ajusteSala(MODO.a, 'g') === 1 && J.coladosIni > 1) pista(tr('Los becarios ganan si despiden a más de la mitad: {n} de {t}', { n: Math.floor(J.coladosIni / 2) + 1, t: J.coladosIni }));
}
const ENTRA_FASE = { prep: entraPrep, cuenta: entraCuenta, caza: entraCaza };
function cambiaFase(f) {
  J.fase = f; J.tFase = 0;
  if (f !== 'prep') practicaCierra();
  if (f === 'prep') talentosReparte();      // las habilidades de cada uno (talentos-partida.js)
  tutoFase(f);
  if (Object.hasOwn(ENTRA_FASE, f)) ENTRA_FASE[f]();
  refrescaHud(true);
  if (J.pvp) rfpFase(f);      // PvP: el anfitrión se lo cuenta a los demás
}

// el silbido obligatorio: cada colado tiene su propio reloj y, si silba por gusto, su reloj vuelve a empezar (como en el juego
// original). Los bots con maña también silban por gusto cuando no hay ningún becario cerca, para elegir ellos el momento.
function avanzaSilbidos(dt) {
  for (const e of J.camaleones) {
    if (e.fuera) continue;
    e.pts.aguante += dt;
    if (e.congelado && e.enVista) e.pts.narices += dt * modoNarices(e);   // delante de sus narices: en la luz de un becario sin que te vea
    if (e.remoto) continue;      // PvP: el silbido de cada uno lo cuenta su dueño (o el anfitrión, si es de la máquina) y avisa a los demás
    const sinBecarios = () => J.cazadores.every(h => h.fuera || lejos(h.x, h.y, e.x, e.y) > 380);
    const r = RF.Silbidos.paso({ silbido: e.silbido, avisado: e.avisado, esMio: !!(e.jugador || e.mio), congelado: e.congelado, bot: e.bot }, dt, Math.random, sinBecarios);
    e.silbido = r.silbido; e.avisado = r.avisado;
    if (r.avisa) { avisa(tr('Silbido obligatorio en 5 segundos'), 'aviso'); play('tick'); }
    if (r.forzado) silba(e, true);
    else if (r.gusto) silba(e, false);
  }
}
// en la recta final los cazadores reciben pistas: un chivatazo a los bots, o una onda en pantalla si el cazador eres tú
function chivatazo() {
  const quedan = escondidos(); if (!quedan.length) return;
  if (J.modo === 'cazador') { for (const k of quedan) { const a = rand(0, TAU), d = rand(8, 30); ondaSilbido(k.x + Math.cos(a) * d, k.y - 22 + Math.sin(a) * d, k); } if (!J.pvp) return; }
  for (const h of J.cazadores) {
    if (!h.bot || h.fuera || h.balas <= 0) continue;
    let cerca = null, md = 1e9; for (const k of quedan) { const d = lejos(h.x, h.y, k.x, k.y); if (d < md) { md = d; cerca = k; } }
    if (cerca) { const a = rand(0, TAU), d = rand(30, 70); const antes = REGLAS.oido; REGLAS.oido = 1e9; oyeSilbido(h, cerca.x + Math.cos(a) * d, cerca.y + Math.sin(a) * d); REGLAS.oido = antes; }
  }
}

// el mundo: el reloj, las ayudas, los entes y la oscuridad (igual en todas las fases)
function avanzaMundo(dt) {
  J.t += dt; J.tFase += dt;
  for (const k of J.camaleones) k.enVista = false;
  senueloPaso(dt);
  humoPaso(J.yo);
  if (!J.pvp && typeof VISITA !== 'undefined' && VISITA.activa) visitaAvanza(dt);      // de visita en un escenario (visita.js)
  if (J.pvp) rfpPaso(dt);      // PvP: recibe lo de los demás, manda lo tuyo y, si eres el anfitrión, lleva a la máquina
  controlaJugador(dt); talentosAvanza(dt); poderAvanza(dt); fpZonasAvanza(dt); fantasmasAvanza(dt); balizaAvanza(dt); modoAvanza(dt); eventosAvanza(dt); cuarteoAvanza(dt);
  for (const e of J.entes) {
    if (e.bot && J.fase !== 'fin') (e.clase === 'cazador' ? piensaCazador : piensaCamaleon)(e, dt);
    else if (e.bot) e.vx = e.vy = 0;
    avanzaEnte(e, dt);
  }
  mascotasAvanza(dt);      // las mascotas del armario (mascotas.js)
  miraLosOjos();
  PUERTA.abierta = limita(PUERTA.abierta + (PUERTA.cerrada ? -dt : dt) * 1.5, 0, 1);
  J.oscuro += ((J.fase === 'caza' || (J.fase === 'fin' && J.tFase < 1.2)) && !extraOn('dia') ? 1 - J.oscuro : -J.oscuro) * Math.min(1, dt * 2.2);      // Jugar de día: las luces no se apagan
}
function avanzaPrep(dt, manda) {
  J.reloj -= dt;
  practicaAvanza(dt);
  if (manda && (J.reloj <= 0 || (J.pvp && rfpTodosListos()))) cambiaFase('cuenta');
}
function avanzaCuenta(dt, manda) {
  J.reloj -= dt;
  const d = Math.ceil(J.reloj - 0.4);
  if (d !== J.digito && d >= 1 && d <= 3) { J.digito = d; cartel(String(d), J.modo === 'camaleon' ? tr('Los becarios salen de Recursos Humanos') : tr('Los colados ya están escondidos'), true); play('cuenta', d); }
  if (manda && J.reloj <= 0) cambiaFase('caza');
}
// el peligro: la mayor sospecha que algún becario tiene de ti, y lo cerca que anda el más próximo
function avanzaPeligro(dt, yo) {
  // el peligro: la mayor sospecha que algún becario tiene de ti, y lo cerca que anda el más próximo
  let p = 0; for (const h of J.cazadores) if (!h.fuera && h.balas > 0) p = Math.max(p, 0.45 * limita(1 - lejos(h.x, h.y, yo.x, yo.y) / 230, 0, 1), h.bot ? Math.max(h.bot.sosp.get(yo) || 0, h.bot.objetivo === yo ? 0.7 : 0) : 0);
  const antes = J.peligro; J.peligro += (limita(p, 0, 1) - J.peligro) * Math.min(1, dt * 6);
  if (J.peligro >= 0.8 && antes < 0.8 && !yo.fuera) play('visto');      // un becario casi te tiene: el susto
}
// ¿se acaba? (en el PvP lo decide el anfitrión: rfpComprueba, y los demás lo reciben)
function avanzaCierre(yo, manda) {
  if (J.pvp) { if (manda) rfpComprueba(); else rfpSinAnfitrion(); }
  else if (modoEs('ida')) { if (idaAcaba()) termina(true, 'ida'); }
  else {
    const fin = RF.Fin.caza({ modo: J.modo, yoFuera: yo.fuera, escondidos: escondidos().length, cazadoresVivos: cazadoresVivos().length, boteLleno: boteLleno(), reloj: J.reloj });
    if (fin) termina(fin.victoria, fin.motivo);
  }
}
function avanzaCaza(dt, yo, manda) {
  J.reloj -= dt;
  avanzaSilbidos(dt);
  if (J.reloj <= REGLAS.rectaFinal && !J.recta) { J.recta = true; M.tmT = 1; musica(temaDe('recta')); cartel(tr('¡RECTA FINAL!'), J.modo === 'camaleon' ? tr('Los becarios reciben un chivatazo') : tr('Los colados silban más a menudo'), true); play('recta'); J.pings = 0; }
  if (J.recta) { J.pings -= dt; if (J.pings <= 0) { J.pings = J.modo === 'cazador' ? 6 : 10; chivatazo(); } }
  if (yo.clase === 'camaleon') avanzaPeligro(dt, yo);
  avanzaCierre(yo, manda);
}
function avanzaFin(dt) {
  J.peligro *= 0.9; galeriaAvanza(dt);
  if (J.tFase > 2.6 && !J.finMostrado) { J.finMostrado = true; muestraFin(); }
}
function avanzaPartida(dt) {
  avanzaMundo(dt);
  const yo = J.yo, manda = !J.pvp || rfpSoyAnfitrion();   // en el PvP, las fases las cambia el anfitrión (y avisa a los demás)
  if (J.fase === 'prep') avanzaPrep(dt, manda);
  else if (J.fase === 'cuenta') avanzaCuenta(dt, manda);
  else if (J.fase === 'caza') avanzaCaza(dt, yo, manda);
  else if (J.fase === 'fin') avanzaFin(dt);
}
// los ojos de cada alubia miran al cazador más cercano; si lo tienen encima, cara de susto
function miraLosOjos() {
  for (const e of J.camaleones) {
    if (e.fuera || e.hielo > 0.9) continue;
    let cerca = null, md = 330; for (const h of J.cazadores) if (!h.fuera) { const d = lejos(e.x, e.y, h.x, h.y); if (d < md) { md = d; cerca = h; } }
    if (cerca && J.fase !== 'prep') { e.ojoX = ((cerca.x - e.x) / md) * 1.7 * e.mira; e.ojoY = ((cerca.y - e.y) / md) * 1.2; e.susto = md < 150; }
    else { e.ojoX = e.moviendo ? 1 : 0; e.ojoY = 0; e.susto = false; }
  }
}

// los puntos de cada uno, con la misma cuenta para personas y bots (para la clasificación del final)
//   colado: camuflaje × 3 + segundos delante de sus narices × 12 + silbidos por gusto × 25 + segundos aguantados × 2 + 300 si no le pillan
//   becario: despidos × 150 − despidos improcedentes × 30 + (si no queda nadie) segundos de sobra × 4 y cartas que le quedan × 40
function marcadorDe(e) {
  if (J.pvp && e.puntosRed != null) return RF.Puntos.deRed(e);      // PvP: los puntos los cuenta el anfitrión (y la galería suma aparte)
  const peso = extraOn('halcon') ? HALCON.peso : HALCON.pesoNormal;
  if (e.clase === 'camaleon') return RF.Puntos.colado(e, peso);
  const colado = e.cuerpo ? marcadorDe(e.cuerpo) : e.contagiado ? RF.Puntos.coladoContagiado(e, 12) : 0;      // Contagio: lo ganado de colado se queda
  return RF.Puntos.becario(e, colado, escondidos().length, J.reloj);
}
function clasificacion() {
  return J.entes.filter(e => !e.dueno).map(e => ({
    nombre: e.jugador ? tr('Tú') : e.nombre, clase: e.clase, tipo: e.tipo, jugador: e.jugador, fuera: e.fuera, puntos: marcadorDe(e),
    marco: e.ropa && e.ropa.marco, titulo: e.ropa && e.ropa.titulo,      // del armario (armario-partida.js)
    detalle: e.clase === 'camaleon' ? (e.fuera ? tr('Despedido') : e.camo + ' %') : (e.pts.aciertos === 1 ? tr('1 despido') : tr('{n} despidos').replace('{n}', e.pts.aciertos)),
  })).sort((a, b) => b.puntos - a.puntos || (a.jugador ? -1 : 1));
}
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// el resultado de un colado: título, frase, filas, puntos y estrellas (y si ganó él o solo su bando)
function resultadoColado(victoria, motivo, yo, k) {
  let titulo, sub, filas, puntos, estrellas, bando = false;
  const vivos = J.camaleones.filter(e => !e.jugador && !e.fuera).length, total = J.camaleones.length - 1;
  puntos = marcadorDe(yo);
  estrellas = victoria ? 1 + (puntos >= 700 ? 1 : 0) + (puntos >= 880 ? 1 : 0) : 0;
  titulo = victoria ? (motivo === 'cartas' ? tr('¡SIN CARTAS!') : motivo === 'bote' ? tr('¡CUBO LLENO!') : tr('¡TE HAS LIBRADO!')) : tr('¡DESPEDIDO!');
  sub = victoria ? (motivo === 'cartas' ? tr('Los becarios se han quedado sin cartas de despido.') : motivo === 'bote' ? tr('Los colados han llenado el cubo de pintura antes de tiempo.') : tr('Se acaba el turno de noche y nadie te ha visto.')) : tr('Y eso que ni siquiera trabajabas aquí.');
  if (victoria && yo.fuera) {      // gana el bando, pero a ti te han despedido: sin estrellas, y fuera del PvP no cuenta como victoria tuya
    titulo = tr('¡DESPEDIDO, PERO GANÁIS!'); sub = tr('Tus compañeros han aguantado hasta el final.'); estrellas = 0;
    if (!J.pvp) { victoria = false; bando = true; }      // premio de derrota (sin el extra de ganar), sin misiones ni logros de victoria, y el servidor recibe que no ganaste
  } else if (J.pvp) {      // en el PvP gana o pierde todo el bando
    if (!victoria && motivo === 'mitad') { titulo = tr('¡HAN DESPEDIDO A MÁS DE LA MITAD!'); sub = tr('Microblizz da la noche por buena: con la mitad ya le cuadra el informe.'); }
    else if (!victoria) { titulo = tr('¡OS HAN DESPEDIDO A TODOS!'); sub = tr('Microblizz deja la estación limpia de colados.'); }
  }
  filas = [[tr('Camuflaje'), yo.camo + ' %'], [tr('Has aguantado'), mmss(k.aguante)], [tr('Delante de sus narices'), Math.round(k.narices) + ' s'], [tr('Silbidos por gusto'), String(k.silbidos)], [tr('Compañeros en pie'), vivos + ' / ' + total]];
  return { victoria, bando, titulo, sub, filas, puntos, estrellas };
}
// el resultado de un becario
function resultadoBecario(victoria, motivo, yo, k, quedan) {
  let titulo, sub, filas, puntos, estrellas;
  const total = J.camaleones.length, hechos = total - quedan.length;
  puntos = marcadorDe(yo);
  estrellas = victoria ? 1 + (k.fallos <= 2 ? 1 : 0) + (k.fallos === 0 || J.reloj >= 45 ? 1 : 0) : 0;
  titulo = victoria ? (motivo === 'mitad' ? tr('¡MÁS DE LA MITAD!') : tr('¡TODOS DESPEDIDOS!')) : motivo === 'cartas' ? tr('¡SIN CARTAS!') : motivo === 'bote' ? tr('¡CUBO LLENO!') : tr('SE TE HAN ESCAPADO');
  sub = victoria ? tr('Microblizz te felicita. El sueldo no te lo sube, claro.') : motivo === 'cartas' ? tr('Demasiados despidos improcedentes. Recursos Humanos quiere verte.') : motivo === 'bote' ? tr('Los colados han llenado el cubo de pintura delante de tus narices.') : tr('Se acabó tu turno y aún quedaban {n} colados.').replace('{n}', quedan.length);
  filas = [[tr('Despedidos'), (J.pvp ? k.aciertos : hechos) + ' / ' + total], [tr('Despidos improcedentes'), String(k.fallos)], [tr('Cartas que te quedan'), String(Math.max(0, yo.balas))], [tr('Tiempo de sobra'), victoria ? mmss(J.reloj) : '0:00']];
  return { victoria, bando: false, titulo, sub, filas, puntos, estrellas };
}
// `fin` solo en el PvP: lo que cuenta el anfitrión (los puntos y las cifras de cada uno), que es lo que vale
function termina(victoria, motivo, fin) {
  if (J.fase === 'fin') return;
  REPORTE.suceso('resultado', { victoria: !!victoria, motivo, modo: J.modo, pvp: !!fin });
  if (fin) rfpAplicaFin(fin);
  J.fase = 'fin'; J.tFase = 0; M.tmT = 1;
  if (TALLER.abierto) cierraTaller();
  const yo = J.yo, k = J.cuenta, quedan = escondidos();
  if (J.modo === 'camaleon' && yo && !yo.fuera) fotoHaz(yo);      // si sigues escondido, la foto de cómo acabaste (antes de que se vea a todos)
  for (const e of quedan) { descongela(e); if (e !== yo) fxTexto(e.x, e.y - 74, e.nombre, '#fff6ea', 12); }   // al acabar, todos los escondidos se dejan ver
  const r = J.modo === 'camaleon' ? resultadoColado(victoria, motivo, yo, k) : resultadoBecario(victoria, motivo, yo, k, quedan);
  victoria = r.victoria; const { bando, titulo, filas, puntos, estrellas } = r; let sub = r.sub;
  const enTutorial = tutoFaltan().length > 0;      // la victoria que acaba el tutorial aún no abre mapa
  if (!J.pvp) { const consejo = tutoFin(victoria); if (consejo) sub += ' ' + consejo; }      // sin conexión: se apunta la victoria y se aconseja probar los dos bandos antes del PvP
  galeriaPrepara();      // la galería de disfraces, si está puesta (galeria.js)
  J.resultado = { victoria, bando, motivo, titulo, sub, filas, puntos, estrellas, ranking: clasificacion() };
  modoResultado(J.resultado, victoria); victoria = J.resultado.victoria;      // el bufón, el ojo de halcón y el retrato robot cambian el resultado
  { const nuevo = mapasFin(victoria && !enTutorial); if (nuevo) J.resultado.sub += ' ' + nuevo; }      // cada victoria (también en línea) abre el mapa siguiente (elige-mapa.js)
  economiaPartida(J.resultado);      // Gotas y experiencia del pase (economia.js; solo en la alfa)
  talentosFin(J.resultado);      // la experiencia de becario o de colado (talentos-fin.js)
  misionEvento('fin', J.resultado);      // misiones del día y logros (misiones.js)
  const alegre = victoria || J.resultado.bando; musica(alegre ? 'rfWin' : 'rfLose'); play(alegre ? 'crown' : 'sad');
  refrescaHud(true);
  if (J.pvp) rfpCierra(victoria);      // PvP: se apunta el resultado en el servidor
}

/* ---------- lo que hacen los botones (y sus teclas) ---------- */
function accionPintar() { if (TALLER.abierto) { cierraTaller(); play('select'); } else if (jugando() && J.yo.clase === 'camaleon') abreTaller(); }
function accionCongelar() {
  const yo = J.yo; if (!jugando() || yo.clase !== 'camaleon') return;
  if (TALLER.abierto) cierraTaller();
  if (yo.congelado) { descongela(yo); play('descongela'); }
  else if (boteLleva(yo)) { play('deny'); pista(tr('Con la gota no puedes congelarte: llévala al cubo'), 2); }
  else {
    congela(yo); play('congela');
    fxTexto(yo.x, yo.y - 66, yo.camo + ' %', colorCamo(yo.camo), 19);
    pista(yo.pintado ? veredicto(yo.camo) : tr('Sin pintar se te ve mucho: toca PINTAR'), 3.2);
  }
  refrescaHud(true);
}
function accionSilbar() { const yo = J.yo; if (J.fase === 'caza' && jugando() && yo.clase === 'camaleon' && !TALLER.abierto) silba(yo, false); }
// «¡Listo!»: si ya estás congelado, no hace falta esperar a que acabe el tiempo de pintarse
function accionListo() { if (J.fase === 'prep' && jugando() && !TALLER.abierto && J.yo.congelado) { play('select'); if (J.pvp) rfpListo(); else cambiaFase('cuenta'); } }
function accionPausa() {
  if (J.fase !== 'prep' && J.fase !== 'caza' && J.fase !== 'cuenta') return;
  if (J.pvp) { const abierta = !E('p-pausa').hidden; if (!abierta && TALLER.abierto) cierraTaller(); muestraPausa(!abierta); return; }      // por internet la partida no se para: solo se enseña el menú
  J.pausa = !J.pausa; if (J.pausa && TALLER.abierto) cierraTaller();
  muestraPausa(J.pausa); play('select');
}

;
// Fans of Rouflage · LOS ICONOS de la interfaz (dibujados, sin emojis): trazos SVG de 24 × 24 que pinta ponIcono() de js/interfaz.js. Estaban en
// interfaz.js (que pasaba de 25 KB); otros archivos añaden los suyos con Object.assign(ICONOS, {…}). Va justo antes de interfaz.js.
'use strict';

const ICONOS = {
  // los del título nuevo (titulo.js): percha del ARMARIO, entrada del PASE, bolsa de la TIENDA y dos galletas de AMIGOS
  casa: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10.5 19v-4.5h3V19"/>',
  engranaje: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  flecha: '<path d="M9 5l7 7-7 7" stroke-width="3"/>',
  percha: '<path d="M12 7.2a2.2 2.2 0 1 1 2.2-2.2c0 1.1-.9 1.5-2.2 2.4L3.4 13.6c-1 .8-.5 2.4.8 2.4h15.6c1.3 0 1.8-1.6.8-2.4L12 7.6"/>',
  pase: '<path d="M3.5 7.5h17v3a1.8 1.8 0 0 0 0 3.6v3.4h-17v-3.4a1.8 1.8 0 0 0 0-3.6z"/><path d="M9 8v8.5" stroke-dasharray="1.6 1.8"/><path d="M14.6 9.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" stroke-width="1"/>',
  bolsa: '<path d="M5 8.5h14l-1.2 11.5H6.2z"/><path d="M8.8 8.5V7a3.2 3.2 0 0 1 6.4 0v1.5"/>',
  amigos: '<circle cx="8.5" cy="7.5" r="3"/><path d="M3 19.5c0-3.4 2.4-5.6 5.5-5.6s5.5 2.2 5.5 5.6"/><circle cx="16.6" cy="8.6" r="2.5"/><path d="M15.4 13.9c3.2-.5 5.6 1.6 5.6 5"/>',
  pincel: '<path d="M20 4l-7.6 7.6"/><path d="M12.7 11.3l2 2c-1 3.4-3.7 6.1-9.7 6.6 1.6-1.9 1.4-3 1.8-4.6.5-2 2.5-3.6 5.9-4z" fill="currentColor"/>',
  gota: '<path d="M13.4 6.6l4 4"/><path d="M15 8.2 6.2 17l-1.6 3.4L8 18.8l8.8-8.8"/><path d="M16.2 4.2a2.5 2.5 0 0 1 3.6 3.6l-2 2-3.6-3.6z" fill="currentColor"/>',
  cubo: '<path d="M5 11.6 12 4.6l7 7-6.4 6.4a1.5 1.5 0 0 1-2.1 0L5 12.6z"/><path d="M8.6 8 5.2 4.6"/><path d="M19.6 15.4c1 1.4 1.6 2.3 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-.8.6-1.7 1.6-3.1z" fill="currentColor"/>',
  deshacer: '<path d="M8 5 3.5 9.5 8 14"/><path d="M3.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>',
  ojo: '<path d="M2 12c2.6-4.4 6-6.5 10-6.5s7.4 2.1 10 6.5c-2.6 4.4-6 6.5-10 6.5S4.6 16.4 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  hielo: '<path d="M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7"/><path d="M9.5 3.6 12 6l2.5-2.4M9.5 20.4 12 18l2.5 2.4"/>',
  andar: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  cabezaRedonda: '<circle cx="12" cy="12" r="6.5" fill="currentColor"/>',
  cabezaCuadrada: '<rect x="5.5" y="5.5" width="13" height="13" fill="currentColor"/>',
  rapida: '<path d="M13 3 6 13h5l-1 8 7-10h-5z" fill="currentColor" stroke-linejoin="round"/><path d="M3 8h2M2.5 12h2M3 16h2"/>',
  senuelo: '<path d="M3 15c3-7 5 3 8-4s4 4 7-3"/><circle cx="19.5" cy="17.5" r="2.2"/>',
  podio: '<path d="M2.5 20.5h19M9 20.5V11.5h6v9M3.5 20.5V15H9M15 13.5h5.5v7M12 2.8l1 2.1 2.3.3-1.65 1.6.4 2.3L12 8l-2.05 1.1.4-2.3L8.7 5.2l2.3-.3z"/>',
  apagon: '<path d="M4 7.5h7l5-3v12l-5-3H4zM16 9.5v2M3 3l18 18"/>',
  baliza: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10zM12 7.5v4M12 13.6v.4"/>',
  mano: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.4L3.6 14.2a1.4 1.4 0 0 1 2.3-1.6L8 15V12"/>',
  granada: '<circle cx="11" cy="14.5" r="6.2"/><path d="M9 8.4V5.2h4v3.2M13 5.2l4.2-1.8M3.2 4.6l2 1.4M2.4 9.6h2.4M20 10.6l1.6-1.6M20.6 14.6h1.8"/>',
  silbato: '<path d="M3 9.5h11.5M3 9.5V13h6.2"/><circle cx="14.5" cy="14" r="5.6"/><circle cx="14.5" cy="14" r="1.5" fill="currentColor"/><path d="M14.5 2.4v2.4M19 3.8l-1.3 2.1M10 3.8l1.3 2.1"/>',
  pausa: '<path d="M8.2 5v14M15.8 5v14" stroke-width="3.6"/>',
  sonido: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15.5 9.5c1.3 1.4 1.3 3.6 0 5M18 7c2.6 2.8 2.6 7.2 0 10"/>',
  musica: '<path d="M9 18V6l10-2v12"/><circle cx="6.8" cy="18" r="2.4" fill="currentColor"/><circle cx="16.8" cy="16" r="2.4" fill="currentColor"/>',
  linea: '<path d="M5 19 19 5" stroke-width="3"/><circle cx="5" cy="19" r="1.8" fill="currentColor"/><circle cx="19" cy="5" r="1.8" fill="currentColor"/>',
  cuadro: '<rect x="4.5" y="5.5" width="15" height="13" rx="2" fill="currentColor" fill-opacity=".35"/>',
  circulo: '<circle cx="12" cy="12" r="7.5" fill="currentColor" fill-opacity=".35"/>',
  lupa: '<circle cx="10" cy="10" r="6.6"/><path d="M15 15l6 6M10 7v6M7 10h6"/>',
  diana: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><path d="M12 1.4v3M12 19.6v3M1.4 12h3M19.6 12h3"/>',
};

;
// Fans of Rouflage (prototipo) · LA INTERFAZ: todo lo que va por encima del lienzo. El marcador y
// los botones de la partida, los avisos y las pantallas de título, ayuda y pausa. La pantalla del final (con su
// mapa de dónde estaba cada uno) está en interfaz-fin.js y el panel del
// taller (pintarse), en interfaz-taller.js.
'use strict';

const E = id => document.getElementById(id);
// (los iconos, ICONOS, están en js/iconos.js, que va justo antes)
const ESTRELLA = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
function ponIcono(el, nombre) { el.dataset.icono = nombre; el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONOS[nombre] + '</svg>'; }
function ponIconos() { for (const el of document.querySelectorAll('i[data-icono]')) ponIcono(el, el.dataset.icono); }

/* ---------- avisos, cartel y pista ---------- */
function avisa(texto, tipo = 'aviso') {
  // en los menús (tienda, armario, pase…) el marcador está escondido y su caja de avisos con él: va al aviso común de la serie (toast, core)
  if (E('hud').hidden) { toast(texto, tipo === 'bueno'); return; }
  const caja = E('avisos'), p = document.createElement('p'); p.className = tipo; p.textContent = texto; caja.appendChild(p);
  // en el móvil en vertical: como mucho dos a la vez, duran menos y salen justo debajo del marcador (y de la tira de retratos), nunca encima
  const movil = matchMedia('(orientation: portrait) and (max-width: 600px)').matches;
  while (caja.children.length > (movil ? 2 : 4)) caja.firstChild.remove();
  colocaAvisos();
  const dura = Math.max(movil ? 2800 : 4200, tiempoLectura(texto) * 1000);      // los largos, lo que se tarda en leerlos
  setTimeout(() => p.classList.add('adios'), dura); setTimeout(() => p.remove(), dura + 500);
}
// dónde acaba por abajo lo de arriba del marcador (reloj, CARTAS / COLADOS y la tira de retratos)
function finMarcador() {
  let abajo = 0;
  for (const id of ['arriba', 'estado', 'retratos']) { const el = E(id); if (el && !el.hidden && el.getClientRects().length) abajo = Math.max(abajo, el.getBoundingClientRect().bottom); }
  return abajo;
}
function colocaAvisos() { const abajo = finMarcador(); E('avisos').style.top = abajo ? Math.round(abajo + 8) + 'px' : ''; }
// para la cámara: cuánto tapa el marcador por arriba, para que el borde de arriba del mapa pueda bajar por debajo de él y no quede nadie escondido detrás
const MARGEN = { t: -1e9, px: 70 };
function margenArriba() {
  const ahora = performance.now();
  if (ahora - MARGEN.t > 400) { MARGEN.t = ahora; MARGEN.px = E('hud').hidden ? 70 : Math.max(70, finMarcador() + 8); }
  return MARGEN.px;
}
function limpiaAvisos() { E('avisos').textContent = ''; E('cartel').hidden = true; PISTA.hasta = 0; }
// el cartel grande del centro; con `numero`, la cifra de la cuenta atrás
function cartel(titulo, sub = '', numero = false) {
  const c = E('cartel'); E('cartel-t').textContent = titulo; E('cartel-s').textContent = sub;
  c.hidden = false; c.classList.toggle('numero', numero && titulo.length < 3); c.classList.remove('sale'); void c.offsetWidth; c.classList.add('sale');
}
// una frase de ayuda sobre los botones: la que toca en cada momento o, durante unos segundos, una concreta
const PISTA = { texto: '', hasta: 0, vista: '' };
const tiempoLectura = texto => 1.2 + String(texto).length / 14;      // segundos para leer un texto con calma (unas 14 letras por segundo)
function pista(texto, segundos = 2.5) { PISTA.texto = texto; PISTA.hasta = J.t + Math.max(segundos, tiempoLectura(texto)); }
// la explicación del fantasma sale los primeros segundos y luego se va (antes se quedaba para siempre tapando su botón)
function pistaEspectador(yo) {
  if (yo.tPistaFant === undefined) yo.tPistaFant = J.t;
  if (J.t - yo.tPistaFant > 15) return '';
  const p = poderDe(); return p ? tr(p.pista) : tr('Espectador: pasea por el mapa (WASD o arrastra el dedo). Para irte, ME RETIRO.');      // la pista del poder que llevas (cambia al usarlo)
}
// el camaleón: pintarse y congelarse en la preparación; en la caza, qué hacer según lo cerca que está el becario
function pistaCamaleon(yo) {
  if (J.fase === 'prep') return !yo.pintado ? tr('Ve a donde quieras esconderte y toca PINTAR') : !yo.congelado ? tr('Toca CONGELAR para quedarte quieto y desaparecer') : tr('Congelado. Toca ¡LISTO! o retócate con PINTAR');
  if (J.fase !== 'caza') return '';
  const mira = J.cazadores.find(h => h.bot && !h.fuera && h.bot.objetivo === yo && (h.bot.estado === 'sospecha' || h.bot.estado === 'apunta'));
  if (mira && mira.bot.estado === 'apunta') return yo.granada > 0 ? tr('¡Te ha visto! Corre o lanza la granada de humo') : tr('¡Te ha visto! Arrastra para salir corriendo');
  if (!yo.congelado) return tr('¡Se te ve! Corre a otro sitio y toca CONGELAR');
  if (mira) return tr('Un becario sospecha de ti: quieto… o corre');
  return J.tFase < 7 ? tr('Quieto. Si un becario pone «!», sal corriendo') : '';
}
// las prácticas: la explicación se queda hasta el primer acierto (así se aprende a disparar) y luego cuánto falta
function pistaPracticas() {
  if (!PRACTICA.activa) return tr('Espera en Recursos Humanos: los colados se están pintando');
  if (!PRACTICA.aciertos) return ENTRADA.tactil || matchMedia('(pointer: coarse)').matches ? tr('Prácticas: arrastra para andar y TOCA a un camaleón escondido para dispararle. Fallar no gasta cartas') : tr('Prácticas: WASD para andar y HAZ CLIC en un camaleón escondido para dispararle. Fallar no gasta cartas');
  if (PRACTICA.extra >= REGLAS.balasExtra) return tr('¡Cartas al máximo! Sigue practicando hasta la caza');
  return tr('Cada {n} despidos, una carta extra ({c} de {m} ganadas)', { n: PRACTICA_POR_CARTA, c: PRACTICA.extra, m: REGLAS.balasExtra });
}
function pistaDeAhora() {
  if (bocadilloActivo()) return '';      // con un bocadillo del tutorial en pantalla, la franja de pistas se calla
  if (J.t < PISTA.hasta) return PISTA.texto;
  const yo = J.yo; if (!yo || TALLER.abierto) return '';
  if (espectando()) return pistaEspectador(yo);
  if (yo.fuera) return '';
  if (yo.invis > 0) return tr('Invisible: los becarios no te ven ({n} s)', { n: Math.ceil(yo.invis) });
  if (yo.clase === 'camaleon') return pistaCamaleon(yo);
  if (J.fase === 'prep') return pistaPracticas();
  if (J.fase === 'caza' && (J.tFase < 9 || !(SAVE.tuto && SAVE.tuto.disparo))) return ENTRADA.tactil ? tr('Arrastra para andar. Toca donde creas que hay un colado') : tr('WASD para andar. Haz clic donde creas que hay un colado');
  return '';
}

/* ---------- la clasificación en vivo (botón de la esquina): quién va primero, solo números sobre el mapa ---------- */
const RANKING = { abierto: (() => { try { return localStorage.getItem('rouflage-ranking') === '1'; } catch (_) { return false; } })(), t: 0, txt: '' };
function refrescaRanking() {
  const ver = RANKING.abierto && J.fase !== 'titulo' && J.fase !== 'paseo' && !TALLER.abierto && !extraOn('apagon'), el = E('ranking'), b = E('b-ranking');
  if (b.hidden !== extraOn('apagon')) b.hidden = extraOn('apagon');      // Apagón total: ni ranking ni botón
  if (b.classList.contains('puesto') !== RANKING.abierto) b.classList.toggle('puesto', RANKING.abierto);
  if (el.hidden === ver) { el.hidden = !ver; RANKING.txt = ''; }      // al volver a salir, se pinta de nuevo al momento
  if (!ver || (RELOJ - RANKING.t < 0.5 && RANKING.txt)) return;      // dos veces por segundo basta (con el reloj general: J.t vuelve a 0 en cada partida)
  RANKING.t = RELOJ;
  const html = clasificacion().map((r, i) => `<li class="${r.jugador ? 'yo' : ''}${r.fuera ? ' fuera' : ''}"><i>${i + 1}</i><span${marcoColor(r.marco) ? ` class="marco-ar" style="border-color:${marcoColor(r.marco)}"` : ''}>${esc(r.nombre)}</span><b>${r.puntos}</b></li>`).join('');
  if (html !== RANKING.txt) { RANKING.txt = html; el.innerHTML = html; }
}

/* ---------- el marcador y los botones ---------- */
const HUD = {};
function ponTexto(clave, el, txt) { if (HUD[clave] !== txt) { HUD[clave] = txt; el.textContent = txt; } }
function colorCamo(n) { return n < 50 ? '#ff4b5c' : n < 70 ? '#ffcb3d' : '#7ee04a'; }
// lo que le espera a un camaleón con ese camuflaje, en una frase
function veredicto(n) { return n < 50 ? tr('Se te ve mucho: mejor píntate un poco más') : n < 65 ? tr('Regular: de lejos cuelas, de cerca no') : n < 80 ? tr('Bien pintado. De cerca aún te la juegas') : tr('¡Casi no se te ve!'); }
// arriba: el papel, la fase, el silbato caliente, el reloj y los botones del fantasma
function hudCabecera(cam, caza, paseo) {
  if (HUD.rol !== J.modo) { HUD.rol = J.modo; const c = E('chip-rol'); c.dataset.rol = J.modo; c.querySelector('b').textContent = cam ? tr('CAMALEÓN') : tr('CAZADOR'); ponIcono(c.querySelector('i'), cam ? 'pincel' : 'diana'); }
  ponTexto('fase', E('fase-txt'), paseo ? tr('Habitación') : J.fase === 'prep' ? (cam ? tr('Píntate') : tr('Calentamiento')) : J.fase === 'cuenta' ? tr('Preparados') : caza ? (cam ? tr('Aguanta') : tr('Encuéntralos')) : '');
  // el silbato caliente va en su propia etiqueta, en la fila de abajo (encima del reloj pisaba el resto en el móvil)
  const caliente = caza ? silbatoTexto() : ''; if (HUD.calienteVer !== !!caliente) { HUD.calienteVer = !!caliente; E('e-caliente').hidden = !caliente; }
  if (caliente) ponTexto('caliente', E('e-caliente-n'), caliente);
  ponTexto('reloj', E('reloj'), J.fase === 'cuenta' || J.fase === 'fin' || paseo ? '' : mmss(J.reloj));
  const prisa = (J.fase === 'prep' || caza) && J.reloj <= 10; if (HUD.prisa !== prisa) { HUD.prisa = prisa; E('reloj').classList.toggle('prisa', prisa); }
  refrescaPoder(); refrescaChivato(); refrescaHab();      // los botones del fantasma (fantasma-poder.js, modos-fantasma.js)
  refrescaRanking();
}
// lo de cada papel: qué botones y marcadores se ven
function hudBotones(yo, cam, caza, paseo) {
  const ver = { 'e-camo': cam && !paseo, 'e-silbo': cam && caza, 'e-balas': !cam && !paseo && J.fase !== 'sala', 'e-quedan': !cam && !paseo && J.fase !== 'sala', 'acciones': cam && (J.fase === 'prep' || caza || J.fase === 'sala') && !TALLER.abierto && !yo.fuera,
    'b-silbar': caza && !espectando(), 'b-zoom': !cam && !paseo && !yo.fuera && !TALLER.abierto, 'b-retiro': espectando(), 'b-granada': cam && (caza || J.fase === 'sala') && yo.granada > 0 && !yo.fuera, 'b-listo': J.fase === 'prep' && yo.congelado && !yo.listo, 'estado': !TALLER.abierto, 'avisos': !TALLER.abierto };
  for (const id in ver) if (HUD['v-' + id] !== ver[id]) { HUD['v-' + id] = ver[id]; E(id).hidden = !ver[id]; }
}
function hudCamaleon(yo, caza) {
  const medido = yo.congelado || TALLER.abierto, n = medido ? yo.camo : -1;
  if (HUD.camo !== n) { HUD.camo = n; E('e-camo-n').textContent = n < 0 ? '—' : n + ' %'; E('e-camo-b').style.width = Math.max(0, n) + '%'; E('e-camo-b').style.background = colorCamo(n); }
  if (HUD.hielo !== yo.congelado) { HUD.hielo = yo.congelado; E('b-congelar-t').textContent = yo.congelado ? tr('MOVERSE') : tr('CONGELAR'); E('b-congelar').classList.toggle('puesto', yo.congelado); ponIcono(E('b-congelar').querySelector('i'), yo.congelado ? 'andar' : 'hielo'); }
  if (caza) { ponTexto('silbo', E('e-silbo-n'), yo.silbido > 1e6 ? '—' : String(Math.max(0, Math.ceil(yo.silbido)))); const pronto = yo.silbido <= 5; if (HUD.pronto !== pronto) { HUD.pronto = pronto; E('e-silbo').classList.toggle('pronto', pronto); } }      // (— con SIN SILBIDO)
  E('peligro').style.opacity = caza ? (J.peligro * J.peligro * (0.75 + 0.25 * Math.sin(J.t * 9))).toFixed(3) : 0;
}
function hudCazador(yo) {
  if (HUD.balas !== yo.balas) { HUD.balas = yo.balas; E('e-balas-n').innerHTML = Array.from({ length: REGLAS.balas }, (_, i) => `<i${i < yo.balas ? '' : ' class="gastada"'}></i>`).join(''); }
  ponTexto('quedan', E('e-quedan-n'), String(escondidos().length));
  E('peligro').style.opacity = yo.ciego > 0 ? 0.16 : 0;
}

function refrescaHud(todo) {
  const yo = J.yo, enPartida = J.fase !== 'titulo' && !!yo && !J.finMostrado && !(J.fase === 'sala' && E('p-busca').hidden && !(typeof VISITA !== 'undefined' && VISITA.activa));      // la sala viva, solo con su pantalla delante
  if (todo) for (const k in HUD) delete HUD[k];
  if (HUD.visible !== enPartida) { HUD.visible = enPartida; E('hud').hidden = !enPartida; }
  if (!enPartida) { E('peligro').style.opacity = 0; E('ranking').hidden = true; RANKING.txt = ''; return; }
  const cam = yo.clase === 'camaleon', caza = J.fase === 'caza', paseo = J.fase === 'paseo';
  hudCabecera(cam, caza, paseo);
  hudBotones(yo, cam, caza, paseo);
  if (cam) hudCamaleon(yo, caza); else hudCazador(yo);
  const p = caza || J.fase === 'prep' ? pistaDeAhora() : '';
  if (HUD.pista !== p) { HUD.pista = p; E('pista').hidden = !p; E('pista').textContent = p; }
}

/* ---------- pantallas ---------- */
const PANTALLAS = ['p-titulo', 'p-bots', 'p-ayuda', 'p-opciones', 'p-pausa', 'p-fin', 'p-pvp', 'p-amigos', 'p-busca', 'p-clasif', 'p-pvp-info', 'p-diario', 'p-pase', 'p-tienda', 'p-gacha'];
// el caos primordial (lo que gasta jugar en línea) solo se ve donde se gasta: en el botón EN LÍNEA del título y en las pantallas del PvP (decidido por Daniel el 24-10-2026: en todos los menús molestaba)
const PANTALLAS_CAOS = ['p-titulo', 'p-pvp', 'p-amigos', 'p-busca', 'p-pvp-info'];
function pantalla(id) { REPORTE.suceso('pantalla', { id }); for (const p of PANTALLAS) E(p).hidden = p !== id; if (typeof energiaMenu === 'function') energiaMenu(PANTALLAS_CAOS.includes(id)); }
let _trasAyuda = null;
function irTitulo() { escenaTitulo(); pantalla('p-titulo'); refrescaHud(true); refrescaSonido(); diarioAlTitulo(); misionBoton(); if (typeof refrescaTitulo === 'function') refrescaTitulo(); }
function muestraAyuda(luego, modo) { _trasAyuda = luego || null; if (typeof ayudaPinta === 'function') ayudaPinta(modo); pantalla('p-ayuda'); misionEvento('ayuda'); }      // ayuda.js: las tarjetas
function muestraPausa(si) {
  E('b-reiniciar').hidden = J.pvp; J.avisoRetiro = false; E('b-salir').textContent = J.pvp ? tr('Rendirse') : typeof ESC_PRUEBA !== 'undefined' && ESC_PRUEBA.activa ? tr('VOLVER A MI ESCENARIO') : tr('Salir al menú');      // por internet no se reinicia: solo se sigue o se rinde uno
  pantalla(si ? 'p-pausa' : null); refrescaSonido();
}
// al elegir papel: la primera vez se enseña antes cómo se juega
// la pantalla CONTRA BOTS: el papel (viene marcado desde la tarjeta del título) y el mapa, y luego ¡JUGAR!
const BOTS = { modo: 'camaleon' };
function abreBots(modo) { audioInit(); play('select'); BOTS.modo = modo; pintaBots(); if (MAPA.id !== mapaElegido()) { cargaMapa(mapaElegido()); escenaTitulo(); } pintaBotonesMapa(); pantalla('p-bots'); }      // los candados de los mapas, al día (elige-mapa.js)
function pintaBots() {
  E('b-bots-camaleon').classList.toggle('elegido', BOTS.modo === 'camaleon');
  E('b-bots-cazador').classList.toggle('elegido', BOTS.modo === 'cazador');
}
function elige(modo) {
  audioInit(); play('select');
  let visto = false; try { visto = localStorage.getItem('rouflage-ayuda') === '1'; } catch (_) { /* sin guardar */ }
  if (!visto) { try { localStorage.setItem('rouflage-ayuda', '1'); } catch (_) { /* sin guardar */ } muestraAyuda(() => empiezaSeguro(modo), modo); return; }
  empiezaSeguro(modo);
}
// empezar sin quedarse pillado: si algo falla (una partida guardada rara, por ejemplo), se dice, se apunta (errores.js lo manda al servidor) y se vuelve al título
function empiezaSeguro(modo) {
  pantalla(null);
  try { empiezaPartida(modo); }
  catch (e) {
    setTimeout(() => { throw e; });      // para el registro de errores
    irTitulo(); avisa(tr('No se ha podido empezar la partida. Si se repite, prueba OPCIONES › Borrar todo mi progreso (alfa).'), 'malo');
  }
}
// las barras de volumen (título y pausa) enseñan lo que hay; el icono de al lado silencia y recupera
function refrescaSonido() {
  for (const id of ['b-sonido', 'b-sonido2']) E(id).classList.toggle('apagado', AUDIO.mudo);
  for (const id of ['b-musica', 'b-musica2']) E(id).classList.toggle('apagado', AUDIO.sinMusica);
  for (const id of ['v-sonido', 'v-sonido2']) E(id).value = Math.round(AUDIO.vol * 100);
  for (const id of ['v-musica', 'v-musica2']) E(id).value = Math.round(AUDIO.volMus * 100);
  for (const id of ['b-viejo', 'b-viejo2']) { E(id).hidden = !NUCLEO.desarrollo; E(id).textContent = AUDIO.viejo ? tr('Sonido: antiguo') : tr('Sonido: nuevo'); }      // temporal, para comparar el sonido viejo con el nuevo (solo en desarrollo: en la web no tiene sentido)
}

// los dibujos de las dos tarjetas del título, hechos con las piezas del propio juego
function pintaTarjetas() {
  const falsa = (tipo, x, y, clase = 'camaleon') => { const [piel, pctx] = nuevaPiel(clase === 'cazador' ? '#aab4c4' : BLANCO_PIEL); return { clase, tipo, x, y, mira: 1, dir: 0, hielo: 0, piel, pctx, pasos: [], semilla: 3, anda: 0, alerta: 0, ciego: 0, balas: 5 }; };
  const trozo = (c, x0, y0, z) => { c.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); c.drawImage(MAPA.fondo, 0, 0, ANCHO, ALTO); };
  // camaleón: una alubia sin pintar y otra ya pintada y congelada sobre el damero
  let c = E('dib-camaleon').getContext('2d');
  trozo(c, 926, 262, 2.5);
  const a = falsa('bunny', 962, 340), b = falsa('fox', 1020, 334);
  pintaBot(b, 0.93); b.hielo = 1;
  pintaAlubia(c, a, 1); pintaAlubia(c, b, 1);
  c.save(); c.translate(b.x, b.y); c.beginPath(); trazaAlubia(c); c.setLineDash([3, 3]); c.lineWidth = 1.4; c.strokeStyle = '#fff6ea'; c.stroke(); c.restore();
  forma(c, poli(1012, 272, 1028, 272, 1020, 282), '#ffcb3d', 2.4);
  // cazador: a oscuras, el becario alumbra a uno mal pintado sobre la moqueta
  c = E('dib-cazador').getContext('2d');
  trozo(c, 80, 432, 2.5);
  const h = falsa('becario', 112, 510, 'cazador'), p = falsa('squirrel', 180, 498);
  pintaBot(p, 0.4); p.hielo = 1; pintaAlubia(c, p, 1); pintaAlubia(c, h, 1);
  c.fillStyle = 'rgba(10,6,28,0.66)'; c.beginPath(); c.rect(70, 424, 150, 110); c.moveTo(126, 496); c.lineTo(230, 438); c.lineTo(230, 548); c.closePath(); c.fill('evenodd');
  c.fillStyle = 'rgba(255,236,170,0.1)'; c.beginPath(); c.moveTo(126, 496); c.lineTo(230, 438); c.lineTo(230, 548); c.closePath(); c.fill();
  pintaAlubia(c, h, 1);
  pintaSigno(c, 112, 436, '?', '#e8731a', 0);
  if (typeof ayudaDibuja === 'function') ayudaDibuja();      // los dibujos de CÓMO SE JUEGA, con el mismo mapa
}

function preparaInterfaz() {
  pintaTarjetas();
  // las tarjetas del título abren CONTRA BOTS con ese papel marcado; ahí se elige el mapa y se pulsa ¡JUGAR!
  E('b-camaleon').onclick = () => abreBots('camaleon'); E('b-cazador').onclick = () => abreBots('cazador');
  E('b-bots-camaleon').onclick = () => { play('select'); BOTS.modo = 'camaleon'; pintaBots(); };
  E('b-bots-cazador').onclick = () => { play('select'); BOTS.modo = 'cazador'; pintaBots(); };
  E('b-bots-jugar').onclick = () => elige(BOTS.modo);
  E('b-bots-volver').onclick = () => { play('select'); pantalla('p-titulo'); };
  E('b-ayuda').onclick = () => { play('select'); muestraAyuda(() => pantalla('p-titulo')); };
  E('b-opciones').onclick = () => { play('select'); pantalla('p-opciones'); refrescaSonido(); reinicioRevisa(); };
  E('b-opciones-ok').onclick = () => { play('select'); pantalla('p-titulo'); };
  E('b-ayuda2').onclick = () => { play('select'); muestraAyuda(() => pantalla('p-pausa')); };
  E('b-ayuda-ok').onclick = () => { play('select'); const f = _trasAyuda; _trasAyuda = null; if (f) f(); else pantalla('p-titulo'); };
  for (const id of ['b-sonido', 'b-sonido2']) E(id).onclick = () => { cambiaSonido(); refrescaSonido(); };
  for (const id of ['b-musica', 'b-musica2']) E(id).onclick = () => { cambiaMusica(); refrescaSonido(); };
  for (const id of ['v-sonido', 'v-sonido2']) E(id).oninput = ev => { ponVolumen('vol', ev.target.value / 100); refrescaSonido(); };
  for (const id of ['v-musica', 'v-musica2']) E(id).oninput = ev => { ponVolumen('volMus', ev.target.value / 100); refrescaSonido(); };
  for (const id of ['b-viejo', 'b-viejo2']) E(id).onclick = () => { cambiaSonidoViejo(); refrescaSonido(); };
  try { pintarBanderas(E('idioma-banderas'))(); } catch (e) { /* sin banderas */ }      // las banderas de core: los idiomas que tiene el juego (cambiar recarga la página)
  E('b-tuto-repite').onclick = bocadilloRepite;
  E('b-ranking').onclick = () => { RANKING.abierto = !RANKING.abierto; try { localStorage.setItem('rouflage-ranking', RANKING.abierto ? '1' : '0'); } catch (_) { /* sin guardar */ } play('select'); refrescaHud(true); };
  E('b-pausa').onclick = accionPausa; E('b-seguir').onclick = accionPausa;
  E('b-reiniciar').onclick = () => { pantalla(null); empiezaPartida(J.modo); };
  E('b-salir').onclick = () => {
    // en PvP, irse estando en juego deja a los tuyos con un jugador menos: el primer toque avisa y el segundo se va (más adelante, con penalización si se repite)
    if (J.pvp && J.fase === 'caza' && J.yo && !sinJuego(J.yo) && !J.avisoRetiro) { play('deny'); J.avisoRetiro = true; E('b-salir').textContent = tr('¿SEGURO? PIERDES PUNTOS Y DEJAS A TU EQUIPO SIN TI'); return; }
    play('select'); if (J.pvp) rfpRendirse(!(J.yo && sinJuego(J.yo))); if (escPruebaVuelve()) return; irTitulo();      // (la partida de prueba de Mi escenario vuelve al editor)
  };      // por internet, salir en plena partida es rendirse
  E('b-otra').onclick = () => { play('select'); if (J.pvp) { pvpBuscar(RFP.soloBots ? { crear: true, soloBots: true } : undefined); return; }      // contra bots: otra sala tuya con el menú, no BUSCAR PARTIDA
   pantalla(null); empiezaPartida(J.modo); };
  E('b-foto').onclick = fotoComparte;
  E('b-cambia').onclick = () => { play('select'); pantalla(null); empiezaPartida(J.modo === 'camaleon' ? 'cazador' : 'camaleon'); };
  E('b-menu').onclick = () => { play('select'); if (J.pvp) rfpSale(); if (escPruebaVuelve()) return; irTitulo(); };
  botonAccion(E('b-pintar'), accionPintar); botonAccion(E('b-congelar'), accionCongelar); E('t-senuelo').onclick = () => tallerHerramienta('senuelo'); botonAccion(E('b-silbar'), accionSilbar); botonAccion(E('b-granada'), accionGranada); botonAccion(E('b-poder'), accionPoder); botonAccion(E('b-chivato'), accionChivato); E('b-retiro').onclick = () => { play('select'); if (J.pvp) rfpRendirse(false); irTitulo(); }; botonAccion(E('b-listo'), accionListo);
  E('t-gota').onclick = () => tallerHerramienta('gota');
  for (const b of document.querySelectorAll('.t-radio')) b.onclick = () => tallerRadio(+b.dataset.radio);
  for (const b of document.querySelectorAll('.t-cabezal')) b.onclick = () => tallerCabezal(b.dataset.cabezal);
  for (const b of document.querySelectorAll('.t-figura')) b.onclick = () => tallerFigura(b.dataset.figura);
  for (const b of document.querySelectorAll('.t-postura')) {
    b.onclick = () => tallerPostura(b.dataset.postura);
    // su dibujito: la silueta de esa postura
    const c = b.querySelector('canvas').getContext('2d'); c.setTransform(1.2, 0, 0, 1.2, 33, 72);
    c.beginPath(); trazaAlubia(c, null, b.dataset.postura); c.fillStyle = '#f4f1fa'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
  }
  E('t-cubo').onclick = tallerRellena; E('t-rapida').onclick = tallerRapida; E('t-deshacer').onclick = tallerDeshace; E('t-calco').onclick = tallerCalco;
  E('t-listo').onclick = () => { cierraTaller(); play('select'); };
  E('t-plegar').onclick = tallerPlegar;
}
