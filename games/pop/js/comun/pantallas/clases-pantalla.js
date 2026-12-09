// Fans of Pop · pone en la pantalla las clases de estilo que dicen qué hay en ella (tarea 693, ADR 355): ventana abierta, qué
// ventana es, Lola tapando, barra de abajo con seis botones y barra de ayudas con cuatro o más. Mira la pantalla cada vez que
// cambia (como el aviso de «hay más abajo», js/comun/pantallas/hay-mas.js) y antes de que se pinte, así que ninguna pantalla tiene
// que acordarse de avisar. Qué clase toca en cada caso: PP_CLASES_PANTALLA (js/comun/pantallas/clases-pantalla-regla.js).
// Los estilos que las usan: css/victoria.css, victoria-panel.css, lola.css, pop.css, tienda.css, duelo.css, agenda.css, memoria.css, amigos.css, ayudas.css y companeros.css.
'use strict';
const PP_CLASES_PANTALLA_VISTA = {
  // deja en `el`, de las clases `propias`, justo las de `debe`; si ya está bien no escribe nada (escribir despertaría otra vez al vigilante)
  deja(el, propias, debe) {
    const c = PP_CLASES_PANTALLA.cambios(propias, Array.from(el.classList), debe);
    if (c.pon.length) el.classList.add(...c.pon);
    if (c.quita.length) el.classList.remove(...c.quita);
  },
  mira() {
    const R = PP_CLASES_PANTALLA, ui = document.querySelector('#pp-ui'), m = document.querySelector('#pp-modal');
    if (!ui || !m) return;
    this.deja(m, R.VENTANA, R.ventana(Object.keys(R.DENTRO).filter(k => m.querySelector('.' + k))));
    this.deja(ui, R.UI, R.ui({
      ventana: !m.hidden,
      fiesta: !!ui.querySelector('.pp-fiesta-toques'),
      lolaTapa: !!ui.querySelector('#pp-lola.pp-bloquea:not([hidden])'),
    }));
    for (const b of ui.querySelectorAll('.pp-barra')) {
      const visibles = Array.from(b.children).filter(h => !h.hidden).length;
      this.deja(b, ['pp-barra-llena'], R.barraLlena(visibles) ? ['pp-barra-llena'] : []);
    }
    const a = ui.querySelector('#pp-ayudas');
    if (a) this.deja(a, ['pp-ayudas-muchas'], R.ayudasMuchas(a.children.length) ? ['pp-ayudas-muchas'] : []);
  },
  empieza() {
    const ui = document.querySelector('#pp-ui');
    if (!ui) return;
    // lo que entra y sale, lo que se esconde (hidden) y las clases; el aviso llega antes de pintar, con todos los cambios juntos
    new MutationObserver(() => this.mira()).observe(ui, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    this.mira();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_CLASES_PANTALLA_VISTA.empieza());
else PP_CLASES_PANTALLA_VISTA.empieza();
