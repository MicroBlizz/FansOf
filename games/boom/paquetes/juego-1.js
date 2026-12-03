// Fans Of · paquete games/boom/paquetes/juego-1.js (construir, ADR 276): 18 archivos; la tabla de líneas va en games/boom/paquetes/juego-1.js.lineas.json
// Fans of Boom · GUARDADO: lo poco que se recuerda en este navegador (sonido, tipo de control y la última partida preparada) y los
// volúmenes que pide el motor de sonido de core. Con cuenta, core la sube a la nube (CUENTA.cambio).
'use strict';
const BM_NUEVA = () => ({ v: 1, vol: 1, mus: 0.5, control: 'botones', ultima: null, puntos: 1000 });
const BM_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla del juego: lo que suena la música con la barra a la mitad, por dos
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = BM_NUEVA();
  if (!s || typeof s !== 'object') return n;
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  return BM_VOL.migra(s);
})();
function bmGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return BM_VOL.apagado(SAVE); }
function volGeneral() { return BM_VOL.general(SAVE); }
function volMusica() { return BM_VOL.musica(SAVE); }
function musicUpdate() { /* de momento sin música propia */ }

;
// Fans of Boom · RANGOS: de Pollito a CEO. Los puntos se ganan y se pierden jugando contra la IA con rango y se guardan en este aparato.
// Subir de rango es solo prestigio por ahora (más adelante abre móviles y mapas). Sin DOM.
'use strict';
const RANGO = (() => {
  const R = BOOM.rangos;
  const puntos = () => (typeof SAVE.puntos === 'number' ? SAVE.puntos : R.inicial);
  const indice = p => { let k = 0; R.lista.forEach(([, d], i) => { if (p >= d) k = i; }); return k; };
  const nombre = p => R.lista[indice(p)][0];
  const nivelIA = () => { const k = indice(puntos()); let n = 0; for (const [desde, niv] of R.nivelIA) if (k >= desde) n = niv; return n; };
  // aplica el resultado de una partida con rango; devuelve { delta, antes, despues, subio } para enseñarlo
  function aplica(gano, nivel) {
    const antes = puntos(), f = R.dificultad[nivel] || 1, delta = gano ? Math.round(R.gana * f) : -Math.round(R.pierde / f);
    SAVE.puntos = Math.max(0, antes + delta); bmGuarda();
    return { delta: SAVE.puntos - antes, antes, despues: SAVE.puntos, subio: indice(SAVE.puntos) > indice(antes) };
  }
  // cuántos puntos faltan para el siguiente rango (0 si ya es el último)
  const falta = p => { const k = indice(p); return k + 1 < R.lista.length ? R.lista[k + 1][1] - p : 0; };
  return { puntos, indice, nombre, nivelIA, aplica, falta };
})();

;
// Fans of Boom · TERRENO: el suelo del mapa como un mapa de bits lógico (1 = suelo, 0 = aire) más su dibujo pintado.
// Se genera con una semilla (el mismo mapa siempre sale igual), se agujerea con círculos y todo lo demás pregunta aquí si un punto es suelo.
// Sin DOM salvo el dibujo: la lógica se puede probar sin navegador.
'use strict';
const TERRENO = (() => {
  const W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
  const bits = new Uint8Array(W * H), sup = new Float32Array(W);   // sup[x] = fila de la superficie en esa columna (H = sin suelo)
  let mapa = BOOM.mapas[0], cv = null, cx = null;

  const solido = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && x < W && y >= 0 && y < H && bits[y * W + x] === 1; };
  function suelo(x, desde) { x = Math.floor(x); if (x < 0 || x >= W) return H; for (let y = Math.max(0, Math.floor(desde)); y < H; y++) if (bits[y * W + x]) return y; return H; }

  function altura(az) {   // la superficie: ondas sumadas con fase al azar, siempre dentro de un margen del mapa
    const fases = mapa.olas.map(() => az() * 6.2832);
    for (let x = 0; x < W; x++) {
      let h = H * mapa.base;
      mapa.olas.forEach(([amp, f], i) => { h += amp * Math.sin(6.2832 * f * x / W + fases[i]); });
      sup[x] = Math.max(250, Math.min(H - 110, h));
    }
  }
  function allana(sx) {   // un pedazo llano donde sale cada móvil, enlazado con suavidad
    const x0 = Math.floor(sx), h0 = sup[x0];
    for (let x = Math.max(0, x0 - 80); x < Math.min(W, x0 + 80); x++) {
      const t = Math.max(0, Math.min(1, (Math.abs(x - x0) - 40) / 40)), w = t * t * (3 - 2 * t);
      sup[x] = h0 + (sup[x] - h0) * w;
    }
  }
  function huecos() { for (const [fr, ancho] of mapa.huecos) { const c = Math.floor(W * fr); for (let x = c - ancho / 2; x < c + ancho / 2; x++) sup[Math.floor(x)] = H; } }
  function rellena() { bits.fill(0); for (let x = 0; x < W; x++) for (let y = Math.ceil(sup[x]); y < H; y++) bits[y * W + x] = 1; }

  function pinta(az) {
    cx.clearRect(0, 0, W, H); cx.lineJoin = 'round'; cx.lineCap = 'round';
    const traza = () => { cx.beginPath(); for (let x = 0; x < W; x++) (x ? cx.lineTo(x, sup[x]) : cx.moveTo(x, sup[x])); };
    cx.strokeStyle = mapa.borde; cx.lineWidth = 8; traza(); cx.stroke();
    const g = cx.createLinearGradient(0, 250, 0, H); g.addColorStop(0, mapa.roca[0]); g.addColorStop(1, mapa.roca[1]);
    cx.fillStyle = g; traza(); cx.lineTo(W, H); cx.lineTo(0, H); cx.closePath(); cx.fill();
    cx.globalCompositeOperation = 'source-atop';
    if (!ESCENARIO.suelo(cx, az, sup)) for (let i = 0; i < 700; i++) {   // piedrecitas y manchas para que no sea un color plano
      const x = az() * W, y = 260 + az() * (H - 260), r = 3 + az() * 16;
      cx.fillStyle = az() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.07)'; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill();
    }
    if (!ESCENARIO.capa(cx, az, sup)) {
      cx.strokeStyle = mapa.hierba; cx.lineWidth = 12; cx.lineCap = 'butt'; traza(); cx.stroke();
      cx.strokeStyle = 'rgba(255,255,255,.28)'; cx.lineWidth = 3; cx.save(); cx.translate(0, -3); traza(); cx.stroke(); cx.restore();
    }
    cx.globalCompositeOperation = 'source-over';
  }

  // Un agujero: borra los bits y, en el dibujo, deja un borde oscuro (solo sobre el suelo que queda) y vacía el círculo.
  function cava(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    for (let dy = -r; dy <= r; dy++) {
      const yy = y + dy; if (yy < 0 || yy >= H) continue;
      const m = Math.floor(Math.sqrt(r * r - dy * dy));
      for (let xx = Math.max(0, x - m); xx <= Math.min(W - 1, x + m); xx++) bits[yy * W + xx] = 0;
    }
    if (!cx) return;
    cx.save(); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = mapa.borde; cx.beginPath(); cx.arc(x, y, r + 5, 0, 6.2832); cx.fill();
    cx.globalCompositeOperation = 'destination-out'; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill(); cx.restore();
    ESCENARIO.rompe(x, y, r);
  }

  // Un trozo nuevo de suelo con forma de elipse (el muro del Gato gordo). El dibujo lo pone TERRENO_DIBUJOS[dibujo] si hay pantalla.
  function pon(x, y, rx, ry, dibujo) {
    x = Math.round(x); y = Math.round(y);
    for (let dy = -ry; dy <= ry; dy++) {
      const yy = y + dy; if (yy < 0 || yy >= H) continue;
      const m = Math.floor(rx * Math.sqrt(1 - (dy / ry) * (dy / ry)));
      for (let xx = Math.max(0, x - m); xx <= Math.min(W - 1, x + m); xx++) { bits[yy * W + xx] = 1; if (yy < sup[xx]) sup[xx] = yy; }
    }
    if (cx && typeof TERRENO_DIBUJOS !== 'undefined' && TERRENO_DIBUJOS[dibujo]) { cx.save(); TERRENO_DIBUJOS[dibujo](cx, x, y, rx, ry); cx.restore(); }
  }

  function crea(id, semilla, salidas) {   // salidas: columnas (en píxeles) donde sale cada móvil
    mapa = BOOM.mapas.find(m => m.id === id) || BOOM.mapas[0];
    const az = mulberry32(semilla);
    if (typeof document !== 'undefined') { if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cx = cv.getContext('2d'); } }
    altura(az); salidas.forEach(allana); huecos(); rellena();
    if (cx) { const deco = mulberry32((semilla * 31 + 7) >>> 0); ESCENARIO.crea(mapa, semilla, salidas, sup); pinta(deco); }   // el dibujo lleva su propio azar: así el mapa sale igual con o sin pantalla
    for (let i = 0; i < mapa.cuevas; i++) {
      const x = W * (0.12 + az() * 0.76), y = sup[Math.floor(x)] + 100 + az() * 150, r = 36 + az() * 40;
      if (salidas.some(s => Math.abs(s - x) < 140) || sup[Math.floor(x)] >= H) continue;
      cava(x, y, Math.floor(r));
    }
  }
  return { crea, solido, suelo, cava, pon, ancho: W, alto: H, canvas: () => cv, mapa: () => mapa, superficie: x => sup[Math.max(0, Math.min(W - 1, Math.floor(x)))] };
})();

;
// Fans of Boom · FÍSICA: el proyectil. Paso fijo y sin azar: el mismo ángulo, potencia y viento dan SIEMPRE el mismo tiro
// (así la IA puede simular y, más adelante, el online solo reparte acciones). Sin DOM.
'use strict';
const FISICA = (() => {
  const C = BOOM.movil, W = BOOM.mundo.ancho, H = BOOM.mundo.alto, DT = BOOM.paso;
  function boca(m) {   // dónde está la boca del cañón y hacia dónde apunta
    const a = m.ang * Math.PI / 180, dx = m.dir * Math.cos(a), dy = -Math.sin(a);
    return { x: m.x + dx * C.boca, y: m.y - C.centro + dy * C.boca, dx, dy };
  }
  // un proyectil: sale de (x, y) con esa velocidad; def = el tiro (o el trozo) que lleva
  const nuevo = (x, y, vx, vy, viento, ev, dueno, ang, def) => ({ x, y, vx, vy, viento, ev: ev || null, demora: 0, alto: false, t: 0, fin: null, ang, dueno, def, traza: [], atraviesa: 0, veces: 0 });
  // los proyectiles de un tiro: uno, o varios abiertos en abanico (multi). Devuelve una lista.
  function lanza(m, viento, ev) {
    const t = m.def.tiros[m.tiro], n = t.multi ? t.multi.n : 1, lista = [];
    for (let i = 0; i < n; i++) {
      const a = m.ang + (t.multi ? (i - (n - 1) / 2) * t.multi.abanico : 0), b = boca(Object.assign({}, m, { ang: clamp(a, 0, 90) })), v = BOOM.velocidadMax * m.pot / 100;
      lista.push(nuevo(b.x, b.y, b.dx * v, b.dy * v, t.ignoraViento || (ev && ev.def.sinViento) ? 0 : viento * (t.viento == null ? 1 : t.viento), ev, m.id, m.ang, t));
    }
    if (m.doble) lista.push(...lista.map(p => Object.assign({}, p, { demora: 0.45, traza: [] })));
    return lista;
  }
  // un paso: devuelve true cuando el proyectil ya ha terminado (p.fin dice cómo: terreno, movil, borde o vacio)
  function paso(p, moviles) {
    const ed = p.ev && p.ev.def, ef = p.def.efecto;
    const subia = p.vy < 0;
    if (p.bajo) {   // bajo tierra: sin viento, flota hacia arriba y se frena; con mucha velocidad baja más antes de dar la vuelta
      p.vy += BOOM.gravedad * (1 - ef.flota) * DT; p.vx *= 1 - ef.freno * DT; p.vy *= 1 - ef.freno * DT;
    } else {
      p.vx += (p.viento * BOOM.viento.aceleracion + (ed && ed.ax ? ed.ax * p.ev.dir : 0) + (ed && ed.onda ? ed.onda * Math.sin(p.t * 9) : 0)) * DT; p.vy += (BOOM.gravedad * (p.def.gravedad || 1) + (ed && ed.ay || 0)) * DT;
    }
    p.cima = subia && p.vy >= 0;   // justo ahora llega a lo más alto (ahí se abre el racimo o salta el glitch)
    if (p.cima && ef && ef.tipo === 'glitch' && !p.glitch) {   // se teletransporta hacia delante; si cae dentro del suelo, explota ahí
      p.glitch = { x: p.x, y: p.y }; p.x = clamp(p.x + Math.sign(p.vx || 1) * ef.salto, 1, W - 1); p.traza = [];
    }
    const n = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) * DT / 4)), sx = p.vx * DT / n, sy = p.vy * DT / n;
    for (let i = 0; i < n; i++) {
      p.x += sx; p.y += sy;
      if (p.y < 0 && !p.def.cae) p.alto = true;   // lo que ya cae del cielo (obuses, bombas) no cuenta como tiro alto
      if (p.x < 0 || p.x >= W) { p.fin = { tipo: 'borde' }; return true; }
      if (p.y >= H + 40) { p.fin = { tipo: 'vacio' }; return true; }
      const suelo = p.atraviesa <= 0 && TERRENO.solido(p.x, p.y);
      if (p.bajo && !suelo) { p.fin = { tipo: 'terreno' }; return true; }   // vuelve a salir del terreno, por donde sea: explota ahí
      if (suelo) {
        if (ef && (ef.tipo === 'fantasma' || ef.tipo === 'taladro')) p.bajo = true;   // estos siguen por dentro del suelo
        else { p.fin = { tipo: 'terreno' }; return true; }
      }
      for (const m of moviles) {
        if (!m.vivo || p.atraviesa > 0 || (m.id === p.dueno && p.t < 0.35)) continue;   // no se golpea a sí mismo nada más disparar
        if (Math.hypot(p.x - m.x, p.y - (m.y - C.centro)) < C.radio) { p.fin = { tipo: 'movil', movil: m.id }; return true; }
      }
    }
    if (p.atraviesa > 0) p.atraviesa -= DT;
    p.t += DT;
    return p.t > 14;   // por si acaso: nunca dura para siempre
  }
  // simula un tiro entero de golpe (lo usa la IA): dónde acaba y si salió por arriba
  function simula(m, viento, moviles, ev) {
    const l = lanza(Object.assign({}, m, { doble: false }), viento, ev), p = l[Math.floor(l.length / 2)];   // con varios, se mide el del centro
    while (!paso(p, moviles)) { /* sigue */ }
    return p;
  }
  // la trayectoria que seguirá el tiro (para el modo Entrenamiento): un punto cada dos pasos y dónde acaba
  function traza(m, viento, moviles, ev) {
    const l = lanza(Object.assign({}, m, { doble: false }), viento, ev), p = l[Math.floor(l.length / 2)], puntos = [];
    for (let i = 0; !paso(p, moviles); i++) if (i % 2 === 0) puntos.push(p.x, p.y);
    puntos.push(p.x, p.y);
    return { puntos, p };
  }
  return { boca, lanza, paso, simula, traza, nuevo };
})();

;
// Fans of Boom · MÓVILES: crear uno, ponerlo en el suelo, caminar por el relieve y caerse cuando se queda sin suelo.
// (Fase 1: un móvil genérico con Tiro 1 y Tiro 2; los móviles propios de la serie llegan en la fase 2.) Sin DOM.
'use strict';
const MOVIL = (() => {
  const C = BOOM.movil, W = BOOM.mundo.ancho, H = BOOM.mundo.alto, DT = BOOM.paso;
  function crea(id, plaza, equipo, x, dir, defId) {
    const def = BOOM.moviles.find(d => d.id === defId) || BOOM.moviles[0];
    const m = { id, plaza, equipo, def, nombre: '', ia: false, nivel: 1, x, y: 0, dir, ang: 45, pot: 55, tiro: 0, vida: def.vida, vidaMax: def.vida, caos: 0, objetos: BOOM.objetos.inicial.slice(), doble: false, bungee: false, extra: 0,
      retraso: BOOM.salida[plaza] || 0, vivo: true, energia: C.energia, cayendo: false, vy: 0, y0: 0, marca: null };
    m.y = TERRENO.suelo(x, 0);
    return m;
  }
  // camina un trocito (dt segundos) hacia dir (-1 / 1); devuelve los píxeles que ha avanzado. Sube cuestas hasta C.trepa y se cae por los bordes.
  function mueve(m, dir, dt) {
    m.dir = dir;
    if (m.energia <= 0 || m.cayendo || !m.vivo) return 0;
    const paso = Math.min(m.def.velocidad * dt, m.energia), nx = m.x + dir * paso, sube = paso * C.trepa + 1.5;
    if (nx < 14 || nx > W - 14) return 0;
    if (TERRENO.solido(nx, m.y - sube)) return 0;   // pared demasiado alta
    let gy = -1;
    for (let y = Math.floor(m.y - sube); y <= m.y + 4; y++) if (TERRENO.solido(nx, y)) { gy = y; break; }
    m.x = nx; m.energia -= paso;
    if (gy < 0) { m.cayendo = true; m.vy = 0; m.y0 = m.y; } else m.y = gy;
    return paso;
  }
  // un paso de caída. Devuelve 'quieto', 'sigue', 'aterriza' (con m.caida = píxeles caídos) o 'vacio' (se ha perdido por el fondo)
  function cae(m, dt) {
    if (!m.vivo) return 'quieto';
    if (!m.cayendo) {
      if (TERRENO.solido(m.x, m.y)) return 'quieto';
      m.cayendo = true; m.vy = 0; m.y0 = m.y;
    }
    m.vy += BOOM.gravedad * dt;
    let dy = m.vy * dt;
    while (dy > 0) {
      const s = Math.min(dy, 1); m.y += s; dy -= s;
      if (TERRENO.solido(m.x, m.y)) { m.y = Math.floor(m.y); m.cayendo = false; m.caida = m.y - m.y0; return 'aterriza'; }
      if (m.y > H + BOOM.caida.vacio) { m.cayendo = false; return 'vacio'; }
    }
    return 'sigue';
  }
  // la inclinación del suelo bajo el móvil, en radianes (para dibujarlo apoyado en la cuesta)
  function inclinacion(m) {
    const a = TERRENO.suelo(m.x - 14, m.y - 30), b = TERRENO.suelo(m.x + 14, m.y - 30);
    return Math.atan2(b - a, 28);
  }
  return { crea, mueve, cae, inclinacion, DT };
})();

;
// Fans of Boom · IA: elige un tiro simulando varios con la misma física que la partida. Cuanto más difícil, menos se equivoca.
// Camina hacia el rival si no encuentra un buen tiro desde donde está. Usa el azar de la partida (P.az) para que sea repetible. Sin DOM.
'use strict';
const IA = (() => {
  const A = BOOM.ia;
  const vivosDe = (P, enemigo, m) => P.moviles.filter(v => v.vivo && ((v.equipo !== m.equipo) === enemigo));

  function mejorTiro(P, m) {   // simula candidatos y se queda con el que cae más cerca de un rival sin hacer daño a los suyos
    const enemigos = vivosDe(P, true, m), amigos = P.moviles.filter(v => v.vivo && v.equipo === m.equipo);
    const prueba = { id: m.id, x: m.x, y: m.y, dir: m.dir, ang: 45, pot: 50, tiro: 0, vivo: true, def: m.def };
    const ss = m.caos >= BOOM.caos.max;
    let mejor = null;
    const evalua = (ang, pot, tiro) => {
      prueba.ang = ang; prueba.pot = pot; prueba.tiro = tiro;
      const p = FISICA.simula(prueba, P.viento, P.moviles, P.evento), T = m.def.tiros[tiro], R = Math.max(T.radio, T.efecto && (T.efecto.zona || T.efecto.radio) || 0);
      let coste = 1e9;
      for (const e of enemigos) coste = Math.min(coste, Math.max(0, Math.hypot(p.x - e.x, p.y - (e.y - BOOM.movil.centro)) - R * 0.5));
      for (const a of amigos) if (Math.hypot(p.x - a.x, p.y - a.y) < R + BOOM.movil.radio + 10) coste += 400;
      if (p.fin && p.fin.tipo !== 'terreno' && p.fin.tipo !== 'movil') coste += 200;
      if (ang >= BOOM.altura.alto) coste -= 12;   // le gusta el tiro alto
      if (!mejor || coste < mejor.coste) mejor = { ang, pot, tiro, coste, dir: m.dir };
    };
    const az = P.az;
    const objetivo = enemigos.reduce((a, e) => (!a || Math.abs(e.x - m.x) < Math.abs(a.x - m.x) ? e : a), null);
    if (objetivo) prueba.dir = m.dir = objetivo.x >= m.x ? 1 : -1;
    const satelite = m.def.tiros[1].efecto && m.def.tiros[1].efecto.porCarga;   // con la Antena: gasta el rayo cuando el satélite ya va cargado
    const t2 = PARTIDA.t2Listo(m), elige = () => ss ? 2 : !t2 ? 0 : satelite ? (P.satelite.carga >= 2 ? 1 : 0) : az() < 0.35 ? 1 : 0;   // el Tiro 2 no se repite dos turnos seguidos
    for (let i = 0; i < A.candidatos; i++) evalua(Math.round(15 + az() * 75), Math.round(25 + az() * 75), elige());
    if (mejor) for (let i = 0; i < 30; i++) evalua(clamp(mejor.ang + Math.round((az() - 0.5) * 6), 0, 90), clamp(mejor.pot + Math.round((az() - 0.5) * 6), 5, 100), mejor.tiro);
    if (mejor && objetivo) mejor.blanco = objetivo.x;
    return mejor;
  }
  // el plan de un turno: primero piensa, si está lejos camina y vuelve a pensar, luego apunta poco a poco y dispara
  function plan(P, m) {
    return { etapa: 'piensa', t: A.pausa, andado: false, tiro: null, camino: 0 };
  }
  // un paso de IA; devuelve true cuando toca disparar
  function paso(P, m, dt) {
    const pl = P.plan; if (!pl || m.cayendo) return false;
    const err = A.error[clamp(m.nivel, 0, 2)];
    if (pl.etapa === 'piensa') {
      pl.t -= dt; if (pl.t > 0) return false;
      if (!pl.objetos) { pl.objetos = true; if (m.vida < m.vidaMax * 0.5) PARTIDA.usaObjeto('botiquin'); PARTIDA.usaObjeto('bungee'); if (P.az() < 0.4) PARTIDA.usaObjeto('doble'); }
      const t = mejorTiro(P, m);
      if (t && t.coste > 260 && !pl.andado && m.energia > 40) { pl.andado = true; pl.camino = Math.min(m.energia, 170); pl.etapa = 'camina'; return false; }
      if (!t) { pl.etapa = 'tira'; pl.tiro = { ang: m.ang, pot: m.pot, tiro: m.tiro }; return false; }
      pl.blanco = t.blanco; pl.tiro = { ang: clamp(t.ang + (P.az() * 2 - 1) * err / 20, 0, 90), pot: clamp(t.pot + (P.az() * 2 - 1) * err / 11, 5, 100), tiro: t.tiro };
      pl.etapa = 'apunta'; pl.t = 0.4; return false;
    }
    if (pl.etapa === 'camina') {
      const antes = m.energia; MOVIL.mueve(m, m.dir, dt); pl.camino -= antes - m.energia;
      if (pl.camino <= 0 || antes === m.energia) { pl.etapa = 'piensa'; pl.t = 0.5; }
      return false;
    }
    if (pl.etapa === 'apunta') {
      m.tiro = pl.tiro.tiro;
      const da = pl.tiro.ang - m.ang, dp = pl.tiro.pot - m.pot;
      m.ang += Math.sign(da) * Math.min(Math.abs(da), 45 * dt); m.pot += Math.sign(dp) * Math.min(Math.abs(dp), 55 * dt);
      if (Math.abs(da) < 0.01 && Math.abs(dp) < 0.01) { pl.t -= dt; if (pl.t <= -0.35) return true; }
      return false;
    }
    return pl.etapa === 'tira';
  }
  return { plan, paso, mejorTiro };
})();

