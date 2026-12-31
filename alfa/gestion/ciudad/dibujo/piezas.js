// Las piezas sueltas con las que se dibuja todo: puntos, cajas, tejados, textos en el suelo y rótulos.
'use strict';
(() => {
  const { INK, WAIT, dark } = CIUDAD;
  Object.assign(CIUDAD.Pagina.prototype, {
  P(x, y, z = 0) {
    return [this.ox + (x - y) * 32 * this.s, this.oy + ((x + y) * 16 - z * 34) * this.s];
  },
    poly(pts, fill, line) {
      const g = this.g;
      g.beginPath();
      pts.forEach((p, i) => {
        const q = this.P(...p);
        if (i) g.lineTo(...q);
        else g.moveTo(...q);
      });
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = line || fill;
      g.lineWidth = (line ? 2 : 1.6) * this.s;
      g.stroke();
    },
  box(x, y, z, w, d, h, c) {
    this.poly(
      [
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h]
      ],
      dark(c, 0.88)
    );
    this.poly(
      [
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h]
      ],
      dark(c, 0.74)
    );
    this.poly(
      [
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h]
      ],
      c
    );
  },
  front(x, y, z, w, h, c) {
    this.poly(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y, z + h],
        [x, y, z + h]
      ],
      c
    );
  },
  side(x, y, z, d, h, c) {
    this.poly(
      [
        [x, y, z],
        [x, y + d, z],
        [x, y + d, z + h],
        [x, y, z + h]
      ],
      c
    );
  },
  flat(x, y, x1, y1, c, line) {
    this.poly(
      [
        [x, y, 0],
        [x1, y, 0],
        [x1, y1, 0],
        [x, y1, 0]
      ],
      c,
      line
    );
  },
  floorText(t, x, y, size, c) {
    const g = this.g,
      s = this.s,
      [px, py] = this.P(x, y);
    g.save();
    g.transform((32 * s) / 32, (16 * s) / 32, (-32 * s) / 32, (16 * s) / 32, px, py);
    g.font = `900 ${size * 32}px Nunito, sans-serif`;
    g.fillStyle = c;
    g.fillText(t, 0, 0);
    g.restore();
  },
    dot(x, y, r, c) {
      const g = this.g;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fillStyle = c;
      g.fill();
    },
  egg(x, y, rx, ry, c) {
    const g = this.g;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fillStyle = c;
    g.fill();
  },
  pill(text, x, y, tone, strong) {
    const g = this.g,
      f = Math.max(13, Math.min(15, 13 * this.s));
    g.font = `800 ${f}px Nunito, sans-serif`;
    const w = g.measureText(text).width + f * 2.3,
      h = f * 1.75;
    x = Math.max(w / 2 + 2, Math.min(this.el.clientWidth - w / 2 - 2, x));
    g.beginPath();
    g.roundRect(x - w / 2, y - h, w, h, h / 2);
    g.fillStyle = strong ? tone : '#fffdfb';
    g.fill();
    g.strokeStyle = tone;
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(x - 5, y - 1);
    g.lineTo(x + 5, y - 1);
    g.lineTo(x, y + 6);
    g.closePath();
    g.fillStyle = tone;
    g.fill();
    if (!strong) this.dot(x - w / 2 + f * 0.85, y - h / 2, f * 0.32, tone);
    g.fillStyle = strong && tone !== WAIT ? '#fff' : INK;
    g.textBaseline = 'middle';
    g.fillText(text, x - w / 2 + (strong ? f * 1.15 : f * 1.5), y - h / 2 + 1);
    g.textBaseline = 'alphabetic';
  },
  tree(x, y, k = 1) {
    if (this.s < 0.5) {
      /* de lejos basta con el tronco y la copa */
      const [m, n] = this.P(x, y),
        r = this.s * k;
      this.g.fillStyle = '#7d5439';
      this.g.fillRect(m - 2.5 * r, n - 20 * r, 5 * r, 22 * r);
      this.dot(m, n - 32 * r, 15 * r, '#5fa257');
      this.dot(m - 1 * r, n - 41 * r, 11 * r, '#7dbd70');
      return;
    }
    this.box(x - 0.08, y - 0.08, 0, 0.16, 0.16, 0.5 * k, '#9a6a48');
    const [a, b] = this.P(x, y, 0.95 * k),
      s = this.s * k;
    this.dot(a, b, 15 * s, '#5fa257');
    this.dot(a - 5 * s, b - 7 * s, 12 * s, '#74b768');
    this.dot(a + 4 * s, b - 12 * s, 9 * s, '#8bcb7c');
  },
  hip(x, y, z, w, d, h, c, o = 0.16) {
    const a = [x + w / 2, y + d / 2, z + h];
    this.poly([[x - o, y + d + o, z], [x + w + o, y + d + o, z], a], c);
    this.poly([[x + w + o, y - o, z], [x + w + o, y + d + o, z], a], dark(c, 0.8));
  },
  smoke(x, y, z, t) {
    const g = this.g;
    for (let n = 0; n < 3; n++) {
      const q = (t * 0.3 + n / 3) % 1,
        [a, b] = this.P(x, y, z),
        was = g.globalAlpha;
      g.globalAlpha = was * 0.6 * (1 - q);
      this.dot(a + Math.sin(q * 5 + n) * 6 * this.s, b - q * 46 * this.s, (5 + q * 9) * this.s, '#fff');
      g.globalAlpha = was;
    }
  },
    line(l) {
      const g = this.g;
      g.beginPath();
      l.forEach((q, i) => {
        const m = this.P(...q);
        if (i) g.lineTo(...m);
        else g.moveTo(...m);
      });
      g.stroke();
    },
  /* contenedor cerrado: una fase terminada */
  crate(x, y, z, w, d, h, c) {
    this.box(x, y, z, w, d, h, c);
    for (let q = 0.12; q < w - 0.05; q += 0.16) this.front(x + q, y + d + 0.01, z + 0.05, 0.05, h - 0.1, dark(c, 0.74));
    this.front(x + w * 0.36, y + d + 0.02, z + h * 0.3, w * 0.28, h * 0.4, '#fffdf5');
  },
  prism(x, y, a, b, L, W, z, h, c) {
    const q = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1]
    ].map(([i, j]) => [x + (a * i * L - b * j * W) / 2, y + (b * i * L + a * j * W) / 2]);
    q.forEach((p, i) => {
      const r = q[(i + 1) % 4],
        n = [p[1] - r[1], r[0] - p[0]].map((v) => -v),
        l = Math.hypot(...n),
        u = n[0] / l,
        v = n[1] / l;
      if (u + v <= 0.01) return;
      const k = Math.max(0, v) / (Math.max(0, u) + Math.max(0, v));
      this.poly(
        [
          [...p, z],
          [...r, z],
          [...r, z + h],
          [...p, z + h]
        ],
        dark(c, 0.74 + 0.14 * k)
      );
    });
    this.poly(
      q.map((p) => [...p, z + h]),
      c
    );
  },
  /* se transparenta lo que no es de la persona elegida */
  shade(o) {
    return o.kind === 'train' && this.state.who && o.who !== this.state.who ? 0.2 : 1;
  },
  });
})();
