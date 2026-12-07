// Fans of Pop · la MONEDA PÍXEL de la región 3 (tarea 614; reglas: docs/pop/region-3/reglas.md): al reventarla del todo regala un toque (T.limite += 1,
// ppToca en js/comun/partida/tablero.js). Aquí, el cálculo del límite del generador con monedas: una tirada ya no vale su longitud sino el PRESUPUESTO
// inicial que necesita (ppConstruye, js/comun/mundos/niveles.js). El mínimo de toques de las 3 estrellas no cambia. Lógica pura: sin azar, reloj ni guardado.
'use strict';
// el presupuesto de toques que pide una tirada `toques` (lista de casillas): el menor B tal que para cada toque k (1 a len) se cumple
// k <= B + monedas reventadas en los toques 1 a k-1. Rejuega los toques con ppEfecto sobre una copia de `need` (no cuenta cohetes ni camaleones)
function ppPresupuesto(n, mask, need, esp, toques) {
  const falta = Array.from(need);
  let monedas = 0, B = 0;
  toques.forEach((t, k) => {
    B = Math.max(B, k + 1 - monedas);
    for (const j of ppEfecto(n, mask, esp, t)) if (falta[j] > 0 && --falta[j] === 0 && esp && esp[j] === PP_ESP.moneda) monedas++;
  });
  return B;
}
// cuántas monedas lleva el tablero
const ppContarMonedas = esp => (esp ? Array.from(esp).filter(v => v === PP_ESP.moneda).length : 0);