;
// Fans of Boom · PARTIDA: el estado de una partida y sus turnos. Quién tira (el de menos RETRASO), el viento, el disparo, la explosión, el daño
// y quién gana. No dibuja nada ni toca el DOM: avisa de lo que pasa con una lista de sucesos (PARTIDA.sucesos()) que lee quien pinta.
// Sirve igual para hot seat (una o varias personas en el mismo aparato), contra la IA y, más adelante, para repetir las acciones del online.
'use strict';
const PARTIDA = (() => {
  const C = BOOM.movil, DT = BOOM.paso;
  let P = null;
  const aviso = (t, d) => P.sucesos.push(Object.assign({ t }, d));
  const vivos = () => P.moviles.filter(m => m.vivo);
  const K = () => ({ P, estalla, aviso, vivos, masCerca });   // lo que necesitan las habilidades propias (habilidades.js)

  function nueva(cfg) {   // cfg: { modo: '1v1' | '2v2', mapa, slots: [{ ia, nivel, nombre }], semilla }
    const modo = BOOM.modos[cfg.modo], semilla = cfg.semilla || ((Math.random() * 2147483647) | 0), W = BOOM.mundo.ancho;
    const cuenta = [0, 0], salidas = modo.equipos.map(e => W * modo.x[e][cuenta[e]++]);
    TERRENO.crea(cfg.mapa, semilla, salidas);
    const moviles = modo.equipos.map((e, i) => {
      const s = cfg.slots[i] || {}, m = MOVIL.crea(i, i, e, salidas[i], e === 0 ? 1 : -1, s.movil);
      m.ia = !!s.ia; m.diana = !!s.diana; m.facil = !!s.facil && !m.ia; m.nivel = s.nivel == null ? 1 : s.nivel; m.nombre = s.nombre || (m.ia ? BOOM.nombresIA[i % BOOM.nombresIA.length] : 'Jugador ' + (i + 1));
      return m;
    });
    if (cfg.entrena) { moviles[1].diana = true; moviles[1].ia = true; moviles[1].nombre = (cfg.slots[1] && cfg.slots[1].nombre) || 'Diana'; }   // el rival no tira: es un blanco que cambia de sitio al acertarle
    const personas = moviles.filter(m => !m.ia).length;
    P = { cfg, semilla, moviles, az: mulberry32(semilla ^ 0x9e3779b1), viento: 0, fase: 'inicio', actual: null, t: 0, usado: 0, proys: [], plan: null, espera: 0,
      sucesos: [], satelite: { carga: 0 }, minas: [], pendientes: [], pausa: false, evento: null, enEvento: 0, ganador: null, turnos: 0, tiroUsado: false, hotSeat: personas >= 2 && !cfg.entrena, bono: false, entrena: !!cfg.entrena, aciertos: 0, mueveDiana: false };
    P.viento = Math.round((P.az() * 2 - 1) * BOOM.viento.max); P.proximoEvento = pideEvento();
    empiezaTurno(true);
    return P;
  }

  const pideEvento = () => BOOM.eventos.cada[0] + Math.floor(P.az() * (BOOM.eventos.cada[1] - BOOM.eventos.cada[0] + 1));
  function eventos() {   // al empezar cada turno: se acaba el que había o se mira si toca uno nuevo
    if (P.evento) { if (--P.evento.turnos <= 0) { aviso('eventoFin', { ev: P.evento }); P.evento = null; P.proximoEvento = pideEvento(); } return; }
    if (--P.proximoEvento > 0) return;
    const l = BOOM.eventos.lista; P.evento = { def: l[Math.floor(P.az() * l.length)], dir: P.az() < 0.5 ? -1 : 1, turnos: BOOM.eventos.duracion };
    aviso('evento', { ev: P.evento });
  }
  function cambiaViento() {
    const V = BOOM.viento;
    P.viento = P.az() < 0.15 ? Math.round((P.az() * 2 - 1) * V.max) : clamp(P.viento + Math.round((P.az() * 2 - 1) * V.cambio), -V.max, V.max);
  }
  // el Tiro 2 pega mejor, así que no se puede repetir: después de usarlo, el turno siguiente de ese móvil no está
  const t2Listo = m => (m.propios || 0) - (m.t2Usado == null ? -9 : m.t2Usado) >= 2;
  function empiezaTurno(primero) {
    const v = vivos().filter(x => !(P.entrena && x.diana));
    if (!P.entrena && new Set(v.map(m => m.equipo)).size < 2) return termina();
    const m = v.reduce((a, b) => (b.retraso < a.retraso ? b : a));
    const base = m.retraso; v.forEach(x => { x.retraso -= base; });
    if (!primero) { cambiaViento(); eventos(); }
    m.xSeguro = m.x;
    m.extra = 0; P.actual = m; m.energia = C.energia; P.t = BOOM.turno.segundos; P.usado = 0; P.tiroUsado = false; P.turnos++;
    if (P.entrena) { m.caos = BOOM.caos.max; P.satelite.carga = BOOM.satelite.max; colocaDiana(); }   // entrenando: todo cargado y sin prisa
    m.propios = (m.propios || 0) + 1;
    if (m.tiro === 2 && m.caos < BOOM.caos.max) m.tiro = 0;
    if (m.tiro === 1 && !t2Listo(m)) m.tiro = 0;
    aviso('turno', { m });
    const minas = andanMinas(m), suyas = HABILIDADES.alEmpezar(K(), m);   // sus minas andan, y explotan sus gatitos o llega su raid
    if (minas || suyas) { P.fase = 'minas'; return; }
    abre(m);
  }
  // entrenamiento: al acertar a la diana, en el turno siguiente se pone en otro punto del mapa (cerca o lejos) frente a quien tira
  function colocaDiana() {
    const d = P.moviles.find(x => x.diana), m = P.actual; if (!d || !P.mueveDiana) return;
    P.mueveDiana = false;
    const W = BOOM.mundo.ancho, dist = 300 + P.az() * 2200, dir = m.x + dist < W - 80 ? 1 : -1, dir2 = m.x - dist > 80 ? -1 : 1, sentido = P.az() < 0.5 ? dir : dir2;
    d.x = clamp(m.x + sentido * dist, 80, W - 80); d.y = TERRENO.suelo(d.x, 0); d.cayendo = false; d.vy = 0; d.vivo = true; d.vida = d.vidaMax; d.dir = -sentido; m.dir = sentido;
  }
  function abre(m) { P.plan = m.ia ? IA.plan(P, m) : null; P.fase = P.hotSeat && !m.ia ? 'cartel' : 'apunta'; }
  // las minas de quien empieza turno andan hacia el rival más cercano y explotan, antes de que apunte
  function andanMinas(m) {
    const mias = P.minas.filter(n => n.dueno === m.id); if (!mias.length) return false;
    P.minas = P.minas.filter(n => n.dueno !== m.id);
    P.proys = mias.map(n => rueda(n.x, n.y, m, n.def, n.def.efecto.anda, 210, 'extra'));
    P.fase = 'minas'; aviso('minas', { m });
    return true;
  }
  const masCerca = (x, dueno) => vivos().filter(v => v.equipo !== dueno.equipo).reduce((a, e) => (!a || Math.abs(e.x - x) < Math.abs(a.x - x) ? e : a), null);
  function rueda(x, y, dueno, def, alcance, vel, forma) {   // algo que rueda por el suelo (el tren, las minas que andan) hacia el rival más cercano
    const e = masCerca(x, dueno), dir = e ? (e.x >= x ? 1 : -1) : dueno.dir;
    return { tipo: 'rueda', x, y: TERRENO.suelo(x, y - 30), dir, queda: alcance, vel, def: { forma, radio: def.radio, crater: def.crater, dano: def.dano }, dueno: dueno.id, alto: false, ang: 0, t: 0, traza: [], demora: 0 };
  }
  function listo() { if (P.fase === 'cartel') P.fase = 'apunta'; }   // la persona ya tiene el aparato: se ve el viento y corre el tiempo

  function termina() {
    const e = [...new Set(vivos().map(m => m.equipo))];
    P.fase = 'fin'; P.ganador = e.length === 1 ? e[0] : -1; aviso('fin', { ganador: P.ganador });
  }

  // ---- lo que hace quien juega (la IA usa las mismas) ----
  const puede = () => P && P.fase === 'apunta' && !P.pausa && P.actual && !P.actual.ia;
  function mueve(dir, dt) { if (puede()) MOVIL.mueve(P.actual, dir, dt); }
  function apunta(dAng, dPot) { if (puede()) { P.actual.ang = clamp(P.actual.ang + dAng, 0, 90); P.actual.pot = clamp(P.actual.pot + dPot, 5, 100); } }
  function fija(ang, pot, dir) { if (puede()) { const m = P.actual; m.ang = clamp(ang, 0, 90); m.pot = clamp(pot, 5, 100); if (dir) m.dir = dir; } }
  function eligeTiro(i) { if (puede() && P.actual.def.tiros[i] && (i !== 1 || t2Listo(P.actual)) && (i < 2 || P.actual.caos >= BOOM.caos.max)) P.actual.tiro = i; }
  function dispara() {
    if (P && P.fase === 'vuelo' && P.actual && !P.actual.ia) return parte();
    const m = P && P.actual;
    if (!m || P.fase !== 'apunta' || m.cayendo) return false;
    m.ang = Math.round(m.ang); m.pot = Math.round(m.pot);   // el tiro siempre sale con grados y potencia enteros
    if (m.tiro === 2 && m.caos < BOOM.caos.max) m.tiro = 0;
    if (m.tiro === 1 && !t2Listo(m)) m.tiro = 0;
    if (m.tiro === 1) m.t2Usado = m.propios;
    const t = m.def.tiros[m.tiro];
    P.proys = FISICA.lanza(m, P.viento, P.evento); m.doble = false;
    if (t.carga) { P.satelite.carga = Math.min(BOOM.satelite.max, P.satelite.carga + t.carga); aviso('satelite', { carga: P.satelite.carga }); }
    if (t.efecto && t.efecto.porCarga) { const c = P.satelite.carga; P.proys.forEach(p => { p.carga = c; }); P.satelite.carga = 0; aviso('satelite', { carga: 0, gasta: c }); } P.tiroUsado = true; P.fase = 'vuelo'; P.bono = false;
    m.caos = m.tiro === 2 ? 0 : Math.min(BOOM.caos.max, m.caos + BOOM.caos.porTiro);
    aviso('disparo', { m });
    return true;
  }
  // ---- objetos: se usan antes de tirar y cuestan retraso en este turno ----
  function usaObjeto(id) {
    const m = P && P.actual, def = BOOM.objetos.lista[id];
    if (!P || P.fase !== 'apunta' || P.pausa || !m || !def || !m.objetos.includes(id) || m.cayendo) return false;
    if (id === 'doble') m.doble = true;
    else if (id === 'botiquin') { m.vida = Math.min(m.vidaMax, m.vida + def.cura); }
    else if (id === 'bungee') m.bungee = true;
    else if (id === 'teletransporte') {
      for (let i = 0; i < 12; i++) {
        const x = clamp(m.x + (P.az() * 2 - 1) * def.alcance, 40, BOOM.mundo.ancho - 40), y = TERRENO.suelo(x, 0);
        if (y < BOOM.mundo.alto - 40 && !P.moviles.some(o => o.vivo && o !== m && Math.abs(o.x - x) < 50)) { m.x = x; m.y = y; m.xSeguro = x; break; }
      }
    }
    m.objetos.splice(m.objetos.indexOf(id), 1); m.extra = (m.extra || 0) + def.retraso; aviso('objeto', { m, id });
    return true;
  }
  function pasa() { if (puede()) pierdeTurno(); }
  // ¿se puede partir ahora el tiro en el aire (el Rage quit)? Solo quien lo ha tirado, si es persona
  const puedePartir = () => !!(P && P.fase === 'vuelo' && !P.pausa && P.actual && !P.actual.ia && P.proys.some(q => !q.hecho && q.demora <= 0 && q.def.efecto && q.def.efecto.tipo === 'parte'));

  // ---- el paso de la simulación (siempre BOOM.paso segundos) ----
  function paso() {
    if (!P || P.pausa) return;
    const m = P.actual;
    if (P.fase === 'apunta') {
      caidas();
      if (!m.vivo) return cierraTurno();
      if (!P.entrena) P.t -= DT;   // entrenando no hay prisa
      P.usado += DT;
      if (m.ia && IA.paso(P, m, DT)) dispara();
      else if (P.t <= 0) pierdeTurno();
    } else if (P.fase === 'vuelo' || P.fase === 'minas') {
      vuela();
      if (P.proys.every(p => p.hecho)) { P.proys = []; P.fase = P.fase === 'minas' ? 'trasMinas' : 'despues'; P.espera = 0.8; }
    } else if (P.fase === 'trasMinas') {   // ya han explotado las minas: si sigue la partida, quien empezaba turno apunta
      const quietos = caidas(); P.espera -= DT;
      if (quietos && P.espera <= 0) { if (new Set(vivos().map(x => x.equipo)).size < 2) termina(); else if (!m.vivo) empiezaTurno(false); else abre(m); }
    } else if (P.fase === 'despues') {
      const quietos = caidas();
      P.espera -= DT;
      if (quietos && P.espera <= 0) cierraTurno();
    } else caidas();
  }
  function pierdeTurno() { P.tiroUsado = false; P.usado = BOOM.turno.segundos; aviso('tiempo', { m: P.actual }); cierraTurno(); }

  // ---- lo que está en el aire: proyectiles, golpes desde el cielo y lo que rueda ----
  function vuela() {
    for (const p of P.proys.slice()) {
      if (p.hecho) continue;
      if (p.demora > 0) { p.demora -= DT; continue; }
      if (p.tipo === 'golpe') { p.hecho = true; golpea(p); continue; }
      if (p.tipo === 'rueda') { if (rueda1(p)) p.hecho = true; continue; }
      if (p.tipo) { if (HABILIDADES.vuela(K(), p)) p.hecho = true; continue; }
      if (FISICA.paso(p, P.moviles)) impacto(p);
      else {
        const ef = p.def.efecto;
        if (p.cima && ef && ef.tipo === 'racimo' && !p.partido) racimo(p, ef);
        if (p.glitch && !p.glitch.visto) { p.glitch.visto = true; aviso('glitch', { x0: p.glitch.x, y0: p.glitch.y, x: p.x, y: p.y }); }
        if (ef && ef.tipo === 'parte' && P.moviles[p.dueno].ia && P.plan && P.plan.blanco != null && p.vy > 0 && Math.abs(p.x - P.plan.blanco) < 70) parte();
        if (Math.round(p.t / DT) % 3 === 0) p.traza.push([p.x, p.y]);
      }
    }
  }
  function racimo(p, ef) {   // en lo más alto se abre en n trozos que se separan
    const vx = p.vx; p.partido = true;
    for (let i = 1; i < ef.n; i++) P.proys.push(Object.assign({}, p, { vx: vx + (i / (ef.n - 1) - 0.5) * ef.abre, traza: [] }));
    p.vx = vx - 0.5 * ef.abre;
    aviso('racimo', { x: p.x, y: p.y, m: P.moviles[p.dueno] });
  }
  function parte() {   // el Tiro Especial que se parte en el aire al volver a pulsar
    const p = P.proys.find(q => !q.hecho && q.demora <= 0 && q.def.efecto && q.def.efecto.tipo === 'parte');
    if (!p) return false;
    const ef = p.def.efecto; p.hecho = true;
    for (let i = 0; i < ef.n; i++) {
      const q = FISICA.nuevo(p.x, p.y, p.vx * 0.25 + (i - (ef.n - 1) / 2) * 75, Math.max(0, p.vy) * 0.3 + 160, p.viento, p.ev, p.dueno, p.ang, ef.trozo);
      q.alto = p.alto; q.t = 0.5; P.proys.push(q);
    }
    aviso('parte', { x: p.x, y: p.y, m: P.moviles[p.dueno] });
    return true;
  }
  function impacto(p) {   // el proyectil ha tocado algo: según su efecto explota, rebota, sigue, suelta un tren o se queda como mina
    const ef = p.def.efecto || {}, fin = p.fin || { tipo: 'vacio' }, dueno = P.moviles[p.dueno];
    dueno.marca = { x: clamp(p.x, 0, BOOM.mundo.ancho), y: clamp(p.y, 0, BOOM.mundo.alto) };
    if (fin.tipo !== 'terreno' && fin.tipo !== 'movil') { p.hecho = true; aviso('fuera', { x: p.x, y: p.y }); return; }
    const sigue = (vx, vy, t) => { p.vx = vx; p.vy = vy; p.y -= 3; p.atraviesa = t; p.fin = null; p.veces++; };
    if (ef.tipo === 'rebota' && fin.tipo === 'terreno' && p.veces < ef.veces) { estalla(p.x, p.y, p.def, p); return sigue(p.vx * 0.75, -Math.abs(p.vy) * 0.55, 0.05); }
    if (ef.tipo === 'combo' && p.veces < ef.veces - 1) { estalla(p.x, p.y, p.def, p); return sigue(p.vx * 0.8, p.vy * 0.8, 0.08); }
    if (ef.tipo === 'vuelve' && !p.veces) { estalla(p.x, p.y, p.def, p); return sigue(-p.vx * 0.55, -Math.abs(p.vy) * 0.45 - 260, 0.08); }
    p.hecho = true;
    if (HABILIDADES.impacto(K(), p, ef, fin, dueno)) return;
    if (ef.tipo === 'tren' && fin.tipo === 'terreno') { P.proys.push(rueda(p.x, p.y, dueno, p.def, ef.alcance, ef.velocidad, 'tren')); aviso('tren', { x: p.x, y: p.y }); return; }
    if (ef.tipo === 'minas' && fin.tipo === 'terreno') { P.minas.push({ x: p.x, y: TERRENO.suelo(p.x, p.y - 30), dueno: p.dueno, def: p.def }); aviso('mina', { x: p.x, y: p.y }); return; }
    estalla(p.x, p.y, p.def, p);
    if (ef.tipo === 'cielo') ef.x.forEach((dx, i) => P.proys.push({ tipo: 'golpe', x: clamp(p.x + dx, 4, BOOM.mundo.ancho - 4), demora: 0.4 + i * 0.3, demora0: 0.4 + i * 0.3, estilo: ef.estilo,
      def: { forma: ef.estilo, radio: ef.radio, crater: ef.crater, dano: ef.dano + (ef.porCarga || 0) * (p.carga || 0) }, dueno: p.dueno, alto: p.alto, ang: p.ang, t: 0, traza: [], hecho: false }));
  }
  function golpea(p) {   // un golpe desde el cielo cae recto en su columna: en el primer móvil o suelo que encuentre
    let y = TERRENO.suelo(p.x, 0);
    for (const m of vivos()) if (Math.abs(m.x - p.x) < C.radio && m.y - C.centro - C.radio * 0.6 < y) y = m.y - C.centro - C.radio * 0.6;
    if (y >= BOOM.mundo.alto) { aviso('fuera', { x: p.x, y: BOOM.mundo.alto - 30 }); return; }
    p.y = y; estalla(p.x, y, p.def, p);
  }
  function rueda1(p) {   // un paso de lo que rueda; devuelve true al acabar
    let d = p.vel * DT; p.t += DT;
    while (d > 0) {
      const s = Math.min(1, d); d -= s; p.queda -= s; p.x += p.dir * s;
      if (p.x < 2 || p.x > BOOM.mundo.ancho - 2) { aviso('fuera', { x: p.x, y: p.y }); return true; }
      if (TERRENO.solido(p.x, p.y - 30)) { estalla(p.x, p.y - 12, p.def, p); return true; }   // pared: explota ahí
      const y = TERRENO.suelo(p.x, p.y - 29);
      if (y >= BOOM.mundo.alto) { aviso('fuera', { x: p.x, y: BOOM.mundo.alto - 30 }); return true; }
      p.y = y;
      if (vivos().some(m => m.equipo !== P.moviles[p.dueno].equipo && Math.abs(m.x - p.x) < C.radio && Math.abs(m.y - p.y) < 50) || p.queda <= 0) { estalla(p.x, p.y - 12, p.def, p); return true; }
    }
    if (Math.round(p.t / DT) % 4 === 0) p.traza.push([p.x, p.y - 8]);
    return false;
  }
  // una explosión: agujero del tamaño del cráter, daño en su radio, y rompe las minas que pille
  function estalla(x, y, T, p) {
    const dueno = P.moviles[p.dueno];
    TERRENO.cava(x, y, T.crater == null ? T.radio : T.crater);
    aviso('explosion', { x, y, r: T.radio, c: T.crater == null ? T.radio : T.crater, alto: p.alto, movil: dueno.def.id, forma: T.forma });
    P.minas = P.minas.filter(n => { const rota = Math.hypot(n.x - x, n.y - y) < T.radio + 10; if (rota) aviso('minaRota', { x: n.x, y: n.y }); return !rota; });
    for (const mv of vivos()) {
      const d = Math.hypot(x - mv.x, y - (mv.y - C.centro));
      if (d > T.radio + C.radio) continue;
      const f = clamp(1 - Math.max(0, d - C.radio) / T.radio, 0.15, 1), enemigo = mv.equipo !== dueno.equipo;
      let n = T.dano * f * (P.evento && P.evento.def.danoMult || 1), bono = null;
      if (!enemigo) n *= BOOM.fuegoAmigo;
      else if (p.alto) { n *= BOOM.altura.cielo; bono = 'cielo'; }
      else if (p.ang >= BOOM.altura.alto) { n *= BOOM.altura.altoMult; bono = 'alto'; }
      herido(mv, Math.round(n), bono, p);
    }
  }
  function herido(m, n, bono, p) {
    m.vida -= n; m.caos = Math.min(BOOM.caos.max, m.caos + n * BOOM.caos.porDano); aviso('dano', { m, n, bono });
    if (P.entrena) { m.vida = m.vidaMax; if (m.diana) { P.aciertos++; P.mueveDiana = true; aviso('acierto', { m, n: P.aciertos }); } return; }   // en el entrenamiento nadie muere
    if (bono && !P.bono) { P.bono = true; aviso('bono', { bono, frase: BOOM.frases[bono === 'cielo' ? 'cielo' : 'alto'][Math.floor(P.az() * 2)] || '', x: m.x, y: m.y }); }
    if (m.vida <= 0) { m.vida = 0; muere(m, 'golpe'); }
  }
  function muere(m, como) {
    if (!m.vivo) return;
    if (P.entrena) {   // entrenando, caer al vacío no cuesta la partida: se vuelve al sitio de salida (la diana, a otro punto)
      m.cayendo = false; m.vy = 0; m.x = m.diana ? BOOM.mundo.ancho * 0.8 : m.xSeguro; m.y = TERRENO.suelo(m.x, 0); if (m.diana) P.mueveDiana = true; aviso('bungee', { m }); return;
    }
    if (como === 'vacio' && m.bungee) {   // el bungee: vuelve a donde estaba al empezar el turno
      m.bungee = false; m.x = m.xSeguro; m.y = TERRENO.suelo(m.x, 0); m.cayendo = false; m.vy = 0; aviso('bungee', { m }); return;
    } m.vivo = false; P.minas = P.minas.filter(n => n.dueno !== m.id); P.pendientes = P.pendientes.filter(n => n.dueno !== m.id); aviso('muerte', { m, como }); }

  // los móviles sin suelo caen; devuelve true cuando ya está todo quieto
  function caidas() {
    let quieto = true;
    for (const m of P.moviles) {
      const r = MOVIL.cae(m, DT);
      if (r === 'sigue') quieto = false;
      else if (r === 'vacio') muere(m, 'vacio');
      else if (r === 'aterriza') {
        const n = Math.round(Math.max(0, m.caida - BOOM.caida.libre) * BOOM.caida.dano);
        aviso('aterriza', { m, caida: m.caida });
        if (n > 0) { herido(m, n, null); aviso('caida', { m, n, frase: BOOM.frases.caida[Math.floor(P.az() * 2)] }); }
      }
    }
    return quieto;
  }
  function cierraTurno() {
    const m = P.actual;
    if (m.vivo) m.retraso += C.retraso + (P.tiroUsado ? m.def.tiros[m.tiro].retraso : BOOM.turno.penalizacion) + (m.extra || 0) + P.usado * C.segundoDeRetraso;
    empiezaTurno(false);
  }
  // el orden de los próximos turnos para la barra: los vivos por retraso (el que va ahora, primero)
  function orden() { return vivos().sort((a, b) => a.retraso - b.retraso || a.id - b.id); }

  return { usaObjeto, puedePartir, t2Listo, nueva, parar: () => { P = null; }, listo, mueve, apunta, fija, eligeTiro, dispara, pasa, paso, orden, get: () => P, sucesos: () => { const s = P.sucesos; P.sucesos = []; return s; } };
})();

