// Fans of Pop · LA MESA DEL DUELO (dominio puro; tarea 152, B3b): lo que cambian los compañeros de Duelos de la región 2 en el Nim de filas contra la máquina.
// Una «fila» del duelo es un GRUPO de celdas (`grupo[i]`: su número, -1 fuera de la forma); de salida, cada fila del tablero es un grupo. El Cañonazo parte un
// grupo en dos (el trozo de la derecha toma un número nuevo), el Regalito vuelve a subir una burbuja ya reventada (así el largo de la fila nunca pasa de su forma),
// Prohibido el paso cierra un grupo al rival por un turno y el Escudo perdona el primer error. Sin SAVE, reloj, azar propio ni DOM: el azar y la regla del Nim
// (`gana(filas)`, ppNimGana en js/comun/nim/nimnivel.js) entran por parámetro. Cada función devuelve un resultado nuevo, nunca muta lo recibido.
'use strict';
const PP_DUELO_MESA = Object.freeze((() => {
  const ok = datos => Object.freeze({ ok: true, ...datos });
  const error = e => Object.freeze({ ok: false, error: e });
  // los grupos de salida: una fila del tablero cada uno
  const base = (n, mask) => Array.from(mask, (m, i) => (m ? Math.floor(i / n) : -1));
  // cuántas burbujas arriba hay en cada grupo (índice = número de grupo; con la forma de siempre, una entrada por fila)
  function cuentas(mask, up, grupo) {
    const f = new Array(Math.max(0, ...grupo) + 1).fill(0);
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) f[grupo[i]]++;
    return f;
  }
  // las burbujas arriba de un grupo, en orden
  const celdas = (mask, up, grupo, g) => Array.from(up, (v, i) => i).filter(i => mask[i] && up[i] && grupo[i] === g);
  // dónde cae el grupo en el tablero: su fila y de qué columna a cuál (para marcarlo)
  function tramo(n, grupo, g) {
    const dentro = Array.from(grupo, (v, i) => i).filter(i => grupo[i] === g);
    if (!dentro.length) return null;
    const xs = dentro.map(i => i % n);
    return Object.freeze({ fila: Math.floor(dentro[0] / n), x0: Math.min(...xs), x1: Math.max(...xs) });
  }
  /* ---------- Cañonazo y Regalito ---------- */
  // parte el grupo de la burbuja i (arriba) en dos: i y lo de su izquierda se quedan; lo de su derecha pasa a un grupo nuevo. Hace falta una burbuja arriba a cada lado
  function parte(mask, up, grupo, i) {
    if (!mask[i] || !up[i]) return error('celda_no_valida');
    const g = grupo[i], resto = Array.from(up, (v, k) => k).filter(k => k > i && grupo[k] === g);
    if (!resto.some(k => mask[k] && up[k])) return error('sin_resto');
    const nuevo = Math.max(...grupo) + 1, siguiente = grupo.slice();
    for (const k of resto) siguiente[k] = nuevo;
    return ok({ grupo: siguiente, nuevo });
  }
  // vuelve a subir la burbuja i, que estaba reventada y es de la forma: su grupo gana una (nunca más que las que tuvo)
  function revive(mask, up, i) {
    if (!mask[i]) return error('fuera_de_la_forma');
    if (up[i]) return error('ya_esta_arriba');
    const siguiente = Uint8Array.from(up); siguiente[i] = 1;
    return ok({ up: siguiente });
  }
  /* ---------- Prohibido el paso ---------- */
  // ¿vale cerrar el grupo g? Tiene burbujas y queda otro con ellas (si no, el rival se quedaría sin jugada)
  const cierreValido = (filas, g) => filas[g] > 0 && filas.some((h, j) => j !== g && h > 0);
  // las jugadas [grupo, cuántas] del rival con el grupo `cerrado` (null: ninguno) vedado. Si no le dejara ninguna, el cierre se levanta
  function jugadas(filas, cerrado) {
    const de = veto => filas.flatMap((h, g) => (g === veto ? [] : Array.from({ length: h }, (v, k) => [g, k + 1])));
    const j = de(cerrado);
    return j.length ? j : de(null);
  }
  const deja = (filas, [g, k]) => filas.map((h, j) => (j === g ? h - k : h));
  // ¿gana el rival (el que mueve) con el cierre puesto? Solo cuentan sus jugadas permitidas
  const ganaSin = (filas, cerrado, gana) => jugadas(filas, cerrado).some(j => !gana(deja(filas, j)));
  // la jugada del rival con el cierre puesto: perfecta (deja al otro en posición perdedora si puede) y, con probabilidad `fallo`, una floja de a 1 a 3
  function jugadaRival(filas, cerrado, gana, fallo, azar) {
    const todas = jugadas(filas, cerrado), pick = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
    if (azar() < fallo) return pick(todas.filter(([, k]) => k <= 3));
    const buenas = todas.filter(j => !gana(deja(filas, j)));
    if (buenas.length) return pick(buenas);
    return todas.reduce((a, b) => (filas[b[0]] > filas[a[0]] ? b : a));   // va perdiendo: la más pequeña de la fila más larga, y espera un fallo
  }
  /* ---------- Escudo ---------- */
  // el primer error se perdona: `libre` (el escudo aún no se ha gastado) → { cuenta: si el error se apunta, libre: lo que queda del escudo }
  const escudo = (libre, esError) => Object.freeze(esError && libre ? { cuenta: false, libre: false } : { cuenta: esError, libre });
  return { base, cuentas, celdas, tramo, parte, revive, cierreValido, jugadas, ganaSin, jugadaRival, escudo };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MESA;
