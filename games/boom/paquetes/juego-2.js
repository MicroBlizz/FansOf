// Fans Of · paquete games/boom/paquetes/juego-2.js (construir, ADR 276): 10 archivos; la tabla de líneas va en games/boom/paquetes/juego-2.js.lineas.json
// Fans of Boom · HABILIDADES (dibujo): las formas nuevas (gato gordo, bomba de humo, obús, bomba de la raid, avión), el rayo que barre
// el suelo, el muro de gato que se queda en el terreno y lo que espera al siguiente turno (el humo de la raid, el gatito pegado). Solo dibujo.
'use strict';
const TERRENO_DIBUJOS = {
  gato(c, x, y, rx, ry) {   // el Gato gordo tumbado, convertido en suelo: naranja con rayas, cara de sueño y la cola
    c.lineWidth = 5; c.strokeStyle = OL; c.lineJoin = 'round';
    c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.clip();
    c.fillStyle = '#e8862a'; for (let i = -3; i <= 3; i++) c.fillRect(x + i * rx * 0.26 - 6, y - ry, 12, ry * 0.9);
    c.fillStyle = '#ffe0b0'; c.beginPath(); c.ellipse(x, y + ry * 0.7, rx * 0.7, ry * 0.45, 0, 0, 6.2832); c.fill();
    c.restore();
    for (const s of [-1, 1]) { c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x + rx * 0.55 + s * 16, y - ry * 0.75); c.lineTo(x + rx * 0.55 + s * 22, y - ry * 1.25); c.lineTo(x + rx * 0.55 + s * 4, y - ry * 0.9); c.fill(); c.stroke(); }
    c.lineWidth = 3; c.beginPath(); c.arc(x + rx * 0.45, y - ry * 0.35, 6, 0.2, 2.9); c.moveTo(x + rx * 0.75 + 6, y - ry * 0.35); c.arc(x + rx * 0.75, y - ry * 0.35, 6, 0.2, 2.9); c.stroke();   // ojos cerrados
    c.fillStyle = '#ff8fb8'; c.beginPath(); c.arc(x + rx * 0.6, y - ry * 0.1, 3.5, 0, 6.2832); c.fill();
    c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.moveTo(x - rx * 0.95, y + ry * 0.2); c.quadraticCurveTo(x - rx * 1.3, y - ry * 0.6, x - rx * 1.05, y - ry); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#ffb347'; c.stroke();
  },
};
Object.assign(PROYECTIL_FORMAS, {
  gatogordo(c, x, y, a, t) {   // un gato enorme hecho bola que cae como un saco
    c.save(); c.translate(x, y); c.rotate(t * 3); c.lineWidth = 3; c.strokeStyle = OL;
    c.fillStyle = '#ffb347'; c.beginPath(); c.arc(0, 0, 16, 0, 6.2832); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -14); c.lineTo(s * 12, -24); c.lineTo(s * 15, -9); c.fill(); c.stroke(); }
    c.fillStyle = OL; c.fillRect(-7, -4, 4, 4); c.fillRect(3, -4, 4, 4); c.fillStyle = '#e8862a'; c.fillRect(-12, 4, 24, 3);
    c.restore();
  },
  humo(c, x, y, a, t) {   // la bomba de humo morado de la raid, con su mecha
    c.save(); c.translate(x, y); c.rotate(t * 6); c.lineWidth = 3; c.strokeStyle = OL;
    c.fillStyle = '#7a3ad8'; c.beginPath(); c.arc(0, 0, 9, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#ff4bd8'; c.fillRect(-9, -2, 18, 4);
    c.restore(); c.fillStyle = 'rgba(200,170,255,.6)'; c.beginPath(); c.arc(x - 10, y - 6, 5, 0, 6.2832); c.fill();
  },
  obus(c, x, y, a) {   // obús de atrezo, con su estrella de cine
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 3; c.strokeStyle = OL;
    c.fillStyle = '#5b5f66'; c.beginPath(); c.moveTo(-12, -6); c.lineTo(6, -6); c.quadraticCurveTo(16, 0, 6, 6); c.lineTo(-12, 6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffcb3d'; c.fillRect(-12, -6, 5, 12); c.restore();
  },
  bomba(c, x, y, a, t) {   // la bomba de la raid, con aletas y un corazón de suscripción
    c.save(); c.translate(x, y); c.rotate(Math.PI / 2 + Math.sin(t * 8) * 0.15); c.lineWidth = 3; c.strokeStyle = OL;
    c.fillStyle = '#3a3a44'; c.beginPath(); c.ellipse(0, 0, 6, 11, 0, 0, 6.2832); c.fill(); c.stroke();
    c.fillStyle = '#ff4bd8'; c.beginPath(); c.moveTo(-6, -10); c.lineTo(6, -10); c.lineTo(0, -16); c.fill(); c.stroke(); c.restore();
  },
});
const HAB_PINTA = (() => {
  const T = 6.2832;
  function avion(c, x, y, d, t) {   // el avión de la raid: morado, con la pantalla de directo en el costado
    c.save(); c.translate(x, y); c.scale(d, 1); c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = 'round';
    c.fillStyle = '#7a3ad8'; c.beginPath(); c.ellipse(0, 0, 46, 12, 0, 0, T); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-20, 26); c.lineTo(4, 4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-38, -4); c.lineTo(-50, -22); c.lineTo(-30, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#bfe8ff'; c.fillRect(22, -7, 14, 7); c.strokeRect(22, -7, 14, 7);
    c.fillStyle = Math.sin(t * 10) > 0 ? '#ff4b5c' : '#fff'; c.beginPath(); c.arc(-8, -2, 3, 0, T); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(48, 0, 4 + Math.sin(t * 40) * 2, 0, T); c.fill();   // la hélice
    c.restore();
  }
  // lo que no es un proyectil normal; devuelve true si lo ha dibujado
  function proy(c, p, CAM, t) {
    if (p.demora > 0 && p.tipo !== 'barrido') return p.tipo === 'avion' || p.tipo === 'empuje';
    const x = p.x - CAM.x, y = p.y - CAM.y;
    if (p.tipo === 'barrido') {   // la columna del satélite, que se arrastra por el suelo
      const k = p.demora > 0 ? 1 - p.demora / 0.3 : 1; GOLPE_FORMAS.rayo(c, x, 0, y, k);
      c.fillStyle = 'rgba(124,240,255,.5)'; c.beginPath(); c.ellipse(x, y, 30, 8, 0, 0, T); c.fill(); return true;
    }
    if (p.tipo === 'avion') { avion(c, x, y, p.dir, t); return true; }
    if (p.tipo === 'empuje') return true;
    if (p.tipo === 'pegado') { if (Math.sin(t * 30) > 0) PROYECTIL_FORMAS.gatito(c, x, y, 0, t); return true; }
    return false;
  }
  // lo que espera al siguiente turno de su dueño: el humo morado de la raid y el gatito pegado, con su cuenta atrás
  function pendientes(c, P, CAM, t) {
    for (const n of P.pendientes || []) {
      const d = HABILIDADES.donde(P, n), x = d.x - CAM.x, y = d.y - CAM.y; if (x < -80 || x > PINTAR.V.w + 80) continue;
      if (n.tipo === 'raid') {
        for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; c.fillStyle = `rgba(170,110,255,${0.5 * (1 - k)})`; c.beginPath(); c.arc(x + Math.sin(t * 2 + i) * 10, y - 10 - k * 120, 12 + k * 26, 0, T); c.fill(); }
        PINTAR_TXT(c, tr('RAID'), x, y - 150, 16, '#e9a6ff');
      } else if (n.tipo === 'pega') {
        PROYECTIL_FORMAS.gatito(c, x, y, 0, t);
        c.fillStyle = Math.sin(t * 6) > 0 ? '#ff4b5c' : '#ffcb3d'; c.beginPath(); c.arc(x + 8, y - 12, 3.5, 0, T); c.fill();
      }
    }
  }
  return { proy, pendientes };
})();

