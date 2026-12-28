// Fans Of Tapas · adaptador · ESQUIVA DE VERDAD: mira qué parte del cuerpo pisaría la hoja y dobla el cuerpo alrededor de la punta. Dos
// formas: «sube» lo arquea por encima y «aparta» ladea lo que queda por debajo (cuando baila de pie). Si no cabe, baja el cuchillo.
'use strict';
FT.creaEsquiva = ({ defs }, cuchillo) => {
  const MAXIMO = 1.9, AIRE = 0.2, hoja = cuchillo.hoja, tajo = cuchillo.tajo;
  const d = { a: 0, modo: 'sube', lado: 1, x: 0, medio: 0, punta: -99, s: 1 };   // s: por dónde entra la hoja (1 abajo, -1 arriba)
  const cadaPunto = f => { for (const [g] of defs) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) f(a, i); } };

  function desvia(o) {
    if (d.a < 0.002) return o;
    if (d.modo === 'sube') { const u = Math.max(0, Math.abs(o.x - d.x) - d.medio) / (1 + 0.85 * d.a); o.y += d.s * d.a * Math.exp(-u * u); }
    else { const u = Math.max(0, d.s * (o.y - d.punta) - AIRE) / 1.7; o.x += d.lado * d.a * Math.exp(-u * u); }
    return o;
  }
  // cuánto habría que subir, o ladear a cada lado, para que nada quede dentro de la hoja
  // (las alturas van multiplicadas por s: así la hoja que entra por arriba se mide igual)
  function mideChoque(x0, x1, punta) {
    const s = tajo.desde, c = { sube: 0, der: 0, izq: 0 };
    cadaPunto((a, i) => {
      const x = a[i], y = s * a[i + 1];
      if (y >= punta) return;
      if (x > x0 && x < x1) c.sube = Math.max(c.sube, punta - y);
      c.der = Math.max(c.der, x1 - x); c.izq = Math.max(c.izq, x - x0);
    });
    return c;
  }
  // se elige una vez por tajo, para que no cambie de idea a mitad
  function eligeModo(c) {
    if (tajo.modo) return;
    tajo.modo = c.sube <= Math.min(c.der, c.izq) + 0.4 ? 'sube' : 'aparta';
    tajo.lado = c.der < c.izq ? 1 : -1;
    if (d.a > 0.05 && d.modo !== tajo.modo) d.a = 0;
  }
  // devuelve false si no cabe ni apartándose: entonces baja el cuchillo y el pez se queda quieto
  function dobla(c) {
    eligeModo(c);
    let q = tajo.modo === 'sube' ? c.sube : tajo.lado > 0 ? c.der : c.izq;
    if (q > MAXIMO && tajo.modo !== 'sube') { tajo.y -= tajo.desde * c.sube; return false; }
    if (q > MAXIMO) { tajo.y -= tajo.desde * (q - MAXIMO); q = MAXIMO; }
    d.modo = tajo.modo; d.lado = tajo.lado; d.a = Math.max(d.a, q);
    return true;
  }
  return {
    desvia,
    calcula(dt) {
      d.a *= Math.exp(-dt * 7);
      if (cuchillo.edad() >= 0.38) return;
      const c = cuchillo.donde(), s = tajo.desde, x0 = c.x + hoja.x0 - AIRE, x1 = c.x + hoja.x1 + AIRE, punta = c.y + s * hoja.top;
      const choque = mideChoque(x0, x1, s * punta + AIRE);
      if (!choque.sube && (d.a < 0.002 || s !== d.s)) return;   // sin choque, la doblez que se apaga no cambia de lado
      if (choque.sube && !dobla(choque)) return;
      Object.assign(d, { x: (x0 + x1) / 2, medio: (x1 - x0) / 2, punta, s });
    },
    // último seguro: si con todo doblado aún queda algo dentro de la hoja, la hoja baja
    asegura() {
      if (cuchillo.edad() >= 0.38) return;
      const c = cuchillo.donde(), s = tajo.desde, punta = s * c.y + hoja.top;
      let hondo = 0;
      cadaPunto((a, i) => { if (a[i] > c.x + hoja.x0 - 0.05 && a[i] < c.x + hoja.x1 + 0.05) hondo = Math.max(hondo, punta + 0.05 - s * a[i + 1]); });
      tajo.y -= s * hondo;
    },
  };
};
