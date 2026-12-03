// Fans Of · paquete games/goose/paquetes/juego-2.js (construir, ADR 276): 26 archivos; la tabla de líneas va en games/goose/paquetes/juego-2.js.lineas.json
// Fans of Goose · LAS BARRERAS: entre casilla y casilla hay una barrera con el aire de su tierra (img/barrera-<tierra>.png, de Yoshi).
// Al tirar el dado se abren las barreras hasta la casilla que toque y vas tú andando, a tu ritmo, matando lo que quieras (el CAMINO).
// Cada barrera que cruzas se cierra a tu espalda: no se vuelve atrás. El derrumbe sigue como siempre (js/tablero.js, avanzaDerrumbe):
// se come las casillas y, si te alcanza, caes al abismo; así que no te duermas antes de tirar. Al pisar la casilla de destino se resuelve como siempre (llegada).
'use strict';

const BARRERAS_PNG = ['bosque', 'pantano', 'cementerio', 'aldea', 'catacumbas', 'castillo', 'feria', 'helada', 'mina'].map(n => 'barrera-' + n);
const BARRERA = { alto: 30, abre: 2.8, velCamino: 1.3, avance: 1.65 };   // alto en unidades; abre = lo rápido que se hunde o sube; el camino se anda un 30 % más rápido y hacia delante otro 65 % (unos 1,3 s por casilla)
const ABIERTA = new Map();   // casilla t -> cuánto está abierta la barrera de su borde de arriba (0 cerrada, 1 abierta)

// ¿debe estar abierta la barrera del borde de arriba de la casilla t?
const barreraAbierta = t => JUEGO.fase === 'camino' && t >= JUEGO.paso && t < JUEGO.destino;

// --- al tirar el dado: se abren las barreras hasta el destino ---
function empiezaCamino(destino) {
  const J = JUEGO;
  J.destino = destino; J.paso = J.casilla; J.fase = 'camino'; J.escena = null; J.quieto = 0; J.tramoT = 0;
  J.invul = Math.max(J.invul, 0.5); SONIDO.empieza();
  for (let t = J.casilla; t < destino; t++) { const y = -t * TH; anillo(cxY(y), y, 30, '#f6e7b8', 0.35, 3); }
}

// --- andando por el camino abierto: como parado, pero hasta el destino y sin volver atrás ---
function avanzaCamino(dt) {
  const J = JUEGO, yo = J.yo; J.tramoT += dt; J.quieto += dt * 0.5;   // remolonear también llama ocas, aunque menos
  let mx = ENTRADA.mx, my = ENTRADA.my; if (invertido()) { mx = -mx; my = -my; }
  const m = Math.hypot(mx, my);
  yo.moviendo = m > 0.12;
  const v = yo.moviendo ? J.st.vel * BARRERA.velCamino * multiVel() * velTierra() * Math.min(1, m) : 0;
  const [vx, vy] = hielo(yo.moviendo ? mx / Math.max(1, m) * v : 0, yo.moviendo ? my / Math.max(1, m) * v * (my < 0 ? BARRERA.avance : 1) : 0, dt);   // hacia delante, más rápido
  yo.x += vx * dt; yo.y += vy * dt;
  if (yo.moviendo) { yo.miraX = mx / m; yo.miraY = my / m; yo.anda += dt * 10; }
  // al cruzar una barrera, se cierra detrás
  const aqui = Math.min(J.destino, Math.max(J.paso, casillaDe(yo.y)));
  if (aqui > J.paso) { J.paso = aqui; tiembla(1.5); SONIDO.aterriza(); }
  // ni por detrás de la barrera cerrada ni por delante de la del destino
  const top = -J.destino * TH + 6, bottom = -(J.paso - 1) * TH - 6;
  yo.y = clamp(yo.y, top, bottom);
  // ya pisa el destino: se resuelve la casilla
  if (yo.y < -(J.destino - 1) * TH - 12) llegada(J.destino);
}

// --- cada fotograma: abrir y cerrar con su animación ---
function avanzaBarreras(dt) {
  const J = JUEGO, t0 = Math.max(1, casillaDe(J.camY + PAN.H + 20)), t1 = Math.min(CFG.jardin - 1, casillaDe(J.camY - 40));
  for (let t = t0; t <= t1; t++) {
    const a = ABIERTA.get(t) || 0, quiere = barreraAbierta(t) ? 1 : 0;
    if (a === quiere) continue;
    const n = quiere ? Math.min(1, a + dt * BARRERA.abre) : Math.max(0, a - dt * BARRERA.abre);
    if (a === 0 && quiere) SONIDO.boton && SONIDO.boton();
    ABIERTA.set(t, n);
    if ((J.cuadro & 1) === 0 && n > 0 && n < 1) { const y = -t * TH, [l, r] = bordes(y + 1); particula(l + Math.random() * (r - l), y, (Math.random() - 0.5) * 30, -10 - Math.random() * 20, 0.6, 2.5, '#6e4426', 60, 3); }
  }
}
function vaciaBarreras() { ABIERTA.clear(); }

// --- dibujo: la barrera se hunde en el suelo al abrirse (se pinta solo lo que asoma) ---
function pintaBarreras() {
  const J = JUEGO, arriba = J.camY - 40, abajo = J.camY + PAN.H + 40;
  const t0 = Math.max(1, casillaDe(abajo)), t1 = Math.min(CFG.jardin - 1, casillaDe(arriba));
  const P = J.escena && J.escena.tipo === 'puente' ? J.escena : null;
  for (let t = t0; t <= t1; t++) {
    const y = -t * TH; if (y > J.yD || y < arriba || y > abajo) continue;
    if (P && t >= P.de && t < P.a) continue;   // en el Puente no hay barreras: hay vacío
    const a = ABIERTA.get(t) || 0; if (a >= 1) continue;
    const [l, r] = bordes(y + 1), w = r - l + 10, x0 = l - 5, B = biomaDe(t + 1), im = IMG['barrera-' + B.id];
    const alto = im ? clamp(w * im.height / im.width, 16, BARRERA.alto + 4) : BARRERA.alto, asoma = alto * (1 - a);   // el dibujo, sin deformar
    // la sombra en el suelo de delante
    G.globalAlpha = 0.35; G.fillStyle = '#000'; G.fillRect(x0 + 3, y - 2, w - 6, 4); G.globalAlpha = 1;
    if (im) {
      const sh = im.height * (1 - a);   // el trozo de arriba del dibujo, que es lo que asoma
      if (sh >= 1) G.drawImage(im, 0, 0, im.width, sh, x0, y - asoma, w, asoma);
    } else pintaBarreraCodigo(x0, y - asoma, w, asoma, B);
    if (a > 0) { G.fillStyle = '#120805'; G.fillRect(x0, y - 1, w, 2); }   // la ranura por la que se hunde
  }
}
// sin dibujo de Yoshi: una empalizada de tablones en píxeles con los colores de la tierra
function pintaBarreraCodigo(x, y, w, h, B) {
  if (h < 1) return;
  const n = Math.max(4, Math.round(w / 9)), tw = w / n;
  for (let i = 0; i < n; i++) {
    const px = x + i * tw, pico = (i % 2 ? 3 : 5);
    G.fillStyle = '#120805'; G.fillRect(px, y, tw, h);
    G.fillStyle = i % 2 ? B.veta : '#6e4426'; G.fillRect(px + 1, y + Math.min(h, pico), tw - 2, Math.max(0, h - pico - 1));
    G.fillStyle = B.niebla; G.globalAlpha = 0.25; G.fillRect(px + 1, y + Math.min(h, pico), 1.5, Math.max(0, h - pico - 1)); G.globalAlpha = 1;
  }
  G.fillStyle = '#3d2414'; if (h > 10) { G.fillRect(x, y + h * 0.3, w, 2.5); G.fillRect(x, y + h * 0.7, w, 2.5); }
}

// mientras caminas: una flecha sobre el héroe que señala la casilla de destino (en el mundo; lo llama pintaMundo)
function pintaFlechaCamino() {
  const J = JUEGO; if (J.fase !== 'camino' || J.modo !== 'juego') return;
  const yo = J.yo, tx = centroX(J.destino), ty = yCentro(J.destino), a = Math.atan2(ty - yo.y, tx - yo.x), r = 22 + Math.sin(J.t * 8) * 2;
  const x = yo.x + Math.cos(a) * r, y = yo.y - 4 + Math.sin(a) * r;
  G.save(); G.translate(snap(x), snap(y)); G.rotate(a + Math.PI / 2);
  G.fillStyle = '#120808'; for (let i = 0; i < 6; i++) G.fillRect(-i - 1, i - 1, i * 2 + 2, 1.5);   // contorno
  G.fillStyle = '#ffd34d'; for (let i = 0; i < 5; i++) G.fillRect(-i, i, i * 2, 1);
  G.fillRect(-1.5, 5, 3, 4);
  G.restore();
}

;
// Fans of Goose · Cada tierra se JUEGA distinto, no solo se ve distinto: su enemigo propio y su regla. Bosque (tutorial), Pantano
// (el barro te frena; ranas que explotan en charco), Cementerio (las ocas vuelven de la tumba si no coges su pluma; el cuervo roba
// plumas), Aldea (ocas con antorcha que dejan fuego; gordas de dos en dos), Catacumbas (oscuridad: solo ves alrededor del farol) y
// Castillo (ocas armadura, solo por la espalda; albatros en abanico). Al cambiar de tierra, un MINIJEFE guarda la puerta (js/minijefes.js).
// Cada partida trae además una MALDICIÓN al azar y baraja las casillas especiales dentro de su tierra.
'use strict';

const TIERRAS = {
  bosque:     { regla: '', enemigo: null },
  pantano:    { regla: 'El barro te frena. Las ranas explotan en charco', enemigo: 'rana', prob: 0.12 },
  cementerio: { regla: 'Las ocas resucitan si no coges su pluma. El cuervo te las roba', enemigo: 'cuervo', prob: 0.1 },
  aldea:      { regla: 'Las ocas aldeanas dejan fuego. Las gordas vienen de dos en dos', enemigo: 'antorcha', prob: 0.2 },
  catacumbas: { regla: 'Oscuridad: solo ves lo que alumbra tu farol', enemigo: null },
  castillo:   { regla: 'Las ocas armadura solo se hieren por la espalda', enemigo: 'armadura', prob: 0.2 },
};
const tierraActual = () => biomaDe(JUEGO.casilla).id;
const enTierra = id => tierraActual() === id;

// --- las maldiciones de partida (una al azar al empezar) ---
const MALDICIONES = [
  { id: 'ninguna', nombre: 'Noche tranquila', desc: 'Sin maldición. Disfrútalo.', peso: 3 },
  { id: 'prisa', nombre: 'Ocas con prisa', desc: 'Las ocas van un 30 % más rápido.', peso: 2 },
  { id: 'sinposada', nombre: 'Posada cerrada', desc: 'La Posada está cerrada: ni cura ni tienda.', peso: 2 },
  { id: 'sinseis', nombre: 'Dado cojo', desc: 'El dado nunca saca un 6.', peso: 2 },
  { id: 'derrumbe', nombre: 'Tablero podrido', desc: 'El derrumbe va más deprisa.', peso: 2 },
  { id: 'avaro', nombre: 'Bolsillos rotos', desc: 'La mitad de monedas, pero el doble de plumas.', peso: 1 },
  { id: 'niebla', nombre: 'Niebla eterna', desc: 'Todo el tablero a oscuras, como en las Catacumbas.', peso: 1 },
];
function eligeMaldicion() {
  const total = MALDICIONES.reduce((s, m) => s + m.peso, 0); let r = azar() * total;
  for (const m of MALDICIONES) { r -= m.peso; if (r <= 0) return m; }
  return MALDICIONES[0];
}
const maldita = id => !!(JUEGO.maldicion && JUEGO.maldicion.id === id);

// --- las casillas especiales se barajan dentro de su tierra (las ocas y el Jardín no se mueven) ---
function barajaCasillas() {
  const C = JUEGO.casillas = {};
  const libre = new Set(); for (let t = 2; t < CFG.jardin - 1; t++) libre.add(t);
  for (const t in CFG.ocaSalta) { libre.delete(+t); libre.delete(CFG.ocaSalta[t]); }
  for (const t of CFG.ocasAdorno) libre.delete(t);
  const toma = (a, b) => { const c = []; for (let t = a; t <= b; t++) if (libre.has(t)) c.push(t); const t = c[(azar() * c.length) | 0]; libre.delete(t); return t; };
  C.puenteDe = toma(4, 8); C.puenteA = C.puenteDe + 6; libre.delete(C.puenteA);
  C.pozo = toma(14, 20); C.dado1 = toma(24, 29); C.posada = toma(30, 35); C.laberinto = toma(40, 46); C.carcel = toma(47, 53); C.dado2 = toma(48, 55);
  C.muerte = 58;
  // las puertas de las tierras: la primera casilla de cada una (del Pantano en adelante) trae un minijefe
  C.puertas = BIOMAS.slice(1).map(b => b.desde);
  JUEGO.extra = {};   // las casillas de los caminos (js/caminos.js), que se ponen al elegir en cada cruce
}
// las consultas que usa el resto del juego (antes miraban CFG a secas)
const casillaEs = {
  pozo: t => t === JUEGO.casillas.pozo, posada: t => t === JUEGO.casillas.posada, carcel: t => t === JUEGO.casillas.carcel,
  laberinto: t => t === JUEGO.casillas.laberinto, dado: t => t === JUEGO.casillas.dado1 || t === JUEGO.casillas.dado2,
  puente: t => t === JUEGO.casillas.puenteDe, puerta: t => JUEGO.casillas.puertas.includes(t), muerte: t => t === CFG.muerte,
};

// --- las reglas en marcha ---
function avanzaTierras(dt) {
  const J = JUEGO, yo = J.yo;
  // Cementerio: las ocas muertas resucitan si su pluma sigue en el suelo 3 s
  if (enTierra('cementerio')) {
    const l = PLUMAS.lista;
    for (let i = 0; i < PLUMAS.n; i++) {
      const p = l[i]; if (p.tipo !== 'xp' || p.atraida || p.t < 3 || p.resu) continue;
      p.resu = true; const e = creaEnemigo('oca', p.x, p.y); if (e) { e.hp = e.hpMax *= 0.6; e.caida = 0.4; estallido(p.x, p.y, 6, '#5a6b5a', 40, 0.5, 2, 3, 40); }
      if (Math.random() < 0.4) SONIDO.muerte();
    }
  }
  // Aldea: el fuego que dejan las antorchas
  if (J.fuegos) for (let i = J.fuegos.length - 1; i >= 0; i--) {
    const f = J.fuegos[i]; f.t -= dt; if (f.t <= 0) { J.fuegos.splice(i, 1); continue; }
    if ((J.cuadro & 3) === 0) particula(f.x + (Math.random() - 0.5) * 10, f.y, (Math.random() - 0.5) * 10, -30, 0.5, 2, Math.random() < 0.5 ? '#ff7a2a' : '#ffd34d', -20, 0);
    if (J.invul <= 0 && Math.hypot(yo.x - f.x, yo.y - f.y) < 9) heridaJugador(6, f.x, f.y + 10);
  }
}
const velTierra = () => (enTierra('pantano') && (JUEGO.fase === 'parado' || JUEGO.fase === 'camino') ? 0.82 : 1);   // el barro
const velOcas = () => (maldita('prisa') ? 1.3 : 1);

// qué enemigo sale en esta tierra (lo llama avanzaOleadas)
function enemigoDeTierra() {
  const T = TIERRAS[tierraActual()]; if (T && T.enemigo && Math.random() < T.prob) return T.enemigo;
  const pAlb = JUEGO.casilla >= 6 ? Math.min(0.28, 0.06 + JUEGO.casilla * 0.007) : 0;
  return Math.random() < pAlb ? 'albatros' : 'oca';
}

// el movimiento y el ataque de los enemigos propios de cada tierra. Devuelve [qx, qy] (hacia dónde quiere ir) o null si no es suyo
function muevePropio(e, dt, ux, uy, d) {
  const J = JUEGO, yo = J.yo;
  const nuevo = mueveTierras2(e, dt, ux, uy, d); if (nuevo) return nuevo;   // las de las tierras nuevas (js/tierras2.js)
  if (e.tipo === 'rana') {   // salta a ratos
    e.cd -= dt; if (e.cd <= 0) { e.cd = 1.1 + Math.random() * 0.6; e.kx += ux * 120; e.ky += uy * 120; e.f2 = 0.35; }
    e.f2 -= dt; return [0, 0];
  }
  if (e.tipo === 'cuervo') {   // va a por la pluma más cercana; si la coge, se la lleva volando
    if (e.fase === 1) { e.y -= 90 * dt; e.x += Math.sin(e.t * 5) * 30 * dt; if (e.y < J.camY - 40) e.hp = 0; return [0, 0]; }
    let mejor = null, md = 1e9; const l = PLUMAS.lista;
    for (let i = 0; i < PLUMAS.n; i++) { const p = l[i]; if (p.tipo !== 'xp') continue; const dd = (p.x - e.x) ** 2 + (p.y - e.y) ** 2; if (dd < md) { md = dd; mejor = p; } }
    if (!mejor) return [ux, uy];
    if (md < 36) { mejor.valor = 0; mejor.tipo = 'robada'; e.fase = 1; texto(e.x, e.y - 10, tr('¡Te la roba!'), '#9fe0ff', 6, 0.8); }
    const dd = Math.sqrt(md) || 1; return [(mejor.x - e.x) / dd, (mejor.y - e.y) / dd];
  }
  if (e.tipo === 'antorcha') {   // deja fuego por donde pasa
    e.cd -= dt; if (e.cd <= 0) { e.cd = 0.5; if (!J.fuegos) J.fuegos = []; if (J.fuegos.length < 40) J.fuegos.push({ x: e.x, y: e.y + 6, t: 3 }); }
    return [ux, uy];
  }
  if (e.tipo === 'armadura') { e.mira = ux; return [ux * 0.8, uy * 0.8]; }   // lento, recuerda hacia dónde mira
  return null;
}
// la oca armadura solo se hiere por la espalda (lo mira danar)
function escudoArmadura(e, nx, ny) {
  if (e.tipo !== 'armadura') return 1;
  const yo = JUEGO.yo, ux = (yo.x - e.x), uy = (yo.y - e.y), d = Math.hypot(ux, uy) || 1;
  // el golpe viene de donde está el jugador: si el jugador está delante (hacia donde mira la oca), el escudo lo para
  const frente = (e.mira || 1) * ux / d; return frente > 0.2 ? 0.1 : 1;
}
// al morir: la rana explota en charco tóxico
function muerePropio(e) {
  muereTierras2(e);
  if (e.tipo === 'rana') { let malos = 0; for (let i = 0; i < CHARCOS.n; i++) if (CHARCOS.lista[i].malo) malos++; const c = malos < 4 ? CHARCOS.saca() : null; if (c) { c.x = e.x; c.y = e.y; c.r = 12; c.vida = 2.2; c.dps = 0; c.tic = 0; c.malo = true; } estallido(e.x, e.y, 10, '#8fd36b', 70, 0.5, 2.5, 0); }
}
// los charcos de las ranas te hacen daño a ti (los tuyos, a las ocas)
function charcosMalos(dt) {
  const J = JUEGO, yo = J.yo, l = CHARCOS.lista;
  for (let i = 0; i < CHARCOS.n; i++) { const c = l[i]; if (c.malo && J.invul <= 0 && Math.hypot(yo.x - c.x, yo.y - c.y) < c.r * 0.8) { heridaJugador(4, c.x, c.y + 10); J.invul = Math.max(J.invul, 0.5); } }
}

// --- la oscuridad de las Catacumbas (y la maldición de niebla): solo ves alrededor del farol ---
let OSCURO = null;
function pintaOscuridad() {
  const J = JUEGO;
  if (!(enTierra('catacumbas') || maldita('niebla')) || J.modo !== 'juego') return;
  // RENDIMIENTO: la oscuridad se rehace en cada fotograma, así que va a 2 píxeles por unidad (no 4): cuatro veces menos trabajo y se
  // nota igual (sus anillos ya son escalones gruesos)
  const W = PAN.W, H = PAN.H, k = Math.min(2, PAN.k);
  if (!OSCURO || OSCURO.width !== W * k || OSCURO.height !== H * k) { OSCURO = lienzo(W * k, H * k); }
  const o = OSCURO.getContext('2d'); o.imageSmoothingEnabled = false; o.setTransform(k, 0, 0, k, 0, 0); o.clearRect(0, 0, W, H);
  o.fillStyle = 'rgba(2,1,6,.93)'; o.fillRect(0, 0, W, H);
  o.globalCompositeOperation = 'destination-out';
  const x = J.yo.x, y = J.yo.y - J.camY, r = (maldita('niebla') && !enTierra('catacumbas') ? 60 : 52) + Math.sin(J.t * 7) * 2;
  // la luz del farol, en anillos de píxeles (cada anillo quita un poco más de oscuridad)
  const anillos = r2 => { for (let q = 0; q < 5; q++) discoEn(o, x, y, r2 * (1 - q * 0.14), 0.45); };
  anillos(r);
  const L = ADORNOS[J.casilla] || [];
  for (const a of L) if (a.vela) for (let q = 0; q < 3; q++) discoEn(o, a.x, a.y - J.camY, 16 * (1 - q * 0.25), 0.35);
  o.globalCompositeOperation = 'source-over';
  G.drawImage(OSCURO, 0, 0, W, H);
}

function pintaFuegos() {
  const J = JUEGO; if (!J.fuegos) return;
  for (const f of J.fuegos) { const s = 0.6 + Math.sin(J.t * 20 + f.x) * 0.2; G.fillStyle = '#ff7a2a'; G.fillRect(f.x - 4 * s, f.y - 5 * s, 8 * s, 6 * s); G.fillStyle = '#ffd34d'; G.fillRect(f.x - 2 * s, f.y - 3 * s, 4 * s, 3 * s); }
}

;
// Fans of Goose · Los MINIJEFES que guardan la puerta de cada tierra (la primera casilla del Pantano, el Cementerio, la Aldea, las
// Catacumbas y el Castillo): la Rana Reina, el Cuervo Gigante, la Oca Alcaldesa, el Caballero Oca y, en la Muerte (58), la OCA PARCA
// (js/parca.js, con sus tres fases y su regateo). Al llegar a la puerta el tablero se cierra: no puedes tirar hasta vencerlo.
'use strict';

const MINIJEFES = {
  pantano:    { tipo: 'mj-rana',      nombre: 'LA RANA REINA',     vida: 120,  r: 18, vel: 14, dano: 8 },
  cementerio: { tipo: 'mj-cuervo',    nombre: 'EL CUERVO GIGANTE', vida: 240,  r: 20, vel: 34, dano: 12 },
  aldea:      { tipo: 'mj-alcalde',   nombre: 'LA OCA ALCALDESA',  vida: 340,  r: 18, vel: 20, dano: 14 },
  catacumbas: { tipo: 'mj-caballero', nombre: 'EL CABALLERO OCA',  vida: 460,  r: 18, vel: 24, dano: 18 },
  castillo:   { tipo: 'mj-caballero', nombre: 'EL CABALLERO NEGRO', vida: 650, r: 18, vel: 28, dano: 20 },
};

// la vida y el daño van por la PUERTA (la 1.ª, la 2.ª…), no por la tierra: las tierras salen en otro orden en cada partida
const PUERTA_VIDA = [120, 240, 340, 460, 650], PUERTA_DANO = [8, 12, 14, 18, 20];
function empiezaMinijefe(t) {
  const J = JUEGO, M = MINIJEFES[biomaDe(t).id]; if (!M) return;
  for (let i = ENE.n - 1; i >= 0; i--) { const e = ENE.lista[i]; if (Math.hypot(e.x - J.yo.x, e.y - J.yo.y) < 120) e.hp = 0; }
  const e = creaEnemigo('oca', centroX(t), yCentro(t) - 30); if (!e) return;
  const p = Math.max(0, Math.min(4, indiceBioma(t) - 1));
  e.tipo = M.tipo; e.hpMax = e.hp = PUERTA_VIDA[p] * (1 + J.nivel * 0.06) * J.mod.jefes; e.r = M.r; e.vel = M.vel; e.dano = PUERTA_DANO[p]; e.xp = 25; e.fase = 0; e.f2 = 1.5; e.cd = 0;
  J.minijefe = e; J.fase = 'parado'; J.escena = { tipo: 'minijefe', cx: centroX(t), cy: yCentro(t), r: 999, nombre: M.nombre };
  aviso(tr(M.nombre), '#ff9b4d', 2.2); aviso2(tr('Guarda la puerta de la tierra')); SONIDO.jefe(); tiembla(5); destella('#ff9b4d', 0.3); vibra(120);
}

// el movimiento de cada minijefe (lo llama muevePropio). Devuelve [qx, qy]
function mueveMinijefe(e, dt, ux, uy, d) {
  const J = JUEGO, yo = J.yo; e.f2 -= dt; e.cd -= dt;
  const furia = e.hp < e.hpMax * 0.4;
  avanzaJefe2(e, dt, furia);   // escudo, zonas rojas y gran ataque (js/jefes2.js)
  const nuevo = mueveMinijefe2(e, dt, ux, uy, d, furia); if (nuevo) return nuevo;   // los de las tierras nuevas (js/tierras2.js)
  if (e.tipo === 'mj-rana') {   // salta en arco y, al caer, charco; de vez en cuando escupe ranas
    if (e.f2 <= 0) { e.f2 = furia ? 2 : 2.8; e.kx += ux * 150; e.ky += uy * 150; e.fase = 1; }
    if (e.fase === 1 && Math.hypot(e.kx, e.ky) < 30) { e.fase = 0; const c = CHARCOS.saca(); if (c) { c.x = e.x; c.y = e.y; c.r = 16; c.vida = 2; c.dps = 0; c.tic = 0; c.malo = true; } tiembla(3); if (e.cd <= 0) { e.cd = 6; for (let i = 0; i < 2; i++) { const r = creaEnemigo('rana', e.x + (i - 1) * 20, e.y); } } }
    return [0, 0];
  }
  if (e.tipo === 'mj-cuervo') {   // círculos a tu alrededor y picados; roba plumas al pasar
    const a = e.t * 1.6, r = furia ? 40 : 60, tx = yo.x + Math.cos(a) * r, ty = yo.y + Math.sin(a) * r * 0.6;
    if (e.f2 <= 0) { e.f2 = furia ? 1.4 : 2.2; e.kx += ux * 260; e.ky += uy * 260; SONIDO.bandada(); }
    const l = PLUMAS.lista; for (let i = 0; i < PLUMAS.n; i++) { const p = l[i]; if (p.tipo === 'xp' && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < 100) { p.tipo = 'robada'; p.valor = 0; } }
    const dd = Math.hypot(tx - e.x, ty - e.y) || 1; return [(tx - e.x) / dd, (ty - e.y) / dd];
  }
  if (e.tipo === 'mj-alcalde') {   // lanza antorchas en abanico que dejan fuego
    if (e.f2 <= 0) { e.f2 = furia ? 1.6 : 2.6; const n = furia ? 7 : 5; for (let i = 0; i < n; i++) { const an = Math.atan2(uy, ux) + (i - (n - 1) / 2) * 0.35; disparaBala(e.x, e.y, Math.cos(an) * 80, Math.sin(an) * 80, 9, 'fuego', 4); } SONIDO.jefeTiro(); }
    return d > 60 ? [ux, uy] : [-uy, ux];
  }
  // caballero: embiste y, al chocar, onda; en furia, dos embestidas seguidas
  if (e.f2 <= 0) { e.fase = (e.fase + 1) % 3; e.f2 = e.fase === 2 ? 0.5 : furia ? 0.9 : 1.4; if (e.fase === 2) { e.kx += ux * 300; e.ky += uy * 300; SONIDO.jefeCarga(); } }
  if (e.fase === 2 && d < 24 && e.cd <= 0) { e.cd = 1; anillo(e.x, e.y, 40, '#c9d3ff', 0.4, 4); tiembla(4); for (let i = 0; i < 3; i++) creaEnemigo('oca', e.x + (i - 1) * 16, e.y + 12); }
  return e.fase === 2 ? [0, 0] : [ux, uy];
}

// al vencerlo se abre la puerta: la tierra nueva
function muereMinijefe(e) {
  const J = JUEGO;
  if (J.minijefe !== e) return;
  J.minijefe = null; J.escena = null; J.quieto = 0;
  for (let i = 0; i < 4; i++) estallido(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 30, 14, i % 2 ? '#ffd34d' : '#ece6d6', 120, 1, 2.6, 1, 20);
  for (let i = 0; i < 12; i++) suelta('moneda', e.x + (Math.random() - 0.5) * 50, e.y + (Math.random() - 0.5) * 30, 1);
  suelta('cofre', e.x, e.y - 10, 1);
  const B = biomaDe(J.casilla);
  aviso(tr('¡PUERTA ABIERTA!'), '#ffd34d', 2); aviso2(tr(B.nombre) + (TIERRAS[B.id].regla ? ': ' + tr(TIERRAS[B.id].regla) : ''));
  tiembla(7); destella('#ffd34d', 0.6); congela(0.15); SONIDO.victoria(); vibra([60, 40, 120]);
  J.mjHechos = (J.mjHechos || 0) + 1;
  abreCruce(B.id);   // ¿por dónde sigues? (js/caminos.js)
}

function pintaMinijefeHud() {
  const J = JUEGO, e = J.minijefe; if (!e || e.hp <= 0) return;
  const W = PAN.W;
  texto2(tr(J.escena.nombre), W / 2, 41, 10, e.tipo === 'parca' ? '#c9a0ff' : '#ff9b4d', 'center', FUENTE_G, 400, 0.25);
  barra(24, 50, W - 48, 5, e.hp / e.hpMax, e.tipo === 'parca' ? '#c9a0ff' : '#ff9b4d');
}

;
// Fans of Goose · LA OCA PARCA: el jefe de la casilla de la Muerte (58). Un esqueleto de oca con capucha y una guadaña de hueso de
// ala. Tres fases: las HOCES (lanza hoces que rebotan por la casilla), la COSECHA (a mitad de vida siega la casilla de lado a lado:
// hay que saltar con dos toques, y llama ocas zombi) y el REGATEO (casi muerta se para, la partida se PAUSA y te ofrece el trato:
// si aceptas, vuelves a la casilla 55 con la mitad de vida; si rechazas, empieza LA IRA: recupera vida y ataca mucho más fuerte, y si
// la tumbas te deja pasar, suelta su guadaña, un arma única de esta partida, y el doble de monedas). 5-11-2026, Daniel: con el trato en
// marcha no daba tiempo a leer y la matabas sin querer.
// Sus 25 fotogramas (img/parca-*.png) salen de Yoshi; si faltan, se usa el base.
'use strict';

const PARCA = { vida: 1500, r: 24, hoces: 1.4, siega: 1.1, zombis: 4 };
// LA IRA (tras rechazar el trato): la vida que recupera, y cuánto más rápida, más hoces, más cosechas y más zombis
const IRA = { vida: 0.35, hoces: 0.55, nHoces: 4, rebotes: 3, cosecha: 0.012, zombis: 6, vel: 1.4, monedas: 50 };
// los fotogramas por estado: [nombres...] y su ritmo
const PARCA_ANIM = {
  aparece: ['parca-ap1', 'parca-ap2', 'parca-ap3', 'parca-ap4', 'parca-ap5'],
  flota: ['parca-fl1', 'parca-fl2', 'parca-fl3', 'parca-fl4'],
  lanza: ['parca-lz1', 'parca-lz2', 'parca-lz3'],
  alza: ['parca-al1', 'parca-al2', 'parca-al3'],
  siega: ['parca-sg1', 'parca-sg2', 'parca-sg3', 'parca-sg4'],
  llama: ['parca-ll1', 'parca-ll2'],
  herida: ['parca-he1'],
  regateo: ['parca-rg1', 'parca-rg2'],
  muere: ['parca-mu1', 'parca-mu2', 'parca-mu3'],
};
const PARCA_PNG = [...new Set(Object.values(PARCA_ANIM).flat())].concat(['parca', 'parca-hoz', 'parca-guadana', 'zombi']);

function empiezaParca() {
  const J = JUEGO, t = CFG.muerte;
  for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0;
  BALAS.vacia();
  const e = creaEnemigo('oca', centroX(t), yCentro(t) - 36); if (!e) return;
  e.tipo = 'parca'; e.hpMax = e.hp = PARCA.vida * (1 + J.nivel * 0.05) * J.mod.jefes; e.r = PARCA.r; e.vel = 18; e.dano = 20; e.xp = 0;
  e.estado = 'aparece'; e.f2 = 2.2; e.cd = 0; e.fase = 0; e.siegaX = 0; e.siegaDir = 1; e.animT = 0;
  J.minijefe = e; J.fase = 'parado'; J.escena = { tipo: 'parca', cx: centroX(t), cy: yCentro(t), r: 999, nombre: 'LA OCA PARCA' };
  J.farolApagado = 0.5;
  aviso(tr('LA MUERTE'), '#ff2d2d', 2.5); aviso2(tr('La Oca Parca viene a por ti'));
  SONIDO.muerte(); SONIDO.jefe(); tiembla(8); destella('#000', 0.7); vibra([200, 100, 300]);
}
const esParca = e => e.tipo === 'parca';

function mueveParca(e, dt, ux, uy, d) {
  const J = JUEGO, yo = J.yo, E = J.escena; e.f2 -= dt; e.cd -= dt; e.animT += dt;
  const mitad = e.hp < e.hpMax * 0.5, casi = e.hp < e.hpMax * 0.12;
  if (e.estado === 'aparece') { if (e.f2 <= 0) { e.estado = 'flota'; e.f2 = 1.5; } return [0, 0]; }
  if (e.estado === 'regateo') return [0, 0];
  avanzaJefe2(e, dt, mitad);   // escudo, zonas rojas y gran ataque (js/jefes2.js)
  if (casi && !e.regateado) { ofreceTrato(e); return [0, 0]; }
  // fase 2: la cosecha
  if (mitad && e.fase === 0) { e.fase = 1; e.estado = 'alza'; e.f2 = 0.9; e.animT = 0; aviso(tr('¡LA COSECHA!'), '#ff2d2d', 1.6); aviso2(tr('Salta la guadaña con dos toques')); SONIDO.jefeCarga(); }
  if (e.estado === 'alza') { if (e.f2 <= 0) { e.estado = 'siega'; e.f2 = PARCA.siega; e.animT = 0; e.siegaDir = yo.x > e.x ? 1 : -1; e.siegaX = e.x; SONIDO.latigo(5); tiembla(5); } return [0, 0]; }
  if (e.estado === 'siega') {   // la hoja barre la casilla de lado a lado; si no estás en el aire, te corta
    const w = anchoDe(J.casilla), x0 = centroX(J.casilla) - w / 2, k = 1 - e.f2 / PARCA.siega;
    e.siegaX = e.siegaDir > 0 ? x0 + k * w : x0 + w - k * w;
    if (J.invul <= 0 && J.saltoParca <= 0 && Math.abs(yo.x - e.siegaX) < 8 && Math.abs(yo.y - e.y) < 70) heridaJugador(28, e.siegaX, yo.y + 10);
    if (e.f2 <= 0) { e.estado = 'llama'; e.f2 = 1; e.animT = 0; const nz = e.ira ? IRA.zombis : PARCA.zombis; for (let i = 0; i < nz; i++) { const z = creaEnemigo('oca', e.x + (i - (nz - 1) / 2) * 22, e.y + 30); if (z) { z.tipo = 'zombi'; z.hp = z.hpMax *= 2.2; z.vel *= 0.7; z.caida = 0.5; } } SONIDO.pozo(); }
    return [0, 0];
  }
  if (e.estado === 'llama') { if (e.f2 <= 0) { e.estado = 'flota'; e.f2 = 2.5; } return [0, 0]; }
  // fase 1 (y entre cosechas): flota a tu alrededor y lanza hoces
  if (e.estado === 'lanza') { if (e.f2 <= 0) { e.estado = 'flota'; e.f2 = mitad ? 2.2 : 3; } return [0, 0]; }
  if (e.cd <= 0) {
    e.cd = PARCA.hoces * (e.ira ? IRA.hoces : mitad ? 0.7 : 1); e.estado = 'lanza'; e.f2 = 0.45; e.animT = 0;
    const n = e.ira ? IRA.nHoces : mitad ? 3 : 2, v = e.ira ? 95 : 75;
    for (let i = 0; i < n; i++) { const an = Math.atan2(uy, ux) + (i - (n - 1) / 2) * 0.5; disparaBala(e.x, e.y, Math.cos(an) * v, Math.sin(an) * v, 11, 'hoz', 4); const b = BALAS.lista[BALAS.n - 1]; if (b) { b.rebota = e.ira ? IRA.rebotes : 2; b.vida = 5; } }
    SONIDO.dadoArma();
  }
  if (e.f2 <= 0 && mitad && e.fase === 1 && Math.random() < (e.ira ? IRA.cosecha : 0.004)) { e.estado = 'alza'; e.f2 = 0.9; e.animT = 0; }   // otra cosecha de vez en cuando
  const a = e.t * 0.9, tx = yo.x + Math.cos(a) * 55, ty = yo.y - 20 + Math.sin(a) * 25, dd = Math.hypot(tx - e.x, ty - e.y) || 1;
  return [(tx - e.x) / dd, (ty - e.y) / dd];
}

