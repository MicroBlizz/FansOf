// Fans Of Tapas · adaptador · BAILAORAS NUEVAS (a prueba): las tres sevillanas de papel que ha elegido Pepins (abanico, mantón al vuelo y bata de cola), con
// dos posturas cada una.
'use strict';
FT.creaBailaoras = () => {
  const { recorta, P, O } = FT.papel, { PI } = FT, PIEL = '#f0b88c', SOMBRA = '#d9925f', PELO = '#24120f';
  function flor(g, x, y, R, c = '#e23b2e', centro = '#a81d16') {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7 - k * 2; i++) { const a = (i / (7 - k * 2)) * 2 * PI + k * 0.4, d = R * (0.62 - k * 0.3); O(g, k ? '#f0564a' : c, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.46 - k * 0.12)); }
    O(g, centro, x, y, R * 0.22);
  }
  // un volante: por arriba, una curva; por abajo, ondas con su ribete y sus pliegues
  function volante(g, color, sombra, ribete, [x0, y0, x1, y1], comba, alto, ondas) {
    const punto = t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1, u * u * y0 + 2 * u * t * ((y0 + y1) / 2 + comba * 2) + t * t * y1]; };
    const arriba = () => { g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 20; i++) g.lineTo(...punto(i / 20)); };
    const abajo = () => {
      const fin = punto(1); g.lineTo(fin[0] * 1.02, fin[1] + alto * 0.8);
      for (let i = ondas; i > 0; i--) { const b = punto((i - 1) / ondas), m = punto((i - 0.5) / ondas); g.quadraticCurveTo(m[0], m[1] + alto * 1.55, b[0] * 1.02, b[1] + alto * 0.8); }
    };
    arriba(); abajo(); g.closePath(); g.fillStyle = color; g.fill();
    g.strokeStyle = sombra; g.lineWidth = 1.6;
    for (let i = 1; i < ondas; i++) { const [x, y] = punto(i / ondas); g.beginPath(); g.moveTo(x, y + alto * 0.2); g.lineTo(x * 1.02, y + alto * 0.8); g.stroke(); }
    g.beginPath(); abajo(); g.strokeStyle = ribete; g.lineWidth = 3; g.stroke();
    arriba(); g.strokeStyle = sombra; g.lineWidth = 1.8; g.stroke();
  }
  function lunares(g, donde, c) {
    g.save(); g.clip(donde);
    for (let y = -12; y < 12; y++) for (let x = -12; x < 12; x++) O(g, c, x * 13 + ((y & 1) * 13) / 2, y * 11.18, 3);
    g.restore();
  }
  const brazo = (g, d) => { P(g, null, d, SOMBRA, 11.5); P(g, null, d, PIEL, 9); };
  function mano(g, x, y, a) {
    g.save(); g.translate(x, y); g.rotate(a); O(g, PIEL, 0, -3, 5, 6.5);
    for (const [q, l] of [[-0.75, 9], [-0.25, 12], [0.2, 12], [0.65, 9]]) P(g, null, `M0 -6 L${Math.sin(q) * l} ${-6 - Math.cos(q) * l * 0.75}`, PIEL, 3);
    g.restore();
  }
  function ojos(g, cerrados) {
    if (cerrados) return P(g, null, 'M-15 0 Q-12 3 -8 .5 M0 .5 Q5 3.5 9 0 M9 0 L11.5 -1.5 M-15 0 L-16.5 -1.5', PELO, 2.2);
    O(g, '#fff', -11.5, 0, 3.3, 3.4); O(g, '#fff', 4.5, 0, 4.2, 3.6); O(g, '#3a1d12', -12, 0.2, 2.2, 3); O(g, '#3a1d12', 3.8, 0.2, 2.5, 3.1); O(g, '#fff', -12.6, -1, 0.8); O(g, '#fff', 3, -1, 0.9);
    P(g, null, 'M-15 -1.5 Q-12 -4.6 -8 -2 M0 -2 Q4 -5 9 -1.5 L11.5 -3', PELO, 2);
  }
  // de tres cuartos; mira: -1 a la izquierda, 1 a la derecha
  function cabeza(g, mira, giro, cerrados, peineta = '#ffc62e', clavel = '#e23b2e') {
    g.save(); g.translate(0, -74); g.scale(-mira, 1); g.rotate(giro);
    P(g, peineta, 'M4 -22 C2 -46 40 -46 32 -14 Z'); P(g, null, 'M11 -25 L10 -38 M18 -25 L20 -39 M25 -22 L29 -34', '#b9791a', 2);
    O(g, PELO, 20, 4, 11, 12); P(g, null, 'M13 0 Q22 -2 27 6 M14 9 Q21 7 25 12', '#4a2a22', 1.8);
    P(g, PELO, 'M-17 -6 C-20 -30 22 -34 21 -4 C22 10 16 16 10 16 L-8 6 Z');
    P(g, PIEL, 'M-17 -6 C-18 -18 -4 -22 6 -18 C14 -14 15 -4 13 5 C11 15 2 21 -4 21 C-11 20 -17 10 -17 -6 Z');
    P(g, PELO, 'M-18 -7 C-20 -28 12 -34 18 -10 C18 2 16 8 13 9 C15 -4 10 -14 -2 -16 C-10 -16 -15 -12 -18 -7 Z');
    O(g, PIEL, 14.5, 5, 3, 4.5); O(g, '#ffc62e', 15, 14, 3.6, 5); O(g, '#d79a1c', 15, 14, 1.6, 2.6);
    g.globalAlpha = 0.45; O(g, '#e2604a', -13, 7, 3.6, 2.6); O(g, '#e2604a', 5, 8, 4.4, 2.8); g.globalAlpha = 1;
    P(g, null, 'M-15 -6.5 Q-12 -9.5 -8 -7.5 M0 -7.5 Q5 -10.5 9 -6.5', PELO, 2.1);
    ojos(g, cerrados);
    P(g, null, 'M-6 3 Q-8.5 7 -5 7.6', SOMBRA, 1.5); P(g, '#c8161c', 'M-11 12 Q-7 10 -5 11.4 Q-2 10 2 12 Q-4 18.5 -11 12 Z');
    flor(g, 13, -21, 10.5, clavel); g.restore();
  }
  function torso(g, c) {
    P(g, PIEL, 'M-6 -58 L7 -58 L8 -42 L22 -36 L-20 -36 L-7 -42 Z'); P(g, SOMBRA, 'M-5 -56 L7 -56 L4 -49 Q-2 -48 -5 -56 Z');
    return P(g, c, 'M-22 -38 C-14 -36 -8 -28 0 -27 C8 -28 14 -36 22 -38 C20 -24 15 -12 14 -4 C18 6 24 16 25 30 L-25 30 C-24 16 -18 6 -14 -4 C-15 -12 -20 -24 -22 -38 Z');
  }
  // `vuelo`: hacia qué lado se le va la falda
  function falda(g, c, sombra, ribete, claro, vuelo) {
    P(g, c, `M-25 24 C-28 44 -42 70 ${vuelo - 74} 108 L${74 + vuelo} 108 C42 70 28 44 25 24 Z`);
    [[104, 76, 11], [84, 60, 10], [64, 45, 8], [44, 32, 6]].forEach(([y, x, n], i) => { const k = vuelo * (1 - i * 0.24); volante(g, i % 2 ? c : claro, sombra, ribete, [k - x, y, k + x, y], 3, 12.5, n); });
  }
  function abanico(g, x, y, giro, R) {
    const VARILLAS = 9, ABRE = 2.5, a = i => -ABRE / 2 + (ABRE * i) / VARILLAS;
    g.save(); g.translate(x, y); g.rotate(giro);
    for (let i = 0; i < VARILLAS; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a(i) - PI / 2, a(i + 1) - PI / 2); g.closePath(); g.fillStyle = i % 2 ? '#ffb81f' : '#fff3d6'; g.fill(); P(g, null, `M0 0 L${Math.sin(a(i)) * R} ${-Math.cos(a(i)) * R}`, '#8a4a1e', 1.5); }
    g.beginPath(); g.arc(0, 0, R * 0.42, a(0) - PI / 2, a(VARILLAS) - PI / 2); g.lineTo(0, 0); g.fillStyle = '#b8692c'; g.fill();
    for (let i = 0; i <= VARILLAS; i++) P(g, null, `M0 0 L${Math.sin(a(i)) * R * 0.42} ${-Math.cos(a(i)) * R * 0.42}`, '#f0c27a', 1.4);
    g.beginPath(); g.arc(0, 0, R * 0.93, a(0) - PI / 2, a(VARILLAS) - PI / 2); g.strokeStyle = '#ffc62e'; g.lineWidth = 3; g.stroke(); O(g, '#ffc62e', 0, 0, 2.6); g.restore();
  }
  const conAbanico = otra => g => {
    const c = '#d3261c', sombra = '#94130d', crema = '#fff3d6';
    if (otra) { abanico(g, -52, -84, -0.75, 40); brazo(g, 'M-19 -33 C-46 -28 -58 -50 -52 -80'); brazo(g, 'M19 -33 C40 -24 46 -4 24 8'); } else { abanico(g, -49, -24, -1.05, 42); brazo(g, 'M-19 -33 C-30 -14 -40 -10 -48 -22'); brazo(g, 'M19 -33 C48 -40 52 -72 30 -100'); mano(g, 29, -102, -0.5); }
    falda(g, c, sombra, crema, '#e8483a', otra ? 12 : -10); lunares(g, torso(g, c), crema);
    if (otra) { O(g, PIEL, 22, 8, 5.5, 5); mano(g, -52, -82, -0.4); } else O(g, PIEL, -48, -23, 5.5);
    volante(g, crema, '#d8b98a', c, [-28, -40, 28, -40], 7, 10, 7); cabeza(g, -1, otra ? -0.1 : 0.08, !otra, '#ffc62e', '#ffc62e');
  };
  function manton(g, otra) {
    const s = otra ? -1 : 1, bez = (t, [a, b, c, d]) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
    for (let i = 0; i <= 22; i++) { const t = i / 22; P(g, null, `M${s * bez(t, [-94, -46, 52, 88])} ${bez(t, [-46, 18, 14, -80]) - 4} q${s * 4} 10 ${s * 2.4} 20`, '#ffe2a0', 2.2); }   // los flecos
    const tela = P(g, '#ffb81f', otra ? 'M-88 -84 C-58 -62 -30 -60 0 -56 C36 -56 72 -72 96 -46 C78 -20 46 4 18 0 L-16 0 C-52 -6 -84 -44 -88 -84 Z' : 'M-96 -46 C-70 -72 -36 -56 0 -56 C32 -60 60 -62 88 -84 C84 -44 52 -6 16 0 L-18 0 C-46 4 -78 -20 -96 -46 Z');
    g.save(); g.clip(tela); [[-62, -38, 9], [-34, -22, 8], [58, -46, 9], [34, -22, 8], [0, -10, 7]].forEach(([x, y, R]) => flor(g, s * x, y, R, '#d3261c'));
    for (let i = 0; i < 12; i++) O(g, '#2f9a4a', -80 + i * 15, -48 + ((i * 37) % 30), 4.5, 2, i);
    g.restore();
  }
  const conManton = otra => g => {
    const c = '#1f7fb8'; manton(g, otra); falda(g, c, '#0f4f7a', '#ffffff', '#3a9bd3', otra ? 14 : -14); lunares(g, torso(g, c), '#ffffff');
    if (otra) { brazo(g, 'M-19 -33 C-46 -36 -66 -58 -84 -82'); brazo(g, 'M19 -33 C46 -32 70 -52 92 -48'); mano(g, -85, -84, -0.7); mano(g, 93, -48, 1.5); } else { brazo(g, 'M-19 -33 C-46 -32 -70 -52 -92 -48'); brazo(g, 'M19 -33 C46 -36 66 -58 84 -82'); mano(g, -93, -48, -1.5); mano(g, 85, -84, 0.7); }
    volante(g, '#ffffff', '#b9cfdd', c, [-27, -39, 27, -39], 7, 9, 7); cabeza(g, otra ? 1 : -1, 0.06, otra, '#d3261c');
  };
  const conBataDeCola = otra => g => {
    const w = otra ? 10 : 0;
    P(g, '#26191b', `M-22 22 C-32 50 -40 80 -58 108 L40 110 C80 110 112 ${96 - w} 120 ${70 - w * 2} C96 ${78 - w} 62 62 24 22 Z`);
    for (let i = 0; i < 4; i++) { const y = 50 + i * 15; volante(g, i % 2 ? '#26191b' : '#d3261c', '#7a0f0b', i % 2 ? '#e23b2e' : '#ffd9b0', [-34 - i * 8.5, y, 40 + i * 24, y + 4 - i * (5 + w * 0.7) + (3 - i) * 2], 9 + i * 1.5, 12, 6 + i * 2); }
    if (otra) { brazo(g, 'M-18 -34 C-42 -52 -40 -86 -20 -108'); brazo(g, 'M18 -34 C44 -52 44 -84 24 -110'); mano(g, -19, -110, 0.6); mano(g, 23, -111, -0.6); } else { brazo(g, 'M-18 -34 C-52 -44 -60 -72 -46 -100'); brazo(g, 'M18 -34 C44 -22 46 0 24 10'); mano(g, -46, -102, 0.3); }
    torso(g, '#181214'); if (!otra) O(g, PIEL, 23, 10, 5.5, 5);
    P(g, '#d3261c', 'M-18 -2 C-8 4 8 4 18 -2 L20 8 C8 14 -8 14 -19 8 Z'); flor(g, -13, 6, 8, '#ffc62e', '#b9791a');
    volante(g, '#d3261c', '#7a0f0b', '#ffd9b0', [-27, -39, 27, -39], 7, 10, 7); cabeza(g, -1, otra ? -0.12 : 0.05, otra, '#fff3d6');
  };
  // un pelín más pequeñas, para que quepan los brazos con su borde blanco
  const posturas = f => [false, true].map(otra => recorta(g => { g.scale(0.94, 0.94); g.translate(0, -3); f(otra)(g); }, 2));
  return { roja: posturas(conAbanico), amarilla: posturas(conManton), azul: posturas(conBataDeCola), faroles: FT.creaFarolillos() };
};
