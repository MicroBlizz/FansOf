// Fans of Rumble · Dónde se pueden poner unidades (solo reglas, sin estado): tu lado del río y, al derribar una torre rival, el terreno de ese lado hasta donde estaba.
'use strict';
const ZonaDespliegue = (() => {
  const MARGEN = 26;   // lo más cerca del borde del campo que sale una unidad
  // torres: las dos del rival (izquierda, derecha). Una torre que la partida no tiene (Modo Jefe: hidden) no cuenta como derribada.
  const derribada = t => !!t && !t.alive && !t.hidden;
  // Los terrenos ganados por un bando. zonas: ZONE; team: 'p' (abajo) o 'e' (arriba)
  function ganadas(zonas, team, torres, ancho) {
    const rival = zonas[team === 'p' ? 'e' : 'p'], mitad = ancho / 2;
    return torres.map((t, lado) => !derribada(t) ? null : {
      x0: lado ? mitad : 0, x1: lado ? ancho : mitad,
      y0: team === 'p' ? t.y : rival.y0, y1: team === 'p' ? rival.y1 : t.y,
    }).filter(Boolean);
  }
  const dentro = (v, a, b) => Math.max(a, Math.min(b, v));
  // El sitio válido donde sale la tropa (el propio punto si ya vale). Se respeta la columna: antes subir o bajar que cambiarse de lado.
  function ajusta(zonas, team, torres, ancho, x, y) {
    const sitios = [{ x0: 0, x1: ancho, ...zonas[team] }, ...ganadas(zonas, team, torres, ancho)];
    let mejor = null, lejos = null;
    for (const r of sitios) {
      const p = { x: dentro(x, Math.max(r.x0, MARGEN), Math.min(r.x1, ancho - MARGEN)), y: dentro(y, r.y0, r.y1) };
      const d = [Math.abs(p.x - x), Math.abs(p.y - y)];
      if (!mejor || d[0] < lejos[0] || (d[0] === lejos[0] && d[1] < lejos[1])) { mejor = p; lejos = d; }
    }
    return mejor;
  }
  // La IA rival: si ya cayó la torre de ese carril, sale por delante de donde estaba; si no, en su sitio de siempre
  function frente(team, torre, delante, detras) {
    if (!derribada(torre)) return { delante, detras };
    const hacia = team === 'p' ? 1 : -1;   // de la torre caída hacia tu lado
    return { delante: torre.y + 45 * hacia, detras: torre.y + 90 * hacia };
  }
  return { ganadas, ajusta, frente };
})();
if (typeof module !== 'undefined') module.exports = ZonaDespliegue;