// las hoces rebotan en los bordes de la casilla
function rebotaHoz(b) {
  if (!b.rebota) return;
  const J = JUEGO, w = anchoDe(J.casilla), cx = centroX(J.casilla), top = -J.casilla * TH + 4, bottom = -(J.casilla - 1) * TH - 4;
  if ((b.x < cx - w / 2 && b.vx < 0) || (b.x > cx + w / 2 && b.vx > 0)) { b.vx = -b.vx; b.rebota--; SONIDO.rebote(); }
  if ((b.y < top && b.vy < 0) || (b.y > bottom && b.vy > 0)) { b.vy = -b.vy; b.rebota--; SONIDO.rebote(); }
  if (b.rebota <= 0) b.rebota = 0;
}

// el salto para esquivar la guadaña (dos toques, como el dado)
function saltaParca() {
  const J = JUEGO; if (!J.minijefe || !esParca(J.minijefe) || J.saltoParca > 0) return false;
  J.saltoParca = 0.55; anillo(J.yo.x, J.yo.y + 8, 14, '#f6e7b8', 0.3, 2); SONIDO.lanza(); return true;
}

// el regateo: la Parca se para, la partida se pausa (J.modo 'trato', js/principal.js) y salen dos botones. Los botones esperan un
// momento para que un toque de la pelea no elija sin querer
function ofreceTrato(e) {
  const J = JUEGO; e.regateado = true; e.estado = 'regateo'; e.animT = 0;
  J.trato = { t: 0 }; if (J.modo === 'juego') J.modo = 'trato';
  ENTRADA.mx = ENTRADA.my = 0; BALAS.vacia();
  SONIDO.posada(); vibra(60);
}
function pintaTrato() {
  const J = JUEGO; if (!J.trato) return;
  const W = PAN.W, H = PAN.H, T = J.trato; T.t += 1 / 60;
  oscurece(Math.min(0.6, T.t * 2));
  caja(14, H - 222, W - 28, 202, 10, 'rgba(10,4,16,.95)', '#c9a0ff', 2);
  if (SPR['parca-rg1']) pinta(T.t * 2 % 2 < 1 ? 'parca-rg1' : 'parca-rg2', W / 2, H - 182, false, false, Math.min(1, 56 / SPR['parca-rg1'].h));
  texto2(tr('LA PARCA TE OFRECE UN TRATO'), W / 2, H - 144, 8, '#c9a0ff', 'center', FUENTE_G, 400, 0.25);
  const fin = parrafo(tr('«Vuelve a la casilla 55 con media vida y te dejo en paz. O quédate… y conoce mi ira.»'), 24, H - 130, W - 48, 6.5, '#e8dcc0');
  parrafo(tr('Si rechazas, recupera vida y ataca mucho más fuerte. Si la tumbas, su guadaña y el doble de monedas.'), 24, fin + 2, W - 48, 6, '#c9b98a');
  if (T.t < 0.8) return;   // los botones salen un poco después
  boton(20, H - 50, (W - 50) / 2, 28, tr('ACEPTAR'), '#6e4a8a', () => aceptaTrato(), 9, tr('a la 55, media vida'));
  boton(30 + (W - 50) / 2, H - 50, (W - 50) / 2, 28, tr('RECHAZAR'), '#c0402f', () => rechazaTrato(), 9, tr('¡su ira!'));
}
function cierraTrato() { const J = JUEGO; J.trato = null; if (J.modo === 'trato') J.modo = 'juego'; J.invul = Math.max(J.invul, 1); }
function aceptaTrato() {
  const J = JUEGO, e = J.minijefe; if (!J.trato) return;
  cierraTrato(); J.minijefe = null; J.escena = null; e.hp = 0; e.xp = 0;
  for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0; BALAS.vacia();
  const atras = CFG.muerte - CFG.muerteAtras;
  J.vida = Math.max(1, J.vida * 0.5); J.invul = 1.5; J.yo.x = centroX(atras); J.yo.y = yCentro(atras); J.casilla = atras; J.fase = 'parado'; J.quieto = 0; J.parcaHecha = true;
  J.yD = Math.max(J.yD, yCentro(atras) + TH * 1.6);
  aviso(tr('«Nos veremos, viajero»'), '#c9a0ff', 2); destella('#000', 0.6); SONIDO.muerte(); vibra(100);
}
// LA IRA: recupera vida, se vuelve más rápida y todo lo que hace, más fuerte (IRA)
function rechazaTrato() {
  const J = JUEGO, e = J.minijefe; if (!J.trato) return;
  cierraTrato(); e.ira = true; e.hp = Math.max(e.hp, e.hpMax * IRA.vida); e.estado = 'alza'; e.f2 = 1.2; e.animT = 0; e.cd = 1.5; e.vel *= IRA.vel; e.fase = 1;
  aviso(tr('LA IRA DE LA PARCA'), '#ff2d2d', 2); aviso2(tr('Ahora va en serio')); SONIDO.jefeCarga(); tiembla(8); destella('#ff2d2d', 0.5); vibra([80, 40, 160]);
}
function muereParca(e) {
  const J = JUEGO;
  J.trato = null; if (J.modo === 'trato') J.modo = 'juego'; J.minijefe = null; J.escena = null; J.quieto = 0; J.parcaHecha = true;
  J.restosParca = { x: e.x, y: e.y, t0: J.t };   // se deshace en huesos (PARCA_ANIM.muere) y se queda en el suelo
  for (let i = 0; i < 6; i++) estallido(e.x + (Math.random() - 0.5) * 40, e.y + (Math.random() - 0.5) * 40, 16, i % 2 ? '#c9a0ff' : '#ece6d6', 140, 1.2, 2.8, 1, 10);
  for (let i = 0, n = e.ira ? IRA.monedas : 25; i < n; i++) suelta('moneda', e.x + (Math.random() - 0.5) * 60, e.y + (Math.random() - 0.5) * 40, 1);
  // la guadaña: un arma única de esta partida
  J.armas.guadana = { nivel: 5, evo: true, t: 0.5, ang: 0 };
  aviso(tr('¡LA MUERTE HA MUERTO!'), '#ffd34d', 2.5); aviso2(tr('Su guadaña es tuya'));
  tiembla(9); destella('#fff', 0.8); congela(0.3); SONIDO.victoria(); vibra([80, 40, 80, 40, 200]);
}
// la guadaña del jugador: un tajo enorme en círculo cada segundo
function armaGuadana(a, dt) {
  a.t -= dt; if (a.t > 0) return;
  a.t = 1.0 * JUEGO.st.cd; a.ang += 1.2;
  azote(a.ang, 3.3, 60 * multiArea(), 55 * JUEGO.st.dano * multiDado(), true);
}

// el fotograma que toca
function fotogramaParca(e) {
  const A = PARCA_ANIM[e.estado] || PARCA_ANIM.flota, rit = e.estado === 'flota' ? 5 : e.estado === 'siega' ? 7 : 6;
  if (e.flash > 0 && SPR['parca-he1'] && e.estado === 'flota') return 'parca-he1';
  const n = A[Math.floor(e.animT * rit) % A.length];
  return SPR[n] ? n : SPR.parca ? 'parca' : 'jefe';
}
// la Parca vencida: se resquebraja, cae en un montón de huesos y el montón se desvanece
function pintaRestosParca() {
  const J = JUEGO, R = J.restosParca; if (!R) return;
  const k = J.t - R.t0, A = PARCA_ANIM.muere, n = A[Math.min(A.length - 1, Math.floor(k * 3))];
  if (k > 6) { J.restosParca = null; return; }
  if (SPR[n]) pinta(n, R.x, R.y, false, false, 1, k > 5 ? 6 - k : 1);
}
function pintaParcaExtra(e) {
  const J = JUEGO;
  if (e.estado === 'siega') { G.globalAlpha = 0.5; G.fillStyle = '#ff2d2d'; G.fillRect(e.siegaX - 3, e.y - 70, 6, 140); G.globalAlpha = 1; if (SPR['parca-guadana']) pintaGirado('parca-guadana', e.siegaX, e.y, e.siegaDir * 1.2, 1); }
  if (J.saltoParca > 0) { /* el salto lo pinta el jugador */ }
  if (e.ira) arcoPixel(Math.round(e.x), Math.round(e.y), e.r + 8 + Math.sin(J.t * 8) * 2, 0, 6.283, 2, (J.t * 6 | 0) % 2 ? '#ff2d2d' : '#8a1010');   // la ira: un aro rojo que late
}

;
// Fans of Goose · La ESCALERA DE NOCHES: la dificultad que se abre al ganar (como el Calor de Hades). La Noche 1 es la de siempre;
// ganar la Noche N abre la N+1, hasta la 10. Cada noche suma su regla a las de antes (ocas más duras, más ocas, derrumbe más rápido,
// jefes de hierro…) y paga más monedas. Se elige en el selector de personaje. En Con amigos y en el Tablero del día no cuenta:
// allí la noche la pone el modo (1 con amigos; la del día, en js/desafios.js).
'use strict';

const NOCHES = [
  null,
  { n: 1,  regla: 'La noche de siempre.' },
  { n: 2,  regla: 'Ocas duras: tienen un 30 % más de vida.' },
  { n: 3,  regla: 'La horda: un 25 % más de ocas.' },
  { n: 4,  regla: 'Tablero impaciente: el derrumbe va un 25 % más rápido.' },
  { n: 5,  regla: 'Jefes de hierro: los minijefes y la Parca con un 50 % más de vida.' },
  { n: 6,  regla: 'Picotazos: las ocas hacen un 30 % más de daño.' },
  { n: 7,  regla: 'Sin piedad: curas la mitad.' },
  { n: 8,  regla: 'Élites: ocas gordas y bandadas el doble de a menudo.' },
  { n: 9,  regla: 'Prisa eterna: las ocas van un 20 % más rápido.' },
  { n: 10, regla: 'La Noche de la Oca: la Oca Madre con un 60 % más de vida y tú empiezas con un 25 % menos.' },
];
const NOCHE_MAX = 10;

// la noche de esta partida (la guarda nuevaPartida en JUEGO.noche)
const nocheDe = () => JUEGO.noche || 1;
// todo lo que cambia la noche, acumulado: lo consultan las ocas, las oleadas, el derrumbe, los jefes, la cura y las monedas
function modNoche() {
  const n = nocheDe();
  return talismanNoche({
    vida: n >= 2 ? 1.3 : 1,
    oleada: n >= 3 ? 1.25 : 1,
    derrumbe: n >= 4 ? 1.25 : 1,
    jefes: n >= 5 ? 1.5 : 1,
    dano: n >= 6 ? 1.3 : 1,
    cura: n >= 7 ? 0.5 : 1,
    elites: n >= 8 ? 2 : 1,
    vel: n >= 9 ? 1.2 : 1,
    madre: n >= 10 ? 1.6 : 1,
    tuVida: n >= 10 ? 0.75 : 1,
    monedas: 1 + (n - 1) * 0.2,
  });   // el Talismán de la Noche de la tienda anula una regla al azar (js/armas4.js)
}
// se aplica a cada oca al nacer (lo llama creaEnemigo)
function nocheEnemigo(e) {
  const M = JUEGO.mod; if (!M) return;
  if (e.tipo === 'jefe') { e.hpMax = e.hp = e.hp * M.madre; return; }
  e.hpMax = e.hp = e.hp * M.vida; e.dano *= M.dano; e.vel *= M.vel;
}

// al ganar: se abre la noche siguiente
function ganaNoche() {
  const n = nocheDe();
  if (n >= (SAVE.nocheMax || 1) && n < NOCHE_MAX) { SAVE.nocheMax = n + 1; SAVE.noche = n + 1; return n + 1; }
  return 0;
}

// el selector de noche (en la pantalla de elegir personaje): flechas y la regla nueva de esa noche
function pintaSelectorNoche(x, y, w) {
  const max = SAVE.nocheMax || 1, n = Math.min(SAVE.noche || 1, max);
  caja(x, y, w, 26, 6, '#1a0e1a', n > 1 ? '#ff4d4d' : '#6e4426', 1.4);
  icono('luna', x + 12, y + 13, 9);
  texto2(tr('NOCHE {n}', { n }), x + 24, y + 9, 8, n > 1 ? '#ff8a6b' : '#f6e7b8', 'left', FUENTE_G, 400, 0.25);
  texto2(n > 1 ? tr('+{n} % de monedas', { n: (n - 1) * 20 }) : tr('Gana para abrir la siguiente'), x + 24, y + 19, 5, '#c9b98a', 'left', FUENTE, 700, 0);
  if (max > 1) {
    const flecha = (fx, dir, puede) => {
      caja(fx, y + 3, 20, 20, 5, puede ? '#e8742a' : '#2a1610', '#120808', 1.2);
      texto2(dir < 0 ? '<' : '>', fx + 10, y + 13.5, 10, puede ? '#fff4dc' : '#6e4426');
      if (puede) BOTONES.push({ x: fx, y: y + 3, w: 20, h: 20, accion: () => { SAVE.noche = n + dir; guarda(); SONIDO.elige(false); } });
    };
    flecha(x + w - 46, -1, n > 1); flecha(x + w - 23, 1, n < max);
  }
  return n;
}
// la regla de la noche, en una línea bajo el selector
function reglaNoche(n) { return n > 1 ? tr(NOCHES[n].regla) + (n > 2 ? ' ' + tr('(y las de antes)') : '') : ''; }

;
// Fans of Goose · TIERRAS AL AZAR: hay más tierras de las que caben en el tablero. El Bosque abre siempre y el Castillo cierra siempre;
// las cuatro del medio (casillas 11, 21, 31 y 41) salen cada partida al azar y en otro orden de entre las que tengas abiertas: las
// cuatro de siempre (Pantano, Cementerio, Aldea, Catacumbas) y tres nuevas que se ganan con desafíos (js/desafios.js):
//   · La Feria Abandonada: ocas payaso que rebotan por la casilla y sueltan monedas; la Oca Domadora con su látigo y sus aros de fuego.
//   · El Lago Helado: el hielo resbala (cuesta frenar) y las ocas de las nieves tiran bolas que te frenan; la Oca Yeti.
//   · La Mina Olvidada: caen rocas del techo (mira las sombras) y las ocas mineras salen del suelo; la Oca Capataz y su dinamita.
// Aquí están sus datos (BIOMAS_EXTRA, TIERRAS, MINIJEFES), el sorteo, sus reglas y los PELIGROS del suelo (rocas, dinamita).
'use strict';

const BIOMAS_EXTRA = {
  feria:  { id: 'feria', nombre: 'LA FERIA ABANDONADA', suelo: ['#7a3a2e', '#e8dcc0'], veta: '#3a1a14', fondo: '#140a0e', niebla: '#ff9bbf', adornos: ['carpa', 'globo', 'caballito', 'diana', 'farol'] },
  helada: { id: 'helada', nombre: 'EL LAGO HELADO', suelo: ['#9fc9e0', '#b9dcef'], veta: '#4a6a82', fondo: '#070d16', niebla: '#bfe8ff', adornos: ['pino', 'muneco', 'carambano', 'rocanieve', 'huesos'] },
  mina:   { id: 'mina', nombre: 'LA MINA OLVIDADA', suelo: ['#4a3a30', '#544238'], veta: '#1e1610', fondo: '#0a0806', niebla: '#d9a85a', adornos: ['vagoneta', 'viga', 'cristal', 'pico', 'farol'] },
};
Object.assign(TIERRAS, {
  feria:  { regla: 'Las ocas payaso rebotan sin parar. Al caer sueltan monedas', enemigo: 'payaso', prob: 0.22 },
  helada: { regla: 'El hielo resbala: cuesta frenar. Las bolas de nieve te frenan', enemigo: 'nevada', prob: 0.18 },
  mina:   { regla: 'Caen rocas del techo: aparta de las sombras. Las ocas mineras salen del suelo', enemigo: 'minera', prob: 0.2 },
});
Object.assign(MINIJEFES, {
  feria:  { tipo: 'mj-domador', nombre: 'LA OCA DOMADORA', vida: 300, r: 18, vel: 22, dano: 13 },
  helada: { tipo: 'mj-yeti',    nombre: 'LA OCA YETI',     vida: 380, r: 20, vel: 18, dano: 15 },
  mina:   { tipo: 'mj-capataz', nombre: 'LA OCA CAPATAZ',  vida: 360, r: 19, vel: 20, dano: 14 },
});
// las de siempre (copiadas de BIOMAS al cargar, antes de que el sorteo cambie la lista)
const BIOMAS_FIJOS = {}; for (const b of BIOMAS) BIOMAS_FIJOS[b.id] = Object.assign({}, b);
const TIERRAS_MEDIO = ['pantano', 'cementerio', 'aldea', 'catacumbas', 'feria', 'helada', 'mina'];
const datosTierra = id => BIOMAS_FIJOS[id] || BIOMAS_EXTRA[id];

// el sorteo: cambia BIOMAS por dentro (el resto del juego sigue usando biomaDe, que ya mira la lista nueva)
function sorteaTierras() {
  const abiertas = TIERRAS_MEDIO.filter(id => tierraAbierta(id));
  const medio = barajaCon(abiertas).slice(0, 4);
  const lista = [datosTierra('bosque'), ...medio.map(datosTierra), datosTierra('castillo')];
  BIOMAS.length = 0;
  lista.forEach((b, i) => BIOMAS.push(Object.assign({}, b, { desde: i === 0 ? 1 : 1 + i * 10 })));
  if (typeof preparaAdornosCasillas === 'function' && PAN.k) preparaAdornosCasillas();
}
// barajar con el azar de la partida (el del Tablero del día es igual para todos)
function barajaCon(l) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (azar() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

// --- los enemigos nuevos ---
function mueveTierras2(e, dt, ux, uy, d) {
  const J = JUEGO, yo = J.yo;
  if (e.tipo === 'payaso') {   // rebota en línea recta por la casilla, rapidísimo
    if (!e.fase) { const a = Math.atan2(uy, ux) + (Math.random() - 0.5) * 0.8; e.f2 = Math.cos(a); e.cx = Math.sin(a); e.fase = 1; }
    const [bl, br] = bordes(e.y);
    if ((e.x < bl + 6 && e.f2 < 0) || (e.x > br - 6 && e.f2 > 0)) e.f2 = -e.f2;
    if (Math.abs(e.y - yo.y) > 90) { e.cx = Math.sign(yo.y - e.y) * Math.abs(e.cx || 0.6); }
    return [e.f2 * 1.5, (e.cx || 0.6) * 1.5];
  }
  if (e.tipo === 'nevada') {   // se queda a distancia y tira bolas de nieve que te frenan
    e.cd -= dt;
    if (e.cd <= 0 && d < 140) { e.cd = 2.4 + Math.random(); const b = disparaBala(e.x, e.y, ux * 75, uy * 75, 5, 'nieve', 3.5); if (b) b.frena = 1.6; }
    return d > 70 ? [ux, uy] : [-uy * 0.7, ux * 0.7];
  }
  if (e.tipo === 'minera') {   // bajo tierra (no se le ve ni se le pega) hasta que sale a tu lado
    if (e.fase === 0) { e.fase = 1; e.f2 = 1.4 + Math.random(); e.oculta = true; }
    if (e.fase === 1) {
      e.f2 -= dt; if ((J.cuadro & 3) === 0) particula(e.x, e.y + 4, (Math.random() - 0.5) * 20, -10, 0.4, 2, '#7a5a3a', 30, 0);
      if (e.f2 <= 0 || d < 18) { e.fase = 2; e.oculta = false; estallido(e.x, e.y, 8, '#7a5a3a', 60, 0.4, 2, 0, 50); }
      return [ux * 1.6, uy * 1.6];
    }
    return [ux, uy];
  }
  return null;
}
// la minera escondida no recibe golpes
const ocultaTierras2 = e => !!e.oculta;
// al morir: el payaso suelta monedas
function muereTierras2(e) { if (e.tipo === 'payaso') { suelta('moneda', e.x, e.y, 1); if (Math.random() < 0.4) suelta('moneda', e.x + 4, e.y, 1); } }

// --- el hielo: la velocidad que quieres llega poco a poco (y la que llevas tarda en irse) ---
function hielo(vx, vy, dt) {
  const yo = JUEGO.yo;
  if (!enTierra('helada') || (JUEGO.fase !== 'parado' && JUEGO.fase !== 'camino') || JUEGO.escena) { yo.ivx = vx; yo.ivy = vy; return [vx, vy]; }
  const k = Math.min(1, dt * 2.2);
  yo.ivx = (yo.ivx || 0) + (vx - (yo.ivx || 0)) * k; yo.ivy = (yo.ivy || 0) + (vy - (yo.ivy || 0)) * k;
  return [yo.ivx, yo.ivy];
}
const frenadoNieve = () => (JUEGO.frenado > 0 ? 0.55 : 1);

// --- los peligros del suelo: rocas que caen (Mina) y dinamita (la Capataz). Primero una sombra que crece; luego, el golpe ---
const PELIGROS = [];
function peligro(x, y, r, t, dano, tipo) { if (PELIGROS.length < 48) PELIGROS.push({ x, y, r, t, max: t, dano, tipo }); }
function avanzaTierras2(dt) {
  const J = JUEGO, yo = J.yo;
  if (J.frenado > 0) J.frenado -= dt;
  // la Mina: rocas del techo cerca de ti (y en la casilla en la que estás)
  if (enTierra('mina') && !J.escena && J.fase !== 'tramo') {
    J.tRoca = (J.tRoca || 2) - dt;
    if (J.tRoca <= 0) { J.tRoca = 1.6 + Math.random() * 1.4; peligro(yo.x + (Math.random() - 0.5) * 70, yo.y + (Math.random() - 0.5) * 60, 12, 1.1, 16, 'roca'); }
  }
  for (let i = PELIGROS.length - 1; i >= 0; i--) {
    const P = PELIGROS[i]; P.t -= dt; if (P.t > 0) continue;
    PELIGROS.splice(i, 1);
    estallido(P.x, P.y, P.tipo === 'roca' ? 10 : P.tipo === 'zona' ? 12 : 18, P.tipo === 'roca' ? '#8a7a6a' : P.tipo === 'zona' ? '#ff4d4d' : '#ff9b4d', 90, 0.5, 2.6, 1, 40); tiembla(P.tipo === 'roca' ? 2 : P.tipo === 'zona' ? 2 : 4);
    if (P.tipo !== 'roca') SONIDO.explota();
    if (J.invul <= 0 && J.salto <= 0 && Math.hypot(yo.x - P.x, yo.y - P.y) < P.r + 4) heridaJugador(P.dano, P.x, P.y);
    const n = enemigosCerca(P.x, P.y, P.r + 10);
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && !esJefeGrande(e) && Math.hypot(e.x - P.x, e.y - P.y) < P.r + e.r) danar(e, 40, 0, -1, 80, true); }
  }
}
function pintaPeligros() {
  const J = JUEGO;
  for (const P of PELIGROS) {
    const k = 1 - P.t / P.max;
    G.globalAlpha = 0.25 + k * 0.4; disco(P.x, P.y, Math.round(P.r * (0.4 + k * 0.6)), Math.round(P.r * 0.6 * (0.4 + k * 0.6)), '#000');
    G.globalAlpha = 0.5 + Math.sin(J.t * 20) * 0.3; G.drawImage(discoLienzo(P.r, P.r * 0.6, '#ff4d4d', 1), snap(P.x) - P.r - 0.5 / PAN.k, snap(P.y) - P.r * 0.6 - 0.5 / PAN.k, (Math.round(P.r * PAN.k) * 2 + 1) / PAN.k, (Math.round(P.r * 0.6 * PAN.k) * 2 + 1) / PAN.k); G.globalAlpha = 1;
    if (P.tipo === 'roca') { const alto = (1 - k) * 90; G.fillStyle = '#5a4a3e'; G.fillRect(P.x - 4, P.y - 6 - alto, 8, 7); G.fillStyle = '#120808'; G.fillRect(P.x - 4, P.y - 6 - alto, 8, 1); }
    else if (P.tipo !== 'zona') { G.fillStyle = '#c0302f'; G.fillRect(P.x - 1.5, P.y - 6, 3, 7); G.fillStyle = Math.sin(J.t * 30) > 0 ? '#ffd34d' : '#ff7a2a'; G.fillRect(P.x - 1, P.y - 8, 2, 2); }
  }
}

// --- los minijefes nuevos (los llama mueveMinijefe) ---
function mueveMinijefe2(e, dt, ux, uy, d, furia) {
  const J = JUEGO;
  if (e.tipo === 'mj-domador') {   // latigazo largo hacia ti (avisado) y llama a sus payasos; en furia, aro de fuego
    if (e.f2 <= 0) {
      e.f2 = furia ? 2.2 : 3.2; e.fase = (e.fase + 1) % 3;
      if (e.fase === 1) { for (let i = 0; i < 2; i++) creaEnemigo('payaso', e.x + (i ? 16 : -16), e.y); SONIDO.bandada(); }
      else { const n = furia ? 14 : 9; for (let i = 0; i < n; i++) { const a = i * 6.283 / n; disparaBala(e.x, e.y, Math.cos(a) * 60, Math.sin(a) * 60, 9, 'fuego', 4); } SONIDO.jefeTiro(); }
    }
    return d > 50 ? [ux, uy] : [-uy, ux];
  }
  if (e.tipo === 'mj-yeti') {   // bolas de nieve en abanico y pisotón que te frena
    if (e.f2 <= 0) {
      e.f2 = furia ? 1.8 : 2.8;
      if (d < 50) { anillo(e.x, e.y, 50, '#bfe8ff', 0.4, 4); tiembla(5); if (d < 46) { J.frenado = 2; heridaJugador(e.dano, e.x, e.y); } }
      else { const n = furia ? 5 : 3; for (let i = 0; i < n; i++) { const a = Math.atan2(uy, ux) + (i - (n - 1) / 2) * 0.3; const b = disparaBala(e.x, e.y, Math.cos(a) * 80, Math.sin(a) * 80, 10, 'nieve', 5); if (b) b.frena = 1.6; } SONIDO.jefeTiro(); }
    }
    return [ux, uy];
  }
  if (e.tipo === 'mj-capataz') {   // dinamita donde estás (y, en furia, rocas del techo alrededor)
    if (e.f2 <= 0) {
      e.f2 = furia ? 1.5 : 2.4;
      const yo = J.yo; peligro(yo.x + (Math.random() - 0.5) * 16, yo.y + (Math.random() - 0.5) * 16, 24, 1.3, 18, 'dinamita');
      if (furia) for (let i = 0; i < 3; i++) peligro(yo.x + (Math.random() - 0.5) * 90, yo.y + (Math.random() - 0.5) * 80, 12, 1.2, 14, 'roca');
    }
    return d > 60 ? [ux * 0.8, uy * 0.8] : [-ux * 0.5, -uy * 0.5];
  }
  return null;
}

;
// Fans of Goose · JEFES QUE OBLIGAN A ESQUIVAR (31-10-2026, Daniel: «me sigue pareciendo fácil»). Con la tienda subida, los minijefes
// caían en 1-5 s, antes de atacar, y bastaba con dar vueltas. Ahora, para los minijefes, la Oca Parca y la Oca Madre:
//  · ESCUDO: al bajar de cada tramo de vida (CFG.jefes.tramos) el jefe se queda intocable unos segundos y lanza su GRAN ATAQUE
//    (lluvia de zonas, ondas que salen de él o zonas que te persiguen), así cada pelea tiene al menos tres asaltos sea cual sea tu poder.
//  · ZONAS: cada pocos segundos marca un círculo rojo donde estás (los peligros de js/tierras2.js): si no te apartas, duele.
// Lo llaman mueveMinijefe (js/minijefes.js), mueveParca (js/parca.js), avanzaJefe y danar (js/enemigos.js). Todo pixel art.
'use strict';

const esJefeGrande = e => e.tipo === 'jefe' || e.tipo === 'parca' || e.tipo.startsWith('mj-');
const danoNoche = () => (JUEGO.mod && JUEGO.mod.dano) || 1;

// cada fotograma de un jefe: el escudo, las zonas sueltas y el gran ataque en marcha
function avanzaJefe2(e, dt, furia) {
  const C = CFG.jefes, yo = JUEGO.yo;
  if (e.escudo > 0) {
    e.escudo -= dt;
    if (e.escudo <= 0) { aviso(tr('¡ESCUDO ROTO!'), '#ffd34d', 0.9); SONIDO.jefeTiro(); anillo(e.x, e.y, e.r + 14, '#ffd34d', 0.35, 3); }
  }
  if (e.tZona === undefined) e.tZona = C.zonaPrimera;
  e.tZona -= dt;
  if (e.tZona <= 0 && !e.ataque) {
    e.tZona = C.zonaCada * (furia ? 0.7 : 1);
    peligro(yo.x, yo.y, C.zonaR, C.zonaAviso, C.zonaDano * danoNoche(), 'zona');
  }
  if (e.ataque) granAtaque(e, dt);
}

// lo llama danar antes de quitar vida: ¿se lo come el escudo? (y, si el golpe cruza un tramo, salta el escudo)
function frenaJefe(e, d) {
  if (!esJefeGrande(e)) return false;
  if (e.escudo > 0) {
    if (!e.tTexto || JUEGO.t > e.tTexto) { e.tTexto = JUEGO.t + 0.6; texto(e.x, e.y - e.r, tr('¡ESCUDO!'), '#ffd34d', 6, 0.5); }
    return true;
  }
  const tramos = e.tipo === 'jefe' ? CFG.jefes.tramosMadre : CFG.jefes.tramos, k = e.tramo || 0;
  if (k >= tramos.length) return false;
  const corte = e.hpMax * tramos[k];
  if (e.hp - d > corte) return false;
  e.hp = corte; e.tramo = k + 1; e.flash = 0.09;
  levantaEscudo(e, k);
  return true;
}

function levantaEscudo(e, k) {
  e.escudo = CFG.jefes.escudo;
  const tipos = ['lluvia', 'ondas', 'persigue'];
  e.ataque = { tipo: tipos[k % tipos.length], t: 0, hecho: 0 };
  aviso(tr('¡ESQUIVA!'), '#ff4d4d', 1.2); SONIDO.jefeCarga(); tiembla(4); destella('#ff4d4d', 0.2); vibra(60);
}

// los tres grandes ataques: todos con aviso (el círculo rojo crece antes de estallar)
function granAtaque(e, dt) {
  const A = e.ataque, C = CFG.jefes, yo = JUEGO.yo, d = C.granDano * danoNoche();
  A.t += dt;
  if (A.tipo === 'lluvia') {   // una en ti y ocho alrededor, a la vez
    if (!A.hecho) {
      A.hecho = 1;
      peligro(yo.x, yo.y, C.zonaR + 2, 1.3, d, 'zona');
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + Math.random() * 0.4, r = 34 + Math.random() * 40; peligro(yo.x + Math.cos(a) * r, yo.y + Math.sin(a) * r * 0.7, C.zonaR, 1.3 + Math.random() * 0.4, d, 'zona'); }
    }
    if (A.t > 1.8) e.ataque = null;
  } else if (A.tipo === 'ondas') {   // tres aros de zonas que salen del jefe: métete entre dos
    while (A.hecho < 3 && A.t >= A.hecho * 0.5) {
      const r = 28 + A.hecho * 30, n = 6 + A.hecho * 2, giro = A.hecho * 0.3;
      for (let i = 0; i < n; i++) { const a = giro + i * 6.283 / n; peligro(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.7, C.zonaR - 2, 1.0, d, 'zona'); }
      A.hecho++;
    }
    if (A.t > 2.6) e.ataque = null;
  } else {   // seis zonas que te siguen: no te pares
    while (A.hecho < 6 && A.t >= A.hecho * 0.4) { peligro(yo.x, yo.y, C.zonaR, 0.9, d, 'zona'); A.hecho++; }
    if (A.t > 3.2) e.ataque = null;
  }
}

// el escudo dorado alrededor del jefe (puntos de píxel que giran, nada vectorial; lo llama pintaMundo tras los peligros)
function pintaEscudosJefes() {
  const J = JUEGO, l = ENE.lista;
  for (let i = 0; i < ENE.n; i++) {
    const e = l[i]; if (!(e.escudo > 0) || e.hp <= 0) continue;
    const r = e.r + 8, n = 14, parpadeo = e.escudo < 0.8 && Math.sin(J.t * 30) < 0;
    if (parpadeo) continue;
    for (let k = 0; k < n; k++) {
      const a = J.t * 2.2 + k * 6.283 / n, x = snap(e.x + Math.cos(a) * r), y = snap(e.y - 4 + Math.sin(a) * r * 0.75);
      G.fillStyle = '#120808'; G.fillRect(x - 1.5, y - 1.5, 3, 3);
      G.fillStyle = k % 2 ? '#ffd34d' : '#fff3b0'; G.fillRect(x - 1, y - 1, 2, 2);
    }
  }
}

;
// Fans of Goose · LOS CAMINOS QUE SE BIFURCAN (como en Slay the Spire): al vencer al minijefe de la puerta de una tierra, eliges por
// dónde sigues. El CAMINO SEGURO pone en esa tierra una Fuente (te cura) y un Mercader (compras con tus monedas). El CAMINO DEL PELIGRO
// pone un Altar (todas tus armas suben un nivel a cambio de vida) y un Tesoro (tumba a sus tres guardianas y llévate dos cofres), y las
// ocas de esa tierra son más duras pero dan más plumas. Cada partida, un mapa distinto. En Con amigos no hay cruce (todos el mismo).
// También aquí: ELECCION, la ventana de elegir entre dos (la usan el cruce y el altar), y ajustaEnemigo (noche + camino).
'use strict';

const CAMINOS = {
  seguro:  { nombre: 'CAMINO SEGURO', color: '#3f9a3a', casillas: ['fuente', 'mercader'], desc: 'Una Fuente que te cura y un Mercader.' },
  peligro: { nombre: 'CAMINO DEL PELIGRO', color: '#c0302f', casillas: ['altar', 'tesoro'], desc: 'Un Altar y un Tesoro con guardianas. Ocas más duras, que dan más plumas.' },
};
const CASILLA_CAMINO = {
  fuente:   { nombre: 'LA FUENTE', icono: 's-fuente', color: '#6bf2ff' },
  mercader: { nombre: 'EL MERCADER', icono: 's-mercader', color: '#ffd34d' },
  altar:    { nombre: 'EL ALTAR', icono: 's-altar', color: '#ff4d4d' },
  tesoro:   { nombre: 'EL TESORO', icono: 's-tesoro', color: '#ffcf33' },
};
const MERCADER = [
  { id: 'carta', nombre: 'Una mejora', desc: 'Elige una mejora ahora', coste: 25, icono: 'cadencia' },
  { id: 'asada', nombre: 'Oca asada', desc: 'Te cura la mitad', coste: 12, icono: 'pollo' },
  { id: 'tirada', nombre: 'Dado de repuesto', desc: '+1 «Volver a tirar»', coste: 20, icono: 'dado6' },
  { id: 'bendito', nombre: 'Dado bendito', desc: 'El próximo dado sale par, +1', coste: 18, icono: 'suerte' },
];

