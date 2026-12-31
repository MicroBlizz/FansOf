// Coloca lo que rodea a los barrios: puerto, fábrica, parque, lo que ocupa la ciudad y el bosque.
'use strict';
(() => {
  const { LAND, medidas } = CIUDAD,
    { WIDE, GAP, TOP, NAME, BELT } = medidas;

  CIUDAD.puerto = (c, end) => {
    if (!c.sea) return null;
    const port = c.port,
      shore = end + 1.3,
      at = {
        crane: [port[0] + 6.4, end + 0.12, 1.6, 0.9, 2.4, 'Grúa del puerto'],
        ship: [port[0] + 2, shore + 0.9, 11, 2.3, 1.6, c.sea.barco || 'El barco'],
        light: [port[2] - 1.2, end + 0.15, 0.8, 0.8, 2.6, 'Faro']
      };
    if (c.signal) at.signal = [port[0] + 13.7, end + 0.25, 1.1, 0.6, 4.6, 'Semáforo del puerto'];
    for (const k in at) {
      const [x, y, w, d, h, name] = at[k];
      c.things.push({ kind: k, id: k, x, y, w, d, h, name, text: c.sea.nota || '' });
    }
    return shore;
  };
  CIUDAD.fabrica = (c) => {
    if (!c.belts) return null;
    const x0 = c.columns.length * (WIDE + GAP) + 1;
    c.belts.forEach(({ nombre: name, estado: state, hechas: done, nota: note }, i) =>
      c.things.push({ kind: 'belt', id: 'b:' + name, x: x0 + 0.6, y: TOP + NAME + 1 + i * BELT, w: 11.8, d: 1, h: 1, room: 12.4, name, belt: state, done, text: note || '', n: i })
    );
    return [x0, TOP, x0 + 13, TOP + NAME + 0.8 + c.belts.length * BELT];
  };
  /* un árbol por tarea terminada; los de las últimas llegadas, en flor con el color de su barrio */
  const arboles = (c, total, x0, nuevos) => {
    const row = total > 120 ? 19 : 9,
      step = total > 120 ? 0.8 : 1.3;
    return Array.from({ length: total }, (_, i) => {
      const e = Math.abs(Math.sin(i * 91.7) * 4375.85) % 1,
        f = (e * 53) % 1,
        late = nuevos[nuevos.length - 1 - i];
      return [
        x0 + 1 + ((i % row) + e * 0.6) * step,
        TOP + 6 + (Math.floor(i / row) + f * 0.6) * step,
        (total > 120 ? 0.44 : 0.62) + e * 0.14,
        late ? LAND[c.land(late.barrio)][1] : null
      ];
    });
  };
  /* el parque, a la izquierda de la ciudad */
  CIUDAD.parque = (c) => {
    if (!c.park) return null;
    const total = c.park.total,
      row = total > 120 ? 19 : 9,
      step = total > 120 ? 0.8 : 1.3,
      w = row * step + 1.6,
      tall = Math.max(9, Math.ceil(total / row) * step + 6.4),
      x0 = -w - 3.4,
      ultimo = (c.yards[c.yards.length - 1] || {}).id,
      nuevos = c.news.filter((q) => q.parada === 'hecha' || q.parada === ultimo),
      park = { r: [x0, TOP, x0 + w, TOP + tall], trees: arboles(c, total, x0, nuevos), late: Math.min(total, nuevos.length) };
    c.things.push({ kind: 'pond', id: 'park', x: x0 + 1.4, y: TOP + 2.5, w: 4.4, d: 2.2, h: 0.2, name: 'El parque', text: c.park.texto || '', total, late: park.late });
    return park;
  };
  const rectangulos = (c) => {
    const r = c.civic
      .map((v) => v.at)
      .concat(c.plates.map((v) => v.slice(1)), c.calm ? [c.calm.r] : [], c.yards.map((q) => q.r), c.park ? [c.park.r] : [], c.works ? [c.works] : []);
    /* una ciudad vacía sigue ocupando un sitio */
    return r.length ? r : [[0, TOP, WIDE, TOP + 4]];
  };
  /* lo que ocupa la ciudad en pantalla */
  CIUDAD.vista = (c) => {
    const rects = rectangulos(c);
    return [
      Math.min(...rects.map((r) => r[0] - r[3])) - 1,
      Math.min(...rects.map((r) => r[0] + r[1])) - 5,
      Math.max(...rects.map((r) => r[2] - r[1])) + 1,
      Math.max(...rects.map((r) => r[2] + r[3])) + (c.sea ? 5 : 1)
    ];
  };
  /* árboles solo donde no hay nada */
  CIUDAD.bosque = (c, vias, ry) => {
    const keep = rectangulos(c).concat(
        c.rails.map(([x]) => [x - 0.4, TOP, x + 0.4, ry]),
        vias
      ),
      orilla = (c.shore || 999) - 1.6,
      ocupado = (x, y) => y > orilla || (y > 5 && y < 8) || keep.some(([a, b, d, e]) => x > a - 1.1 && x < d + 1.5 && y > b - 1.1 && y < e + 1.5),
      woods = [];
    for (let i = -34; i < 62; i++)
      for (let j = -30; j < 62; j++) {
        const r = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1,
          q = (r * 97) % 1,
          x = i * 2.1 + r * 1.5,
          y = j * 2.1 + q * 1.5;
        if (r <= 0.36 && !ocupado(x, y)) woods.push([x, y, 0.8 + q * 0.4]);
      }
    return woods;
  };
})();
