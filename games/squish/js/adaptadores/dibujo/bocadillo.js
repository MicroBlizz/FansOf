// Fans of Squish · adaptador · dibujo plano · BOCADILLO: lo que quiere cada especie, sin una palabra (las del huerto, en huerto/bocadillos.js). R: los retratos ya pintados de cada animal.
'use strict';
(() => {
  const LUZ = '#ffe066', MENTA = '#bfeee0', CLARO = '#e8fbf5', ROJO = '#e8403a';
  const pon = (g, c, x, y, h) => { if (c) g.drawImage(c, x - h * c.width / c.height / 2, y - h / 2, h * c.width / c.height, h); };
  function celda(g, x, y, l, color) {
    g.beginPath(); g.roundRect(x - l / 2, y - l / 2, l, l, l * 0.16); g.fillStyle = color; g.fill();
    g.lineWidth = 0.022; g.strokeStyle = '#0b8c86'; g.stroke();
  }
  function aspa(g, u, v, q, grosor) {
    g.beginPath(); g.moveTo(u - q, v - 0.04 - q); g.lineTo(u + q, v - 0.04 + q); g.moveTo(u + q, v - 0.04 - q); g.lineTo(u - q, v - 0.04 + q);
    g.lineWidth = grosor; g.lineCap = 'round'; g.strokeStyle = ROJO; g.stroke();
  }
  // «que no me toque nadie»: una casilla tachada a cada lado
  function aSuAire(g, R, k, { lados, l, q, grosor, h }) {
    for (const [u, v] of lados) { celda(g, u, v - 0.04, l, CLARO); aspa(g, u, v, q, grosor); }
    pon(g, R[k], 0, -0.04, h);
  }
  function rejilla(g, filas, columnas, [ancho, alto], l, pinta) {
    for (let i = 0; i < filas; i++) for (let j = 0; j < columnas; j++) celda(g, (j - (columnas - 1) / 2) * ancho, (i - 1) * alto - 0.04, l, pinta(i, j) ? LUZ : MENTA);
  }
  const QUIERE = SQ.dibujo.quiere = {
    bunny(g, R) { pon(g, R.zana, -0.36, -0.04, 0.92); SQ.dibujo.corazon(g, 0.12, -0.02, 0.30, 1); pon(g, R.bunny, 0.50, -0.04, 0.62); },
    sq(g, R) { pon(g, R.sq1, -0.40, -0.02, 0.74); pon(g, R.sq2, 0.40, -0.02, 0.74); SQ.dibujo.corazon(g, 0, -0.26, 0.28, 1); },
    fox(g, R) { rejilla(g, 3, 3, [0.33, 0.33], 0.30, (i, j) => i !== 1 && j !== 1); pon(g, R.fox, -0.33, -0.37, 0.46); },
    beaver(g, R) { aSuAire(g, R, 'beaver', { lados: [[-0.44, 0], [0.44, 0], [0, -0.38], [0, 0.38]], l: 0.32, q: 0.08, grosor: 0.055, h: 0.50 }); },
    coon(g, R) { aSuAire(g, R, 'coon', { lados: [[-0.50, 0], [0.50, 0], [0, -0.40], [0, 0.38]], l: 0.28, q: 0.07, grosor: 0.05, h: 0.72 }); },
    vaca(g, R) { pon(g, R.vaca, -0.46, -0.04, 0.94); SQ.dibujo.corazon(g, -0.12, -0.06, 0.26, 1); pon(g, R.cow, 0.38, -0.04, 0.72); },
    huron(g, R) { rejilla(g, 3, 5, [0.30, 0.32], 0.28, i => i !== 1); pon(g, R.huron, -0.15, -0.36, 0.44); },
    perro(g, R) {
      pon(g, R.perro1, -0.46, -0.04, 0.66); pon(g, R.perro2, 0.46, -0.04, 0.66);
      g.setLineDash([0.07, 0.06]); g.beginPath(); g.moveTo(-0.16, -0.10); g.lineTo(0.16, -0.10); g.lineWidth = 0.05; g.lineCap = 'butt'; g.strokeStyle = ROJO; g.stroke(); g.setLineDash([]);
    },
  };
  SQ.dibujo.piezas = { pon, celda, aspa, aSuAire, rejilla, LUZ, MENTA };
  function globo(g) {
    const caja = new Path2D();
    caja.roundRect(-0.82, -0.62, 1.64, 1.16, 0.40);
    g.beginPath(); g.moveTo(-0.28, 0.44); g.quadraticCurveTo(-0.42, 0.70, -0.70, 0.80); g.quadraticCurveTo(-0.34, 0.82, -0.02, 0.50); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 0.10; g.strokeStyle = '#35121a'; g.stroke(); g.stroke(caja);
    g.fillStyle = '#fffaf2'; g.fill(); g.fill(caja);
  }
  // k: tamaño; izq: el rabito del globo, hacia la derecha
  SQ.dibujo.bocadillo = (g, x, y, k, especie, R, izq) => {
    if (k < 0.02) return;
    g.save(); g.translate(x, y); g.scale(k * (izq ? -1 : 1), k);
    globo(g);
    if (izq) g.scale(-1, 1);
    if (QUIERE[especie]) QUIERE[especie](g, R);
    g.restore();
  };
})();
