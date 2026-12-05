// Fans of Pop · RAID, las BURBUJAS SORPRESA (dominio puro, tarea 626, reglas 2; Pepins 05-12-2026; docs/pop/tarea-626/diseno.md): casillas escondidas
// cuyo premio sale de una SEMILLA, como los cofres. Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_COFRES (se carga antes).
// cfg = { cantidad, lado, premios: [{ mil, ... }], zona? } (`zona` = { x, y, lado }, como en los cofres: la raid de prueba). ALGORITMO EXACTO
// (el servidor lo repite en _pop_raid_sorpresas):
//  1) sig = mulberry32((semilla ^ 0x50525) | 0) (el de PP_RAID_COFRES);
//  2) por cada sorpresa, en orden: dos números, x = zona.x + n1 mod zona.lado, y = zona.y + n2 mod zona.lado; si la casilla ya salió se repite el
//     par entero; luego un tercero n3 y el premio es el índice de la tabla `premios` donde cae (n3 mod 1000), con las milésimas acumuladas en orden.
// Una cfg mal formada (milésimas que no suman 1000, cantidad imposible) lanza Error (fallo de programación).
'use strict';
const PP_RAID_SORPRESA = (() => {
  const ent = Number.isInteger;
  const clave = (x, y, lado) => y * lado + x;

  function comprobar(cfg) {
    const { cantidad, lado, premios } = cfg;
    if (!ent(cantidad) || !ent(lado) || cantidad < 0 || lado < 1) throw new Error('sorpresa: cantidad y lado deben ser enteros posibles');
    if (!Array.isArray(premios) || premios.length === 0 || !premios.every(p => ent(p.mil) && p.mil >= 0)) throw new Error('sorpresa: premios mal formados');
    if (premios.reduce((a, p) => a + p.mil, 0) !== 1000) throw new Error('sorpresa: las milésimas de los premios deben sumar 1000');
    const z = cfg.zona || { x: 0, y: 0, lado };
    if (![z.x, z.y, z.lado].every(ent) || z.x < 0 || z.y < 0 || z.lado < 1) throw new Error('sorpresa: la zona debe ser { x, y, lado } enteros');
    if (z.x + z.lado > lado || z.y + z.lado > lado) throw new Error('sorpresa: la zona no cabe en el tablero');
    if (cantidad > z.lado * z.lado) throw new Error('sorpresa: la zona tiene menos casillas que sorpresas');
    return z;
  }
  // de un entero (se toma mod 1000) al índice del premio en la tabla acumulada
  function premioDe(cfg, n) {
    let resto = n % 1000;
    for (let i = 0; i < cfg.premios.length; i++) {
      if (resto < cfg.premios[i].mil) return i;
      resto -= cfg.premios[i].mil;
    }
    throw new Error('sorpresa: las milésimas no suman 1000');
  }
  // la lista [{ x, y, premio }, ...] de una semilla (premio = índice en cfg.premios)
  function generar(semilla, cfg) {
    const z = comprobar(cfg);
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x50525) | 0);
    const vistas = new Set(), lista = [];
    while (lista.length < cfg.cantidad) {
      const x = z.x + sig() % z.lado, y = z.y + sig() % z.lado;
      if (vistas.has(clave(x, y, cfg.lado))) continue;
      vistas.add(clave(x, y, cfg.lado));
      lista.push({ x, y, premio: premioDe(cfg, sig()) });
    }
    return lista;
  }
  const indexar = (lista, lado) => new Map(lista.map(s => [clave(s.x, s.y, lado), s.premio]));
  // el índice del premio de la casilla, o undefined si no hay sorpresa
  const enCasilla = (indice, x, y, lado) => indice.get(clave(x, y, lado));
  return Object.freeze({ generar, premioDe, indexar, enCasilla });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA;