// --- cada oca al nacer: la noche y el camino ---
function ajustaEnemigo(e) {
  e.oculta = false; e.raiz = 0;
  nocheEnemigo(e);
  const J = JUEGO; if (!J.ruta || e.tipo === 'jefe' || e.tipo === 'parca') return;
  if (J.ruta[tierraActual()] === 'peligro' && !e.tipo.startsWith('mj-')) { e.hpMax = e.hp = e.hp * 1.3; e.xp *= 1.5; }
}

// --- el cruce: al vencer al minijefe ---
function abreCruce(tierra) {
  const J = JUEGO; if (J.carrera || !J.ruta || J.ruta[tierra]) return;
  const B = datosTierra(tierra) || biomaDe(J.casilla);
  abreEleccion(tr('¿POR DÓNDE SIGUES?'), tr(B.nombre), ['seguro', 'peligro'].map(id => {
    const C = CAMINOS[id];
    return { titulo: tr(C.nombre), color: C.color, texto: tr(C.desc), iconos: C.casillas.map(c => CASILLA_CAMINO[c].icono), accion: () => eligeCamino(tierra, id) };
  }));
}
function eligeCamino(tierra, id) {
  const J = JUEGO, B = BIOMAS.find(b => b.id === tierra); J.ruta[tierra] = id;
  if (B) for (const tipo of CAMINOS[id].casillas) { const t = casillaLibre(B.desde + 2, B.desde + 8); if (t) J.extra[t] = { tipo, usada: false }; }
  if (id === 'peligro') { SAVE.peligros = (SAVE.peligros || 0) + 1; guarda(); }
  aviso(tr(CAMINOS[id].nombre), CAMINOS[id].color, 1.6); aviso2(tr(CAMINOS[id].desc));
}
// una casilla de ese tramo que no tenga ya otra cosa
function casillaLibre(a, b) {
  const J = JUEGO, C = J.casillas, ocupada = new Set([C.puenteDe, C.puenteA, C.pozo, C.dado1, C.dado2, C.posada, C.laberinto, C.carcel, C.muerte, ...C.puertas, ...CFG.ocasAdorno]);
  for (const t in CFG.ocaSalta) { ocupada.add(+t); ocupada.add(CFG.ocaSalta[t]); }
  const libres = []; for (let t = a; t <= Math.min(b, CFG.muerte - 2); t++) if (!ocupada.has(t) && !J.extra[t]) libres.push(t);
  return libres.length ? libres[(azar() * libres.length) | 0] : 0;
}

// --- al caer en una de estas casillas (lo llama llegada). true si era una de ellas ---
function llegadaCamino(t) {
  const J = JUEGO, X = J.extra && J.extra[t]; if (!X || X.usada) return false;
  X.usada = true; const C = CASILLA_CAMINO[X.tipo];
  aviso(tr(C.nombre), C.color, 1.6);
  if (X.tipo === 'fuente') {
    const cura = J.st.vidaMax * 0.5 * J.mod.cura; J.vida = Math.min(J.st.vidaMax, J.vida + cura);
    aviso2(tr('El agua te cura')); texto(J.yo.x, J.yo.y - 16, '+' + Math.round(cura), '#6bf2ff', 9, 1); anillo(J.yo.x, J.yo.y, 70, '#6bf2ff', 0.6, 4); SONIDO.cura();
  } else if (X.tipo === 'mercader') {
    J.escena = { tipo: 'mercader', compradas: {} }; for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0; BALAS.vacia();
    aviso2(tr('Compra con tus monedas. Pulsa IRSE para seguir')); SONIDO.posada();
  } else if (X.tipo === 'altar') {
    const precio = Math.round(J.st.vidaMax * 0.3);
    abreEleccion(tr('EL ALTAR'), tr('La sangre por el poder'), [
      { titulo: tr('OFRECER {n} DE VIDA', { n: precio }), color: '#c0302f', texto: tr('Todas tus armas suben un nivel.'), iconos: ['s-altar'], accion: () => ofreceAltar(precio), puede: J.vida > precio + 1 },
      { titulo: tr('DEJARLO'), color: '#2f74c0', texto: tr('Mejor no tentar a la suerte.'), iconos: [], accion: () => {} },
    ]);
  } else if (X.tipo === 'tesoro') {
    const cx = centroX(t), cy = yCentro(t);
    J.escena = { tipo: 'tesoro', restan: 3, cx, cy, t };
    for (let i = 0; i < 3; i++) { const e = creaEnemigo('gorda', cx + (i - 1) * 40, cy - 40); if (e) { e.pozo = true; e.hpMax = e.hp = e.hp * 1.5; e.xp = 12; } }
    aviso2(tr('Tumba a sus tres guardianas')); SONIDO.jefe(); tiembla(4);
  }
  return true;
}
function ofreceAltar(precio) {
  const J = JUEGO; J.vida -= precio; destella('#ff2d2d', 0.5); SONIDO.evolucion(); tiembla(5);
  for (const id in J.armas) if (ARMAS[id] && J.armas[id].nivel < MAX_NIVEL) aplicaCarta(cartaArma(id));
  aviso(tr('¡PODER!'), '#ff4d4d', 1.4); aviso2(tr('Todas tus armas suben un nivel'));
}
function compraMercader(o) {
  const J = JUEGO, E = J.escena; if (!E || E.compradas[o.id]) return;
  if (J.monedasPartida < precio(o)) { toast(tr('Te faltan monedas')); SONIDO.dadoMalo(); return; }
  J.gastado = (J.gastado || 0) + precio(o); J.monedasPartida -= precio(o); E.compradas[o.id] = true; J.compro = true; SONIDO.moneda();
  if (o.id === 'carta') J.pendientes++;
  else if (o.id === 'asada') { J.vida = Math.min(J.st.vidaMax, J.vida + J.st.vidaMax * 0.5 * J.mod.cura); SONIDO.cura(); }
  else if (o.id === 'tirada') J.tiradas++;
  else if (o.id === 'bendito') { J.dado.bendito = true; J.dado.maldito = false; }
}
// el tesoro: cuando caen las tres guardianas, dos cofres
function avanzaCaminos() {
  const J = JUEGO, E = J.escena;
  if (E && E.tipo === 'tesoro' && E.restan <= 0) {
    J.escena = null; J.quieto = 0;
    suelta('cofre', E.cx - 14, E.cy - 20, 1); suelta('cofre', E.cx + 14, E.cy - 20, 1);
    for (let i = 0; i < 10; i++) suelta('moneda', E.cx + (Math.random() - 0.5) * 50, E.cy + (Math.random() - 0.5) * 30, 1);
    aviso(tr('¡EL TESORO ES TUYO!'), '#ffcf33', 1.8); SONIDO.victoria(); destella('#ffd34d', 0.4);
  }
}

// --- dibujo: las casillas del camino en el tablero y la tienda del mercader en el marcador ---
function pintaCaminos() {
  const J = JUEGO; if (!J.extra) return;
  // el cartel del cruce en la puerta de cada tierra donde ya elegiste
  if (SPR['s-cruce']) for (const B of BIOMAS) if (J.ruta[B.id] && B.desde > 1) { const y = yCentro(B.desde) - 30; if (y < J.camY + PAN.H + 40 && y > J.camY - 60 && y < J.yD) pinta('s-cruce', centroX(B.desde) - anchoDe(B.desde) * 0.36, y, J.ruta[B.id] === 'peligro'); }
  for (const k in J.extra) {
    const t = +k, X = J.extra[k], y = yCentro(t) - 24; if (y > J.camY + PAN.H + 40 || y < J.camY - 60 || y > J.yD) continue;
    const C = CASILLA_CAMINO[X.tipo], x = centroX(t);
    G.globalAlpha = X.usada ? 0.35 : 0.3 + Math.sin(J.t * 4 + t) * 0.12; disco(x, y + 14, 26, 8, C.color);
    G.globalAlpha = X.usada ? 0.45 : 1;
    if (SPR[C.icono]) pinta(C.icono, x, y + Math.sin(J.t * 2 + t) * 1.2);
    else { G.fillStyle = '#120808'; G.fillRect(x - 10, y - 10, 20, 20); G.fillStyle = C.color; G.fillRect(x - 8, y - 8, 16, 16); }
    G.globalAlpha = 1;
    if (!X.usada) texto2(tr(C.nombre), x, y + 26, 5.5, C.color, 'center', FUENTE, 800, 0.3);
  }
}
function pintaCaminosHud() {
  const J = JUEGO, E = J.escena, W = PAN.W, H = PAN.H; if (!E) return false;
  if (E.tipo === 'tesoro') { texto2(tr('GUARDIANAS'), W / 2, 66, 7, '#c9b98a'); texto2(String(Math.max(0, E.restan)), W / 2, 80, 20, '#ffcf33', 'center', FUENTE_G, 400, 0.2); return true; }
  if (E.tipo !== 'mercader') return false;
  pintaTiendita(tr('EL MERCADER'), '#ffd34d', MERCADER, E.compradas, compraMercader, tr('tira el dado'));
  return true;
}

// la tienda de la Posada y del Mercader: una fila por cosa (icono, nombre, qué hace y precio), con letra que se lee, y abajo el
// botón IRSE, que tira el dado (el tablón tapa el botón del dado; 5-11-2026: un amigo de Daniel no sabía cómo salir)
function pintaTiendita(titulo, color, lista, compradas, compra, pie) {
  const J = JUEGO, W = PAN.W, H = PAN.H, fila = 25, y0 = H - 40 - lista.length * (fila + 3) - 18;
  panelMadera(4, y0 - 4, W - 8, H - y0);   // el tablón de Yoshi
  texto2(titulo, W / 2, y0 + 10, 10, color, 'center', FUENTE_G, 400, 0.25);
  lista.forEach((o, i) => {
    const y = y0 + 20 + i * (fila + 3), hecha = compradas[o.id], cuesta = o.anuncio ? 0 : precio(o), puede = o.anuncio || J.monedasPartida >= cuesta;
    caja(10, y, W - 20, fila, 6, hecha ? '#160b08' : o.anuncio ? '#1f3a14' : '#2a1610', hecha ? '#3a2016' : o.anuncio ? '#7dff6b' : puede ? '#ffd34d' : '#6e4426', 1.2);
    icono(o.icono, 22, y + fila / 2, 10);
    texto2(tr(o.nombre), 34, y + 7.5, 7.5, hecha ? '#6e4426' : '#fff4dc', 'left');
    texto2(hecha ? tr(o.anuncio ? 'recogido' : 'comprado') : tr(o.desc), 34, y + 17.5, 7, hecha ? '#6e4426' : '#c9b98a', 'left', FUENTE, 700, 0.3);
    if (!hecha && o.anuncio) { icono('anuncio', W - 40, y + fila / 2, 9); texto2(tr('VER'), W - 31, y + fila / 2 + 0.5, 8, '#7dff6b', 'left'); BOTONES.push({ x: 10, y, w: W - 20, h: fila, accion: () => compra(o) }); }   // con anuncio (js/monetiza.js)
    else if (!hecha) { pinta('moneda', W - 38, y + fila / 2, false, false, 0.9); texto2(String(cuesta), W - 31, y + fila / 2 + 0.5, 8, puede ? '#ffcf33' : '#ff8a6b', 'left'); BOTONES.push({ x: 10, y, w: W - 20, h: fila, accion: () => compra(o) }); }
  });
  boton(10, H - 34, W - 20, 26, tr('IRSE'), '#c0402f', () => { if (tirarDado()) SONIDO.boton(); }, 10, pie);
}

// --- ELECCION: dos (o más) tarjetas grandes; la partida espera ---
// si en ese momento sale otra ventana (un cofre que cae encima), espera: avanzaPartida la abre al volver al juego
function abreEleccion(titulo, sub, opciones) { const J = JUEGO; J.eleccion = { titulo, sub, opciones, t: 0 }; if (J.modo === 'juego') J.modo = 'eleccion'; ENTRADA.mx = ENTRADA.my = 0; SONIDO.nivel(); }
function pintaEleccion(dt) {
  const J = JUEGO, E = J.eleccion, W = PAN.W, H = PAN.H; if (!E) { J.modo = 'juego'; return; }
  E.t += dt; oscurece(Math.min(0.8, E.t * 3));
  texto2(E.titulo, W / 2, 46, 15, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  if (E.sub) texto2(E.sub, W / 2, 62, 7, '#f1e6c8');
  const n = E.opciones.length, alto = Math.min(110, (H - 120) / n - 10);
  E.opciones.forEach((o, i) => {
    const y = 76 + i * (alto + 10), k = Math.max(0, Math.min(1, E.t * 4 - i * 0.5)), x = 16 + (1 - k) * (i % 2 ? 60 : -60), w = W - 32, puede = o.puede !== false;
    G.globalAlpha = k * (puede ? 1 : 0.5);
    panelMadera(x, y, w, alto); caja(x + 5, y + 5, w - 10, alto - 10, 4, null, o.color, 1.6);
    caja(x + 12, y + 7, w - 24, 16, 4, '#160b08', null); texto2(o.titulo, x + w / 2, y + 15, 10, o.color, 'center', FUENTE_G, 400, 0.25);
    o.iconos.forEach((ic, j) => { const ix = x + w / 2 + (j - (o.iconos.length - 1) / 2) * 44, iy = y + alto / 2 + 2; if (SPR[ic]) pinta(ic, ix, iy, false, false, Math.min(1, 34 / Math.max(SPR[ic].w, SPR[ic].h))); });
    parrafo(o.texto, x + 10, y + alto - 18, w - 20, 6, '#f1e6c8');
    G.globalAlpha = 1;
    if (puede && k >= 1) BOTONES.push({ x, y, w, h: alto, accion: () => { SONIDO.boton(); J.eleccion = null; J.modo = 'juego'; J.invul = Math.max(J.invul, 0.6); o.accion(); } });
  });
}

;
// Fans of Goose · DESAFÍOS Y DESBLOQUEOS, y el TABLERO DEL DÍA.
// · Desafíos: retos de partida («llega a la 30», «vence a la Parca», «gana en la Noche 3»…). Cada uno abre algo nuevo para siempre:
//   una tierra (que entra en el sorteo de js/tierras2.js), un arma (js/armas2.js), un personaje o monedas. Se repasan al acabar cada
//   partida (repasaDesafios) y se ven en su pantalla (pintaDesafios). Es propio de Goose: los RETOS de core son misiones diarias con oro.
// · Tablero del día: una partida al día igual para todos: el mismo sorteo de tierras, las mismas casillas, la misma maldición, la misma
//   Noche 3, el mismo personaje y la misma secuencia de dados (azar con semilla = la fecha). Guarda tu mejor puntuación del día y la
//   puedes compartir. La primera partida del día paga el doble.
'use strict';

const DESAFIOS = [
  { id: 'feria', txt: 'Llega a la casilla 30', premio: 'tierra', que: 'feria', ok: J => J.mejorCasilla >= 30 },
  { id: 'helada', txt: 'Vence a 3 minijefes en una partida', premio: 'tierra', que: 'helada', ok: J => (J.mjHechos || 0) >= 3 },
  { id: 'mina', txt: 'Vence a la Oca Parca', premio: 'tierra', que: 'mina', ok: J => J.parcaHecha },
  { id: 'campana', txt: 'Gana con dos personajes distintos', premio: 'arma', que: 'campana', ok: () => (SAVE.ganadoCon || []).length >= 2 },
  { id: 'tirachinas', txt: 'Tumba 1.000 ocas en una partida', premio: 'arma', que: 'tirachinas', ok: J => J.bajas >= 1000 },
  { id: 'negro', txt: 'Gana en la Noche 3', premio: 'personaje', que: 'negro', ok: (J, gana) => gana && !J.diario && J.noche >= 3 },
  { id: 'blanco', txt: 'Llega a la 63 en el Tablero del día', premio: 'personaje', que: 'blanco', ok: (J, gana) => gana && J.diario },
  { id: 'combo', txt: 'Haz un combo de x600', premio: 'monedas', que: 250, ok: J => J.mejorCombo >= 600 },
  { id: 'sinposada', txt: 'Gana sin comprar en la Posada ni en el Mercader', premio: 'monedas', que: 400, ok: (J, gana) => gana && !J.compro },
  { id: 'peligro', txt: 'Elige el camino del peligro en las cinco tierras', premio: 'monedas', que: 300, ok: J => Object.values(J.ruta || {}).filter(r => r === 'peligro').length >= 5 },
  { id: 'noche5', txt: 'Gana en la Noche 5', premio: 'monedas', que: 600, ok: (J, gana) => gana && !J.diario && J.noche >= 5 },
  { id: 'noche10', txt: 'Gana en la Noche 10', premio: 'monedas', que: 1500, ok: (J, gana) => gana && !J.diario && J.noche >= 10 },
];
const hecho = id => !!(SAVE.desafios && SAVE.desafios[id]);
const tierraAbierta = id => !DESAFIOS.some(d => d.premio === 'tierra' && d.que === id) || hecho(id);
const armaAbierta = id => !DESAFIOS.some(d => d.premio === 'arma' && d.que === id) || hecho(id);
const personajeAbierto = id => !DESAFIOS.some(d => d.premio === 'personaje' && d.que === id) || hecho(id);
const desafioDe = (premio, que) => DESAFIOS.find(d => d.premio === premio && d.que === que);
function textoPremio(d) {
  if (d.premio === 'tierra') return tr('Tierra nueva: {n}', { n: tr(BIOMAS_EXTRA[d.que].nombre) });
  if (d.premio === 'arma') return tr('Arma nueva: {n}', { n: tr(ARMAS[d.que].nombre) });
  if (d.premio === 'personaje') { const p = PERSONAJES.find(x => x.id === d.que); return tr('Personaje nuevo: {n}', { n: tr(p.nombre) }); }
  return tr('{n} monedas', { n: d.que });
}

// al acabar la partida: los que se cumplen ahora (y su premio). Devuelve la lista para la pantalla del final
function repasaDesafios(gana) {
  const J = JUEGO; if (J.carrera) return [];
  if (gana && J.pers) { SAVE.ganadoCon = SAVE.ganadoCon || []; if (!SAVE.ganadoCon.includes(J.pers.id)) SAVE.ganadoCon.push(J.pers.id); }
  SAVE.desafios = SAVE.desafios || {};
  const nuevos = [];
  for (const d of DESAFIOS) if (!hecho(d.id) && d.ok(J, gana)) { SAVE.desafios[d.id] = 1; if (d.premio === 'monedas') SAVE.monedas += d.que; nuevos.push(d); }
  return nuevos;
}

// --- el azar de la partida: Math.random, o el de la semilla del Tablero del día (dos hilos: el tablero y el dado) ---
function semillaAzar(s) { return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const azar = () => (JUEGO.rnd ? JUEGO.rnd() : Math.random());
const azarDado = () => (JUEGO.rndDado ? JUEGO.rndDado() : Math.random());
function hoy() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
const fechaHoy = () => { const d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
const NOCHE_DIA = 3;
const personajeDelDia = () => PERSONAJES[hoy() % 4];   // uno de los cuatro de salida
function diarioHoy() { if (!SAVE.diario || SAVE.diario.dia !== hoy()) SAVE.diario = { dia: hoy(), mejor: 0, casilla: 0, intentos: 0 }; return SAVE.diario; }
const puntosPartida = (J, gana) => J.mejorCasilla * 100 + J.bajas + (gana ? 3000 + Math.max(0, 1200 - Math.floor(J.t)) * 2 : 0);

// prepara la partida del día (lo llama nuevaPartida con JUEGO.diario = true)
function preparaDiario() {
  const J = JUEGO, s = hoy();
  J.rnd = semillaAzar(s * 7 + 1); J.rndDado = semillaAzar(s * 13 + 5); J.noche = NOCHE_DIA;
}
function empiezaDiario() { JUEGO.diarioPedido = true; nuevaPartida(); }
function terminaDiario(gana) {
  const J = JUEGO, D = diarioHoy(), pts = puntosPartida(J, gana), primera = D.intentos === 0;
  D.intentos++; const record = pts > D.mejor; if (record) { D.mejor = pts; D.casilla = gana ? CFG.jardin : J.mejorCasilla; }
  return { pts, record, primera };
}
async function compartirDiario() {
  const D = diarioHoy(), txt = tr('Fans of Goose · Tablero del día {f}: {p} puntos (casilla {c} de 63). ¿Me ganas?', { f: fechaHoy(), p: D.mejor, c: D.casilla }) + ' https://fansof.games/games/goose/';
  try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { /* cancelado */ }
  try { await navigator.clipboard.writeText(txt); toast(tr('Copiado: pégalo a tus amigos')); } catch (e) { toast(txt); }
}

// --- pantalla del Tablero del día ---
function pintaDiario() {
  const W = PAN.W, H = PAN.H, D = diarioHoy(), p = personajeDelDia();
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.45);
  texto2(tr('TABLERO DEL DÍA'), W / 2, 30, 15, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  texto2(fechaHoy(), W / 2, 46, 8, '#f1e6c8');
  caja(16, 58, W - 32, 128, 8, '#24120c', '#ffd34d', 1.6);
  parrafo(tr('Hoy, todos jugáis el mismo tablero: mismas tierras, mismas casillas, misma maldición y los mismos dados. Noche {n}.', { n: NOCHE_DIA }), 26, 70, W - 52, 6, '#f1e6c8');
  pintaHeroeQuieto(W / 2, 120, p.capa, 1);
  texto2(tr('Personaje del día: {n}', { n: tr(p.nombre) }), W / 2, 144, 7, p.color);
  texto2(D.intentos ? tr('Tu mejor de hoy: {p} puntos', { p: D.mejor }) : tr('La primera partida de hoy paga el doble'), W / 2, 162, 7, D.intentos ? '#7dff6b' : '#ffcf33');
  if (D.intentos) texto2(tr('Casilla {c} · {n} intentos', { c: D.casilla, n: D.intentos }), W / 2, 174, 6, '#c9b98a');
  boton(30, H - 112, W - 60, 32, tr('¡A JUGAR!'), '#e8742a', () => { SONIDO.boton(); empiezaDiario(); }, 14);
  if (D.intentos) boton(30, H - 72, W - 60, 24, tr('COMPARTIR'), '#1f9a8a', () => { SONIDO.boton(); compartirDiario(); }, 9, tr('Reta a tus amigos'));
  boton(30, H - 40, W - 60, 24, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 9);
}

// --- pantalla de desafíos ---
let DESAFIOS_SCROLL = 0;
function pintaDesafios() {
  const W = PAN.W, H = PAN.H;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.5);
  const hechos = DESAFIOS.filter(d => hecho(d.id)).length;
  texto2(tr('DESAFÍOS'), W / 2, 26, 15, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  texto2(tr('{a} de {b} cumplidos', { a: hechos, b: DESAFIOS.length }), W / 2, 40, 7, '#f1e6c8');
  const alto = 29, y0 = 50, caben = Math.floor((H - y0 - 80) / (alto + 3));
  DESAFIOS_SCROLL = Math.max(0, Math.min(DESAFIOS.length - caben, DESAFIOS_SCROLL));
  DESAFIOS.slice(DESAFIOS_SCROLL, DESAFIOS_SCROLL + caben).forEach((d, i) => {
    const y = y0 + i * (alto + 3), ok = hecho(d.id), c = d.premio === 'monedas' ? '#ffcf33' : d.premio === 'tierra' ? '#7dff6b' : d.premio === 'arma' ? '#ff9b4d' : '#6bf2ff';
    caja(10, y, W - 20, alto, 6, ok ? '#1a2a12' : '#24120c', ok ? '#7dff6b' : '#6e4426', 1.2);
    texto2(tr(d.txt), 18, y + 10, 6.5, ok ? '#c9f0b0' : '#fff4dc', 'left');
    texto2((ok ? tr('Conseguido') + ' · ' : '') + textoPremio(d), 18, y + 21, 5.5, ok ? '#7dff6b' : c, 'left', FUENTE, 700, 0);
    if (ok) { G.fillStyle = '#7dff6b'; G.fillRect(W - 26, y + 12, 3, 5); G.fillRect(W - 23, y + 15, 3, 3); G.fillRect(W - 21, y + 9, 3, 7); }
  });
  if (DESAFIOS.length > caben) {
    boton(10, H - 72, (W - 30) / 2, 22, '<', '#e8742a', () => { DESAFIOS_SCROLL -= caben; }, 10);
    boton(20 + (W - 30) / 2, H - 72, (W - 30) / 2, 22, '>', '#e8742a', () => { DESAFIOS_SCROLL += caben; }, 10);
  }
  boton(30, H - 40, W - 60, 24, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 9);
}

;
// Fans of Goose · LA HABILIDAD DE CADA PERSONAJE: un botón abajo a la derecha (o la tecla E) con su recarga. El Caminante hace un
// Torbellino de latigazos, la Druida echa Raíces que atrapan y curan, el Plumista da una Ráfaga (un salto rapidísimo que atraviesa), la
// Tahúr juega a Doble o nada (doble daño unos segundos), el Sepulturero da el Toque de difuntos (una onda que remata a las débiles) y la
// Peregrina pide una Bendición (escudo y cura). Las cifras están en HABILIDADES.
'use strict';

const HABILIDADES = {
  rojo:     { id: 'torbellino', nombre: 'Torbellino', desc: 'Giras dando latigazos alrededor durante 2,5 s.', recarga: 20 },
  verde:    { id: 'raices', nombre: 'Raíces', desc: 'Las ocas cercanas quedan atrapadas 3 s y te curas un 15 %.', recarga: 26 },
  azul:     { id: 'rafaga', nombre: 'Ráfaga', desc: 'Un salto rapidísimo hacia donde vas que atraviesa y pega a las ocas.', recarga: 12 },
  amarillo: { id: 'doble', nombre: 'Doble o nada', desc: 'Doble daño durante 6 s.', recarga: 24 },
  negro:    { id: 'difuntos', nombre: 'Toque de difuntos', desc: 'Una onda enorme que pega fuerte y remata a las ocas heridas.', recarga: 22 },
  blanco:   { id: 'bendicion', nombre: 'Bendición', desc: 'Nada te hace daño durante 4 s y te curas un 30 %.', recarga: 26 },
};
const habilidad = () => HABILIDADES[(JUEGO.pers || personaje()).id] || HABILIDADES.rojo;

function usaHabilidad() {
  const J = JUEGO, H = habilidad(), yo = J.yo;
  if (J.modo !== 'juego' || J.muerto > 0 || J.caida > 0 || J.salto > 0 || J.t < (J.habT || 0)) return false;
  J.habT = J.t + H.recarga;
  aviso(tr(H.nombre).toUpperCase(), '#ffd34d', 1.2); vibra(40); SONIDO.evolucion();
  if (H.id === 'torbellino') J.torbellino = 2.5;
  else if (H.id === 'raices') {
    const n = enemigosCerca(yo.x, yo.y, 85);
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && Math.hypot(e.x - yo.x, e.y - yo.y) < 85) e.raiz = 3; }
    J.vida = Math.min(J.st.vidaMax, J.vida + J.st.vidaMax * 0.15 * J.mod.cura); anillo(yo.x, yo.y, 85, '#7dff6b', 0.6, 4); SONIDO.cura();
  } else if (H.id === 'rafaga') {
    const mx = ENTRADA.mx || yo.miraX, my = ENTRADA.my || yo.miraY, d = Math.hypot(mx, my) || 1;
    J.rafaga = { vx: mx / d * 330, vy: my / d * 330, t: 0.22 }; J.invul = Math.max(J.invul, 0.5);
  } else if (H.id === 'doble') { J.dado.efecto = 6; J.dado.quedan = 6; destella('#ffd34d', 0.4); }
  else if (H.id === 'difuntos') {
    const n = enemigosCerca(yo.x, yo.y, 110);
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta) continue; const dx = e.x - yo.x, dy = e.y - yo.y, dd = Math.hypot(dx, dy) || 1; if (dd > 105) continue; danar(e, e.hp < e.hpMax * 0.3 && !e.tipo.startsWith('mj-') && e.tipo !== 'parca' && e.tipo !== 'jefe' ? e.hp + 1 : 80 * J.st.dano, dx / dd, dy / dd, 300, true); }
    anillo(yo.x, yo.y, 110, '#c9a0ff', 0.7, 5); tiembla(6);
  } else if (H.id === 'bendicion') { J.invul = Math.max(J.invul, 4); J.bendicion = 4; J.vida = Math.min(J.st.vidaMax, J.vida + J.st.vidaMax * 0.3 * J.mod.cura); anillo(yo.x, yo.y, 60, '#fff6c2', 0.8, 4); SONIDO.cura(); }
  return true;
}

// lo que dura (lo llama avanzaPartida)
function avanzaHabilidad(dt) {
  const J = JUEGO, yo = J.yo;
  if (J.torbellino > 0) { J.torbellino -= dt; J.tTorb = (J.tTorb || 0) - dt; if (J.tTorb <= 0) { J.tTorb = 0.16; azote(J.t * 9, 3.3, 52 * multiArea(), 22 * J.st.dano * multiDado(), true); } }
  if (J.bendicion > 0) J.bendicion -= dt;
  if (J.rafaga) {
    const R = J.rafaga; R.t -= dt; yo.x += R.vx * dt; yo.y += R.vy * dt;
    if (J.fase === 'parado' && !J.escena) { const t = J.casilla, top = -t * TH + 6, bottom = -(t - 1) * TH - 6; yo.y = clamp(yo.y, top, bottom); }   // por delante y por detrás no se pasa
    const n = enemigosCerca(yo.x, yo.y, 18);
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && !e.oculta && Math.hypot(e.x - yo.x, e.y - yo.y) < 16 && !(R.golpes || (R.golpes = new Set())).has(e.id)) { R.golpes.add(e.id); danar(e, 40 * J.st.dano, R.vx / 330, R.vy / 330, 200); } }
    particula(yo.x, yo.y, -R.vx * 0.1, -R.vy * 0.1, 0.3, 3, '#6bf2ff', 0, 0);
    if (R.t <= 0) J.rafaga = null;
  }
}

// el botón (abajo a la derecha): su icono de Yoshi y la recarga en píxeles
function pintaHabilidad() {
  const J = JUEGO; if (J.modo !== 'juego' || (J.carrera && J.carrera.caido) || (J.escena && (J.escena.tipo === 'posada' || J.escena.tipo === 'mercader'))) return;
  const H = habilidad(), W = PAN.W, Hh = PAN.H, x = W - 26, y = Hh - 60, falta = Math.max(0, (J.habT || 0) - J.t), lista = falta <= 0;
  disco(x, y, 17, 17, '#120808'); disco(x, y, 15.5, 15.5, lista ? '#e8742a' : '#3a2016');
  if (lista) { G.globalAlpha = 0.3 + Math.sin(J.t * 6) * 0.2; aro(x, y, 19, 1.5, '#ffd34d'); G.globalAlpha = 1; }
  G.globalAlpha = lista ? 1 : 0.45; icono(H.id, x, y, 14); G.globalAlpha = 1;
  if (!lista) { arcoPixel(x, y, 15.5, -1.57, -1.57 + 6.283 * (1 - falta / H.recarga), 2, '#ffd34d'); texto2(String(Math.ceil(falta)), x, y + 1, 9, '#fff4dc'); }
  BOTONES.push({ x: x - 20, y: y - 20, w: 40, h: 40, accion: () => usaHabilidad() });
  if (J.bendicion > 0) { G.globalAlpha = 0.35 + Math.sin(J.t * 10) * 0.15; aro(J.yo.x, J.yo.y - J.camY, 16, 2, '#fff6c2'); G.globalAlpha = 1; }
}

;
// Fans of Goose · LA CARRERA DE LA OCA (de 2 a 4, en línea): todos salen a la vez por el mismo tablero, cada uno con sus ocas, y
// gana quien llegue antes a la casilla 63. Los rivales se ven como fantasmas de su color y en el mapa de la derecha; tus combos
// grandes les mandan bandadas. Usa las salas de core (core/js/sistema/salas.js: código de 4 letras, enlace y canal en directo).
// Por el canal va muy poco (cuidado con el cupo de mensajes del servidor): dónde vas una vez por segundo y los sucesos sueltos.
'use strict';

const COLORES = ['#e8742a', '#3fbf4a', '#3f8ee8', '#ff4d6b'];
const AMIGOS = { red: null, sala: null, error: '', cargando: false, empezada: false };

function redAmigos() { if (!AMIGOS.red) AMIGOS.red = SALAS.red('goose'); return AMIGOS.red; }
function misDatosSala() { return { v: 1, p: SAVE.personaje }; }

function abreAmigos() {
  JUEGO.modo = 'amigos'; AMIGOS.error = '';
  if (!SALAS.puede()) AMIGOS.error = tr('Para jugar con amigos entra con tu cuenta.');
}
function siguiendoSala(s, err) {
  AMIGOS.sala = s;
  if (err) { AMIGOS.error = tr(SALAS.errorTexto(err)); AMIGOS.red = null; if (JUEGO.modo === 'sala') JUEGO.modo = 'amigos'; return; }
  if (s && s.estado === 'jugando' && !AMIGOS.empezada && s.datos && s.datos.t0) empiezaCarrera(s);
}
async function creaSala() {
  if (AMIGOS.cargando) return; AMIGOS.cargando = true; AMIGOS.error = '';
  try { const r = redAmigos(); await r.crear(4, misDatosSala()); r.seguir(siguiendoSala); JUEGO.modo = 'sala'; }
  catch (e) { AMIGOS.error = tr(SALAS.errorTexto(e)); AMIGOS.red = null; }
  AMIGOS.cargando = false;
}
async function uneteSala(codigo) {
  codigo = String(codigo || '').trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(codigo)) { AMIGOS.error = tr('El código son 4 letras.'); return; }
  if (AMIGOS.cargando) return; AMIGOS.cargando = true; AMIGOS.error = '';
  try { const r = redAmigos(); await r.unirse(codigo, misDatosSala()); r.seguir(siguiendoSala); JUEGO.modo = 'sala'; SALAS.quitaCodigoUrl(); }
  catch (e) { AMIGOS.error = tr(SALAS.errorTexto(e)); AMIGOS.red = null; }
  AMIGOS.cargando = false;
}
function pideCodigo() {
  const c = window.prompt(tr('Escribe el código de la sala (4 letras)'));
  if (c) uneteSala(c);
}
function saleSala() {
  const C = JUEGO.carrera;
  if (C && C.canal) try { C.canal.cerrar(); } catch (e) { /* ya cerrado */ }
  if (AMIGOS.red) try { AMIGOS.red.salir(); } catch (e) { /* da igual */ }
  AMIGOS.red = null; AMIGOS.sala = null; AMIGOS.empezada = false; JUEGO.carrera = null;
}
async function empiezaSala(modo) {
  const s = AMIGOS.sala; if (!s || !s.anfitrion || AMIGOS.cargando) return;
  if (s.jugadores.length < 2) { AMIGOS.error = tr('Hacen falta al menos dos personas para empezar.'); return; }
  AMIGOS.cargando = true;
  try { await AMIGOS.red.poner({ modo, t0: Date.now() + 3500 }, true); }
  catch (e) { AMIGOS.error = tr(SALAS.errorTexto(e)); }
  AMIGOS.cargando = false;
}
function compartirSala() {
  const s = AMIGOS.sala; if (!s) return;
  const url = SALAS.enlace(s.codigo), txt = tr('¡Échame una carrera en Fans of Goose! Sala {c}', { c: s.codigo });
  if (navigator.share) navigator.share({ title: 'Fans of Goose', text: txt, url }).catch(() => { /* cancelado */ });
  else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(tr('Enlace copiado'), true), () => toast(url));
  else toast(url);
}

