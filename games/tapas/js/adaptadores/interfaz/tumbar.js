// Fans Of Tapas · adaptador · TUMBAR DE VERDAD: en un móvil que lo permita (Android), al primer toque el juego pasa a pantalla completa y
// deja el móvil bloqueado tumbado, para que el teclado salga igual que el juego. Donde no se puede (iPhone) sigue girándose solo el dibujo.
// Con el teclado abierto queda poco alto: la casilla del nombre sube arriba.
'use strict';
FT.creaTumbar = (raiz, { alSalir }) => {
  const resenas = raiz.querySelector('#ft-resenas'), giro = screen.orientation;
  const puede = () => !!(document.documentElement.requestFullscreen && giro && giro.lock) && matchMedia('(pointer: coarse)').matches;
  async function tumba() {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await giro.lock('landscape');
    } catch (e) { console.warn('Tapas: el móvil no deja tumbar la pantalla', e); }
  }
  raiz.addEventListener('click', e => { if (e.isTrusted && !document.fullscreenElement && e.target.closest('button') && puede()) tumba(); });
  // si el móvil saca el juego de la pantalla completa (atrás, un deslizamiento), no se pierde la partida
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) alSalir(); });
  const escribe = si => resenas.classList.toggle('ft-escribiendo', si);
  raiz.addEventListener('focusin', e => { if (e.target.matches('input') && document.fullscreenElement) escribe(true); });
  // al soltar la casilla se espera un momento: el toque en «Abrir mi bar» tiene que llegar antes de que todo vuelva a su sitio
  raiz.addEventListener('focusout', e => { if (e.target.matches('input')) setTimeout(() => escribe(raiz.contains(document.activeElement) && document.activeElement.matches('input')), 250); });
  raiz.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
};
