// Fans of Rumble · Arte pintado (ADR 084): cambia los dibujos hechos con código por las imágenes pintadas por Yoshi (img/pintado/).
// Se carga justo antes de js/21-arranque.js: ahí ya existen buildSprites, drawVector, buildBG y buildBridges.
// Solo con PINTADO.activo() (ajustes.js); si se apaga o se enciende con la partida abierta, se rehace todo (rehaz, al final).
// Lo que aún no tiene imagen se sigue viendo como siempre; cada imagen entra en cuanto se descarga.
'use strict';
const V2 = (() => {   // (se sigue llamando V2: lo usan animar.js y la demo v2)
  // personajes y edificios con imagen pintada: el nombre es el del dibujo (ART) y el archivo img/pintado/<nombre>.webp
  const SPRITES = [
    'bunny', 'squirrel', 'fox', 'beaver', 'meercat', 'junkcoon', 'mechavaca', 'vaca', 'huron', 'p_tower', 'p_base', 'p_rubble',
    'ceo', 'becario', 'starbot', 'fallen', 'e_tower', 'e_base', 'e_rubble',
  ];
  // retrato DE FRENTE de las cartas (regla de Daniel, 7-11-2026: siempre de cara, mirando recto y centrado): img/pintado/frente/<nombre>.webp
  const FRENTE = ['bunny', 'beaver', 'squirrel', 'fox', 'meercat', 'junkcoon', 'mechavaca', 'vaca', 'huron',
    'becario', 'starbot', 'fallen', 'cajabotin', 'soportebot', 'parchebot'];
  // fondos del campo: facción|plaza -> archivo (todo en WebP: pesa poco en el móvil)
  // (el de Animales se baja al empezar; los demás, la primera vez que hacen falta)
  const FONDOS = {
    'animales|mb': 'fondo-animales-mb', 'animales|ph': 'fondo-animales-ph', 'animales|ia': 'fondo-animales-ia',
    'nomuertos|mb': 'fondo-nomuertos-mb', 'streamers|mb': 'fondo-streamers-mb', 'heroes|mb': 'fondo-heroes-mb', 'ciber|mb': 'fondo-ciber-mb',
    'memes|mb': 'fondo-memes-mb', 'gamer|mb': 'fondo-gamer-mb', 'olvidados|mb': 'fondo-olvidados-mb', 'pop|mb': 'fondo-pop-mb',
  };
  const pedidos = new Set();   // fondos que ya se están bajando
  const IMG = {};   // nombre -> Image ya descargada
  const carga = (nombre, listo) => {
    const im = new Image();
    im.onload = () => { IMG[nombre] = im; try { listo(); } catch (e) { console.warn('[pintado]', nombre, e); } };
    im.onerror = () => { /* aún no está pintada: se queda el dibujo original */ };
    im.src = PINTADO.archivo(nombre + '.webp');
  };

  const alturaBarra = {};   // altura de siempre de la barra de vida de cada edificio agrandado (para subirla una vez y poder volver)
  // el sprite pintado ocupa la caja del original (BOX), con los pies en el mismo punto de apoyo
  function aplicaSprite(key) {
    const im = IMG[key]; if (!im || !BOX[key]) return;
    const rol = (key.match(/_(tower|base|rubble)$/) || [])[1], e = PINTADO.edificioSuelto[key] || (rol ? PINTADO.edificios[rol] : 1);   // torres y bases, más grandes
    const baja = e !== 1 ? PINTADO.bajarEdificios : 0;   // el dibujo, un poco más abajo para tapar las esquinas de los caminos
    const [w, h, ax, ay0] = BOX[key].map(n => n * e), ay = ay0 - baja;
    if (e !== 1 && TOPS[key]) { if (!(key in alturaBarra)) alturaBarra[key] = TOPS[key]; TOPS[key] = Math.round(alturaBarra[key] * e - baja); }   // la barra de vida, encima
    const c = document.createElement('canvas'); c.width = Math.ceil(w * RES); c.height = Math.ceil(h * RES);
    const x = c.getContext('2d'); x.scale(RES, RES); x.imageSmoothingQuality = 'high';
    const pie = key.endsWith('_rubble') ? h : Math.min(h, ay0 + 3);   // los escombros llenan la caja; el resto apoya los pies
    const k = Math.min(w / im.width, pie / im.height), iw = im.width * k, ih = im.height * k;
    x.drawImage(im, ax - iw / 2, pie - ih, iw, ih);
    const blanco = document.createElement('canvas'); blanco.width = c.width; blanco.height = c.height;
    const bx = blanco.getContext('2d'); bx.drawImage(c, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#fff'; bx.fillRect(0, 0, c.width, c.height);
    let gris = null;
    if (TYPES[key]) { gris = document.createElement('canvas'); gris.width = c.width; gris.height = c.height; const gx = gris.getContext('2d'); gx.drawImage(c, 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#9aa3a0'; gx.fillRect(0, 0, c.width, c.height); }
    const sp = { c, w: blanco, g: gris, wd: w, ht: h, ax, ay, v2: true };
    if (SPR[key]) Object.assign(SPR[key], sp); else SPR[key] = sp;
    if (typeof CORRUPT !== 'undefined') delete CORRUPT[key];   // el tinte de los corrompidos se rehace con la imagen nueva
  }


  // buildSprites: el original y, encima, lo que ya está pintado (apagado: el original y las barras a su altura de siempre)
  const buildSpritesOriginal = buildSprites;
  buildSprites = function () {
    buildSpritesOriginal();
    for (const k in alturaBarra) TOPS[k] = alturaBarra[k];
    if (PINTADO.activo()) SPRITES.forEach(aplicaSprite);
  };

  // cartas, retratos y pantalla de título: si hay imagen, se dibuja la imagen a la misma altura
  const drawVectorOriginal = drawVector;
  // la parte con dibujo de una imagen (sin el aire transparente de alrededor), en sus píxeles; se calcula una vez
  const cajas = new WeakMap();
  function cajaVisible(img) {
    if (cajas.has(img)) return cajas.get(img);
    const w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const a = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    const caja = x1 < 0 ? { x: 0, y: 0, w, h } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    cajas.set(img, caja); return caja;
  }
  // un dibujo pintado, de pie en (x, y) y centrado: todos con la misma altura h para que ninguno salga diminuto ni cortado
  // (los muy anchos, como la mechavaca, se encogen para no salirse por los lados)
  function dibujaAjustado(c, img, x, y, h, flip) {
    const b = cajaVisible(img), k = Math.min(h / b.h, (h * CARTA_ANCHO_MAX) / b.w);
    c.save(); c.imageSmoothingQuality = 'high'; c.translate(x, y); c.scale(flip, 1);
    c.drawImage(img, b.x, b.y, b.w, b.h, -b.w * k / 2, -b.h * k, b.w * k, b.h * k); c.restore();
  }
  const CARTA_ANCHO_MAX = 1.35;   // ancho máximo del dibujo respecto a su alto
  drawVector = function (c, key, x, y, h, flip = 1) {
    if (!PINTADO.activo()) return drawVectorOriginal(c, key, x, y, h, flip);
    const fr = IMG['frente/' + key];
    if (fr) return dibujaAjustado(c, fr, x, y, h, 1);   // de frente: centrado y sin voltear (aunque el original lo volteara)
    const sp = SPR[key];
    if (!sp || !sp.v2) return drawVectorOriginal(c, key, x, y, h, flip);
    if (TYPES[key]) return dibujaAjustado(c, sp.c, x, y, h, flip);   // personajes: la misma altura para todos
    const top = TOPS[key], sc = h / (top || sp.ay);
    c.save(); c.translate(x, y); c.scale(sc * flip, sc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore();
  };

  // el fondo del campo pintado (sin puentes: van aparte)
  const buildBGOriginal = buildBG;
  buildBG = function (fac = 'animales', plaza = 'mb') {
    if (!PINTADO.activo()) return buildBGOriginal(fac, plaza);
    const clave = fac + '|' + plaza, im = IMG[FONDOS[clave]];
    if (!im) { pideFondo(clave); return buildBGOriginal(fac, plaza); }
    const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
    return cv;
  };

  // los puentes pintados, en el sitio de siempre (con el estilo normal; los de colores especiales siguen como en el original)
  const buildBridgesOriginal = buildBridges;
  buildBridges = function () {
    const im = IMG.puente;
    if (!im || BRIDGE_STYLE || !PINTADO.activo()) return buildBridgesOriginal();
    const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
    const c = cv.getContext('2d'); c.scale(BG_RES, BG_RES); c.imageSmoothingQuality = 'high';
    for (const bx of BRIDGES) { const T = RIVER.top - 16, B = RIVER.bottom + 16; c.drawImage(im, bx - 40, T, 80, B - T); }
    return cv;
  };

  // lo que llega tarde se cambia en caliente
  const listo = () => typeof READY !== 'undefined' && READY;
  function pideFondo(clave) {
    if (!FONDOS[clave] || pedidos.has(clave)) return;
    pedidos.add(clave);
    carga(FONDOS[clave], () => {
      if (typeof BG_KEY !== 'undefined' && BG_KEY === clave) { const [f, p] = clave.split('|'); BG = buildBG(f, p); }
    });
  }
  // el retrato de frente va centrado en su casilla: se quita el desplazamiento de ART_FIT (y se devuelve si se apaga)
  const encuadre = {};
  function centraRetrato(k) {
    if (typeof ART_FIT === 'undefined' || !IMG['frente/' + k]) return;
    if (!(k in encuadre)) encuadre[k] = ART_FIT[k];
    const f = encuadre[k] || [0, 0.92];
    if (PINTADO.activo()) ART_FIT[k] = [0, f[1]]; else if (encuadre[k]) ART_FIT[k] = encuadre[k]; else delete ART_FIT[k];
  }
  // la portada se dibuja al entrar, casi siempre antes de que llegue su imagen: se vuelve a dibujar cuando llega
  const repintaPortada = () => { if (listo() && typeof drawTitleArt === 'function') drawTitleArt(); };
  const repintaCartas = k => { if (typeof elCards !== 'undefined') elCards.forEach(el => { if (el.dataset.card && (!k || el.dataset.card === k)) renderCard(el, el.dataset.card); }); };
  // las imágenes se bajan solo cuando el arte pintado está encendido (y una sola vez)
  let bajando = false;
  function bajaTodo() {
    if (bajando || !PINTADO.activo()) return;
    bajando = true;
    SPRITES.forEach(k => carga(k, () => { if (listo() && PINTADO.activo()) aplicaSprite(k); }));
    FRENTE.forEach(k => carga('frente/' + k, () => { centraRetrato(k); repintaCartas(k); repintaPortada(); }));
    pideFondo('animales|mb');
    carga('puente', () => { if (listo()) BRIDGE_LAYER = buildBridges(); });
  }
  bajaTodo();

  // si el flag cambia con el juego abierto, se rehace todo lo dibujado (sprites, fondo, puentes, cartas)
  let estaba = PINTADO.activo();
  const ponColores = () => { if (typeof ponArtePintado === 'function') ponArtePintado(PINTADO.activo()); };
  ponColores();
  NUCLEO.alCambiarFlags(() => {
    bajaTodo(); ponColores();
    const ahora = PINTADO.activo(); if (ahora === estaba || !listo()) { estaba = ahora; return; }
    estaba = ahora;
    buildSprites(); FRENTE.forEach(centraRetrato); repintaCartas();
    if (BG_KEY) { const [f, p] = BG_KEY.split('|'); BG = buildBG(f, p); }
    BRIDGE_LAYER = buildBridges();
    repintaPortada();
  });

  return { SPRITES, FONDOS, IMG, dibujaAjustado };
})();
