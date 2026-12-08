// Fans of Armada · adaptadores · ENCAJE: que el juego quepa en la pantalla (ADR 357). El lienzo ya se estira a la caja 16:9 (#stage);
// la capa de la interfaz (#ar-ui) se dibuja a un alto lógico de al menos ALTO píxeles (540) y se encoge entera a la caja, así que en un móvil
// tumbado todo queda dentro, en la misma proporción que en el ordenador. En un móvil de pie sale el aviso de girarlo (la pieza común
// HORIZONTAL de core, ADR 133) y el primer toque pone la pantalla completa fijada en horizontal.
//   AR.encaje.monta({ caja, capa, aviso, tactil })  →  nada; escucha los cambios de tamaño y de giro
//   AR.encaje.escala(ancho, alto)  →  { s, ancho, alto }: la escala de la capa y su tamaño lógico (sin DOM, para las pruebas)
'use strict';
AR.encaje = (() => {
  const ALTO = 540;   // el alto lógico mínimo de la interfaz: por debajo, se encoge entera
  function escala(ancho, alto) {
    const s = Math.min(1, alto / ALTO);
    return { s, ancho: ancho / s, alto: alto / s };
  }
  function ajusta(caja, capa) {
    const r = caja.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const e = escala(r.width, r.height);
    capa.style.setProperty('--ar-s', String(e.s));
    capa.style.setProperty('--ar-w', `${e.ancho}px`);
    capa.style.setProperty('--ar-h', `${e.alto}px`);
  }
  function monta({ caja, capa, aviso, tactil }) {
    const rehaz = () => ajusta(caja, capa);
    rehaz();
    window.addEventListener('resize', rehaz);
    window.addEventListener('orientationchange', () => setTimeout(rehaz, 200));
    if (typeof ResizeObserver === 'function') new ResizeObserver(rehaz).observe(caja);
    // el aviso de girar, con sus frases de ahora (dependen del idioma y de si se puede fijar el giro): al montar y a cada cambio de tamaño
    const avisa = () => {
      if (!aviso) return;
      const [a, b] = HORIZONTAL.lineas();
      aviso.replaceChildren(Object.assign(document.createElement('b'), { textContent: a }), Object.assign(document.createElement('span'), { textContent: b }));
    };
    avisa();
    window.addEventListener('resize', avisa);
    // en el móvil, el primer toque pone la pantalla completa y la fija tumbada (solo se puede dentro de un gesto del jugador); si después
    // el jugador sale de ella, no se le vuelve a meter, salvo con el móvil de pie (el aviso pide tocar para jugar en horizontal)
    let pedida = false;
    if (tactil) {
      window.addEventListener('pointerup', () => {
        if (HORIZONTAL.enCompleta() || (pedida && !HORIZONTAL.deCanto())) return;
        pedida = true;
        HORIZONTAL.fijar({ siempre: true });
      });
    }
  }
  return Object.freeze({ ALTO, escala, monta });
})();
