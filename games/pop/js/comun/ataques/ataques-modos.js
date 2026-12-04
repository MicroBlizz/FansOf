// Fans of Pop · TIPOS de ataque de los compañeros (tarea #160, nodo n1). Dominio puro: sin reloj, azar, DOM ni SAVE.
// Cinco rutas de vuelo que miran el tablero (centro, ventisca, orbita, columna, cometa): como las de PP_ATAQUE.RUTAS van de
// a (hueco del equipo) a b (burbuja) con u de 0 a 1, pero reciben además ctx = {cx, cy, lado} (centro y lado del tablero).
// También dice qué momentos únicos (corona, cascada) disparan durante el vuelo y cuánto más densa es su estela.
// Los ejecuta js/comun/ataques/ataques-fx.js; PP_ATAQUE.ruta() las consulta en el momento de la llamada.
// Nota de continuidad: la fase de salida (a hasta el punto de paso) puede pasar de 30 px por paso de u = 0.01 si a está muy
// lejos; los tests aceptan hasta 60 px porque esa fase frena al llegar y arranca a doble de la velocidad media.
'use strict';
const PP_ATAQUE_MODOS = (() => {
  const f = o => Object.freeze(o);
  const lerp = (a, b, k) => a + (b - a) * k;
  const frena = k => 1 - (1 - k) * (1 - k);        // sale rápido y frena
  const acelera = k => k * k;                       // sale despacio y llega rápido
  const recta = (a, b, e) => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) });
  const rotDe = u => 0.12 * Math.sin(u * Math.PI * 2);   // inclinación pequeña y suave, 0 en los extremos
  // cierra la ruta: en los extremos devuelve a y b exactos (sin error de redondeo) y en medio el punto con su inclinación
  const cierra = (a, b, u, p) => {
    if (u <= 0) return { x: a.x, y: a.y, rot: 0 };
    if (u >= 1) return { x: b.x, y: b.y, rot: 0 };
    return { x: p.x, y: p.y, rot: rotDe(u) };
  };
  const tramo = (u, d, h) => (u - d) / (h - d);     // u dentro del tramo [d, h] como 0..1

  const RUTAS = f({
    // sube al centro del tablero, flota con un vaivén y de ahí va a la burbuja
    centro: (a, b, u, ctx) => {
      const c = { x: ctx.cx, y: ctx.cy };
      let p;
      if (u < 0.35) p = recta(a, c, frena(tramo(u, 0, 0.35)));
      else if (u < 0.65) p = { x: c.x, y: c.y + 10 * Math.sin(tramo(u, 0.35, 0.65) * Math.PI * 2) };
      else p = recta(c, b, acelera(tramo(u, 0.65, 1)));
      return cierra(a, b, u, p);
    },
    // al borde del lado contrario y barre en horizontal hasta b ondulando (la onda muere al llegar)
    ventisca: (a, b, u, ctx) => {
      const borde = { x: b.x >= ctx.cx ? ctx.cx - ctx.lado * 0.62 : ctx.cx + ctx.lado * 0.62, y: b.y };
      let p;
      if (u < 0.2) p = recta(a, borde, tramo(u, 0, 0.2));   // lineal: el tramo es corto y a puede estar lejos
      else {
        const k = tramo(u, 0.2, 1);
        p = { x: lerp(borde.x, b.x, acelera(k)), y: b.y + 18 * Math.sin(k * Math.PI * 4) * (1 - k) };
      }
      return cierra(a, b, u, p);
    },
    // entra en la circunferencia de radio lado*0.6, le da una vuelta entera hasta el ángulo de b y baja radialmente
    orbita: (a, b, u, ctx) => {
      const R = ctx.lado * 0.6, c = { x: ctx.cx, y: ctx.cy };
      const t0 = Math.atan2(a.y - c.y, a.x - c.x), tb = Math.atan2(b.y - c.y, b.x - c.x);
      const vuelta = 2 * Math.PI + ((((tb - t0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
      const en = ang => ({ x: c.x + R * Math.cos(ang), y: c.y + R * Math.sin(ang) });
      let p;
      if (u < 0.15) p = recta(a, en(t0), tramo(u, 0, 0.15));
      else if (u < 0.85) p = en(t0 + vuelta * tramo(u, 0.15, 0.85));
      else {
        const rb = Math.hypot(b.x - c.x, b.y - c.y), r = lerp(R, rb, tramo(u, 0.85, 1));
        p = { x: c.x + r * Math.cos(tb), y: c.y + r * Math.sin(tb) };
      }
      return cierra(a, b, u, p);
    },
    // sube encima del tablero a la altura de b, espera y cae recto acelerando
    columna: (a, b, u, ctx) => {
      const arriba = { x: b.x, y: ctx.cy - ctx.lado * 0.62 };
      let p;
      if (u < 0.4) p = recta(a, arriba, frena(tramo(u, 0, 0.4)));
      else if (u < 0.6) p = arriba;
      else p = recta(arriba, b, acelera(tramo(u, 0.6, 1)));
      return cierra(a, b, u, p);
    },
    // al punto de salida (diagonal hacia b desde el rincón más lejano) y de ahí recta a b acelerando
    cometa: (a, b, u, ctx) => {
      const sx = b.x >= ctx.cx ? -1 : 1, sy = b.y >= ctx.cy ? -1 : 1;    // rincón más lejano
      const d = ctx.lado * 1.1 / Math.SQRT2;
      const salida = { x: b.x + sx * d, y: b.y + sy * d };                // b - dir*lado*1.1, con dir = (-sx, -sy)/√2
      const p = u < 0.3 ? recta(a, salida, tramo(u, 0, 0.3)) : recta(salida, b, acelera(tramo(u, 0.3, 1)));
      return cierra(a, b, u, p);
    },
  });

  const MOMENTOS = f({
    centro: f([f({ u: 0.5, tipo: 'corona', escala: 1.4 })]),
    columna: f([f({ u: 0.5, tipo: 'cascada', escala: 1 })]),
    orbita: f([f({ u: 0.45, tipo: 'corona', escala: 0.8 })]),
    ventisca: f([]),
    cometa: f([]),
  });
  const DENSIDAD = f({ ventisca: 2.2, cometa: 1.8, orbita: 1.5, columna: 1.2, centro: 1 });

  const esModo = nombre => typeof nombre === 'string' && Object.prototype.hasOwnProperty.call(RUTAS, nombre);
  const momentos = vuelo => (esModo(vuelo) ? MOMENTOS[vuelo] : []);
  const densidad = vuelo => (esModo(vuelo) ? DENSIDAD[vuelo] : 1);

  // la cascada de la columna: n cositas del ataque que caen rectas desde (x, y) como una cortina (el azar `rnd` entra de fuera)
  function cascada(x, y, ataque, rnd, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const c = PP_ATAQUE.cosita(x + (rnd() - 0.5) * 40, y - rnd() * 40, ataque, rnd);
      c.vx = 0; c.vy = 220 + rnd() * 160; c.g = 260;
      out.push(c);
    }
    return out;
  }

  return f({ RUTAS, MOMENTOS, DENSIDAD, esModo, momentos, densidad, cascada });
})();
