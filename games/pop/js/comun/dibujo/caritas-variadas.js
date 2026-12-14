// Fans of Pop · CARITAS VARIADAS (tarea #110, Daniel 19-11-2026): muchas caras distintas en la burbuja, tanto en reposo como
// pulsada. Cada burbuja lleva la suya, fija mientras dura el nivel y distinta de un nivel a otro. Una cara es una fila de la tabla
// PP_CARA_PARTES (ojos, boca y un extra); los ojos, bocas y extras son tablas de trazos. Dominio puro arriba, dibujo abajo.
'use strict';

/* ---------- dominio: sin reloj, azar ni DOM ---------- */
const PP_CARAS = Object.freeze({
  despierta: Object.freeze(['sonrisa', 'feliz', 'guino', 'lengua', 'gatito', 'ilusion', 'asombro', 'timida', 'risa', 'silbido']),
  dormida: Object.freeze(['sueno', 'apretada', 'mareada', 'sorpresa', 'carcajada', 'burbuja', 'puchero', 'besito', 'gustito', 'lagrimita']),
});
const PP_CARA_PARTES = Object.freeze({
  // en reposo
  sonrisa: Object.freeze({ ojos: 'punto', boca: 'sonrisa', extra: null }),
  feliz: Object.freeze({ ojos: 'feliz', boca: 'abierta', extra: null }),
  guino: Object.freeze({ ojos: 'guino', boca: 'sonrisa', extra: null }),
  lengua: Object.freeze({ ojos: 'punto', boca: 'lengua', extra: null }),
  gatito: Object.freeze({ ojos: 'punto', boca: 'gato', extra: null }),
  ilusion: Object.freeze({ ojos: 'grande', boca: 'abierta', extra: 'brillo' }),
  asombro: Object.freeze({ ojos: 'redondo', boca: 'o', extra: null }),
  timida: Object.freeze({ ojos: 'punto', boca: 'linea', extra: 'rubor' }),
  risa: Object.freeze({ ojos: 'feliz', boca: 'sonrisa', extra: null }),
  silbido: Object.freeze({ ojos: 'punto', boca: 'o', extra: 'nota' }),
  // pulsada
  sueno: Object.freeze({ ojos: 'dormido', boca: 'punto', extra: 'z' }),
  apretada: Object.freeze({ ojos: 'apretado', boca: 'linea', extra: null }),
  mareada: Object.freeze({ ojos: 'espiral', boca: 'onda', extra: null }),
  sorpresa: Object.freeze({ ojos: 'redondo', boca: 'o', extra: 'gota' }),
  carcajada: Object.freeze({ ojos: 'apretado', boca: 'abierta', extra: null }),
  burbuja: Object.freeze({ ojos: 'dormido', boca: 'linea', extra: 'pompa' }),
  puchero: Object.freeze({ ojos: 'punto', boca: 'puchero', extra: null }),
  besito: Object.freeze({ ojos: 'dormido', boca: 'beso', extra: null }),
  gustito: Object.freeze({ ojos: 'feliz', boca: 'gato', extra: 'rubor' }),
  lagrimita: Object.freeze({ ojos: 'grande', boca: 'puchero', extra: 'gota' }),
});
// la cara de la burbuja i en el nivel `semilla`: `estado` es 'despierta' (levantada) o 'dormida' (pulsada), como da ppCaraDe
function ppCaraVariada(estado, i, semilla) {
  const lista = PP_CARAS[estado === 'despierta' ? 'despierta' : 'dormida'];
  const sal = (estado === 'despierta' ? 0x2d : 0x6b) + Math.imul((semilla | 0) + 1, 0x45d9f3b);
  return lista[Math.floor(ppHashCarita(i, sal) * lista.length) % lista.length];
}

/* ---------- dibujo: todo alrededor de (0, 0) y en radios r de la cara ---------- */
const PP_CARA_TINTA = '#3a1a1a';
function ppCaraTrazo(c, r, grosor = 0.1, tinta = PP_CARA_TINTA) { c.lineWidth = Math.max(2, r * grosor); c.strokeStyle = tinta; c.lineCap = 'round'; c.lineJoin = 'round'; }
function ppCaraArco(c, x, y, radio, desde, hasta) { c.beginPath(); c.arc(x, y, radio, Math.PI * desde, Math.PI * hasta); c.stroke(); }
function ppCaraLinea(c, puntos) { c.beginPath(); puntos.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
function ppCaraDisco(c, x, y, rx, ry, color) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }

