// Fans of Pop · LA GRÚA IMÁN en la pantalla (adaptador; mundo 53, tarea 744): el contador de cambios (un botón redondo junto al tablero) y el
// arrastre de una burbuja hasta su vecina. La regla, en mundos/mecanicas/mecanicas.js (`cambia`); lo que pasa al cambiar, en
// partida/mecanicas-partida.js (ppMecCambia); los dibujos, en dibujo/mecanicas-r6-dibujo.js.
// Con el tablero entero a la vista, arrastrar desde una burbuja la cambia. De cerca (con zoom), arrastrar sigue moviendo el tablero: se toca antes
// el contador para «coger la grúa» (e.armada). Tocar y pellizcar no cambian. Lo llaman js/comun/zoom/zoom-tablero.js y dibujo/pintar.js.
'use strict';
const PP_GRUA = (() => {
  const RADIO = 34, PASO = 0.5;   // radio del botón y cuánta casilla hay que arrastrar para elegir vecina
  let arrastre = null;            // el cambio a medio hacer: { T, a, b } (b = -1: aún sin vecina)
  const hay = T => !!(T && T.mec && T.mec.tipo === 'grua');
  // ¿se puede usar ahora mismo? (con un martillo o una bomba elegidos, el dedo es de ellos)
  const libre = T => hay(T) && !T.hecho && !T.parado && !T.nim && !T.repite && !PP_AYUDA.modo;

  // el botón: frente a la lupa, al otro lado del tablero; apaisado, abajo a la izquierda (a la derecha mandan las ayudas)
  function sitio(T) {
    const L = ppSitios(T.n).lupa, b = PP_ZOOM.base();
    return PP_V.forma === 'apaisada' ? { x: b.x - RADIO - 14, y: b.y + b.lado - RADIO - 6, r: RADIO } : { x: 2 * b.x + b.lado - L.x, y: L.y, r: RADIO };
  }
  function toca(T, x, y) {
    if (!libre(T)) return false;
    const s = sitio(T);
    if (Math.hypot(x - s.x, y - s.y) > s.r + 8) return false;
    const e = T.mec;
    if (!e.usos) { ppFlota(tr('¡No quedan cambios!'), null, 'medio', '#e07a00'); play('ppUnpop', 0); return true; }
    e.armada = !e.armada; play('select');
    if (e.armada) ppFlota(tr('¡Arrastra una burbuja!'), null, 'medio', '#e07a00');
    return true;
  }
  // la vecina a la que apunta el dedo desde la casilla a (la dirección que más se ha movido), o -1
  function vecina(g, T, a, x, y) {
    const [cx, cy] = ppCentro(g, a), dx = x - cx, dy = y - cy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < g.celda * PASO) return -1;
    const col = a % g.n + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0), fila = Math.floor(a / g.n) + (Math.abs(dx) >= Math.abs(dy) ? 0 : Math.sign(dy));
    const b = fila * g.n + col;
    return col >= 0 && fila >= 0 && col < g.n && fila < g.n && T.mask[b] && T.up[b] ? b : -1;
  }
  function cambia(T, a, b) {
    if (!PP_P || PP_P.T !== T || !ppMecCambia(T, a, b)) { play('ppUnpop', a); return; }
    T.mec.armada = false; play('ppPista');
    PP_MEC_R6_DIBUJO.cambio(T, a, b);
  }
  // el dedo empieza a arrastrar desde (x0, y0): si coge una burbuja, el gesto es de la grúa; si no, null (y el tablero se mueve)
  function agarra(T, x0, y0, acercado) {
    if (!libre(T) || !T.mec.usos || (acercado && !T.mec.armada)) return null;
    const g = ppGeom(T.n), a = ppCeldaEn(g, x0, y0);
    if (a < 0 || !T.mask[a] || !T.up[a] || ppCeldaEn(PP_ZOOM.base(), x0, y0) < 0) return null;
    arrastre = { T, a, b: -1 };
    return Object.freeze({
      mueve: (x, y) => { if (arrastre) arrastre.b = vecina(ppGeom(T.n), T, a, x, y); },
      suelta: () => { const h = arrastre; arrastre = null; if (h && h.b >= 0) cambia(T, h.a, h.b); },
      cancela: () => { arrastre = null; },
    });
  }
  function pinta(c, T) {
    if (!hay(T) || T.nim || T.hecho || T.repite || !PP_ZOOM.activo(T.n)) return;   // solo en la sala
    PP_MEC_R6_DIBUJO.boton(c, sitio(T), T.mec);
  }
  const enCurso = T => (arrastre && arrastre.T === T ? arrastre : null);
  return Object.freeze({ toca, agarra, pinta, enCurso, sitio });
})();
