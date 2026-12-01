// Fans Of Nova · NV.Presupuesto: cuánta memoria cuesta precocinar una pila de lonchas (96 ángulos por inclinación) y qué se queda dentro de un tope (modo 3D, ADR 255).
// Dominio puro: cuentas con tamaños, sin DOM. Las medidas de un sprite repiten las de LONCHAS.cocina (core/js/sistema/lonchas.js): MARGEN y la altura de la imagen; el test del adaptador las compara con las reales.
// El tope se llena por prioridad: lo que no cabe no se cocina y, al dibujar, se usa el tamaño cocinado más cercano (cercano) o, si está lejos, un plano.
'use strict';
NV.Presupuesto = (() => {
  const MARGEN = 4;       // = MARGEN de LONCHAS
  const PASOS = 96;       // = LONCHAS.PASOS: ángulos que se precocinan por pila
  const BYTES_PX = 4;     // RGBA

  // Lo que mide el sprite de una pila de an × la con `hojas` lonchas, a inclinación K y `alto` píxeles por loncha: { an, la } (iguales para cualquiera de sus ángulos)
  function medidaSprite(an, la, hojas, K, alto = 1) {
    const diag = Math.ceil(Math.hypot(an, la)) + MARGEN, mitad = Math.ceil(diag * K / 2) + 1;
    return { an: diag + MARGEN, la: mitad * 2 + hojas * alto + MARGEN };
  }
  // Bytes de los 96 ángulos de una pila a una inclinación
  function bytesPila(an, la, hojas, K, alto = 1) {
    const m = medidaSprite(an, la, hojas, K, alto);
    return PASOS * m.an * m.la * BYTES_PX;
  }
  // Bytes de una pila para varias inclinaciones (las dos vistas 3D)
  const bytesPilaKs = (an, la, hojas, Ks) => Ks.reduce((s, K) => s + bytesPila(an, la, hojas, K), 0);

  // Lonchas de un enemigo cuadrado de n píxeles con su parámetro (z + max, como fracción del tamaño): la altura de su cara más alta + 1
  const hojasEnemigo = (n, p) => Math.round(n * (p.z + p.max)) + 1;

  // Los tamaños en píxeles (escalones de `paso` por octava: 2^(k/paso), redondeados) que cubren de `lo` a `hi`: de uno en uno, sin saltarse ninguno ni pasarse. Sin repetidos.
  function niveles(lo, hi, paso) {
    const a = Math.min(lo, hi), b = Math.max(lo, hi), k0 = Math.ceil(Math.log2(Math.max(1, a)) * paso - 1e-9), k1 = Math.ceil(Math.log2(Math.max(1, b)) * paso - 1e-9), out = [];
    for (let k = k0; k <= k1; k++) {
      const n = Math.max(1, Math.round(Math.pow(2, k / paso)));
      if (!out.includes(n)) out.push(n);
    }
    return out;
  }
  // Entre los tamaños `lista`, el más cercano a `px` en escala logarítmica: { n, razon } con razon = px / n; null si la lista está vacía
  function cercano(lista, px) {
    let mejor = null, d = Infinity;
    for (const n of lista) {
      const e = Math.abs(Math.log(Math.max(1e-6, px) / n));
      if (e < d) { d = e; mejor = n; }
    }
    return mejor === null ? null : { n: mejor, razon: px / mejor };
  }
  // ¿Vale el tamaño cocinado `n` para algo de `px`? Solo si no se aparta más de `tol` (1,25 = un cuarto) por arriba ni por abajo
  const vale = (razon, tol) => razon <= tol && razon >= 1 / tol;

  // Llena el tope por prioridad: items = [{ clave, bytes, prio }] (prio mayor = antes, y a igual prio el primero de la lista). Un item que no cabe se salta y los siguientes, más pequeños, aún pueden entrar.
  // Da { dentro (en orden de prioridad), fuera, bytes }.
  function recorta(items, tope) {
    const orden = items.map((it, i) => ({ it, i })).sort((a, b) => b.it.prio - a.it.prio || a.i - b.i), dentro = [], fuera = [];
    let bytes = 0;
    for (const { it } of orden) {
      if (bytes + it.bytes <= tope) { dentro.push(it); bytes += it.bytes; } else fuera.push(it);
    }
    return { dentro, fuera, bytes };
  }
  const MB = 1024 * 1024;

  return { MARGEN, PASOS, MB, medidaSprite, bytesPila, bytesPilaKs, hojasEnemigo, niveles, cercano, vale, recorta };
})();
