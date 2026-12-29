// Fans Of Tapas · adaptador · BARRA DEL RITMO: los tres estilos que se ganan jugando y cómo se ve el zapateado. Se dibuja
// siempre tumbada, con el círculo en el origen y las bolas llegando por la derecha; para ponerla en un lado se gira entera.
'use strict';
(() => {
  const { PI, cl } = FT, LETRA = '"Oleo Script", sans-serif';
  const circulo = (hc, x, y, r, fondo, borde, ancho = 3) => {
    hc.beginPath(); hc.arc(x, y, r, 0, 7);
    if (fondo) { hc.fillStyle = fondo; hc.fill(); }
    if (borde) { hc.lineWidth = ancho; hc.strokeStyle = borde; hc.stroke(); }
  };
  const caja = (hc, x, y, w, h, r, fondo, borde, ancho = 3) => {
    hc.beginPath(); hc.roundRect(x, y, w, h, r);
    if (fondo) { hc.fillStyle = fondo; hc.fill(); }
    if (borde) { hc.lineWidth = ancho; hc.strokeStyle = borde; hc.stroke(); }
  };
  const raya = (hc, x0, y0, x1, y1, color, ancho) => { hc.strokeStyle = color; hc.lineWidth = ancho; hc.beginPath(); hc.moveTo(x0, y0); hc.lineTo(x1, y1); hc.stroke(); };

  FT.TRAZOS = { circulo, caja, raya };   // los usa también la barra en espejo
  const ESTILOS = FT.ESTILOS_DIBUJO = {
    madera: {
      fondo(hc, x0, x1) {
        caja(hc, x0, -22, x1 - x0, 44, 12, '#8a4f22', '#3d1d08', 4);
        for (let i = 0; i < 6; i++) raya(hc, x0 + 8, -13 + i * 5, x1 - 8, -15 + i * 5, 'rgba(60,25,5,.35)', 1.5);
        for (const y of [-19, 19]) raya(hc, x0 + 6, y, x1 - 6, y, '#f2c14e', 4);
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 6, '#fffdf5', '#1f6fb0', 4); circulo(hc, 0, 0, r - 4, ya ? '#ffc62e' : null, '#1f6fb0', 2); },
      nota(hc, x, y, r) { circulo(hc, x, y, r, '#8da52a', '#3d4a0e'); circulo(hc, x + r * 0.35, y, r * 0.42, '#d3261c'); circulo(hc, x - r * 0.35, y - r * 0.35, r * 0.2, '#e9f7a8'); },
      union: '#c9d86a',
    },
    azulejo: {
      fondo(hc, x0, x1) {
        caja(hc, x0, -23, x1 - x0, 46, 7, '#fdfaf0', '#123f75', 4);
        for (let x = x0 + 14; x < x1 - 8; x += 34) for (const y of [-15, 15]) { hc.save(); hc.translate(x, y); hc.rotate(PI / 4); caja(hc, -5, -5, 10, 10, 2, '#1f6fb0'); hc.restore(); circulo(hc, x + 17, y, 3, '#f2a81d'); }
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 6, '#fffdf5', '#1f6fb0', 5); circulo(hc, 0, 0, r - 7, ya ? '#ffc62e' : '#d3261c', '#fff'); },
      nota(hc, x, y, r, fuerte) { circulo(hc, x, y, r, fuerte ? '#f2a81d' : '#1f6fb0', '#fff'); circulo(hc, x, y, r * 0.35, '#fff'); },
      union: '#8cc4ee',
    },
    manton: {
      fondo(hc, x0, x1) {
        for (let x = x0 + 14; x < x1 - 10; x += 9) raya(hc, x, 16, x + (x % 18 ? 2 : -2), 29, '#d3261c', 2.5);
        caja(hc, x0, -20, x1 - x0, 40, 20, '#d3261c', '#8f130c', 4);
        for (let x = x0 + 46, i = 0; x < x1 - 12; x += 30, i++) circulo(hc, x, i % 2 ? 10 : -10, 4, 'rgba(255,255,255,.75)');
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 5, '#fff', '#ffc62e', 6); circulo(hc, 0, 0, r - 7, ya ? '#ffc62e' : '#d3261c'); },
      nota(hc, x, y, r, fuerte) {
        if (!fuerte) return circulo(hc, x, y, r, '#fff', '#8f130c');
        for (const s of [-1, 1]) { hc.save(); hc.translate(x + s * r * 0.34, y); hc.rotate(s * 0.35); hc.beginPath(); hc.ellipse(0, 0, r * 0.68, r, 0, 0, 7); hc.fillStyle = '#5a2410'; hc.fill(); hc.lineWidth = 2.5; hc.strokeStyle = '#ffd9a0'; hc.stroke(); hc.restore(); }
      },
      union: '#ffc62e',
    },
  };

  // las bolas, y una tira que une las de un doble o triple
  function notas(hc, est, { carril, pulso, practica, paso, vista, salta }) {
    const vivas = carril.bolas.filter(a => carril.viva(a) && a.b - pulso <= vista).sort((a, b) => a.b - b.b);
    for (let i = 1; i < vivas.length; i++) if (vivas[i].b - vivas[i - 1].b <= 0.5) raya(hc, (vivas[i - 1].b - pulso) * paso, 0, (vivas[i].b - pulso) * paso, 0, est.union, 9);
    for (const a of carril.bolas) {
      const falta = a.b - pulso, fuerte = a.b % 4 === 0 || practica;
      if (a.n) { hc.globalAlpha = cl(1 - a.t * 3.3); circulo(hc, 0, salta * a.t * 150, Math.max(0, 13 * (1 - a.t * 2)), '#ffc62e', '#5a1d0a'); }
      else if (falta <= vista) { hc.globalAlpha = a.pasada ? cl(0.5 - a.t * 2) : cl((vista - falta) * 3); est.nota(hc, falta * paso, 0, fuerte ? 15 : 11, fuerte); }
      hc.globalAlpha = 1;
    }
  }
  // el zapateado: la barra se pone dorada y se va vaciando, con el contador de golpes encima
  function zapateado(hc, { x1, golpes, queda, salta, giro }) {
    caja(hc, 34, -17, x1 - 42, 34, 17, '#ffc62e', '#fff', 4);
    if (queda > 0.02) caja(hc, 39, -12, (x1 - 52) * queda, 24, 12, '#d3261c');
    FT.pintaGolpes(hc, golpes, (x1 - 8) / 2, salta * 76, giro);
  }
  // el contador: una estrella con los golpes que llevas
  FT.pintaGolpes = (hc, golpes, x, y, giro) => {
    hc.save(); hc.translate(x, y); hc.rotate(-giro);
    hc.beginPath();
    for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2, r = i % 2 ? 30 : 40; hc.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    hc.closePath(); hc.fillStyle = '#d3261c'; hc.fill(); hc.lineWidth = 3; hc.strokeStyle = '#fff'; hc.stroke();
    hc.font = `700 34px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; hc.fillStyle = '#fff'; hc.fillText(String(golpes), 0, 2);
    hc.restore();
  };

  // sitio: { meta, dir, salta, an, h } (FT.creaCapa); redoble: { golpes, queda } o null
  FT.pintaBarra = (hc, estilo, sitio, { latido, ya, redoble, ...cosas }) => {
    const est = ESTILOS[estilo] || ESTILOS.madera, { meta, dir, an, h } = sitio, tumbada = dir[0] !== 0;
    const giro = tumbada ? 0 : -PI / 2, salta = tumbada ? sitio.salta[1] : sitio.salta[0], x1 = an - h * 0.6;
    hc.save(); hc.translate(meta[0], meta[1]); hc.rotate(giro); hc.lineCap = 'round';
    est.fondo(hc, -h * 0.75, x1);
    if (redoble) zapateado(hc, { x1, salta, giro, ...redoble });
    est.meta(hc, 17 + 6 * latido, ya);
    if (!redoble) notas(hc, est, { ...cosas, salta, paso: (an - h * 1.1) / cosas.vista });
    hc.restore();
  };
})();
