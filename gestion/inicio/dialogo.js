// Fans Of · /gestion · INICIO: el <dialog> que comparten los detalles de los avisos (navegadores viejos y publicación diaria).
// Solo hay uno: se crea la primera vez y cada detalle le pone su título y su contenido (ya escapado por quien lo pinta).
'use strict';
const GESTION_INICIO_DIALOGO = (() => {
  let dlg = null;
  function crea() {
    dlg = document.createElement('dialog');
    dlg.className = 'in-modal'; dlg.setAttribute('aria-labelledby', 'in-modal-titulo');
    dlg.innerHTML = '<div class="in-modal-barra"><b id="in-modal-titulo"></b><button type="button" class="in-modal-cerrar" aria-label="Cerrar">Cerrar</button></div><div class="in-modal-cuerpo"></div>';
    dlg.addEventListener('click', ev => { if (ev.target === dlg || ev.target.closest('.in-modal-cerrar')) dlg.close(); });
    document.body.appendChild(dlg);
  }
  /** Abre el diálogo con ese título (texto) y ese cuerpo (HTML). */
  function abre(titulo, html) {
    if (!dlg) crea();
    dlg.querySelector('#in-modal-titulo').textContent = titulo;
    dlg.querySelector('.in-modal-cuerpo').innerHTML = html;
    if (!dlg.open) dlg.showModal();
  }
  return { abre };
})();
