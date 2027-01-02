// Fans of Pop · LOS TRAJES de los compañeros, reglas (dominio puro; tarea 965, ADR 462): qué gorro da cada mundo, cuáles se han
// ganado y cómo se ponen y se quitan. Sin reloj, azar ni guardado. El estado es { puesto: { compañero: gorro } }.
// Los gorros NO se compran ni se guardan como «ganados»: salen de los mundos superados (también los de antes de esta tarea).
'use strict';
const PP_TRAJE_R = (() => {
  // mundo: número del mundo que lo da (0 = Jardín)
  const GORROS = Object.freeze([
    ['flor', 'Margarita', 0], ['chef', 'Gorro de chef', 1], ['helado', 'Bola de helado', 2], ['paja', 'Sombrero de playa', 3],
    ['fiesta', 'Gorro de feria', 4], ['aureola', 'Aureola', 5], ['corona', 'Corona de flores', 6], ['marinero', 'Gorro de marinero', 7],
    ['lazo', 'Lazo de cerezo', 8], ['antenas', 'Antenas de estrellas', 9],
    // la región 6 (mundos 51 a 60, tarea 744; solo en pruebas)
    ['revisor', 'Gorra de revisor', 50], ['visera', 'Visera de oficina', 51], ['obra', 'Casco de obra', 52],
    ['yelmo', 'Yelmo con penacho', 53], ['casco', 'Casco de carreras', 54], ['auriculares', 'Auriculares de oficina', 55],
    ['aviador', 'Gorro de aviador', 56], ['manzana', 'Gorro manzana', 57], ['torre', 'Sombrero torre', 58], ['realeza', 'Corona real', 59],
  ].map(([id, nombre, mundo]) => Object.freeze({ id, nombre, mundo })));
  const existe = g => GORROS.some(x => x.id === g);
  const ganados = superado => GORROS.filter(g => superado(g.mundo)).map(g => g.id);
  // lo guardado, limpio: sin gorros que ya no existen
  function lee(crudo) {
    const puesto = {};
    for (const [comp, g] of Object.entries((crudo && crudo.puesto) || {})) if (existe(g)) puesto[comp] = g;
    return { puesto };
  }
  // el gorro que se ve: el puesto, si sigue ganado (tras «empezar de nuevo» vuelve al superar su mundo)
  const de = (estado, comp, lista) => (lista.includes(estado.puesto[comp]) ? estado.puesto[comp] : null);
  // `gorro` null = quitarlo
  function pon(estado, comp, gorro, { tiene, lista }) {
    if (!tiene) return { ok: false, error: 'no_tiene' };
    if (gorro !== null && !lista.includes(gorro)) return { ok: false, error: 'no_ganado' };
    const puesto = { ...estado.puesto };
    if (gorro === null) delete puesto[comp]; else puesto[comp] = gorro;
    return { ok: true, estado: { puesto } };
  }
  return Object.freeze({ GORROS, ganados, lee, de, pon });
})();
