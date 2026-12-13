// Fans Of · PROMO de nuestros juegos: nuestro anuncio enseña la ficha de OTRO juego activo (al azar, nunca el actual) y su botón «Ver juego»
// abre su ficha en la biblioteca de la web. Cada juego solo llama a PROMO.html() y PROMO.enlaza(raiz).
// Los juegos salen del catálogo biblioteca/juegos.json (ADR 198), que se pide una vez al cargar: salen los vivos (sin alfa ni Archivo) y más a menudo los más
// votados; la regla y la validación del catálogo están en promo-reglas.js (ADR 109). Un juego que /gestion → Juegos quita del anuncio no sale (ADR 203).
// Sin catálogo, html() devuelve '' y sale el anuncio de prueba.
'use strict';
const PROMO = (() => {
  const nativa = () => !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  // la biblioteca está dos carpetas por encima del juego (también en /alfa/); en la app de Android, la web de verdad
  const base = () => nativa() ? 'https://fansof.games/' : '../../';
  // el catálogo de juegos: se pide una sola vez, al cargar el script y sin esperar a la cuenta.
  // estado: 'cargando' → 'listo' | 'sin-catalogo' (sin fetch, sin red, 404, JSON que no vale o ningún juego vivo bueno)
  let juegos = [], estado = 'cargando';
  const sinCatalogo = () => { juegos = []; estado = 'sin-catalogo'; };
  const recibe = datos => { juegos = PROMO_REGLAS.catalogo(datos); estado = juegos.length ? 'listo' : 'sin-catalogo'; };
  const pideCatalogo = () => {
    if (typeof fetch !== 'function') { sinCatalogo(); return; }
    estado = 'cargando';
    fetch(base() + 'biblioteca/juegos.json').then(r => { if (!r.ok) throw new Error('catálogo ' + r.status); return r.json(); })
      .then(recibe, sinCatalogo);   // solo la red, el 404 o un JSON roto dejan sin catálogo; un fallo de programación en recibe sale a la caja negra
  };
  pideCatalogo();
  // paso aparte: los candidatos del anuncio, o sea los vivos válidos del catálogo (PROMO_REGLAS.catalogo) que los cambios de /gestion → Juegos dejan anunciar
  // en esta plataforma (JUEGOS_PORTADA.anunciables con las filas de JUEGOS_PORTADA_DATOS, ADR 203); sus ids van luego a PROMO_REGLAS.elige.
  const candidatos = () => {
    const vivos = juegos.map(j => ({ id: j.id, estado: 'vivo', favorito: j.favorito }));
    const si = new Set(JUEGOS_PORTADA.anunciables(vivos, JUEGOS_PORTADA_DATOS.filas(), JUEGOS_PORTADA_DATOS.plataforma()));
    return juegos.filter(j => si.has(j.id));
  };
  // los votos públicos de la portada (solo números): se piden una vez por sesión, la primera vez que hace falta; sin ellos todos pesan igual
  let votos = null, pedidos = false;
  const pideVotos = () => {
    if (pedidos || typeof CUENTA === 'undefined' || !CUENTA.activa) return;
    pedidos = true;
    // sin red o con una respuesta que no es el mapa { id: { puntos, ultimo } }: al azar sin pesos, y se reintenta en el siguiente anuncio
    CUENTA.rpc('votos_destacados', {}).then(d => { if (d && typeof d === 'object' && !Array.isArray(d)) votos = d; else pedidos = false; }).catch(() => { pedidos = false; });
  };
  const elige = () => { pideVotos(); const id = PROMO_REGLAS.elige(candidatos().map(j => j.id), votos, AJUSTES.id, Math.random()); return candidatos().find(j => j.id === id) || null; };
  const escapa = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // el anuncio (vacío si no hay catálogo o no hay otro juego): la ficha del juego para el anuncio propio (tarea 845): un fondo difuminado, el marco con el pase
  // de imágenes (el cartel primero y sus capturas después; nada lo tapa), sus puntos, y debajo el nombre, la marca y el botón «Ver juego». Uno nuevo cada vez.
  // Su aspecto está en core/css/anuncio-propio.css. Sin catálogo (por ejemplo, sin red al abrir el juego) se vuelve a pedir en el siguiente anuncio, como los votos.
  const html = () => {
    if (estado === 'sin-catalogo') pideCatalogo();
    const j = elige(); if (!j) return '';
    const r = `${base()}biblioteca/`, fotos = (j.cartel ? [`${r}anuncios/${j.id}.jpg`] : []).concat(j.capturas.map(c => `${r}capturas/${c}`));
    const sl = fotos.map((f, i) => `<div class="promo-sl${i ? '' : ' on'}" style="background-image:url('${f}')"><img src="${f}" alt="" onerror="this.parentNode.remove()"></div>`).join('');
    const puntos = fotos.length > 1 ? `<div class="promo-puntos">${fotos.map((f, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : '';
    return `<div class="promo-ad" data-promo="${j.id}"><div class="promo-fondo" style="background-image:url('${fotos[0]}')"></div>`
      + `<div class="promo-marco"><div class="promo-pase">${sl}</div></div>${puntos}`
      + `<div class="promo-ficha"><div class="promo-pie"><b>${escapa(j.nombre)}</b>${j.favorito ? '' : `<i class="promo-marca">${tr('PROTOTIPO')}</i>`}</div>`
      + `<a class="promo-ver" href="${base()}#juego-${j.id}" target="_blank" rel="noopener">${tr('Ver juego')}</a></div></div>`;
  };
  // las imágenes pasan solas cada pocos segundos y sus puntos las siguen (si alguna no cargó y se quitó, sobran puntos: se quitan los de más); el pase se para al desaparecer el anuncio
  const pase = a => {
    if (!a.querySelector('.promo-sl.on')) { const f = a.querySelector('.promo-sl'); if (f) f.classList.add('on'); }
    const t = setInterval(() => {
      if (!a.isConnected) { clearInterval(t); return; }
      const l = a.querySelectorAll('.promo-sl'), p = [...a.querySelectorAll('.promo-puntos i')];
      p.slice(l.length).forEach(x => x.remove());
      if (l.length < 2) return;
      const k = [...l].findIndex(x => x.classList.contains('on')), n = (k + 1) % l.length;
      l[k].classList.remove('on'); l[n].classList.add('on');
      p.forEach((x, i) => x.classList.toggle('on', i === n));
    }, 2000);
  };
  // en la app de Android el enlace interno no sirve: se abre en el navegador externo
  const enlaza = raiz => {
    const a = raiz && raiz.querySelector('[data-promo]'); if (!a) return;
    pase(a);
    const ver = a.querySelector('.promo-ver'); if (!ver) return;
    ver.onclick = e => {
      if (typeof play === 'function') play('select');
      if (!nativa()) return;
      e.preventDefault();
      const Br = window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (Br && Br.open) Br.open({ url: ver.href }); else window.open(ver.href, '_system');
    };
  };
  if (typeof hook === 'function') hook('cuenta', pideVotos);   // con la sesión lista, para que ya el primer anuncio salga con sus pesos
  return { elige, html, enlaza, estado: () => estado };
})();
