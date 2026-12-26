// Fans of Pop · LA CASITA POR MUNDOS, las reglas (tarea 987, ADR 469): cada mundo de la región 1 da gratis un mueble exclusivo al superarlo,
// su versión dorada (15 perlas o todas las estrellas del mundo) y vende un pack de habitación (40 perlas). Dominio puro: qué mundos has
// superado y lo comprado entran por parámetro; lo conecta js/comun/casita/casita-juego.js. Los ids de artículo y sus precios son los del SQL 348.
'use strict';
const PP_CASITA_MUNDOS_R = (() => {
  const PRECIOS = Object.freeze({ oro: 15, pack: 40 });
  // regalo y extra: en qué hueco van; base y giro: el dibujo que se usa (teñido) mientras no llega el suyo; pared y suelo: dos colores
  const mundo = (id, nombre, regalo, extra, base, giro, pared, suelo) => Object.freeze({ id, nombre, regalo, extra, base, giro, pared, suelo });
  const MUNDOS = Object.freeze([
    mundo('jardin', 'Jardín', 'planta', 'alfombra', 'chuche', 90, ['#cdeeb0', '#bfe79c'], ['#8fce63', '#79bd50']),
    mundo('pasteleria', 'Pastelería', 'juguete', 'cuadro', 'chuche', 25, ['#ffd9e4', '#ffc9d8'], ['#e3a064', '#d08a4c']),
    mundo('heladeria', 'Heladería', 'lampara', 'alfombra', 'chuche', 140, ['#d5f5e8', '#c2eddc'], ['#f6c98a', '#eab672']),
    mundo('playa', 'Playa', 'juguete', 'cuadro', 'playa', 0, ['#b5ecf8', '#8fe0f2'], ['#f4d58a', '#e9c46e']),
    mundo('feria', 'Feria', 'juguete', 'cuadro', 'playa', 150, ['#ffe08a', '#ffd25c'], ['#e8634f', '#d64d3a']),
    mundo('nubes', 'Reino de las nubes', 'lampara', 'cuadro', 'espacio', 320, ['#cfe9ff', '#bddfff'], ['#ffffff', '#e8f4ff']),
    mundo('bosque', 'Bosque de hadas', 'planta', 'lampara', 'playa', 40, ['#a8dca0', '#95d28c'], ['#9c6b3c', '#865a30']),
    mundo('mar', 'Fondo del mar', 'juguete', 'planta', 'espacio', 20, ['#5fc4e0', '#4fb6d4'], ['#f0d9a0', '#e2c784']),
    mundo('sakura', 'Jardín de cerezos', 'planta', 'lampara', 'chuche', 330, ['#ffe1ea', '#ffd3e0'], ['#c98a5a', '#b87848']),
    mundo('espacio', 'Espacio', 'lampara', 'juguete', 'espacio', 0, ['#2f4a86', '#28406f'], ['#8fa0b8', '#7d8da6']),
  ]);
  const porId = id => MUNDOS.find(m => m.id === id);
  const PIEZAS_PACK = m => [`cama-m${m.id}`, `${m.extra}-m${m.id}`, `pared-m${m.id}`, `suelo-m${m.id}`];
  const articulo = (tipo, id) => (Object.prototype.hasOwnProperty.call(PRECIOS, tipo) && porId(id) ? { id: `casa:${tipo}:${id}`, precio: PRECIOS[tipo] } : null);
  // lo que da un mundo: { regalo, oro, pack } según lo superado, lo perfecto y lo comprado (lo comprado vale aunque empieces de nuevo)
  function de(estado, id) {
    const regalo = estado.superados.includes(id);
    const oro = estado.comprados.includes(`casa:oro:${id}`) || (regalo && estado.perfectos.includes(id));
    return { regalo, oro, pack: estado.comprados.includes(`casa:pack:${id}`) };
  }
  function ganados(estado) {
    return MUNDOS.flatMap(m => {
      const t = de(estado, m.id);
      return [...(t.regalo ? [`${m.regalo}-m${m.id}`] : []), ...(t.oro ? [`${m.regalo}-o${m.id}`] : []), ...(t.pack ? PIEZAS_PACK(m) : [])];
    });
  }
  const esRegalo = id => MUNDOS.some(m => id === `${m.regalo}-m${m.id}`);
  return Object.freeze({ PRECIOS, MUNDOS, porId, PIEZAS_PACK, articulo, de, ganados, esRegalo });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_MUNDOS_R;
