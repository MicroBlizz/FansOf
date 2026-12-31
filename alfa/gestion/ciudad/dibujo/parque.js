// El parque de tareas terminadas, el estanque y las farolas del paseo.
'use strict';
(() => {
  const { INK } = CIUDAD;
  Object.assign(CIUDAD.Pagina.prototype, {
  lawn(p) {
    const [a, b, d, e] = p.r;
    this.flat(a, b, d, e, '#a8d68c');
    this.flat(a, b + 5.1, d, b + 5.6, '#eadfc8');
    this.floorText('El parque', a + 0.7, b + 1.5, 1.05, '#3f7040');
  },
  pond(o, t) {
    const s = this.s,
      g = this.g,
      [a, b] = this.P(o.x + 2.2, o.y + 1.1);
    this.egg(a, b, 78 * s, 38 * s, '#e9dcb8');
    this.egg(a, b, 70 * s, 33 * s, '#8fd0ec');
    this.egg(a - 14 * s, b - 8 * s, 30 * s, 9 * s, 'rgba(255,255,255,.35)');
    for (let i = 0; i < 2; i++) {
      const q = this.calm.matches ? i * 3 : t * 0.16 + i * 3.1,
        x = a + Math.cos(q) * 40 * s,
        y = b + Math.sin(q) * 15 * s,
        k = (Math.sin(q) > 0 ? -1 : 1) * s;
      this.egg(x, y, 8 * s, 4.6 * s, '#fffdf5');
      this.dot(x + 6 * k, y - 6 * s, 4 * s, '#fffdf5');
      this.dot(x + 7 * k, y - 6.6 * s, 0.9 * s, INK);
      g.fillStyle = '#f2a33a';
      g.fillRect(x + (k > 0 ? 9 * s : -12 * s), y - 6 * s, 3 * s, 1.8 * s);
    }
  },
  /* un árbol por tarea; los últimos, en flor con el color de su barrio */
  grove(p, t, add) {
    const [x0, y0, x1] = p.r,
      q = this.calm.matches ? 0.4 : (Math.sin(t * 0.05) + 1) / 2,
      vuelve = Math.cos(t * 0.05) < 0,
      rx = x0 + 1 + q * (x1 - x0 - 2);
    add(rx + y0 + 5.4, () => this.animal({ kind: 'rabbit', x: rx, y: y0 + 5.35, walking: !this.calm.matches, flip: vuelve }, t, 0.55));
    add(x0 + 7.4 + y0 + 3.2, () => this.animal({ kind: 'bear', x: x0 + 7.4, y: y0 + 3.2, nap: true }, t, 0.55));
    const W = this.el.clientWidth,
      H = this.el.clientHeight,
      s = this.s;
    for (const [x, y, k, flor] of p.trees) {
      const [a, b] = this.P(x, y);
      if (a < -30 || a > W + 30 || b < -10 || b > H + 50) continue;
      add(x + y, () => {
        if (s < 0.3) return this.dot(a, b - 10 * s, 9 * s, flor || '#5fa257');
        this.tree(x, y, k);
        if (flor) {
          const [m, n] = this.P(x, y, 0.95 * k),
            r = s * k;
          for (const [i, j] of [
            [-8, 1],
            [-3, -13],
            [6, -3],
            [2, 6],
            [7, -15],
            [-1, -4]
          ])
            this.dot(m + i * r, n + j * r, 4.2 * r, flor);
        }
      });
    }
  },
  /* farolas en la calle: de noche alumbran */
  lamps(c, add) {
    if (this.s < 0.3) return;
    for (let x = 0; x < c.see[2]; x += 7.7) {
      const y = 7.15;
      add(x + y, () => {
        this.box(x, y, 0, 0.09, 0.09, 1.3, '#6b5b63');
        this.box(x - 0.09, y - 0.09, 1.3, 0.27, 0.27, 0.24, '#fff3cf');
        this.glow('lamp', x, y, 1.4);
      });
    }
  },
  });
})();
