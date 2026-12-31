// La luz del día según la hora de quien mira: alba, día, atardecer y noche, con ventanas y farolas encendidas.
'use strict';
(() => {
  const { BULB } = CIUDAD;
  /* hora, color con el que se tiñe todo y cuánta noche hay */
  const CIELO = [
    [0, [134, 142, 214], 1],
    [6.3, [140, 146, 214], 1],
    [7.8, [255, 206, 190], 0.35],
    [9.3, [255, 255, 255], 0],
    [16.8, [255, 255, 255], 0],
    [18.1, [255, 214, 184], 0.35],
    [19.6, [158, 150, 214], 0.9],
    [21, [134, 142, 214], 1],
    [24, [134, 142, 214], 1]
  ];
  const cielo = (h) => {
    const i = CIELO.findIndex((q, n) => n && h <= q[0]),
      [a, b] = [CIELO[i - 1], CIELO[i]],
      f = (h - a[0]) / (b[0] - a[0]);
    return { c: a[1].map((v, n) => Math.round(v + (b[1][n] - v) * f)), k: a[2] + (b[2] - a[2]) * f };
  };
  CIUDAD.HORAS = { ahora: null, dia: 13, tarde: 18.3, noche: 23 };

  Object.assign(CIUDAD.Pagina.prototype, {
    /* apunta una luz: se pinta al final, encima de la noche */
    glow(kind, x, y, z) {
      if (kind) (this.lights = this.lights || []).push([kind, x, y, z]);
    },
    dusk(t) {
      const f = new Date(),
        { c, k } = cielo(CIUDAD.HORAS[this.state.sky] ?? f.getHours() + f.getMinutes() / 60),
        luces = this.lights || [];
      this.lights = [];
      if (c.every((v) => v === 255)) return;
      this.tine(c);
      if (!k) return;
      this.encendidas(luces, k);
      if (this.c.park && k > 0.6 && this.s > 0.35) this.luciernagas(this.c.park, t);
    },
    tine(c) {
      const g = this.g,
        W = this.el.clientWidth,
        H = this.el.clientHeight;
      g.save();
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = `rgb(${c})`;
      g.fillRect(-W, -H, W * 3, H * 3);
      g.restore();
    },
    encendidas(luces, k) {
      const g = this.g,
        W = this.el.clientWidth,
        H = this.el.clientHeight;
      g.save();
      g.globalCompositeOperation = 'screen';
      for (const [kind, x, y, z] of luces) {
        const [a, b] = this.P(x, y, z);
        if (a < -90 || a > W + 90 || b < -90 || b > H + 90) continue;
        this.halo(a, b, kind, k);
      }
      g.restore();
    },
    halo(a, b, kind, k) {
      const g = this.g,
        r = ({ window: 44, lamp: 74 }[kind] || 50) * this.s,
        q = g.createRadialGradient(a, b, 0, a, b, r),
        tint = BULB[kind] ? BULB[kind][1] : '255,205,120';
      q.addColorStop(0, `rgba(${tint},${0.85 * k})`);
      q.addColorStop(0.3, `rgba(${tint},${0.34 * k})`);
      q.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = q;
      g.fillRect(a - r, b - r, r * 2, r * 2);
    },
    /* luciérnagas en el parque */
    luciernagas(p, t) {
      const g = this.g,
        s = this.s,
        was = g.globalAlpha;
      for (let i = 0; i < 16; i++) {
        const u = this.calm.matches ? i : t * 0.09 + i * 7.3,
          [a, b] = this.P(
            p.r[0] + ((Math.sin(u + i) + 1) / 2) * (p.r[2] - p.r[0]),
            p.r[1] + 2 + ((Math.cos(u * 0.8 + i * 2) + 1) / 2) * Math.min(16, p.r[3] - p.r[1] - 3),
            0.9 + Math.sin(u * 3) * 0.3
          );
        g.globalAlpha = was * (0.35 + 0.35 * Math.sin(u * 9 + i));
        this.dot(a, b, 5 * s, 'rgba(255,244,150,.35)');
        this.dot(a, b, 1.8 * s, '#fff6a8');
      }
      g.globalAlpha = was;
    }
  });
})();