;
// Fans of Boom · ICONOS de los tiros: una escena chiquita que cuenta qué hace cada tiro (la curva, el suelo y lo que pasa al final:
// se abre en trozos, rebota, sigue bajo tierra, cae un rayo…), con el proyectil de verdad. El SS lleva «SS» de marca de agua.
// Se usa en el Garaje y en los botones de la partida. Solo dibujo; cada icono se pinta una vez y se guarda.
'use strict';
const ICONOS = (() => {
  const T = 6.2832, S = 64, hechos = {};
  const suelo = (c, y) => { c.fillStyle = '#8a5a3c'; c.fillRect(0, y, S, S - y); c.fillStyle = '#6fd04a'; c.fillRect(0, y, S, 4); c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, y); c.lineTo(S, y); c.stroke(); };
  const curva = (c, pts, raya) => { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.setLineDash(raya ? [3, 4] : [5, 4]); c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); c.setLineDash([]); };
  function boom(c, x, y, r) {   // la estrella de la explosión
    c.fillStyle = '#ffcb3d'; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * T, k = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
    c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.arc(x, y, r * 0.32, 0, T); c.fill();
  }
  function bala(c, forma, x, y, a, k) {   // el proyectil del tiro, encogido
    const f = PROYECTIL_FORMAS[forma] || PROYECTIL_FORMAS.bola; c.save(); c.translate(x, y); c.scale(k || 0.8, k || 0.8); f(c, 0, 0, a, 0.3, { x: 0, y: 0, dir: 1 }); c.restore();
  }
  const flecha = (c, x0, y0, x1, y1, col) => {
    const a = Math.atan2(y1 - y0, x1 - x0); c.strokeStyle = col || '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = col || '#fff'; c.beginPath(); c.moveTo(x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4); c.lineTo(x1 + Math.cos(a + 2.4) * 7, y1 + Math.sin(a + 2.4) * 7); c.lineTo(x1 + Math.cos(a - 2.4) * 7, y1 + Math.sin(a - 2.4) * 7); c.fill();
  };
  const G = 48;   // la línea del suelo en el icono
  const ESCENAS = {
    nada(c, t) { curva(c, [6, 40, 26, -8, 44, 42]); boom(c, 46, G - 4, 9 + Math.min(5, t.radio / 12)); bala(c, t.forma, 34, 16, 0.6); },
    racimo(c, t, e) { curva(c, [4, 44, 20, 0, 30, 14]); bala(c, t.forma, 30, 14, 0, 0.6); for (let i = 0; i < Math.min(5, e.n); i++) { const x = 34 + i * 6; flecha(c, 32, 16, x, 34 + (i % 2) * 4, '#ffe9a8'); boom(c, x, G - 2, 4.5); } },
    rebota(c, t, e) { curva(c, [2, 36, 12, 4, 22, 46]); boom(c, 22, G - 3, 6); curva(c, [22, 46, 32, 22, 42, 46]); boom(c, 42, G - 3, 5); curva(c, [42, 46, 49, 32, 56, 46]); boom(c, 56, G - 3, 4); bala(c, t.forma, 32, 24, 0, 0.55); },
    fantasma(c, t) { curva(c, [2, 30, 12, 6, 22, 48]); c.strokeStyle = '#7cf0ff'; c.lineWidth = 3; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(22, 48); c.quadraticCurveTo(34, 66, 46, 48); c.stroke(); c.setLineDash([]); boom(c, 47, G - 4, 9); bala(c, t.forma, 32, 56, 0.4, 0.55); },
    taladro(c, t) { ESCENAS.fantasma(c, t); },
    combo(c, t, e) { flecha(c, 4, 30, 58, 30, '#fff'); for (let i = 0; i < Math.min(4, e.veces); i++) boom(c, 18 + i * 14, 30, 6); bala(c, t.forma, 8, 30, 0, 0.55); },
    parte(c, t, e) { curva(c, [4, 44, 18, 4, 30, 14]); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2.5; c.beginPath(); c.arc(30, 14, 8, 0, T); c.stroke(); bala(c, t.forma, 30, 14, 0, 0.55); for (let i = 0; i < Math.min(5, e.n); i++) flecha(c, 30, 20, 20 + i * 6, 40, '#ffe9a8'); },
    glitch(c, t) { curva(c, [4, 44, 12, 8, 22, 16]); c.fillStyle = '#7cf0ff'; for (let i = 0; i < 5; i++) c.fillRect(24 + i * 4, 12 + (i * 7) % 9, 3, 3); curva(c, [42, 16, 52, 20, 56, 44]); boom(c, 56, G - 4, 7); bala(c, t.forma, 44, 16, 0, 0.55); },
    vuelve(c, t) { curva(c, [4, 40, 24, 0, 46, 44]); boom(c, 46, G - 4, 7); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(44, 44); c.quadraticCurveTo(32, 18, 22, 42); c.stroke(); flecha(c, 24, 36, 22, 42, '#ffcb3d'); boom(c, 22, G - 4, 6); bala(c, t.forma, 34, 20, 0, 0.55); },
    cielo(c, t, e) {
      curva(c, [2, 44, 10, 18, 18, 44]); bala(c, t.forma, 18, 42, 0, 0.5);
      const xs = e.x.length > 1 ? [24, 38, 52] : [38];
      for (const x of xs) {
        if (e.estilo === 'gato' || e.estilo === 'pie') { c.fillStyle = e.estilo === 'gato' ? '#f5c242' : '#6a8a5a'; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, 26, 11, 14, 0, 0, T); c.fill(); c.stroke(); c.fillStyle = OL; for (const d of [-6, 0, 6]) { c.beginPath(); c.arc(x + d, 38, 2.4, 0, T); c.fill(); } }
        else if (e.estilo === 'trueno') { c.fillStyle = '#ffe96b'; c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 3, 0); c.lineTo(x - 6, 22); c.lineTo(x + 1, 22); c.lineTo(x - 4, 44); c.lineTo(x + 8, 18); c.lineTo(x + 1, 18); c.closePath(); c.fill(); c.stroke(); }
        else { c.fillStyle = 'rgba(124,240,255,.9)'; c.fillRect(x - 3, 0, 6, 44); c.strokeStyle = OL; c.lineWidth = 2; c.strokeRect(x - 3, -2, 6, 46); }
        boom(c, x, G - 3, 5);
      }
      if (e.porCarga) { c.fillStyle = '#c7c7d0'; c.strokeStyle = OL; c.lineWidth = 2; c.fillRect(46, 2, 10, 7); c.strokeRect(46, 2, 10, 7); c.fillStyle = '#7cb8ff'; c.fillRect(40, 4, 5, 3); c.fillRect(57, 4, 5, 3); }   // el satélite
    },
    tren(c, t) { flecha(c, 6, 36, 58, 36, '#ff7ad8'); bala(c, 'tren', 24, 40, 0, 0.55); boom(c, 56, G - 6, 6); },
    minas(c, t) { for (const x of [16, 38]) { bala(c, t.forma, x, G - 8, 0, 0.6); } flecha(c, 24, 26, 46, 26, '#ffe96b'); c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(16, G - 18, 2.5, 0, T); c.arc(38, G - 18, 2.5, 0, T); c.fill(); },
    barrido(c, t) { curva(c, [2, 44, 10, 18, 18, 44]); c.fillStyle = 'rgba(124,240,255,.9)'; c.fillRect(30, 0, 7, 46); c.strokeStyle = OL; c.lineWidth = 2; c.strokeRect(30, -2, 7, 48); flecha(c, 38, 40, 60, 40, '#7cf0ff'); for (const x of [22, 34]) boom(c, x, G - 3, 4.5); },
    pega(c, t) { curva(c, [4, 40, 22, 2, 40, 36]); bala(c, 'gatito', 42, 34, 0, 0.8); c.fillStyle = '#ff4b5c'; c.beginPath(); c.arc(50, 26, 3, 0, T); c.fill(); c.font = '800 13px system-ui'; c.fillStyle = '#ffe96b'; c.strokeStyle = OL; c.lineWidth = 3; c.strokeText('1', 52, 14); c.fillText('1', 52, 14); },
    muro(c, t) { curva(c, [2, 40, 16, 0, 30, 32]); c.fillStyle = '#ffb347'; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.ellipse(40, 40, 18, 12, 0, 0, T); c.fill(); c.stroke(); c.fillStyle = '#e8862a'; c.fillRect(32, 30, 4, 10); c.fillRect(42, 29, 4, 10); c.beginPath(); c.fillStyle = '#ffb347'; c.moveTo(48, 31); c.lineTo(52, 22); c.lineTo(55, 33); c.fill(); c.stroke(); },
    raid(c, t) { c.fillStyle = 'rgba(170,110,255,.8)'; for (const [x, y, r] of [[22, 40, 7], [26, 30, 8], [21, 22, 6]]) { c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); } c.fillStyle = '#7a3ad8'; c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.ellipse(40, 10, 14, 5, 0, 0, T); c.fill(); c.stroke(); for (const x of [32, 40, 48]) { c.fillStyle = '#3a3a44'; c.fillRect(x - 1.5, 18, 3, 6); boom(c, x, G - 3, 4); } },
    cadena(c, t) { bala(c, 'runa', 12, 40, 0, 0.6); for (const [x0, x1] of [[20, 34], [34, 52]]) { c.strokeStyle = '#ffe96b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 22); c.lineTo((x0 + x1) / 2, 14); c.lineTo(x1, 22); c.stroke(); } for (const x of [20, 34, 52]) { c.strokeStyle = '#ffe96b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 4); c.lineTo(x - 4, 22); c.lineTo(x + 2, 22); c.lineTo(x - 2, 42); c.stroke(); boom(c, x, G - 3, x === 20 ? 6 : 4.5); } },
    empuje(c, t) { boom(c, 32, G - 6, 10); bala(c, 'martillo', 32, 20, 0, 0.6); flecha(c, 22, 38, 4, 30, '#fff3b0'); flecha(c, 42, 38, 60, 30, '#fff3b0'); },
    artilleria(c, t) { bala(c, 'claqueta', 10, 40, 0, 0.5); for (let i = 0; i < 4; i++) { const x = 24 + i * 10; flecha(c, x - 14, 4 + i * 2, x, 36, '#ffcb3d'); boom(c, x, G - 3, 4.5); } },
  };
  function pinta(t, ss) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    c.fillStyle = ss ? '#5a1e6a' : '#2e1a4a'; c.beginPath(); rrPath(c, 1, 1, S - 2, S - 2, 12); c.fill();
    c.save(); c.beginPath(); rrPath(c, 1, 1, S - 2, S - 2, 12); c.clip();
    if (ss) { c.font = '400 44px "Luckiest Guy", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,203,61,.22)'; c.fillText('SS', S / 2, S / 2 + 2); }   // la marca de agua del Tiro Especial
    suelo(c, G); c.lineJoin = 'round'; c.lineCap = 'round';
    if (t.multi) for (let i = -1; i <= 1; i += 2) curva(c, [6, 40, 26 + i * 6, -6 + i * 4, 44 + i * 8, 44], true);   // varios a la vez, en abanico
    const e = t.efecto || {}; (ESCENAS[e.tipo] || ESCENAS.nada)(c, t, e);
    if (t.carga && !e.tipo) { c.fillStyle = '#c7c7d0'; c.strokeStyle = OL; c.lineWidth = 2; c.fillRect(46, 4, 10, 7); c.strokeRect(46, 4, 10, 7); flecha(c, 40, 14, 47, 8, '#7cf0ff'); }   // carga el satélite
    if ((t.viento == null ? 1 : t.viento) >= 1.5) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; for (const y of [8, 14]) { c.beginPath(); c.moveTo(4, y); c.quadraticCurveTo(12, y - 4, 18, y); c.stroke(); } }   // el viento le pega mucho
    c.restore();
    c.strokeStyle = ss ? '#ffcb3d' : OL; c.lineWidth = 3; c.beginPath(); rrPath(c, 1.5, 1.5, S - 3, S - 3, 12); c.stroke();
    return cv.toDataURL();
  }
  // el icono de un tiro (i = 0, 1 o 2 del móvil: el 2 es el SS)
  function tiro(def, i) { const k = def.id + ':' + i; return hechos[k] || (hechos[k] = pinta(def.tiros[i], i === 2)); }
  return { tiro };
})();

