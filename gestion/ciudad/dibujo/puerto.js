// El puerto: el barco y su carga, el semáforo y la ballena.
'use strict';
(() => {
  const { INK, BULB, LAND, dark } = CIUDAD;
  /* qué luz del semáforo enciende cada estado y a qué altura */
  const LUCES = [
    ['rojo', 'fail', 3.98],
    ['ambar', 'block', 3],
    ['verde', 'work', 2.02]
  ];
  Object.assign(CIUDAD.Pagina.prototype, {
  /* el viaje del barco: leva anclas, se aleja y vuelve vacío. Solo se mueve cuando se cuenta una publicación */
  voyage(t) {
    const c = this.sail == null ? -1 : t - this.sail;
    if (c > 15) this.sail = null;
    const f = c < 2.5 ? 0 : Math.min(1, (c - 2.5) / 6.5);
    return {
      full: c >= 0 && c < 9,
      x: f * f * 9,
      fade: c < 7 ? 1 : c < 9 ? 1 - (c - 7) / 2 : c < 12 ? 0 : Math.min(1, (c - 12) / 2)
    };
  },
    ship(o, t) {
      const v = this.voyage(t),
        g = this.g,
        was = g.globalAlpha,
        bob = this.calm.matches ? 0 : Math.sin(t * 1.3) * 0.03,
        x = o.x + v.x;
      if (v.fade <= 0) return;
      g.globalAlpha = was * v.fade;
      this.casco(o, x, bob);
      this.puente(o, x, bob);
      if (v.x > 0) this.smoke(x + 0.85, o.y + 1.1, bob + 2.85, t * 1.6);
      if (v.full) this.cargaQueZarpa(x, o.y, bob);
      else this.aBordo(x, o.y, bob);
      g.globalAlpha = was;
    },
    casco(o, x, z) {
      const y = o.y,
        x1 = x + o.w,
        ym = y + o.d / 2,
        y1 = y + o.d,
        H = 0.85,
        B = 1.9;
      this.poly([[x + 0.25, y1 - 0.12, -0.02], [x1 - B, y1 - 0.12, -0.02], [x1 - B, y1, 0.24], [x, y1, 0.24]], '#c9463c');
      this.poly([[x1 - B, y1 - 0.12, -0.02], [x1 - 0.5, ym, -0.02], [x1, ym, 0.24], [x1 - B, y1, 0.24]], dark('#c9463c', 0.84));
      this.poly([[x, y1, z + 0.22], [x1 - B, y1, z + 0.22], [x1 - B, y1, z + H], [x, y1, z + H]], '#3b5f95');
      this.poly([[x1 - B, y1, z + 0.22], [x1, ym, z + 0.22], [x1 + 0.12, ym, z + H + 0.14], [x1 - B, y1, z + H]], '#31507f');
      this.poly([[x, y, z + H], [x1 - B, y, z + H], [x1 + 0.12, ym, z + H + 0.06], [x1 - B, y1, z + H], [x, y1, z + H]], '#d8c3a0', '#fffdf5');
    },
    puente(o, x, z) {
      const y = o.y,
        y1 = y + o.d,
        H = 0.85;
      this.box(x + 0.35, y + 0.3, z + H, 1.5, o.d - 0.6, 0.95, '#fffdf5');
      this.box(x + 0.5, y + 0.45, z + H + 0.95, 1.2, o.d - 0.9, 0.5, '#fff1df');
      this.side(x + 1.71, y + 0.55, z + H + 1.08, o.d - 1.1, 0.26, '#7fc4ea');
      for (const q of [0.55, 1, 1.45]) this.front(x + q, y1 - 0.29, z + H + 0.38, 0.26, 0.28, '#7fc4ea');
      this.box(x + 0.65, y + 0.85, z + H + 1.45, 0.42, 0.5, 0.5, '#d8606f');
    },
    /* a bordo, un contenedor por tarea; con luz azul, lo que se iría sin visto bueno */
    aBordo(x, y, z) {
      this.c.load.slice(0, 30).forEach((q, i) => {
        const a = x + 2.3 + (i % 5) * 1.34,
          b = y + 0.33 + (Math.floor(i / 5) % 2) * 0.84,
          h = 0.92 + z + Math.floor(i / 10) * 0.57;
        this.crate(a, b, h, 1.22, 0.72, 0.56, LAND[q.land][2]);
        if (q.pide) this.luzAzul(a + 0.61, b + 0.36, h + 0.62);
      });
    },
    luzAzul(x, y, z) {
      const [m, n] = this.P(x, y, z);
      this.dot(m, n, 10 * this.s, `rgba(${BULB.wait[1]},.4)`);
      this.dot(m, n, 5.5 * this.s, BULB.wait[0]);
      this.dot(m - 1.5 * this.s, n - 1.7 * this.s, 1.8 * this.s, '#fff');
      this.glow('wait', x, y, z);
    },
    cargaQueZarpa(x, y, z) {
      this.cargo.forEach((c, i) => this.crate(x + 2.4 + (i % 4) * 1.32, y + 0.33 + Math.floor(i / 4) * 0.84, 0.92 + z, 1.18, 0.72, 0.56, c));
    },
    /* el semáforo del barco: los checks de main. Tres luces y solo una encendida */
    signal(o) {
      const { x, y } = o;
      this.box(x + 0.1, y, 0, 0.9, 0.6, 0.25, '#8b8399');
      this.box(x + 0.44, y + 0.2, 0.25, 0.22, 0.22, 1.3, '#4a4456');
      this.box(x, y, 1.5, 1.1, 0.5, 3, '#3c3548');
      this.box(x - 0.08, y - 0.05, 4.5, 1.26, 0.62, 0.12, '#2c2636');
      for (const [k, tone, z] of LUCES) this.lente(x, y, z, tone, k === this.c.signal.estado);
    },
    lente(x, y, z, tone, lit) {
      const disc = (r, c) =>
        this.poly(
          Array.from({ length: 22 }, (_, i) => [x + 0.55 + Math.cos(i * 0.2856) * r, y + 0.51, z + Math.sin(i * 0.2856) * r]),
          c
        );
      if (lit) this.dot(...this.P(x + 0.55, y + 0.51, z), 27 * this.s, `rgba(${BULB[tone][1]},.3)`);
      disc(0.41, '#211c2a');
      disc(0.34, lit ? BULB[tone][0] : dark(BULB[tone][0], 0.32));
      if (lit) {
        disc(0.13, 'rgba(255,255,255,.75)');
        this.glow(tone, x + 0.55, y + 0.51, z);
      }
    },
  whale(x, y, t) {
    const s = this.s * 1.15,
      g = this.g,
      [a, b0] = this.P(x, y),
      b = b0 + (this.calm.matches ? 0 : Math.sin(t * 1.1) * 2 * s);
    this.egg(a, b + 6 * s, 34 * s, 8 * s, 'rgba(255,255,255,.35)');
    g.fillStyle = '#4d86c6';
    g.beginPath();
    g.moveTo(a - 26 * s, b + 4 * s);
    g.quadraticCurveTo(a - 40 * s, b - 4 * s, a - 38 * s, b - 16 * s);
    g.quadraticCurveTo(a - 31 * s, b - 14 * s, a - 29 * s, b - 8 * s);
    g.quadraticCurveTo(a - 16 * s, b - 24 * s, a + 6 * s, b - 22 * s);
    g.quadraticCurveTo(a + 30 * s, b - 20 * s, a + 30 * s, b + 4 * s);
    g.closePath();
    g.fill();
    this.dot(a + 15 * s, b - 7 * s, 2.2 * s, INK);
    this.egg(a + 21 * s, b - 2 * s, 3.4 * s, 2.2 * s, 'rgba(240,120,130,.6)');
    const q = this.calm.matches ? 0.5 : (t * 0.5) % 1;
    g.strokeStyle = `rgba(255,255,255,${1 - q})`;
    g.lineWidth = 2.6 * s;
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(a + 4 * s, b - 24 * s);
      g.quadraticCurveTo(a + 4 * s + k * 2 * s, b - (30 + 8 * q) * s, a + 4 * s + k * 9 * s, b - (30 + 4 * q) * s);
      g.stroke();
    }
  },
  });
})();
