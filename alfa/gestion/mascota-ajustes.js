// Fans Of · /gestion: la pestaña SEMAFORÍN de Ajustes (tarea 590). Dice si Semaforín está escondido con su X y tiene el botón para volver a sacarlo
// (en el móvil la X lo dejaba escondido hasta el día siguiente sin forma de recuperarlo). Usa COLA_MASCOTA (cola-mascota.js) y $() de index.html.
'use strict';
(() => {
  function pinta() {
    const oculta = COLA_MASCOTA.escondida();
    $('sm-estado').textContent = oculta ? 'Semaforín está escondido hasta mañana.' : 'Semaforín está a la vista.';
    $('sm-mostrar').hidden = !oculta;
  }
  GESTION_NAV.seccion({ id: 'semaforin', pan: 'pan-semaforin', etiqueta: 'Semaforín', orden: 9, cargar: pinta });
  $('sm-mostrar').onclick = () => { COLA_MASCOTA.muestra(); pinta(); };
})();
