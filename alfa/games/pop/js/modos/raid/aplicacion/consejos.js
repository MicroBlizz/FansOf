// Fans of Pop · RAID, QUÉ CONSEJO DE LOLA TOCA con las reglas 2 (aplicación, tarea 626, nodo n7; docs/pop/tarea-626/diseno.md): la primera vez en una
// raid con reglas 2, el depósito de 100; y de cerca, la primera vez que se ve cada tipo nuevo de burbuja (caramelo, pinchos y cristal). La de la
// burbuja sorpresa sale cuando ya has ganado alguna y su ventana de premio no está abierta (la pide el bucle de pantalla.js). Las frases están en PP_TUTO (js/comun/pantallas/lola.js) y
// las dice PP_RAID_CAMINO.consejo, que solo habla si Lola está libre (si no, se vuelve a pedir en otro fotograma). Sin reloj, azar, SAVE ni DOM.
// · toca({ reglas, trozos, zonas, vistos, saltados, sorpresa }): la clave del consejo que toca ahora o null. `trozos` = los trozos que se ven de cerca
//   (null de lejos), `zonas` = el tipo de cada trozo (PP_RAID_TIPOS.zonas), `vistos` = los consejos ya dichos (SAVE.tuto), `saltados` = los que se pidieron
//   y Lola no dijo por tener los consejos apagados (no bloquean a los demás ni se repiten), `sorpresa` = ya ganaste alguna y su ventana está cerrada.
'use strict';
const PP_RAID_CONSEJOS = (() => {
  const DEPOSITO = 'raidDeposito', SORPRESA = 'raidSorpresa';
  // cada tipo nuevo con su consejo, en el orden en que se dicen si se ven a la vez
  const DE_TIPO = Object.freeze([[2, 'raidCaramelo'], [3, 'raidPinchos'], [4, 'raidCristal']]);   // códigos de PP_RAID_TIPOS
  function toca({ reglas, trozos, zonas, vistos, saltados = new Set(), sorpresa = false }) {
    if (!(reglas >= 2)) return null;
    const falta1 = k => !vistos[k] && !saltados.has(k);
    if (falta1(DEPOSITO)) return DEPOSITO;
    if (sorpresa && falta1(SORPRESA)) return SORPRESA;
    if (!trozos || !zonas) return null;
    const falta = DE_TIPO.filter(([, k]) => falta1(k));
    if (!falta.length) return null;
    const hay = new Set(trozos.map(t => zonas[t]));
    const uno = falta.find(([tipo]) => hay.has(tipo));
    return uno ? uno[1] : null;
  }
  return Object.freeze({ toca, DEPOSITO, CLAVES: Object.freeze([DEPOSITO, ...DE_TIPO.map(([, k]) => k), SORPRESA]) });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CONSEJOS;
