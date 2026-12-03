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
