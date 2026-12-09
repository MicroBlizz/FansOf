// Fans of Pop · SALTOS DE LOS AMIGOS (dominio, tarea 494 del tablero): la barra rosa de los amigos que saltan al tablero
// (`fx.salta`: cada cuántos pops saltan). Se llena con cada burbuja reventada y, al llegar, el amigo salta y la barra baja.
// Cada nivel empieza con la barra vacía (Pepins, 01-12-2026, reporte 108: «no puede ser que esté cargada entre niveles»).
// En los tableros grandes de las regiones 2 y 3 hacen falta más pops para saltar (tarea 699, Pepins 09-12-2026, ADR 368): `cada` estira `salta`
// en proporción a los pops que pide el nivel frente a uno medio de la región 1 (`referencia`), para que salten más o menos las mismas veces
// que allí. La región 1 no cambia (sus niveles están fijados y ya cuadran con la curva): `factorDe` da 1 antes de `desdeMundo`.
// Funciones puras: sin SAVE, reloj, azar ni dibujo; la partida (js/comun/partida/partida.js) guarda lo que devuelven.
'use strict';
const PP_SALTOS = Object.freeze({
  referencia: 32,   // los pops (la suma de `need`) de un nivel medio de pop-it de la región 1 (mundos 2 a 10)
  desdeMundo: 10,   // el primer mundo (desde 0) donde se estira: el 11, el primero de la región 2
  // cuánto se estira la barra en un nivel que pide `need` (los golpes de cada burbuja): 1 hasta la referencia; más, en proporción
  factor: need => Math.max(1, (need || []).reduce((a, b) => a + (b > 0 ? b : 0), 0) / PP_SALTOS.referencia),
  // el del nivel `d` (de ppNivel o del generador, con su `mundo` desde 0): 1 en la región 1 o sin mundo
  factorDe: d => (d && d.mundo >= PP_SALTOS.desdeMundo ? PP_SALTOS.factor(d.need) : 1),
  // cada cuántos pops salta en ese nivel uno que salta cada `salta` (entero; con factor 1, el mismo)
  cada: (salta, factor = 1) => Math.round(salta * Math.max(1, factor || 1)),
  // la carga al empezar un nivel: todos a 0, también los que venían a medias del nivel anterior
  alEmpezar: () => ({}),
  // suma `pops` burbujas a la barra de un amigo que salta cada `salta`: la carga nueva y si salta ahora (como mucho una vez por toque)
  suma(carga, pops, salta) {
    const llena = (carga || 0) + pops;
    return llena >= salta ? { carga: llena - salta, salta: true } : { carga: llena, salta: false };
  },
});
