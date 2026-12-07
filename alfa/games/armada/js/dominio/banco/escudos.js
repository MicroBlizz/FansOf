// Fans of Armada · dominio · ESCUDOS: la «barrera» de una nave es un elipsoide (pompa de una pieza o sectores) alrededor de su centro.
// Aquí solo la geometría: pasar un punto al espacio local de la nave y hallar por dónde entra un segmento. El tipo no cambia el corte, solo
// lo usan los adaptadores para dibujar. barrera = { c:[x,y,z], rumbo (grados), semi:[rx,ry,rz] (ejes de nave), tipo:'pompa'|'sectores', carga?: { sector: 0..1 } }.
'use strict';
AR.escudos = {
  // p en el espacio de la esfera unidad: p - c girado por -rumbo alrededor de z y dividido por los semiejes
  aLocal(barrera, p) {
    const r = barrera.rumbo * Math.PI / 180;
    const dx = p[0] - barrera.c[0];
    const dy = p[1] - barrera.c[1];
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    return [(dx * cos + dy * sin) / barrera.semi[0], (-dx * sin + dy * cos) / barrera.semi[1], (p[2] - barrera.c[2]) / barrera.semi[2]];
  },
  // el t del primer punto en que el segmento (en local) entra en la esfera unidad, o null
  _entrada(la, lb) {
    const d = [lb[0] - la[0], lb[1] - la[1], lb[2] - la[2]];
    const a = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const c = la[0] * la[0] + la[1] * la[1] + la[2] * la[2] - 1;
    if (a === 0 || c <= 0) return null;
    const b = 2 * (la[0] * d[0] + la[1] * d[1] + la[2] * d[2]);
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  },
  // el primer punto en que a→b entra en la barrera: { t, punto, local, sector, fuera } o null. `fuera` es la dirección (mundo) del centro al punto
  corta(barrera, a, b) {
    const la = AR.escudos.aLocal(barrera, a);
    const lb = AR.escudos.aLocal(barrera, b);
    const t = AR.escudos._entrada(la, lb);
    if (t === null) return null;
    const punto = a.map((n, i) => n + (b[i] - n) * t);
    const local = la.map((n, i) => n + (lb[i] - n) * t);
    const dx = punto[0] - barrera.c[0];
    const dy = punto[1] - barrera.c[1];
    const dz = punto[2] - barrera.c[2];
    const l = Math.hypot(dx, dy, dz);
    const fuera = [dx / l, dy / l, dz / l];
    const sector = AR.geo.sector(barrera.rumbo, Math.atan2(dy, dx) * 180 / Math.PI);
    if (barrera.carga && !(barrera.carga[sector] > 0)) return null;   // ese sector está caído: no para
    return { t, punto, local, sector, fuera };
  },
};