;
// Fans of Boom · PINTAR: el mundo (cielo, suelo, móviles, proyectil) y la cámara. El aspecto de la interfaz sobre el lienzo (viento, orden,
// minimapa) está en hud.js. Todo se dibuja en coordenadas lógicas: ancho fijo 960, alto según la pantalla.
'use strict';
function PINTAR_TXT(c, s, x, y, tam, col, alinea, fuente) {   // texto con contorno grueso, el estilo de la serie
  c.font = `800 ${tam}px ${fuente || '"Baloo 2", "Trebuchet MS", system-ui, sans-serif'}`; c.textAlign = alinea || 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = Math.max(3, tam / 5); c.strokeStyle = OL; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
}
const PINTAR = (() => {
  const C = BOOM.movil, WW = BOOM.mundo.ancho, WH = BOOM.mundo.alto;
  const V = { w: 960, h: 540 };   // lo que se ve del mundo, en píxeles lógicos
  const CAM = { x: 0, y: 0, ox: 0, oy: 0, libre: 0 };
  const NUBES = Array.from({ length: 9 }, (_, i) => ({ x: (i * 521) % 3400, y: 30 + (i * 97) % 240, r: 26 + (i * 13) % 26 }));

  function enfoca(x, y, ya) {   // a dónde mira la cámara (centrada en ese punto); ya = saltar sin deslizar
    CAM.ox = clamp(x - V.w / 2, 0, WW - V.w); CAM.oy = clamp(y - V.h / 2, 0, Math.max(0, WH - V.h));
    if (ya) { CAM.x = CAM.ox; CAM.y = CAM.oy; }
  }
  function sigue(P, dt) {
    if (CAM.libre > 0) CAM.libre -= dt;
    else if ((P.fase === 'vuelo' || P.fase === 'minas') && P.proys.some(p => !p.hecho)) { const p = P.proys.find(q => !q.hecho && q.tipo !== 'golpe') || P.proys.find(q => !q.hecho); if (p.tipo === 'avion') enfoca(p.blanco, p.y + 170); else enfoca(p.x, (p.tipo === 'golpe' ? TERRENO.suelo(p.x, 0) : p.y) - 40); }
    else if (P.actual && P.fase !== 'despues' && P.fase !== 'fin') enfoca(P.actual.x, P.actual.y - 100);
    const k = Math.min(1, dt * (P.fase === 'vuelo' ? 9 : 4.5));
    CAM.x += (CAM.ox - CAM.x) * k; CAM.y += (CAM.oy - CAM.y) * k;
  }
  function tamano(w, h) { V.w = w; V.h = h; enfoca(CAM.x + w / 2, CAM.y + h / 2, true); }

  function fondo(c, mapa) {
    const g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, mapa.cielo[0]); g.addColorStop(1, mapa.cielo[1]);
    c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
    for (const [par, alfa, alt] of [[0.25, 0.16, 360], [0.5, 0.22, 300]]) {   // dos capas de colinas lejanas
      c.fillStyle = `rgba(255,255,255,${alfa})`; c.beginPath(); c.moveTo(0, V.h);
      for (let x = 0; x <= V.w; x += 16) c.lineTo(x, WH - alt - CAM.y * par * 0.5 + Math.sin((x + CAM.x * par) / 130) * 40 + Math.sin((x + CAM.x * par) / 47) * 14 - CAM.y * 0.0);
      c.lineTo(V.w, V.h); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (const n of NUBES) {
      const x = ((n.x - CAM.x * 0.3) % 3400 + 3400) % 3400 - 200, y = n.y - CAM.y * 0.3;
      c.beginPath(); c.arc(x, y, n.r, 0, 6.2832); c.arc(x + n.r * 1.1, y + 6, n.r * 0.8, 0, 6.2832); c.arc(x - n.r, y + 8, n.r * 0.7, 0, 6.2832); c.fill();
    }
  }
  function vacio(c) {   // por debajo del mapa no hay nada: un degradado morado que se traga lo que cae
    const y = WH - CAM.y; if (y >= V.h) return;
    const g = c.createLinearGradient(0, y, 0, y + 200); g.addColorStop(0, '#2b1446'); g.addColorStop(1, '#0d0618'); c.fillStyle = g; c.fillRect(0, y, V.w, V.h - y + 1);
  }

  function movil(c, m, P, t) {
    const sx = m.x - CAM.x, sy = m.y - CAM.y;
    if (sx < -80 || sx > V.w + 80 || sy < -120 || sy > V.h + 120) return;
    const E = BOOM.equipos[m.equipo], activo = P.actual === m && P.fase !== 'fin';
    const incl = m.cayendo ? 0 : MOVIL.inclinacion(m); m.rot = (m.rot || 0) + (clamp(incl, -0.9, 0.9) - (m.rot || 0)) * 0.25;
    c.save(); c.translate(sx, sy); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, 26, 5, 0, 0, 6.2832); c.fill();
    c.rotate(m.rot); c.scale(m.dir, 1); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = OL;
    CUERPOS.pinta(c, m, E, t);
    c.restore();
    // el cañón NO se inclina con la cuesta: el ángulo del tiro se mide siempre desde el horizonte, desde el mismo punto que usa la física (FISICA.boca)
    c.save(); c.translate(sx, sy - C.centro); c.scale(m.dir, 1); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = OL;
    c.save(); c.rotate(-m.ang * Math.PI / 180); c.fillStyle = m.def.colores ? m.def.colores[1] : '#5b4b6e'; c.beginPath(); rrPath(c, -2, -4, C.boca + 2, 8, 3); c.fill(); c.stroke(); c.restore();
    c.fillStyle = E.claro; c.beginPath(); c.arc(0, -1, 8, 0, 6.2832); c.fill(); c.stroke();
    c.restore();
    const ancho = 54, vida = clamp(m.vida / m.vidaMax, 0, 1), by = sy - 54 - (activo ? Math.sin(t * 6) * 2 : 0);
    c.fillStyle = OL; c.beginPath(); rrPath(c, sx - ancho / 2 - 2, by - 2, ancho + 4, 11, 5); c.fill();
    c.fillStyle = vida > 0.5 ? '#6fd04a' : vida > 0.25 ? '#ffcb3d' : '#ff4b5c'; c.beginPath(); rrPath(c, sx - ancho / 2, by, Math.max(2, ancho * vida), 7, 3.5); c.fill();
    c.fillStyle = OL; c.fillRect(sx - ancho / 2, by + 11, ancho, 5); c.fillStyle = m.caos >= BOOM.caos.max ? '#ff4bd8' : '#b86bff'; c.fillRect(sx - ancho / 2 + 1, by + 12, (ancho - 2) * m.caos / BOOM.caos.max, 3);
    PINTAR_TXT(c, m.nombre, sx, by - 12, 15, activo ? '#ffffff' : E.claro);
    if (activo && (P.fase === 'apunta' || P.fase === 'cartel')) {   // flecha que bota sobre quien tira
      const ay = by - 34 + Math.sin(t * 7) * 4; c.fillStyle = E.color; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, ay + 12); c.lineTo(sx - 9, ay); c.lineTo(sx + 9, ay); c.closePath(); c.fill(); c.stroke();
    }
  }
  function marca(c, P) {   // la marca gris de dónde cayó el tiro anterior de quien tira: para corregir con ángulo y potencia
    const m = P.actual; if (!m || !m.marca || P.fase === 'vuelo') return;
    const x = m.marca.x - CAM.x, y = m.marca.y - CAM.y; if (x < -20 || x > V.w + 20) return;
    c.strokeStyle = 'rgba(32,16,44,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.stroke();
  }
  function guia(c, P) {   // una rayita corta hacia donde apunta el cañón, más larga con más potencia (no es la trayectoria)
    const m = P.actual; if (!m || P.fase !== 'apunta' || m.ia) return;
    const b = FISICA.boca(m), l = 14 + m.pot * 0.55;
    c.setLineDash([2, 7]); c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.85)';
    c.beginPath(); c.moveTo(b.x - CAM.x, b.y - CAM.y); c.lineTo(b.x - CAM.x + b.dx * l, b.y - CAM.y + b.dy * l); c.stroke(); c.setLineDash([]);
  }
  function proyectil(c, p, P, t) {
    if (p.tipo === 'golpe') return golpe(c, p);
    if (HAB_PINTA.proy(c, p, CAM, t)) return;   // el avión de la raid, el barrido del satélite, el gatito pegado…
    if (p.demora > 0) return;
    p.movil = p.movil || P.moviles[p.dueno].def.id;
    ESTELAS.estela(c, p, CAM.x, CAM.y, t);
    const x = p.x - CAM.x, y = p.y - CAM.y;
    if (p.tipo === 'rueda') return PROYECTIL_FORMAS[p.def.forma](c, x, y, 0, p.t, p);
    if (y < -6) {   // fuera de pantalla por arriba: una flechita en el borde que dice dónde va
      c.fillStyle = '#fff'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 8); c.lineTo(x - 9, 26); c.lineTo(x + 9, 26); c.closePath(); c.fill(); c.stroke();
      PINTAR_TXT(c, Math.round(-p.y) + ' m', x, 40, 15, '#fff'); return;
    }
    const f = PROYECTIL_FORMAS[p.def.forma] || PROYECTIL_FORMAS.bola;
    if (p.def.grande) { c.save(); c.translate(x, y); c.scale(1.8, 1.8); f(c, 0, 0, Math.atan2(p.vy, p.vx), p.t, p); c.restore(); }
    else f(c, x, y, Math.atan2(p.vy, p.vx), p.t, p);
  }
  function golpe(c, p) {   // lo que cae del cielo: se ve bajar mientras espera
    const x = p.x - CAM.x; if (x < -120 || x > V.w + 120) return;
    const k = clamp(1 - p.demora / p.demora0, 0, 1), y = Math.min(TERRENO.suelo(p.x, 0), WH) - CAM.y;
    c.save(); (GOLPE_FORMAS[p.estilo] || GOLPE_FORMAS.rayo)(c, x, 0, y, k); c.restore();
  }
  function minas(c, P, t) {   // los extras que esperan en el suelo, con su lucecita
    for (const n of P.minas || []) {
      const x = n.x - CAM.x, y = n.y - CAM.y; if (x < -20 || x > V.w + 20) continue;
      PROYECTIL_FORMAS.extra(c, x, y - 8, 0, t);
      c.fillStyle = Math.sin(t * 8 + n.x) > 0 ? '#ff4b5c' : '#ffcb3d'; c.beginPath(); c.arc(x + 7, y - 18, 2.6, 0, 6.2832); c.fill();
    }
  }

  function frame(c, P, dt, t) {
    sigue(P, dt);
    const sh = EFECTOS.FX.temblor, sx = sh ? (Math.random() - 0.5) * sh : 0, sy = sh ? (Math.random() - 0.5) * sh : 0;
    if (!ESCENARIO.fondo(c, V, CAM, t)) fondo(c, TERRENO.mapa());
    c.save(); c.translate(sx, sy);
    ESCENARIO.objetos(c, CAM, t, dt, true);   // lo medio enterrado, detrás del suelo
    const cv = TERRENO.canvas();
    if (cv) c.drawImage(cv, CAM.x, CAM.y, V.w, V.h, 0, 0, V.w, V.h);
    vacio(c); ESCENARIO.objetos(c, CAM, t, dt, false); marca(c, P);
    for (const m of P.moviles) if (m.vivo) movil(c, m, P, t);
    guia(c, P);
    if (P.cfg) ENTRENO.pinta(c, P, CAM);   // Entrenamiento o ayuda fácil: por dónde irá el tiro
    minas(c, P, t); HAB_PINTA.pendientes(c, P, CAM, t);
    for (const p of P.proys || []) if (!p.hecho) proyectil(c, p, P, t);
    EFECTOS.pinta(c, CAM.x, CAM.y);
    c.restore();
    ESCENARIO.ambiente(c, V, CAM, t, dt, P.viento || 0);   // hojas, papeles, lluvia… con el viento del turno
  }
  return { V, CAM, frame, enfoca, tamano };
})();

