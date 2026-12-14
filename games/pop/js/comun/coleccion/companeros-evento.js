// Fans of Pop · COMPAÑERO DEL MUNDO DE NIEVE (datos; tarea 857, evento de Navidad): el muñeco de nieve del tramo 50 (su exclusivo es 'companero:copito'; el id del compañero es
// `muneco` porque Copito ya es un amigo del Jardín). No se rescata, ni sale en cofres nuevos, ni en tienda: lo da el evento (js/comun/evento/evento-catalogo.js, ppViaGana) y su
// vía es { t: 'evento' }. Ayuda con lo que sale en los niveles del evento (burbujas normales y dobles: su `salta` es el de Saltito). Mismo formato que la región 4 (HAB, DIBUJOS, INFO).
// SOLO EN PRUEBAS (alfa y desarrollo, ppEsPruebas): fuera de ellas PP_COMP_EV es null y nada cambia. Dibujo de repuesto por código, de frente (js/comun/coleccion/pintar-companero.js,
// adorno 'nieve'); el de Yoshi, en img-liso/sl-muneco.png cuando llegue.
'use strict';
const PP_COMP_EV = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({});   // usa las de siempre (saltito)
  const DIBUJOS = f({ muneco: f({ nombre: 'Muñeco de Nieve', color: '#ffffff', color2: '#bfe9ff', pinta: '', fx: f({ salta: 12, golpes: 1 }) }) });
  const INFO = f({ muneco: f({ rar: 'e', pag: 'siempre', hab: 'saltito', via: f({ t: 'evento' }) }) });
  return f({ HAB, DIBUJOS, INFO, DE_EXCLUSIVO: f({ copito: 'muneco' }) });
})() : null;
