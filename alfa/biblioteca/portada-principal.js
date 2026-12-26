// Fans Of · LA PORTADA CORTA (tarea 1001): esconde el destacado y la biblioteca hasta que se piden (botón o enlace) y pinta las últimas novedades
// de los juegos principales. Reglas, en portada-principal-regla.js; estilo, en portada-principal.css. Sin JavaScript se ve todo.
'use strict';
(() => {
  const raiz = document.documentElement, boton = document.getElementById('pp-todos');
  const abrir = () => {
    if (!raiz.classList.contains('portada-corta')) return;
    raiz.classList.remove('portada-corta');
    boton.setAttribute('aria-expanded', 'true');
    boton.hidden = true;
    window.dispatchEvent(new Event('resize'));   // el carrusel y las filas se midieron escondidos
  };
  raiz.classList.add('portada-corta');
  if (PORTADA_PRINCIPAL_REGLA.abre(location.hash)) abrir();
  boton.addEventListener('click', () => { abrir(); document.getElementById('destacado').scrollIntoView(); });
  // en captura: antes de que el propio enlace intente bajar hasta un apartado escondido
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && PORTADA_PRINCIPAL_REGLA.abre(a.getAttribute('href'))) abrir();
  }, true);
  document.addEventListener('portada:abrir', abrir);   // las guías de CrazyBunny señalan cosas de la biblioteca
  window.addEventListener('hashchange', () => { if (PORTADA_PRINCIPAL_REGLA.abre(location.hash)) abrir(); });

  const ingles = NUCLEO.idioma === 'en';
  if (ingles) document.querySelectorAll('img[data-en-src]').forEach(i => { i.src = i.dataset.enSrc; });
  const trae = ruta => fetch(ruta).then(r => { if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json(); });
  Promise.all([trae('novedades/resumen.json'), trae('novedades/fechas.json'), ingles ? trae('novedades/resumen-en.json') : null])
    .then(([resumen, fechas, en]) => {
      const notas = PORTADA_PRINCIPAL_REGLA.novedades(resumen, fechas, en);
      if (!notas.length) return;
      document.getElementById('pp-novedades').replaceChildren(...notas.map(n => {
        const p = document.createElement('p'), b = document.createElement('b');
        b.textContent = `Fans of ${n.juego[0].toUpperCase()}${n.juego.slice(1)} · `;
        p.translate = false;
        p.append(b, n.texto);
        return p;
      }));
      document.getElementById('lo-ultimo').hidden = false;
    })
    .catch(e => console.warn('portada: no se han podido pintar las novedades', e));
})();