// --- la carrera ---
function empiezaCarrera(s) {
  AMIGOS.empezada = true;
  const lista = s.jugadores.slice().sort((a, b) => a.orden - b.orden);
  const yo = lista.find(j => j.yo) || lista[0];
  JUEGO.semillaSala = (s.datos && s.datos.t0) || 1;   // todos con las mismas tierras y casillas, en la Noche 1
  nuevaPartida();
  const J = JUEGO;
  J.avisos = [];
  J.carrera = { modo: s.datos.modo === 'coop' ? 'coop' : 'carrera', anfitrion: !!s.anfitrion, danoJefe: 0, yo: yo.orden, color: COLORES[lista.indexOf(yo) % 4], rivales: new Map(), cuenta: Math.max(0.5, (s.datos.t0 - Date.now()) / 1000), tEnvio: 0, llegada: null, fin: false, tFin: 0, puesto: 0 };
  for (const j of lista) if (!j.yo) J.carrera.rivales.set(j.orden, { nombre: j.nombre || tr('Rival'), color: COLORES[lista.indexOf(j) % 4], x: CFG.W / 2, y: -40, tx: CFG.W / 2, ty: -40, c: 1, n: 1, v: 1, capa: (PERSONAJES.find(p => p.id === (j.datos && j.datos.p)) || PERSONAJES[0]).capa, muerto: false, llega: null, tumba: null, abismo: false, revT: 0, visto: performance.now() });
  J.carrera.canal = AMIGOS.red.canal(mensajeCarrera, () => { /* los cortes se reintentan solos */ });
  SONIDO.dadoRueda();
}
const enCarrera = () => !!(JUEGO.carrera && !JUEGO.carrera.fin);
function mandaCarrera(d) { const C = JUEGO.carrera; if (C && C.canal) try { C.canal.enviar(Object.assign({ i: C.yo }, d)); } catch (e) { /* sin red */ } }

function mensajeCarrera(m) {
  const J = JUEGO, C = J.carrera; if (!C || !m || m.i === C.yo) return;
  const r = C.rivales.get(m.i); if (!r) return;
  r.visto = performance.now();
  if (m.t === 'p') { r.tx = m.x; r.ty = m.y; r.c = m.c; r.n = m.n; r.v = m.v; }
  else if (esCoop()) mensajeCoop(m, r);
  else if (m.t === 'e') anillo(r.x, r.y, 60, '#ffd34d', 0.5, 4);
  else if (m.t === 'a') {   // un ataque: te manda una bandada
    if (J.modo === 'juego' && !J.muerto && C.llegada === null) { lanzaBandada(true); aviso(tr('¡{n} te manda una bandada!', { n: r.nombre }), r.color, 1.6); }
  } else if (m.t === 'm') { r.muerto = true; r.c = m.c; texto(J.yo.x, J.yo.y - 24, tr('{n} ha caído', { n: r.nombre }), r.color, 7, 1.4); }
  else if (m.t === 'f') { r.llega = m.s; r.c = CFG.jardin; aviso(tr('¡{n} ha llegado a la 63!', { n: r.nombre }), r.color, 1.8); SONIDO.casilla(); }
}

// lo que la partida hace en cada fotograma cuando hay carrera
function avanzaCarrera(dt) {
  const J = JUEGO, C = J.carrera; if (!C) return;
  for (const r of C.rivales.values()) { r.x += (r.tx - r.x) * Math.min(1, dt * 3); r.y += (r.ty - r.y) * Math.min(1, dt * 3); }
  C.tEnvio -= dt;
  if (C.tEnvio <= 0 && C.llegada === null && !J.muerto) { C.tEnvio = 1; mandaCarrera({ t: 'p', x: Math.round(J.yo.x), y: Math.round(J.yo.y), c: J.casilla, n: J.nivel, v: Math.round(J.vida / J.st.vidaMax * 100) / 100 }); }
  if (C.modo === 'coop') { avanzaCoop(dt); return; }
  // has llegado: en la carrera no hay jefe, gana quien pisa el jardín
  if (C.llegada === null && J.casilla >= CFG.jardin) {
    C.llegada = J.t; mandaCarrera({ t: 'f', s: Math.round(J.t * 10) / 10 });
    const antes = [...C.rivales.values()].filter(r => r.llega !== null).length;
    C.puesto = antes + 1;
    aviso(C.puesto === 1 ? tr('¡PRIMERO EN LLEGAR!') : tr('¡HAS LLEGADO {n}º!', { n: C.puesto }), '#ffd34d', 2.5);
    destella('#ffd34d', 0.7); tiembla(5); SONIDO.victoria(); vibra([80, 40, 160]);
    for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0; BALAS.vacia();
  }
  // se acaba cuando todos han llegado o caído (o 30 s después de que llegue el primero)
  const rivales = [...C.rivales.values()], yoFuera = C.llegada !== null || J.muerto > 0 || J.vida <= 0;
  const todos = yoFuera && rivales.every(r => r.muerto || r.llega !== null || performance.now() - r.visto > 15000);
  const primero = [C.llegada, ...rivales.map(r => r.llega)].filter(x => x !== null);
  if (primero.length) C.tFin += dt;
  if (yoFuera && (todos || C.tFin > 30)) terminaCarrera();
}
function terminaCarrera() {
  const J = JUEGO, C = J.carrera; if (!C || C.fin) return;
  C.fin = true;
  // la clasificación: primero los que llegaron (por tiempo), después por casilla
  const filas = [{ nombre: tr('Tú'), color: C.color, llega: C.llegada, c: C.llegada !== null ? CFG.jardin : J.mejorCasilla, yo: true }];
  for (const r of C.rivales.values()) filas.push({ nombre: r.nombre, color: r.color, llega: r.llega, c: r.c, yo: false });
  filas.sort((a, b) => (a.llega === null) - (b.llega === null) || (a.llega !== null ? a.llega - b.llega : b.c - a.c));
  C.clasificacion = filas;
  C.puesto = filas.findIndex(f => f.yo) + 1;
  J.monedasPartida += [60, 35, 20, 10][C.puesto - 1] || 0;
  terminaPartida(C.puesto === 1 && C.llegada !== null);
  try { C.canal.cerrar(); } catch (e) { /* ya cerrado */ }
  if (AMIGOS.red) try { AMIGOS.red.salir(); } catch (e) { /* da igual */ }
  AMIGOS.red = null; AMIGOS.sala = null; AMIGOS.empezada = false;
}

// los rivales en tu mundo: fantasmas de su color con su nombre
function pintaRivales() {
  const C = JUEGO.carrera; if (!C) return;
  pintaTumbas();
  for (const r of C.rivales.values()) {
    if (r.muerto || r.llega !== null) continue;
    G.globalAlpha = 0.35; disco(r.x, r.y + 8, 9, 3.5, r.color);
    G.globalAlpha = 0.6; pintaHeroeQuieto(r.x, r.y, r.capa || '', 1); G.globalAlpha = 1;
    G.globalAlpha = 1; etiqueta(r.nombre, r.x, r.y - 15, r.color);
  }
}
// en el mapa de la derecha, un punto de cada color
function pintaRivalesMapa(yDe) {
  const C = JUEGO.carrera; if (!C) return;
  for (const r of C.rivales.values()) { G.fillStyle = r.muerto ? '#555' : r.color; G.fillRect(PAN.W - 9, yDe(Math.min(CFG.jardin, r.c)) - 1.5, 4, 3); }
}
function puestoActual() {
  const J = JUEGO, C = J.carrera; let p = 1;
  for (const r of C.rivales.values()) if (r.llega !== null || (!r.muerto && r.c > J.casilla)) p++;
  return p;
}

;
// Fans of Goose · EL COOPERATIVO LIGERO (de 2 a 4, en línea): el mismo tablero, el mismo dado y el mismo derrumbe para todos, pero
// cada móvil lleva sus propias ocas (así se gasta muy poco cupo de mensajes del servidor; el cooperativo «de verdad», con las mismas
// ocas para todos, espera a Supabase Pro: docs/TODO.md). El anfitrión decide el dado y la línea del derrumbe, que persigue al que va
// más atrás. La Oca Madre tiene la vida compartida (cada uno pega a la suya y el daño se suma). Si caes, dejas una lápida: un
// compañero que se quede encima un momento te revive; si caes al abismo, vuelves solo junto a un compañero a los 10 s.
'use strict';

const esCoop = () => !!(JUEGO.carrera && JUEGO.carrera.modo === 'coop');
const anfitrionCoop = () => esCoop() && JUEGO.carrera.anfitrion;

function avanzaCoop(dt) {
  const J = JUEGO, C = J.carrera, yo = J.yo;
  C.tCoop = (C.tCoop || 0) - dt;
  if (C.tCoop <= 0) {
    C.tCoop = 1;
    if (C.anfitrion) mandaCarrera({ t: 'y', y: Math.round(J.yD) });
    if (C.danoJefe > 0) { mandaCarrera({ t: 'j', d: Math.round(C.danoJefe) }); C.danoJefe = 0; }
  }
  // los compañeros caídos: su lápida se revive quedándose encima
  if (!C.caido) {
    for (const [orden, r] of C.rivales) {
      if (!r.muerto || !r.tumba || r.abismo) { r.revT = 0; continue; }
      if (Math.hypot(yo.x - r.tumba.x, yo.y - r.tumba.y) < 16) {
        r.revT += dt;
        if (r.revT >= 1.5) { mandaCarrera({ t: 'r', a: orden }); r.tumba = null; r.revT = 0; texto(yo.x, yo.y - 22, tr('¡Has revivido a {n}!', { n: r.nombre }), r.color, 8, 1.4); SONIDO.cura(); anillo(yo.x, yo.y, 40, r.color, 0.5, 4); }
      } else r.revT = Math.max(0, r.revT - dt);
    }
  } else if (C.abismo) {   // caído al abismo: vuelves solo junto a un compañero
    C.autoRev -= dt;
    const vivo = [...C.rivales.values()].find(r => !r.muerto);
    if (C.autoRev <= 0 && vivo) revive(vivo.x, vivo.y);
  }
  // todos caídos: se acabó
  if (C.caido && [...C.rivales.values()].every(r => r.muerto || performance.now() - r.visto > 15000)) {
    C.tTodos = (C.tTodos || 0) + dt;
    if (C.tTodos > 2) terminaCoop(false);
  } else C.tTodos = 0;
}

function caidoCoop() {
  const J = JUEGO, C = J.carrera;
  C.caido = true; C.abismo = J.caidaAbismo; C.autoRev = 10;
  mandaCarrera({ t: 'm', c: J.mejorCasilla, x: Math.round(J.yo.x), y: Math.round(J.yo.y), ab: C.abismo ? 1 : 0 });
  aviso(C.abismo ? tr('Al abismo: vuelves en 10 s') : tr('¡Caído! Un compañero puede revivirte'), '#ff4d4d', 2.5);
}
function revive(x, y) {
  const J = JUEGO, C = J.carrera;
  C.caido = false; J.muerto = 0; J.caida = 0; J.vida = J.st.vidaMax * 0.5; J.invul = 2.5;
  J.yo.x = clamp(x, 10, CFG.W - 10); J.yo.y = Math.min(y, J.yD - 30);
  mandaCarrera({ t: 'R' });
  aviso(tr('¡DE VUELTA!'), '#7dff6b', 1.4); anillo(J.yo.x, J.yo.y, 50, '#7dff6b', 0.6, 5); SONIDO.posada(); vibra(60);
}
function terminaCoop(gana) {
  const J = JUEGO, C = J.carrera; if (!C || C.fin) return;
  C.fin = true;
  terminaPartida(gana);
  try { C.canal.cerrar(); } catch (e) { /* ya cerrado */ }
  if (AMIGOS.red) try { AMIGOS.red.salir(); } catch (e) { /* da igual */ }
  AMIGOS.red = null; AMIGOS.sala = null; AMIGOS.empezada = false;
}

// los mensajes propios del cooperativo (los demás los lleva mensajeCarrera)
function mensajeCoop(m, r) {
  const J = JUEGO, C = J.carrera;
  if (m.t === 'y') { C.yRemota = m.y; }
  else if (m.t === 'j') { if (J.jefe) { J.jefe.hp -= m.d; J.jefe.flash = 0.05; if (J.jefe.hp <= 0) mata(J.jefe); } else C.danoPendiente = (C.danoPendiente || 0) + m.d; }
  else if (m.t === 'v') { if (J.jefe) { J.jefe.hp = 0; mata(J.jefe); } else if (!J.victoria) { J.victoria = true; J.tVictoria = 3; J.muerto = 0; SONIDO.victoria(); aviso(tr('¡LA OCA MADRE HA CAÍDO!'), '#ffd34d', 2.5); } }
  else if (m.t === 'm') { r.muerto = true; r.c = m.c; r.abismo = !!m.ab; r.tumba = { x: m.x, y: m.y }; r.revT = 0; aviso(tr('¡{n} ha caído!', { n: r.nombre }), r.color, 1.6); }
  else if (m.t === 'R') { r.muerto = false; r.tumba = null; }
  else if (m.t === 'r') { if (m.a === C.yo && C.caido && !C.abismo) { revive(J.yo.x, J.yo.y); texto(J.yo.x, J.yo.y - 20, tr('{n} te ha revivido', { n: r.nombre }), r.color, 8, 1.6); } }
  else if (m.t === 'e') { anillo(r.x, r.y, 60, '#ffd34d', 0.5, 4); }
}

// el derrumbe en el cooperativo: el anfitrión lo calcula persiguiendo al más atrasado; los demás siguen su línea
function yReferenciaCoop() {   // la y del compañero vivo más atrasado (la más grande)
  const J = JUEGO; let y = J.muerto > 0 ? -1e9 : J.yo.y;
  for (const r of J.carrera.rivales.values()) if (!r.muerto && performance.now() - r.visto < 6000) y = Math.max(y, r.y);
  return y > -1e8 ? y : J.yo.y;
}
function derrumbeRemoto(dt) {
  const J = JUEGO, C = J.carrera; if (C.yRemota === undefined) return false;
  const antes = J.yD;
  J.yD += (C.yRemota - J.yD) * Math.min(1, dt * 2);
  J.yD = Math.max(J.yD, -(CFG.derrumbe.ultima - 1) * TH);
  return antes !== J.yD;
}

function pintaTumbas() {
  const J = JUEGO, C = J.carrera; if (!esCoop()) return;
  for (const r of C.rivales.values()) {
    if (!r.muerto || !r.tumba || r.abismo) continue;
    const t = r.tumba;
    pinta('ad-lapida', t.x, t.y, false, false, 1);
    G.globalAlpha = 0.5 + Math.sin(J.t * 6) * 0.2; aro(t.x, t.y, 16, 1.5, r.color); G.globalAlpha = 1;
    if (r.revT > 0) arcoPixel(t.x, t.y, 13, -1.57, -1.57 + 6.283 * Math.min(1, r.revT / 1.5), 3, '#7dff6b');
    etiqueta(tr('¡REVÍVEME!'), t.x, t.y - 14, r.color);
  }
}

;
// Fans of Goose · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js): en la portada suena «nomuertos» (gótico, caja de música), en la partida «heroes» (marcha épica, que
// se acelera con el Impulso y la Prisa), con la Oca Madre «boss» y al acabar los jingles de ganar o perder. Los efectos son de código.
'use strict';

// lo que pide el motor de la serie
function musicUpdate() { /* la canción la elige vigilaMusica */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => SAVE.musica * 0.8;
const v = x => x * SAVE.efectos;

// no más de un sonido igual cada X ms (con 200 ocas muriendo a la vez, si no, es ruido)
const ULT = {};
const cada = (k, ms) => { const a = performance.now(); if (ULT[k] && a - ULT[k] < ms) return false; ULT[k] = a; return true; };

const SONIDO = {
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  latigo: n => { if (!cada('lat', 60)) return; noise(0.08, v(0.09), 3200, 'highpass'); tone(1400, 300, 0.07, 'sawtooth', v(0.03)); if (n > 3) tone(180, 90, 0.1, 'sine', v(0.08)); },
  zas: () => { if (cada('zas', 90)) noise(0.06, v(0.04), 4000, 'highpass'); },
  corte: () => { if (cada('cor', 50)) tone(2200, 1600, 0.04, 'triangle', v(0.03)); },
  lanza: () => { if (cada('lan', 80)) tone(500, 900, 0.08, 'sine', v(0.04)); },
  explota: () => { if (!cada('exp', 70)) return; noise(0.3, v(0.14), 600); tone(120, 50, 0.25, 'sine', v(0.12)); },
  explotita: () => { if (cada('exq', 60)) noise(0.12, v(0.06), 900); },
  dadoArma: () => { if (cada('dar', 80)) tone(900, 1200, 0.04, 'square', v(0.03)); },
  rebote: () => { if (cada('reb', 50)) tone(1300, 900, 0.04, 'square', v(0.03)); },
  muere: () => { if (!cada('mue', 35)) return; tone(700 + Math.random() * 300, 220, 0.09, 'square', v(0.035)); noise(0.05, v(0.03), 2500, 'bandpass'); },
  muereGorda: () => { tone(400, 60, 0.4, 'sawtooth', v(0.09)); noise(0.35, v(0.12), 500); },
  herido: () => { if (!cada('her', 120)) return; tone(220, 110, 0.15, 'square', v(0.08)); noise(0.1, v(0.08), 1200); },
  muereYo: () => { [440, 330, 247, 165].forEach((f, i) => tone(f, f * 0.95, 0.3, 'sawtooth', v(0.08), i * 0.18)); noise(0.6, v(0.1), 400); },
  // la pluma sube de tono si las coges seguidas: cada cadena suena como una escala que no acaba
  pluma: c => { if (!cada('plu', 28)) return; const f = 880 * Math.pow(2, (c % 12) / 12) * (c >= 12 ? 2 : 1); tone(f, f * 1.01, 0.06, 'sine', v(0.05)); tone(f * 2, f * 2, 0.04, 'triangle', v(0.015)); },
  moneda: () => { if (!cada('mon', 40)) return; tone(1568, 1568, 0.05, 'square', v(0.04)); tone(2093, 2093, 0.12, 'square', v(0.04), 0.05); },
  cura: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.1, 'sine', v(0.07), i * 0.06)),
  iman: () => tone(300, 1800, 0.5, 'sine', v(0.07)),
  impulsoListo: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.08, 'triangle', v(0.07), i * 0.05)),
  nivel: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.01, 0.14, 'square', v(0.06), i * 0.06)); noise(0.2, v(0.05), 5000, 'highpass'); },
  elige: evo => { (evo ? [523, 659, 784, 1046, 1318, 1568, 2093] : [784, 988, 1318]).forEach((f, i) => tone(f, f, 0.12, 'triangle', v(0.07), i * 0.05)); },
  evolucion: () => { [261, 392, 523, 784, 1046].forEach((f, i) => tone(f, f * 1.5, 0.5, 'sawtooth', v(0.05), i * 0.08)); noise(0.8, v(0.08), 3000, 'bandpass'); },
  cofre: () => { [392, 440, 494, 523, 587, 659, 698, 784].forEach((f, i) => tone(f, f, 0.08, 'square', v(0.05), i * 0.09)); noise(0.3, v(0.05), 4000, 'highpass', 0.75); },
  premio: i => tone(1046 + i * 130, 1318 + i * 130, 0.14, 'triangle', v(0.07)),
  hito: n => { [659, 880, 1175, 1568].slice(0, 2 + Math.min(2, n)).forEach((f, i) => tone(f, f, 0.12, 'square', v(0.06), i * 0.07)); },
  casilla: () => [659, 988].forEach((f, i) => tone(f, f, 0.1, 'triangle', v(0.06), i * 0.08)),
  empieza: () => { tone(110, 55, 0.8, 'sawtooth', v(0.08)); [392, 523, 659].forEach((f, i) => tone(f, f, 0.2, 'triangle', v(0.06), 0.2 + i * 0.12)); },
  cae: () => tone(900, 80, 0.6, 'sine', v(0.1)),
  vuelve: () => tone(200, 700, 0.2, 'triangle', v(0.07)),
  oca: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.02, 0.18, 'square', v(0.06), i * 0.04)); noise(0.5, v(0.07), 2000, 'bandpass'); tone(200, 1200, 0.6, 'sawtooth', v(0.04)); },
  aterriza: () => { noise(0.3, v(0.14), 500); tone(140, 50, 0.25, 'sine', v(0.14)); },
  pozo: () => { tone(300, 70, 0.9, 'sawtooth', v(0.08)); noise(0.8, v(0.08), 300); },
  posada: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.3, 'sine', v(0.07), i * 0.12)),
  muerte: () => { [196, 185, 175, 165].forEach((f, i) => tone(f, f * 0.9, 0.4, 'sawtooth', v(0.09), i * 0.15)); noise(0.7, v(0.1), 300); },
  dadoRueda: () => { for (let i = 0; i < 6; i++) noise(0.04, v(0.07), 1800 + i * 200, 'bandpass', i * 0.12); },
  dadoTic: () => { if (cada('dtic', 70)) tone(1700, 1500, 0.02, 'square', v(0.025)); },
  dadoBueno: seis => { (seis ? [523, 659, 784, 1046, 1318, 1568] : [659, 784, 1046]).forEach((f, i) => tone(f, f, 0.14, 'square', v(0.07), i * 0.06)); },
  dadoMalo: () => { [330, 311, 294, 277].forEach((f, i) => tone(f, f, 0.16, 'sawtooth', v(0.06), i * 0.1)); },
  dadoFin: () => tone(800, 500, 0.12, 'triangle', v(0.04)),
  bandada: () => { for (let i = 0; i < 4; i++) tone(900 - i * 60, 700 - i * 60, 0.12, 'square', v(0.03), i * 0.08); },
  jefe: () => { [110, 104, 98].forEach((f, i) => tone(f, f, 0.7, 'sawtooth', v(0.1), i * 0.5)); noise(1.5, v(0.1), 250); },
  jefeTiro: () => { if (cada('jt', 150)) tone(600, 300, 0.12, 'square', v(0.04)); },
  jefeCarga: () => tone(150, 900, 0.5, 'sawtooth', v(0.08)),
  victoria: () => { [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.22, 'square', v(0.07), i * 0.12)); },
};

// qué canción suena
let finSonado = false;
function vigilaMusica() {
  if (!AC || !M.bus) return;
  const J = JUEGO;
  if (J.modo === 'fin') { if (!finSonado && J.fin && J.fin.t > 0.3) { finSonado = true; musicSet(J.fin.gana ? 'win' : 'lose'); } return; }
  finSonado = false;
  if (M.trk && M.trk.once) return;
  const quiero = !enPartida() ? 'nomuertos' : J.jefe ? 'boss' : 'heroes';
  if (M.name !== quiero) musicSet(quiero);
  M.tmT = !enPartida() ? 0.9 : J.modo !== 'juego' ? 0.8 : J.salto > 0 ? 1.4 : multiVel() > 1 ? 1.25 : J.impaciente ? 1.15 : 1;
}

;
// Fans of Goose · La partida: el estado (JUEGO), el jugador (moverse, caerse al vacío, recibir golpes), las plumas (experiencia,
// Impulso y monedas), subir de nivel, los cofres, el combo y el final (llegar al Jardín y vencer a la Oca Madre, o caer).
'use strict';

const JUEGO = { modo: 'portada', t: 0, cuadro: 0, yo: { x: 100, y: -40, miraX: 0, miraY: -1, moviendo: false, anda: 0 }, armas: {}, pasivas: {}, st: {}, dado: null, avisos: [] };
const enPartida = () => ['juego', 'cartas', 'cofre', 'pausa', 'trato'].includes(JUEGO.modo);

function nuevaPartida() {
  const J = JUEGO;
  for (const R of [ENE, BALAS, PROY, CHARCOS, PLUMAS, PART, TXT]) R.vacia();
  vaciaBarreras();
  LATIGAZOS.length = 0; FX.anillos.length = 0;
  Object.assign(J, {
    modo: 'juego', t: 0, cuadro: 0, armas: {}, pasivas: {}, restosParca: null, dado: nuevoDado(), avisos: [], aviso2: null,
    nivel: 1, xp: 0, xpNecesita: xpPara(1), pendientes: 0, cartas: null, tiradas: 1 + nivelMejora('retiro'),
    casilla: 1, mejorCasilla: 1, mejorY: -40, sinAvanzar: 0, impaciente: false, yD: 40,
    invul: 0, salto: 0, saltoT: 0, caida: 0, caidaAbismo: false, fase: 'parado', escena: null, destino: 1, paso: 1, quieto: 0, tramoT: 0, suerteT: 0, golpeT: 0, latigoT: 0, minijefe: null, trato: null, tuto: null, parcaHecha: false, saltoParca: 0, fuegos: [], puertas: new Set(), maldicion: null, casillas: null,
    bajas: 0, combo: 0, comboT: 0, mejorCombo: 0, hito: 0, danoTotal: 0, monedasPartida: 0,
    impulso: 0, bioma: undefined, tOla: 0, tGorda: 50, tBandada: 30, jefe: null, victoria: false, tVictoria: 0, muerto: 0, fin: null, cofre: null, carrera: null,
    camY: -40 - PAN.H * 0.62,
    noche: 1, mod: null, ruta: {}, extra: {}, mjHechos: 0, compro: false, frenado: 0, tRoca: 2, rnd: null, rndDado: null, diario: false, eleccion: null,
  });
  // la noche, el azar y el modo (js/noches.js, js/desafios.js): Tablero del día, con amigos (misma semilla para todos) o normal
  J.contrarreloj = !!J.crPedido; J.crPedido = false;   // el Contrarreloj (js/contrarreloj.js): Noche 1 y sin Maldición ni Horda
  if (J.diarioPedido) { J.diarioPedido = false; J.diario = true; preparaDiario(); }
  else if (J.semillaSala) { J.rnd = semillaAzar(J.semillaSala); J.semillaSala = 0; }
  else J.noche = J.contrarreloj ? 1 : Math.max(1, Math.min(SAVE.noche || 1, SAVE.nocheMax || 1));
  J.mod = aplicaRiesgo(modNoche()); empiezaCargas(); vaciaArmasCuatro();   // vaciaArmasCuatro: js/armas4.js
  if (J.mod.talisman) setTimeout(() => aviso2(tr('Talismán de la Noche: esta partida sin «{r}»', { r: tr(REGLA_NOMBRE[J.mod.talisman]) })), 900);
  // empiezaCargas: la Maldición, la Horda, Desterrar y Saltar de la tienda (js/maldicion.js)
  PELIGROS.length = 0; vaciaArmasNuevas(); vaciaArmasMas();   // lo de la partida anterior fuera (estaba dentro del comentario hasta la 0.9.0)
  J.yo.x = CFG.W / 2; J.yo.y = -40; J.yo.miraX = 0; J.yo.miraY = -1;
  J.pers = J.diario ? personajeDelDia() : personaje(); J.yo.dir = 1;
  sorteaTierras(); J.maldicion = eligeMaldicion(); barajaCasillas();
  calculaStats(); J.vida = J.st.vidaMax;
  aplicaCarta(cartaArma(J.pers.arma));
  if (J.pers.id === 'blanco') J.tiradas++;
  // la tienda: Pluma de fénix, Arsenal y Dado de la suerte
  J.redado = nivelMejora('redado');   // la Segunda tirada de la tienda (js/dado.js)
  J.revividas = 0; J.revAnuncio = false; J.revivir = null;   // el revivir con anuncio o huevos (js/monetiza.js)
  J.fenix = nivelMejora('fenix'); J.habT = 0; J.torbellino = 0; J.bendicion = 0; J.rafaga = null; J.escudoListo = 0;
  if (nivelMejora('arsenal')) { const otras = Object.keys(ARMAS).filter(id => id !== J.pers.arma && armaAbierta(id)); aplicaCarta(cartaArma(otras[(Math.random() * otras.length) | 0])); }
  if (nivelMejora('suerte')) J.dado.bendito = true;
  preparaEspeciales();
  SAVE.partidas++; guarda();
  if (J.maldicion.id === 'ninguna') { aviso(tr('¡LLEGA A LA CASILLA 63!'), '#ffd34d', 2.2); aviso2(tr('El tablero se derrumba detrás de ti')); }
  else { aviso(tr('MALDICIÓN: {n}', { n: tr(J.maldicion.nombre) }), '#c9a0ff', 2.6); aviso2(tr(J.maldicion.desc)); }
  SONIDO.empieza();
  if (typeof RENDIMIENTO !== 'undefined') try { RENDIMIENTO.activar({ mostrar: !!(window.NUCLEO && NUCLEO.desarrollo) }); } catch (e) { /* sin contador */ }
}
const xpPara = n => 3 + n * 3 + Math.floor(n * n * 0.3);

// --- avisos grandes en el centro ---
function aviso(txt, color, dur = 1.3) { JUEGO.avisos = [{ txt, color, t: 0, dur }]; JUEGO.aviso2 = null; }
function aviso2(txt) { JUEGO.aviso2 = txt; }

// --- el bucle de la partida ---
function avanzaPartida(dt) {
  const J = JUEGO;
  if (J.eleccion) { J.modo = 'eleccion'; return; }   // una elección pendiente (js/caminos.js)
  J.cuadro++;
  if (FX.pausa > 0) { FX.pausa -= dt; avanzaEfectos(dt * 0.2); return; }
  if (FX.lento > 0) { FX.lento -= dt; dt *= 0.35; }
  J.t += dt;
  for (const a of J.avisos) a.t += dt;
  if (J.avisos.length && J.avisos[0].t > J.avisos[0].dur) { J.avisos.length = 0; J.aviso2 = null; }

  // la Carrera: la cuenta atrás de la salida
  if (J.carrera && J.carrera.cuenta > 0) { const antes = Math.ceil(J.carrera.cuenta); J.carrera.cuenta -= dt; if (Math.ceil(J.carrera.cuenta) !== antes) SONIDO.dadoTic(); if (J.carrera.cuenta <= 0) { aviso(tr('¡YA!'), '#ffd34d', 1); SONIDO.empieza(); } avanzaCamara(dt); return; }
  if (J.victoria) { J.muerto = 0; J.tVictoria -= dt; avanzaPlumas(dt, true); avanzaEfectos(dt); if (J.tVictoria <= 0) { if (esCoop()) terminaCoop(true); else terminaPartida(true); } return; }
  if (J.muerto > 0) {
    J.muerto -= dt; avanzaEfectos(dt); avanzaCamara(dt);
    if (J.muerto <= 0) {
      if (esCoop()) { if (!J.carrera.caido) caidoCoop(); J.muerto = 0.001; }
      else if (J.carrera) { if (!J.carrera.caido) { J.carrera.caido = true; mandaCarrera({ t: 'm', c: J.mejorCasilla }); aviso(tr('Has caído: mira cómo acaba la carrera'), '#ff4d4d', 2.5); } J.muerto = 0.001; }
      else if (!ofreceRevivir()) terminaPartida(false);   // revivir con anuncio o huevos de oro (js/monetiza.js)
    }
    if (J.carrera) avanzaCarrera(dt);
    return;
  }

  avanzaJugador(dt);
  avanzaHabilidad(dt);   // la habilidad del personaje (js/habilidades.js)
  avanzaSalto(dt);
  avanzaDerrumbe(dt);
  avanzaBarreras(dt);   // se abren y se cierran (js/barreras.js)
  avanzaTierras(dt); avanzaTierras2(dt); avanzaCaminos(); charcosMalos(dt);
  avanzaTutorial(dt);   // los carteles de la Oca Parca (js/tutorial.js)
  if (J.saltoParca > 0) J.saltoParca -= dt;
  vigilaBioma();
  avanzaDado(dt);
  avanzaOleadas(dt);
  avanzaEnemigos(dt);
  avanzaArmas(dt);
  avanzaPlumas(dt, false);
  avanzaEfectos(dt);
  avanzaCamara(dt);
  if (J.comboT > 0) { J.comboT -= dt; if (J.comboT <= 0) { J.mejorCombo = Math.max(J.mejorCombo, J.combo); J.combo = 0; J.hito = 0; } }
  // el jardín: aparece la Oca Madre
  if (J.carrera) avanzaCarrera(dt);
  if ((!J.carrera || esCoop()) && !J.jefe && !J.victoria && J.casilla >= CFG.jardin && J.yo.y < yCentro(CFG.jardin) + TH) apareceJefe();
  // subir de nivel: las cartas salen cuando no estás en el aire
  if (J.pendientes > 0 && J.salto <= 0 && J.caida <= 0 && J.fase !== 'tramo' && J.modo === 'juego') abreCartas();
}

function avanzaCamara(dt) {
  const J = JUEGO;
  let ref = J.yo.y;
  if (J.muerto > 0 && J.carrera) {   // caído: miras al compañero que va delante
    let mejor = null; for (const r of J.carrera.rivales.values()) if (!r.muerto && r.llega === null && (mejor === null || r.y < mejor)) mejor = r.y;
    if (mejor !== null) ref = mejor;
  }
  const quiero = ref - PAN.H * 0.6;
  J.camY += (quiero - J.camY) * Math.min(1, dt * (J.salto > 0 ? 10 : 6));
  if (J.jefe || J.casilla >= CFG.jardin - 1) J.camY = Math.max(J.camY, yTecho() - 10);
}

function avanzaJugador(dt) {
  const J = JUEGO, yo = J.yo;
  if (J.invul > 0) J.invul -= dt;
  if (J.golpeT > 0) J.golpeT -= dt; if (J.latigoT > 0) J.latigoT -= dt;
  J.vida = Math.min(J.st.vidaMax, J.vida + J.st.regen * dt);
  if (J.caida > 0) {   // cayendo al vacío
    J.caida -= dt;
    if (J.caida <= 0) {
      if (J.caidaAbismo) { matarJugador(); return; }
      J.vida -= J.st.vidaMax * CFG.jugador.caida; J.invul = 1.5;
      const E = J.escena; if (E && E.tipo === 'puente') yo.y -= 20;   // en el Puente, un empujón hacia delante (el derrumbe viene justo detrás)
      yo.x = E && E.tipo === 'puente' ? xPuente(yo.y) : E && E.cx !== undefined ? E.cx : centroX(J.casilla); yo.y = Math.min(yo.y, J.yD - 30);
      anillo(yo.x, yo.y, 30, '#fff', 0.4, 3); SONIDO.vuelve();
      if (J.vida <= 0) matarJugador();
    }
    return;
  }
  if (J.salto > 0) return;
  // el ritmo de la Oca: parado en la casilla, en el tramo o en una escena (js/escenas.js)
  if (J.fase === 'camino') avanzaCamino(dt);
  else if (J.fase === 'escena' && J.escena && J.escena.tipo === 'puente') avanzaPuente(dt);
  else avanzaParado(dt);
  yo.x = clamp(yo.x, 4, CFG.W - 4);
  if (yo.y < yTecho() + 8) yo.y = yTecho() + 8;
  // ¿se sale del tablero? (solo corriendo: parado no te caes)
  const encerrado = J.escena && (J.escena.tipo === 'pozo' || J.escena.tipo === 'carcel');
  if (!encerrado && !hayCamino(yo.x, yo.y)) {
    J.caida = 0.55; J.caidaAbismo = yo.y > J.yD - 1;
    aviso(J.caidaAbismo ? tr('¡EL ABISMO!') : tr('¡AL VACÍO!'), '#ff4d4d', 1); SONIDO.cae(); vibra(120);
  }
}
function estallidoPozo() {   // al salir del Pozo, una onda que barre todo lo cercano
  const yo = JUEGO.yo, n = enemigosCerca(yo.x, yo.y, 70);
  for (let i = 0; i < n; i++) { const e = ENE.lista[CERCA[i]]; if (e.hp > 0) { const d = Math.hypot(e.x - yo.x, e.y - yo.y) || 1; if (d < 70) danar(e, 60 * JUEGO.st.dano, (e.x - yo.x) / d, (e.y - yo.y) / d, 260); } }
  tiembla(5); SONIDO.explota();
}

