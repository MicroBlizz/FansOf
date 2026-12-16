// Fans of Pop · REGLAS de lo que se toca alrededor del tablero (dominio; tarea 724): qué cosita del fondo hay bajo el
// dedo, cuándo suelta una moneda (con tope al día, compartido con las cositas del camino de la tarea 718), cuándo vuelve a salir, qué
// tuberías del túnel se encienden tras un toque y qué frase dice el compañero. Funciones puras: sin SAVE, reloj, azar, DOM ni dibujo
// (el día, la hora y el número al azar llegan de fuera). Lo usa js/comun/dibujo/tablero-vida.js. Nada de esto cambia los toques del nivel.
'use strict';
const PP_TABLERO_VIDA_R = Object.freeze((() => {
  const TOPE_DIA = 3, PROB = 0.35, VUELVE = 4;   // monedas al día · probabilidad de moneda por cosita · segundos hasta que la cosita vuelve
  const FRASES = Object.freeze(['¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!', '¡Me encantan los píxeles!']);
  // la cuenta de monedas de hoy: { dia, n }; otro día empieza de cero
  const cuentaHoy = (est, hoy) => (est && est.dia === hoy ? { dia: hoy, n: est.n } : { dia: hoy, n: 0 });
  // una cosita revienta: ¿suelta moneda? `azar` en [0, 1). Devuelve la cuenta nueva y si da
  function moneda(est, hoy, azar) {
    const c = cuentaHoy(est, hoy);
    if (c.n >= TOPE_DIA || !(azar < PROB)) return { da: false, est: c };
    return { da: true, est: { dia: hoy, n: c.n + 1 } };
  }
  // la cosita más cercana bajo el dedo (x, y) de la lista `cositas` [{ k, x, y, r }], o -1
  function cositaEn(cositas, x, y) {
    let mejor = -1, d0 = Infinity;
    for (const o of cositas) {
      const d = Math.hypot(o.x - x, o.y - y);
      if (d <= o.r && d < d0) { mejor = o.k; d0 = d; }
    }
    return mejor;
  }
  // ¿se ve la cosita `k` a la hora `t`? `ocultas`: { k: hora a la que vuelve }
  const seVe = (ocultas, k, t) => !(ocultas[k] > t);
  // la reventada `k` a la hora `t`: vuelve a salir dentro de VUELVE segundos
  const revienta = (ocultas, k, t) => Object.assign({}, ocultas, { [k]: t + VUELVE });
  // tras tocar `i`: las otras puntas del túnel (`otras`, las de ppVecinasTunel) que han reventado; cada una es un cruce de i a ella
  const cruces = (i, otras, pops) => otras.filter(o => o !== i && pops.includes(o));
  // ¿el cruce de a a b va por su fila (si no, por su columna)? `n`: lado del tablero
  const porFila = (n, a, b) => Math.floor(a / n) === Math.floor(b / n);
  // la frase número `k` del compañero (da la vuelta a la lista)
  const frase = k => FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length];
  const ESPERA = 8, DURA = 2.8, PISTA = '¡Toca aquí!', VECES = 3;   // y cuántas veces por nivel sale solo el que se asoma (tarea 764)
  const ESCONDIDO = '¡Aquí se esconde un compañero! Busca la burbuja arcoíris.', ESCONDIDO_NOCHE = 'En Difícil, aquí se esconde un compañero.', RESCATE = '¡Un compañero te espera en el siguiente mundo!';   // segundos sin tocar hasta que avisa · lo que dura el bocadillo · la frase de la pista
  // la burbuja que apunta la pista: la primera de la solución que queda (`sol`: Set o lista), o -1 si no hay
  const pista = sol => { for (const i of sol || []) return i; return -1; };
  // ¿lleva `ultimo` (hora del último cambio del tablero) tanto rato parado como para avisar?
  const ocioso = (t, ultimo, espera = ESPERA) => t - ultimo >= espera;
  // lo que cambia en cuanto tocas: los toques gastados, los pops reventados y lo que queda de la solución
  const firma = (toques, pops, queda) => toques + ':' + pops + ':' + queda;
  // ¿se ve aún el bocadillo que salió a la hora t0?
  const vivo = (t0, t, dura = DURA) => t >= t0 && t - t0 < dura;
  // ¿salta el compañero? cuando el combo sube y ya es de 2 o más (cuando sale el letrero)
  const salta = (antes, ahora) => ahora >= 2 && ahora > antes;
  // ¿puede el pequeño señalar con la manita la burbuja buena? Solo en los niveles normales (dif 0; 1 es Difícil y 2 Pesadilla) y
  // MANITAS veces por nivel: regalar la jugada estropeaba los retos (Pepins 15-12-2026)
  const MANITAS = 1;
  const manita = (dif, dadas) => !dif && dadas < MANITAS;
  // ¿se asoma el grande a celebrar? cuando el combo llega a CELEBRA (una vez por cadena: hasta que se rompe y vuelve a subir), con su frase
  const CELEBRA = 5, ALEGRIA = Object.freeze(['¡Combazo!', '¡Qué pasada de combo!', '¡Eso ha sido increíble!', '¡Uooo, sigue así!']);
  const celebra = (antes, ahora) => ahora >= CELEBRA && antes < CELEBRA;
  const alegria = k => ALEGRIA[((k % ALEGRIA.length) + ALEGRIA.length) % ALEGRIA.length];
  return { MANITAS, manita, CELEBRA, ALEGRIA, celebra, alegria, ESPERA, DURA, PISTA, VECES, ESCONDIDO, ESCONDIDO_NOCHE, RESCATE, pista, ocioso, firma, vivo, TOPE_DIA, PROB, VUELVE, FRASES, cuentaHoy, moneda, cositaEn, seVe, revienta, cruces, porFila, frase, salta };
})());
if (typeof module !== 'undefined') module.exports = PP_TABLERO_VIDA_R;
