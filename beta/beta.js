// Fans Of · PRUEBA CERRADA EN ANDROID (web/beta/index.html) · pinta una tarjeta por juego con prueba abierta en Google Play, con sus tres pasos.
// Lee ../biblioteca/juegos.json (el catálogo, ADR 198) y deja la lista y los textos a beta-reglas.js (BETA_REGLAS). Todo se pinta con DOM (textContent), sin armar HTML con los datos.
// Sin ningún juego o sin red, un aviso corto en vez de la página vacía. beta/#<id> lleva a la tarjeta de ese juego (la portada enlaza beta/#pop).
// Se carga al final del <body>, detrás de idioma-pagina.js: al cambiar de idioma en el menú vuelve a pintar (window.pagIdioma).
'use strict';
(() => {
  const R = BETA_REGLAS, cont = document.getElementById('juegos');
  let catalogo = null, fallo = false;
  const nodo = (etiqueta, clase, txt) => { const e = document.createElement(etiqueta); if (clase) e.className = clase; if (txt !== undefined) e.textContent = txt; return e; };
  const frase = (e, clave, idioma) => { for (const t of R.trozos(R.texto(clave, idioma))) e.append(t.negrita ? nodo('b', '', t.texto) : document.createTextNode(t.texto)); return e; };

  function paso(p, idioma) {
    const li = nodo('li'), boton = nodo('a', 'boton' + (p.boton ? ' ' + p.boton : ''), R.texto(p.clave + '-b', idioma));
    boton.href = p.href; boton.target = '_blank'; boton.rel = 'noopener';
    li.append(nodo('b', '', R.texto(p.clave, idioma)), frase(nodo('p'), p.clave + '-d', idioma), boton);
    return li;
  }
  function tarjeta(t, idioma) {
    const s = nodo('section', 'juego'), cab = nodo('div', 'cab'), quien = nodo('div'), lista = nodo('ol', 'pasos');
    s.id = t.id;
    if (t.icono) { const im = nodo('img'); im.src = t.icono; im.alt = ''; cab.append(im); }
    quien.append(nodo('b', '', t.nombre), nodo('small', '', R.texto('abierta', idioma)));
    cab.append(quien);
    for (const p of t.pasos) lista.append(paso(p, idioma));
    s.append(cab, lista);
    return s;
  }
  function pinta(idioma) {
    if (!catalogo && !fallo) return;
    const lista = fallo ? [] : R.tarjetas(catalogo);
    cont.replaceChildren(...(lista.length ? lista.map(t => tarjeta(t, idioma)) : [nodo('p', 'aviso', R.texto(fallo ? 'error' : 'vacio', idioma))]));
    const destino = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (destino && destino.classList.contains('juego')) destino.scrollIntoView();
  }
  const idiomaAhora = v => IDIOMA_WEB.cual(v === undefined ? IDIOMA_WEB.elegido() : v);
  const previo = window.pagIdioma;
  window.pagIdioma = v => { if (previo) previo(v); pinta(idiomaAhora(v)); };

  fetch('../biblioteca/juegos.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(c => { catalogo = c; }, () => { fallo = true; })
    .then(() => pinta(idiomaAhora()));
})();