function heridaJugador(dano, ox, oy) {
  const J = JUEGO, yo = J.yo;
  if (J.escena && J.escena.tipo === 'posada') return;
  if (escudoPara()) return;   // Escudo de plumas (js/armas3.js)
  dano *= 1 - (J.st.armadura || 0);   // la Coraza de la tienda
  J.vida -= dano; J.invul = CFG.jugador.invulnerable; J.golpeT = 0.25;
  const d = Math.hypot(yo.x - ox, yo.y - oy) || 1; yo.x += (yo.x - ox) / d * 6; yo.y += (yo.y - oy) / d * 6;   // las hordas te empujan
  texto(yo.x, yo.y - 12, '-' + Math.round(dano), '#ff4d4d', 8, 0.6);
  destella('#ff0000', 0.22); tiembla(2.5); SONIDO.herido(); vibra(25);
  if (J.vida <= 0) matarJugador();
}
// vuelves a tu casilla con media vida (la Pluma de fénix y el revivir de js/monetiza.js)
function vuelveACasilla(txt, color) {
  const J = JUEGO;
  J.vida = J.st.vidaMax * 0.5; J.invul = 2.5; J.caida = 0; J.caidaAbismo = false; J.fase = 'parado'; J.escena = null;
  J.yo.x = centroX(J.casilla); J.yo.y = yCentro(J.casilla); J.yD = Math.max(J.yD, J.yo.y + 90);
  aviso(txt, color, 1.6); anillo(J.yo.x, J.yo.y, 90, color, 0.8, 5); destella(color, 0.6); SONIDO.evolucion();
}
function matarJugador() {
  const J = JUEGO; if (J.muerto > 0 || J.fin) return;
  if (J.fenix > 0) { J.fenix--; vuelveACasilla(tr('¡PLUMA DE FÉNIX!'), '#ff9b4d'); return; }   // la de la tienda: una vida más
  J.vida = 0; J.muerto = 1.4;
  estallido(J.yo.x, J.yo.y, 30, '#8a1e22', 120, 1, 3, 1, 40);
  tiembla(7); destella('#ff0000', 0.6); SONIDO.muereYo(); vibra(300);
}

// --- plumas, monedas y cosas del suelo ---
function avanzaPlumas(dt, todas) {
  const J = JUEGO, yo = J.yo, l = PLUMAS.lista, iman = J.st.iman, i2 = iman * iman;
  for (let i = PLUMAS.n - 1; i >= 0; i--) {
    const p = l[i]; p.t += dt;
    const dx = yo.x - p.x, dy = yo.y - p.y, d2 = dx * dx + dy * dy;
    if (todas) p.atraida = true;
    if (!p.atraida && (d2 < i2 || (p.tipo !== 'xp' && d2 < 14 * 14) || p.y > yo.y + 70 || p.y > J.yD - 30)) p.atraida = true;   // las que se quedan atrás vienen solas: el abismo no se las come
    if (p.atraida) {
      const d = Math.sqrt(d2) || 1, v = 90 + p.t * 140;
      p.vx = dx / d * v; p.vy = dy / d * v;
    } else { p.vx *= 1 - 4 * dt; p.vy *= 1 - 4 * dt; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (d2 < 64) { recoge(p); PLUMAS.quita(i); }
  }
}
let cadenaT = 0, cadena = 0;
function recoge(p) {
  const J = JUEGO;
  if (p.tipo === 'xp') {
    const val = p.valor * (maldita('avaro') ? 2 : 1); J.xp += val; J.impulso = Math.min(plumasDado(), J.impulso + val);
    const ahora = J.t; cadena = ahora - cadenaT < 0.35 ? Math.min(cadena + 1, 24) : 0; cadenaT = ahora;
    SONIDO.pluma(cadena);
    while (J.xp >= J.xpNecesita) { J.xp -= J.xpNecesita; J.nivel++; J.xpNecesita = xpPara(J.nivel); J.pendientes++; }
    if (J.impulso >= plumasDado() && !J.avisoImpulso) { J.avisoImpulso = true; J.dado.bendito = true; texto(J.yo.x, J.yo.y - 20, tr('¡DADO BENDITO!'), '#ffd34d', 8, 1.2); SONIDO.impulsoListo(); }
  } else if (p.tipo === 'robada') { /* el cuervo se la llevó */ }
  else if (p.tipo === 'moneda') { J.monedasPartida += maldita('avaro') && Math.random() < 0.5 ? 0 : 1; SONIDO.moneda(); texto(p.x, p.y - 6, '+1', '#ffcf33', 6, 0.5); }
  else if (p.tipo === 'pollo') { J.vida = Math.min(J.st.vidaMax, J.vida + 40 * J.mod.cura); texto(p.x, p.y - 6, '+' + Math.round(40 * J.mod.cura), '#7dff6b', 8, 0.8); SONIDO.cura(); }
  else if (p.tipo === 'iman') { for (let i = 0; i < PLUMAS.n; i++) if (PLUMAS.lista[i].tipo === 'xp') PLUMAS.lista[i].atraida = true; aviso(tr('¡IMÁN!'), '#6bf2ff', 1); SONIDO.iman(); }
  else if (p.tipo === 'cofre') abreCofre();
}

// --- combo ---
const HITOS = [25, 50, 100, 150, 200, 300, 400, 500, 750, 1000];
function hitosCombo() {
  const J = JUEGO;
  if (J.hito < HITOS.length && J.combo >= HITOS[J.hito]) {
    const n = HITOS[J.hito]; J.hito++;
    const frases = ['¡MATANZA!', '¡MASACRE!', '¡FESTÍN!', '¡PLUMAGEDÓN!', '¡LEYENDA DE LA OCA!'];
    texto(CFG.W / 2, J.camY + PAN.H * 0.32, tr(frases[Math.min(frases.length - 1, J.hito - 1)]) + ' x' + n, '#ffd34d', 11, 1.3, -14);
    SONIDO.hito(J.hito); tiembla(2);
    if (enCarrera()) { mandaCarrera({ t: 'a' }); texto(J.yo.x, J.yo.y - 22, tr('¡Bandada enviada a tus rivales!'), '#9fe0ff', 7, 1.3); }
  }
}

// --- subir de nivel ---
function abreCartas() {
  const J = JUEGO;
  if (autoActiva()) { eligeSola(); return; }   // la Elección automática (js/maldicion.js)
  J.pendientes--; J.modo = 'cartas'; J.cartas = reparteCartas(); J.cartasT = 0; J.cartaElegida = -1;
  anillo(J.yo.x, J.yo.y, 80, '#ffd34d', 0.5, 4); SONIDO.nivel();
}
function eligeCarta(i) {
  const J = JUEGO; if (J.cartaElegida >= 0 || !J.cartas[i]) return;
  J.cartaElegida = i; J.cartasT = 0;
  aplicaCarta(J.cartas[i]); SONIDO.elige(J.cartas[i].clase === 'evo');
  setTimeout(() => { if (J.modo === 'cartas') { J.modo = 'juego'; J.invul = Math.max(J.invul, 0.6); } }, 380);
}
function vuelveATirar() {
  const J = JUEGO; if (J.tiradas <= 0 || J.cartaElegida >= 0) return;
  J.tiradas--; J.cartas = reparteCartas(); J.cartasT = 0; SONIDO.dadoRueda();
}

// --- cofres: el dado decide si traen 1, 3 o 5 mejoras ---
function abreCofre() {
  const J = JUEGO, r = Math.random() - (J.st.llave || 0), n = r < 0.07 ? 5 : r < 0.32 ? 3 : 1;   // la Llave del cofre los mejora
  const premios = [];
  for (let i = 0; i < n; i++) {
    const evo = evolucionesListas(), todas = evo.length ? evo : cartasPosibles().filter(c => !c.nueva);
    const distintas = todas.filter(c => !premios.some(p => p.id === c.id)), pos = distintas.length ? distintas : todas;   // a ser posible, cosas distintas
    const c = pos.length ? pick(pos) : { clase: 'monedas', id: 'monedas', nombre: 'Bolsa de monedas', desc: '+25 monedas.', icono: 'moneda', color: '#ffcf33' };
    aplicaCarta(c); premios.push(c);
  }
  const monedas = Math.round((10 + Math.floor(Math.random() * 15) + (n - 1) * 10) * (1 + nivelMejora('botin') * 0.2)); J.monedasPartida += monedas;   // el Botín pirata
  J.cofre = { n, premios, monedas, t: 0 }; J.modo = 'cofre';
  SONIDO.cofre();
}
function cierraCofre() { const J = JUEGO; if (!J.cofre || J.cofre.t < 1.4) return; J.cofre = null; J.modo = 'juego'; J.invul = 0.8; }

// --- final ---
function terminaPartida(gana) {
  const J = JUEGO;
  J.mejorCombo = Math.max(J.mejorCombo, J.combo);
  const cr = J.contrarreloj ? finContrarreloj(gana) : null;   // la medalla suma sus monedas antes de contarlas
  const base = J.monedasPartida + J.mejorCasilla + Math.floor(J.bajas / 20) + (gana ? 100 : 0) + seguroDeVida(gana);   // el Seguro de vida (js/armas4.js)
  const diario = J.diario ? terminaDiario(gana) : null;
  // los extras (Codicia y personaje en J.st.monedas; noche, Maldición y Horda en J.mod.monedas) se SUMAN: antes se multiplicaban y llegaban a x19
  const monedas = Math.round(base * (J.st.monedas + J.mod.monedas - 1) * (diario && diario.primera ? 2 : 1));
  const record = J.mejorCasilla > SAVE.mejorCasilla;
  const noche = gana && !J.diario ? ganaNoche() : 0, desafios = repasaDesafios(gana);
  const pase = paseFinPartida(gana);   // los puntos del Camino de la Oca (js/pase.js)
  SAVE.monedas += monedas; SAVE.mejorCasilla = Math.max(SAVE.mejorCasilla, gana ? CFG.jardin : J.mejorCasilla); SAVE.mejorBajas = Math.max(SAVE.mejorBajas, J.bajas);
  if (gana) SAVE.victorias++;
  guarda();
  J.fin = { gana, monedas, record, t: 0, noche, desafios, diario, cr, pase };
  J.modo = 'fin';
  if (typeof RENDIMIENTO !== 'undefined') try { RENDIMIENTO.parar(); } catch (e) { /* sin contador */ }
}

;
// Fans of Goose · Dibujo del mundo: el vacío de fondo (con niebla y losas lejanas que pasan despacio), el tablero, los charcos,
// las plumas, las ocas, el jugador, los disparos y las partículas. La cámara solo sube y baja (y tiembla en los golpes gordos).
'use strict';

let FONDO = null, VINETA = null;
function preparaFondo() {
  const W = PAN.W, H = PAN.H, k = PAN.k;
  FONDO = lienzo(W * k, H * k); let x = FONDO.getContext('2d'); x.scale(k, k);
  bandasVerticales(x, 0, W, H, ['#120a16', '#110b17', '#0f0b16', '#0d0c15', '#0b0d14', '#090b11', '#07080d', '#050608']);   // degradado en bandas (pixel)
  const r = azarSemilla(5); for (let i = 0; i < 70; i++) { x.globalAlpha = 0.2 + r() * 0.5; x.fillStyle = r() < 0.2 ? '#c9a0a0' : '#8f93a8'; x.fillRect(Math.round(r() * W), Math.round(r() * H), 1, 1); }
  x.globalAlpha = 1;
  VINETA = lienzo(W * k, H * k); x = VINETA.getContext('2d'); x.scale(k, k);
  x.setTransform(1, 0, 0, 1, 0, 0);   // la viñeta, en anillos de píxeles
  for (let j = 0; j < H * k; j += 2) for (let i = 0; i < W * k; i += 2) { const d = Math.hypot((i / k - W / 2) / (W * 0.62), (j / k - H * 0.56) / (H * 0.55)); const a = Math.floor(Math.max(0, Math.min(1, (d - 0.45) / 0.6)) * 5) / 5 * 0.72; if (a) { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(i, j, 2, 2); } }
  hazSprite('sombra', 12, 5, (c, w, h) => { c.globalAlpha = 0.42; c.drawImage(discoLienzo(6, 2.5, '#000', 0), 0, 0, w, h); }, true);   // en píxeles (js/pixel.js)
  hazSprite('luz', 80, 80, (c, w, h) => { c.drawImage(brilloLienzo(40, '#ffc85a', 0.3), 0, 0, w, h); }, true);
}

function pintaVacio() {
  const J = JUEGO, W = PAN.W, H = PAN.H;
  G.drawImage(FONDO, 0, 0, W, H);
  // el color de la tierra en la que estás
  const B = biomaDe(J.casilla || 1); G.globalAlpha = 0.35; G.fillStyle = B.fondo; G.fillRect(0, 0, W, H); G.globalAlpha = 1;
  // losas lejanas que flotan (paralaje): dan profundidad al abismo
  const par = J.camY * 0.25;
  G.fillStyle = '#1a1220';
  for (let i = 0; i < 9; i++) {
    const y = ((i * 97 - par) % (H + 60) + H + 60) % (H + 60) - 30, x = (i * 53) % W, w = 20 + (i * 13) % 26;
    G.globalAlpha = 0.5; G.fillRect(x - w / 2, y, w, w * 0.6); G.globalAlpha = 0.25; G.fillStyle = '#2a1a2a'; G.fillRect(x - w / 2, y + w * 0.6, w, 3); G.fillStyle = '#1a1220';
  }
  G.globalAlpha = 1;
  // niebla que sube desde el fondo
  for (let i = 0; i < 6; i++) {
    const y = ((i * 131 - J.camY * 0.6 - J.t * 6) % (H + 80) + H + 80) % (H + 80) - 40;
    G.globalAlpha = 0.06; disco((i * 71 + J.t * 3) % (W + 60) - 30, y, 60, 14, biomaDe(J.casilla || 1).niebla);
  }
  G.globalAlpha = 1;
}

function pintaMundo() {
  const J = JUEGO, yo = J.yo, k = PAN.k;
  const tx = (Math.random() - 0.5) * FX.temblor, ty = (Math.random() - 0.5) * FX.temblor;
  G.setTransform(k, 0, 0, k, Math.round(tx * k), Math.round((ty - J.camY) * k));   // la cámara, a píxeles enteros: nada se emborrona
  pintaTablero();
  pintaEscenas();
  pintaFuegos();
  pintaArmasSuelo();
  // las plumas y cosas del suelo
  const pl = PLUMAS.lista;
  for (let i = 0; i < PLUMAS.n; i++) {
    const p = pl[i], b = Math.sin(J.t * 5 + i) * 1.2;
    if (p.tipo === 'xp') pinta(p.valor >= 5 ? 'xp3' : p.valor >= 2 ? 'xp2' : 'xp1', p.x, p.y + b);
    else if (p.tipo === 'cofre') { pinta('luz', p.x, p.y, false, false, 0.6); pinta('cofre', p.x, p.y + b); }
    else if (p.tipo === 'moneda') pinta('moneda', p.x, p.y + b, false, false, 0.8 + Math.abs(Math.sin(J.t * 6 + i)) * 0.2);
    else if (p.tipo === 'pollo') pinta('pollo', p.x, p.y + b);
    else if (p.tipo === 'iman') pinta('iman', p.x, p.y + b);
  }
  // sombras y ocas
  const l = ENE.lista;
  for (let i = 0; i < ENE.n; i++) { const e = l[i]; if (e.hp > 0 && !e.oculta) pinta('sombra', e.x, e.y + e.r * 0.9, false, false, e.r / 6); }
  for (let i = 0; i < ENE.n; i++) {
    const e = l[i]; if (e.hp <= 0 || e.oculta) continue;   // la oca minera bajo tierra no se ve (solo su polvo)
    const bob = e.caida > 0 ? -e.caida * 110 : e.tipo === 'albatros' || e.tipo === 'bandada' ? Math.sin(e.t * 9) * 2 - 3 : Math.abs(Math.sin(e.t * 10)) * -1.5;
    const spr = e.tipo === 'parca' ? fotogramaParca(e) : fotogramaEnemigo(e);
    const esc = e.tipo === 'bandada' ? 0.8 : e.tipo === 'jefe' ? 1 + Math.sin(e.t * 3) * 0.03 : e.tipo.startsWith('mj-') && !SPR[e.tipo] ? 1.5 : e.tipo === 'parca' && !SPR.parca ? 1.2 : 1;
    // un poco de estirar y encoger al andar (squash & stretch) y el golpe que los aplasta
    const sx = esc * (1 + (e.flash > 0 ? 0.18 : Math.sin(e.t * 12) * 0.03)), sy = esc * (1 - (e.flash > 0 ? 0.14 : Math.sin(e.t * 12) * 0.03));
    const tinte = !SPR[e.tipo] && TINTES[e.tipo];
    if (sx !== sy || tinte) { G.save(); G.translate(e.x, e.y + bob); G.scale(sx / esc, sy / esc); pinta(spr, 0, 0, e.vx < 0, e.flash > 0, esc); if (tinte) { G.globalCompositeOperation = 'source-atop'; const S = SPR[spr]; G.globalAlpha = 0.45; G.fillStyle = tinte; G.fillRect(-S.w * esc / 2, -S.h * esc / 2, S.w * esc, S.h * esc); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; } G.restore(); }
    else pinta(spr, e.x, e.y + bob, e.vx < 0, e.flash > 0, esc);
    if (e.tipo === 'gorda' || e.tipo === 'armadura') barraVida(e.x, e.y - e.r - 4, 22, e.hp / e.hpMax, '#ff9b4d');
    if (e.tipo === 'parca') pintaParcaExtra(e);
  }
  pintaEscudosJefes();   // el escudo dorado de los jefes (js/jefes2.js)
  // los rivales de la Carrera y el jugador
  pintaRivales();
  pintaJugador();
  pintaFlechaCamino();   // hacia la casilla de destino (js/barreras.js)
  pintaArmas();
  // balas enemigas
  const bl = BALAS.lista;
  for (let i = 0; i < BALAS.n; i++) { const b = bl[i]; pinta(b.spr, b.x, b.y, false, false, b.r / 3); }
  pintaEscenasEncima();
  pintaParticulas();
  pintaTextos();
  G.setTransform(k, 0, 0, k, 0, 0);
}
function pintaArmasSuelo() { pintaCharcos(); }   // lo que va pegado al suelo, debajo de todo (js/armas.js)

function pintaJugador() {
  const J = JUEGO, yo = J.yo;
  if (J.muerto > 0) return;
  let esc = 1, alfa = 1, dy = 0;
  if (J.caida > 0) { const k = J.caida / 0.55; esc = 0.2 + k * 0.8; alfa = k; dy = (1 - k) * 12; }
  if (J.salto > 0) { const k = Math.min(1, J.saltoT / 0.85); esc = 1 + Math.sin(k * Math.PI) * 0.7; dy = -Math.sin(k * Math.PI) * 26; }
  if (J.saltoParca > 0) { const k = 1 - J.saltoParca / 0.55; dy -= Math.sin(k * Math.PI) * 22; }
  pintaLuzFarol(yo.x, yo.y, 1.2 + Math.sin(J.t * 7) * 0.04);   // del color de la llama comprada (js/aspecto.js)
  if (J.caida <= 0) pinta('sombra', yo.x, yo.y + 8, false, false, 1.1 * (J.salto > 0 ? 0.6 : 1));
  if (J.invul > 0 && J.salto <= 0 && ((J.t * 18) | 0) % 2) alfa *= 0.35;
  const paso = yo.moviendo ? Math.abs(Math.sin(yo.anda)) * -1.6 : 0;
  // hacia dónde mira (con un margen, para que no tiemble al ir recto)
  if (yo.miraX > 0.25) yo.dir = 1; else if (yo.miraX < -0.25) yo.dir = -1;
  const dir = yo.dir || 1;
  const lunge = J.latigoT > 0 ? Math.sin(J.latigoT / 0.18 * Math.PI) * 3 : 0, retro = J.golpeT > 0 ? -Math.sin(J.golpeT / 0.25 * Math.PI) * 2 : 0;
  const x = yo.x + dir * (lunge + retro), y = yo.y + dy + paso;
  if (capasListas()) {
    const pose = J.golpeT > 0 && SPR['c-golpe'] ? 'c-golpe' : yo.moviendo && Math.sin(yo.anda) > 0 ? 'c-paso' : 'c-cuerpo';
    // el farolillo se balancea al andar y se va un poco hacia atrás al correr
    const balanceo = (yo.moviendo ? Math.sin(yo.anda * 0.5) * 0.35 - dir * 0.12 : Math.sin(J.t * 2) * 0.06) + (J.golpeT > 0 ? -dir * 0.5 : 0);
    const fp = pintaHeroeCapas(x, y, pose, dir, (J.pers || personaje()).capa, esc, alfa, J.golpeT > 0.18, balanceo, true);
    if (fp) { G.globalAlpha = 0.5 + Math.sin(J.t * 9) * 0.1; pintaLuzFarol(fp[0], fp[1], 0.5); G.globalAlpha = 1; }
  } else pinta('heroe', x, y, false, J.golpeT > 0.18, esc, alfa);
  // aura del Pozo y de la Posada
  if (invertido()) { G.globalAlpha = 0.7; for (let q = 0; q < 8; q++) arcoPixel(yo.x, yo.y, 13, J.t * 4 + q * 0.785, J.t * 4 + q * 0.785 + 0.4, 1.5, '#c9a0ff'); G.globalAlpha = 1; }
}

function barraVida(x, y, w, k, color) {
  G.fillStyle = '#120808'; G.fillRect(x - w / 2 - 1, y - 1, w + 2, 4);
  G.fillStyle = color; G.fillRect(x - w / 2, y, w * Math.max(0, k), 2);
}

// lo que va encima de todo: la viñeta, el destello, la vida baja y la flecha del derrumbe
function pintaEncima() {
  const J = JUEGO, W = PAN.W, H = PAN.H;
  pintaOscuridad();
  G.drawImage(VINETA, 0, 0, W, H);
  if (J.vida > 0 && J.vida < J.st.vidaMax * 0.3) { G.globalAlpha = 0.18 + Math.sin(J.t * 8) * 0.1; G.fillStyle = '#ff0000'; G.fillRect(0, 0, W, 4); G.fillRect(0, H - 4, W, 4); G.fillRect(0, 0, 4, H); G.fillRect(W - 4, 0, 4, H); G.globalAlpha = 1; }
  // el abismo por debajo: si se acerca, una franja roja abajo
  const dist = J.yD - J.yo.y;
  if (dist < PAN.H * 0.42 && !J.jefe) {
    const k = 1 - dist / (PAN.H * 0.42), y = J.yD - J.camY;
    const y0 = Math.min(H, y) - 30; for (let b = 0; b < 6; b++) { G.globalAlpha = (0.25 + k * 0.45) * (b + 1) / 6 * 0.8; G.fillStyle = '#ff3c14'; G.fillRect(0, y0 + b * 5, W, b < 5 ? 5 : H); } G.globalAlpha = 1;
    if (J.impaciente && ((J.t * 3) | 0) % 2) texto2(tr('¡AVANZA!'), W / 2, H - 22, 10, '#ff7a4d');
  }
  if (FX.destello > 0) { G.globalAlpha = Math.min(0.6, FX.destello); G.fillStyle = FX.colorDestello; G.fillRect(0, 0, W, H); G.globalAlpha = 1; }
}

// el fotograma de cada enemigo: su ciclo al ritmo de su velocidad (cada oca desfasada para que no anden todas a la vez)
const TINTES = { payaso: '#ff6b9b', nevada: '#dff2ff', minera: '#d9a020', 'mj-domador': '#c0302f', 'mj-yeti': '#eef6ff', 'mj-capataz': '#d9a020', rana: '#5fbf3a', cuervo: '#202030', antorcha: '#ff7a2a', armadura: '#8a9098', zombi: '#6b8a5a', 'mj-rana': '#3fbf4a', 'mj-cuervo': '#1a1420', 'mj-alcalde': '#c0402f', 'mj-caballero': '#3a3a44', parca: '#2a1040' };
const PROVISIONAL = { payaso: 'oca', nevada: 'oca', minera: 'oca', 'mj-domador': 'gorda', 'mj-yeti': 'gorda', 'mj-capataz': 'gorda', rana: 'oca', cuervo: 'albatros', antorcha: 'oca', armadura: 'gorda', zombi: 'oca', 'mj-rana': 'gorda', 'mj-cuervo': 'albatros', 'mj-alcalde': 'gorda', 'mj-caballero': 'gorda', parca: 'jefe' };
function fotogramaEnemigo(e) {
  if (!SPR[e.tipo] && PROVISIONAL[e.tipo]) return PROVISIONAL[e.tipo];
  const tipo = e.tipo === 'bandada' ? 'oca' : e.tipo;
  if (tipo === 'jefe' && (e.fase === 1 || e.fase === 2) && SPR['e-jefe-2']) return 'e-jefe-2';
  const c = CICLOS[tipo]; if (!c) return tipo;
  const ritmo = tipo === 'albatros' ? 9 : tipo === 'gorda' ? 5 : tipo === 'jefe' ? 2.5 : 9;
  const n = c[Math.floor((e.t + e.id * 0.37) * ritmo) % c.length];
  return SPR[n] ? n : tipo;
}

;
// Fans of Goose · El marcador: todo arriba (vida, experiencia, casilla, monedas y combo; el dado y su aro de plumas, abajo a la izquierda), el mapa de las 63
// casillas en el borde derecho, los avisos grandes del centro y el jefe. La parte de abajo queda libre para jugar.
'use strict';

const BOTONES = [];   // los botones de la pantalla actual: { x, y, w, h, accion } (se rehacen en cada fotograma)
const FUENTE_G = '"Pirata One", "Jersey 15", serif';
const FUENTE = '"Jersey 15", system-ui, sans-serif';   // letra de píxel que se lee pequeña (la Pixelify Sans salía a bultos)

// LETRAS DE PÍXEL NÍTIDAS: cada texto se escribe una vez a su tamaño exacto en píxeles de verdad, se le quita el suavizado (cada
// píxel, lleno o vacío) y se le pone un contorno de un píxel; luego se pega como un sprite. Así no sale borroso al ampliar el canvas.
// Nada por debajo de TAM_MIN (se lee en el móvil) y la gótica solo en títulos grandes.
const TAM_MIN = 9,   // subió de 8 a 9 (31-10-2026, Daniel: «la letra sigo sin leerla bien a veces»)
      LETRAS = new Map();
let MIDE = null;
const fuenteDe = (tam, fuente) => (fuente === FUENTE_G && tam < 12 ? FUENTE : fuente);
function anchoTexto(t, tam, fuente = FUENTE, peso = 800) {
  if (!MIDE) MIDE = document.createElement('canvas').getContext('2d');
  const px = Math.round(Math.max(TAM_MIN, tam) * PAN.k); MIDE.font = `400 ${px}px ${fuenteDe(tam, fuente)}`;
  return MIDE.measureText(String(t)).width / PAN.k;
}
function letra(t, tam, color, fuente, peso, borde) {
  t = String(t); const k = PAN.k, px = Math.round(Math.max(TAM_MIN, tam) * k), f = fuenteDe(tam, fuente), pw = 400;   // Jersey y Pirata solo tienen un peso
  const clave = t + '|' + px + '|' + color + '|' + f + '|' + pw + '|' + (borde ? 1 : 0);
  let L = LETRAS.get(clave); if (L) return L;
  if (LETRAS.size > 900) { let n = 0; for (const c of LETRAS.keys()) { LETRAS.delete(c); if (++n >= 200) break; } }   // fuera las más viejas, no todas de golpe
  const o = borde ? Math.max(1, Math.round(px / 18)) : 0, m = 2 + o;
  if (!MIDE) MIDE = document.createElement('canvas').getContext('2d');
  MIDE.font = `${pw} ${px}px ${f}`;
  const tw = Math.ceil(MIDE.measureText(t).width), w = tw + m * 2, h = Math.ceil(px * 1.45) + m * 2;
  const a = lienzo(w, h), xa = a.getContext('2d', { willReadFrequently: true });   // se lee aquí mismo: en memoria, sin esperar a la tarjeta gráfica
  xa.font = `${pw} ${px}px ${f}`; xa.textBaseline = 'middle'; xa.fillStyle = '#fff'; xa.fillText(t, m, h / 2);
  const d = xa.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; xa.putImageData(d, 0, 0);
  const tinta = col => { const c = lienzo(w, h), x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); return c; };
  const out = lienzo(w, h), xo = out.getContext('2d');
  let contorno = null; const relleno = tinta(color);
  if (o) { const osc = tinta('#120808'); contorno = lienzo(w, h); const xc = contorno.getContext('2d'); for (let dy = -o; dy <= o; dy++) for (let dx = -o; dx <= o; dx++) if (dx || dy) xc.drawImage(osc, dx, dy); xo.drawImage(contorno, 0, 0); }
  xo.drawImage(relleno, 0, 0);
  L = { c: out, w: w / k, h: h / k, tw: tw / k, m: m / k }; LETRAS.set(clave, L);
  if (t.length === 1) { L.o = contorno; L.f = relleno; }   // las cifras sueltas guardan sus dos capas para montar números
  return L;
}
// RENDIMIENTO: los números que cambian sin parar (daño, vida, tiempo, monedas) se montan con cifras sueltas ya hechas: antes cada número
// nuevo («37», «38»…) se fabricaba entero y en el móvil eso daba tirones. Primero todos los contornos y luego el color, para que no se pisen.
const NUMERO = /^[0-9 :\/x+\-.!]{2,8}$/;
function numero2(t, x, y, tam, color, alinea, fuente, peso, borde) {
  let tw = 0; const P = [];
  for (const ch of t) { const L = letra(ch, tam, color, fuente, peso, borde); P.push(L); tw += L.tw; }
  let cx = alinea === 'left' ? x : alinea === 'right' ? x - tw : x - tw / 2;
  for (let pasada = 0; pasada < 2; pasada++) {
    let xx = cx;
    for (const L of P) { const c = pasada ? L.f : L.o; if (c) G.drawImage(c, xx - L.m, y - L.h / 2, L.w, L.h); xx += L.tw; }
  }
}
function texto2(t, x, y, tam, color, alinea = 'center', fuente = FUENTE, peso = 800, borde = 0.3) {
  t = String(t); if (NUMERO.test(t)) { numero2(t, x, y, tam, color, alinea, fuente, peso, borde); return; }
  const L = letra(t, tam, color, fuente, peso, borde);
  const x0 = alinea === 'left' ? x - L.m : alinea === 'right' ? x - L.tw - L.m : x - L.tw / 2 - L.m;
  G.drawImage(L.c, x0, y - L.h / 2, L.w, L.h);
}
function caja(x, y, w, h, r, relleno, borde = '#120808', grosor = 1.5) { cajaPixel(x, y, w, h, r, relleno, borde, grosor); }   // en píxeles (js/pixel.js)
function barra(x, y, w, h, k, color, fondo = '#2a1414') {
  caja(x, y, w, h, Math.min(2, h / 2), fondo, '#120808', 1.2);
  if (k > 0) { caja(x + 1, y + 1, Math.max(1, (w - 2) * Math.min(1, k)), h - 2, 1, color, null); G.globalAlpha *= 0.35; caja(x + 1, y + 1, Math.max(1, (w - 2) * Math.min(1, k)), Math.max(0.5, (h - 2) * 0.35), 0, '#ffffff', null); G.globalAlpha /= 0.35; }
}
function boton(x, y, w, h, txt, color, accion, tam = 10, sub) {
  const pulsado = ENTRADA.botonDown && ENTRADA.bx > x && ENTRADA.bx < x + w && ENTRADA.by > y && ENTRADA.by < y + h;
  const dy = pulsado ? 1.5 : 0;
  caja(x, y + 2.5, w, h, 6, '#120808', null);
  caja(x, y + dy, w, h, 6, color, '#120808', 1.8);
  G.globalAlpha = 0.25; caja(x + 3, y + dy + 2, w - 6, h * 0.35, 4, '#ffffff', null); G.globalAlpha = 1;
  texto2(txt, x + w / 2, y + dy + h / 2 + (sub ? -3.5 : 0.5), tam, '#fff8e8', 'center', FUENTE, 800, 0.32);
  if (sub) texto2(sub, x + w / 2, y + dy + h / 2 + 6.5, 7, '#fff1c2', 'center', FUENTE, 700, 0.3);
  BOTONES.push({ x, y, w, h, accion });
}

// un botón con forma de casilla de madera del tablero (img/ui-losa.png de Yoshi, en nueve trozos para que las esquinas de hierro no se
// deformen), pintado del color de su opción y con el número de casilla pintado al fondo, como en el Juego de la Oca. Sin el dibujo, boton()
function botonLosa(x, y, w, h, txt, color, accion, tam = 10, sub, numero) {
  const im = IMG['ui-losa']; if (!im) { boton(x, y, w, h, txt, color, accion, tam, sub); return; }
  const pulsado = ENTRADA.botonDown && ENTRADA.bx > x && ENTRADA.bx < x + w && ENTRADA.by > y && ENTRADA.by < y + h, dy = pulsado ? 1.5 : 0;
  caja(x + 1, y + 3, w, h, 4, '#0a0505', null);   // la sombra de la losa
  const Y = y + dy, c = 12, cu = c / ARTE, iw = im.width, ih = im.height;
  const X0 = snap(x), Y0 = snap(Y), Wd = snap(w), Hd = snap(h);
  const pieza = (sx, sy, sw, sh, dx, dy2, dw, dh) => { if (dw > 0 && dh > 0) G.drawImage(im, sx, sy, sw, sh, dx, dy2, dw, dh); };
  pieza(0, 0, c, c, X0, Y0, cu, cu); pieza(iw - c, 0, c, c, X0 + Wd - cu, Y0, cu, cu); pieza(0, ih - c, c, c, X0, Y0 + Hd - cu, cu, cu); pieza(iw - c, ih - c, c, c, X0 + Wd - cu, Y0 + Hd - cu, cu, cu);
  pieza(c, 0, iw - c * 2, c, X0 + cu, Y0, Wd - cu * 2, cu); pieza(c, ih - c, iw - c * 2, c, X0 + cu, Y0 + Hd - cu, Wd - cu * 2, cu);
  pieza(0, c, c, ih - c * 2, X0, Y0 + cu, cu, Hd - cu * 2); pieza(iw - c, c, c, ih - c * 2, X0 + Wd - cu, Y0 + cu, cu, Hd - cu * 2);
  const mw = (iw - c * 2) / ARTE, mh = (ih - c * 2) / ARTE;
  for (let yy = Y0 + cu; yy < Y0 + Hd - cu; yy += mh) for (let xx = X0 + cu; xx < X0 + Wd - cu; xx += mw) { const dw = Math.min(mw, X0 + Wd - cu - xx), dh = Math.min(mh, Y0 + Hd - cu - yy); pieza(c, c, dw * ARTE, dh * ARTE, xx, yy, dw, dh); }
  // la pintura del color de la opción, gastada: deja ver la madera del borde
  G.globalAlpha = 0.78; caja(x + 4, Y + 4, w - 8, h - 8, 2, color, null); G.globalAlpha = 0.18; caja(x + 4, Y + 4, w - 8, (h - 8) * 0.4, 2, '#ffffff', null); G.globalAlpha = 1;
  if (numero && w >= 120) { G.globalAlpha = 0.22; texto2(String(numero), x + w - 8, Y + h / 2 + 1, Math.min(22, h * 0.8), '#1a0a04', 'right', FUENTE_G, 400, 0); G.globalAlpha = 1; }
  texto2(txt, x + w / 2, Y + h / 2 + (sub ? -3.5 : 0.5), tam, '#fff8e8', 'center', FUENTE, 800, 0.32);
  if (sub) texto2(sub, x + w / 2, Y + h / 2 + 6.5, 7, '#fff1c2', 'center', FUENTE, 700, 0.3);
  BOTONES.push({ x, y, w, h, accion });
}

