// Fans Of · paquete games/nova/paquetes/juego-2.js (construir, ADR 276): 31 archivos; la tabla de líneas va en games/nova/paquetes/juego-2.js.lineas.json
// Fans Of · LONCHAS (lonchas apiladas; en inglés, sprite stacking) · pieza de core que NO va en COMUN: la carga solo quien la pide (en la lista `despues` de su NUCLEO.juego, /gestion y los visores; ADR 256). La técnica para cualquier juego: una cosa es un montón de hojas
// transparentes (cada una con la cosa entera pintada a su altura). Esta pieza hace tres cosas: puede dar LUZ a cada hoja (APAGADA: ensucia la imagen,
// mejor pintarla en los dibujos), PRECOCINA la pila ya girada y aplastada en una sola imagen por ángulo (así dibujarla
// cuesta 1 llamada en vez de una por hoja) y la PINTA en un lienzo pequeño. No sabe nada de ningún juego: recibe hojas, ángulo y cámara.
// Lo que solo quiere un juego va como OPCIÓN de `op`, con un valor por defecto que deja todo como estaba: `pasos` (ángulos por pila, 96), `contorno` (color
// de la raya de un píxel; sin él, ninguna), `exacto` (pintaHojaAHoja sin cuantizar el giro) y las de pintaPlana/quieta (pilas que no giran). Las usan Rally e Island.
'use strict';
const LONCHAS = (() => {
  const PASOS = 96;                                  // ángulos distintos que se precocinan por pila (3,75 grados cada uno)
  const MARGEN = 4;                                  // sitio de sobra para la sombra y el filo
  const cache = new WeakMap();                       // pila -> Map(clave -> sprite)
  const cuenta = { sprites: 0, llamadas: 0 };

  const lienzo = (an, la) => { const c = document.createElement('canvas'); c.width = an; c.height = la; return c; };
  const num = (n, d) => Math.round(n * d) / d;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // ---- 1. luz por altura: un velo oscuro abajo y uno claro arriba, a escalones (se ve a pixel art, no a degradado)
  function ilumina(pila, { abajo = 0.3, arriba = 0.1, niveles = 4 } = {}) {
    const n = pila.hojas.length;
    const hojas = pila.hojas.map((h, z) => {
      const t = n > 1 ? z / (n - 1) : 1, q = Math.round(t * (niveles - 1)) / (niveles - 1);
      const c = lienzo(h.width, h.height), g = c.getContext('2d');
      g.drawImage(h, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = `rgba(10,14,40,${num(abajo * (1 - q), 100)})`; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = `rgba(255,244,200,${num(arriba * q, 100)})`; g.fillRect(0, 0, c.width, c.height);
      return c;
    });
    return { ...pila, hojas };
  }

  // ---- 2. luz de filo: la luz viene de arriba a la izquierda y NO gira con la cosa. Aclara el contorno que mira a la luz y oscurece el otro.
  function filoDeLuz(cv) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data;
    const copia = new Uint8ClampedArray(d), lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && copia[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!lleno(x, y)) continue;
      const i = (y * w + x) * 4, luz = !lleno(x - 1, y) || !lleno(x, y - 1), sombra = !lleno(x + 1, y) || !lleno(x, y + 1);
      if (luz === sombra) continue;
      for (let k = 0; k < 3; k++) d[i + k] = luz ? d[i + k] + (255 - d[i + k]) * 0.2 : d[i + k] * 0.76;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 2b. contorno: una raya de un píxel del color dado alrededor de lo pintado (los píxeles vacíos que tocan, en cruz, uno pintado)
  function contorna(cv, color) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data, [r, v, a] = hex(color);
    const lleno = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) lleno[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (lleno[i] || !((x > 0 && lleno[i - 1]) || (x < w - 1 && lleno[i + 1]) || (y > 0 && lleno[i - w]) || (y < h - 1 && lleno[i + w]))) continue;
      d[i * 4] = r; d[i * 4 + 1] = v; d[i * 4 + 2] = a; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 3. el sprite: la pila entera, girada y aplastada, en una imagen. Pixel por pixel igual que dibujar hoja a hoja.
  function cocina(pila, paso, op) {
    const { K, alto, borde, sombra: alfaSombra, contorno } = op, giro = paso * 2 * Math.PI / (op.pasos || PASOS), n = pila.hojas.length;
    const diag = Math.ceil(Math.hypot(pila.an, pila.la)) + MARGEN, mitad = Math.ceil(diag * K / 2) + 1;
    const W = diag + MARGEN, H = mitad * 2 + n * alto + MARGEN, cx = W >> 1, cy = H - mitad - 1;
    const pilaCv = lienzo(W, H), g = pilaCv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, z) => { g.save(); g.translate(cx, cy - z * alto); g.scale(1, K); g.rotate(giro); g.drawImage(h, -pila.an / 2, -pila.la / 2); g.restore(); });
    if (borde) filoDeLuz(pilaCv);
    if (contorno) contorna(pilaCv, contorno);
    const cv = lienzo(W, H), s = cv.getContext('2d');
    s.imageSmoothingEnabled = false;
    if (alfaSombra > 0) { s.save(); s.globalAlpha = alfaSombra; s.translate(cx + 2, cy + 1); s.scale(1, K); s.rotate(giro); s.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); s.restore(); }
    s.drawImage(pilaCv, 0, 0);
    cuenta.sprites++;
    return { cv, cx, cy };
  }
  const pasoDe = (giro, pasos = PASOS) => ((Math.round(giro / (2 * Math.PI) * pasos) % pasos) + pasos) % pasos;
  function sprite(pila, giro, op) {
    if (!cache.has(pila)) cache.set(pila, new Map());
    const m = cache.get(pila), paso = pasoDe(giro, op.pasos), clave = `${paso}|${op.K}|${op.alto}|${op.borde ? 1 : 0}|${op.sombra}|${op.pasos || PASOS}|${op.contorno || ''}`;
    if (!m.has(clave)) m.set(clave, cocina(pila, paso, op));
    return m.get(clave);
  }

  // ---- 4. pintar. op = { K (lo que aplasta la cámara), alto (lo que sube cada hoja), borde (luz de filo: apagada si no se pide), sombra (opacidad) }
  // La luz (ilumina y borde) viene APAGADA: cada juego la enciende solo si la quiere (Pepins, 21-11-2026: con luz se veía con ruido).
  function pinta(b, pila, x, y, giro, op, alfa = 1) {
    const s = sprite(pila, giro, op);
    if (alfa !== 1) b.globalAlpha = alfa;
    b.drawImage(s.cv, Math.round(x) - s.cx, Math.round(y) - s.cy);
    if (alfa !== 1) b.globalAlpha = 1;
    cuenta.llamadas++;
  }
  // la manera de siempre (una llamada por hoja), solo para comparar: tiene que salir igual que pinta() cuando no hay filo de luz
  function pintaHojaAHoja(b, pila, x, y, giro, op, alfa = 1) {
    const g = op.exacto ? giro : pasoDe(giro, op.pasos) * 2 * Math.PI / (op.pasos || PASOS);
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * alfa; b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(g); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.save(); b.globalAlpha = alfa; b.translate(x, y - z * op.alto); b.scale(1, op.K); b.rotate(g); b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; });
  }
  // pila que NO gira (los adornos de un juego, ya aplastados por la cámara): sombra a (dx, dy) y cada hoja `alto` más arriba. op = { alto, sombra, dx, dy }
  function pintaPlana(b, pila, x, y, op) {
    const x0 = x - (pila.an >> 1), y0 = y - (pila.la >> 1), { alto = 1, sombra = 0, dx = 3, dy = 2 } = op;
    if (sombra > 0) { b.globalAlpha = sombra; b.drawImage(pila.sombra, x0 + dx, y0 + dy); b.globalAlpha = 1; cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.drawImage(h, x0, y0 - z * alto); cuenta.llamadas++; });
  }
  // pila quieta (el escenario de un juego): cada hoja aplastada a K y subida `alto`, sin girar, en una sola imagen. op = { K, alto (1), contorno (color o nada) }
  // Da { cv, m } con m = el margen del contorno (0 sin él): la hoja de abajo queda en (m, m + (n - 1) * alto) del lienzo.
  function quieta(pila, op) {
    const { K, alto = 1, contorno } = op, n = pila.hojas.length, dk = Math.round(pila.la * K), m = contorno ? 1 : 0;
    const cv = lienzo(pila.an + 2 * m, (n - 1) * alto + 1 + dk + 2 * m), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, i) => g.drawImage(h, 0, 0, pila.an, pila.la, m, m + (n - 1 - i) * alto, pila.an, dk));
    if (contorno) contorna(cv, contorno);
    return { cv, m };
  }
  // las hojas separadas, para "ver lonchas": cada una con su marco, cada vez más arriba
  function pintaAbierta(b, pila, x, y, giro, op, sep, fuerza) {
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * (1 - fuerza); b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(giro); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); }
    pila.hojas.forEach((h, z) => {
      const yz = Math.round(y - z * op.alto * sep);
      b.save(); b.translate(x, yz); b.scale(1, op.K); b.rotate(giro);
      if (fuerza > 0.02) { b.fillStyle = `rgba(255,240,220,${0.035 * fuerza})`; b.fillRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); b.strokeStyle = `rgba(255,170,90,${0.75 * fuerza})`; b.lineWidth = 0.8; b.strokeRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); }
      b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore();
    });
  }
  // precocina todos los ángulos de una pila (para hacerlo al cargar y no en mitad de la partida)
  function precalienta(pila, op) { const pasos = op.pasos || PASOS; for (let p = 0; p < pasos; p++) sprite(pila, p * 2 * Math.PI / pasos, op); }
  const reiniciaCuenta = () => { cuenta.llamadas = 0; };
  return { PASOS, ilumina, contorna, pinta, pintaHojaAHoja, pintaPlana, quieta, pintaAbierta, precalienta, cuenta, reiniciaCuenta, sprite };
})();
if (typeof module !== 'undefined') module.exports = LONCHAS;   // en node (tests/core/lonchas.test.mjs)

;
// Fans of Nova · PILAS NOVA (adaptador, modo 3D con el flag nova-3d, ADR 255): lleva los PNG que Nova ya tiene (NVA.img / NVE.img) y las torretas de código a pilas de lonchas.
// Encoge cada pieza a su tamaño en la pila, saca sus píxeles, llama a NV.Pilas (dominio, parámetros por tipo en datos-pilas.js) y da la pila para LONCHAS (core/js/sistema/lonchas.js).
// Cada pila se hace UNA vez por (pieza, tamaño en píxeles) y se guarda en memoria; nada se guarda entre sesiones. Nada se ejecuta al cargar: solo cuando alguien pide una pila.
'use strict';
NV.PilasNova = (() => {
  const T = NOVA_PILAS, D = NV.Pilas, cache = new Map();
  const ALCANCE_ENEMIGOS = [-4, 8];   // los rangos que puede tener un enemigo respecto al tuyo (nvRangoRelativo, enemigos.js)
  const PORTADORES = ['railgun', 'flak', 'laser', 'lanzador'], TAMS = ['S', 'M', 'L'];

  // ---- píxeles y lienzos ----
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const listo = im => !!(im && im.complete && im.naturalWidth);
  // Los píxeles RGBA de una imagen encogida a w × h (con suavizado: el PNG es mucho mayor)
  function pixeles(im, w, h) {
    const c = lienzo(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, w, h);
    return g.getImageData(0, 0, w, h).data;
  }
  function aLienzo(rgba, an, la) {
    const c = lienzo(an, la);
    c.getContext('2d').putImageData(new ImageData(rgba, an, la), 0, 0);
    return c;
  }
  // La silueta para la sombra: negra, con el alfa de la silueta
  function sombraDe(alfa, an, la) {
    const rgba = new Uint8ClampedArray(an * la * 4);
    for (let i = 0; i < an * la; i++) rgba[i * 4 + 3] = alfa[i];
    return aLienzo(rgba, an, la);
  }
  // Del resultado del dominio a una pila de LONCHAS: { hojas: [canvas], sombra: canvas, an, la }
  function aPila(P) { return { hojas: P.hojas.map(h => aLienzo(h, P.an, P.la)), sombra: sombraDe(P.sombra, P.an, P.la), an: P.an, la: P.la }; }
  const sombraPila = pila => ({ hojas: [pila.sombra], sombra: pila.sombra, an: pila.an, la: pila.la });   // la pila de solo la silueta (sombra en el suelo, aparte de la nave)
  const memo = (clave, hace) => { if (!cache.has(clave)) { const r = hace(); if (r) cache.set(clave, r); else return null; } return cache.get(clave); };
  const redondea = f => Math.round(f * 1000) / 1000;

  // ---- la nave del jugador: alas, motor y casco, cada una con los parámetros de su tipo ----
  const idPieza = (casco, parte, k) => (k && NVA.meta[casco + '-' + parte + '-c' + (k + 1)] ? casco + '-' + parte + '-c' + (k + 1) : casco + '-' + parte);
  // Las piezas de la nave de ese rango (como las dibuja nvDibujaNave) con su sitio en unidades de nave. aprox = la clase no tiene arte propio y se usa el del casco base.
  function piezasNave(casco, rango) {
    const k = nvClase(rango, casco), H = nvHull(casco, nvRangoClase(k)), [tm, tam] = nvMotorRango(casco, rango);
    const una = (id, tipo, ax, ay) => ({ id, tipo, ax, ay, m: NVA.meta[id] });
    return {
      k, H, aprox: k > 0 && !NVA.meta[casco + '-casco-c' + (k + 1)],
      lista: [una(idPieza(casco, 'alas', k), 'alas', H.alas.x, H.alas.y), una('motor-' + tm + '-' + tam, 'motor', H.motor.x, H.motor.y), una(idPieza(casco, 'casco', k), 'casco', 0, 0)]
    };
  }
  const huecoDe = x => ({ l: x.ax - x.m.pivote[0] / 2, t: x.ay - x.m.pivote[1] / 2, ancho: x.m.ancho / 2, alto: x.m.alto / 2, param: T.piezas[x.tipo] });
  // El hueco de cada anclaje: x, y en la pila y z = la altura del casco bajo él (o 6 unidades si ahí no hay nada)
  function anclajes(H, P, disp, f) {
    const out = {};
    for (const r of H.ranuras) {
      const x = disp.ox + r.x * f, y = disp.oy + r.y * f;
      out[r.id] = { x, y, z: D.alturaAnclaje(P.alturas, P.an, P.la, x, y, Math.round(6 * f)) };
    }
    return out;
  }
  // La fuente de los píxeles de una pieza: su PNG o, si llevas pintura o emblema que la toquen, el PNG ya pintado (cosmeticos-dibujo.js); el relieve sale igual, por tipo de pieza
  const fuente = (x, p, casco, asp) => (asp && nvPiezaAspecto(x.id, x.ax, x.ay, x.tipo, p.k, casco, p.H, asp)) || NVA.img[x.id];
  function construyeNave(casco, rango, f, asp) {
    const p = piezasNave(casco, rango);
    if (!p.lista.every(x => x.m && listo(NVA.img[x.id]))) { nvArtePide(p.lista.filter(x => x.m).map(x => x.id)); return null; }   // arte.js: lo que falte se baja; el siguiente intento ya lo tiene
    const disp = D.disposicion(p.lista.map(huecoDe), f);
    const capas = p.lista.map((x, i) => { const it = disp.items[i]; return D.capa(pixeles(fuente(x, p, casco, asp), it.w, it.h), it.w, it.h, Object.assign({ x: it.x, y: it.y }, it.op)); });
    const P = D.apila(capas, disp.an, disp.la), pila = aPila(P);
    return { pila, sombraPila: sombraPila(pila), ox: disp.ox, oy: disp.oy, f, anclajes: anclajes(p.H, P, disp, f), alto: pila.hojas.length, aprox: p.aprox };
  }
  // La pila de tu nave: { pila, sombraPila, ox, oy (dónde cae el centro del casco en la pila), anclajes: { id: { x, y, z } }, alto, aprox }, o null si faltan PNG por cargar.
  // f = píxeles de la pila por unidad de nave (P de la cámara × escala de la nave). asp = tu pintura y emblema (nvAspecto3d) o null: van en la clave, así cada aspecto tiene su pila y sin ellos es la de siempre.
  function nave(casco, rango, f, asp) {
    const [tm, tam] = nvMotorRango(casco, rango), k = nvClase(rango, casco);
    return memo(claveNave(casco, k, tm, tam, redondea(f), asp), () => construyeNave(casco, rango, redondea(f), asp));
  }
  const claveNave = (casco, k, tm, tam, f, asp) => ['nave', casco, k, tm, tam, f].concat(asp ? ['asp', asp.clave] : []).join('|');

  // ---- enemigos, jefes, nidos y asteroides: un PNG cuadrado, una sola capa ----
  const tipoPieza = tipo => T.tipoEnemigo[tipo] || T.tipoEnemigo.defecto;
  // El id del sprite de un enemigo (como nvSpriteEnemigo): su sprite propio si tiene arte, o su tipo
  const idEnemigo = e => (e.spr && NVE.meta[e.spr] ? e.spr : e.tipo);
  // Tamaño en píxeles de la pila de un enemigo de radio r (el cuadrado del PNG, como nvSpriteEnemigo) con P píxeles por unidad de mundo
  function tamEnemigo(id, r, P) {
    const m = NVE.meta[id];
    return r * (m && m.proa !== 'derecha' ? 2.3 : 2.6) * P;
  }
  function construyeEnemigo(id, tipo, n) {
    const im = NVE.img[id];
    if (!listo(im)) return null;
    const op = D.escalaOp(T.piezas[tipoPieza(tipo)], n), P = D.apila([D.capa(pixeles(im, n, n), n, n, op)], n, n), pila = aPila(P);
    return { pila, sombraPila: sombraPila(pila), n, alto: pila.hojas.length };
  }
  // La pila de un enemigo (tipo = el de NV_ENEM: decide el relieve) con su PNG `id`, a un tamaño de `px` píxeles redondeado a un escalón. null si el PNG no está listo.
  function enemigo(id, tipo, px) { return enemigoExacto(id, tipo, D.escalon(px, T.paso)); }
  // Lo mismo a un tamaño exacto de n píxeles (el presupuesto del modo 3D elige sus tamaños: precocina-3d.js)
  function enemigoExacto(id, tipo, n) { return memo(['en', id, tipoPieza(tipo), n].join('|'), () => construyeEnemigo(id, tipo, n)); }
  // Las variantes de asteroide que tiene el arte: «asteroide», «asteroide-2», «asteroide-3»…
  const variantesAsteroide = () => Object.keys(NVE.meta).filter(k => k === 'asteroide' || k.indexOf('asteroide-') === 0);

  // ---- torretas por código: la base (un disco) y el cañón (gira aparte) ----
  // { base, canon (null si el portador no tiene), sube (lonchas del cañón sobre el suelo de la base), largo (unidades de nave), alto }; f = píxeles por unidad de nave
  function torreta(portador, tam, color, f) {
    const rr = NOVA_PIEZAS.radioRanura[tam], ff = redondea(f);
    return memo(['torreta', portador, tam, color, ff].join('|'), () => {
      const b = D.baseTorreta(rr, ff, T.torreta.base), c = D.canonTorreta(portador, rr, ff, T.torreta.canon, color);
      return { base: aPila(b), canon: c && aPila(c), hb: b.hb, sube: c ? c.sube : b.hb - 1, largo: (T.torreta.largo[portador] || 0) * rr, alto: c ? c.alto : b.hb };
    });
  }

  // ---- la lista de una misión ----
  const colorCarga = w => (NOVA_ARMAS.cargas[w.carga] || {}).color || '#ffffff';
  function torretasDe(S, f) {
    const colores = new Set(S.nave.armas.filter(w => PORTADORES.includes(w.portador)).map(w => w.portador + '|' + colorCarga(w))), out = [];
    for (const c of colores) for (const tam of TAMS) { const [p, col] = c.split('|'); out.push({ clave: ['torreta', p, tam, col].join('|'), tipo: 'torreta', construye: () => torreta(p, tam, col, f) }); }
    return out;
  }
  function rangosEnemigos(rango) {
    const a = Math.max(1, rango + ALCANCE_ENEMIGOS[0]), b = Math.min(40, rango + ALCANCE_ENEMIGOS[1]), out = [];
    for (let q = a; q <= b; q++) out.push(q);
    return out;
  }
  const radioEnemigo = (tipo, q) => (q > 1 ? Math.round(NV_ENEM[tipo].r * nvFactor(q)) : NV_ENEM[tipo].r);
  // el sprite de un tipo en este sector: el de la facción que lo controla, si lo tiene
  function idFaccion(tipo, fac) {
    const id = fac + '-' + tipo;
    return fac && (tipo in NV_ENEM_FAC_ETAPA || tipo === 'nido' || tipo === 'jefe') && NVE.meta[id] ? id : tipo;
  }
  function enemigosDe(S, P) {
    const fac = nvFacSector(S), out = [], vistos = new Set();
    for (const tipo of Object.keys(NV_ENEM)) {
      const ids = tipo === 'asteroide' ? variantesAsteroide() : [idFaccion(tipo, fac)], qs = tipo === 'jefe' ? [1] : rangosEnemigos(S.nave.rango);
      for (const id of ids) for (const q of qs) {
        const px = tamEnemigo(id, radioEnemigo(tipo, q), P), clave = ['en', id, tipoPieza(tipo), D.escalon(px, T.paso)].join('|');
        if (vistos.has(clave)) continue;
        vistos.add(clave); out.push({ clave, tipo: tipoPieza(tipo), id, construye: () => enemigo(id, tipo, px) });
      }
    }
    return out;
  }
  // TODAS las pilas que pueden salir en una misión de S (tu nave y sus torretas, los enemigos de la facción del sector, el jefe y los asteroides), con P píxeles por unidad de mundo.
  // Cada una es { clave, tipo, construye() }; construye() la hace (o la saca de la caché) y da su resultado, o null si le faltan PNG.
  // opc.rangos = los rangos de tu nave que hay que cocinar (por defecto, el actual).
  function listaMision(S, P, opc = {}) {
    const n = S.nave, out = [];
    for (const q of opc.rangos || [n.rango]) {
      const f = P * nvEscalaRango(q), asp = nvAspecto3d(S.lleva);
      out.push({ clave: ['nave', S.casco, q, redondea(f)].concat(asp ? ['asp', asp.clave] : []).join('|'), tipo: 'nave', construye: () => nave(S.casco, q, f, asp) });
    }
    return out.concat(torretasDe(S, P * n.escala), enemigosDe(S, P));
  }
  // Las pilas de LONCHAS de un resultado (para precocinarlas): la nave o el enemigo dan una; la torreta, su base y su cañón
  const pilasDe = r => (!r ? [] : r.base ? [r.base, r.canon].filter(Boolean) : [r.pila]);
  // Construye todo lo de la lista y da [{ clave, tipo, resultado, pilas }]; lo que no tiene PNG todavía va en `pendientes` (sus claves)
  function construyeMision(S, P, opc) {
    const hechas = [], pendientes = [];
    for (const it of listaMision(S, P, opc)) {
      const r = it.construye();
      if (r) hechas.push({ clave: it.clave, tipo: it.tipo, resultado: r, pilas: pilasDe(r) }); else pendientes.push(it.clave);
    }
    return { hechas, pendientes };
  }
  const vacia = () => cache.clear();
  const cuantas = () => cache.size;

  return { nave, claveNave, enemigo, enemigoExacto, torreta, idEnemigo, tamEnemigo, variantesAsteroide, listaMision, construyeMision, pilasDe, vacia, cuantas, pixeles, aPila };
})();

;
// Fans of Nova · VISTA DE LA PARTIDA (modo 3D, flag nova-3d, ADR 255): qué vista se dibuja (d2, fija o cola), cómo se cambia y cómo gira la cámara y la entrada.
// Adaptador: guarda la vista en S.vista y el giro del mundo en S.cam.rot, y lo demás son cuentas de NV.Proyeccion (dominio/proyeccion.js).
// Sin el flag, o con S.vista = 'd2', la partida se dibuja y se mueve como siempre. Opciones (graficos-ui.js) fijan la vista de salida y el botón CÁMARA (boton-camara.js) llama a nvCambiaVista; ?vista=fija|cola (solo en desarrollo) manda sobre la preferencia.
'use strict';
// La vista de la dirección (?vista=fija|cola), solo en desarrollo (localhost, ?dev=1 o alfa con NUCLEO.desarrollo): si no, 'd2'
function nvVistaDeUrl() {
  const dev = typeof NUCLEO !== 'undefined' && NUCLEO.desarrollo, m = /[?&]vista=(\w+)/.exec(typeof location !== 'undefined' ? location.search : '');
  return dev && m ? NV.Proyeccion.valida(m[1]) : 'd2';
}
// Al empezar la partida: la de ?vista= (desarrollo) o la que dice la preferencia de Gráficos (graficos.js), y solo si el flag está abierto
function nvIniciaVista(S) {
  S.vista = nvGrafVistaInicial();
  S.cam.rot = 0;
}
// La vista con la que se dibuja ahora: 'd2' si no hay flag, o la de S.vista
function nvModoVista(S) { return S.vista && S.vista !== 'd2' && nvModo3d() ? NV.Proyeccion.valida(S.vista) : 'd2'; }
// Cambia de vista en plena misión ('d2', 'fija' o 'cola'); sin el flag no hace nada. Devuelve la vista que queda.
function nvCambiaVista(S, v) {
  S.vista = nvModo3d() ? NV.Proyeccion.valida(v) : 'd2';
  if (S.vista === 'd2') S.cam.rot = 0;   // la 2D no gira: sin esperar a que se suavice
  return S.vista;
}
// Un paso de la cámara: el mundo gira hacia donde pide la vista (la de cola, para que la proa mire arriba), suavizado
function nvCamaraPaso(S, dt) {
  const v = nvModoVista(S);
  S.cam.rot = NV.Proyeccion.suavizaRot(S.cam.rot || 0, NV.Proyeccion.rotObjetivo(v, S.nave.ang), dt * 5);
}
// La entrada del jugador (pantalla: arriba = -y) pasada al mundo con el giro y la inclinación de la vista
function nvEntradaMundo(S, ix, iy) { const v = nvModoVista(S); return v === 'd2' ? [ix, iy] : NV.Proyeccion.direccionAMundo(v, S.cam.rot || 0, ix, iy); }

// ---------- píxel medio: el lienzo pequeño donde se pintan las lonchas, ampliado entero a la pantalla ----------
// Ancho del lienzo pequeño: el de la pantalla (en píxeles CSS, no los del dispositivo) entre NOVA_PILAS.presupuesto.pixel. Así no cambia con la densidad ni con la calidad adaptable.
function nvAnchoBuffer() {
  const cv = typeof document !== 'undefined' && document.getElementById('nv-canvas'), ancho = cv ? (cv.clientWidth || cv.width) : 0;
  return Math.max(120, Math.round((ancho || 412) / NOVA_PILAS.presupuesto.pixel));
}
// Ancho de la vista de dibujo (unidades de mundo) con la nave como si fuera de rango R: la de referencia, o más si la nave pasa del tope de su ancho (NV.Camara.vista)
function nvVistaRango(S, R) { return NV.Camara.vista(560 * Math.pow(nvFactor(R), 0.9), nvRAncho(S.casco, R) * 2 * nvEscalaRango(R), NV.Camara.topeClase(nvTopeBase(S), nvClase(R, S.casco))); }   // el tope de la clase de ESE rango
// Píxeles del lienzo pequeño por unidad de mundo con la nave de rango R (la actual si no se dice)
function nvPixelesMundo(S, R) { return nvAnchoBuffer() / nvVistaRango(S, R || S.nave.rango); }

;
// Fans of Nova · GRÁFICOS 2D / 3D (adaptador, flag nova-3d, ADR 255): la preferencia del jugador, lo que mide el aparato y la vista con la que empieza la misión. Las reglas están en NV.Grafico (dominio/grafico.js).
// Se guarda en localStorage como el sonido (clave fonova-graficos): { modo: '2d' | '3d', fps: [fps medios de sus últimas partidas en 2D] }. Sin el flag no se mide ni se guarda nada.
'use strict';
const NV_GRAF_CLAVE = 'fonova-graficos';
const NVG = (() => {
  let g = null; try { g = JSON.parse(localStorage.getItem(NV_GRAF_CLAVE) || 'null'); } catch (e) { g = null; }   // sin almacenamiento o roto: 2D y sin datos
  g = g || {};
  return { modo: NV.Grafico.valida(g.modo), fps: NV.Grafico.anotaFps(g.fps), acum: { n: 0, ms: 0 }, primero: { activo: false, t: 0, ms: 0, n: 0, peor: 0, fps: null } };
})();
function nvGrafGuarda() { try { localStorage.setItem(NV_GRAF_CLAVE, JSON.stringify({ modo: NVG.modo, fps: NVG.fps })); } catch (e) { /* sin almacenamiento: vale hasta cerrar la pestaña */ } }
// Lo que sabe este aparato: memoria y núcleos (null si el navegador no lo dice) y los fps de sus últimas partidas en 2D
function nvGrafInfo() {
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  return { memoria: nav.deviceMemory || null, nucleos: nav.hardwareConcurrency || null, fps: NVG.fps };
}
const nvGrafDa3d = () => NV.Grafico.daPara3d(nvGrafInfo());
// ¿Se ofrece el 3D? Solo con el flag abierto
const nvGrafOfrece = () => nvModo3d();
// ¿Se enseña el botón CÁMARA y se puede pasar de vista? Con el flag y si el aparato da
const nvGrafPuedeCamara = () => nvGrafOfrece() && nvGrafDa3d().ok;
function nvGrafPon(modo) { NVG.modo = NV.Grafico.valida(modo); nvGrafGuarda(); if (NVG.modo !== '3d' && NV.Precocina3d) NV.Precocina3d.vacia(); return NVG.modo; }   // en 2D se suelta lo cocinado
// ¿Hay que cocinar las pilas al cargar la misión? Con el flag y si da para 3D (aunque el jugador haya elegido 2D); o si la dirección pide una vista 3D (?vista=, solo en desarrollo)
const nvGrafCocina = S => nvModo3d() && (NV.Grafico.cocina(nvGrafDa3d().ok) || nvModoVista(S) !== 'd2');
// La vista con la que empieza la misión: la de ?vista= (desarrollo) si la hay; si no, la que dice la preferencia
function nvGrafVistaInicial() {
  if (!nvModo3d()) return 'd2';
  const url = nvVistaDeUrl();
  return url !== 'd2' ? url : NV.Grafico.vistaInicial(NVG.modo, nvGrafDa3d().ok);
}

