// Fans of Pop · LA MESA DEL DUELO, REGIÓN 3 (dominio puro; tarea 723): lo que cambian los compañeros de Duelos del Mundo Píxel en el Nim de filas contra
// la máquina. Teletransporte (pasa una burbuja de un grupo a otro: baja una de arriba y sube un hueco de otra fila), Encoger (cada grupo con 3 o más arriba pierde
// su última burbuja), Lag (el rival tiene que reventar al menos 2 en su turno) y Doble fila (en un turno vales en dos grupos). Un «grupo» es una fila del duelo,
// como en js/comun/nim/duelo-mesa.js (PP_DUELO_MESA, del que se usan las jugadas con fila cerrada). Sin SAVE, reloj, azar propio ni DOM: el azar y la regla
// del Nim (`gana(filas)`) entran por parámetro. Cada función devuelve un resultado nuevo, nunca muta lo recibido.
'use strict';
const PP_DUELO_R3 = Object.freeze((() => {
  const ok = datos => Object.freeze({ ok: true, ...datos });
  const error = e => Object.freeze({ ok: false, error: e });
  /* ---------- Teletransporte ---------- */
  // ¿vale `desde` como burbuja de salida? (arriba y de la forma)
  const salidaValida = (mask, up, desde) => !!mask[desde] && !!up[desde];
  // la burbuja `desde` (arriba) baja y el hueco `hasta` (de la forma, ya reventado y de OTRO grupo) sube: la otra fila gana la que pierde la primera
  function teletransporta(mask, up, grupo, desde, hasta) {
    if (!salidaValida(mask, up, desde)) return error('salida_no_valida');
    if (!mask[hasta] || up[hasta]) return error('llegada_no_valida');
    if (grupo[desde] === grupo[hasta]) return error('misma_fila');
    const siguiente = Uint8Array.from(up); siguiente[desde] = 0; siguiente[hasta] = 1;
    return ok({ up: siguiente });
  }
  /* ---------- Encoger ---------- */
  // cada grupo con 3 o más burbujas arriba pierde su última (la de más a la derecha); si ninguno tiene 3, no hace nada
  function encoge(mask, up, grupo) {
    const ultima = new Map(), cuenta = new Map();
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) { cuenta.set(grupo[i], (cuenta.get(grupo[i]) || 0) + 1); ultima.set(grupo[i], i); }
    const quitadas = [...cuenta].filter(([, n]) => n >= 3).map(([g]) => ultima.get(g)).sort((a, b) => a - b);
    if (!quitadas.length) return error('nada_que_encoger');
    const siguiente = Uint8Array.from(up); for (const i of quitadas) siguiente[i] = 0;
    return ok({ up: siguiente, quitadas: Object.freeze(quitadas) });
  }
  /* ---------- Lag ---------- */
  // las jugadas [grupo, cuántas] del rival con la fila `cerrado` vedada (null: ninguna) que revientan al menos `minimo`; si no queda ninguna así, todas
  function jugadas(filas, cerrado, minimo) {
    const todas = PP_DUELO_MESA.jugadas(filas, cerrado), largas = todas.filter(([, k]) => k >= minimo);
    return largas.length ? largas : todas;
  }
  const deja = (filas, [g, k]) => filas.map((h, j) => (j === g ? h - k : h));
  // ¿gana el rival (el que mueve) con el Lag puesto? Solo cuentan sus jugadas permitidas
  const ganaSin = (filas, cerrado, minimo, gana) => jugadas(filas, cerrado, minimo).some(j => !gana(deja(filas, j)));
  // la jugada del rival con el Lag (y el cierre, si lo hay): perfecta si puede y, con probabilidad `fallo`, una floja de las más cortas permitidas
  function jugadaRival(filas, cerrado, minimo, gana, fallo, azar) {
    const todas = jugadas(filas, cerrado, minimo), pick = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
    if (azar() < fallo) { const tope = Math.min(...todas.map(([, k]) => k)) + 2; return pick(todas.filter(([, k]) => k <= tope)); }
    const buenas = todas.filter(j => !gana(deja(filas, j)));
    if (buenas.length) return pick(buenas);
    return todas.reduce((a, b) => (filas[b[0]] > filas[a[0]] ? b : a));   // va perdiendo: de la fila más larga, y espera un fallo
  }
  /* ---------- Doble fila ---------- */
  // ¿vale tocar en el grupo g en este turno? `usados`: los grupos ya tocados en él, en orden; con la Doble fila armada caben dos, sin ella uno
  const filaVale = (usados, g, armada) => usados.includes(g) || usados.length < (armada ? 2 : 1);
  return Object.freeze({ salidaValida, teletransporta, encoge, jugadas, ganaSin, jugadaRival, filaVale });
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_R3;
