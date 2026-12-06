// Fans of Pop · RAID, los POPS SALPICADOS (dominio puro, tarea 656, reglas 3; Pepins 06-12-2026; docs/pop/tarea-656/diseno.md): casillas sueltas que, al
// reventar (por toque, ayuda o cadena), reventan otras alrededor o dan un toque. Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_TABLERO y PP_RAID_COFRES (se cargan antes).
// cfg = { lado, alcance, concha, tipos: [{ tipo, cantidad }], zona? } (PP_CFG.raid.reglas3.pops; `zona` = { x, y, lado }: la raid de prueba).
// Códigos (la posición en `tipos`, desde 1): 1 burbujeante, 2 petalo, 3 molinillo, 4 cohete, 5 concha. ALGORITMO EXACTO (el servidor lo repite):
//  1) sig = mulberry32((semilla ^ 0x656) | 0) (el de PP_RAID_COFRES); por cada tipo, en orden, por cada uno de su `cantidad`: dos números,
//     x = zona.x + n1 mod zona.lado, y = zona.y + n2 mod zona.lado; si esa casilla ya tiene un pop salpicado se repite el par entero. Sin zona, todo el tablero;
//  2) EFECTO de un pop en (x, y), con alcance a, solo las casillas dentro del tablero, en este orden: burbujeante, las 8 de alrededor (filas de arriba a abajo,
//     de izquierda a derecha); pétalo, las a de arriba y luego las a de abajo; molinillo, las a de cada diagonal (arriba-izquierda, arriba-derecha,
//     abajo-izquierda, abajo-derecha); cohete, las a de la izquierda y luego las a de la derecha (siempre de la más cercana a la más lejana); concha, nada.
// Una cfg mal formada (tipo desconocido, más pops que casillas) lanza Error (fallo de programación).
'use strict';
const PP_RAID_POPS = (() => {
  const CODIGOS = Object.freeze({ burbujeante: 1, petalo: 2, molinillo: 3, cohete: 4, concha: 5 });
  const T = PP_RAID_TABLERO;
  const ent = Number.isInteger;
  const clave = (x, y, lado) => y * lado + x;
  const DIAGONALES = [[-1, -1], [1, -1], [-1, 1], [1, 1]], VERTICAL = [[0, -1], [0, 1]], HORIZONTAL = [[-1, 0], [1, 0]];
  const RAYOS = { 2: VERTICAL, 3: DIAGONALES, 4: HORIZONTAL };

  function comprobar(cfg) {
    const { lado, tipos } = cfg;
    if (!ent(lado) || lado < 1 || !ent(cfg.alcance) || cfg.alcance < 1) throw new Error('pops: lado y alcance deben ser enteros posibles');
    if (!Array.isArray(tipos) || !tipos.every(t => CODIGOS[t.tipo] && ent(t.cantidad) && t.cantidad >= 0)) throw new Error('pops: tipos mal formados');
    const z = cfg.zona || { x: 0, y: 0, lado };
    if (![z.x, z.y, z.lado].every(ent) || z.x < 0 || z.y < 0 || z.lado < 1 || z.x + z.lado > lado || z.y + z.lado > lado) throw new Error('pops: zona mal formada');
    if (tipos.reduce((a, t) => a + t.cantidad, 0) > z.lado * z.lado) throw new Error('pops: la zona tiene menos casillas que pops');
    return z;
  }
  // la lista [{ x, y, codigo }, ...] de una semilla (codigo = el del tipo, 1 a 5)
  function generar(semilla, cfg) {
    const z = comprobar(cfg);
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x656) | 0);
    const vistas = new Set(), lista = [];
    for (const { tipo, cantidad } of cfg.tipos) {
      for (let n = 0; n < cantidad; n++) {
        let x, y;
        do { x = z.x + sig() % z.lado; y = z.y + sig() % z.lado; } while (vistas.has(clave(x, y, cfg.lado)));
        vistas.add(clave(x, y, cfg.lado));
        lista.push({ x, y, codigo: CODIGOS[tipo] });
      }
    }
    return lista;
  }
  const indexar = (lista, lado) => new Map(lista.map(p => [clave(p.x, p.y, lado), p.codigo]));
  // el código del pop de la casilla, o undefined si no hay
  const enCasilla = (indice, x, y, lado) => indice.get(clave(x, y, lado));

  function alrededor(x, y) {
    const lista = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) lista.push([x + dx, y + dy]);
    return lista;
  }
  // las casillas que revienta un pop de ese código en (x, y) (null si no hace nada: la concha)
  function efecto(codigo, x, y, alcance) {
    let lista;
    if (codigo === CODIGOS.burbujeante) lista = alrededor(x, y);
    else if (RAYOS[codigo]) lista = RAYOS[codigo].flatMap(([dx, dy]) => Array.from({ length: alcance }, (_, k) => [x + dx * (k + 1), y + dy * (k + 1)]));
    else return null;
    return lista.filter(([cx, cy]) => T.dentro(cx, cy));
  }
  // el `sal` de PP_RAID_TIPOS.aplica: efecto(x, y), concha(x, y) y, si se da, el filtro de las casillas que cuentan
  function paraAplica(indice, cfg, filtro) {
    const codigoDe = (x, y) => enCasilla(indice, x, y, cfg.lado);
    return {
      efecto: (x, y) => { const c = codigoDe(x, y); return c ? efecto(c, x, y, cfg.alcance) : null; },
      concha: (x, y) => codigoDe(x, y) === CODIGOS.concha,
      ...(filtro ? { filtro } : {}),
    };
  }
  return Object.freeze({ CODIGOS, generar, indexar, enCasilla, efecto, paraAplica });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_POPS;