// un ojo en (x, 0): `lado` es -1 (izquierdo) o 1; `abre` es el parpadeo (1 abierto, 0 cerrado); `tinta`, el color del trazo
const PP_CARA_OJOS = Object.freeze({
  punto: (c, x, r, lado, abre, tinta) => ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta),
  feliz: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, x, r * 0.06, r * 0.16, 1.1, 1.9); },
  dormido: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, x, -r * 0.04, r * 0.15, 0.1, 0.9); },
  apretado: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraLinea(c, [[x + lado * r * 0.15, -r * 0.13], [x - lado * r * 0.1, 0], [x + lado * r * 0.15, r * 0.13]]); },   // «> <»: la punta mira a la nariz
  guino: (c, x, r, lado, abre, tinta) => (lado < 0 ? PP_CARA_OJOS.punto(c, x, r, lado, abre, tinta) : PP_CARA_OJOS.feliz(c, x, r, lado, abre, tinta)),
  grande: (c, x, r, lado, abre, tinta) => {
    ppCaritaOjo(c, x, 0, r * 0.3, abre, tinta);
    if (abre <= 0.5) return;
    if (tinta === PP_CARA_TINTA) ppCaraDisco(c, x + r * 0.08, r * 0.1, r * 0.06, r * 0.06, '#fff');
    else ppCaraDisco(c, x + r * 0.02, r * 0.03, r * 0.12, r * 0.12, PP_CARA_TINTA);   // ojo claro: pupila oscura, para que se lea
  },
  redondo: (c, x, r, lado, abre, tinta) => { ppCaraDisco(c, x, 0, r * 0.2, r * 0.2, '#fff'); ppCaraTrazo(c, r, 0.07, tinta); c.stroke(); ppCaraDisco(c, x, 0, r * 0.08, r * 0.08, PP_CARA_TINTA); },   // la pupila, oscura siempre: va sobre el blanco del ojo
  espiral: (c, x, r, lado, abre, tinta) => {
    ppCaraTrazo(c, r, 0.07, tinta); c.beginPath();
    for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 3.5, d = r * 0.2 * k / 24; c.lineTo(x + Math.cos(a) * d, Math.sin(a) * d); }
    c.stroke();
  },
});
// la boca, centrada en (0, 0)
const PP_CARA_BOCAS = Object.freeze({
  sonrisa: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, -r * 0.06, r * 0.2, 0.15, 0.85); },
  abierta: (c, r, tinta) => {
    c.beginPath(); c.arc(0, -r * 0.02, r * 0.2, 0, Math.PI); c.closePath(); c.fillStyle = tinta; c.fill();
    ppCaraDisco(c, 0, r * 0.11, r * 0.1, r * 0.06, '#ff7a9a');
  },
  o: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.04, r * 0.09, r * 0.11, tinta),
  lengua: (c, r, tinta) => {
    PP_CARA_BOCAS.sonrisa(c, r, tinta);
    c.beginPath(); c.arc(r * 0.06, r * 0.12, r * 0.09, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  gato: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, -r * 0.1, 0, r * 0.1, 0, 1); ppCaraArco(c, r * 0.1, 0, r * 0.1, 0, 1); },
  linea: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraLinea(c, [[-r * 0.1, r * 0.06], [r * 0.1, r * 0.06]]); },
  onda: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraLinea(c, [[-r * 0.2, r * 0.08], [-r * 0.1, 0], [0, r * 0.08], [r * 0.1, 0], [r * 0.2, r * 0.08]]); },
  punto: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.06, r * 0.07, r * 0.05, tinta),
  puchero: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, r * 0.2, r * 0.14, 1.2, 1.8); },
  beso: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraArco(c, 0, 0, r * 0.06, 1.5, 2.5); ppCaraArco(c, 0, r * 0.12, r * 0.06, 1.5, 2.5); },
});
// k va de 0 a 1 en bucle (lo que sube y se desvanece)
const PP_CARA_EXTRAS = Object.freeze({
  z: (c, r, k, tinta) => ppCaritaZ(c, r, k),
  rubor: (c, r, k, tinta) => { ppCaraDisco(c, -r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); ppCaraDisco(c, r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); },
  brillo: (c, r, k, tinta) => {
    const s = r * 0.14 * (0.6 + 0.4 * Math.sin(k * Math.PI * 2)), x = r * 0.7, y = -r * 0.55;
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.3, y - s * 0.3); c.lineTo(x + s, y); c.lineTo(x + s * 0.3, y + s * 0.3);
    c.lineTo(x, y + s); c.lineTo(x - s * 0.3, y + s * 0.3); c.lineTo(x - s, y); c.lineTo(x - s * 0.3, y - s * 0.3); c.closePath(); c.fillStyle = '#fff'; c.fill();
  },
  gota: (c, r, k, tinta) => {
    const x = r * 0.72, y = -r * 0.3, s = r * 0.12;
    c.beginPath(); c.moveTo(x, y - s * 1.6); c.quadraticCurveTo(x + s * 1.3, y + s * 0.4, x, y + s); c.quadraticCurveTo(x - s * 1.3, y + s * 0.4, x, y - s * 1.6);
    c.fillStyle = '#9adfff'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  pompa: (c, r, k, tinta) => {
    const s = r * (0.1 + 0.14 * (0.5 + 0.5 * Math.sin(k * Math.PI * 2)));
    c.beginPath(); c.arc(r * 0.3 + s, r * 0.34, s, 0, Math.PI * 2); c.fillStyle = 'rgba(225,246,255,0.92)'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  nota: (c, r, k, tinta) => {
    const x = r * 0.6 + k * r * 0.15, y = -r * 0.3 - k * r * 0.5, s = r * 0.1;
    c.save(); c.globalAlpha = 1 - k; ppCaraDisco(c, x, y, s, s * 0.8, tinta);
    ppCaraTrazo(c, r, 0.06, tinta); ppCaraLinea(c, [[x + s * 0.8, y], [x + s * 0.8, y - s * 2.6], [x + s * 2, y - s * 2]]); c.restore();
  },
});
// la cara `nombre` (de PP_CARA_PARTES) en (cx, cy) con radio r; abre = parpadeo; t = segundos; i = su burbuja (desfasa los extras);
// `tinta`, el color de los trazos (claro sobre el botón pulsado, que es oscuro)
function ppPintaCaraVariada(c, cx, cy, r, nombre, abre, t, i = 0, tinta = PP_CARA_TINTA) {
  const p = PP_CARA_PARTES[nombre];
  if (p) ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta);
}
// una cara dada por sus partes p = { ojos, boca, extra }: `tablas` da cada trazo por su nombre (las de siempre o, con un pop de la
// biblioteca, las suyas además: js/comun/pops/pops-caras.js); los trazos reciben también t para los que se mueven solos
const PP_CARA_TABLAS = Object.freeze({ ojo: k => PP_CARA_OJOS[k], boca: k => PP_CARA_BOCAS[k], extra: k => PP_CARA_EXTRAS[k] });
function ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta, tablas = PP_CARA_TABLAS) {
  const k = (((t * PP_CARITA.zPorSegundo + ppHashCarita(i, 0x3c)) % 1) + 1) % 1;
  c.save(); c.translate(cx + (p.tiembla ? Math.sin(t * 40) * r * 0.025 : 0), cy);   // tiembla: la que tirita de frío
  ppCaritaColoretes(c, r);
  c.save(); c.translate(0, -r * 0.08);
  for (const lado of [-1, 1]) tablas.ojo(p.ojos)(c, lado * r * 0.36, r, lado, abre, tinta, t);
  c.restore();
  c.save(); c.translate(0, r * 0.2); tablas.boca(p.boca)(c, r, tinta, t); c.restore();
  if (p.extra) tablas.extra(p.extra)(c, r, k, tinta);
  c.restore();
}
