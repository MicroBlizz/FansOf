// Fans of Pop · REGLAS del camino con vida del Mundo Píxel (dominio; tareas 718 a 721, las ideas del boceto que eligió Pepins el 08-12-2026):
// qué mundos lo llevan, detrás de qué adorno se esconde la moneda de cada camino, cuáles has encontrado y cuándo toca el premio de las 10,
// qué frase dice el compañero de rescate junto a su nivel 7 y cuándo se enciende cada lucecita de los niveles ganados. Funciones puras:
// sin SAVE, reloj, azar, DOM ni dibujo (la hora y lo guardado llegan de fuera). Lo usa js/comun/camino/camino-vida.js.
// Las monedas de las cositas del camino (tarea 718) usan las reglas del tablero (PP_TABLERO_VIDA_R.moneda): comparten su tope al día.
'use strict';
const PP_CAMINO_VIDA_R = Object.freeze((() => {
  const PRIMERO = 20, MUNDOS = 10;   // los mundos 21 a 30 (índices 20 a 29)
  const PAGA = Object.freeze({ moneda: 10, premio: 100 });   // monedas por cada moneda escondida · el premio de Lola con las 10
  const FRASE_ATRAPADO = '¡Sácame de aquí en el nivel 7!';
  const FRASES = Object.freeze(['¡Gracias por sacarme!', '¡Este mundo mola!', '¡Vamos a por el jefe!']);
  const esPixel = m => Number.isInteger(m) && m >= PRIMERO && m < PRIMERO + MUNDOS;
  // los huecos del camino con adorno (los de PP_YOSHI.adorno: 2 de cada 5) donde cabe la moneda: ni el primero ni el último nivel
  const huecos = N => { const l = []; for (let i = 2; i <= N - 2; i++) if (i % 5 === 1 || i % 5 === 3) l.push(i); return l; };
  // el hueco de la moneda escondida del mundo m (siempre el mismo), o -1 si no es un mundo píxel o el camino es muy corto
  function sitioMoneda(m, N) {
    const l = huecos(N);
    return esPixel(m) && l.length ? l[(m * 3 + 1) % l.length] : -1;
  }
  // lo guardado: { vistas: [mundos], premio: bool }; algo roto o vacío empieza de cero
  function limpia(est) {
    const vistas = est && Array.isArray(est.vistas) ? [...new Set(est.vistas.filter(esPixel))].sort((a, b) => a - b) : [];
    return { vistas, premio: !!(est && est.premio) };
  }
  const encontrada = (est, m) => limpia(est).vistas.includes(m);
  // coges la moneda del mundo m: la cuenta nueva, cuántas llevas, y si toca ahora el premio de las 10 (una sola vez)
  function coge(est, m) {
    const e = limpia(est);
    if (!esPixel(m) || e.vistas.includes(m)) return { nueva: false, est: e, n: e.vistas.length, premio: false };
    const vistas = [...e.vistas, m].sort((a, b) => a - b), premio = vistas.length >= MUNDOS && !e.premio;
    return { nueva: true, est: { vistas, premio: e.premio || premio }, n: vistas.length, premio };
  }
  // la frase número k del compañero: sin rescatar, siempre la de que lo saques; rescatado, las de gracias, una tras otra
  const frase = (rescatado, k) => (rescatado ? FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length] : FRASE_ATRAPADO);
  // las lucecitas del nivel ganado i a la hora t: 3 cuadraditos alrededor, que se encienden por turnos a saltos (estilo píxel).
  // Devuelve [{ dx, dy, lado }] de las encendidas ahora (respecto al centro del nivel)
  const LUCES = Object.freeze([[-54, -42, 10], [52, -32, 8], [-42, 46, 8]]);
  function luces(i, t) {
    const paso = Math.floor(t * 3) + i * 2;
    return LUCES.filter((_, j) => (paso + j) % 3 !== 0).map(([dx, dy, lado]) => ({ dx, dy, lado }));
  }
  // los cuadraditos que saltan al reventar algo: dónde está el número j de n a los `pasa` segundos (cae con gravedad), o null si ya se fue
  const VIDA = 0.6;
  function cuadradito(j, n, pasa) {
    if (pasa < 0 || pasa >= VIDA) return null;
    const a = (j / n) * Math.PI * 2, v = 120 + (j % 3) * 50;
    return { dx: Math.cos(a) * v * pasa, dy: (Math.sin(a) * v - 120) * pasa + 400 * pasa * pasa, alfa: 1 - pasa / VIDA };
  }
  return { PRIMERO, MUNDOS, PAGA, FRASE_ATRAPADO, FRASES, VIDA, esPixel, huecos, sitioMoneda, limpia, encontrada, coge, frase, luces, cuadradito };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO_VIDA_R;
