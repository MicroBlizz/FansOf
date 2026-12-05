// Fans Of · /gestion: la pestaña SEMAFORÍN de Ajustes (tarea 590). Dice si Semaforín está escondido con su X y tiene el botón para volver a sacarlo
// (en el móvil la X lo dejaba escondido hasta el día siguiente sin forma de recuperarlo), y el interruptor de su voz.
// Usa COLA_MASCOTA (cola-mascota.js), COLA_MASCOTA_VOZ (cola-mascota-voz.js) y $() de index.html.
'use strict';
(() => {
  function pinta() {
    const oculta = COLA_MASCOTA.escondida();
    $('sm-estado').textContent = oculta ? 'Semaforín está escondido hasta mañana.' : 'Semaforín está a la vista.';
    $('sm-mostrar').hidden = !oculta;
    const hay = COLA_MASCOTA_VOZ.hay(), habla = COLA_MASCOTA_VOZ.activa();
    $('sm-voz-estado').textContent = !hay ? 'Este navegador no tiene voz: Semaforín solo escribe.' : habla ? 'Semaforín habla en voz alta.' : 'Semaforín está sin voz: solo escribe.';
    $('sm-voz').hidden = !hay; $('sm-voz').textContent = habla ? 'Quitarle la voz' : 'Devolverle la voz';
  }
  GESTION_NAV.seccion({ id: 'semaforin', pan: 'pan-semaforin', etiqueta: 'Semaforín', orden: 9, cargar: pinta });
  $('sm-mostrar').onclick = () => { COLA_MASCOTA.muestra(); pinta(); };
  $('sm-voz').onclick = () => { COLA_MASCOTA_VOZ.pon(!COLA_MASCOTA_VOZ.activa()); pinta(); };
})();
