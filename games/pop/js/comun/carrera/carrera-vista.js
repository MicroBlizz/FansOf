// Fans of Pop · CARRERA DE GLOBOS (ventana; tarea 125, ADR 309, boceto B elegido por Pepins el 05-12-2026): el botón del lateral del
// camino y la ventana: arriba el cielo con tu globo y tus 4 vecinos en grande; debajo la clasificación de los 10; pegatinas de ánimo,
// ¡A JUGAR! y Lola narrando. Pantalla completa (tarea 866, opción D de Pepins, 13-12-2026): arriba una tira con los 5 primeros (solo los que
// cobran premio, Pepins 16-12-2026) con su puesto, sus puntos y el premio que se llevarían (Pepins, 14-12-2026), y el cielo con tus vecinos en grande. Al acabar, el podio de galletas y la cesta de picnic con el premio. Estilo: css/carrera.css.
// Dibujos de Yoshi (img-liso/ca-*, elegidos por Pepins el 05-12-2026; herramientas/comfyui/pop/pedidos_carrera.py); los globos son los de la Feria.
'use strict';
const PP_CARRERA_VISTA = (() => {
  const J = () => PP_CARRERA_JUEGO, R = PP_CARRERA;
  const COLORES = ['celeste', 'amarillo', 'menta', 'naranja', 'rosa'];
  // un dibujo de Yoshi de la carrera (img-liso/ca-<k>.png)
  const dibujoCa = (k, clase, px) => `<img class="${clase}" src="${ppDibujoRuta('ca-' + k)}" alt=""${px ? ` style="width:${px}px"` : ''}>`;
  // las pegatinas de ánimo
  const PEGATINAS = Object.freeze(['corazon', 'estrella', 'risa', 'flor']);
  const pegatina = (k, px) => dibujoCa('peg-' + k, 'pp-carrera-peg', px);

  const nombre = id => (id === 'tu' ? tr('Tú') : tr((J().empleado(id) || { nombre: id }).nombre));
  const dibujo = id => (id === 'tu' ? 'sl-' + ((PP_P && PP_P.equipo && PP_P.equipo[0]) || 'bunny') : 'sl-' + ((J().empleado(id) || { dibujo: 'becario' }).dibujo));
  const color = (C, id) => (id === 'tu' ? 'rosa' : COLORES[C.estado.ids.indexOf(id) % 4]);
  const chapa = id => (id === 'tu' ? '' : ` <b class="pp-carrera-ceo">${tr('CEO')}</b>`);

  // un globo del cielo: el globo de la Feria, el compañero colgando y su nombre
  const subida = fila => (1 + (fila.puntos / R.REGLAS.meta) * 50) + '%';
  // `desde` (solo en tu globo): los puntos que tenías la última vez que miraste; el globo sale de ahí y sube hasta su sitio
  function globo(C, fila, k, desde) {
    const el = document.createElement('div');
    el.className = 'pp-carrera-globo' + (fila.id === 'tu' ? ' pp-tu' : '');
    el.style.left = (3 + k * 19.5) + '%';
    el.style.bottom = desde == null ? subida(fila) : subida({ puntos: desde });
    if (desde != null) {
      el.classList.add('pp-sube');
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.bottom = subida(fila); }));
    }
    el.innerHTML = ppFeriaGloboHtml(color(C, fila.id));
    el.appendChild(ppMiniatura(dibujo(fila.id), fila.id === 'tu' ? 84 : 68));
    el.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${nombre(fila.id)}</span>`);
    el.dataset.id = fila.id;
    return el;
  }
  function cielo(C, clasif, desde) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cielo';
    caja.innerHTML = `<div class="pp-carrera-nube">${dibujoCa('nube', 'pp-carrera-nube-img')}<span>${tr('¡Merienda en la nube!')} · ${R.REGLAS.meta}</span></div>`;
    const ver = R.vecinos(clasif);
    ver.forEach((id, k) => caja.appendChild(globo(C, clasif.find(x => x.id === id), k, id === 'tu' ? desde : null)));
    return caja;
  }
  // el premio de un puesto, grande y en columna: las monedas y, justo debajo, el regalo con sus ayudas (salen al azar al cobrar)
  function premioHtml(puesto) {
    const P = R.PREMIOS[puesto - 1];
    if (!P) return '';
    return `<span class="pp-carrera-premio"><span>${ppIcono('i-moneda', 22)}${P.monedas}</span>${P.ayudas ? `<span class="pp-carrera-regalo">${ppIcono('i-regalo', 22)}x${P.ayudas}</span>` : ''}</span>`;
  }
  // qué puede traer el regalo: una ayuda al azar de estas
  function queTrae() {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-trae';
    caja.innerHTML = `<span>${tr('El regalo trae una ayuda al azar:')}</span>` + R.AYUDAS.map(k => ppIconoAyuda(k, 26)).join('');
    return caja;
  }
  // la tira de arriba: solo los 5 primeros (los que cobran premio), con su puesto, sus puntos y su premio; el resto, en la lista del final
  function tira(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-tira';
    for (const x of clasif.slice(0, R.REGLAS.premiados)) {
      const c = document.createElement('div');
      c.className = 'pp-carrera-cara' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      c.innerHTML = `<b>${tr('{p}.º', { p: x.puesto })}</b>`;
      c.appendChild(ppMiniatura(dibujo(x.id), 30));
      c.insertAdjacentHTML('beforeend', `<span>${x.puntos}/${R.REGLAS.meta}</span>${premioHtml(x.puesto)}`);
      caja.appendChild(c);
    }
    return caja;
  }
  // la clasificación de los 10, con la barra de cada uno; los 5 primeros con el número naranja (premio)
  function lista(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lista';
    for (const x of clasif) {
      const fila = document.createElement('div');
      fila.className = 'pp-carrera-fila' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      fila.innerHTML = `<span class="pp-carrera-num">${x.puesto}</span>`;
      fila.appendChild(ppMiniatura(dibujo(x.id), 28));
      fila.insertAdjacentHTML('beforeend', `<span class="pp-carrera-quien">${nombre(x.id)}${chapa(x.id)}</span>`
        + `<span class="pp-carrera-barra"><i style="width:${(x.puntos / R.REGLAS.meta) * 100}%"></i></span><span class="pp-carrera-pts">${x.puntos}/${R.REGLAS.meta}</span>`);
      caja.appendChild(fila);
    }
    return caja;
  }
  // el botón del podio (en el cielo, arriba a la izquierda): abre y cierra encima del cielo la clasificación entera
  function botonPodio(cielo, C, clasif) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-podio-btn';
    b.innerHTML = `${dibujoCa('podio', 'pp-carrera-podio-ico')}<span>${tr('Clasificación')}</span>`;
    b.onclick = () => {
      play('select');
      const abierta = cielo.querySelector('.pp-carrera-tabla');
      if (abierta) { abierta.remove(); return; }
      const tabla = document.createElement('div'); tabla.className = 'pp-carrera-tabla';
      tabla.appendChild(lista(C, clasif));
      tabla.appendChild(ppBoton(tr('Cerrar'), 'pp-btn pp-carrera-cerrar', () => { play('select'); tabla.remove(); }));
      cielo.appendChild(tabla);
    };
    return b;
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
    for (const k of PEGATINAS) {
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
  // el final: el podio de galletas de Yoshi con los 3 primeros de la clasificación encima de su montón (el 1.º en medio)
  function podio(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-podio';
    caja.innerHTML = dibujoCa('podio', 'pp-carrera-podio-img');
    clasif.slice(0, 3).forEach((x, k) => {
      const g = document.createElement('div'); g.className = 'pp-carrera-galleta pp-p' + (k + 1);
      g.appendChild(ppMiniatura(dibujo(x.id), k ? 50 : 62));
      g.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${tr('{p}.º', { p: k + 1 })} ${nombre(x.id)}</span>`);
      caja.appendChild(g);
    });
    return caja;
  }
  // la cesta de picnic de Yoshi con tu premio dentro
  function cesta(p) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cesta';
    const cosas = [p.monedas ? ppMonedasHtml(p.monedas, 26) : ''];
    for (const k in p.ayudas) cosas.push(`<span class="pp-precio">${ppIconoAyuda(k, 26)}${p.ayudas[k]}</span>`);
    caja.innerHTML = `${dibujoCa('cesta', 'pp-carrera-cesta-img')}<div class="pp-carrera-cesta-dentro">${cosas.join(' ')}</div>`;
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
  function saltito(t, C, puesto, puntos) {
    const antes = C.visto && C.visto.puesto;
    if (antes && puesto < antes) {
      const g = t.querySelector('.pp-carrera-globo.pp-tu');
      if (g) { setTimeout(() => { g.classList.add('pp-salta'); PP_FERIA_LIENZO.estallaEn(g, 40); }, 1700); }   // cuando acaba de subir
    }
    J().vio(puesto, puntos);
  }
  function abre() {
    const C = J().alDia(), clasif = R.clasificacion(C.estado), tu = clasif.find(x => x.id === 'tu');
    const t = ppAbre(`<h2>${tr('¡Carrera de globos!')}</h2><p class="pp-carrera-info">${tr('Carrera {n} · premio a los 5 primeros', { n: C.estado.numero })}`
      + ` · ${tr('premios hoy {c}/{t}', { c: J().cobradasHoy(), t: R.REGLAS.topeDia })}</p>`, true);
    t.classList.add('pp-ventana-carrera');
    if (C.fin) { final(t, C, clasif); t.appendChild(lista(C, clasif)); }
    else {
      t.appendChild(tira(clasif));
      t.appendChild(queTrae());
      const antes = C.visto && C.visto.puntos, desde = antes != null && antes < tu.puntos ? antes : null;
      const cie = cielo(C, clasif, desde);
      cie.appendChild(botonPodio(cie, C, clasif));
      t.appendChild(cie);
      t.appendChild(animo(t, C, clasif));
      t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn pp-carrera-jugar', () => { ppCierra(); ppPintaLateral(); ppEntra(); }));
    }
    t.appendChild(lola(frase(C, clasif)));
    PP_FERIA_LIENZO.pon(t);   // el confeti de la Feria: estalla al tocar y en el saltito (js/comun/feria/feria-fiesta-lienzo.js)
    ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
    if (!C.fin) saltito(t, C, tu.puesto, tu.puntos);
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
