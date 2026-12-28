// Fans Of Tapas · adaptador · OBJETOS DE PAPEL: los dibujos de los menús, como imágenes: el jamón de premio, el candado y uno por dificultad
// (clavel, abanico, castañuelas y cuchillo).
'use strict';
FT.creaObjetos = () => {
  const { recorta, P, O } = FT.papel, { lerp, PI } = FT;
  const jamon = g => {
    g.rotate(-0.5);
    P(g, '#8c3b22', 'M-98 -12 C-70 -22 -46 -20 -20 -40 C20 -66 78 -50 84 0 C88 52 26 62 -14 36 C-44 18 -70 10 -98 8 Z');
    P(g, '#f6d9b8', 'M10 -42 C50 -52 76 -30 76 0 C76 36 36 44 12 30 C-6 16 -8 -32 10 -42 Z');
    P(g, '#c8372f', 'M18 -32 C48 -40 66 -24 66 0 C66 28 38 34 20 22 C6 10 4 -24 18 -32 Z');
    P(g, null, 'M24 -18 Q42 -26 56 -12 M20 2 Q40 -6 60 6 M26 18 Q40 12 52 20', '#f3b7a4', 4);
    P(g, '#2b1712', 'M-112 -18 L-92 -16 L-92 12 L-112 10 Z');
    O(g, '#f3cf8e', 42, -2, 5);
  };
  // corona de pétalos: radio, color y cuántos
  function petalos(g, r, color, n) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n + r;
      O(g, color, Math.cos(a) * r * 0.72, -34 + Math.sin(a) * r * 0.6, r * 0.36, r * 0.3, a);
    }
  }
  const clavel = g => {
    P(g, null, 'M0 10 C6 50 -4 80 4 108', '#3f8f2e', 8);
    P(g, '#4da23a', 'M2 62 C30 40 48 48 54 38 C50 74 24 80 2 74 Z M-14 0 L14 0 L8 30 L-8 30 Z');
    [[56, '#c21d16', 13], [42, '#e23b2e', 11], [27, '#f2594a', 9], [13, '#ff8a7a', 6]].forEach(c => petalos(g, ...c));
  };
  const abanico = g => {
    const n = 11, A = -2.72, B = -0.42;
    g.translate(0, 62);
    for (let i = 0; i < n; i++) {
      const a = lerp(A, B, i / n), b = lerp(A, B, (i + 1) / n), m = (a + b) / 2;
      g.fillStyle = i % 2 ? '#d3261c' : '#f2594a';
      g.beginPath(); g.arc(0, 0, 112, a, b); g.arc(0, 0, 48, b, a, true); g.fill();
      P(g, null, `M0 0 L${Math.cos(m) * 56} ${Math.sin(m) * 56}`, '#8a5a26', 4);
    }
  };
  const castanuelas = g => {
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 36, 20); g.rotate(s * 0.35);
      P(g, '#5b2a14', 'M0 -40 C34 -40 42 0 30 30 C16 52 -16 52 -30 30 C-42 0 -34 -40 0 -40 Z');
      O(g, '#8a4a26', 0, 8, 20, 24); O(g, '#6b3318', 3, 11, 15, 19);
      g.restore();
      P(g, '#ffc62e', `M${s * 10} -54 L${s * 34} -72 L${s * 30} -44 Z`);
    }
    P(g, null, 'M-28 -18 C-10 -64 10 -64 28 -18', '#d3261c', 7);
    O(g, '#d3261c', 0, -52, 9);
  };
  const cuchillo = g => {
    P(g, '#cfd8dd', 'M-92 44 L64 -70 Q100 -82 90 -38 L-30 68 Z', '#4a565e', 5);
    P(g, '#a3160f', 'M-92 44 L-30 68 L-54 90 L-106 68 Z');
    P(g, null, 'M26 -26 l12 22 l-22 9 l15 22', '#a3160f', 8);
  };
  const candado = g => {
    P(g, null, 'M-38 -8 V-38 a38 38 0 0 1 76 0 V-8', '#f3dfb0', 18);
    P(g, '#ffc62e', 'M-60 -14 H60 V76 H-60 Z', '#7a4408', 8);
    O(g, '#7a4408', 0, 22, 12); P(g, '#7a4408', 'M-6 24 H6 V54 H-6 Z');
  };
  const url = f => recorta(f).toDataURL();
  return { jamon: url(jamon), candado: url(candado), facil: url(clavel), normal: url(abanico), dificil: url(castanuelas), pesadilla: url(cuchillo) };
};
