// Fans of Armada · adaptador · el PANEL LATERAL del laboratorio (tarea 903): a la derecha, con dos pestañas, NAVE (el inspector,
// AR.labInspector) y GOLPES (el registro del turno, AR.labGolpes). Solo se ve la elegida; las dos se mantienen al día.
//   AR.labLado.monta(contenedor, { acerca })  →  { nave(ficha | null), golpes(filas | null), muestra(si) }
'use strict';
AR.labLado = (() => {
  function monta(contenedor, al) {
    const T = AR.TEXTOS.laboratorio.pestanas;
    const panel = document.createElement('section');
    panel.className = 'ar-lab-panel ar-lab-lado';
    panel.hidden = true;
    const pestanas = document.createElement('div');
    pestanas.className = 'ar-lab-pestanas';
    panel.append(pestanas);
    contenedor.append(panel);
    const inspector = AR.labInspector.monta(panel, al);
    const golpes = AR.labGolpes.monta(panel);
    const cuerpos = { nave: inspector.nodo, golpes: golpes.nodo };
    const botones = {};
    function elige(id) {
      for (const [k, nodo] of Object.entries(cuerpos)) {
        nodo.hidden = k !== id;
        botones[k].classList.toggle('ar-pulsado', k === id);
        botones[k].setAttribute('aria-pressed', String(k === id));
      }
    }
    for (const id of Object.keys(cuerpos)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-boton ar-secundario';
      b.textContent = tr(T[id]);
      b.addEventListener('click', () => elige(id));
      botones[id] = b;
      pestanas.append(b);
    }
    elige('nave');
    return { nave: inspector.muestra, golpes: golpes.muestra, muestra: si => { panel.hidden = !si; } };
  }
  return Object.freeze({ monta });
})();
