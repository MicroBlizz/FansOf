// Fans Of Tapas · adaptador · ANATOMÍA: el interior del boquerón, pintado por secciones (cráneo, agallas, tronco, vientre, cola y mandíbula) en
// una sola imagen de 3x2. Al partir, cada tapa se ajusta a la sección que le toca (FT.seccionDe), siempre con el lomo arriba.
'use strict';
FT.creaAnatomia = ({ M, cv }) => {
  const { PI } = FT, LADO = 512, COLUMNAS = 3, FILAS = 2, ORDEN = ['craneo', 'agallas', 'tronco', 'vientre', 'cola', 'mandibula'];
  const MARGEN = 0.03;   // de la celda, para que no se cuele la de al lado
  let semilla = 11;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  let g = null;   // se pinta con x a los lados (-1 a 1) e y hacia el lomo (-1 a 1)
  const forma = (color, dibuja) => { g.beginPath(); dibuja(); g.fillStyle = color; g.fill(); };
  const linea = (color, ancho, dibuja) => { g.beginPath(); dibuja(); g.strokeStyle = color; g.lineWidth = ancho; g.stroke(); };
  const ovalo = (x, y, a, b, giro = 0) => () => g.ellipse(x, y, a, b, giro, 0, 2 * PI);
  // el contorno del cuerpo, el mismo que el de la malla (boqueron.js)
  const contorno = k => () => {
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * 2 * PI, c = Math.cos(a); g.lineTo(Math.sin(a) * (1 - 0.12 * c) * k, (c * (c < 0 ? 1.06 : 0.94) + 0.06) * k); }
    g.closePath();
  };
  const aLosLados = f => { for (const l of [1, -1]) { g.save(); g.scale(l, 1); f(l); g.restore(); } };
  function piel() {
    const d = g.createLinearGradient(0, 1, 0, -1);
    [[0, '#123f4c'], [0.22, '#2c7078'], [0.34, '#b7c6c8'], [1, '#eef1ee']].forEach(([a, c]) => d.addColorStop(a, c));
    g.fillStyle = d; g.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  // la carne: arriba (epiaxial) y abajo (hipoaxial), en capas curvas, y el músculo rojo a los lados sobre la línea media
  function carne(medio) {
    forma('#efb9a4', contorno(0.955));
    g.save(); g.beginPath(); contorno(0.955)(); g.clip();
    for (let i = 0; i < 130; i++) forma(i % 2 ? 'rgba(255,226,212,.28)' : 'rgba(205,118,100,.16)', ovalo(azar() * 2 - 1, azar() * 2 - 1, 0.02 + azar() * 0.07, 0.01 + azar() * 0.03, azar() * 3));
    aLosLados(() => {
      for (const l of [1, -1]) {   // cada cuarto, con sus capas una dentro de otra
        g.save(); g.beginPath(); g.rect(0, l > 0 ? medio : -2, 1.2, l > 0 ? 2 : medio + 2); g.clip();
        for (let k = 1; k <= 5; k++) linea('rgba(255,244,236,.8)', 0.014, ovalo(0.34, medio + l * 0.4, 0.15 * k, 0.12 * k, 0));
        g.restore();
      }
      forma('#93342c', () => { g.moveTo(1.02, medio + 0.25); g.quadraticCurveTo(0.8, medio + 0.05, 0.5, medio); g.quadraticCurveTo(0.8, medio - 0.05, 1.02, medio - 0.27); });
      forma('rgba(190,84,70,.6)', () => { g.moveTo(0.98, medio + 0.12); g.quadraticCurveTo(0.8, medio + 0.03, 0.6, medio); g.quadraticCurveTo(0.8, medio - 0.03, 0.98, medio - 0.13); });
      linea('rgba(255,246,238,.95)', 0.016, () => { g.moveTo(0.1, medio); g.lineTo(0.55, medio); });
    });
    linea('rgba(255,246,238,.95)', 0.018, () => { g.moveTo(0, medio); g.lineTo(0, 1); });
    g.restore();
  }
  // la vértebra, con la médula encima; `abajo`: hasta dónde llega la espina de abajo (solo la hay en la cola)
  function vertebra(y, arriba, abajo) {
    linea('#fff8e8', 0.036, () => { g.moveTo(-0.07, y + 0.1); g.lineTo(0, y + 0.27); g.lineTo(0.07, y + 0.1); g.moveTo(0, y + 0.27); g.lineTo(0, arriba); });
    forma('#f6d98e', ovalo(0, y + 0.155, 0.036, 0.04));
    if (abajo !== undefined) {
      linea('#fff8e8', 0.036, () => { g.moveTo(-0.07, y - 0.1); g.lineTo(0, y - 0.29); g.lineTo(0.07, y - 0.1); g.moveTo(0, y - 0.29); g.lineTo(0, abajo); });
      forma('#a3161a', ovalo(0, y - 0.15, 0.036, 0.04));   // la arteria y la vena de la cola
    }
    forma('#d9bf93', ovalo(0, y, 0.135, 0.125)); forma('#fff8e8', ovalo(0, y, 0.115, 0.105)); forma('#e3c99b', ovalo(0, y, 0.05, 0.045));
  }
  // el hueco de la tripa, forrado, con el riñón pegado a la espina y las costillas alrededor
  function cavidad(y, a, b, espina) {
    aLosLados(() => linea('#fff8e8', 0.028, () => { g.moveTo(0.1, espina - 0.03); g.bezierCurveTo(a * 0.95, espina - 0.02, a * 1.3, y + b * 0.2, a * 0.78, y - b * 0.86); }));
    forma('#8d9aa0', ovalo(0, y, a, b)); forma('#4a2521', ovalo(0, y, a * 0.94, b * 0.95));
    forma('#6e1517', ovalo(0, y + b * 0.86, a * 0.42, b * 0.13));
  }
  const vejiga = (x, y, a, b) => { forma('#b9c4c8', ovalo(x, y, a, b)); forma('#eef3f3', ovalo(x, y, a * 0.9, b * 0.87)); forma('#ffffff', ovalo(x - a * 0.35, y + b * 0.35, a * 0.3, b * 0.18)); };
  const tripa = (x, y, r) => { forma('#b8705c', ovalo(x, y, r, r)); forma('#e6a88f', ovalo(x, y, r * 0.84, r * 0.84)); forma('#7d5a35', ovalo(x, y, r * 0.42, r * 0.36)); };
  const PINTA = {
    craneo() {
      forma('#e9b7a4', contorno(0.955));
      forma('#d9bf93', ovalo(0, 0.36, 0.66, 0.5)); forma('#fff4dc', ovalo(0, 0.36, 0.6, 0.44)); forma('#5a2a26', ovalo(0, 0.38, 0.4, 0.29));
      aLosLados(() => { forma('#f3d3c0', ovalo(0.17, 0.4, 0.185, 0.2)); linea('#cf9484', 0.02, () => { g.arc(0.17, 0.4, 0.1, 0.4, 3.4); }); });   // los dos lados del seso
      aLosLados(() => { forma('#8a2f2a', ovalo(0.74, 0.02, 0.15, 0.3)); });   // los músculos de la cara
      forma('#7c2024', ovalo(0, -0.52, 0.62, 0.34)); forma('#4a1013', ovalo(0, -0.54, 0.5, 0.24));   // la boca por dentro
    },
    agallas() {
      carne(0.42); forma('#efb9a4', () => { g.rect(-0.5, 0.2, 1, 0.3); });
      vertebra(0.36, 0.92);
      aLosLados(() => {
        forma('#3a0e10', ovalo(0.5, -0.2, 0.4, 0.55, 0.12));
        for (let k = 0; k < 4; k++) {   // cuatro arcos por lado, con sus láminas rojas
          const x = 0.22 + k * 0.17, alto = 0.47 - k * 0.05;
          for (let i = -9; i <= 9; i++) { const y = -0.2 + (i / 9) * alto, q = 0.07 * Math.sqrt(1 - (i / 10) ** 2); linea(i % 2 ? '#e0343a' : '#b81a24', 0.034, () => { g.moveTo(x + q, y); g.lineTo(x + q + 0.12, y - 0.035); }); }
          linea('#fff1dc', 0.03, () => { g.ellipse(x - 0.02, -0.2, 0.09, alto, 0, -PI / 2, PI / 2); });
        }
        linea('#dfe7e6', 0.045, () => { g.ellipse(0.42, -0.2, 0.5, 0.66, 0.1, -1.15, 1.2); });   // el opérculo
      });
      forma('#5c1a1c', ovalo(0, -0.12, 0.12, 0.3));   // la garganta
      forma('#7a0f16', ovalo(0, -0.76, 0.2, 0.15)); forma('#c4252c', ovalo(-0.02, -0.74, 0.14, 0.1));   // el corazón
    },
    tronco() {
      carne(0.3); cavidad(-0.36, 0.6, 0.5, 0.3); vertebra(0.3, 0.92);
      vejiga(0, -0.12, 0.27, 0.14);
      forma('#6d1f18', () => { g.moveTo(-0.52, -0.2); g.bezierCurveTo(-0.3, -0.2, -0.12, -0.36, -0.1, -0.62); g.bezierCurveTo(-0.2, -0.84, -0.44, -0.72, -0.52, -0.2); });   // el hígado
      forma('#93352a', () => { g.moveTo(-0.46, -0.3); g.bezierCurveTo(-0.32, -0.3, -0.2, -0.42, -0.17, -0.6); g.bezierCurveTo(-0.28, -0.68, -0.42, -0.58, -0.46, -0.3); });
      forma('#c98472', ovalo(0.2, -0.46, 0.25, 0.2, 0.3)); forma('#f0bfa9', ovalo(0.2, -0.46, 0.21, 0.165, 0.3)); forma('#8a5a3a', ovalo(0.2, -0.46, 0.09, 0.06, 0.3));   // el estómago
      for (const [x, y] of [[0.02, -0.72], [0.13, -0.75], [0.24, -0.73]]) tripa(x, y, 0.062);   // los ciegos
    },
    vientre() {
      carne(0.2); cavidad(-0.42, 0.5, 0.42, 0.2); vertebra(0.2, 0.92);
      vejiga(0, -0.2, 0.17, 0.09);
      aLosLados(() => {   // las huevas
        forma('#c9772c', ovalo(0.25, -0.43, 0.18, 0.2, -0.3)); forma('#f0a64e', ovalo(0.25, -0.43, 0.16, 0.18, -0.3));
        for (let i = 0; i < 46; i++) { const a = azar() * 7, r = Math.sqrt(azar()); forma(i % 2 ? '#ffd08a' : '#dd8a35', ovalo(0.25 + Math.cos(a) * r * 0.125, -0.43 + Math.sin(a) * r * 0.145, 0.014, 0.014)); }
      });
      tripa(0, -0.68, 0.1);
    },
    cola() { carne(0.02); vertebra(0.02, 0.93, -0.93); },
    mandibula() {
      forma('#e9b7a4', contorno(0.94)); forma('#7c2024', ovalo(0, 0.45, 0.6, 0.5)); forma('#d8686a', ovalo(0, 0.2, 0.34, 0.26));   // la lengua
      aLosLados(() => { forma('#fff4dc', ovalo(0.66, 0.1, 0.09, 0.3, 0.25)); });
    },
  };
  const mapa = cv(LADO * COLUMNAS, LADO * FILAS, lienzo => {
    g = lienzo; g.lineCap = g.lineJoin = 'round';
    ORDEN.forEach((nombre, i) => {
      g.save(); g.beginPath(); g.rect((i % COLUMNAS) * LADO, Math.floor(i / COLUMNAS) * LADO, LADO, LADO); g.clip();
      g.translate(((i % COLUMNAS) + 0.5) * LADO, (Math.floor(i / COLUMNAS) + 0.5) * LADO); g.scale(LADO * (0.5 - MARGEN), -LADO * (0.5 - MARGEN));
      piel(); g.beginPath(); contorno(0.965)(); g.clip(); PINTA[nombre](); g.restore();
    });
  });
  const material = M('#fff', 0.42, 0, { map: mapa });
  // lleva la tapa recién cortada de `q` a su sección, estirada hasta tocar los cuatro bordes; `m` es la malla de la que sale
  material.anatomia = (q, m) => {
    const uv = q.attributes.uv, fin = uv.count, de = fin - q.userData.nuevos;
    if (de >= fin) return;
    const i = ORDEN.indexOf(FT.seccionDe(q.userData.piel === undefined ? 1 : q.userData.piel, m.userData.mandibula)), c = [Infinity, -Infinity, Infinity, -Infinity];
    for (let k = de; k < fin; k++) { const u = uv.getX(k), v = uv.getY(k); c[0] = Math.min(c[0], u); c[1] = Math.max(c[1], u); c[2] = Math.min(c[2], v); c[3] = Math.max(c[3], v); }
    const cabe = (x, a, b) => MARGEN + ((x - a) / Math.max(1e-6, b - a)) * (1 - 2 * MARGEN);
    for (let k = de; k < fin; k++) uv.setXY(k, ((i % COLUMNAS) + cabe(uv.getX(k), c[0], c[1])) / COLUMNAS, (FILAS - 1 - Math.floor(i / COLUMNAS) + cabe(uv.getY(k), c[2], c[3])) / FILAS);
  };
  return material;
};
