// Fans of Pop · LOLA SE VA SOLA, las reglas (tarea 813, idea de Pepins del 11-12-2026): qué globos de Lola se quitan solos, sin ¡VALE!, y
// cuánto tiempo se quedan. El tiempo sale de lo largo de la frase: 13 letras por segundo (lo que pide Netflix en los subtítulos para niños),
// más un segundo para verla aparecer, entre 3 y 8 segundos. Sin reloj ni página: el reloj y la barrita, en lola-sola.js.
'use strict';
const PP_LOLA_SOLA = (() => {
  const LETRAS_POR_SEGUNDO = 13, VER_MS = 1000, MINIMO_MS = 3000, MAXIMO_MS = 8000;
  // milisegundos que se queda en pantalla una frase
  const ms = texto => Math.min(MAXIMO_MS, Math.max(MINIMO_MS, Math.round(VER_MS + (String(texto || '').length / LETRAS_POR_SEGUNDO) * 1000)));
  // ¿se va sola? No: la manita (`toque`, espera a que toques la burbuja), lo que se lee antes de tocar (`bloquea`: la tienda, la versión
  // importante), lo que trae su propio botón (`vale`: ¡Estrenar!) y los avisos que piden respuesta (`boton`: sin espacio para guardar).
  const seVaSola = f => !!f && !f.toque && !f.bloquea && !f.vale && !f.boton;
  return Object.freeze({ ms, seVaSola, LETRAS_POR_SEGUNDO, MINIMO_MS, MAXIMO_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_LOLA_SOLA;
