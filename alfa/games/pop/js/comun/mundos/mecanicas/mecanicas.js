// Fans of Pop · LAS MECÁNICAS DE MUNDO de la región 5 (tarea 1012): la BOLA DE NIEVE (mundo 41), el CARRUSEL (44) y la TETERA (45). Aquí solo las reglas:
// qué estado llevan y qué hace cada toque sobre `falta` (los golpes que le quedan a cada casilla) y `esp`. Lógica pura: sin azar, reloj, guardado ni pantalla.
// El nivel lleva `mec` = { tipo, c } (la casilla de la bola, la tetera o el centro del carrusel); la partida, el estado de `nueva(mec)`.
// Una jugada es una casilla (>= 0) o, con la tetera llena, un chorro a la fila y (-1 - y), que no gasta toque.
'use strict';
const PP_MEC = (() => {
  const POR_MUNDO = { 0: 'bola', 3: 'carrusel', 4: 'tetera' };   // número del mundo dentro de su región (0 a 9)
  const BOLA_GRANDE = 8, TE_MAX = 12, TE_CHORRO = 6, TE_ALCANCE = 2, RADIO = 2;
  const deMundo = mr => POR_MUNDO[mr] || null;
  // las casillas de la forma a RADIO del centro c (16 como mucho), en el sentido de las agujas del reloj
  function anillo(n, mask, c) {
    const x0 = c % n, y0 = (c - x0) / n, p = [];
    for (let i = -RADIO; i < RADIO; i++) p.push([i, -RADIO]);
    for (let i = -RADIO; i < RADIO; i++) p.push([RADIO, i]);
    for (let i = -RADIO; i < RADIO; i++) p.push([-i, RADIO]);
    for (let i = -RADIO; i < RADIO; i++) p.push([-RADIO, -i]);
    return p.map(([dx, dy]) => [x0 + dx, y0 + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x]).map(([x, y]) => y * n + x);
  }
  // la casilla más cercana al centro que sirve: la bola y la tetera, una de la forma; el carrusel, la de anillo más completo (su centro puede ser un hueco)
  function sitio(tipo, n, mask) {
    const m = (n - 1) / 2, lejos = i => (i % n - m) ** 2 + (Math.floor(i / n) - m) ** 2;
    const nota = i => (tipo === 'carrusel' ? lejos(i) - 100 * anillo(n, mask, i).length : lejos(i));
    const v = [...Array(n * n).keys()].filter(i => tipo === 'carrusel' || mask[i]);
    return v.length ? v.reduce((a, b) => (nota(b) < nota(a) ? b : a)) : -1;
  }
  // pone la mecánica en un tablero recién armado: la bola y la tetera ocupan su casilla (ahí no hay burbuja). Deja `t.mec`
  function pon(tipo, t) {
    const c = sitio(tipo, t.n, t.mk);
    if (c < 0) throw new Error('PP_MEC.pon: el tablero no tiene sitio para ' + tipo);
    if (tipo !== 'carrusel') { t.need[c] = 0; t.esp[c] = 0; }
    t.mec = { tipo, c };
  }
  const nueva = (n, mask, mec) => ({ tipo: mec.tipo, c: mec.c, comido: 0, te: 0, armada: false, aro: mec.tipo === 'carrusel' ? anillo(n, mask, mec.c) : null });
  const copia = e => ({ ...e });
  const objeto = e => (e.tipo === 'carrusel' ? -1 : e.c);
  const grande = e => e.comido >= BOLA_GRANDE;
  // hacia dónde rueda la bola si se toca i: solo las 4 casillas pegadas a ella
  function direccion(n, mask, e, i) {
    if (e.tipo !== 'bola' || i < 0 || !mask[i]) return null;
    const dx = i % n - e.c % n, dy = Math.floor(i / n) - Math.floor(e.c / n);
    return Math.abs(dx) + Math.abs(dy) === 1 ? [dx, dy] : null;
  }
  // por dónde pasa al rodar (hasta el borde de la forma) y dónde se queda; grande, barre 3 carriles
  function camino(n, mask, e, [dx, dy]) {
    const v = [], dentro = (x, y) => x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x];
    let x = e.c % n, y = Math.floor(e.c / n), fin = e.c;
    while (dentro(x + dx, y + dy)) {
      x += dx; y += dy; fin = y * n + x;
      for (const k of grande(e) ? [-1, 0, 1] : [0]) { const a = x + k * Math.abs(dy), b = y + k * Math.abs(dx); if (dentro(a, b)) v.push(b * n + a); }
    }
    return { celdas: v, fin };
  }
  const fila = (n, mask, y) => [...Array(n).keys()].map(x => y * n + x).filter(i => mask[i]);
  const cerca = (n, a, b) => Math.abs(a % n - b % n) <= TE_ALCANCE && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= TE_ALCANCE;
  // lo que queda reventado del todo en esas casillas (aplastadas por la bola o por el chorro de té)
  function barre(falta, celdas) { const pops = []; for (const j of celdas) if (falta[j] > 0) { falta[j] = 0; pops.push(j); } return pops; }
  // una vuelta del carrusel: cada casilla del anillo pasa a la siguiente con lo que lleve (en `listas`: falta, esp…)
  function gira(aro, listas) {
    for (const l of listas) { const antes = aro.map(i => l[i]); aro.forEach((i, k) => { l[aro[(k + 1) % aro.length]] = antes[k]; }); }
  }
  // UNA JUGADA. Cambia `falta`, `esp` y el estado `e` en el sitio. `apaga`: el toque de un compañero o una ayuda, que ni empuja la bola ni mueve el carrusel.
  // Devuelve { pops, grietas, subes, gasta, camino, desde, chorro, gira } o null si la jugada no vale (tocar la bola o la tetera, o un chorro sin té)
  function juega(n, mask, esp, falta, e, i, apaga = false) {
    const r = { pops: [], grietas: [], subes: [], gasta: true, camino: null, desde: e.c, chorro: null, gira: false };
    if (i < 0) {
      if (e.tipo !== 'tetera' || e.te < TE_CHORRO) return null;
      r.chorro = -1 - i; r.pops = barre(falta, fila(n, mask, r.chorro)); r.gasta = false; e.te -= TE_CHORRO; e.armada = false;
      return r;
    }
    if (i === objeto(e)) return null;
    const dir = apaga ? null : direccion(n, mask, e, i);
    if (dir) {
      const { celdas, fin } = camino(n, mask, e, dir);
      r.camino = celdas; r.pops = barre(falta, celdas); e.comido += r.pops.length; e.c = fin;
      return r;
    }
    const hecho = PP_COHETES.aplica(n, mask, esp, falta, ppEfecto(n, mask, esp, i), apaga);
    r.pops = hecho.pops; r.grietas = hecho.grietas; r.subes = hecho.subes;
    if (e.tipo === 'tetera') e.te = Math.min(TE_MAX, e.te + r.pops.filter(j => cerca(n, j, e.c)).length);
    if (e.tipo === 'carrusel' && !apaga) { gira(e.aro, esp ? [falta, esp] : [falta]); r.gira = true; }
    return r;
  }
  return { deMundo, pon, sitio, anillo, nueva, copia, objeto, grande, direccion, camino, fila, gira, juega, BOLA_GRANDE, TE_MAX, TE_CHORRO };
})();