;
// Fans of Boom · HUD: lo que se dibuja encima del mundo en el lienzo. La rosa del viento, el tiempo, la barra de quién va después,
// el minimapa y el cartel de «tiro alto». Los botones y barras de control son HTML (controles.js).
'use strict';
const HUD = (() => {
  const WW = BOOM.mundo.ancho, WH = BOOM.mundo.alto, V = PINTAR.V, MM = { w: 216, h: 68, x: 12, y: 64 };   // el minimapa: 1/13,3 del mundo

  function viento(c, P) {   // la rosa del viento: flecha hacia donde sopla, más larga cuanto más fuerte. Oculta mientras se pasa el aparato.
    const x = V.w - 56, y = 56, oculto = P.fase === 'cartel';
    c.fillStyle = 'rgba(32,16,44,.78)'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 38, 0, 6.2832); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 34, y); c.lineTo(x + 34, y); c.moveTo(x, y - 34); c.lineTo(x, y + 34); c.stroke();
    if (oculto) { PINTAR_TXT(c, '?', x, y, 36, '#cdb9ea', 'center', FONT_D); return; }
    const w = P.viento, n = Math.abs(w), d = w < 0 ? -1 : 1, l = 6 + n * 1.1;
    if (n) {
      c.fillStyle = n > 16 ? '#ff7a8a' : n > 8 ? '#ffcb3d' : '#9be58a'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath();
      c.moveTo(x + d * l, y); c.lineTo(x + d * (l - 12), y - 11); c.lineTo(x + d * (l - 12), y - 4); c.lineTo(x - d * l, y - 4); c.lineTo(x - d * l, y + 4); c.lineTo(x + d * (l - 12), y + 4); c.lineTo(x + d * (l - 12), y + 11); c.closePath(); c.fill(); c.stroke();
    }
    PINTAR_TXT(c, String(n), x, y + 50, 22, '#fff');
  }
  function tiempo(c, P) {
    if (P.fase !== 'apunta' || P.entrena) return;
    const s = Math.max(0, Math.ceil(P.t)), x = V.w - 120, y = 56, poco = s <= 5;
    c.fillStyle = poco ? '#ff4b5c' : 'rgba(32,16,44,.78)'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 26, 0, 6.2832); c.fill(); c.stroke();
    PINTAR_TXT(c, String(s), x, y + 1, 28, '#fff', 'center', FONT_D);
  }
  function orden(c, P) {   // los que van a tirar, de izquierda a derecha; el primero es el de ahora
    const l = PARTIDA.orden(), w = 44, x0 = V.w / 2 - (l.length * w) / 2 - 20;
    l.forEach((m, i) => {
      const E = BOOM.equipos[m.equipo], x = x0 + i * w + w / 2, y = 30, r = i === 0 ? 20 : 15;
      c.fillStyle = E.color; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.stroke();
      PINTAR_TXT(c, String(m.plaza + 1), x, y + 1, i === 0 ? 20 : 15, '#fff', 'center', FONT_D);
    });
    if (l.length) PINTAR_TXT(c, tr('Va después'), x0 + l.length * w + 6, 30, 12, '#cdb9ea', 'left');
  }
  function minimapa(c, P) {
    const { x, y, w, h } = MM, k = w / WW;
    c.fillStyle = 'rgba(32,16,44,.72)'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); rrPath(c, x, y, w, h, 6); c.fill(); c.stroke();
    const cv = TERRENO.canvas(); if (cv) { c.save(); c.beginPath(); rrPath(c, x + 1, y + 1, w - 2, h - 2, 5); c.clip(); c.globalAlpha = 0.9; c.drawImage(cv, x, y + 1, w, WH * k); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.strokeRect(x + PINTAR.CAM.x * k, y + PINTAR.CAM.y * k, V.w * k, Math.min(V.h, WH) * k);
    for (const m of P.moviles) if (m.vivo) {
      c.fillStyle = BOOM.equipos[m.equipo].color; c.strokeStyle = OL; c.lineWidth = 1.5; c.beginPath(); c.arc(x + m.x * k, y + (m.y - 14) * k, m === P.actual ? 4.5 : 3.2, 0, 6.2832); c.fill(); c.stroke();
    }
  }
  function toca(px, py) {   // un toque sobre el minimapa lleva la cámara a ese sitio unos segundos
    const { x, y, w, h } = MM; if (px < x || px > x + w || py < y || py > y + h) return false;
    const k = w / WW; PINTAR.enfoca((px - x) / k, (py - y) / k + 100); PINTAR.CAM.libre = 3.5; return true;
  }
  function bono(c) {
    const b = EFECTOS.FX.cartel; if (!b) return;
    const k = b.t / b.dur, esc = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15) * 0.3);
    c.save(); c.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1; c.translate(V.w / 2, V.h * 0.3); c.scale(esc, esc); c.rotate(-0.05);
    PINTAR_TXT(c, b.s + '!', 0, 0, 56, '#ffcb3d', 'center', FONT_D); PINTAR_TXT(c, b.frase, 0, 42, 18, '#fff'); c.restore();
  }
  function evento(c, P) {   // el evento de mapa en curso: un cartel bajo la barra de turnos, con lo que hace y cuánto dura
    const e = P.evento; if (!e || P.fase === 'cartel') return;
    const txt = tr(e.def.nombre) + ' · ' + tr(e.def.nota);
    c.font = '800 15px "Baloo 2", system-ui, sans-serif'; const w = c.measureText(txt).width + 28;
    c.fillStyle = 'rgba(176,50,224,.9)'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); rrPath(c, V.w / 2 - w / 2, 56, w, 28, 14); c.fill(); c.stroke();
    PINTAR_TXT(c, txt, V.w / 2, 70, 15, '#fff');
  }
  function satelite(c, P, t) {   // el satélite de la Antena orbital (uno para todos los que la llevan) y su carga
    if (!P.satelite || !P.moviles.some(m => m.def.tiros.some(x => x.carga))) return;
    const x = V.w - 150, y = 108, n = P.satelite.carga, max = BOOM.satelite.max, lleno = n >= max;
    c.save(); c.translate(x, y + Math.sin(t * 2) * 2); c.lineWidth = 3; c.strokeStyle = OL;
    c.fillStyle = '#2e8bff'; c.fillRect(-26, -6, 14, 12); c.strokeRect(-26, -6, 14, 12); c.fillRect(12, -6, 14, 12); c.strokeRect(12, -6, 14, 12);   // las placas
    c.fillStyle = '#d8e4f0'; c.beginPath(); rrPath(c, -10, -9, 20, 18, 5); c.fill(); c.stroke();
    c.fillStyle = lleno && Math.sin(t * 10) > 0 ? '#ffffff' : '#7cf0ff'; c.beginPath(); c.arc(0, 0, 4, 0, 6.2832); c.fill();
    for (let i = 0; i < max; i++) { c.fillStyle = i < n ? '#7cf0ff' : 'rgba(32,16,44,.8)'; c.beginPath(); c.arc((i - (max - 1) / 2) * 13, 20, 5, 0, 6.2832); c.fill(); c.stroke(); }
    c.restore();
  }
  function frame(c, P, t) { evento(c, P); viento(c, P); tiempo(c, P); orden(c, P); minimapa(c, P); ENTRENO.mini(c, P, MM); satelite(c, P, t || 0); bono(c); }
  return { frame, toca, MM };
})();

;
// Fans of Boom · CONTROLES: los dos modos de apuntar. Botones (mover, grados, barra de potencia, tiro, ¡BOOM!) y teclado, o tirachinas por
// arrastre sobre el lienzo (se tira hacia atrás y se suelta). Los dos usan la misma física y las mismas acciones de PARTIDA.
'use strict';
const CONTROLES = (() => {
  const $p = () => $('#bm-panel');
  const mantenido = {};   // nombre -> segundos que lleva pulsado (para repetir más rápido cuanto más tiempo)
  const teclas = new Set();
  let arrastre = null;
  const TECLAS = { ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der', ArrowUp: 'aMas', w: 'aMas', W: 'aMas', ArrowDown: 'aMenos', s: 'aMenos', S: 'aMenos', q: 'pMenos', Q: 'pMenos', e: 'pMas', E: 'pMas' };
  const flecha = d => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${d > 0 ? 'M8 4l9 8-9 8z' : 'M16 4l-9 8 9 8z'}" fill="#fff" stroke="#20102c" stroke-width="2.4" stroke-linejoin="round"/></svg>`;

  function construye() {
    $p().innerHTML = `
      <div class="bm-grupo bm-mueve"><div class="bm-fila"><button class="bm-rd" data-m="izq" aria-label="${tr('Mover a la izquierda')}">${flecha(-1)}</button><button class="bm-rd" data-m="der" aria-label="${tr('Mover a la derecha')}">${flecha(1)}</button></div>
        <div class="bm-energia" title="${tr('Camino que te queda')}"><i id="bm-en"></i></div></div>
      <div class="bm-grupo"><span class="bm-et">${tr('ÁNGULO')}</span><div class="bm-fila"><button class="bm-mini" data-m="aMenos">−</button><b id="bm-ang" class="bm-num">45°</b><button class="bm-mini" data-m="aMas">+</button></div></div>
      <div class="bm-grupo bm-gpot"><span class="bm-et">${tr('POTENCIA')} <b id="bm-potn">55</b></span><div id="bm-barra"><i id="bm-pot"></i></div></div>
      <div class="bm-grupo bm-tiros"><button class="bm-tiro" data-t="0"><img class="bm-ico" alt=""><span>${tr('TIRO 1')}</span></button><button class="bm-tiro" data-t="1"><img class="bm-ico" alt=""><span>${tr('TIRO 2')}</span></button><button class="bm-tiro bm-ss" data-t="2"><img class="bm-ico" alt=""><span>SS</span></button></div>
      <button id="bm-fuego" class="bm-fuego">${tr('¡BOOM!')}</button>`;
    $p().querySelectorAll('[data-m]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); mantenido[b.dataset.m] = 0; toque(b.dataset.m); });
      for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { delete mantenido[b.dataset.m]; });
    });
    $p().querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { PARTIDA.eligeTiro(+b.dataset.t); play('select'); }));
    $('#bm-fuego').addEventListener('click', () => PARTIDA.dispara());
    $('#bm-objetos').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && PARTIDA.get().actual && !PARTIDA.get().actual.ia && PARTIDA.get().fase === 'apunta') { if (PARTIDA.usaObjeto(b.dataset.o)) play('heal'); } });
    const barra = $('#bm-barra'), pon = e => { const r = barra.getBoundingClientRect(); PARTIDA.fija(PARTIDA.get().actual.ang, Math.round(5 + clamp((e.clientX - r.left) / r.width, 0, 1) * 95)); };
    barra.addEventListener('pointerdown', e => { barra.setPointerCapture(e.pointerId); barra.dataset.on = 1; pon(e); });
    barra.addEventListener('pointermove', e => { if (barra.dataset.on) pon(e); });
    for (const ev of ['pointerup', 'pointercancel']) barra.addEventListener(ev, () => { delete barra.dataset.on; });
  }
  function toque(n) {   // el primer toque mueve un solo grado o punto: para afinar
    if (n === 'aMas') PARTIDA.apunta(1, 0); else if (n === 'aMenos') PARTIDA.apunta(-1, 0); else if (n === 'pMas') PARTIDA.apunta(0, 1); else if (n === 'pMenos') PARTIDA.apunta(0, -1);
  }
  // cada fotograma: lo que se mantiene pulsado (botones o teclas)
  function frame(dt) {
    const P = PARTIDA.get(); if (!P) return;
    for (const t of teclas) { if (!(t in mantenido)) { mantenido[t] = 0; toque(t); } }
    for (const n of Object.keys(mantenido)) {
      const t = mantenido[n] += dt, v = t > 1.2 ? 60 : t > 0.3 ? 22 : 0;
      if (n === 'izq' || n === 'der') PARTIDA.mueve(n === 'izq' ? -1 : 1, dt);
      else if (t > 0.3) { const d = v * dt; if (n === 'aMas') PARTIDA.apunta(d, 0); else if (n === 'aMenos') PARTIDA.apunta(-d, 0); else if (n === 'pMas') PARTIDA.apunta(0, d); else if (n === 'pMenos') PARTIDA.apunta(0, -d); }
    }
    const m = P.actual, humano = m && !m.ia && P.fase === 'apunta';
    $p().hidden = !(P.fase === 'apunta' || P.fase === 'vuelo' || P.fase === 'despues') || !m || m.ia;
    const partir = PARTIDA.puedePartir();
    $p().classList.toggle('bm-quieto', !humano && !partir);
    const fu = $('#bm-fuego'), ft = tr(partir ? '¡PARTE!' : '¡BOOM!'); if (fu.textContent !== ft) fu.textContent = ft;
    const ob = $('#bm-objetos'); ob.hidden = $p().hidden || !m || m.ia;
    if (!ob.hidden) {
      const clave = m.id + ':' + m.objetos.join(',') + (m.doble ? 'D' : '') + (m.bungee ? 'B' : '');
      if (ob.dataset.k !== clave) { ob.dataset.k = clave; ob.innerHTML = m.objetos.map(o => `<button class="bm-obj" data-o="${o}" title="${tr(BOOM.objetos.lista[o].nota)}">${tr(BOOM.objetos.lista[o].nombre)}</button>`).join('') + (m.doble ? `<i class="bm-act">${tr('Doble listo')}</i>` : '') + (m.bungee ? `<i class="bm-act">${tr('Bungee puesto')}</i>` : ''); }
      ob.classList.toggle('bm-quieto', !humano);
    }
    if (m) {
      $('#bm-ang').textContent = Math.round(m.ang) + '°'; $('#bm-potn').textContent = Math.round(m.pot);
      $('#bm-pot').style.width = ((m.pot - 5) / 95 * 100) + '%'; $('#bm-en').style.width = (m.energia / BOOM.movil.energia * 100) + '%';
      $p().querySelectorAll('[data-t]').forEach(b => {   // cada botón con el icono de su tiro (dice qué hace), su nombre y si se puede usar
        const i = +b.dataset.t, tt = m.def.tiros[i], img = b.firstChild, sp = b.lastChild; b.classList.toggle('bm-on', i === m.tiro); if (!tt) return;
        const src = ICONOS.tiro(m.def, i); if (img.getAttribute('src') !== src) img.src = src;
        let txt = tr(i === 0 ? 'TIRO 1' : 'TIRO 2'), off = false;
        if (i === 1) { off = !PARTIDA.t2Listo(m); txt = off ? tr('RECARGA') : txt + (tt.efecto && tt.efecto.porCarga ? ' ·' + P.satelite.carga : ''); }
        if (i === 2) { off = m.caos < BOOM.caos.max; txt = off ? Math.floor(m.caos) + '%' : 'SS'; }
        b.disabled = off; b.title = tr(tt.nombre) + (i === 1 && off ? ' · ' + tr('El Tiro 2 no se puede usar dos turnos seguidos.') : '');
        if (sp.textContent !== txt) sp.textContent = txt;
      });
      $p().style.setProperty('--eq', BOOM.equipos[m.equipo].color);
    }
  }

  // ---- teclado ----
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const P = PARTIDA.get();
    if (P && P.fase === 'vuelo' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); PARTIDA.dispara(); return; }   // partir el Rage quit en el aire
    if (!P || P.fase !== 'apunta') { if (e.key === 'Enter' && P && P.fase === 'cartel') PARTIDA.listo(); return; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); PARTIDA.dispara(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') PARTIDA.eligeTiro(+e.key - 1);
    else if (TECLAS[e.key]) { e.preventDefault(); teclas.add(TECLAS[e.key]); }
  });
  addEventListener('keyup', e => { const t = TECLAS[e.key]; if (t) { teclas.delete(t); delete mantenido[t]; } });

  // ---- tirachinas: se arrastra hacia atrás desde cualquier punto del mapa y al soltar sale el tiro ----
  const MAX_TIRO = 170, MIN_TIRO = 36;
  function vector() {   // hacia dónde y con qué fuerza saldría el tiro con el arrastre actual
    const ax = arrastre.x0 - arrastre.x1, ay = arrastre.y1 - arrastre.y0, largo = Math.hypot(ax, ay);
    return { dir: ax >= 0 ? 1 : -1, ang: Math.round(clamp(Math.atan2(ay, Math.abs(ax)) * 180 / Math.PI, 0, 90)), pot: Math.round(clamp(largo / MAX_TIRO * 100, 5, 100)), largo };
  }
  function empieza(x, y) {
    const P = PARTIDA.get(); if (SAVE.control !== 'tirachinas' || !P || P.fase !== 'apunta' || P.actual.ia || P.pausa) return false;
    arrastre = { x0: x, y0: y, x1: x, y1: y }; return true;
  }
  function mueve(x, y) { if (!arrastre) return; arrastre.x1 = x; arrastre.y1 = y; const v = vector(); if (v.largo > 8) PARTIDA.fija(v.ang, v.pot, v.dir); }
  function suelta() {
    if (!arrastre) return; const v = vector(); arrastre = null;
    if (v.largo >= MIN_TIRO) { PARTIDA.fija(v.ang, v.pot, v.dir); PARTIDA.dispara(); }
  }
  function pinta(c) {
    if (!arrastre) return; const v = vector();
    c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = OL; c.beginPath(); c.moveTo(arrastre.x0, arrastre.y0); c.lineTo(arrastre.x1, arrastre.y1); c.stroke();
    c.lineWidth = 3.5; c.strokeStyle = v.largo >= MIN_TIRO ? '#ffcb3d' : '#cdb9ea'; c.stroke();
    c.fillStyle = '#ffcb3d'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(arrastre.x1, arrastre.y1, 10, 0, 6.2832); c.fill(); c.stroke();
    PINTAR_TXT(c, `${v.ang}°  ·  ${v.pot}`, arrastre.x1, arrastre.y1 - 28, 20, '#fff');
  }
  return { construye, frame, empieza, mueve, suelta, pinta };
})();