// ---------- lo que se mide ----------
// En cada fotograma de la partida (ms reales entre dos): los fps de la partida en 2D (para saber si el aparato va sobrado o justo) y los del primer segundo tras la carga
function nvGrafMide(S, ms) {
  if (!nvModo3d()) return;
  if (NVG.primero.activo) nvGrafPrimero(ms);
  if (S.estado !== 'juego' || NVP.tuto || nvModoVista(S) !== 'd2' || !(ms > 0) || ms > 200) return;   // pausas, ayuda abierta y la vista 3D no cuentan
  NVG.acum.n++; NVG.acum.ms += ms;
}
// Al acabar o salir de la partida: si fue lo bastante larga en 2D, su fps medio entra en la lista de las últimas
function nvGrafCierra() {
  const fps = NV.Grafico.fpsDe(NVG.acum.n, NVG.acum.ms);
  NVG.acum.n = 0; NVG.acum.ms = 0;
  if (fps === null) return;
  NVG.fps = NV.Grafico.anotaFps(NVG.fps, fps); nvGrafGuarda();
}
// El primer segundo tras cerrar la carga: fotogramas, el peor y los fps (en NVG.primero.fps al acabar)
function nvGrafArranca() { NVG.primero = { activo: true, t: 0, ms: 0, n: 0, peor: 0, fps: null }; }
function nvGrafPrimero(ms) {
  const p = NVG.primero; p.t += ms;
  if (ms > 0 && ms < 200) { p.ms += ms; p.n++; p.peor = Math.max(p.peor, ms); }
  if (p.t >= 1000) { p.activo = false; p.fps = p.ms > 0 ? Math.round(p.n * 1000 / p.ms) : null; }
}

;
// Fans of Nova · PRECOCINADO DEL MODO 3D (flag nova-3d, ADR 255): decide qué pilas de lonchas se cocinan al empezar la misión (96 ángulos con las DOS inclinaciones, para cambiar de cámara sin esperas),
// las cocina por pasos (la pantalla de carga va llamando a paso()) y da las pilas ya cocinadas al dibujo. En plena partida NO se cocina nada: lo que falta se sustituye por el tamaño cocinado más cercano o, si está lejos, por un plano.
// PRESUPUESTO (NOVA_PILAS.presupuesto, cuentas en dominio/presupuesto.js): un tope de memoria (mb) que se llena por prioridad (tu nave y sus torretas, lo cercano a tu rango, lo lejano), una ventana de rangos de enemigos,
// pocos tamaños de roca (pasoAsteroide por octava) y solo los rangos de tu nave que se pueden alcanzar (rangosNave). Los 96 ángulos y el aspecto no se tocan.
'use strict';
NV.Precocina3d = (() => {
  const T = NOVA_PILAS, PR = T.presupuesto, D = NV.Pilas, B = NV.Presupuesto, PORTADORES = ['railgun', 'flak', 'laser', 'lanzador'], TAMS = ['S', 'M', 'L'];
  const familias = new Map();   // 'en|id|tipo' · 'nave|casco|k|tm|tam' · 'torreta|portador|tam|color' → [{ m (n o f), res }]
  const estado = { planos: 0, aprox: 0, otra: 0 };
  const cocinados = new Map();   // clave del item → { it, res, bytes }: lo cocinado se queda entre misiones y la siguiente solo cocina lo que le falta   // contadores de lo que se ha tenido que sustituir al dibujar
  const redondea = f => Math.round(f * 1000) / 1000;
  const Ks = () => NV.Proyeccion.VISTAS_3D.map(v => NV.Camara.VISTAS[v].K);
  // La opción de LONCHAS con la que se cocina y se pinta (tiene que ser la misma: es la clave de su caché)
  const op = K => ({ K, alto: 1, borde: false, sombra: 0 });
  const tipoPieza = tipo => T.tipoEnemigo[tipo] || T.tipoEnemigo.defecto;
  // Una S «como si» tu nave fuera de rango R: lo que usan PilasNova y las cuentas de aquí
  const sDe = (S, R) => ({ casco: S.casco, duenoSector: S.duenoSector, nave: { rango: R, armas: S.nave.armas, escala: nvEscalaRango(R) } });
  const radioEnemigo = (tipo, q) => (q > 1 ? Math.round(NV_ENEM[tipo].r * nvFactor(q)) : NV_ENEM[tipo].r);
  // el sprite de un tipo en el sector: el de la facción que lo controla, si lo tiene (como idFaccion de pilas-nova.js)
  function idFaccion(tipo, fac) {
    const id = fac + '-' + tipo;
    return fac && (tipo in NV_ENEM_FAC_ETAPA || tipo === 'nido' || tipo === 'jefe') && NVE.meta[id] ? id : tipo;
  }
  const bytesEnemigo = (n, tp) => B.bytesPilaKs(n, n, B.hojasEnemigo(n, T.piezas[tp]), Ks());

  // ---- la lista de lo que se cocina ----
  const rangosDe = S => Array.from({ length: PR.rangosNave + 1 }, (_, i) => S.nave.rango + i);
  const pasoDe = tipo => PR.pasos[tipo] || T.paso;
  const famNave = (casco, k, tm, tam, asp) => ['nave', casco, k, tm, tam].concat(asp ? ['asp', asp.clave] : []).join('|');   // la familia de tu nave: con la pintura y el emblema que lleva
  // Las pilas de tu nave (una por clase: dentro de una clase la nave ocupa lo mismo en pantalla) y las torretas (todas las armas y tamaños, con una luz neutra: el color de la carga se pone al dibujar,
  // así coger un arma nueva en plena misión no pide cocinar nada; la base es la misma para todas las armas y se cocina una sola vez por tamaño)
  function itemsNave(S, prios) {
    const out = [], vistos = new Set(), asp = nvAspecto3d(S.lleva);   // solo el aspecto que llevas: no se cocinan otras pinturas
    for (const R of rangosDe(S)) {
      const f = redondea(nvPixelesMundo(S, R) * nvEscalaRango(R)), [tm, tam] = nvMotorRango(S.casco, R), k = nvClase(R, S.casco), fam = famNave(S.casco, k, tm, tam, asp), clave = fam + '|' + f;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      out.push({ clave, fam, m: f, tipo: 'nave', prio: 1000 - prios * R, construye: () => NV.PilasNova.nave(S.casco, R, f, asp) });
      for (const p of PORTADORES) for (const t of TAMS) {
        const cl = ['torreta', p, t, f].join('|');
        if (!vistos.has(cl)) { vistos.add(cl); out.push({ clave: cl, fam: ['torreta', p, t].join('|'), m: f, tipo: 'torreta', base: p === PORTADORES[0], prio: 900 - prios * R, construye: () => NV.PilasNova.torreta(p, t, T.torreta.luz, f) }); }
      }
    }
    return out;
  }
  // Los rangos que puede tener un enemigo de ese tipo: los que salen a tu paso (la ventana respecto a R), y los del principio del mundo (rango 1); el nido nace de rango R - 2; el jefe, de rango 1
  function rangosEnemigo(tipo, R) {
    if (tipo === 'jefe') return [1];
    const out = new Set(tipo === 'nido' ? [Math.max(1, R - 2)] : []);
    if (tipo !== 'nido') for (let q = Math.max(1, R + PR.ventana[0]); q <= Math.min(40, R + PR.ventana[1]); q++) out.add(q);
    if (tipo === 'nido' || tipo === 'capitan') out.add(1);
    return [...out];
  }
  const UNICOS = new Set(['jefe', 'nido']);   // el jefe y los nidos salen pocas veces pero se ven mucho: nunca planos (justo detrás de tu nave)
  // Los enemigos que no son rocas: cada tipo en sus rangos, con su tamaño en píxeles de la pila a cada rango tuyo
  function itemsEnemigos(S, prios) {
    const out = [], vistos = new Set(), fac = nvFacSector(S);
    for (const R of rangosDe(S)) {
      const P = nvPixelesMundo(S, R);
      for (const tipo of Object.keys(NV_ENEM)) {
        if (tipo === 'asteroide') continue;
        const id = idFaccion(tipo, fac), tp = tipoPieza(tipo);
        for (const q of rangosEnemigo(tipo, R)) {
          const n = D.escalon(NV.PilasNova.tamEnemigo(id, radioEnemigo(tipo, q), P), pasoDe(tipo)), clave = ['en', id, tp, n].join('|');
          if (vistos.has(clave)) continue;
          vistos.add(clave);
          out.push({ clave, fam: ['en', id, tp].join('|'), m: n, tipo: tp, bytes: bytesEnemigo(n, tp), prio: 500 + (UNICOS.has(tipo) ? 400 : 0) - prios * (R - S.nave.rango) - 20 * Math.abs(q - R), construye: () => NV.PilasNova.enemigoExacto(id, tipo, n) });
        }
      }
    }
    return out;
  }
  // Las rocas: su radio va de 20 a 50 (por el factor del rango al que nacen: hasta nvFactor(R)^0,8), así que su tamaño es continuo; se cocinan unos pocos tamaños. Si el tope no da para las siete
  // variantes de arte en todos los tamaños, caen primero las últimas variantes (prio por variante antes que por rango): en cada tamaño, la roca sin pila usa otra variante del mismo tamaño.
  function itemsRocas(S, prios) {
    const out = [], vistos = new Set(), ids = NV.PilasNova.variantesAsteroide();
    for (const R of rangosDe(S)) {
      const P = nvPixelesMundo(S, R), lo = 20 * 2.3 * P, hi = 50 * Math.pow(nvFactor(R), 0.8) * 2.3 * P;
      for (const n of B.niveles(lo, hi, pasoDe('asteroide'))) ids.forEach((id, j) => {
        const clave = ['en', id, 'asteroide', n].join('|');
        if (vistos.has(clave)) return;
        vistos.add(clave);
        out.push({ clave, fam: 'en|rocas', id, m: n, tipo: 'asteroide', bytes: bytesEnemigo(n, 'asteroide'), prio: 450 - 10 * j - (R - S.nave.rango), construye: () => NV.PilasNova.enemigoExacto(id, 'asteroide', n) });
      });
    }
    return out;
  }
  // Las pilas que se cocinan de un item ya construido: la torreta sin «base» (todas menos la primera) solo cocina su cañón
  const pilasDeItem = (it, res) => (it.tipo === 'torreta' && !it.base ? [res.canon] : NV.PilasNova.pilasDe(res));
  const bytesItem = (it, res) => pilasDeItem(it, res).reduce((s, p) => s + B.bytesPilaKs(p.an, p.la, p.hojas.length, Ks()), 0);
  // El tope de memoria: el de siempre o, con «Ahorro de batería» (core, ADR 218), el pequeño; lo que no cabe se pinta plano
  const topeMb = () => (typeof AHORRO !== 'undefined' && AHORRO.activo() && PR.mbAhorro ? PR.mbAhorro : PR.mb);
  // El plan: { dentro, fuera, bytes, tope } con los items por prioridad y recortados al tope de memoria
  function planea(S) {
    const prios = 25, nave = itemsNave(S, prios);
    for (const it of nave) { const r = it.construye(); it.bytes = r ? bytesItem(it, r) : 0; }
    const tope = topeMb() * B.MB, plan = B.recorta(nave.concat(itemsEnemigos(S, prios), itemsRocas(S, prios)), tope);
    return Object.assign(plan, { tope });
  }

  // ---- cocinar por pasos ----
  const registra = (it, res) => {
    const alta = (fam, r) => { if (!familias.has(fam)) familias.set(fam, []); familias.get(fam).push({ m: it.m, id: it.id, res: r }); };
    alta(it.fam, res);
    if (it.tipo === 'torreta' && it.base) alta('torbase|' + it.fam.split('|')[2], res);
  };
  // Se queda con lo cocinado que la misión nueva también usa (lo demás se suelta: no pasa del tope) y dice qué falta por cocinar
  function conserva(plan) {
    const quiere = new Set(plan.dentro.map(it => it.clave));
    for (const k of [...cocinados.keys()]) if (!quiere.has(k)) cocinados.delete(k);
    familias.clear(); NV.PilasNova.vacia();
    for (const c of cocinados.values()) registra(c.it, c.res);
    return { falta: plan.dentro.filter(it => !cocinados.has(it.clave)), bytes: [...cocinados.values()].reduce((a, c) => a + c.bytes, 0) };
  }
  // Los bytes reales de una pila ya cocinada: lo que miden sus sprites × 96 ángulos, por inclinación
  function bytesReales(pila) { return Ks().reduce((s, K) => { const sp = LONCHAS.sprite(pila, 0, op(K)); return s + sp.cv.width * sp.cv.height * 4 * LONCHAS.PASOS; }, 0); }
  function cocina(it, res) {
    let bytes = 0;
    for (const pila of pilasDeItem(it, res)) { for (const K of Ks()) LONCHAS.precalienta(pila, op(K)); bytes += bytesReales(pila); }
    return bytes;
  }
  // Empieza el precocinado de la misión de S: da { total, hechos, bytes (reales hasta ahora, con lo que ya estaba), reusadas, ms, plan, pendientes, paso(), terminada(), reintenta() }.
  // Lo de misiones anteriores que esta también usa no se vuelve a cocinar (total cuenta solo lo que falta).
  // paso() cocina un item y dice si queda más; los que aún no tienen PNG listo van a `pendientes` y reintenta() los vuelve a probar.
  function inicia(S) {
    estado.planos = 0; estado.aprox = 0; estado.otra = 0;
    const plan = planea(S), ya = conserva(plan), cola = ya.falta;
    const t = { total: cola.length, hechos: 0, bytes: ya.bytes, reusadas: plan.dentro.length - cola.length, ms: 0, plan, pendientes: [], sprites0: LONCHAS.cuenta.sprites };
    const una = it => { const res = it.construye(); if (!res) return false; registra(it, res); const b = cocina(it, res); cocinados.set(it.clave, { it, res, bytes: b }); t.bytes += b; return true; };
    t.paso = () => {
      const ini = performance.now(), it = cola.shift();
      if (it && !una(it)) t.pendientes.push(it);
      t.hechos = t.total - cola.length; t.ms += performance.now() - ini;
      return cola.length > 0;
    };
    t.terminada = () => cola.length === 0;
    t.reintenta = () => { const antes = t.pendientes.length; t.pendientes = t.pendientes.filter(it => !una(it)); return antes - t.pendientes.length; };
    t.cocinaTodo = () => { while (t.paso()); return t; };
    return t;
  }

  // ---- lo cocinado, para el dibujo: la pila del tamaño más cercano si no se aparta de la tolerancia; si no, null (el dibujo usa un plano) ----
  function busca(fam, m, id) {
    const lista = familias.get(fam) || [], c = B.cercano(lista.map(x => x.m), m);
    if (!c || !B.vale(c.razon, PR.tolerancia)) { estado.planos++; return null; }
    if (c.n !== m) estado.aprox++;
    const mismos = lista.filter(x => x.m === c.n), uno = mismos.find(x => x.id === id) || mismos[0];
    if (uno.id !== id && id !== undefined) estado.otra++;
    return uno.res;
  }
  // Un enemigo (id de sprite, tipo de NV_ENEM, tamaño en píxeles de la pila)
  const enemigo = (id, tipo, px) => (tipoPieza(tipo) === 'asteroide' ? busca('en|rocas', px, id) : busca(['en', id, tipoPieza(tipo)].join('|'), px));
  const nave = (casco, rango, f, asp) => { const [tm, tam] = nvMotorRango(casco, rango); return busca(famNave(casco, nvClase(rango, casco), tm, tam, asp), f); };
  // Una torreta: su base (la de railgun, igual para todas) y el cañón de su portador, de la nave que más se parece a f; sin la luz de color (se pinta al dibujar)
  function torreta(portador, tam, f) {
    const c = busca(['torreta', portador, tam].join('|'), f), b = busca('torbase|' + tam, f);
    return c && b ? { base: b.base, canon: c.canon, sube: c.sube, alto: c.alto, hb: b.hb } : null;
  }
  function vacia() { cocinados.clear(); familias.clear(); estado.planos = 0; estado.aprox = 0; estado.otra = 0; NV.PilasNova.vacia(); }
  const resumen = () => ({ familias: familias.size, planos: estado.planos, aprox: estado.aprox, otraVariante: estado.otra });

  return { PRESUPUESTO: PR, op, Ks, planea, inicia, enemigo, nave, torreta, vacia, resumen, bytesReales };
})();
// El precocinado entero de una vez (la pantalla de carga usa NV.Precocina3d.inicia(S) y va llamando a paso()); sin el flag no hace nada
function nvPrecocina3d(S) { return nvModo3d() ? NV.Precocina3d.inicia(S).cocinaTodo() : null; }

;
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

;
// Fans of Nova · EFECTOS DEL DIBUJO 3D (modo 3D, flag nova-3d, ADR 255): balas con altura (salen de la boca de la torreta y bajan a la altura del casco del blanco), rayos, impactos, partículas, el salto FTL,
// los aros de peligro y, encima de la escena ya ampliada, los números de daño y los rótulos de los enemigos (nítidos, sin ampliar). Recibe el contexto de un fotograma de NV.Escena3d (dibujo-3d.js).
'use strict';
NV.Efectos3d = (() => {
  const TAU = Math.PI * 2;
  const vuelos = new WeakMap();   // bala → { z0, zt, x0, y0, d0 } al verla por primera vez; partícula → su altura
  const E = () => NV.Escena3d;
  const dentro = (cx, x, y, m = 8) => x > -m && x < cx.pant.W + m && y > -m && y < cx.pant.H + m;

  // ---- aro de peligro bajo cada enemigo con pila (rojo = huye, naranja = cuidado, amarillo = parecido, verde = presa) ----
  function aro(cx, c) {
    const e = c.e, { g, S } = cx;
    if (!c.res || e.d.pasivo || e.d.nido || e.d.jefe) return;
    const df = e.rango - S.nave.rango, [sx, sy] = cx.proj(e.x, e.y, 0), R = (e.r + 4) * cx.P;
    g.globalAlpha = df >= 4 ? 0.55 + 0.4 * Math.sin(S.t * 8) : 0.75; g.strokeStyle = df >= 4 ? '#ff3b3b' : df >= 2 ? '#ff9a3c' : df >= -1 ? '#ffe066' : '#6bff8a'; g.lineWidth = df >= 4 ? 2 : 1;
    g.beginPath(); g.ellipse(sx, sy, R, R * cx.K, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
  }

  // ---- balas: la altura baja (o sube) del cañón al casco del blanco, según lo recorrido ----
  const centroNave = cx => (E().alturas.get(cx.S.nave) || { zc: 8 }).zc;
  // El blanco de una bala tuya: el enemigo más cercano dentro del cono de su rumbo (o el que persigue)
  function blancoDe(cx, b, v) {
    if (b.guia && !b.guia.muerto) return b.guia;
    const ux = b.vx / v, uy = b.vy / v, alc = v * (b.vida || 1);
    let mejor = null, md = Infinity;
    for (const c of cx.cosas) {
      if (c.nave) continue;
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy);
      if (d < md && d < alc + c.e.r && (dx * ux + dy * uy) / (d || 1) > 0.94) { md = d; mejor = c.e; }
    }
    return mejor;
  }
  function nuevoVuelo(cx, b, mia) {
    const v = Math.hypot(b.vx, b.vy) || 1;
    if (mia) {
      const blanco = blancoDe(cx, b, v), z0 = E().alturasArma.get(b.w) || centroNave(cx), zt = blanco ? (E().alturas.get(blanco) || { zc: z0 }).zc : z0;
      return { z0, zt, x0: b.x, y0: b.y, d0: Math.max(1, blanco ? Math.hypot(blanco.x - b.x, blanco.y - b.y) : 1) };
    }
    const z0 = E().alturaEn(cx, b.x, b.y, 2) || 6, zt = centroNave(cx);
    return { z0, zt, x0: b.x, y0: b.y, d0: Math.max(1, Math.hypot(cx.S.nave.x - b.x, cx.S.nave.y - b.y)) };
  }
  function alturaBala(cx, b, mia) {
    let r = vuelos.get(b);
    if (!r) { r = nuevoVuelo(cx, b, mia); vuelos.set(b, r); }
    return r.z0 + (r.zt - r.z0) * Math.min(1, Math.hypot(b.x - r.x0, b.y - r.y0) / r.d0);
  }
  // Una bala: su estela (luz que se suma), su cuerpo y su sombra en el suelo
  function bala(cx, b, mia) {
    const { g, P } = cx, z = alturaBala(cx, b, mia), [x, y] = cx.proj(b.x, b.y, z);
    if (!dentro(cx, x, y, 30)) return;
    const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v, rail = b.portador === 'railgun' || (b.w && b.w.portador === 'railgun');
    const largo = rail ? b.r * 4 : v * (b.misil ? 0.12 : 0.045), [tx, ty] = cx.proj(b.x - ux * largo, b.y - uy * largo, z), s = Math.max(1, Math.round(b.r * P * 1.1));
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.strokeStyle = b.color; g.lineWidth = Math.max(1, Math.round(b.r * P * 1.4));
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (z > 2) { const [gx, gy] = cx.proj(b.x, b.y, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(gx, gy, 1, 1); }
    g.fillStyle = b.color; g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
    g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1);
  }
  // Los rayos (láser tuyo y de los enemigos): de la boca al casco del blanco
  function rayo(cx, x0, y0, z0, x1, y1, z1, color, grueso) {
    const { g } = cx, [a, b] = cx.proj(x0, y0, z0), [c, d] = cx.proj(x1, y1, z1);
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = color; g.lineWidth = Math.max(1, Math.round(grueso * cx.z * cx.P * 0.6));
    g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.globalCompositeOperation = 'source-over';
  }
  function rayos(cx) {
    const { S } = cx, hover = (E().alturas.get(S.nave) || { alt: 8 }).alt;
    for (const w of S.nave.armas) if (w.rayo > 0) rayo(cx, w.x, w.y, E().alturasArma.get(w) || hover + 4, w.rx, w.ry, E().alturaEn(cx, w.rx, w.ry, 2), NOVA_ARMAS.cargas[w.carga].color, 3 + w.rayo * 20);
    for (const r of S.rayosE) { cx.g.globalAlpha = Math.min(1, r.t * 9); rayo(cx, r.x, r.y, E().alturaEn(cx, r.x, r.y, 2) || 8, r.rx, r.ry, centroNave(cx), r.color, 2 + r.g); cx.g.globalAlpha = 1; }
  }

  // ---- impactos, destellos y chispas ----
  function destellos(cx) {
    const { g, P, S } = cx;
    g.globalCompositeOperation = 'lighter';
    for (const f of S.fx) {
      const [x, y] = cx.proj(f.x, f.y, E().alturaEn(cx, f.x, f.y, 2));
      if (!dentro(cx, x, y, f.r * 3 * P)) continue;
      if (f.tipo === 'flash') { const r = Math.max(1, Math.round(f.r * (0.6 + f.t * 4) * P)); g.globalAlpha = Math.min(1, f.t * 6) * 0.8; g.fillStyle = f.color; if (r < 3) g.fillRect(x - r, y - r, r * 2, r * 2); else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } continue; }
      const R = Math.max(1, f.r * (1.4 - f.t * 2) * P); g.globalAlpha = Math.max(0, f.t * 2.4); g.strokeStyle = f.color; g.lineWidth = 1;
      g.beginPath(); g.ellipse(x, y, R, R * cx.K, 0, 0, TAU); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function particulas(cx) {
    const { g, P, S } = cx;
    g.globalCompositeOperation = 'lighter';
    for (const p of S.parts) {
      let z = vuelos.get(p);
      if (z === undefined) { z = E().alturaEn(cx, p.x, p.y, 2) + 2; vuelos.set(p, z); }
      const [x, y] = cx.proj(p.x, p.y, z);
      if (!dentro(cx, x, y)) continue;
      const q = Math.max(1, Math.round((p.s || 4 * cx.z) * P * 0.7));
      g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.color; g.fillRect(x, y, q, q);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // ---- el salto FTL: una raya de luz que se encoge hasta la nave, que va apareciendo ----
  function saltos(cx) {
    const { g, S, P } = cx;
    for (const s of S.saltos) {
      const [wx, wy] = nvSaltoPos(s), k = Math.min(1, s.t / NV_SALTO_T), r = (NV_ENEM[s.tipo] ? NV_ENEM[s.tipo].r : 20) * nvFactor(s.rango || 1), z = r * 0.6;
      const largo = (1 - k) * Math.hypot(s.x - s.x0, s.y - s.y0) * 0.5 + r, a = Math.atan2(s.y - s.y0, s.x - s.x0), [x, y] = cx.proj(wx, wy, z), [x0, y0] = cx.proj(wx - Math.cos(a) * largo, wy - Math.sin(a) * largo, z);
      if (!dentro(cx, x, y, 80) && !dentro(cx, x0, y0, 80)) continue;
      g.globalCompositeOperation = 'lighter'; g.lineWidth = Math.max(1, Math.round(r * 0.5 * P)); g.strokeStyle = 'rgba(160,240,255,.85)';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      g.lineWidth = 1; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      if (k > 0.8) { const q = Math.round((k - 0.8) * 5 * r * P * 0.8) + 1; g.globalAlpha = 1 - (k - 0.8) * 2; g.fillStyle = '#bff4ff'; g.fillRect(x - q, y - q, q * 2, q * 2); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'source-over';
      cuerpoSalto(cx, s, wx, wy, k, r);
    }
  }
  function cuerpoSalto(cx, s, wx, wy, k, r) {   // la nave que llega, medio transparente hasta que aterriza
    const f = nvFacSector(cx.S), sid = f && (s.tipo in NV_ENEM_FAC_ETAPA || s.tipo === 'jefe') ? f + '-' + s.tipo : '';
    if (sid && !NVE.meta[sid]) nvFacSpriteEnemigo(sid);
    const id = sid && NVE.meta[sid] ? sid : s.tipo, res = NVE.meta[id] && NV.Precocina3d.enemigo(id, s.tipo, NV.PilasNova.tamEnemigo(id, r, cx.P));
    if (!res) return;
    const [x, y] = cx.proj(wx, wy, r * 0.6);
    LONCHAS.pinta(cx.g, res.pila, x, y, s.ang + cx.cam.rot, cx.op, Math.min(1, 0.3 + 0.7 * k));
  }

  // ---- el fotograma: lo que va sobre la escena, dentro del lienzo pequeño ----
  function dibuja(cx) {
    saltos(cx);
    for (const b of cx.S.eproy) bala(cx, b, false);
    rayos(cx);
    for (const b of cx.S.proy) bala(cx, b, true);
    destellos(cx);
    particulas(cx);
  }

  // ---- encima de la escena ampliada (en píxeles de pantalla): números de daño y rótulos de los enemigos ----
  function numeros(c, cx) {
    const { S } = cx, vs = cx.es * cx.P;
    c.textAlign = 'center';
    for (const t of S.nums) {
      const [x, y] = cx.proj(t.x, t.y, E().alturaEn(cx, t.x, t.y, 2));
      if (!dentro(cx, x, y, 40)) continue;
      const zt = Math.pow(cx.z, 0.6);
      c.globalAlpha = Math.min(1, t.t * 2); c.font = (t.g ? '800 ' + 20 * zt * vs + 'px' : '700 ' + 14 * zt * vs + 'px') + ' Baloo 2, sans-serif'; c.lineWidth = 4 * zt * vs; c.strokeStyle = '#1a0f2e';
      c.strokeText(t.txt, x * cx.es, y * cx.es); c.fillStyle = t.color; c.fillText(t.txt, x * cx.es, y * cx.es);
    }
    c.globalAlpha = 1;
  }
  function rotulo(c, cx, k) {
    const e = k.e, d = e.d, vs = cx.es * cx.P, [sx, sy] = cx.proj(e.x, e.y, k.alt + (k.res ? k.res.alto / cx.P : e.r)), x = sx * cx.es, y = sy * cx.es, r = e.r * vs;
    if (!dentro(cx, sx, sy, 40)) return;
    c.textAlign = 'center'; c.lineWidth = 3;
    if (!d.pasivo && !d.nido && !d.jefe && !d.capitan) {
      const df = e.rango - cx.S.nave.rango;
      c.fillStyle = df >= 4 ? '#ff3b3b' : df >= 2 ? '#ff9a3c' : df >= -1 ? '#ffe066' : '#6bff8a'; c.font = '800 ' + Math.max(11, r * 0.5) + 'px Baloo 2, sans-serif'; c.strokeStyle = '#1a0f2e';
      c.strokeText(String(e.rango), x, y - 8); c.fillText(String(e.rango), x, y - 8);
    }
    if (d.capitan) { c.fillStyle = '#fff'; c.font = '800 13px Baloo 2, sans-serif'; c.strokeStyle = '#1a0f2e'; c.strokeText(tr(d.nombre) + ' ' + e.rango, x, y - 20); c.fillText(tr(d.nombre) + ' ' + e.rango, x, y - 20); }
    if (e.hp < e.hpMax || d.jefe || d.capitan) { c.fillStyle = '#1a0f2e'; c.fillRect(x - r, y - 12, 2 * r, 5); c.fillStyle = d.jefe ? '#ff4b9a' : '#ff6b6b'; c.fillRect(x - r, y - 12, 2 * r * Math.max(0, e.hp / e.hpMax), 5); }
  }
  function superpone(c, cx) {
    for (const k of cx.cosas) if (!k.nave && k.e) rotulo(c, cx, k);   // también los que van planos (sin pila): su rótulo a la altura de su radio
    numeros(c, cx);
  }

  return { aro, dibuja, superpone, alturaBala };
})();

;
// Fans of Nova · LA NAVE EN LAS PANTALLAS (modo 3D, flag nova-3d, ADR 255): la estación, el aspecto y la flota enseñan tu nave en lonchas, como un expositor, con cámara fija K 0,72.
// Adaptador: usa NV.PilasNova (la pila de la nave y sus torretas), LONCHAS (core) y las cuentas de NV.Expositor. Se pinta en un lienzo pequeño que se amplía un número ENTERO de veces (sin suavizado).
// Una sola pila por pantalla, cocinada al abrirla, y se suelta al salir (suelta). Sin el flag, o sin la vista 3D elegida, nvGraficos3d() es falso y las pantallas se dibujan como siempre.
'use strict';
// ¿Las pantallas pintan la nave en lonchas? El flag abierto Y el jugador eligió 3D (la vista con la que empezaría una misión: ?vista= en desarrollo o la preferencia de Gráficos, graficos.js).
function nvGraficos3d() { return NV.Expositor.usa3d(nvModo3d(), nvModo3d() ? nvGrafVistaInicial() : 'd2'); }

NV.Pantalla3d = (() => {
  const E = NV.Expositor, pos = new WeakMap();   // pos: lienzo → { id de anclaje: [x, y] } de la última nave pintada en él
  let buf = null;

  const ampliacion = () => E.ampliacion(NOVA_PILAS.presupuesto.pixel);
  function lienzoPequeno(n) {
    if (!buf) buf = document.createElement('canvas');
    if (buf.width !== n || buf.height !== n) { buf.width = n; buf.height = n; }
    const g = buf.getContext('2d');
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, n, n);
    return g;
  }
  // La luz del color de la carga, en el centro de la torreta (como luzTorreta de dibujo-3d.js)
  function luz(g, T, x, y, color) {
    const s = Math.max(1, Math.round((T.base.an - 2) / 4.6 * 0.9));
    g.fillStyle = color || '#ffffff'; g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
  }
  // Una torreta en su anclaje (tx, ty ya con la altura del casco); las defensas, un punto de color; los drones no se ven
  function torreta(g, w, tx, ty, N, giro, op) {
    if (w.portador === 'drones') return;
    if (w.portador === 'defensa') { g.fillStyle = w.carga === 'energia' ? '#4aa8ff' : '#ff9a3c'; g.fillRect(tx - 1, ty - 2, 3, 3); return; }
    const T = NV.PilasNova.torreta(w.portador, w.tam, NOVA_PILAS.torreta.luz, N.f);
    if (!T) return;
    LONCHAS.pinta(g, T.base, tx, ty, 0, op);
    if (T.canon) LONCHAS.pinta(g, T.canon, tx, ty - T.sube, giro, op);
    luz(g, T, tx, ty - T.sube, (NOVA_ARMAS.cargas[w.carga] || {}).color);
  }
  // Pinta tu nave con sus torretas en `c`, centrada en (o.cx, o.cy) del sistema de `c`, dentro de un cuadrado de o.lado píxeles.
  // o = { cx, cy, lado, e (píxeles por unidad de nave), casco, rango, armas: [{ slot, portador, tam, carga }], giro, aspecto (nvAspecto3d: tu pintura y emblema, o nada) }. Da { pos(id) → [x, y] del anclaje en el sistema de c }, o null si faltan PNG (el que llama dibuja en 2D).
  function nave(c, o) {
    const Z = ampliacion(), n = E.ladoPequeno(o.lado, Z), f = E.escalaPila(o.e, Z), N = NV.PilasNova.nave(o.casco, o.rango, f, o.aspecto);
    if (!N) return null;
    const giro = o.giro || 0, g = lienzoPequeno(n), op = NV.Precocina3d.op(E.K), H = nvHull(o.casco, o.rango);
    const [dx, dy] = NV.Proyeccion.giraPunto(N.ox - N.pila.an / 2, N.oy - N.pila.la / 2, giro), m = n / 2, mapa = {};
    LONCHAS.pinta(g, N.pila, m - dx, m - dy * E.K, giro, op);
    for (const r of H.ranuras) {
      const a = N.anclajes[r.id], [px, py] = E.punto(r.x, r.y, a ? a.z : 0, f, giro), w = (o.armas || []).find(q => q.slot === r.id);
      mapa[r.id] = [px * Z, py * Z];
      if (w && a) torreta(g, w, Math.round(m + px), Math.round(m + py), N, giro, op);
    }
    const ix = Math.round(o.cx - n * Z / 2), iy = Math.round(o.cy - n * Z / 2), prev = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false; c.drawImage(buf, ix, iy, n * Z, n * Z); c.imageSmoothingEnabled = prev;
    const out = { pos: id => (mapa[id] ? [o.cx + mapa[id][0], o.cy + mapa[id][1]] : null) };
    pos.set(c.canvas, out);
    return out;
  }
  // La nave de expositor: sin armas, a la escala que cabe en o.lado, girando o.giro (0 = quieta de frente). o = { cx, cy, lado, casco, rango, giro }
  const exhibe = (c, o) => nave(c, Object.assign({ e: E.encaje(o.lado, nvClase(o.rango, o.casco)), armas: [] }, o));
  // La miniatura de una nave en su lienzo (el menú de naves y la preparación de la misión): quieta y de frente. Dice si salió en 3D; si no, el que llama dibuja en 2D.
  function miniatura(cv, casco, rango) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const ok = !!exhibe(c, { cx: cv.width / 2, cy: cv.height / 2, lado: cv.height, casco, rango, giro: 0 });
    if (ok) suelta();
    return ok;
  }
  // La estela de la galaxia de la comunidad (nvDibujaEstela) en el suelo del expositor, con la nave quieta de frente: la escala del mundo es la de la nave de muestra (S.nave.escala) y el suelo va aplastado por K
  function estela(c, S, o) {
    if (!S.lleva || !S.lleva.estela) return;
    const s = E.encaje(o.lado, nvClase(o.rango, o.casco)) / S.nave.escala, [, tam] = nvMotorRango(o.casco, o.rango);
    c.save(); c.translate(o.cx, o.cy); c.scale(s, s * E.K); c.translate(-S.nave.x, -S.nave.y);
    nvDibujaEstela(c, S, nvHull(o.casco, o.rango), NOVA_PIEZAS.radioTobera[tam]);
    c.restore();
  }
  // La última nave pintada en ese lienzo (para saber dónde tocar un anclaje), o null
  const de = cv => pos.get(cv) || null;
  // Suelta las pilas de las pantallas al salir (solo fuera de una misión: ahí las pilas son las de la partida)
  function suelta() { if (typeof NVP === 'undefined' || !NVP.S) NV.PilasNova.vacia(); }
  return { nave, exhibe, miniatura, estela, de, suelta };
})();

;
// Fans of Nova · Cómo se ven los cosméticos de la galaxia de la comunidad en la vista 2D: la pintura sobre el casco (guardada en la caché,
// una vez por casco, clase y facción), la estela que suelta el motor y el emblema de la facción en el casco. El cosmético es un dato
// ('facción-pieza', reglas en dominio/cosmeticos.js): esta capa solo lo pinta. Sin Math.random: la variedad sale de un número fijo por
// partícula, para no tocar el azar de la partida. Diseño: docs/nova/cosmeticos-galaxia.md.
'use strict';
const nvRuido = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };   // 0..1, siempre el mismo para cada i

// Lo que lleva tu nave en esta misión: lo puesto en la campaña (nunca el bot ni el simulador, ni los enemigos)
function nvAspectoInicio(S) {
  const f = NVP.camp && !NVP.auto && NVP.camp.frente;
  S.lleva = f ? NV.Cosmeticos.lleva(f, NV_FRENTE.cosmeticos) : {};
  S.estelaP = [];
}
const nvFacDe = c => c ? NV.Cosmeticos.parte(c).fac : null;

// ---------- pintura: el dibujo de la facción sobre el casco (el color de base no cambia) ----------
const NV_PINTURAS = {
  animales: (c, col) => { c.fillStyle = NV_TINTA; for (let y = -130; y < 130; y += 34) for (const l of [-1, 1]) { c.beginPath(); c.moveTo(l * 140, y); c.quadraticCurveTo(l * 70, y + 10, l * 20, y + 24); c.quadraticCurveTo(l * 70, y + 22, l * 140, y + 16); c.fill(); } c.fillStyle = col; c.globalAlpha *= 0.35; c.fillRect(-140, -140, 280, 280); },
  nomuertos: (c, col) => { c.strokeStyle = col; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 12; for (let k = 0; k < 6; k++) { c.lineWidth = 5 - k % 3; c.beginPath(); let x = -90 + 36 * k, y = -110 + 30 * (k % 3); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (nvRuido(k * 7 + j) - 0.5) * 50; y += 32; c.lineTo(x, y); } c.stroke(); } },
  streamers: (c, col) => { c.fillStyle = col; c.fillRect(-18, -140, 36, 280); c.fillStyle = '#fff'; c.fillRect(-6, -140, 12, 280); c.beginPath(); c.arc(0, -52, 13, 0, 6.283); c.fillStyle = '#ff2d2d'; c.fill(); c.lineWidth = 4; c.strokeStyle = NV_TINTA; c.stroke(); },
  heroes: (c, col) => { c.beginPath(); c.moveTo(-26, -10); c.lineTo(26, -10); c.lineTo(46, 140); c.lineTo(-46, 140); c.closePath(); c.fillStyle = '#d33a4a'; c.fill(); nvIcPoli(c, nvIcEstrella(0, -66, 24, 10, 5), col); },
  ciber: (c, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; for (let k = 0; k < 8; k++) { const x = -110 + 30 * k, y = -100 + 25 * (k % 4), dx = (k % 2 ? 1 : -1) * 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 50); c.lineTo(x + dx, y + 80); c.lineTo(x + dx, y + 130); c.stroke(); c.beginPath(); c.arc(x, y, 6, 0, 6.283); c.arc(x + dx, y + 130, 6, 0, 6.283); c.fill(); } },
  memes: (c, col) => { const tonos = [col, '#ff4fd8', '#22e3ff', '#fff']; for (let k = 0; k < 70; k++) { c.fillStyle = tonos[k % 4]; const t = 8 + 10 * nvRuido(k + 3); c.fillRect(-130 + 260 * nvRuido(k), -130 + 260 * nvRuido(k + 100), t * 2.2, t); } },
  gamer: c => { const tonos = ['#ff3b3b', '#4ade80', '#3b82ff']; c.save(); c.rotate(-0.5); for (let k = -6; k < 6; k++) { c.fillStyle = tonos[(k + 6) % 3]; c.fillRect(-200, k * 30, 400, 14); } c.restore(); },
  olvidados: (c, col) => { for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(-100 + 200 * nvRuido(k + 40), -110 + 220 * nvRuido(k + 60), 10 + 16 * nvRuido(k), 0, 6.283); c.fillStyle = '#8a4b22'; c.fill(); } for (const [x, y] of [[-44, -30], [30, 30], [-20, 70]]) { c.fillStyle = col; c.fillRect(x, y, 34, 26); c.lineWidth = 3; c.strokeStyle = NV_TINTA; c.setLineDash([5, 4]); c.strokeRect(x + 4, y + 4, 26, 18); c.setLineDash([]); } },
  pop: (c, col) => { for (let y = -130; y < 140; y += 30) for (let x = -130 + (y / 30 % 2 ? 15 : 0); x < 140; x += 30) { c.beginPath(); c.arc(x, y, 8, 0, 6.283); c.fillStyle = col; c.fill(); } c.fillStyle = '#fff'; for (const [x, y] of [[-40, -60], [36, 10], [-10, 80]]) c.fill(new Path2D(nvRutaEstrella(x, y, 14, 4))); }
};
function nvRutaEstrella(x, y, R, n) { return nvIcEstrella(x, y, R, R * 0.3, n).map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + 'Z'; }
// Las alas o el casco con la pintura encima, en un lienzo de la caché (una vez por casco, clase, capa y facción)
function nvCapaPintada(casco, k, capa, fac) {
  const id = casco + '-' + k + '-' + capa + '-p-' + fac; if (NV_CACHE.sombra[id]) return NV_CACHE.sombra[id];
  if (!NVA.listo || !NV_PINTURAS[fac] || !nvArteCuerpoListo(casco, k)) return null;   // sin arte de esa clase aún: no se guarda
  const s = document.createElement('canvas'); s.width = s.height = NV_SOMBRA_L; const c = s.getContext('2d');
  c.translate(NV_SOMBRA_L / 2, NV_SOMBRA_L / 2); nvCuerpo(c, casco, k, capa);
  nvPinturaSobre(c, fac, k, capa);
  return (NV_CACHE.sombra[id] = s);
}
// La pintura de la facción encima de lo ya dibujado (solo donde hay pieza); la usan la vista 2D y las pilas del modo 3D
function nvPinturaSobre(c, fac, k, capa) {
  c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.6;
  const e = (capa === 'alas' ? 1.6 : 1) * (1 + 0.2 * k); c.scale(e, e);   // el dibujo está pensado para un casco de ±140: las alas y las clases grandes, más
  NV_PINTURAS[fac](c, NV_FAC_COLOR[fac]);
  c.restore();
}
// En nvDibujaNave, en lugar de las alas o el casco de siempre: con la pintura que lleves o, si no llevas, tal cual
function nvPintaCapa(c, S, k, capa) {
  const fac = S.lleva && nvFacDe(S.lleva.pintura), im = fac && nvCapaPintada(S.casco, k, capa, fac);
  if (im) c.drawImage(im, -NV_SOMBRA_L / 2, -NV_SOMBRA_L / 2); else nvCuerpo(c, S.casco, k, capa);
}

