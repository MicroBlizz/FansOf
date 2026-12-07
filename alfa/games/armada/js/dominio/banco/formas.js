// Fans of Armada · dominio · FORMAS del banco de aspecto: primitivas (caja, elipsoide, cilindro, cuña y prisma de casco) con color, instancias colocadas en
// la nave (origen, orientación, escala y giro) y las preguntas de «qué color hay en este punto» y «qué caja las envuelve». Funciones puras.
// Ejes de la nave: x a proa, y a estribor (abajo en pantalla), z arriba. Unidades en vóxeles; ángulos en grados.
'use strict';
AR.formas = {
  // de local a nave y al revés: la orientación gira la pieza para que su «arriba» apunte a +y (estribor) o a -y (babor)
  _O: {
    arriba: v => v,
    estribor: v => [v[0], v[2], -v[1]],
    babor: v => [v[0], -v[2], v[1]],
  },
  _OInv: {
    arriba: v => v,
    estribor: v => [v[0], -v[2], v[1]],
    babor: v => [v[0], v[2], -v[1]],
  },
  _rotZ(v, grados) {
    const r = grados * Math.PI / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  },
  // un punto del sistema local de la instancia, ya en la nave
  aNave(inst, p) {
    const e = inst.escala === undefined ? 1 : inst.escala;
    const o = AR.formas._O[inst.orient](p.map(n => n * e));
    const r = AR.formas._rotZ(o, inst.giro || 0);
    return [r[0] + inst.origen[0], r[1] + inst.origen[1], r[2] + inst.origen[2]];
  },
  // un punto de la nave, en el sistema local de la instancia
  aLocal(inst, x, y, z) {
    const e = inst.escala === undefined ? 1 : inst.escala;
    const r = AR.formas._rotZ([x - inst.origen[0], y - inst.origen[1], z - inst.origen[2]], -(inst.giro || 0));
    return AR.formas._OInv[inst.orient](r).map(n => n / e);
  },
  _TIPOS: {
    caja: (f, d) => d.every((n, i) => Math.abs(n) <= f.m[i]),
    elipsoide: (f, d) => d.reduce((s, n, i) => s + (n / f.m[i]) ** 2, 0) <= 1,
    cilindro(f, d) {
      const e = 'xyz'.indexOf(f.eje || 'z');
      const [a, b] = [0, 1, 2].filter(i => i !== e);
      return Math.abs(d[e]) <= f.m[e] && (d[a] / f.m[a]) ** 2 + (d[b] / f.m[b]) ** 2 <= 1;
    },
    // casco: cuña con las aristas de cubierta biseladas, la quilla en V y el fondo que sube hacia proa (la cubierta queda plana)
    prisma(f, d) {
      const t = (d[0] + f.m[0]) / (2 * f.m[0]);
      const semi = f.m[1] * (1 + (AR.formas._p(f, 'punta') - 1) * t);
      const fondo = f.m[2] * (1 + (AR.formas._p(f, 'proa') - 1) * t);
      const u = Math.abs(d[1]) / semi;
      const v = d[2] >= 0 ? d[2] / f.m[2] : d[2] / fondo;
      if (Math.abs(d[0]) > f.m[0] || u > 1 || Math.abs(v) > 1) return false;
      return v >= 0 ? u + v <= 2 - AR.formas._p(f, 'bisel') : u <= 1 + (1 - AR.formas._p(f, 'quilla')) * v;
    },
    cuna(f, d) {
      const t = f.m[0] > 0 ? (d[0] + f.m[0]) / (2 * f.m[0]) : 0.5;
      const punta = f.punta === undefined ? 0.25 : f.punta;
      const semi = f.m[1] * (1 + (punta - 1) * t);
      return Math.abs(d[0]) <= f.m[0] && Math.abs(d[1]) <= semi && Math.abs(d[2]) <= f.m[2];
    },
  },
  // los parámetros del prisma, con su valor por omisión
  _POR_OMISION: { punta: 1, proa: 1, bisel: 0, quilla: 1 },
  _p: (f, clave) => (f[clave] === undefined ? AR.formas._POR_OMISION[clave] : f[clave]),
  // si el punto (en el sistema de la forma) cae dentro de la forma
  dentro(f, x, y, z) {
    return AR.formas._TIPOS[f.forma](f, [x - f.c[0], y - f.c[1], z - f.c[2]]);
  },
  // la clave de color de la última forma que contiene el punto de la nave, o null
  colorEn(instancias, x, y, z) {
    for (let i = instancias.length - 1; i >= 0; i--) {
      const inst = instancias[i];
      const l = AR.formas.aLocal(inst, x, y, z);
      for (let j = inst.formas.length - 1; j >= 0; j--) {
        if (AR.formas.dentro(inst.formas[j], l[0], l[1], l[2])) return inst.formas[j].color;
      }
    }
    return null;
  },
  _esquinas(f) {
    const r = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) r.push([f.c[0] + sx * f.m[0], f.c[1] + sy * f.m[1], f.c[2] + sz * f.m[2]]);
    return r;
  },
  // la caja {min, max} que envuelve todas las formas puestas en la nave (por exceso)
  caja(instancias) {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const inst of instancias) {
      for (const f of inst.formas) {
        for (const q of AR.formas._esquinas(f)) {
          const p = AR.formas.aNave(inst, q);
          for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
        }
      }
    }
    return min[0] === Infinity ? { min: [0, 0, 0], max: [0, 0, 0] } : { min, max };
  },
};
