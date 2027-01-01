// La cámara: por dónde se empieza a mirar, cómo se acerca, se arrastra y vuela a lo que se elige.
'use strict';
Object.assign(CIUDAD.Pagina.prototype, {
  fit(c, w, h) {
    const [a, b, d, e] = c.see;
    return { s: Math.max(0.16, Math.min(w / ((d - a) * 32), h / ((e - b) * 16))), u: (a + d) / 2, v: (b + e) / 2 };
  },
  /* por dónde se empieza a mirar: lo que te espera, y si no, lo que se mueve */
  start(c, w, h) {
    const f = this.fit(c, w, h);
    if (f.s > 0.55) return { ...f, s: Math.min(1, f.s) };
    const l = c.things.filter((q) => q.kind === 'train'),
      o = ['fail', 'block', 'work'].map((s) => l.find((q) => q.state === s)).find(Boolean) || l[0];
    if (!o) return f;
    const s = w < 700 ? 0.62 : 0.8,
      x = o.x + 5,
      y = o.y + 2;
    return { s, u: x - y, v: x + y };
  },
  /* ajusta el lienzo a su caja y deja la cámara donde toca */
  view(c) {
    const el = this.el,
      r = Math.min(2, window.devicePixelRatio || 1),
      w = el.clientWidth,
      h = el.clientHeight;
    if (el.width !== Math.round(w * r) || el.height !== Math.round(h * r)) {
      el.width = Math.round(w * r);
      el.height = Math.round(h * r);
    }
    const g = (this.g = el.getContext('2d'));
    g.setTransform(r, 0, 0, r, 0, 0);
    g.lineJoin = g.lineCap = 'round';
    this.enfoca(c, w, h);
  },
  enfoca(c, w, h) {
    const m = this.cam;
    if (m.id !== c.id) {
      m.id = c.id;
      m.s = 0;
      this.goal = null;
    }
    if (!this.goal) this.goal = this.start(c, w, h);
    else if (this.goal.all) this.goal = { ...this.fit(c, w, h), all: true };
    const k = this.calm.matches || !m.s || this.held ? 1 : this.goal.slow || 0.18;
    for (const q of ['s', 'u', 'v']) m[q] = k === 1 ? this.goal[q] : m[q] + (this.goal[q] - m[q]) * k;
    const s = (this.s = m.s);
    this.ox = w / 2 - m.u * 32 * s;
    this.oy = h / 2 - m.v * 16 * s;
  },
  frame([a, b, d, e]) {
    const n = d - a + e - b,
      s = Math.max(0.5, Math.min(1.15, (this.el.clientWidth - 50) / n / 32, (this.el.clientHeight - 90) / n / 16));
    this.goal = { s, u: (a + d - b - e) / 2, v: (a + b + d + e) / 2 };
  },
  pan(dx, dy) {
    if (this.trip) this.trip.follow = false;
    const q = this.goal,
      [a, b, d, e] = this.c.see;
    this.goal = { s: q.s, u: Math.max(a, Math.min(d, q.u - dx / 32 / q.s)), v: Math.max(b, Math.min(e, q.v - dy / 16 / q.s)) };
  },
  scale(f, mx = this.el.clientWidth / 2, my = this.el.clientHeight / 2) {
    const q = this.goal,
      s = Math.max(0.16, Math.min(2.4, q.s * f)),
      x = mx - this.el.clientWidth / 2,
      y = my - this.el.clientHeight / 2;
    this.goal = { s, u: q.u + (x / 32) * (1 / q.s - 1 / s), v: q.v + (y / 16) * (1 / q.s - 1 / s) };
  },
  fly(o) {
    if (!o) return;
    const s = Math.max(this.goal ? this.goal.s : 0, 0.95),
      a = o.x + o.w / 2,
      b = o.y + o.d / 2;
    this.goal = { s, u: a - b + (this.state.page >= 1120 ? 90 / 32 / s : 0), v: a + b };
  },
});