;
// Fans of Boom · DEMOS: la firma de cada tiro cuando se grabó su vídeo del Garaje (demos/<movil>-<tiro>.mp4).
// Lo escribe herramientas/boom/demos.js: no se toca a mano. Si la firma del tiro ya no coincide, el Garaje no enseña el vídeo viejo.
'use strict';
const BOOM_DEMOS = {
 "tapacubos:0": "1q0as08",
 "gatotanque:1": "1c4f849",
 "carroza:1": "15fxjfa",
 "tapacubos:1": "1kxosvf",
 "tapacubos:2": "3sde7q",
 "ataud:0": "7qyjt5",
 "ataud:1": "me1b51",
 "ataud:2": "ar5iwr",
 "antena:0": "10ot6ow",
 "antena:1": "1hc6f2m",
 "antena:2": "116sktn",
 "gatotanque:0": "jk7av2",
 "gatotanque:2": "1eqww19",
 "carroza:0": "7kshpn",
 "carroza:2": "igcaw3",
 "carro:0": "s5nknc",
 "carro:1": "13ye9eg",
 "carro:2": "mvfm1u",
 "silla:0": "qs30du",
 "silla:1": "1nttw2p",
 "silla:2": "18uomvv",
 "drakkar:0": "1f4j06p",
 "drakkar:1": "ci3z39",
 "drakkar:2": "10xxjx6",
 "grua:0": "6wibpz",
 "grua:1": "1agtxea",
 "grua:2": "lze8e7"
};

;
// Fans of Boom · GARAJE: elegir móvil al preparar la partida. Una ficha por facción con su dibujo, su piloto y sus tres tiros
// (cuánto pegan, cuánto les afecta el viento y qué hacen). Se abre en la ventana de encima (#bm-modal) y avisa de la elección.
'use strict';
const GARAJE = (() => {
  const viento = t => (t.viento == null ? 1 : t.viento);   // el del proyectil que se tira (el golpe del cielo cae recto, pero el marcador sí lleva viento)
  const QUE = {   // lo que hace cada efecto, en una frase
    racimo: 'Se abre en trozos arriba del todo.', rebota: 'Rebota y explota otra vez.', fantasma: 'Atraviesa el suelo flotando y explota al salir.', taladro: 'Se mete en el suelo, sube haciendo una curva y explota al salir.',
    combo: 'Explota varias veces seguidas.', parte: 'Pulsa otra vez en el aire y se parte.', glitch: 'Arriba del todo salta hacia delante.', vuelve: 'Rebota hacia ti y explota otra vez.',
    cielo: 'Donde cae, golpe desde el cielo.', barrido: 'Donde cae, el rayo del satélite barre el suelo hacia delante.', pega: 'Se pega a lo que toca y explota en tu siguiente turno.',
    muro: 'Aplasta y se queda tumbado como un muro nuevo.', raid: 'Marca con humo: en tu siguiente turno pasa un avión y lo bombardea.', cadena: 'Un trueno donde cae que salta a los rivales cercanos.',
    empuje: 'Explota y empuja lejos a todos los que pille.', artilleria: 'Donde cae, una fila de obuses de un lado a otro.', tren: 'Sale un tren hacia el rival más cercano.', minas: 'Se queda en el suelo y anda hacia el rival en tu siguiente turno.',
  };
  function dano(t) {   // el daño de un tiro tal como se lee en la ficha: «105 × 4», «110 + 110 por carga»…
    const e = t.efecto || {};
    if (e.tipo === 'cielo') return (e.x.length > 1 ? e.dano + ' × ' + e.x.length : String(e.dano)) + (e.porCarga ? ' ' + tr('+{n} por carga', { n: e.porCarga }) : '');
    if (e.tipo === 'parte') return t.dano + ' / ' + e.trozo.dano + ' × ' + e.n;
    if (e.tipo === 'barrido') return e.dano + ' × ' + Math.round(e.largo / e.cada) + ' ' + tr('+{n} por carga', { n: e.porCarga });
    if (e.tipo === 'raid' || e.tipo === 'artilleria') return e.dano + ' × ' + e.n;
    if (e.tipo === 'pega') return String(e.dano);
    if (e.tipo === 'cadena') return e.dano + ' → ' + Math.round(e.dano * e.baja) + ' → ' + Math.round(e.dano * e.baja * e.baja);
    const n = e.tipo === 'racimo' ? e.n : e.tipo === 'combo' ? e.veces : e.tipo === 'rebota' ? e.veces + 1 : e.tipo === 'vuelve' ? 2 : 1, m = t.multi ? t.multi.n : 1;
    return t.dano + (n * m > 1 ? ' × ' + n * m : '');
  }
  function dibujo(def) {   // el móvil pintado en un lienzo pequeño, con el banderín del equipo naranja
    const cv = document.createElement('canvas'), k = 2; cv.width = 140 * k; cv.height = 84 * k; cv.className = 'bm-g-cv';
    const c = cv.getContext('2d'); c.scale(k * 1.35, k * 1.35); c.translate(52, 56);
    CUERPOS.pinta(c, { def }, BOOM.equipos[0], 0);
    c.save(); c.translate(0, -BOOM.movil.centro); c.rotate(-0.6); c.fillStyle = def.colores[1]; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); rrPath(c, -2, -4, BOOM.movil.boca + 2, 8, 3); c.fill(); c.stroke(); c.restore();
    return cv;
  }
  // vídeo cortito de cada tiro (grabado con herramientas/boom/demos.js); solo si se grabó con el tiro tal como es ahora
  const hayDemo = (d, i) => typeof BOOM_DEMOS !== 'undefined' && BOOM_DEMOS[d.id + ':' + i] === firma(d.tiros[i]);
  function demo(caja, id, t) {
    play('select');
    const v = document.createElement('div'); v.className = 'bm-g-video';
    v.innerHTML = `<div><video src="demos/${id}.mp4" autoplay muted loop playsinline></video><b>${tr(t.nombre)}</b><small>${tr('Toca para cerrar')}</small></div>`;
    v.onclick = e => { e.stopPropagation(); v.remove(); };
    caja.append(v);
  }
  function abre(actual, alElegir) {
    const caja = document.createElement('div'); caja.className = 'bm-tarjeta bm-garaje';
    caja.innerHTML = `<h2>${tr('GARAJE')}</h2><p class="bm-nota">${tr('Un móvil por facción. Lo que más pega, menos agujero hace; y al que más le afecta el viento, más pega.')}</p><div class="bm-g-lista"></div><button class="bm-btn bm-sec" id="bm-g-x">${tr('CERRAR')}</button>`;
    const lista = caja.querySelector('.bm-g-lista');
    for (const d of BOOM.moviles) {
      const f = document.createElement('button'); f.className = 'bm-g-ficha' + (d.id === actual ? ' bm-on' : ''); f.style.setProperty('--c1', d.colores[0]); f.style.setProperty('--c2', d.colores[1]);
      f.append(dibujo(d));
      const tiros = d.tiros.map((t, i) => `<li class="${i === 2 ? 'bm-g-ss' : ''}">${hayDemo(d, i) ? `<span class="bm-g-ver" role="button" tabindex="0" data-v="${d.id}-${i}" title="${tr('Ver cómo es')}"><img class="bm-ico" src="${ICONOS.tiro(d, i)}" alt=""><i></i></span>` : `<img class="bm-ico" src="${ICONOS.tiro(d, i)}" alt="">`}<div><b>${i < 2 ? tr('TIRO ' + (i + 1)) : 'SS'} · ${tr(t.nombre)}</b><span>${tr('Daño')} ${dano(t)} · ${tr('Viento')} ×${String(viento(t)).replace('.', ',')}</span>${t.efecto ? `<em>${tr(QUE[t.efecto.tipo])}</em>` : t.carga ? `<em>${tr('Carga el satélite.')}</em>` : ''}${i === 1 ? `<em class="bm-g-cd">${tr('No se puede usar dos turnos seguidos.')}</em>` : ''}</div></li>`).join('');
      f.insertAdjacentHTML('beforeend', `<div class="bm-g-txt"><h3>${tr(d.nombre)}</h3><small>${tr(d.faccion)} · ${d.piloto} · ${tr('Vida')} ${d.vida}</small><p>${tr(d.nota)}</p><ul>${tiros}</ul></div>`);
      f.onclick = e => {
        const v = e.target.closest('.bm-g-ver');
        if (v) { e.stopPropagation(); return demo(caja, v.dataset.v, d.tiros[+v.dataset.v.split('-').pop()]); }
        play('select'); alElegir(d.id);
      };
      f.onkeydown = e => { const v = e.target.closest('.bm-g-ver'); if (v && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); v.click(); } };
      lista.append(f);
    }
    $('#bm-modal').replaceChildren(caja); $('#bm-modal').hidden = false;
    caja.querySelector('#bm-g-x').onclick = () => { play('select'); $('#bm-modal').hidden = true; };
  }
  function firma(t) {   // huella corta de un tiro: si cambia una cifra, cambia (así el vídeo de demo viejo deja de salir)
    let h = 5381; for (const ch of JSON.stringify(t)) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    return h.toString(36);
  }
  return { abre, firma };
})();

