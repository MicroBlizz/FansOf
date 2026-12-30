// Fans Of Tapas · adaptador · BAILAORES (a prueba): los tres bailaores de papel que ha elegido Pepins, uno por sevillana. Cada uno, tres dibujos: dos
// posturas para cuando baila solo y la de bailar pegado.
'use strict';
FT.creaBailaores = () => {
  const { recorta, P, O } = FT.papel, { PI } = FT, PIEL = '#f0b88c', SOMBRA = '#d9925f', PELO = '#24120f';
  // un brazo o una pierna que se afina: tres puntos [x, y, medio ancho], el de en medio tira de la curva
  function miembro(g, color, [a, b, c]) {
    const lados = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24, u = 1 - t, en = j => u * u * a[j] + 2 * u * t * b[j] + t * t * c[j], dx = u * (b[0] - a[0]) + t * (c[0] - b[0]), dy = u * (b[1] - a[1]) + t * (c[1] - b[1]), k = en(2) / (Math.hypot(dx, dy) || 1);
      return [en(0), en(1), -dy * k, dx * k];
    });
    g.beginPath(); lados.forEach(([x, y, p, q]) => g.lineTo(x + p, y + q)); lados.reverse().forEach(([x, y, p, q]) => g.lineTo(x - p, y - q)); g.closePath(); g.fillStyle = color; g.fill();
  }
  function bota(g, x, y, giro, mira) {
    g.save(); g.translate(x, y); g.rotate(giro); g.scale(mira, 1);
    P(g, '#1a1210', 'M-7.5 -13 L7 -13 L8 -3 C14 -2 21 1 22 7 L22 9 L3 9 L1 6 L-2 6 L-2 13 L-9 13 L-8.5 2 Z'); P(g, null, 'M-7 -9 L7 -9', '#6b4a3a', 1.8); P(g, null, 'M4 9 L22 9', '#7a5136', 2); g.restore();
  }
  function mano(g, x, y, a) {
    g.save(); g.translate(x, y); g.rotate(a); O(g, PIEL, 0, -3, 5.6, 7);
    for (const [q, l] of [[-0.75, 9], [-0.25, 12], [0.2, 12], [0.65, 9]]) P(g, null, `M0 -6 L${Math.sin(q) * l} ${-6 - Math.cos(q) * l * 0.75}`, PIEL, 3.4);
    g.restore();
  }
  function ojos(g, cerrados) {
    if (cerrados) return P(g, null, 'M-15 0 Q-12 3 -8 .5 M0 .5 Q5 3.5 9 0', PELO, 2.4);
    O(g, '#fff', -11.5, 0.4, 3.2, 3); O(g, '#fff', 4.5, 0.4, 4, 3.2); O(g, '#3a1d12', -12, 0.5, 2.2, 2.8); O(g, '#3a1d12', 3.8, 0.5, 2.5, 2.9); O(g, '#fff', -12.6, -0.5, 0.8); O(g, '#fff', 3, -0.5, 0.9);
    P(g, null, 'M-15 -1.6 Q-12 -4 -8 -1.8 M0 -1.8 Q4 -4.4 9 -1.4', PELO, 2);
  }
  const sombrero = g => {
    g.save(); g.rotate(-0.1); P(g, '#1d1719', 'M-17 -17 L-14 -37 Q2 -41 18 -37 L21 -17 Z'); P(g, '#c81e1e', 'M-17.5 -17 L-16.6 -23 Q2 -27 20 -23 L21 -17 Z');
    O(g, '#1d1719', 2, -16, 37, 6.2); P(g, null, 'M-34 -15 Q2 -8 38 -15', 'rgba(255,255,255,.28)', 1.6); g.restore();
  };
  const clavel = g => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7 - k * 2; i++) { const a = (i / (7 - k * 2)) * 2 * PI + k * 0.4, d = 8 * (0.62 - k * 0.3); O(g, k ? '#f0564a' : '#d3261c', 17 + Math.cos(a) * d, -10 + Math.sin(a) * d, 8 * (0.46 - k * 0.12)); }
    O(g, '#a81d16', 17, -10, 1.8);
  };
  const perilla = g => P(g, PELO, 'M-7 19 Q-3 17 1 19 Q0 25.5 -3.5 26 Q-7 25 -7 19 Z');
  // de tres cuartos; mira: -1 a la izquierda, 1 a la derecha
  function cabeza(g, mira, giro, cerrados, adorno) {
    g.save(); g.translate(0, -78); g.scale(-mira, 1); g.rotate(giro);
    O(g, PELO, 13, -3, 9, 14); P(g, PELO, 'M-17 -4 C-21 -30 22 -34 22 -5 C22 6 19 11 15 13 L-6 8 Z');
    P(g, PIEL, 'M-17 -6 C-18 -18 -4 -21 6 -18 C15 -14 16 -4 14 5 C13 14 6 22 -3 23.5 C-11 23 -17 12 -17 -6 Z');
    P(g, PELO, 'M-19 -7 C-22 -28 10 -34 19 -12 C20 -2 18 6 14 11 C12 8 13 -6 6 -12 C-2 -15 -12 -14 -19 -7 Z'); P(g, null, 'M-12 -17 Q0 -25 13 -15 M-6 -22 Q6 -26 16 -12', '#5a3a30', 1.5);
    O(g, PIEL, 15.5, 4, 3.2, 5); P(g, null, 'M-16 -6.5 Q-12 -10 -7.5 -7 M-.5 -7 Q5 -11 10 -6.5', PELO, 3.2);
    ojos(g, cerrados);
    P(g, null, 'M-6 3 Q-9.5 8 -5 8.6', SOMBRA, 1.8); P(g, '#fff', 'M-11 12.5 Q-5 14 2 12 Q-4 18 -11 12.5 Z'); P(g, null, 'M-11.5 12 Q-5 14 3 11.5', '#9a3b2a', 1.6);
    g.globalAlpha = 0.35; O(g, '#e2604a', -13, 8, 3.4, 2.4); O(g, '#e2604a', 6, 9, 4, 2.6); g.globalAlpha = 1;
    adorno(g); g.restore();
  }
  function lunares(g, donde) {
    g.save(); g.clip(donde);
    for (let y = -12; y < 12; y++) for (let x = -12; x < 12; x++) O(g, '#ffffff', x * 12 + (y & 1) * 6, y * 10.4, 2.6);
    g.restore();
  }
  function chaquetilla(g) {
    const ORO = '#e0a62c';
    P(g, '#2b2328', 'M-27 -39 C-20 -45 -13 -45 -10 -43 L-5 -8 L-8 2 L-21 2 C-20 -8 -27 -22 -27 -39 Z M27 -39 C20 -45 13 -45 10 -43 L5 -8 L8 2 L21 2 C20 -8 27 -22 27 -39 Z');
    P(g, null, 'M-10 -43 L-5 -8 L-8 2 L-21 2 M10 -43 L5 -8 L8 2 L21 2', ORO, 2.2);
    for (const y of [-26, -17, -8]) for (const l of [-1, 1]) O(g, ORO, l * (12 - (y + 26) * 0.1), y, 1.9);
  }
  // l: el lado de la pierna que levanta (1, derecha)
  function piernas(g, color, l) {
    miembro(g, color, [[-9 * l, 20, 11], [-14 * l, 58, 10], [-15 * l, 96, 6.4]]); miembro(g, color, [[8 * l, 20, 11.5], [46 * l, 44, 10], [27 * l, 76, 6.4]]);
    bota(g, -15 * l, 98, 0, -l); bota(g, 28 * l, 80, -0.35 * l, l); P(g, color, 'M-19 6 L19 6 L20 26 Q0 36 -20 26 Z');
  }
  // `como`: 0 y 1, las dos posturas bailando solo (una es la otra del revés); 2, pegado a ella
  const hombre = (T, como) => g => {
    const l = como === 1 ? -1 : 1, pegado = como === 2, brazo = (...p) => miembro(g, T.manga, p);
    piernas(g, T.pantalon, l);
    if (pegado) brazo([-20, -33, 8], [-52, -34, 7], [-66, -62, 5.6]); else brazo([-19 * l, -33, 8], [-56 * l, -36, 7], [-46 * l, -78, 5.6]);
    P(g, PIEL, 'M-8 -56 L9 -56 L9 -38 L-8 -38 Z'); P(g, SOMBRA, 'M-7 -54 L9 -54 L5 -47 Q-2 -46 -7 -54 Z');
    const camisa = P(g, T.camisa, 'M-26 -38 C-15 -45 -9 -44 0 -30 C9 -44 15 -45 26 -38 C26 -22 20 -6 19 10 L-19 10 C-20 -6 -26 -22 -26 -38 Z');
    if (T.lunares) lunares(g, camisa);
    P(g, PIEL, 'M-8 -43 L0 -20 L8 -43 Z'); P(g, null, 'M0 -20 L0 8', 'rgba(60,30,20,.35)', 1.6);
    if (T.chaquetilla) chaquetilla(g);
    P(g, T.faja, 'M-19.5 1 L19.5 1 L20 17 L-20 17 Z'); P(g, null, 'M-19 6 L19 6 M-19 11.5 L19 11.5', 'rgba(0,0,0,.22)', 1.6);
    if (T.panuelo) { P(g, T.faja, `M${15 * l} 14 L${7 * l} 14 L${12 * l} 48 L${24 * l} 44 Z`); P(g, T.panuelo, 'M-11 -45 Q0 -34 11 -45 L12 -39 Q0 -27 -12 -39 Z M-3 -36 L4 -36 L9 -21 L1 -25 L-6 -20 Z'); }
    cabeza(g, -l, l * 0.06, (como === 1) !== !!T.guino, T.adorno);
    if (pegado) { brazo([20, -33, 8], [40, -18, 7], [14, -6, 5.6]); mano(g, -67, -64, -0.35); O(g, PIEL, 10, -5, 6, 5.5); } else { brazo([19 * l, -33, 8], [48 * l, -14, 7], [22 * l, 8, 5.6]); O(g, PIEL, 19 * l, 9, 6, 5.5); mano(g, -45 * l, -80, 0.45 * l); }
  };
  // `guino`: cierra los ojos en la postura contraria a los demás, para que no parezcan calcados
  const TRAJES = {
    roja: { pantalon: '#2b2328', camisa: '#fffdf6', manga: '#2b2328', chaquetilla: true, faja: '#c81e1e', adorno: sombrero },
    amarilla: { pantalon: '#1d1a24', camisa: '#f1e6cd', manga: '#e9dcbf', faja: '#d3261c', panuelo: '#d3261c', adorno: clavel, guino: true },
    azul: { pantalon: '#3a2a22', camisa: '#1f7fb8', manga: '#1f7fb8', lunares: true, faja: '#ffb81f', panuelo: '#ffb81f', adorno: perilla },
  };
  return Object.fromEntries(Object.entries(TRAJES).map(([ella, T]) => [ella, [0, 1, 2].map(como => recorta(g => { g.scale(0.94, 0.94); g.translate(0, -3); hombre(T, como)(g); }, 2))]));
};
