// Fans of Squish · dominio · ESPERA: que los animales que esperan en el suelo no se monten unos encima de otros. Si los sitios del puzle ya
// valen, se dejan como están; si no, se ordenan en filas y, cuando no caben a su tamaño, esperan un poco encogidos (`talla`, de 0,34 a 1).
'use strict';
(() => {
  const TALLAS = [1, 0.92, 0.85, 0.78, 0.72, 0.66, 0.6, 0.55, 0.5, 0.46, 0.42, 0.38, 0.34];
  const caja = p => [p.x - p.w / 2, p.y - p.h / 2, p.x + p.w / 2, p.y + p.h / 2];
  const pisa = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.1;
  const fuera = ([x0, y0, x1, y1], z) => x0 < z.x0 - 0.2 || x1 > z.x1 + 0.2 || y0 < z.y0 - 0.2 || y1 > z.y1 + 0.2;
  const yaValen = (piezas, zona, vetos) => piezas.every((p, i) => {
    const suya = caja(p);
    return !fuera(suya, zona) && !vetos.some(v => pisa(suya, v)) && !piezas.slice(i + 1).some(q => pisa(suya, caja(q)));
  });
  // de dónde a dónde llega una fila: un veto (el rincón del topo) la acorta por su lado
  function tramo(zona, vetos, y, alto) {
    let { x0, x1 } = zona;
    for (const [a, b, c, d] of vetos) {
      if (Math.min(y + alto, d) - Math.max(y, b) <= 0) continue;
      if (a + c > x0 + x1) x1 = Math.min(x1, a); else x0 = Math.max(x0, c);
    }
    return [x0, x1];
  }
  // filas de arriba abajo, los más altos primero; null si no caben a esa talla. El 0,28 de alto es el sitio de las orejas
  function filas(piezas, zona, vetos, t) {
    const hechas = [];
    let y = zona.y0;
    for (const p of [...piezas].sort((a, b) => b.h - a.h || b.w - a.w)) {
      const ancho = p.w * t + 0.08, alto = (p.h + 0.28) * t;
      let fila = hechas.find(f => f.lleno + ancho <= f.x1 - f.x0 && alto <= f.alto);
      if (!fila) {
        const [x0, x1] = tramo(zona, vetos, y, alto);
        if (y + alto > zona.y1 || ancho > x1 - x0) return null;
        fila = { y, alto, x0, x1, lleno: 0, suyas: [] };
        hechas.push(fila); y += alto;
      }
      fila.suyas.push(p); fila.lleno += ancho;
    }
    return hechas;
  }
  // cada fila, centrada, y `aire` de separación entre ellas
  function reparte(hechas, t, aire) {
    const donde = {};
    hechas.forEach((f, i) => {
      const hueco = Math.min(0.35, (f.x1 - f.x0 - f.lleno) / (f.suyas.length + 1));
      let x = (f.x0 + f.x1 - f.lleno - hueco * (f.suyas.length - 1)) / 2;
      for (const p of f.suyas) {
        const ancho = p.w * t + 0.08;
        donde[p.k] = [x + ancho / 2, f.y + aire * (i + 1) + f.alto - p.h * t / 2];
        x += ancho + hueco;
      }
    });
    return donde;
  }
  // el alto que sobra se reparte entre las filas, salvo que así alguno acabe encima de un veto
  function colocadas(piezas, hechas, zona, vetos, t) {
    const usado = hechas.reduce((s, f) => s + f.alto, 0), abiertas = reparte(hechas, t, (zona.y1 - zona.y0 - usado) / (hechas.length + 1));
    const libres = piezas.every(p => { const [x, y] = abiertas[p.k]; return !vetos.some(v => pisa(caja({ w: p.w * t, h: p.h * t, x, y }), v)); });
    return libres ? abiertas : reparte(hechas, t, 0);
  }
  // `piezas`: [{ k, w, h, x, y }] con su sitio de siempre; `zona`: { x0, x1, y0, y1 }; `vetos`: cajas [x0, y0, x1, y1] que no se pisan
  SQ.acomoda = (piezas, zona, vetos = []) => {
    const deSiempre = { talla: 1, donde: Object.fromEntries(piezas.map(p => [p.k, [p.x, p.y]])) };
    if (yaValen(piezas, zona, vetos)) return deSiempre;
    for (const talla of TALLAS) {
      const hechas = filas(piezas, zona, vetos, talla);
      if (hechas) return { talla, donde: colocadas(piezas, hechas, zona, vetos, talla) };
    }
    return deSiempre;
  };
})();
