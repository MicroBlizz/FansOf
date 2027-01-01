// Las vías, los trenes que circulan, las locomotoras y las ruedas.
'use strict';
(() => {
  const { LAND, HEAD, CAR, dark } = CIUDAD;
  Object.assign(CIUDAD.Pagina.prototype, {
  wheels(x, y, l) {
    const s = this.s;
    for (const q of l) {
      const [m, n] = this.P(x + q, y, 0.1);
      this.dot(m, n, 3.6 * s, '#47292a');
      this.dot(m, n, 1.5 * s, '#cbb9a6');
    }
  },
  engine(a, y, c, on) {
    this.box(a, y + 0.18, 0.1, 0.92, 0.56, 0.14, '#6f5b52');
    this.box(a, y + 0.2, 0.24, 0.42, 0.52, 0.62, dark(c, 0.86));
    this.box(a - 0.04, y + 0.16, 0.86, 0.5, 0.6, 0.08, '#fff1df');
    this.box(a + 0.42, y + 0.25, 0.24, 0.48, 0.42, 0.34, c);
    this.box(a + 0.68, y + 0.38, 0.58, 0.14, 0.16, 0.24, '#47292a');
    this.front(a + 0.1, y + 0.73, 0.5, 0.24, 0.24, on ? '#ffd95e' : '#8790b0');
    this.wheels(a, y + 0.74, [0.2, 0.7]);
  },
  /* todas las vías juntas: primero el balasto, luego las traviesas y al final los raíles, para que los cruces casen */
  tracks(ways) {
    const g = this.g,
      s = this.s,
      W = this.el.clientWidth,
      H = this.el.clientHeight,
      seen = [];
    for (const w of ways) {
      let run = [];
      for (const q of w) {
        const p = this.P(q[0], q[1]);
        if (p[0] > -60 && p[0] < W + 60 && p[1] > -60 && p[1] < H + 60) run.push(q);
        else if (run.length) {
          seen.push(run);
          run = [];
        }
      }
      if (run.length > 1) seen.push(run);
    }
    const edge = (w, o) => w.map(([x, y, a, b]) => this.P(x - b * o, y + a * o)),
      draw = (l) => {
        l.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      };
    g.fillStyle = '#cbb9a6';
    for (const w of seen) {
      g.beginPath();
      draw(edge(w, 0.38).concat(edge(w, -0.38).reverse()));
      g.closePath();
      g.fill();
    }
    if (s > 0.3) {
      g.strokeStyle = '#9a8272';
      g.lineWidth = 4.2 * s;
      g.lineCap = 'butt';
      g.beginPath();
      for (const w of seen)
        for (let i = 1; i < w.length; i += 2) {
          const [x, y, a, b] = w[i];
          g.moveTo(...this.P(x - b * 0.32, y + a * 0.32));
          g.lineTo(...this.P(x + b * 0.32, y - a * 0.32));
        }
      g.stroke();
      g.lineCap = 'round';
    }
    g.strokeStyle = '#66616f';
    g.lineWidth = Math.max(0.8, 1.9 * s);
    g.beginPath();
    for (const w of seen) for (const o of [0.2, -0.2]) draw(edge(w, o));
    g.stroke();
  },
  rolling(j, t, add) {
    const w = j.path,
      at = (d) => w[Math.max(0, Math.min(w.length - 1, Math.round(d / 0.17)))],
      q = Math.min(1, (t - j.t0) / j.time),
      e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2,
      front = j.from + (w.length * 0.17 - j.from) * e,
      c = LAND[j.land][2];
    for (let k = 0; k < j.cars; k++) {
      const [x, y, a, b] = at(front - 1.7 - k * CAR);
      add(x + y + 0.5, () => {
        this.prism(x, y, a, b, 1, 0.6, 0.1, 0.12, '#6f5b52');
        this.prism(x, y, a, b, 1, 0.58, 0.22, 0.6, c);
      });
    }
    const [x, y, a, b] = at(front - 0.5),
      part = (o, ...r) => this.prism(x + a * o, y + b * o, a, b, ...r);
    add(x + y + 0.5, () => {
      part(0, 0.92, 0.56, 0.1, 0.14, '#6f5b52');
      const cab = () => {
          part(-0.24, 0.42, 0.52, 0.24, 0.62, dark(c, 0.86));
          part(-0.24, 0.5, 0.6, 0.86, 0.08, '#fff1df');
        },
        nose = () => {
          part(0.2, 0.48, 0.42, 0.24, 0.34, c);
          part(0.28, 0.14, 0.16, 0.58, 0.24, '#47292a');
        };
      if (a + b > 0) {
        cab();
        nose();
      } else {
        nose();
        cab();
      }
      if (q < 1) this.smoke(x + a * 0.28, y + b * 0.28, 0.9, t * 2.4);
    });
    if (j.follow) this.goal = { s: Math.max(0.8, Math.min(1.2, this.goal.s)), u: x - y, v: x + y, slow: 0.05 };
    if (t - j.t0 > j.time + (j.stay || 0)) this.trip = null;
  },
    /* un tren sale de su caseta (o entra por la vía principal, si ya no la tiene) y llega a su parada */
    depart(o, home, yard = o.yard) {
      const cars = Math.max(1, o.cars.length),
        path = this.c.trip(home, yard, cars);
      this.trip = { id: o.id, land: o.land, cars, path, from: HEAD - 1.45 + cars * CAR + 1.1, t0: this.t || 0, time: 6 + (path.length * 0.17) / 5, follow: true, stay: 4 };
    }
  });
})();
