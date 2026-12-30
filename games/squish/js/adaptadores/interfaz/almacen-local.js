// Fans of Squish · adaptador · ALMACÉN LOCAL (puerto `almacen`): el progreso en este navegador. `almacenamiento` es una función que lo da,
// porque en un navegador que lo tiene bloqueado falla hasta pedirlo. `alCambiar(progreso, nuevo)` avisa a quien lo suba a la nube.
'use strict';
SQ.creaAlmacenLocal = (clave, almacenamiento, alCambiar = () => {}) => ({
  lee() {
    let leido = null;
    try { leido = JSON.parse(almacenamiento().getItem(clave)); } catch (e) { console.warn('Squish: no se puede leer lo guardado', e); }
    const progreso = SQ.progreso(leido, SQ.PUZLES.length, AJUSTES.reglas);
    alCambiar(progreso, false);
    return progreso;
  },
  salva(progreso) {
    try { almacenamiento().setItem(clave, JSON.stringify(progreso)); } catch (e) { console.warn('Squish: no se puede guardar', e); }
    alCambiar(progreso, true);
  },
});
