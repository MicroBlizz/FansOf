// Fans of Pop · LA REGLA DE LA PESADILLA DE CADA MUNDO (tarea #572, nodo A11 de la tarea #152). La Pesadilla es el «Lights Out»: tocar una burbuja le
// da la vuelta a ella y a unas vecinas. Hasta ahora las vecinas eran siempre las 4 de la cruz; en el Valle Arcoíris (mundos 11 a 20) cada mundo tiene la
// suya, con la forma de su aspa (Pepins, 09-12-2026, tarjeta «Una regla por mundo»). Lógica pura: sin azar, reloj ni guardado. Usa ppCruz (js/comun/mundos/
// niveles.js), ppAspa (regiones/trucos.js) y ppDiagonales (regiones/aspas.js), ppResuelveLO y PP_PES (js/comun/coleccion/habilidades-pesadilla.js), que solo se leen al llamar.
// Las reglas: null = la cruz de siempre; 'aspa' = ella y sus 4 esquinas; 'grande' = esquinas a 1 y 2 casillas; 'larga' = las dos diagonales enteras;
// 'damero' = cada burbuja es aspa o cruz según su casilla (x+y par: aspa; impar: cruz), fija; 'ocho' = aspa y cruz a la vez (las 8 de alrededor).
// El camaleón del Valle no alterna por turno aquí: en Pesadilla el orden de los toques importaría y no se podría calcular la solución (ver ADR 374).
'use strict';
const PP_PES_REGLA = Object.freeze({
  // la regla de cada mundo (índice global, desde 0); los que no salen usan la cruz
  DE_MUNDO: Object.freeze({ 10: 'aspa', 11: 'aspa', 12: 'aspa', 13: 'grande', 14: 'larga', 15: 'damero', 16: 'ocho', 17: 'ocho', 18: 'ocho', 19: 'ocho' }),
  de(m) { return PP_PES_REGLA.DE_MUNDO[m] || null; },
  // las casillas de la forma que dan la vuelta al tocar i con esa regla (i incluida)
  afecta(regla, n, mask, i) {
    if (!regla) return ppCruz(n, mask, i);
    if (regla === 'aspa') return ppAspa(n, mask, i);
    if (regla === 'grande') return [i, ...ppDiagonales(n, mask, i, 2)];
    if (regla === 'larga') return [i, ...ppDiagonales(n, mask, i, n)];
    if (regla === 'damero') return (i % n + Math.floor(i / n)) % 2 === 0 ? ppAspa(n, mask, i) : ppCruz(n, mask, i);
    const cruz = ppCruz(n, mask, i);
    return [...cruz, ...ppAspa(n, mask, i).filter(j => !cruz.includes(j))];   // 'ocho'
  },
  // los toques de verdad mínimos para dejar `up` hundido con esa regla (lista de casillas): la solución de Gauss y las que salen de sumarle el núcleo del tablero
  // (PP_PES, js/comun/coleccion/habilidades-pesadilla.js). `sinMirar`: lo que vale si no se puede mejorar (los toques con los que se desordenó)
  minimo(n, mask, up, regla, sinMirar) {
    const sol = ppResuelveLO(n, mask, up, regla);
    if (!sol) return sinMirar;
    const optima = PP_PES.analiza(n * n, sol, PP_PES.nucleo(n, mask, (nn, m, i) => PP_PES_REGLA.afecta(regla, nn, m, i))).optima;
    return optima.length < sinMirar.length ? optima : sinMirar;
  },
});
// atajo para el resto del juego: lo que cambia al tocar i en el tablero T (o en un nivel `d`, que lleva lo mismo en `reg`)
const ppAfectaLO = (reg, n, mask, i) => PP_PES_REGLA.afecta(reg, n, mask, i);
