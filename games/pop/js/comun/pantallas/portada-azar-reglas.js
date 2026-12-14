// Fans of Pop · La PORTADA AL AZAR, sus reglas (dominio; tarea 850): qué cositas flotan y qué pop lleva el tablero de la portada. Puro: el azar
// entra por parámetro y no lee SAVE, dibujos ni DOM. Lo usa PP_PORTADA_AZAR (js/comun/pantallas/portada-azar.js).
'use strict';
const PP_PORTADA_AZAR_R = (() => {
  // `n` distintas de `lista` al azar (barajado de Fisher-Yates sobre una copia)
  function saca(lista, n, azar) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, n);
  }
  // `n` cositas de `todas`, primero las que ya están `cargadas` (salen al momento) y, si no llegan, de las demás (salen al llegar su dibujo)
  function cositas(todas, cargadas, n, azar) {
    const ya = new Set(cargadas), listas = todas.filter(k => ya.has(k)), faltan = todas.filter(k => !ya.has(k));
    return [...saca(listas, n, azar), ...saca(faltan, n, azar)].slice(0, n);
  }
  // uno de los pops `tuyos` (ids) al azar; null si no hay ninguno
  const pop = (tuyos, azar) => (tuyos.length ? tuyos[Math.floor(azar() * tuyos.length)] : null);

  return Object.freeze({ saca, cositas, pop });
})();
