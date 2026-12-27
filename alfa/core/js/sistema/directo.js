// Fans Of · MODO DIRECTO: deja la pantalla limpia para grabar o emitir en directo. Con él encendido no se ve nada de desarrollo ni de
// pruebas (el botón y el panel DEV, el «!» de reportar, la franja de la alfa, los fps) ni las pestañas de comentarios y PROTOTIPO.
// Solo esconde (una clase en <html> y una hoja de estilos), así que vale aunque cada cosa aparezca más tarde y se deshace al momento.
// Se recuerda en este navegador. El interruptor es una fila de Opciones (DIRECTO.fila), y solo le sale a quien ve cosas de pruebas.
'use strict';
const DIRECTO = (() => {
  const CLAVE = 'fansof-directo', CLASE = 'fo-directo';
  const ESCONDE = ['#dev-boton', '#dev-panel', '#rp-boton', '#alfa-franja', '#rend-fps', '#medidor', '#fb-pestana', '#fb-ver', '#fo-prototipo'];
  let encendido = false;
  try { encendido = localStorage.getItem(CLAVE) === '1'; } catch (e) { console.error('Modo directo: no se puede leer lo guardado: ' + e.message); }
  const activo = () => encendido;
  const aplica = si => { document.documentElement.classList.toggle(CLASE, si); };
  function pon(si) {
    encendido = si;
    try { localStorage.setItem(CLAVE, si ? '1' : '0'); } catch (e) { console.error('Modo directo: no se puede recordar: ' + e.message); }
    aplica(si);   // aunque no se recuerde, se aplica en esta partida
  }
  // ¿a quién le sale el interruptor? A quien tiene panel DEV (alfa, local o rol «alfa») o el rol «admin» (el «!»); y siempre que esté
  // encendido, para poder apagarlo
  function puede() {
    const panel = typeof NUCLEO !== 'undefined' && typeof NUCLEO.panelDev === 'function' && NUCLEO.panelDev();
    const admin = typeof CUENTA !== 'undefined' && !!CUENTA.roles && CUENTA.roles.tiene('admin');
    return activo() || !!panel || admin;
  }
  const fila = () => (puede() ? OPCIONES.interruptor(IDIOMA.tr('Modo directo'), IDIOMA.tr('Para grabar en directo: esconde los botones de pruebas.'), activo, pon) : null);

  const estilo = document.createElement('style');
  estilo.id = 'fo-directo-estilo';
  estilo.textContent = ESCONDE.map(s => `html.${CLASE} ${s}`).join(',') + '{display:none !important}';
  document.head.appendChild(estilo);
  aplica(activo());
  return Object.freeze({ activo, pon, puede, fila });
})();
