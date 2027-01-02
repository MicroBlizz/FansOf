// Fans of Pop · LA CASITA POR MUNDOS, las reglas (tarea 987, ADR 469): cada mundo de las regiones 1 y 6 (tarea 744, solo en pruebas) da gratis un mueble exclusivo al superarlo,
// su versión dorada (15 perlas o todas las estrellas del mundo) y vende un pack de habitación (40 perlas). Dominio puro: qué mundos has
// superado y lo comprado entran por parámetro; lo conecta js/comun/casita/casita-juego.js. Los ids de artículo y sus precios son los de los SQL 348 y 370.
'use strict';
const PP_CASITA_MUNDOS_R = (() => {
  const PRECIOS = Object.freeze({ oro: 15, pack: 40 });
  // n: el número del mundo en PP_MUNDOS (0 = Jardín)
  // regalo y extra: en qué hueco van; base y giro: el dibujo que se usa (teñido) mientras no llega el suyo; pared y suelo: dos colores
  const mundo = (n, id, nombre, regalo, extra, base, giro, pared, suelo) => Object.freeze({ n, id, nombre, regalo, extra, base, giro, pared, suelo });
  const MUNDOS = Object.freeze([
    mundo(0, 'jardin', 'Jardín', 'planta', 'alfombra', 'chuche', 90, ['#cdeeb0', '#bfe79c'], ['#8fce63', '#79bd50']),
    mundo(1, 'pasteleria', 'Pastelería', 'juguete', 'cuadro', 'chuche', 25, ['#ffd9e4', '#ffc9d8'], ['#e3a064', '#d08a4c']),
    mundo(2, 'heladeria', 'Heladería', 'lampara', 'alfombra', 'chuche', 140, ['#d5f5e8', '#c2eddc'], ['#f6c98a', '#eab672']),
    mundo(3, 'playa', 'Playa', 'juguete', 'cuadro', 'playa', 0, ['#b5ecf8', '#8fe0f2'], ['#f4d58a', '#e9c46e']),
    mundo(4, 'feria', 'Feria', 'juguete', 'cuadro', 'playa', 150, ['#ffe08a', '#ffd25c'], ['#e8634f', '#d64d3a']),
    mundo(5, 'nubes', 'Reino de las nubes', 'lampara', 'cuadro', 'espacio', 320, ['#cfe9ff', '#bddfff'], ['#ffffff', '#e8f4ff']),
    mundo(6, 'bosque', 'Bosque de hadas', 'planta', 'lampara', 'playa', 40, ['#a8dca0', '#95d28c'], ['#9c6b3c', '#865a30']),
    mundo(7, 'mar', 'Fondo del mar', 'juguete', 'planta', 'espacio', 20, ['#5fc4e0', '#4fb6d4'], ['#f0d9a0', '#e2c784']),
    mundo(8, 'sakura', 'Jardín de cerezos', 'planta', 'lampara', 'chuche', 330, ['#ffe1ea', '#ffd3e0'], ['#c98a5a', '#b87848']),
    mundo(9, 'espacio', 'Espacio', 'lampara', 'juguete', 'espacio', 0, ['#2f4a86', '#28406f'], ['#8fa0b8', '#7d8da6']),
    // la región 6: todos con dibujo propio, así que su base y su giro no se usan
    mundo(50, 'colados', 'Estación de los Colados', 'lampara', 'juguete', 'chuche', 0, ['#e6dcfb', '#d9ccf7'], ['#b9805a', '#a86f4a']),
    mundo(51, 'archivo', 'Archivo del Papeleo', 'lampara', 'planta', 'chuche', 0, ['#fdf0c4', '#f8e6a8'], ['#a9c6c0', '#98b7b0']),
    mundo(52, 'chatarra', 'Chatarrería Espacial', 'juguete', 'lampara', 'chuche', 0, ['#4a4f7a', '#424770'], ['#c58a62', '#b07852']),
    mundo(53, 'altar', 'Altar de las Runas', 'juguete', 'lampara', 'chuche', 0, ['#cfd8e6', '#bfcadb'], ['#7fae62', '#6f9d54']),
    mundo(54, 'circuito', 'Circuito de los Karts', 'juguete', 'cuadro', 'chuche', 0, ['#ffd0c2', '#ffc0af'], ['#8d95a3', '#7c8493']),
    mundo(55, 'horda', 'Pradera de la Horda', 'planta', 'juguete', 'chuche', 0, ['#d9f2c4', '#cbecb0'], ['#d2a06a', '#c08f5b']),
    mundo(56, 'cielo', 'Cielo de las Islas', 'juguete', 'lampara', 'chuche', 0, ['#c3ecff', '#aee3ff'], ['#9ed77c', '#8bc96a']),
    mundo(57, 'serpiente', 'Tablero de la Serpiente', 'juguete', 'planta', 'chuche', 0, ['#fff0d6', '#ffe6bd'], ['#8cc56a', '#7ab45a']),
    mundo(58, 'laberinto', 'Laberinto de las Torres', 'planta', 'juguete', 'chuche', 0, ['#efe2c6', '#e6d6b3'], ['#79a862', '#699654']),
    mundo(59, 'jefazo', 'Torre del Jefazo', 'cuadro', 'alfombra', 'chuche', 0, ['#7a4a86', '#6e4079'], ['#e2b75a', '#d2a449']),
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