;
// Fans of Boom · HABILIDADES: los efectos propios de cada móvil que no caben en un tiro normal. El barrido orbital, el gatito pegajoso,
// el muro del Gato gordo, la raid (humo y avión al turno siguiente), el rayo en cadena, el martillazo que empuja y la llamada de
// artillería. partida.js les pasa lo que necesitan (K: la partida, estalla, aviso, vivos, masCerca). Sin DOM.
'use strict';
const HABILIDADES = (() => {
  const C = BOOM.movil, DT = BOOM.paso, W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
  const golpe = (p, x, demora, estilo, def) => ({ tipo: 'golpe', x: clamp(x, 4, W - 4), demora, demora0: demora, estilo, def, dueno: p.dueno, alto: p.alto, ang: p.ang, t: 0, traza: [], hecho: false });
  const dir = (p, dueno) => Math.sign(p.vx) || dueno.dir;

  // el proyectil ha tocado algo: si su efecto es de aquí, se encarga y devuelve true
  function impacto(K, p, ef, fin, dueno) {
    const P = K.P;
    switch (ef.tipo) {
      case 'barrido': {   // el rayo baja donde ha caído el dardo y arrastra por el suelo hacia delante
        K.estalla(p.x, p.y, p.def, p);
        P.proys.push({ tipo: 'barrido', x: p.x, y: p.y, dir: dir(p, dueno), queda: ef.largo, cuenta: ef.cada, dueno: p.dueno, alto: p.alto, ang: p.ang, t: 0, traza: [], demora: 0.3, hecho: false,
          def: { forma: 'rayo', radio: ef.radio, crater: ef.crater, dano: ef.dano + (ef.porCarga || 0) * (p.carga || 0) }, ef });
        K.aviso('barrido', { x: p.x, y: p.y }); return true;
      }
      case 'pega': {   // se queda pegado (al rival, si le ha dado) y espera al siguiente turno de quien lo tiró
        const m = fin.tipo === 'movil' ? P.moviles[fin.movil] : null;
        P.pendientes.push({ tipo: 'pega', dueno: p.dueno, movil: m ? m.id : null, dx: m ? p.x - m.x : 0, dy: m ? p.y - m.y : 0, x: p.x, y: p.y,
          def: { forma: 'gatito', radio: ef.radio, crater: ef.crater, dano: ef.dano }, alto: p.alto, ang: p.ang });
        K.aviso('pega', { x: p.x, y: p.y, m }); return true;
      }
      case 'muro': {   // aplasta y se queda tumbado: un muro nuevo de terreno
        K.estalla(p.x, p.y, p.def, p);
        const y = Math.min(TERRENO.suelo(p.x, p.y - 20), H - 10) - ef.alto * 0.55;
        TERRENO.pon(p.x, y, ef.ancho, ef.alto, 'gato');
        for (const v of K.vivos()) if (TERRENO.solido(v.x, v.y - 2)) { let yy = v.y; while (yy > 0 && TERRENO.solido(v.x, yy - 1)) yy--; v.y = yy; }   // quien quede dentro, encima
        K.aviso('muro', { x: p.x, y }); return true;
      }
      case 'raid': {   // el humo marca el sitio; el avión pasa al empezar el siguiente turno de quien lo tiró
        K.estalla(p.x, p.y, p.def, p);
        P.pendientes.push({ tipo: 'raid', dueno: p.dueno, x: p.x, y: p.y, dir: dir(p, dueno), ef });
        K.aviso('humo', { x: p.x, y: p.y }); return true;
      }
      case 'cadena': {   // un trueno donde cae y luego salta al rival más cercano que no haya recibido ya, cada vez más flojo
        K.estalla(p.x, p.y, p.def, p);
        const def = k => ({ forma: 'trueno', radio: ef.radio, crater: ef.crater, dano: Math.round(ef.dano * Math.pow(ef.baja, k)) });
        P.proys.push(golpe(p, p.x, 0.35, 'trueno', def(0)));
        let x = p.x; const tocados = K.vivos().filter(v => v.equipo !== dueno.equipo && Math.abs(v.x - p.x) < ef.radio + C.radio);
        for (let k = 1; k <= ef.saltos; k++) {
          const e = K.vivos().filter(v => v.equipo !== dueno.equipo && !tocados.includes(v) && Math.abs(v.x - x) <= ef.alcance).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
          if (!e) break;
          tocados.push(e); P.proys.push(Object.assign(golpe(p, e.x, 0.35 + k * 0.4, 'trueno', def(k)), { desde: x })); x = e.x;
        }
        return true;
      }
      case 'empuje': {   // martillazo: explota y empuja lejos a todos los que pille, menos a quien lo tira
        K.estalla(p.x, p.y, p.def, p);
        const lista = [];
        for (const v of K.vivos()) {
          if (v === dueno) continue;
          const d = Math.hypot(v.x - p.x, v.y - C.centro - p.y); if (d > ef.alcance) continue;
          lista.push({ id: v.id, queda: (v.x >= p.x ? 1 : -1) * Math.max(60, ef.fuerza * (1 - d / ef.alcance)) });
        }
        if (lista.length) P.proys.push({ tipo: 'empuje', x: p.x, y: p.y, lista, dueno: p.dueno, t: 0, traza: [], demora: 0.1, hecho: false, def: p.def });
        K.aviso('empuje', { x: p.x, y: p.y, n: lista.length }); return true;
      }
      case 'artilleria': {   // ¡Acción!: los obuses caen a lo ancho, uno tras otro, desde detrás de quien dispara
        K.estalla(p.x, p.y, p.def, p);
        const d = dir(p, dueno), def = { forma: 'obus', cae: true, radio: ef.radio, crater: ef.crater, dano: ef.dano }, T = 1.1;
        for (let i = 0; i < ef.n; i++) {
          const x = clamp(p.x + d * (i / (ef.n - 1) - 0.5) * ef.ancho, 10, W - 10), y0 = -80, x0 = x - d * 360, yg = TERRENO.suelo(x, 0);
          const q = FISICA.nuevo(x0, y0, (x - x0) / T, (yg - y0 - 0.5 * BOOM.gravedad * T * T) / T, 0, null, p.dueno, 0, def);
          q.demora = 0.45 + i * ef.cada; P.proys.push(q);
        }
        K.aviso('accion', { x: p.x, y: p.y }); return true;
      }
    }
    return false;
  }

  // un paso de lo que no es un proyectil normal; devuelve true al acabar
  function vuela(K, p) {
    if (p.tipo === 'barrido') {
      const s = p.ef.vel * DT; p.x += p.dir * s; p.queda -= s; p.cuenta += s; p.t += DT;
      if (p.x < 2 || p.x > W - 2) return true;
      p.y = TERRENO.suelo(p.x, 0);
      if (p.cuenta >= p.ef.cada && p.y < H) { p.cuenta = 0; K.estalla(p.x, p.y, p.def, p); }
      return p.queda <= 0;
    }
    if (p.tipo === 'empuje') {   // los empujados se deslizan por el suelo (si se acaba el suelo, siguen y luego caen)
      let quedan = false; p.t += DT;
      for (const e of p.lista) {
        const v = K.P.moviles[e.id]; if (!v.vivo || !e.queda) continue;
        const s = Math.sign(e.queda) * Math.min(Math.abs(e.queda), 480 * DT), nx = clamp(v.x + s, 14, W - 14);
        if (TERRENO.solido(nx, v.y - 34) || nx === v.x) { e.queda = 0; continue; }   // choca con una pared
        v.x = nx; e.queda -= s; quedan = quedan || Math.abs(e.queda) > 0.5;
        for (let y = Math.floor(v.y - 30); y <= v.y + 4; y++) if (TERRENO.solido(v.x, y)) { v.y = y; break; }
      }
      return !quedan;
    }
    if (p.tipo === 'avion') {   // el avión de la raid cruza y suelta las bombas cuando pasa por encima del humo
      p.x += p.dir * 760 * DT; p.t += DT;
      const ef = p.ef;
      while (p.soltadas < ef.n && (p.x - (p.blanco - p.dir * ef.ancho / 2)) * p.dir >= p.soltadas * ef.ancho / (ef.n - 1)) {
        const q = FISICA.nuevo(p.x, p.y + 20, p.dir * 160, 60, 0, null, p.dueno, 0, { forma: 'bomba', cae: true, radio: ef.radio, crater: ef.crater, dano: ef.dano });
        K.P.proys.push(q); p.soltadas++;
      }
      return (p.x - p.blanco) * p.dir > ef.ancho / 2 + 900;
    }
    if (p.tipo === 'pegado') {   // el gatito pegajoso, a punto de explotar: parpadea un momento y estalla
      p.t += DT; if (p.t < 0.6) return false;
      K.estalla(p.x, p.y, p.def, p); return true;
    }
    return true;
  }

  // al empezar el turno de m: explotan sus gatitos pegajosos y llegan sus raids. Devuelve true si hay algo que ver antes de apuntar
  function alEmpezar(K, m) {
    const P = K.P, mios = P.pendientes.filter(n => n.dueno === m.id); if (!mios.length) return false;
    P.pendientes = P.pendientes.filter(n => n.dueno !== m.id);
    for (const n of mios) {
      if (n.tipo === 'pega') {
        const v = n.movil != null ? P.moviles[n.movil] : null, x = v && v.vivo ? v.x + n.dx : n.x, y = v && v.vivo ? v.y + n.dy : n.y;
        P.proys.push({ tipo: 'pegado', x, y, def: n.def, dueno: m.id, alto: false, ang: 0, t: 0, traza: [], demora: 0, hecho: false });
      } else if (n.tipo === 'raid') {
        P.proys.push({ tipo: 'avion', x: n.x - n.dir * (n.ef.ancho / 2 + 900), y: Math.max(60, TERRENO.suelo(n.x, 0) - 330), dir: n.dir, blanco: n.x, soltadas: 0, ef: n.ef, dueno: m.id, alto: false, ang: 0, t: 0, traza: [], demora: 0.2, hecho: false, def: { forma: 'avion' } });
        K.aviso('raid', { m });
      }
    }
    return true;
  }
  // dónde está ahora cada cosa que espera (el gatito va pegado al rival), para dibujarla
  function donde(P, n) { const v = n.movil != null ? P.moviles[n.movil] : null; return v && v.vivo ? { x: v.x + n.dx, y: v.y + n.dy } : { x: n.x, y: n.y }; }
  return { impacto, vuela, alEmpezar, donde };
})();

;
// Fans of Boom · Novedades: el registro de versiones (publicar.py busca aquí la entrada de cada versión; la web la enseña en ACTUALIZACIONES).
'use strict';
const NEWS = [
  { v: '0.4.29', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.4.28', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.4.27', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.4.26', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.4.25', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.4.24', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.4.23', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.4.22', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.4.21', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.4.20', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.4.19', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.4.18', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.4.17', real: ["<b>MEJORAS POR DENTRO</b>: los prototipos se mudan a su sitio definitivo en la web (las direcciones viejas te siguen llevando) y retoques en los sistemas internos."], joke: ["Microblizz ha mudado todos sus juegos de carpeta. Las cajas siguen en el pasillo y nadie sabe de quién es la grapadora."] },
  { v: '0.4.16', real: ["<b>MEJORAS POR DENTRO</b>: una etiqueta «PROTOTIPO» en el borde que lleva a la ficha del juego para votarlo, mejoras en la pestaña de comentarios y retoques en los sistemas internos."], joke: ["Microblizz ha pegado una etiqueta de PROTOTIPO en la bomba y Phony ha preguntado si eso la hace menos explosiva."] },
  { v: '0.4.15', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se retira siempre a tiempo y los roles de la cuenta se leen de un solo sitio."], joke: ["Microblizz ha apagado la luz de la pantalla de carga y Phony se ha quedado dentro para ver si volvía a encenderse."] },
  { v: '0.4.14', real: ["<b>MEJORAS POR DENTRO</b>: el panel de pruebas se abre según el rol de tu cuenta y se puede copiar la versión y el idioma del juego."], joke: ["Microblizz ha repartido llaves del taller por rol y Phony ha pedido la del cuarto de las escobas."] },
  { v: '0.4.13', real: ["<b>CARGA MÁS LIMPIA</b>: la pantalla de carga sale al instante, las letras las servimos nosotros (ya no se pide nada a Google) y, si una pieza no llega, el aviso dice cuál."], joke: ["Microblizz ha despedido a Google de las letras y Phony ha preguntado si ahora las escribimos a mano."] },
  { v: '0.4.12', real: ["<b>PANTALLA DE CARGA</b>: el juego se tapa con una pantalla de carga hasta que todo ha cargado, para que no veas nada a medias."], joke: ["Microblizz ha puesto una cortina para que no veas cómo se monta el escenario y Phony ha pedido entrar detrás."] },
  { v: '0.4.11', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha engrasado el motor otra vez y Phony ha preguntado si ahora corre más rápido."] },
  { v: '0.4.10', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha afinado las tuercas del motor y Phony ha preguntado si eso se come."] },
  { v: '0.4.9', real: ["<b>MEJORAS POR DENTRO</b>: el recuento anónimo de jugadores conectados ya no cuenta a los bots de las pruebas internas."], joke: ["Microblizz ha dejado de contar a los bots de pruebas como jugadores y Phony ha pedido que cuenten por lo menos como público."] },
  { v: '0.4.8', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de inicio con el logo del estudio sale siempre al abrir el juego, y arreglos en los sistemas internos."], joke: ["Microblizz ha puesto su logo en la puerta de entrada. Phony ha puesto un felpudo con el suyo."] },
  { v: '0.4.7', real: ["<b>CARA NUEVA</b>: el juego estrena icono con sus iniciales y, al abrirlo, sale la pantalla de inicio con el logo del estudio, Fans Of Games."], joke: ["Microblizz ha intentado registrar las iniciales del juego a su nombre. Phony ya ha pedido unas para él."] },
  { v: '0.4.6', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido salir con su mejor perfil."] },
  { v: '0.4.5', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ya saben la hora del juego (se puede poner a mano en las pruebas) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha puesto un reloj en el cráter y Phony lo ha adelantado para llegar antes a la explosión."] },
  { v: '0.4.4', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido que salga con su mejor perfil."] },
  { v: '0.4.3', real: ["<b>VOLUMEN POR SEPARADO</b>: en Opciones hay una barra para los efectos y otra para la música, las mismas que el resto de juegos."], joke: ["Microblizz ha bajado la música del cráter y Phony ha subido las explosiones."] },
  { v: '0.4.2', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes guardan lo pendiente cuando no hay red y lo mandan al volver, y la hora ya sale del servidor."], joke: ["Microblizz ha puesto el cráter en cola de espera y Phony ya está haciendo sitio."] },
  { v: '0.4.1', real: ["<b>MEJORAS POR DENTRO</b>: los anuncios tienen una capa común más ordenada (siguen apagados mientras no se abran) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha colocado un cartel de patrocinador en el cráter y Phony ha preguntado si cobra por impacto."] },
  { v: '0.4.0', real: ["<b>CADA MÓVIL, SU HABILIDAD</b>: ya no hay dos móviles con el mismo tiro. Nuevos: el Barrido orbital de la Antena, el Gatito pegajoso (se pega y explota en tu siguiente turno) y el Gato gordo que se queda de muro, la Raid de la Carroza (humo ahora, avión bombardero en tu siguiente turno), el Rayo en cadena y el Martillazo que empuja del Carro de guerra, y la llamada de artillería ¡Acción! de la Grúa. En el Garaje, toca el icono de un tiro para ver un vídeo cortito de lo que hace."], joke: ["Phony ha cobrado el avión de la raid por horas. Microblizz ha grabado los vídeos del Garaje con el móvil en vertical."] },
  { v: '0.3.1', real: ["<b>TIROS MÁS CLAROS</b>: cada tiro tiene su icono, que dice lo que hace (en el Garaje y en los botones), y el SS va en su propio botón con su marca. El Tiro 2 ya no se puede usar dos turnos seguidos. Los tiros que van bajo tierra (la Calavera fantasma y el Taladro) suben flotando haciendo una curva y explotan al salir del suelo, por donde sea: cuanto más rápido entran, más hondo bajan. Todos los tiros notan el viento, también el que marca dónde cae un rayo."], joke: ["Phony ha pedido cobrar por cada icono. Microblizz ha dibujado el suyo: es un dedo mojado señalando el viento."] },
  { v: '0.3.0', real: ["<b>MAPAS CON CARÁCTER</b>: ocho mapas, uno por cada mundo de las campañas de Rumble (las Oficinas, la Madriguera, el Cementerio de juegos, el Plató abandonado, el Olimpo, el Sector Neón, la LAN Party y el Sótano), cada uno con su fondo, su suelo, lo que hay enterrado y objetos que saltan por los aires o se caen si cavas debajo. Papeles, hojas y lluvia van con el viento. Además: ENTRENAMIENTO contra una diana con las dos líneas del tiro (sin viento y con viento) y ayuda FÁCIL por jugador."], joke: ["Microblizz ha bajado al Sótano a por una caja y ha vuelto con un mapa. Phony pregunta quién paga la luz del Sector Neón."] },
  { v: '0.2.0', real: ["<b>UN MÓVIL POR FACCIÓN</b>: nueve móviles nuevos (de Animales Locos a Cultura Pop), cada uno con su dibujo, su proyectil, su estela y su explosión. Lo que más pega, menos agujero hace. Tiros nuevos: racimos, rebotes, rayos desde el cielo, un tren, minas que andan y un satélite que comparten todos los que llevan la Antena orbital. Elige móvil en el nuevo Garaje."], joke: ["Phony ha intentado cobrar alquiler por el satélite. Microblizz dice que los nueve móviles son el mismo con otra pegatina."] },
  { v: '0.1.0', real: ["<b>PRIMER PROTOTIPO</b>: artillería por turnos con viento, terreno que se rompe y seis móviles con su Tiro Especial, eventos de mapa y objetos. Se juega pasándose el aparato (1 contra 1 o dobles) o contra la IA."], joke: ["Microblizz ha medido el viento con el dedo mojado. Phony ha pedido que el viento tribute."] },
];

;
// Fans of Boom · EFECTOS: lo que solo es adorno de la partida. Explosiones, chispas, textos que suben, temblor de pantalla, y los sonidos
// que van con los sucesos de PARTIDA. Nada de esto cambia el resultado de la partida (la simulación no lo mira).
'use strict';
const EFECTOS = (() => {
  const FX = { bolas: [], chispas: [], textos: [], temblor: 0, cartel: null };
  const color = m => BOOM.equipos[m.equipo].color;
  const GOLPE_SON = { rayo: 'plasma', trueno: 'zap', gato: 'slam', pie: 'slam', taladro: 'clank' };
  function reinicia() { FX.bolas.length = FX.chispas.length = FX.textos.length = 0; FX.temblor = 0; FX.cartel = null; }
  let palabraT = 0;
  function boom(x, y, r, movil, tono) {   // la explosión con el aspecto de la facción del móvil que la tira (estelas.js)
    const e = ESTELAS.de(movil);
    FX.bolas.push({ x, y, r, t: 0, dur: 0.55, col: tono ? ['#fff3b0', tono] : e.bola });
    for (let i = 0; i < (REDUCED ? 8 : 18 + r / 4); i++) {
      const a = Math.random() * 6.2832, v = 80 + Math.random() * 320;
      FX.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, dur: 0.5 + Math.random() * 0.7, c: tono || e.trozos[i % e.trozos.length], s: 2 + Math.random() * 4, k: tono ? '' : e.k, giro: Math.random() * 6, vg: (Math.random() - 0.5) * 16 });
    }
    if (e.palabra && !tono && r >= 40 && palabraT <= 0) { palabraT = 0.8; texto(tr(e.palabra), x, y - r - 10, e.trozos[0], 24, 1.4); }
    FX.temblor = Math.max(FX.temblor, Math.min(14, 3 + r / 8));
  }
  function texto(s, x, y, c, tam, dur) { FX.textos.push({ s, x, y, c: c || '#fff', tam: tam || 22, t: 0, dur: dur || 1.3 }); }

  // los sucesos de la partida -> efectos y sonidos
  function procesa(sucesos) {
    for (const s of sucesos) {
      if (s.t === 'disparo') { play(ESTELAS.de(s.m.def.id).tiro || 'gun'); play('gun', 0.6); }
      else if (s.t === 'explosion') { boom(s.x, s.y, Math.max(s.c, s.r * 0.8), s.movil); play(GOLPE_SON[s.forma] || 'boom'); }
      else if (s.t === 'satelite') { play(s.gasta != null ? 'plasma' : 'blink'); if (s.gasta == null) texto(tr('Satélite {n}/{m}', { n: s.carga, m: BOOM.satelite.max }), PINTAR.CAM.x + PINTAR.V.w / 2, PINTAR.CAM.y + 110, '#7cf0ff', 22, 1.4); }
      else if (s.t === 'racimo' || s.t === 'parte') play('pop');
      else if (s.t === 'tren') { play('horn'); texto(tr('¡Hype Train!'), s.x, s.y - 50, '#ff4bd8', 26, 1.6); }
      else if (s.t === 'mina') play('clank');
      else if (s.t === 'pega') { play('pop'); texto(tr(s.m ? '¡Pegado!' : 'Se ha pegado al suelo'), s.x, s.y - 40, '#ff8fb8', 22, 1.4); }
      else if (s.t === 'muro') { play('slam'); texto(tr('¡Muro de gato!'), s.x, s.y - 70, '#ffb347', 24, 1.6); }
      else if (s.t === 'humo') { play('poof'); texto(tr('Raid en camino'), s.x, s.y - 60, '#e9a6ff', 22, 1.6); }
      else if (s.t === 'raid') { play('horn'); texto(tr('¡Llega la raid!'), PINTAR.CAM.x + PINTAR.V.w / 2, PINTAR.CAM.y + 140, '#e9a6ff', 30, 1.8); }
      else if (s.t === 'empuje') { play('slam'); if (s.n) texto(tr('¡Martillazo!'), s.x, s.y - 60, '#fff3b0', 26, 1.4); }
      else if (s.t === 'accion') { play('go'); texto(tr('¡Acción!'), s.x, s.y - 70, '#ffcb3d', 32, 1.6); }
      else if (s.t === 'barrido') play('plasma');
      else if (s.t === 'glitch') { play('blink'); boom(s.x0, s.y0, 16, '', '#7cf0ff'); boom(s.x, s.y, 16, '', '#d84a3a'); texto(tr('¡Glitch!'), s.x, s.y - 30, '#7cf0ff', 22, 1.2); }
      else if (s.t === 'minaRota') { boom(s.x, s.y - 6, 18, '', '#ffcb3d'); play('poof'); }
      else if (s.t === 'minas') { play('go'); texto(tr('¡Acción! Los extras se mueven'), s.m.x, s.m.y - 90, '#ffcb3d', 22, 1.8); }
      else if (s.t === 'fuera') { texto(tr('Fuera'), clamp(s.x, 40, BOOM.mundo.ancho - 40), clamp(s.y, 30, BOOM.mundo.alto - 40), '#cdb9ea', 22); play('womp'); }
      else if (s.t === 'dano') texto('-' + s.n, s.m.x, s.m.y - 60, s.bono ? '#ffcb3d' : '#ff4b5c', s.bono ? 34 : 26, 1.5);
      else if (s.t === 'bono') {
        play('levelup'); FX.cartel = { s: tr(s.bono === 'cielo' ? BOOM.altura.cieloTxt : BOOM.altura.altoTxt), frase: tr(s.frase), t: 0, dur: 2.2 };
      }
      else if (s.t === 'caida') { play('slam'); texto(tr(s.frase), s.m.x, s.m.y - 90, '#ffe9c6', 18, 2); }
      else if (s.t === 'muerte') { boom(s.m.x, s.m.y - 14, 70, '', color(s.m)); play('despido'); texto(tr('{n} fuera', { n: s.m.nombre }), s.m.x, s.m.y - 80, '#fff', 26, 2); }
      else if (s.t === 'tiempo') { play('womp'); texto(tr('Se acabó el tiempo'), s.m.x, s.m.y - 70, '#ffe9c6', 24, 1.6); }
      else if (s.t === 'evento') { play('summon'); texto(tr(s.ev.def.nombre) + '!', PINTAR.CAM.x + PINTAR.V.w / 2, PINTAR.CAM.y + 140, '#e9a6ff', 34, 2.4); }
      else if (s.t === 'objeto') { play('heal'); texto(tr(BOOM.objetos.lista[s.id].nombre), s.m.x, s.m.y - 80, '#9be58a', 22, 1.4); }
      else if (s.t === 'acierto') { play('levelup'); texto(tr('¡Diana!'), s.m.x, s.m.y - 100, '#ffcb3d', 30, 1.6); }
      else if (s.t === 'bungee') { play('blink'); texto(tr('¡Bungee!'), s.m.x, s.m.y - 80, '#9be58a', 26, 1.6); }
      else if (s.t === 'aterriza' && s.caida > 40) play('land');
    }
  }
  function avanza(dt) {
    for (const l of [FX.bolas, FX.textos]) for (let i = l.length - 1; i >= 0; i--) { l[i].t += dt; if (l[i].t >= l[i].dur) l.splice(i, 1); }
    for (let i = FX.chispas.length - 1; i >= 0; i--) {
      const s = FX.chispas[i]; s.t += dt; s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.giro += s.vg * dt;
      if (s.t >= s.dur) FX.chispas.splice(i, 1);
    }
    FX.temblor = Math.max(0, FX.temblor - dt * 28); palabraT -= dt;
    if (FX.cartel && (FX.cartel.t += dt) >= FX.cartel.dur) FX.cartel = null;
  }
  // se pintan en coordenadas del mundo (cx, cy = esquina de la cámara)
  function pinta(c, cx, cy) {
    for (const b of FX.bolas) {
      const k = b.t / b.dur, r = b.r * (0.5 + 0.7 * Math.sqrt(k));
      c.globalAlpha = 1 - k; c.fillStyle = b.col[0]; c.beginPath(); c.arc(b.x - cx, b.y - cy, r, 0, 6.2832); c.fill();
      c.fillStyle = b.col[1]; c.beginPath(); c.arc(b.x - cx, b.y - cy, r * 0.72, 0, 6.2832); c.fill();
      c.lineWidth = 4; c.strokeStyle = OL; c.beginPath(); c.arc(b.x - cx, b.y - cy, r, 0, 6.2832); c.stroke();
    }
    for (const s of FX.chispas) { c.globalAlpha = 1 - s.t / s.dur; ESTELAS.trozo(c, s.k, s.x - cx, s.y - cy, s.s, s.c, s.giro); }
    c.globalAlpha = 1;
    for (const t of FX.textos) {
      const k = t.t / t.dur; c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      PINTAR_TXT(c, t.s, t.x - cx, t.y - cy - k * 40, t.tam, t.c);
    }
    c.globalAlpha = 1;
  }
  return { FX, reinicia, procesa, avanza, pinta, boom, texto };
})();

;
// Fans of Boom · ESCENARIO: lo que da carácter a cada mapa. El cielo y el fondo por capas (con paralaje), la textura del suelo con lo que
// hay enterrado, los objetos de la superficie (se rompen con las explosiones y caen si se cava debajo) y el ambiente (papeles, hojas,
// lluvia… que se mueven con el viento). Cada mapa pinta lo suyo en escenarios-*.js (ESCENARIOS[id]). Solo dibujo: nada cambia la partida.
'use strict';
const ESCENARIOS = {};
const ESC = {   // ayudas de dibujo para los escenarios, con el contorno grueso de la serie
  T: 6.2832,
  caja(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); rrPath(c, x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); c.stroke(); },
  bola(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.stroke(); },
  poli(c, pts, col, sinBorde) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[i], pts[i + 1])); c.closePath(); c.fill(); if (!sinBorde) c.stroke(); },
  raya(c, pts, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[i], pts[i + 1])); c.stroke(); },
  txt(c, s, x, y, tam, col) {   // un letrero pequeño: contorno fino para que se lea aunque sea chico
    c.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = Math.max(2, tam / 4); c.strokeStyle = OL; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
  },
  borde(c, w) { c.strokeStyle = OL; c.lineWidth = w || 3; c.lineJoin = 'round'; c.lineCap = 'round'; },
  // la superficie como camino (para las capas del suelo): de izquierda a derecha, desplazada dy hacia abajo
  traza(c, sup, dy) { const W = BOOM.mundo.ancho; c.beginPath(); for (let x = 0; x < W; x += 2) (x ? c.lineTo(x, sup[x] + dy) : c.moveTo(x, sup[x] + dy)); },
  // pone cosas enterradas al azar por todo el suelo: f(c, x, y, az) con (x, y) bajo la superficie, entre «de» y «a» píxeles de hondo
  entierra(c, az, sup, n, de, a, f) {
    const W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
    for (let i = 0; i < n; i++) {
      const x = 20 + az() * (W - 40), s = sup[Math.floor(x)]; if (s >= H) continue;
      const y = s + de + az() * (a - de); if (y > H - 10) continue;
      c.save(); c.translate(x, y); c.rotate((az() - 0.5) * 1.6); f(c, az); c.restore();
    }
  },
  // un ladrillo o bloque repetido en filas que siguen la profundidad (sin contorno, para no saturar)
  filas(c, y0, alto, ancho, desfase, col, grosor) {
    const W = BOOM.mundo.ancho, H = BOOM.mundo.alto; c.strokeStyle = col; c.lineWidth = grosor || 2; c.beginPath();
    for (let y = y0, f = 0; y < H; y += alto, f++) { c.moveTo(0, y); c.lineTo(W, y); for (let x = (f % 2) * desfase; x < W; x += ancho) { c.moveTo(x, y); c.lineTo(x, y + alto); } }
    c.stroke();
  },
};
const ESCENARIO = (() => {
  const W = BOOM.mundo.ancho, H = BOOM.mundo.alto, T = ESC.T;
  let E = null, mapa = null, props = [], capas = [], amb = [], antes = { x: 0, y: 0 };

  function crea(m, semilla, salidas, sup) {   // lo llama TERRENO.crea con la superficie ya hecha (solo en el navegador)
    mapa = m; E = ESCENARIOS[m.id] || null; props = []; amb = []; capas = [];
    if (!E) return;
    const az = mulberry32((semilla ^ 0x5bd1e995) >>> 0);
    for (const L of E.capas || []) {   // las capas del fondo se pintan una vez, del ancho que recorre la cámara con su paralaje
      const w = Math.ceil(960 + (W - 960) * L.par) + 8, cv = document.createElement('canvas'); cv.width = w; cv.height = H;
      const c = cv.getContext('2d'); ESC.borde(c); L.pinta(c, w, az, m); capas.push({ cv, par: L.par });
    }
    const [a, b] = (E.hueco || [70, 160]).map(v => v * 0.7);   // cuánto hay entre objeto y objeto
    for (let x = 40 + az() * a; x < W - 40; x += a + az() * (b - a)) {
      const xi = Math.floor(x), i0 = Math.max(0, xi - 16), i1 = Math.min(W - 1, xi + 16);
      if (salidas.some(s => Math.abs(s - x) < 60) || sup[xi] >= H || sup[i0] >= H || sup[i1] >= H) continue;
      const pend = (sup[i1] - sup[i0]) / (i1 - i0); if (Math.abs(pend) > 0.9) continue;
      const tipo = E.reparto[Math.floor(az() * E.reparto.length)], d = E.props[tipo];
      props.push({ d, x, y: TERRENO.suelo(x, sup[xi] - 4), ang: Math.atan(pend) * 0.7, f: d.fijo || az() < 0.5 ? 1 : -1, v: az(), s: 0.85 + az() * 0.3, vy: 0, fase: az() * T });
    }
    props.sort((p, q) => (p.d.atras ? 0 : 1) - (q.d.atras ? 0 : 1));
  }
  // la textura del suelo y su capa de arriba, dentro del dibujo del terreno (ya en modo source-atop): devuelve false si el mapa no tiene
  function suelo(c, az, sup) { if (!E || !E.suelo) return false; c.save(); ESC.borde(c); E.suelo(c, az, sup, mapa); c.restore(); return true; }
  function capa(c, az, sup) { if (!E || !E.capa) return false; c.save(); ESC.borde(c); E.capa(c, az, sup, mapa); c.restore(); return true; }

  function rompe(x, y, r) {   // una explosión: lo que pilla salta en pedazos; lo demás cae luego si se queda sin suelo
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i], R = (p.d.r || 18) * p.s;
      if (Math.hypot(p.x - x, p.y - R - y) > r + R) continue;
      props.splice(i, 1);
      const cols = p.d.trozos || ['#8a7a9a'];
      if (typeof EFECTOS !== 'undefined') for (let j = 0; j < (REDUCED ? 4 : 10); j++) {
        const a = -Math.PI * (0.1 + Math.random() * 0.8), v = 140 + Math.random() * 260;
        EFECTOS.FX.chispas.push({ x: p.x, y: p.y - R, vx: Math.cos(a) * v + (p.x - x) * 2, vy: Math.sin(a) * v, t: 0, dur: 0.6 + Math.random() * 0.6, c: cols[j % cols.length], s: 3 + Math.random() * 4, k: p.d.k || 'tecla', giro: Math.random() * 6, vg: (Math.random() - 0.5) * 14 });
      }
    }
  }
  function cae(p, dt) {   // si se ha cavado debajo, el objeto cae hasta el suelo nuevo (o al vacío)
    if (TERRENO.solido(p.x, p.y) || TERRENO.solido(p.x, p.y + 2)) return true;
    p.vy = Math.min(900, p.vy + 900 * dt); const ny = p.y + p.vy * dt, g = TERRENO.suelo(p.x, p.y);
    if (g <= ny) { p.y = g; p.vy = 0; p.ang *= 0.5; } else p.y = ny;
    return p.y < H + 80;
  }
  function objetos(c, CAM, t, dt, atras) {   // atras = los que van detrás del suelo (medio enterrados); el resto, delante
    const V = PINTAR.V;
    if (atras) for (let i = props.length - 1; i >= 0; i--) if (!cae(props[i], dt)) props.splice(i, 1);   // una vez por fotograma
    for (const p of props) {
      if (!!p.d.atras !== atras) continue;
      const x = p.x - CAM.x, y = p.y - CAM.y; if (x < -140 || x > V.w + 140 || y < -200 || y > V.h + 200) continue;
      c.save(); c.translate(x, y + (p.d.hunde || 2)); c.rotate(p.ang); c.scale(p.s * p.f, p.s); ESC.borde(c); p.d.pinta(c, p, t); c.restore();
    }
  }

  function fondo(c, V, CAM, t) {   // false si el mapa no tiene escenario (entonces pintar.js pone el cielo de siempre)
    if (!E) return false;
    const g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, mapa.cielo[0]); g.addColorStop(1, mapa.cielo[1]);
    c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
    c.save(); ESC.borde(c); if (E.cielo) E.cielo(c, V, CAM, t); c.restore();
    for (const L of capas) c.drawImage(L.cv, Math.round(-CAM.x * L.par), Math.round(-CAM.y * L.par));
    if (E.vivo) { c.save(); ESC.borde(c); E.vivo(c, V, CAM, t); c.restore(); }
    return true;
  }
  function ambiente(c, V, CAM, t, dt, viento) {   // partículas en pantalla que se quedan en su sitio del mundo y se mueven con el viento
    if (!E || !E.amb || REDUCED) return;
    const A = E.amb, n = V.w < 700 ? Math.ceil(A.n * 0.6) : A.n;
    while (amb.length < n) { const p = { x: Math.random() * V.w, y: Math.random() * V.h, z: 0.6 + Math.random() * 0.8, v: Math.random(), f: Math.random() * T }; A.nace(p, V, true); amb.push(p); }
    amb.length = n;
    const dx = CAM.x - antes.x, dy = CAM.y - antes.y; antes = { x: CAM.x, y: CAM.y };
    c.save(); ESC.borde(c, 2);
    for (const p of amb) {
      p.x -= dx * p.z; p.y -= dy * p.z; A.mueve(p, dt, viento, t);
      if (p.x < -40) p.x += V.w + 80; else if (p.x > V.w + 40) p.x -= V.w + 80;
      if (p.y > V.h + 40 || p.y < -60) A.nace(p, V, false);
      A.pinta(c, p, t);
    }
    c.restore();
  }

  // la miniatura de un mapa para preparar la partida: su cielo, su fondo, un trozo de suelo con su textura y unos cuantos objetos
  const minis = {};
  function miniatura(m) {
    if (minis[m.id]) return minis[m.id];
    const e = ESCENARIOS[m.id], cv = document.createElement('canvas'); cv.width = 300; cv.height = 112;
    const c = cv.getContext('2d'), k = cv.height / 620, sup = new Float32Array(W), az = mulberry32(7);
    c.scale(k, k); c.translate(0, -280);
    const g = c.createLinearGradient(0, 280, 0, H); g.addColorStop(0, m.cielo[0]); g.addColorStop(1, m.cielo[1]); c.fillStyle = g; c.fillRect(0, 280, W, H);
    if (e) for (const L of e.capas || []) { c.save(); ESC.borde(c); L.pinta(c, W, az, m, true); c.restore(); }
    for (let x = 0; x < W; x++) { let h = H * m.base; m.olas.forEach(([amp, f], i) => { h += amp * 0.6 * Math.sin(T * f * x / W + i * 1.7); }); sup[x] = Math.max(320, Math.min(H - 90, h)); }
    const tv = document.createElement('canvas'); tv.width = W; tv.height = H; const tc = tv.getContext('2d');
    ESC.traza(tc, sup, 0); tc.lineTo(W, H); tc.lineTo(0, H); tc.closePath();
    const r = tc.createLinearGradient(0, 300, 0, H); r.addColorStop(0, m.roca[0]); r.addColorStop(1, m.roca[1]); tc.fillStyle = r; tc.fill();
    tc.globalCompositeOperation = 'source-atop';
    if (e && e.suelo) { tc.save(); ESC.borde(tc); e.suelo(tc, az, sup, m); tc.restore(); }
    if (e && e.capa) { tc.save(); ESC.borde(tc); e.capa(tc, az, sup, m); tc.restore(); } else { tc.strokeStyle = m.hierba; tc.lineWidth = 14; ESC.traza(tc, sup, 0); tc.stroke(); }
    c.drawImage(tv, 0, 0);
    if (e) for (let i = 0; i < 9; i++) {
      const x = 110 + i * 175 + az() * 40, d = e.props[e.reparto[Math.floor(az() * e.reparto.length)]];
      c.save(); c.translate(x, sup[Math.floor(x)] + 2); c.scale(1.5, 1.5); ESC.borde(c); d.pinta(c, { v: az(), fase: 0, s: 1 }, 0); c.restore();
    }
    return (minis[m.id] = cv.toDataURL());
  }
  return { crea, suelo, capa, rompe, objetos, fondo, ambiente, miniatura, cuantos: () => props.length };
})();

