// Fans of Pop · RAID, QUÉ CONSEJO DE LOLA TOCA con las reglas 2 (aplicación, tarea 626, nodo n7; docs/pop/tarea-626/diseno.md): la primera vez en una
// raid con reglas 2, el depósito de 100; y de cerca, la primera vez que se ve cada tipo nuevo de burbuja (caramelo, pinchos y cristal). La de la
// burbuja sorpresa sale cuando ya has ganado alguna y su ventana de premio no está abierta (la pide el bucle de pantalla.js). Las frases están en PP_TUTO (js/comun/pantallas/lola.js) y
// las dice PP_RAID_CAMINO.consejo, que solo habla si Lola está libre (si no, se vuelve a pedir en otro fotograma). Sin reloj, azar, SAVE ni DOM.
// · toca({ reglas, trozos, zonas, vistos, saltados, sorpresa }): la clave del consejo que toca ahora o null. `trozos` = los trozos que se ven de cerca
//   (null de lejos), `zonas` = el tipo de cada trozo (PP_RAID_TIPOS.zonas), `vistos` = los consejos ya dichos (SAVE.tuto), `saltados` = los que se pidieron
//   y Lola no dijo por tener los consejos apagados (no bloquean a los demás ni se repiten), `sorpresa` = ya ganaste alguna y su ventana está cerrada.
// · Reglas 3 (tarea 656): el trozo de hielo es un tipo más; y `pops` = los códigos de los pops salpicados que se ven de cerca (PP_RAID_POPS; null de
//   lejos), una función que los da (solo se llama si falta alguno por decir): la primera vez que se ve cada uno, su consejo. popsVisibles(rect, popEn,
//   viva) da los códigos de los pops aún vivos de un rectángulo { x0, y0, x1, y1 } (x1 e y1 fuera).
'use strict';
const PP_RAID_CONSEJOS = (() => {
  const DEPOSITO = 'raidDeposito', SORPRESA = 'raidSorpresa';
  // cada tipo nuevo con su consejo, en el orden en que se dicen si se ven a la vez
  const DE_TIPO = Object.freeze([[2, 'raidCaramelo'], [3, 'raidPinchos'], [4, 'raidCristal'], [5, 'raidHielo']]);   // códigos de PP_RAID_TIPOS
  const DE_POP = Object.freeze([[1, 'raidBurbujeante'], [2, 'raidPetalo'], [3, 'raidMolinillo'], [4, 'raidCohete'], [5, 'raidConcha']]);   // códigos de PP_RAID_POPS
  // los códigos de los pops salpicados de un rectángulo de casillas
  function popsVisibles(rect, popEn, viva) {
    const hay = new Set();
    for (let y = rect.y0; y < rect.y1; y++) for (let x = rect.x0; x < rect.x1; x++) { const p = popEn(x, y); if (p && viva(x, y)) hay.add(p); }
    return hay;
  }
  // el primer consejo de `lista` ([código, clave]) que falta y cuyo código está en `hay`
  const primero = (lista, hay, falta1) => (lista.find(([c, k]) => falta1(k) && hay.has(c)) || [])[1] || null;
  function toca({ reglas, trozos, zonas, vistos, saltados = new Set(), sorpresa = false, pops = null }) {
    if (!(reglas >= 2)) return null;
    const falta1 = k => !vistos[k] && !saltados.has(k);
    if (falta1(DEPOSITO)) return DEPOSITO;
    if (sorpresa && falta1(SORPRESA)) return SORPRESA;
    if (!trozos || !zonas) return null;
    const tipo = primero(DE_TIPO, new Set(trozos.map(t => zonas[t])), falta1);
    if (tipo || !pops || !DE_POP.some(([, k]) => falta1(k))) return tipo;
    return primero(DE_POP, pops(), falta1);
  }
  return Object.freeze({ toca, popsVisibles, DEPOSITO, CLAVES: Object.freeze([DEPOSITO, ...DE_TIPO.map(([, k]) => k), SORPRESA, ...DE_POP.map(([, k]) => k)]) });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CONSEJOS;
