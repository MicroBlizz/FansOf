// Fans Of · LA PORTADA NUEVA · «Tú decides cuál terminamos» a la vista (tarea 1076, ADR 496): los prototipos de LOS MÁS PEDIDOS (los elige agrupar.js con los votos del
// servidor) con su dibujo; al tocarlos se abre su ficha, donde se vota. Sin votos, la sección no sale.
'use strict';
(() => {
  const caja = document.getElementById('pg-votados'); if (!caja) return;   // portada de siempre
  const deTarjeta = s => {
    const id = s.id.slice(2), a = document.createElement('a'), im = document.createElement('img'), n = document.createElement('b');
    a.href = '#juego-' + id;
    im.alt = ''; im.loading = 'lazy'; im.width = 1280; im.height = 720;
    im.onerror = () => { im.onerror = null; im.src = 'biblioteca/capturas/' + s.dataset.capturas.split(' ')[0]; };   // el prototipo aún no tiene cartel
    im.src = `biblioteca/anuncios/${id}.jpg`;
    n.textContent = s.querySelector('h2').textContent;
    a.append(im, n);
    return a;
  };
  const pinta = () => {
    const tarjetas = [...document.querySelectorAll('#mas-pedidos section.game')];
    caja.replaceChildren(...tarjetas.map(deTarjeta));
    document.getElementById('votacion').hidden = !tarjetas.length;
  };
  // LOS MÁS PEDIDOS se crea al llegar los votos y se rehace si /gestion cambia la portada
  new MutationObserver(pinta).observe(document.getElementById('biblioteca'), { childList: true });
  pinta();
})();