// ---------- emblema: el icono de la facción en el casco, donde no lo tapa ninguna ranura ----------
const NV_EMBLEMA_SITIO = {};
function nvSitioEmblema(H, clave) {
  if (NV_EMBLEMA_SITIO[clave]) return NV_EMBLEMA_SITIO[clave];
  let mejor = { y: 0, r: 0 };
  for (let y = -70; y <= 70; y += 4) {   // a lo largo del eje de la nave, el punto más lejos de todas las ranuras
    const d = Math.min(...H.ranuras.map(r => Math.hypot(r.x, r.y - y)));
    if (d > mejor.r) mejor = { y, r: d };
  }
  return (NV_EMBLEMA_SITIO[clave] = { y: mejor.y, r: Math.max(10, Math.min(18, mejor.r - 12)) });
}
function nvPintaEmblema(c, S, H, k) {
  const fac = S.lleva && nvFacDe(S.lleva.emblema);
  if (fac && NV_ICONOS.faccion[fac]) nvEmblemaSobre(c, fac, S.casco, H, k);
}
function nvEmblemaSobre(c, fac, casco, H, k) {
  const p = nvSitioEmblema(H, casco + k);
  c.save(); c.translate(-p.r, p.y - p.r); c.scale(p.r / 32, p.r / 32); NV_ICONOS.faccion[fac](c, NV_FAC_COLOR[fac]); c.restore();
}

// ---------- modo 3D (flag nova-3d): la pintura y el emblema entran en el color de las alas y del casco ANTES de sacar su relieve (pilas-nova.js) ----------
// Lo que llevas, listo para las pilas: { pintura, emblema (facciones), clave } o null si no llevas nada que se dibuje. La clave va en la de la pila (cambiar de pintura = otra pila).
function nvAspecto3d(lleva) {
  const p = lleva && nvFacDe(lleva.pintura), e = lleva && nvFacDe(lleva.emblema), pintura = p && NV_PINTURAS[p] ? p : null, emblema = e && NV_ICONOS.faccion[e] ? e : null;
  return pintura || emblema ? { pintura, emblema, clave: (pintura || '-') + '+' + (emblema || '-') } : null;
}
// La pieza `id` (alas o casco, puesta en (ax, ay) de la nave) con tu aspecto, a la resolución de su PNG (2 px por unidad de nave), o null si ahí no cambia nada (el motor, o sin cosméticos que la toquen).
// Solo la pieza, sin las alas ensanchadas ni las góndolas de las clases sin arte (en 3D se usa la pieza base): la pintura cae igual que en nvCapaPintada.
function nvPiezaAspecto(id, ax, ay, capa, k, casco, H, asp) {
  const m = NVA.meta[id], pintura = capa === 'motor' ? null : asp.pintura, emblema = capa === 'casco' ? asp.emblema : null;
  if (!m || !(pintura || emblema)) return null;
  const cv = document.createElement('canvas'); cv.width = m.ancho; cv.height = m.alto;
  const c = cv.getContext('2d'); c.scale(2, 2); c.translate(m.pivote[0] / 2 - ax, m.pivote[1] / 2 - ay);
  nvPieza(c, id, ax, ay);
  if (pintura) nvPinturaSobre(c, pintura, k, capa);
  if (emblema) { c.save(); c.globalCompositeOperation = 'source-atop'; nvEmblemaSobre(c, emblema, casco, H, k); c.restore(); }
  return cv;
}

// ---------- estela: lo que suelta el motor, encima de la llama de siempre ----------
const NV_ESTELA_VIDA = 0.9;
const NV_ESTELAS = {
  animales: (c, col, i) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, 3, 5, 4, 0, 0, 6.283); c.fill(); for (const x of [-5, 0, 5]) { c.beginPath(); c.arc(x, -4 - (x ? 0 : 2), 2.2, 0, 6.283); c.fill(); } },
  nomuertos: (c, col) => { c.fillStyle = 'rgba(220,255,240,.85)'; c.beginPath(); c.arc(0, -2, 6, Math.PI, 0); c.lineTo(6, 6); c.lineTo(3, 4); c.lineTo(0, 6); c.lineTo(-3, 4); c.lineTo(-6, 6); c.closePath(); c.fill(); c.fillStyle = NV_TINTA; c.fillRect(-3, -3, 2, 2); c.fillRect(1, -3, 2, 2); },
  streamers: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -1, -5, -8, 0, -3); c.bezierCurveTo(5, -8, 9, -1, 0, 5); c.fill(); },
  heroes: (c, col) => { c.fillStyle = col; c.beginPath(); nvIcEstrella(0, 0, 7, 2, 4).forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0], p[1])); c.fill(); },
  ciber: (c, col, i) => { if (i % 3 === 0) return; c.fillStyle = col; c.fillRect(-1.5, -7, 3, 14); },
  memes: (c, col, i) => { c.fillStyle = [col, '#ff4fd8', '#22e3ff', '#fff'][i % 4]; c.fillRect(-3.5, -3.5, 7, 7); },
  gamer: (c, col, i, S) => { c.fillStyle = 'hsl(' + Math.round((S.t * 240 + i * 20) % 360) + ',95%,60%)'; c.beginPath(); c.arc(0, 0, 4.5, 0, 6.283); c.fill(); },
  olvidados: (c, col, i) => { if (i % 3) { c.fillStyle = 'rgba(180,160,130,.7)'; c.beginPath(); c.arc(0, 0, 4, 0, 6.283); c.fill(); return; } c.beginPath(); for (let j = 0; j < 6; j++) c[j ? 'lineTo' : 'moveTo'](Math.cos(j * 1.047) * 5, Math.sin(j * 1.047) * 5); c.closePath(); c.fillStyle = '#9aa0b0'; c.fill(); c.fillStyle = NV_TINTA; c.beginPath(); c.arc(0, 0, 1.8, 0, 6.283); c.fill(); },
  pop: (c, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(-2, 4, 3.5, 2.6, -0.4, 0, 6.283); c.fill(); c.fillRect(0.5, -7, 1.8, 11); c.fillRect(0.5, -7, 5, 2); }
};
// Suelta partículas detrás del motor (más cuanto más rápido vas) y pinta las vivas; las viejas se van apagando
function nvDibujaEstela(c, S, H, r) {
  const fac = S.lleva && nvFacDe(S.lleva.estela), n = S.nave, P = S.estelaP;
  if (!fac || !P) return;
  const v = Math.hypot(n.vx, n.vy), cada = v > 40 ? 0.07 : 0.2;
  if (S.estado === 'juego' && S.t - (S.estelaT || 0) >= cada) {
    S.estelaT = S.t; S.estelaN = (S.estelaN || 0) + 1;
    const y = (H.motor.y + r * 3) * n.escala, lado = (nvRuido(S.estelaN) - 0.5) * r * 2 * n.escala;
    P.push({ x: n.x - Math.sin(n.ang) * y + Math.cos(n.ang) * lado, y: n.y + Math.cos(n.ang) * y + Math.sin(n.ang) * lado, t0: S.t, i: S.estelaN, giro: (nvRuido(S.estelaN + 9) - 0.5) * 1.2 });
  }
  while (P.length && S.t - P[0].t0 > NV_ESTELA_VIDA) P.shift();
  const dibuja = NV_ESTELAS[fac], col = NV_FAC_COLOR[fac], tam = 4 * n.escala;
  c.save();
  for (const p of P) {
    const k = (S.t - p.t0) / NV_ESTELA_VIDA;
    c.globalAlpha = 1 - k; c.save(); c.translate(p.x, p.y); c.rotate(n.ang + p.giro); c.scale(tam * (1 + 0.4 * k), tam * (1 + 0.4 * k)); dibuja(c, col, p.i, S); c.restore();
  }
  c.restore();
}

;
// Fans of Nova · Facciones: su nave, su arma insignia, su arma secreta (campaña) y su arma especial (rango). Datos en datos-facciones.js.
// Aquí: las armas se añaden a NOVA_VARIANTES (así salen solas en cartas, estación y Arsenal), el desbloqueo se guarda en la campaña y los rasgos propios
// (rabia, hype, cadena…) se aplican con ganchos mínimos en armas.js. No toca estados ni combos: eso es de las cargas (armas.js / datos-armas.js).
'use strict';
const NV_FAC_STATS = {   // vida y velocidad de las naves nuevas (las tres de siempre mantienen las suyas en partida.js)
  nomuertos: { hp: 300, vel: 170 }, streamers: { hp: 290, vel: 230 }, heroes: { hp: 290, vel: 190 },
  memes: { hp: 210, vel: 215 }, gamer: { hp: 320, vel: 165 }, pop: { hp: 235, vel: 195 }
};
const NV_FAC_TIPO = { insignia: 'Insignia', secreta: 'Secreta', especial: 'Especial' };

// ---------- las armas, como variantes ----------
(function () {
  for (const f in NOVA_FACCIONES) for (const t of ['insignia', 'secreta', 'especial']) {
    const a = NOVA_FACCIONES[f][t]; if (!a) continue;
    const v = Object.assign({ cad: 1, alc: 1, perf: 0, n: 0 }, a, { rareza: t === 'especial' ? 'rara' : 'legendaria', faccion: f, tipoArma: t, rasgos: a.rasgos || (a.rasgo ? [a.rasgo] : []) });
    NOVA_VARIANTES.push(v); NV_VAR_ID[v.id] = v;
  }
})();
function nvFacRasgo(w, tipo) { const r = nvVar(w).rasgos; for (const x of r) if (x.tipo === tipo) return x; return null; }

// ---------- desbloqueo (se guarda en la campaña y sobrevive a las campañas nuevas) ----------
function nvFacProg(f) { const c = nvCamp(); if (!c.fac) c.fac = {}; return c.fac[f] || (c.fac[f] = { rangoMax: 0, campana: false }); }
function nvFacArmaLibre(v) {
  if (v.tipoArma === 'insignia') return false;   // la insignia solo la lleva su nave
  if (!NVP.camp) return typeof NV_FAC_TODAS !== 'undefined' && NV_FAC_TODAS;   // sin campaña (simulador) solo si se pide
  const p = nvFacProg(v.faccion);
  return v.tipoArma === 'secreta' ? !!p.campana : p.rangoMax >= v.rango;
}
function nvFacBloqueo(v) {   // por qué sigue bloqueada
  const F = NOVA_CASCOS.facciones[v.faccion].nombre;
  return tr(v.tipoArma === 'secreta' ? 'Se desbloquea al pasarte la campaña con ' + F : 'Se desbloquea al llegar al rango ' + v.rango + ' con ' + F);
}
// Al cerrar una misión: apunta el rango máximo y, si liberas el núcleo de Microblizz, la campaña pasada. Devuelve los nombres de las armas recién desbloqueadas.
function nvFacCierra(S, c) {
  if (!c.faccion) return [];
  const p = nvFacProg(c.faccion), antes = NOVA_VARIANTES.filter(v => v.faccion === c.faccion && nvFacArmaLibre(v));
  p.rangoMax = Math.max(p.rangoMax, S.nave.rango);
  const nueva = S.estado === 'victoria' && S.tipoSector === 'nucleo' && !p.campana;
  if (nueva) p.campana = true;
  const out = NOVA_VARIANTES.filter(v => v.faccion === c.faccion && nvFacArmaLibre(v) && !antes.includes(v)).map(v => v.nombre);
  if (nueva) out.push('Nave jefe: ' + NOVA_FACCIONES[c.faccion].nave.nombre);   // su última evolución (clases.js, nvJefeLibre)
  return out;
}

// ---------- las naves: las tres hechas y las seis nuevas (casco prestado y teñido hasta que llegue su arte) ----------
(function () {
  const sel = typeof NV_CASCOS !== 'undefined' ? NV_CASCOS : null;
  for (const f in NOVA_FACCIONES) {
    const N = NOVA_FACCIONES[f].nave, I = NOVA_FACCIONES[f].insignia;
    let id = N.casco;
    if (!id) {
      id = f; const B = NOVA_PIEZAS.cascos[N.base], H = JSON.parse(JSON.stringify(B));
      H.nombre = N.nombre; H.faccion = f; H.prestado = { base: N.base, matiz: N.matiz || 0 };
      NOVA_PIEZAS.cascos[id] = H;
      if (sel) sel[id] = Object.assign({ hp: 230, vel: 190 }, NV_FAC_STATS[f]);
    }
    if (N.anclajes) NOVA_PIEZAS.cascos[id].anclajes = N.anclajes;   // ranuras recolocadas por etapa (clases.js, nvHull)
    if (sel && sel[id]) sel[id].arma = [I.portador, I.carga, I.id];   // la nave sale con su arma insignia montada
  }
})();
// Arte prestado: copia las piezas del casco base con otro nombre y las tiñe. Si la facción ya tiene arte propio (ids «<facción>-casco»), no hace nada.
// Sin id registra las medidas de todas (y tiñe las bases que ya estén cargadas); con id tiñe solo la copia de esa pieza base, al llegar su imagen (arte.js).
function nvFacArtePrestado(id) {
  for (const f in NOVA_PIEZAS.cascos) {
    const P = NOVA_PIEZAS.cascos[f].prestado, propio = NVA.meta[f + '-casco'];
    if (!P || (propio && !propio.deId)) continue;
    for (const k of Object.keys(NVA.meta)) {
      if (k.indexOf(P.base + '-') !== 0 || NVA.meta[k].deId || (id && k !== id)) continue;
      const a = f + k.slice(P.base.length);
      if (!NVA.meta[a]) NVA.meta[a] = Object.assign({}, NVA.meta[k], { id: a, nave: f, deId: k });   // deId: la pieza base de la que sale (arte.js)
      nvFacTine(a, k, P);
    }
  }
}
// La copia `a` de la pieza base `k` con el matiz de la facción (si la base ya cargó y hay lienzo).
function nvFacTine(a, k, P) {
  const im = NVA.img && NVA.img[k]; if (NVA.img[a] || !im || !im.naturalWidth || typeof document === 'undefined') return;
  const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
  const c = cv.getContext('2d'); if ('filter' in c) c.filter = 'hue-rotate(' + P.matiz + 'deg)';
  c.drawImage(im, 0, 0);
  const out = new Image(); out.src = cv.toDataURL(); NVA.img[a] = out;
}
if (typeof NVA !== 'undefined' && NVA.meta && NVA.meta['caza-casco']) nvFacArtePrestado();   // simulador: solo las medidas, sin imágenes

// ---------- rasgos (ganchos en armas.js) ----------
// Antes de disparar: el Cañón RNG cambia de carga al azar entre las que admite su portador.
function nvRasgoPre(S, w) {
  if (!nvFacRasgo(w, 'rng')) return;
  const cs = nvCargasDe(w.portador); w.carga = cs[Math.floor(Math.random() * cs.length)];
}
// Multiplicador de daño del disparo (obj = el enemigo al que apunta).
// Cuánto multiplica cada rasgo de arma de facción el daño de un disparo (1 = nada). Algunos tiran el azar o cuentan disparos.
const NV_RASGO_MULT = {
  rabia: (S, w, obj, r) => { let k = 0; for (const e of S.enem) if (!e.muerto && !e.d.pasivo && Math.hypot(e.x - w.x, e.y - w.y) < r.radio) k++; return 1 + Math.min(r.tope, r.paso * k); },
  critico: (S, w, obj, r) => (Math.random() < r.prob ? r.mult : 1),
  rng: (S, w, obj, r) => (Math.random() < r.prob ? r.mult : 1),
  azar: (S, w, obj, r) => r.min + Math.random() * (r.max - r.min),
  precision: (S, w, obj, r) => { w.cnt = (w.cnt || 0) + 1; return w.cnt % r.cada === 0 ? r.mult : 1; },
  lejano: (S, w, obj, r) => { const alc = NOVA_ARMAS.portadores[w.portador].alcance * nvFactor(S.nave.rango) * NV_RANGO_TAM[w.tam] * nvVar(w).alc; return 1 + r.mult * Math.min(1, Math.hypot(obj.x - w.x, obj.y - w.y) / alc); },
  nostalgia: (S, w, obj, r) => 1 + r.porRango * S.nave.rango,
  jefe: (S, w, obj, r) => (obj.d.jefe ? r.mult : 1),
  secuela: (S, w, obj, r) => (w.sec ? r.mult : 1),
};
function nvRasgoMult(S, w, obj) {
  let m = 1;
  for (const r of nvVar(w).rasgos) { const f = NV_RASGO_MULT[r.tipo]; if (f) m *= f(S, w, obj, r); }
  return m;
}
// Cadencia: el Cañón de Hype acelera con cada baja seguida y se enfría si te hieren.
function nvRasgoCad(S, w) {
  const r = nvFacRasgo(w, 'hype'); if (!r) return 1;
  const m = S.stats.muertos;
  if (w.hm === undefined) { w.hm = m; w.hr = S.stats.recibido; w.hy = 0; }
  if (m > w.hm) w.hy = Math.min(r.tope / r.paso, w.hy + m - w.hm);
  w.hm = m;
  if (S.stats.recibido > w.hr) w.hy = 0;
  w.hr = S.stats.recibido;
  return 1 + r.paso * w.hy;
}
// Tras cada impacto: robo de vida, salto a otros enemigos, hackeo de escudo y explosión grande.
// Lo que hace cada rasgo de arma de facción al impactar
const NV_RASGO_IMPACTO = {
  robo: (S, w, dano, e, x, y, r) => { const n = S.nave; n.hp = Math.min(n.hpMax, n.hp + dano * r.parte); },
  hackeo: (S, w, dano, e, x, y, r) => { if (e.esc > 0 && !e.hack) { e.hack = true; e.esc *= 1 - r.parte; } },
  area: (S, w, dano, e, x, y, r) => nvExplosion(S, x, y, r.radio, dano * r.mult, w, e, true),
  cadena: (S, w, dano, e, x, y, r) => nvRasgoCadena(S, w, dano, e, r),
};
function nvRasgoImpacto(S, w, dano, e, x, y) {
  for (const r of nvVar(w).rasgos) { const f = NV_RASGO_IMPACTO[r.tipo]; if (f) f(S, w, dano, e, x, y, r); }
}
// Cadena: el golpe salta al enemigo visible más cercano al último, hasta `saltos` veces
function nvRasgoCadena(S, w, dano, e, r) {
  const ya = [e];
  for (let i = 0; i < r.saltos; i++) {
    const ult = ya[ya.length - 1];
    let t = null, mejor = r.radio * r.radio;
    for (const o of S.enem) { if (o.muerto || o.d.pasivo || ya.includes(o) || !nvDisparable(S, o.x, o.y, 0)) continue; const d2 = (o.x - ult.x) ** 2 + (o.y - ult.y) ** 2; if (d2 < mejor) { mejor = d2; t = o; } }
    if (!t) break;
    ya.push(t); nvGolpe(S, t, dano * r.mult, w, t.x, t.y, 1, true);
    S.fx.push({ t: 0.2, x: t.x, y: t.y, r: 14 * nvZ(S), color: NOVA_ARMAS.cargas[w.carga].color, tipo: 'flash' });
  }
}
// Después de disparar: la Secuela repite el disparo un momento más tarde.
function nvRasgoDespues(S, w, obj) {
  const r = nvFacRasgo(w, 'secuela'); if (!r || w.sec) return;
  (S.rdif || (S.rdif = [])).push({ t: r.espera, w, obj });
}
function nvRasgoPaso(S, dt) {
  if (!S.rdif || !S.rdif.length) return;
  for (let i = S.rdif.length - 1; i >= 0; i--) {
    const d = S.rdif[i]; d.t -= dt; if (d.t > 0) continue;
    S.rdif.splice(i, 1);
    if (d.obj.muerto || !S.nave.armas.includes(d.w)) continue;
    d.w.sec = true; try { nvDispara(S, d.w, NOVA_ARMAS.portadores[d.w.portador], d.obj); } finally { d.w.sec = false; }
  }
}

