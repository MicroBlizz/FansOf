// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el presupuesto de efectos (tarea 454 del tablero; propuesta B de
// docs/pop/RENDIMIENTO-MOVIL.md). Dominio puro: sin reloj, azar, SAVE ni dibujo. Con muchos compañeros atacando a la vez (el
// equipo explosivo), las cositas, los puntos de la estela y los golpes vivos se amontonan y el móvil da tirones. Aquí está el tope
// de cada cosa: hasta `blando` todo sale entero; pasado, cada ataque nuevo pinta menos (como poco la parte `suelo` de lo que
// pedía, redondeada hacia arriba: una estela nunca se corta del todo antes del duro), y `duro` no se pasa nunca. Lo usa
// js/comun/ataques/ataques-fx.js; `k` encoge los topes (el ahorro de batería los parte por la mitad).
'use strict';
const PP_ATAQUE_PRESUPUESTO = (() => {
  const f = Object.freeze;
  // los topes, en piezas vivas a la vez: las cositas (estela, polvo y ráfagas), los puntos de luz de la estela y los golpes (aros,
  // fondos y dibujos propios). Con todo entero, un ataque suelto se queda muy por debajo: solo se nota con varios a la vez
  const TOPE = f({
    cositas: f({ blando: 200, duro: 280, suelo: 0.3 }),
    puntos: f({ blando: 110, duro: 150, suelo: 0.5 }),
    golpes: f({ blando: 14, duro: 20, suelo: 0.5 }),
  });
  // cuántas de las `pedidas` caben con `vivas` ya en pantalla
  function cuantas(pedidas, vivas, tope, k = 1) {
    const blando = Math.round(tope.blando * k), duro = Math.round(tope.duro * k);
    if (vivas + pedidas <= blando) return pedidas;
    const minimo = Math.max(blando - vivas, Math.ceil(pedidas * tope.suelo));
    return Math.max(0, Math.min(duro - vivas, minimo));
  }
  // `n` de la lista repartidas a lo largo de ella, en su orden (la corona de la ráfaga sigue redonda)
  function reparte(lista, n) {
    if (n >= lista.length) return lista;
    const out = [];
    for (let i = 0; i < n; i++) out.push(lista[Math.floor(i * lista.length / n)]);
    return out;
  }
  const recorta = (lista, vivas, tope, k = 1) => reparte(lista, cuantas(lista.length, vivas, tope, k));
  // lo que más dice de cada golpe va primero: su dibujo propio, luego el fondo de su estilo (resplandor o manchón de aguada), luego
  // la primera onda y luego las demás
  const esFondo = g => g.fondo || g.tipo === 'resplandor';
  const rango = (g, i, primeraOnda) => (esFondo(g) ? 1 : g.tipo !== 'aro' ? 0 : i === primeraOnda ? 2 : 3);
  // los golpes de un ataque que caben con `vivos` golpes en pantalla, los más suyos primero y en el orden en que venían
  function golpes(lista, vivos, tope = TOPE.golpes, k = 1) {
    const n = cuantas(lista.length, vivos, tope, k);
    if (n >= lista.length) return lista;
    const primeraOnda = lista.findIndex(g => g.tipo === 'aro');
    const orden = lista.map((g, i) => ({ i, r: rango(g, i, primeraOnda) })).sort((a, b) => a.r - b.r || a.i - b.i);
    const quedan = new Set(orden.slice(0, n).map(o => o.i));
    return lista.filter((_, i) => quedan.has(i));
  }
  return f({ TOPE, cuantas, reparte, recorta, golpes });
})();
