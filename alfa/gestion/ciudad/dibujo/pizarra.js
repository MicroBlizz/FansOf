// La pizarra de una tarea en grande: columnas por fase, flechas de lo que necesita cada caja y su estado.
'use strict';
(() => {
  const { HUE, HUES, layers, hora } = CIUDAD;
  const y = (l) => l.join(', ').replace(/, ([^,]*)$/, ' y $1');

  const esperando = (left) => {
    if (!left.length) return 'Se puede empezar';
    return left.length > 3 ? 'Espera a ' + left.length + ' cajas' : 'Espera a ' + y(left);
  };
  const DICE = { d: 'Hecha', n: 'En marcha', r: 'En revisión', w: 'Te espera a ti', e: 'Ha fallado', b: 'Bloqueada' };
  /* la pizarra de una tarea, con lo que dicen sus datos */
  CIUDAD.pizarraDe = (o) => {
    if (!o || !o.graph || !o.graph.length) return null;
    const list = o.graph.map(([id, name, needs, state]) => ({ id, name, needs, state }));
    for (const z of list) {
      const left = z.needs.filter((id) => (list.find((q) => q.id === id) || {}).state !== 'd');
      z.says = z.state === 'p' ? esperando(left) : DICE[z.state];
    }
    return { list, cols: layers(list) };
  };
  /* cuántas líneas ocupa un texto en una caja de ancho w */
  const lineas = (s, px, w) => {
    let k = 1,
      x = 0;
    for (const u of s.split(' ')) {
      const d = u.length * px;
      if (x && x + d > w - 26) {
        k++;
        x = 0;
      }
      x += d + px * 0.6;
    }
    return k;
  };
  /* sin fases y con muchas cajas, se reparten en columnas; si no, una columna por fase */
  const columnas = (b, W) => {
    const flat = b.cols.length === 1 && b.list.length > 4,
      per = Math.max(1, Math.min(4, Math.floor((W + 20) / 190))),
      cols = flat ? Array.from({ length: per }, (_, i) => b.list.filter((__, j) => j % per === i)) : b.cols;
    return { flat, cols };
  };
  const separa = (flat, small, n) => {
    if (flat) return 20;
    return small || n > 5 ? 34 : 44;
  };
  const medidas = (b, page) => {
    const small = page <= 700,
      W = Math.min(page - (small ? 16 : 40), 1280) - (small ? 28 : 48) - 10,
      { flat, cols } = columnas(b, W),
      n = cols.length,
      gap = separa(flat, small, n),
      tope = b.list.length === 1 ? 420 : 236,
      w = Math.round(Math.max(150, Math.min(tope, (W - gap * (n - 1)) / Math.max(1, n)))),
      h = 44 + Math.max(1, ...b.list.map((q) => 18 * lineas(q.name, 7.9, w) + 18 * lineas(q.says, 7.1, w))),
      sin = flat || b.list.length < 2;
    return { small, flat, cols, n, gap, w, h, v: 18, sin, top: sin ? 4 : 30 };
  };
  const columnaDe = (cols, id) => cols.findIndex((l) => l.some((q) => q.id === id));
  /* dónde va cada caja, y cuáles se saltan alguna fase (su flecha baja por un carril aparte) */
  const coloca = (b, m) => {
    const rows = Math.max(1, ...m.cols.map((l) => l.length)),
      salta = (q) => q.needs.some((id) => columnaDe(m.cols, q.id) - columnaDe(m.cols, id) > 1),
      far = m.flat ? [] : b.list.filter(salta),
      low = m.top + rows * (m.h + m.v) - m.v + 6,
      at = {};
    m.cols.forEach((l, i) =>
      l.forEach((q, j) => {
        at[q.id] = [i * (m.w + m.gap) + 3, m.top + (m.flat ? j : (rows - l.length) / 2 + j) * (m.h + m.v) + 2];
      })
    );
    return { at, far, low, H: low + far.length * 12 };
  };
  const barra = (x, top, dx, dy, c, z) => ({ look: `position: absolute; left: ${x}px; top: ${top}px; width: ${dx}px; height: ${dy}px; background: ${c}; border-radius: 2px; z-index: ${z}` });
  /* una flecha de la caja id a la caja q, resaltada si toca a la elegida */
  const flecha = (q, id, m, p, pick) => {
    const on = pick && (pick.id === q.id || pick.id === id),
      c = on ? '#47292a' : '#cdbab0',
      z = on ? 1 : 0,
      [a, e] = p.at[id],
      [x1, y] = p.at[q.id],
      x0 = a + m.w,
      y0 = e + m.h / 2,
      y1 = y + m.h / 2,
      k = 3,
      largo = x1 - x0 > m.gap + 4,
      mid = x1 - Math.round(m.gap / 2) + (largo ? 5 : 0),
      out = [];
    if (largo) {
      const sale = x0 + 7,
        carril = p.low + p.far.indexOf(q) * 12 + 4;
      out.push(barra(x0, y0 - 1, sale - x0 + k, k, c, z), barra(sale, y0 - 1, k, carril - y0 + 1 + k, c, z), barra(sale, carril, mid - sale + k, k, c, z), barra(mid, y1 - 1, k, carril - y1 + 1 + k, c, z));
    } else out.push(barra(x0, y0 - 1, Math.max(0, mid - x0) + k, k, c, z), barra(mid, Math.min(y0, y1) - 1, k, Math.abs(y1 - y0) + k, c, z));
    out.push(barra(mid, y1 - 1, x1 - mid - 7, k, c, z), {
      look: `position: absolute; left: ${x1 - 9}px; top: ${y1 - 6}px; width: 0; height: 0; border-left: 9px solid ${c}; border-top: 6px solid transparent; border-bottom: 6px solid transparent; z-index: ${z}`
    });
    return out;
  };
  const flechas = (b, m, p, pick) => b.list.flatMap((q) => q.needs.filter((id) => p.at[id]).flatMap((id) => flecha(q, id, m, p, pick)));
  const necesita = (b, m, pick) => {
    if (pick.needs.length) return 'Necesita ' + y(pick.needs) + '. ';
    return !m.flat && b.list.length > 1 ? 'No necesita ninguna otra. ' : '';
  };
  const textoElegido = (b, m, pick) => {
    if (!pick) return '';
    const next = b.list.filter((q) => q.needs.includes(pick.id)).map((q) => q.id),
      detras = next.length ? (next.length > 1 ? 'Van detrás ' : 'Va detrás ') + y(next) + '.' : '';
    return pick.says + '. ' + necesita(b, m, pick) + detras;
  };
  const nombreElegido = (b, pick) => {
    if (!pick) return 'Toca una caja para ver qué necesita y qué va detrás.';
    return (b.list.length > 1 ? pick.id + ' · ' : '') + pick.name;
  };
  const cuenta = (list) =>
    ['d', 'n', 'r', 'w', 'e', 'b', 'p']
      .map((s) => [s, list.filter((q) => q.state === s).length])
      .filter(([, k]) => k)
      .map(([s, k]) => ({ name: k + ' ' + HUES[s][k > 1 ? 1 : 0], dot: `flex: none; width: 16px; height: 16px; border-radius: 5px; box-sizing: border-box; border: 2px solid #47292a; background: ${HUE[s]}` }));
  const cabezas = (m) =>
    m.sin ? [] : m.cols.map((_, i) => ({ name: 'Fase ' + (i + 1), look: `position: absolute; top: 0; left: ${i * (m.w + m.gap) + 3}px; width: ${m.w}px; font-size: 14px; font-weight: 800; color: #7a5748` }));
  const marco = (b, m) => {
    const borde = m.small ? 4 : 6;
    return {
      bigBack: `position: fixed; inset: 0; z-index: 5; box-sizing: border-box; padding: ${m.small ? 8 : 20}px; background: rgba(71,41,42,.45); display: flex; align-items: ${m.small ? 'flex-start' : 'center'}; justify-content: center`,
      bigBox: `box-sizing: border-box; width: ${b.list.length > 1 ? '100%' : 'min(100%, 620px)'}; max-width: 1280px; max-height: 100%; overflow: auto; background: #fffdfb; border: ${borde}px solid #c08a5a; border-radius: 20px; padding: ${m.small ? '12px 10px' : '16px 18px'}; display: flex; flex-direction: column; gap: 12px; color: #47292a`
    };
  };
  const caja = (q, m, p, node) =>
    `position: absolute; z-index: 2; left: ${p.at[q.id][0]}px; top: ${p.at[q.id][1]}px; width: ${m.w}px; height: ${m.h}px; box-sizing: border-box; padding: 0; overflow: hidden; display: flex; flex-direction: column; align-items: stretch; text-align: left; font: inherit; font-size: 14px; color: #47292a; background: #fff; border: 2px ${q.state === 'p' ? 'dashed' : 'solid'} #47292a; border-radius: 12px; cursor: pointer; ${q.id === node ? 'box-shadow: 0 0 0 4px #f0b9a4' : ''}`;

  Object.assign(CIUDAD.Pagina.prototype, {
    /* abre la pizarra en grande y se fija en lo que está pasando */
    openBoard() {
      const b = CIUDAD.pizarraDe(this.pick()),
        q = b && ['e', 'w', 'n', 'r'].map((s) => b.list.find((z) => z.state === s)).find(Boolean);
      this.setState({ big: true, node: q ? q.id : '' });
    },
    wall(c, o) {
      const b = this.state.big && CIUDAD.pizarraDe(o);
      if (!b) return { isBig: false };
      return {
        ...this.pizarraCajas(b, medidas(b, this.state.page)),
        isBig: true,
        closeBig: () => this.setState({ big: false }),
        fadeOut: (e) => {
          if (e.target === e.currentTarget) this.setState({ big: false });
        },
        bigKind: `Pizarra de ${c.name} · al día a ${hora(c.read)}`,
        bigTitle: o.name,
        hasBigNote: b.list.length === 1,
        bigNote: 'Es una sola tarea, así que no hay grafo.',
        bigCount: cuenta(b.list)
      };
    },
    pizarraCajas(b, m) {
      const { node } = this.state,
        p = coloca(b, m),
        pick = b.list.find((q) => q.id === node);
      return {
        ...marco(b, m),
        hasNodes: true,
        bigScroll: 'overflow-x: auto; flex: none; padding-bottom: 4px',
        bigArea: `position: relative; width: ${m.n * (m.w + m.gap) - m.gap + 8}px; height: ${p.H}px; margin: 0 auto`,
        bigHeads: cabezas(m),
        bigLines: flechas(b, m, p, pick),
        bigNodes: b.list.map((q) => ({
          id: q.id,
          name: q.name,
          says: q.says,
          pick: () => this.setState({ node: q.id === this.state.node ? '' : q.id }),
          head: `display: block; padding: 2px 10px; background: ${HUE[q.state]}; border-bottom: 2px solid #47292a`,
          look: caja(q, m, p, node)
        })),
        hasPicked: b.list.length > 0,
        pickedName: nombreElegido(b, pick),
        pickedText: textoElegido(b, m, pick)
      };
    }
  });
})();