;
// Fans of Boom · ESCENARIOS (1 de 4): las Oficinas de Microblizz (moqueta, mesas, la fuente de agua, papeles volando) y la Madriguera
// de los Animales Locos (atardecer, montañas de chatarra, raíces, bellotas y un mapache en cada cubo). Solo dibujo (escenario.js).
'use strict';
(() => {
  const { T, caja, bola, poli, raya } = ESC, W = BOOM.mundo.ancho, H = BOOM.mundo.alto;

  /* ---------------- OFICINAS DE MICROBLIZZ ---------------- */
  ESCENARIOS.oficina = {
    vivo(c, V, CAM, t) {   // los fluorescentes del techo, que parpadean de vez en cuando
      const y = 16 - CAM.y * 0.4; if (y < -30) return;
      for (let x = ((-CAM.x * 0.4) % 260 + 260) % 260 - 260; x < V.w + 260; x += 260) {
        const fallo = Math.sin(t * 23 + x) > 0.97;
        caja(c, x + 40, y, 150, 12, 5, fallo ? '#c9d4dc' : '#fbfdff');
        c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x + 40, y + 12); c.lineTo(x + 190, y + 12); c.lineTo(x + 230, y + 90); c.lineTo(x, y + 90); c.fill();
      }
    },
    capas: [
      { par: 0.16, pinta(c, w, az) {   // la ciudad por la ventana, con bruma
        for (let x = -20; x < w; x += 50 + az() * 70) {
          const bw = 60 + az() * 90, bh = 160 + az() * 320, y = 640 - bh;
          c.fillStyle = az() < 0.5 ? '#a9cbe2' : '#9cc0da'; c.fillRect(x, y, bw, H - y);
          c.fillStyle = '#d8ecfa'; for (let yy = y + 12; yy < 640; yy += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (az() < 0.7) c.fillRect(xx, yy, 8, 11);
          if (az() < 0.3) { c.fillStyle = '#9cc0da'; c.fillRect(x + bw / 2 - 2, y - 40, 4, 40); }
        }
      } },
      { par: 0.4, pinta(c, w, az) {   // la pared de la oficina con sus ventanales, pizarras y cuadros
        c.fillStyle = '#e6d8c2'; c.fillRect(0, 0, w, H);
        c.fillStyle = '#d6c6ae'; for (let y = 0; y < H; y += 46) c.fillRect(0, y, w, 3);
        c.save(); c.globalCompositeOperation = 'destination-out';
        for (let x = 60; x < w; x += 380) c.fillRect(x, 110, 230, 300);
        c.restore();
        for (let x = 60; x < w; x += 380) {   // marcos de los ventanales y lo de la pared entre ellos
          c.strokeStyle = '#7a8aa0'; c.lineWidth = 10; c.strokeRect(x, 110, 230, 300); c.lineWidth = 6; c.beginPath(); c.moveTo(x + 115, 110); c.lineTo(x + 115, 410); c.moveTo(x, 250); c.lineTo(x + 230, 250); c.stroke();
          c.fillStyle = '#cbb89c'; c.fillRect(x - 10, 410, 250, 14);
          const q = x + 268, k = az();
          c.strokeStyle = OL; c.lineWidth = 3;
          if (k < 0.33) {   // pizarra con un gráfico que sube
            caja(c, q, 170, 84, 60, 4, '#fbfbf6'); raya(c, [q + 10, 218, q + 30, 205, q + 48, 210, q + 72, 182], '#2e8bff', 3);
            c.fillStyle = '#ff4b5c'; c.beginPath(); c.moveTo(q + 72, 176); c.lineTo(q + 76, 188); c.lineTo(q + 66, 186); c.fill();
          } else if (k < 0.66) {   // el reloj de la oficina, siempre en las cinco menos cinco
            bola(c, q + 42, 200, 26, '#fff'); raya(c, [q + 42, 200, q + 42, 180], OL, 3); raya(c, [q + 42, 200, q + 36, 186], OL, 3);
          } else {   // el cuadro del empleado del mes
            caja(c, q + 12, 160, 62, 76, 3, '#c79a4a'); c.fillStyle = '#bfe8ff'; c.fillRect(q + 20, 168, 46, 60);
            bola(c, q + 43, 192, 11, '#ffd9a8'); c.fillStyle = OL; c.fillRect(q + 36, 189, 14, 3);
          }
          if (az() < 0.5) {   // una planta alta o un archivador al fondo
            caja(c, q + 20, 470, 46, 110, 4, '#a8b4c0'); for (let y = 482; y < 570; y += 30) { c.fillStyle = '#8a96a2'; c.fillRect(q + 34, y, 18, 5); }
          }
        }
        c.fillStyle = '#b9a688'; c.fillRect(0, 600, w, H);   // el zócalo
      } },
    ],
    suelo(c, az, sup, m) {
      ESC.traza(c, sup, 30); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      ESC.filas(c, 0, 38, 76, 38, 'rgba(70,40,60,.22)', 2);   // baldosas bajo la moqueta
      c.restore();
      c.globalAlpha = 0.55;
      for (let i = 0; i < 12; i++) {   // cables de colores que cruzan el suelo, por debajo de las baldosas
        const col = ['#ff4b5c', '#2e8bff', '#ffcb3d', '#6fd04a'][i % 4], d = 90 + az() * 240, f = 0.006 + az() * 0.01, ph = az() * T, x0 = az() * W, l = 160 + az() * 360;
        c.strokeStyle = col; c.lineWidth = 3; c.beginPath();
        for (let x = x0; x < Math.min(W, x0 + l); x += 8) { const y = sup[Math.floor(x)] + d + Math.sin(x * f + ph) * 12; (x === x0 ? c.moveTo(x, y) : c.lineTo(x, y)); }
        c.stroke();
      }
      c.globalAlpha = 1;
      ESC.entierra(c, az, sup, 150, 30, 330, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.22) { caja(c, -10, -10, 20, 20, 2, ['#2e8bff', '#ff4b5c', '#5b3d8a'][Math.floor(az() * 3)]); c.fillStyle = '#e8eef4'; c.fillRect(-6, -10, 12, 7); c.fillStyle = '#20102c'; c.fillRect(2, -9, 3, 5); }   // disquete
        else if (k < 0.4) { caja(c, -8, -8, 14, 16, 3, '#fff'); c.beginPath(); c.arc(8, 0, 4, -1.4, 1.4); c.stroke(); c.fillStyle = '#6b4a2e'; c.fillRect(-6, -6, 10, 3); }   // taza de café
        else if (k < 0.58) { caja(c, -12, -6, 24, 9, 3, '#5b3d8a'); caja(c, -12, -1, 24, 5, 2, '#3a2a4a'); }   // grapadora
        else if (k < 0.78) { c.fillStyle = '#fbfbf6'; c.fillRect(-9, -12, 18, 24); c.strokeRect(-9, -12, 18, 24); c.fillStyle = '#9aa6b4'; for (let y = -7; y < 10; y += 5) c.fillRect(-6, y, 12, 2); }   // papeles
        else caja(c, -6, -6, 12, 12, 2, '#e8e0d0');   // una tecla suelta
      });
    },
    capa(c, az, sup, m) {   // la moqueta azul de oficina, con sus motitas y el borde de la tarima
      ESC.traza(c, sup, 11); c.strokeStyle = m.hierba; c.lineWidth = 24; c.lineCap = 'butt'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.16)'; for (let x = 0; x < W; x += 7) c.fillRect(x, sup[x] + 4 + (x * 7) % 15, 2, 2);
      ESC.traza(c, sup, 24); c.strokeStyle = '#a07a52'; c.lineWidth = 4; c.stroke();
      ESC.traza(c, sup, 1); c.strokeStyle = '#8a9cd8'; c.lineWidth = 3; c.stroke();
    },
    hueco: [80, 190],
    reparto: ['mesa', 'mesa', 'mesa', 'planta', 'planta', 'fuente', 'silla', 'archivador', 'cafetera', 'cartel'],
    props: {
      mesa: { r: 30, trozos: ['#c79a4a', '#2a2a3a', '#bfe8ff'], pinta(c, p, t) {   // mesa con su monitor encendido
        c.fillStyle = OL; c.fillRect(-30, -22, 4, 22); c.fillRect(26, -22, 4, 22);
        caja(c, -34, -28, 68, 8, 3, '#c79a4a');
        caja(c, -14, -58, 34, 24, 3, '#2a2a3a'); c.fillStyle = Math.sin(t * 2 + p.v * 9) > -0.8 ? '#7ad8ff' : '#fff'; c.fillRect(-11, -55, 28, 18);
        c.fillStyle = '#ff7a1a'; c.fillRect(-4, -50, 8, 8); c.fillStyle = OL; c.fillRect(1, -34, 4, 6);
        caja(c, -26, -34, 20, 6, 2, '#e8e0d0'); if (p.v < 0.5) { caja(c, 22, -38, 7, 10, 2, '#fff'); }
      } },
      planta: { r: 20, trozos: ['#5aa83a', '#c0603a'], pinta(c, p, t) {
        const b = Math.sin(t * 1.5 + p.fase) * 0.08;
        for (const [a, l] of [[-0.6, 34], [-0.2, 42], [0.3, 38], [0.7, 30]]) { c.save(); c.translate(0, -18); c.rotate(a + b); poli(c, [0, 0, -7, -l * 0.6, 0, -l, 7, -l * 0.6], '#5aa83a'); c.restore(); }
        poli(c, [-12, -20, 12, -20, 9, 0, -9, 0], '#c0603a');
      } },
      fuente: { r: 26, trozos: ['#7ad8ff', '#e8eef4'], pinta(c, p, t) {   // la fuente de agua, con sus burbujas
        caja(c, -13, -38, 26, 38, 4, '#e8eef4'); caja(c, -4, -30, 8, 6, 2, '#2e8bff');
        caja(c, -12, -70, 24, 34, 9, 'rgba(122,216,255,.85)');
        c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const y = -42 - ((t * 18 + i * 10 + p.v * 30) % 26); c.beginPath(); c.arc(-3 + i * 3, y, 2, 0, T); c.fill(); }
      } },
      silla: { r: 18, trozos: ['#3a2a4a', '#5b5f66'], pinta(c, p) {
        raya(c, [-12, -2, 12, -2], OL, 3); bola(c, -12, -2, 3, '#5b5f66'); bola(c, 12, -2, 3, '#5b5f66'); c.fillStyle = OL; c.fillRect(-2, -16, 4, 14);
        caja(c, -14, -22, 28, 7, 3, '#3a2a4a'); caja(c, -14, -50, 8, 30, 4, '#3a2a4a');
      } },
      archivador: { r: 24, trozos: ['#a8b4c0', '#fbfbf6'], pinta(c, p) {
        caja(c, -16, -58, 32, 58, 3, '#a8b4c0');
        for (let y = -52; y < -4; y += 18) { c.strokeRect(-12, y, 24, 14); c.fillStyle = OL; c.fillRect(-4, y + 5, 8, 3); }
        if (p.v < 0.6) { c.fillStyle = '#fbfbf6'; c.fillRect(-10, -56, 14, 6); c.strokeRect(-10, -56, 14, 6); }
      } },
      cafetera: { r: 20, trozos: ['#2a2a3a', '#ff4b5c', '#6b4a2e'], pinta(c, p, t) {   // la máquina de café, sobre un mueble bajo
        caja(c, -18, -20, 36, 20, 3, '#c79a4a'); caja(c, -12, -50, 24, 30, 4, '#2a2a3a'); c.fillStyle = '#ff4b5c'; c.fillRect(-8, -46, 6, 4);
        caja(c, -4, -30, 9, 9, 2, '#fff');
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const k = (t * 0.8 + i * 0.5 + p.v) % 1; c.beginPath(); c.moveTo(i * 3, -32 - k * 20); c.quadraticCurveTo(4 + i * 3, -38 - k * 20, i * 3, -44 - k * 20); c.stroke(); }
      } },
      cartel: { r: 22, fijo: true, trozos: ['#fbfbf6', '#c79a4a'], pinta(c, p) {   // el caballete con el lema del trimestre
        raya(c, [-14, 0, -4, -54], OL, 4); raya(c, [14, 0, 4, -54], OL, 4);
        caja(c, -34, -64, 68, 36, 3, '#fbfbf6');
        ESC.txt(c, tr(p.v < 0.5 ? 'SINERGIA' : 'ENTREGA: AYER'), 0, -46, 10, '#ff7a1a');
      } },
    },
    amb: { n: 12,   // papeles que vuelan con el viento
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : -30; },
      mueve(p, dt, v, t) { p.x += (v * 7 + Math.sin(t * 2 + p.f) * 30) * dt * p.z; p.y += (26 + p.v * 30) * dt * p.z; },
      pinta(c, p, t) { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(t * 3 + p.f) * 0.8); c.scale(p.z, Math.abs(Math.cos(t * 2 + p.f)) * p.z + 0.2); c.fillStyle = '#fbfbf6'; c.fillRect(-8, -10, 16, 20); c.strokeRect(-8, -10, 16, 20); c.fillStyle = '#9aa6b4'; c.fillRect(-5, -5, 10, 2); c.fillRect(-5, 0, 10, 2); c.restore(); },
    },
  };

  /* ---------------- LA MADRIGUERA ---------------- */
  ESCENARIOS.madriguera = {
    cielo(c, V, CAM) {   // el sol del atardecer, gordo y bajo
      const x = V.w * 0.68 - CAM.x * 0.04, y = 250 - CAM.y * 0.12;
      c.fillStyle = 'rgba(255,240,170,.35)'; c.beginPath(); c.arc(x, y, 120, 0, T); c.fill();
      c.lineWidth = 4; bola(c, x, y, 76, '#ffd45a');
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.arc(x - 18, y - 18, 46, 3.6, 4.6); c.stroke();
    },
    capas: [
      { par: 0.14, pinta(c, w, az) {   // colinas lejanas con árboles redondos
        c.fillStyle = '#e8946a'; c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= w; x += 20) c.lineTo(x, 520 + Math.sin(x / 210) * 50 + Math.sin(x / 77) * 16); c.lineTo(w, H); c.fill();
        for (let x = 20; x < w; x += 30 + az() * 60) { const y = 520 + Math.sin(x / 210) * 50 + Math.sin(x / 77) * 16, r = 14 + az() * 16; c.fillRect(x - 2, y - r, 4, r); c.beginPath(); c.arc(x, y - r - r * 0.5, r, 0, T); c.fill(); }
      } },
      { par: 0.36, pinta(c, w, az) {   // montañas de chatarra: neveras, coches, ruedas y una valla torcida
        const col = '#b0603e', y0 = 600;
        c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= w; x += 24) c.lineTo(x, y0 - Math.abs(Math.sin(x / 260)) * 150 - Math.sin(x / 41) * 10); c.lineTo(w, H); c.fill();
        for (let x = 30; x < w; x += 70 + az() * 110) {
          const y = y0 - Math.abs(Math.sin(x / 260)) * 150, k = az();
          c.save(); c.translate(x, y + 6); c.rotate((az() - 0.5) * 0.7); c.lineWidth = 3;
          if (k < 0.3) { caja(c, -20, -50, 40, 56, 5, '#c8785a'); c.fillStyle = '#9a4e36'; c.fillRect(-14, -30, 28, 3); }   // nevera
          else if (k < 0.6) { caja(c, -46, -26, 92, 28, 10, '#a85a44'); caja(c, -26, -46, 48, 24, 8, '#a85a44'); bola(c, -26, 2, 12, '#7a3e2e'); bola(c, 26, 2, 12, '#7a3e2e'); }   // coche
          else { for (let i = 0; i < 3; i++) bola(c, (i - 1) * 6, -14 - i * 18, 16, '#7a3e2e'); }   // pila de ruedas
          c.restore();
        }
        for (let x = 0; x < w; x += 22) { const h = 70 + (x * 13) % 30; c.fillStyle = '#c88a5a'; c.save(); c.translate(x, 700); c.rotate(Math.sin(x) * 0.08); c.fillRect(-8, -h, 16, h + 200); c.strokeRect(-8, -h, 16, h + 200); c.restore(); }
      } },
    ],
    suelo(c, az, sup) {
      for (let i = 0; i < 70; i++) {   // raíces que bajan desde la superficie
        let x = az() * W, y = sup[Math.floor(x)] + 8; if (y >= H) continue;
        c.strokeStyle = '#6b4024'; c.lineWidth = 5 + az() * 3; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 6; j++) { x += (az() - 0.5) * 50; y += 18 + az() * 20; c.lineTo(x, y); }
        c.stroke();
      }
      for (let i = 0; i < 9; i++) {   // túneles de madriguera (solo dibujados: el suelo sigue ahí)
        const x = 200 + az() * (W - 400), y = sup[Math.floor(x)] + 120 + az() * 160, l = 90 + az() * 140;
        c.fillStyle = 'rgba(40,20,10,.55)'; c.beginPath(); c.ellipse(x, y, l, 20, (az() - 0.5) * 0.5, 0, T); c.fill();
        c.strokeStyle = 'rgba(255,220,170,.18)'; c.lineWidth = 3; c.stroke();
      }
      ESC.entierra(c, az, sup, 170, 26, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.3) { c.fillStyle = '#9a9488'; c.beginPath(); c.ellipse(0, 0, 8 + az() * 8, 6 + az() * 4, 0, 0, T); c.fill(); c.stroke(); }   // piedra
        else if (k < 0.48) { c.fillStyle = '#f4ecd8'; c.fillRect(-10, -2.5, 20, 5); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10, -2, 3, 0, T); c.arc(s * 10, 2, 3, 0, T); c.fill(); } }   // hueso
        else if (k < 0.68) { bola(c, 0, 2, 6, '#b0763f'); caja(c, -6, -6, 12, 6, 3, '#6b4024'); }   // bellota
        else if (k < 0.84) { caja(c, -7, -10, 14, 20, 3, '#c0c4cc'); c.fillStyle = '#ff4b5c'; c.fillRect(-7, -4, 14, 7); }   // lata
        else { c.fillStyle = '#ffcb3d'; c.beginPath(); for (let j = 0; j < 12; j++) { const a = j / 12 * T, r = j % 2 ? 5 : 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.stroke(); }   // chapa
      });
    },
    capa(c, az, sup, m) {   // tierra con hierba seca y briznas
      ESC.traza(c, sup, 8); c.strokeStyle = m.hierba; c.lineWidth = 16; c.lineCap = 'butt'; c.stroke();
      c.strokeStyle = '#7a9a2a'; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x < W; x += 5) { const y = sup[x]; if (y >= H) continue; const h = 6 + (x * 17) % 9; c.moveTo(x, y + 15); c.lineTo(x + ((x * 7) % 5) - 2, y + 15 - h); }
      c.stroke();
      ESC.traza(c, sup, 1); c.strokeStyle = '#e4f07a'; c.lineWidth = 3; c.stroke();
    },
    hueco: [70, 170],
    reparto: ['cubo', 'cubo', 'neumatico', 'seta', 'seta', 'arbusto', 'arbusto', 'senal', 'caja'],
    props: {
      cubo: { r: 22, trozos: ['#9aa2ac', '#5b5f66'], pinta(c, p, t) {   // cubo de basura con un mapache que se asoma
        poli(c, [-16, -40, 16, -40, 13, 0, -13, 0], '#9aa2ac'); c.strokeStyle = OL; for (const x of [-7, 0, 7]) raya(c, [x, -34, x * 0.85, -6], '#7a828c', 2);
        const ab = 0.25 + Math.max(0, Math.sin(t * 0.9 + p.fase)) * 0.35;
        c.save(); c.translate(-16, -40); c.rotate(-ab); ESC.borde(c); caja(c, 0, -6, 34, 6, 3, '#7a828c'); c.restore();
        if (Math.sin(t * 3.1 + p.fase * 5) > -0.92) { c.fillStyle = '#ffe96b'; c.fillRect(-6, -45, 4, 3); c.fillRect(3, -45, 4, 3); }   // los ojos parpadean
      } },
      neumatico: { r: 18, atras: true, hunde: 10, trozos: ['#2a2a34', '#5b5f66'], pinta(c) { bola(c, 0, -14, 20, '#2a2a34'); bola(c, 0, -14, 8, '#5b5f66'); } },
      seta: { r: 14, trozos: ['#ff4b5c', '#fff'], pinta(c, p) {
        for (const [x, s] of [[0, 1], [12, 0.6], [-10, 0.5]]) {
          if (p.v < 0.4 && x) continue;
          caja(c, x - 3 * s, -16 * s, 6 * s, 16 * s, 2, '#f4ecd8');
          c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(x, -15 * s, 12 * s, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4 * s, -20 * s, 2.4 * s, 0, T); c.arc(x + 5 * s, -18 * s, 2 * s, 0, T); c.fill();
        }
      } },
      arbusto: { r: 22, trozos: ['#6f9a2a', '#a8c83a'], pinta(c, p, t) {
        const b = Math.sin(t * 1.2 + p.fase) * 1.5;
        for (const [x, y, r] of [[-14, -12, 13], [14, -12, 13], [0, -22, 17]]) bola(c, x + b, y, r, '#6f9a2a');
        c.fillStyle = '#a8c83a'; c.beginPath(); c.arc(-4 + b, -28, 6, 0, T); c.fill();
        if (p.v < 0.3) { c.fillStyle = '#ff4b5c'; for (const [x, y] of [[-12, -16], [8, -24], [16, -10]]) { c.beginPath(); c.arc(x + b, y, 2.6, 0, T); c.fill(); } }
      } },
      senal: { r: 20, fijo: true, trozos: ['#c79a4a', '#ffcb3d'], pinta(c, p) {   // cartel de madera torcido
        c.save(); c.rotate(-0.12); caja(c, -3, -54, 6, 54, 2, '#8a5a34');
        poli(c, [-30, -60, 26, -64, 30, -52, 26, -40, -30, -38], '#c79a4a');
        ESC.txt(c, tr(p.v < 0.5 ? '¡MAPACHES!' : '¡CUIDADO!'), -2, -51, 10, '#ffe96b'); c.restore();
      } },
      caja: { r: 18, trozos: ['#c8a06a', '#8a6a3e'], pinta(c, p) {   // caja de cartón abierta
        caja(c, -18, -30, 36, 30, 2, '#c8a06a'); poli(c, [-18, -30, -26, -40, -6, -38, 0, -30], '#d8b07a'); poli(c, [18, -30, 24, -42, 6, -38, 0, -30], '#d8b07a');
        ESC.txt(c, tr('FRÁGIL'), 0, -16, 9, '#ff4b5c');
      } },
    },
    amb: { n: 14,   // hojas secas que caen y se las lleva el viento
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : -30; p.c = ['#e8a92a', '#d9602e', '#c9d84a'][Math.floor(p.v * 3)]; },
      mueve(p, dt, v, t) { p.x += (v * 8 + Math.sin(t * 1.7 + p.f) * 40) * dt * p.z; p.y += (34 + p.v * 26) * dt * p.z; },
      pinta(c, p, t) { c.save(); c.translate(p.x, p.y); c.rotate(t * 2 + p.f); c.scale(p.z, p.z); c.fillStyle = p.c; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, T); c.fill(); c.stroke(); c.restore(); },
    },
  };
})();

