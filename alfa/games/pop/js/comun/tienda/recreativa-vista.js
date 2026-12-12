// Fans of Pop · «¿CONTINUAR?» de recreativa (tarea 733): pinta la cuenta atrás en la ventana de seguir sin toques. Las reglas, en
// js/comun/tienda/recreativa-reglas.js; los colores y la letra, en css/recreativa.css. Lo llama ppOfreceSeguir (js/comun/tienda/tienda.js).
'use strict';
const PP_RECREATIVA_VISTA = (() => {
  // `t`: la ventana ya abierta; `mundo`: índice del mundo del nivel. En otros mundos no hace nada.
  function pon(t, mundo) {
    if (!PP_RECREATIVA.activa(mundo)) return;
    const h = t.querySelector('h2'), num = document.createElement('div');
    if (h) { h.textContent = tr('¿CONTINUAR?'); h.classList.add('pp-rec-titulo'); }
    num.className = 'pp-rec-num'; num.setAttribute('aria-hidden', 'true');
    (h || t).insertAdjacentElement(h ? 'afterend' : 'afterbegin', num);
    let seg = 0;
    const pinta = () => { const c = PP_RECREATIVA.cuenta(seg); num.textContent = c.fin ? tr('GAME OVER') : String(c.num); num.classList.toggle('pp-rec-fin', c.fin); return c.fin; };
    if (pinta()) return;
    const tic = setInterval(() => { seg++; if (!num.isConnected || pinta()) clearInterval(tic); }, 1000);   // se para solo al cambiar de ventana
  }
  return { pon };
})();