;
// Fans of Boom · ENTRENAMIENTO y AYUDA FÁCIL. Entrenamiento: tú contra una diana que no tira (el becario de prácticas), sin rango;
// mientras apuntas se ven DOS líneas: por dónde iría el tiro sin viento (azul) y por dónde va de verdad (blanca, con viento y eventos),
// y un consejo por turno. Ayuda fácil (se pone por jugador al preparar la partida): solo la línea sin viento; el viento lo pones tú.
'use strict';
const ENTRENO = (() => {
  const CONSEJOS = [
    'Cambia el ángulo y la potencia: la línea de puntos dice dónde caerá el tiro.',
    'Mira la rosa del viento: empuja el tiro hacia donde apunta la flecha, y más cuanto más grande es el número.',
    'Con 70° o más el tiro duele más (TIRO ALTO). Si además sale por arriba de la pantalla, todavía más.',
    'Cada móvil tiene dos tiros: prueba el Tiro 2 con su botón o con las teclas 1 y 2.',
    'Cuando la barra de CAOS se llena (la morada, bajo la vida), puedes lanzar el Tiro Especial (SS).',
    'Lo que más pega, menos agujero hace. Los tiros flojos abren el suelo: cava bajo tu rival y que caiga al vacío.',
    'Moverte gasta el camino del turno, y tardar en tirar o usar objetos te retrasa en la cola de turnos.',
  ];
  const cache = { real: { k: '', r: null }, cero: { k: '', r: null } };
  let consejo = { turno: -1, i: -1 };

  function abre() { GARAJE.abre(PANT.movil(), id => { $('#bm-modal').hidden = true; empieza(id); }); }
  function empieza(movil) {
    const otros = BOOM.moviles.filter(d => d.id !== movil), rival = otros[Math.floor(Math.random() * otros.length)].id;
    consejo = { turno: -1, i: -1 };
    PANT.juegaCon({ modo: '1v1', mapa: PANT.mapa(), entrena: true, rango: false,
      slots: [{ ia: false, nombre: '', movil }, { ia: true, diana: true, nombre: tr('Becario de prácticas'), movil: rival }] });
  }
  // la trayectoria del tiro que vas a hacer; se recalcula solo cuando cambia algo
  function trayectoria(P, m, conViento) {   // conViento = false: sin viento ni eventos de mapa
    const ca = cache[conViento ? 'real' : 'cero'], k = [m.x, m.y, m.ang, m.pot, m.dir, m.tiro, conViento ? P.viento : 0, conViento && P.evento ? P.evento.def.id : '', P.turnos].join(',');
    if (k !== ca.k) { ca.k = k; ca.r = FISICA.traza(m, conViento ? P.viento : 0, P.moviles, conViento ? P.evento : null); }
    return ca.r;
  }
  function pinta(c, P, CAM) {
    const m = P.actual;
    if (!m || m.ia || P.fase !== 'apunta') return;
    const entreno = P.entrena;
    if (!entreno && !m.facil) return;
    linea(c, P, m, CAM, trayectoria(P, m, false), entreno ? '#7cb8ff' : '#fff', entreno);
    if (entreno) { linea(c, P, m, CAM, trayectoria(P, m, true), '#fff', false); pintaConsejo(c, P); }
  }
  function linea(c, P, m, CAM, tr0, col, tenue) {
    const V = PINTAR.V, { puntos, p } = tr0, T = m.def.tiros[m.tiro], ef = T.efecto || {};
    c.save(); c.lineCap = 'round'; if (tenue) c.globalAlpha = 0.7;
    for (let i = 0; i < puntos.length; i += 4) {
      const x = puntos[i] - CAM.x, y = puntos[i + 1] - CAM.y; if (x < -10 || x > V.w + 10 || y < -10 || y > V.h + 10) continue;
      c.fillStyle = OL; c.beginPath(); c.arc(x, y, 4.2, 0, 6.2832); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(x, y, 2.6, 0, 6.2832); c.fill();
    }
    const fx = p.x - CAM.x, fy = p.y - CAM.y, cae = p.fin && (p.fin.tipo === 'terreno' || p.fin.tipo === 'movil');
    if (cae) {
      const r = ef.tipo === 'cielo' ? ef.radio : T.radio;
      c.setLineDash([6, 6]); c.lineWidth = 3; c.strokeStyle = tenue ? col : '#ffcb3d'; c.beginPath(); c.arc(fx, fy, r, 0, 6.2832); c.stroke(); c.setLineDash([]);
      if (ef.tipo === 'cielo') { c.globalAlpha = 0.35; c.fillStyle = '#7cf0ff'; c.fillRect(fx - 4, 0, 8, fy); c.globalAlpha = 1; }   // por ahí caerá el golpe
      c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(fx - 9, fy - 9); c.lineTo(fx + 9, fy + 9); c.moveTo(fx + 9, fy - 9); c.lineTo(fx - 9, fy + 9); c.stroke();
      c.strokeStyle = tenue ? col : '#ffcb3d'; c.lineWidth = 2.5; c.stroke();
    } else if (fx > -20 && fx < V.w + 20) PINTAR_TXT(c, tr('Fuera'), clamp(fx, 40, V.w - 40), clamp(fy, 30, V.h - 30), 18, '#cdb9ea');
    if (cae && (fx < 0 || fx > V.w)) {   // cae fuera de la pantalla: una flecha en el borde con la distancia
      const d = fx < 0 ? -1 : 1, x = d < 0 ? 26 : V.w - 26, y = clamp(fy, 150, V.h - 150);
      c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(x + d * 14, y); c.lineTo(x - d * 6, y - 13); c.lineTo(x - d * 6, y + 13); c.closePath(); c.fill(); c.stroke();
      PINTAR_TXT(c, Math.round(Math.abs(p.x - m.x)) + ' m', x - d * 16, y + 24, 14, col, d < 0 ? 'left' : 'right');
    }
    c.restore();
  }
  function pintaConsejo(c, P) {   // un consejo por turno, arriba (partido en líneas si no cabe), y qué es cada línea
    const V = PINTAR.V;
    if (consejo.turno !== P.turnos) { consejo.turno = P.turnos; consejo.i = (consejo.i + 1) % CONSEJOS.length; }
    const estrecho = V.w < 700, tam = estrecho ? 13 : 15, max = estrecho ? V.w - 60 : Math.min(V.w - 360, 560), lineas = [];
    c.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`;
    for (const p of tr(CONSEJOS[consejo.i]).split(' ')) {
      const l = lineas.length ? lineas[lineas.length - 1] + ' ' + p : p;
      if (lineas.length && c.measureText(l).width <= max) lineas[lineas.length - 1] = l; else lineas.push(p);
    }
    lineas.unshift(tr('ENTRENAMIENTO') + ' · ' + tr('Dianas: {n}', { n: P.aciertos }));
    lineas.push(tr('Azul: sin viento · Blanca: con el viento de ahora'));
    const alto = tam + 6, w = Math.min(V.w - 32, Math.max(...lineas.map(l => c.measureText(l).width)) + 28), y0 = estrecho ? Math.round(V.h * 0.36) : 150;   // debajo del minimapa y del viento, sin tapar los objetos
    c.fillStyle = 'rgba(32,16,44,.86)'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); rrPath(c, V.w / 2 - w / 2, y0, w, lineas.length * alto + 10, 14); c.fill(); c.stroke();
    const n = lineas.length - 1;
    lineas.forEach((l, i) => PINTAR_TXT(c, l, V.w / 2, y0 + 5 + alto / 2 + i * alto, i === n ? tam - 2 : tam, i === 0 ? '#ffcb3d' : i === n ? '#7cb8ff' : '#ffe9c6'));
  }
  // en el minimapa: el camino y dónde cae, para cuando el final queda fuera de la pantalla
  function mini(c, P, MM) {
    const m = P.actual; if (!m || m.ia || P.fase !== 'apunta' || (!P.entrena && !m.facil)) return;
    const k = MM.w / BOOM.mundo.ancho;
    for (const [conViento, col] of P.entrena ? [[false, '#7cb8ff'], [true, '#fff']] : [[false, '#fff']]) {
      const { puntos, p } = trayectoria(P, m, conViento);
      c.fillStyle = col; for (let i = 0; i < puntos.length; i += 16) if (puntos[i + 1] >= 0) c.fillRect(MM.x + puntos[i] * k - 1, MM.y + puntos[i + 1] * k - 1, 2, 2);
      c.strokeStyle = col; c.lineWidth = 2; const x = MM.x + p.x * k, y = MM.y + clamp(p.y, 0, BOOM.mundo.alto) * k;
      c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke();
    }
  }
  return { abre, empieza, pinta, mini };
})();

;
// Fans of Boom · PANTALLAS: lo que va en HTML encima del lienzo. La portada, preparar la partida (modo, plazas, mapa), el cartel de
// «Le toca a…» del hot seat, la pausa, las opciones y el final.
'use strict';
const PANT = (() => {
  const ui = () => $('#bm-ui'), modal = () => $('#bm-modal');
  const NIVELES = ['FÁCIL', 'NORMAL', 'DIFÍCIL'];
  const PREP = Object.assign({ modo: '1v1', mapa: 'oficina', slots: [] }, SAVE.ultima || {});
  const asegura = () => {   // una plaza por jugador del modo; las que faltan son personas, salvo la segunda del 1 contra 1, que arranca como IA
    const n = BOOM.modos[PREP.modo].equipos.length;
    for (let i = 0; i < n; i++) if (!PREP.slots[i]) PREP.slots[i] = { ia: i === 1, nivel: 1, nombre: '', movil: BOOM.moviles[i % BOOM.moviles.length].id };
    for (const s of PREP.slots) if (!s.movil || !BOOM.moviles.some(d => d.id === s.movil)) s.movil = BOOM.moviles[0].id;
    PREP.slots.length = Math.max(PREP.slots.length, n);
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let escena = 'portada';

  // partida con rango: una persona contra una IA en 1 contra 1 (la IA se ajusta al rango)
  const conRango = () => { const s = PREP.slots; return PREP.modo === '1v1' && s[0] && s[1] && s[0].ia !== s[1].ia; };
  const insignia = () => `<span class="bm-rango"><b>${tr(RANGO.nombre(RANGO.puntos()))}</b> · ${RANGO.puntos()}</span>`;
  function cierraTodo() { for (const id of ['#bm-portada', '#bm-prepara', '#bm-cartel', '#bm-modal', '#bm-pausa']) $(id).hidden = true; }
  function portada() {
    escena = 'portada'; cierraTodo(); PARTIDA.parar(); $('#bm-pausa').hidden = true;
    $('#bm-portada').hidden = false; $('#bm-rg').innerHTML = insignia();
  }
  function prepara() {
    escena = 'prepara'; cierraTodo(); asegura();
    const E = BOOM.equipos, equipos = BOOM.modos[PREP.modo].equipos;
    const filas = PREP.slots.slice(0, equipos.length).map((s, i) => `
      <div class="bm-slot" style="--eq:${E[equipos[i]].color}">
        <span class="bm-punto"></span>
        <input class="bm-nombre" data-i="${i}" maxlength="12" value="${esc(s.nombre)}" placeholder="${tr('Jugador {n}', { n: i + 1 })}" ${s.ia ? 'disabled' : ''}>
        <button class="bm-chip" data-ia="${i}">${tr(s.ia ? 'IA' : 'PERSONA')}</button>
        <button class="bm-chip bm-ayuda${s.facil ? ' bm-on' : ''}" data-facil="${i}" ${s.ia ? 'style="visibility:hidden"' : ''} title="${tr('Ayuda fácil: ves por dónde iría el tiro sin viento')}">${tr(s.facil ? 'FÁCIL' : 'SIN AYUDA')}</button>
        <button class="bm-chip bm-movil" data-movil="${i}" style="--c1:${BOOM.moviles.find(d => d.id === s.movil).colores[0]}">${esc(tr(BOOM.moviles.find(d => d.id === s.movil).nombre))}</button>
        <button class="bm-chip bm-nivel" data-nivel="${i}" ${s.ia && !(conRango()) ? '' : 'style="visibility:hidden"'}>${tr(NIVELES[s.nivel])}</button>
      </div>`).join('');
    const personas = PREP.slots.slice(0, equipos.length).filter(s => !s.ia).length;
    $('#bm-prepara').innerHTML = `
      <h2 class="bm-h2">${tr('PREPARA LA PARTIDA')}</h2>
      <div class="bm-tabs"><button data-modo="1v1" class="${PREP.modo === '1v1' ? 'bm-on' : ''}">${tr('1 CONTRA 1')}</button><button data-modo="2v2" class="${PREP.modo === '2v2' ? 'bm-on' : ''}">${tr('DOBLES')}</button></div>
      <div class="bm-slots">${filas}</div>
      <div class="bm-mapas">${BOOM.mapas.map(m => `<button data-mapa="${m.id}" class="${PREP.mapa === m.id ? 'bm-on' : ''}"><i style="background-image:url(${ESCENARIO.miniatura(m)})"></i><span>${tr(m.nombre)}</span></button>`).join('')}<button data-mapa="azar" class="${PREP.mapa === 'azar' ? 'bm-on' : ''}"><i class="bm-azar">?</i><span>${tr('Al azar')}</span></button></div>
      <p class="bm-nota bm-mapa-nota">${tr((BOOM.mapas.find(m => m.id === PREP.mapa) || { nota: 'Un mapa distinto cada partida.' }).nota)}</p>
      <p class="bm-nota">${conRango() ? tr('Partida con rango: la IA se ajusta a tu rango y ganas o pierdes puntos.') + ' ' : ''}${personas >= 2 ? tr('Se juega pasándose el aparato: antes de cada turno sale un cartel y el viento no se ve hasta que lo coge quien tira.') : tr('Cada plaza puede ser una persona o la IA.')}</p>
      <div class="bm-fila-b"><button class="bm-btn bm-sec" id="bm-atras">${tr('VOLVER')}</button><button class="bm-btn" id="bm-empezar">${tr('EMPEZAR')}</button></div>`;
    $('#bm-prepara').hidden = false;
    const q = (s, f) => $('#bm-prepara').querySelectorAll(s).forEach(f);
    q('[data-modo]', b => { b.onclick = () => { play('select'); PREP.modo = b.dataset.modo; prepara(); }; });
    q('[data-mapa]', b => { b.onclick = () => { play('select'); PREP.mapa = b.dataset.mapa; prepara(); }; });
    q('[data-ia]', b => { b.onclick = () => { play('select'); const s = PREP.slots[+b.dataset.ia]; s.ia = !s.ia; prepara(); }; });
    q('[data-movil]', b => { b.onclick = () => { play('select'); const s = PREP.slots[+b.dataset.movil]; GARAJE.abre(s.movil, id => { s.movil = id; $('#bm-modal').hidden = true; prepara(); }); }; });
    q('[data-facil]', b => { b.onclick = () => { play('select'); const s = PREP.slots[+b.dataset.facil]; s.facil = !s.facil; prepara(); }; });
    q('[data-nivel]', b => { b.onclick = () => { play('select'); const s = PREP.slots[+b.dataset.nivel]; s.nivel = (s.nivel + 1) % 3; prepara(); }; });
    q('.bm-nombre', inp => { inp.oninput = () => { PREP.slots[+inp.dataset.i].nombre = inp.value.trim().slice(0, 12); }; });
    $('#bm-atras').onclick = () => { play('select'); portada(); };
    $('#bm-empezar').onclick = () => { play('select'); const n = equipos.length; SAVE.ultima = JSON.parse(JSON.stringify({ modo: PREP.modo, mapa: PREP.mapa, slots: PREP.slots })); bmGuarda(); juega(n); };
  }
  const elige = id => id === 'azar' ? BOOM.mapas[Math.floor(Math.random() * BOOM.mapas.length)].id : id;   // «Al azar»: uno distinto cada partida
  function juega(n, semilla) {
    cierraTodo(); escena = 'partida';
    const rango = conRango() && PREP.modo === '1v1';
    PARTIDA.nueva({ modo: PREP.modo, mapa: elige(PREP.mapa), semilla, rango, slots: PREP.slots.slice(0, n).map(s => ({ ia: s.ia, nivel: rango && s.ia ? RANGO.nivelIA() : s.nivel, nombre: s.nombre, movil: s.movil, facil: s.facil })) });
    EFECTOS.reinicia(); const P = PARTIDA.get(); PINTAR.enfoca(P.actual.x, P.actual.y - 100, true);
    $('#bm-pausa').hidden = false; revisa();
  }
  // lo que cambia con la fase de la partida: el cartel de «Le toca a…» y el final
  let ultimaFase = '';
  function revisa() {
    const P = PARTIDA.get(); if (!P || escena !== 'partida') return;
    const clave = P.fase + ':' + (P.actual && P.actual.id) + ':' + P.turnos;
    if (clave === ultimaFase) return; ultimaFase = clave;
    if (P.fase === 'cartel') cartel(P.actual); else if (P.fase === 'fin') fin(P); else $('#bm-cartel').hidden = true;
  }
  function cartel(m) {
    const E = BOOM.equipos[m.equipo];
    $('#bm-cartel').innerHTML = `<div class="bm-tarjeta" style="--eq:${E.color}"><p class="bm-eq">${tr('EQUIPO ' + E.nombre)}</p><h2>${tr('LE TOCA A')}</h2><p class="bm-quien">${esc(m.nombre)}</p>
      <p class="bm-nota">${tr('Pásale el aparato. El viento no se ve hasta que lo coja.')}</p><button class="bm-btn" id="bm-listo">${tr('LISTO')}</button></div>`;
    $('#bm-cartel').hidden = false; $('#bm-listo').onclick = () => { play('select'); $('#bm-cartel').hidden = true; PARTIDA.listo(); };
  }
  function fin(P) {
    let rg = '';
    if (P.cfg.rango && !P.rangoHecho) {   // los puntos se cuentan una sola vez por partida
      P.rangoHecho = true; const hum = P.moviles.find(m => !m.ia), ia = P.moviles.find(m => m.ia);
      P.rangoRes = P.ganador < 0 ? null : RANGO.aplica(P.ganador === hum.equipo, ia.nivel);
    }
    if (P.rangoRes) { const r = P.rangoRes; rg = `<p class="bm-nota"><b>${r.delta > 0 ? '+' : ''}${r.delta}</b> ${tr('puntos')} · ${insignia()}${r.subio ? ' · <b>' + tr('¡Subes de rango!') + '</b>' : ''}</p>`; }
    const E = BOOM.equipos, g = P.ganador, nombres = P.moviles.filter(m => m.equipo === g).map(m => esc(m.nombre)).join(' y ');
    $('#bm-modal').innerHTML = `<div class="bm-tarjeta" style="--eq:${g < 0 ? '#cdb9ea' : E[g].color}"><h2>${g < 0 ? tr('EMPATE') : tr('GANA EL EQUIPO ' + E[g].nombre)}</h2>
      <p class="bm-quien">${g < 0 ? tr('Nadie queda en pie. Phony pide recuento.') : nombres}</p>
      <p class="bm-nota">${tr('Turnos jugados: {n}', { n: P.turnos })}</p>${rg}
      <div class="bm-fila-b"><button class="bm-btn" id="bm-otra">${tr('REVANCHA')}</button><button class="bm-btn bm-sec" id="bm-cambia">${tr('PREPARAR')}</button><button class="bm-btn bm-sec" id="bm-inicio">${tr('SALIR')}</button></div></div>`;
    $('#bm-modal').hidden = false;
    $('#bm-otra').onclick = () => { play('select'); ultimaFase = ''; if (P.entrena) ENTRENO.empieza(P.cfg.slots[0].movil); else juega(P.moviles.length); };
    $('#bm-cambia').onclick = () => { play('select'); if (P.entrena) ENTRENO.abre(); else prepara(); };
    $('#bm-inicio').onclick = () => { play('select'); portada(); };
  }
  function pausa() {
    const P = PARTIDA.get(); if (!P || P.fase === 'fin' || escena !== 'partida') return;
    P.pausa = true;
    $('#bm-modal').innerHTML = `<div class="bm-tarjeta"><h2>${tr('PAUSA')}</h2><p class="bm-nota">${tr('Microblizz también para a tomar café. Diez minutos. Sin cobrar.')}</p>
      <div class="bm-col"><button class="bm-btn" id="bm-seguir">${tr('SEGUIR')}</button><button class="bm-btn bm-sec" id="bm-opc">${tr('OPCIONES')}</button><button class="bm-btn bm-sec" id="bm-salir">${tr('ABANDONAR')}</button></div></div>`;
    $('#bm-modal').hidden = false;
    $('#bm-seguir').onclick = () => { play('select'); $('#bm-modal').hidden = true; P.pausa = false; };
    $('#bm-opc').onclick = () => { play('select'); opciones(pausa); };
    $('#bm-salir').onclick = () => { play('select'); confirmBox(tr('¿ABANDONAR LA PARTIDA?'), tr('Se pierde la partida en curso.'), tr('ABANDONAR'), () => { portada(); }, tr('SEGUIR')); };
  }
  function opciones(volver) {
    const filas = OPCIONES.lista({
      filas: [
        OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); bmGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); bmGuarda(); }] }),
        OPCIONES.interruptor(tr('Control'), tr('Botones: ángulo y potencia a mano. Tirachinas: arrastra hacia atrás desde cualquier punto y suelta.'), () => SAVE.control === 'tirachinas', v => { SAVE.control = v ? 'tirachinas' : 'botones'; bmGuarda(); }, ['TIRACHINAS', 'BOTONES']),
        'idioma', 'cuenta', OPCIONES.novedades(() => novedades(() => opciones(volver))), 'instalar',
      ],
      versionTexto: tr('Fans of Boom · versión ' + VERSION), alCerrar: () => { if (volver) volver(); else { $('#bm-modal').hidden = true; } },
    });
    const t = document.createElement('div'); t.className = 'bm-tarjeta'; const h = document.createElement('h2'); h.textContent = tr('OPCIONES');
    t.append(h, filas.lista, filas.version, filas.cerrar); $('#bm-modal').replaceChildren(t); $('#bm-modal').hidden = false;
  }
  function novedades(volver) {   // las novedades del juego (js/novedades.js), con el mismo texto que la librería
    const lista = l => (l && l.length ? `<ul>${l.map(x => `<li>${tr(x)}</li>`).join('')}</ul>` : '');
    const cuerpo = NEWS.map((n, i) => `<h4>${i ? tr('VERSIÓN') + ' ' + n.v : tr('LO NUEVO')}</h4>${lista(n.real)}${i ? '' : '<h4>' + tr('NOTAS DE MICROBLIZZ Y PHONY') + '</h4>'}${lista(n.joke)}`).join('');
    $('#bm-modal').innerHTML = `<div class="bm-tarjeta bm-news"><h2>${tr('NOVEDADES')} · ${NEWS[0].v}</h2><div class="bm-news-txt">${cuerpo}</div><button class="bm-btn" id="bm-news-ok">${tr('CERRAR')}</button></div>`;
    $('#bm-modal').hidden = false; $('#bm-news-ok').onclick = () => { play('select'); volver(); };
  }
  function inicia() {
    ui().innerHTML = `
      <section id="bm-portada" class="bm-pantalla"><div class="bm-logo"><span>FANS OF</span><b>BOOM</b></div>
        <p class="bm-lema">${tr('Apunta bien. El viento ya hará el resto.')}</p>
        <div class="bm-col"><button class="bm-btn bm-enorme" id="bm-jugar">${tr('JUGAR')}</button><button class="bm-btn" id="bm-entreno">${tr('ENTRENAMIENTO')}</button><button class="bm-btn bm-sec" id="bm-opciones">${tr('OPCIONES')}</button></div><p id="bm-rg"></p></section>
      <section id="bm-prepara" class="bm-pantalla" hidden></section>
      <button id="bm-pausa" class="bm-pausa" aria-label="${tr('Pausa')}" hidden><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="#fff" stroke="#20102c" stroke-width="2" stroke-linejoin="round"/></svg></button>
      <div id="bm-panel" hidden></div><div id="bm-objetos" hidden></div>
      <section id="bm-cartel" class="bm-velo" hidden></section>
      <section id="bm-modal" class="bm-velo" hidden></section>`;
    CONTROLES.construye();
    $('#bm-jugar').onclick = () => { audioInit(); play('select'); prepara(); };
    $('#bm-entreno').onclick = () => { audioInit(); play('select'); ENTRENO.abre(); };
    $('#bm-opciones').onclick = () => { audioInit(); play('select'); opciones(() => { $('#bm-modal').hidden = true; }); };
    $('#bm-pausa').onclick = () => { audioInit(); play('select'); pausa(); };
    addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#bm-modal').hidden && PARTIDA.get() && PARTIDA.get().pausa) $('#bm-seguir') && $('#bm-seguir').click(); else pausa(); } });
    portada();
  }
  // el Entrenamiento (entreno.js) arranca su partida por aquí, para que la pantalla quede igual que en una normal
  function juegaCon(cfg) {
    cierraTodo(); escena = 'partida'; ultimaFase = '';
    PARTIDA.nueva(cfg); EFECTOS.reinicia(); const P = PARTIDA.get(); PINTAR.enfoca(P.actual.x, P.actual.y - 100, true);
    $('#bm-pausa').hidden = false; revisa();
  }
  return { inicia, revisa, juegaCon, mapa: () => elige(PREP.mapa), movil: () => (PREP.slots[0] || {}).movil, enPartida: () => escena === 'partida' };
})();

;
// Fans of Boom · PRINCIPAL: el tamaño del lienzo, el bucle (paso fijo para la simulación, dibujo en cada fotograma), los toques y el arranque.
'use strict';
const BM_CV = document.getElementById('cv'), BM_CTX = BM_CV.getContext('2d'), BM_ESC = document.getElementById('stage'), BM_UI = document.getElementById('bm-ui');
const BM_V = { sc: 1, dpr: 1 };
window.enPartida = () => PANT.enPartida() && !!PARTIDA.get() && PARTIDA.get().fase !== 'fin';   // lo pregunta core (por ejemplo, para no tapar el aviso con la cuenta)

function bmAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, pad = bw < 700 ? 0 : 16;
  const lw = bw < bh * 0.9 ? clamp(Math.round(BOOM.mundo.alto * (bw - pad * 2) / Math.max(1, bh - pad * 2)), 480, 640) : 960;   // en vertical el mundo se ve más estrecho y se aprovecha toda la altura (los botones, en dos filas)
  const alto = clamp(Math.round(lw * (bh - pad * 2) / Math.max(1, bw - pad * 2)), lw === 960 ? 420 : 640, BOOM.mundo.alto);
  let w = bw - pad * 2, h = (w * alto) / lw;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * lw) / alto; }
  w = Math.floor(w); h = Math.floor((w * alto) / lw);
  BM_ESC.style.width = w + 'px'; BM_ESC.style.height = h + 'px';
  BM_V.sc = w / lw; BM_V.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  BM_CV.width = Math.round(w * BM_V.dpr); BM_CV.height = Math.round(h * BM_V.dpr);
  BM_UI.style.width = lw + 'px'; BM_UI.style.height = alto + 'px'; BM_UI.style.transform = `scale(${w / lw})`; BM_UI.classList.toggle('bm-estrecho', lw < 800);
  PINTAR.tamano(lw, alto);
}
addEventListener('resize', bmAjusta);

/* ---------- los toques sobre el lienzo (el minimapa y el tirachinas) ---------- */
const bmLogico = e => { const r = BM_CV.getBoundingClientRect(); return [(e.clientX - r.left) / BM_V.sc, (e.clientY - r.top) / BM_V.sc]; };
BM_CV.addEventListener('pointerdown', e => {
  audioInit(); const [x, y] = bmLogico(e), P = PARTIDA.get(); if (!P) return;
  if (HUD.toca(x, y)) return;
  if (PARTIDA.puedePartir()) { PARTIDA.dispara(); return; }   // el Rage quit se parte tocando en cualquier sitio
  if (CONTROLES.empieza(x, y)) BM_CV.setPointerCapture(e.pointerId);
});
BM_CV.addEventListener('pointermove', e => { const [x, y] = bmLogico(e); CONTROLES.mueve(x, y); });
for (const ev of ['pointerup', 'pointercancel']) BM_CV.addEventListener(ev, () => CONTROLES.suelta());

/* ---------- el bucle ---------- */
let bmAntes = 0, bmAcum = 0, bmT = 0, bmFondo = null;
function bmFotograma(ahora) {
  requestAnimationFrame(bmFotograma);
  const dt = Math.min(0.1, (ahora - bmAntes) / 1000 || 0.016); bmAntes = ahora; bmT += dt;
  const k = BM_V.sc * BM_V.dpr, c = BM_CTX; c.setTransform(k, 0, 0, k, 0, 0);
  const P = PARTIDA.get();
  if (P) {
    if (!P.pausa) for (bmAcum += dt; bmAcum >= BOOM.paso; bmAcum -= BOOM.paso) PARTIDA.paso();
    const suc = PARTIDA.sucesos(); EFECTOS.procesa(suc);
    for (const s of suc) if (s.t === 'turno' && !P.hotSeat) EFECTOS.texto(tr('Turno de {n}', { n: s.m.nombre }), s.m.x, s.m.y - 96, BOOM.equipos[s.m.equipo].claro, 24, 1.6);
    if (!P.pausa) EFECTOS.avanza(dt);
    PINTAR.frame(c, P, dt, bmT); HUD.frame(c, P, bmT);
    if (P.actual && P.actual.ia && P.fase === 'apunta') PINTAR_TXT(c, tr('Piensa {n}…', { n: P.actual.nombre }), PINTAR.V.w / 2, 84, 18, '#fff');
    CONTROLES.pinta(c); CONTROLES.frame(dt); PANT.revisa();
  } else {   // en la portada y en preparar: el mapa de fondo, despacio de un lado a otro
    if (!bmFondo) { TERRENO.crea(BOOM.mapas[Math.floor(Math.random() * BOOM.mapas.length)].id, 4242, []); bmFondo = true; }   // un mapa distinto cada vez
    PINTAR.enfoca(960 + Math.sin(bmT * 0.12) * 800, 560, true); PINTAR.frame(c, { moviles: [], actual: null, fase: 'fin', proy: null }, dt, bmT);
    c.fillStyle = 'rgba(21,11,33,.45)'; c.fillRect(0, 0, PINTAR.V.w, 1000); $('#bm-panel').hidden = true;
  }
}
document.fonts && document.fonts.ready.then(() => { /* la letra de la serie ya está */ });
bmAjusta(); PANT.inicia(); requestAnimationFrame(bmFotograma);
