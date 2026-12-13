// Fans of Pop · Las VENTANAS de la biblioteca de pops (tarea 708, ADR 422): «¡Pop nuevo!» al volver al camino tras ganar un mundo,
// «¡Tu pop brilla!» con todas las estrellas de su camino y el cofre de cada 5 pops. Salen solas al llegar al camino (ppAlLlegarAlCamino,
// js/comun/pase/pase.js) y, al cerrarlas, el camino sigue con lo que tocara. Lola lo explica la primera vez (PP_TUTO.popNuevo).
'use strict';
const PP_POPS_VENTANAS = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO, V = () => PP_POPS_VISTA;
  const sigue = () => { ppCierra(); ppAlLlegarAlCamino(); };

  // un pop grande que bota, con su nombre
  function grande(id, k = 0) {
    const d = document.createElement('div'); d.className = 'pp-pop-grande';
    d.appendChild(V().muestra(id, 132, false, k));
    d.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(V().nombre(id))}</span>`);
    return d;
  }

  // ¡Pop nuevo! con uno (grande, «¡PONÉRMELO!») o varios (tocar uno para ponértelo)
  function nuevos(ids) {
    J.marcaVistos(ids, 'vistos');
    const varios = ids.length > 1;
    const t = ppAbre(`<h2>${varios ? tr('¡{n} pops nuevos!', { n: ids.length }) : tr('¡Pop nuevo!')}</h2>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila' + (varios ? ' pp-pops-varios' : '');
    ids.forEach((id, k) => {
      const g = grande(id, k);
      if (varios) { g.classList.add('pp-pop-elige'); g.onclick = () => { J.pon(id); play('ppPopTablero', k); sigue(); }; }
      fila.appendChild(g);
    });
    t.appendChild(fila);
    if (varios) t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca uno para ponértelo.')}</p>`);
    else t.appendChild(ppBoton(tr('¡PONÉRMELO!'), 'pp-btn', () => { J.pon(ids[0]); play('ppPopTablero', 3); sigue(); }));
    t.appendChild(ppBoton(tr('LUEGO'), 'pp-btn2', sigue));
    play('ppPremio'); ppVibra([20, 30, 20]);
    ppTutorial('popNuevo');
  }

  function brilla(ids) {
    J.marcaVistos(ids, 'brilloVisto');
    const t = ppAbre(`<h2>${tr('¡Tu pop brilla!')}</h2><p class="pp-sub">${tr('Todas las estrellas de su camino.')}</p>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila';
    ids.forEach((id, k) => fila.appendChild(grande(id, k)));
    t.appendChild(fila);
    t.appendChild(ppBoton(tr('¡QUÉ BONITO!'), 'pp-btn', sigue));
    play('ppPremio');
  }

  // el cofre de pops: su premio y ¡RECOGER!; `luego` repinta lo de debajo (la biblioteca) o sigue en el camino
  function cofre(luego = sigue) {
    const t = ppAbre(`<h2>${tr('¡Cofre de pops!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', 96)}</div>
      <p class="pp-sub">${tr('Por cada {n} pops que consigues.', { n: PP_CFG.pops.cofreCada })}</p>${ppPremioCandyHtml(PP_CFG.pops.cofre, 34)}`);
    t.classList.add('pp-pops-nuevo');
    t.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => { if (J.abreCofre()) { play('ppPremio'); ppVibra([20, 30, 20]); } luego(); }));
  }

  // al llegar al camino: pone la biblioteca al día y enseña lo que haya (una ventana cada vez). Devuelve si abrió una
  function alLlegar() {
    if (!J.activo()) return false;
    J.alDia();
    const E = J.estado(), nuevosIds = R.porVer(E), brillos = R.brilloPorVer(E);
    if (nuevosIds.length) { nuevos(nuevosIds.slice(0, 6)); return true; }   // más de 6: el resto, la próxima vez
    if (brillos.length) { brilla(brillos); return true; }
    if (J.cofres() > 0) { cofre(); return true; }
    return false;
  }

  return Object.freeze({ alLlegar, cofre });
})();
