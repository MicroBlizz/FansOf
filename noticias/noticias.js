// Fans Of · NOTICIAS: la última nota de cada juego oficial, del mismo novedades/resumen.json que usa la ventana Novedades de la portada
// (publicar.py lo rehace con lo que de verdad está publicado). Se pinta en los dos idiomas; idioma-pagina.js enseña el que toca.
'use strict';
(() => {
  const JUEGOS = [['g-pop', 'Fans of Pop', 'pop'], ['g-rumble', 'Fans of Rumble', 'rumble'], ['g-rouflage', 'Fans of Rouflage', 'rouflage'], ['g-karts', 'Fans of Karts', 'karts']];
  const ROTULOS = { es: { version: 'versión', jugar: 'JUGAR', fallo: 'No se han podido cargar las noticias. Prueba a recargar la página.' },
    en: { version: 'version', jugar: 'PLAY', fallo: 'The news could not be loaded. Try reloading the page.' } };
  // Las notas son HTML nuestro (el NEWS de cada juego, con negritas)
  const lista = (notas, clase) => (notas && notas.length ? `<ul${clase}>${notas.map(n => `<li>${n}</li>`).join('')}</ul>` : '');
  function html(resumen, ingles, idioma) {
    const r = ROTULOS[idioma];
    return JUEGOS.map(([id, nombre, carpeta]) => {
      const j = resumen.juegos[id];
      if (!j || !j.ultima) return '';
      const traduce = n => (idioma === 'en' && ((ingles[id] && ingles[id][n]) || (ingles['*'] && ingles['*'][n]))) || n;   // «*»: las frases que llevan varios juegos
      return `<section><h2>${nombre}</h2><small>${r.version} ${j.ver}</small>${lista((j.ultima.real || []).map(traduce), '')}${lista((j.ultima.joke || []).map(traduce), ' class="broma"')}`
        + `<p><a class="boton ol" href="../games/${carpeta}/">${r.jugar}</a></p></section>`;
    }).join('');
  }
  const pide = ruta => fetch(ruta, { cache: 'no-store' }).then(r => (r.ok ? r.json() : Promise.reject(new Error(ruta + ': ' + r.status))));
  const cajas = () => document.querySelectorAll('[data-idioma-noticias]');
  Promise.all([pide('../novedades/resumen.json'), pide('../novedades/resumen-en.json').catch(e => { console.warn('Noticias: sin inglés, las notas salen en español', e); return {}; })])
    .then(([resumen, ingles]) => { for (const c of cajas()) c.innerHTML = html(resumen, ingles, c.dataset.idiomaNoticias); })
    .catch(e => { console.error(e); for (const c of cajas()) c.textContent = ROTULOS[c.dataset.idiomaNoticias].fallo; });
})();
