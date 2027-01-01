// Fans of Pop · «MÁS» Y EL GLOBO del lateral derecho del camino (tarea 739, opción B que eligió Pepins el 09-12-2026; tarea 1085, su boceto
// del 31-12-2026): en la columna (#pp-lateral, ppPintaLateral en js/comun/tienda/ofertas.js) se quedan la raid, el regalo, el pase y el
// evento; lo demás, y lo que no quepa sobre la barra de corazones, sale al tocar el botón naranja «Más» en un globito blanco a su izquierda,
// que se cierra tocando fuera o al elegir uno. Qué se queda y cuántos caben lo dice PP_LATERAL_R (lateral-reglas.js); dónde empieza la barra
// lo avisa el camino en cada fotograma (fijaTope, desde ppPintaMapa en js/comun/camino/mapa.js). Estilo: css/lateral.css.
'use strict';
const PP_LATERAL = (() => {
  const FLECHA = 76, MARGEN = 8;   // lo que ocupa la flechita con su hueco, y el aire que queda sobre la barra de corazones
  let abierto = false, tope = NaN;   // tope: dónde empieza la barra de corazones, en las medidas de #pp-ui (las del lienzo)
  const quitaGlobo = () => { const g = $pp('#pp-lateral-globo'); if (g) g.remove(); };
  function cierra() { if (!abierto) return; abierto = false; quitaGlobo(); }
  // tocar fuera del globo y de la flechita lo cierra
  document.addEventListener('pointerdown', e => { if (abierto && !e.target.closest('#pp-lateral-globo, .pp-lado-flecha')) cierra(); }, true);
  // `sobran`: los botones del globo; si alguno avisa o es un estreno, «Más» lleva su punto rojo o su manita
  function flechita(sobran) {
    const b = document.createElement('button'), lleva = c => (sobran.some(x => x.classList.contains(c)) ? ' ' + c : '');
    b.type = 'button'; b.className = 'pp-lado pp-lado-flecha' + (abierto ? ' pp-abierta' : lleva('pp-nuevo')) + lleva('pp-aviso');
    b.innerHTML = `<i><u></u><u></u><u></u><u></u></i><b>${tr('Más')}</b>`;
    b.onclick = () => { play('select'); abierto = !abierto; ppPintaLateral(); };
    return b;
  }
  function globo(L, sobran, fl) {
    const g = document.createElement('div'); g.id = 'pp-lateral-globo';
    sobran.forEach(b => g.appendChild(b));
    g.addEventListener('click', () => setTimeout(cierra, 0));   // elegir uno lo cierra (después de su propio toque)
    L.parentNode.appendChild(g);
    const abajo = L.offsetTop + fl.offsetTop + fl.offsetHeight;
    g.style.top = Math.max(L.offsetTop, abajo - g.offsetHeight) + 'px';
  }
  // un botón que está a la vista: los packs con reloj empiezan a contar entonces (ppBotonPackReloj)
  const seVe = b => { if (b.ppAlVerse) b.ppAlVerse(); };
  // se llama al final de cada repintado del lateral (cada segundo en el camino)
  function pliega(L) {
    quitaGlobo();
    if (L.hidden) { abierto = false; return; }
    const todos = [...L.children], fijos = todos.filter(b => PP_LATERAL_R.fijo(b.className)), mas = todos.filter(b => !fijos.includes(b));
    const pliegan = mas.length > 1 ? mas : [];   // uno solo se queda en la columna: «Más» ocuparía lo mismo
    pliegan.forEach(b => b.remove());
    const hijos = [...L.children], sitio = tope - MARGEN - L.offsetTop;
    const ver = PP_LATERAL_R.caben(hijos.map(h => h.offsetTop + h.offsetHeight), sitio, FLECHA, pliegan.length > 0);
    const sobran = [...hijos.slice(ver), ...pliegan];
    hijos.slice(0, ver).forEach(seVe);
    if (!sobran.length) { abierto = false; return; }
    if (abierto) sobran.forEach(seVe);
    sobran.forEach(b => b.remove());
    const fl = flechita(sobran); L.appendChild(fl);
    if (abierto) globo(L, sobran, fl);
  }
  const fijaTope = y => { tope = y; };
  return Object.freeze({ pliega, cierra, fijaTope });
})();
