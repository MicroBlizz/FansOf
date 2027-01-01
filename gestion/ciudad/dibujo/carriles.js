// Los carriles de la fábrica: entra lo que espera, la máquina trabaja y a la derecha se apila lo hecho hoy.
'use strict';
(() => {
  const { RUN } = CIUDAD;
  const COLORES = ['#5f93d6', '#8fbf6b', '#e2685a', '#4fb3a5', '#e2873a', '#a98bd6', '#d8606f', '#7da24f', '#5aa7c9', '#b98a5e', '#8b8fc7'];
  const letrero = (belt, done) => {
    if (belt === 'pausa') return ['en pausa', '#8a5a00'];
    return [done ? done + ' hoy' : 'nada hoy', '#7a7284'];
  };
  Object.assign(CIUDAD.Pagina.prototype, {
    belt(o, t) {
      const { x, y, belt, done } = o,
        on = belt === 'marcha',
        c = COLORES[o.n % COLORES.length],
        move = on && !this.calm.matches ? (t * 0.55) % 0.5 : 0;
      if (on) this.animal({ kind: 'cat', x: x + 0.7, y: y - 0.25, state: 'work' }, t, 0.55);
      this.cinta(y, x + 0.1, x + 1.9, move);
      if (on) this.bulto(x + 0.3 + this.avance(t, 0) * 1.3, y + 0.3, 0.37);
      this.cinta(y, x + 2.9, x + 8.3, move);
      this.maquina(o, c, t);
      if (on) this.bulto(x + 3.6 + this.avance(t, 0.4) * 4.2, y + 0.3, 0.37);
      this.apilado(x, y, Math.min(done, 36));
      this.under(o.name, x + 0.1, y, 7.6, '#4a4456');
      const [texto, color] = letrero(belt, done);
      this.under(texto, x + 11.5, y, 3, color, true);
    },
    avance(t, desfase) {
      return this.calm.matches ? 0.5 : (t / 5 + desfase) % 1;
    },
    cinta(y, a, b, move) {
      this.box(a, y + 0.16, 0, b - a, 0.72, 0.36, '#6b6478');
      for (let q = a + 0.06 + move; q < b - 0.08; q += 0.5)
        this.poly(
          [
            [q, y + 0.2, 0.37],
            [q + 0.1, y + 0.2, 0.37],
            [q + 0.1, y + 0.84, 0.37],
            [q, y + 0.84, 0.37]
          ],
          '#8b8399'
        );
    },
    bulto(a, b, z) {
      const k = 0.42;
      this.box(a, b, z, k, k, k, '#e6b980');
      this.front(a + k * 0.4, b + k + 0.01, z, k * 0.2, k, '#fff3dd');
    },
    maquina(o, c, t) {
      const { x, y, belt } = o,
        on = belt === 'marcha',
        s = this.s;
      this.box(x + 1.8, y - 0.08, 0, 1.7, 1.2, 1.2, belt === 'libre' ? '#cfc8d2' : c);
      this.front(x + 2.05, y + 1.13, 0.5, 0.8, 0.45, on ? '#ffe489' : '#8790b0');
      this.side(x + 3.51, y + 0.2, 0.37, 0.64, 0.55, '#4a4456');
      this.box(x + 2, y + 0.1, 1.2, 0.5, 0.5, 0.3, c);
      const [m, n] = this.P(x + 3, y + 0.5, 1.4);
      if (on) this.dot(m, n, (9 + (this.calm.matches ? 0 : 3 * Math.sin(t * 4))) * s, 'rgba(88,209,131,.35)');
      this.dot(m, n, 4.4 * s, RUN[belt]);
    },
    apilado(x, y, n) {
      this.flat(x + 8.6, y - 0.15, x + 11.5, y + 1.15, '#d9c7ae');
      for (let i = 0; i < n; i++) {
        const z = Math.floor(i / 12),
          r = Math.floor(i / 6) % 2,
          q = i % 6;
        this.bulto(x + 8.7 + q * 0.46, y + 0.02 + r * 0.52, z * 0.42);
      }
    }
  });
})();
