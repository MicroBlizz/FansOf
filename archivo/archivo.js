// Fans Of · EL ARCHIVO (/archivo/, tarea 925): los juegos parados, con por qué lo están, JUGAR y su ficha, donde se vota si vuelven. Salen del catálogo (biblioteca/juegos-datos.js).
'use strict';
(() => {
  const ficha = j => `<article class="lj-juego" style="--wc:${esc(j.color)}"><img src="${esc(j.captura)}" alt="" loading="lazy">
    <div><h2>${esc(t(j.nombre))}</h2><p>${esc(t(j.archivo))}</p>
      <p class="lj-botones"><a class="lj-jugar" href="${esc(j.jugar)}">${esc(t('JUGAR'))}</a><a class="lj-enlace" href="${esc(j.ficha)}">${esc(t('Ver ficha y votar'))}</a></p></div></article>`;
  const aviso = texto => { const a = document.getElementById('lj-aviso'); a.textContent = t(texto); a.hidden = false; };
  // se pinta con el código ya corrido: así el diccionario del idioma ya está
  const pinta = () => JUEGOS_DATOS.lista().then(juegos => {
    const parados = juegos.filter(j => j.seccion === 'archivo');
    document.getElementById('lj-lista').innerHTML = parados.map(ficha).join('');
    document.getElementById('lj-aviso').hidden = true;
    if (!parados.length) aviso('Ahora mismo no hay ningún juego archivado.');
  }).catch(e => { console.error('archivo: no ha llegado el catálogo', e); aviso('No hemos podido traer los juegos. Recarga la página.'); });
  PUERTA_CARGA.alCodigo(pinta);
  JUEGOS_PORTADA_DATOS.alCambiar(pinta);   // los cambios de /gestion → Juegos pueden llegar después del catálogo
})();