function pintaHud() {
  const J = JUEGO, W = PAN.W;
  // franja de arriba
  G.globalAlpha = 0.55; G.fillStyle = '#0a0608'; G.fillRect(0, 0, W, 26); G.globalAlpha = 1;
  // pausa
  caja(4, 4, 17, 17, 5, '#e8742a'); G.fillStyle = '#fff8e8'; G.fillRect(9.5, 8.5, 2.2, 8); G.fillRect(13.5, 8.5, 2.2, 8);
  BOTONES.push({ x: 0, y: 0, w: 26, h: 26, accion: () => pausa() });
  // vida
  const kv = J.vida / J.st.vidaMax;
  barra(25, 5, 96, 8, kv, kv < 0.3 ? '#ff3b3b' : '#e0303a');
  texto2(Math.ceil(J.vida) + ' / ' + Math.round(J.st.vidaMax), 73, 9.4, 5.5, '#fff', 'center', FUENTE, 800, 0.35);
  // monedas
  pinta('moneda', W - 9, 9, false, false, 1); texto2(String(J.monedasPartida), W - 15, 9.5, 7, '#ffcf33', 'right');
  // tiempo
  const s = Math.floor(J.t); texto2(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), W - 46, 9.5, 6.5, '#f1e6c8', 'center', FUENTE, 700);
  // experiencia
  barra(25, 16, W - 64, 5, J.xp / J.xpNecesita, '#6bd4ff');
  texto2(tr('NV {n}', { n: J.nivel }), W - 36, 18.6, 6, '#6bd4ff', 'left');
  // el equipo bajo la vida: cada arma con su nivel (marco de oro si ha evolucionado) y debajo las mejoras pasivas, de 4 en 4
  const filas = pintaEquipo();
  // casilla o jefe
  if (J.minijefe && J.minijefe.hp > 0) { /* lo pinta pintaMinijefeHud */ }
  else if (J.jefe) {
    texto2(tr('LA OCA MADRE'), W / 2, 42, 11, '#ff4d6b', 'center', FUENTE_G, 400, 0.25);
    barra(24, 49, W - 48, 6, J.jefe.hp / J.jefe.hpMax, '#ff2d4d');
  } else {
    texto2(tr('CASILLA'), W / 2, 39, 6, '#c9b98a', 'center', FUENTE, 700);
    texto2(J.casilla + ' / ' + CFG.jardin, W / 2, 48, 12, '#f6e7b8', 'center', FUENTE_G, 400, 0.25);
    if (J.carrera) texto2(tr('{n}º', { n: J.carrera.llegada !== null ? J.carrera.puesto : puestoActual() }), W / 2 + 34, 46, 10, J.carrera.color, 'left', FUENTE_G, 400, 0.25);
  }
  pintaRelojCR();   // js/contrarreloj.js
  if (J.carrera && J.carrera.cuenta > 0) texto2(String(Math.ceil(J.carrera.cuenta)), W / 2, PAN.H * 0.42, 44 * (1 + (J.carrera.cuenta % 1) * 0.4), '#ffd34d', 'center', FUENTE_G, 400, 0.15);
  // combo
  if (J.combo >= 5) {
    const k = J.comboT / 2.2, pop = 1 + Math.max(0, (J.comboT - 2) * 2), cy = 38 + filas * 15;   // bajo el equipo
    texto2('x' + J.combo, 8, cy, 11 * pop, J.combo >= 100 ? '#ff4d6b' : J.combo >= 50 ? '#ffb04d' : '#ffd34d', 'left', FUENTE_G, 400, 0.25);
    texto2(tr('COMBO'), 9, cy + 9, 5.5, '#c9b98a', 'left', FUENTE, 700);
    G.fillStyle = '#ffd34d'; G.fillRect(8, cy + 13, 28 * k, 1.5);
  }
  pintaDado();
  pintaEscenasHud();
  pintaMinijefeHud();
  pintaTrato();
  pintaTutorial();   // js/tutorial.js
  pintaMapa();
  if (J.modo === 'juego') pintaAvisos();
}

// el equipo: casillas de 13 bajo las barras, a la izquierda (la casilla y el jefe van en el centro). Devuelve cuántas filas ocupa
function pintaEquipo() {
  const J = JUEGO, cosas = [];
  for (const id in J.armas) if (ARMAS[id]) cosas.push([ARMAS[id].icono, J.armas[id].nivel, J.armas[id].evo, ARMAS[id].color]);
  const nArmas = cosas.length;
  for (const id in J.pasivas) if (PASIVAS[id]) cosas.push([PASIVAS[id].icono, J.pasivas[id], false, '#7fd1ff']);
  let fila = 0, col = 0;
  cosas.forEach((c, i) => {
    if (i === nArmas && col) { fila++; col = 0; }   // las pasivas empiezan fila nueva
    if (col === 4) { fila++; col = 0; }
    const x = 32 + col * 15, y = 33 + fila * 15;
    caja(x - 6.5, y - 6.5, 13, 13, 3, c[2] ? '#4a2a08' : '#1c100b', c[2] ? '#ffd34d' : c[3], 1);
    icono(c[0], x, y, 6.2);
    texto2(String(c[1]), x + 6, y + 5, 5, i < nArmas ? '#ffd34d' : '#9fe0ff', 'center', FUENTE, 800, 0.4);
    col++;
  });
  return cosas.length ? fila + 1 : 0;
}

// el mapa: la columna de las 63 casillas, con las especiales, tú y el derrumbe
function pintaMapa() {
  const J = JUEGO, x = PAN.W - 4, y0 = PAN.H - 50, y1 = 70, h = y0 - y1, N = CFG.jardin;
  const yDe = t => y0 - (t - 1) / (N - 1) * h;
  G.fillStyle = 'rgba(0,0,0,.5)'; G.fillRect(x - 2, y1 - 2, 4, h + 4);
  const caida = Math.max(0, Math.min(N, -J.yD / TH));
  G.fillStyle = '#ff5a2a'; G.fillRect(x - 1.5, yDe(caida + 1), 3, y0 - yDe(caida + 1) + 1);
  for (const t in CFG.ocaSalta) { G.fillStyle = '#ffd34d'; G.fillRect(x - 2, yDe(+t) - 1, 4, 2); }
  G.fillStyle = '#7dff6b'; G.fillRect(x - 2, yDe(J.casillas.pozo) - 1, 4, 2);
  G.fillStyle = '#ffb86b'; G.fillRect(x - 2, yDe(J.casillas.posada) - 1, 4, 2);
  G.fillStyle = '#ff9b4d'; for (const t of J.casillas.puertas) G.fillRect(x - 2, yDe(t) - 1, 4, 2);
  G.fillStyle = '#ff2d2d'; G.fillRect(x - 2, yDe(CFG.muerte) - 1, 4, 2);
  G.fillStyle = '#3c7030'; G.fillRect(x - 2.5, y1 - 3, 5, 4);
  pintaRivalesMapa(yDe);
  const yy = yDe(Math.min(N, -J.yo.y / TH + 1));
  disco(x, yy, 3.2, 3.2, '#8a1e22'); disco(x, yy, 2.4, 2.4, '#fff');
}

function pintaAvisos() {
  const J = JUEGO, a = J.avisos[0]; if (!a) return;
  const k = a.t / a.dur, entra = Math.min(1, a.t * 7), sale = k > 0.82 ? (1 - k) / 0.18 : 1;
  const esc = entra < 1 ? 0.4 + entra * 0.9 : 1.3 - Math.min(0.3, (a.t - 1 / 7) * 1.5) * 1;
  G.globalAlpha = Math.max(0, sale);
  const y = PAN.H * 0.43, tam = Math.min(20, 300 / Math.max(8, a.txt.length)) * esc;
  texto2(a.txt, PAN.W / 2, y, tam, a.color, 'center', FUENTE_G, 400, 0.22);
  if (J.aviso2) texto2(J.aviso2, PAN.W / 2, y + 16, 7, '#f6e7b8', 'center', FUENTE, 700);
  G.globalAlpha = 1;
}

// el joystick flotante (aparece donde apoyas el dedo)
function pintaPalanca() {
  const E = ENTRADA; if (!E.palanca) return;
  G.globalAlpha = 0.28; disco(E.px, E.py, 22, 22, '#f6e7b8');
  G.globalAlpha = 0.6; aro(E.px, E.py, 22, 1.5, '#f6e7b8');
  G.globalAlpha = 0.9; disco(E.px + E.mx * 22, E.py + E.my * 22, 10, 10, '#120808'); disco(E.px + E.mx * 22, E.py + E.my * 22, 9, 9, '#e8742a');
  G.globalAlpha = 1;
}

;
// Fans of Goose · EL TUTORIAL DE LA OCA PARCA: la primera vez que pasa cada cosa (moverse, tirar el dado, caminar a la casilla, el
// derrumbe, las tiendas, el pozo, los guardianes…) la Parca te lo cuenta en un cartel tétrico arriba, con su retrato (los fotogramas
// del regateo, de Yoshi). No para la partida; se cierra solo o tocándolo, y cada lección sale una sola vez (SAVE.tuto).
// 5-11-2026, Daniel: un amigo no sabía cómo tirar el dado.
'use strict';

const enTienda = J => !!J.escena && (J.escena.tipo === 'posada' || J.escena.tipo === 'mercader');
const LECCIONES = [
  { id: 'mover', cuando: J => J.t > 0.6, txt: 'Arrastra el dedo para huir. Tus armas atacan solas… mientras sigas vivo.', dura: 5 },
  { id: 'dado', cuando: J => J.t > 4 && puedeTirar() && !enTienda(J), txt: 'Toca el dado de abajo, o toca dos veces la pantalla. Que el destino elija tu camino.', flecha: true, dura: 9 },
  { id: 'camino', cuando: J => J.fase === 'camino' && J.dado.rodando <= 0, txt: 'Camina hasta la casilla que te ha tocado. Las barreras se abren a tu paso.' },
  { id: 'pares', cuando: J => J.casilla >= 2 && J.fase === 'parado' && !J.escena, txt: 'Los pares bendicen; los impares, maldicen. Las plumas doradas llenan el aro del dado.' },
  { id: 'derrumbe', cuando: J => J.casilla >= 4 && J.fase === 'parado' && !J.escena, txt: '¿Oyes crujir? El tablero se hunde detrás de ti. Si el abismo te alcanza, eres mío.' },
  { id: 'tienda', cuando: J => enTienda(J), txt: 'Gasta tus monedas, si te atreves. Cuando acabes, pulsa IRSE.' },
  { id: 'encierro', cuando: J => !!J.escena && (J.escena.tipo === 'pozo' || J.escena.tipo === 'carcel') && J.escena.restan > 0, txt: 'Atrapado. Tumba a las ocas que caen del cielo y quedarás libre.' },
  { id: 'guardian', cuando: J => !!J.minijefe && !esParca(J.minijefe), txt: 'Un guardián cierra el paso. Mientras viva, el dado duerme.' },
  { id: 'parca', cuando: J => !!J.minijefe && esParca(J.minijefe), txt: 'Por fin nos vemos. Cuando alce la guadaña, salta con dos toques.' },
];

// cada fotograma de la partida: si no hay cartel, saca la primera lección pendiente que toque
function avanzaTutorial(dt) {
  const J = JUEGO; if (!SAVE.tuto) SAVE.tuto = {};
  const T = J.tuto;
  if (T) { T.t += dt; if (T.t > T.dura) J.tuto = null; return; }
  if (J.trato || J.muerto > 0 || J.victoria) return;
  const L = LECCIONES.find(l => !SAVE.tuto[l.id] && l.cuando(J)); if (!L) return;
  SAVE.tuto[L.id] = 1; guarda();
  J.tuto = { id: L.id, txt: L.txt, flecha: !!L.flecha, t: 0, dura: L.dura || 7 };
  SONIDO.posada();
}
// la lección de tirar se cierra en cuanto tiras
function cierraTutoDado() { const T = JUEGO.tuto; if (T && T.id === 'dado') JUEGO.tuto = null; }

// el cartel: arriba, bajo la casilla, con la Parca a la izquierda
function pintaTutorial() {
  const J = JUEGO, T = J.tuto; if (!T || J.modo !== 'juego') return;
  const W = PAN.W, x = 8, y = 60, w = W - 16, h = 44, k = Math.min(1, T.t * 4, (T.dura - T.t) * 3);
  G.globalAlpha = k;
  caja(x, y, w, h, 8, 'rgba(10,4,16,.93)', '#c9a0ff', 1.6);
  const S = SPR['parca-rg1'];
  if (S) pinta((T.t * 1.5 | 0) % 2 ? 'parca-rg2' : 'parca-rg1', x + 20, y + h / 2, false, false, Math.min(1, 38 / S.h), k);
  G.globalAlpha = k;
  texto2(tr('LA OCA PARCA'), x + 40, y + 8, 6, '#c9a0ff', 'left', FUENTE, 800, 0.3);
  parrafo(tr(T.txt), x + 40, y + 18, w - 48, 6.5, '#efe3c8');
  G.globalAlpha = 1;
  BOTONES.push({ x, y, w, h, accion: () => { J.tuto = null; } });
  if (T.flecha && !enTienda(J)) pintaFlechaDado();
}
// una flecha de píxeles que baila sobre el botón del dado
function pintaFlechaDado() {
  const J = JUEGO, cx = 26, base = PAN.H - 60 - 54 + Math.round(Math.sin(J.t * 8) * 3);
  for (let i = 0; i < 7; i++) { G.fillStyle = '#120808'; G.fillRect(cx - 8 + i - 1, base + i - 1, (8 - i) * 2 + 2, 2); }
  for (let i = 0; i < 7; i++) { G.fillStyle = (J.t * 6 | 0) % 2 ? '#ffd34d' : '#fff2a8'; G.fillRect(cx - 7 + i, base + i, (7 - i) * 2, 1); }
  G.fillStyle = '#120808'; G.fillRect(cx - 3, base - 9, 6, 10);
  G.fillStyle = '#ffd34d'; G.fillRect(cx - 2, base - 8, 4, 8);
}

;
// Fans of Goose · Pantallas: la portada, las cartas al subir de nivel, el cofre, la pausa y el final. Todo dibujado en el canvas;
// los botones se apuntan en BOTONES (js/hud.js) cada fotograma. La tienda y las opciones están en js/tienda.js.
'use strict';

// los iconos de las cartas (dibujados, nada de emojis)
function icono(id, x, y, s) {
  const ic = SPR['ic-' + id];
  if (ic) { pinta('ic-' + id, x, y, false, false, Math.max(1, Math.round(s * 1.6 / Math.max(ic.w, ic.h)))); return; }   // el pixel art de Yoshi, ampliado a número entero
  const sp = { cuchilla: 'cuchilla', huevo: 'huevo', dado6: 'dado6', moneda: 'moneda', pollo: 'pollo', plumon: 'xp2' }[id];
  if (sp) { pinta(sp, x, y, false, false, s / 9); return; }
  G.lineWidth = 1.6; G.strokeStyle = '#120808'; G.lineJoin = 'round'; G.lineCap = 'round';
  if (id === 'latigo') { G.strokeStyle = '#c98a3d'; G.lineWidth = 2.2; G.beginPath(); G.moveTo(x - s * 0.5, y + s * 0.5); G.quadraticCurveTo(x - s * 0.1, y - s * 0.7, x + s * 0.55, y - s * 0.1); G.stroke(); G.fillStyle = '#5a3418'; G.fillRect(x - s * 0.6, y + s * 0.35, s * 0.22, s * 0.3); }
  else if (id === 'fuerza') { G.fillStyle = '#e0303a'; G.beginPath(); G.moveTo(x - s * 0.15, y - s * 0.55); G.lineTo(x + s * 0.15, y - s * 0.55); G.lineTo(x + s * 0.1, y + s * 0.2); G.lineTo(x - s * 0.1, y + s * 0.2); G.closePath(); G.fill(); G.stroke(); G.fillStyle = '#c98a3d'; G.fillRect(x - s * 0.35, y + s * 0.18, s * 0.7, s * 0.14); G.fillRect(x - s * 0.07, y + s * 0.3, s * 0.14, s * 0.3); }
  else if (id === 'prisa') { G.fillStyle = '#6bf2ff'; for (let i = 0; i < 3; i++) { G.beginPath(); G.moveTo(x - s * 0.5 + i * s * 0.3, y - s * 0.4); G.lineTo(x - s * 0.2 + i * s * 0.3, y); G.lineTo(x - s * 0.5 + i * s * 0.3, y + s * 0.4); G.lineWidth = 2.2; G.strokeStyle = '#6bf2ff'; G.stroke(); } }
  else if (id === 'area') { G.strokeStyle = '#7dff6b'; G.lineWidth = 1.6; for (let i = 1; i <= 3; i++) { G.beginPath(); G.arc(x, y, s * 0.18 * i, 0, 6.283); G.stroke(); } }
  else if (id === 'suerte') { G.fillStyle = '#3fbf4a'; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; G.beginPath(); G.arc(x + Math.cos(a) * s * 0.22, y + Math.sin(a) * s * 0.22, s * 0.2, 0, 6.283); G.fill(); G.stroke(); } }
  else if (id === 'iman') { G.lineWidth = s * 0.22; G.strokeStyle = '#e0303a'; G.beginPath(); G.arc(x, y - s * 0.05, s * 0.35, Math.PI, 0); G.stroke(); G.strokeStyle = '#f1e6c8'; G.beginPath(); G.moveTo(x - s * 0.35, y - s * 0.05); G.lineTo(x - s * 0.35, y + s * 0.35); G.moveTo(x + s * 0.35, y - s * 0.05); G.lineTo(x + s * 0.35, y + s * 0.35); G.stroke(); }
  else if (id === 'vida') { G.fillStyle = '#e0303a'; G.beginPath(); G.moveTo(x, y + s * 0.45); G.bezierCurveTo(x - s * 0.8, y - s * 0.05, x - s * 0.3, y - s * 0.6, x, y - s * 0.2); G.bezierCurveTo(x + s * 0.3, y - s * 0.6, x + s * 0.8, y - s * 0.05, x, y + s * 0.45); G.fill(); G.stroke(); }
  else if (id === 'cadencia') { G.fillStyle = '#ffb04d'; G.beginPath(); G.moveTo(x - s * 0.4, y - s * 0.25); G.lineTo(x + s * 0.5, y); G.lineTo(x - s * 0.4, y + s * 0.25); G.closePath(); G.fill(); G.stroke(); }
  G.lineCap = 'butt';
}

function oscurece(a = 0.72) { G.globalAlpha = a; G.fillStyle = '#07040a'; G.fillRect(0, 0, PAN.W, PAN.H); G.globalAlpha = 1; }

// --- portada ---
const PORTADA = { t: 0, plumas: [] };
function pintaPortada(dt) {
  const W = PAN.W, H = PAN.H, P = PORTADA; P.t += dt;
  if (IMG.portada) { const im = IMG.portada, s = Math.max(W / im.width, H / im.height); G.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2 - Math.sin(P.t * 0.3) * 4, im.width * s, im.height * s); }
  else { G.drawImage(FONDO, 0, 0, W, H); }
  for (let b = 0; b < 10; b++) { const t = b / 9; G.fillStyle = `rgba(7,4,10,${(t < 0.5 ? 0.15 + t * 0.4 : 0.35 + (t - 0.5) * 1.14).toFixed(2)})`; G.fillRect(0, Math.floor(b * H / 10), W, Math.ceil(H / 10) + 1); }   // degradado en bandas
  // plumas doradas que caen
  if (P.plumas.length < 18) P.plumas.push({ x: Math.random() * W, y: -10, v: 10 + Math.random() * 14, r: Math.random() * 6, s: 0.8 + Math.random() * 0.8 });
  for (const p of P.plumas) { p.y += p.v * dt; p.r += dt * 1.5; pintaGirado('xp1', p.x + Math.sin(p.r) * 6, p.y, Math.sin(p.r) * 0.8, p.s); }
  P.plumas = P.plumas.filter(p => p.y < H + 10);
  // título
  const y = H * 0.17 + Math.sin(P.t * 1.6) * 2;
  texto2('FANS OF', W / 2, y - 18, 11, '#f6e7b8', 'center', FUENTE, 800, 0.3);
  texto2('GOOSE', W / 2, y + 6, 42, '#ffd34d', 'center', FUENTE_G, 400, 0.14);
  texto2(tr('El Juego de la Oca... maldito'), W / 2, y + 30, 8, '#f1e6c8', 'center', FUENTE, 700, 0.35);
  // récords
  const yb = H - 170;
  if (SAVE.partidas) {
    texto2(SAVE.victorias ? tr('Has escapado {n} veces', { n: SAVE.victorias }) : tr('Tu mejor casilla: {n} de 63', { n: SAVE.mejorCasilla }), W / 2, yb - 20, 7, '#ffd34d', 'center', FUENTE, 800);
  }
  botonLosa(30, yb - 8, W - 60, 32, tr('JUGAR'), '#e8742a', () => { SONIDO.boton(); abreSelector(); }, 15, null, 1);   // casillas de madera del tablero (js/hud.js)
  const mitad = (W - 66) / 2, D = diarioHoy();
  botonLosa(30, yb + 30, mitad, 26, tr('TABLERO DEL DÍA'), '#c0402f', () => { SONIDO.boton(); JUEGO.modo = 'diario'; }, 7.5, D.intentos ? tr('Hoy: {p}', { p: D.mejor }) : tr('¡Nuevo!'), 26);
  botonLosa(36 + mitad, yb + 30, mitad, 26, tr('DESAFÍOS'), '#d98a1a', () => { SONIDO.boton(); DESAFIOS_SCROLL = 0; JUEGO.modo = 'desafios'; }, 8, tr('{a} de {b}', { a: DESAFIOS.filter(d => hecho(d.id)).length, b: DESAFIOS.length }), 42);
  botonLosa(30, yb + 62, mitad, 24, tr('CON AMIGOS'), '#1f9a8a', () => { SONIDO.boton(); abreAmigos(); }, 8, tr('De 2 a 4'));
  botonLosa(36 + mitad, yb + 62, mitad, 24, tr('CONTRARRELOJ'), '#8a3a1a', () => { SONIDO.boton(); CR.datos = null; JUEGO.modo = 'contrarreloj'; }, 8, crSave().mejor ? tr('Récord {t}', { t: reloj(crSave().mejor) }) : tr('¡Nuevo!'));   // js/contrarreloj.js
  botonLosa(W - 46, 10, 38, 34, '', '#d99a1a', () => { SONIDO.boton(); abrePase(); }, 7);   // el Camino de la Oca, arriba a la derecha (js/pase.js)
  icono('pase', W - 27, 23, 12); texto2(String(escalonPase()) + '/63', W - 27, 37, 6, '#3a1c06', 'center', FUENTE, 800, 0);
  botonLosa(30, yb + 92, W - 110, 24, tr('MEJORAS'), '#3f9a3a', () => { SONIDO.boton(); JUEGO.modo = 'tienda'; TIENDA_PERS = null; }, 9, tr('{n} monedas', { n: SAVE.monedas }), 31);
  botonLosa(W - 76, yb + 92, 46, 24, tr('OPCIONES'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'opciones'; JUEGO.opcionesDe = 'portada'; }, 6.5);
  texto2(tr('Microblizz no se hace responsable de las ocas'), W / 2, H - 12, 5.5, 'rgba(241,230,200,.55)', 'center', FUENTE, 700, 0);
}

