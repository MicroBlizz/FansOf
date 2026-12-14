// Fans of Pop · Lola cuenta que la versión nueva de la app ya está bajada (tarea 729, ADR 372, opción C que eligió Pepins el 09-12-2026):
// «¡Ya tengo la versión nueva! Toca para estrenarla.» con ¡Estrenar! (reinicia en la nueva, ACTUALIZAR.instalar de core) y Luego (lo vuelve a
// contar la próxima vez que se abra la app). Lo avisa core (core/js/sistema/actualizar.js) con el hook 'actualizacion-lista'.
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): hook 'actualizacion-obligatoria'. Lola dice que hay que actualizar, sin «Luego» y con un solo botón, ¡Actualizar ya!, que
// abre la pantalla de Google (ACTUALIZAR.actualizarYa). Mientras sea obligatoria no se da nunca por dicha: si el globo se cierra (atrás, otra pantalla) o el
// jugador cierra la pantalla de Google, Lola lo vuelve a pedir en la portada o el camino. Si Google no puede, se suelta y se juega.
// Solo en la portada o en el camino, nunca jugando (sala, duelo, memoria, raid): espera hasta que se vuelva a uno de los dos. Si otra pantalla
// vacía la cola de Lola antes de que lo diga (ppLolaCierra), lo vuelve a poner.
'use strict';
const PP_ACTUALIZA = {
  CALMA: ['titulo', 'mapa'],
  espera: null, frase: null, dicha: false, obligar: false, abriendo: false,
  // ¿qué toca ahora? 'dicha' (ya se enseñó), 'esperar' (Lola en cola, o jugando) o 'decir'
  paso: (pantalla, frase, actual, cola) => {
    if (frase && actual === frase) return 'dicha';
    if (frase && cola.includes(frase)) return 'esperar';
    return PP_ACTUALIZA.CALMA.includes(pantalla) ? 'decir' : 'esperar';
  },
};
// sin «luego»: no se puede saltar. Mientras se abre la pantalla de Google no se vuelve a poner el globo.
// En una ventana grande en el centro con título (centro, Pepins 14-12-2026: el globo de abajo se quedaba pequeño para algo que bloquea).
PP_ACTUALIZA.fraseObligar = () => ({ titulo: tr('¡Versión nueva importante!'), t: tr('Actualiza para seguir jugando.'), centro: true, ya: true, encima: true, bloquea: true,
  vale: '¡Actualizar ya!', alVale: () => { PP_ACTUALIZA.abriendo = true; return ACTUALIZAR.actualizarYa().then(PP_ACTUALIZA.tras); } });
// lo que dijo Google: 'aceptada' (se reinicia sola: no se vuelve a pedir), 'cerrada' (se vuelve a pedir) o 'fallo' (se suelta y se juega)
PP_ACTUALIZA.tras = res => {
  if (res === 'aceptada') return;
  PP_ACTUALIZA.abriendo = false; PP_ACTUALIZA.frase = null;
  if (res === 'fallo') { PP_ACTUALIZA.obligar = false; PP_ACTUALIZA.dicha = true; clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; }
};
function ppLolaActualizaMira() {
  if (PP_ACTUALIZA.abriendo) return;
  const paso = PP_ACTUALIZA.paso(PP_PANT.actual, PP_ACTUALIZA.frase, PP_LOLA.actual, PP_LOLA.cola);
  if (paso === 'dicha') {   // la obligatoria nunca se da por dicha: sigue mirando por si se cierra el globo
    if (!PP_ACTUALIZA.obligar) { clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; PP_ACTUALIZA.dicha = true; }
    return;
  }
  if (paso !== 'decir') return;
  PP_ACTUALIZA.frase = PP_ACTUALIZA.obligar ? PP_ACTUALIZA.fraseObligar() : { t: tr('¡Ya tengo la versión nueva! Toca para estrenarla.'), ya: true, encima: true,
    bloquea: true, vale: '¡Estrenar!', luego: 'Luego', alVale: () => ACTUALIZAR.instalar() };
  PP_LOLA.cola.push(PP_ACTUALIZA.frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
}
function ppLolaActualiza() {
  if (PP_ACTUALIZA.espera || PP_ACTUALIZA.dicha) return;
  ppLolaActualizaMira();
  PP_ACTUALIZA.espera = setInterval(ppLolaActualizaMira, 1000);
}
if (typeof hook === 'function') hook('actualizacion-obligatoria', () => { PP_ACTUALIZA.obligar = true; PP_ACTUALIZA.dicha = false; ppLolaActualiza(); return 'lola'; });
if (typeof hook === 'function') hook('actualizacion-lista', () => { ppLolaActualiza(); return 'lola'; });   // devolver texto le dice a core que el juego lo cuenta (sin hook: los tests)
if (typeof module !== 'undefined') module.exports = PP_ACTUALIZA;
