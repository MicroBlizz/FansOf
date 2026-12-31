// El trazado de una vía: de una lista de esquinas a puntos seguidos, con sus curvas y la dirección en cada uno.
'use strict';
(() => {
  /* el trozo de curva que sustituye a una esquina */
  const curva = (a, b, c, r) => {
    const u = [a, c].map((q) => {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]),
        k = Math.min(r, l / 2) / l;
      return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k];
    });
    return Array.from({ length: 9 }, (_, i) => {
      const f = i / 8;
      return [0, 1].map((n) => (1 - f) ** 2 * u[0][n] + 2 * f * (1 - f) * b[n] + f * f * u[1][n]);
    });
  };
  /* puntos cada 0,17 con su dirección */
  CIUDAD.ruta = (list, r = 1.2) => {
    const raw = [list[0]];
    for (let i = 1; i < list.length - 1; i++) raw.push(...curva(list[i - 1], list[i], list[i + 1], r));
    raw.push(list[list.length - 1]);
    const out = [];
    let left = 0;
    for (let i = 1; i < raw.length; i++) {
      const [a, b] = [raw[i - 1], raw[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!l) continue;
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (; left <= l; left += 0.17) out.push([a[0] + d[0] * left, a[1] + d[1] * left, ...d]);
      left -= l;
    }
    return out;
  };
})();