// --- cartas al subir de nivel ---
function pintaCartas(dt) {
  const J = JUEGO, W = PAN.W, H = PAN.H; J.cartasT += dt;
  oscurece(0.7);
  const k = Math.min(1, J.cartasT * 4);
  texto2(tr('¡SUBES DE NIVEL!'), W / 2, 62 - (1 - k) * 20, 17 * (0.8 + k * 0.2), '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  texto2(tr('Elige una mejora'), W / 2, 80, 7.5, '#f1e6c8');
  const n = J.cartas.length, alto = n > 3 ? 54 : 62, gap = 8, y0 = 96;
  J.cartas.forEach((c, i) => {
    const ki = Math.max(0, Math.min(1, J.cartasT * 4 - i * 0.35)), e = 1 - (1 - ki) ** 3;
    const elegida = J.cartaElegida === i, otra = J.cartaElegida >= 0 && !elegida;
    const x = 12 + (1 - e) * (i % 2 ? 120 : -120), y = y0 + i * (alto + gap);
    if (otra) G.globalAlpha = 0.3;
    const brillo = c.clase === 'evo' ? (Math.sin(J.t * 6) * 0.5 + 0.5) : 0;
    if (c.clase === 'evo') { G.globalAlpha = 0.4 + brillo * 0.4; caja(x - 3, y - 3, W - 18, alto + 6, 10, '#ffd34d', null); G.globalAlpha = otra ? 0.3 : 1; }
    caja(x, y, W - 24, alto, 8, c.clase === 'evo' ? '#4a2a08' : '#2a1610', elegida ? '#ffd34d' : c.color, elegida ? 3 : 1.8);
    caja(x + 6, y + 6, alto - 12, alto - 12, 6, '#160b08', '#120808', 1);
    icono(c.icono, x + alto / 2, y + alto / 2, alto * 0.42);
    const tx = x + alto + 2;
    texto2(tr(c.nombre), tx, y + 13, 9.5, c.clase === 'evo' ? '#ffd34d' : '#fff4dc', 'left');
    const etq = c.clase === 'evo' ? tr('¡EVOLUCIÓN!') : c.nueva && c.clase !== 'monedas' && c.clase !== 'pollo' ? tr('¡NUEVA!') : c.nivel ? tr('NV {n}', { n: c.nivel }) : '';
    if (etq) texto2(etq, x + W - 30, y + 12, 6.5, c.clase === 'evo' ? '#ffd34d' : c.nueva ? '#7dff6b' : '#6bd4ff', 'right');
    parrafo(tr(c.desc), tx, y + 26, W - 24 - alto - 10, 7, '#e8dcc0');
    G.globalAlpha = 1;
    if (J.cartaElegida < 0 && ki >= 1) BOTONES.push({ x, y, w: W - 24, h: alto, accion: () => (J.desterrando ? destierra(i) : eligeCarta(i)) });
  });
  const yb = y0 + n * (alto + gap) + 4;
  botonesCartas(yb);   // volver a tirar, desterrar y saltar (js/maldicion.js)
}
// cuántas líneas ocupa un párrafo (para saber si cabe antes de pintarlo)
function lineasParrafo(t, ancho, tam) {
  let n = 1, linea = '';
  for (const p of t.split(' ')) { const prueba = linea ? linea + ' ' + p : p; if (anchoTexto(prueba, tam, FUENTE, 700) > ancho && linea) { n++; linea = p; } else linea = prueba; }
  return n;
}
function parrafo(t, x, y, ancho, tam, color) {
  const pal = t.split(' '), alto = Math.max(TAM_MIN, tam) * 1.15; let linea = '', yy = y;
  for (const p of pal) { const prueba = linea ? linea + ' ' + p : p; if (anchoTexto(prueba, tam, FUENTE, 700) > ancho && linea) { texto2(linea, x, yy, tam, color, 'left', FUENTE, 700, 0.3); linea = p; yy += alto; } else linea = prueba; }
  if (linea) texto2(linea, x, yy, tam, color, 'left', FUENTE, 700, 0.3);
  return yy + alto;   // dónde acaba
}

// --- cofre ---
function pintaCofre(dt) {
  const J = JUEGO, C = J.cofre, W = PAN.W, H = PAN.H; C.t += dt;
  oscurece(0.78);
  const abre = 0.9, cx = W / 2, cy = 120;
  if (C.t < abre) {
    const s = Math.sin(C.t * 60) * C.t * 3;
    pinta('luz', cx, cy, false, false, 1 + C.t);
    pinta('cofre', cx + s, cy, false, false, 3.2 + C.t);
    texto2(tr('¡COFRE!'), W / 2, 60, 18, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  } else {
    if (!C.abierto) { C.abierto = true; destella('#ffd34d', 0.7); SONIDO.premio(0); }
    // rayos de luz
    G.globalAlpha = 0.14; for (let i = 0; i < 12; i++) { const a = C.t * 0.6 + i * 0.5236; for (let q = 0; q < 4; q++) lineaPixel(cx, cy, cx + Math.cos(a + (q - 1.5) * 0.02) * 160, cy + Math.sin(a + (q - 1.5) * 0.02) * 160, 1 + q * 0.5, '#ffd34d'); }   // los rayos, en píxeles
    G.globalAlpha = 1;
    pinta('cofre', cx, cy, false, false, 3.6);
    texto2(C.n === 5 ? tr('¡CINCO MEJORAS!') : C.n === 3 ? tr('¡TRES MEJORAS!') : tr('¡UNA MEJORA!'), W / 2, 60, C.n === 5 ? 18 : 15, C.n === 5 ? '#ff6b4d' : '#ffd34d', 'center', FUENTE_G, 400, 0.2);
    const vistos = Math.min(C.premios.length, Math.floor((C.t - abre) / 0.28) + 1);
    if (vistos > (C.sonados || 0)) { C.sonados = vistos; SONIDO.premio(vistos); }
    for (let i = 0; i < vistos; i++) {
      const c = C.premios[i], y = 170 + i * 30;
      caja(20, y, W - 40, 26, 6, c.clase === 'evo' ? '#4a2a08' : '#2a1610', c.color, 1.5);
      icono(c.icono, 34, y + 13, 11);
      texto2(tr(c.nombre), 48, y + 9, 8, c.clase === 'evo' ? '#ffd34d' : '#fff4dc', 'left');
      texto2(c.clase === 'evo' ? tr('¡EVOLUCIÓN!') : c.nivel ? tr('NV {n}', { n: c.nivel }) : '', 48, y + 19, 6, '#6bd4ff', 'left', FUENTE, 700);
    }
    const ym = 172 + C.premios.length * 30;
    if (vistos >= C.premios.length) {
      pinta('moneda', W / 2 - 22, ym + 6, false, false, 1.4); texto2('+' + C.monedas, W / 2 - 12, ym + 6.5, 11, '#ffcf33', 'left');
      if (C.t > 1.4 + C.premios.length * 0.28) { boton(W / 2 - 55, ym + 22, 110, 26, tr('¡A POR ELLAS!'), '#e8742a', () => cierraCofre(), 10); }
    }
  }
}

// --- pausa ---
function pausa() { const J = JUEGO; if (J.modo !== 'juego') return; J.modo = 'pausa'; SONIDO.boton(); }
function pintaPausa() {
  const J = JUEGO, W = PAN.W, H = PAN.H;
  oscurece(0.78);
  texto2(tr('PAUSA'), W / 2, 60, 22, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  // lo que llevas
  let x = 22, y = 92;
  texto2(tr('Tu equipo'), W / 2, 82, 7, '#c9b98a');
  for (const id in J.armas) { if (!ARMAS[id]) continue; const a = J.armas[id]; caja(x - 10, y - 10, 20, 20, 5, a.evo ? '#4a2a08' : '#2a1610', a.evo ? '#ffd34d' : ARMAS[id].color, 1.2); icono(ARMAS[id].icono, x, y, 9); texto2(a.evo ? 'EVO' : String(a.nivel), x + 8, y + 8, 6, '#ffd34d'); x += 26; }
  x = 22; y += 26;
  for (const id in J.pasivas) { caja(x - 10, y - 10, 20, 20, 5, '#2a1610', '#7fd1ff', 1.2); icono(PASIVAS[id].icono, x, y, 9); texto2(String(J.pasivas[id]), x + 8, y + 8, 6, '#6bd4ff'); x += 26; }
  const yb = 160;
  boton(30, yb, W - 60, 32, tr('SEGUIR'), '#e8742a', () => { SONIDO.boton(); J.modo = 'juego'; J.invul = Math.max(J.invul, 0.5); }, 13);
  boton(30, yb + 42, W - 60, 24, tr('OPCIONES'), '#2f74c0', () => { SONIDO.boton(); J.modo = 'opciones'; J.opcionesDe = 'pausa'; }, 9);
  boton(30, yb + 74, W - 60, 24, tr('SALIR AL MENÚ'), '#c0402f', () => {
    SONIDO.boton();
    confirmBox(tr('¿Salir al menú?'), tr('Perderás esta partida (las monedas recogidas no se guardan).'), tr('SALIR'), () => { if (typeof RENDIMIENTO !== 'undefined') try { RENDIMIENTO.parar(); } catch (e) { /* nada */ } if (J.carrera) saleSala(); J.modo = 'portada'; });
  }, 9);
}

// --- final ---
function pintaFin(dt) {
  const J = JUEGO, F = J.fin, W = PAN.W, H = PAN.H; F.t += dt;
  oscurece(Math.min(0.85, F.t * 2));
  const k = Math.min(1, F.t * 3);
  if (J.carrera && J.carrera.clasificacion) {
    const p = J.carrera.puesto;
    texto2(p === 1 ? tr('¡GANAS LA CARRERA!') : tr('LLEGAS {n}º', { n: p }), W / 2, 58, 18 * (0.6 + k * 0.4), p === 1 ? '#ffd34d' : '#f6e7b8', 'center', FUENTE_G, 400, 0.2);
    texto2(tr('La Carrera de la Oca'), W / 2, 78, 7, '#f1e6c8');
    pintaClasificacion(92, F.t);
    finBotones(F, W, H, 92 + J.carrera.clasificacion.length * 24 + 6);
    return;
  }
  if (esCoop()) texto2(F.gana ? tr('¡HABÉIS ESCAPADO!') : tr('OS COMIÓ LA OCA'), W / 2, 58, 18 * (0.6 + k * 0.4), F.gana ? '#ffd34d' : '#ff4d4d', 'center', FUENTE_G, 400, 0.2);
  else if (F.gana) texto2(tr('¡HAS ESCAPADO!'), W / 2, 58, 20 * (0.6 + k * 0.4), '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  else texto2(tr('TE COMIÓ LA OCA'), W / 2, 58, 20 * (0.6 + k * 0.4), '#ff4d4d', 'center', FUENTE_G, 400, 0.2);
  texto2(F.gana ? tr('La Oca Madre ha caído. El jardín es tuyo.') : tr('El tablero siempre gana... esta vez.'), W / 2, 78, 7, '#f1e6c8');
  const filas = [
    [tr('Casilla'), J.mejorCasilla + ' / ' + CFG.jardin],
    [tr('Tiempo'), Math.floor(J.t / 60) + ':' + String(Math.floor(J.t) % 60).padStart(2, '0')],
    [tr('Ocas desplumadas'), String(J.bajas)],
    [tr('Nivel'), String(J.nivel)],
    [tr('Mejor combo'), 'x' + J.mejorCombo],
  ];
  const logros = lineasFin(F), paso = logros.length ? 13 : 17, y0 = logros.length ? 92 : 100;
  filas.forEach(([a, b], i) => {
    const y = y0 + i * paso, ki = Math.max(0, Math.min(1, F.t * 4 - 1 - i * 0.4)); if (!ki) return;
    G.globalAlpha = ki; texto2(a, 30, y, 8, '#c9b98a', 'left', FUENTE, 700); texto2(b, W - 30, y, 9, '#fff4dc', 'right'); G.globalAlpha = 1;
  });
  finBotones(F, W, H, y0 + filas.length * paso + 6, logros);
}
// lo nuevo de esta partida: la noche que se abre, los desafíos cumplidos y el Tablero del día
function lineasFin(F) {
  const l = [];
  if (F.diario) l.push([F.diario.record ? tr('Tablero del día: {p} puntos ¡tu mejor de hoy!', { p: F.diario.pts }) : tr('Tablero del día: {p} puntos', { p: F.diario.pts }), '#ffd34d']);
  if (F.cr && F.cr.gana) { l.push([tr('Contrarreloj: {t}', { t: reloj(F.cr.seg) }) + (F.cr.record ? ' · ' + tr('¡tu mejor tiempo!') : ''), '#ffd34d']); l.push([F.cr.medalla ? tr('Medalla de {m}: +{n} monedas', { m: tr(F.cr.medalla.nombre), n: F.cr.medalla.monedas }) : tr('Sin medalla esta vez'), F.cr.medalla ? F.cr.medalla.color : '#c9b98a']); }
  if (F.pase) l.push([textoPaseFin(F.pase), '#ffe27a']);   // el Camino de la Oca (js/pase.js)
  if (F.noche) l.push([tr('¡NOCHE {n} ABIERTA!', { n: F.noche }), '#ff8a6b']);
  for (const d of F.desafios || []) { l.push([tr('Desafío: {t}', { t: tr(d.txt) }), '#7dff6b']); l.push([textoPremio(d), '#ffd34d']); }
  return l;
}
function finBotones(F, W, H, ym, logros = []) {
  if (F.t > 2.4) {
    caja(30, ym, W - 60, 28, 8, '#2a1610', '#ffcf33', 1.5);
    pinta('moneda', W / 2 - 26, ym + 14, false, false, 1.6); texto2('+' + F.monedas, W / 2 - 14, ym + 14.5, 13, '#ffcf33', 'left');
    let y = ym + 38;
    if (F.record) { texto2(tr('¡NUEVO RÉCORD!'), W / 2, y, 8, '#7dff6b'); y += 11; }
    const conDoblar = hayAnuncios() && !F.doblado && F.monedas > 0, caben = Math.max(0, Math.floor((H - (conDoblar ? 156 : 122) - y) / 9));   // hueco para «doblar» (js/monetiza.js)
    logros.slice(0, caben).forEach(([t, c], i) => { if (F.t > 2.6 + i * 0.2) texto2(t, W / 2, y + i * 9, 7, c, 'center', FUENTE, 800, 0.3); });
    if (logros.length > caben && caben) texto2(tr('…y {n} más en Desafíos', { n: logros.length - caben }), W / 2, y + caben * 9, 7, '#c9b98a');
  }
  botonDoblar(F, W, H - 148);   // doblar el botín viendo un anuncio (js/monetiza.js)
  if (F.t > 2.8) {
    boton(30, H - 110, W - 60, 32, JUEGO.carrera ? tr('CON AMIGOS') : tr('OTRA VEZ'), '#e8742a', () => { SONIDO.boton(); if (JUEGO.carrera) { JUEGO.carrera = null; abreAmigos(); } else if (F.diario) empiezaDiario(); else nuevaPartida(); }, 13);
    boton(30, H - 70, W - 60, 24, tr('MEJORAS'), '#3f9a3a', () => { SONIDO.boton(); JUEGO.modo = 'tienda'; TIENDA_PERS = null; }, 9, tr('{n} monedas', { n: SAVE.monedas }));
    boton(30, H - 40, W - 60, 22, tr('MENÚ'), '#2f74c0', () => { SONIDO.boton(); JUEGO.carrera = null; JUEGO.modo = 'portada'; }, 9);
  }
}

;
// Fans of Goose · La tienda de mejoras permanentes (se pagan con las monedas de las partidas y duran para siempre) y las Opciones
// (música, efectos, vibración y la cuenta de core). Las cifras de la tienda están en CFG.tienda (js/ajustes.js).
// Las mejoras de combate (propia: true) son de cada personaje: arriba de la lista se elige a quién se le compran (TIENDA_PERS) y
// sus filas llevan el color de su capa; las demás («Para todos») valen para cualquiera (31-10-2026, Daniel).
'use strict';

const TIENDA_TXT = {
  vida:    { nombre: 'Corazón de hierro', desc: '+12 de vida al empezar', icono: 'vida' },
  fuerza:  { nombre: 'Pico afilado', desc: '+6 % de daño', icono: 'fuerza' },
  prisa:   { nombre: 'Botas de pato', desc: '+4 % de velocidad', icono: 'prisa' },
  iman:    { nombre: 'Bolsillos grandes', desc: '+15 % de alcance del imán', icono: 'iman' },
  codicia: { nombre: 'Codicia de Microblizz', desc: '+15 % de monedas', icono: 'moneda' },
  retiro:  { nombre: 'Dado trucado', desc: '+1 «Volver a tirar» por partida', icono: 'dado6' },
  fenix:   { nombre: 'Pluma de fénix', desc: 'Una vez por partida, vuelves con media vida', icono: 'fenix' },
  arsenal: { nombre: 'Arsenal', desc: 'Empiezas con un arma más al azar', icono: 'arsenal' },
  suerte:  { nombre: 'Dado de la suerte', desc: 'El primer dado sale bendito', icono: 'suerte' },
  regateo: { nombre: 'Regateo', desc: 'Posada y Mercader un 15 % más baratos', icono: 'regateo' },
  coraza:  { nombre: 'Coraza de hojalata', desc: '-5 % de daño recibido', icono: 'coraza' },
  regen:   { nombre: 'Caldo de la abuela', desc: 'Te curas un poco cada segundo', icono: 'regen' },
  critico: { nombre: 'Ojo de halcón', desc: '+3 % de golpe crítico', icono: 'critico' },
  sabio:   { nombre: 'Libro de la Oca', desc: '+6 % de experiencia', icono: 'sabio' },
  botin:   { nombre: 'Botín pirata', desc: '+20 % de monedas en los cofres', icono: 'botin' },
  redado:  { nombre: 'Segunda tirada', desc: 'Una vez por partida, tira otra vez el dado si no te gusta', icono: 'redado' },
  maldicion: { nombre: 'Maldición', desc: 'Ocas más duras y rápidas: +15 % de monedas por nivel', icono: 'maldicion' },
  horda:   { nombre: 'Horda', desc: 'Más ocas y más seguido: +10 % de monedas por nivel', icono: 'horda' },
  destierro: { nombre: 'Destierro', desc: 'Quita para siempre una carta que no quieres (por partida)', icono: 'destierro' },
  saltar:  { nombre: 'Saltar', desc: 'Sáltate una subida de nivel y gana 15 monedas (por partida)', icono: 'saltar' },
  auto:    { nombre: 'Elección automática', desc: 'Al subir de nivel se elige sola la mejor carta, sin parar', icono: 'auto' },
  // las tres nuevas (31-10-2026, js/armas4.js)
  paciencia: { nombre: 'Paciencia', desc: 'Espera con el dado listo: plumas doradas y monedas', icono: 'paciencia' },
  seguro: { nombre: 'Seguro de vida', desc: 'Al perder, recuperas un 20 % de lo gastado', icono: 'seguro' },
  talisman: { nombre: 'Talismán de la Noche', desc: 'En cada partida anula una regla de la noche al azar', icono: 'talisman' },
};
// lo que cuesta algo de la Posada o del Mercader (con el Regateo)
const precio = o => Math.max(1, Math.round(o.coste * (1 - 0.15 * nivelMejora('regateo'))));
let TIENDA_PAG = 0, TIENDA_TAB = 'mejoras', TIENDA_PERS = null;   // la pestaña: 'mejoras' o 'aspecto' (js/aspecto.js); el personaje al que se compra
const tiendaPers = () => { if (!TIENDA_PERS || !personajeAbierto(TIENDA_PERS)) TIENDA_PERS = personaje().id; return TIENDA_PERS; };
const costeMejora = m => Math.round(m.base * 1.5 * Math.pow(nivelMejora(m.id, tiendaPers()) + 1, 1.7));   // cada nivel cuesta bastante más (31-10-2026, Daniel)

function pintaTienda() {
  const W = PAN.W, H = PAN.H;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.4);
  texto2(tr('MEJORAS'), W / 2, 30, 20, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  pinta('moneda', W / 2 - 40, 50, false, false, 1.3); texto2(String(SAVE.monedas), W / 2 - 31, 50.5, 10, '#ffcf33', 'left');
  // las dos pestañas
  pintaHuevos(W / 2 + 26, 50.5, huevos(), 10);   // los huevos de oro (js/monetiza.js)
  const pw = (W - 28) / 3, pest = (i, id, txt, oro) => boton(8 + i * (pw + 6), 60, pw, 20, txt, TIENDA_TAB === id ? '#e8742a' : oro ? '#b8801a' : '#5a3418', () => { SONIDO.boton(); TIENDA_TAB = id; TIENDA_PAG = 0; }, 8);
  pest(0, 'mejoras', tr('MEJORAS')); pest(1, 'aspecto', tr('ASPECTO')); pest(2, 'tesoro', tr('TESORO'), true);
  if (TIENDA_TAB === 'tesoro') { pintaTesoro(); botonVolverTienda(); return; }   // lo que se paga con euros (js/monetiza.js)
  if (TIENDA_TAB === 'aspecto') { pintaAspecto(); botonVolverTienda(); return; }
  // arriba, a quién se le compran las propias: < Nombre > (solo los personajes abiertos)
  const pid = tiendaPers(), P = PERSONAJES.find(x => x.id === pid), abiertos = PERSONAJES.filter(x => personajeAbierto(x.id));
  const cambiaPers = d => { SONIDO.boton(); const i = abiertos.findIndex(x => x.id === pid); TIENDA_PERS = abiertos[(i + d + abiertos.length) % abiertos.length].id; };
  caja(8, 84, W - 16, 26, 6, '#24120c', P.color, 1.4);
  boton(11, 88, 18, 18, '<', '#e8742a', () => cambiaPers(-1), 9); boton(W - 29, 88, 18, 18, '>', '#e8742a', () => cambiaPers(1), 9);
  pintaHeroeQuieto(44, 96, P.capa, 0.8);
  texto2(tr(P.nombre), W / 2 + 6, 93, 7.5, P.color); texto2(tr('Mejoras propias: {a}/{b}', { a: propiasDe(pid), b: propiasMax() }), W / 2 + 6, 102.5, 5.5, '#c9b98a');
  // de 5 en 5 por páginas (las filas no se pisan en ningún móvil): primero las propias, luego las de todos
  const lista = CFG.tienda.filter(m => m.propia).concat(CFG.tienda.filter(m => !m.propia));
  const alto = 40, gap = 5, caben = Math.max(3, Math.min(lista.length, Math.floor((H - 114 - 74) / (alto + gap)))), pags = Math.ceil(lista.length / caben);
  TIENDA_PAG = Math.min(TIENDA_PAG, pags - 1);
  lista.slice(TIENDA_PAG * caben, TIENDA_PAG * caben + caben).forEach((m, i) => {
    const T = TIENDA_TXT[m.id], n = nivelMejora(m.id, pid), y = 114 + i * (alto + gap), max = n >= m.max, coste = costeMejora(m), puede = !max && SAVE.monedas >= coste;
    caja(8, y, W - 16, alto, 7, '#2a1610', max ? '#ffd34d' : m.propia ? P.color : '#6e4426', 1.4);
    if (!m.propia) texto2(tr('Para todos'), W - 16, y + 5, 4.5, '#8a7a5a', 'right');
    icono(T.icono, 24, y + alto / 2 - 2, 13);
    texto2(tr(T.nombre), 40, y + 9, 8, '#fff4dc', 'left');
    parrafo(tr(T.desc), 40, y + 19, W - 112, 7, '#c9b98a');
    for (let p = 0; p < m.max; p++) caja(12 + p * (m.max > 5 ? 3.4 : 6), y + alto - 7, m.max > 5 ? 2.6 : 4.5, 3, 1, p < n ? '#ffd34d' : '#3a2016', '#120808', 0.8);
    const ajustable = (m.id === 'maldicion' || m.id === 'horda') && n > 0, yb = ajustable ? y + 3 : y + alto / 2 - 11, hb = ajustable ? 17 : 22;
    if (max) texto2(tr('MÁX'), W - 39, ajustable ? y + 11 : y + alto / 2, 9, '#ffd34d');
    else boton(W - 64, yb, 50, hb, String(coste), puede ? '#3f9a3a' : '#7a3a22', () => compraMejora(m), 9);
    if (ajustable) { const a = nivelActivo(m.id); boton(W - 64, y + 22, 50, 15, a ? tr('PUESTA {n}', { n: a }) : tr('APAGADA'), a ? '#c0402f' : '#5a3418', () => cambiaActivo(m.id), 6.5); }   // js/maldicion.js
  });
  if (pags > 1) {
    boton(8, H - 70, (W - 22) / 2, 22, '<', TIENDA_PAG > 0 ? '#e8742a' : '#7a3a22', () => { TIENDA_PAG = Math.max(0, TIENDA_PAG - 1); }, 10);
    boton(14 + (W - 22) / 2, H - 70, (W - 22) / 2, 22, '>', TIENDA_PAG < pags - 1 ? '#e8742a' : '#7a3a22', () => { TIENDA_PAG = Math.min(pags - 1, TIENDA_PAG + 1); }, 10);
    texto2(tr('Página {a} de {b}', { a: TIENDA_PAG + 1, b: pags }), W / 2, H - 76, 7, '#c9b98a');
  }
  botonVolverTienda();
}
function botonVolverTienda() {
  const W = PAN.W, H = PAN.H;
  boton(30, H - 40, W - 60, 26, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = JUEGO.fin ? 'fin' : 'portada'; if (JUEGO.fin) JUEGO.fin.t = 9; }, 10);
}
// cuántos niveles propios lleva un personaje y cuántos hay en total (para la ficha del selector y la tienda)
const propiasMax = () => CFG.tienda.filter(m => m.propia).reduce((a, m) => a + m.max, 0);
const propiasDe = pid => CFG.tienda.filter(m => m.propia).reduce((a, m) => a + nivelMejora(m.id, pid), 0);
function compraMejora(m) {
  const pid = tiendaPers(), coste = costeMejora(m);
  if (nivelMejora(m.id, pid) >= m.max) return;
  if (SAVE.monedas < coste) { toast(tr('Te faltan monedas: juega otra partida')); SONIDO.dadoMalo(); return; }
  SAVE.monedas -= coste; ponMejora(m.id, nivelMejora(m.id, pid) + 1, pid); guarda();
  SONIDO.elige(false); destella('#ffd34d', 0.25);
}

function pintaOpciones() {
  const J = JUEGO, W = PAN.W, H = PAN.H;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.4);
  texto2(tr('OPCIONES'), W / 2, 34, 20, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  const fila = (y, nombre, activo, cambia) => {
    caja(20, y, W - 40, 28, 7, '#2a1610', '#6e4426', 1.4);
    texto2(nombre, 32, y + 14, 9, '#fff4dc', 'left');
    boton(W - 72, y + 4, 44, 20, activo ? tr('SÍ') : tr('NO'), activo ? '#3f9a3a' : '#c0402f', () => { cambia(); guarda(); SONIDO.boton(); applyVolume(); }, 8);
  };
  fila(64, tr('Música'), SAVE.musica, () => { SAVE.musica = SAVE.musica ? 0 : 1; });
  fila(98, tr('Efectos'), SAVE.efectos, () => { SAVE.efectos = SAVE.efectos ? 0 : 1; });
  fila(132, tr('Vibración'), SAVE.vibrar, () => { SAVE.vibrar = SAVE.vibrar ? 0 : 1; });
  const dy = nivelMejora('auto') ? 34 : 0;
  if (dy) fila(166, tr('Elección automática'), SAVE.autoElegir !== 0, () => { SAVE.autoElegir = SAVE.autoElegir === 0 ? 1 : 0; });   // js/maldicion.js
  boton(20, 172 + dy, W - 40, 26, tr('CUENTA'), '#2f74c0', () => { SONIDO.boton(); if (window.filaCuenta) abreCuenta(); else toast(tr('La cuenta llegará pronto')); }, 9, tr('Guarda tu progreso en la nube'));
  const ayuda = tr('Como en el Juego de la Oca: tira el dado (dos toques o su botón) y se abren las barreras hasta esa casilla; ve tú andando a tu ritmo, tus armas atacan solas. Cada barrera se cierra a tu espalda y, cuanto más tardes en tirar, más ocas te rodean. Pares, bendición; impares, maldición. Cuidado con el Puente, el Pozo, la Cárcel y la Muerte; descansa en la Posada. Llega a la casilla 63 y vence a la Oca Madre.');
  if (228 + dy + lineasParrafo(ayuda, W - 44, 7) * Math.max(TAM_MIN, 7) * 1.15 < H - 46) { texto2(tr('Cómo se juega'), W / 2, 214 + dy, 8, '#ffd34d'); parrafo(ayuda, 22, 228 + dy, W - 44, 7, '#e8dcc0'); }
  else boton(20, 208 + dy, W - 40, 22, tr('CÓMO SE JUEGA'), '#d98a1a', () => { SONIDO.boton(); confirmBox(tr('Cómo se juega'), '<p>' + ayuda + '</p>', null); }, 9);   // en móviles bajos no cabe: en su ventana
  boton(30, H - 40, W - 60, 26, tr('VOLVER'), '#e8742a', () => { SONIDO.boton(); J.modo = J.opcionesDe || 'portada'; }, 10);
}
// la cuenta de core se abre en su ventana (la fila de Opciones comunes, dentro de un cuadro)
function abreCuenta() {
  try {
    const html = '<div id="goose-cuenta"></div>';
    confirmBox(tr('CUENTA'), html, null, null, tr('CERRAR'));
    const c = document.getElementById('goose-cuenta'); c.appendChild(window.filaCuenta);
  } catch (e) { toast(tr('La cuenta llegará pronto')); }
}

;
// Fans of Goose · LO DE VAMPIRE SURVIVORS en la tienda: la MALDICIÓN (ocas más duras, que pegan más y van más rápido) y la HORDA (más
// ocas y más seguido), cada una con 5 niveles que se compran y luego se ponen al nivel que quieras (0 = apagada; SAVE.activo) a cambio
// de más monedas y experiencia; la ELECCIÓN AUTOMÁTICA (al subir de nivel se elige sola la mejor carta, sin parar; interruptor en
// Opciones); y DESTERRAR y SALTAR en la pantalla de cartas (cargas por partida). En el Tablero del día, Con amigos y el Contrarreloj
// no cuentan la Maldición ni la Horda: allí todos juegan igual.
'use strict';

const RIESGO = {
  maldicion: { vida: 0.15, dano: 0.10, vel: 0.04, monedas: 0.15, xp: 0.08 },   // por nivel
  horda:     { oleada: 0.15, elites: 0.12, monedas: 0.10, xp: 0.04 },
};
// el nivel puesto (lo comprado, salvo que lo hayas bajado)
const nivelActivo = id => Math.min(nivelMejora(id), (SAVE.activo && id in SAVE.activo) ? SAVE.activo[id] : nivelMejora(id));
const riesgoCuenta = () => { const J = JUEGO; return !J.diario && !esCoop() && !J.carrera && !J.contrarreloj; };
function cambiaActivo(id) {
  if (!SAVE.activo) SAVE.activo = {};
  const max = nivelMejora(id); SAVE.activo[id] = (nivelActivo(id) + 1) % (max + 1); guarda(); SONIDO.elige(false);
}

// se suma a lo de la noche (lo llama nuevaPartida después de modNoche)
function aplicaRiesgo(M) {
  if (!riesgoCuenta()) return M;
  const m = nivelActivo('maldicion'), h = nivelActivo('horda'), R = RIESGO.maldicion, O = RIESGO.horda;
  M.vida *= 1 + m * R.vida; M.dano *= 1 + m * R.dano; M.vel *= 1 + m * R.vel;
  M.oleada *= 1 + h * O.oleada; M.elites *= 1 + h * O.elites;
  M.monedas += m * R.monedas + h * O.monedas;   // se SUMA a la noche: los extras de monedas nunca se multiplican entre sí (31-10-2026, Daniel)
  M.xpRiesgo = 1 + m * R.xp + h * O.xp;
  return M;
}

// --- la elección automática ---
const autoActiva = () => nivelMejora('auto') > 0 && SAVE.autoElegir !== 0 && !JUEGO.carrera;
// la mejor carta: la evolución; si no, subir el arma que más llevas; si no, un arma nueva; si no, la pasiva que más llevas
function mejorCarta(cartas) {
  const J = JUEGO, puntos = c => {
    if (c.clase === 'evo') return 1000;
    if (c.clase === 'arma') return J.armas[c.id] ? 500 + J.armas[c.id].nivel * 10 : 300;
    if (c.clase === 'pasiva') return J.pasivas[c.id] ? 200 + J.pasivas[c.id] * 10 : 150;
    return c.clase === 'pollo' && J.vida < J.st.vidaMax * 0.5 ? 400 : 10;
  };
  return cartas.reduce((a, b) => (puntos(b) > puntos(a) ? b : a), cartas[0]);
}
function eligeSola() {
  const J = JUEGO, c = mejorCarta(reparteCartas());
  J.pendientes--; aplicaCarta(c); SONIDO.elige(c.clase === 'evo');
  anillo(J.yo.x, J.yo.y, 50, '#ffd34d', 0.4, 3);
  texto(J.yo.x, J.yo.y - 18, tr(c.nombre), c.clase === 'evo' ? '#ffd34d' : '#fff4dc', 8, 1.3, -14);
}

// --- desterrar y saltar (en la pantalla de cartas) ---
function empiezaCargas() {
  const J = JUEGO; J.destierros = nivelMejora('destierro'); J.saltos = nivelMejora('saltar'); J.desterradas = new Set(); J.desterrando = false;
}
const desterrada = id => JUEGO.desterradas && JUEGO.desterradas.has(id);
function destierra(i) {
  const J = JUEGO, c = J.cartas[i]; if (!c || J.destierros <= 0 || c.clase === 'evo') return;
  J.destierros--; J.desterradas.add(c.id); J.desterrando = false;
  const otra = shuffle(cartasPosibles()).find(n => !J.cartas.some(x => x.id === n.id));
  J.cartas[i] = otra || { clase: 'monedas', id: 'monedas', nombre: 'Bolsa de monedas', desc: '+25 monedas.', icono: 'moneda', color: '#ffcf33' };
  SONIDO.dadoMalo(); tiembla(2);
}
function saltaCartas() {
  const J = JUEGO; if (J.saltos <= 0 || J.cartaElegida >= 0) return;
  J.saltos--; J.monedasPartida += 15; J.cartaElegida = 99; J.desterrando = false;
  SONIDO.boton(); texto(J.yo.x, J.yo.y - 14, tr('+{n} monedas', { n: 15 }), '#ffcf33', 7, 1);
  setTimeout(() => { if (J.modo === 'cartas') { J.modo = 'juego'; J.invul = Math.max(J.invul, 0.6); } }, 200);
}
// los botones de debajo de las cartas: volver a tirar, desterrar y saltar (los que tengas)
function botonesCartas(yb) {
  const J = JUEGO, W = PAN.W; if (J.cartaElegida >= 0) return;
  const bs = [];
  if (J.tiradas > 0) bs.push([tr('VOLVER A TIRAR'), '#c0402f', () => vuelveATirar(), J.tiradas]);
  if (J.destierros > 0) bs.push([J.desterrando ? tr('ELIGE CUÁL') : tr('DESTERRAR'), J.desterrando ? '#ffb04d' : '#6a2a4a', () => { J.desterrando = !J.desterrando; SONIDO.boton(); }, J.destierros]);
  if (J.saltos > 0) bs.push([tr('SALTAR'), '#2f74c0', () => saltaCartas(), J.saltos]);
  if (!bs.length) return;
  const gap = 4, w = Math.min(120, (W - 24 - gap * (bs.length - 1)) / bs.length), x0 = W / 2 - (w * bs.length + gap * (bs.length - 1)) / 2;
  bs.forEach(([txt, col, acc, n], i) => boton(x0 + i * (w + gap), yb, w, 26, txt, col, acc, bs.length > 2 ? 7 : 8.5, tr('quedan {n}', { n })));
  if (J.desterrando) texto2(tr('Toca la carta que no quieres volver a ver'), W / 2, yb + 36, 7, '#ffb04d');
}

;
// Fans of Goose · CONTRARRELOJ (31-10-2026, Daniel): llega a la 63 y vence a la Oca Madre lo antes posible. Se juega en la Noche 1 y sin
// Maldición ni Horda, para que todos corran igual. Al ganar: medalla de oro, plata o bronce según el tiempo (CR.medallas), monedas por la
// medalla y tu tiempo sube al RANKING MUNDIAL (servidor/105-goose-contrarreloj.sql: goose_tiempo y goose_ranking, con la cuenta de core,
// también la de invitado). Tu mejor marca se guarda en SAVE.cr.
'use strict';

const CR = {
  medallas: [   // segundos como mucho para cada medalla y las monedas que da
    { id: 'oro', nombre: 'ORO', max: 8 * 60, monedas: 200, color: '#ffd34d' },
    { id: 'plata', nombre: 'PLATA', max: 10 * 60, monedas: 120, color: '#dfe6ee' },
    { id: 'bronce', nombre: 'BRONCE', max: 13 * 60, monedas: 60, color: '#d98a4a' },
  ],
  datos: null, cargando: false, error: false,
};
const reloj = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');
const medallaDe = s => CR.medallas.find(m => s <= m.max) || null;
const hayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
const crSave = () => { if (!SAVE.cr) SAVE.cr = { mejor: 0, subido: 0, partidas: 0 }; return SAVE.cr; };

function empiezaContrarreloj() { abreSelector(() => { JUEGO.crPedido = true; nuevaPartida(); }); }

// al acabar la partida (lo llama terminaPartida antes de contar las monedas)
function finContrarreloj(gana) {
  const J = JUEGO, S = crSave(); S.partidas++;
  if (!gana) return { gana: false };
  const seg = Math.floor(J.t), M = medallaDe(seg), record = !S.mejor || seg < S.mejor;
  if (M) J.monedasPartida += M.monedas;
  if (record) S.mejor = seg;
  subeTiempo();
  return { gana: true, seg, medalla: M, record };
}
function subeTiempo() {
  const S = crSave(); if (!hayRanking() || !S.mejor || S.subido === S.mejor) return;
  CUENTA.rpc('goose_tiempo', { p_segundos: S.mejor })
    .then(() => { S.subido = S.mejor; guarda(); CR.datos = null; })
    .catch(e => { if (/tiempo_imposible/.test(String(e && (e.message || e)))) { S.subido = S.mejor; guarda(); } });
}
addEventListener('online', () => setTimeout(subeTiempo, 1500));
function cargaRanking() {
  if (CR.cargando || !hayRanking()) return;
  CR.cargando = true; CR.error = false;
  CUENTA.rpc('goose_ranking', {})
    .then(d => { CR.datos = d || { lista: [], yo: null, total: 0 }; })
    .catch(() => { CR.error = true; })
    .finally(() => { CR.cargando = false; });
}

// el reloj grande en la partida, con la medalla a la que aún llegas
function pintaRelojCR() {
  const J = JUEGO; if (!J.contrarreloj || J.modo !== 'juego') return;
  const M = medallaDe(J.t), W = PAN.W;
  texto2(reloj(J.t), W / 2, 64, 13, M ? M.color : '#ff4d4d', 'center', FUENTE_G, 400, 0.25);
  texto2(M ? tr('A por el {m}: {t}', { m: tr(M.nombre), t: reloj(M.max) }) : tr('Sin medalla: ¡llega igual!'), W / 2, 75, 6, '#c9b98a');
}

// --- la pantalla del modo: tu marca, las medallas, el ranking mundial y JUGAR ---
function pintaContrarreloj() {
  const W = PAN.W, H = PAN.H, S = crSave();
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.45);
  texto2(tr('CONTRARRELOJ'), W / 2, 28, 18, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  const d = Math.max(0, parrafo(tr('Llega a la casilla 63 y vence a la Oca Madre lo antes posible. Noche 1, sin Maldición ni Horda: todos igual.'), 16, 44, W - 32, 7, '#e8dcc0') - 62);   // si el texto ocupa más, lo de debajo baja
  // tus medallas
  const M = S.mejor ? medallaDe(S.mejor) : null;
  caja(12, 64 + d, W - 24, 34, 7, '#2a1610', M ? M.color : '#6e4426', 1.4);
  texto2(tr('Tu mejor tiempo'), 22, 74 + d, 7, '#c9b98a', 'left');
  texto2(S.mejor ? reloj(S.mejor) : '--:--', 22, 88 + d, 12, '#fff4dc', 'left', FUENTE_G, 400, 0.25);
  CR.medallas.forEach((m, i) => {
    const x = W - 86 + i * 26, ok = S.mejor && S.mejor <= m.max;
    G.globalAlpha = ok ? 1 : 0.35; icono('medalla-' + m.id, x, 78 + d, 9); G.globalAlpha = 1;
    texto2(reloj(m.max), x, 92 + d, 5, ok ? m.color : '#8a7a6a');
  });
  // el ranking mundial
  texto2(tr('Ranking mundial'), W / 2, 110 + d, 9, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  const y0 = 120 + d, filas = Math.max(3, Math.floor((H - 100 - y0) / 13));
  if (!hayRanking()) texto2(tr('El ranking necesita conexión.'), W / 2, y0 + 14, 7, '#c9b98a');
  else if (!CR.datos) { if (!CR.cargando && !CR.error) cargaRanking(); texto2(CR.error ? tr('No se ha podido cargar. Prueba otra vez en un rato.') : tr('Cargando…'), W / 2, y0 + 14, 7, '#c9b98a'); }
  else if (!CR.datos.lista.length) texto2(tr('Todavía no hay nadie: ¡sé el primero!'), W / 2, y0 + 14, 7, '#c9b98a');
  else {
    const L = CR.datos.lista.slice(0, filas), yo = CR.datos.yo;
    const fila = (f, y) => {
      if (f.yo) caja(12, y - 6, W - 24, 12, 3, '#4a2a08', null);
      const col = f.puesto === 1 ? '#ffd34d' : f.puesto === 2 ? '#dfe6ee' : f.puesto === 3 ? '#d98a4a' : '#fff4dc';
      texto2(String(f.puesto), 26, y, 7, col, 'right'); texto2(String(f.nombre || '').slice(0, 18), 32, y, 7, f.yo ? '#ffd34d' : '#fff4dc', 'left'); texto2(reloj(f.puntos), W - 18, y, 7, col, 'right');
    };
    L.forEach((f, i) => fila(f, y0 + 6 + i * 13));
    if (yo && yo.puesto > L.length) fila(yo, y0 + 6 + L.length * 13);
  }
  botonLosa(30, H - 70, W - 60, 30, tr('¡A CORRER!'), '#e8742a', () => { SONIDO.boton(); empiezaContrarreloj(); }, 13);
  boton(30, H - 34, W - 60, 24, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 9);
}

;
// Fans of Goose · CÓMO SE GANA DINERO (0.8.0, «sí a todo» de Daniel al boceto del 31-10-2026): los ANUNCIOS con premio, los HUEVOS DE
// ORO (la moneda de pago) y la pestaña TESORO de la tienda. El Pase (Camino de la Oca) está en js/pase.js.
// · Anuncios: solo con premio, solo si el jugador pulsa y nunca peleando (ADR 012). Los pone la capa común (ANUNCIOS.ver: AdMob, H5
//   o el nuestro de reserva). Mientras sale uno, la partida espera. Como en Pop y Swipe, de momento solo en la alfa y en desarrollo.
//   Sitios: revivir (una vez por partida), doblar el botín al final y dos regalos en la Posada.
// · «Sin anuncios» (con euros) no quita premios: los da al momento, sin ver el anuncio (regla de la serie, docs/core/TIENDA.md).
// · Huevos de oro: se compran con euros (o salen en el Pase). Sirven para revivir por segunda vez, el Pase Real y aspecto exclusivo.
//   Las monedas se siguen ganando solo jugando. En el Tablero del día y el Contrarreloj no se revive: sus clasificaciones tienen que ser justas.
// · Las compras con euros pasan por la ventana de core (MONEDAS.compraReal): Google Play en la app; en la web avisa de que llegarán
//   con la app; en desarrollo, compra de prueba sin cobrar. Las cifras están en CFG.dinero.
'use strict';

CFG.dinero = {
  revivir: { huevos: 20, max: 2 },         // la 2.ª vuelta a la casilla cuesta huevos (la 1.ª, un anuncio)
  paseReal: 600,                           // huevos de oro
  // los productos con euros (mismos ids que tendrán en Play Console y en la tabla `productos`)
  productos: [
    { id: 'goose_bienvenida', tipo: 'bienvenida', huevos: 300, precio: '2,99 €', una: true },
    { id: 'goose_huevos_100', tipo: 'huevos', huevos: 100, precio: '0,99 €' },
    { id: 'goose_huevos_550', tipo: 'huevos', huevos: 550, precio: '4,99 €', regalo: 10 },
    { id: 'goose_huevos_1200', tipo: 'huevos', huevos: 1200, precio: '9,99 €', regalo: 20 },
    { id: 'goose_sin_anuncios', tipo: 'sinanuncios', precio: '4,99 €', una: true },
  ],
};

// --- los anuncios ---
const ANUNCIO_G = { activo: false };   // mientras sale uno, la partida no avanza (js/principal.js)
const hayAnuncios = () => !!(typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo)) && typeof ANUNCIOS !== 'undefined';
const sinAnuncios = () => !!SAVE.sinAnuncios;
// ver un anuncio y, si se ha visto entero, dar el premio (con «Sin anuncios», el premio al momento)
function verAnuncioG(sitio, premio, siNo) {
  if (sinAnuncios()) { SONIDO.boton(); premio(); return; }
  if (ANUNCIO_G.activo) return;
  ANUNCIO_G.activo = true; SONIDO.boton();
  ANUNCIOS.ver(sitio).then(r => { ANUNCIO_G.activo = false; if (r && r.visto) premio(); else if (siNo) siNo(); })
    .catch(() => { ANUNCIO_G.activo = false; if (siNo) siNo(); });
}
// el botón verde de «ver anuncio»: la tele de Yoshi a la izquierda (o el rayo de «Sin anuncios»)
function botonAnuncio(x, y, w, h, txt, accion, tam = 9) {
  boton(x, y, w, h, txt, '#3f9a3a', accion, tam, sinAnuncios() ? tr('Sin anuncios: al momento') : tr('Ver anuncio'));
  icono('anuncio', x + 14, y + h / 2, 10);
}

// --- los huevos de oro ---
const huevos = () => SAVE.huevos || 0;
function gastaHuevos(n) {
  if (huevos() < n) { toast(tr('Te faltan huevos de oro')); SONIDO.dadoMalo(); return false; }
  SAVE.huevos = huevos() - n; guarda(); return true;
}
function sumaHuevos(n) { SAVE.huevos = huevos() + n; guarda(); }
function pintaHuevos(x, y, n = huevos(), tam = 10, alinea = 'left') {   // el icono y la cifra
  const w = anchoTexto(String(n), tam);
  const xi = alinea === 'center' ? x - (w + 12) / 2 + 5 : x + 5;
  icono('huevooro', xi, y, tam);
  texto2(String(n), xi + 7, y + 0.5, tam, '#ffe27a', 'left');
}

// --- revivir: te has caído o te han comido ---
// Se ofrece al acabar la caída (js/partida.js). No en el Tablero del día ni en el Contrarreloj (tienen clasificación), ni con amigos (eso ya tiene su forma de levantarse).
function ofreceRevivir() {
  const J = JUEGO, R = CFG.dinero.revivir;
  if (J.diario || J.contrarreloj || J.carrera || (J.revividas || 0) >= R.max) return false;
  const conAnuncio = hayAnuncios() && !J.revAnuncio;
  if (!conAnuncio && !(J.revividas || 0) && !huevos()) return false;   // sin anuncios ni huevos, nada que ofrecer
  J.revivir = { t: 0, anuncio: conAnuncio }; J.modo = 'revivir'; J.muerto = 0.001;   // el héroe no se pinta mientras eliges
  return true;
}
function pintaRevivir(dt) {
  const J = JUEGO, R = J.revivir, W = PAN.W, H = PAN.H; if (!R) { J.modo = 'juego'; return; }
  R.t += dt;
  oscurece(Math.min(0.78, R.t * 2.5));
  const k = Math.min(1, R.t * 3);
  texto2(tr('¡TE HAS CAÍDO!'), W / 2, H * 0.22, 20 * (0.6 + k * 0.4), '#ff6b4d', 'center', FUENTE_G, 400, 0.2);
  texto2(tr('Casilla {n} de 63', { n: J.casilla }), W / 2, H * 0.22 + 20, 8, '#f1e6c8');
  if (R.t < 0.6) return;   // que nadie lo pulse sin querer
  const y0 = H * 0.42;
  panelMadera(16, y0 - 12, W - 32, 128);
  texto2(tr('Vuelves a la casilla con media vida'), W / 2, y0 + 2, 7, '#c9b98a');
  if (R.anuncio) botonAnuncio(26, y0 + 12, W - 52, 32, tr('VOLVER A LA CASILLA'), () => verAnuncioG('goose-revivir', () => { J.revAnuncio = true; revive(tr('¡DE VUELTA!')); }), 10);
  const yh = y0 + (R.anuncio ? 50 : 12), puede = huevos() >= CFG.dinero.revivir.huevos;
  boton(26, yh, W - 52, 32, '', puede ? '#d99a1a' : '#7a3a22', () => { if (gastaHuevos(CFG.dinero.revivir.huevos)) revive(tr('¡HUEVO DE ORO!')); }, 10);
  texto2(tr('VOLVER POR'), W / 2 - 12, yh + 13, 10, '#fff8e8', 'right');
  pintaHuevos(W / 2 - 8, yh + 13, CFG.dinero.revivir.huevos, 10);
  texto2(tr('Tienes {n}', { n: huevos() }), W / 2, yh + 25, 6.5, '#ffe9b0');
  boton(26, y0 + 92, W - 52, 20, tr('Rendirse'), '#5a3418', () => { SONIDO.boton(); J.revivir = null; terminaPartida(false); }, 9);
}
function revive(texto) {
  const J = JUEGO; if (!J.revivir) return;
  J.revivir = null; J.revividas = (J.revividas || 0) + 1; J.muerto = 0; J.modo = 'juego';
  vuelveACasilla(texto, '#ffd34d');
}

// --- doblar el botín al final (una vez) ---
function botonDoblar(F, W, y) {
  if (!hayAnuncios() || F.doblado || !F.monedas || F.t < 3.4) return false;
  botonAnuncio(30, y, W - 60, 30, tr('DOBLAR A {n}', { n: F.monedas * 2 }), () => verAnuncioG('goose-doblar', () => {
    if (F.doblado) return; F.doblado = true; SAVE.monedas += F.monedas; F.monedas *= 2; guarda(); SONIDO.moneda(); destella('#ffd34d', 0.3);
  }), 11);
  return true;
}

// --- la Posada: dos regalos con anuncio, una vez por visita ---
const POSADA_ANUNCIO = [
  { id: 'regalo', nombre: 'Regalo del posadero', desc: 'Una mejora gratis', icono: 'pack', anuncio: true },
  { id: 'repuesto', nombre: 'Dado de repuesto', desc: '+1 «¿Otra vez?» del dado', icono: 'redado', anuncio: true },
];
const listaPosada = () => (hayAnuncios() ? [...POSADA, ...POSADA_ANUNCIO] : POSADA);
function regaloPosada(o) {
  const J = JUEGO, E = J.escena; if (!E || E.compradas[o.id]) return;
  verAnuncioG('goose-posada', () => {
    if (J.escena !== E || E.compradas[o.id]) return;
    E.compradas[o.id] = true;
    if (o.id === 'regalo') J.pendientes++;
    else { J.redado = (J.redado || 0) + 1; texto(J.yo.x, J.yo.y - 16, tr('+1 tirada'), '#ffd34d', 9, 1); }
    SONIDO.moneda();
  });
}

// --- la tienda: pestaña TESORO ---
function pintaTesoro() {
  const W = PAN.W, H = PAN.H;
  let y = 88;
  const fila = (p, alto, destacada) => {
    const comprado = p.una && SAVE.compras && SAVE.compras[p.id];
    caja(8, y, W - 16, alto, 7, destacada ? '#3a2a0c' : '#2a1610', destacada ? '#ffd34d' : '#6e4426', 1.4);
    const ic = p.tipo === 'sinanuncios' ? 'anuncio' : p.tipo === 'bienvenida' ? 'pack' : 'huevooro';
    icono(ic, 24, y + alto / 2, 13);
    const nombre = p.tipo === 'huevos' ? tr('{n} huevos de oro', { n: p.huevos }) : p.tipo === 'bienvenida' ? tr('Pack de bienvenida') : tr('Sin anuncios');
    const desc = p.tipo === 'huevos' ? (p.regalo ? tr('+{n} % de regalo', { n: p.regalo }) : tr('Para revivir, el Pase y aspecto')) : p.tipo === 'bienvenida' ? tr('{n} huevos y la Capa real. Solo una vez', { n: p.huevos }) : tr('Los premios de los anuncios, al momento');
    texto2(nombre, 40, y + 10, 8, '#fff4dc', 'left');
    parrafo(desc, 40, y + 20, W - 112, 7, '#c9b98a');
    if (comprado) texto2(tr('TUYO'), W - 38, y + alto / 2, 9, '#7dff6b');
    else boton(W - 66, y + alto / 2 - 11, 54, 22, p.precio, destacada ? '#d99a1a' : '#3f9a3a', () => compraEuros(p), 8);
    y += alto + 5;
  };
  const P = CFG.dinero.productos;
  fila(P[0], 40, true);
  P.slice(1).forEach(p => fila(p, 36, false));
  texto2(tr('Las compras con euros solo están en la app de Android'), W / 2, Math.min(H - 52, y + 6), 6.5, '#c9b98a');
}
function compraEuros(p) {
  SONIDO.boton();
  if (p.una && SAVE.compras && SAVE.compras[p.id]) return;
  if (compraDePrueba()) { entregaCompra(p.id); return; }   // panel DEV: sin cobrar (js/dev.js)
  if (typeof MONEDAS === 'undefined' || !MONEDAS.compraReal) return;
  const titulo = p.tipo === 'huevos' ? tr('{n} huevos de oro', { n: p.huevos }) : p.tipo === 'bienvenida' ? tr('Pack de bienvenida') : tr('Sin anuncios');
  const html = `<p>${p.tipo === 'huevos' ? tr('{n} huevos de oro por {p}.', { n: p.huevos, p: p.precio }) : p.tipo === 'bienvenida' ? tr('{n} huevos de oro y la Capa real por {p}. Solo se puede comprar una vez.', { n: p.huevos, p: p.precio }) : tr('Los premios de los anuncios te llegan al momento, sin verlos, por {p}.', { p: p.precio })}</p>`;
  MONEDAS.compraReal(titulo, html, r => {
    if (r && r.real) return;   // la de verdad la entrega el servidor (pendiente: docs/TODO.md, Goose con euros)
    entregaCompra(p.id);       // compra de prueba (solo en desarrollo)
  }, p.id);
}
// lo que da cada producto (lo llama la compra de prueba y, cuando exista, la entrega del servidor)
function entregaCompra(id) {
  const p = CFG.dinero.productos.find(q => q.id === id); if (!p) return;
  if (!SAVE.compras) SAVE.compras = {};
  SAVE.compras[id] = (SAVE.compras[id] || 0) + 1;
  if (p.tipo === 'huevos') SAVE.huevos = huevos() + p.huevos;
  else if (p.tipo === 'bienvenida') { SAVE.huevos = huevos() + p.huevos; aspecto().capas.real = 1; }
  else if (p.tipo === 'sinanuncios') SAVE.sinAnuncios = 1;
  guarda(); SONIDO.evolucion(); destella('#ffd34d', 0.35);
  toast(tr('¡Comprado! Gracias'), true);
}

;
// Fans of Goose · EL CAMINO DE LA OCA, el pase de temporada (0.8.0). Una temporada por mes natural: cada partida da puntos (la casilla
// a la que llegas, más un extra si escapas) y cada CFG.pase.puntos se avanza una casilla del camino, hasta la 63. Cada casilla tiene un
// premio GRATIS y otro REAL; el Real se abre pagando el pase con huevos de oro (js/monetiza.js) y da lo de atrás también.
// Los premios se dan solos al llegar. El Real solo da aspecto, huevos y monedas: nada que haga más fuerte (el Tablero del día y la
// Escalera de Noches siguen siendo justos).
'use strict';

CFG.pase = { escalones: 63, puntos: 40, extraGanar: 30 };
// lo que da el Real en algunas casillas (capas y farolillos de js/aspecto.js; los «camino» solo salen aquí)
const PASE_ASPECTO = { 7: ['luz', 'azul'], 14: ['capa', 'rosa'], 21: ['luz', 'verde'], 28: ['capa', 'noche'], 35: ['luz', 'rosa'], 42: ['capa', 'fuego'], 49: ['luz', 'morada'], 56: ['luz', 'camino'], 63: ['capa', 'camino'] };

// la temporada de este mes (si cambia el mes, empieza una nueva)
const temporadaPase = () => new Date().toISOString().slice(0, 7);
function paseAlDia() {
  if (!SAVE.pase || SAVE.pase.t !== temporadaPase()) SAVE.pase = { t: temporadaPase(), puntos: 0, real: false, g: 0, r: 0 };
  return SAVE.pase;
}
const escalonPase = () => Math.min(CFG.pase.escalones, Math.floor(paseAlDia().puntos / CFG.pase.puntos));
function numeroTemporada() { const [a, m] = temporadaPase().split('-').map(Number); return (a - 2026) * 12 + m - 9; }   // octubre de 2026 = la 1
function diasQuedan() { const h = new Date(), fin = new Date(h.getFullYear(), h.getMonth() + 1, 1); return Math.max(1, Math.ceil((fin - h) / 864e5)); }

// el premio de cada casilla
function premioPase(k, real) {
  if (!real) {
    if (k === CFG.pase.escalones) return { tipo: 'monedas', n: 1500 };
    if (k % 9 === 0) return { tipo: 'huevos', n: 10 };
    return { tipo: 'monedas', n: 40 + k * 4 };
  }
  const a = PASE_ASPECTO[k]; if (a) return { tipo: a[0], id: a[1] };
  if (k % 3 === 0) return { tipo: 'huevos', n: 15 };
  return { tipo: 'monedas', n: 80 + k * 6 };
}
function dapremio(p) {
  if (p.tipo === 'monedas') SAVE.monedas += p.n;
  else if (p.tipo === 'huevos') SAVE.huevos = huevos() + p.n;
  else { const A = aspecto(), tuyos = p.tipo === 'capa' ? A.capas : A.luces; if (tuyos[p.id]) SAVE.huevos = huevos() + 30; else tuyos[p.id] = 1; }   // repetido: 30 huevos
}
// da lo que toca hasta la casilla de ahora (lo gratis siempre; lo Real si está abierto). Devuelve cuántos premios ha dado
function cobraPase() {
  const P = paseAlDia(), e = escalonPase(); let n = 0;
  for (let k = P.g + 1; k <= e; k++) { dapremio(premioPase(k, false)); n++; }
  P.g = Math.max(P.g, e);
  if (P.real) { for (let k = P.r + 1; k <= e; k++) { dapremio(premioPase(k, true)); n++; } P.r = Math.max(P.r, e); }
  return n;
}
// al acabar una partida (js/partida.js): suma los puntos y da los premios
function paseFinPartida(gana) {
  const J = JUEGO, antes = escalonPase(), pts = Math.max(0, J.mejorCasilla) + (gana ? CFG.pase.extraGanar : 0);
  paseAlDia().puntos += pts;
  const premios = cobraPase();
  return { pts, e: escalonPase(), sube: escalonPase() - antes, premios };
}
function textoPaseFin(F) {
  return F.sube > 0 ? tr('Camino de la Oca: +{p} puntos, casilla {e} y {n} premios', { p: F.pts, e: F.e, n: F.premios }) : tr('Camino de la Oca: +{p} puntos', { p: F.pts });
}
function compraPaseReal() {
  const P = paseAlDia(); if (P.real) return;
  if (!gastaHuevos(CFG.dinero.paseReal)) return;
  P.real = true; cobraPase(); guarda();
  SONIDO.evolucion(); destella('#ffd34d', 0.4); toast(tr('¡Pase Real abierto!'), true);
}

// --- la pantalla ---
let PASE_PAG = -1;   // -1: abre por la casilla en la que vas
function abrePase() { PASE_PAG = -1; JUEGO.modo = 'pase'; }
function pintaPremioPase(p, x, y, w, h, real, hecho, abierto) {
  caja(x, y, w, h, 5, real ? (abierto ? '#4a3410' : '#2a2010') : '#3b2014', hecho ? '#7dff6b' : real ? '#a9842a' : '#6e4426', hecho ? 1.6 : 1.1);
  if (!hecho && real && !abierto) G.globalAlpha = 0.55;
  const cx = x + w / 2, cy = y + h / 2;
  if (p.tipo === 'monedas') { pinta('moneda', cx - 12, cy, false, false, 0.9); texto2(String(p.n), cx - 5, cy + 0.5, 7.5, '#ffcf33', 'left'); }
  else if (p.tipo === 'huevos') { icono('huevooro', cx - 11, cy, 9); texto2(String(p.n), cx - 4, cy + 0.5, 7.5, '#ffe27a', 'left'); }
  else {
    const capa = p.tipo === 'capa', o = capa ? capaDe(p.id) : luzDe(p.id);
    pintaHeroeMuestra(x + 10, cy + 1, capa ? p.id : '', capa ? '' : p.id, 0.5);
    parrafo(tr(o ? o.nombre : ''), x + 18, y + 6, w - 20, 5.5, '#fff4dc');
  }
  G.globalAlpha = 1;
}
function pintaPase() {
  const W = PAN.W, H = PAN.H, P = paseAlDia(), e = escalonPase(), C = CFG.pase;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.5);
  texto2(tr('CAMINO DE LA OCA'), W / 2, 24, 15, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  texto2((diasQuedan() > 1 ? tr('Temporada {n} · quedan {d} días', { n: numeroTemporada(), d: diasQuedan() }) : tr('Temporada {n} · último día', { n: numeroTemporada() })), W / 2, 38, 7, '#f1e6c8');
  // la barra hasta la siguiente casilla
  const resto = P.puntos % C.puntos;
  barra(14, 46, W - 28, 7, e >= C.escalones ? 1 : resto / C.puntos, '#ffd34d');
  texto2(e >= C.escalones ? tr('¡Camino completo!') : tr('Casilla {e} de 63 · {a}/{b} puntos', { e, a: resto, b: C.puntos }), W / 2, 60, 6.5, '#c9b98a');
  // las columnas
  const xg = 40, wc = (W - xg - 14) / 2, alto = 24, y0 = 80;
  texto2(tr('Gratis'), xg + wc / 2, y0 - 8, 7, '#c9b98a');
  texto2(tr('Real'), xg + wc + 4 + wc / 2, y0 - 8, 7, '#ffd34d');
  const caben = Math.max(3, Math.floor((H - y0 - (P.real ? 78 : 112)) / (alto + 3))), pags = Math.ceil(C.escalones / caben);
  if (PASE_PAG < 0) PASE_PAG = Math.floor(Math.max(0, Math.min(C.escalones - 1, e)) / caben);
  PASE_PAG = Math.max(0, Math.min(pags - 1, PASE_PAG));
  for (let i = 0; i < caben; i++) {
    const k = PASE_PAG * caben + i + 1; if (k > C.escalones) break;
    const y = y0 + i * (alto + 3), hecho = k <= e;
    caja(10, y, 26, alto, 5, hecho ? '#c98a4a' : '#5a3418', '#120808', 1.2);
    texto2(String(k), 23, y + alto / 2 + 0.5, 9, hecho ? '#3a1c06' : '#c9b98a');
    pintaPremioPase(premioPase(k, false), xg, y, wc, alto, false, hecho, true);
    pintaPremioPase(premioPase(k, true), xg + wc + 4, y, wc, alto, true, hecho && P.real, P.real);
  }
  let yb = H - 40;
  if (pags > 1) {
    yb -= 28;
    boton(10, yb, (W - 30) / 2, 22, '<', PASE_PAG > 0 ? '#e8742a' : '#7a3a22', () => { PASE_PAG--; }, 10);
    boton(20 + (W - 30) / 2, yb, (W - 30) / 2, 22, '>', PASE_PAG < pags - 1 ? '#e8742a' : '#7a3a22', () => { PASE_PAG++; }, 10);
  }
  if (!P.real) {
    yb -= 36;
    boton(20, yb, W - 40, 30, '', '#d99a1a', compraPaseReal, 10);
    icono('pase', 36, yb + 15, 11);
    texto2(tr('PASE REAL'), W / 2 - 4, yb + 10, 10, '#fff8e8', 'center');
    pintaHuevos(W / 2 - 4, yb + 22, CFG.dinero.paseReal, 7.5, 'center');
  }
  boton(30, H - 40, W - 60, 26, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 10);
}

;
// Fans of Goose · utilidades del panel DEV (31-10-2026, Daniel: «huevos y monedas infinitos y desbloquear todo»). El panel DEV de core
// (core/js/sistema/desarrollo.js) solo existe en la alfa y en localhost, nunca en la web publicada: lo de aquí es solo para probar.
// Incluye las COMPRAS DE PRUEBA: encendidas, lo que se paga con euros (pestaña TESORO) se da sin cobrar (compraEuros en js/monetiza.js).
'use strict';
const esPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
const compraDePrueba = () => esPruebas() && !!SAVE.devCompras;

// con «infinitos» encendido, las monedas y los huevos de oro se rellenan solos cada segundo
const DEV_TOPE = 999999;
setInterval(() => { if (esPruebas() && SAVE.devInfinito && (SAVE.monedas < DEV_TOPE || huevos() < DEV_TOPE)) { SAVE.monedas = DEV_TOPE; SAVE.huevos = DEV_TOPE; guarda(); } }, 1000);

// todo abierto: mejoras al máximo (la Maldición y la Horda compradas pero apagadas), noches, desafíos, aspecto y el Pase Real completo
function devDesbloqueaTodo() {
  for (const m of CFG.tienda) if (m.propia) { for (const p of PERSONAJES) mejorasDe(p.id)[m.id] = m.max; } else SAVE.mejoras[m.id] = m.max;
  SAVE.activo = Object.assign({}, SAVE.activo, { maldicion: 0, horda: 0 });
  if (!SAVE.desafios) SAVE.desafios = {};
  for (const d of DESAFIOS) SAVE.desafios[d.id] = 1;
  if (typeof NOCHE_MAX !== 'undefined') SAVE.nocheMax = NOCHE_MAX;
  const A = aspecto();
  for (const c of CFG.aspecto.capas) A.capas[c.id] = 1;
  for (const l of CFG.aspecto.luces) A.luces[l.id] = 1;
  const P = paseAlDia(); P.real = true; P.puntos = Math.max(P.puntos, CFG.pase.escalones * CFG.pase.puntos); cobraPase();
}
function devEstado() {
  return `Monedas: ${SAVE.monedas} · Huevos de oro: ${huevos()} · Pase: casilla ${escalonPase()}${paseAlDia().real ? ' (Real)' : ''} · Sin anuncios: ${SAVE.sinAnuncios ? 'sí' : 'no'}`;
}

const UTILIDADES_JUEGO = [{ titulo: 'Fans of Goose: dinero y desbloqueos de prueba', pinta(caja) {
  const fila = () => { const d = document.createElement('div'); d.className = 'fila'; caja.append(d); return d; };
  const repinta = () => { caja.innerHTML = ''; UTILIDADES_JUEGO[0].pinta(caja); };
  const boton = (d, txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: txt, onclick: () => { f(); guarda(); repinta(); } }));
  caja.append(Object.assign(document.createElement('p'), { textContent: devEstado(), style: 'margin:4px 0;color:#ffd34d' }));
  let d = fila();
  boton(d, (SAVE.devInfinito ? '● ' : '') + 'Monedas y huevos INFINITOS', () => { SAVE.devInfinito = !SAVE.devInfinito; if (SAVE.devInfinito) { SAVE.monedas = DEV_TOPE; SAVE.huevos = DEV_TOPE; } });
  boton(d, '+10000 monedas', () => { SAVE.monedas += 10000; });
  boton(d, '+1000 huevos de oro', () => { SAVE.huevos = huevos() + 1000; });
  d = fila();
  boton(d, 'DESBLOQUEAR TODO', devDesbloqueaTodo);
  boton(d, (SAVE.devCompras ? '● ' : '') + 'Compras con euros DE PRUEBA', () => { SAVE.devCompras = !SAVE.devCompras; });
  d = fila();
  boton(d, 'Pase: +1 casilla', () => { paseAlDia().puntos += CFG.pase.puntos; cobraPase(); });
  boton(d, 'Pase Real sí/no', () => { const P = paseAlDia(); P.real = !P.real; if (P.real) cobraPase(); });
  boton(d, 'Sin anuncios sí/no', () => { SAVE.sinAnuncios = SAVE.sinAnuncios ? 0 : 1; });
  boton(d, 'Volver a comprar packs', () => { SAVE.compras = {}; });
  d = fila();
  boton(d, 'Monedas y huevos a 0', () => { SAVE.devInfinito = 0; SAVE.monedas = 0; SAVE.huevos = 0; });
} }];

;
// Fans of Goose · Las pantallas de jugar con amigos: elegir (crear sala o entrar con código), la sala de espera (el código grande,
// compartir el enlace, quién hay y EMPEZAR para el anfitrión) y la clasificación al acabar la Carrera. La red está en js/carrera.js.
'use strict';

function pintaAmigos() {
  const W = PAN.W, H = PAN.H;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.35);
  texto2(tr('CON AMIGOS'), W / 2, 34, 19, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  texto2(tr('De 2 a 4 personas, cada una con su móvil'), W / 2, 54, 8, '#f6e7b8');
  parrafo(tr('CARRERA: salís a la vez y gana quien llegue antes a la 63; tus combos les mandan bandadas a los demás. COOPERATIVO: el mismo dado y el mismo derrumbe para todos, la Oca Madre con la vida compartida y podéis revivir a los compañeros.'), 22, 70, W - 44, 7, '#e8dcc0');
  const y = 130;
  if (SALAS.puede()) {
    boton(30, y, W - 60, 32, tr('CREAR SALA'), '#e8742a', () => { SONIDO.boton(); creaSala(); }, 12);
    boton(30, y + 42, W - 60, 28, tr('ENTRAR CON CÓDIGO'), '#3f9a3a', () => { SONIDO.boton(); pideCodigo(); }, 10);
    boton(30, y + 78, W - 60, 24, tr('PERSONAJE: {n}', { n: tr(personaje().nombre) }), '#8a5a1e', () => { SONIDO.boton(); abreSelector(() => { JUEGO.modo = 'amigos'; }); }, 8);
  } else {
    boton(30, y, W - 60, 30, tr('ENTRAR CON TU CUENTA'), '#2f74c0', () => { SONIDO.boton(); if (window.filaCuenta) abreCuenta(); else toast(tr('La cuenta llegará pronto')); }, 10);
  }
  if (AMIGOS.cargando) texto2(tr('Conectando…'), W / 2, y + 114, 8, '#9fe0ff');
  if (AMIGOS.error) parrafo(AMIGOS.error, 24, y + 116, W - 48, 7.5, '#ff8a6b');
  boton(30, H - 46, W - 60, 26, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 10);
}

function pintaSala() {
  const W = PAN.W, H = PAN.H, s = AMIGOS.sala;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.35);
  texto2(tr('SALA'), W / 2, 30, 16, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  if (!s) { texto2(tr('Conectando…'), W / 2, 90, 9, '#9fe0ff'); boton(30, H - 46, W - 60, 26, tr('SALIR'), '#c0402f', () => { saleSala(); JUEGO.modo = 'amigos'; }, 10); return; }
  caja(40, 44, W - 80, 40, 8, '#2a1610', '#ffd34d', 1.8);
  texto2(s.codigo, W / 2, 65, 26, '#ffd34d', 'center', FUENTE, 700, 0.2);
  boton(40, 92, W - 80, 24, tr('COMPARTIR ENLACE'), '#3f9a3a', () => { SONIDO.boton(); compartirSala(); }, 9);
  texto2(tr('Jugadores ({n} de 4)', { n: s.jugadores.length }), W / 2, 130, 8, '#c9b98a');
  const lista = s.jugadores.slice().sort((a, b) => a.orden - b.orden);
  for (let i = 0; i < 4; i++) {
    const j = lista[i], y = 140 + i * 30;
    caja(30, y, W - 60, 24, 6, j ? '#2a1610' : '#160b08', j ? COLORES[i] : '#3a2016', 1.5);
    if (j) {
      pintaHeroeQuieto(44, y + 12, (PERSONAJES.find(p => p.id === (j.datos && j.datos.p)) || PERSONAJES[0]).capa, 0.5);
      texto2((j.nombre || tr('Rival')) + (j.yo ? ' (' + tr('tú') + ')' : ''), 58, y + 12.5, 8, '#fff4dc', 'left');
      if (i === 0) texto2(tr('ANFITRIÓN'), W - 36, y + 12.5, 6, '#ffd34d', 'right');
    } else texto2(tr('Libre'), W / 2, y + 12.5, 7, '#6e4426', 'center', FUENTE, 700, 0);
  }
  const yb = 268;
  const listos = s.jugadores.length >= 2;
  if (s.anfitrion) {
    boton(20, yb, (W - 50) / 2, 32, tr('CARRERA'), listos ? '#e8742a' : '#7a3a22', () => { SONIDO.boton(); empiezaSala('carrera'); }, 10, tr('el primero a la 63'));
    boton(30 + (W - 50) / 2, yb, (W - 50) / 2, 32, tr('COOPERATIVO'), listos ? '#1f9a8a' : '#7a3a22', () => { SONIDO.boton(); empiezaSala('coop'); }, 9, tr('todos juntos'));
  }
  else texto2(tr('Esperando a que el anfitrión empiece…'), W / 2, yb + 16, 8, '#9fe0ff');
  if (s.anfitrion && !listos) texto2(tr('Comparte el código: hace falta alguien más'), W / 2, yb + 40, 7, '#9fe0ff');
  if (AMIGOS.error) parrafo(AMIGOS.error, 24, yb + 40, W - 48, 7, '#ff8a6b');
  boton(30, H - 46, W - 60, 26, tr('SALIR DE LA SALA'), '#c0402f', () => { SONIDO.boton(); saleSala(); JUEGO.modo = 'amigos'; }, 10);
}

// la clasificación de la Carrera en la pantalla final
function pintaClasificacion(y0, k) {
  const J = JUEGO, C = J.carrera, W = PAN.W;
  C.clasificacion.forEach((f, i) => {
    const y = y0 + i * 24, ki = Math.max(0, Math.min(1, k * 4 - 1 - i * 0.4)); if (!ki) return;
    G.globalAlpha = ki;
    caja(24, y, W - 48, 20, 6, f.yo ? '#4a2a08' : '#2a1610', f.color, f.yo ? 2 : 1.2);
    texto2((i + 1) + 'º', 36, y + 10.5, 10, i === 0 ? '#ffd34d' : '#f6e7b8', 'center', FUENTE_G, 400, 0.25);
    texto2(f.nombre, 50, y + 10.5, 8, '#fff4dc', 'left');
    texto2(f.llega !== null ? Math.floor(f.llega / 60) + ':' + String(Math.floor(f.llega) % 60).padStart(2, '0') : tr('casilla {n}', { n: f.c }), W - 32, y + 10.5, 7, f.llega !== null ? '#7dff6b' : '#c9b98a', 'right');
    G.globalAlpha = 1;
  });
}

// si la dirección trae ?sala=XXXX, se entra directo
function miraEnlaceSala() {
  const c = SALAS.codigoUrl(); if (!c) return;
  JUEGO.modo = 'amigos';
  if (SALAS.puede()) uneteSala(c); else AMIGOS.error = tr('Para jugar con amigos entra con tu cuenta.');
}

;
// Fans of Goose · Arranque y bucle: el mundo mide 200 de ancho y TODO se dibuja en un canvas pequeño (2 píxeles por unidad,
// 400 de ancho) que el navegador amplía sin suavizar (image-rendering: pixelated): así todo es pixel art del mismo tamaño
// (personajes, iconos, casillas, efectos y letras) y el móvil pinta pocos píxeles. Recoge el dedo (palanca flotante, dos
// toques = tirar el dado), el ratón y el teclado (flechas o WASD, espacio = dado, P o Esc = pausa).
'use strict';

const PIXELES = +(new URLSearchParams(location.search).get('px')) || 4;   // píxeles de verdad por unidad del mundo: 4 para que las letras se lean (el pixel art se amplía a número entero igual)
const PAN = { W: 200, H: 400, k: PIXELES };
const ENTRADA = { mx: 0, my: 0, palanca: false, px: 0, py: 0, id: null, botonDown: false, bx: 0, by: 0, ultimoToque: 0, ux: 0, uy: 0, teclas: {} };
const cv = document.getElementById('juego');
G = cv.getContext('2d', { alpha: false });
pixelaContexto(G);   // rectángulos siempre en píxeles enteros (js/pixel.js)
G.imageSmoothingEnabled = false;

function ajusta() {
  const r = document.getElementById('caja').getBoundingClientRect();
  const W = CFG.W, H = Math.max(340, Math.min(440, Math.round(r.height / r.width * W)));
  const css = Math.min(r.width / W, r.height / H);
  PAN.W = W; PAN.H = H; PAN.k = PIXELES;
  cv.width = Math.round(W * PAN.k); cv.height = Math.round(H * PAN.k);
  cv.style.width = Math.round(W * css) + 'px'; cv.style.height = Math.round(H * css) + 'px';
  vaciaIslas(); preparaSprites(); preparaFondo(); preparaJardin(); preparaSuelos(); preparaAdornosCasillas(); preparaRejilla(H);
}

// --- el dedo ---
const punto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height]; };
function botonEn(x, y) { for (let i = BOTONES.length - 1; i >= 0; i--) { const b = BOTONES[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; }
function bajaDedo(e) {
  audioInit(); e.preventDefault();
  const [x, y] = punto(e), E = ENTRADA, J = JUEGO;
  E.botonDown = true; E.bx = x; E.by = y; E.bBoton = botonEn(x, y);
  if (J.modo === 'juego') {
    // dos toques seguidos: tirar el dado
    const ahora = performance.now();
    if (ahora - E.ultimoToque < 300 && Math.hypot(x - E.ux, y - E.uy) < 40 && (saltaParca() || tirarDado())) { E.ultimoToque = 0; return; }
    E.ultimoToque = ahora; E.ux = x; E.uy = y;
    // la palanca sale aunque el dedo empiece encima de un botón (el dado está donde se apoya el pulgar): el botón solo cuenta si es un
    // toque corto; si arrastras, se anula (mueveDedo)
    if (E.id === null) { E.id = e.pointerId; E.palanca = true; E.px = x; E.py = y; E.mx = 0; E.my = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* da igual */ } }
  }
}
function mueveDedo(e) {
  const E = ENTRADA; if (e.pointerId !== E.id || !E.palanca) return;
  const [x, y] = punto(e); let dx = x - E.px, dy = y - E.py; const d = Math.hypot(dx, dy), R = 22;
  if (E.bBoton && Math.hypot(x - E.bx, y - E.by) > 7) E.bBoton = null;   // arrastrar no es pulsar
  if (d > R) { E.px += dx / d * (d - R); E.py += dy / d * (d - R); dx = x - E.px; dy = y - E.py; }   // la palanca te sigue si te pasas
  E.mx = dx / R; E.my = dy / R;
}
function sueltaDedo(e) {
  const E = ENTRADA, [x, y] = punto(e);
  if (e.pointerId === E.id) { E.id = null; E.palanca = false; E.mx = 0; E.my = 0; }
  if (E.botonDown) {
    const b = botonEn(x, y);
    // los botones se rehacen en cada fotograma: vale si se suelta en el mismo sitio donde se tocó
    const mismo = b && E.bBoton && b.x === E.bBoton.x && b.y === E.bBoton.y && b.w === E.bBoton.w && b.h === E.bBoton.h;
    if (mismo) b.accion();
    else if (JUEGO.modo === 'cofre') cierraCofre();
  }
  E.botonDown = false;
}
cv.addEventListener('pointerdown', bajaDedo);
cv.addEventListener('pointermove', mueveDedo);
cv.addEventListener('pointerup', sueltaDedo);
cv.addEventListener('pointercancel', e => { if (e.pointerId === ENTRADA.id) { ENTRADA.id = null; ENTRADA.palanca = false; ENTRADA.mx = ENTRADA.my = 0; } ENTRADA.botonDown = false; });

// --- el teclado (para probar en el ordenador) ---
addEventListener('keydown', e => {
  ENTRADA.teclas[e.code] = true; audioInit();
  if (e.code === 'Space') { e.preventDefault(); if (JUEGO.modo === 'juego') { if (!saltaParca()) tirarDado(); } else if (JUEGO.modo === 'cofre') cierraCofre(); }
  if (e.code === 'KeyE' && JUEGO.modo === 'juego') usaHabilidad();
  if (e.code === 'KeyP' || e.code === 'Escape') { if (JUEGO.modo === 'juego') pausa(); else if (JUEGO.modo === 'pausa') JUEGO.modo = 'juego'; }
  if (JUEGO.modo === 'cartas' && /^Digit[1-4]$/.test(e.code)) eligeCarta(+e.code.slice(5) - 1);
});
addEventListener('keyup', e => { ENTRADA.teclas[e.code] = false; });
function leeTeclado() {
  const T = ENTRADA.teclas; if (ENTRADA.palanca) return;
  const x = (T.ArrowRight || T.KeyD ? 1 : 0) - (T.ArrowLeft || T.KeyA ? 1 : 0), y = (T.ArrowDown || T.KeyS ? 1 : 0) - (T.ArrowUp || T.KeyW ? 1 : 0);
  if (!x && !y) { if (ENTRADA.teclado) { ENTRADA.teclado = false; ENTRADA.mx = ENTRADA.my = 0; } return; }   // sin teclas, manda el dedo
  const d = Math.hypot(x, y); ENTRADA.mx = x / d; ENTRADA.my = y / d; ENTRADA.teclado = true;
}

// si te vas de la app, pausa
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });

