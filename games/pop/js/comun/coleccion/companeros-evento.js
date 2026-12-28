// Fans of Pop · COMPAÑERO DEL MUNDO DE NIEVE (datos; tarea 857, evento de Navidad): el muñeco de nieve del tramo 50 (su exclusivo es 'companero:copito'; el id del compañero es
// `muneco` porque Copito ya es un amigo del Jardín). No se rescata, ni sale en cofres nuevos, ni en tienda: lo da el evento (js/comun/evento/evento-catalogo.js, ppViaGana) y su
// vía es { t: 'evento' }. Ayuda con lo que sale en los niveles del evento (burbujas normales y dobles: su `salta` es el de Saltito). Mismo formato que la región 4 (HAB, DIBUJOS, INFO).
// Dibujo de repuesto por código, de frente (js/comun/coleccion/pintar-companero.js,
// adorno 'nieve'); el de Yoshi, en img-liso/sl-muneco.png cuando llegue.
'use strict';
const PP_COMP_EV = (() => {
  const f = Object.freeze;
  // la Bola de nieve (tarea 1024, idea de Pepins: con Saltito se quedaba flojo): revienta `bola` burbujas juntas cada `salta` pops (con 5 estrellas,
  // cada 9: ADELANTO de coleccion.js). De momento solo en pruebas; fuera, Saltito. `golpes` es lo que usan los consejos para comparar
  const BOLA = typeof ppEsPruebas === 'function' && ppEsPruebas();
  const HAB = f(BOLA ? { bolanieve: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Cada 12 pops lanza una bola que hace pop en 4 burbujas juntas. Con 5 estrellas, cada 9.' }) } : {});
  const DIBUJOS = f({ muneco: f({ nombre: 'Muñeco de Nieve', color: '#ffffff', color2: '#bfe9ff', pinta: '', fx: f(BOLA ? { salta: 12, golpes: 4, bola: 1 } : { salta: 12, golpes: 1 }) }) });
  const INFO = f({ muneco: f({ rar: 'e', pag: 'siempre', hab: BOLA ? 'bolanieve' : 'saltito', via: f({ t: 'evento' }) }) });
  return f({ HAB, DIBUJOS, INFO, DE_EXCLUSIVO: f({ copito: 'muneco' }) });
})();
