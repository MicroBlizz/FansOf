// Fans of Pop · TRUCOS DE REGIÓN y alcance del generador (tarea #152, nodo A4). Cada región estrena un truco «sin orden» (aspa, setos,
// gemelas…, ver PP_REGIONES en js/comun/mundos/regiones/regiones.js). Aquí está la TABLA de trucos: de momento todos vacíos; cada truco se programa
// en su nodo (el aspa, en A5) rellenando su `aplica`, y el generador (ppConstruye, js/comun/mundos/niveles.js) la llama sin saber cuál es.
// También: el número de un mundo dentro de su región y las formas propias de cada mundo. Lógica pura: sin azar, reloj ni guardado.
'use strict';
// id del truco → { nombre, aplica }. `aplica(tablero)` recibe { n, mk, need, esp } (lado, burbujas, golpes y tipo especial de cada casilla)
// y los cambia en el sitio, más `mr` (mundo dentro de su región, 0 a 9), `l`, `niveles` (nivel del mundo y cuántos tiene) y `az` (el azar
// del nivel); `null` = truco aún sin programar (el generador no hace nada)
const PP_TRUCOS = {
  aspa: { nombre: 'Aspa', aplica: t => ppPonAspas(t) },
  tunel: { nombre: 'Túnel', aplica: t => { ppPonTunel(t); if (t.aspas) ppPonAspas(t); } },   // región 3 (js/comun/mundos/regiones/tunel.js)
  setos: { nombre: 'Setos', aplica: null },
  gemelos: { nombre: 'Agujeros gemelos', aplica: t => ppPonGemelos(t) },   // región 4 (js/comun/mundos/regiones/espacio.js)
  gigante: { nombre: 'Gigante 2x2', aplica: t => (PP_MEC.deMundo(t.mr) ? PP_MEC.pon(PP_MEC.deMundo(t.mr), t) : ppPonGigantes(t)) },   // región 5 (regiones/gigante.js); los mundos con mecánica propia (mecanicas/mecanicas.js), sin ella
  fans: { nombre: 'Una regla por mundo', aplica: t => PP_MEC.pon(PP_MEC.deMundo(t.mr, 6), t) },   // región 6: camuflaje, expedientes, grúa, muralla, charco, horda, espejo, serpiente, torre y cartas (mecanicas/mecanicas.js)
  espejo: { nombre: 'Espejo', aplica: null },
  color: { nombre: 'Color del nivel', aplica: null },
  saltarina: { nombre: 'Saltarina', aplica: null },
  mezcla: { nombre: 'Mezcla', aplica: null },
};
// --- el truco ASPA (región 2, tarea #152 nodo A5): una burbuja que al tocarla hace pop con sus 4 ESQUINAS, no con las de los lados ---
// su tipo de burbuja es PP_ESP.aspa (js/comun/mundos/niveles.js, que se carga después: solo se lee al llamar)
function ppAspa(n, mask, t) {
  const x0 = t % n, y0 = (t - x0) / n, v = [t];
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = x0 + dx, y = y0 + dy;
    if (x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x]) v.push(y * n + x);
    else { const j = ppEsquinaTunel(n, mask, x, y, dx, dy); if (j >= 0 && !v.includes(j)) v.push(j); }   // la esquina que se sale da la vuelta por el túnel (regiones/tunel.js)
  }
  return v;
}
// cuántas aspas lleva un nivel (tabla de «Cuántas salen»): mundo 1 de la región, 1 o 2; mundos 2 a 5, hasta 4; mundos 6 a 9, hasta un cuarto
// del tablero; el jefazo (mundo 10), hasta un tercio. `prog` (0 a 1): cuánto ha avanzado el mundo, para que empiecen con cuentagotas
function ppAspasCuantas(mr, total, prog) {
  const tope = mr === 0 ? 2 : mr < 5 ? 4 : Math.max(2, Math.floor(total / (mr === 9 ? 3 : 4)));
  return Math.min(total, tope, Math.max(1, Math.round(1 + (tope - 1) * prog)));
}
// los tipos de aspa que puede llevar un mundo (su dato `aspas`: lista de { tipo, doble }) y su tipo de burbuja en PP_ESP; sin dato, aspas normales
const PP_ASPAS_TIPO = { aspa: 'aspa', hielo: 'aspaHielo', grande: 'aspaGrande', larga: 'aspaLarga', camaleon: 'camaleon' };
// pone las aspas en burbujas normales (sin tipo de toque): pueden ser dobles o triples, como dice la tabla de mezclas. Con varios tipos
// en `aspas` van turnándose (el de partida cambia con el nivel); `doble` les pone 2 golpes (sin bajar a las triples)
function ppPonAspas({ n, mk, need, esp, mr, l, niveles, az, aspas }) {
  const libres = shuffle([...Array(n * n).keys()].filter(i => mk[i] && !esp[i]), az);
  const cuantas = ppAspasCuantas(mr, libres.length, niveles > 1 ? (l - 1) / (niveles - 1) : 0), tipos = aspas && aspas.length ? aspas : [{ tipo: 'aspa' }];
  libres.slice(0, cuantas).forEach((i, k) => {
    const a = tipos[(k + l) % tipos.length];
    esp[i] = PP_ESP[PP_ASPAS_TIPO[a.tipo]];
    if (a.doble) need[i] = Math.max(need[i], 2);
  });
}
// el truco de la región de un mundo (0-indexado): el id, o null si no tiene (región 1 o mundo sin región)
function ppTrucoDeMundo(m) {
  const r = ppRegionDeMundo(m);
  return (r && r.region.truco) || null;
}
// aplica el truco al tablero recién armado; un truco desconocido es un error de programación, uno sin programar no hace nada
function ppAplicaTruco(id, tablero) {
  if (id === null) return;
  const t = PP_TRUCOS[id];
  if (!t) throw new Error('ppAplicaTruco: no existe el truco ' + id);
  if (t.aplica) t.aplica(tablero);
}
// el número del mundo dentro de su región (0 a 9)
const ppMundoEnRegion = m => m % PP_MUNDOS_POR_REGION;
// las formas propias de un mundo con ese lado (las regiones nuevas aún no las tienen: vacío)
const ppFormasMundo = (m, lado) => (PP_FORMAS_MUNDO[m] || {})[lado] || null;