// --- el bucle ---
let ultimo = performance.now();
function fotograma(ahora) {
  requestAnimationFrame(fotograma);
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  const J = JUEGO;
  leeTeclado();
  BOTONES.length = 0;
  G.setTransform(PAN.k, 0, 0, PAN.k, 0, 0);
  G.imageSmoothingEnabled = false;
  if (J.modo === 'portada') { pintaPortada(dt); }
  else if (J.modo === 'tienda') { pintaTienda(); }
  else if (J.modo === 'opciones' && J.opcionesDe === 'portada') { pintaOpciones(); }
  else if (J.modo === 'amigos') { pintaAmigos(); }
  else if (J.modo === 'elige') { pintaSelector(dt); }
  else if (J.modo === 'sala') { pintaSala(); }
  else if (J.modo === 'desafios') { pintaDesafios(); }
  else if (J.modo === 'diario') { pintaDiario(); }
  else if (J.modo === 'contrarreloj') { pintaContrarreloj(); }   // js/contrarreloj.js
  else if (J.modo === 'pase') { pintaPase(); }
  else {
    if (J.modo === 'juego' && !ANUNCIO_G.activo) avanzaPartida(dt);   // mientras sale un anuncio, la partida espera
    else if (J.modo === 'fin' || J.modo === 'revivir' || J.modo === 'cofre' || J.modo === 'cartas' || J.modo === 'eleccion' || J.modo === 'trato') avanzaEfectos(dt * (J.modo === 'fin' ? 1 : 0.15));
    pintaVacio(); pintaMundo(); pintaEncima();
    if (J.modo !== 'fin') pintaHud();
    if (J.modo === 'juego') { pintaPalanca(); pintaHabilidad(); }
    else if (J.modo === 'cartas') pintaCartas(dt);
    else if (J.modo === 'cofre') pintaCofre(dt);
    else if (J.modo === 'eleccion') pintaEleccion(dt);
    else if (J.modo === 'pausa') pintaPausa();
    else if (J.modo === 'opciones') pintaOpciones();
    else if (J.modo === 'fin') pintaFin(dt);
    else if (J.modo === 'revivir') pintaRevivir(dt);
  }
  vigilaMusica();
}

async function arranca() {
  cargaGuarda();
  await cargaImagenes();
  ajusta();
  addEventListener('resize', () => { clearTimeout(arranca.t); arranca.t = setTimeout(ajusta, 150); });
  try { await Promise.race([Promise.all([document.fonts.load('400 20px "Jersey 15"'), document.fonts.load('400 20px "Pirata One"')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sin letra propia */ }
  ajusta();   // otra vez, ya con las letras cargadas
  document.getElementById('carga').hidden = true;
  miraEnlaceSala();
  setTimeout(subeTiempo, 5000);   // el tiempo del Contrarreloj que no se pudo subir (js/contrarreloj.js)
  requestAnimationFrame(fotograma);
}
arranca();
