// Fans of Pop · RAID, el DIBUJO DE CERCA de las burbujas de las reglas 2 (adaptador de pantalla, tarea 626, nodo n5; docs/pop/tarea-626/diseno.md):
// caramelo, pinchos, cristal y la burbuja sorpresa, por código y con el estilo del boceto que eligió Pepins (05-12-2026). Cada una es la burbuja de
// siempre (su sombra en la bandeja, su cuerpo redondo con brillo y su carita) con lo suyo encima:
// · CARAMELO: naranja ámbar; se agrieta (1 grieta tras el primer pop, 2 tras el segundo) y lleva abajo el numerito de pops que le quedan.
// · PINCHOS: verde, un poco más pequeña, con pinchitos alrededor. · CRISTAL: celeste transparente con borde azul, dos reflejos y un escudito.
// · SORPRESA: arcoíris con dos brillitos. Si cae en un trozo de otro tipo, el cuerpo es arcoíris y lleva lo de su tipo (pinchos, grietas, escudito, nata).
// · HIELO (reglas 3, tarea 656): celeste hielo con escarcha. · POPS SALPICADOS (reglas 3): el icono de su burbuja de los niveles encima (lo pinta
//   PP_RAID_CERCA_POPS, cerca-pops.js). La variante es base (0 a 7) + 8 si es sorpresa + 16 x el código del pop (1 a 5).
// De lejos no cambia nada (la imagen de puntos es la de siempre). La nata sin sorpresa sigue con su dibujo de Pop (cerca.js).
// · variante(tipo, aguante, sorpresa, pop): el número del dibujo (lo que se guarda en la caché de cerca.js). Sin DOM: se prueba en los tests.
// · especial(v): ¿lo pinta este archivo (todo menos la normal y la nata sin sorpresa)? · pinta(c, tam, v, cara, sombra): la burbuja entera en un
//   lienzo de tam x tam; `cara(c, cx, cy, r)` pinta su carita y `sombra(c, tam)` la sombra en la bandeja (las de cerca.js).
// Lee de PP_RAID_TIPOS (los códigos de tipo). El numerito del caramelo es una cifra: no pasa por tr().
'use strict';
const PP_RAID_CERCA_TIPOS = (() => {
  const NORMAL = 0, NATA = 1, CARAMELO = 2, PINCHOS = 5, CRISTAL = 6, HIELO = 7, SORPRESA = 8, POP = 16;   // CARAMELO + 0, 1 o 2 según los pops que ya lleva
  const TAU = Math.PI * 2;
  // el número del dibujo: el tipo (con el caramelo según su aguante y la nata solo entera) más SORPRESA si lo es
  function variante(tipo, aguante, sorpresa, pop = 0) {
    const T = PP_RAID_TIPOS;
    let v = NORMAL;
    if (tipo === T.NATA && aguante >= 2) v = NATA;
    else if (tipo === T.CARAMELO) v = CARAMELO + 3 - Math.max(1, Math.min(3, aguante));
    else if (tipo === T.PINCHOS) v = PINCHOS;
    else if (tipo === T.CRISTAL) v = CRISTAL;
    else if (tipo === T.HIELO) v = HIELO;
    return v + (sorpresa ? SORPRESA : 0) + (pop > 0 ? pop * POP : 0);
  }
  const base = v => v % SORPRESA;
  const esSorpresa = v => (v & SORPRESA) !== 0;
  const popDe = v => Math.floor(v / POP);
  const especial = v => v >= SORPRESA || base(v) >= CARAMELO;
  // ¿se puede guardar en la caché? No mientras el icono de su pop salpicado no haya cargado (cerca-pops.js)
  const guardable = v => popDe(v) === 0 || typeof PP_RAID_CERCA_POPS === 'undefined' || PP_RAID_CERCA_POPS.listo(popDe(v));
  const quedanCaramelo = v => 3 - (base(v) - CARAMELO);   // 3, 2 o 1

  // los colores del cuerpo: claro (arriba a la izquierda), el suyo y el del borde
  const CUERPO = Object.freeze({
    [NORMAL]: ['#ffd1e3', '#ff8fbd', '#e0679a'], [NATA]: ['#ffd1e3', '#ff8fbd', '#e0679a'],
    [CARAMELO]: ['#ffe9a8', '#f59f00', '#c46a00'], [PINCHOS]: ['#c8f7d4', '#38c172', '#1f8f50'], [HIELO]: ['#f2fbff', '#9fd8ff', '#5aa9e0'],
  });
  const ARCOIRIS = Object.freeze(['#ff5d8f', '#ffb84d', '#ffe14d', '#6fdc8c', '#5ec8ff', '#ff8fe0']);
  const colores = v => CUERPO[base(v) >= CARAMELO && base(v) < PINCHOS ? CARAMELO : base(v)] || CUERPO[NORMAL];
  // en coordenadas del boceto (lienzo de 100, burbuja de radio 40 centrada en 50, 52) a las del sprite
  const enSprite = (m, r) => ([x, y]) => [m + (x - 50) / 40 * r, m + (y - 52) / 40 * r];
  function linea(c, puntos, color, ancho) {
    c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  function brillo(c, m, r) {
    c.fillStyle = 'rgba(255, 255, 255, 0.7)';
    c.beginPath(); c.ellipse(m - r * 0.4, m - r * 0.5, r * 0.26, r * 0.15, -0.55, 0, TAU); c.fill();
  }
  function cuerpoArcoiris(c, m, r) {
    const g = c.createLinearGradient(m - r, m - r, m + r, m + r);
    ARCOIRIS.forEach((col, i) => g.addColorStop(i / (ARCOIRIS.length - 1), col));
    return g;
  }
  // el reborde oscuro de fuera, como el de las burbujas de Yoshi (Pepins, 05-12-2026: «¿no les falta el reborde negro?»)
  function reborde(c, m, r) {
    c.strokeStyle = 'rgba(70, 25, 55, 0.85)'; c.lineWidth = Math.max(1.2, r * 0.09);
    c.beginPath(); c.arc(m, m, r * 0.97, 0, TAU); c.stroke();
  }
  // el cuerpo redondo: degradado del tipo (o arcoíris), borde y brillo. El cristal, transparente con borde azul. Todos con el reborde oscuro
  function cuerpo(c, m, r, v) {
    if (base(v) === CRISTAL && !esSorpresa(v)) {
      c.fillStyle = 'rgba(216, 243, 255, 0.78)'; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill();
      c.strokeStyle = '#3fa9f5'; c.lineWidth = Math.max(1.5, r * 0.13); c.beginPath(); c.arc(m, m, r * 0.86, 0, TAU); c.stroke();
      reborde(c, m, r);
      return;
    }
    const [claro, suyo, borde] = colores(v);
    let relleno = cuerpoArcoiris(c, m, r);
    if (!esSorpresa(v)) { relleno = c.createRadialGradient(m - r * 0.3, m - r * 0.4, r * 0.1, m, m, r); relleno.addColorStop(0, claro); relleno.addColorStop(1, suyo); }
    c.fillStyle = relleno; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill();
    c.strokeStyle = esSorpresa(v) ? 'rgba(255, 255, 255, 0.85)' : borde; c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath(); c.arc(m, m, r * 0.96, 0, TAU); c.stroke();
    if (base(v) === CRISTAL) { c.strokeStyle = '#3fa9f5'; c.lineWidth = Math.max(1.5, r * 0.11); c.beginPath(); c.arc(m, m, r * 0.86, 0, TAU); c.stroke(); }
    reborde(c, m, r);
    brillo(c, m, r);
  }
  // los pinchitos (detrás del cuerpo): 10 triángulos del borde hacia fuera
  function pinchos(c, m, r) {
    c.fillStyle = '#1f8f50';
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10, d = 0.2;
      c.beginPath();
      c.moveTo(m + Math.cos(a - d) * r * 0.9, m + Math.sin(a - d) * r * 0.9);
      c.lineTo(m + Math.cos(a) * r * 1.3, m + Math.sin(a) * r * 1.3);
      c.lineTo(m + Math.cos(a + d) * r * 0.9, m + Math.sin(a + d) * r * 0.9);
      c.closePath(); c.fill();
    }
  }
  // las grietas del caramelo (1 tras el primer pop, 2 tras el segundo) y el numerito de pops que le quedan, en su pastilla
  function caramelo(c, m, r, v) {
    const q = quedanCaramelo(v), p = enSprite(m, r), ancho = Math.max(1.5, r * 0.11);
    if (q < 3) linea(c, [[50, 14], [46, 30], [54, 38], [48, 50]].map(p), '#7a3d00', ancho);
    if (q < 2) linea(c, [[86, 40], [70, 48], [74, 64]].map(p), '#7a3d00', ancho);
    const tam = Math.max(7, Math.round(r * 0.5)), y = m + r * 0.74;
    c.fillStyle = 'rgba(255, 246, 214, 0.95)'; c.beginPath(); c.roundRect(m - tam * 0.5, y - tam * 0.55, tam, tam * 1.1, tam * 0.4); c.fill();
    c.fillStyle = '#7a3d00'; c.font = `900 ${tam}px "Baloo 2", Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(q), m, y + tam * 0.06);
  }
  // el escudito del cristal (abajo) y sus dos reflejos (arriba)
  function cristal(c, m, r) {
    const p = enSprite(m, r), ancho = Math.max(1.2, r * 0.12);
    linea(c, [[28, 30], [38, 23]].map(p), '#fff', ancho);
    linea(c, [[66, 25], [74, 34]].map(p), '#fff', ancho);
    const pts = [[50, 68], [61, 72], [61, 80], [50, 92], [39, 80], [39, 72]].map(p);
    c.fillStyle = '#3fa9f5'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, r * 0.05);
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  }
  // la nata por encima (una sorpresa en un trozo de nata sin tocar): el gorro blanco del boceto
  function nata(c, m, r) {
    const p = enSprite(m, r), q = [[16, 40], [22, 18], [50, 16], [78, 18], [84, 40], [74, 34], [64, 40], [56, 30], [46, 38], [36, 30], [28, 40], [22, 34]].map(p);
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#f1dcc0'; c.lineWidth = Math.max(1, r * 0.05);
    c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  }
  // la escarcha del hielo: tres rayitas blancas en estrella abajo a la derecha
  function escarcha(c, m, r) {
    const x = m + r * 0.48, y = m + r * 0.42, s = r * 0.24;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; linea(c, [[x - Math.cos(a) * s, y - Math.sin(a) * s], [x + Math.cos(a) * s, y + Math.sin(a) * s]], '#fff', Math.max(1, r * 0.07)); }
  }
  // un brillito de 4 puntas en (x, y), de radio s
  function destello(c, x, y, s) {
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? s * 0.32 : s; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fill(); c.stroke();
  }
  function brillitos(c, m, r) {
    c.fillStyle = '#fff'; c.strokeStyle = '#ff6fa5'; c.lineWidth = Math.max(0.8, r * 0.04);
    destello(c, m + r * 0.78, m - r * 0.86, r * 0.34);
    destello(c, m - r * 0.92, m + r * 0.62, r * 0.24);
  }
  // la burbuja entera de la variante v (especial(v)) en un lienzo de tam x tam
  function pinta(c, tam, v, cara, sombra) {
    const m = tam / 2, b = base(v), r = tam * (b === PINCHOS ? 0.35 : 0.42);
    sombra(c, tam);
    if (b === PINCHOS) pinchos(c, m, r);
    cuerpo(c, m, r, v);
    if (b === NATA) nata(c, m, r);
    cara(c, m, b === NATA ? m * 1.16 : m * 0.98, tam * (b === PINCHOS || b === NATA ? 0.25 : 0.29));
    if (b >= CARAMELO && b < PINCHOS) caramelo(c, m, r, v);
    if (b === CRISTAL) cristal(c, m, r);
    if (b === HIELO) escarcha(c, m, r);
    if (esSorpresa(v)) brillitos(c, m, r);
    if (popDe(v) > 0 && typeof PP_RAID_CERCA_POPS !== 'undefined') PP_RAID_CERCA_POPS.encima(c, m, r, popDe(v));
  }
  return Object.freeze({ NORMAL, NATA, CARAMELO, PINCHOS, CRISTAL, HIELO, SORPRESA, POP, variante, especial, guardable, esSorpresa, popDe, quedanCaramelo, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CERCA_TIPOS;
