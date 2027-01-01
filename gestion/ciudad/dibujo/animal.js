// Los vecinos: los animales que pasean, las caras de las casetas y la ficha de quien lleva cada tarea.
'use strict';
(() => {
  const { INK, TONE, dark } = CIUDAD;
  const PELO = { owl: '#a78468', rabbit: '#efe3da', cat: '#f0a24f', bear: '#a9734c' },
    ROPA = { owl: '#4d86c6', rabbit: '#8f6cc4', cat: '#e07f2f', bear: '#2f9c94' };

  Object.assign(CIUDAD.Pagina.prototype, {
    animal(p, t, k = 1) {
      const s = this.s * 1.26 * k,
        [x, y0] = this.P(p.x, p.y),
        y = y0 - this.salto(p, t, s),
        c = PELO[p.kind];
      this.cuerpo(p, t, s, [x, y, y0], c);
      const hy = y - 38 * s;
      this.orejasDetras(p.kind, s, x, hy, c);
      this.egg(x, hy, 18 * s, 16 * s, c);
      this.hocico(p.kind, s, x, hy, c);
      this.cara(p, t, s, x, hy);
    },
    salto(p, t, s) {
      if (p.walking) return Math.abs(Math.sin(t * 9)) * 5 * s;
      return p.state === 'work' ? Math.sin(t * 5 + p.x) * 1.2 * s : 0;
    },
    cuerpo(p, t, s, [x, y, y0], c) {
      const g = this.g,
        d = dark(c, 0.82),
        step = p.walking ? Math.sin(t * 9) * 3 * s : 0,
        arm = p.state === 'work' && !p.walking ? Math.sin(t * 11) * 2.4 * s : 0;
      this.egg(x, y0, 17 * s, 8.5 * s, 'rgba(71,41,42,.16)');
      if (p.state && !p.walking) this.aro(x, y0, s, TONE[p.state]);
      this.egg(x - 6 * s, y0 - 2 * s - Math.max(0, step), 5 * s, 3.4 * s, d);
      this.egg(x + 6 * s, y0 - 2 * s + Math.min(0, step), 5 * s, 3.4 * s, d);
      g.beginPath();
      g.roundRect(x - 12 * s, y - 25 * s, 24 * s, 23 * s, [11 * s, 11 * s, 9 * s, 9 * s]);
      g.fillStyle = ROPA[p.kind];
      g.fill();
      this.egg(x, y - 9 * s, 6.5 * s, 7 * s, 'rgba(255,255,255,.35)');
      this.dot(x - 12 * s, y - 13 * s + arm, 4 * s, c);
      this.dot(x + 12 * s, y - 13 * s - arm, 4 * s, c);
    },
    aro(x, y, s, tone) {
      const g = this.g;
      g.beginPath();
      g.ellipse(x, y, 20 * s, 10 * s, 0, 0, 7);
      g.strokeStyle = tone;
      g.lineWidth = 3.4 * s;
      g.stroke();
    },
    orejasDetras(kind, s, x, hy, c) {
      if (kind === 'rabbit') return this.orejasConejo(s, x, hy, c);
      if (kind === 'bear') {
        this.dot(x - 12 * s, hy - 11 * s, 6 * s, c);
        this.dot(x + 12 * s, hy - 11 * s, 6 * s, c);
        return;
      }
      this.pico(x, hy, -10, s, c);
      this.pico(x, hy, 10, s, c);
    },
    orejasConejo(s, x, hy, c) {
      const g = this.g,
        oreja = (dx, w, h, rot, col) => {
          g.save();
          g.translate(x + dx * s, hy);
          g.rotate(rot);
          this.egg(0, 0, w * s, h * s, col);
          g.restore();
        };
      g.save();
      g.translate(0, -20 * s);
      oreja(-7, 4.6, 13, -0.15, c);
      oreja(7, 4.6, 13, 0.15, c);
      oreja(-7, 2.2, 9, -0.15, '#f3b1b8');
      oreja(7, 2.2, 9, 0.15, '#f3b1b8');
      g.restore();
    },
    pico(x, hy, dx, s, c) {
      const g = this.g;
      g.beginPath();
      g.moveTo(x + (dx - 6) * s, hy - 9 * s);
      g.lineTo(x + dx * 1.15 * s, hy - 23 * s);
      g.lineTo(x + (dx + 6) * s, hy - 9 * s);
      g.closePath();
      g.fillStyle = c;
      g.fill();
    },
    hocico(kind, s, x, hy, c) {
      if (kind === 'bear' || kind === 'cat') this.egg(x, hy + 6 * s, 7 * s, 5 * s, dark(c, 1.22));
      if (kind === 'owl') {
        this.dot(x - 7 * s, hy, 7.4 * s, '#fbead2');
        this.dot(x + 7 * s, hy, 7.4 * s, '#fbead2');
      }
    },
    cara(p, t, s, x, hy) {
      const rumbo = p.flip ? -2 : 2,
        look = p.walking ? rumbo * s : 0;
      this.ojos(p.nap || (t * 0.4 + p.x) % 1 > 0.96, s, x, hy, look);
      this.egg(x - 12 * s, hy + 5 * s, 3 * s, 2 * s, 'rgba(240,120,130,.55)');
      this.egg(x + 12 * s, hy + 5 * s, 3 * s, 2 * s, 'rgba(240,120,130,.55)');
      this.egg(x + look, hy + 4.4 * s, 2.3 * s, 1.7 * s, p.kind === 'owl' ? '#e08a2b' : INK);
    },
    ojos(cerrados, s, x, hy, look) {
      const g = this.g;
      g.strokeStyle = g.fillStyle = INK;
      g.lineWidth = 2 * s;
      for (const e of [-7, 7]) {
        if (cerrados) {
          g.beginPath();
          g.arc(x + e * s, hy, 3 * s, 0.2, 2.9);
          g.stroke();
        } else {
          this.dot(x + e * s + look, hy, 2.9 * s, INK);
          this.dot(x + e * s + look + s, hy - s, 0.9 * s, '#fff');
        }
      }
    },
  /* cara pequeña: el perro en la planta baja y el gato con casco en la obra */
  face(a, b, c, ear, hat) {
    const s = this.s,
      g = this.g;
    if (hat) {
      for (const q of [-1, 1]) {
        g.beginPath();
        g.moveTo(a + q * 6 * s, b - 1 * s);
        g.lineTo(a + q * 5.6 * s, b - 8 * s);
        g.lineTo(a + q * 1 * s, b - 4 * s);
        g.closePath();
        g.fillStyle = ear;
        g.fill();
      }
    } else {
      this.egg(a - 5.6 * s, b - s, 2 * s, 4 * s, ear);
      this.egg(a + 5.6 * s, b + 3 * s, 2 * s, 4 * s, ear);
    }
    this.egg(a, b, 6 * s, 5.4 * s, c);
    this.dot(a - 2 * s, b - 0.4 * s, 0.9 * s, INK);
    this.dot(a + 2 * s, b - 0.4 * s, 0.9 * s, INK);
    if (hat) {
      g.beginPath();
      g.arc(a, b - 2.6 * s, 4.6 * s, 3.14, 0);
      g.closePath();
      g.fillStyle = '#ffcf3f';
      g.fill();
      g.fillRect(a - 6 * s, b - 3 * s, 12 * s, 1.5 * s);
    }
  },
    /* la ficha de quien lleva la tarea, con el aro del color de su estado */
    badge(who, x, y, r, tone) {
      const g = this.g,
        [fondo, letra] = CIUDAD.ficha(this.c.people, who);
      this.dot(x, y, r + 2.6, tone);
      this.dot(x, y, r, fondo);
      g.fillStyle = letra;
      g.font = `900 ${r * 1.45}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(who.slice(0, 1), x, y + r * 0.08);
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
    }
  });
})();
