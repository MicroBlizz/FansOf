// Fans of Pop · LA FLECHITA Y EL GLOBO del lateral derecho del camino (tarea 739, opción B que eligió Pepins el 09-12-2026): si los botones
// del lateral (#pp-lateral, ppPintaLateral en js/comun/tienda/ofertas.js) bajarían hasta la barra de corazones y la de compañeros, los que no
// caben salen de la columna y en su sitio queda una flechita rosa con cuántos son; al tocarla, salen en un globito blanco a su izquierda, que
// se cierra tocando fuera o al elegir uno. Cuántos caben lo dice PP_LATERAL_R (lateral-reglas.js); dónde empieza la barra lo avisa el camino
// en cada fotograma (fijaTope, desde ppPintaMapa en js/comun/camino/mapa.js). Estilo: css/lateral.css.
'use strict';
const PP_LATERAL = (() => {
  const FLECHA = 76, MARGEN = 8;   // lo que ocupa la flechita con su hueco, y el aire que queda sobre la barra de corazones
  let abierto = false, tope = NaN;   // tope: dónde empieza la barra de corazones, en las medidas de #pp-ui (las del lienzo)
  const quitaGlobo = () => { const g = $pp('#pp-lateral-globo'); if (g) g.remove(); };
  function cierra() { if (!abierto) return; abierto = false; quitaGlobo(); }
  // tocar fuera del globo y de la flechita lo cierra
  document.addEventListener('pointerdown', e => { if (abierto && !e.target.closest('#pp-lateral-globo, .pp-lado-flecha')) cierra(); }, true);
  function flechita(n) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-lado pp-lado-flecha' + (abierto ? ' pp-abierta' : '');
    b.setAttribute('aria-label', tr('Más'));
    b.innerHTML = `<i></i><em>+${n}</em>`;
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
  // se llama al final de cada repintado del lateral (cada segundo en el camino)
  function pliega(L) {
    quitaGlobo();
    if (L.hidden) { abierto = false; return; }
    const hijos = [...L.children], sitio = tope - MARGEN - L.offsetTop;
    const ver = PP_LATERAL_R.caben(hijos.map(h => h.offsetTop + h.offsetHeight), sitio, FLECHA);
    if (ver >= hijos.length) { abierto = false; return; }
    const sobran = hijos.slice(ver);
    sobran.forEach(b => b.remove());
    const fl = flechita(sobran.length); L.appendChild(fl);
    if (abierto) globo(L, sobran, fl);
  }
  const fijaTope = y => { tope = y; };
  return Object.freeze({ pliega, cierra, fijaTope });
})();
