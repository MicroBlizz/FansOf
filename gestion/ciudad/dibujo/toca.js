// Tocar el dibujo: arrastrar, acercar con la rueda o los dedos, y saber qué hay debajo del dedo.
'use strict';
(() => {
  const punto = (el, e) => {
    const b = el.getBoundingClientRect(),
      k = el.clientWidth / b.width;
    return [(e.clientX - b.left) * k, (e.clientY - b.top) * k];
  };
  Object.assign(CIUDAD.Pagina.prototype, {
    mandable() {
      return !!this.goal && !this.state.watch;
    },
    bind(el) {
      const on = new Map();
      el.style.touchAction = 'none';
      el.addEventListener('wheel', (e) => this.rueda(el, e), { passive: false });
      el.addEventListener('pointerdown', (e) => this.pulsa(el, on, e));
      el.addEventListener('pointermove', (e) => this.mueve(el, on, e));
      for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => this.suelta(el, on, e));
      el.addEventListener('pointerleave', () => {
        this.over = '';
      });
    },
    rueda(el, e) {
      if (!this.mandable()) return;
      e.preventDefault();
      this.scale(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0022), ...punto(el, e));
    },
    pulsa(el, on, e) {
      if (!this.mandable()) return;
      on.set(e.pointerId, punto(el, e));
      if (on.size === 1) this.went = 0;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (x) {
        console.warn('La ciudad no ha podido sujetar el puntero:', x.message);
      }
    },
    suelta(el, on, e) {
      on.delete(e.pointerId);
      if (!on.size) {
        this.held = false;
        el.style.cursor = 'grab';
      }
    },
    mueve(el, on, e) {
      if (!this.mandable() || !this.c) return;
      const p = punto(el, e),
        was = on.get(e.pointerId);
      if (!was) return this.senala(el, p);
      this.went += Math.hypot(p[0] - was[0], p[1] - was[1]);
      if (this.went < 6) return;
      this.held = true;
      this.over = '';
      on.set(e.pointerId, p);
      this.arrastra(el, on, e.pointerId, p, was);
    },
    senala(el, p) {
      const o = this.find(...p);
      this.over = o ? o.id : '';
      el.style.cursor = o ? 'pointer' : 'grab';
    },
    /* un dedo arrastra; con dos, además se acerca */
    arrastra(el, on, id, p, was) {
      const q = [...on].filter(([k]) => k !== id).map(([, v]) => v)[0],
        dx = p[0] - was[0],
        dy = p[1] - was[1];
      if (!q) {
        el.style.cursor = 'grabbing';
        return this.pan(dx, dy);
      }
      this.pan(dx / 2, dy / 2);
      this.scale(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(20, Math.hypot(was[0] - q[0], was[1] - q[1])), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    },
    find(mx, my) {
      const logo = this.c.things.find((o) => {
        const l = o.kind === 'train' && (this.logos || {})[o.id];
        return l && Math.hypot(mx - l[0], my - l[1]) < l[2];
      });
      return logo || this.debajo(mx, my);
    },
    /* lo que tiene sitio propio en el suelo manda sobre los edificios cercanos */
    debajo(mx, my) {
      const v = (my - this.oy) / this.s / 16,
        u = (mx - this.ox) / this.s / 32,
        gx = (u + v) / 2 + 0.4,
        gy = (v - u) / 2 + 0.4,
        dentro = (o) => o.room && gx > o.x - 0.1 && gx < o.x + o.room - 0.5 && gy > o.y - 0.25 && gy < o.y + 2.1,
        suelo = this.c.things.filter(dentro).pop();
      if (suelo) return suelo;
      let best = null,
        close = 1;
      for (const o of this.c.things.filter((q) => !q.room)) {
        const q = this.cerca(o, mx, my);
        if (q < close) {
          close = q;
          best = o;
        }
      }
      return best;
    },
    cerca(o, mx, my) {
      const [x, y] = this.P(o.x + o.w / 2, o.y + (o.tag && o.y < 7 ? 2.4 : o.d / 2), 0),
        up = (o.h + 0.2) * 34 * this.s,
        half = (o.w + o.d) * 16 * this.s,
        dx = Math.abs(mx - x) / half;
      let dy = 0;
      if (my > y) dy = (my - y) / (half * 0.62);
      else if (my < y - up) dy = (y - up - my) / (half * 0.5);
      return Math.hypot(dx, dy) - (o.x + o.y) * 0.002;
    },
    hit(e) {
      if (this.went >= 6 || !this.c || !this.goal) return;
      if (this.state.watch) return this.watch(false);
      const [mx, my] = punto(this.el, e);
      if (this.tocaPlano(mx, my)) return;
      const o = this.find(mx, my);
      if (!o) return this.setState({ sel: '', card: false });
      this.setState({ sel: o.id, card: false });
      const [x, y] = this.top(o),
        w = this.el.clientWidth;
      if (this.state.page >= 1120 && x > w - 420 && y < 330) this.pan(w - 440 - x, 0);
    },
    tocaPlano(mx, my) {
      const q = this.map;
      if (!q || !(mx > q.x0 && mx < q.x0 + q.w && my > q.y0 && my < q.y0 + q.h)) return false;
      if (this.trip) this.trip.follow = false;
      this.goal = { s: Math.max(0.7, this.goal.s), u: q.a + (mx - q.x0) / q.k, v: q.b + ((my - q.y0) * 2) / q.k };
      return true;
    },
    pick() {
      return this.c ? this.c.things.find((o) => o.id === this.state.sel) : undefined;
    },
    /* dónde va el rótulo de cada cosa */
    top(o) {
      if (o.kind === 'train') return this.copaTren(o);
      if (o.kind === 'belt') return this.P(o.x + 2.6, o.y + 0.5, 1.7);
      if (o.kind === 'ship') return this.copaBarco(o);
      const z = { hall: 4.4, library: 3.3, store: 2.9, factory: 2.4, crane: 2.7, signal: 4.8, light: 2.9, pond: 0.6, mini: o.h + 0.5 }[o.kind];
      let fondo = o.tag ? 2.4 : o.d / 2;
      if (o.kind === 'crane') fondo = 0.4;
      const [a, b] = this.P(o.x + o.w / 2, o.y + fondo, z);
      return [a, b - 4 * this.s];
    },
    copaTren(o) {
      const [a, b] = o.port ? this.P(o.x + 8.2, o.y + 0.5, 0.3) : this.P(o.x + 0.65, o.y + 0.43, 1.34);
      return [a, b - (o.state === 'block' ? 26 : 5) * this.s];
    },
    copaBarco(o) {
      const v = this.voyage(this.t || 0);
      return v.full || v.fade < 1 ? [-99, -99] : this.P(o.x + 1.1, o.y + 1.1, 2.9);
    }
  });
})();