;
// Fans of Boom · ESCENARIOS (2 de 4): el Cementerio de juegos de los No-Muertos (luna, niebla, lápidas con forma de cartucho y una mano
// que saluda desde abajo) y el Plató abandonado (focos que barren, telones, tarima de madera y la claqueta). Solo dibujo (escenario.js).
'use strict';
(() => {
  const { T, caja, bola, poli, raya } = ESC, W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
  const ESTRELLAS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 977) % 1400, y: (i * 389) % 420, r: 1 + (i % 3) * 0.6, f: i * 1.7 }));

  /* ---------------- CEMENTERIO DE JUEGOS ---------------- */
  ESCENARIOS.cementerio = {
    cielo(c, V, CAM, t) {   // estrellas que titilan y la luna llena
      for (const s of ESTRELLAS) {
        const x = ((s.x - CAM.x * 0.04) % 1400 + 1400) % 1400 - 200, y = s.y - CAM.y * 0.05;
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s.f); c.fillStyle = '#fff6d8'; c.fillRect(x, y, s.r * 2, s.r * 2);
      }
      c.globalAlpha = 1;
      const x = V.w * 0.26 - CAM.x * 0.03, y = 150 - CAM.y * 0.1;
      c.fillStyle = 'rgba(220,240,255,.12)'; c.beginPath(); c.arc(x, y, 110, 0, T); c.fill();
      c.lineWidth = 4; bola(c, x, y, 62, '#eef2dc');
      c.fillStyle = '#cfd6bc'; for (const [a, b, r] of [[-20, -14, 12], [18, 10, 9], [-6, 26, 7], [24, -24, 6]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, T); c.fill(); }
    },
    capas: [
      { par: 0.15, pinta(c, w, az) {   // la colina con el mausoleo, la capilla y árboles secos
        const y0 = x => 560 + Math.sin(x / 240) * 46 + Math.sin(x / 90) * 12;
        c.fillStyle = '#2c2a56'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w; x += 20) c.lineTo(x, y0(x)); c.lineTo(w, H); c.fill();
        for (let x = 120; x < w; x += 300 + az() * 260) {
          const y = y0(x), k = az();
          if (k < 0.5) { c.fillRect(x - 40, y - 70, 80, 72); poli(c, [x - 50, y - 70, x, y - 104, x + 50, y - 70], '#2c2a56', true); c.fillStyle = '#ffd45a'; c.fillRect(x - 8, y - 46, 16, 22); c.fillStyle = '#2c2a56'; }   // mausoleo
          else { c.fillRect(x - 26, y - 90, 52, 92); poli(c, [x - 32, y - 90, x, y - 140, x + 32, y - 90], '#2c2a56', true); c.fillRect(x - 3, y - 166, 6, 28); c.fillRect(x - 11, y - 158, 22, 5); c.fillStyle = '#ffd45a'; c.beginPath(); c.arc(x, y - 60, 8, Math.PI, 0); c.fill(); c.fillRect(x - 8, y - 60, 16, 12); c.fillStyle = '#2c2a56'; }   // capilla
        }
        for (let x = 40; x < w; x += 90 + az() * 140) { const y = y0(x); c.strokeStyle = '#2c2a56'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - 60); c.lineTo(x - 18, y - 84); c.moveTo(x + 3, y - 46); c.lineTo(x + 24, y - 70); c.lineTo(x + 30, y - 66); c.stroke(); }
      } },
      { par: 0.35, pinta(c, w, az) {   // la verja de hierro y árboles retorcidos más cerca
        c.fillStyle = '#1c1838';
        for (let x = 30; x < w; x += 260 + az() * 300) {
          const y = 700; c.save(); c.translate(x, y); c.strokeStyle = '#1c1838'; c.lineCap = 'round';
          c.lineWidth = 16; c.beginPath(); c.moveTo(0, 200); c.quadraticCurveTo(-10, -60, 10, -150); c.stroke();
          c.lineWidth = 8; c.beginPath(); c.moveTo(4, -100); c.quadraticCurveTo(50, -140, 70, -200); c.moveTo(8, -140); c.quadraticCurveTo(-40, -170, -60, -220); c.moveTo(60, -180); c.lineTo(90, -186); c.stroke();
          c.restore();
        }
        c.fillRect(0, 618, w, 7); c.fillRect(0, 660, w, 7);
        for (let x = 0; x < w; x += 24) { c.fillRect(x - 2, 600, 5, 300); poli(c, [x - 6, 602, x + 0.5, 584, x + 7, 602], '#1c1838', true); }
      } },
    ],
    vivo(c, V, CAM, t) {   // la niebla, que se arrastra despacio
      for (let i = 0; i < 6; i++) {
        const x = ((i * 380 + t * (12 + i * 3) - CAM.x * 0.5) % 2300 + 2300) % 2300 - 400, y = 560 + (i % 3) * 50 - CAM.y * 0.6;
        c.fillStyle = 'rgba(200,220,235,.10)'; c.beginPath(); c.ellipse(x, y, 260, 34, 0, 0, T); c.fill();
      }
    },
    suelo(c, az, sup) {
      for (let i = 0; i < 12; i++) {   // fosas antiguas, más oscuras
        const x = 100 + az() * (W - 200), y = sup[Math.floor(x)] + 60 + az() * 100; c.fillStyle = 'rgba(10,4,16,.3)'; c.fillRect(x - 30, y, 60, 110);
      }
      ESC.entierra(c, az, sup, 150, 26, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.3) { caja(c, -12, -14, 24, 28, 3, '#8a8aa0'); c.fillStyle = ['#ff4b5c', '#2e8bff', '#6fd04a', '#ffcb3d'][Math.floor(az() * 4)]; c.fillRect(-8, -10, 16, 12); c.fillStyle = OL; c.fillRect(-9, 8, 18, 3); }   // cartucho
        else if (k < 0.45) { poli(c, [-8, -22, 8, -22, 13, -8, 8, 22, -8, 22, -13, -8], '#6b4a2e'); raya(c, [0, -14, 0, 4], '#3a2416', 3); raya(c, [-6, -8, 6, -8], '#3a2416', 3); }   // ataúd
        else if (k < 0.65) { bola(c, 0, 0, 9, '#f4ecd8'); c.fillStyle = OL; c.fillRect(-5, -2, 4, 4); c.fillRect(2, -2, 4, 4); c.fillRect(-3, 5, 6, 2); }   // calavera
        else if (k < 0.85) { c.fillStyle = '#e8e0c8'; c.fillRect(-10, -2.5, 20, 5); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10, -2, 3, 0, T); c.arc(s * 10, 2, 3, 0, T); c.fill(); } }   // hueso
        else { raya(c, [-10, 0, -4, -4, 2, 2, 8, -2], '#d98aa0', 4); }   // un gusano
      });
    },
    capa(c, az, sup, m) {   // hierba oscura y musgo
      ESC.traza(c, sup, 8); c.strokeStyle = m.hierba; c.lineWidth = 16; c.lineCap = 'butt'; c.stroke();
      c.strokeStyle = '#3a6a2a'; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x < W; x += 6) { const y = sup[x]; if (y >= H) continue; c.moveTo(x, y + 15); c.lineTo(x + 2, y + 6 + (x * 13) % 6); }
      c.stroke();
      ESC.traza(c, sup, 1); c.strokeStyle = '#9ad06a'; c.lineWidth = 3; c.stroke();
    },
    hueco: [70, 160],
    reparto: ['lapida', 'lapida', 'lapida', 'cruz', 'cruz', 'arbol', 'vela', 'calabaza', 'mano', 'ataud'],
    props: {
      lapida: { r: 22, atras: true, hunde: 6, fijo: true, trozos: ['#8a8aa0', '#5e5e74'], pinta(c, p) {   // una lápida con forma de cartucho
        c.save(); c.rotate((p.v - 0.5) * 0.25);
        poli(c, [-18, 0, -18, -44, -12, -50, 18, -50, 18, 0], '#8a8aa0');
        c.fillStyle = '#5e5e74'; for (let x = -12; x < 14; x += 5) c.fillRect(x, -50, 2, 6);
        caja(c, -12, -38, 24, 20, 2, '#a0a0b6'); ESC.txt(c, tr(p.v < 0.6 ? 'RIP' : 'FIN'), 0, -28, 10, '#d8e8c0');
        c.restore();
      } },
      cruz: { r: 18, atras: true, hunde: 6, trozos: ['#6b4a2e'], pinta(c, p) { c.save(); c.rotate((p.v - 0.5) * 0.4); caja(c, -3.5, -50, 7, 52, 2, '#7a5636'); caja(c, -14, -40, 28, 7, 2, '#7a5636'); c.restore(); } },
      arbol: { r: 26, atras: true, trozos: ['#3a2a3a', '#5a4458'], pinta(c, p) {   // árbol seco con un cuervo
        c.strokeStyle = '#4a3448'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(6, -40, -2, -90); c.stroke();
        c.lineWidth = 6; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(26, -76, 34, -104); c.moveTo(-1, -78); c.quadraticCurveTo(-26, -92, -34, -116); c.moveTo(-2, -90); c.lineTo(4, -120); c.stroke();
        if (p.v < 0.5) { c.fillStyle = OL; c.beginPath(); c.ellipse(30, -108, 8, 6, 0, 0, T); c.arc(36, -114, 4, 0, T); c.fill(); c.fillStyle = '#ffcb3d'; c.fillRect(39, -115, 4, 2); }
      } },
      vela: { r: 12, trozos: ['#f4ecd8', '#ffcb3d'], pinta(c, p, t) {
        for (const [x, h] of [[-8, 18], [3, 26], [12, 14]]) {
          caja(c, x - 3, -h, 6, h, 1.5, '#f4ecd8');
          const f = 1 + Math.sin(t * 15 + x + p.fase) * 0.2; c.fillStyle = 'rgba(255,220,120,.25)'; c.beginPath(); c.arc(x, -h - 6, 10, 0, T); c.fill();
          c.fillStyle = '#ffcb3d'; c.beginPath(); c.ellipse(x, -h - 5, 2.6, 4.5 * f, 0, 0, T); c.fill();
        }
      } },
      calabaza: { r: 16, trozos: ['#ff7a1a', '#5aa83a'], pinta(c, p, t) {   // calabaza con la cara encendida
        c.fillStyle = 'rgba(255,170,60,.22)'; c.beginPath(); c.arc(0, -14, 30, 0, T); c.fill();
        for (const x of [-8, 8]) { c.fillStyle = '#e8681a'; c.beginPath(); c.ellipse(x, -14, 10, 14, 0, 0, T); c.fill(); c.stroke(); }
        c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(0, -14, 11, 15, 0, 0, T); c.fill(); c.stroke();
        caja(c, -2, -34, 5, 7, 1.5, '#5aa83a');
        c.fillStyle = Math.sin(t * 9 + p.fase) > -0.6 ? '#ffe96b' : '#ffb347';
        poli(c, [-9, -19, -3, -19, -6, -24], c.fillStyle, true); poli(c, [3, -19, 9, -19, 6, -24], c.fillStyle, true); poli(c, [-8, -10, 8, -10, 5, -5, 0, -8, -5, -5], c.fillStyle, true);
      } },
      mano: { r: 14, trozos: ['#8ac06a', '#5a8a3e'], pinta(c, p, t) {   // la mano de un no-muerto que saluda desde la tierra
        const a = Math.sin(t * 2.4 + p.fase) * 0.35;
        c.save(); c.rotate(a); caja(c, -5, -30, 10, 30, 3, '#8ac06a');
        for (let i = 0; i < 4; i++) caja(c, -6 + i * 3.6, -42 + Math.abs(i - 1.5) * 2, 3.4, 13, 1.5, '#8ac06a');
        caja(c, 4, -30, 9, 3.4, 1.5, '#8ac06a'); c.restore();
        c.fillStyle = '#3a2a3a'; c.beginPath(); c.ellipse(0, 0, 14, 4, 0, 0, T); c.fill();
      } },
      ataud: { r: 22, atras: true, hunde: 14, trozos: ['#6b4a2e', '#3a2416'], pinta(c, p) {
        c.save(); c.rotate(-0.5 + p.v * 0.3); poli(c, [-12, -60, 12, -60, 18, -36, 12, 0, -12, 0, -18, -36], '#6b4a2e');
        raya(c, [0, -50, 0, -18], '#c7a46a', 4); raya(c, [-8, -40, 8, -40], '#c7a46a', 4); c.restore();
      } },
    },
    amb: { n: 10,   // luciérnagas verdes
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : V.h + 20; },
      mueve(p, dt, v, t) { p.x += (v * 2 + Math.sin(t + p.f) * 18) * dt; p.y += (Math.cos(t * 0.8 + p.f) * 14 - 8) * dt; },
      pinta(c, p, t) { const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.5 + p.f)); c.fillStyle = `rgba(190,255,120,${a * 0.16})`; c.beginPath(); c.arc(p.x, p.y, 6 * p.z, 0, T); c.fill(); c.fillStyle = `rgba(220,255,160,${a})`; c.beginPath(); c.arc(p.x, p.y, 2 * p.z, 0, T); c.fill(); },
    },
  };

  /* ---------------- PLATÓ ABANDONADO ---------------- */
  ESCENARIOS.plato = {
    capas: [
      { par: 0.15, pinta(c, w, az) {   // el decorado del fondo (una ciudad de cartón desteñida) y la estructura de los focos
        for (let x = 0; x < w; x += 70 + az() * 50) {
          const bw = 60 + az() * 70, bh = 120 + az() * 220, y = 600 - bh;
          c.fillStyle = ['#5a3a5e', '#4a3a62', '#6a3e52'][Math.floor(az() * 3)]; c.fillRect(x, y, bw, H - y);
          c.fillStyle = 'rgba(255,220,160,.18)'; for (let yy = y + 14; yy < 600; yy += 26) for (let xx = x + 10; xx < x + bw - 12; xx += 20) c.fillRect(xx, yy, 9, 12);
          c.strokeStyle = 'rgba(30,16,30,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + 10); c.lineTo(x + bw - 6, y + bh); c.stroke();   // los listones de detrás
        }
        c.fillStyle = '#2a1a2e'; c.fillRect(0, 50, w, 12); for (let x = 0; x < w; x += 30) { c.save(); c.translate(x, 50); c.rotate(0.8); c.fillRect(0, 0, 3, 18); c.restore(); }
        c.fillRect(0, 74, w, 6);
        for (let x = 60; x < w; x += 160) { c.fillRect(x - 2, 80, 4, 20); caja(c, x - 12, 98, 24, 20, 4, '#3a2a3e'); }
      } },
      { par: 0.35, pinta(c, w, az) {   // telones rojos y cajas de material
        for (let x = 0; x < w; x += 560 + az() * 200) {
          const ancho = 140 + az() * 60;
          for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#7a1e2e' : '#9a2a3a'; c.fillRect(x + i * ancho / 6, 0, ancho / 6 + 1, 560 + Math.sin(i * 2) * 20); }
          c.fillStyle = '#c79a4a'; c.fillRect(x - 4, 0, ancho + 8, 26);
          caja(c, x + ancho + 60, 560, 90, 60, 6, '#2a2a34'); c.fillStyle = '#c7c7d0'; c.fillRect(x + ancho + 66, 566, 8, 8); c.fillRect(x + ancho + 136, 566, 8, 8);
        }
      } },
    ],
    vivo(c, V, CAM, t) {   // los focos de arriba barriendo el plató
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x = ((i * 520 + 220 - CAM.x * 0.6) % 2080 + 2080) % 2080 - 300, y = 70 - CAM.y * 0.6, a = Math.sin(t * 0.5 + i * 1.9) * 0.45;
        c.save(); c.translate(x, y); c.rotate(a);
        const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(255,240,190,.20)'); g.addColorStop(1, 'rgba(255,240,190,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(150, 700); c.lineTo(-150, 700); c.fill(); c.restore();
      }
      c.restore();
    },
    suelo(c, az, sup) {
      ESC.traza(c, sup, 26); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      ESC.filas(c, 0, 60, 120, 60, 'rgba(30,20,30,.25)', 3);   // bloques de hormigón bajo la tarima
      c.restore();
      ESC.entierra(c, az, sup, 130, 40, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.25) { bola(c, 0, 0, 14, '#5b5f66'); c.fillStyle = '#2a2a34'; for (let i = 0; i < 5; i++) { const a = i / 5 * T; c.beginPath(); c.arc(Math.cos(a) * 8, Math.sin(a) * 8, 3, 0, T); c.fill(); } }   // bobina de película
        else if (k < 0.45) { caja(c, -12, -6, 24, 16, 2, '#2a2a34'); c.save(); c.translate(-12, -6); c.rotate(-0.4); caja(c, 0, -5, 24, 5, 1, '#fff'); c.restore(); }   // claqueta
        else if (k < 0.62) { poli(c, [-9, -10, 9, -10, 6, 10, -6, 10], '#ff4b5c'); c.fillStyle = '#fff'; c.fillRect(-2, -10, 4, 20); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(-4, -11, 4, 0, T); c.arc(3, -12, 4, 0, T); c.fill(); }   // palomitas
        else if (k < 0.8) { caja(c, -12, -7, 24, 14, 2, '#20102c'); c.fillStyle = '#5b5f66'; c.beginPath(); c.arc(-5, 0, 3, 0, T); c.arc(5, 0, 3, 0, T); c.fill(); }   // cinta de vídeo
        else { caja(c, -13, -8, 26, 16, 6, '#b09a6a'); }   // saco de arena
      });
    },
    capa(c, az, sup, m) {   // la tarima: tablones con juntas, clavos y marcas de cinta
      ESC.traza(c, sup, 11); c.strokeStyle = m.hierba; c.lineWidth = 22; c.lineCap = 'butt'; c.stroke();
      ESC.traza(c, sup, 11); c.strokeStyle = 'rgba(80,40,20,.35)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#5a3418'; for (let x = 0; x < W; x += 64) { const y = sup[x]; if (y < H) { c.fillRect(x, y, 2.5, 22); c.fillRect(x + 6, y + 5, 2, 2); c.fillRect(x + 6, y + 16, 2, 2); } }
      c.fillStyle = '#ffcb3d'; for (let x = 140; x < W; x += 330) { const y = sup[x]; if (y < H) { c.save(); c.translate(x, y + 9); c.rotate(0.7); c.fillRect(-8, -2, 16, 4); c.rotate(-1.4); c.fillRect(-8, -2, 16, 4); c.restore(); } }
      ESC.traza(c, sup, 1); c.strokeStyle = '#e8a46a'; c.lineWidth = 3; c.stroke();
    },
    hueco: [80, 190],
    reparto: ['foco', 'foco', 'silla', 'claqueta', 'camara', 'carton', 'jirafa', 'luz'],
    props: {
      foco: { r: 22, trozos: ['#2a2a34', '#ffe96b'], pinta(c, p, t) {   // foco en su trípode
        raya(c, [0, -40, -14, 0], OL, 3); raya(c, [0, -40, 14, 0], OL, 3); raya(c, [0, -40, 0, -4], OL, 3);
        c.save(); c.translate(0, -46); c.rotate(-0.5 + p.v * 0.3); caja(c, -12, -10, 26, 20, 4, '#2a2a34'); c.fillStyle = '#ffe96b'; c.beginPath(); c.ellipse(14, 0, 3, 8, 0, 0, T); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,240,170,.18)'; c.beginPath(); c.moveTo(14, -8); c.lineTo(90, -30); c.lineTo(90, 30); c.lineTo(14, 8); c.fill(); c.restore();
      } },
      silla: { r: 18, fijo: true, trozos: ['#8a5a34', '#2a2a34'], pinta(c) {   // la silla del director
        raya(c, [-12, 0, 12, -24], '#8a5a34', 4); raya(c, [12, 0, -12, -24], '#8a5a34', 4);
        caja(c, -14, -28, 28, 5, 2, '#2a2a34'); caja(c, -14, -52, 28, 14, 2, '#2a2a34'); raya(c, [-14, -28, -14, -54], '#8a5a34', 4); raya(c, [14, -28, 14, -54], '#8a5a34', 4);
        ESC.txt(c, tr('DIRECCIÓN'), 0, -45, 7, '#ffe9c6');
      } },
      claqueta: { r: 18, trozos: ['#2a2a34', '#fff'], pinta(c, p, t) {
        const a = Math.max(0, Math.sin(t * 1.3 + p.fase)) * 0.5;
        caja(c, -18, -26, 36, 26, 2, '#2a2a34'); c.fillStyle = '#fff'; c.fillRect(-14, -18, 28, 2); c.fillRect(-14, -10, 28, 2);
        c.save(); c.translate(-18, -26); c.rotate(-a); caja(c, 0, -7, 36, 7, 1, '#2a2a34'); c.fillStyle = '#fff'; for (let x = 4; x < 34; x += 10) c.fillRect(x, -7, 5, 7); c.restore();
      } },
      camara: { r: 24, trozos: ['#2a2a34', '#5b5f66'], pinta(c) {   // cámara de cine antigua con sus dos bobinas
        raya(c, [0, -30, -16, 0], OL, 3); raya(c, [0, -30, 16, 0], OL, 3);
        caja(c, -16, -50, 32, 20, 3, '#2a2a34'); bola(c, -8, -60, 9, '#5b5f66'); bola(c, 10, -60, 9, '#5b5f66'); caja(c, 16, -46, 12, 12, 3, '#5b5f66');
        c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(-10, -44, 2.5, 0, T); c.fill();
      } },
      carton: { r: 22, trozos: ['#c8a06a', '#ff7a1a'], pinta(c, p) {   // un recorte de cartón del protagonista de la serie, con su pata detrás
        raya(c, [0, -30, 12, 0], '#8a6a3e', 4);
        poli(c, [-10, 0, -12, -40, -22, -56, -10, -64, -6, -78, 6, -78, 10, -64, 22, -56, 12, -40, 10, 0], p.v < 0.5 ? '#ff7a1a' : '#2e8bff');
        bola(c, 0, -86, 10, '#ffd9a8'); c.fillStyle = OL; c.fillRect(-5, -88, 3, 3); c.fillRect(3, -88, 3, 3);
        c.fillStyle = '#ffcb3d'; poli(c, [-6, -60, 6, -60, 0, -50], '#ffcb3d');
      } },
      jirafa: { r: 18, trozos: ['#5b5f66', '#2a2a34'], pinta(c, p) {   // micro de jirafa
        raya(c, [0, 0, 0, -60], OL, 4); raya(c, [-12, 0, 12, 0], OL, 4);
        raya(c, [0, -60, 46, -80], '#5b5f66', 4); caja(c, 40, -88, 22, 10, 5, '#8a8a96');
      } },
      luz: { r: 18, fijo: true, trozos: ['#ff4b5c', '#2a2a34'], pinta(c, p, t) {   // el cartel de «SE RUEDA», que se enciende y apaga
        raya(c, [0, 0, 0, -40], OL, 4);
        const on = Math.sin(t * 2 + p.fase) > 0;
        caja(c, -28, -60, 56, 22, 4, on ? '#ff4b5c' : '#5a2a32');
        ESC.txt(c, tr('SE RUEDA'), 0, -49, 10, on ? '#fff' : '#a07a80');
      } },
    },
    amb: { n: 26,   // motas de polvo en el aire, que brillan cuando las pilla la luz
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : V.h + 10; },
      mueve(p, dt, v, t) { p.x += (v * 1.5 + Math.sin(t * 0.7 + p.f) * 8) * dt; p.y -= (4 + p.v * 6) * dt; },
      pinta(c, p, t) { c.fillStyle = `rgba(255,240,200,${0.25 + 0.35 * Math.max(0, Math.sin(t + p.f))})`; c.fillRect(p.x, p.y, 2.4 * p.z, 2.4 * p.z); },
    },
  };
})();

