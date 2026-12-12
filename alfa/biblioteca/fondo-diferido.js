// Fans Of · FONDO_DIFERIDO: las capturas de fondo de las tarjetas de la portada se bajan cuando la tarjeta está a punto de verse, no todas al abrir
// (tarea 490): en la primera visita le quitaban la red a los textos y al idioma. La tarjeta lleva data-fondo="<url>" (atributo(url)) y, una vez
// pintada, vigila(caja) le pone el fondo al acercarse a la pantalla. Sin IntersectionObserver, el fondo se pone ya.
'use strict';
const FONDO_DIFERIDO = (() => {
  const MARGEN = '300px';   // se pide un poco antes de que entre, para que al llegar ya esté
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pon = el => { const url = el.getAttribute('data-fondo'); el.removeAttribute('data-fondo'); if (url) el.style.backgroundImage = `url('${url}')`; };
  let vigia = null;
  const elVigia = () => vigia || (vigia = new IntersectionObserver(entradas => {
    for (const e of entradas) if (e.isIntersecting) { vigia.unobserve(e.target); pon(e.target); }
  }, { rootMargin: MARGEN }));
  // el atributo para la tarjeta (vacío sin captura)
  // la miniatura de una captura (herramientas/minis_capturas.py): biblioteca/capturas/x.jpg → biblioteca/capturas/mini/x.webp; lo que no sea una captura se deja como está
  const miniatura = url => String(url || '').replace(/^(.*\/capturas\/)([^/]+)\.jpg$/i, '$1mini/$2.webp');
  const atributo = url => (url ? ` data-fondo="${esc(url)}"` : '');
  const deCaja = new WeakMap();   // caja → las tarjetas que se vigilan de ella: al repintarla (innerHTML) las viejas ya no están en la página y se sueltan
  // las tarjetas con data-fondo dentro de caja (y la propia caja) reciben su fondo al acercarse
  function vigila(caja) {
    const els = [...(caja.matches && caja.matches('[data-fondo]') ? [caja] : []), ...caja.querySelectorAll('[data-fondo]')];
    if (typeof IntersectionObserver === 'undefined') { els.forEach(pon); return; }
    for (const viejo of deCaja.get(caja) || []) elVigia().unobserve(viejo);
    deCaja.set(caja, els);
    els.forEach(el => elVigia().observe(el));
  }
  return { atributo, miniatura, vigila };
})();
if (typeof module !== 'undefined') module.exports = FONDO_DIFERIDO;
