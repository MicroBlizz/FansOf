// Fans Of · portada · COMPARTIR en la ficha de un juego (tarea 1062): con la web instalada no hay barra del navegador de la que copiar el enlace.
// Abre el menú de compartir del móvil; donde no lo hay, copia el enlace. El enlace es siempre el de la web de verdad, también desde la alfa.
// Un juego que solo existe en la alfa (data-alfa) no lo lleva: quien recibiera el enlace no podría abrirlo.
'use strict';
const COMPARTIR_FICHA = (() => {
  const WEB = 'https://fansof.games/';
  const ICONO = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 20L28 9M12 20l16 11" stroke="#20102c" stroke-width="8" stroke-linecap="round"/><path d="M12 20L28 9M12 20l16 11" stroke="#fff6ea" stroke-width="3" stroke-linecap="round"/><g fill="#ffb347" stroke="#20102c" stroke-width="3"><circle cx="11" cy="20" r="6"/><circle cx="29" cy="9" r="6"/><circle cx="29" cy="31" r="6"/></g></svg>';
  const enlace = id => WEB + '#juego-' + String(id).replace(/^g-/, '');
  const sale = ({ alfa, soloAlfa }) => !!alfa && !soloAlfa;   // de momento solo en la alfa, hasta que Daniel lo pruebe

  // comparte(datos, { menu, copiar }) → 'menu' | 'cancelado' | 'copiado' | 'sin-copiar'. menu: navigator.share o nada; copiar: texto → promesa
  async function comparte(datos, { menu, copiar }) {
    if (menu) {
      try { await menu(datos); return 'menu'; } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelado';   // la persona ha cerrado el menú
        console.warn('[compartir-ficha] el menú del móvil no ha salido, se copia el enlace', e);
      }
    }
    try { await copiar(datos.url); return 'copiado'; } catch (e) { console.warn('[compartir-ficha] no se ha podido copiar el enlace', e); return 'sin-copiar'; }
  }
  return Object.freeze({ ICONO, enlace, sale, comparte });
})();
