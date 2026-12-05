// Fans of Pop · CARRERA DE GLOBOS (ventana; tarea 125, ADR 309, boceto B elegido por Pepins el 05-12-2026): el botón del lateral del
// camino y la ventana: arriba el cielo con tu globo y tus 4 vecinos en grande; debajo la clasificación de los 10; pegatinas de ánimo,
// ¡A JUGAR! y Lola narrando. Al acabar, el podio de galletas y la cesta de picnic con el premio. Estilo: css/carrera.css.
'use strict';
const PP_CARRERA_VISTA = (() => {
  const J = () => PP_CARRERA_JUEGO, R = PP_CARRERA;
  const COLORES = ['celeste', 'amarillo', 'menta', 'naranja', 'rosa'];
  // las pegatinas de ánimo, dibujadas en SVG (sin emojis)
  const PEGATINAS = Object.freeze({
    corazon: '<path d="M24 41 8 25a9 9 0 0 1 16-11 9 9 0 0 1 16 11z" fill="#ff5fae"/>',
    estrella: '<path d="m24 6 5.5 11.5 12.5 1.8-9 8.8 2.1 12.5L24 34.7 12.9 40.6 15 28.1l-9-8.8 12.5-1.8z" fill="#ffc83a"/>',
    risa: '<circle cx="24" cy="24" r="17" fill="#ffd64a"/><circle cx="18" cy="20" r="2.6" fill="#7a2f6b"/><circle cx="30" cy="20" r="2.6" fill="#7a2f6b"/><path d="M16 27q8 9 16 0" stroke="#7a2f6b" stroke-width="3" fill="none" stroke-linecap="round"/>',
    flor: '<g fill="#9fd8ff"><circle cx="24" cy="13" r="7"/><circle cx="35" cy="22" r="7"/><circle cx="31" cy="35" r="7"/><circle cx="17" cy="35" r="7"/><circle cx="13" cy="22" r="7"/></g><circle cx="24" cy="25" r="6" fill="#ffd64a"/>',
  });
  const pegatina = (k, px) => `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true">${PEGATINAS[k]}</svg>`;

  const nombre = id => (id === 'tu' ? tr('Tú') : tr((J().empleado(id) || { nombre: id }).nombre));
  const dibujo = id => (id === 'tu' ? 'sl-' + ((PP_P && PP_P.equipo && PP_P.equipo[0]) || 'bunny') : 'sl-' + ((J().empleado(id) || { dibujo: 'becario' }).dibujo));
  const color = (C, id) => (id === 'tu' ? 'rosa' : COLORES[C.estado.ids.indexOf(id) % 4]);
  const chapa = id => (id === 'tu' ? '' : ` <b class="pp-carrera-ceo">${tr('CEO')}</b>`);

  // un globo del cielo: el globo de la Feria, el compañero colgando y su nombre
  function globo(C, fila, k) {
    const el = document.createElement('div');
    el.className = 'pp-carrera-globo' + (fila.id === 'tu' ? ' pp-tu' : '');
    el.style.left = (3 + k * 19.5) + '%';
    el.style.bottom = (2 + (fila.puntos / R.REGLAS.meta) * 38) + '%';
    el.innerHTML = ppFeriaGloboHtml(color(C, fila.id));
    el.appendChild(ppMiniatura(dibujo(fila.id), fila.id === 'tu' ? 64 : 52));
    el.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${nombre(fila.id)}</span>`);
    el.dataset.id = fila.id;
    return el;
  }
  function cielo(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cielo';
    caja.innerHTML = `<div class="pp-carrera-nube"><span class="pp-carrera-tarta"></span>${tr('¡Merienda en la nube!')} · ${R.REGLAS.meta}</div>`;
    const ver = R.vecinos(clasif);
    ver.forEach((id, k) => caja.appendChild(globo(C, clasif.find(x => x.id === id), k)));
    return caja;
  }
  // la clasificación de los 10, con la barra de cada uno; los 5 primeros con el número naranja (premio)
  function lista(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lista';
    for (const x of clasif) {
      const fila = document.createElement('div');
      fila.className = 'pp-carrera-fila' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-premio' : '');
      fila.innerHTML = `<span class="pp-carrera-num">${x.puesto}</span>`;
      fila.appendChild(ppMiniatura(dibujo(x.id), 28));
      fila.insertAdjacentHTML('beforeend', `<span class="pp-carrera-quien">${nombre(x.id)}${chapa(x.id)}</span>`
        + `<span class="pp-carrera-barra"><i style="width:${(x.puntos / R.REGLAS.meta) * 100}%"></i></span><span class="pp-carrera-pts">${x.puntos}/${R.REGLAS.meta}</span>`);
      caja.appendChild(fila);
    }
    return caja;
  }
  // Lola, abajo, con su frase
  function lola(texto) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lola';
    caja.appendChild(ppMiniatura('sl-lola', 60));
    caja.insertAdjacentHTML('beforeend', `<p>${texto}</p>`);
    return caja;
  }
  const frase = (C, clasif) => {
    const r = PP_CARRERA_NARRA.dice({ clasif, ultimos: C.ultimos || [], fin: J().fin(), nombre: id => nombre(id), excusas: PP_CARRERA_DATOS.EXCUSAS.map(e => tr(e)) });
    return tr(r.t, r.v);
  };
  // las pegatinas: al tocar una, vuela hasta un rival de los que se ven y Lola dice que le ha gustado
  function animo(t, C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-animo';
    caja.innerHTML = `<span>${tr('Ánimo:')}</span>`;
    for (const k of Object.keys(PEGATINAS)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-pegatina'; b.innerHTML = pegatina(k, 30);
      b.setAttribute('aria-label', tr('Mandar ánimo'));
      b.onclick = () => manda(t, k);
      caja.appendChild(b);
    }
    return caja;
  }
  function manda(t, k) {
    const rivales = [...t.querySelectorAll('.pp-carrera-globo:not(.pp-tu)')];
    if (!rivales.length) return;
    play('ppPop', 0);
    const g = rivales[Math.floor(Math.random() * rivales.length)];
    const p = document.createElement('span'); p.className = 'pp-carrera-vuela'; p.innerHTML = pegatina(k, 34);
    g.appendChild(p); setTimeout(() => p.remove(), 1400);
    const txt = t.querySelector('.pp-carrera-lola p');
    if (txt) txt.textContent = tr('¡A {nombre} le ha encantado!', { nombre: nombre(g.dataset.id) });
  }
  // el final: podio de galletas con los 3 primeros de la clasificación y la cesta de picnic con tu premio
  function podio(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-podio';
    const tres = clasif.slice(0, 3).map(x => x.id), orden = [1, 0, 2];
    for (const k of orden) {
      if (!tres[k]) continue;
      const g = document.createElement('div'); g.className = 'pp-carrera-galleta pp-p' + (k + 1);
      g.appendChild(ppMiniatura(dibujo(tres[k]), k ? 52 : 64));
      g.insertAdjacentHTML('beforeend', `<span class="pp-carrera-galleta-base">${k + 1}</span><span class="pp-carrera-nombre">${nombre(tres[k])}</span>`);
      caja.appendChild(g);
    }
    return caja;
  }
  function cesta(p) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cesta';
    const cosas = [p.monedas ? ppMonedasHtml(p.monedas, 26) : ''];
    for (const k in p.ayudas) cosas.push(`<span class="pp-precio">${ppIconoAyuda(k, 26)}${p.ayudas[k]}</span>`);
    caja.innerHTML = `<div class="pp-carrera-cesta-dentro">${cosas.join(' ')}</div><span class="pp-carrera-asa"></span><span class="pp-carrera-mimbre"></span>`;
    return caja;
  }
  function final(t, C, clasif) {
    t.appendChild(podio(clasif));
    const F = J().fin();
    if (F.premio) t.appendChild(cesta(F.premio));
    const texto = F.premio ? tr('¡RECOGER!') : tr('¡OTRA CARRERA!');
    t.appendChild(ppBoton(texto, 'pp-btn pp-carrera-jugar', () => {
      const p = J().recoge();
      if (p) { play('ppVictoria'); PP_FERIA_LIENZO.estallaEn(t.querySelector('.pp-carrera-cesta'), 60); }
      setTimeout(() => { if (!$pp('#pp-modal').hidden) abre(); }, p ? 900 : 0);
      ppPintaLateral(); ppRefrescaTodo();
    }));
  }
  // el saltito con confeti de tu globo si has adelantado puestos desde la última vez
  function saltito(t, C, puesto) {
    const antes = C.visto && C.visto.puesto;
    if (antes && puesto < antes) {
      const g = t.querySelector('.pp-carrera-globo.pp-tu');
      if (g) { g.classList.add('pp-salta'); setTimeout(() => PP_FERIA_LIENZO.estallaEn(g, 40), 250); }
    }
    J().vio(puesto);
  }
  function abre() {
    const C = J().alDia(), clasif = R.clasificacion(C.estado), tu = clasif.find(x => x.id === 'tu');
    const t = ppAbre(`<h2>${tr('¡Carrera de globos!')}</h2><p class="pp-carrera-info">${tr('Carrera {n} · premio a los 5 primeros', { n: C.estado.numero })}`
      + ` · ${tr('premios hoy {c}/{t}', { c: J().cobradasHoy(), t: R.REGLAS.topeDia })}</p>`, true);
    t.classList.add('pp-ventana-carrera');
    const zona = C.fin ? document.createElement('div') : cielo(C, clasif);
    t.appendChild(zona);
    if (C.fin) final(t, C, clasif);
    t.appendChild(lista(C, clasif));
    if (!C.fin) {
      t.appendChild(animo(t, C, clasif));
      t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn pp-carrera-jugar', () => { ppCierra(); ppPintaLateral(); ppEntra(); }));
    }
    t.appendChild(lola(frase(C, clasif)));
    PP_FERIA_LIENZO.pon(t);   // el confeti de la Feria: estalla al tocar y en el saltito (js/comun/feria/feria-fiesta-lienzo.js)
    ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
    if (!C.fin) saltito(t, C, tu.puesto);
    ppTutorial('carrera');   // Lola lo explica la primera vez (js/comun/pantallas/lola.js)
  }
  // el botón del lateral del camino (js/comun/tienda/ofertas.js): tu puesto y aviso si hay premio por recoger
  function botonLateral(L) {
    if (!J().abierta()) return;
    const C = J().alDia(), tu = R.clasificacion(C.estado).find(x => x.id === 'tu');
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-carrera' + (C.fin ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-carrera-icono">${ppFeriaGloboHtml('rosa')}</span><b>${C.fin ? tr('¡Meta!') : tr('{p}.º', { p: tu.puesto })}</b>`;
    b.onclick = () => { play('select'); abre(); };
    L.appendChild(b);
  }
  return Object.freeze({ abre, botonLateral });
})();
