// La ciudad vista desde arriba: el orden en que se pinta, el suelo, los rótulos y el plano pequeño.
'use strict';
(() => {
  const { INK, WAIT, STOP, OFF, TONE, LAND, dark } = CIUDAD;
  /* en qué orden se tapan las cosas: casi todas por su centro */
  const fondo = (o) => {
    if (o.kind === 'signal') return o.x + o.y - 6;
    if (o.kind === 'crane') return o.x + o.y + 2.6;
    return o.x + o.y + (o.w + o.d) / 2;
  };
  const lejos = 140;

  Object.assign(CIUDAD.Pagina.prototype, {
    city(t) {
      this.el.style.touchAction = 'none';
      const c = this.c,
        sel = this.pick();
      this.view(c);
      const g = this.g,
        W = this.el.clientWidth,
        H = this.el.clientHeight;
      g.fillStyle = '#93c777';
      g.fillRect(-W, -H, W * 3, H * 3);
      if (c.sea) this.costa(c, t);
      this.calle(c);
      this.solares(c);
      this.andenes(c);
      this.parcelas(c, sel);
      this.enPie(c, t);
      this.dusk(t);
      this.logosEncima();
      if (this.state.watch) return;
      this.rotulos(c, sel, W, H);
      this.chart(c, W, H);
    },
    costa(c, t) {
      const g = this.g,
        S = c.shore,
        [a, , d, e] = c.port;
      this.flat(-lejos, S - 0.9, lejos, S, '#f0dfb4');
      this.flat(-lejos, S, lejos, S + lejos, '#8fd0ec');
      this.flat(-lejos, S, lejos, S + 0.35, '#bfe6f5');
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.lineWidth = 2 * this.s;
      for (let n = 0; n < 60; n++) {
        const q = -20 + ((n * 7.3 + (this.calm.matches ? 0 : t * 0.25)) % 90),
          r = S + 1 + ((n * 37) % 170) / 10;
        this.line([
          [q, r, 0],
          [q + 0.4, r - 0.1, 0],
          [q + 0.9, r, 0]
        ]);
      }
      this.box(a - 0.5, e, -0.3, d - a + 1, S - e + 0.2, 0.36, '#c3c9d3');
      const k = c.things.find((q) => q.kind === 'ship');
      this.floorText(c.sea.nombre, k.x + 0.6, k.y + k.d + 1.25, 0.85, '#2f6d92');
    },
    calle(c) {
      this.flat(-lejos, 6, lejos, 6.95, '#dcd3cb');
      for (let x = -40; x < 90; x += 1.6) this.flat(x, 6.44, x + 0.7, 6.51, '#fffaf0');
      for (const v of c.civic) this.flat(...v.at, '#d9e8c4');
    },
    /* el suelo de cada barrio, de los juegos en calma y de la fábrica */
    solares(c) {
      for (const [k, a, b, d, e] of c.plates) {
        const [name, tint, ink] = LAND[k];
        this.flat(a, b, d, e, tint);
        this.floorText(name, a + 2.5, b + 1.4, 1.25, dark(ink, 0.72));
      }
      if (c.calm) {
        const [a, b, d, e] = c.calm.r;
        this.flat(a, b, d, e, '#cdd6cf');
        this.floorText(c.calm.name, a + 0.6, b + 1.35, 1, '#55606a');
      }
      if (c.works) {
        const [a, b, d, e] = c.works;
        this.flat(a, b, d, e, '#dedbe6');
        this.floorText(c.beltsName, a + 0.6, b + 1.45, 1.1, '#5a5169');
      }
    },
    andenes(c) {
      const puerto = c.sea ? '#d5dbe2' : '#e4d8c6';
      c.yards.forEach((q, i) => {
        const [a, b, d, e] = q.r,
          nota = q.nota || '';
        this.flat(a, b, d, e, i === c.yards.length - 1 ? puerto : '#d3e3f4');
        this.floorText(q.nombre, a + 2.3, b + 1.35, 1.1, '#51606f');
        this.floorText(nota + (q.more > 0 ? `, y ${q.more} más` : ''), a + 2.6 + q.nombre.length * 0.63, b + 1.35, 0.5, '#51606f');
      });
      if (c.park) this.lawn(c.park);
    },
    /* la parcela de cada caseta, las vías y el marco de lo elegido */
    parcelas(c, sel) {
      for (const o of c.things)
        if (o.room)
          this.flat(o.x - 0.3, o.y - 0.4, o.x + o.room - 0.6, o.y + 1.98, o === sel ? '#fff' : 'rgba(255,255,255,.42)', o === sel ? INK : null);
      this.tracks(c.ways);
      if (sel && !sel.room) this.flat(sel.x - 0.22, sel.y - 0.22, sel.x + sel.w + 0.22, sel.y + sel.d + 0.22, 'rgba(255,255,255,.55)', INK);
    },
    /* todo lo que se levanta del suelo, de atrás adelante */
    enPie(c, t) {
      const g = this.g,
        items = c.things.map((o) => [
          fondo(o),
          () => {
            const was = g.globalAlpha;
            g.globalAlpha = was * this.shade(o);
            this.thing(o, t);
            g.globalAlpha = was;
          }
        ]),
        add = (k, f) => items.push([k, f]);
      this.arbolado(c, add);
      this.paseantes(c, t, add);
      if (c.park) this.grove(c.park, t, add);
      this.lamps(c, add);
      if (this.trip) this.rolling(this.trip, t, add);
      items.sort((p, q) => p[0] - q[0]).forEach(([, f]) => f());
    },
    arbolado(c, add) {
      const W = this.el.clientWidth,
        H = this.el.clientHeight;
      for (const [x, y, k] of c.woods) {
        const [a, b] = this.P(x, y);
        if (a > -40 && a < W + 40 && b > -20 && b < H + 60) add(x + y, () => this.tree(x, y, k));
      }
    },
    /* el gato, el búho y la ballena */
    paseantes(c, t, add) {
      const calm = this.calm.matches,
        B = c.see[2] - 2,
        a = calm ? 0.35 : (t * 0.022) % 1,
        b = calm ? 0.55 : (t * 0.018 + 0.5) % 1;
      add(a * B + 6.2, () => this.animal({ kind: 'cat', x: a * B, y: 6.2, walking: !calm }, t, 0.62));
      add((1 - b) * B + 6.75, () => this.animal({ kind: 'owl', x: (1 - b) * B, y: 6.75, walking: !calm, flip: true }, t, 0.62));
      if (c.sea) add(c.shore - 2, () => this.whale(-4, c.shore + 3.4, t));
    },
    /* los logos van encima de la noche, para que su color se lea siempre */
    logosEncima() {
      const g = this.g;
      for (const [k, l] of this.badges || []) {
        g.globalAlpha = k;
        this.badge(...l);
      }
      this.badges = [];
      g.globalAlpha = 1;
    },
    rotulos(c, sel, W, H) {
      const used = [],
        /* dos rótulos no se pisan: el segundo sube */
        libre = (l, [a, b]) => {
          const r = l.length * 4.6 + 14;
          for (const q of used) if (Math.abs(q[0] - a) < q[2] + r && Math.abs(q[1] - b) < 27) b = q[1] - 27;
          used.push([a, b, r]);
          return [a, b];
        },
        over = this.over && c.things.find((q) => q.id === this.over),
        fijos = c.things
          .filter((q) => this.llevaRotulo(q, sel, over))
          .map((q) => [q, this.top(q)])
          .sort((p, q) => q[1][1] - p[1][1]);
      for (const [o, top] of fijos) {
        if (top[0] < 0 || top[0] > W || top[1] < 30 || top[1] > H) continue;
        const dice = this.rotulo(c, o, W);
        if (dice) this.pill(dice[0], ...libre(dice[0], top), dice[1], true);
      }
      this.rotulosSueltos(sel, over);
    },
    llevaRotulo(q, sel, over) {
      const siempre = q.tag || q.state === 'block' || q.state === 'fail';
      return !!siempre && q !== sel && q !== over && (!this.trip || this.trip.id !== q.id);
    },
    rotulo(c, o, W) {
      if (o.state === 'fail') return ['Ha fallado', STOP];
      if (o.state === 'block') return this.rotuloEspera(c, o);
      return this.s < (W > 700 ? 0.34 : 0.5) ? null : [o.name, '#6d5a78'];
    },
    /* de lejos, un solo rótulo cuenta todas las que te esperan */
    rotuloEspera(c, o) {
      const lejos = this.s < 0.4;
      if (this.shade(o) < 1 || (lejos && o !== c.things.find((q) => q.state === 'block'))) return null;
      const n = c.things.filter((q) => q.state === 'block').length;
      return [lejos && n > 1 ? n + ' te esperan' : 'Te espera', WAIT];
    },
    rotulosSueltos(sel, over) {
      for (const o of new Set([over, sel]))
        if (o && this.sinNombreEnElSuelo(o)) this.pill(o.name, ...this.top(o), o.state ? TONE[o.state] || OFF : '#6d5a78', o.state === 'block');
    },
    sinNombreEnElSuelo(o) {
      if (o.kind === 'train' && this.s >= 0.6) return false;
      return !(this.trip && this.trip.id === o.id && o.port);
    },
  /* plano pequeño: dónde estás y qué te espera; se toca para ir */
  chart(c, W, H) {
    const g = this.g,
      [a, b, d, e] = c.see,
      w = W < 700 ? 132 : 196,
      k = w / (d - a),
      h = ((e - b) * k) / 2,
      x0 = 14,
      y0 = W < 700 ? 14 : H - h - 14,
      P = (x, y) => [x0 + (x - y - a) * k, y0 + ((x + y - b) * k) / 2],
      fill = ([x, y, x1, y1], f) => {
        g.beginPath();
        [
          [x, y],
          [x1, y],
          [x1, y1],
          [x, y1]
        ].forEach((q, i) => (i ? g.lineTo(...P(...q)) : g.moveTo(...P(...q))));
        g.closePath();
        g.fillStyle = f;
        g.fill();
      };
    this.map = { x0, y0, w, h, k, a, b };
    g.save();
    g.beginPath();
    g.roundRect(x0, y0, w, h, 12);
    g.fillStyle = '#a9d38f';
    g.fill();
    g.strokeStyle = '#fffdfb';
    g.lineWidth = 5;
    g.stroke();
    g.clip();
    if (c.sea) fill([-140, c.shore, 140, 200], '#8fd0ec');
    fill([-140, 6, 140, 7], '#efe8e0');
    for (const v of c.civic) fill(v.at, '#a48fb5');
    for (const [q, ...r] of c.plates) fill(r, LAND[q][2]);
    if (c.calm) fill(c.calm.r, '#a7b1ab');
    if (c.works) fill(c.works, '#8b8399');
    if (c.park) fill(c.park.r, '#5fa257');
    for (const q of c.yards) fill(q.r, '#66788a');
    for (const o of c.things)
      if (o.state === 'block') (this.dot(...P(o.x + 4, o.y + 0.5), 3.6, '#fff'), this.dot(...P(o.x + 4, o.y + 0.5), 2.6, WAIT));
    const m = this.cam,
      p = (W / 32 / m.s) * k,
      q = ((H / 16 / m.s) * k) / 2;
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.strokeRect(x0 + (m.u - a) * k - p / 2, y0 + ((m.v - b) * k) / 2 - q / 2, p, q);
    g.restore();
  },
  });
})();