;
// Fans of Nova · Comandantes de campaña: con la facción elegida al empezar la campaña, el capitán tiene que ser su líder o una de sus unidades.
// Los líderes con pasiva propia (NV_CAPITANES, partida.js) la mantienen; el resto de líderes y las unidades dan el bonus de la faceta de su rol en la serie.
// Las unidades y sus roles salen de core/js/serie (FACTIONS, ROLES y CFG.cards).
'use strict';
const NV_ROL_FACETA = { tank: 'defensa', swarm: 'navegacion', buster: 'fuego', assassin: 'fuego', ranged: 'fuego', support: 'ingenieria', spell: 'tacticas', control: 'tacticas' };
// La facción de la campaña, si hay campaña con facción elegida.
function nvFaccionCampana() { return NVP.camp && NVP.camp.faccion ? NVP.camp.faccion : null; }
// Los comandantes que se pueden elegir: en campaña, líder + unidades de la facción; sin campaña, los capitanes del prototipo.
function nvComandantes() {
  const f = nvFaccionCampana();
  if (!f || typeof FACTIONS === 'undefined' || !FACTIONS[f]) return NV_CAPITANES.slice();
  return [FACTIONS[f].leader].concat(FACTIONS[f].units).filter(Boolean);
}
// La faceta que da un comandante sin pasiva propia (null si la tiene o no se sabe su rol).
function nvCapFaceta(id) {
  if (NV_CAPITANES.includes(id) || typeof ROLES === 'undefined') return null;
  return NV_ROL_FACETA[ROLES[id]] || null;
}
function nvCapNombre(id) {
  const K = NOVA_TRIPULACION.capitanes.find(c => c.id === id);
  return K ? K.nombre : (typeof CFG !== 'undefined' && CFG.cards[id] ? CFG.cards[id].name : id);
}

// ---------- preparar la misión en campaña (decisión de Arkioner del 02-11-2026) ----------
// Con facción elegida, la nave y el comandante ya vienen puestos: la nave de la facción y su líder. Solo se elige el oficial de primera
// entre las unidades de la facción, y cada una da el bonus de la faceta de su rol. Sin facción (o sin datos de la serie), null.
const nvCascoFaccion = f => (NOVA_FACCIONES[f] && NOVA_FACCIONES[f].nave && NOVA_FACCIONES[f].nave.casco) || f;
function nvPreparacion() {
  const f = nvFaccionCampana();
  if (!f || typeof FACTIONS === 'undefined' || !FACTIONS[f] || !NOVA_PIEZAS.cascos[nvCascoFaccion(f)]) return null;
  const oficiales = FACTIONS[f].units.map(u => ({ id: u, faceta: nvCapFaceta(u) })).filter(o => o.faceta);
  return { faccion: f, casco: nvCascoFaccion(f), cap: FACTIONS[f].leader, oficiales };
}

;
// Fans of Nova · Pasivas de los líderes que no estaban en partida.js: CyberMarine (escudos), MemeLord (RNG), Vikingo (armas grandes) y La Directora (auras).
// Cifras y textos en datos-tripulacion.js. Ganchos: nvLiderInicio (al empezar), nvLiderPaso (cada paso), nvLiderDano (daño de un arma) y nvLiderCartas (al abrir cartas).
'use strict';
const NV_LIDERES = ['cybermarine', 'memelord', 'vikingo', 'directora'];
const NV_RAR_RANGO = { comun: 0, rara: 1, epica: 2, legendaria: 3 };
function nvAura(S, id) { return !!(S.auras && S.auras.includes(id)); }
function nvAuraNueva(S) {   // La Directora: un aura que aún no tenga, al azar
  const libres = NOVA_TRIPULACION.aurasDirectora.filter(a => !S.auras.includes(a.id)); if (!libres.length) return;
  const a = libres[Math.floor(Math.random() * libres.length)]; S.auras.push(a.id);
  if (a.id === 'secuela') { S.mejoras.cadencia = (S.mejoras.cadencia || 1) * 1.15; S.nave.hpMax = Math.round(S.nave.hpMax * 0.85); S.nave.hp = Math.min(S.nave.hp, S.nave.hpMax); }
  if (a.id === 'cameo') { S.rerollExtra = (S.rerollExtra || 0) + 1; S.chatExtra = (S.chatExtra || 0) - 0.1; }
  S.aviso = { t: 3.5, txt: tr('Aura') + ': ' + tr(a.nombre) + '!' };
}
function nvLiderInicio(S) {
  if (S.cap === 'directora') { S.auras = []; S.dirClase = nvClase(S.nave.rango); nvAuraNueva(S); }
}
// Escudo: CyberMarine lo lleva +50 % y lo regenera también en combate (a un tercio); Taquillazo lo deja −15 %. Blindaje: CyberMarine −30 %.
function nvLiderPaso(S, dt) {
  const n = S.nave;
  if (S.cap === 'directora' && nvClase(n.rango) > S.dirClase) { S.dirClase = nvClase(n.rango); nvAuraNueva(S); }   // un aura más cada vez que la nave evoluciona
  const fe = (S.cap === 'cybermarine' ? 1.5 : 1) * (nvAura(S, 'taquillazo') ? 0.85 : 1);
  if (n.esc && fe !== 1 && !n.esc.lider) { n.esc.lider = true; n.esc.cap = Math.round(n.esc.cap * fe); n.esc.hp = Math.min(n.esc.cap, n.esc.hp * fe); }
  if (S.cap === 'cybermarine') {
    if (n.esc && n.esc.sin > 0) n.esc.hp = Math.min(n.esc.cap, n.esc.hp + n.esc.reg * dt / 3);
    if (S.mejoras.blindaje === 0.25) S.mejoras.blindaje = 0.175;
  }
}
function nvLiderDano(S, w) {
  let d = 1;
  if (S.cap === 'vikingo') d *= w.tam === 'L' ? 1.25 : w.tam === 'S' ? 0.7 : 1;
  if (nvAura(S, 'taquillazo') && w.carga === 'explosiva') d *= 1.2;
  if (nvAura(S, 'crossover') && w.fusion) d *= w.fusion.tipo === 'mixta' ? 1.2 : 0.8;
  return d;
}
// MemeLord: cada carta tiene un 25 % de salir de rareza superior y un 10 % de ser un meme caducado.
function nvLiderCartas(S) {
  if (S.cap !== 'memelord' || !S.cartas) return;
  let pool = null;
  S.cartas = S.cartas.map(c => {
    const r = Math.random();
    if (r < 0.1) return { tipo: 'basura', cat: c.cat, rol: c.rol, titulo: tr('Meme caducado'), detalle: tr('No hace nada. Bueno, da 15 de chatarra para la estación.'), aplicar: () => { S.cartera += 15; } };
    if (r < 0.35 && c.rareza && c.tipo === 'arma') {
      pool = pool || nvCandidatas(S);
      const mej = pool.filter(x => x.tipo === 'arma' && NV_RAR_RANGO[x.rareza] === NV_RAR_RANGO[c.rareza] + 1);
      const x = nvElige(mej); if (x) { x.rol = c.rol; return x; }
    }
    return c;
  });
}

;
// Fans of Nova · Enemigos de cada facción: en un sector de la campaña, los rastreros, fusileros, sepultureros y capitanes son de la facción que lo controla.
// Arte: «<facción>-<tipo>» en arte/enemigos/enemigos.json (como los de No-Muertos). Mientras no llega, se dibuja la nave de esa facción
// (rastrero = caza, fusilero = corbeta, sepulturero = fragata, capitán = crucero pesado) girada con la proa a la derecha.
// Armas: llevan los portadores y cargas de las tres armas de su facción (si un portador no lo usa el enemigo, como los drones, se queda el suyo).
// El nido de la facción solo cambia de arte; el jefe es la nave de su líder (misma IA que el Rey de los huesos, su arte y su nombre). Fuera de la campaña (y en No-Muertos o el núcleo de Microblizz) nada cambia.
'use strict';
const NV_ENEM_FAC_ETAPA = { rastrero: 0, fusilero: 1, sepulturero: 2, capitan: 3 };
function nvFacSector(S) { const f = S.duenoSector; return f && f !== 'nomuertos' && NOVA_FACCIONES[f] ? f : null; }
// Gancho de nvEnemigo (enemigos.js): marca la facción, el sprite y le cambia las armas.
function nvEnemigoFaccion(S, e) {
  const f = nvFacSector(S); if (!f) return;
  if (e.tipo === 'nido') { e.fac = f; e.spr = f + '-nido'; return; }   // el nido solo cambia de arte (sin arte propio se queda el de No-Muertos)
  if (e.tipo === 'jefe') {   // el jefe es la nave del líder de la facción: misma IA, su arte (sin arte propio se queda el Rey) y su nombre
    e.fac = f; e.spr = f + '-jefe';
    const L = typeof FACTIONS !== 'undefined' && FACTIONS[f] && FACTIONS[f].leader;
    if (L) e.d = Object.assign({}, e.d, { nombre: 'Nave de ' + nvCapNombre(L) });
    return;
  }
  if (!(e.tipo in NV_ENEM_FAC_ETAPA)) return;
  e.fac = f; e.spr = f + '-' + e.tipo;
  const F = NOVA_FACCIONES[f], ops = ['insignia', 'secreta', 'especial'].map(t => F[t]).filter(a => a && NV_ARMA_E[a.portador]);
  if (!ops.length || !e.armas) return;
  for (const w of e.armas) {
    if (Math.random() < 0.3) continue;   // alguna se queda como estaba: variedad
    const a = ops[Math.floor(Math.random() * ops.length)], cs = NV_ARMA_E[a.portador].cargas;
    w.portador = a.portador; w.carga = cs.includes(a.carga) ? a.carga : cs[Math.floor(Math.random() * cs.length)];
  }
}
// Sprite provisional: la nave de la facción en la etapa del tipo, en un cuadrado de 256 con la proa a la derecha.
function nvFacSpriteEnemigo(id) {
  if (NVE.meta[id] || typeof document === 'undefined' || !NVA.listo) return;
  const i = id.indexOf('-'), f = id.slice(0, i), tipo = id.slice(i + 1), casco = NOVA_FACCIONES[f].nave.casco || f, k = NV_ENEM_FAC_ETAPA[tipo];
  if (k === undefined) return;
  const ma = NVA.meta[casco + '-alas' + (k ? '-c' + (k + 1) : '')], mc = NVA.meta[casco + '-casco' + (k ? '-c' + (k + 1) : '')];
  if (!ma || !mc || !nvArteCuerpoListo(casco, k)) return;   // sin arte de esa clase aún (arte.js): se pide y el siguiente fotograma reintenta
  const H = nvHull(casco, nvRangoClase(k)), ancho = Math.max(ma.ancho, mc.ancho) / 2;
  const arriba = mc.pivote[1] / 2, abajo = Math.max(mc.alto - mc.pivote[1], H.alas.y * 2 + ma.alto - ma.pivote[1]) / 2;
  const L = 256, esc = L * 0.94 / Math.max(ancho, arriba + abajo), cv = document.createElement('canvas'); cv.width = cv.height = L;
  const c = cv.getContext('2d');
  c.translate(L / 2, L / 2); c.rotate(Math.PI / 2); c.scale(esc, esc); c.translate(0, (arriba - abajo) / 2);   // proa (y negativa) hacia la derecha, centrada
  nvCuerpo(c, casco, k, 'alas'); nvCuerpo(c, casco, k, 'casco');
  const im = new Image(); im.src = cv.toDataURL();
  NVE.img[id] = im; NVE.meta[id] = { id, ancho: L, alto: L, pivote: [L / 2, L / 2], proa: 'derecha', provisional: true };
}

;
// Fans of Nova · Destrucción: las naves revientan en trozos que salen girando, y el final de la partida espera unos segundos
// (cadena de explosiones de tu nave o del jefe) antes de enseñar la puntuación, para que se vea cómo acaba.
'use strict';
const NV_FIN_T = 2.4;   // segundos entre el golpe final y la pantalla de puntuación
// Empieza el final: la partida sigue corriendo (enemigos, balas, efectos) pero tú ya no mandas; luego pasa a `estado`.
function nvAcaba(S, estado, x, y, r) {
  if (S.estado !== 'juego') return;
  if (estado === 'victoria') nvGuion(S, 'victoria');
  S.estado = 'final'; S.fin = { t: NV_FIN_T, estado, x, y, r, boom: 0, grande: false };
  if (estado === 'derrota') S.nave.destruida = true;
  S.aviso = null;
}
// Un paso del final: explosiones pequeñas seguidas y, al rato, la gorda; al acabar el tiempo, la puntuación.
function nvPasoFinal(S, dt) {
  const F = S.fin, z = nvZ(S), x = F.estado === 'derrota' ? S.nave.x : F.x, y = F.estado === 'derrota' ? S.nave.y : F.y, r = F.estado === 'derrota' ? S.nave.r : F.r;
  F.t -= dt; F.boom -= dt;
  const pasado = NV_FIN_T - F.t;
  if (pasado < 1.1 && F.boom <= 0) {   // explosiones sueltas por el casco
    F.boom = 0.09 + Math.random() * 0.08;
    const a = Math.random() * 6.283, q = Math.random() * r * 0.9;
    nvEstallido(S, x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.3 + Math.random() * 0.3), Math.random() < 0.5 ? '#ffd93d' : '#ff9a3c', 6);
  }
  if (pasado >= 1.1 && !F.grande) {   // la gorda: onda, destello, chispas y trozos de la nave
    F.grande = true;
    nvEstallido(S, x, y, r * 2.2, '#fff3c4', 40);
    S.fx.push({ t: 0.7, x, y, r: r * 4, color: '#ffd93d', tipo: 'onda' });
    if (F.estado === 'derrota') nvTrozosNave(S); else if (S.jefe) nvTrozos(S, S.jefe, 8);
  }
  if (F.t <= 0) { S.estado = F.estado; S.fin = null; }
  // la cámara sigue el punto del final
  S.cam.x += (x - S.cam.x) * Math.min(1, dt * 4); S.cam.y += (y - S.cam.y) * Math.min(1, dt * 4);
  void z;
}
function nvEstallido(S, x, y, r, color, n) {
  const z = nvZ(S);
  S.fx.push({ t: 0.22, x, y, r, color, tipo: 'flash' });
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (60 + Math.random() * 240) * Math.max(z, r / 30); S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.4 + Math.random() * 0.5, color: i % 3 ? color : '#ffffff', s: Math.max(3 * z, r * 0.12) }); }
}
// Trozos: pedazos del sprite (o chapas, si no hay arte) que salen despedidos girando y se apagan.
function nvTrozos(S, e, k) {
  if (!S.trozos) S.trozos = [];
  if (S.trozos.length > 60) return;
  const im = typeof NVE !== 'undefined' ? NVE.img[e.tipo] : null, ok = im && im.complete && im.naturalWidth, a0 = e.rumbo || e.ang || 0;
  for (let i = 0; i < k; i++) S.trozos.push(nvTrozo(e, i, k, a0, ok ? im : null));
}
// Un trozo: sale disparado en su dirección (repartidas en círculo, con algo de azar) con un cuarto del sprite, si lo hay
function nvTrozo(e, i, k, a0, im) {
  const a = a0 + (i / k) * 6.283 + Math.random() * 0.6, v = (40 + Math.random() * 120) * Math.max(1, e.r / 30), cx = i % 2, cy = (i >> 1) % 2;
  const iw = im ? im.naturalWidth : 0, ih = im ? im.naturalHeight : 0;
  return { x: e.x, y: e.y, vx: Math.cos(a) * v + (e.vx || 0) * 0.3, vy: Math.sin(a) * v + (e.vy || 0) * 0.3, ang: a0, va: (Math.random() - 0.5) * 6, t: 0.9 + Math.random() * 0.5, T: 1.4,
    img: im, sx: cx * iw / 2 || 0, sy: cy * ih / 2 || 0, sw: iw / 2, sh: ih / 2, tam: e.r * 2.6 / 2, color: e.d.color };
}
function nvTrozosNave(S) {   // tu nave: sus cuatro cuartos
  const n = S.nave, im = typeof nvNaveImagen === 'function' ? nvNaveImagen(S.casco, nvClase(n.rango)) : null, L = im ? im.width : 0, t = L * n.escala;
  if (!S.trozos) S.trozos = [];
  for (let i = 0; i < 6; i++) {
    const a = n.ang + i * 1.047 + Math.random() * 0.5, v = 60 + Math.random() * 140, cx = i % 2, cy = (i >> 1) % 2;
    S.trozos.push({ x: n.x, y: n.y, vx: Math.cos(a) * v * nvZ(S), vy: Math.sin(a) * v * nvZ(S), ang: n.ang, va: (Math.random() - 0.5) * 5, t: 1.6, T: 1.6,
      img: i < 4 ? im : null, sx: cx * L / 2, sy: cy * L / 2, sw: L / 2, sh: L / 2, tam: i < 4 ? t / 2 : n.r * 0.5, color: '#ff9a3c' });
  }
}
function nvPasoTrozos(S, dt) {
  const l = S.trozos; if (!l) return;
  for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; o.t -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - dt * 0.8; o.vy *= 1 - dt * 0.8; o.ang += o.va * dt; if (o.t <= 0) l.splice(i, 1); }
}
function nvDibujaTrozos(c, S) {
  const l = S.trozos; if (!l || !l.length) return;
  for (const o of l) {
    if (!nvVisible(S, o.x, o.y, o.tam * 2)) continue;
    c.save(); c.translate(o.x, o.y); c.rotate(o.ang); c.globalAlpha = Math.min(1, o.t / 0.4);
    if (o.img) c.drawImage(o.img, o.sx, o.sy, o.sw, o.sh, -o.tam / 2, -o.tam / 2, o.tam, o.tam);
    else { const q = o.tam; c.beginPath(); c.moveTo(-q, -q * 0.4); c.lineTo(q * 0.2, -q); c.lineTo(q, q * 0.3); c.lineTo(-q * 0.3, q * 0.8); c.closePath(); c.fillStyle = '#6b7090'; c.fill(); c.lineWidth = 2; c.strokeStyle = o.color; c.stroke(); }
    c.restore();
  }
  c.globalAlpha = 1;
}

;
// Fans of Nova · Interfaz de la partida: lienzo, entrada táctil y de teclado, HUD, cartas de rango y pantalla final.
'use strict';
const NVI = { cartasVistas: null, finVisto: null };

