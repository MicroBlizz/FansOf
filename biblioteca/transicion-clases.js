// Fans Of · TRANSICION_CLASES (tarea 517, pasos 2 y 4): las transiciones que hace solo el css (las ventanas que suben desde abajo y el buscador que crece)
// se encienden con una clase en <html> que sigue a su flag: `trans-ventanas` (flag 'transicion-ventanas') y `trans-buscador` (flag 'transicion-buscador').
// El movimiento lo hacen biblioteca/transicion-ventanas.css y transicion-buscador.css. Con el flag cerrado no hay clase y todo sale como siempre.
'use strict';
const TRANSICION_CLASES = (() => {
  const LISTA = Object.freeze([
    { flag: 'transicion-ventanas', clase: 'trans-ventanas', texto: 'Las ventanas de Novedades y Mi cuenta suben desde abajo (tarea 517)' },
    { flag: 'transicion-buscador', clase: 'trans-buscador', texto: 'El buscador de la portada crece al tocarlo (tarea 517)' },
  ]);
  const aplicar = () => { for (const x of LISTA) document.documentElement.classList.toggle(x.clase, !!NUCLEO.flag(x.flag, x.texto, false)); };
  aplicar();
  NUCLEO.alCambiarFlags(aplicar);   // el flag puede llegar o cambiar después de cargar la página
  return { aplicar, LISTA };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_CLASES;
