// Fans Of Tapas · adaptador · FIGURAS DE PAPEL: los recortes, dibujados por código con su borde blanco: bailaoras (dos posturas) y farolillos.
'use strict';
FT.creaFiguras = () => {
  const { recorta, P, O } = FT.papel;
  const flor = (g, x, y, r, c = '#e23b2e') => {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      O(g, c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55);
    }
    O(g, '#a81d16', x, y, r * 0.45);
  };
  // Bailaora con bata de cola de lunares; dos posturas para que baile
  function bailaora(c1, c2, lunar, m) {
    return g => {
      g.scale(m, 1);
      g.lineWidth = 12;
      g.strokeStyle = '#e9ad82';
      P(g, null, 'M-14 -42 C-46 -52 -50 -84 -22 -108', '#e9ad82', 11);
      P(g, null, 'M15 -42 C48 -34 56 -10 26 2', '#e9ad82', 11);
      O(g, '#7a4a1e', -20, -112, 7, 9);
      const falda = P(g, c1, 'M-17 -2 C-26 30 -66 62 -92 94 C-60 112 40 112 84 100 C70 60 28 34 18 -2 Z');
      g.save();
      g.clip(falda);
      for (let y = 0; y < 8; y++) for (let x = -7; x < 8; x++) O(g, lunar, x * 19 + (y % 2) * 9.5, y * 15 + 6, 4.2);
      g.restore();
      for (const [y, w, x0] of [
        [62, 62, -6],
        [80, 80, -6],
        [98, 92, -6],
      ]) {
        g.fillStyle = c2;
        g.beginPath();
        const n = 9;
        g.moveTo(x0 - w, y);
        for (let i = 0; i < n; i++) {
          const x = x0 - w + (2 * w * (i + 0.5)) / n;
          g.quadraticCurveTo(x, y + 17, x0 - w + (2 * w * (i + 1)) / n, y);
        }
        g.lineTo(x0 + w, y - 7);
        g.quadraticCurveTo(x0, y - 1, x0 - w, y - 7);
        g.fill();
      }
      P(g, c1, 'M-19 -46 C-10 -52 10 -52 19 -46 L15 0 L-15 0 Z');
      P(g, c2, 'M-27 -42 C-14 -28 14 -28 27 -42 L22 -22 C10 -12 -10 -12 -22 -22 Z');
      P(g, '#e9ad82', 'M-6 -60 L6 -60 L7 -44 L-7 -44 Z');
      O(g, '#2b1712', 2, -79, 20, 22);
      O(g, '#2b1712', 19, -70, 11);
      O(g, '#f0ba90', -2, -74, 15, 18);
      P(g, '#2b1712', 'M-18 -80 C-14 -98 12 -98 17 -76 C8 -84 -6 -88 -18 -80 Z');
      flor(g, 12, -92, 11);
      P(g, null, 'M-11 -75 Q-8 -72 -5 -75 M3 -75 Q6 -72 9 -75', '#2b1712', 2.4);
      P(g, '#c8261c', 'M-6 -66 Q-1 -60 4 -66 Z');
      O(g, '#ffc62e', 15, -62, 3.5, 5);
    };
  }
  const farol = (c, d) => g => {
    P(g, null, 'M0 -112 L0 -66', '#7a4a1e', 4);
    for (let i = -3; i <= 3; i++) {
      const x = i * 17;
      P(
        g,
        i % 2 ? c : d,
        `M${x * 0.45 - 6} -60 Q${x * 1.25 - 11} 0 ${x * 0.45 - 6} 60 L${x * 0.45 + 6} 60 Q${x * 1.25 + 11} 0 ${x * 0.45 + 6} -60 Z`,
      );
    }
    P(g, '#ffc62e', 'M-30 -68 L30 -68 L26 -56 L-26 -56 Z M-26 56 L26 56 L30 68 L-30 68 Z');
    P(g, null, 'M-14 68 L-16 96 M0 68 L0 104 M14 68 L16 96', c, 5);
  };
  // cada figura, por su nombre; de las bailaoras se usa la primera postura (la otra es la misma del revés)
  return {
    roja: recorta(bailaora('#d3261c', '#fff3d6', '#fff3d6', 1)),
    amarilla: recorta(bailaora('#ffb81f', '#d3261c', '#d3261c', -1)),
    azul: recorta(bailaora('#1f7fb8', '#ffffff', '#ffffff', 1)),
    farolRojo: recorta(farol('#d3261c', '#fff3d6')),
    farolVerde: recorta(farol('#2f9a4a', '#ffe08a')),
  };
};