;
// Fans of Boom · ESCENARIOS (3 de 4): el Olimpo abandonado de los Héroes (islas flotantes con templos, mármol con vetas de oro, columnas
// rotas y ánforas) y el Sector Neón de los Ciberpunks (rascacielos, carteles que parpadean, chapa con circuitos y lluvia). Solo dibujo.
'use strict';
(() => {
  const { T, caja, bola, poli, raya } = ESC, W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
  const nube = (c, x, y, s, col) => { c.fillStyle = col; c.beginPath(); for (const [a, b, r] of [[0, 0, 40], [44, 8, 32], [-42, 10, 30], [20, -22, 30], [-16, -18, 26]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, T); } c.fill(); };

  /* ---------------- OLIMPO ABANDONADO ---------------- */
  ESCENARIOS.olimpo = {
    cielo(c, V, CAM, t) {   // rayos de sol y nubes gordas que pasan despacio
      c.save(); c.translate(V.w * 0.85 - CAM.x * 0.03, -40 - CAM.y * 0.08); c.rotate(t * 0.03);
      c.fillStyle = 'rgba(255,240,170,.16)'; for (let i = 0; i < 10; i++) { c.rotate(T / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, 900); c.lineTo(60, 900); c.fill(); }
      c.restore();
      for (let i = 0; i < 5; i++) nube(c, ((i * 470 + t * 6 - CAM.x * 0.08) % 2400 + 2400) % 2400 - 200, 90 + (i % 3) * 70 - CAM.y * 0.08, 0.9 + (i % 2) * 0.5, 'rgba(255,255,255,.75)');
    },
    capas: [
      { par: 0.12, pinta(c, w, az) {   // islas flotantes con templos, en la bruma
        for (let x = 80; x < w; x += 260 + az() * 240) {
          const y = 300 + az() * 200, s = 0.7 + az() * 0.6;
          c.fillStyle = '#b8b0d8'; c.beginPath(); c.moveTo(x - 80 * s, y); c.lineTo(x + 80 * s, y); c.lineTo(x + 30 * s, y + 70 * s); c.lineTo(x, y + 110 * s); c.lineTo(x - 36 * s, y + 66 * s); c.fill();
          c.fillStyle = '#e8e4f4'; c.fillRect(x - 50 * s, y - 12 * s, 100 * s, 12 * s); for (let i = 0; i < 5; i++) c.fillRect(x - 44 * s + i * 21 * s, y - 52 * s, 9 * s, 40 * s);
          c.fillStyle = '#e8d08a'; c.beginPath(); c.moveTo(x - 56 * s, y - 52 * s); c.lineTo(x, y - 80 * s); c.lineTo(x + 56 * s, y - 52 * s); c.fill();
          if (az() < 0.5) { c.fillStyle = 'rgba(220,240,255,.6)'; c.fillRect(x + 20 * s, y, 8 * s, 260); }   // una cascada que cae a las nubes
        }
      } },
      { par: 0.32, pinta(c, w, az) {   // el banco de nubes y una estatua gigante rota
        for (let x = 200; x < w; x += 900 + az() * 300) {
          c.fillStyle = '#ece4d4'; c.save(); c.translate(x, 640); c.rotate(-0.15);
          c.fillRect(-30, -260, 60, 260); c.beginPath(); c.arc(0, -300, 46, 0, T); c.fill();   // el brazo con la antorcha
          c.fillRect(-40, -320, 80, 24); c.fillStyle = '#ffcb3d'; c.beginPath(); c.moveTo(-30, -324); c.quadraticCurveTo(0, -400, 30, -324); c.fill(); c.restore();
        }
        for (let x = -40; x < w + 80; x += 70) nube(c, x, 640 + Math.sin(x / 90) * 20, 1.4, '#ffffff');
        c.fillStyle = '#ffffff'; c.fillRect(0, 650, w, H);
      } },
    ],
    suelo(c, az, sup) {
      ESC.traza(c, sup, 30); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      ESC.filas(c, 0, 44, 96, 48, 'rgba(120,100,90,.28)', 2.5);   // bloques de mármol
      c.restore();
      for (let i = 0; i < 40; i++) {   // vetas de oro
        let x = az() * W, y = sup[Math.floor(x)] + 40 + az() * 260; if (y >= H) continue;
        c.strokeStyle = 'rgba(214,170,60,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 5; j++) { x += 14 + az() * 26; y += (az() - 0.5) * 30; c.lineTo(x, y); }
        c.stroke();
      }
      ESC.entierra(c, az, sup, 80, 40, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.3) { poli(c, [-5, -14, 5, -14, 10, -4, 7, 12, -7, 12, -10, -4], '#e0803a'); c.fillStyle = OL; c.fillRect(-8, -2, 16, 3); c.fillRect(-6, 4, 12, 2); }   // ánfora
        else if (k < 0.55) { bola(c, 0, 0, 6, '#ffcb3d'); c.fillStyle = '#e8a92a'; c.fillRect(-2, -3, 4, 6); }   // moneda
        else if (k < 0.75) { bola(c, 0, -2, 9, '#f4f0e6'); c.fillStyle = '#7ac24a'; for (let a = -2.6; a < -0.4; a += 0.45) { c.beginPath(); c.ellipse(Math.cos(a) * 9, -2 + Math.sin(a) * 9, 3, 1.6, a, 0, T); c.fill(); } }   // cabeza de estatua
        else { caja(c, -16, -9, 32, 18, 2, '#f4f0e6'); c.fillStyle = 'rgba(120,100,90,.4)'; for (let x = -12; x < 14; x += 6) c.fillRect(x, -9, 2, 18); }   // tambor de columna caído
      });
    },
    capa(c, az, sup, m) {   // hierba con florecitas y una cenefa griega de oro debajo
      ESC.traza(c, sup, 7); c.strokeStyle = m.hierba; c.lineWidth = 14; c.lineCap = 'butt'; c.stroke();
      c.fillStyle = '#fff'; for (let x = 3; x < W; x += 13) if ((x * 7) % 5 < 2) c.fillRect(x, sup[x] + 3 + (x % 7), 3, 3);
      ESC.traza(c, sup, 21); c.strokeStyle = '#d8a83a'; c.lineWidth = 9; c.stroke();
      c.strokeStyle = '#8a6a1e'; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x < W - 12; x += 12) { const y = sup[x] + 17; if (y >= H) continue; c.moveTo(x, y + 8); c.lineTo(x, y); c.lineTo(x + 8, y); c.lineTo(x + 8, y + 5); c.lineTo(x + 4, y + 5); }
      c.stroke();
      ESC.traza(c, sup, 1); c.strokeStyle = '#c4f08a'; c.lineWidth = 3; c.stroke();
    },
    hueco: [80, 180],
    reparto: ['columna', 'columna', 'columna', 'anfora', 'anfora', 'estatua', 'laurel', 'brasero', 'lira'],
    props: {
      columna: { r: 26, atras: true, hunde: 4, trozos: ['#f4f0e6', '#c8bca8'], pinta(c, p) {   // columna rota, de altura distinta cada una
        const h = 40 + p.v * 90;
        caja(c, -18, -10, 36, 10, 2, '#e8e0d0');
        c.fillStyle = '#f4f0e6'; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-14, -h); c.lineTo(-6, -h - 8); c.lineTo(2, -h + 2); c.lineTo(8, -h - 6); c.lineTo(14, -h); c.lineTo(14, -10); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(120,100,90,.3)'; for (let x = -9; x < 12; x += 6) c.fillRect(x, -h + 4, 2, h - 16);
      } },
      anfora: { r: 16, trozos: ['#e0803a', '#20102c'], pinta(c, p) {
        poli(c, [-6, -40, 6, -40, 8, -34, 14, -22, 10, -4, 6, 0, -6, 0, -10, -4, -14, -22, -8, -34], '#e0803a');
        c.fillStyle = OL; c.fillRect(-12, -24, 24, 4); c.fillRect(-10, -14, 20, 2);
        c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(-12, -30, 5, 1.4, 4.4); c.moveTo(12, -35); c.arc(12, -30, 5, -1.4, 1.6); c.stroke();
      } },
      estatua: { r: 28, atras: true, trozos: ['#f4f0e6', '#c8bca8'], pinta(c, p) {   // héroe de mármol sin cabeza, con su lanza
        caja(c, -20, -14, 40, 14, 2, '#e8e0d0');
        poli(c, [-12, -14, -8, -50, -18, -74, -10, -86, 10, -86, 18, -74, 8, -50, 12, -14], '#f4f0e6');
        raya(c, [22, 0, 22, -110], '#c8bca8', 4); poli(c, [18, -110, 22, -124, 26, -110], '#d8a83a');
        raya(c, [16, -76, 22, -84], OL, 3);
      } },
      laurel: { r: 20, trozos: ['#5a9a3a', '#7ac24a'], pinta(c, p, t) {
        const b = Math.sin(t * 1.3 + p.fase) * 0.1;
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.3 + b; c.save(); c.rotate(a); c.fillStyle = i % 2 ? '#5a9a3a' : '#7ac24a'; c.beginPath(); c.ellipse(20, 0, 14, 6, 0, 0, T); c.fill(); c.stroke(); c.restore(); }
      } },
      brasero: { r: 16, trozos: ['#d8a83a', '#ff7a1a'], pinta(c, p, t) {   // brasero de bronce con fuego vivo
        raya(c, [-10, 0, -4, -26], OL, 4); raya(c, [10, 0, 4, -26], OL, 4);
        c.fillStyle = 'rgba(255,170,60,.25)'; c.beginPath(); c.arc(0, -40, 26, 0, T); c.fill();
        for (let i = 0; i < 3; i++) { const f = Math.sin(t * 11 + i * 2 + p.fase) * 3; poli(c, [-12 + i * 8, -30, -6 + i * 8 + f, -52 - (i === 1 ? 10 : 0), 0 + i * 8, -30], i === 1 ? '#ffe96b' : '#ff7a1a', true); }
        caja(c, -16, -32, 32, 8, 3, '#d8a83a');
      } },
      lira: { r: 14, trozos: ['#d8a83a'], pinta(c) {
        c.lineWidth = 4; c.strokeStyle = '#d8a83a'; c.beginPath(); c.moveTo(-12, -40); c.quadraticCurveTo(-16, -10, 0, -4); c.quadraticCurveTo(16, -10, 12, -40); c.stroke();
        raya(c, [-12, -36, 12, -36], '#d8a83a', 4); c.strokeStyle = '#fff'; c.lineWidth = 1; for (const x of [-5, 0, 5]) raya(c, [x, -36, x, -8], '#fff', 1);
        caja(c, -6, -6, 12, 6, 2, '#a07a2a');
      } },
    },
    amb: { n: 20,   // destellos dorados que flotan
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : V.h + 20; },
      mueve(p, dt, v, t) { p.x += (v * 3 + Math.sin(t + p.f) * 10) * dt; p.y -= (10 + p.v * 14) * dt; },
      pinta(c, p, t) { const a = 0.5 + 0.5 * Math.sin(t * 3 + p.f), s = 4 * p.z; c.fillStyle = `rgba(255,220,110,${a})`; c.beginPath(); c.moveTo(p.x, p.y - s); c.lineTo(p.x + s * 0.3, p.y); c.lineTo(p.x, p.y + s); c.lineTo(p.x - s * 0.3, p.y); c.fill(); },
    },
  };

  /* ---------------- SECTOR NEÓN ---------------- */
  const CARTELES = [];   // los carteles de neón de la capa cercana: se apuntan al pintarla y parpadean en vivo
  ESCENARIOS.neon = {
    capas: [
      { par: 0.14, pinta(c, w, az) {   // rascacielos lejanos con ventanas encendidas y luces rojas en las antenas
        for (let x = -10; x < w; x += 40 + az() * 50) {
          const bw = 50 + az() * 70, bh = 260 + az() * 340, y = 660 - bh;
          c.fillStyle = '#231a4a'; c.fillRect(x, y, bw, H - y);
          for (let yy = y + 10; yy < 660; yy += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 10) if (az() < 0.28) { c.fillStyle = az() < 0.5 ? 'rgba(255,90,200,.55)' : 'rgba(90,230,255,.55)'; c.fillRect(xx, yy, 5, 7); }
          if (az() < 0.4) { c.fillStyle = '#231a4a'; c.fillRect(x + bw / 2 - 2, y - 50, 4, 50); c.fillStyle = '#ff4b5c'; c.fillRect(x + bw / 2 - 3, y - 54, 6, 6); }
        }
      } },
      { par: 0.34, pinta(c, w, az, m, mini) {   // edificios cercanos con sus carteles de neón
        if (!mini) CARTELES.length = 0;
        const textos = ['ABIERTO', '24 H', 'FANS OF', 'RAMEN', 'CABLES', 'HOTEL'], cols = ['#ff4fd8', '#4ff0ff', '#ffe14f', '#7dff6a'];
        for (let x = 0; x < w; x += 150 + az() * 140) {
          const bw = 110 + az() * 80, y = 330 + az() * 200;
          c.fillStyle = '#140e2c'; c.fillRect(x, y, bw, H - y); c.strokeStyle = '#2a2050'; c.lineWidth = 3; c.strokeRect(x, y, bw, H - y);
          c.fillStyle = '#2a2050'; for (let yy = y + 20; yy < 700; yy += 40) c.fillRect(x + 10, yy, bw - 20, 4);
          if (az() < 0.75 && !mini) CARTELES.push({ x: x + bw / 2, y: y + 34 + az() * 60, s: tr(textos[Math.floor(az() * textos.length)]), col: cols[Math.floor(az() * cols.length)], f: az() * 9 });
        }
      } },
    ],
    vivo(c, V, CAM, t) {
      for (const k of CARTELES) {
        const x = k.x - CAM.x * 0.34, y = k.y - CAM.y * 0.34; if (x < -120 || x > V.w + 120) continue;
        const on = Math.sin(t * 1.3 + k.f) > -0.7 && !(Math.sin(t * 31 + k.f * 7) > 0.93);   // a veces parpadea
        c.font = '800 22px "Baloo 2", system-ui, sans-serif'; const ww = c.measureText(k.s).width + 22;
        c.fillStyle = '#0c0820'; c.strokeStyle = on ? k.col : '#3a3050'; c.lineWidth = 3; c.beginPath(); rrPath(c, x - ww / 2, y - 18, ww, 36, 8); c.fill(); c.stroke();
        if (on) { c.shadowColor = k.col; c.shadowBlur = 14; }
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = on ? k.col : '#3a3050'; c.fillText(k.s, x, y + 1); c.shadowBlur = 0;
      }
    },
    suelo(c, az, sup) {
      ESC.traza(c, sup, 24); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      ESC.filas(c, 0, 52, 84, 42, 'rgba(10,8,24,.55)', 3);   // planchas de chapa
      c.fillStyle = 'rgba(160,170,200,.25)'; for (let y = 6; y < H; y += 52) for (let x = 6; x < W; x += 42) c.fillRect(x, y, 3, 3);   // remaches
      c.restore();
      for (let i = 0; i < 30; i++) {   // pistas de circuito que brillan
        let x = az() * W, y = sup[Math.floor(x)] + 40 + az() * 260; if (y >= H) continue;
        const col = az() < 0.5 ? '#4ff0ff' : '#ff4fd8'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 5; j++) { if (j % 2) y += (az() - 0.5) * 60; else x += 30 + az() * 70; c.lineTo(x, y); }
        c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 5, 0, T); c.fill();
      }
      ESC.entierra(c, az, sup, 100, 40, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.45) { caja(c, -10, -10, 20, 20, 2, '#20202c'); c.fillStyle = '#c7c7d0'; for (let i = -7; i <= 7; i += 4.6) { c.fillRect(i - 1, -14, 2, 4); c.fillRect(i - 1, 10, 2, 4); } c.fillStyle = '#4ff0ff'; c.fillRect(-3, -3, 6, 6); }   // chip
        else if (k < 0.75) { caja(c, -24, -6, 48, 12, 4, '#5a6074'); caja(c, -6, -9, 12, 18, 2, '#3e4460'); }   // tubería
        else { caja(c, -8, -12, 16, 24, 3, '#2a3a2a'); c.fillStyle = '#7dff6a'; c.fillRect(-5, -8, 10, 4); }   // batería
      });
    },
    capa(c, az, sup, m) {   // pasarela de acero con franjas de peligro y un neón al borde
      ESC.traza(c, sup, 10); c.strokeStyle = m.hierba; c.lineWidth = 20; c.lineCap = 'butt'; c.stroke();
      c.fillStyle = '#ffcb3d'; for (let x = 0; x < W; x += 16) { const y = sup[x]; if (y < H) { c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x + 8, y + 12); c.lineTo(x + 4, y + 20); c.lineTo(x - 4, y + 20); c.fill(); } }
      ESC.traza(c, sup, 1); c.strokeStyle = '#4ff0ff'; c.lineWidth = 4; c.stroke();
    },
    hueco: [70, 170],
    reparto: ['farola', 'farola', 'maquina', 'antena', 'barril', 'barril', 'holo', 'cono'],
    props: {
      farola: { r: 20, trozos: ['#5a6074', '#ff4fd8'], pinta(c, p, t) {
        raya(c, [0, 0, 0, -86], OL, 5); raya(c, [0, -86, 18, -90], OL, 5);
        c.fillStyle = 'rgba(255,79,216,.18)'; c.beginPath(); c.moveTo(14, -88); c.lineTo(48, 0); c.lineTo(-14, 0); c.fill();
        caja(c, 10, -94, 22, 8, 3, '#ff4fd8');
      } },
      maquina: { r: 24, fijo: true, trozos: ['#2e8bff', '#4ff0ff', '#20102c'], pinta(c, p, t) {   // la máquina que solo vende cables
        caja(c, -20, -70, 40, 70, 4, '#2e5bbf'); c.fillStyle = '#9ff4ff'; c.fillRect(-15, -62, 22, 40); c.strokeRect(-15, -62, 22, 40);
        c.strokeStyle = ['#ff4b5c', '#ffcb3d', '#6fd04a'][Math.floor(p.v * 3)]; c.lineWidth = 2; for (let y = -56; y < -24; y += 9) { c.beginPath(); c.moveTo(-12, y); c.quadraticCurveTo(-4, y + 5, 4, y); c.stroke(); }
        caja(c, 10, -60, 6, 22, 2, '#20202c'); caja(c, -14, -16, 28, 8, 2, '#20202c');
        ESC.txt(c, tr('CABLES'), 0, -66, 7, Math.sin(t * 4 + p.fase) > 0 ? '#ffe14f' : '#fff');
      } },
      antena: { r: 22, trozos: ['#c7c7d0', '#5a6074'], pinta(c, p, t) {
        raya(c, [0, 0, 0, -40], OL, 4);
        c.save(); c.translate(0, -44); c.rotate(-0.7 + p.v * 0.4); c.fillStyle = '#c7c7d0'; c.beginPath(); c.arc(0, 0, 20, 0.1, Math.PI - 0.1); c.closePath(); c.fill(); c.stroke(); raya(c, [0, 4, 0, 20], OL, 3); c.restore();
        c.fillStyle = Math.sin(t * 5 + p.fase) > 0 ? '#ff4b5c' : '#5a1a22'; c.beginPath(); c.arc(0, -42, 3, 0, T); c.fill();
      } },
      barril: { r: 16, trozos: ['#3a8a3a', '#7dff6a'], pinta(c, p, t) {   // barril con algo verde que brilla
        caja(c, -14, -36, 28, 36, 4, '#3a6a3a'); c.fillStyle = '#2a4a2a'; c.fillRect(-14, -26, 28, 3); c.fillRect(-14, -12, 28, 3);
        c.fillStyle = `rgba(125,255,106,${0.5 + 0.3 * Math.sin(t * 3 + p.fase)})`; c.beginPath(); c.ellipse(0, -36, 12, 4, 0, 0, T); c.fill();
      } },
      holo: { r: 22, fijo: true, trozos: ['#4ff0ff', '#2a2050'], pinta(c, p, t) {   // holograma que tiembla
        caja(c, -18, -10, 36, 10, 3, '#2a2050');
        if (Math.sin(t * 17 + p.fase) > -0.85) {
          c.save(); c.globalAlpha = 0.55 + 0.2 * Math.sin(t * 6); c.fillStyle = '#4ff0ff'; c.beginPath(); c.moveTo(-14, -10); c.lineTo(14, -10); c.lineTo(28, -84); c.lineTo(-28, -84); c.fill();
          c.globalAlpha = 1; ESC.txt(c, 'M', Math.sin(t * 40) * 1.5, -50, 30, '#e8ffff'); c.restore();
        }
      } },
      cono: { r: 12, trozos: ['#ff7a1a', '#fff'], pinta(c) { poli(c, [-14, 0, 14, 0, 4, -30, -4, -30], '#ff7a1a'); c.fillStyle = '#fff'; c.fillRect(-8, -18, 16, 5); } },
    },
    amb: { n: 60,   // lluvia que se tuerce con el viento
      nace(p, V, primera) { p.x = Math.random() * (V.w + 200) - 100; p.y = primera ? Math.random() * V.h : -40 - Math.random() * 60; },
      mueve(p, dt, v) { p.vx = v * 14; p.x += p.vx * dt; p.y += (620 + p.v * 260) * dt * p.z; },
      pinta(c, p) { c.strokeStyle = 'rgba(160,200,255,.45)'; c.lineWidth = 1.6 * p.z; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - (p.vx || 0) * 0.04, p.y - 18 * p.z); c.stroke(); },
    },
  };
})();