function nvAjustaLienzo() {
  const cv = document.getElementById('nv-canvas'), st = document.getElementById('stage');
  if (!cv || !st) return;
  const r = window.devicePixelRatio || 1, d = Math.max(Math.min(1, r), Math.min(2, r) * (NVP.calidad || 1)),   // la calidad adaptable nunca baja de 1 px por punto
        w = cv.clientWidth || st.clientWidth, h = cv.clientHeight || st.clientHeight;
  if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
}
function nvEntrada() {
  const cv = document.getElementById('nv-canvas'), e = NVP.entrada;
  cv.addEventListener('pointerdown', ev => { if (nvGuionToque(ev) || nvHabToque(ev) || nvCamToque(ev)) return; NVP.joy = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener('pointermove', ev => {
    const j = NVP.joy; if (!j || j.id !== ev.pointerId) return;
    const dx = ev.clientX - j.x, dy = ev.clientY - j.y, m = Math.hypot(dx, dy), k = Math.min(1, m / 60);
    e.x = m > 4 ? dx / m * k : 0; e.y = m > 4 ? dy / m * k : 0; j.px = ev.clientX; j.py = ev.clientY;
  });
  const fin = ev => { if (NVP.joy && NVP.joy.id === ev.pointerId) { NVP.joy = null; e.x = e.y = 0; } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  window.addEventListener('keydown', ev => { NVP.teclas[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key] = 1; });
  window.addEventListener('keyup', ev => { delete NVP.teclas[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key]; });
  window.addEventListener('resize', nvAjustaLienzo);
}

// ---------- HUD en el lienzo ----------
function nvBarra(c, x, y, w, h, f, col, fondo) {
  c.fillStyle = fondo || 'rgba(10,14,40,.75)'; c.fillRect(x, y, w, h);
  c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h);
  c.lineWidth = 2; c.strokeStyle = '#1a0f2e'; c.strokeRect(x, y, w, h);
}
function nvHud(c, S, W, H, vs) {
  const n = S.nave, u = W / 360, m = 12 * u, bw = W - 2 * m;
  c.textAlign = 'left'; c.font = '800 ' + 14 * u + 'px Baloo 2, sans-serif';
  nvBarra(c, m, m, bw, 14 * u, n.hp / n.hpMax, n.hp / n.hpMax > 0.3 ? '#5be36b' : '#ff5b5b');
  if (n.esc) nvBarra(c, m, m + 14 * u, bw * n.esc.hp / n.esc.cap, 4 * u, 1, '#6fc4ff', 'rgba(0,0,0,0)');
  const ant = n.rango > 1 ? nvUmbralS(S, n.rango - 1) : 0, sig = nvUmbralS(S, n.rango);
  nvBarra(c, m, m + 20 * u, bw, 9 * u, (S.chat - ant) / (sig - ant), '#ffd93d');
  c.fillStyle = '#fff'; c.lineWidth = 4; c.strokeStyle = '#1a0f2e';
  const txt = tr('RANGO') + ' ' + n.rango, t = Math.floor(S.t), tt = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  c.strokeText(txt, m, m + 46 * u); c.fillText(txt, m, m + 46 * u);
  c.textAlign = 'right'; c.strokeText(tt, W - m, m + 46 * u); c.fillText(tt, W - m, m + 46 * u);
  if (S.jefe && !S.jefe.muerto) { c.textAlign = 'center'; const j = S.jefe; nvBarra(c, W * 0.2, m + 56 * u, W * 0.6, 8 * u, j.hp / j.hpMax, '#ff4b9a'); c.strokeText(tr(j.d.nombre), W / 2, m + 80 * u); c.fillText(tr(j.d.nombre), W / 2, m + 80 * u); }
  nvPintaDescubre(c, S, W, H, u);   // combos-ui.js
  nvHabPintaBoton(c, S, W, H, u);   // habilidad.js
  nvCamPintaBoton(c, S, W, H, u);   // boton-camara.js: cambia de vista (flag nova-3d)
  nvGuionPinta(c, S, W, H, u);   // guion.js: la frase de la misión guiada
  if (S.aviso) { c.textAlign = 'center'; c.font = '800 ' + 26 * u + 'px Luckiest Guy, Baloo 2, sans-serif'; c.strokeText(S.aviso.txt, W / 2, H * 0.3); c.fillText(S.aviso.txt, W / 2, H * 0.3); }
  nvMinimapa(c, S, W, H, u);
  // armas montadas, abajo
  c.textAlign = 'left'; c.font = '700 ' + 11 * u + 'px Baloo 2, sans-serif';
  const act = n.armas.filter(w => w.portador !== 'defensa');
  act.forEach((w, i) => { const y = H - m - (act.length - 1 - i) * 15 * u; c.fillStyle = NOVA_ARMAS.cargas[w.carga].color; c.fillRect(m, y - 9 * u, 8 * u, 8 * u); c.fillStyle = '#fff'; c.lineWidth = 3; c.strokeText(nvNombreArma(w) + (w.nivel ? ' +' + w.nivel : '') + ' ' + w.tam, m + 12 * u, y); c.fillText(nvNombreArma(w) + (w.nivel ? ' +' + w.nivel : '') + ' ' + w.tam, m + 12 * u, y); });
  if (NVP.joy && NVP.joy.px !== undefined) { const j = NVP.joy, r = cvRect(); c.beginPath(); c.arc((j.x - r.left) * W / r.width, (j.y - r.top) * H / r.height, 40 * u, 0, 6.283); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc((j.px - r.left) * W / r.width, (j.py - r.top) * H / r.height, 16 * u, 0, 6.283); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
  nvPanelesDOM(S);
}
// Minimapa: el sector entero centrado en ti (no tiene bordes, da la vuelta) con estaciones (azul), nidos (rojo), capitanes (rosa), pecios y el Rey (dorado).
function nvMinimapa(c, S, W, H, u) {
  const R = 52 * u, n = S.nave, k = R / (nvLado(S) / 2), x0 = W - R - 10 * u, y0 = H - R - 10 * u, x = x0 - n.x * k, y = y0 - n.y * k;
  c.save(); c.beginPath(); c.arc(x0, y0, R, 0, 6.283); c.fillStyle = 'rgba(8,12,40,.7)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a0f2e'; c.stroke(); c.clip();
  const punto = (px, py, col, r) => { c.fillStyle = col; c.fillRect(x + px * k - r, y + py * k - r, 2 * r, 2 * r); };
  for (const p of S.pecios) punto(p.x, p.y, p.rara ? '#ffd93d' : '#6fe3ff', 1.2 * u);
  for (const st of S.estaciones) punto(st.x, st.y, '#7aa8ff', 3 * u);
  for (const e of S.enem) { if (e.muerto) continue; if (e.d.nido) punto(e.x, e.y, '#ff5b5b', 2.6 * u); else if (e.d.capitan) punto(e.x, e.y, '#ff4b9a', 3 * u); else if (e.d.jefe) punto(e.x, e.y, '#ffd93d', 4 * u); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x0, y0, 3 * u, 0, 6.283); c.fill();
  c.restore();
}
function cvRect() { return document.getElementById('nv-canvas').getBoundingClientRect(); }

// ---------- cartas de rango y final (DOM sobre el lienzo) ----------
function nvEl(cls, txt, tag) { const e = document.createElement(tag || 'div'); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function nvPanelesDOM(S) {
  const cont = document.getElementById('nv-paneles');
  if (S.estado === 'cartas' && S.cartas !== NVI.cartasVistas) nvPanelCartas(S, cont);
  else if (S.estado !== 'cartas' && NVI.cartasVistas) { NVI.cartasVistas = null; cont.textContent = ''; }
  if (S.estado === 'estacion' && S.estVista !== S.est) { S.estVista = S.est; S.estSel = null; nvRenderEstacion(S); }
  if ((S.estado === 'victoria' || S.estado === 'derrota') && NVI.finVisto !== S) nvPanelFin(S, cont);
}
// Elige una carta: cada una con su botón de repetir
function nvPanelCartas(S, cont) {
  NVI.cartasVistas = S.cartas; cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ELIGE UNA CARTA')));
  S.cartas.forEach((c, i) => {
    const celda = nvEl('nv-celda'), b = nvBotonCarta(c);
    b.onclick = () => { nvElegirCarta(S, i); cont.textContent = ''; NVI.cartasVistas = null; };
    const rr = nvEl('nv-boton nv-chico', tr('Repetir esta carta') + ' (' + S.rr[i] + ')', 'button'); rr.disabled = !(S.rr[i] > 0);
    rr.onclick = () => { nvRerollCarta(S, i); };
    celda.appendChild(b); celda.appendChild(rr); p.appendChild(celda);
  });
  nvInfo(p, S.cartas.some(c => c.tipo === 'fusion') ? ['cartas', 'armas', 'fusion'] : ['cartas', 'armas']); cont.appendChild(p);
}
function nvBotonCarta(c) {
  const col = NOVA_ARMAS.cargas[c.carga] ? NOVA_ARMAS.cargas[c.carga].color : '#ff9a3c';
  const b = nvEl('nv-carta' + (c.rareza && c.rareza !== 'comun' ? ' nv-rar-' + c.rareza : ''), '', 'button'); b.style.setProperty('--col', col);
  const tipo = nvEl('nv-ctipo', tr({ arma: 'ARMA', mejora: 'MEJORA', fusion: 'FUSIÓN', defensa: 'DEFENSA', sistema: 'SISTEMA', basura: 'MEME' }[c.tipo]) + (c.tendencia ? ' · ' + tr('ENCAJA') : ''));
  if (c.rareza && (c.tipo === 'arma' || c.tipo === 'defensa')) { const r = nvEl('nv-rareza', ' · ' + tr(NOVA_RAREZAS[c.rareza].nombre).toUpperCase(), 'span'); r.style.color = NOVA_RAREZAS[c.rareza].color; tipo.appendChild(r); }
  b.appendChild(tipo);
  b.appendChild(nvEl('nv-cnom', c.titulo)); b.appendChild(nvEl('nv-cdet', c.detalle));
  if (c.ic) nvConIcono(b, c.ic[0], c.ic[1], col, 52);
  return b;
}
// El final de la misión: resumen, lo que ganaste y volver
function nvPanelFin(S, cont) {
  NVI.finVisto = S; cont.textContent = '';
  const p = nvEl('nv-panel'), ok = S.estado === 'victoria';
  p.appendChild(nvEl('nv-titulo', ok ? tr('¡SECTOR LIMPIO!') : tr('NAVE DESTRUIDA')));
  const l = [[tr('Tiempo'), Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0')], [tr('Rango'), S.nave.rango], [tr('Enemigos destruidos'), S.stats.muertos], [tr('Restos devorados'), S.stats.tragados], [tr('Daño total'), Math.round(S.stats.dano)], [tr('Mayor golpe'), Math.round(S.stats.mayor)], [tr('Aleación ganada'), nvCierraMision(S) || S.aleacionGanada || 0]];
  for (const [a, b] of l) { const f = nvEl('nv-fila'); f.appendChild(nvEl('', a)); f.appendChild(nvEl('', String(b))); p.appendChild(f); }
  nvLineasFin(S, p, ok);
  const b = nvEl('nv-boton', tr('Volver a la galaxia'), 'button'); b.onclick = () => { cont.textContent = ''; NVI.finVisto = null; nvParar(); nvGalaxiaMenu(); };
  const s = nvEl('nv-boton', tr('Salir'), 'button'); s.onclick = () => { cont.textContent = ''; nvSalir(); };
  p.appendChild(b); p.appendChild(s); cont.appendChild(p);
}
function nvLineasFin(S, p, ok) {
  if (S.frente) p.appendChild(nvEl('nv-cdet', tr('Galaxia de la comunidad') + ': +' + S.frente.puntos + ' ' + tr('para') + ' ' + tr(NOVA_CASCOS.facciones[S.frente.patron].nombre)));
  const re = Object.keys(S.stats.reacciones);
  if (re.length) p.appendChild(nvEl('nv-cdet', tr('Reacciones') + ': ' + re.map(k => tr(NOVA_ARMAS.reacciones.find(r => r.id === k).nombre) + ' ×' + S.stats.reacciones[k]).join(', ')));
  nvCombosLineaFin(S, p);
  if (ok && S.sector && !NVP.gal[S.sector].base) p.appendChild(nvEl('nv-cdet', tr('Sector liberado: se abren sus vecinos en la galaxia')));
  if (ok && S.desbloqueos && S.desbloqueos.length) p.appendChild(nvEl('nv-cdet', tr('¡Desbloqueado!') + ' ' + S.desbloqueos.map(x => tr(x)).join(', ')));
}
function nvSalir() {
  nvParar(); NVI.cartasVistas = null; NVI.finVisto = null;
  document.getElementById('nv-partida').hidden = true;
  document.getElementById('nv-portada').hidden = false;
  nvPintaMenu();
}
function nvJugar() {
  document.getElementById('nv-portada').hidden = true;
  document.getElementById('nv-partida').hidden = false;
  nvAjustaLienzo();
  nvMenu();
}

// ---------- menú de naves: cada facción empieza con un arma de su clase ----------
function nvPreview(cv, casco, rango) {
  rango = rango || nvRangoInicial();   // la nave que sale al desplegar: la de tu nivel
  if (nvGraficos3d() && NV.Pantalla3d.miniatura(cv, casco, rango)) return;   // pantalla-3d.js: la nave en lonchas, quieta
  const c = cv.getContext('2d'), H = nvHull(casco, rango), [tm, tam] = nvMotorRango(casco, rango), k = nvClase(rango, casco), e = cv.height / (330 + 80 * k);
  c.clearRect(0, 0, cv.width, cv.height);
  const falta = nvArteFalta(casco, k);
  if (falta.length) { nvArtePide(falta).then(() => cv.isConnected && nvArteFalta(casco, k).length < falta.length && nvPreview(cv, casco, rango)); return; }   // arte de clase aún por llegar (arte.js): se repinta al llegar (solo si llegó algo: sin bucles)
  c.save(); c.translate(cv.width / 2, cv.height * 0.55); c.scale(e, e);
  nvCuerpo(c, casco, k, 'alas'); nvPieza(c, 'motor-' + tm + '-' + tam, H.motor.x, H.motor.y); nvCuerpo(c, casco, k, 'casco');
  c.restore();
}
// Antes de la misión: nave, capitán y un oficial (tres pasos en el mismo panel).
function nvMenu() {
  nvParar();
  const P = nvPreparacion(); if (P) return nvMenuPrepara(P);   // en campaña: nave y líder de tu facción, solo el oficial (preparacion-ui.js)
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ELIGE TU NAVE')));
  for (const id of Object.keys(NOVA_PIEZAS.cascos)) {
    const H = NOVA_PIEZAS.cascos[id], F = NOVA_CASCOS.facciones[H.faccion], C = NV_CASCOS[id];
    const b = nvEl('nv-carta nv-nave', '', 'button'); b.style.setProperty('--col', NOVA_ARMAS.cargas[C.arma[1]].color);
    const cv = document.createElement('canvas'); cv.width = 110; cv.height = 150; b.appendChild(cv); nvPreview(cv, id);
    const t = nvEl('nv-ntxt'); t.appendChild(nvEl('nv-ctipo', tr(F.nombre)));
    t.appendChild(nvEl('nv-cnom', tr(H.nombre)));
    t.appendChild(nvEl('nv-cdet', tr(F.casco) + '. ' + tr(F.afinidad)));
    t.appendChild(nvEl('nv-cdet', tr(NV_ETAPAS[nvClase(nvRangoInicial(), id)].nombre) + ' · ' + tr('Evoluciona') + ': ' + NV_ETAPAS.slice(nvClase(nvRangoInicial(), id) + 1).filter(x => !x.jefe || nvJefeLibre(id)).map(x => tr(x.nombre) + ' ' + x.desde).join(' → ')));
    const VI = C.arma[2] && NV_VAR_ID[C.arma[2]];
    t.appendChild(nvEl('nv-cdet', VI ? tr('Arma insignia') + ': ' + tr(VI.nombre) + '. ' + tr(VI.efecto) : tr('Empiezas con') + ': ' + tr(NOVA_ARMAS.portadores[C.arma[0]].nombre) + ' · ' + tr(NOVA_ARMAS.cargas[C.arma[1]].nombre)));
    b.appendChild(t); b.onclick = () => nvMenuCapitan(id);
    p.appendChild(b);
  }
  const s = nvEl('nv-boton', tr('Atrás'), 'button'); s.onclick = nvGalaxiaMenu; p.appendChild(s);
  nvInfo(p, ['nave', 'armasFaccion']);
  cont.appendChild(p);
}
function nvMenuCapitan(casco) {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ELIGE TU CAPITÁN')));
  for (const id of nvComandantes()) {   // en campaña: el líder y las unidades de tu facción (comandantes.js)
    const K = NOVA_TRIPULACION.capitanes.find(c => c.id === id), fc = nvCapFaceta(id), fac = K ? K.faccion : nvFaccionCampana(), F = NOVA_CASCOS.facciones[fac];
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', '#ffd93d');
    b.appendChild(nvEl('nv-ctipo', tr(F.nombre) + (nvFaccionCampana() ? ' · ' + tr(K ? 'Líder' : 'Unidad') : '')));
    b.appendChild(nvEl('nv-cnom', tr(nvCapNombre(id))));
    if (fc) b.appendChild(nvEl('nv-cdet', tr(NOVA_TRIPULACION.facetas[fc].nombre) + ': ' + tr(NV_OFICIAL_TXT[fc])));
    else {
      b.appendChild(nvEl('nv-cdet', tr(id === 'progamer' ? 'Sin bonus ni pega: cifras base' : K.ventaja)));
      if (K.pega && K.pega !== 'Ninguna') b.appendChild(nvEl('nv-cdet', tr('Pega') + ': ' + tr(K.pega)));
    }
    nvConIcono(b, 'cap', id, NV_COL_CAP[id] || NV_FAC_COLOR[fac], 58);
    b.onclick = () => nvMenuOficial(casco, id);
    p.appendChild(b);
  }
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = nvMenu; p.appendChild(at);
  nvInfo(p, 'capitan');
  cont.appendChild(p);
}
function nvMenuOficial(casco, cap) {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ELIGE UN OFICIAL')));
  for (const id of Object.keys(NV_OFICIALES)) {
    const F = NOVA_TRIPULACION.facetas[id];
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', '#6fc4ff');
    b.appendChild(nvEl('nv-cnom', tr(F.nombre)));
    b.appendChild(nvEl('nv-cdet', tr(NV_OFICIAL_TXT[id])));
    nvConIcono(b, 'fac', id, '#6fc4ff', 52);
    b.onclick = () => { cont.textContent = ''; NVP.casco = casco; NVP.cap = cap; NVP.ofi = id; nvEmpieza(casco, cap, id); };
    p.appendChild(b);
  }
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = () => nvMenuCapitan(casco); p.appendChild(at);
  nvInfo(p, 'oficial');
  cont.appendChild(p);
}
const NV_COL_CAP = { progamer: '#6fc4ff', bunny: '#ff9a3c', necrolord: '#7ad06b', twitchking: '#b46bff', epicchampion: '#ff5b5b' };
const NV_OFICIAL_TXT = { fuego: 'Daño +10 %', defensa: 'Casco +15 %', ingenieria: 'Reparación automática y un 1 % de robo de casco', tacticas: 'Una repetición de cartas más en cada subida', navegacion: 'Velocidad +8 % y la chatarra te alcanza de más lejos' };

// ---------- estación: reparar y cambiar armas por chatarra de la cartera ----------
function nvTile(w, sel) {   // una arma como ficha: icono, nombre y el tamaño grande en la esquina
  const b = nvEl('nv-carta nv-celda' + (sel ? ' nv-sel' : ''), '', 'button'); b.style.setProperty('--col', NOVA_ARMAS.cargas[w.carga].color);
  b.appendChild(nvEl('nv-cnom', nvNombreArma(w) + (w.nivel ? ' +' + w.nivel : '')));
  b.appendChild(nvEl('nv-cdet', tr(w.cara) + ' · ' + tr({ S: 'pequeña', M: 'mediana', L: 'grande' }[w.tam])));
  nvConIcono(b, 'arma', w.portador, NOVA_ARMAS.cargas[w.carga].color, 48);
  b.appendChild(nvEl('nv-tam', w.tam));
  return b;
}

;
// Fans of Nova · PANTALLA DE CARGA DE LA MISIÓN (adaptador): el briefing (sector, enemigo, jefe, objetivo y un consejo) y una barra de progreso REAL del precocinado del modo 3D.
// Sale al empezar cada misión, en 2D y en 3D. Mientras se enseña, va llamando a paso() de la tarea de NV.Precocina3d en trozos de pocos ms por fotograma (sin tirones); las reglas (trozos, fases, consejo) son de NV.Carga.
// Estilo cabina (css/cabina.css y css/carga.css). Con ?auto=1 (pruebas y bot) no sale: nvEmpieza cocina de una vez y empieza.
'use strict';
// Los datos del briefing de esta partida: [[etiqueta, valor]...], el título (el sector) y el consejo que toca
function nvBriefing(S) {
  const T = S.tipoSector ? NV_TIPOS_SECTOR[S.tipoSector] : null, d = S.duenoSector, F = d && NOVA_CASCOS.facciones[d];
  const enemigo = d === 'microblizz' ? tr('Núcleo de Microblizz') : F ? tr(F.nombre) : tr('Piratas del vacío');
  const lider = nvFacSector(S) && typeof FACTIONS !== 'undefined' && FACTIONS[d] && FACTIONS[d].leader;
  const jefe = lider ? tr('Nave de') + ' ' + tr(nvCapNombre(lider)) : tr('Rey de los huesos');
  const filas = [[tr('Enemigo'), enemigo], [tr('Jefe'), jefe]];
  if (S.sector) filas.unshift([tr('Peligro'), S.peligro + '/5']);
  const lista = NOVA_CONSEJOS.generales.concat(nvGrafPuedeCamara() ? NOVA_CONSEJOS.camara : []);
  return { titulo: T ? tr(T.nombre) : tr('Sector libre'), txt: T ? tr(T.txt) : '', filas, consejo: tr(NV.Carga.consejo(lista, NVP.camp ? NVP.camp.misiones : 0)) };
}
// El panel: titulo, filas, objetivo, consejo, la barra y el texto de estado
function nvCargaPanel(S, cont) {
  const B = nvBriefing(S), p = nvEl('nv-panel nv-carga'), filas = nvEl('nv-cfilas');
  p.appendChild(nvEl('nv-cmision', tr('MISIÓN')));
  p.appendChild(nvEl('nv-titulo', B.titulo));
  if (B.txt) p.appendChild(nvEl('nv-cdet', B.txt));
  for (const [k, v] of B.filas) { const f = nvEl('nv-cfila'); f.appendChild(nvEl('', k.toUpperCase(), 'b')); f.appendChild(nvEl('', v, 'span')); filas.appendChild(f); }
  p.appendChild(filas);
  const obj = nvEl('nv-carta nv-cobj'); obj.style.setProperty('--col', '#ff9a3c');
  obj.appendChild(nvEl('nv-ctipo', tr('OBJETIVO'))); obj.appendChild(nvEl('nv-cdet', tr('Come chatarra, sube de rango y derrota al jefe: el sector será tuyo.')));
  p.appendChild(obj);
  const con = nvEl('nv-carta nv-cconsejo'); con.style.setProperty('--col', '#ffd93d');
  con.appendChild(nvEl('nv-ctipo', tr('CONSEJO'))); con.appendChild(nvEl('nv-cdet', B.consejo));
  p.appendChild(con);
  const barra = nvEl('nv-cbarra'), rel = nvEl('', '', 'i'), txt = nvEl('nv-ctxt');
  barra.appendChild(rel); p.appendChild(barra); p.appendChild(txt);
  cont.appendChild(p);
  return { p, rel, txt };
}
// Pinta la barra y el texto según la fase ('carga' | 'lista')
function nvCargaPinta(ui, fase, cocina, frac) {
  ui.rel.style.width = Math.round(frac * 100) + '%';
  ui.txt.classList.toggle('nv-lista', fase !== 'carga');
  ui.txt.textContent = fase !== 'carga' ? tr('TOCA PARA EMPEZAR') : cocina ? tr('Cocinando las lonchas 3D…') + ' ' + Math.round(frac * 100) + ' %' : tr('Preparando la misión…');
}
// La cola está hecha y no quedan pilas esperando su PNG (se reintentan en cada fotograma; tras esperaPngMs se sigue y esas van planas)
function nvCargaSinPendientes(tarea, ms) {
  if (!tarea.terminada()) return false;
  if (tarea.pendientes.length) tarea.reintenta();
  return !tarea.pendientes.length || ms >= NV.Carga.T.esperaPngMs;
}
// Enseña la carga de la misión S. `tarea` es NV.Precocina3d.inicia(S) (o null si no hay nada que cocinar); alAcabar() empieza la partida.
// La barra va con lo cocinado de verdad; no se cierra antes de que acabe (ni con un toque); con todo listo, un toque empieza o lo hace sola.
function nvCargaMision(S, tarea, alAcabar) {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const ui = nvCargaPanel(S, cont), t0 = performance.now(), st = { fase: 'carga', tLista: null, fin: false, raf: 0 };
  const cierra = () => { if (st.fin) return; st.fin = true; cancelAnimationFrame(st.raf); cont.textContent = ''; alAcabar(); };
  const marco = () => {
    if (tarea) NV.Carga.trozo(tarea, () => performance.now(), NV.Carga.T.trozoMs);
    const ms = performance.now() - t0, terminada = !tarea || nvCargaSinPendientes(tarea, ms), c = { cocina: !!tarea, terminada, ms, desdeLista: st.tLista === null ? 0 : ms - st.tLista };
    st.fase = NV.Carga.fase(c);
    if (st.fase !== 'carga' && st.tLista === null) { st.tLista = ms; nvDibuja(S); }   // un fotograma de calentamiento (cachés y lienzos) tras el panel: el primero de verdad no tira
    nvCargaPinta(ui, st.fase, !!tarea, tarea ? NV.Carga.progreso(tarea.hechos, tarea.total) : NV.Carga.progreso(ms, NV.Carga.T.minimo2dMs));
    if (st.fase === 'cierra') cierra(); else st.raf = requestAnimationFrame(marco);
  };
  ui.p.onclick = () => { if (st.fase === 'lista') cierra(); };
  st.raf = requestAnimationFrame(marco);
  return { cierra, estado: st };
}

;
// Fans of Nova · BOTÓN CÁMARA de la partida (adaptador, flag nova-3d, ADR 255): un botón redondo arriba a la derecha, bajo el reloj, que pasa de 2D a la cámara fija, a la de cola y vuelve a 2D en plena misión.
// No para la partida ni cocina nada (la carga ya cocinó las dos inclinaciones). Solo sale con el flag y si el aparato da para el 3D (nvGrafPuedeCamara). El ciclo es de NV.Grafico.cicloVista; el cambio, nvCambiaVista.
// Se pinta en el lienzo como el botón de habilidad (nvHabPintaBoton) y se toca igual (nvEntrada lo pregunta antes de mover la nave). Los iconos de las tres vistas, en iconos.js (grupo ui, «cam-…»).
'use strict';
const NV_CAM_ICO = {};   // los dibujos de las tres vistas, hechos una vez
const NV_CAM_COL = '#4ff0ff';
// Dónde está: en unidades del lienzo (u = ancho / 360). Libre del HUD de arriba (barras, rango y reloj), de la barra del jefe, del botón «Ya sé jugar» de la primera misión (guion.js) y del minimapa
function nvCamBoton(W, H, u) { return { x: W - 34 * u, y: 128 * u, r: 22 * u }; }
// El dibujo de una vista
function nvCamIcono(v) { return NV_CAM_ICO[v] || (NV_CAM_ICO[v] = nvIconoCodigo('ui', 'cam-' + v, NV_CAM_COL, 64)); }
function nvCamPintaBoton(c, S, W, H, u) {
  if (!nvGrafPuedeCamara()) return;
  const b = nvCamBoton(W, H, u), v = nvModoVista(S);
  c.save();
  c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fillStyle = 'rgba(8,14,40,.85)'; c.fill();
  c.lineWidth = 3 * u; c.strokeStyle = NV_CAM_COL; c.stroke();
  c.lineWidth = 2 * u; c.strokeStyle = '#1a0f2e'; c.beginPath(); c.arc(b.x, b.y, b.r + 1.5 * u, 0, 6.283); c.stroke();
  const k = b.r * 1.45; c.drawImage(nvCamIcono(v), b.x - k / 2, b.y - k / 2, k, k);
  c.textAlign = 'center'; c.font = '800 ' + 9 * u + 'px Baloo 2, sans-serif'; c.fillStyle = '#fff'; c.lineWidth = 3 * u; c.strokeStyle = '#1a0f2e';
  c.strokeText(tr('CÁMARA'), b.x, b.y + b.r + 11 * u); c.fillText(tr('CÁMARA'), b.x, b.y + b.r + 11 * u);
  c.restore();
}
// pointerdown en el lienzo: si cae en el botón, pasa a la vista siguiente y no mueve la nave
function nvCamToque(ev) {
  const S = NVP.S, cv = document.getElementById('nv-canvas');
  if (!S || S.estado !== 'juego' || !nvGrafPuedeCamara()) return false;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * cv.width / r.width, y = (ev.clientY - r.top) * cv.height / r.height;
  const b = nvCamBoton(cv.width, cv.height, cv.width / 360);
  if (Math.hypot(x - b.x, y - b.y) > b.r * 1.3) return false;
  nvCambiaVista(S, NV.Grafico.cicloVista(nvModoVista(S)));
  return true;
}

;
// Fans of Nova · FILA «GRÁFICOS» de las Opciones (adaptador, flag nova-3d, ADR 255): un botón que alterna 2D y 3D y se guarda como preferencia (graficos.js). Solo con el flag abierto.
// Si el aparato no da para el 3D la fila sale desactivada y dice por qué; si va sobrado enseña la marca RECOMENDADO (nunca se activa sola). El criterio es NV.Grafico.
'use strict';
// Por qué no da para 3D (el motivo de NV.Grafico.daPara3d)
const NV_GRAF_MOTIVO = {
  memoria: 'Tu aparato no da para el 3D: le falta memoria.',
  nucleos: 'Tu aparato no da para el 3D: tiene pocos núcleos.',
  fps: 'Tu aparato no da para el 3D: en 2D ya va justo de fps.'
};
// La fila de Opciones, o null si el flag está cerrado
function nvFilaGraficos() {
  if (!nvGrafOfrece()) return null;
  const da = nvGrafDa3d(), reco = NV.Grafico.recomendado(nvGrafInfo());
  const b = nvEl('btn-ghost ol nv-graf', '', 'button'), pinta = () => { b.textContent = da.ok && NVG.modo === '3d' ? '3D' : '2D'; };
  pinta();
  b.disabled = !da.ok;
  b.onclick = () => { nvGrafPon(NVG.modo === '3d' ? '2d' : '3d'); pinta(); };
  const txt = !da.ok ? tr(NV_GRAF_MOTIVO[da.motivo]) : reco ? tr('Tu aparato va sobrado: el 3D te irá bien.') : tr('El 3D dibuja la partida en lonchas, con cámara fija o de cola. Pide más al aparato.');
  const fila = OPCIONES.fila(tr('Gráficos'), txt, b);
  if (reco) fila.querySelector('b').appendChild(nvEl('nv-reco', tr('RECOMENDADO'), 'span'));
  return fila;
}

;
// Fans of Nova · Preparar la misión en campaña: una sola pantalla con la nave y el líder de tu facción ya puestos y la elección del
// oficial de primera entre las unidades de la facción (datos en comandantes.js, nvPreparacion). Sin campaña sigue el paso a paso de
// interfaz.js (nave, capitán y oficial). Diseño: docs/nova/tripulacion.md.
'use strict';
function nvMenuPrepara(P) {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('PREPARA LA MISIÓN')));
  p.appendChild(nvPreparaNave(P.casco));
  p.appendChild(nvPreparaCapitan(P));
  p.appendChild(nvEl('nv-cnom', tr('Elige tu oficial de primera')));
  for (const o of P.oficiales) {
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', '#6fc4ff');
    b.appendChild(nvEl('nv-ctipo', tr(NOVA_TRIPULACION.facetas[o.faceta].nombre)));
    b.appendChild(nvEl('nv-cnom', tr(nvCapNombre(o.id))));
    b.appendChild(nvEl('nv-cdet', tr(NV_OFICIAL_TXT[o.faceta])));
    nvConIcono(b, 'cap', o.id, NV_FAC_COLOR[P.faccion], 52);
    b.onclick = () => { cont.textContent = ''; NVP.casco = P.casco; NVP.cap = P.cap; NVP.ofi = o.faceta; nvEmpieza(P.casco, P.cap, o.faceta); };
    p.appendChild(b);
  }
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = nvGalaxiaMenu; p.appendChild(at);
  nvInfo(p, ['nave', 'capitan', 'oficial']);
  cont.appendChild(p);
}
// La nave de tu facción, con su dibujo y su arma (no se pulsa: viene puesta)
function nvPreparaNave(casco) {
  const H = NOVA_PIEZAS.cascos[casco], F = NOVA_CASCOS.facciones[H.faccion], C = NV_CASCOS[casco], VI = C.arma[2] && NV_VAR_ID[C.arma[2]];
  const b = nvEl('nv-carta nv-nave nv-fija'); b.style.setProperty('--col', NOVA_ARMAS.cargas[C.arma[1]].color);
  const cv = document.createElement('canvas'); cv.width = 110; cv.height = 150; b.appendChild(cv); nvPreview(cv, casco);
  const t = nvEl('nv-ntxt'); t.appendChild(nvEl('nv-ctipo', tr('Tu nave') + ' · ' + tr(F.nombre)));
  t.appendChild(nvEl('nv-cnom', tr(H.nombre)));
  t.appendChild(nvEl('nv-cdet', tr(F.casco) + '. ' + tr(F.afinidad)));
  if (VI) t.appendChild(nvEl('nv-cdet', tr('Arma insignia') + ': ' + tr(VI.nombre)));
  b.appendChild(t);
  return b;
}
// El comandante: el líder de tu facción, con su pasiva o el bonus de su faceta
function nvPreparaCapitan(P) {
  const K = NOVA_TRIPULACION.capitanes.find(c => c.id === P.cap), fc = nvCapFaceta(P.cap);
  const b = nvEl('nv-carta nv-fija'); b.style.setProperty('--col', '#ffd93d');
  b.appendChild(nvEl('nv-ctipo', tr('Comandante') + ' · ' + tr('Líder')));
  b.appendChild(nvEl('nv-cnom', tr(nvCapNombre(P.cap))));
  if (fc) b.appendChild(nvEl('nv-cdet', tr(NOVA_TRIPULACION.facetas[fc].nombre) + ': ' + tr(NV_OFICIAL_TXT[fc])));
  else if (K) {
    b.appendChild(nvEl('nv-cdet', tr(P.cap === 'progamer' ? 'Sin bonus ni pega: cifras base' : K.ventaja)));
    if (K.pega && K.pega !== 'Ninguna') b.appendChild(nvEl('nv-cdet', tr('Pega') + ': ' + tr(K.pega)));
  }
  nvConIcono(b, 'cap', P.cap, NV_COL_CAP[P.cap] || NV_FAC_COLOR[P.faccion], 58);
  return b;
}

;
// Fans of Nova · PANTALLA DE LA ESTACIÓN: reparar, la nave con sus anclajes, la tienda de módulos, el taller de tamaños y cambiar un arma.
// Solo pantalla (DOM): las reglas de cada acción están en cartas.js, tienda.js y estacion-nave.js. La abre nvPanelesDOM (interfaz.js).
'use strict';
function nvRenderEstacion(S) {
  const cont = document.getElementById('nv-paneles'), vieja = cont.querySelector('.nv-panel'), scroll = vieja ? vieja.scrollTop : 0; cont.textContent = '';   // repintar no mueve el scroll
  const n = S.nave, p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ESTACIÓN')));
  p.appendChild(nvEl('nv-cdet', tr('Chatarra para gastar') + ': ' + Math.floor(S.cartera)));
  const rep = nvEl('nv-boton', tr('Reparar casco') + ' (40)', 'button'); rep.disabled = S.cartera < 40 || n.hp >= n.hpMax;
  rep.onclick = () => { S.cartera -= 40; n.hp = n.hpMax; nvRenderEstacion(S); }; p.appendChild(rep);
  const armas = n.armas.filter(w => w.portador !== 'defensa');
  const aviso = nvEl('nv-cdet nv-aviso'), repinta = () => nvRenderEstacion(S);   // la nave con sus anclajes: tocar uno y otro cambia las armas de sitio
  p.appendChild(nvLienzoNave(S, repinta, aviso)); p.appendChild(nvEl('nv-cdet nv-anclaje', nvTextoAnclaje(S))); p.appendChild(nvLeyendaAnclajes(S)); p.appendChild(aviso);
  if (S.estTienda) nvRenderTienda(S, p);
  else if (S.estTaller) nvEstacionTaller(S, p, armas);
  else if (!S.estSel) nvEstacionInicio(S, p, armas);
  else nvEstacionSustituir(S, p);
  const sa = nvEl('nv-boton', tr('Salir'), 'button');
  sa.onclick = () => { cont.textContent = ''; S.estTaller = null; S.estTienda = null; S.estSlot = null; S.est.cd = 25; S.est = null; S.estVista = null; S.estado = 'juego'; };
  p.appendChild(sa); nvInfo(p, S.estTienda ? 'tienda' : S.estTaller ? 'taller' : 'estacion'); cont.appendChild(p);
  p.scrollTop = scroll; requestAnimationFrame(() => { p.scrollTop = scroll; });
}
// Taller: unir 2 armas iguales en una mayor, o dividir una en 2 menores
function nvEstacionTaller(S, p, armas) {
  const n = S.nave, T = S.estTaller; T.sel = T.sel.filter(w => armas.includes(w));
  const libres = nvRanuras(n.rango, S).filter(r => r.cara !== 'popa' && !n.armas.some(w => w.slot === r.id)).length;
  p.appendChild(nvEl('nv-titulo', tr('TALLER DE TAMAÑOS')));
  const rc = nvEl('nv-receta'); for (const t of ['S + S → M', 'M + M → L', 'L → M + M', 'M → S + S']) rc.appendChild(nvEl('', t)); p.appendChild(rc);
  p.appendChild(nvEl('nv-cdet', tr('Ranuras libres') + ': ' + libres + ' · ' + tr('Más tamaño = mucho más daño, alcance y bala')));
  for (const w of armas) { const t = nvTile(w, T.sel.includes(w)); t.onclick = () => { T.sel = T.sel.includes(w) ? T.sel.filter(x => x !== w) : T.sel.concat(w).slice(-2); nvRenderEstacion(S); }; p.appendChild(t); }
  p.appendChild(nvEl('nv-cdet', tr(nvPistaTaller(T.sel))));
  nvBotonesTaller(S, p, T);
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = () => { S.estTaller = null; nvRenderEstacion(S); }; p.appendChild(at);
}
function nvPistaTaller(sel) {
  const [a, b] = sel;
  if (sel.length === 1) return a.tam === 'S' ? 'Toca otra pequeña para unirlas en una mediana' : 'Toca otra del mismo tamaño para unirlas, o divide esta';
  if (sel.length === 2) return nvPuedeUnir(a, b) ? 'Se unen en una ' + (a.tam === 'S' ? 'mediana' : 'grande') : 'Tienen que ser del mismo tamaño y no grandes';
  return 'Toca 2 armas del mismo tamaño para unirlas, o 1 para dividirla';
}
function nvBotonesTaller(S, p, T) {
  const [a, b2] = T.sel;
  const u = nvEl('nv-boton', tr(a && a.tam === 'M' ? 'Unir en una grande' : 'Unir en una mediana'), 'button'); u.disabled = !(T.sel.length === 2 && nvPuedeUnir(a, b2)); u.prepend(nvIcono('taller', 'unir', '#ffd93d', 26));
  u.onclick = () => { nvUneArmas(S, a, b2); T.sel = []; nvRenderEstacion(S); }; p.appendChild(u);
  const uno = T.sel.length === 1 && NV_ANT_TAM[a.tam], ok = uno && nvRanuraLibre(S, a.portador);
  const d = nvEl('nv-boton', tr(a && a.tam === 'L' ? 'Dividir en 2 medianas' : 'Dividir en 2 pequeñas') + (uno && !ok ? ' · ' + tr('sin ranura libre') : ''), 'button'); d.disabled = !ok; d.prepend(nvIcono('taller', 'dividir', '#ffd93d', 26));
  d.onclick = () => { nvDivideArma(S, a); T.sel = []; nvRenderEstacion(S); }; p.appendChild(d);
}
function nvEstacionInicio(S, p, armas) {
  const ti = nvEl('nv-boton', tr('Tienda de módulos') + ' · ' + tr('comprar, mejorar y reciclar'), 'button'); ti.onclick = () => { S.estTienda = { tab: 'comprar', aviso: '' }; nvRenderEstacion(S); }; p.appendChild(ti);
  const ta = nvEl('nv-boton', tr('Taller de tamaños') + ' · ' + tr('unir y dividir armas'), 'button'); ta.onclick = () => { S.estTaller = { sel: [] }; nvRenderEstacion(S); }; p.appendChild(ta);
  p.appendChild(nvEl('nv-cdet', tr('Cambiar un arma')));
  for (const w of armas) { const t = nvTile(w, false); t.onclick = () => { S.estSel = { w, ofertas: nvOfertasEstacion(S, w.slot) }; nvRenderEstacion(S); }; p.appendChild(t); }
}
function nvEstacionSustituir(S, p) {
  p.appendChild(nvEl('nv-cdet', tr('Sustituir') + ': ' + nvNombreArma(S.estSel.w)));
  for (const o of S.estSel.ofertas) {
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', NOVA_ARMAS.cargas[o.carga].color); b.disabled = S.cartera < o.precio;
    const V = o.variante ? NV_VAR_ID[o.variante] : null;
    b.appendChild(nvEl('nv-ctipo', tr(NOVA_RAREZAS[o.rareza].nombre).toUpperCase())); b.lastChild.style.color = NOVA_RAREZAS[o.rareza].color;
    b.appendChild(nvEl('nv-cnom', tr(V ? V.nombre : NOVA_ARMAS.portadores[o.portador].nombre) + ' · ' + tr(NOVA_ARMAS.cargas[o.carga].nombre)));
    b.appendChild(nvEl('nv-cdet', tr(V ? V.efecto : NOVA_ARMAS.portadores[o.portador].fuerte) + ' · ' + o.precio));
    nvConIcono(b, 'arma', o.variante || o.portador, NOVA_ARMAS.cargas[o.carga].color, 48);
    b.onclick = () => { nvCompraArma(S, o, S.estSel.w); S.estSel = null; nvRenderEstacion(S); };
    p.appendChild(b);
  }
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = () => { S.estSel = null; nvRenderEstacion(S); }; p.appendChild(at);
}

;
// Fans of Nova · La nave en la estación y el taller: se ve con sus armas en los anclajes, con el arco de tiro del anclaje elegido, y las armas se cambian de sitio (swap).
// Usa nvDibujaNave (dibujo.js) con una copia de la nave puesta de frente; las ranuras salen de nvRanuras (armas.js). Lo pinta nvRenderEstacion (interfaz.js).
'use strict';
const NV_EST_LADO = 400;   // el lienzo es cuadrado; la nave se dibuja con su escala de estación (cabe entera aunque sea un acorazado), no la de la partida
function nvEstEsc(n) { return [1.3, 1.25, 1.15, 1.05, 0.95, 0.85][nvClase(n.rango)]; }

// Una defensa solo cabe en la popa o en la dorsal; las demás armas, en cualquier anclaje.
function nvPuedeColocar(w, sl) { return !w || w.portador !== 'defensa' || sl.cara === 'popa' || sl.cara === 'dorsal'; }
function nvIntercambia(S, idA, idB) {
  const n = S.nave, ranuras = nvRanuras(n.rango, S), a = ranuras.find(r => r.id === idA), b = ranuras.find(r => r.id === idB);
  const wa = n.armas.find(w => w.slot === idA), wb = n.armas.find(w => w.slot === idB);
  if (!a || !b || a === b || (!wa && !wb)) return false;
  if (!nvPuedeColocar(wa, b) || !nvPuedeColocar(wb, a)) return false;
  if (wa) { wa.slot = b.id; wa.cara = b.cara; }
  if (wb) { wb.slot = a.id; wb.cara = a.cara; }
  return true;
}

// Sector de tiro de una cara, en el sistema de la nave (proa arriba): centro = hacia donde mira, ancho = su arco.
function nvSectorCara(c, x, y, cara, R, col, vivo) {
  const arco = NOVA_CASCOS.caras[cara].arco, f = NV_CARAS_DIR[cara], mid = Math.atan2(f[1], f[0]);
  c.save(); c.beginPath();
  if (arco >= 360) c.arc(x, y, R, 0, 6.283); else { c.moveTo(x, y); c.arc(x, y, R, mid - arco / 2 * Math.PI / 180, mid + arco / 2 * Math.PI / 180); c.closePath(); }
  c.globalAlpha = vivo ? 0.3 : 0.14; c.fillStyle = col; c.fill();
  c.globalAlpha = 0.9; c.lineWidth = 2; c.strokeStyle = col; c.setLineDash([6, 5]); c.stroke();
  c.restore();
}

// Qué admite cada anclaje: letras sobre el dibujo y lista de nombres en el texto.
const NV_LETRA_TIPO = { railgun: 'R', flak: 'F', laser: 'L', lanzador: 'M', drones: 'D', defensa: 'E' };
function nvAdmite(sl) {   // «Todas las armas» si admite las cinco; si no, sus nombres
  const ar = sl.tipos.filter(t => t !== 'defensa'), todas = ar.includes('universal') || NV_TIPOS_LIBRES.every(t => ar.includes(t));   // «universal» (Memes, jefes) admite cualquiera: no es un portador
  return (todas ? tr('Todas las armas') : ar.map(t => tr(NOVA_ARMAS.portadores[t].nombre)).join(', ')) + (sl.tipos.includes('defensa') ? (ar.length ? ' + ' : '') + tr('Defensa') : '');
}
function nvLetrasAnclaje(sl) {
  const ar = sl.tipos.filter(t => t !== 'defensa'), todas = ar.includes('universal') || NV_TIPOS_LIBRES.every(t => ar.includes(t));   // «universal» (Memes, jefes) admite cualquiera: no es un portador
  return (todas ? '★' : ar.map(t => NV_LETRA_TIPO[t]).join('')) + (sl.tipos.includes('defensa') ? 'E' : '');
}
// Dónde cae un anclaje en el lienzo (relativo al centro de la nave): en 2D, su sitio × la escala; en 3D, donde lo ha dejado la nave en lonchas (con su altura)
function nvPosAnclaje(cv, r, ESC) {
  const g3 = nvGraficos3d() && NV.Pantalla3d.de(cv), p = g3 && g3.pos(r.id);
  return p || [r.x * ESC, r.y * ESC];
}
// La nave de la estación en lonchas si el modo 3D está activo (con tus armas en los anclajes, de frente y quieta para poder tocarlos). Dice si salió en 3D; si no, no pinta nada.
function nvNaveEstacion3d(c, S, ESC) {
  const n = S.nave;
  return !!(nvGraficos3d() && NV.Pantalla3d.nave(c, { cx: 0, cy: 0, lado: NV_EST_LADO, e: ESC, casco: S.casco, rango: n.rango, armas: n.armas, giro: 0, aspecto: nvAspecto3d(S.lleva) }));
}
// El sector de tiro del anclaje elegido (k: aplastado del suelo; 1 en 2D)
function nvSectorEstacion(c, cv, S, s, ESC, k) {
  const n = S.nave, [sx, sy] = nvPosAnclaje(cv, s, ESC);
  c.save(); c.translate(sx, sy); c.scale(1, k); nvSectorCara(c, 0, 0, s.cara, 95, nvColorAnclaje(n, s), !!n.armas.find(w => w.slot === s.id)); c.restore();
}
// Pinta la nave de frente en el lienzo, con el arco del anclaje elegido y un aro en cada anclaje.
function nvPintaEstacion(cv, S) {
  const c = cv.getContext('2d'), n = S.nave, L = NV_EST_LADO, sel = S.estSlot, ESC = nvEstEsc(n);
  const falsa = { casco: S.casco, t: performance.now() / 1000, nave: { x: 0, y: 0, ang: 0, escala: ESC, rango: n.rango, golpeado: 0, esc: null, armas: n.armas.map(w => Object.assign({}, w, { ang: -1.5708, drones: null })) } };
  c.clearRect(0, 0, L, L); c.save(); c.translate(L / 2, L / 2 + 6);
  const ranuras = nvRanuras(n.rango, S), s = sel && ranuras.find(r => r.id === sel), en3d = nvNaveEstacion3d(c, S, ESC), k = en3d ? NV.Expositor.K : 1;
  if (s && !en3d) nvSectorEstacion(c, cv, S, s, ESC, 1);   // en 2D, el sector bajo la nave, como siempre
  if (!en3d) nvDibujaNave(c, falsa);
  if (s && en3d) nvSectorEstacion(c, cv, S, s, ESC, k);   // en 3D, tumbado en el suelo desde el anclaje (su sitio sale de la pila ya pintada)
  for (const r of ranuras) {   // aro en cada anclaje: amarillo el elegido, blanco los demás
    const w = n.armas.find(a => a.slot === r.id), rr = (NOVA_PIEZAS.radioRanura[w ? w.tam : 'S'] + 6) * ESC, [ax, ay] = nvPosAnclaje(cv, r, ESC);
    c.beginPath(); c.ellipse(ax, ay, rr, rr * k, 0, 0, 6.283);
    c.lineWidth = r.id === sel ? 4 : 2; c.strokeStyle = r.id === sel ? '#ffd93d' : 'rgba(255,255,255,.55)'; c.setLineDash(w ? [] : [4, 4]); c.stroke(); c.setLineDash([]);
    c.font = '800 12px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1a0f2e'; c.fillStyle = w ? '#fff' : '#ffd93d';   // letras de lo que admite el anclaje
    const tx = nvLetrasAnclaje(r), ty = ay + rr * k + 12; c.strokeText(tx, ax, ty); c.fillText(tx, ax, ty);
  }
  c.restore();
}
function nvColorAnclaje(n, sl) { const w = n.armas.find(a => a.slot === sl.id); return w ? NOVA_ARMAS.cargas[w.carga].color : '#9fb0ff'; }

// El lienzo de la nave: tocar un anclaje lo elige; tocar otro cambia las armas de sitio (si el otro está vacío, la arma se mueve).
// `alCambiar` repinta el panel; `aviso` es la línea donde sale por qué no se puede.
function nvLienzoNave(S, alCambiar, aviso) {
  const cv = document.createElement('canvas'); cv.width = cv.height = NV_EST_LADO; cv.className = 'nv-estnave';
  cv.onclick = ev => {
    const R = cv.getBoundingClientRect(), k = NV_EST_LADO / R.width, x = (ev.clientX - R.left) * k - NV_EST_LADO / 2, y = (ev.clientY - R.top) * k - NV_EST_LADO / 2 - 6;
    let mejor = null, md = 30 * 30; const ESC = nvEstEsc(S.nave);
    for (const r of nvRanuras(S.nave.rango, S)) { const [ax, ay] = nvPosAnclaje(cv, r, ESC), d = (ax - x) ** 2 + (ay - y) ** 2; if (d < md) { md = d; mejor = r; } }
    if (!mejor) return;
    aviso.textContent = '';
    if (!S.estSlot || S.estSlot === mejor.id) { S.estSlot = S.estSlot === mejor.id ? null : mejor.id; alCambiar(); return; }
    if (nvIntercambia(S, S.estSlot, mejor.id)) { S.estSlot = mejor.id; alCambiar(); return; }
    if (!S.nave.armas.some(w => w.slot === S.estSlot) && !S.nave.armas.some(w => w.slot === mejor.id)) { S.estSlot = mejor.id; alCambiar(); return; }   // dos vacíos: solo cambia la elección
    aviso.textContent = tr('Una defensa solo cabe en la popa o en la dorsal');
  };
  const bucle = () => { if (!cv.isConnected) { if (nvGraficos3d()) NV.Pantalla3d.suelta(); return; } nvPintaEstacion(cv, S); requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
  return cv;
}
// Texto que acompaña a la nave: qué hay en el anclaje elegido y hasta dónde tira.
function nvTextoAnclaje(S) {
  const sl = S.estSlot && nvRanuras(S.nave.rango, S).find(r => r.id === S.estSlot);
  if (!sl) return tr('Toca un anclaje para ver su arco de tiro, y otro para cambiar las armas de sitio');
  const w = S.nave.armas.find(a => a.slot === sl.id), arco = NOVA_CASCOS.caras[sl.cara].arco;
  return (w ? nvNombreArma(w) : tr('Vacío')) + ' · ' + tr(sl.cara) + ' · ' + tr('Arco de tiro') + ' ' + arco + '°\n' + tr('Admite') + ': ' + nvAdmite(sl) + ' · ' + tr({ S: 'pequeña', M: 'mediana', L: 'grande' }[sl.tam]);
}
// Leyenda de los anclajes: una línea por anclaje con lo que admite y si está libre.
function nvLeyendaAnclajes(S) {
  const cont = document.createElement('div'); cont.className = 'nv-leyenda';
  for (const r of nvRanuras(S.nave.rango, S)) {
    const w = S.nave.armas.find(a => a.slot === r.id), f = document.createElement('div'); f.className = 'nv-ley' + (w ? '' : ' nv-libre');
    f.textContent = tr(r.cara) + ' · ' + nvLetrasAnclaje(r) + ' · ' + (w ? (w.portador === 'defensa' ? tr('Defensa') : nvNombreArma(w)) : tr('Libre') + ': ' + nvAdmite(r));
    cont.appendChild(f);
  }
  return cont;
}

;
// Fans of Nova · Tienda de módulos de la estación: comprar módulos nuevos, mejorar armas y reciclar lo que ya no quieres, todo con la chatarra de la cartera.
// Nada de azar pagado: el surtido se echa a suertes al atracar (gratis) y lo que cuesta chatarra es siempre un módulo que ves antes de comprar. Las pantallas están en tienda-ui.js.
'use strict';
const NV_MEJ_PRECIO = { S: 25, M: 55, L: 110 };   // base de una mejora de arma, según su tamaño
const NV_RECICLA = 0.5;                            // parte de lo que vale un módulo que devuelve el reciclaje
const NV_PRECIO_DEF = 120, NV_PRECIO_SIS = 55, NV_RENOVAR = 30;

function nvRarezaArma(w) { const v = w && w.variante && NV_VAR_ID[w.variante]; return NOVA_RAREZAS[v ? v.rareza : 'comun']; }
function nvPrecioMejora(w) { return Math.round(NV_MEJ_PRECIO[w.tam] * (1 + 0.6 * w.nivel) * nvRarezaArma(w).precio); }
// Lo que vale un módulo: su precio de tienda más lo invertido en mejoras; el reciclaje devuelve la mitad.
function nvValorModulo(w) {
  if (w.portador === 'defensa') return NV_PRECIO_DEF;
  let v = NV_PRECIO_TAM[w.tam] * nvRarezaArma(w).precio * (w.fusion ? 2 : 1);
  for (let i = 0; i < w.nivel; i++) v += Math.round(NV_MEJ_PRECIO[w.tam] * (1 + 0.6 * i) * nvRarezaArma(w).precio);
  return Math.round(v);
}
function nvPrecioReciclar(w) { return Math.floor(nvValorModulo(w) * NV_RECICLA); }
function nvPuedeMejorar(S, w) { return w.portador !== 'defensa' && w.nivel < NOVA_ARMAS.mejora.maxNiveles && S.cartera >= nvPrecioMejora(w); }
function nvMejoraArma(S, w) {
  if (!nvPuedeMejorar(S, w)) return false;
  S.cartera -= nvPrecioMejora(w); w.nivel++;
  return true;
}
// Siempre queda un arma a bordo: sin armas no hay forma de ganar chatarra.
function nvPuedeReciclar(S, w) { return w.portador === 'defensa' || S.nave.armas.filter(x => x.portador !== 'defensa').length > 1; }
function nvReciclaModulo(S, w) {
  if (!nvPuedeReciclar(S, w)) return false;
  S.cartera += nvPrecioReciclar(w);
  S.nave.armas.splice(S.nave.armas.indexOf(w), 1);
  if (w.portador === 'defensa') { if (w.carga === 'energia') S.nave.esc = null; else delete S.mejoras.blindaje; }
  return true;
}

// ---------- surtido ----------
function nvRanuraDefensa(S) { return nvRanuras(S.nave.rango, S).find(r => !S.nave.armas.some(w => w.slot === r.id) && r.tipos.includes('defensa') && (r.cara === 'popa' || r.cara === 'dorsal')); }
function nvArmaAlAzar(S) {   // una arma del pool al estilo de las cartas: más común cuanto menos rara; solo de tipos que admita alguna ranura libre
  const tipos = NV_TIPOS_LIBRES.filter(t => nvVariantesPool(t).length && nvRanuraLibre(S, t)); if (!tipos.length) return null;
  const pesos = tipos.map(t => nvAfinidad(S, t)); let q = Math.random() * pesos.reduce((a, b) => a + b, 0), i = 0;   // la facción y el piloto empujan sus armas
  while (i < tipos.length - 1 && (q -= pesos[i]) > 0) i++;
  const p = tipos[i], cs = nvCargasDe(p); let c = cs[Math.floor(Math.random() * cs.length)];
  const vs = nvVariantesPool(p), tot = vs.reduce((t, v) => t + NOVA_RAREZAS[v.rareza].peso, 0);
  let r = Math.random() * tot, v = vs[0];
  for (const x of vs) { v = x; if ((r -= NOVA_RAREZAS[x.rareza].peso) <= 0) break; }
  if (v.variante && NV_VAR_ID[v.variante].carga) c = NV_VAR_ID[v.variante].carga;   // las armas de facción tienen su carga propia
  return { tipo: 'arma', portador: p, carga: c, variante: v.variante, rareza: v.rareza, precio: Math.round(NV_PRECIO_TAM[nvTamNuevo(S.nave.rango)] * NOVA_RAREZAS[v.rareza].precio) };
}
function nvGeneraSurtido(S) {
  const out = [];
  for (let i = 0; i < 30 && out.filter(o => o.tipo === 'arma').length < 3; i++) {
    const o = nvArmaAlAzar(S);
    if (o && !out.some(x => x.portador === o.portador && x.carga === o.carga && x.variante === o.variante)) out.push(o);
  }
  const defOk = !!nvRanuraDefensa(S);   // sin anclaje de defensa libre no se ofrece
  if (defOk && !S.nave.esc && nvEnPool('def:escudo')) out.push({ tipo: 'defensa', id: 'escudo', carga: 'energia', precio: NV_PRECIO_DEF });
  if (defOk && !S.mejoras.blindaje && nvEnPool('def:blindaje')) out.push({ tipo: 'defensa', id: 'blindaje', carga: 'cinetica', precio: NV_PRECIO_DEF });
  const sis = NV_MEJORAS_SISTEMA.filter(m => nvEnPool('sis:' + m.id) && (S.sist[m.id] || 0) < m.max && !(m.id === 'robo' && !S.nave.armas.some(w => w.portador !== 'defensa')));
  for (let i = 0; i < 2 && sis.length; i++) { const m = sis.splice(Math.floor(Math.random() * sis.length), 1)[0]; out.push({ tipo: 'sistema', id: m.id, precio: Math.round(NV_PRECIO_SIS * (1 + 0.25 * (S.sist[m.id] || 0))) }); }
  return out;
}
function nvSurtido(S) { if (!S.est.surtido) S.est.surtido = nvGeneraSurtido(S); return S.est.surtido; }
function nvRenovarSurtido(S) { if (S.cartera < NV_RENOVAR) return false; S.cartera -= NV_RENOVAR; S.est.surtido = nvGeneraSurtido(S); return true; }
// Devuelve null si se compra, o el motivo (ya traducido) si no.
function nvCompraModulo(S, o) {
  if (S.cartera < o.precio) return tr('No te llega la chatarra');
  const n = S.nave;
  if (o.tipo === 'sistema') { const m = NV_MEJORAS_SISTEMA.find(x => x.id === o.id); m.aplicar(S); S.sist[m.id] = (S.sist[m.id] || 0) + 1; }
  else if (o.tipo === 'defensa') {
    const sl = nvRanuraDefensa(S); if (!sl) return tr('Sin anclaje libre en popa o arriba: recicla un módulo');
    if (o.id === 'escudo') n.esc = { hp: 200, cap: 200, reg: 15, sin: 0 }; else S.mejoras.blindaje = 0.25;
    n.armas.push({ slot: sl.id, cara: sl.cara, tam: sl.tam, portador: 'defensa', carga: o.carga, nivel: 0, cd: 0 });
  } else {
    const sl = nvRanuraLibre(S, o.portador); if (!sl) return tr('Ninguna ranura libre admite esa arma: recicla un módulo');
    const w = nvArmaNueva(sl, o.portador, o.carga, null, nvTamNuevo(n.rango)); if (o.variante) w.variante = o.variante;
    n.armas.push(w);
  }
  S.cartera -= o.precio; o.vendido = true;
  return null;
}

;
// Fans of Nova · Pantalla de la tienda de módulos: tres pestañas (Comprar, Mejorar, Reciclar). La lógica y los precios están en tienda.js.
'use strict';
function nvTiendaFila(col, nom, det, ic, precio) {   // una fila tocable: icono, nombre, detalle y el precio en una píldora a la derecha
  const b = nvEl('nv-carta nv-fila', '', 'button'); b.style.setProperty('--col', col);
  b.appendChild(nvEl('nv-cnom', nom)); b.appendChild(nvEl('nv-cdet', det));
  nvConIcono(b, ic[0], ic[1], col, 44);
  if (precio !== undefined) b.appendChild(nvEl('nv-precio', String(precio)));
  return b;
}
function nvRenderTienda(S, p) {
  const T = S.estTienda, rep = () => nvRenderEstacion(S);
  p.appendChild(nvEl('nv-titulo', tr('TIENDA DE MÓDULOS')));
  const tabs = nvEl('nv-tabs');
  for (const [id, txt] of [['comprar', 'Comprar'], ['mejorar', 'Mejorar'], ['reciclar', 'Reciclar']]) {
    const t = nvEl('nv-boton' + (T.tab === id ? ' nv-sel' : ''), tr(txt), 'button'); t.onclick = () => { T.tab = id; T.aviso = ''; rep(); }; tabs.appendChild(t);
  }
  p.appendChild(tabs);
  p.appendChild(nvEl('nv-cdet nv-aviso', T.aviso || ''));
  if (T.tab === 'comprar') nvTiendaComprar(S, p, T, rep);
  else if (T.tab === 'mejorar') nvTiendaMejorar(S, p, rep);
  else nvTiendaReciclar(S, p, T, rep);
  const at = nvEl('nv-boton', tr('Atrás'), 'button'); at.onclick = () => { S.estTienda = null; rep(); }; p.appendChild(at);
}
// Color, nombre, detalle e icono de un módulo del surtido
function nvTextoModulo(o) {
  if (o.tipo === 'arma') { const V = o.variante ? NV_VAR_ID[o.variante] : null; return [NOVA_ARMAS.cargas[o.carga].color, tr(V ? V.nombre : NOVA_ARMAS.portadores[o.portador].nombre) + ' · ' + tr(NOVA_ARMAS.cargas[o.carga].nombre), tr(NOVA_RAREZAS[o.rareza].nombre) + ' · ' + tr(V ? V.efecto : NOVA_ARMAS.portadores[o.portador].fuerte), ['arma', o.variante || o.portador]]; }
  if (o.tipo === 'defensa') { const esc = o.id === 'escudo'; return [esc ? '#4aa8ff' : '#ff9a3c', tr(esc ? 'Escudo' : 'Blindaje'), tr(esc ? 'Absorbe 200 de daño y se regenera si pasas 3 s sin que te peguen' : 'Recibes un 25 % menos de daño'), ['sis', o.id]]; }
  const m = NV_MEJORAS_SISTEMA.find(x => x.id === o.id);
  return ['#5be36b', tr(m.titulo), tr(m.detalle), ['sis', o.id]];
}
function nvTiendaComprar(S, p, T, rep) {
  p.appendChild(nvEl('nv-cdet', tr('Solo se vende lo que cabe en una ranura libre de tu nave')));
  for (const o of nvSurtido(S)) {
    const [col, nom, det, ic] = nvTextoModulo(o);
    const b = nvTiendaFila(col, nom, o.vendido ? tr('Vendido') : det, ic, o.vendido ? '—' : o.precio); b.disabled = !!o.vendido || S.cartera < o.precio;
    b.onclick = () => { T.aviso = nvCompraModulo(S, o) || ''; rep(); };
    p.appendChild(b);
  }
  const r = nvEl('nv-boton', tr('Renovar el surtido') + ' (' + NV_RENOVAR + ')', 'button'); r.disabled = S.cartera < NV_RENOVAR; r.onclick = () => { nvRenovarSurtido(S); rep(); }; p.appendChild(r);
}
function nvTiendaMejorar(S, p, rep) {
  p.appendChild(nvEl('nv-cdet', tr('Cada mejora da un 25 % más de daño al arma')));
  for (const w of S.nave.armas.filter(w => w.portador !== 'defensa')) {
    const max = NOVA_ARMAS.mejora.maxNiveles, tope = w.nivel >= max;
    const b = nvTiendaFila(NOVA_ARMAS.cargas[w.carga].color, nvNombreArma(w) + (w.nivel ? ' +' + w.nivel : ''), tope ? tr('Al máximo') : tr('Subir a') + ' +' + (w.nivel + 1) + '/' + max, ['arma', w.portador], tope ? '—' : nvPrecioMejora(w));
    b.disabled = !nvPuedeMejorar(S, w); b.onclick = () => { nvMejoraArma(S, w); rep(); }; p.appendChild(b);
  }
}
function nvTiendaReciclar(S, p, T, rep) {
  p.appendChild(nvEl('nv-cdet', tr('Reciclar devuelve la mitad de lo que vale el módulo')));
  for (const w of S.nave.armas) {
    const def = w.portador === 'defensa', ok = nvPuedeReciclar(S, w), esc = w.carga === 'energia';
    const b = nvTiendaFila(NOVA_ARMAS.cargas[w.carga].color, def ? tr(esc ? 'Escudo' : 'Blindaje') : nvNombreArma(w) + (w.nivel ? ' +' + w.nivel : ''), ok ? tr('Reciclar') : tr('Es tu última arma'), def ? ['sis', esc ? 'escudo' : 'blindaje'] : ['arma', w.portador], ok ? '+' + nvPrecioReciclar(w) : '—');
    b.disabled = !ok; b.onclick = () => { nvReciclaModulo(S, w); T.aviso = ''; rep(); }; p.appendChild(b);
  }
}

;
// Fans of Nova · Ayuda: cada menú tiene su botón de info (nvInfo) con la explicación de esa pantalla, que además sale sola
// la primera vez que la ves (la partida se pausa mientras tanto). «Cómo se juega», en la galaxia, las repasa todas.
'use strict';
const NV_TUTO_CLAVE = 'nova-tutorial-1';
// Cada aviso es una o varias páginas: título, frases cortas e icono [grupo, clave] de iconos.js.
const NV_TUTO = {
  galaxia: [{ titulo: 'LA GALAXIA', ic: ['sis', 'vel'], lineas: [
    'Toca un sector para ver qué hay y vuelve a tocarlo para lanzar la misión.',
    'Solo puedes atacar los vecinos de lo que ya has liberado. Si ganas, el sector se pinta de tu color.',
    'Los puntos blancos son el peligro: más peligro, enemigos más duros y más aleación.',
    'La aleación se gasta en la Nave capital, en mejoras que se quedan para siempre.'] }],
  mision: [{ titulo: 'CÓMO SE JUEGA', ic: ['arma', 'railgun'], lineas: [
    'Arrastra el dedo para mover la nave. Las armas apuntan y disparan solas.',
    'Las naves destruidas dejan restos: pásales por encima para comerlos y crecer.',
    'Cada enemigo lleva su rango. Si es mayor que el tuyo, huye hasta crecer; tumbar a uno grande da muchísima chatarra.',
    'Los enemigos solo hacen daño con sus armas: chocar no duele.'] },
  { titulo: 'TU NAVE', ic: ['sis', 'casco'], lineas: [
    'Arriba tienes el casco (verde) y la barra de chatarra hasta el siguiente rango (amarilla).',
    'El mapa pequeño de abajo enseña a los enemigos y las estaciones.',
    'Acaba con los capitanes y llegará el jefe del sector. Derrótalo para liberar el sector.',
    'El jefe pilota como una persona y avisa antes de atacar: una línea discontinua marca su cañón y los anillos de balas dejan un hueco. Colócate bien.'] }],
  armasFaccion: [{ titulo: 'ARMAS DE FACCIÓN', ic: ['arma', 'railgun'], lineas: [
    'Cada facción tiene tres armas propias.',
    'La insignia la lleva su nave desde el principio y solo existe en ella.',
    'La especial se desbloquea al llegar al rango 15 con esa facción en la campaña.',
    'La secreta se desbloquea al pasarte la campaña con ella, liberando el núcleo de Microblizz. Desde entonces sale en las cartas de todas tus partidas.'] }],
  cartas: [{ titulo: 'SUBIR DE RANGO', ic: ['cat', 'ofensiva'], lineas: [
    'Al subir de rango eliges una carta: una ofensiva, una defensiva, una de utilidad y otra al azar.',
    'Las armas nuevas ocupan una ranura libre. Al crecer ganas ranuras y las armas salen más grandes.',
    'Con todas las ranuras llenas salen mejoras pequeñas: daño, robo de vida, velocidad...',
    'Las armas tienen rareza: común, rara, épica y legendaria. Cuanto más rara, más fuerte y más difícil de ver.',
    'Cada carta tiene su propio botón Repetir: cambia solo esa carta y las demás se quedan, así puedes probar suerte con el arma sin perder la fusión o el escudo.'] }],
  fusion: [{ titulo: 'FUSIONES', ic: ['sis', 'fusion'], lineas: [
    'Dos armas que encajan se funden en una sola más fuerte.',
    'La fusión rinde lo de dos armas en una sola ranura, así que te deja un hueco libre para otra.'] }],
  estacion: [{ titulo: 'LA ESTACIÓN', ic: ['sis', 'regen'], lineas: [
    'Al entrar en una estación la partida se para.',
    'Con la chatarra que llevas puedes reparar el casco, cambiar un arma por otra y pasar por la tienda de módulos.',
    'Verás tu nave con sus armas en los anclajes. Toca un anclaje para ver hasta dónde tira, y toca otro para cambiar las dos armas de sitio.',
    'Las de proa tiran 90° al frente, las de los lados 180° hacia su lado, las de popa 180° hacia atrás y las de arriba 360°.',
    'El taller de tamaños sirve para unir y dividir armas.'] }],
  tienda: [{ titulo: 'LA TIENDA DE MÓDULOS', ic: ['sis', 'mejora'], lineas: [
    'Comprar: la estación vende armas, escudos, blindajes y mejoras del equipo. Se montan en una ranura libre y se pagan con chatarra.',
    'Mejorar: cada subida da un 25 % más de daño a un arma y cuesta más cuanto más alta, grande o rara es.',
    'Reciclar: desmontas un módulo y recuperas la mitad de lo que vale, mejoras incluidas. Sirve para hacer sitio. Siempre te queda un arma.',
    'Renovar el surtido cambia lo que se vende. Lo que ves es lo que pagas: aquí no hay azar de pago.'] }],
  taller: [{ titulo: 'EL TALLER', ic: ['taller', 'unir'], lineas: [
    'Toca dos armas del mismo tamaño y pulsa Unir: dos pequeñas hacen una mediana y dos medianas una grande.',
    'Más tamaño es mucho más daño, alcance y bala.',
    'Dividir hace lo contrario, y necesita una ranura libre.',
    'La nave sigue a la vista: toca un anclaje y luego otro para cambiar las armas de sitio, o para mover una a un anclaje vacío.',
    'Muchas pequeñas van bien contra enjambres; pocas grandes, contra jefes.'] }],
  capital: [{ titulo: 'NAVE CAPITAL', ic: ['sis', 'mejora'], lineas: [
    'Aquí se gasta la aleación que ganas en las misiones. Perder también paga, pero la mitad.',
    'Sus mejoras se quedan entre partidas: Núcleo, Hangar, Sensores, Academia, Arsenal y Astillero.',
    'El Arsenal desbloquea armas y módulos mejores para las cartas. Se empieza solo con las armas básicas.'] }],
  arsenal: [{ titulo: 'EL ARSENAL', ic: ['arma', 'railgun'], lineas: [
    'Aquí ves todo lo que puede salir en las cartas. Lo bloqueado se abre subiendo el Arsenal de la nave capital.',
    'Retirar un objeto del pool lo quita de las cartas, pero cada retirada cuesta más que la anterior. Reponerlo es gratis.',
    'Más probable gasta aleación para que ese objeto salga más a menudo. Siempre queda al menos un arma en el pool.'] }],
  faccion: [{ titulo: 'TU FACCIÓN', ic: ['sis', 'vel'], lineas: [
    'Tu facción decide el color con el que pintas la galaxia.',
    'Empiezas en un enclave rebelde, justo enfrente del territorio oficial de tu facción.',
    'En el centro está el núcleo de Microblizz: el sector más peligroso de todos.'] }],
  nave: [{ titulo: 'LAS NAVES', ic: ['arma', 'flak'], lineas: [
    'Cada casco es de una facción y empieza con un arma de su estilo.',
    'Debajo del nombre pone en qué destaca. En la campaña llevas la de tu facción.'] }],
  capitan: [{ titulo: 'EL CAPITÁN', ic: ['cap', 'bunny'], lineas: [
    'El capitán da una ventaja para toda la misión y casi siempre una pega.',
    'Pro Gamer no tiene ni lo uno ni lo otro: la nave tal cual.',
    'En la campaña, el comandante es el líder de la facción que elegiste al empezar.'] }],
  habilidad: [{ titulo: 'HABILIDAD ACTIVA', ic: ['sis', 'vel'], lineas: [
    'Desde el rango 2 tienes el botón redondo de abajo a la derecha (en el ordenador, la barra espaciadora).',
    'Cada facción tiene la suya. Úsala para salir de un apuro o rematar a un jefe: tarda en recargarse.'] }],
  oficial: [{ titulo: 'EL OFICIAL', ic: ['fac', 'fuego'], lineas: [
    'El oficial suma un bonus pequeño para toda la misión.',
    'En la campaña es una unidad de tu facción y da el bonus de su especialidad: más daño, más casco, más cartas...'] }],
  armas: [{ titulo: 'ARMAS Y CARGAS', ic: ['arma', 'laser'], lineas: [
    'Cada arma es un portador (railgun, flak, láser, lanzador o drones) con una carga: cinética, energía, térmica, explosiva o EM.',
    'Cada portador solo admite las cargas que tienen sentido: no hay láseres cinéticos.',
    'Las cargas dejan estados en el enemigo. Si otra carga le da encima, salta una reacción con daño extra.',
    'Ejemplo: la cinética abre brecha y la térmica la funde.'] },
  { titulo: 'ESPECIALIDADES', ic: ['arma', 'laser'], lineas: [
    'Cinética: golpea el casco; contra un escudo rebota y hace solo un 60 %.',
    'Energía: hace el doble de daño a los escudos y lo normal al casco.',
    'Térmica: ablanda el casco. Cuanto más calor acumula un enemigo, más daño cinético y explosivo recibe.',
    'EM: no hace daño. Interfiere: sus armas pegan menos, recibe más daño, no regenera escudo y, a la cuarta, se apaga. Un escudo activo la repele: túmbalo antes con energía.',
    'Explosiva: daño en área y marca al enemigo: el siguiente impacto de otro tipo es crítico.'] },
  { titulo: 'COMBOS DE CARGAS', ic: ['sis', 'fusion'], lineas: [
    'Térmica y cinética o explosiva: Ablandado, el daño sube con el calor.',
    'EM y térmica: un enemigo interferido se calienta un 50 % más deprisa y, si le das al casco, no regenera escudo durante 8 s.',
    'Energía y EM: el escudo tumbado tarda el doble en volver.',
    'Energía y térmica: la energía atiza el calor de un enemigo caliente.',
    'EM y explosiva: la explosión sobre un interferido interfiere a los vecinos.'] },
  { titulo: 'CADA ARMA, SU TALENTO', ic: ['arma', 'lanzador'], lineas: [
    'Lanzador: sus misiles hacen un 20 % más a lo que se aleja de tu nave.',
    'Railgun cinética: la mitad del daño atraviesa el escudo y llega al casco.',
    'Flak térmico: cada perdigón calienta también a los enemigos de al lado.',
    'Drones EM: mientras un dron está pegado a su presa, la mantiene interferida.'] }]
};
const NV_TUTO_ORDEN = ['galaxia', 'faccion', 'nave', 'capitan', 'oficial', 'mision', 'armas', 'cartas', 'fusion', 'estacion', 'tienda', 'taller', 'capital', 'arsenal', 'armasFaccion'];

function nvTutoVisto() { try { return JSON.parse(localStorage.getItem(NV_TUTO_CLAVE) || '{}'); } catch (e) { return {}; } }
function nvTutoMarca(ids) { const v = nvTutoVisto(); for (const id of ids) v[id] = 1; try { localStorage.setItem(NV_TUTO_CLAVE, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
// Enseña el aviso `id` si no se ha visto (nunca con el bot de pruebas). Mientras está abierto, la partida no avanza.
function nvTuto(...ids) {   // varios ids: se enseñan seguidos los que falten
  const v = nvTutoVisto(), faltan = ids.filter(id => NV_TUTO[id] && !v[id]);
  if ((NVP.S && NVP.S.guion) || NVP.auto || NVP.tuto || !faltan.length) return;
  const pags = []; for (const id of faltan) pags.push(...NV_TUTO[id]);
  nvTutoMuestra(pags, () => nvTutoMarca(faltan));
}
// El botón de info de cada menú: un círculo dibujado en la esquina del panel que abre la ayuda de esa pantalla.
function nvInfo(panel, ids) {
  const b = nvEl('nv-info', '', 'button'); b.title = tr('Información'); b.setAttribute('aria-label', tr('Información'));
  b.appendChild(nvIcono('ui', 'info', '#2f8cff', 38));
  b.onclick = ev => { ev.stopPropagation(); if (NVP.tuto) return; const pags = []; for (const id of [].concat(ids)) pags.push(...NV_TUTO[id]); nvTutoMuestra(pags, () => nvTutoMarca([].concat(ids))); };
  panel.appendChild(b);
  setTimeout(() => nvTuto(...[].concat(ids)), 0);   // la primera vez sale sola, con el panel ya pintado
}
function nvTutoTodo() {   // «Cómo se juega»: todas las páginas seguidas
  const pags = []; for (const id of NV_TUTO_ORDEN) pags.push(...NV_TUTO[id]);
  nvTutoMuestra(pags, () => nvTutoMarca(NV_TUTO_ORDEN));
}
function nvTutoMuestra(pags, alAcabar) {
  const pa = document.getElementById('nv-partida'), raiz = pa && !pa.hidden ? pa : document.getElementById('stage'); if (!raiz) return;   // también desde la portada
  let i = 0; NVP.tuto = true;
  const capa = nvEl('nv-tuto'); raiz.appendChild(capa);
  const cierra = todo => { capa.remove(); NVP.tuto = false; NVP.ult = 0; alAcabar(); if (todo) nvTutoMarca(NV_TUTO_ORDEN); };
  const pinta = () => {
    const P = pags[i]; capa.textContent = '';
    const c = nvEl('nv-tutocaja');
    c.appendChild(nvIcono(P.ic[0], P.ic[1], '#ffd93d', 64));
    c.appendChild(nvEl('nv-titulo', tr(P.titulo)));
    for (const l of P.lineas) c.appendChild(nvEl('nv-tutolinea', tr(l)));
    if (pags.length > 1) c.appendChild(nvEl('nv-cdet', (i + 1) + ' / ' + pags.length));
    const ult = i === pags.length - 1;
    const b = nvEl('nv-boton', ult ? tr('Entendido') : tr('Siguiente'), 'button');
    b.onclick = () => { if (ult) cierra(false); else { i++; pinta(); } };
    c.appendChild(b);
    if (!ult) { const s = nvEl('nv-tutosaltar', tr('Saltar el tutorial'), 'button'); s.onclick = () => cierra(true); c.appendChild(s); }
    capa.appendChild(c);
  };
  pinta();
}

;
// Fans of Nova · Pantallas de campaña: el mapa hexagonal de la galaxia (tocar para elegir, volver a tocar para lanzar) y la nave capital.
'use strict';
const NV_GAL = { sel: null };

function nvJugarCampana() {   // desde la portada: primero la galaxia
  document.getElementById('nv-portada').hidden = true;
  document.getElementById('nv-partida').hidden = false;
  nvAjustaLienzo();
  nvGalaxiaMenu();
}
function nvCabecera(p) {
  const c = nvCamp(), f = nvEl('nv-fila');
  f.appendChild(nvEl('', tr('Aleación'))); f.appendChild(nvEl('', String(c.aleacion)));
  p.appendChild(f);
}
function nvGalaxiaMenu() {
  nvParar(); const camp = nvCamp();
  const lz = document.getElementById('nv-canvas'); lz.getContext('2d').clearRect(0, 0, lz.width, lz.height);   // sin restos de la última partida detrás
  if (!camp.faccion) { nvEligeFaccion(); return; }
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel nv-galaxia'); p.appendChild(nvEl('nv-titulo', tr('GALAXIA')));
  nvCabecera(p);
  const cv = document.createElement('canvas'); cv.className = 'nv-gal'; p.appendChild(cv);
  const info = nvEl('nv-carta nv-galinfo'); p.appendChild(info);
  const lanzar = nvEl('nv-boton', tr('Lanzar misión'), 'button');
  lanzar.onclick = () => { if (NV_GAL.sel && nvSectorAbierto(NV_GAL.sel)) { NVP.sector = NV_GAL.sel; nvMenu(); } };
  p.appendChild(lanzar);
  const cap = nvEl('nv-boton', tr('Nave capital'), 'button'); cap.onclick = nvNaveCapital; p.appendChild(cap);
  const fl = nvEl('nv-boton', tr('Flota'), 'button'); fl.onclick = nvFlotaMenu; p.appendChild(fl);   // flota-ui.js
  if (nvFrenteActivo() || nvTieneCosmeticos()) { const as = nvEl('nv-boton', tr('Aspecto de la nave'), 'button'); as.onclick = nvAspectoVentana; p.appendChild(as); }   // cosmeticos-ui.js
  if (nvFrenteActivo()) { const fr = nvEl('nv-boton', tr('Galaxia de la comunidad'), 'button'); fr.onclick = nvFrenteMenu; p.appendChild(fr); }
  const ay = nvEl('nv-boton', tr('Cómo se juega'), 'button'); ay.onclick = () => { if (!NVP.tuto) nvTutoTodo(); }; ay.prepend(nvIcono('ui', 'info', '#2f8cff', 26)); p.appendChild(ay);
  p.appendChild(nvControlSonido());
  const s = nvEl('nv-boton', tr('Salir'), 'button'); s.onclick = () => { cont.textContent = ''; nvSalir(); }; p.appendChild(s);
  nvInfo(p, 'galaxia');
  cont.appendChild(p);
  if (!NV_GAL.sel || !NVP.gal[NV_GAL.sel]) NV_GAL.sel = NVP.gal._base;
  const pinta = () => { nvPintaGalaxia(cv); nvInfoSector(info); lanzar.disabled = !nvSectorAbierto(NV_GAL.sel); };
  cv.onclick = ev => {
    const k = nvHexEnPunto(cv, ev); if (!k) return;
    if (k === NV_GAL.sel && nvSectorAbierto(k)) { lanzar.onclick(); return; }   // segundo toque: lanzar
    NV_GAL.sel = k; pinta();
  };
  requestAnimationFrame(pinta);   // con el panel ya en pantalla, para medir el ancho
  nvAlAbrirCampana(() => { if (nvFrenteActivo()) nvFrenteAlAbrir(); });   // flota-ui.js: el informe de la flota y, después, el parte de guerra
}
// Al empezar la campaña: tu facción decide los colores que vas pintando y dónde está tu enclave rebelde.
function nvEligeFaccion() {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ELIGE TU FACCIÓN')));
  p.appendChild(nvEl('nv-cdet', tr('Empiezas en un enclave rebelde, enfrente del territorio oficial de tu facción. Cada sector que liberes se pinta de tu color.')));
  for (const f of NV_FACCIONES) {
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', NV_FAC_COLOR[f]);
    b.appendChild(nvEl('nv-cnom', tr(NOVA_CASCOS.facciones[f].nombre)));
    b.appendChild(nvEl('nv-cdet', tr(NOVA_CASCOS.facciones[f].afinidad)));
    b.onclick = () => { nvCampFaccion(f); NV_GAL.sel = null; nvGalaxiaMenu(); };
    p.appendChild(b);
  }
  const s = nvEl('nv-boton', tr('Salir'), 'button'); s.onclick = () => { cont.textContent = ''; nvSalir(); }; p.appendChild(s);
  nvInfo(p, 'faccion');
  cont.appendChild(p);
}
function nvSectores() { return Object.keys(NVP.gal).filter(k => k[0] !== '_'); }
// Geometría: hexágonos con punta arriba; el decágono entero cabe a lo ancho del lienzo.
function nvGalGeo(cv) {
  let mx = 1, my = 1; for (const k of nvSectores()) { mx = Math.max(mx, Math.abs(NVP.gal[k].x)); my = Math.max(my, Math.abs(NVP.gal[k].y)); }
  const W = cv.clientWidth || 480, s = W / (2 * mx + 2);
  return { W, H: s * (2 * my + 2.2), s, cx: W / 2, cy: s * (my + 1.1) };
}
function nvHexPix(g, h) { return [g.cx + g.s * h.x, g.cy + g.s * h.y]; }
function nvHexEnPunto(cv, ev) {
  const g = nvGalGeo(cv), b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
  let mejor = null, md = 1e9;
  for (const k of nvSectores()) { const [hx, hy] = nvHexPix(g, NVP.gal[k]), d = Math.hypot(hx - x, hy - y); if (d < md) { md = d; mejor = k; } }
  return md < g.s ? mejor : null;
}
function nvColorDueno(d) { return d === 'rebelde' ? '#8a90b8' : NV_FAC_COLOR[d] || '#8a90b8'; }
function nvPintaGalaxia(cv) {
  const g = nvGalGeo(cv), dpr = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d'), camp = nvCamp();
  cv.style.height = g.H + 'px'; cv.width = Math.round(g.W * dpr); cv.height = Math.round(g.H * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, g.W, g.H);
  for (const k of nvSectores()) nvPintaSector(c, g, k, camp.libres.includes(k), nvSectorAbierto(k));
}
// La palabra BASE o la M de Microblizz en el centro del hexágono
function nvRotuloSector(c, g, s, x, y, libre) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = '#1a0f2e'; c.lineWidth = 3;
  if (s.base) { c.font = `800 ${Math.round(g.s * 0.5)}px 'Baloo 2', sans-serif`; c.strokeText(tr('BASE'), x, y); c.fillText(tr('BASE'), x, y); }
  else if (s.dueno === 'microblizz' && !libre) { c.font = `800 ${Math.round(g.s * 0.62)}px 'Baloo 2', sans-serif`; c.strokeText('M', x, y); c.fillText('M', x, y); }
}
// Un hexágono del mapa: color de su dueño (apagado si aún no puedes atacarlo), la base o la M de Microblizz, y su peligro en puntos
function nvPintaSector(c, g, k, libre, abierto) {
  const s = NVP.gal[k], [x, y] = nvHexPix(g, s);
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, r = g.s * 0.95; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.closePath();
  c.globalAlpha = libre ? 1 : abierto ? 0.8 : 0.55; c.fillStyle = nvColorDueno(nvDuenoActual(k)); c.fill(); c.globalAlpha = 1;
  if (!libre && !abierto) { c.fillStyle = 'rgba(6,10,30,.25)'; c.fill(); }   // niebla: se ve de quién es, pero más apagado
  c.lineWidth = k === NV_GAL.sel ? 4 : libre ? 2.5 : 1.5; c.strokeStyle = k === NV_GAL.sel ? '#fff' : '#1a0f2e'; c.stroke();
  nvRotuloSector(c, g, s, x, y, libre);
  if (!abierto || libre) return;
  for (let i = 0; i < s.peligro; i++) {   // peligro: puntos bajo el centro, solo donde puedes atacar
    c.beginPath(); c.arc(x + (i - (s.peligro - 1) / 2) * g.s * 0.24, y + g.s * 0.45, g.s * 0.09, 0, 6.283); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1a0f2e'; c.stroke();
  }
}
function nvNombreDueno(d) { return d === 'rebelde' ? tr('Territorio rebelde sin reclamar') : d === 'microblizz' ? tr('Núcleo de Microblizz') : tr('Territorio de') + ' ' + tr(NOVA_CASCOS.facciones[d].nombre); }
function nvInfoSector(box) {
  const k = NV_GAL.sel, s = NVP.gal[k], T = NV_TIPOS_SECTOR[s.tipo], camp = nvCamp(), libre = camp.libres.includes(k);
  box.textContent = ''; box.style.setProperty('--col', nvColorDueno(nvDuenoActual(k)));
  box.appendChild(nvEl('nv-ctipo', s.base ? tr('Tu base rebelde') : libre ? tr('Liberado') : nvNombreDueno(s.dueno)));
  box.appendChild(nvEl('nv-cnom', tr(T.nombre) + (s.base ? '' : ' · ' + tr('Peligro') + ' ' + s.peligro + '/5')));
  box.appendChild(nvEl('nv-cdet', tr(T.txt)));
  const estado = libre ? (s.base ? tr('Puedes entrenar aquí cuando quieras') : tr('Liberado: puedes volver a jugarlo')) : nvSectorAbierto(k) ? tr('Gana la misión para liberarlo y abrir sus vecinos') : tr('Bloqueado: libera antes un sector vecino');
  box.appendChild(nvEl('nv-cdet', estado));
  if (!s.base && s.peligro > 1) box.appendChild(nvEl('nv-cdet', tr('Enemigos más duros y aleación') + ' ×' + (1 + 0.3 * (s.peligro - 1)).toFixed(1)));
}
// Nave capital: las mejoras que se quedan entre misiones.
function nvNaveCapital() {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('NAVE CAPITAL')));
  nvCabecera(p);
  const camp = nvCamp();
  p.appendChild(nvEl('nv-cdet', tr('Misiones') + ': ' + camp.misiones + ' · ' + tr('Victorias') + ': ' + camp.victorias + ' · ' + tr('Sectores liberados') + ': ' + (camp.libres.length - 1)));
  for (const m of NV_CAPITAL) {
    const k = nvNivelCapital(m.id), tope = k >= m.max, coste = tope ? 0 : m.coste(k);
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', '#ffd93d');
    b.appendChild(nvEl('nv-ctipo', tr('Nivel') + ' ' + k + '/' + m.max));
    b.appendChild(nvEl('nv-cnom', tr(m.nombre)));
    b.appendChild(nvEl('nv-cdet', tr(m.txt)));
    b.appendChild(nvEl('nv-cdet', tope ? tr('Al máximo') : tr('Mejorar') + ': ' + coste + ' ' + tr('de aleación')));
    b.disabled = tope || camp.aleacion < coste;
    nvConIcono(b, 'sis', { nucleo: 'mejora', hangar: 'casco', sensores: 'iman', arsenal: 'fusion', astillero: 'dano', academia: 'mejora' }[m.id], '#ffd93d', 48);
    b.onclick = () => { if (nvMejoraCapital(m.id)) nvNaveCapital(); };
    p.appendChild(b);
  }
  const ar = nvEl('nv-boton', tr('Arsenal') + ' · ' + tr('retirar y potenciar armas'), 'button'); ar.onclick = nvArsenal; p.appendChild(ar);
  const v = nvEl('nv-boton', tr('Volver a la galaxia'), 'button'); v.onclick = nvGalaxiaMenu; p.appendChild(v);
  nvInfo(p, 'capital');
  cont.appendChild(p);
}

;
// Fans of Nova · Pantalla de retos: tres tabs (diarias, semanales, logros) con su barra y el botón de cobrar.
// Usa NV_RETOS (retos.js, que se apoya en core/js/sistema/retos-ligero.js) y la ventana común de menu.js.
'use strict';
const NV_RETOS_TABS = [['d', 'DIARIAS'], ['s', 'SEMANALES'], ['l', 'LOGROS']];
function nvRetos(tab) {
  tab = tab || 'd';
  const c = nvVentana(tr('RETOS')), cab = nvEl('nv-ret-tabs');
  for (const [p, t] of NV_RETOS_TABS) {
    const n = NV_RETOS.listos(p), b = nvEl('btn-ghost ol' + (p === tab ? ' nv-ret-act' : ''), tr(t) + (n ? ' (' + n + ')' : ''), 'button');
    b.onclick = () => nvRetos(p); cab.appendChild(b);
  }
  c.appendChild(cab);
  const caja = nvEl('nv-ret-lista');
  for (const m of NV_RETOS.lista(tab)) {
    const fila = nvEl('nv-ret' + (m.cobrada ? ' nv-ret-hecho' : '')), barra = nvEl('nv-ret-barra'), relleno = nvEl('nv-ret-rell');
    relleno.style.width = Math.round(100 * m.prog / m.goal) + '%'; barra.appendChild(relleno);
    barra.appendChild(nvEl('nv-ret-num', m.prog.toLocaleString() + ' / ' + m.goal.toLocaleString()));
    const txt = nvEl('nv-ret-txt'); txt.appendChild(nvEl('', tr(m.txt))); txt.appendChild(barra);
    const premio = nvEl('btn-ghost ol nv-ret-cobra', m.cobrada ? '✓' : String(m.r), 'button');
    premio.disabled = !m.listo || m.cobrada; premio.title = tr('Aleación');
    premio.onclick = () => { if (NV_RETOS.cobrar(tab, m.id)) { play('crown'); nvRetos(tab); nvPintaMenu(); } };
    fila.appendChild(txt); fila.appendChild(premio); caja.appendChild(fila);
  }
  c.appendChild(caja);
  c.appendChild(nvEl('nv-ver', tab === 'd' ? tr('Se renuevan cada día. Los premios son de aleación.') : tab === 's' ? tr('Se renuevan cada lunes. Los premios son de aleación.') : tr('Se miden con toda tu campaña. Los premios son de aleación.'), 'p'));
}

;
// Fans of Nova · Pantallas de la galaxia de la comunidad: el mapa común de la semana, la clasificación, tu patrón (y cambiarlo)
// y el parte de guerra al empezar la semana. Datos y reglas en frente-nova.js; el sistema común, en core/js/sistema/frente.js.
'use strict';

// Pinta un mapa común con sus dueños (la misma rejilla que la campaña, sin niebla ni selección).
function nvFrentePinta(cv, est) {
  const ids = Object.keys(est.duenos);
  let mx = 1, my = 1; for (const k of ids) { mx = Math.max(mx, Math.abs(est.gal[k].x)); my = Math.max(my, Math.abs(est.gal[k].y)); }
  const W = cv.clientWidth || 480, s = W / (2 * mx + 2), H = s * (2 * my + 2.2), dpr = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d');
  cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const patron = nvPatron();
  for (const k of ids) {
    const h = est.gal[k], x = W / 2 + s * h.x, y = s * (my + 1.1) + s * h.y, dueno = est.duenos[k];
    c.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.95); }
    c.closePath(); c.globalAlpha = dueno === patron ? 1 : 0.7; c.fillStyle = nvColorDueno(dueno); c.fill(); c.globalAlpha = 1;
    c.lineWidth = dueno === patron ? 2.5 : 1.2; c.strokeStyle = '#1a0f2e'; c.stroke();
  }
}
function nvFrenteFilaRanking(caja, est) {
  est.ranking.forEach((x, i) => {
    const f = nvEl('nv-fila'); f.style.color = NV_FAC_COLOR[x.faccion];
    f.appendChild(nvEl('', (i + 1) + '. ' + tr(NOVA_CASCOS.facciones[x.faccion].nombre) + (x.faccion === nvPatron() ? ' · ' + tr('tu patrón') : '')));
    f.appendChild(nvEl('', x.casillas + ' ' + tr('sectores')));
    caja.appendChild(f);
  });
}

// ---------- la pantalla principal ----------
// Se pinta en seguida con lo que haya y, si llegan los puntos de todos del servidor, se vuelve a pintar (una vez)
function nvFrenteMenu(yaBajado) {
  if (!yaBajado && nvFrenteEnRed()) { nvFrenteEnvia(); nvFrenteBaja(nvFrente().semana).then(d => { if (d && document.querySelector('.nv-frente')) nvFrenteMenu(true); }); }
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const est = nvFrenteHoy(), f = nvFrente(), p = nvEl('nv-panel nv-frente');
  p.appendChild(nvEl('nv-titulo', tr('GALAXIA DE LA COMUNIDAD')));
  nvCabecera(p);
  const hoy = (new Date().getDay() + 6) % 7, quedan = 6 - hoy;
  p.appendChild(nvEl('nv-cdet', tr('El mapa se recalcula cada día con los puntos de tu facción. La semana se cierra el domingo.') + ' ' +
    (quedan ? tr('Quedan {n} días.', { n: quedan }) : tr('Hoy es el último día.'))));
  const cv = document.createElement('canvas'); cv.className = 'nv-gal'; p.appendChild(cv);
  nvFrenteFilaRanking(p, est);
  p.appendChild(nvEl('nv-cdet', tr('Tus puntos esta semana') + ': ' + nvFrenteMisPuntos(f.aportes) + ' · ' + tr('Cada misión de campaña suma a tu patrón.')));
  nvColeccionFila(p);   // cosmeticos-ui.js
  if (nvTieneCosmeticos()) { const as = nvEl('nv-boton', tr('Aspecto de la nave'), 'button'); as.onclick = nvAspectoVentana; p.appendChild(as); }
  const cambia = nvEl('nv-boton', tr('Cambiar de patrón'), 'button'); cambia.onclick = () => nvFrenteVentanaPatron(est); p.appendChild(cambia);
  const vuelve = nvEl('nv-boton', tr('Volver a la galaxia'), 'button'); vuelve.onclick = nvGalaxiaMenu; p.appendChild(vuelve);
  p.appendChild(nvEl('nv-cdet', nvFrenteDeRed(f.semana) ? tr('Con los puntos de todos los pilotos.') : tr('Sin conexión: el resto de pilotos los simula la IA en tu aparato.')));
  cont.appendChild(p);
  requestAnimationFrame(() => nvFrentePinta(cv, est));
}

// ---------- cambiar de patrón ----------
function nvFrenteVentanaPatron(est) {
  const c = nvVentana(tr('CAMBIAR DE PATRÓN'));
  c.appendChild(nvEl('nv-cdet', tr('Una facción que va perdiendo necesita pilotos y te acepta casi gratis; la que va ganando te cobra muy caro.')));
  const l = nvEl('opt-list');
  for (const x of est.ranking) {
    const precio = nvFrentePrecio(x.faccion, est), suyo = x.faccion === nvPatron();
    const b = nvEl('btn-ghost ol', suyo ? tr('TU PATRÓN') : precio + ' ' + tr('Aleación'), 'button');
    b.disabled = suyo || nvCamp().aleacion < precio;
    b.onclick = () => { if (nvFrenteCambia(x.faccion, est)) { play('select'); nvCierraVentana(); nvFrenteMenu(); } };
    const f = nvEl('nv-fila'); f.style.color = NV_FAC_COLOR[x.faccion];
    f.appendChild(nvEl('', tr(NOVA_CASCOS.facciones[x.faccion].nombre))); f.appendChild(b); l.appendChild(f);
  }
  c.appendChild(l);
}

// ---------- el parte de guerra (sale solo al empezar la semana) ----------
// Con cuenta, antes baja los puntos de todos de la semana pasada, para que el parte diga lo mismo a todos
function nvFrenteAlAbrir() {
  const f = nvFrente(), sale = () => { if (nvFrenteParte()) nvFrenteVentanaParte(); };
  nvFrenteEnvia();
  if (f.previa && !f.previa.cobrada && nvFrenteEnRed()) nvFrenteBaja(f.previa.semana).then(sale); else sale();
}
function nvFrenteVentanaParte() {
  const parte = nvFrenteParte(); if (!parte) return;
  const c = nvVentana(tr('PARTE DE GUERRA'));
  c.appendChild(nvEl('nv-cnom', tr('Ganó') + ' ' + tr(NOVA_CASCOS.facciones[parte.ganadora].nombre)));
  const cv = document.createElement('canvas'); cv.className = 'nv-gal nv-gal-parte'; c.appendChild(cv);
  parte.est.ranking.slice(0, 3).forEach((x, i) => c.appendChild(nvEl('nv-cdet', (i + 1) + '. ' + tr(NOVA_CASCOS.facciones[x.faccion].nombre) + ' · ' + x.casillas + ' ' + tr('sectores'))));
  c.appendChild(nvEl('nv-cdet', tr('Tus puntos') + ': ' + parte.mios + ' · ' + tr('Aleación') + ': +' + parte.aleacion));
  if (parte.cosmetico) c.appendChild(nvEl('nv-cdet', tr('Cosmético de la facción ganadora') + ': ' + tr(NV_FRENTE_NOMBRE[NV.Cosmeticos.parte(parte.cosmetico).pieza]) + ' · ' + tr(NOVA_CASCOS.facciones[parte.ganadora].nombre)));
  if (parte.extra) c.appendChild(nvEl('nv-cdet', tr('Ya tenías sus tres cosméticos') + ': +' + parte.extra + ' ' + tr('Aleación')));
  nvParteVista(c, parte);   // cosmeticos-ui.js: la pieza nueva puesta en tu nave
  const ok = nvEl('btn-big ol nv-ok', tr('RECOGER'), 'button');
  ok.onclick = () => { nvFrenteCobra(parte); play('crown'); nvCierraVentana(); nvGalaxiaMenu(); };
  c.appendChild(ok);
  requestAnimationFrame(() => nvFrentePinta(cv, parte.est));
}
const NV_FRENTE_NOMBRE = { pintura: 'Pintura de nave', estela: 'Estela de motor', emblema: 'Emblema del casco' };

;
// Fans of Nova · Pantallas de los cosméticos de la galaxia de la comunidad: la ventana «Aspecto de la nave» (elegir pintura, estela y
// emblema, mezclando facciones, con la nave de muestra en marcha), la fila «Tu colección» de 27 casillas (las que faltan, en silueta) y la
// vista previa del parte de guerra. Reglas en dominio/cosmeticos.js (NV.Cosmeticos); el dibujo, en cosmeticos-dibujo.js.
'use strict';
const NV_COSM_NOMBRE = { pintura: 'Pintura', estela: 'Estela', emblema: 'Emblema' };
const nvMiFrente = () => nvCamp().frente || { cosmeticos: [] };
const nvTieneCosmeticos = () => (nvMiFrente().cosmeticos || []).length > 0;

// ---------- la casilla de un cosmético: la pieza dibujada con su facción, o su silueta si no la tienes ----------
function nvCosmeticoIcono(id, tiene, tam) {
  const { fac, pieza } = NV.Cosmeticos.parte(id), cv = document.createElement('canvas'), d = tam * 2, c = cv.getContext('2d'), col = NV_FAC_COLOR[fac];
  cv.width = cv.height = d; cv.style.width = cv.style.height = tam + 'px'; c.scale(d / 64, d / 64);
  if (pieza === 'emblema') NV_ICONOS.faccion[fac](c, col);
  else if (pieza === 'pintura') { c.save(); c.beginPath(); c.arc(32, 32, 28, 0, 6.283); c.fillStyle = '#5a63a8'; c.fill(); c.clip(); c.translate(32, 32); c.scale(0.4, 0.4); NV_PINTURAS[fac](c, col); c.restore(); c.beginPath(); c.arc(32, 32, 28, 0, 6.283); c.lineWidth = 3; c.strokeStyle = NV_TINTA; c.stroke(); }
  else { const S = { t: 0 }; [[18, 48, 1.5, 0.5], [32, 32, 2, 0.75], [46, 16, 2.5, 1]].forEach(([x, y, e, a], i) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(e, e); NV_ESTELAS[fac](c, col, i + 1, S); c.restore(); }); }
  if (!tiene) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(20,24,60,.55)'; c.fillRect(0, 0, d, d); }
  return cv;
}

// El cuadro de la nave de muestra en lonchas (pantalla-3d.js) con la pintura y el emblema que se le pasan: girando despacio o, si lleva estela, quieta de cara con su rastro detrás. false si faltan PNG (se dibuja en 2D)
function nvAspecto3dCuadro(c, S, W, H) {
  const o = { cx: W / 2, cy: H / 2, lado: H, casco: S.casco, rango: S.nave.rango, giro: S.lleva.estela ? 0 : NV.Expositor.giro(S.t), aspecto: nvAspecto3d(S.lleva) };
  if (!NV.Pantalla3d.exhibe(c, o)) return false;
  NV.Pantalla3d.estela(c, S, o);
  return true;
}

// ---------- la nave de muestra con el aspecto que se le pase, en marcha mientras el lienzo siga en pantalla ----------
function nvAspectoVista(cv, aspecto) {
  const W = cv.width = 360, H = cv.height = 240, c = cv.getContext('2d'), t0 = performance.now();
  const S = { casco: NVP.casco, lleva: aspecto, estelaP: [], t: 0, estado: 'juego', nave: { x: 0, y: 0, ang: 0, vx: 0, vy: -200, rango: 1, escala: 0.55, armas: [], esc: null, golpeado: 0 } };
  const cuadro = () => {
    if (!cv.isConnected) { if (nvGraficos3d()) NV.Pantalla3d.suelta(); return; }
    S.t = (performance.now() - t0) / 1000; S.nave.y = -200 * S.t;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    if (nvGraficos3d() && nvAspecto3dCuadro(c, S, W, H)) { requestAnimationFrame(cuadro); return; }
    c.translate(W / 2, H * 0.42 - S.nave.y);
    nvDibujaNave(c, S);
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  return S;
}

// ---------- «Aspecto de la nave»: una fila por pieza con «Ninguno» y lo que tienes ----------
function nvAspectoVentana() {
  const f = nvMiFrente(), c = nvVentana(tr('ASPECTO DE LA NAVE'));
  const cv = document.createElement('canvas'); cv.className = 'nv-aspecto'; c.appendChild(cv);
  const S = nvAspectoVista(cv, NV.Cosmeticos.lleva(f, NV_FRENTE.cosmeticos));
  c.appendChild(nvEl('nv-cdet', tr('Solo cambian cómo se ve tu nave, nunca lo que hace. Se ganan en la galaxia de la comunidad.')));
  for (const pieza of NV_FRENTE.cosmeticos) {
    c.appendChild(nvEl('nv-cnom', tr(NV_COSM_NOMBRE[pieza])));
    const fila = nvEl('nv-cosm-fila');
    const pinta = () => fila.querySelectorAll('button').forEach(b => b.classList.toggle('sel', (b.dataset.id || null) === S.lleva[pieza]));
    const opcion = (id, cont) => {
      const b = nvEl('nv-cosm', undefined, 'button'); if (id) b.dataset.id = id; b.appendChild(cont);
      b.onclick = () => { if (NV.Cosmeticos.pon(f, pieza, id)) { nvCampGuarda(); play('select'); } S.lleva = NV.Cosmeticos.lleva(f, NV_FRENTE.cosmeticos); S.estelaP.length = 0; pinta(); };
      fila.appendChild(b);
    };
    opcion(null, nvEl('', tr('Ninguno')));
    for (const fac of NV_FACCIONES) { const id = NV.Cosmeticos.id(fac, pieza); if (NV.Cosmeticos.tiene(f, id)) opcion(id, nvCosmeticoIcono(id, true, 40)); }
    c.appendChild(fila); pinta();
  }
  c.appendChild(nvEl('nv-cdet', tr('Tu colección') + ': ' + NV.Cosmeticos.cuenta(f, NV_FACCIONES, NV_FRENTE.cosmeticos) + ' / ' + NV_FACCIONES.length * NV_FRENTE.cosmeticos.length));
}

// ---------- «Tu colección» en la galaxia de la comunidad: 9 facciones × 3 piezas ----------
function nvColeccionFila(p) {
  const f = nvMiFrente(), filas = NV.Cosmeticos.coleccion(f, NV_FACCIONES, NV_FRENTE.cosmeticos);
  p.appendChild(nvEl('nv-cnom', tr('Tu colección') + ' · ' + NV.Cosmeticos.cuenta(f, NV_FACCIONES, NV_FRENTE.cosmeticos) + ' / ' + filas.length * NV_FRENTE.cosmeticos.length));
  const rej = nvEl('nv-coleccion');
  NV_FRENTE.cosmeticos.forEach((pieza, j) => filas.forEach(fila => {
    const x = fila[j], cas = nvEl('nv-cosm-cas' + (x.puesto ? ' sel' : ''));
    cas.title = tr(NOVA_CASCOS.facciones[x.fac].nombre) + ' · ' + tr(NV_COSM_NOMBRE[pieza]);
    cas.appendChild(nvCosmeticoIcono(x.id, x.tiene, 30)); rej.appendChild(cas);
  }));
  p.appendChild(rej);
  p.appendChild(nvEl('nv-cdet', tr('Cada semana que gana tu patrón te llevas una pieza suya. Para completar otras facciones, cambia de patrón.')));
}

// ---------- el parte de guerra: la pieza que acabas de ganar, puesta en tu nave ----------
function nvParteVista(c, parte) {
  if (!parte.cosmetico) return;
  const pieza = NV.Cosmeticos.parte(parte.cosmetico).pieza, aspecto = NV.Cosmeticos.lleva(nvMiFrente(), NV_FRENTE.cosmeticos);
  aspecto[pieza] = parte.cosmetico;
  const cv = document.createElement('canvas'); cv.className = 'nv-aspecto nv-aspecto-parte'; c.appendChild(cv);
  nvAspectoVista(cv, aspecto);
}

;
// Fans of Nova · Pantallas de la flota: la pantalla FLOTA (reclutar, poner a minar en un sector liberado, subir de nivel, mejoras y
// recoger) y el informe «Mientras estabas fuera» al abrir la campaña. Reglas en dominio/flota.js; datos y guardado en flota-nova.js.
'use strict';
const NV_TIPO_NOMBRE = k => tr((NV_TIPOS_SECTOR[k] || {}).nombre || k);

// El dibujo de una nave de la flota: la nave de su facción, pequeña (hasta que haya retratos propios)
function nvFlotaIcono(fac, tam) {
  const cv = document.createElement('canvas'), d = tam * 2, c = cv.getContext('2d'), casco = (NOVA_FACCIONES[fac] && NOVA_FACCIONES[fac].nave && NOVA_FACCIONES[fac].nave.casco) || fac;
  cv.width = cv.height = d; cv.style.width = cv.style.height = tam + 'px';
  const im = NOVA_PIEZAS.cascos[casco] && nvNaveImagen(casco, 0);
  if (NOVA_PIEZAS.cascos[casco] && nvGraficos3d() && NV.Pantalla3d.miniatura(cv, casco, 1)) return cv;   // pantalla-3d.js: la nave en lonchas, quieta
  if (im) c.drawImage(im, NV_SOMBRA_L * 0.3, NV_SOMBRA_L * 0.3, NV_SOMBRA_L * 0.4, NV_SOMBRA_L * 0.4, 0, 0, d, d);
  else { c.beginPath(); c.arc(d / 2, d / 2, d * 0.4, 0, 6.283); c.fillStyle = NV_FAC_COLOR[fac]; c.fill(); }
  return cv;
}

// ---------- la pantalla FLOTA ----------
function nvFlotaMenu() {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('FLOTA')));
  nvCabecera(p);
  const fl = nvFlota(), ahora = nvFlotaAhora(), pend = NV.Flota.pendiente(fl, ahora, NOVA_FLOTA);
  p.appendChild(nvEl('nv-cdet', tr('Tus naves minan aleación en los sectores que has liberado mientras no juegas. La bodega se llena en {h} horas.', { h: NV.Flota.topeHoras(fl, NOVA_FLOTA) })));
  p.appendChild(nvEl('nv-cdet', tr('Trabajando') + ': ' + NV.Flota.trabajando(fl).length + ' / ' + NV.Flota.maxNaves(fl, NOVA_FLOTA) + (pend.llena ? ' · ' + tr('Bodega llena') : '')));
  const rec = nvEl('btn-big ol nv-ok', tr('RECOGER') + ' · ' + (pend.total.aleacion || 0) + ' ' + tr('Aleación'), 'button');
  rec.disabled = !pend.total.aleacion;
  rec.onclick = () => { nvFlotaRecoge(); play('crown'); nvFlotaMenu(); };
  p.appendChild(rec);
  for (const n of nvFlotaCandidatas()) p.appendChild(nvFlotaCarta(n, fl, pend));
  p.appendChild(nvEl('nv-cdet', tr('Patrullar y Escoltar: próximamente.')));
  nvFlotaMejoras(p, fl);
  const v = nvEl('nv-boton', tr('Volver a la galaxia'), 'button'); v.onclick = nvGalaxiaMenu; p.appendChild(v);
  cont.appendChild(p);
}
function nvFlotaCarta(n, fl, pend) {
  const b = nvEl('nv-carta nv-flota'), N = fl.naves[n.id], c = nvCamp();
  b.style.setProperty('--col', NV_FAC_COLOR[n.fac]);
  b.appendChild(nvEl('nv-cnom', tr(nvFlotaNombre(n.unidad)) + (N ? ' · ' + tr('Nivel') + ' ' + N.nivel : '')));
  const botones = nvEl('nv-flota-bot');
  const boton = (txt, fn, no) => { const x = nvEl('btn-ghost ol', txt, 'button'); x.disabled = !!no; x.onclick = () => { if (fn()) { play('select'); nvFlotaMenu(); } }; botones.appendChild(x); };
  if (!N) {
    const p = NV.Flota.costeRecluta(fl, NOVA_FLOTA);
    b.appendChild(nvEl('nv-cdet', tr('Sin reclutar')));
    boton(p ? tr('Reclutar') + ' · ' + p : tr('Reclutar gratis'), () => nvFlotaRecluta(n.id), c.aleacion < p);
  } else {
    b.appendChild(nvEl('nv-cdet', N.trabajo ? tr('Minando en') + ' ' + NV_TIPO_NOMBRE(N.tipo) + ' · ' + ((pend.naves[n.id] || {}).cantidad || 0) + ' ' + tr('Aleación') : tr('En el hangar')));
    if (N.trabajo) boton(tr('Retirar'), () => nvFlotaAsigna(n.id, null));
    else boton(tr('Minar'), () => { nvFlotaEligeSector(n.id); return false; }, NV.Flota.trabajando(fl).length >= NV.Flota.maxNaves(fl, NOVA_FLOTA));
    const k = NV.Flota.costeNivel(N, NOVA_FLOTA);
    boton(k === null ? tr('Al máximo') : tr('Subir nivel') + ' · ' + k, () => nvFlotaSubeNivel(n.id), k === null || c.aleacion < k);
  }
  b.appendChild(botones);
  b.prepend(nvFlotaIcono(n.fac, 44));
  return b;
}
// Elegir en qué sector liberado mina: cada uno con lo que rinde su tipo
function nvFlotaEligeSector(id) {
  const c = nvVentana(tr('¿DÓNDE MINA?')), l = nvEl('opt-list');
  for (const s of nvFlotaSectores()) {
    const b = nvEl('btn-ghost ol', NV_TIPO_NOMBRE(s.tipo) + ' ' + s.id + (s.rinde !== 1 ? ' · ×' + s.rinde : ''), 'button');
    b.onclick = () => { if (nvFlotaAsigna(id, s.id)) play('select'); nvCierraVentana(); nvFlotaMenu(); };
    l.appendChild(b);
  }
  c.appendChild(nvEl('nv-cdet', tr('Los cinturones de asteroides rinden más y los pecios, menos.')));
  c.appendChild(l);
}
const NV_FLOTA_MEJORAS = { bodega: ['Bodega', 'Más horas hasta llenarse'], velocidad: ['Velocidad de minado', 'Todas las naves producen más'], naves: ['Hangar de la flota', 'Más naves trabajando a la vez'] };
function nvFlotaMejoras(p, fl) {
  p.appendChild(nvEl('nv-cnom', tr('Mejoras de la flota')));
  for (const m in NV_FLOTA_MEJORAS) {
    const k = NV.Flota.nivel(fl, m), coste = NV.Flota.coste(fl, m, NOVA_FLOTA), [nombre, txt] = NV_FLOTA_MEJORAS[m];
    const b = nvEl('nv-carta', '', 'button'); b.style.setProperty('--col', '#ffd93d');
    b.appendChild(nvEl('nv-ctipo', tr('Nivel') + ' ' + k + '/' + NOVA_FLOTA.mejoras[m].max));
    b.appendChild(nvEl('nv-cnom', tr(nombre)));
    b.appendChild(nvEl('nv-cdet', tr(txt)));
    b.appendChild(nvEl('nv-cdet', coste === null ? tr('Al máximo') : tr('Mejorar') + ': ' + coste + ' ' + tr('de aleación')));
    b.disabled = coste === null || nvCamp().aleacion < coste;
    b.onclick = () => { if (nvFlotaMejora(m)) { play('select'); nvFlotaMenu(); } };
    p.appendChild(b);
  }
}

// ---------- el informe al abrir la campaña ----------
// Primero pide la hora del servidor; si llevas más de una hora fuera y hay algo, sale el informe; si no, sigue `luego` (el parte de
// guerra), que también sale después de recoger porque recoger vuelve a abrir la galaxia.
function nvAlAbrirCampana(luego) {
  HORA.sincroniza().then(() => {
    if (!document.querySelector('.nv-galaxia')) return;   // mientras llegaba la hora se fue a otra pantalla: ya saldrá al volver
    const inf = nvFlotaAlVolver(nvFlotaAhora());
    nvCampGuarda();
    if (inf) nvFlotaInforme(inf); else luego();
  });
}
function nvFlotaInforme(inf) {
  const c = nvVentana(tr('TU FLOTA'));
  const h = Math.floor(inf.fuera / 3600000);
  c.appendChild(nvEl('nv-cnom', tr('Tu flota ha minado {n} de aleación', { n: inf.total.aleacion })));
  c.appendChild(nvEl('nv-cdet', tr('Has estado fuera {h} horas.', { h }) + (inf.llena ? ' ' + tr('La bodega ya estaba llena: con una visita al día basta.') : '')));
  if (nvFrenteActivo()) {
    const est = nvFrenteHoy(), i = est.ranking.findIndex(x => x.faccion === nvPatron()), quedan = 6 - (new Date().getDay() + 6) % 7;
    if (i >= 0) c.appendChild(nvEl('nv-cdet', tr('Galaxia de la comunidad') + ': ' + tr(NOVA_CASCOS.facciones[nvPatron()].nombre) + ' ' + tr('va {p}.ª', { p: i + 1 }) + ' · ' + (quedan ? tr('Quedan {n} días.', { n: quedan }) : tr('Hoy es el último día.'))));
  }
  const ok = nvEl('btn-big ol nv-ok', tr('RECOGER TODO'), 'button');
  ok.onclick = () => { nvFlotaRecoge(); play('crown'); nvCierraVentana(); nvGalaxiaMenu(); };   // la galaxia vuelve a abrir y sigue con el parte
  c.appendChild(ok);
}

;
// Fans of Nova · MENÚ PRINCIPAL: la portada como la del resto de la serie (logo, CAMPAÑA, nave capital, novedades, opciones y
// «Cómo se juega»), con la ventana de OPCIONES (sonido, idioma, cuenta, empezar de cero) y la de NOVEDADES, que sale sola
// la primera vez que se abre una versión nueva. Usa los estilos comunes de core/css/menus.css (btn-big, btn-ghost, opt-row…).
'use strict';
const NV_NEWS_CLAVE = 'nova-novedades-vista';

// Una ventana encima de todo (la misma tarjeta que las de core). Devuelve la tarjeta para rellenarla.
function nvVentana(titulo) {
  nvCierraVentana();
  const v = nvEl('screen modal'); v.id = 'nv-ventana';
  const c = nvEl('modal-card nv-ventana');
  const x = nvEl('nv-cerrar', '', 'button'); x.setAttribute('aria-label', tr('Cerrar')); x.textContent = '×'; x.onclick = nvCierraVentana;
  c.appendChild(x); c.appendChild(nvEl('ol', titulo, 'h3'));
  v.appendChild(c); v.onclick = e => { if (e.target === v) nvCierraVentana(); };
  document.getElementById('stage').appendChild(v);
  return c;
}
function nvCierraVentana() { const v = document.getElementById('nv-ventana'); if (v) v.remove(); }

// ---------- NOVEDADES ----------
function nvNovedades() {
  const c = nvVentana(tr('NOVEDADES') + ' · ' + NEWS[0].v), caja = nvEl('nv-news');
  const lista = (items, cls) => { const ul = nvEl(cls || '', undefined, 'ul'); for (const t of items || []) { const li = document.createElement('li'); li.innerHTML = tr(t); ul.appendChild(li); } return ul; };
  NEWS.forEach((n, i) => {
    if (i === 0) { caja.appendChild(nvEl('', tr('LO NUEVO'), 'h4')); caja.appendChild(lista(n.real)); caja.appendChild(nvEl('', tr('NOTAS DE MICROBLIZZ Y PHONY'), 'h4')); caja.appendChild(lista(n.joke, 'joke')); }
    else { caja.appendChild(nvEl('', tr('VERSIÓN') + ' ' + n.v, 'h4')); caja.appendChild(lista(n.real)); caja.appendChild(lista(n.joke, 'joke')); }
  });
  c.appendChild(caja);
  const ok = nvEl('btn-big ol nv-ok', tr('¡GENIAL!'), 'button'); ok.onclick = nvCierraVentana; c.appendChild(ok);
  try { localStorage.setItem(NV_NEWS_CLAVE, NEWS[0].v); } catch (e) { /* sin almacenamiento */ }
}
function nvNovedadesPendientes() { try { return NEWS.length && localStorage.getItem(NV_NEWS_CLAVE) !== NEWS[0].v; } catch (e) { return false; } }

// ---------- OPCIONES ----------
function nvOpciones() {
  const c = nvVentana(tr('OPCIONES')), l = nvEl('opt-list');
  const fila = (titulo, texto, ctrl) => { const f = nvEl('opt-row'), s = nvEl('', undefined, 'span'); s.appendChild(nvEl('', titulo, 'b')); if (texto) { s.appendChild(document.createElement('br')); s.appendChild(document.createTextNode(texto)); } f.appendChild(s); if (ctrl) f.appendChild(ctrl); l.appendChild(f); return f; };
  l.appendChild(OPCIONES.sonido({ efectos: [() => NV_SON.vol, v => { NV_SON.vol = v; nvSonGuarda(); }], musica: [() => NV_SON.mus, v => { NV_SON.mus = v; nvSonGuarda(); }] }));   // las barras Efectos y Música de core
  const mudo = nvEl('btn-ghost ol', '', 'button'), pintaMudo = () => { mudo.textContent = NV_SON.mudo ? tr('APAGADO') : tr('ENCENDIDO'); };
  mudo.onclick = () => { NV_SON.mudo = !NV_SON.mudo; nvSonGuarda(); pintaMudo(); }; pintaMudo();
  fila(tr('Sonido'), '', mudo);
  const banderas = nvEl('idioma-fl', undefined, 'span'); banderas.id = 'idioma-banderas';
  fila(tr('Idioma / Language'), tr('Automático: el del navegador. Al cambiarlo se recarga la página.'), banderas);
  if (window.filaCuenta) l.appendChild(window.filaCuenta);
  const graf = nvFilaGraficos(); if (graf) l.appendChild(graf);   // graficos-ui.js: 2D o 3D (solo con el flag nova-3d)
  const news = nvEl('btn-ghost ol', tr('VER'), 'button'); news.onclick = nvNovedades;
  fila(tr('Novedades'), tr('Lo nuevo de cada versión.'), news);
  const borra = nvEl('btn-ghost ol nv-peligro', tr('BORRAR'), 'button');
  borra.onclick = () => confirmBox(tr('¿EMPEZAR DE CERO?'), tr('Se borra tu campaña: la galaxia liberada, la aleación y las mejoras de la nave capital. No se puede deshacer.'), tr('BORRAR'), () => {
    try { localStorage.removeItem(NV_CAMP_CLAVE); localStorage.removeItem('nova-campana-1'); } catch (e) { /* nada que borrar */ }
    for (const k in SAVE) delete SAVE[k];
    Object.assign(SAVE, nvCampNueva(null)); nvCampGuarda();
    NVP.camp = null; NVP.gal = null; nvCierraVentana(); nvPintaMenu(); toast(tr('Campaña nueva.'), true);
  });
  fila(tr('Empezar de cero'), tr('Borra tu campaña de Nova.'), borra);
  c.appendChild(l);
  c.appendChild(nvEl('nv-ver', tr('Fans of Nova · versión') + ' ' + NEWS[0].v, 'p'));
  try { pintarBanderas(banderas)(); } catch (e) { /* sin banderas */ }
}

// ---------- la portada ----------
function nvPintaMenu() {
  const camp = nvCamp();
  document.getElementById('nv-b-capital').hidden = !camp.faccion;   // la nave capital llega al elegir facción
  const retos = document.getElementById('nv-b-retos'), n = NV_RETOS.listosTodos();
  retos.hidden = !camp.faccion; retos.textContent = tr('RETOS') + (n ? ' (' + n + ')' : '');
}
function nvMontaMenu() {
  const $id = id => document.getElementById(id);
  $id('nv-estado').innerHTML = tr('<b>La rebelión</b> contra <i>Microblizz</i>');
  $id('nv-jugar').textContent = tr('CAMPAÑA');
  $id('nv-b-capital').textContent = tr('NAVE CAPITAL');
  $id('nv-b-retos').textContent = tr('RETOS');
  $id('nv-b-novedades').textContent = tr('NOVEDADES');
  $id('nv-b-opciones').textContent = tr('OPCIONES');
  $id('nv-b-ayuda').textContent = tr('Cómo se juega');
  $id('nv-jugar').onclick = nvJugarCampana;
  $id('nv-b-capital').onclick = () => { nvJugarCampana(); nvNaveCapital(); };
  $id('nv-b-retos').onclick = () => nvRetos();
  $id('nv-b-novedades').onclick = nvNovedades;
  $id('nv-b-opciones').onclick = nvOpciones;
  $id('nv-b-ayuda').onclick = () => { if (!NVP.tuto) nvTutoTodo(); };
  nvPintaMenu();
}

;
// Fans of Nova · Portada del prototipo: el botón que abre el menú de naves y la partida (fase 1).
// Para pruebas: ?jugar=1 abre el menú; ?casco=caza|crucero|fragata empieza directo; &auto=1 pone al bot; &vel=4 acelera; &ff=150 adelanta la partida N segundos.
'use strict';
(function () {
  const portada = document.getElementById('nv-portada'), q = location.search;
  const b = document.getElementById('nv-jugar');
  nvMontaMenu();
  nvEntrada();
  nvCargaEnemigos();
  nvCargaArte(() => {   // el botón aparece cuando el arte está cargado (el menú enseña las naves)
    b.hidden = false;
    nvPortadaOpciones(q);
    nvPortadaArranca(q);
    nvPortadaPruebas(q);
  });
  portada.hidden = false;
})();
// Opciones de la dirección para pruebas: el bot, inmortal y la velocidad
function nvPortadaOpciones(q) {
  if (/[?&]auto=1/.test(q)) NVP.auto = true;
  if (/[?&]inmortal=1/.test(q)) NVP.inmortal = true;   // escenario de pruebas de rendimiento (con ?auto=1&casco=caza deja la partida sola)
  const v = /[?&]vel=(\d+)/.exec(q); if (v) NVP.vel = +v[1];
}
// Dónde empieza: una partida directa (?casco=), un menú, la galaxia, la nave capital o, con versión nueva, sus novedades
function nvPortadaArranca(q) {
  const c = /[?&]casco=(\w+)/.exec(q);
  if (c) { nvJugar(); document.getElementById('nv-paneles').textContent = ''; NVP.casco = c[1]; const k = /[?&]cap=(\w+)/.exec(q), o = /[?&]of=(\w+)/.exec(q); NVP.cap = k ? k[1] : 'progamer'; NVP.ofi = o ? o[1] : null; nvEmpieza(c[1], NVP.cap, NVP.ofi); }
  else if (/[?&]menu=capitan/.test(q)) { nvJugar(); nvMenuCapitan('caza'); }
  else if (/[?&]menu=oficial/.test(q)) { nvJugar(); nvMenuOficial('caza', 'bunny'); }
  else if (/[?&]jugar=1/.test(q)) nvJugar();
  else if (!/[?&](galaxia|capital|casco|menu)=/.test(q) && nvNovedadesPendientes()) setTimeout(nvNovedades, 500);   // versión nueva: sus novedades salen solas una vez
  else if (/[?&]galaxia=1/.test(q)) nvJugarCampana();
  else if (/[?&]capital=1/.test(q)) { nvJugarCampana(); nvNaveCapital(); }
}
// Solo pruebas: empezar en un rango (?rango=), en la estación (?estacion=1, &taller=1) o adelantar la partida (?ff=segundos)
function nvPortadaPruebas(q) {
  const S = NVP.S; if (!S) return;
  const rg = /[?&]rango=(\d+)/.exec(q);
  if (rg) nvPruebaRango(S, +rg[1]);
  if (/[?&]estacion=1/.test(q)) { S.estado = 'estacion'; S.est = { cd: 0 }; S.estTaller = /[?&]taller=1/.test(q) ? { sel: [] } : null; }
  const ff = /[?&]ff=(\d+)/.exec(q);
  if (ff) { NVP.auto = true; while (S.t < +ff[1] && S.estado !== 'derrota' && S.estado !== 'victoria') { if (S.estado === 'cartas') nvElegirCarta(S, 0); else if (S.estado === 'estacion') nvBotEstacion(S); else nvPaso(S, 1 / 30); } }
}
// Empezar en ese rango, con las ranuras llenas y sin morir
function nvPruebaRango(S, rango) {
  const n = S.nave; n.rango = rango; n.escala = nvEscalaRango(n.rango); n.r = 0.42 * n.rAncho * n.escala; n.hpMax = n.hp = 1e6; S.chat = nvUmbral(n.rango - 1); nvAjustaTamanos(S);
  const ps = ['railgun', 'flak', 'laser', 'lanzador', 'drones'];
  for (const sl of nvRanuras(n.rango, S)) if (!n.armas.some(w => w.slot === sl.id) && sl.cara !== 'popa' && sl.tipos.includes(ps[0]) || sl.tipos.includes(ps[1])) if (!n.armas.some(w => w.slot === sl.id)) { const pt = sl.tipos.filter(t => ps.includes(t))[0], cg = nvCargasDe(pt); n.armas.push(nvArmaNueva(sl, pt, cg[n.armas.length % cg.length])); }
}

