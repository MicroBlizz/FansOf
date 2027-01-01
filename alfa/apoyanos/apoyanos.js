// Fans Of · APÓYANOS: con el flag «apoyanos-donar» abierto enseña el botón DONAR de verdad (enlace a Ko-fi); cerrado, el apagado con «Muy pronto».
// La página trae los dos bloques por idioma (data-donar="cerrado" y "abierto") y aquí solo se elige cuál se ve. Noticias lo carga también: su nota «Ya se puede donar» es un bloque «abierto» (tarea 1088).
// Al limpiar el flag se van este archivo, el bloque apagado y los «hidden» de la nota.
'use strict';
(() => {
  const pinta = () => {
    const abierto = NUCLEO.flag('apoyanos-donar', 'Apóyanos: el botón DONAR lleva a Ko-fi');
    for (const e of document.querySelectorAll('[data-donar]')) e.hidden = (e.dataset.donar === 'abierto') !== abierto;
  };
  pinta();
  NUCLEO.alCambiarFlags(pinta);
  PUERTA_CARGA.todoPedido();   // aquí no hay juego ni traducción de core: nada más que pedir. Sin este aviso la splash esperaría su tope y los flags no se leerían
})();
