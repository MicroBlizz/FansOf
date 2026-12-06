// Fans of Armada · adaptador · el banco en LONCHAS: de las mismas formas salen las hojas (una cada 1/0,694 de altura: la cámara pone
// 0,694 píxeles por unidad de alto, así encaja con las otras dos técnicas) con la luz pintada (lo que queda al aire por arriba, más claro) y se dibujan con LONCHAS de core en
// un lienzo pequeño que se amplía un número entero de veces. Las torres son pilas aparte que giran solas. Los efectos, en píxeles.
'use strict';
AR.vistaLonchas = lienzo => {
  const COL = AR.coloresBanco;
  const K = 0.72;
  const H = 0.694;          // píxeles de pantalla por unidad de altura (la misma cámara que el 3D)
  const ALTO = 1 / H;       // altura de mundo que cubre cada loncha (sube 1 píxel)
  const OP = { K, alto: 1, sombra: 0.28, contorno: COL.CONTORNO };
  const OP_TORRE = { ...OP, sombra: 0 };
  const buf = document.createElement('canvas');
  const b = buf.getContext('2d');
  const pilas = new Map();   // id de nave -> { version, casco, torres: Map(hueco -> pila) }
  // la luz pintada: lo que da al cielo, un poco más claro; los costados, más oscuros
  const tonos = f => Object.fromEntries(Object.entries(COL.PIEZAS).map(([k, v]) => [k, COL.tono(v, f)]));
  const ARRIBA = tonos(1.06);
  const COSTADO = tonos(0.8);

  // la pila de unas instancias, centrada en el origen de la nave (que es por donde gira)
  function hoja(an, la) {
    const c = document.createElement('canvas');
    c.width = an; c.height = la;
    return c;
  }
  function medidas(instancias) {
    const caja = AR.formas.caja(instancias);
    const r = Math.ceil(Math.max(...[0, 1].flatMap(k => [Math.abs(caja.min[k]), Math.abs(caja.max[k])])));
    return { an: 2 * r + 1, la: 2 * r + 1, n: Math.ceil(caja.max[2] / ALTO) + 1 };
  }
  function pintaHoja(instancias, z, an, la, sombra) {
    const h = hoja(an, la), g = h.getContext('2d');
    for (let j = 0; j < la; j++) for (let i = 0; i < an; i++) {
      const x = i - an / 2 + 0.5, y = j - la / 2 + 0.5;
      const color = AR.formas.colorEn(instancias, x, y, (z + 0.5) * ALTO);
      if (!color) continue;
      const arriba = !AR.formas.colorEn(instancias, x, y, (z + 1.5) * ALTO);
      g.fillStyle = arriba ? ARRIBA[color] : COSTADO[color];
      g.fillRect(i, j, 1, 1);
      sombra.fillRect(i, j, 1, 1);
    }
    return h;
  }
  function pila(instancias) {
    const { an, la, n } = medidas(instancias);
    const sombra = hoja(an, la), s = sombra.getContext('2d');
    s.fillStyle = '#000';
    const hojas = [];
    for (let z = 0; z < n; z++) hojas.push(pintaHoja(instancias, z, an, la, s));
    return { hojas, sombra, an, la };
  }
  const local = inst => ({ ...inst, origen: [0, 0, 0], giro: 0 });
  function de(n) {
    const v = pilas.get(n.id);
    if (v && v.version === n.version) return v;
    const nueva = { version: n.version, casco: pila(n.montada.fijas), torres: new Map(n.torres.map(tr => [tr.hueco, pila([local(tr.inst)])])) };
    pilas.set(n.id, nueva);
    return nueva;
  }

  // ---- de mundo a píxel del lienzo pequeño
  let cam = null;
  const px = p => [Math.round(p[0] - cam.cx + buf.width / 2), Math.round((p[1] - cam.cy) * K - p[2] * H + buf.height / 2)];
  function pintaNave(banco, n) {
    const v = de(n);
    const [x, y] = px([n.pos.x, n.pos.y, 0]);
    LONCHAS.pinta(b, v.casco, x, y, n.rumbo * Math.PI / 180, OP);
    const torres = n.torres.map(tr => ({ tr, p: px(banco.aMundo(n, tr.inst.origen)) })).sort((a, c) => a.p[1] - c.p[1]);
    for (const { tr, p } of torres) LONCHAS.pinta(b, v.torres.get(tr.hueco), p[0], p[1], (n.rumbo + tr.mira + tr.giro) * Math.PI / 180, OP_TORRE);
  }
  const rgba = c => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${c[3].toFixed(3)})`;
  function punto(p, color, tam) {
    const [x, y] = px(p), t = Math.max(1, Math.round(tam));
    b.fillStyle = color;
    if (t < 3) { b.fillRect(x - (t >> 1), y - (t >> 1), t, t); return; }
    b.beginPath();   // las grandes (humo, explosión), redondas: un cuadrado grande se ve a caja
    b.arc(x, y, t / 2, 0, Math.PI * 2);
    b.fill();
  }
  function pintaEfectos(banco) {
    const ef = banco.efectos;
    for (const p of ef.particulas) if (!COL.EFECTOS[p.tipo].aditiva) punto([p.x, p.y, p.z], rgba(COL.deParticula(p)), p.tam);
    b.globalCompositeOperation = 'lighter';
    for (const p of ef.particulas) if (COL.EFECTOS[p.tipo].aditiva) punto([p.x, p.y, p.z], rgba(COL.deParticula(p)), p.tam);
    for (const q of ef.proyectiles) punto(q.pos, rgba([...COL.PROYECTILES[q.tipo].rgb, 1]), COL.PROYECTILES[q.tipo].tam);
    for (const h of ef.haces) {
      const desde = banco.bocaDeTorre(h.torre), blanco = banco.nave(h.blanco);
      if (!desde || !blanco) continue;
      const [x0, y0] = px(desde), [x1, y1] = px([blanco.pos.x, blanco.pos.y, 5]);
      b.strokeStyle = rgba([...COL.HAZ.rgb, h.vida / h.max]);
      b.lineWidth = 1;
      b.beginPath(); b.moveTo(x0 + 0.5, y0 + 0.5); b.lineTo(x1 + 0.5, y1 + 0.5); b.stroke();
    }
    b.globalCompositeOperation = 'source-over';
  }

  // c = { cx, cy, escala (entera), ancho, alto (en píxeles del lienzo pequeño = unidades de mundo) }
  function pinta(banco, c) {
    cam = c;
    const w = lienzo.clientWidth * (window.devicePixelRatio || 1), h = lienzo.clientHeight * (window.devicePixelRatio || 1);
    if (lienzo.width !== Math.round(w) || lienzo.height !== Math.round(h)) { lienzo.width = Math.round(w); lienzo.height = Math.round(h); }
    if (buf.width !== c.ancho || buf.height !== c.alto) { buf.width = c.ancho; buf.height = c.alto; }
    b.imageSmoothingEnabled = false;
    b.fillStyle = COL.FONDO;
    b.fillRect(0, 0, buf.width, buf.height);
    const orden = [...banco.naves].sort((a, d) => a.pos.y - d.pos.y);
    for (const n of orden) pintaNave(banco, n);
    pintaEfectos(banco);
    const g = lienzo.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(buf, 0, 0, buf.width * c.escala, buf.height * c.escala);
  }
  return { pinta };
};
