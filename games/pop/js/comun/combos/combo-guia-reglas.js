// Fans of Pop · LA PRÁCTICA DE COMBOS, SUS DATOS Y SU REGLA ESPECIAL (tarea 396, Pepins 26-11-2026: «un nivel del principio en el que Lola explique
// los combos con ejemplos prácticos», guiado con la manita y en el nivel 6). Desde la tarea 809 es una entrada más de la tabla de prácticas guiadas
// (js/comun/practicas/practicas-datos.js, reglas en practicas-reglas.js): aquí quedan solo lo suyo, que no tienen las demás: su tablero de 5x5 lleno
// con 4 toques que hacen pop en 3 o más cada uno, seguidos (COMBO x2, x3 y x4), sus monedas de x3 y x4 y su regla de salir UNA sola vez, en cualquier
// nivel normal fácil desde el 6 del Jardín (o, para quien ya pasó de ahí, de su próximo nivel normal). Funciones puras: sin reloj, azar, SAVE ni dibujo.
'use strict';
const PP_COMBO_GUIA_R = (() => {
  const LADO = 5, DESDE = 6;   // el tablero de práctica y el primer nivel del Jardín en el que sale (el 4 ya explica las ayudas y el 5 es un duelo)
  // los toques guiados (celda del 5x5 y lo que dice Lola al marcarla). Con el tablero lleno, cada uno hace pop en 3 o más:
  // 6 (5 burbujas) → 18 (5, COMBO x2) → 16 (3, x3) → 9 (4, x4)
  const PASOS = Object.freeze([
    Object.freeze({ celda: 6, t: '¡Practica los combos! Toca la manita: pop en 3 o más.' }),
    Object.freeze({ celda: 18, t: '¡Otra vez, seguido! Así se hace un COMBO.' }),
    Object.freeze({ celda: 16, t: '¡Muy bien! Desde COMBO x3 ganas monedas.' }),
    Object.freeze({ celda: 9, t: 'Tus amigos también lo suben al saltar. ¡Una más!' }),
  ]);
  const FINAL = '¡Genial! Ahora encadena combos en el nivel.';
  // las monedas de un paso de la práctica: como en el juego, desde x3 (x3 = 1, x4 = 2)
  const monedas = combo => (Number.isFinite(combo) && combo >= 3 ? Math.floor(combo) - 2 : 0);
  // su entrada de la tabla de prácticas: 5x5 lleno, con toques de sobra (no se puede perder)
  const ENTRADA = Object.freeze({
    id: 'combos', pagina: 'combos', titulo: 'Práctica de combos', conFlag: false, unaVez: true, vistaClave: 'comboGuia', marcas: Object.freeze(['comboGuia', 'combo']),
    saltarLola: true, enlaces: Object.freeze([]), desde: Object.freeze({ mundo: 0, l: DESDE, difs: Object.freeze([0]) }),
    tablero: Object.freeze({ lado: LADO, mask: Object.freeze(new Array(LADO * LADO).fill(1)), need: Object.freeze(new Array(LADO * LADO).fill(1)), esp: null, limite: 30 }),
    pasos: Object.freeze(PASOS.map(p => Object.freeze({ casilla: p.celda, frase: p.t }))), final: FINAL, monedas,
  });
  const R = PP_PRACTICAS_R;
  // ¿sale la práctica antes del nivel d? Solo si aún no la viste y con los consejos de Lola encendidos (`callada`: los apagaste), en un nivel normal
  // fácil del camino (ni difícil, ni pesadilla, ni duelo, ni jefe) desde el nivel DESDE del Jardín
  const sale = (d, vista, callada = false) => R.sale(ENTRADA, R.entradaDe(d), { vistas: vista ? 1 : 0, consejos: !callada }).sale;
  const nivel = () => R.nivelDe(ENTRADA);
  const marca = hechos => R.marca(ENTRADA.pasos, hechos);
  const bloquea = (hechos, i) => R.bloquea(ENTRADA.pasos, hechos, i);
  return Object.freeze({ LADO, DESDE, PASOS, FINAL, ENTRADA, sale, nivel, marca, monedas, bloquea });
})();
