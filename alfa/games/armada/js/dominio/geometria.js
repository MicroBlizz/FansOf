// Fans of Armada · dominio · GEOMETRÍA: ángulos, rumbos, arcos de tiro y sectores. Todo en grados, con 0 hacia la derecha y positivo en el
// sentido de las agujas del reloj (el eje Y del mapa crece hacia abajo): estribor queda en positivo y babor en negativo. Funciones puras.
'use strict';
AR.geo = {
  SECTORES: ['proa', 'estribor', 'popa', 'babor'],
  // deja un ángulo entre -180 (sin incluir) y 180
  norm(a) {
    const r = ((a % 360) + 360) % 360;
    return r > 180 ? r - 360 : r;
  },
  dist: (a, b) => Math.hypot(b.x - a.x, b.y - a.y),
  // el rumbo para ir de un punto a otro
  rumbo: (desde, hasta) => Math.atan2(hasta.y - desde.y, hasta.x - desde.x) * 180 / Math.PI,
  // cuánto hay que girar (con signo) para pasar de un ángulo a otro por el camino corto
  dif(de, a) { return AR.geo.norm(a - de); },
  // gira hacia el objetivo sin pasarse del máximo
  giraHacia(actual, objetivo, maximo) {
    const d = AR.geo.dif(actual, objetivo);
    if (Math.abs(d) <= maximo) return AR.geo.norm(objetivo);
    return AR.geo.norm(actual + Math.sign(d) * maximo);
  },
  // un punto a cierta distancia en un rumbo
  avanza: (p, rumbo, d) => ({ x: p.x + Math.cos(rumbo * Math.PI / 180) * d, y: p.y + Math.sin(rumbo * Math.PI / 180) * d }),
  // si una torre montada mirando a `montaje` (respecto a la proa) con medio arco `arco` alcanza a ver ese rumbo
  enArco(orientacion, montaje, arco, rumboAlBlanco) {
    return Math.abs(AR.geo.dif(orientacion + montaje, rumboAlBlanco)) <= arco;
  },
  // por qué sector de la nave entra un impacto que llega desde ese rumbo (visto desde la nave que lo recibe)
  sector(orientacion, rumboAlAtacante) {
    const rel = AR.geo.dif(orientacion, rumboAlAtacante);
    if (Math.abs(rel) <= 45) return 'proa';
    if (Math.abs(rel) >= 135) return 'popa';
    return rel > 0 ? 'estribor' : 'babor';
  },
  // el imán de los lados: un ángulo relativo a menos de `tolerancia` grados de la proa, un costado o la popa (0, 90, 180, -90) se queda
  // justo en ese lado; si no, tal cual
  iman(relativo, tolerancia) {
    const lado = AR.geo.norm(Math.round(relativo / 90) * 90);
    return Math.abs(AR.geo.dif(relativo, lado)) < tolerancia ? lado : AR.geo.norm(relativo);
  },
  // si el segmento de a a b pasa por alguno de los círculos ({ x, y, r }; los asteroides): corta la línea de tiro. Un círculo que tiene
  // dentro a uno de los dos extremos no tapa (una nave metida en un asteroide ve y se la ve)
  tapa(a, b, circulos) {
    return AR.geo.roca(a, b, circulos) !== null;
  },
  // la primera fracción (de 0 a 1) del segmento de a a b en que entra en uno de los círculos que no tienen dentro a ninguno de los dos
  // extremos, o null si no entra en ninguno
  roca(a, b, circulos) {
    const fuera = circulos.filter(c => AR.geo.dist(a, c) > c.r && AR.geo.dist(b, c) > c.r);
    const s = fuera.map(c => AR.geo.entrada(a, b, c, c.r)).filter(x => x !== null);
    return s.length ? Math.min(...s) : null;
  },
  // en qué fracción (de 0 a 1) del tramo de `a` a `b` entra en el círculo de centro `c` y radio `r`: 0 si ya está dentro al empezar,
  // null si el tramo no llega a tocarlo
  entrada(a, b, c, r) {
    const d = { x: b.x - a.x, y: b.y - a.y };
    const f = { x: a.x - c.x, y: a.y - c.y };
    const k = f.x * f.x + f.y * f.y - r * r;
    if (k <= 0) return 0;
    const q = d.x * d.x + d.y * d.y;
    const m = f.x * d.x + f.y * d.y;
    const disc = m * m - q * k;
    if (q === 0 || disc < 0) return null;
    const s = (-m - Math.sqrt(disc)) / q;
    return s >= 0 && s <= 1 ? s : null;
  },
  // mete un punto dentro de un rectángulo con margen
  dentro(p, mapa) {
    const m = mapa.margen || 0;
    return { x: Math.min(mapa.ancho - m, Math.max(m, p.x)), y: Math.min(mapa.alto - m, Math.max(m, p.y)) };
  },
};
