// Una tarea: la caseta fija, con su coordinador y su farol, y en la vía el tren que se está montando. Y lo que ha llegado de la fábrica.
'use strict';
(() => {
  const { LAND, TONE, BULB, HUE, CAR, HEAD, dark } = CIUDAD;
  const D = 0.62,
    L = CAR - 0.2;
  /* cuánto lleva hecho una fase */
  const fase = (row) => {
    const done = [...row].filter((q) => q === 'd').length;
    return { all: row.length, done, busy: row.includes('n'), full: done === row.length };
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    /* en el puerto, solo el tren */
    train(o, t) {
      const away = this.trip && this.trip.id === o.id,
        tint = LAND[o.land][2],
        cars = away ? [] : o.cars,
        ready = o.ready && !away;
      let a = o.x + 0.1;
      if (!o.port) {
        this.casa(o, t, tint);
        a = o.x + HEAD;
      }
      /* un vagón por fase, todos iguales: hueco en el suelo, contenedor que va subiendo o contenedor cerrado */
      cars.forEach((row, k) => this.vagon(o, row, a + k * CAR, t, tint));
      a += cars.length * CAR;
      if (ready) this.engine(a, o.y, tint, o.state === 'wait');
      this.letreros(o, tint);
      if (o.port && !ready) return;
      this.distintivo(o, a);
    },
    casa(o, t, tint) {
      const { x, y } = o,
        lit = o.awake;
      this.flat(x - 0.2, y - 0.24, x + 1.45, y + 1.16, TONE[o.state]);
      this.box(x, y - 0.06, 0, 1.3, 0.98, 0.78, '#fff1df');
      this.ventana(o, lit);
      this.front(x + 0.9, y + 0.93, 0, 0.28, 0.56, dark(tint, 0.72));
      this.side(x + 1.31, y + 0.06, 0, 0.74, 0.62, '#5d4038');
      this.hip(x, y - 0.06, 0.78, 1.3, 0.98, 0.56, tint, 0.13);
      this.chimenea(o, t);
      this.glow(lit ? 'window' : '', x + 0.45, y + 0.93, 0.38);
    },
    ventana(o, lit) {
      const { x, y } = o;
      this.front(x + 0.12, y + 0.93, 0.16, 0.66, 0.44, lit ? '#ffe489' : '#8790b0');
      if (lit) {
        if (this.s > 0.5) this.face(...this.P(x + 0.45, y + 0.94, 0.34), '#d9a066', '#8d5f33');
        return;
      }
      /* cortinas echadas */
      this.front(x + 0.12, y + 0.94, 0.16, 0.3, 0.44, dark(LAND[o.land][1], 0.92));
      this.front(x + 0.48, y + 0.94, 0.16, 0.3, 0.44, dark(LAND[o.land][1], 0.92));
    },
    chimenea(o, t) {
      const { x, y } = o;
      if (o.smoky) {
        this.box(x + 0.14, y + 0.1, 0.95, 0.2, 0.2, 0.5, '#d8745a');
        this.smoke(x + 0.24, y + 0.2, 1.5, t);
      }
      if (o.state === 'sleep' && this.s > 0.36) this.zeta(x, y, t);
    },
    vagon(o, row, a, t, tint) {
      const Y = o.y + 0.15,
        f = fase(row);
      if (!f.done && !f.busy) return this.hueco(a, Y);
      this.box(a, Y, 0.1, L, D, 0.12, '#6f5b52');
      this.wheels(a, Y + D, [0.2, L - 0.2]);
      if (f.full) return this.crate(a, Y + 0.02, 0.22, L, D - 0.04, 0.6, tint);
      this.llenando(o, f, a, Y, t, tint);
    },
    hueco(a, Y) {
      const g = this.g,
        s = this.s;
      g.setLineDash([4 * s, 4 * s]);
      this.flat(a, Y, a + L, Y + D, 'rgba(255,255,255,.75)');
      g.strokeStyle = '#8a7466';
      g.lineWidth = 1.6 * s;
      this.line([
        [a, Y, 0],
        [a + L, Y, 0],
        [a + L, Y + D, 0],
        [a, Y + D, 0],
        [a, Y, 0]
      ]);
      g.setLineDash([]);
    },
    llenando(o, f, a, Y, t, tint) {
      const g = this.g,
        up = (0.6 * f.done) / f.all,
        was = g.globalAlpha;
      if (up) this.box(a, Y + 0.02, 0.22, L, D - 0.04, up, HUE.d);
      if (f.busy) this.box(a, Y + 0.02, 0.22 + up, L, D - 0.04, Math.max(0.12, 0.6 / f.all), this.latido(o, t));
      g.globalAlpha = was * 0.9;
      this.armazon(a, Y, tint);
      g.globalAlpha = was;
      if (this.s > 0.42 && o.awake && f.busy) this.obrero(o, a, Y, t);
    },
    latido(o, t) {
      if (!o.awake) return '#bcd0b4';
      return this.calm.matches || Math.sin(t * 3.2) > 0 ? '#58d183' : '#9be6b4';
    },
    armazon(a, Y, tint) {
      const g = this.g,
        y0 = Y + 0.02,
        y1 = Y + D - 0.02,
        b = a + L;
      g.strokeStyle = tint;
      g.lineWidth = 1.6 * this.s;
      this.line([
        [a, y1, 0.22],
        [a, y1, 0.82],
        [b, y1, 0.82],
        [b, y1, 0.22]
      ]);
      this.line([
        [a, y1, 0.82],
        [a, y0, 0.82],
        [b, y0, 0.82],
        [b, y1, 0.82]
      ]);
      this.line([
        [b, y0, 0.82],
        [b, y0, 0.22]
      ]);
    },
    obrero(o, a, Y, t) {
      const [m, n] = this.P(a + L / 2, Y + D + 0.2, 0.2),
        bote = this.calm.matches ? 0 : Math.abs(Math.sin(t * 5 + o.x)) * 2 * this.s;
      this.face(m, n - bote, '#f0a24f', '#f0a24f', true);
    },
    /* el título, los palés y, en un andén, desde cuándo */
    letreros(o, tint) {
      const { x, y, port } = o,
        pales = port ? 0 : Math.min(2, o.made.filter((p) => p.archivos > p.cargados).length),
        sitio = port ? o.room * 0.6 : o.room - 1.2 - (pales && pales * 1.75 + 0.6);
      this.under(o.name, x + 0.7, y, sitio, dark(tint, 0.5));
      if (pales) this.goods(o, x + o.room - 0.7 - pales * 1.7, y + 1.2);
      if (port) this.under(o.tail, x + o.room - 1.1, y, o.room * 0.22, '#5a5169', true);
    },
    /* el farol y la ficha de quien la lleva */
    distintivo(o, a) {
      const { x, y, port } = o,
        s = this.s,
        [m, n] = port ? this.P(a + 0.36, y + 0.46, 1.3) : this.P(x + 0.65, y + 0.43, 1.34),
        r = Math.max(8, 9 * s);
      if (!port && BULB[o.state]) this.farol(o, BULB[o.state]);
      (this.badges = this.badges || []).push([this.g.globalAlpha, [o.who, m, n + 7 * s, r, TONE[o.state]]]);
      (this.logos = this.logos || {})[o.id] = [m, n + 7 * s, r + 5];
    },
    /* un farol en la puerta: se ve, pero ni parpadea ni suena */
    farol(o, bulb) {
      const g = this.g,
        s = this.s,
        [a, b] = this.P(o.x + 1.36, o.y + 1.02, 0);
      g.fillStyle = '#6b4a3a';
      g.fillRect(a - 1.2 * s, b - 20 * s, 2.4 * s, 20 * s);
      this.dot(a, b - 23 * s, 13 * s, `rgba(${bulb[1]},.34)`);
      this.dot(a, b - 23 * s, 7 * s, bulb[0]);
      this.dot(a - 1.6 * s, b - 25 * s, 2.4 * s, '#fff3d6');
      this.glow(o.state, o.x + 1.36, o.y + 1.02, 0.68);
    },
  /* lo que ha llegado de la fábrica y aún no va en el tren: un palé por pedido, con más cajas cuantos más archivos */
  goods(o, x, y) {
    (o.made || []).filter((p) => p.archivos > p.cargados).slice(0, 2).forEach((p, k) => {
      const a = x + k * 1.7,
        n = Math.max(1, Math.min(6, Math.ceil((p.archivos - p.cargados) / 4)));
      this.box(a - 0.06, y - 0.06, 0, 1.56, 0.62, 0.08, '#a9825a');
      for (let i = 0; i < n; i++) {
        const b = a + (i % 3) * 0.49 + (i > 2 ? 0.24 : 0),
          z = 0.08 + (i > 2 ? 0.44 : 0);
        this.box(b, y, z, 0.44, 0.5, 0.44, '#edc58f');
        /* una estampa: cielo, sol y monte */
        this.front(b + 0.06, y + 0.51, z + 0.08, 0.32, 0.28, '#fffdf5');
        this.front(b + 0.09, y + 0.52, z + 0.11, 0.26, 0.22, '#8fd0ec');
        this.front(b + 0.09, y + 0.53, z + 0.11, 0.26, 0.08, '#5fa257');
      }
    });
  },
  /* respira despacio: una zeta que sube y se va */
  zeta(x, y, t) {
    const g = this.g,
      s = this.s,
      q = this.calm.matches ? 0.4 : (t * 0.16 + x * 0.37 + y * 0.21) % 1,
      [a, b] = this.P(x + 1.1, y + 0.2, 1.3),
      was = g.globalAlpha;
    g.globalAlpha = was * Math.sin(q * 3.1416);
    g.font = `900 ${(11 + q * 9) * s}px Nunito, sans-serif`;
    g.fillStyle = '#6b55b0';
    g.fillText('z', a + (8 + Math.sin(q * 6) * 4) * s, b - (6 + q * 26) * s);
    g.globalAlpha = was;
  },
  /* el título, tumbado en el suelo debajo de la vía */
  under(name, x, y, most, c, right) {
    if (this.s < 0.36) return;
    const g = this.g;
    g.font = '900 15.4px Nunito, sans-serif';
    const w = g.measureText(name).width / 32,
      k = Math.min(1, most / w);
    this.floorText(name, right ? x - w * k : x, y + 1.72, 0.48 * k, c);
  },
  });
})();