;
// Fans of Boom · ESCENARIOS (4 de 4): la LAN Party de la Comunidad Gamer (un polideportivo a oscuras, filas de pantallas, luces RGB y un
// suelo de cajas de pizza) y el Sótano de Microblizz de los Olvidados (bombillas que se balancean, tuberías, cajas y una rata). Solo dibujo.
'use strict';
(() => {
  const { T, caja, bola, poli, raya } = ESC, W = BOOM.mundo.ancho, H = BOOM.mundo.alto;
  const rgb = (t, d, l) => `hsl(${((t * 90 + d) % 360 + 360) % 360},95%,${l || 60}%)`;

  /* ---------------- LA LAN PARTY ---------------- */
  ESCENARIOS.lan = {
    capas: [
      { par: 0.14, pinta(c, w, az) {   // el polideportivo: gradas, la pancarta y filas de mesas con pantallas encendidas
        c.fillStyle = '#2a1c46'; for (let i = 0; i < 6; i++) c.fillRect(0, 300 + i * 34, w, 20);
        for (let x = 140; x < w; x += 700) {
          caja(c, x, 130, 300, 70, 8, '#3a1e5a'); ESC.txt(c, tr('LAN PARTY'), x + 150, 166, 40, '#ffcb3d');
          c.fillStyle = '#2a1a40'; c.fillRect(x + 400, 120, 6, 120); c.strokeStyle = '#ff7a1a'; c.lineWidth = 4; c.beginPath(); c.ellipse(x + 380, 240, 22, 6, 0, 0, T); c.stroke();   // la canasta de baloncesto
        }
        for (let x = 0; x < w; x += 360) {   // guirnaldas de banderines de los clanes
          for (let i = 0; i < 12; i++) { const bx = x + i * 30, by = 250 + Math.sin(i / 11 * Math.PI) * 30; c.fillStyle = ['#ff4b5c', '#2e8bff', '#ffcb3d', '#7dff6a', '#ff4fd8'][(i + x / 360) % 5]; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 24, by + 2); c.lineTo(bx + 12, by + 26); c.fill(); }
        }
        for (let x = 520; x < w; x += 700) { caja(c, x, 330, 120, 74, 6, '#120c20'); c.fillStyle = '#1a3a6a'; c.fillRect(x + 8, 338, 104, 58); ESC.txt(c, 'GG', x + 60, 368, 34, '#7dff6a'); }   // el marcador
        for (let fila = 0; fila < 3; fila++) {
          const y = 560 + fila * 40;
          c.fillStyle = '#2a1e40'; c.fillRect(0, y, w, 10);
          for (let x = 10 + fila * 18; x < w; x += 46) { c.fillStyle = '#120c20'; c.fillRect(x, y - 24, 30, 22); c.fillStyle = az() < 0.5 ? 'rgba(90,180,255,.6)' : 'rgba(180,120,255,.55)'; c.fillRect(x + 3, y - 21, 24, 16); }
        }
      } },
      { par: 0.34, pinta(c, w, az) {   // jugadores de espaldas con cascos, mirando sus pantallas
        c.fillStyle = '#0e0a18'; c.fillRect(0, 640, w, H);
        for (let x = 20; x < w; x += 90 + az() * 60) {
          c.fillStyle = '#5a8aff'; c.globalAlpha = 0.5; c.fillRect(x - 30, 560, 60, 40); c.globalAlpha = 1;
          c.fillStyle = '#0e0a18'; c.fillRect(x - 34, 600, 68, 8);
          c.beginPath(); c.arc(x, 612, 18, 0, T); c.fill(); c.fillRect(x - 24, 626, 48, 30);
          c.strokeStyle = '#0e0a18'; c.lineWidth = 5; c.beginPath(); c.arc(x, 612, 22, Math.PI, 0); c.stroke();
          c.fillStyle = '#ff4fd8'; c.fillRect(x - 26, 608, 6, 10); c.fillRect(x + 20, 608, 6, 10);
        }
      } },
    ],
    vivo(c, V, CAM, t) {   // la tira de luces RGB del techo y un baño de color que va cambiando
      const y = 40 - CAM.y * 0.4;
      for (let x = ((-CAM.x * 0.4) % 24 + 24) % 24 - 24, i = 0; x < V.w + 24; x += 24, i++) {
        c.fillStyle = rgb(t, (x + CAM.x * 0.4) * 0.6); c.beginPath(); c.arc(x, y, 5, 0, T); c.fill();
      }
      c.fillStyle = rgb(t * 0.3, 0, 50); c.globalAlpha = 0.06; c.fillRect(0, 0, V.w, V.h); c.globalAlpha = 1;
    },
    suelo(c, az, sup) {
      ESC.traza(c, sup, 22); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      for (let y = 0, f = 0; y < H; y += 28, f++) for (let x = -((f * 47) % 110); x < W; x += 110) {   // cajas de pizza apiladas
        c.fillStyle = (f + Math.floor(x / 110)) % 3 ? 'rgba(255,220,170,.10)' : 'rgba(40,20,10,.12)'; c.fillRect(x + 2, y + 2, 106, 24);
        c.strokeStyle = 'rgba(60,30,14,.4)'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, 106, 24);
        if ((x * 3 + y) % 7 < 2) { c.fillStyle = 'rgba(120,60,20,.25)'; c.beginPath(); c.arc(x + 30 + (y % 50), y + 14, 7, 0, T); c.fill(); }   // manchas de grasa
      }
      c.restore();
      ESC.entierra(c, az, sup, 140, 36, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.3) { caja(c, -7, -12, 14, 24, 4, ['#7dff6a', '#4ff0ff', '#ff4fd8'][Math.floor(az() * 3)]); c.fillStyle = OL; c.fillRect(-7, -6, 14, 7); }   // lata de bebida energética
        else if (k < 0.5) { caja(c, -14, -8, 28, 16, 8, '#2a2a3a'); bola(c, -6, -1, 2.5, '#ff4b5c'); bola(c, 7, -1, 2.5, '#2e8bff'); }   // mando
        else if (k < 0.68) { caja(c, -7, -11, 14, 22, 7, '#3a3a4a'); c.fillStyle = rgb(az() * 4, 0); c.fillRect(-1, -9, 2, 6); }   // ratón
        else if (k < 0.85) { caja(c, -6, -6, 12, 12, 2, '#e8e0d0'); c.fillStyle = OL; c.fillRect(-2, -3, 4, 4); }   // tecla
        else { poli(c, [0, -12, 12, 10, -12, 10], '#e8a040'); c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(0, 2, 2.6, 0, T); c.arc(4, 6, 2, 0, T); c.fill(); }   // trozo de pizza
      });
    },
    capa(c, az, sup, m) {   // la maraña de cables por encima de todo
      ESC.traza(c, sup, 10); c.strokeStyle = m.hierba; c.lineWidth = 20; c.lineCap = 'butt'; c.stroke();
      const cols = ['#ff4b5c', '#2e8bff', '#ffcb3d', '#7dff6a', '#ff4fd8', '#e8e0d0'];
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = cols[i]; c.lineWidth = 3; c.beginPath();
        for (let x = 0; x < W; x += 6) { const y = sup[x] + 6 + i * 2.2 + Math.sin(x * (0.02 + i * 0.007) + i) * 4; (x ? c.lineTo(x, y) : c.moveTo(x, y)); }
        c.stroke();
      }
      ESC.traza(c, sup, 1); c.strokeStyle = '#4a4a5e'; c.lineWidth = 3; c.stroke();
    },
    hueco: [70, 160],
    reparto: ['torre', 'torre', 'monitor', 'monitor', 'silla', 'pizza', 'latas', 'router'],
    props: {
      torre: { r: 24, trozos: ['#20202c', '#ff4fd8', '#4ff0ff'], pinta(c, p, t) {   // la torre del PC con sus ventiladores RGB
        caja(c, -16, -62, 32, 62, 4, '#20202c'); c.fillStyle = '#34344a'; c.fillRect(-12, -58, 18, 54);
        for (const y of [-46, -24]) { c.strokeStyle = rgb(t, y * 3 + p.v * 300); c.lineWidth = 3; c.beginPath(); c.arc(-3, y, 7, 0, T); c.stroke(); c.save(); c.translate(-3, y); c.rotate(t * 12); c.fillStyle = rgb(t, y * 3 + p.v * 300, 75); c.fillRect(-6, -1, 12, 2); c.restore(); }
        c.fillStyle = rgb(t, p.v * 300); c.fillRect(10, -58, 3, 54);
      } },
      monitor: { r: 24, trozos: ['#20202c', '#5ab4ff'], pinta(c, p, t) {   // un monitor con la partida a medias
        c.fillStyle = OL; c.fillRect(-3, -14, 6, 14); caja(c, -14, -4, 28, 4, 2, '#20202c');
        caja(c, -30, -56, 60, 42, 4, '#20202c'); c.fillStyle = '#1a3a6a'; c.fillRect(-26, -52, 52, 34);
        c.fillStyle = '#6fd04a'; c.fillRect(-26, -26, 52, 8); c.fillStyle = Math.sin(t * 6 + p.fase) > 0 ? '#ffcb3d' : '#ff7a1a'; c.beginPath(); c.arc(4 + Math.sin(t + p.fase) * 12, -36, 5, 0, T); c.fill();
        caja(c, -26, -8, 40, 7, 2, '#3a3a4a'); c.fillStyle = rgb(t, p.v * 200); c.fillRect(-24, -6, 36, 2);
      } },
      silla: { r: 20, trozos: ['#20202c', '#ff4b5c'], pinta(c, p, t) {   // silla gamer
        raya(c, [-12, -2, 12, -2], OL, 3); c.fillStyle = OL; c.fillRect(-2, -18, 4, 16);
        caja(c, -14, -24, 28, 7, 3, '#20202c'); caja(c, -14, -64, 12, 42, 5, '#20202c'); c.fillStyle = '#ff4b5c'; c.fillRect(-11, -60, 6, 34);
      } },
      pizza: { r: 16, trozos: ['#c8a06a', '#e8a040'], pinta(c) {   // caja de pizza abierta con lo que queda
        c.save(); c.translate(-18, -8); c.rotate(-1.2); caja(c, 0, -2, 36, 4, 1, '#c8a06a'); c.restore();
        caja(c, -18, -8, 36, 8, 2, '#c8a06a'); poli(c, [-12, -8, 0, -14, 6, -8], '#e8a040'); c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(-3, -10, 1.8, 0, T); c.fill();
      } },
      latas: { r: 16, trozos: ['#7dff6a', '#4ff0ff'], pinta(c, p) {   // la pirámide de latas
        const cols = ['#7dff6a', '#4ff0ff', '#ff4fd8'];
        for (const [x, y, i] of [[-14, 0, 0], [0, 0, 1], [14, 0, 2], [-7, -22, 1], [7, -22, 0], [0, -44, 2]]) { if (p.v < 0.4 && y < -30) continue; caja(c, x - 6, y - 20, 12, 20, 3, cols[i]); c.fillStyle = OL; c.fillRect(x - 6, y - 14, 12, 5); }
      } },
      router: { r: 12, trozos: ['#20202c', '#7dff6a'], pinta(c, p, t) {
        raya(c, [-8, -12, -12, -30], OL, 3); raya(c, [8, -12, 12, -30], OL, 3);
        caja(c, -16, -12, 32, 12, 3, '#20202c');
        for (let i = 0; i < 4; i++) { c.fillStyle = Math.sin(t * 9 + i * 1.7 + p.fase) > 0 ? '#7dff6a' : '#1a3a1a'; c.fillRect(-11 + i * 6, -8, 3, 3); }
      } },
    },
    amb: { n: 20,   // puntitos de luz de colores en el aire
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : V.h + 10; },
      mueve(p, dt, v, t) { p.x += (v * 2 + Math.sin(t + p.f) * 12) * dt; p.y -= (8 + p.v * 10) * dt; },
      pinta(c, p, t) { c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + p.f); c.fillStyle = rgb(t, p.f * 60); c.beginPath(); c.arc(p.x, p.y, 3 * p.z, 0, T); c.fill(); c.globalAlpha = 1; },
    },
  };

  /* ---------------- EL SÓTANO DE MICROBLIZZ ---------------- */
  ESCENARIOS.sotano = {
    capas: [
      { par: 0.14, pinta(c, w, az) {   // pared de ladrillo con estanterías llenas de cajas
        c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); ESC.filas(c, 0, 26, 54, 27, 'rgba(20,10,10,.35)', 2); c.restore();
        for (let x = 30; x < w; x += 260 + az() * 160) {
          for (let y = 260; y <= 500; y += 80) {
            c.fillStyle = '#3a2a24'; c.fillRect(x, y, 190, 8);
            for (let bx = x + 6; bx < x + 180; bx += 30 + az() * 20) { const bh = 30 + az() * 36; c.fillStyle = az() < 0.5 ? '#6a5040' : '#5a4436'; c.fillRect(bx, y - bh, 26, bh); }
          }
          c.fillStyle = '#3a2a24'; c.fillRect(x, 200, 6, 400); c.fillRect(x + 184, 200, 6, 400);
        }
      } },
      { par: 0.34, pinta(c, w, az) {   // tuberías gordas con válvulas y telarañas
        for (const y of [90, 140]) { c.fillStyle = y === 90 ? '#5a4e4a' : '#6a3a2a'; c.fillRect(0, y, w, 22); c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(-4, y, w + 8, 22); for (let x = 60; x < w; x += 220) { c.fillStyle = '#4a3e3a'; c.fillRect(x, y - 4, 14, 30); c.strokeRect(x, y - 4, 14, 30); } }
        for (let x = 200; x < w; x += 480 + az() * 300) {
          c.fillStyle = '#5a4e4a'; c.fillRect(x, 160, 24, H); c.strokeRect(x, 160, 24, H);
          c.strokeStyle = '#c0392b'; c.lineWidth = 5; c.beginPath(); c.arc(x + 12, 420, 15, 0, T); c.moveTo(x - 3, 420); c.lineTo(x + 27, 420); c.moveTo(x + 12, 405); c.lineTo(x + 12, 435); c.stroke(); c.strokeStyle = OL; c.lineWidth = 3;   // la llave de paso
          c.strokeStyle = 'rgba(230,230,230,.35)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(x + 24, 160 + 70); c.lineTo(x + 24 + 70 * Math.cos(i * 0.4 - 1.5), 230 + 70 * Math.sin(i * 0.4 - 1.5) + 70); } c.stroke();
        }
      } },
    ],
    vivo(c, V, CAM, t) {   // bombillas que cuelgan del techo y se balancean
      for (let i = 0; i < 5; i++) {
        const x0 = ((i * 430 + 180 - CAM.x * 0.6) % 2150 + 2150) % 2150 - 300, y0 = -CAM.y * 0.6, a = Math.sin(t * 1.1 + i * 2.3) * 0.18, l = 120 + (i % 3) * 30;
        const x = x0 + Math.sin(a) * l, y = y0 + Math.cos(a) * l;
        c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke();
        const g = c.createRadialGradient(x, y, 4, x, y, 220); g.addColorStop(0, 'rgba(255,220,140,.28)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 220, 0, T); c.fill();
        c.lineWidth = 3; bola(c, x, y + 8, 9, Math.sin(t * 13 + i * 4) > 0.95 ? '#c8a860' : '#ffe9a8');
      }
    },
    suelo(c, az, sup) {
      ESC.traza(c, sup, 70); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.save(); c.clip();
      ESC.filas(c, 0, 26, 54, 27, 'rgba(30,14,10,.35)', 2.5);   // los cimientos de ladrillo, debajo del hormigón
      c.restore();
      for (let i = 0; i < 26; i++) {   // grietas en el hormigón
        let x = az() * W, y = sup[Math.floor(x)] + 10; if (y >= H) continue;
        c.strokeStyle = 'rgba(30,20,20,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 4; j++) { x += (az() - 0.5) * 30; y += 10 + az() * 14; c.lineTo(x, y); }
        c.stroke();
      }
      ESC.entierra(c, az, sup, 140, 50, 340, (c, az) => {
        const k = az(); ESC.borde(c, 2.5);
        if (k < 0.25) { caja(c, -16, -8, 32, 16, 3, '#9a9aa6'); c.fillStyle = '#2a2a34'; c.fillRect(-12, -4, 12, 3); bola(c, 9, 0, 3, '#ff4b5c'); }   // consola vieja
        else if (k < 0.45) { caja(c, -12, -7, 24, 14, 2, '#20102c'); c.fillStyle = '#e8e0d0'; c.fillRect(-8, -5, 16, 4); }   // cinta de vídeo
        else if (k < 0.62) { caja(c, -10, -12, 20, 24, 3, '#8a8aa0'); c.fillStyle = '#ffcb3d'; c.fillRect(-7, -8, 14, 10); }   // cartucho
        else if (k < 0.8) { bola(c, 0, 0, 10, '#d8d8e0'); bola(c, 0, 0, 3, '#5b5f66'); }   // un disco sin caja
        else { caja(c, -14, -10, 28, 20, 2, '#7a5a40'); raya(c, [-14, -2, 14, -2], '#ffcb3d', 3); }   // caja aplastada
      });
    },
    capa(c, az, sup, m) {   // la losa de hormigón, con charcos y la línea amarilla pintada
      ESC.traza(c, sup, 14); c.strokeStyle = m.hierba; c.lineWidth = 28; c.lineCap = 'butt'; c.stroke();
      ESC.traza(c, sup, 10); c.strokeStyle = 'rgba(255,203,61,.75)'; c.lineWidth = 4; c.setLineDash([26, 18]); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(120,160,200,.45)'; for (let x = 90; x < W; x += 230 + (x * 7) % 90) { const y = sup[x]; if (y < H) { c.beginPath(); c.ellipse(x, y + 3, 26, 3.5, 0, 0, T); c.fill(); } }
      ESC.traza(c, sup, 1); c.strokeStyle = '#b8b6b0'; c.lineWidth = 3; c.stroke();
    },
    hueco: [70, 160],
    reparto: ['cajas', 'cajas', 'cajas', 'arcade', 'rata', 'fregona', 'tuberia', 'salida'],
    props: {
      cajas: { r: 26, fijo: true, trozos: ['#8a6a4a', '#6a5040'], pinta(c, p) {   // cajas apiladas con su etiqueta
        const textos = ['PROTOTIPOS', 'NO ABRIR', '2009', 'IDEAS'];
        caja(c, -26, -32, 34, 32, 2, '#8a6a4a'); caja(c, 6, -26, 24, 26, 2, '#7a5a40');
        if (p.v > 0.3) caja(c, -18, -58, 30, 26, 2, '#9a7a56');
        ESC.txt(c, tr(textos[Math.floor(p.v * textos.length)]), -9, -16, 7, '#ffe9c6');
      } },
      arcade: { r: 28, fijo: true, trozos: ['#5b3d8a', '#20102c'], pinta(c, p, t) {   // una recreativa olvidada que aún se enciende
        poli(c, [-18, 0, -18, -60, -12, -76, 18, -76, 18, 0], '#5b3d8a');
        c.fillStyle = '#20102c'; c.fillRect(-12, -62, 24, 20);
        if (Math.sin(t * 7 + p.fase) > -0.5) { c.fillStyle = '#6fd04a'; c.fillRect(-9, -59, 18, 14); ESC.txt(c, tr('PULSA'), 0, -52, 6, '#20102c'); }
        caja(c, -18, -40, 36, 8, 2, '#3a2a4a'); bola(c, -6, -42, 3, '#ff4b5c'); bola(c, 5, -42, 2.6, '#ffcb3d');
        c.fillStyle = '#ffcb3d'; c.fillRect(-12, -74, 24, 6);
      } },
      rata: { r: 10, trozos: ['#8a8090', '#d98aa0'], pinta(c, p, t) {   // la rata del sótano, que mira y menea la cola
        const m = Math.sin(t * 4 + p.fase);
        c.strokeStyle = '#d98aa0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-10, -4); c.quadraticCurveTo(-22, -4 + m * 6, -26, -12); c.stroke();
        c.lineWidth = 3; c.strokeStyle = OL; c.fillStyle = '#8a8090'; c.beginPath(); c.ellipse(0, -7, 12, 7, 0, 0, T); c.fill(); c.stroke();
        bola(c, 11, -9, 5, '#8a8090'); bola(c, 6, -15, 3, '#d98aa0');
        if (Math.sin(t * 2.7 + p.fase * 3) > -0.9) { c.fillStyle = '#ff4b5c'; c.fillRect(12, -11, 2.5, 2.5); }
      } },
      fregona: { r: 18, trozos: ['#ffcb3d', '#c7c7d0'], pinta(c) {   // cubo y fregona
        poli(c, [-14, -24, 14, -24, 11, 0, -11, 0], '#ffcb3d'); c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.arc(0, -24, 13, Math.PI, 0); c.stroke();
        c.save(); c.rotate(0.3); raya(c, [4, -22, 4, -78], '#8a5a34', 4); c.restore();
        c.fillStyle = '#c7c7d0'; for (let i = -2; i <= 2; i++) c.fillRect(1 + i * 3, -30, 2.5, 10);
      } },
      tuberia: { r: 20, atras: true, hunde: 10, trozos: ['#6a3a2a', '#5a4e4a'], pinta(c, p, t) {   // tubería que sale del suelo y gotea
        caja(c, -8, -70, 16, 74, 3, '#6a3a2a'); caja(c, -8, -78, 34, 14, 4, '#6a3a2a'); caja(c, -12, -40, 24, 8, 2, '#4a3e3a');
        const k = (t * 0.9 + p.v) % 1; c.fillStyle = '#9ad0ff'; c.beginPath(); c.arc(22, -62 + k * 60, 3, 0, T); c.fill();
      } },
      salida: { r: 16, fijo: true, trozos: ['#3aa84a', '#fff'], pinta(c, p, t) {
        raya(c, [0, 0, 0, -50], OL, 4);
        caja(c, -26, -66, 52, 20, 3, Math.sin(t * 9 + p.fase) > -0.9 ? '#3aa84a' : '#1a4a22'); ESC.txt(c, tr('SALIDA'), 0, -56, 10, '#fff');
      } },
    },
    amb: { n: 22,   // polvo que flota a la luz de las bombillas
      nace(p, V, primera) { p.x = Math.random() * V.w; p.y = primera ? Math.random() * V.h : -10; },
      mueve(p, dt, v, t) { p.x += (v * 2 + Math.sin(t * 0.6 + p.f) * 8) * dt; p.y += (6 + p.v * 8) * dt; },
      pinta(c, p, t) { c.fillStyle = `rgba(255,230,190,${0.2 + 0.3 * Math.max(0, Math.sin(t + p.f))})`; c.fillRect(p.x, p.y, 2.2 * p.z, 2.2 * p.z); },
    },
  };
})();

;
// Fans of Boom · ESTELAS: el aspecto propio de cada facción en el aire y al explotar: la estela que deja su tiro, los colores y trozos
// de su explosión (tornillos, huesos, píxeles, pelo, confeti, teclas…) y la palabra que suelta a veces. Solo adorno: la partida no lo mira.
'use strict';
const ESTELAS = (() => {
  const T = 6.2832;
  const E = {   // estela, colores de la bola de fuego (fuera, dentro), trozos que saltan y su forma, y la palabra de la explosión grande
    tapacubos: { tiro: 'clank', estela: 'espiral', col: '#ff9a2a', bola: ['#ffe0b0', '#ff9a2a'], trozos: ['#9aa0a8', '#ff9a2a', '#6b4a2e'], k: 'tornillo' },
    ataud: { tiro: 'wail', estela: 'humo', col: '#7dff8a', bola: ['#e8ffe8', '#7dff8a'], trozos: ['#f4ecd8', '#7dff8a'], k: 'hueso' },
    antena: { tiro: 'laser', estela: 'luz', col: '#7cf0ff', bola: ['#ffffff', '#7cf0ff'], trozos: ['#7cf0ff', '#ff4bd8', '#ffffff'], k: 'pixel' },
    gatotanque: { tiro: 'pop', estela: 'pelos', col: '#ffd24a', bola: ['#fff3b0', '#ffd24a'], trozos: ['#ffd24a', '#ff8fb8'], k: 'pelo', palabra: '¡Miau!' },
    carroza: { tiro: 'hype', estela: 'corazones', col: '#ff4bd8', bola: ['#ffd0f4', '#b86bff'], trozos: ['#ff4bd8', '#7a3ad8', '#ffcb3d', '#7cf0ff'], k: 'confeti', palabra: '+1.000 espectadores' },
    carro: { tiro: 'zap', estela: 'chispa', col: '#ffe96b', bola: ['#ffffff', '#ffcb3d'], trozos: ['#ffe96b', '#fff3b0', '#c9a43a'], k: 'estrella' },
    silla: { tiro: 'blip', estela: 'combo', col: '#3aff9a', bola: ['#e0fff0', '#ff3a5a'], trozos: ['#e8e8f0', '#ff3a5a', '#3aff9a'], k: 'tecla', palabra: 'GG' },
    drakkar: { tiro: 'roll', estela: 'glitch', col: '#d84a3a', bola: ['#ffe0d0', '#d84a3a'], trozos: ['#d84a3a', '#e8e0c8', '#8a5a3c'], k: 'bloque' },
    grua: { tiro: 'horn', estela: 'flash', col: '#fff3b0', bola: ['#ffffff', '#ffcb3d'], trozos: ['#ffcb3d', '#ffffff', '#ff4b5c'], k: 'confeti', palabra: '¡Corten!' },
  };
  const BASE = { estela: 'puntos', col: '#ffffff', bola: ['#fff3b0', '#ff9a2a'], trozos: ['#ffcb3d', '#ff7a1a'], k: 'pixel' };
  const de = id => E[id] || BASE;
  const ruido = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };   // fijo por punto: la estela no tiembla de un fotograma a otro

  function estela(c, p, cx, cy, t) {
    const e = de(p.movil), l = p.traza, n = l.length; if (!n) return;
    const pt = i => [l[i][0] - cx, l[i][1] - cy];
    c.save();
    if (e.estela === 'luz') {   // línea recta de luz que parpadea
      c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 30); c.strokeStyle = e.col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
      for (let i = Math.max(0, n - 40); i < n; i++) { const [x, y] = pt(i); i === Math.max(0, n - 40) ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
    } else for (let i = 0; i < n; i++) {
      const [x, y] = pt(i), k = i / n, viejo = 1 - k;   // k: 0 el más antiguo, 1 el último
      if (x < -20 || x > PINTAR.V.w + 20) continue;
      c.globalAlpha = 0.25 + 0.6 * k;
      if (e.estela === 'espiral') { const o = Math.sin(i * 1.3) * 6; c.fillStyle = i % 2 ? e.col : '#ffe0b0'; c.fillRect(x - 2 + o, y - 2 - o, 4, 4); }
      else if (e.estela === 'humo') { c.fillStyle = e.col; c.globalAlpha = 0.12 + 0.3 * k; c.beginPath(); c.arc(x, y - viejo * 10, 3 + viejo * 8, 0, T); c.fill(); }
      else if (e.estela === 'pelos') { c.strokeStyle = e.col; c.lineWidth = 2; const b = ruido(i) * T; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * 6, y + Math.sin(b) * 6); c.stroke(); }
      else if (e.estela === 'corazones') { if (i % 3) continue; c.fillStyle = i % 2 ? e.col : '#b86bff'; c.beginPath(); c.moveTo(x, y + 3); c.bezierCurveTo(x - 5, y - 1, x - 3, y - 5, x, y - 2); c.bezierCurveTo(x + 3, y - 5, x + 5, y - 1, x, y + 3); c.fill(); }
      else if (e.estela === 'chispa') { c.strokeStyle = e.col; c.lineWidth = 2; const o = ruido(i) * 10 - 5; c.beginPath(); c.moveTo(x - 3, y + o); c.lineTo(x + 3, y - o); c.stroke(); }
      else if (e.estela === 'combo') { if (i % 8 || !k) continue; c.fillStyle = e.col; c.font = '900 11px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('x' + (2 + (i / 8 | 0) % 3), x, y); }
      else if (e.estela === 'glitch') { c.fillStyle = ruido(i) < 0.5 ? e.col : '#7cf0ff'; const o = (ruido(i + 9) - 0.5) * 12; c.fillRect(x + o - 3, y - 2, 6, 4); }
      else if (e.estela === 'flash') { if (i % 4) continue; c.fillStyle = e.col; const r = 2 + ruido(i) * 4; c.beginPath(); for (let j = 0; j < 8; j++) { const b = j / 8 * T, rr = j % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); } c.fill(); }
      else { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x, y, 2.5, 0, T); c.fill(); }
    }
    c.restore();
  }
  // un trozo de explosión (la forma la dice la facción)
  function trozo(c, k, x, y, s, col, giro) {
    c.fillStyle = col;
    if (k === 'tornillo') { c.save(); c.translate(x, y); c.rotate(giro); c.fillRect(-s, -s * 0.3, s * 2, s * 0.6); c.fillRect(-s * 0.4, -s * 0.7, s * 0.8, s * 1.4); c.restore(); }
    else if (k === 'hueso') { c.save(); c.translate(x, y); c.rotate(giro); c.fillRect(-s, -s * 0.25, s * 2, s * 0.5); c.beginPath(); c.arc(-s, 0, s * 0.45, 0, T); c.arc(s, 0, s * 0.45, 0, T); c.fill(); c.restore(); }
    else if (k === 'pelo') { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(giro) * s * 2, y + Math.sin(giro) * s * 2); c.stroke(); }
    else if (k === 'confeti') { c.save(); c.translate(x, y); c.rotate(giro); c.fillRect(-s, -s * 0.4, s * 2, s * 0.8); c.restore(); }
    else if (k === 'estrella') { c.beginPath(); for (let j = 0; j < 8; j++) { const b = j / 8 * T + giro, r = j % 2 ? s * 0.4 : s * 1.2; c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.fill(); }
    else if (k === 'tecla') { c.save(); c.translate(x, y); c.rotate(giro); c.fillRect(-s, -s, s * 2, s * 2); c.strokeStyle = OL; c.lineWidth = 1.5; c.strokeRect(-s, -s, s * 2, s * 2); c.restore(); }
    else if (k === 'bloque') c.fillRect(Math.round(x / 4) * 4 - s, Math.round(y / 4) * 4 - s, s * 2, s * 2);
    else c.fillRect(x - s / 2, y - s / 2, s, s);
  }
  return { de, estela, trozo };
})();

