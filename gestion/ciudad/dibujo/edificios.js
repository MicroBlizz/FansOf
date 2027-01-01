// Los edificios y los trastos fijos de la ciudad: qué función dibuja cada cosa del mapa.
'use strict';
(() => {
  const { INK, dark } = CIUDAD;
  /* qué dibuja cada cosa del mapa, por su clase */
  const DIBUJO = { train: 'train', pond: 'pond', ship: 'ship', signal: 'signal', belt: 'belt', crane: 'crane', light: 'light', mini: 'mini', library: 'library', hall: 'hall', store: 'store', factory: 'factory' };
  Object.assign(CIUDAD.Pagina.prototype, {
    thing(o, t) {
      this[DIBUJO[o.kind]](o, t);
    },
    crane(o) {
      const { x, y } = o;
      const c = '#e2873a';
      for (const [a, b] of [
        [0, 0],
        [1.4, 0],
        [0, 0.75],
        [1.4, 0.75]
      ])
        this.box(x + a, y + b, 0, 0.14, 0.14, 1.9, c);
      this.box(x - 0.05, y - 0.05, 1.9, 1.65, 1, 0.16, dark(c, 1.1));
      this.box(x + 0.62, y - 1.5, 2.06, 0.26, 4.4, 0.18, c);
      this.box(x + 0.5, y + 0.2, 2.06, 0.5, 0.5, 0.46, '#fffdf5');
      this.side(x + 1.01, y + 0.28, 2.18, 0.34, 0.24, '#7fc4ea');
    },
    light(o, t) {
      const { x, y } = o, s = this.s;
      for (let i = 0; i < 4; i++) {
        const q = i * 0.05;
        this.box(x + 0.08 + q, y + 0.08 + q, i * 0.5, 0.64 - q * 2, 0.64 - q * 2, 0.5, i % 2 ? '#d8606f' : '#fffdf5');
      }
      this.box(x + 0.1, y + 0.1, 2, 0.6, 0.6, 0.08, '#47292a');
      this.box(x + 0.22, y + 0.22, 2.08, 0.36, 0.36, 0.34, '#ffe489');
      this.hip(x + 0.18, y + 0.18, 2.42, 0.44, 0.44, 0.3, '#d8606f', 0.05);
      const [a, b] = this.P(x + 0.4, y + 0.4, 2.25),
        k = this.calm.matches ? 0.5 : 0.5 + Math.sin(t * 2) / 2;
      this.dot(a, b, (15 + 5 * k) * s, 'rgba(255,228,137,.35)');
      this.glow('lamp', x + 0.4, y + 0.4, 2.3);
    },
    mini(o) {
      const { x, y, w, d } = o;
      const c = ['#a9a3c4', '#9fb0c9', '#b8a6bd'][(Math.round(x * 7) + Math.round(y * 5)) % 3];
      this.box(x, y, 0, w, d, o.h, '#dcd7e4');
      this.front(x + 0.2, y + d + 0.01, 0, 0.2, Math.min(0.28, o.h - 0.04), '#8a86a6');
      this.hip(x, y, o.h, w, d, 0.34, c, 0.07);
    },
    library(o) {
      const { x, y } = o;
      this.box(x + 1, y + 0.8, 0, 4.9, 3.6, 0.2, '#e8dccb');
      this.box(x + 1.25, y + 1, 0.2, 4.4, 3, 1.7, '#fbeedb');
      for (let i = 0; i < 6; i++) this.box(x + 1.4 + i * 0.74, y + 4.02, 0.2, 0.24, 0.22, 1.7, '#fffaf2');
      this.front(x + 3.05, y + 4.02, 0.2, 0.62, 1.05, '#8d5836');
      for (let i = 0; i < 4; i++) this.side(x + 5.66, y + 1.25 + i * 0.68, 0.6, 0.4, 0.85, '#bfe6fa');
      this.box(x + 1.1, y + 0.85, 1.9, 4.75, 3.45, 0.2, '#e9d3b4');
      [
        ['#5f93d6', 3.6, 2.5, 0.36],
        ['#e2685a', 3.25, 2.2, 0.32],
        ['#f2b84b', 2.8, 2, 0.32]
      ].forEach(([c, a, b, h], i) => {
        const z = 2.1 + i * 0.36;
        this.box(x + 3.5 - a / 2 + i * 0.12, y + 2.55 - b / 2, z, a, b, h, c);
        this.front(x + 3.5 - a / 2 + i * 0.12 + 0.1, y + 2.56 + b / 2, z + 0.07, a - 0.2, h - 0.14, '#fffaf0');
      });
    },
    hall(o) {
      const { x, y, w } = o, s = this.s;
      const q = x + (w - 4.6) / 2;
      this.box(q, y + 0.7, 0, 4.6, 3.6, 0.24, '#e9e2ee');
      this.box(q + 0.3, y + 0.95, 0.24, 4, 2.9, 1.75, '#fdf4ff');
      for (let i = 0; i < 6; i++) this.box(q + 0.42 + i * 0.7, y + 3.88, 0.24, 0.22, 0.22, 1.65, '#fff');
      this.front(q + 1.95, y + 3.88, 0.24, 0.66, 1.1, '#8c5fb5');
      for (let i = 0; i < 3; i++) this.side(q + 4.31, y + 1.3 + i * 0.85, 0.6, 0.45, 0.8, '#ffe489');
      this.box(q + 0.1, y + 0.8, 1.99, 4.4, 3.3, 0.22, '#c9a9e6');
      this.box(q + 1.6, y + 1.7, 2.2, 1.4, 1.4, 1.35, '#fdf4ff');
      const [a, b] = this.P(q + 2.3, y + 3.12, 2.95),
        g = this.g;
      this.dot(a, b, 9 * s, '#fff');
      g.strokeStyle = INK;
      g.lineWidth = 1.6 * s;
      g.beginPath();
      g.arc(a, b, 9 * s, 0, 7);
      g.moveTo(a, b - 6 * s);
      g.lineTo(a, b);
      g.lineTo(a + 4.5 * s, b + 2 * s);
      g.stroke();
      this.hip(q + 1.6, y + 1.7, 3.55, 1.4, 1.4, 0.95, '#8c6bbd');
    },
    store(o) {
      const { x, y, w } = o;
      const W = w - 1.7,
        a = x + 0.8,
        n = Math.round(W / 2.2),
        q = W / n;
      this.box(a, y + 0.7, 0, W, 3.7, 1.75, '#e9b98c');
      for (let i = 0; i < n; i++) {
        const p = a + i * q;
        this.poly(
          [
            [p, y + 4.4, 1.75],
            [p + q, y + 4.4, 1.75],
            [p + q, y + 4.4, 1.95],
            [p + q / 2, y + 4.4, 2.75],
            [p, y + 4.4, 1.95]
          ],
          '#dca472'
        );
        this.poly(
          [
            [p + q / 2, y + 0.7, 2.75],
            [p + q, y + 0.7, 1.95],
            [p + q, y + 4.4, 1.95],
            [p + q / 2, y + 4.4, 2.75]
          ],
          '#b05d48'
        );
        this.poly(
          [
            [p, y + 0.7, 1.95],
            [p + q / 2, y + 0.7, 2.75],
            [p + q / 2, y + 4.4, 2.75],
            [p, y + 4.4, 1.95]
          ],
          '#d37a60'
        );
        this.front(p + q / 2 - 0.62, y + 4.41, 0, 1.24, 1.15, i === 1 ? '#6b4438' : '#fff3e2');
        if (i !== 1) for (const z of [0.3, 0.6, 0.9]) this.front(p + q / 2 - 0.62, y + 4.42, z, 1.24, 0.03, '#d9bfa2');
      }
      [
        [0.4, 4.75, '#5f93d6'],
        [1.15, 4.85, '#f2b84b'],
        [W - 1.2, 4.8, '#8fbf6b'],
        [W - 0.45, 4.7, '#e2685a']
      ].forEach(([p, r, c]) => {
        this.box(a + p, y + r, 0, 0.52, 0.52, 0.46, c);
        this.front(a + p + 0.2, y + r + 0.53, 0, 0.1, 0.46, '#fffaf0');
      });
    },
    factory(o) {
      const { x, y } = o;
      this.box(x + 0.8, y + 0.9, 0, 3.4, 3.1, 1.5, '#c5cfdd');
      for (let i = 0; i < 3; i++) {
        const p = x + 0.8 + i * 1.133;
        this.poly(
          [
            [p, y + 4, 1.5],
            [p + 1.133, y + 4, 1.5],
            [p + 1.133, y + 4, 2.1]
          ],
          '#aab6c8'
        );
        this.poly(
          [
            [p, y + 0.9, 1.5],
            [p + 1.133, y + 0.9, 2.1],
            [p + 1.133, y + 4, 2.1],
            [p, y + 4, 1.5]
          ],
          '#e6eef8'
        );
        this.front(p + 0.2, y + 4.01, 0.45, 0.72, 0.62, ['#f7a8b8', '#ffe489', '#9bd8f0'][i]);
      }
      this.box(x + 3.55, y + 1.2, 1.5, 0.42, 0.42, 1.7, '#d8745a');
      this.box(x + 3.5, y + 1.15, 3, 0.52, 0.52, 0.2, '#fff3e2');
    },
  });
})();
