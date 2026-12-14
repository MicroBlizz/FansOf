// Fans of Pop · PAUSA, REINICIAR NIVEL (tarea 859 del tablero, Pepins 13-12-2026): el botón amarillo de la pausa que vuelve a empezar el nivel.
// Cuesta lo mismo que salir y volver a entrar a mano: si ya habías tocado, un corazón (ppSalirCuesta), y entrar gasta lo de siempre (ppEntra).
// · pon(col, T): añade el botón a la columna de la pausa, si el nivel T lo admite (la regla: js/comun/pantallas/pausa-reiniciar-regla.js).
// Lee de Pop: PP_P, ppBoton, ppAbre, ppQuitaPausa, ppSalirCuesta, ppSalNivel, ppEntra, ppEsDueloEscondido, tr.
'use strict';
const PP_PAUSA_REINICIAR = (() => {
  const aviso = T => ppSalirCuesta(T) ? tr('Empiezas el nivel de cero. Si reinicias ahora pierdes un corazón.') : tr('Empiezas el nivel de cero.');
  // vuelve a empezar el mismo nivel y la misma dificultad (como JUGAR OTRA VEZ de la derrota, ppOtraVez)
  function reinicia(T) {
    const d = T.d;
    ppQuitaPausa(); ppSalNivel(); PP_P.T = null;
    ppEntra(d.g, d.dif);
  }
  function pregunta(T) {
    const t = ppAbre(`<h2>${tr('¿Reiniciar el nivel?')}</h2><p class="pp-sub">${aviso(T)}</p>`);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
    col.appendChild(ppBoton(tr('SÍ, REINICIAR'), 'pp-btn2 pp-pago', () => reinicia(T)));
  }
  function pon(col, T) {
    if (!PP_PAUSA_REINICIAR_REGLA.ofrece({ d: T && T.d, escondido: !!T && !!ppEsDueloEscondido(T) })) return;
    col.appendChild(ppBoton(tr('REINICIAR NIVEL'), 'pp-btn2 pp-pago', () => pregunta(T)));
  }
  return Object.freeze({ pon });
})();
