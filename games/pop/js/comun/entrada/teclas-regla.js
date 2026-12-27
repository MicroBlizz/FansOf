// Fans of Pop · RATÓN Y TECLADO, las reglas (dominio puro, tarea 939): qué hace cada tecla y la rueda en la forma apaisada. Sin DOM ni
// estado: recibe una foto de la pantalla y devuelve el nombre de lo que toca. Lo conecta js/comun/entrada/raton-teclado.js.
'use strict';
const PP_TECLAS_REGLA = Object.freeze((() => {
  const FLECHAS = Object.freeze({ ArrowLeft: 'antes', ArrowRight: 'despues' });
  const LINEA = 40;   // lo que vale, en píxeles, una línea de la rueda de algunos ratones

  // lo que hace Escape: cerrar lo de arriba y, en un nivel sin nada encima, la pausa; en el camino sin nada encima, nada. 'atras' es lo mismo
  // que el botón atrás del móvil; la ficha de un nivel no tiene X (atrás no la toca) y Escape sí la cierra, como AHORA NO
  function escape(e) {
    if (e.ventana && e.ficha) return 'cierra';
    return e.ventana || e.presenta || e.globo || e.pantalla === 'sala' ? 'atras' : null;
  }
  const flecha = (tecla, e) => (e.pantalla === 'mapa' && !e.ventana && !e.presenta ? FLECHAS[tecla] || null : null);

  // e: { tecla, activo (apaisada y con puntero fino), escribiendo, combinada (Ctrl, Alt o Meta), pantalla, ventana, ficha, presenta, globo }
  function que(e) {
    if (!e.activo || e.escribiendo || e.combinada) return null;
    return e.tecla === 'Escape' ? escape(e) : flecha(e.tecla, e);
  }
  // cuántos niveles corre un giro de rueda (manda el eje que más se mueve); `enLineas`: el ratón mide en líneas, no en píxeles
  function rueda(dx, dy, enLineas, paso) {
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    return (d * (enLineas ? LINEA : 1)) / paso;
  }
  // en un nivel, ¿esa burbuja se pulsa ahora? Sin duelo (`nim` null), las de arriba. En un duelo, solo antes de empezar mientras eliges
  // una que quitar o en tu turno; con `hueco` (Regalito o la llegada del Teletransporte) se pulsa donde ya hizo pop
  function seToca(nim, arriba) {
    if (!nim || (nim.previa && nim.previa.eligiendo)) return arriba;
    if (nim.fin || nim.turno !== 'yo') return false;
    const hueco = !!((nim.habD && nim.habD.modo === 'dRegalo') || (nim.habD3 && nim.habD3.modo === 'dTele' && nim.habD3.desde !== null));
    return hueco !== arriba;
  }
  return { que, rueda, seToca };
})());
if (typeof module !== 'undefined') module.exports = PP_TECLAS_REGLA;
