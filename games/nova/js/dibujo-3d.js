// Fans of Nova · DIBUJO 3D DE LA PARTIDA (modo 3D, flag nova-3d, ADR 255): la escena en lonchas con la cámara fija o la de cola. Se pinta en un lienzo pequeño (píxel medio) que se amplía entero a la pantalla,
// y encima va todo lo de pantalla (HUD, números, rótulos). Las pilas salen de NV.Precocina3d (nada se cocina en plena partida); si una no está se dibuja plana en el suelo.
// Aquí: la cámara y el lienzo, el fondo, lo plano del suelo, tu nave con sus torretas y los enemigos. Las balas, los efectos y los rótulos, en dibujo-3d-efectos.js.
// nvDibuja (dibujo.js) llama a nvDibuja3d si nvModoVista(S) no es 'd2'; con 'd2' nada de esto se ejecuta.
'use strict';
NV.Escena3d = (() => {
  const Proy = NV.Proyeccion, TAU = Math.PI * 2;
  let buf = null, fondoCv = null, ultimo = null;   // ultimo = el contexto del último fotograma (para probar desde fuera)
  const alturas = new WeakMap();   // enemigo → { alt, zc }: a qué altura flota y la de su centro, en mundo (para las balas y los impactos)
  const alturasArma = new WeakMap();   // arma → la altura de la boca de su torreta, en mundo

  // ---- el lienzo pequeño y la cámara ----
  function lienzoPequeno(Wb, Hb) {
    if (!buf) buf = document.createElement('canvas');
    if (buf.width !== Wb || buf.height !== Hb) { buf.width = Wb; buf.height = Hb; }
    const g = buf.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }
  // El contexto de un fotograma: todo lo que necesita quien dibuja (cámara, proyección, medidas)
  function contexto(S, cv, g, Wb, Hb) {
    const v = nvModoVista(S), P = Wb / nvVista(S), pant = { P, W: Wb, H: Hb }, cam = { x: S.cam.x, y: S.cam.y, rot: S.cam.rot || 0 }, K = NV.Camara.VISTAS[v].K;
    const cx = { S, g, v, P, K, pant, cam, es: cv.width / Wb, op: NV.Precocina3d.op(K), z: nvZ(S), cosas: [] };
    cx.proj = (x, y, z = 0) => { const p = Proy.aPantalla(cam, v, pant, x, y, z); return [Math.round(p[0]), Math.round(p[1])]; };
    return cx;
  }
  // Dibuja lo que hace `fn` (en coordenadas de mundo, como en 2D) tumbado en el suelo, a altura z de mundo: la matriz del suelo de la cámara
  function sobreSuelo(cx, z, fn) {
    const { g, pant, cam, K, v } = cx, c = NV.Camara.VISTAS[v];
    g.save();
    g.translate(pant.W / 2, pant.H * c.centroY - z * pant.P); g.scale(pant.P, pant.P * K); g.rotate(cam.rot); g.translate(-cam.x, -cam.y);
    fn(g);
    g.restore();
  }
  // La sombra de una pila en el suelo (su silueta, aplastada y girada), sin cocinar nada
  function sombra(cx, pila, x, y, giro, alfa) {
    const g = cx.g;
    g.save(); g.globalAlpha = alfa; g.translate(x + 1, y + 1); g.scale(1, cx.K); g.rotate(giro); g.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); g.restore();
  }
  const destello = (cx, pila, x, y, giro, alfa) => { cx.g.globalCompositeOperation = 'lighter'; LONCHAS.pinta(cx.g, pila, x, y, giro, cx.op, alfa); cx.g.globalCompositeOperation = 'source-over'; };

  // ---- fondo: degradado y nubes a 1/4, y estrellas con paralaje que gira con la cámara ----
  function capaFondo(Wb, Hb) {
    const w = Math.max(1, Math.round(Wb / 4)), h = Math.max(1, Math.round(Hb / 4));
    if (!fondoCv || fondoCv.width !== w || fondoCv.height !== h) { fondoCv = document.createElement('canvas'); fondoCv.width = w; fondoCv.height = h; }
    return fondoCv;
  }
  const desfase = (cx, k) => Proy.giraPunto(cx.S.cam.x * cx.P * k, cx.S.cam.y * cx.P * cx.K * k, cx.cam.rot);
  function fondo(cx) {
    const { g, pant } = cx, { W, H } = pant, f = capaFondo(W, H), c = f.getContext('2d'), sx = f.width / W, sy = f.height / H;
    c.setTransform(sx, 0, 0, sy, 0, 0);
    c.fillStyle = '#070d1f'; c.fillRect(0, 0, W, H);
    const gr = c.createRadialGradient(W / 2, H * 0.3, 4, W / 2, H * 0.3, H * 0.9); gr.addColorStop(0, '#16275a'); gr.addColorStop(1, '#070d1f00'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const [ox, oy] = desfase(cx, 0.06);
    for (const b of NV_NUBES) {
      const x = (((b.x * W * 1.6 - ox) % (W * 1.6)) + W * 1.6) % (W * 1.6) - W * 0.3, y = (((b.y * H * 1.6 - oy) % (H * 1.6)) + H * 1.6) % (H * 1.6) - H * 0.3, rr = b.r * W;
      const gn = c.createRadialGradient(x, y, 0, x, y, rr); gn.addColorStop(0, b.c); gn.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gn; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    g.drawImage(f, 0, 0, W, H);
    for (let k = 0; k < 4; k++) {   // estrellas en 4 capas de brillo: un solo relleno por capa
      g.beginPath();
      for (const e of NV_ESTRELLAS) {
        if (Math.min(3, Math.floor(e.z * 4 - 0.8)) !== k && !(k === 0 && e.z * 4 - 0.8 < 0)) continue;
        const [dx, dy] = desfase(cx, e.z * 0.35), x = Math.floor((((e.x * W - dx) % W) + W) % W), y = Math.floor((((e.y * H - dy) % H) + H) % H);
        g.rect(x, y, e.z > 0.8 ? 2 : 1, 1);
      }
      g.fillStyle = 'rgba(255,255,255,' + (0.45 + k * 0.17) + ')'; g.fill();
    }
  }

  // ---- lo plano del suelo: estaciones, pecios, chatarra y trozos ----
  const cerca = (cx, o, r) => Proy.visible(cx.cam, cx.v, cx.pant, o.x, o.y, 0, r * cx.P + 16);
  function suelo(cx) {
    const { S, g } = cx;
    for (const st of S.estaciones) if (cerca(cx, st, 110)) sobreSuelo(cx, 0, () => nvDibujaEstacion(g, st, S.t));
    for (const p of S.pecios) if (cerca(cx, p, 40)) sobreSuelo(cx, 2, () => nvDibujaPecio(g, p, S.t * 2));
    for (const r of S.restos) {   // chatarra: una pieza retorcida de borde dorado
      if (!cerca(cx, r, 20)) continue;
      const q = 5 + Math.min(10, r.v * 0.6), a = r.ang + r.t * 0.8, co = Math.cos(a) * q, si = Math.sin(a) * q;
      sobreSuelo(cx, 2, () => { g.beginPath(); for (let i = 0; i < 4; i++) { const [px, py] = NV_RESTO_FORMA[i]; g[i ? 'lineTo' : 'moveTo'](r.x + px * co - py * si, r.y + px * si + py * co); } g.closePath(); g.fillStyle = '#6b7090'; g.fill(); g.lineWidth = 1.2 / cx.P; g.strokeStyle = '#ffd93d'; g.stroke(); });
    }
    for (const o of S.trozos || []) {
      if (!cerca(cx, o, o.tam * 2)) continue;
      sobreSuelo(cx, 4, () => {
        g.translate(o.x, o.y); g.rotate(o.ang); g.globalAlpha = Math.min(1, o.t / 0.4);
        if (o.img) g.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, -o.tam / 2, -o.tam / 2, o.tam, o.tam);
        else { const q = o.tam; g.beginPath(); g.moveTo(-q, -q * 0.4); g.lineTo(q * 0.2, -q); g.lineTo(q, q * 0.3); g.lineTo(-q * 0.3, q * 0.8); g.closePath(); g.fillStyle = '#6b7090'; g.fill(); }
      });
    }
    g.globalAlpha = 1;
  }

  // ---- enemigos ----
  const tipoVuelo = e => (e.d.jefe ? 'jefe' : e.tipo === 'asteroide' ? 'asteroide' : e.d.nido ? 'nido' : 'enemigo');
  // El PNG de un enemigo (como nvSpriteEnemigo, dibujo.js): { id, redondo } o null si no hay o aún no ha cargado
  function spriteEnemigo(e) {
    if (e.tipo === 'asteroide' && !e.spr) { const vs = NV.PilasNova.variantesAsteroide(); if (vs.length) e.spr = vs[Math.floor((e.forma || 0) * vs.length) % vs.length]; }
    if (e.fac && !NVE.meta[e.spr]) nvFacSpriteEnemigo(e.spr);
    const id = NV.PilasNova.idEnemigo(e), m = NVE.meta[id], im = NVE.img[id];
    return !m || !im || im.complete === false || !(im.naturalWidth || im.width) ? null : { id, redondo: m.proa !== 'derecha' };
  }
  // Hacia dónde mira, como nvOrientaSprite: el nido no gira, lo redondo gira sobre sí y las naves miran hacia donde van (paradas, hacia ti), con el giro suavizado
  function rumboEnemigo(S, e, redondo) {
    if (e.tipo === 'nido') return 0;
    if (redondo) return e.ang || 0;
    const v = Math.hypot(e.vx, e.vy), obj = v > 8 ? Math.atan2(e.vy, e.vx) : Math.atan2(S.nave.y - e.y, S.nave.x - e.x);
    if (e.rumbo === undefined) e.rumbo = obj;
    e.rumbo += Math.atan2(Math.sin(obj - e.rumbo), Math.cos(obj - e.rumbo)) * 0.15;
    return e.rumbo;
  }
  const datosEnemigo = (S, e) => { const d = spriteEnemigo(e); return d && Object.assign(d, { giro: rumboEnemigo(S, e, d.redondo) }); };
  // Un enemigo plano (su PNG tumbado en el suelo): para lo que no tiene pila cocinada a su tamaño, o no tiene PNG (entonces, su dibujo de código)
  function enemigoPlano(cx, e, d, alt) {
    const { g, S, P } = cx, t = e.r * (d && d.redondo ? 2.3 : 2.6);
    sobreSuelo(cx, alt, () => {
      if (!d) { nvDibujaEnemigo(g, e, S); return; }
      g.translate(e.x, e.y); g.rotate(d.giro); g.imageSmoothingEnabled = true;
      g.drawImage(nvSpriteEscalado(d.id, NVE.img[d.id], t * P), -t / 2, -t / 2, t, t);
    });
    g.imageSmoothingEnabled = false;
  }
  // Prepara un enemigo para pintarlo: { e, x, y, d, pila, alt, giro, sx, sy } (sx, sy: dónde cae su centro a la altura de vuelo) o null si queda fuera de la pantalla
  function preparaEnemigo(cx, e) {
    const { S, P } = cx, alt = T_VUELO[tipoVuelo(e)] * e.r, [sx, sy] = cx.proj(e.x, e.y, alt), m = e.r * 3 * P + 24;
    if (sx < -m || sx > cx.pant.W + m || sy < -m * 2 || sy > cx.pant.H + m) return null;
    const d = datosEnemigo(S, e), res = d && NV.Precocina3d.enemigo(d.id, e.tipo, NV.PilasNova.tamEnemigo(d.id, e.r, P)), cosa = { e, x: e.x, y: e.y, d, res, alt, sx, sy, giro: d ? d.giro + cx.cam.rot : 0 };
    alturas.set(e, { alt, zc: alt + (res ? res.alto / 2 / P : 0) });
    return cosa;
  }
  const T_VUELO = NOVA_PILAS.vuelo;

  // ---- tu nave ----
  function preparaNave(cx) {
    const { S, P } = cx, n = S.nave;
    if (n.destruida) return null;
    const hover = T_VUELO.nave * nvFactor(n.rango), [sx, sy] = cx.proj(n.x, n.y, hover), N = NV.Precocina3d.nave(S.casco, n.rango, P * n.escala, nvAspecto3d(S.lleva));
    alturas.set(n, { alt: hover, zc: hover + (N ? N.alto / 2 / P : 4) });
    return { nave: true, x: n.x, y: n.y, N, hover, sx, sy, giro: n.ang + cx.cam.rot };
  }
  // El centro de la pila no es el del casco: se corrige girando el desfase
  function origenNave(cx, c, y0) {
    const N = c.N, [dx, dy] = Proy.giraPunto(N.ox - N.pila.an / 2, N.oy - N.pila.la / 2, c.giro);
    return [c.sx - dx, (y0 === undefined ? c.sy : y0) - dy * cx.K];
  }
  function llamas(cx, c) {   // el fuego del motor (o de cada tobera), en el sitio de las del 2D
    const { S, g } = cx, n = S.nave, H = nvHull(S.casco, n.rango), [tm, tam] = nvMotorRango(S.casco, n.rango), r = NOVA_PIEZAS.radioTobera[tam], e = n.escala;
    const xs = { simple: [0], doble: [-(r + 1.5), r + 1.5], triple: [-(2 * r + 3), 0, 2 * r + 3] }[tm], a = n.ang, sa = Math.sin(a), ca = Math.cos(a);
    for (const x of xs) {
      const bx = (H.motor.x + x) * e, by = (H.motor.y + r * 1.9) * e, wx = n.x + bx * ca - by * sa, wy = n.y + bx * sa + by * ca;
      const l = (18 + 7 * n.rango) * (0.8 + 0.2 * Math.sin(S.t * 40 + x)) * e, ar = r * 0.8 * e, z = c.hover + 7 * e;
      const p = (dx, dy) => cx.proj(wx + dx, wy + dy, z), L = p(-ca * ar, -sa * ar), R = p(ca * ar, sa * ar), tip = p(sa * l, -ca * l), q = 0.45;
      g.beginPath(); g.moveTo(L[0], L[1]); g.lineTo(tip[0], tip[1]); g.lineTo(R[0], R[1]); g.closePath(); g.fillStyle = '#ff8a3c'; g.fill();
      const L2 = p(-ca * ar * q, -sa * ar * q), R2 = p(ca * ar * q, sa * ar * q), t2 = p(sa * l * 0.55, -ca * l * 0.55);
      g.beginPath(); g.moveTo(L2[0], L2[1]); g.lineTo(t2[0], t2[1]); g.lineTo(R2[0], R2[1]); g.closePath(); g.fillStyle = '#ffe9a0'; g.fill();
    }
  }
  // La luz del color de la carga, en el centro de la torreta (como el pip de nvTorreta): se pinta aquí y no en la pila, para cocinar una sola torreta por arma
  function luzTorreta(cx, T, x, y, color) {
    const s = Math.max(1, Math.round((T.base.an - 2) / 4.6 * 0.9));
    cx.g.fillStyle = color || '#ffffff'; cx.g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
  }
  function torretas(cx, c) {
    const { S, g } = cx, n = S.nave, N = c.N;
    for (const w of n.armas) {
      const a = N.anclajes[w.slot];
      if (!a || w.portador === 'drones') continue;
      const pos = nvPosRanura(S, w.slot), [tx, ty] = cx.proj(pos.x, pos.y, c.hover), ty0 = ty - a.z;
      if (w.portador === 'defensa') { g.fillStyle = w.carga === 'energia' ? '#4aa8ff' : '#ff9a3c'; g.fillRect(tx - 1, ty0 - 2, 3, 3); continue; }
      const T = NV.Precocina3d.torreta(w.portador, w.tam, N.f);
      if (!T) continue;
      LONCHAS.pinta(g, T.base, tx, ty0, 0, cx.op);
      if (T.canon) LONCHAS.pinta(g, T.canon, tx, ty0 - T.sube, (w.ang || 0) + Math.PI / 2 + cx.cam.rot, cx.op);
      luzTorreta(cx, T, tx, ty0 - T.sube, (NOVA_ARMAS.cargas[w.carga] || {}).color);
      alturasArma.set(w, c.hover + (a.z + T.alto - 1) / cx.P);
    }
  }
  function escudoYDrones(cx, c) {
    const { S, g, P } = cx, n = S.nave, e = n.escala;
    if (n.esc && n.esc.hp > 0) {
      const H = nvHull(S.casco, n.rango), R = (H.escudo ? Math.max(H.escudo.rx, H.escudo.ry) : 118) * e, k = n.esc.hp / n.esc.cap;
      sobreSuelo(cx, c.hover + 6 * e, () => { g.beginPath(); g.arc(n.x, n.y, R, 0, TAU); g.fillStyle = 'rgba(74,168,255,' + 0.1 * k + ')'; g.fill(); g.lineWidth = 1.4 / P; g.strokeStyle = 'rgba(160,220,255,' + (0.25 + 0.5 * k) + ')'; g.stroke(); });
    }
    for (const w of n.armas) if (w.drones) for (const d of w.drones) {
      if (d.dock) continue;
      const [x, y] = cx.proj(d.x, d.y, c.hover + 4 * e);
      g.fillStyle = (NOVA_ARMAS.cargas[w.carga] || {}).color || '#fff'; g.fillRect(x - 1, y - 1, 3, 3);
    }
  }
  function pintaNave(cx, c) {
    const { S, g } = cx, n = S.nave, LS = LONCHAS;
    if (!c.N) { sobreSuelo(cx, c.hover, () => nvDibujaNave(g, S)); return; }
    const [bx, by] = origenNave(cx, c);
    llamas(cx, c);
    const H = nvHull(S.casco, n.rango), [, tam] = nvMotorRango(S.casco, n.rango);
    sobreSuelo(cx, c.hover, () => nvDibujaEstela(g, S, H, NOVA_PIEZAS.radioTobera[tam]));   // cosmeticos-dibujo.js: la estela de la galaxia de la comunidad, si la llevas
    LS.pinta(g, c.N.pila, bx, by, c.giro, cx.op);
    if (n.golpeado > 0) destello(cx, c.N.pila, bx, by, c.giro, 0.5);
    torretas(cx, c);
    escudoYDrones(cx, c);
  }
  function sombraNave(cx, c) {
    if (!c.N) return;
    const [sx, sy] = cx.proj(cx.S.nave.x, cx.S.nave.y, 0), N = c.N, [dx, dy] = Proy.giraPunto(N.ox - N.pila.an / 2, N.oy - N.pila.la / 2, c.giro);
    sombra(cx, N.sombraPila, sx - dx, sy - dy * cx.K, c.giro, 0.32);
  }

  // ---- el fotograma ----
  function pintaEnemigo(cx, c) {
    const { g } = cx, { e, res } = c;
    if (!res) { enemigoPlano(cx, e, c.d, c.alt); return; }
    LONCHAS.pinta(g, res.pila, c.sx, c.sy, c.giro, cx.op);
    if (e.flash > 0) destello(cx, res.pila, c.sx, c.sy, c.giro, Math.min(0.55, e.flash * 6));
    const est = e.est || {};
    if ((e.esc > 0 && !(est.escudoCaido > 0)) || est.brecha > 0 || est.marcado > 0 || e.calor > 3 || est.apagon > 0 || est.interferido > 0) sobreSuelo(cx, c.alt, () => { g.translate(e.x, e.y); nvDibujaEstadosEnemigo(g, e, e.r); });
  }
  // Recoge lo que se ve (enemigos y tu nave), de lo lejano a lo cercano; la sombra de todos va primero, en el suelo
  function recoge(cx) {
    const lista = [];
    for (const e of cx.S.enem) { if (e.muerto) continue; const c = preparaEnemigo(cx, e); if (c) lista.push(c); }
    const nv = preparaNave(cx);
    if (nv) lista.push(nv);
    cx.cosas = Proy.ordena(lista, cx.cam);
    return cx.cosas;
  }
  function pinta(cx) {
    const cosas = recoge(cx), g = cx.g;
    for (const c of cosas) {   // las sombras, todas en el suelo, y los aros de peligro
      if (c.nave) { sombraNave(cx, c); continue; }
      if (c.res) { const [sx, sy] = cx.proj(c.x, c.y, 0); sombra(cx, c.res.sombraPila, sx, sy, c.giro, c.e.d.pasivo ? 0.25 : 0.3); }
      NV.Efectos3d.aro(cx, c);
    }
    for (const c of cosas) { if (c.nave) pintaNave(cx, c); else pintaEnemigo(cx, c); }
    g.globalAlpha = 1;
  }
  // El fotograma entero de la partida en 3D; da true si lo ha pintado (nvDibuja pinta luego el HUD encima)
  function dibuja(S, cv, c) {
    const Wb = nvAnchoBuffer(), es = cv.width / Wb, Hb = Math.ceil(cv.height / es), g = lienzoPequeno(Wb, Hb), cx = contexto(S, cv, g, Wb, Hb);
    ultimo = cx;
    fondo(cx);
    suelo(cx);
    sobreSuelo(cx, 0, () => nvDibujaJefe(g, S));          // el aviso del cañón del jefe, en el suelo
    pinta(cx);
    sobreSuelo(cx, cosasAlto(cx), () => nvHabPintaMundo(g, S));   // el aura de tu habilidad
    NV.Efectos3d.dibuja(cx);
    c.imageSmoothingEnabled = false;
    const z = S.tEvolucion === undefined ? 1 : NV.Camara.zoomEvolucion(S.t - S.tEvolucion);
    if (z === 1) { c.drawImage(buf, 0, 0, Wb, Hb, 0, 0, Wb * es, Hb * es); NV.Efectos3d.superpone(c, cx); }   // encima: números, rótulos y barras
    else acercado(c, cx, z, es);
    return true;
  }
  // El momento de evolución: el mismo fotograma ampliado z veces alrededor de tu nave (sin volver a cocinar nada: las pilas siguen a su tamaño).
  // Los rótulos y barras de encima no se pintan esos 2 s (no casarían con la imagen ampliada).
  function acercado(c, cx, z, es) {
    const { W, H } = cx.pant, [px, py] = cx.proj(cx.S.nave.x, cx.S.nave.y, 0), w = W / z, h = H / z;
    const sx = Math.max(0, Math.min(W - w, px - px / z)), sy = Math.max(0, Math.min(H - h, py - py / z));
    c.drawImage(buf, sx, sy, w, h, 0, 0, W * es, H * es);
  }
  const cosasAlto = cx => (alturas.get(cx.S.nave) || { alt: 0 }).alt;
  // La altura (mundo) del centro de lo que hay en (x, y): un enemigo o tu nave si caen en su radio; 0 si es el suelo
  function alturaEn(cx, x, y, holgura = 1.2) {
    for (const c of cx.cosas) { const r = (c.nave ? cx.S.nave.r : c.e.r) * holgura; if (Math.abs(c.x - x) < r && Math.abs(c.y - y) < r && Math.hypot(c.x - x, c.y - y) < r) return (alturas.get(c.nave ? cx.S.nave : c.e) || { zc: 0 }).zc; }
    return 0;
  }

  return { dibuja, sobreSuelo, alturaEn, alturas, alturasArma, contexto, ultimoContexto: () => ultimo };
})();
// El hook de nvDibuja (dibujo.js): pinta la escena en 3D en el lienzo `cv` (contexto c)
function nvDibuja3d(S, cv, c) { return NV.Escena3d.dibuja(S, cv, c); }
