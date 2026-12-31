// Coloca la ciudad: barrios, vías, casetas y andenes. El tamaño sale solo de lo que haya.
'use strict';
(() => {
  const { ruta } = CIUDAD;
  const HEAD = 1.75,
    CAR = 1.2,
    LOCO = 1.2,
    STEP = 3,
    WIDE = 12.4,
    GAP = 3,
    TOP = 7.6,
    NAME = 2.2,
    BELT = 3.3,
    YARD = 17,
    RANK = { fail: -1, block: 0, work: 1, rest: 2, wait: 3, sleep: 4 };
  Object.assign(CIUDAD, { HEAD, CAR, medidas: { WIDE, GAP, TOP, NAME, BELT, YARD } });

  /* cada tarea, como el tren que la representa: un vagón por fase */
  const tren = (o) => {
    const plan = o.parts ? o.parts.split('/') : [],
      port = o.yard >= 0,
      ready = port || o.state === 'wait',
      cars = plan.length ? plan : [ready ? 'd' : 'n'];
    return { ...o, kind: 'train', plan, cars, port, ready, w: (port ? 0.1 : HEAD) + cars.length * CAR + (ready ? LOCO : 0.12), d: 0.86, h: 1.1, room: WIDE - 0.5 };
  };
  const calma = (c, m, x0, y) => {
    const tall = 3 + Math.ceil(c.calm.games.length / 10) * 1.45;
    c.calm.r = [x0, y, x0 + WIDE, y + tall];
    c.calm.games.forEach(([name, done, ideas], i) =>
      m.things.push({ kind: 'mini', id: 'm:' + name, x: x0 + 0.6 + (i % 10) * 1.17, y: y + 2.7 + Math.floor(i / 10) * 1.45, w: 0.62, d: 0.46, h: 0.28 + Math.min(0.34, done * 0.05), name, done, ideas })
    );
    return y + tall + 0.8;
  };
  const barrio = (m, k, x0, y, cx, col) => {
    const list = m.trains.filter((o) => o.land === k && !o.port).sort((a, b) => RANK[a.state] - RANK[b.state] || a.since - b.since),
      y1 = y + NAME + list.length * STEP - 0.4;
    m.plates.push([k, x0, y, x0 + WIDE, y1]);
    list.forEach((o, i) => {
      const ty = y + NAME + 0.3 + i * STEP,
        mid = ty + 0.47;
      col.first = col.first || mid;
      m.things.push({ ...o, x: x0 + 0.6, y: ty, cx });
      m.ways.push(ruta([[x0 + 2.05, mid], [cx, mid], [cx, mid + 2.4]]));
      /* cada cruce tiene curva en todos los sentidos que llevan a alguna vía */
      if (mid > col.first) m.ways.push(ruta([[cx - 2.4, mid], [cx, mid], [cx, mid - 2.4]]));
    });
    return y1 + 0.8;
  };
  /* las columnas de barrios, cada una con su vía; devuelve hasta dónde bajan */
  const casetas = (c, m) => {
    let low = 0;
    c.columns.forEach((list, n) => {
      const x0 = n * (WIDE + GAP),
        cx = x0 + WIDE + 1.5,
        col = { first: 0 };
      let y = TOP;
      for (const k of list) y = k === 'calm' ? calma(c, m, x0, y) : barrio(m, k, x0, y, cx, col);
      if (col.first) m.rails.push([cx, col.first + 1.2]);
      low = Math.max(low, y - 0.8);
    });
    return low;
  };
  /* los andenes van de derecha a izquierda, en el orden de las paradas */
  const andenes = (c, ry) => {
    const n = c.yards.length,
      izq = (i) => (n - 1 - i) * (YARD + 3);
    return { n, izq, ry, spine: (i) => izq(i) + 1.4, sy: (j) => ry + 4.4 + j * 3.3 };
  };
  const viasDeAnden = (m, g, i, n) => {
    const x = g.spine(i),
      { sy, ry } = g;
    for (let j = 0; j < n; j++) m.ways.push(ruta([[x, sy(j) - 1.6], [x, sy(j) + 0.47], [g.izq(i) + YARD - 0.8, sy(j) + 0.47]]));
    for (let j = 0; j < n - 1; j++) m.ways.push(ruta([[x, sy(j) + 2.87], [x, sy(j) + 0.47], [x + 2.4, sy(j) + 0.47]]));
    if (i < g.n - 1) m.ways.push(ruta([[x - 2.6, ry], [x, ry], [x, ry + 2.6]]));
    m.ways.push(ruta([[x + 2.6, ry], [x, ry], [x, sy(n - 1) - 1.2]]));
  };
  const anden = (m, g, q, i) => {
    const list = m.trains.filter((o) => o.yard === i).sort((a, b) => a.since - b.since),
      show = list.slice(0, 16),
      n = Math.max(3, show.length + 1);
    show.forEach((o, j) => m.things.push({ ...o, x: g.spine(i) + 1.7, y: g.sy(j + 1), room: YARD - 3.6 }));
    viasDeAnden(m, g, i, n);
    return { ...q, r: [g.izq(i), g.ry + 1.5, g.izq(i) + YARD, g.sy(n - 1) + 2.4], more: list.length - show.length, count: list.length };
  };
  /* la vía principal recoge a las de los barrios y llega al último andén */
  const principal = (m, g) => {
    const last = m.rails.length ? m.rails[m.rails.length - 1][0] : 14,
      from = Math.max(last, g.spine(0) + 4),
      { ry } = g;
    for (const [cx, y0] of m.rails) m.ways.push(ruta([[cx, y0], [cx, ry], [cx - 2.6, ry]]));
    for (const [cx] of m.rails) if (cx < from - 1) m.ways.push(ruta([[cx, ry - 2.6], [cx, ry], [cx + 2.6, ry]]));
    m.ways.push(ruta([[from, ry], [g.spine(g.n - 1) + 2, ry]]));
    return from;
  };
  /* el viaje de un tren hasta un andén: entra siempre por la primera vía, que se deja libre para el que llega */
  const viaje = (g, from) => (home, i, cars) => {
    const sale = home ? [[home.cx - 5, home.y + 0.47], [home.cx, home.y + 0.47], [home.cx, g.ry]] : [[from - 3, g.ry]];
    return ruta([...sale, [g.spine(i), g.ry], [g.spine(i), g.sy(0) + 0.47], [g.spine(i) + 1.8 + cars * CAR + 1.1, g.sy(0) + 0.47]]);
  };

  CIUDAD.construye = (datos) => {
    const c = CIUDAD.aCiudad(datos),
      m = {
        things: c.civic.map((v) => {
          const [a, b, d, e] = v.at;
          return { ...v, id: v.kind, x: a, y: b, w: d - a, d: e - b, h: 2.4, tag: 1 };
        }),
        plates: [],
        rails: [],
        ways: [],
        trains: c.tasks.map(tren)
      };
    const g = andenes(c, casetas(c, m) + 1.7),
      yards = c.yards.map((q, i) => anden(m, g, q, i)),
      from = principal(m, g),
      vacio = [0, g.ry + 1.5, YARD, g.ry + 1.5],
      port = yards.length ? yards[yards.length - 1].r : vacio,
      end = Math.max(port[3], ...yards.map((q) => q.r[3]));
    const ciudad = { ...c, things: m.things, plates: m.plates, ways: m.ways, rails: m.rails, yards, port, trip: viaje(g, from) };
    ciudad.shore = CIUDAD.puerto(ciudad, end);
    ciudad.works = CIUDAD.fabrica(ciudad);
    ciudad.park = CIUDAD.parque(ciudad);
    ciudad.see = CIUDAD.vista(ciudad);
    ciudad.woods = CIUDAD.bosque(ciudad, [[g.spine(g.n - 1) - 1, g.ry - 0.5, from + 0.5, g.ry + 0.5]], g.ry);
    return ciudad;
  };
})();