;
// Fans of Boom · CUERPOS: el dibujo de cada móvil, uno por facción (la furgoneta de JunkCoon, el ataúd con ruedas, la antena orbital…).
// Se dibuja ya colocado: (0, 0) son los pies, mirando a la derecha e inclinado con la cuesta. El cañón lo pone pintar.js encima. Solo dibujo.
'use strict';
const CUERPOS = (() => {
  const T = 6.2832;
  const borde = c => { c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = 'round'; };
  const caja = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); rrPath(c, x, y, w, h, r); c.fill(); c.stroke(); };
  const bola = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); c.stroke(); };
  const ruedas = (c, xs, r, col, t) => xs.forEach(x => { bola(c, x, -r, r, col); c.fillStyle = OL; c.fillRect(x - 1, -r - r * 0.6, 2, r * 1.2); });
  const orugas = (c, col) => { caja(c, -25, -10, 50, 11, 5.5, col); c.fillStyle = '#a99ac4'; for (let i = -16; i <= 16; i += 11) { c.beginPath(); c.arc(i, -4.5, 3.4, 0, T); c.fill(); } };
  const bandera = (c, x, y, E) => {   // el banderín del equipo: así se ve de qué lado es cada uno
    c.fillStyle = OL; c.fillRect(x - 1, y - 18, 2.5, 18);
    c.fillStyle = E.color; c.beginPath(); c.moveTo(x + 1, y - 18); c.lineTo(x + 13, y - 14); c.lineTo(x + 1, y - 10); c.closePath(); c.fill(); c.stroke();
  };
  const ojo = (c, x, y, r, col) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); c.stroke(); c.fillStyle = col || OL; c.beginPath(); c.arc(x + r * 0.3, y, r * 0.5, 0, T); c.fill(); };

  const D = {
    tapacubos(c, k, E) {   // furgoneta oxidada con el mapache al volante y la cola por la ventana
      ruedas(c, [-15, 15], 7, '#3a3a44');
      caja(c, -26, -32, 50, 22, 6, k[0]);
      c.fillStyle = '#6b4a2e'; c.beginPath(); c.arc(-14, -20, 4, 0, T); c.arc(4, -15, 3, 0, T); c.fill();   // óxido
      caja(c, 6, -29, 15, 10, 3, '#bfe8ff');
      bola(c, 14, -24, 5, k[1]); c.fillStyle = OL; c.fillRect(10, -26, 8, 2.6);   // el antifaz del mapache
      c.save(); c.translate(-26, -24); c.rotate(-0.5); caja(c, -14, -4, 16, 8, 4, k[1]); c.fillStyle = OL; c.fillRect(-10, -4, 3, 8); c.fillRect(-4, -4, 3, 8); c.restore();
      bandera(c, -20, -32, E);
    },
    ataud(c, k, E, t) {   // ataúd con ruedas de carro y dos velas
      ruedas(c, [-16, 16], 8, '#6b4a2e');
      c.fillStyle = k[0]; c.beginPath(); c.moveTo(-26, -16); c.lineTo(-18, -30); c.lineTo(20, -30); c.lineTo(27, -16); c.lineTo(20, -9); c.lineTo(-18, -9); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = k[1]; c.fillRect(-2, -27, 4, 16); c.fillRect(-7, -22, 14, 4);   // la cruz
      for (const x of [-15, 14]) {
        caja(c, x - 2.5, -40, 5, 10, 1.5, '#f4ecd8');
        c.fillStyle = Math.sin(t * 14 + x) > 0 ? k[2] : '#ffe96b'; c.beginPath(); c.ellipse(x, -44, 2.4, 3.6, 0, 0, T); c.fill();
      }
      bandera(c, -22, -24, E);
    },
    antena(c, k, E, t) {   // plataforma con una parabólica y luces de neón
      orugas(c, '#1a2030');
      caja(c, -22, -24, 44, 15, 6, k[0]);
      c.fillStyle = Math.sin(t * 8) > 0 ? k[1] : k[2]; for (let i = -14; i <= 14; i += 9) c.fillRect(i - 2, -19, 4, 3);
      c.save(); c.translate(-12, -26); c.rotate(-0.6);
      c.fillStyle = '#d8e4f0'; c.beginPath(); c.arc(0, -8, 11, 0.2, Math.PI - 0.2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = OL; c.fillRect(-1, -8, 2.5, -10); bola(c, 0.3, -19, 2.6, k[1]); c.restore();
      bandera(c, 18, -24, E);
    },
    gatotanque(c, k, E, t) {   // un gato gordísimo montado en orugas, con cara de meme
      orugas(c, '#5b3d8a');
      c.fillStyle = k[0]; c.beginPath(); c.ellipse(0, -21, 24, 14, 0, 0, T); c.fill(); c.stroke();
      for (const s of [-1, 1]) { c.fillStyle = k[0]; c.beginPath(); c.moveTo(s * 8 + 4, -31); c.lineTo(s * 14 + 4, -42); c.lineTo(s * 18 + 4, -29); c.fill(); c.stroke(); }
      c.fillStyle = '#e8a92a'; c.fillRect(-14, -30, 4, 6); c.fillRect(-6, -32, 4, 6);   // rayas
      ojo(c, 8, -24, 4); ojo(c, 18, -24, 4);
      c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(10, -16); c.quadraticCurveTo(13, -13, 16, -16); c.stroke();
      c.fillStyle = k[1]; c.beginPath(); c.arc(13, -18, 1.8, 0, T); c.fill();
      borde(c); bandera(c, -22, -26, E);
    },
    carroza(c, k, E, t) {   // carroza con pantalla de directo y focos
      ruedas(c, [-16, 16], 7, '#2a2a3a');
      caja(c, -26, -24, 52, 15, 5, k[0]);
      caja(c, -14, -42, 28, 18, 3, OL);
      c.fillStyle = k[1]; c.fillRect(-11, -39, 22, 12);
      c.fillStyle = Math.sin(t * 5) > 0 ? '#ff4b5c' : '#fff'; c.beginPath(); c.arc(-7, -35, 2.4, 0, T); c.fill();   // el puntito de EN DIRECTO
      c.fillStyle = k[2]; for (const x of [-20, 20]) { c.beginPath(); c.arc(x, -27, 3.5, 0, T); c.fill(); c.stroke(); }
      bandera(c, 22, -42, E);
    },
    carro(c, k, E) {   // carro griego de bronce con un escudo redondo y un caballo de bronce delante
      ruedas(c, [-12], 11, k[0]);
      c.fillStyle = k[0]; c.beginPath(); c.moveTo(-24, -12); c.lineTo(-24, -30); c.quadraticCurveTo(-8, -36, 6, -24); c.lineTo(6, -12); c.closePath(); c.fill(); c.stroke();
      bola(c, -12, -22, 7, k[1]); bola(c, -12, -22, 2.5, k[2]);
      c.fillStyle = '#b08a2a'; c.beginPath(); c.moveTo(6, -14); c.lineTo(22, -18); c.lineTo(26, -32); c.lineTo(20, -36); c.lineTo(14, -24); c.lineTo(6, -22); c.closePath(); c.fill(); c.stroke();   // el caballo
      c.fillStyle = k[1]; c.fillRect(17, -38, 3, 6);
      c.fillStyle = OL; c.fillRect(14, -14, 2.5, 14); c.fillRect(22, -14, 2.5, 14);
      bandera(c, -22, -30, E);
    },
    silla(c, k, E, t) {   // silla gamer con orugas y luces RGB
      orugas(c, '#1a1a24');
      caja(c, -16, -20, 34, 9, 4, k[0]);
      caja(c, -20, -46, 12, 30, 5, k[0]);   // el respaldo
      c.fillStyle = `hsl(${(t * 160) % 360},90%,60%)`; c.fillRect(-17, -42, 6, 22); c.fillRect(-12, -17, 26, 3);
      caja(c, 6, -30, 14, 5, 2.5, k[1]);   // el reposabrazos
      bandera(c, 0, -20, E);
    },
    drakkar(c, k, E) {   // barco vikingo de píxeles, con vela de rayas y cabeza de dragón
      ruedas(c, [-14, 14], 6, '#3a2a20');
      c.fillStyle = k[0]; c.beginPath(); c.moveTo(-28, -24); c.lineTo(-20, -10); c.lineTo(20, -10); c.lineTo(28, -24); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e8e0c8'; for (let x = -16; x <= 12; x += 9) { c.beginPath(); c.arc(x, -17, 3.4, 0, T); c.fill(); c.stroke(); }   // escudos
      c.fillStyle = OL; c.fillRect(-2, -48, 3, 26);
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? k[2] : k[1]; c.fillRect(-14, -46 + i * 5, 26, 5); }
      c.strokeRect(-14, -46, 26, 20);
      c.fillStyle = '#5e8a3a'; c.fillRect(26, -34, 6, 10); c.fillRect(30, -36, 6, 5); c.strokeRect(26, -34, 6, 10);   // la cabeza de dragón, en píxeles
      bandera(c, -24, -26, E);
    },
    grua(c, k, E, t) {   // grúa de rodaje con su cámara y un foco
      ruedas(c, [-16, 16], 7, '#2a2a2a');
      caja(c, -24, -20, 48, 11, 4, k[0]);
      c.fillStyle = k[1]; c.save(); c.translate(-14, -20); c.rotate(-0.7); c.fillRect(0, -3, 34, 6); c.strokeRect(0, -3, 34, 6); c.restore();
      caja(c, 6, -48, 16, 11, 3, OL); bola(c, 24, -43, 4, '#5b5f66');   // la cámara
      c.fillStyle = k[2]; c.beginPath(); c.arc(10, -51, 2, 0, T); c.fill();
      c.fillStyle = 'rgba(255,240,170,.35)'; c.beginPath(); c.moveTo(-20, -24); c.lineTo(-34, -48); c.lineTo(-16, -50); c.closePath(); c.fill();
      bola(c, -20, -26, 4, '#ffe96b');
      bandera(c, -22, -20, E);
    },
  };
  // dibuja el cuerpo; si el móvil no tiene dibujo propio, el genérico (orugas y caja con el color del equipo)
  function pinta(c, m, E, t) {
    borde(c);
    const f = D[m.def.id];
    if (f) return f(c, m.def.colores, E, t);
    orugas(c, '#3a2a4a'); caja(c, -20, -25, 40, 17, 7, E.color);
  }
  return { pinta };
})();

;
// Fans of Boom · PROYECTILES: cómo se ve cada tiro (la forma la dice cada tiro en ajustes.js) y los golpes que caen del cielo
// (rayo del satélite, trueno, gato gigante, pie de kaiju). Solo dibujo: cada forma recibe (c, x, y, ángulo de vuelo, tiempo).
'use strict';
const PROYECTIL_FORMAS = (() => {
  const T = 6.2832;
  const borde = c => { c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = 'round'; };
  const gira = (c, x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); borde(c); f(); c.restore(); };
  const caja = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); rrPath(c, x, y, w, h, r); c.fill(); c.stroke(); };
  const bola = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); c.stroke(); };
  return {
    bola(c, x, y) { borde(c); bola(c, x, y, 7, '#ffcb3d'); },
    tapacubos(c, x, y, a, t) {   // tapacubos que gira plano: por eso el viento lo lleva
      c.save(); c.translate(x, y); c.rotate(t * 3); c.scale(1, 0.5 + 0.3 * Math.abs(Math.sin(t * 9))); borde(c);
      bola(c, 0, 0, 11, '#c8ccd4'); bola(c, 0, 0, 4.5, '#5b5f66');
      c.strokeStyle = '#7a7f88'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const b = i / 5 * T; c.beginPath(); c.moveTo(Math.cos(b) * 5, Math.sin(b) * 5); c.lineTo(Math.cos(b) * 9, Math.sin(b) * 9); c.stroke(); }
      c.restore();
    },
    chatarra(c, x, y, a, t) { gira(c, x, y, t * 10, () => { c.fillStyle = '#9aa0a8'; c.beginPath(); c.moveTo(-7, -5); c.lineTo(6, -7); c.lineTo(8, 4); c.lineTo(-3, 7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6b4a2e'; c.fillRect(-2, -2, 4, 4); }); },
    calavera(c, x, y, a, t) {   // calavera con los ojos verdes
      gira(c, x, y, Math.sin(t * 6) * 0.4, () => {
        bola(c, 0, -1, 9, '#f4ecd8'); caja(c, -5, 5, 10, 6, 2, '#f4ecd8');
        c.fillStyle = '#7dff8a'; c.beginPath(); c.arc(-3.5, -1, 2.6, 0, T); c.arc(3.5, -1, 2.6, 0, T); c.fill();
      });
    },
    hueso(c, x, y, a, t) {
      gira(c, x, y, t * 12, () => {
        c.fillStyle = '#f4ecd8'; c.beginPath(); rrPath(c, -9, -3, 18, 6, 3); c.fill(); c.stroke();
        for (const s of [-1, 1]) for (const d of [-1, 1]) bola(c, s * 9, d * 3.5, 3.6, '#f4ecd8');
      });
    },
    fantasma(c, x, y, a, t) {   // calavera fantasma, medio transparente: atraviesa el suelo
      c.save(); c.globalAlpha = 0.85; c.translate(x, y); borde(c);
      c.fillStyle = '#c8ffd0'; c.beginPath(); c.arc(0, -2, 12, Math.PI, 0); for (let i = 0; i <= 4; i++) c.lineTo(12 - i * 6, 10 + (i % 2 ? -4 : 0) + Math.sin(t * 12 + i) * 2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = OL; c.beginPath(); c.arc(-4, -3, 3, 0, T); c.arc(4, -3, 3, 0, T); c.fill(); c.restore();
    },
    dardo(c, x, y, a) {   // dardo láser: fino y recto
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = 'rgba(124,240,255,.35)'; c.beginPath(); rrPath(c, -18, -6, 30, 12, 6); c.fill();
      borde(c); c.fillStyle = '#7cf0ff'; c.beginPath(); c.moveTo(-14, -3); c.lineTo(8, -3); c.lineTo(15, 0); c.lineTo(8, 3); c.lineTo(-14, 3); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff4bd8'; c.fillRect(-14, -5, 4, 10); c.fillStyle = '#fff'; c.fillRect(-8, -1, 12, 2); c.restore();
    },
    pelo(c, x, y, a, t) {   // bola de pelo despeinada
      gira(c, x, y, t * 5, () => {
        c.fillStyle = '#ffd24a'; c.beginPath(); for (let i = 0; i < 14; i++) { const r = i % 2 ? 6 : 10, b = i / 14 * T; c.lineTo(Math.cos(b) * r, Math.sin(b) * r); } c.closePath(); c.fill(); c.stroke();
      });
    },
    gatito(c, x, y, a, t) {   // un gatito hecho bola, con orejas
      gira(c, x, y, Math.sin(t * 8) * 0.5, () => {
        c.fillStyle = '#ff8fb8'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -5); c.lineTo(s * 7, -11); c.lineTo(s * 8, -3); c.fill(); c.stroke(); }
        bola(c, 0, 0, 7, '#ff8fb8'); c.fillStyle = OL; c.fillRect(-3.5, -1.5, 2, 2); c.fillRect(1.5, -1.5, 2, 2);
      });
    },
    micro(c, x, y, a, t) {   // micro de oro
      gira(c, x, y, a + Math.PI / 2 + Math.sin(t * 10) * 0.3, () => { caja(c, -2.5, 0, 5, 13, 2, '#5b3d8a'); bola(c, 0, -3, 7, '#ffcb3d'); c.fillStyle = '#b8862a'; c.fillRect(-4, -5, 8, 1.6); c.fillRect(-4, -2, 8, 1.6); });
    },
    sub(c, x, y, a, t) {   // un corazón de suscripción
      gira(c, x, y, Math.sin(t * 7) * 0.4, () => {
        c.fillStyle = '#ff4bd8'; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-11, -1, -6, -10, 0, -4); c.bezierCurveTo(6, -10, 11, -1, 0, 7); c.fill(); c.stroke();
      });
    },
    martillo(c, x, y, a, t) { gira(c, x, y, t * 11, () => { caja(c, -2, -2, 4, 16, 2, '#6b4a2e'); caja(c, -9, -9, 18, 9, 2, '#c8ccd4'); c.fillStyle = '#3a6ad8'; c.fillRect(-3, -7, 6, 5); }); },
    runa(c, x, y, a, t) {   // piedra con una runa que brilla: marca dónde cae el rayo
      gira(c, x, y, t * 4, () => { caja(c, -7, -7, 14, 14, 3, '#8a8f9a'); c.strokeStyle = Math.sin(t * 20) > 0 ? '#fff3b0' : '#ffcb3d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(1, -5); c.lineTo(-3, 0); c.lineTo(2, 0); c.lineTo(-1, 5); c.stroke(); });
    },
    tecla(c, x, y, a, t) {   // una tecla rota con su letra
      gira(c, x, y, t * 9, () => { caja(c, -8, -8, 16, 16, 3, '#e8e8f0'); c.fillStyle = '#c8c8d4'; c.fillRect(-5, 3, 10, 3); c.fillStyle = OL; c.font = '900 10px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Q', 0, -1); });
    },
    mando(c, x, y, a, t) {   // el mando que se tira al perder: se parte en teclas al volver a pulsar
      gira(c, x, y, t * 6, () => {
        c.fillStyle = '#2a2a3a'; c.beginPath(); rrPath(c, -13, -6, 26, 12, 6); c.fill(); c.stroke();
        c.fillStyle = '#ff3a5a'; c.beginPath(); c.arc(7, -1, 2.4, 0, T); c.fill(); c.fillStyle = '#3aff9a'; c.beginPath(); c.arc(4, 2, 2.4, 0, T); c.fill();
        c.fillStyle = '#c8c8d4'; c.fillRect(-9, -1, 7, 2.5); c.fillRect(-6.8, -3.4, 2.5, 7);
      });
    },
    hacha(c, x, y, a, t) {   // hacha pixelada que gira
      gira(c, x, y, t * 13, () => { c.fillStyle = '#6b4a2e'; c.fillRect(-2, -10, 4, 20); c.strokeRect(-2, -10, 4, 20); c.fillStyle = '#c8ccd4'; c.fillRect(2, -10, 8, 4); c.fillRect(2, -6, 10, 4); c.fillRect(2, -2, 8, 4); c.strokeRect(2, -10, 10, 12); });
    },
    taladro(c, x, y, a, t) {   // broca que gira mirando hacia donde va
      c.save(); c.translate(x, y); c.rotate(a); borde(c);
      caja(c, -14, -6, 10, 12, 3, '#d84a3a');
      c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(-4, -6); c.lineTo(14, 0); c.lineTo(-4, 6); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#7a7f88'; c.lineWidth = 2; const d = (t * 40) % 6; for (let i = 0; i < 3; i++) { const xx = -2 + i * 5 + d * 0.5; c.beginPath(); c.moveTo(xx, -4 + i); c.lineTo(xx + 3, 4 - i); c.stroke(); }
      c.restore();
    },
    extra(c, x, y, a, t) {   // un extra de cine con su casco: al caer se queda como mina
      gira(c, x, y, Math.sin(t * 9) * 0.6, () => { caja(c, -5, -2, 10, 10, 3, '#ffcb3d'); bola(c, 0, -6, 5, '#f4c9a0'); c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(0, -8, 5, Math.PI, 0); c.fill(); c.stroke(); });
    },
    claqueta(c, x, y, a, t) {   // claqueta de cine
      gira(c, x, y, t * 8, () => {
        caja(c, -9, -3, 18, 11, 2, '#2a2a2a');
        c.save(); c.translate(-9, -3); c.rotate(-0.35 - Math.abs(Math.sin(t * 12)) * 0.3); c.fillStyle = '#fff'; c.fillRect(0, -5, 18, 5); c.strokeRect(0, -5, 18, 5); c.fillStyle = OL; for (let i = 2; i < 18; i += 6) c.fillRect(i, -5, 3, 5); c.restore();
      });
    },
    tren(c, x, y, a, t, p) {   // el Hype Train: una locomotora morada que echa corazones
      c.save(); c.translate(x, y); c.scale(p && p.dir < 0 ? -1 : 1, 1); borde(c);
      caja(c, -20, -20, 30, 14, 3, '#7a3ad8'); caja(c, 2, -30, 10, 12, 2, '#ff4bd8'); caja(c, -18, -28, 8, 8, 2, '#3a3a44');
      c.fillStyle = '#ffcb3d'; c.beginPath(); c.moveTo(10, -6); c.lineTo(18, -6); c.lineTo(10, -16); c.closePath(); c.fill(); c.stroke();
      for (const xx of [-14, -2, 8]) bola(c, xx, -5, 4.5, '#2a2a3a');
      c.restore();
    },
  };
})();

// los golpes que caen del cielo: se dibujan cayendo durante su espera (k va de 0, recién lanzado, a 1, al tocar)
const GOLPE_FORMAS = (() => {
  const T = 6.2832;
  function rayo(c, x, top, y, k, col, brillo) {   // columna de luz que se va haciendo más gruesa
    const w = 4 + k * 22;
    c.globalAlpha = 0.25 + k * 0.6; c.fillStyle = col; c.fillRect(x - w, top, w * 2, y - top);
    c.globalAlpha = 1; c.fillStyle = brillo; c.fillRect(x - w * 0.35, top, w * 0.7, y - top); c.globalAlpha = 1;
  }
  function trueno(c, x, top, y, k) {   // zigzag amarillo que baja
    c.lineJoin = 'round'; const fin = top + (y - top) * k;
    for (const [lw, col] of [[9, OL], [5, '#ffe96b'], [2, '#fff']]) {
      c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(x, top);
      for (let yy = top + 30, i = 0; yy < fin; yy += 30, i++) c.lineTo(x + (i % 2 ? 12 : -12), yy);
      c.lineTo(x, fin); c.stroke();
    }
  }
  function gato(c, x, top, y, k) {   // un gato gigante que cae panza abajo
    const yy = top + (y - top) * k * k - 40; c.save(); c.translate(x, yy); c.lineWidth = 4; c.strokeStyle = OL;
    c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(0, 0, 70, 44, 0, 0, T); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 26, -36); c.lineTo(s * 44, -70); c.lineTo(s * 56, -26); c.fill(); c.stroke(); }
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 20, -8, 10, 0, T); c.fill(); c.stroke(); }
    c.fillStyle = OL; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 20, -4, 5, 0, T); c.fill(); }
    c.restore();
  }
  function pie(c, x, top, y, k) {   // el pie del kaiju: verde, con tres uñas
    const yy = top + (y - top) * k * k - 60; c.save(); c.translate(x, yy); c.lineWidth = 4; c.strokeStyle = OL;
    c.fillStyle = '#5e8a3a'; c.fillRect(-34, -260, 68, 230); c.strokeRect(-34, -260, 68, 230);
    c.beginPath(); c.ellipse(0, 0, 70, 34, 0, 0, T); c.fill(); c.stroke();
    c.fillStyle = '#f4ecd8'; for (const s of [-40, 0, 40]) { c.beginPath(); c.moveTo(s - 9, 22); c.lineTo(s, 42); c.lineTo(s + 9, 22); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  return {
    rayo: (c, x, top, y, k) => rayo(c, x, top, y, k, '#7cf0ff', '#ffffff'),
    trueno, gato, pie,
  };
})();
