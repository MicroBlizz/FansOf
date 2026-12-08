// Fans Of · /gestion · MONITOR · dominio · SERIES: reparte los tramos de un juego en pestañas para el mapa de cuadritos (Arkioner, 8-12-2026: «cuesta mucho navegar»).
// Una serie es la letra de los tramos numerados (n12 → n) o lo que va antes del guion (ayudante-raro → ayudante); lo demás, su propio nombre.
// Arriba van solo los que piden atención (rojo y ámbar), el rojo primero.
'use strict';
{
  const TITULOS = { n: 'Normal', d: 'Difícil', p: 'Pesadilla', ayudante: 'Ayudantes' };
  const ORDEN = ['n', 'd', 'p', 'ayudante'];
  const GRAVEDAD = { rojo: 0, ambar: 1 };
  // La serie de un tramo y la etiqueta corta de su cuadrito (el número, o lo que va tras el guion)
  MONITOR.grupo = tramo => {
    const num = /^([a-z]+)(\d+)$/.exec(tramo);
    if (num) return { serie: num[1], corto: num[2] };
    const i = String(tramo).indexOf('-');
    return i > 0 ? { serie: tramo.slice(0, i), corto: tramo.slice(i + 1) } : { serie: tramo, corto: tramo };
  };
  const rango = s => { const i = ORDEN.indexOf(s); return i < 0 ? ORDEN.length : i; };
  // [{ serie, titulo, tramos: [...], mal }] en orden fijo (Normal, Difícil, Pesadilla, Ayudantes y luego el resto por nombre); `mal` = cuántos en rojo o ámbar
  MONITOR.series = tramos => {
    const m = new Map();
    for (const t of tramos) {
      const g = MONITOR.grupo(t.tramo);
      if (!m.has(g.serie)) m.set(g.serie, []);
      m.get(g.serie).push({ ...t, corto: g.corto });
    }
    return [...m.entries()].sort((a, b) => (rango(a[0]) - rango(b[0])) || MONITOR.compararNatural(a[0], b[0]))
      .map(([serie, lista]) => ({ serie, titulo: TITULOS[serie] || serie, tramos: lista, mal: lista.filter(t => t.color in GRAVEDAD).length }));
  };
  // Los que piden atención, el rojo primero y dentro de cada color en el orden de los tramos
  MONITOR.problemas = tramos => tramos.filter(t => t.color in GRAVEDAD).sort((a, b) => (GRAVEDAD[a.color] - GRAVEDAD[b.color]) || MONITOR.compararTramos(a.tramo, b.tramo));
}
