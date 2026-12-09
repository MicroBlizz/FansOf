// Fans of Pop · Lola cuenta que la versión nueva de la app ya está bajada (tarea 729, ADR 372, opción C que eligió Pepins el 09-12-2026):
// «¡Ya tengo la versión nueva! Toca para estrenarla.» con ¡Estrenar! (reinicia en la nueva, ACTUALIZAR.instalar de core) y Luego (lo vuelve a
// contar la próxima vez que se abra la app). Lo avisa core (core/js/sistema/actualizar.js) con el hook 'actualizacion-lista'.
// Solo en la portada o en el camino, nunca jugando (sala, duelo, memoria, raid): espera hasta que se vuelva a uno de los dos. Si otra pantalla
// vacía la cola de Lola antes de que lo diga (ppLolaCierra), lo vuelve a poner.
'use strict';
const PP_ACTUALIZA = {
  CALMA: ['titulo', 'mapa'],
  espera: null, frase: null, dicha: false,
  // ¿qué toca ahora? 'dicha' (ya se enseñó), 'esperar' (Lola en cola, o jugando) o 'decir'
  paso: (pantalla, frase, actual, cola) => {
    if (frase && actual === frase) return 'dicha';
    if (frase && cola.includes(frase)) return 'esperar';
    return PP_ACTUALIZA.CALMA.includes(pantalla) ? 'decir' : 'esperar';
  },
};
function ppLolaActualizaMira() {
  const paso = PP_ACTUALIZA.paso(PP_PANT.actual, PP_ACTUALIZA.frase, PP_LOLA.actual, PP_LOLA.cola);
  if (paso === 'dicha') { clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; PP_ACTUALIZA.dicha = true; return; }
  if (paso !== 'decir') return;
  PP_ACTUALIZA.frase = { t: tr('¡Ya tengo la versión nueva! Toca para estrenarla.'), ya: true, encima: true, bloquea: true,
    vale: '¡Estrenar!', luego: 'Luego', alVale: () => ACTUALIZAR.instalar() };
  PP_LOLA.cola.push(PP_ACTUALIZA.frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
}
function ppLolaActualiza() {
  if (PP_ACTUALIZA.espera || PP_ACTUALIZA.dicha) return;
  ppLolaActualizaMira();
  PP_ACTUALIZA.espera = setInterval(ppLolaActualizaMira, 1000);
}
if (typeof hook === 'function') hook('actualizacion-lista', () => { ppLolaActualiza(); return 'lola'; });   // devolver texto le dice a core que el juego lo cuenta (sin hook: los tests)
if (typeof module !== 'undefined') module.exports = PP_ACTUALIZA;
