// Fans Of · paquete paquetes/portada-5.js (construir, ADR 276): 31 archivos; la tabla de líneas va en paquetes/portada-5.js.lineas.json
// Fans Of · LA PORTADA · qué marcas lleva cada tarjeta tras los cambios de /gestion → Juegos (ADR 203). Regla pura: sin pantalla, almacenamiento ni red.
// La usa biblioteca/portada-juegos.js. Cada tarjeta se describe con lo que dice el repo en su <section> de index.html:
//   { id, tipo: 'Prototipo'|'Archivo', favorito, archivo: texto de data-archivo, alfa: lleva data-alfa }.
// De ahí sale el catálogo que pide JUEGOS_PORTADA (core/js/sistema/juegos-portada.js), con el mismo estado que herramientas/juegos_catalogo.py,
// y, con las filas y la plataforma, las marcas que hacen que grupos.js, agrupar.js y tienda.js la pinten en su sitio:
//   archivo    → data-tipo «Archivo», sin data-favorito (un favorito archivado deja de serlo) y data-archivo con su motivo (el del repo o, si no tenía, el de siempre).
//   favoritos  → data-tipo «Prototipo», con data-favorito y sin data-archivo.
//   prototipos → data-tipo «Prototipo», sin data-favorito ni data-archivo.
//   oculta     → fuera de la portada (hidden).
'use strict';
const PORTADA_JUEGOS_REGLA = (() => {
  const TEXTO_ARCHIVO = 'Archivado: ya no lo mantenemos. Se juega tal cual está, sin arreglos. Si quieres que vuelva, vota aquí.';   // su inglés, en biblioteca/en.js

  const estadoDe = r => {
    if (r.tipo === 'Archivo') return 'archivo';
    return r.alfa ? 'alfa' : 'vivo';
  };
  const catalogoDe = repos => repos.map(r => ({ id: r.id, estado: estadoDe(r), favorito: !!r.favorito }));

  const marcasDe = (repo, seccion) => {
    if (seccion === 'archivo') return { tipo: 'Archivo', favorito: false, archivo: repo.archivo || TEXTO_ARCHIVO };
    return { tipo: 'Prototipo', favorito: seccion === 'favoritos', archivo: '' };
  };

  // Una entrada congelada por tarjeta, en su orden: { id, seccion, tipo, favorito, archivo, oculta }. Sin filas, las marcas son las del repo.
  const plan = (repos, filas, plataforma) => JUEGOS_PORTADA.aplica(catalogoDe(repos), filas, plataforma).map((a, i) => Object.freeze({
    id: a.id, seccion: a.seccion, ...marcasDe(repos[i], a.seccion), oculta: !a.enPortada,
  }));

  // ¿Cambia algo de lo que se ve entre dos planes? (para recolocar solo si hace falta)
  const difieren = (a, b) => JSON.stringify(a) !== JSON.stringify(b);

  return Object.freeze({ catalogoDe, plan, difieren, TEXTO_ARCHIVO });
})();

;
// Fans Of · LA PORTADA · aplica los cambios de /gestion → Juegos (ADR 203) a las tarjetas de index.html: cada una a su sección y fuera de la portada las quitadas.
// Se carga después de flags.js, juegos-portada.js, juegos-portada-datos.js y portada-juegos-regla.js, y ANTES de novedades/ventana.js y tienda.js:
//   · al cargar, sin esperar a la red, aplica las filas guardadas en el navegador: cambia data-tipo, data-favorito y data-archivo (de eso tiran grupos.js,
//     agrupar.js, tienda.js y votos.js), lleva la tarjeta a la rejilla de su sección y esconde (hidden) las que no salen; así la portada no salta.
//   · si luego llegan filas que cambian algo, recoloca una sola vez con la página ya montada (AGRUPAR.recolocar) y avisa con «portada:recolocada»
//     (el catálogo de la portada nueva vuelve a leer las tarjetas). Novedades se queda con lo de la carga: lo nuevo sale al volver a abrir la portada.
// Sin filas no toca nada: todo como en el repo. La regla está en portada-juegos-regla.js (PORTADA_JUEGOS_REGLA).
'use strict';
const PORTADA_JUEGOS = (() => {
  const R = PORTADA_JUEGOS_REGLA, D = JUEGOS_PORTADA_DATOS;
  const tarjetas = [...document.querySelectorAll('section.game')];
  const repos = tarjetas.map(s => ({ id: s.id.replace(/^g-/, ''), tipo: s.dataset.tipo || '', favorito: 'favorito' in s.dataset, archivo: s.dataset.archivo || '', alfa: 'alfa' in s.dataset }));
  const planDe = filas => R.plan(repos, filas, D.plataforma());
  let puesto = planDe([]);   // lo que se ve ahora (al empezar, lo del repo)

  const pon = (s, nombre, valor) => { if (valor) s.dataset[nombre] = valor === true ? '' : valor; else delete s.dataset[nombre]; };
  const marca = (s, p) => {
    s.dataset.tipo = p.tipo; pon(s, 'favorito', p.favorito); pon(s, 'archivo', p.archivo);
    s.hidden = p.oculta;
  };
  // la etiqueta de tipo que tienda.js pinta solo en las del Archivo
  const etiquetaTipo = s => {
    const v = s.querySelector(':scope > .tipo'), img = s.querySelector(':scope > .cap-img');
    if (s.dataset.archivo && !v && img) { const e = document.createElement('span'); e.className = 'tipo'; e.textContent = s.dataset.tipo; img.after(e); }
    if (!s.dataset.archivo && v) v.remove();
  };
  // las tarjetas cuyo plan cambia; las marca y devuelve cuáles y si cambian de sección
  const aplica = plan => {
    const cambiadas = [];
    plan.forEach((p, i) => {
      if (!R.difieren(p, puesto[i]) || !tarjetas[i].isConnected) return;   // fuera de la página: la de alfa que tienda.js quitó en la web no vuelve
      marca(tarjetas[i], p);
      cambiadas.push({ s: tarjetas[i], seccion: p.seccion !== puesto[i].seccion ? p.seccion : null });
    });
    puesto = plan;
    return cambiadas;
  };

  // al cargar: antes de que agrupar.js reparta, así que basta con llevarla a la rejilla de su sección
  for (const { s, seccion } of aplica(planDe(D.filas()))) {
    const rejilla = seccion && document.querySelector(`#lista-${seccion} .rejilla`);
    if (rejilla) rejilla.append(s);
  }

  const tarde = () => {
    const cambiadas = aplica(planDe(D.filas()));
    if (!cambiadas.length) return;
    cambiadas.forEach(c => etiquetaTipo(c.s));
    AGRUPAR.recolocar(cambiadas.map(c => c.s));
    document.dispatchEvent(new CustomEvent('portada:recolocada'));
  };
  // las filas que llegan de la red: con la página ya montada (tienda.js y agrupar.js ya han pasado)
  D.alCambiar(() => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tarde, { once: true }); else tarde();
  });
  return Object.freeze({ plan: () => puesto });
})();

;
// Fans Of · qué hay de nuevo desde la última visita: la regla de la ventana NOVEDADES, sin pantalla ni almacenamiento (ADR 101). La usa novedades/ventana.js.
'use strict';
const LO_NUEVO = (() => {
  // antes y ahora son { b: id del boletín, v: { idJuego: versión } }. Devuelve los ids que cambiaron ('boletin' si hay uno nuevo)
  // o null si no hay memoria de una visita anterior: en la primera visita no hay «desde la última vez» que contar.
  function cambios(antes, ahora) {
    if (!antes) return null;
    const ids = Object.keys(ahora.v).filter(id => antes.v && antes.v[id] !== ahora.v[id]);
    if (ahora.b && ahora.b !== antes.b) ids.push('boletin');
    return ids;
  }
  return { cambios };
})();

;
// Fans Of · portada · de novedades/resumen.json a lo que usa la ventana NOVEDADES (las ENTRADAS de cada tarjeta), su inglés (resumen-en.json, solo si el idioma no es
// español) y el historial completo de un juego, que solo se baja cuando hace falta (la ficha o el desplegable «Novedades» de una tarjeta).
// Lógica sin pantalla: la usan novedades/ventana.js y biblioteca/tienda.js.
'use strict';
const NOVEDADES_RESUMEN = (() => {
  // Del resumen (sin 'fuente', las notas son las del propio juego: <carpeta>js/novedades.js) y los ids de las tarjetas: las ENTRADAS ({ ver, entries: [la última nota], propias, notas, fuente, diccionarios }) y los ids que el resumen no conoce.
  function entradasDe(resumen, ids) {
    const juegos = (resumen && resumen.juegos) || {}, entradas = {}, faltan = [];
    for (const id of ids) {
      const r = juegos[id];
      if (!r) { faltan.push(id); continue; }
      entradas[id] = { ver: r.ver, entries: r.ultima ? [r.ultima] : [], propias: !r.fuente, notas: r.notas || 0, fuente: r.fuente || r.carpeta + 'js/novedades.js', diccionarios: r.diccionarios || [] };
    }
    return { entradas, faltan };
  }
  // De resumen-en.json ({ id: { frase: inglés } }) y los ids de las tarjetas: los diccionarios de las últimas notas (para IDIOMA.add), en el orden de los ids.
  const inglesDe = (en, ids) => ['*', ...ids].filter(id => en && en[id]).map(id => en[id]);
  // ¿falta por bajar lo anterior a la última nota?
  const faltaHistorial = e => !!e && !e.completo && e.notas > e.entries.length;
  // historialDe(id): Promise que baja (una sola vez por fuente, sin caché) el js/novedades.js del juego, saca su NEWS y, si la página no está en español,
  // carga antes sus diccionarios (en orden). Deja ENTRADAS[id].entries con todo y .completo. Un fallo no se recuerda: se puede reintentar.
  function crearHistorial({ entradas, text, grab, cargaScript, enEspanol }) {
    const bajadas = {};
    const bajar = e => {
      if (!bajadas[e.fuente]) {
        bajadas[e.fuente] = text(e.fuente).then(src => {
          const todas = grab(src, 'NEWS', '];');
          if (!todas) throw new Error('sin NEWS en ' + e.fuente);
          return (enEspanol() ? Promise.resolve() : e.diccionarios.reduce((p, d) => p.then(() => cargaScript(d)), Promise.resolve())).then(() => todas);
        });
        bajadas[e.fuente].catch(() => { delete bajadas[e.fuente]; });   // el fallo le llega a quien pidió; aquí solo se olvida para poder reintentar
      }
      return bajadas[e.fuente];
    };
    return id => {
      const e = entradas[id];
      if (!e) return Promise.reject(new Error('juego sin entrada: ' + id));
      if (e.completo) return Promise.resolve(e.entries);
      return bajar(e).then(todas => { e.entries = todas; e.completo = true; return todas; });
    };
  }
  // Lo que se hace al abrir la ficha de un juego o el desplegable «Novedades» de su tarjeta. `e` es ENTRADAS[id] y `vista` = { cargando(), pinta(entries), falla(error), vigente() }:
  // sin entrada (aún no llegó resumen.json) no se hace nada, y quien lo recibe vuelve a llamar con los desplegables que ya estén abiertos; con el historial ya bajado (por la
  // otra vía) se pinta sin pedir nada; si falta, se pide con «cargando» antes, y un fallo no borra lo que se ve ni se recuerda (se reintenta al volver a abrir). Devuelve
  // una promesa con lo que pasó: 'sin-resumen', 'listo', 'bajado' o 'fallo' (el caso de `vigente()` falso, que se cerró antes de llegar, también cuenta como 'bajado' o 'fallo').
  function alAbrirHistorial(id, e, historialDe, vista) {
    if (!e) return Promise.resolve('sin-resumen');
    if (!faltaHistorial(e)) { vista.pinta(e.entries); return Promise.resolve('listo'); }
    vista.cargando();
    return historialDe(id).then(
      () => { if (vista.vigente()) vista.pinta(e.entries); return 'bajado'; },
      err => { if (vista.vigente()) vista.falla(err); return 'fallo'; });
  }
  return { entradasDe, inglesDe, faltaHistorial, crearHistorial, alAbrirHistorial };
})();

;
// Fans Of · la ventana NOVEDADES de la librería (index.html de la raíz) y la carga de la versión y las novedades de cada juego.
// Usa lo que define index.html antes: text(), grab(), show() y fail(). Lo que guarda (ENTRADAS, NOV_BOLETIN) lo usa también biblioteca/tienda.js.
'use strict';
// ---------- la ventana NOVEDADES ----------
// Nunca se abre sola (ADR 101): si hay algo nuevo desde la última visita en este navegador (un boletín nuevo o la versión nueva de algún juego)
// el menú y la barra de abajo llevan un número («N nuevas») que la abre al pulsar. Desde la pestaña Novedades del menú se abre siempre, con todo.
// JUEGOS NUEVOS sale de novedades/lista.js (escrito a mano) y ACTUALIZACIONES, de novedades/resumen.json (el js/novedades.js de cada juego de la portada): la nota entera de su
// última versión. Siempre enseña todos los juegos.
// tr() llega con el idioma, que se carga aparte: hasta entonces el texto va tal cual (y la página lo traduce sola al pintarlo)
const t = (s, datos) => (typeof tr === 'function' ? tr(s, datos) : s);
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nov = { fondo: document.getElementById('novedades'), volver: null, pendiente: null };   // pendiente: dar por visto lo nuevo (mostrarAviso)
const ENTRADAS = {};   // id de tarjeta → { ver, entries, propias, notas, fuente, diccionarios }: los informes de cada juego, para su ficha (biblioteca/tienda.js)
// el botón de jugar: todo se puede jugar (ADR 106)
function botonJugar(enlace) { return `<a class="ol" href="${esc(enlace)}">${esc(t('JUGAR'))}</a>`; }
// JUEGOS NUEVOS: del boletín de novedades/lista.js (solo el primero), con el color de su tarjeta en la librería
function pintarNuevos(b) {
  const caja = document.getElementById('nov-nuevos');
  document.getElementById('nov-sub').textContent = b ? t(b.fecha) : '';
  caja.innerHTML = b && b.nuevos && b.nuevos.length ? `<h3 class="ol">${esc(t('JUEGOS NUEVOS'))}</h3>` + b.nuevos.map(j => {
    const tarjeta = document.getElementById(j.tarjeta), color = tarjeta ? tarjeta.style.getPropertyValue('--wc') : '';
    return `<div class="nov-nuevo"${color ? ` style="--wc: ${esc(color)}"` : ''}><div><b class="ol">${esc(t(j.nombre))}</b><span>${esc(t(j.texto))}</span></div>`
      + botonJugar(j.enlace) + '</div>';
  }).join('') : '';
  caja.innerHTML += mejorasHtml(b);
  // las demos sin informe propio; las que ya tienen js/novedades.js salen solas en su línea
  for (const o of (b && b.otros) || []) if (!JUEGOS.some(j => j[0] === o.tarjeta)) fila(o.tarjeta, o.nombre, '', t(o.texto));
}
// MEJORAS DE LA WEB: las mejoras de core que se ven, escritas a mano en el boletín (`mejoras`), una sola vez para todos los juegos (ADR 298)
function mejorasHtml(b) {
  const m = (b && b.mejoras) || [];
  return m.length ? `<h3 class="ol">${esc(t('MEJORAS DE LA WEB'))}</h3>` + m.map(x => `<p class="nov-mejora">${esc(t(x))}</p>`).join('') : '';
}
// ACTUALIZACIONES: una línea por juego, que se rellena cuando llega su informe; los juegos que salen como nuevos no se repiten
const nuevos = () => new Set(((NOV_BOLETIN && NOV_BOLETIN.nuevos) || []).map(j => j.tarjeta));
let NOV_BOLETIN = null, NOV_BOLETINES = [];   // el último boletín (la ventana) y todos (el DESTACADO de biblioteca/tienda.js)
function fila(id, nombre, ver, texto, html) {
  if (nuevos().has(id)) { const f = document.getElementById('act-' + id); if (f) f.remove(); return; }
  let f = document.getElementById('act-' + id);
  if (!f) { f = document.createElement('a'); f.className = 'nov-fila'; f.id = 'act-' + id; f.href = '#' + id; f.dataset.cierra = id; document.getElementById('nov-act').appendChild(f); }
  f.dataset.ver = ver || '';
  f.innerHTML = `<b class="ol">${esc(t(nombre))}</b>${ver ? `<small>${esc(t('versión ' + ver))}</small>` : ''}` + (html ? `<div class="nov-det">${html}</div>` : `<span>${esc(texto)}</span>`);
}
// de un informe, los títulos en negrita, en minúsculas para que no griten (sin tocar siglas como PvP o CEO)
const SIGLAS = { pvp: 'PvP', ceo: 'CEO', caos: 'CAOS', ia: 'IA', td: 'TD', '3d': '3D', ps1: 'PS1' };
const suave = x => { const s = x.toLowerCase().replace(/[\wáéíóúñü]+/g, w => SIGLAS[w] || w); return s.charAt(0).toUpperCase() + s.slice(1); };
const titulares = n => ((n && n.real) || []).map(r => (/<b>([^<]+)<\/b>/.exec(r) || [])[1]).filter(Boolean);
function resumen(entries) {
  // el último informe con algo que contar (los de «mejoras por dentro» se saltan si hay otro antes)
  const n = entries.find(e => titulares(e).some(h => !/MEJORAS POR DENTRO/i.test(h))) || entries[0];
  const hs = titulares(n).filter(h => !/MEJORAS POR DENTRO/i.test(h)).slice(0, 2).map(h => suave(t(h)));
  return hs.length ? hs.join(' · ') : t('Mejoras por dentro');
}
// la nota entera de la última versión (lo nuevo y la nota de Microblizz o Phony), con el mismo texto que enseña el juego
function parche(id, ver, entries, nombre) {
  const n = entries[0];
  if (!n) { fila(id, nombre, ver, t('No se han podido leer las novedades.')); return; }
  fila(id, nombre, ver, '', newsLista(n.real) + newsLista(n.joke, 'joke'));
}
function abrirNovedades(desde) {
  if (nov.pendiente) nov.pendiente();   // abrirla por donde sea (el menú, la barra) da lo nuevo por visto
  nov.volver = desde || null; nov.fondo.hidden = false; document.body.style.overflow = 'hidden';
  document.getElementById('nov-cuerpo').scrollTop = 0; document.getElementById('nov-ok').focus({ preventScroll: true });
}
function cerrarNovedades() {
  if (nov.fondo.hidden) return;
  nov.fondo.hidden = true; document.body.style.overflow = '';
  if (location.hash === '#novedades') history.replaceState(null, '', location.pathname + location.search);
  if (nov.volver) nov.volver.focus({ preventScroll: true });
}
document.getElementById('abrir-novedades').onclick = e => { e.preventDefault(); abrirNovedades(e.currentTarget); };
document.getElementById('nov-ok').onclick = cerrarNovedades;
document.getElementById('nov-x').onclick = cerrarNovedades;
nov.fondo.addEventListener('click', e => {
  const enlace = e.target.closest('[data-cierra]');
  if (e.target === nov.fondo || enlace) cerrarNovedades();
  if (enlace) { e.preventDefault(); abrirFicha(enlace.dataset.cierra); }   // una línea de ACTUALIZACIONES abre la ficha de ese juego
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarNovedades(); });

// Cada juego escribe su versión en un solo sitio, el ?v= de core/js/nucleo.js en su index.html, y sus informes en js/novedades.js
// (las demos sin nucleo.js, como Fans of Roguelite, toman la versión de su primer informe). Los juegos que se leen son las tarjetas de la
// portada que ya están en la página (ADR 198): ninguna lista escrita aquí y ninguna petición más. Un juego nuevo solo pone su tarjeta.
// Cada uno es [id de tarjeta, carpeta, nombre]; la carpeta sale del botón JUGAR (games/<juego>/) y el nombre, del título de la tarjeta.
// Las tarjetas data-alfa solo existen en la copia de pruebas: fuera de la alfa no cuentan (biblioteca/tienda.js las quita después).
function juegosDeLaPortada(raiz, alfa) {
  const juegos = [];
  for (const tarjeta of raiz.querySelectorAll('section.game')) {
    const jugar = tarjeta.querySelector('a.play'), titulo = tarjeta.querySelector('h2');
    if (!jugar || !titulo || tarjeta.hidden || (tarjeta.hasAttribute('data-alfa') && !alfa)) continue;   // hidden: /gestion → Juegos la quitó de la portada (ADR 203)
    juegos.push([tarjeta.id, jugar.getAttribute('href'), titulo.textContent.trim()]);
  }
  return juegos;
}
const JUEGOS = juegosDeLaPortada(document, NUCLEO.alfa);
// De cada juego solo se baja novedades/resumen.json (una petición, sin caché: lo genera herramientas/novedades_resumen.py): su versión, de dónde salen
// sus notas y la última nota; su inglés va en novedades/resumen-en.json, que solo se pide si el idioma no es español. Rumble V2 y Clásico enseñan en su tarjeta las notas de Rumble (las mismas que ve quien los juega), pero no repiten
// fila en ACTUALIZACIONES ni cuentan en el aviso (ya los cuenta el juego de donde salen: propias = false). El historial completo de un juego y su inglés
// se bajan con historialDe(id), solo cuando se abre su ficha o el desplegable «Novedades» de su tarjeta (lógica en novedades/resumen.js).
const quitaFila = id => { const f = document.getElementById('act-' + id); if (f) f.remove(); };
const RESUMEN = text('novedades/resumen.json').then(JSON.parse);
// si el inglés no llega, las notas salen en español (y se dice en la consola)
const RESUMEN_EN = NUCLEO.idioma === 'es' ? Promise.resolve({})
  : text('novedades/resumen-en.json').then(JSON.parse).catch(e => { console.warn('Novedades: no se pudo bajar novedades/resumen-en.json, las notas salen en español', e); return {}; });
// se pinta con el código ya corrido: así el diccionario del idioma ya está y los textos salen traducidos (sin esperar a las imágenes)
const cargada = new Promise(r => PUERTA_CARGA.alCodigo(r));
for (const [id, , nombre] of JUEGOS) fila(id, nombre, '', t('Cargando…'));
const INFORMES = Promise.all([RESUMEN, RESUMEN_EN, cargada]).then(([resumen, en]) => {
  const { entradas, faltan } = NOVEDADES_RESUMEN.entradasDe(resumen, JUEGOS.map(j => j[0]));
  if (typeof IDIOMA !== 'undefined') for (const d of NOVEDADES_RESUMEN.inglesDe(en, JUEGOS.map(j => j[0]))) IDIOMA.add(d);
  Object.assign(ENTRADAS, entradas);
  for (const [id, , nombre] of JUEGOS) {
    if (faltan.includes(id)) { fail(id)(); continue; }
    const { ver, entries, propias } = ENTRADAS[id];
    show(id, ver, entries); if (propias) parche(id, ver, entries, nombre); else quitaFila(id);
    tiendaAlDia(id);
  }
  for (const d of document.querySelectorAll('section.game details[open]')) abrirTarjeta(d);   // abiertos antes de que llegara el resumen: ahora sí hay historial que bajar
}).catch(e => { console.error(e); for (const [id] of JUEGOS) fail(id)(); });
// el diccionario de una página de juego se carga como un script más (una vez); si no llega, la nota sale en español
const cargaScript = (() => {
  const hechos = new Map();
  return src => {
    if (!hechos.has(src)) hechos.set(src, new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = () => r(); document.head.appendChild(s); }));
    return hechos.get(src);
  };
})();
const historialDe = NOVEDADES_RESUMEN.crearHistorial({ entradas: ENTRADAS, text, grab, cargaScript, enEspanol: () => NUCLEO.idioma === 'es' });
// el desplegable «Novedades» de una tarjeta: al abrirlo se baja el historial y se pinta entero. Un fallo deja lo que se ve (la última nota) y avisa en la consola;
// al volver a abrirlo se reintenta. Con el historial ya bajado desde la ficha, se pinta sin pedir nada.
const vistaTarjeta = id => ({ cargando() {}, pinta: entries => show(id, ENTRADAS[id].ver, entries), vigente: () => true,
  falla: e => console.warn('Novedades: no se pudo bajar el historial de ' + id + ' (se reintenta al volver a abrirlo)', e) });
function abrirTarjeta(d) {
  const tarjeta = d && d.closest && d.closest('section.game');
  if (!tarjeta || !d.open) return Promise.resolve('cerrado');
  return NOVEDADES_RESUMEN.alAbrirHistorial(tarjeta.id, ENTRADAS[tarjeta.id], historialDe, vistaTarjeta(tarjeta.id));
}
document.addEventListener('toggle', e => { abrirTarjeta(e.target); }, true);
// el boletín se pide sin caché, como los informes de los juegos, para que salga al día en cuanto se publica (una vez: lo usa también el aviso)
const BOLETIN = text('novedades/lista.js');
Promise.all([BOLETIN, cargada]).then(([src]) => { NOV_BOLETINES = grab(src, 'NOVEDADES_WEB', '];') || []; NOV_BOLETIN = NOV_BOLETINES[0] || null; for (const id of nuevos()) fila(id); pintarNuevos(NOV_BOLETIN); pintarDestacado(); })
  .catch(() => { pintarNuevos(null); pintarDestacado(); });

// ---------- ¿hay algo nuevo desde la última visita? ----------
// Se recuerda en este navegador qué boletín y qué versión de cada juego viste. Si cambió algo, sale un número en «Novedades» (la ventana nunca se abre sola, ADR 101).
const VISTO = 'fansof-novedades-visto';
const leerVisto = () => { try { const v = JSON.parse(localStorage.getItem(VISTO) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
// lo nuevo desde la última visita: el número lo pone biblioteca/portada-nueva.js en «Novedades» del menú y de la barra (aviso 'novedades:nuevas'); abrir la ventana lo da por visto
function mostrarAviso(cambios, guardar) {
  const nuevas = n => { document.documentElement.dataset.novedadesNuevas = String(n); document.dispatchEvent(new CustomEvent('novedades:nuevas', { detail: { n } })); };
  nov.pendiente = () => { nov.pendiente = null; guardar(); nuevas(0); };
  nuevas(cambios.length);
}
Promise.allSettled([INFORMES, BOLETIN, cargada])
  .then(() => new Promise(r => setTimeout(r, 50)))   // que se pinten las filas
  .then(() => {
    const antes = leerVisto(), ahora = { b: NOV_BOLETIN ? NOV_BOLETIN.id : '', v: {} };
    for (const [id] of JUEGOS) if (ENTRADAS[id] && ENTRADAS[id].propias && ENTRADAS[id].ver) ahora.v[id] = ENTRADAS[id].ver;
    const guardar = () => { try { localStorage.setItem(VISTO, JSON.stringify(ahora)); } catch (e) { /* sin almacenamiento: el número sale siempre */ } };
    const cambios = LO_NUEVO.cambios(antes, ahora);
    if (location.hash === '#novedades') { guardar(); abrirNovedades(); return; }   // desde el menú de otra página (…/#novedades): todas
    if (!cambios || !cambios.length) { guardar(); return; }   // primera visita (o sin memoria) o nada nuevo: la portada no se interrumpe (ADR 101)
    mostrarAviso(cambios, guardar);
  });

;
// Fans Of · LA PORTADA · en qué grupo de la biblioteca va cada tarjeta (ADR 102 y 104). Regla pura: sin pantalla ni almacenamiento. La usa biblioteca/agrupar.js.
// Solo hay dos tipos (data-tipo): «Prototipo», todo lo vivo, y «Archivo», lo parado. Aparte, data-favorito marca a mano «Nuestros favoritos».
//   favoritos  → «Nuestros favoritos»: los prototipos que eligen Arkioner o Pepins (hoy Rouflage y Karts).
//   prototipos → todo lo demás que no está archivado.
//   archivo    → lo parado; un favorito archivado deja de ser favorito.
// De los prototipos, los 4 con más votos se destacan en «Los más pedidos» (ADR 103): masPedidos(). Ni los favoritos ni el Archivo entran.
'use strict';
const GRUPOS = (() => {
  const de = (tipo, favorito) => {
    if (tipo === 'Archivo') return 'archivo';
    return favorito ? 'favoritos' : 'prototipos';
  };
  // datos: lo que contesta votos_destacados() (SQL 126), { idDelJuego: { puntos, ultimo } }; ids: los prototipos en el orden de la página.
  // Gana quien tiene más puntos; si empatan, quien llegó más tarde a ellos (su voto contado más reciente); si aún empatan, el primero de la página. Sin puntos no entra.
  const masPedidos = (datos, ids, cuantos = 4) => ids
    .map((id, orden) => { const d = (datos && datos[id]) || {}; return { id, orden, puntos: Number(d.puntos) || 0, llegada: Date.parse(d.ultimo) || 0 }; })
    .filter(x => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || b.llegada - a.llegada || a.orden - b.orden)
    .slice(0, cuantos)
    .map(x => ({ id: x.id, puntos: x.puntos }));
  // ¿Un toque en la tarjeta abre su ficha? Sí, salvo que caiga en algo de DENTRO de la tarjeta que ya hace otra cosa (un enlace, su plegable de novedades).
  // El plegable del grupo (Prototipos, Archivo) envuelve a la tarjeta por fuera y no cuenta. tarjeta y objetivo: elementos (closest y contains).
  const tocaAbreFicha = (tarjeta, objetivo) => {
    const propio = objetivo.closest('a, details');
    return !propio || !tarjeta.contains(propio);
  };
  return { de, masPedidos, tocaAbreFicha };
})();

;
// Fans Of · LA PORTADA · reparte las tarjetas de la biblioteca en sus grupos (ADR 102, 103 y 104): Nuestros favoritos, Los más pedidos, Prototipos y Archivo.
// Prototipos y Archivo van plegados (y se acuerdan de si los abriste en este navegador). Usa GRUPOS (biblioteca/grupos.js), esc() y t() de la página.
// Lo que un enlace señala (#prototipos, #archivo…) despliega su grupo.
// Los puntos que llegan del servidor se guardan para quien los pida: alVotos(fn) llama a fn con ellos (ya, si ya llegaron), lo usa el orden «Más votados» del catálogo.
// Mientras no llegan, un aviso ocupa el sitio de LOS MÁS PEDIDOS (esperarPedidos); si el servidor no contesta tras los reintentos de votos.js, el aviso
// ofrece REINTENTAR (sinPedidos). Lleva data-sin-tarjetas: contar() no lo esconde por no tener tarjetas (igual que la fila de favoritos de portada-catalogo.js).
// Una tarjeta escondida (hidden: /gestion → Juegos la quita de la portada, ADR 203) no cuenta en ningún grupo ni entra en «Los más pedidos»; un grupo sin
// ninguna tarjeta que se vea se esconde. recolocar(tarjetas) vuelve a poner en su grupo las que /gestion cambió después de colocar (portada-juegos.js).
'use strict';
const AGRUPAR = (() => {
  const GUARDADO = 'fansof-portada-abiertos', PLEGABLES = ['lista-prototipos', 'lista-archivo'];
  const leer = () => { try { const l = JSON.parse(localStorage.getItem(GUARDADO) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const guardar = l => { try { localStorage.setItem(GUARDADO, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const rejilla = id => document.querySelector(`#${id} .rejilla`);
  const VISIBLES = 'section.game:not([hidden])';
  const SITIO = { favoritos: 'lista-favoritos', prototipos: 'lista-prototipos', archivo: 'lista-archivo' };
  const sitioDe = s => SITIO[GRUPOS.de(s.dataset.tipo, 'favorito' in s.dataset)];
  // LOS MÁS PEDIDOS: los 4 prototipos con más votos (ADR 103). Llega cuando contesta el servidor (votos.js); hasta entonces, el aviso de espera.
  function crearMasPedidos() {
    const sec = document.createElement('div'); sec.className = 'subsec'; sec.id = 'mas-pedidos';
    sec.innerHTML = `<h3 class="grupo ol">${esc(t('LOS MÁS PEDIDOS'))}</h3><p class="note grupo">${esc(t('Todo lo que hay aquí son prototipos: pruebas en las que trabajamos. Lo que votáis decide en cuáles nos centramos.'))}</p><div class="rejilla"></div>`;
    sitioPedidos().after(sec);
    return sec;
  }
  const sitioPedidos = () => document.getElementById('lista-favoritos') || document.querySelector('#biblioteca .note');
  function avisoPedidos() {
    let a = document.getElementById('pedidos-espera'); if (a) return a;
    a = document.createElement('div'); a.className = 'subsec pedidos-espera'; a.id = 'pedidos-espera'; a.dataset.sinTarjetas = '';
    a.setAttribute('role', 'status'); sitioPedidos().after(a);
    return a;
  }
  function esperarPedidos() {
    if (votos) return;
    avisoPedidos().innerHTML = `<h3 class="grupo ol">${esc(t('LOS MÁS PEDIDOS'))}</h3><p class="note grupo">${esc(t('Cargando los votos…'))}</p>`;
  }
  // reintentar: lo que vuelve a pedir los puntos (votos.js); el botón pone otra vez el aviso de espera
  function sinPedidos(reintentar) {
    if (votos) return;
    const a = avisoPedidos();
    a.innerHTML = `<h3 class="grupo ol">${esc(t('LOS MÁS PEDIDOS'))}</h3><p class="note grupo">${esc(t('No hemos podido traer los votos.'))}</p>
      <button type="button" class="boton pedidos-reintentar ol">${esc(t('REINTENTAR'))}</button>`;
    a.querySelector('button').addEventListener('click', () => { esperarPedidos(); reintentar(); });
  }
  let votos = null; const oyentes = [];
  const alVotos = fn => { if (votos) fn(votos); else oyentes.push(fn); };
  function destacar(datos) {
    votos = datos; oyentes.splice(0).forEach(fn => fn(datos));
    const aviso = document.getElementById('pedidos-espera'); if (aviso) aviso.remove();
    ponerPedidos();
  }
  // LOS MÁS PEDIDOS con los votos guardados, sobre los prototipos que se ven
  function ponerPedidos() {
    const ids = [...document.querySelectorAll(`#lista-prototipos ${VISIBLES}`)].map(s => s.id.replace(/^g-/, ''));
    const top = GRUPOS.masPedidos(votos, ids);
    if (!top.length || document.getElementById('mas-pedidos')) return;
    const caja = crearMasPedidos().querySelector('.rejilla');
    top.forEach(({ id, puntos }, i) => {
      const s = document.getElementById('g-' + id); s.dataset.puesto = String(i + 1);   // votos.js no la recoloca dentro de este grupo
      s.insertAdjacentHTML('afterbegin', `<div class="puesto ol">${esc(t('Nº {n}', { n: i + 1 }))} · ${esc(puntos === 1 ? t('1 punto') : t('{p} puntos', { p: puntos }))}</div>`);
      caja.append(s);
    });
    const resto = document.querySelector('#lista-prototipos .cuantos'); if (resto) resto.textContent = String(document.querySelectorAll(`#lista-prototipos ${VISIBLES}`).length);
  }
  // el título pasa a ser lo que se pulsa para desplegar; dentro quedan la nota y la rejilla
  function plegar(id, abiertos) {
    const sub = document.getElementById(id); if (!sub) return;
    const det = document.createElement('details'); det.className = 'plegable'; det.open = abiertos.includes(id);
    const res = document.createElement('summary'), n = sub.querySelectorAll(VISIBLES).length;
    res.append(sub.querySelector('h3.grupo'));
    res.insertAdjacentHTML('beforeend', `<span class="cuantos">${n}</span>`);
    det.append(res, ...sub.querySelectorAll(':scope > :not(details)'));
    sub.append(det);
    det.addEventListener('toggle', () => { const l = leer().filter(x => x !== id); if (det.open) l.push(id); guardar(l); });
  }
  function abrirElDe(hash) {
    const el = hash.length > 1 && document.getElementById(hash.slice(1));
    const det = el && el.closest('details.plegable'); if (det) det.open = true;
  }
  // cada grupo se ve si tiene alguna tarjeta que se vea; el número del título plegable cuenta solo esas
  function contar() {
    document.querySelectorAll('#biblioteca .subsec:not([data-sin-tarjetas])').forEach(g => {
      const n = g.querySelectorAll(VISIBLES).length, c = g.querySelector('summary .cuantos');
      g.hidden = !n; if (c) c.textContent = String(n);
    });
  }
  function colocar(tarjetas) {
    for (const s of tarjetas) rejilla(sitioDe(s)).append(s);
    contar();
    const abiertos = leer();
    PLEGABLES.forEach(id => plegar(id, abiertos));
    addEventListener('hashchange', () => abrirElDe(location.hash));
    abrirElDe(location.hash);
  }
  const quitaPuesto = s => { const p = s.querySelector(':scope > .puesto'); if (p) p.remove(); delete s.dataset.puesto; };
  // con los votos ya llegados, «Los más pedidos» se rehace desde cero: sus tarjetas vuelven a Prototipos y se vuelven a elegir (sin huecos en la numeración)
  function rehacerPedidos() {
    const sec = document.getElementById('mas-pedidos');
    if (sec) { for (const s of [...sec.querySelectorAll('section.game')]) { quitaPuesto(s); rejilla('lista-prototipos').append(s); } sec.remove(); }
    ponerPedidos();
  }
  // las que /gestion cambió con la portada ya pintada: cada una al final de su grupo; si ya habían llegado los votos, se rehace «Los más pedidos»
  function recolocar(tarjetas) {
    for (const s of tarjetas) {
      if (s.closest('#mas-pedidos') && sitioDe(s) === 'lista-prototipos') continue;   // sigue siendo un prototipo: rehacerPedidos decide
      quitaPuesto(s); rejilla(sitioDe(s)).append(s);
    }
    if (votos) rehacerPedidos();
    contar();
  }
  return { colocar, destacar, alVotos, recolocar, esperarPedidos, sinPedidos };
})();

;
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

;
// Fans Of · TRANSICION_FICHA (tarea 517): la tarjeta de un juego crece hasta ser su ficha, y la ficha vuelve a encogerse hasta su tarjeta.
// Usa la API del navegador `document.startViewTransition`: el origen y el destino comparten un nombre y el navegador anima el paso.
// Solo actúa si el navegador la tiene y si la persona no pidió menos movimiento; si no, entre() devuelve false y la ficha se abre y cierra como siempre.
'use strict';
const TRANSICION_FICHA = (() => {
  const NOMBRE = 'ficha-juego';
  const activa = () => typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
    && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let enCurso = false;   // una sola a la vez: un doble toque no pisa los nombres de la anterior
  const sePuedeVer = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  // entre(desde, hasta, cambio): `cambio` hace el paso de verdad (enseña la ficha o la esconde). Devuelve true si la animación se encarga; false si hay que hacerlo a mano.
  function entre(desde, hasta, cambio) {
    if (enCurso || !desde || !hasta || !activa() || !sePuedeVer(desde)) return false;   // tarjeta escondida o fuera de la pantalla: la ficha sale como siempre
    enCurso = true;
    desde.style.viewTransitionName = NOMBRE;
    const limpia = () => { enCurso = false; desde.style.viewTransitionName = ''; hasta.style.viewTransitionName = ''; };
    const vt = document.startViewTransition(() => { desde.style.viewTransitionName = ''; cambio(); hasta.style.viewTransitionName = NOMBRE; });
    vt.finished.then(limpia, limpia);
    return true;
  }
  return { entre };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_FICHA;

;
// Fans Of · TRANSICION_PESTANAS (tarea 517, paso 3): al cambiar de pestaña en Mi cuenta (PERFIL, MIS JUEGOS, AJUSTES) el contenido se desliza desde el lado
// al que se va: hacia la derecha entra por la derecha, hacia la izquierda por la izquierda. El movimiento lo hace
// biblioteca/transicion-pestanas.css con la clase del panel. Lo llama pintarPestana() de biblioteca/cuenta-web.js; devuelve true si animó.
'use strict';
const TRANSICION_PESTANAS = (() => {
  const activa = () => !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // entra(panel, orden, desde, hasta): `orden` es la lista de pestañas de izquierda a derecha; `desde` y `hasta` son dos de ellas.
  function entra(panel, orden, desde, hasta) {
    const a = orden.indexOf(desde), b = orden.indexOf(hasta);
    if (a < 0 || b < 0 || a === b || !activa()) return false;
    panel.classList.remove('tp-der', 'tp-izq');
    void panel.offsetWidth;   // sin esto, volver a poner la misma clase no repite la animación
    panel.classList.add(b > a ? 'tp-der' : 'tp-izq');
    return true;
  }
  return { entra };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_PESTANAS;

;
// Fans Of · TRANSICION_CABECERA (tarea 517, paso 5): la cabecera de la web (el menú de arriba con su logo) se encoge al bajar y vuelve a su tamaño arriba del todo.
// Pone la clase `menu-chico` en <html> pasados LIMITE píxeles de scroll (el tamaño lo cambia biblioteca/transicion-cabecera.css)
// y mantiene --pn-menu-alto (lo que baja la barra del buscador pegada debajo) al día mientras el menú cambia de alto.
'use strict';
const TRANSICION_CABECERA = (() => {
  const LIMITE = 40, CLASE = 'menu-chico';
  let mira = null;
  const raiz = () => document.documentElement;
  const alScroll = () => raiz().classList.toggle(CLASE, scrollY > LIMITE);
  const alto = menu => raiz().style.setProperty('--pn-menu-alto', menu.offsetHeight + 'px');
  function encender() {
    addEventListener('scroll', alScroll, { passive: true }); alScroll();
    const menu = document.querySelector('nav.menu');
    if (menu && typeof ResizeObserver === 'function') { mira = new ResizeObserver(() => alto(menu)); mira.observe(menu); }
  }
  encender();
  return { CLASE, LIMITE };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_CABECERA;

;
// Fans Of · portada · COMPARTIR en la ficha de un juego (tarea 1062): con la web instalada no hay barra del navegador de la que copiar el enlace.
// Abre el menú de compartir del móvil; donde no lo hay, copia el enlace. El enlace es siempre el de la web de verdad, también desde la alfa.
// Un juego que solo existe en la alfa (data-alfa) comparte el enlace de la alfa y avisa de que es solo para probadores.
'use strict';
const COMPARTIR_FICHA = (() => {
  const WEB = 'https://fansof.games/';
  const ICONO = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 20L28 9M12 20l16 11" stroke="#20102c" stroke-width="8" stroke-linecap="round"/><path d="M12 20L28 9M12 20l16 11" stroke="#fff6ea" stroke-width="3" stroke-linecap="round"/><g fill="#ffb347" stroke="#20102c" stroke-width="3"><circle cx="11" cy="20" r="6"/><circle cx="29" cy="9" r="6"/><circle cx="29" cy="31" r="6"/></g></svg>';
  const enlace = (id, soloAlfa) => WEB + (soloAlfa ? 'alfa/' : '') + '#juego-' + String(id).replace(/^g-/, '');
  const sale = ({ alfa }) => !!alfa;   // de momento solo en la alfa, hasta que Daniel lo pruebe
  // lo que se manda: aviso es la frase «solo para probadores», ya traducida, y solo acompaña a los juegos que no están en la web de verdad
  const datos = ({ id, nombre, soloAlfa, aviso }) => ({ title: nombre, text: soloAlfa ? nombre + ' (' + aviso + ')' : nombre, url: enlace(id, soloAlfa) });

  // comparte(datos, { menu, copiar }) → 'menu' | 'cancelado' | 'copiado' | 'sin-copiar'. menu: navigator.share o nada; copiar: texto → promesa
  async function comparte(datos, { menu, copiar }) {
    if (menu) {
      try { await menu(datos); return 'menu'; } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelado';   // la persona ha cerrado el menú
        console.warn('[compartir-ficha] el menú del móvil no ha salido, se copia el enlace', e);
      }
    }
    try { await copiar(datos.url); return 'copiado'; } catch (e) { console.warn('[compartir-ficha] no se ha podido copiar el enlace', e); return 'sin-copiar'; }
  }
  return Object.freeze({ ICONO, enlace, sale, datos, comparte });
})();

;
// Fans Of · LA TIENDA de la librería (index.html de la raíz), con el aire de Steam pero con nuestro estilo:
//   · cada <section class="game"> de index.html se convierte en una tarjeta con su captura, su tipo, sus etiquetas y su versión;
//   · DESTACADO, arriba: los juegos nuevos del boletín (novedades/lista.js), uno tras otro;
//   · al tocar una tarjeta se abre su FICHA: capturas grandes, JUGAR, versión, de qué va, lo último y todas sus novedades.
// Lo que cada tarjeta necesita se escribe en su <section> de index.html:
//   data-tipo="Prototipo"  data-etiquetas="Acción · Hordas"  data-capturas="survivors-1.jpg survivors-2.jpg"  (y data-horizontal si las capturas son apaisadas; data-alfa si la tarjeta solo va en la alfa)
//   Solo hay dos tipos (ADR 104): "Prototipo" (todo lo vivo) y "Archivo" (lo parado, con data-archivo="por qué y cómo queda", su inglés en biblioteca/en.js).
//   data-favorito marca a mano las de «Nuestros favoritos» (las eligen Arkioner o Pepins). La etiqueta de tipo solo se pinta en el Archivo: en el resto diría lo mismo en todas.
//   Da igual en qué grupo de index.html se escriba la tarjeta: biblioteca/agrupar.js la coloca según su tipo y si se puede jugar (ADR 102).
// Las capturas van en biblioteca/capturas/ (partidas de verdad: sin regalo diario, ni novedades, ni menús de opciones).
// Usa lo que ya tiene la página: esc(), t(), newsLista(), newsHtml(), nuevos(), cerrarNovedades(), la lista ENTRADAS que llena la carga de novedades y historialDe(id), que baja el historial entero de un juego (novedades/ventana.js).
'use strict';
const CAPTURAS = 'biblioteca/capturas/';
document.querySelectorAll('section.game[data-alfa]').forEach(s => { if (!NUCLEO.alfa) s.remove(); });   // data-alfa: tarjeta que solo existe en la copia de pruebas
const TARJETAS = [...document.querySelectorAll('section.game')];
// Todo se puede jugar (ADR 106). A qué grupo va cada tarjeta lo decide biblioteca/grupos.js y lo coloca biblioteca/agrupar.js (ADR 102 y 104).
AGRUPAR.colocar(TARJETAS);
function datosDe(s) {
  return {
    id: s.id, nombre: s.querySelector('h2').textContent, texto: s.querySelector('p').textContent, jugar: s.querySelector('a.play').getAttribute('href'), apk: s.dataset.apk || '', android: (s.querySelector('a.android') || { getAttribute: () => '' }).getAttribute('href') || '', guia: (s.querySelector('a.guia') || { getAttribute: () => '' }).getAttribute('href') || '',
    color: s.style.getPropertyValue('--wc'), tipo: s.dataset.tipo || '', horizontal: 'horizontal' in s.dataset, archivo: s.dataset.archivo || '',
    etiquetas: (s.dataset.etiquetas || '').split('·').map(x => x.trim()).filter(Boolean),
    capturas: (s.dataset.capturas || '').split(/\s+/).filter(Boolean).map(f => CAPTURAS + f),
  };
}
// ¿se ve en la portada? (/gestion → Juegos puede esconder una tarjeta, ADR 203; entonces no sale en el DESTACADO)
const tarjetaVisible = id => { const s = document.getElementById(id); return !!s && !s.hidden; };
const etiquetasHtml = l => `<div class="etiq">${l.map(x => `<span>${esc(t(x))}</span>`).join('')}</div>`;
const fondo = url => (url ? `background-image:url('${url}')` : '');

// ---------- las tarjetas ----------
for (const s of TARJETAS) {
  const d = datosDe(s);
  s.insertAdjacentHTML('afterbegin', `<div class="cap-img"${FONDO_DIFERIDO.atributo(FONDO_DIFERIDO.miniatura(d.capturas[0]))}></div>${d.archivo ? `<span class="tipo">${esc(d.tipo)}</span>` : ''}`);
  s.querySelector('h2').insertAdjacentHTML('afterend', etiquetasHtml(d.etiquetas));
  s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-label', d.nombre);
  s.addEventListener('click', e => { if (GRUPOS.tocaAbreFicha(s, e.target)) abrirFicha(s.id, false, false, s); });
  s.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === s) { e.preventDefault(); abrirFicha(s.id, false, false, s); } });
  FONDO_DIFERIDO.vigila(s);   // la captura, cuando la tarjeta esté a punto de verse
}

// deslizar con el dedo a izquierda o derecha: llama a alPasar(+1) o alPasar(-1). Devuelve una función que dice si
// lo último fue un deslizamiento, para que ese toque no cuente también como pulsar
function deslizar(el, alPasar) {
  let x0 = null, y0 = 0, hubo = false;
  el.addEventListener('touchstart', e => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x0 === null) return;
    const p = e.changedTouches[0], dx = p.clientX - x0, dy = p.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { hubo = true; alPasar(dx < 0 ? 1 : -1); setTimeout(() => { hubo = false; }, 250); }
  }, { passive: true });
  return () => hubo;
}

// ---------- DESTACADO y las marcas NUEVO: salen del boletín cuando llega ----------
const dest = { lista: [], i: 0, reloj: 0, deslizado: null };
// los juegos nuevos de los boletines de los últimos 14 días (el `id` de cada boletín empieza por su fecha), sin repetir y el más
// reciente primero, hasta 8. Así el DESTACADO no se queda con uno solo si el último boletín anuncia un único juego.
const DIAS_NUEVO = 14, MAX_DESTACADO = 8;
function juegosRecientes() {
  const lista = typeof NOV_BOLETINES !== 'undefined' && NOV_BOLETINES.length ? NOV_BOLETINES : (NOV_BOLETIN ? [NOV_BOLETIN] : []);
  const dia = b => Date.parse(String(b.id || '').slice(0, 10)) || 0, hoy = lista.length ? dia(lista[0]) : 0;
  const vistos = new Set(), out = [];
  for (const b of lista) {
    if (hoy && dia(b) && hoy - dia(b) > DIAS_NUEVO * 864e5) break;
    for (const j of b.nuevos || []) {
      if (vistos.has(j.tarjeta) || !tarjetaVisible(j.tarjeta)) continue;
      vistos.add(j.tarjeta); out.push(j);
    }
  }
  return out.slice(0, MAX_DESTACADO);
}
// el orden del DESTACADO: de más a menos reciente por la fecha de la última versión de cada juego (novedades/fechas.json, que mantiene publicar.py al publicar);
// a igual fecha, primero los anunciados en un boletín y luego por el orden de la librería. Sin ese archivo, solo salen los de los boletines.
async function fechasJuegos() {
  try { const r = await fetch('novedades/fechas.json', { cache: 'no-cache' }); return r.ok ? await r.json() : {}; } catch (_) { return {}; }
}
async function pintarDestacado() {
  const caja = document.getElementById('dest');
  const nuevosB = juegosRecientes(), fechas = await fechasJuegos();
  const pos = id => [...document.querySelectorAll('section.game')].findIndex(x => x.id === id), anunciado = new Map(nuevosB.map(j => [j.tarjeta, j]));
  const porFecha = Object.keys(fechas).map(j => 'g-' + j).filter(tarjetaVisible)
    .sort((a, b) => String(fechas[b.slice(2)]).localeCompare(String(fechas[a.slice(2)])) || (anunciado.has(b) - anunciado.has(a)) || pos(a) - pos(b))
    .slice(0, MAX_DESTACADO).map(id => anunciado.get(id) || { tarjeta: id });
  for (const j of nuevosB) {
    const s = document.getElementById(j.tarjeta);
    if (!s.querySelector('.marca-nuevo')) s.insertAdjacentHTML('beforeend', `<span class="marca-nuevo ol">${esc(t('NUEVO'))}</span>`);
  }
  dest.lista = porFecha.length ? porFecha : nuevosB.length ? nuevosB : [{ tarjeta: 'g-rumble' }];
  const puntos = document.getElementById('dest-puntos');
  puntos.innerHTML = dest.lista.length > 1
    ? `<button type="button" class="flecha" data-paso="-1" aria-label="${esc(t('Anterior'))}">‹</button>`
      + dest.lista.map((j, i) => `<button type="button" class="punto" data-i="${i}" aria-label="${esc(datosDe(document.getElementById(j.tarjeta)).nombre)}"></button>`).join('')
      + `<button type="button" class="flecha" data-paso="1" aria-label="${esc(t('Siguiente'))}">›</button>` : '';
  puntos.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    verDestacado(b.dataset.paso ? dest.i + Number(b.dataset.paso) : Number(b.dataset.i), true);
  };
  if (!dest.deslizado) dest.deslizado = deslizar(caja, paso => { if (dest.lista.length > 1) verDestacado(dest.i + paso, true); });
  caja.onclick = e => { if (!dest.deslizado() && !e.target.closest('a')) abrirFicha(dest.lista[dest.i].tarjeta, false, false, caja); };
  verDestacado(0);
  // aviso para el catálogo de la portada nueva (portada-catalogo.js): ya están las marcas NUEVO y las fechas de cada juego
  document.dispatchEvent(new CustomEvent('portada:destacado', { detail: { fechas } }));
}
// /gestion → Juegos cambió tarjetas con la portada ya pintada (portada-juegos.js): si el DESTACADO ya estaba, se vuelve a pintar sin las escondidas
document.addEventListener('portada:recolocada', () => { if (dest.lista.length) pintarDestacado(); });
function verDestacado(i, aMano) {
  dest.i = (i + dest.lista.length) % dest.lista.length;
  const j = dest.lista[dest.i], d = datosDe(document.getElementById(j.tarjeta));
  const caja = document.getElementById('dest');
  caja.style.setProperty('--wc', d.color);
  caja.classList.toggle('horiz', d.horizontal);
  caja.innerHTML = `<div class="fondo" style="${fondo(d.capturas[0])}"></div><div class="cap${d.horizontal ? ' h' : ''}" style="${fondo(d.capturas[0])}"></div>
    <div class="info">${j.texto ? `<span class="dicho ol">${esc(t('¡NUEVO!'))}</span>` : ''}<h3 class="ol">${esc(d.nombre)}</h3><p>${esc(j.texto ? t(j.texto) : d.texto)}</p>${etiquetasHtml(d.etiquetas)}
    <div class="botones"><a class="boton ol" href="${esc(d.jugar)}">${esc(t('JUGAR'))}</a><button type="button" class="boton sec">${esc(t('VER FICHA'))}</button></div></div>`;
  document.querySelectorAll('#dest-puntos .punto').forEach((p, k) => p.classList.toggle('on', k === dest.i));
  clearTimeout(dest.reloj);
  const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (dest.lista.length > 1 && !quieto && !aMano) dest.reloj = setTimeout(() => verDestacado(dest.i + 1), 7000);
}

// ---------- LA FICHA ----------
const ficha = { caja: document.getElementById('ficha'), id: '', volver: null, capturas: [] };
// TODAS LAS NOVEDADES de la ficha: el historial entero se baja al abrirla (una vez por juego, ventana.js: historialDe) y mientras tanto sale «Cargando…».
// Si falla, la ficha dice que no se han podido leer (y la consola, de qué juego); al volver a abrirla se reintenta. Si se cierra o se cambia de ficha antes de que llegue, no se toca la caja.
function historialFicha(id) {
  const e = ENTRADAS[id], caja = document.getElementById('fi-novedades');
  document.getElementById('fi-todas').hidden = !(e && e.notas > 1);
  const vista = { cargando: () => { caja.innerHTML = esc(t('Cargando…')); }, pinta: entries => { caja.innerHTML = entries.length ? newsHtml(entries) : ''; }, vigente: () => !ficha.caja.hidden && ficha.id === id,
    falla: err => { console.warn('Novedades: no se pudo bajar el historial de ' + id, err); caja.textContent = t('No se han podido leer las novedades.'); } };
  if (!e) { caja.innerHTML = ''; return; }
  NOVEDADES_RESUMEN.alAbrirHistorial(id, e, historialDe, vista);
}
function abrirFicha(id, desdeHash, animada, origen) {   // origen: la tarjeta que se tocó (la de la rejilla, el destacado…); sin ella, la tarjeta de siempre
  const s = document.getElementById(id); if (!s) return;
  if (!desdeHash && !animada && TRANSICION_FICHA.entre(origen || s, ficha.caja, () => abrirFicha(id, false, true, origen))) return;   // la tarjeta crece hasta la ficha (biblioteca/transicion-ficha.js)
  const d = datosDe(s), e = ENTRADAS[id];
  ficha.origen = origen || (ficha.id === id ? ficha.origen : null);
  ficha.id = id; ficha.volver = document.activeElement;
  ficha.caja.style.setProperty('--wc', d.color);
  ficha.caja.classList.toggle('horiz', d.horizontal);
  document.getElementById('fi-fondo').style.cssText = fondo(d.capturas[0]);
  const caps = document.getElementById('fi-caps');
  caps.className = 'fi-caps' + (d.horizontal ? ' h' : '');
  caps.innerHTML = d.capturas.slice(0, 2).map((c, i) => `<i style="${fondo(c)}" data-zoom="${i}"></i>`).join('');
  ficha.capturas = d.capturas;
  document.getElementById('fi-nombre').textContent = d.nombre;
  document.getElementById('fi-etiq').innerHTML = etiquetasHtml(d.etiquetas);
  document.getElementById('fi-jugar').href = d.jugar;
  const apk = document.getElementById('fi-apk');   // DESCARGAR APK: solo en la alfa y en los juegos que tienen APK de prueba (release apk-latest del repo público)
  apk.hidden = !(NUCLEO.alfa && d.apk);
  if (d.apk) apk.href = 'https://github.com/MicroBlizz/FansOf/releases/download/apk-latest/fansof-' + d.apk + '.apk';
  const android = document.getElementById('fi-android');   // ANDROID: solo en los juegos con prueba cerrada en Google Play (la tarjeta lleva a.android hacia beta/#<id>, juegos.json lo comprueba)
  android.hidden = !d.android;
  if (d.android) android.href = d.android;
  const guia = document.getElementById('fi-guia');   // CÓMO SE JUEGA: solo en los juegos con página de texto (la tarjeta lleva a.guia hacia juegos/<id>/, lo comprueba tests/web/paginas-juegos.test.mjs)
  guia.hidden = !d.guia;
  if (d.guia) guia.href = d.guia;
  const compartir = document.getElementById('fi-compartir'), conCompartir = COMPARTIR_FICHA.sale({ alfa: NUCLEO.alfa });
  compartir.hidden = !conCompartir;
  document.getElementById('fi-par').classList.toggle('con-compartir', conCompartir);
  if (conCompartir) compartir.innerHTML = `${COMPARTIR_FICHA.ICONO}<span>${esc(t('COMPARTIR'))}</span>`;
  document.getElementById('fi-ver').textContent = (e && e.ver) || '—';
  document.getElementById('fi-tipo').textContent = d.tipo || '—';
  document.getElementById('fi-texto').textContent = d.texto;
  document.getElementById('fi-archivo').hidden = !d.archivo;   // ARCHIVO: por qué está parado (y el voto pasa a ser «¿quieres que vuelva?», en votos.js)
  document.getElementById('fi-archivo-t').textContent = d.archivo ? t(d.archivo) : '';
  const n = e && e.entries[0];
  document.getElementById('fi-ultimo-t').textContent = n ? t('LO ÚLTIMO') + ' · ' + n.v : t('LO ÚLTIMO');
  document.getElementById('fi-ultimo').innerHTML = n ? newsLista(n.real) + newsLista(n.joke, 'joke') : esc(t('Cargando…'));
  historialFicha(id);
  document.getElementById('fi-todas').open = false;
  const tira = document.getElementById('fi-tira');
  tira.className = 'fi-tira' + (d.horizontal ? ' h' : '');
  tira.innerHTML = d.capturas.map((c, i) => `<button type="button" style="${fondo(c)}" data-zoom="${i}" aria-label="${esc(t('Captura %1').replace('%1', i + 1))}"></button>`).join('');
  document.getElementById('fi-capturas').hidden = !d.capturas.length;
  ficha.caja.hidden = false; ficha.caja.scrollTop = 0; document.body.style.overflow = 'hidden';
  document.getElementById('fi-volver').focus({ preventScroll: true });
  if (!desdeHash && location.hash !== '#juego-' + id.slice(2)) history.pushState({ ficha: id }, '', '#juego-' + id.slice(2));
  document.dispatchEvent(new CustomEvent('ficha-abierta', { detail: { id } }));   // biblioteca/votos.js pone en la ficha el GUARDAR y el voto
}
function cerrarFicha(desdeHash, animada) {
  if (ficha.caja.hidden) return;
  if (!animada && TRANSICION_FICHA.entre(ficha.caja, ficha.origen && ficha.origen.isConnected ? ficha.origen : document.getElementById(ficha.id), () => cerrarFicha(desdeHash, true))) return;   // y vuelve a encogerse hasta su tarjeta
  ficha.caja.hidden = true; document.body.style.overflow = '';
  cerrarZoom(); document.dispatchEvent(new CustomEvent('ficha-cerrada'));
  if (!desdeHash && location.hash.startsWith('#juego-')) history.back();
  const s = document.getElementById(ficha.id); if (s) s.focus({ preventScroll: true });
}
// cuando llega el informe de un juego con su ficha abierta, se rellena
function tiendaAlDia(id) { if (!ficha.caja.hidden && ficha.id === id) abrirFicha(id, true); }
// la ficha tiene su dirección (#juego-rumble): el botón «atrás» del navegador o del móvil la cierra, y se puede compartir
function segunHash() {
  const m = /^#juego-(.+)$/.exec(location.hash);
  if (m && document.getElementById('g-' + m[1])) abrirFicha('g-' + m[1], true); else cerrarFicha(true);
}
window.addEventListener('popstate', segunHash);
document.getElementById('fi-compartir').onclick = async () => {
  if (!ficha.id) return;
  const soloAlfa = document.getElementById(ficha.id).hasAttribute('data-alfa');
  const datos = COMPARTIR_FICHA.datos({ id: ficha.id, nombre: document.getElementById('fi-nombre').textContent, soloAlfa, aviso: t('solo para probadores') });
  const fin = await COMPARTIR_FICHA.comparte(datos, { menu: navigator.share && (d => navigator.share(d)), copiar: texto => navigator.clipboard.writeText(texto) });
  const probadores = soloAlfa ? ' ' + t('Solo lo pueden abrir los probadores.') : '';
  if (fin === 'menu' && soloAlfa) avisar(probadores.trim(), true);
  if (fin === 'copiado') avisar(t('Enlace copiado') + (soloAlfa ? '.' + probadores : ''), true);
  if (fin === 'sin-copiar') avisar(t('No se ha podido copiar. El enlace es {url}', { url: datos.url }) + probadores);
};
document.getElementById('fi-volver').onclick = () => cerrarFicha();
// capturas a pantalla completa: ✕ para cerrar (o tocar fuera), flechas o deslizar para pasar, y la cuenta «1 / 2»
const zoom = document.getElementById('fi-zoom');
const visor = { i: 0 };
function verCaptura(i) {
  const l = ficha.capturas || []; if (!l.length) return;
  visor.i = (i + l.length) % l.length;
  zoom.innerHTML = `<button type="button" class="z-x ol" data-z="x" aria-label="${esc(t('Cerrar'))}">✕</button>`
    + (l.length > 1 ? `<button type="button" class="z-flecha z-ant ol" data-z="-1" aria-label="${esc(t('Anterior'))}">‹</button><button type="button" class="z-flecha z-sig ol" data-z="1" aria-label="${esc(t('Siguiente'))}">›</button>` : '')
    + `<img src="${esc(l[visor.i])}" alt="${esc(t('Captura %1').replace('%1', visor.i + 1))}">`
    + (l.length > 1 ? `<div class="z-cuenta">${visor.i + 1} / ${l.length}</div>` : '');
  zoom.hidden = false; zoom.querySelector('.z-x').focus({ preventScroll: true });
}
function cerrarZoom() { zoom.hidden = true; zoom.innerHTML = ''; }
for (const id of ['fi-tira', 'fi-caps']) document.getElementById(id).addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]'); if (b) verCaptura(Number(b.dataset.zoom));
});
const visorDeslizado = deslizar(zoom, paso => verCaptura(visor.i + paso));
zoom.onclick = e => {
  if (visorDeslizado()) return;
  const b = e.target.closest('[data-z]');
  if (b && b.dataset.z !== 'x') verCaptura(visor.i + Number(b.dataset.z));
  else cerrarZoom();   // la ✕, la captura o tocar fuera: solo las flechas no cierran
};
document.addEventListener('keydown', e => {   // va antes que el de NOVEDADES: con las dos abiertas, Esc cierra solo la de arriba
  if (!zoom.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { verCaptura(visor.i + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  if (e.key !== 'Escape') return;
  if (!zoom.hidden) cerrarZoom(); else if (!ficha.caja.hidden && document.getElementById('novedades').hidden && !document.querySelector('.cuenta-fondo:not([hidden])')) cerrarFicha();
}, true);
if (/^#juego-/.test(location.hash)) segunHash();

;
// Fans Of · las caras de cuenta: las caras que se pueden elegir para la cuenta en la web (menú y Mi cuenta), agrupadas por juego.
// Solo datos y funciones puras: los grupos con sus ids y la ruta de cada imagen (biblioteca/caras/<grupo>/<personaje>.png, pintadas por
// herramientas/caras/pintar-caras.js con el marco de avatar de core). La web usa esas imágenes y NO carga los dibujos de los personajes.
// Las 24 de la serie llevan la id sin prefijo ('bunny'); las de un juego, 'juego:personaje' ('pop:lola'): es el formato que valida el servidor.
'use strict';
const CARAS_CUENTA = (() => {
  const GRUPOS = [
    { grupo: 'serie', nombre: 'Fans Of', ids: ['bunny', 'fox', 'squirrel', 'huron', 'necrolord', 'ghostmage', 'banshee', 'twitchking', 'hater', 'epicchampion', 'thundergod', 'medusa',
      'cybermarine', 'hackerkid', 'memelord', 'synthcat', 'progamer', 'vikingo', 'heroe', 'detective', 'ceo', 'becario', 'soportebot', 'plusbot', 'beaver', 'meercat', 'junkcoon', 'mechavaca'] },
    { grupo: 'pop', nombre: 'Fans of Pop', ids: ['pop:lola', 'pop:bunny', 'pop:becario', 'pop:cofre', 'pop:ceo', 'pop:copito', 'pop:medusa', 'pop:algodon',
      'pop:nubecita', 'pop:hada', 'pop:sirena', 'pop:maneki', 'pop:astro'] },
    { grupo: 'rouflage', nombre: 'Fans of Rouflage', ids: ['rouflage:colado'] },
  ];
  const grupos = Object.freeze(GRUPOS.map(g => Object.freeze({ ...g, ids: Object.freeze([...g.ids]) })));
  const ids = Object.freeze(grupos.flatMap(g => g.ids));
  const dentro = new Set(ids);
  // el grupo de una id y su personaje: 'pop:lola' es del grupo pop y personaje lola; sin prefijo, de la serie
  const partes = id => { const i = id.indexOf(':'); return i < 0 ? ['serie', id] : [id.slice(0, i), id.slice(i + 1)]; };
  // la imagen de una cara; raiz es lo que lleva delante la página para llegar a la raíz de la web ('' o '../'); null si la id no está en la lista
  const ruta = (id, raiz = '') => {
    if (typeof id !== 'string' || !dentro.has(id)) return null;
    const [grupo, personaje] = partes(id);
    return raiz + 'biblioteca/caras/' + grupo + '/' + personaje + '.png';
  };
  const vale = id => typeof id === 'string' && dentro.has(id);
  const caras = Object.freeze({ grupos, ids, ruta, vale, partes });
  if (typeof module !== 'undefined') module.exports = caras;
  return caras;
})();

;
// Fans Of · MI CUENTA de la web · las reglas (dominio, tarea #299): qué cara se enseña, limpiar el nombre y el email, qué juegos se pueden elegir
// como favorito, tus guardados y tus votos, el nombre del archivo de DESCARGAR MIS DATOS, la palabra de BORRAR MI CUENTA y el aviso de cada motivo.
// Puro: sin pantalla, red, reloj ni almacenamiento. Lo usan biblioteca/cuenta-casos.js (los casos de uso) y la pantalla (cuenta-web.js y sus pestañas).
// Las caras son las de biblioteca/caras-cuenta.js (CARAS_CUENTA), que se le pasan: así se prueba con node:test sin navegador.
'use strict';
const CUENTA_PERFIL = (() => {
  const PESTANAS = Object.freeze(['perfil', 'juegos', 'ajustes']);
  const CARA_POR_DEFECTO = 'bunny';
  const PALABRA_BORRAR = 'BORRAR';
  const texto = v => (typeof v === 'string' ? v : '');

  // el perfil que da el servidor (perfil_leer: {nombre, cara, juego} o null), siempre con las tres claves y congelado
  const perfil = datos => {
    const d = datos && typeof datos === 'object' ? datos : {};
    return Object.freeze({ nombre: texto(d.nombre), cara: texto(d.cara), juego: texto(d.juego) });
  };
  const VACIO = perfil(null);
  const conCambio = (p, cambio) => perfil({ ...p, ...cambio });
  const pestana = p => (PESTANAS.includes(p) ? p : 'perfil');

  // qué cara se enseña: la elegida si tiene imagen; si no, la foto de Google (solo https); si no, la de por defecto. raiz: '' en la portada, '../' en las demás
  function caraVisible({ cara, foto } = {}, caras, raiz = '') {
    if (caras.vale(cara)) return Object.freeze({ tipo: 'cara', id: cara, src: caras.ruta(cara, raiz) });
    if (/^https:\/\//.test(texto(foto))) return Object.freeze({ tipo: 'foto', id: '', src: foto });
    return Object.freeze({ tipo: 'defecto', id: '', src: caras.ruta(CARA_POR_DEFECTO, raiz) });
  }
  // la pestaña de grupo que se abre primero: la de la cara elegida, o la primera
  function grupoInicial(cara, caras) {
    const g = caras.vale(cara) ? caras.partes(cara)[0] : '';
    return caras.grupos.some(x => x.grupo === g) ? g : caras.grupos[0].grupo;
  }
  // el nombre del personaje para el aria-label: 'pop:lola' → 'Lola'
  const nombrePersonaje = (id, caras) => { const p = caras.partes(texto(id))[1] || ''; return p.charAt(0).toUpperCase() + p.slice(1); };

  // el nombre y lo que contesta el servidor al cambiarlo: las reglas de core (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE; en node se piden)
  const NOMBRE = typeof CUENTA_NOMBRE !== 'undefined' ? CUENTA_NOMBRE : require('../core/js/cuenta/dominio/nombre.js');
  const limpiarNombre = v => NOMBRE.limpiar(v);
  const motivoDelNombre = mensaje => NOMBRE.motivo(mensaje).motivo;
  const esperaDelNombre = mensaje => NOMBRE.motivo(mensaje).desde;   // con 'nombre_espera', desde cuándo se puede (texto ISO); si no, ''
  function limpiarEmail(v, actual = '') {
    const e = texto(v).trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { ok: false, motivo: 'email_mal' };
    if (e.toLowerCase() === texto(actual).toLowerCase()) return { ok: false, motivo: 'email_igual' };
    return { ok: true, valor: e };
  }
  // ¿se enseña TU EMAIL? No si se entra solo con Google (lista no vacía sin 'email'); si no se sabe (sesión antigua, lista vacía), sí
  const emailSeCambia = proveedores => !(Array.isArray(proveedores) && proveedores.length > 0 && !proveedores.includes('email'));
  const confirmaBorrar = (escrito, palabra = PALABRA_BORRAR) => texto(escrito).trim().toUpperCase() === texto(palabra).toUpperCase() && !!palabra;

  // DESCARGAR MIS DATOS: «fansof-mis-datos-AAAA-MM-DD.json» con la fecha que da quien llama ({ año, mes, dia })
  const dos = n => String(n).padStart(2, '0');
  const archivoDatos = ({ año, mes, dia }) => `fansof-mis-datos-${año}-${dos(mes)}-${dos(dia)}.json`;

  // los juegos que se pueden elegir: las tarjetas de la biblioteca que llevan a games/<id>/ ({ tarjeta, nombre, jugar }), sin repetir
  function juegosDeBiblioteca(tarjetas) {
    const vistos = new Set(), out = [];
    for (const t of tarjetas || []) {
      const m = /^games\/([a-z0-9-]{1,40})\/$/.exec(texto(t.jugar));
      if (!m || vistos.has(m[1])) continue;
      vistos.add(m[1]); out.push(Object.freeze({ id: m[1], tarjeta: texto(t.tarjeta), nombre: texto(t.nombre), jugar: t.jugar, ...(t.captura ? { captura: texto(t.captura) } : {}) }));
    }
    return Object.freeze(out);
  }
  // el juego favorito del perfil, si sigue en la biblioteca (si se quitó la carpeta, nada)
  const juegoElegido = (p, juegos) => (juegos || []).find(j => j.id === texto(p && p.juego)) || null;

  // MIS JUEGOS: tus guardados (ids de tarjeta 'g-pop') y tus votos ([{ tarjeta, voto }]) como juegos de la biblioteca; lo que ya no está, fuera
  function misJuegos({ guardados = [], votos = [] } = {}, juegos = []) {
    const deTarjeta = id => juegos.find(j => j.tarjeta === id);
    return Object.freeze({
      guardados: guardados.map(deTarjeta).filter(Boolean),
      votos: votos.map(v => { const j = deTarjeta(v.tarjeta); return j && Object.freeze({ ...j, voto: v.voto > 0 ? 1 : -1 }); }).filter(Boolean),
    });
  }

  // SEGUIR JUGANDO: tus partidas en la nube ([{ juego, cambiado }]) como juegos de la biblioteca, la última primero. La copia de pruebas guarda aparte algunos
  // juegos ('nova-alfa'): cuentan como el mismo, con la fecha más nueva. Lo que no está en la biblioteca, fuera. cuando: { clave: 'hoy'|'ayer'|'dias', n }
  const medianoche = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  function cuandoFue(fecha, ahora) {
    const n = Math.max(0, Math.round((medianoche(ahora) - medianoche(fecha)) / 86400000));
    return Object.freeze({ clave: n === 0 ? 'hoy' : n === 1 ? 'ayer' : 'dias', n });
  }
  const MAXIMO_SEGUIR = 5;   // uno a lo grande y cuatro debajo: con más, los guardados y los votos quedarían enterrados
  function seguirJugando(partidas, juegos, ahora) {
    const ultima = new Map();
    for (const p of Array.isArray(partidas) ? partidas : []) {
      const id = texto(p && p.juego).replace(/-alfa$/, ''), ms = Date.parse(texto(p && p.cambiado));
      if (Number.isFinite(ms) && ms > (ultima.get(id) || 0)) ultima.set(id, ms);
    }
    return Object.freeze([...ultima].sort((a, b) => b[1] - a[1]).map(([id, ms]) => {
      const j = (juegos || []).find(x => x.id === id);
      return j && Object.freeze({ ...j, cuando: cuandoFue(new Date(ms), ahora) });
    }).filter(Boolean).slice(0, MAXIMO_SEGUIR));
  }
  // las primeras caras que se ofrecen: n repartidas entre los dos primeros grupos, y siempre la elegida (delante si no estaba)
  function carasDeEntrada(caras, elegida, n) {
    const [a, b] = caras.grupos, ids = [...a.ids.slice(0, Math.ceil(n / 2)), ...b.ids.slice(0, Math.floor(n / 2))];
    return Object.freeze(!caras.vale(elegida) || ids.includes(elegida) ? ids : [elegida, ...ids.slice(0, n - 1)]);
  }

  // el aviso de cada motivo (la pantalla lo traduce con t()); 'red' lleva {m} con el mensaje
  const AVISOS = Object.freeze({
    sin_perfil: 'Antes pon tu nombre en TU NOMBRE: luego ya puedes elegir esto.',
    sin_cuenta: 'Entra con tu cuenta para guardarlo.',
    sin_sesion: 'Entra con tu cuenta para guardarlo.',
    cara_no_vale: 'Esa cara no vale. Elige otra.',
    juego_no_vale: 'Ese juego no vale. Elige otro.',
    nombre_corto: NOMBRE.AVISOS.nombre_corto, nombre_no_vale: NOMBRE.AVISOS.nombre_no_vale,   // los del nombre, de core (tarea 787)
    nombre_espera: NOMBRE.AVISOS.nombre_espera, no_disponible: NOMBRE.AVISOS.no_disponible,   // {f}: el día (lo pone la pantalla)
    email_mal: 'Ese email no parece bien escrito',
    email_igual: 'Ese ya es tu email.',
    email_espera: 'Podrás cambiar el email desde {f}.',   // {f}: el día (lo pone la pantalla)
    sin_confirmar: 'Escribe {p} para confirmar.',   // {p}: la palabra, ya traducida (la pone la pantalla)
    red: 'No ha salido bien: {m}',
  });
  const aviso = motivo => AVISOS[motivo] || AVISOS.red;

  const reglas = Object.freeze({ PESTANAS, CARA_POR_DEFECTO, PALABRA_BORRAR, AVISOS, VACIO, perfil, conCambio, pestana, caraVisible, grupoInicial, nombrePersonaje,
    limpiarNombre, motivoDelNombre, esperaDelNombre, limpiarEmail, emailSeCambia, confirmaBorrar, archivoDatos, juegosDeBiblioteca, juegoElegido, misJuegos, seguirJugando, carasDeEntrada, aviso });
  if (typeof module !== 'undefined') module.exports = reglas;
  return reglas;
})();

;
// Fans Of · MI CUENTA de la web · los casos de uso (aplicación, tarea #299): leer el perfil, elegir cara y juego favorito, cambiar el nombre y el email,
// descargar mis datos, cerrar sesión (aquí o en todos los aparatos) y borrar la cuenta. Cada uno devuelve un resultado con nombre:
// { ok: true, … } o { ok: false, motivo } (los motivos y sus avisos, en CUENTA_PERFIL). Sin pantalla: lo de fuera llega por puertos.
// Guarda el último perfil en memoria y lo cambia al momento cuando el servidor dice que sí, así la cara y el juego nuevos se ven sin volver a pedirlo.
// Puertos (los pone cuenta-web.js con CUENTA de core; los tests, de mentira):
//   servidor: { leer(), ponerCara(id), ponerJuego(id), ponerNombre(nombre), misDatos(), cambiarEmail(email), emailPuede(), cerrar(alcance 'local'|'global'), borrar(), partidas() }
//   caras: CARAS_CUENTA · reglas: CUENTA_PERFIL
'use strict';
const CUENTA_WEB_CASOS = (() => {
  function crear({ servidor, caras, reglas }) {
    let actual = reglas.VACIO;
    const mensaje = e => String((e && e.message) || '?');
    const red = e => ({ ok: false, motivo: 'red', mensaje: mensaje(e) });
    // lo que contesta perfil_poner_cara / perfil_poner_juego: {ok:true,…} o {ok:false, motivo}; otra cosa es un fallo
    const respuesta = r => (r && r.ok === true ? null : { ok: false, motivo: (r && r.motivo) || 'red', mensaje: '' });

    async function cargar() {
      try { actual = reglas.perfil(await servidor.leer()); return { ok: true, perfil: actual }; } catch (e) { return red(e); }
    }
    async function elegirCara(id) {
      if (!caras.vale(id)) return { ok: false, motivo: 'cara_no_vale' };
      let r; try { r = await servidor.ponerCara(id); } catch (e) { return red(e); }
      const mal = respuesta(r); if (mal) return mal;
      actual = reglas.conCambio(actual, { cara: id }); return { ok: true, perfil: actual };
    }
    async function elegirJuego(id, juegos) {
      if (!juegos.some(j => j.id === id)) return { ok: false, motivo: 'juego_no_vale' };
      let r; try { r = await servidor.ponerJuego(id); } catch (e) { return red(e); }
      const mal = respuesta(r); if (mal) return mal;
      actual = reglas.conCambio(actual, { juego: id }); return { ok: true, perfil: actual };
    }
    async function cambiarNombre(escrito) {
      const n = reglas.limpiarNombre(escrito); if (!n.ok) return n;
      try {
        const r = await servidor.ponerNombre(n.valor);
        actual = reglas.conCambio(actual, { nombre: (r && r.nombre) || n.valor }); return { ok: true, perfil: actual };
      } catch (e) { const motivo = reglas.motivoDelNombre(mensaje(e)); return { ok: false, motivo, mensaje: mensaje(e), desde: reglas.esperaDelNombre(mensaje(e)) }; }
    }
    // la ficha (nombre y cara a la vez): solo manda lo que cambia, porque cambiar el nombre tiene espera. El nombre va antes: sin él no hay perfil donde
    // guardar la cara. cambiado: si algo ha llegado a guardarse, aunque lo otro falle
    async function guardarPerfil({ nombre, cara }) {
      const antes = actual, n = reglas.limpiarNombre(nombre);
      if (!n.ok) return { ...n, cambiado: false };
      let r = { ok: true, perfil: actual };
      if (n.valor !== actual.nombre) r = await cambiarNombre(nombre);
      if (r.ok && cara && cara !== actual.cara) r = await elegirCara(cara);
      return { ...r, cambiado: actual !== antes };
    }
    // tus partidas en la nube como juegos, la última primero
    async function seguirJugando(juegos, ahora) {
      try { return { ok: true, juegos: reglas.seguirJugando(await servidor.partidas(), juegos, ahora) }; } catch (e) { return red(e); }
    }
    // el email nuevo no cambia hasta que se abre el enlace que llega a ese correo. Antes se pregunta al servidor si puede (solo para dar un buen aviso: él manda)
    async function cambiarEmail(escrito, emailActual) {
      const e = reglas.limpiarEmail(escrito, emailActual); if (!e.ok) return e;
      let p = null;
      try { p = await servidor.emailPuede(); } catch (x) { p = null; /* sin red o sin la función en el servidor: se pide igual y el servidor decide */ }
      if (p && p.ok === true && p.puede === false) return { ok: false, motivo: 'email_espera', desde: p.desde || '' };
      try { await servidor.cambiarEmail(e.valor); return { ok: true, email: e.valor }; } catch (err) { return red(err); }
    }
    async function descargarDatos(fecha) {
      let r; try { r = await servidor.misDatos(); } catch (e) { return red(e); }
      if (!r || r.ok === false) return { ok: false, motivo: (r && r.motivo) || 'red', mensaje: '' };
      return { ok: true, archivo: reglas.archivoDatos(fecha), texto: JSON.stringify(r, null, 2) };
    }
    async function cerrarSesion(enTodos) {
      try { await servidor.cerrar(enTodos ? 'global' : 'local'); } catch (e) { return red(e); }
      actual = reglas.VACIO; return { ok: true };
    }
    async function borrarCuenta(escrito, palabra) {
      if (!reglas.confirmaBorrar(escrito, palabra)) return { ok: false, motivo: 'sin_confirmar' };
      try { await servidor.borrar(); } catch (e) { return red(e); }
      actual = reglas.VACIO; return { ok: true };
    }
    const olvidar = () => { actual = reglas.VACIO; };
    return Object.freeze({ perfil: () => actual, cargar, elegirCara, elegirJuego, cambiarNombre, guardarPerfil, seguirJugando, cambiarEmail, descargarDatos, cerrarSesion, borrarCuenta, olvidar });
  }
  const casos = Object.freeze({ crear });
  if (typeof module !== 'undefined') module.exports = casos;
  return casos;
})();

;
// Fans Of · MI CUENTA de la web · las pestañas PERFIL y MIS JUEGOS (pantalla, tarea #299). Las abre biblioteca/cuenta-web.js con su ctx
// ({ casos, juegos, aviso, boton, alCambiarPerfil, … }); la pestaña AJUSTES va en cuenta-ajustes.js.
//   · PERFIL: TU CARA (rejilla de caras de biblioteca/caras/, con una pestaña pequeña por juego; la elegida con borde dorado), TU NOMBRE y
//     TU JUEGO FAVORITO (uno de la biblioteca, con su botón grande JUGAR A …).
//   · MIS JUEGOS: tus guardados y tus votos de hoy como enlaces (los da biblioteca/votos.js, VOTOS_WEB) y el caos primordial ilimitado.
// Usa t(), esc(), CUENTA, CARAS_CUENTA, CUENTA_PERFIL y avisar().
'use strict';
const CUENTA_PESTANAS = (() => {
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const mal = (ctx, r) => window.avisar(ctx.aviso(r));

  // ---------- TU CARA ----------
  function caraBoton(id, elegida) {
    const nombre = CUENTA_PERFIL.nombrePersonaje(id, CARAS_CUENTA);
    return `<button type="button" class="cu-cara-op${id === elegida ? ' on' : ''}" data-cara="${esc(id)}" role="radio" aria-checked="${id === elegida}" aria-label="${esc(nombre)}">`
      + `<img src="${esc(CARAS_CUENTA.ruta(id))}" alt="" loading="lazy" width="56" height="56"></button>`;
  }
  function pintarCaras(caja, ctx, grupo) {
    const elegida = ctx.casos.perfil().cara, g = CARAS_CUENTA.grupos.find(x => x.grupo === grupo) || CARAS_CUENTA.grupos[0];
    caja.querySelectorAll('.cu-grupo').forEach(b => { const on = b.dataset.grupo === g.grupo; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    caja.querySelector('.cu-caras').innerHTML = g.ids.map(id => caraBoton(id, elegida)).join('');
  }
  async function elegirCara(caja, ctx, boton) {
    const rejilla = caja.querySelector('.cu-caras'); rejilla.setAttribute('aria-busy', 'true');
    const r = await ctx.casos.elegirCara(boton.dataset.cara);
    rejilla.removeAttribute('aria-busy');
    if (!r.ok) { mal(ctx, r); if (r.motivo === 'sin_perfil') caja.querySelector('#cuenta-nombre-web').focus(); return; }
    pintarCaras(caja, ctx, caja.querySelector('.cu-grupo.on').dataset.grupo); ctx.alCambiarPerfil();
  }
  function seccionCara(caja, ctx) {
    const grupo = CUENTA_PERFIL.grupoInicial(ctx.casos.perfil().cara, CARAS_CUENTA);
    caja.insertAdjacentHTML('beforeend', sub('TU CARA')
      + `<div class="cu-grupos" role="tablist">${CARAS_CUENTA.grupos.map(g => `<button type="button" role="tab" class="cu-grupo" data-grupo="${esc(g.grupo)}">${esc(g.nombre)}</button>`).join('')}</div>`
      + `<div class="cu-caras" role="radiogroup" aria-label="${esc(t('TU CARA'))}"></div>`);
    pintarCaras(caja, ctx, grupo);
    caja.querySelector('.cu-grupos').onclick = e => { const b = e.target.closest('.cu-grupo'); if (b) pintarCaras(caja, ctx, b.dataset.grupo); };
    caja.querySelector('.cu-caras').onclick = e => { const b = e.target.closest('.cu-cara-op'); if (b) elegirCara(caja, ctx, b); };
  }

  // ---------- TU NOMBRE (el mismo en todos los juegos, servidor/36-perfil.sql) ----------
  function seccionNombre(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('TU NOMBRE') + `<p>${esc(t('Es el que ven los demás en las clasificaciones y las partidas. Se cambia en todos tus juegos.'))}</p>`
      + `<input id="cuenta-nombre-web" type="text" maxlength="14" autocomplete="nickname" placeholder="${esc(t('Tu nombre'))}" aria-label="${esc(t('Tu nombre'))}" value="${esc(ctx.casos.perfil().nombre)}">`);
    const fila = document.createElement('div'); fila.className = 'cuenta-botones';
    fila.append(ctx.boton(t('CAMBIAR NOMBRE'), 'boton ol', async () => {
      const r = await ctx.casos.cambiarNombre(caja.querySelector('#cuenta-nombre-web').value);
      if (!r.ok) { mal(ctx, r); return; }
      window.avisar(t('Ahora te llamas {n}', { n: r.perfil.nombre }), true); ctx.alCambiarPerfil();
    }));
    caja.append(fila);
  }

  // ---------- TU JUEGO FAVORITO ----------
  function pintarJugar(caja, ctx) {
    const j = CUENTA_PERFIL.juegoElegido(ctx.casos.perfil(), ctx.juegos()), a = caja.querySelector('.cu-jugar');
    a.hidden = !j;
    if (j) { a.href = j.jugar; a.textContent = t('JUGAR A {j}', { j: j.nombre }); }
  }
  function seccionJuego(caja, ctx) {
    const elegido = ctx.casos.perfil().juego;
    caja.insertAdjacentHTML('beforeend', sub('TU JUEGO FAVORITO') + `<p>${esc(t('El que más juegas: te lo dejamos a mano aquí y en la portada.'))}</p>`
      + `<select id="cu-juego" aria-label="${esc(t('TU JUEGO FAVORITO'))}"><option value="">${esc(t('Elige uno'))}</option>`
      + ctx.juegos().map(j => `<option value="${esc(j.id)}"${j.id === elegido ? ' selected' : ''}>${esc(j.nombre)}</option>`).join('') + '</select>'
      + '<a class="boton ol cu-jugar" hidden></a>');
    pintarJugar(caja, ctx);
    const sel = caja.querySelector('#cu-juego');
    sel.onchange = async () => {
      if (!sel.value) { sel.value = ctx.casos.perfil().juego; return; }   // «Elige uno» no quita el favorito
      const r = await ctx.casos.elegirJuego(sel.value, ctx.juegos());
      if (!r.ok) { sel.value = ctx.casos.perfil().juego; mal(ctx, r); return; }
      pintarJugar(caja, ctx); ctx.alCambiarPerfil();
    };
  }
  function perfil(caja, ctx) { seccionCara(caja, ctx); seccionNombre(caja, ctx); seccionJuego(caja, ctx); }

  // ---------- MIS JUEGOS ----------
  const enlace = (j, extra = '') => `<li><a href="${esc(j.jugar)}">${esc(j.nombre)}</a>${extra}</li>`;
  function lista(guardados, votos) {
    const voto = v => `<span class="cu-voto${v.voto > 0 ? ' si' : ''}">${esc(t(v.voto > 0 ? 'Lo recomiendas' : 'No lo recomiendas'))}</span>`;
    return sub('GUARDADOS') + (guardados.length ? `<ul class="cu-lista">${guardados.map(j => enlace(j)).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Aún no has guardado ningún juego: toca el marcapáginas de su tarjeta.'))}</p>`)
      + sub('TUS VOTOS DE HOY') + (votos.length ? `<ul class="cu-lista">${votos.map(v => enlace(v, voto(v))).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Hoy aún no has votado. Vota en la ficha de cada juego: un voto al día.'))}</p>`);
  }
  // el caos primordial ilimitado: es de la cuenta y vale en todos los juegos (la función pide un juego, pero el pase no depende de él)
  function pase(caja) {
    const p = document.createElement('p'); p.className = 'cuenta-pase'; caja.append(p);
    CUENTA.rpc('pvp_energia', { p_juego: 'rumble' }).then(e => {
      if (!e || !p.isConnected) return;
      const vivo = e.pase_hasta && new Date(e.pase_hasta) > new Date();
      if (!vivo && !e.activa) return;
      const f = vivo ? new Date(e.pase_hasta).toLocaleDateString(IDIOMA.actual === 'en' ? 'en-GB' : 'es-ES') : '';
      p.innerHTML = '<b>' + esc(t('CAOS PRIMORDIAL ILIMITADO')) + '</b>: ' + esc(vivo ? t('activo hasta el {f}. Vale en todos los juegos.', { f }) : t('sin activar. Se usa la energía de cada juego.'));
    }).catch(() => { /* sin red o sin la función: no se enseña nada */ });
  }
  function marcados(caja, ctx) {
    const datos = typeof VOTOS_WEB === 'undefined' ? {} : { guardados: VOTOS_WEB.guardados(), votos: VOTOS_WEB.votosDeHoy() };
    const mios = CUENTA_PERFIL.misJuegos(datos, ctx.juegos());
    caja.insertAdjacentHTML('beforeend', lista(mios.guardados, mios.votos));
  }
  function juegos(caja, ctx) { marcados(caja, ctx); pase(caja); }
  return Object.freeze({ perfil, juegos, marcados, pase });
})();

;
// Fans Of · MI CUENTA de la web · la pestaña AJUSTES (pantalla, tarea #299). La abre biblioteca/cuenta-web.js con su ctx.
//   · TU EMAIL: cambiarlo (llega un enlace al nuevo; hasta abrirlo sigue el de antes). No sale si se entra solo con Google (CUENTA.proveedores).
//   · TUS DATOS: DESCARGAR MIS DATOS, todo lo que la base guarda de tu cuenta (mis_datos(), servidor/182) en «fansof-mis-datos-AAAA-MM-DD.json».
//   · SESIÓN: CERRAR SESIÓN (este navegador) y CERRAR SESIÓN EN TODOS LOS APARATOS.
//   · los enlaces por rol (alfa, gestión, beta en Android), BORRAR MI CUENTA en rojo (hay que escribir BORRAR) y Privacidad · Condiciones.
// Usa t(), esc(), CUENTA, NUCLEO, CUENTA_PERFIL y avisar().
'use strict';
const CUENTA_AJUSTES = (() => {
  const sub = (texto, clase = '') => `<h4 class="cuenta-sub ol${clase}">${esc(t(texto))}</h4>`;
  const fila = (...botones) => { const f = document.createElement('div'); f.className = 'cuenta-botones'; f.append(...botones); return f; };

  function seccionEmail(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('TU EMAIL') + `<p>${t('Ahora entras con {e}.', { e: '<b>' + esc(CUENTA.email) + '</b>' })}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo para terminar el cambio.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '')
      + `<input id="cu-email-nuevo" type="email" autocomplete="email" inputmode="email" placeholder="${esc(t('Tu email nuevo'))}" aria-label="${esc(t('Tu email nuevo'))}">`);
    caja.append(fila(ctx.boton(t('CAMBIAR EMAIL'), 'boton sec', async () => {
      const r = await ctx.casos.cambiarEmail(caja.querySelector('#cu-email-nuevo').value, CUENTA.email);
      if (!r.ok) { window.avisar(ctx.aviso(r)); return; }
      window.avisar(t('Mira el correo de {e} y abre el enlace para terminar.', { e: r.email }), true);
      caja.innerHTML = ''; pintar(caja, ctx);   // sale el aviso de «te hemos enviado un enlace»
    })));
  }

  // el archivo lo guarda el navegador (sin pasar por ningún servidor nuestro)
  function guardarArchivo(nombre, texto) {
    const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function seccionDatos(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('TUS DATOS') + `<p>${esc(t('Todo lo que guardamos de tu cuenta, en un archivo.'))}</p>`);
    const b = ctx.boton(t('DESCARGAR MIS DATOS'), 'boton sec', async () => {
      b.disabled = true;
      const hoy = new Date(), r = await ctx.casos.descargarDatos({ año: hoy.getFullYear(), mes: hoy.getMonth() + 1, dia: hoy.getDate() });
      b.disabled = false;
      if (!r.ok) { window.avisar(ctx.aviso(r)); return; }
      guardarArchivo(r.archivo, r.texto); window.avisar(t('Descargado: {a}', { a: r.archivo }), true);
    });
    caja.append(fila(b));
  }

  function seccionSesion(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('SESIÓN'));
    const cierra = (enTodos, hecho) => async () => {
      const r = await ctx.casos.cerrarSesion(enTodos);
      if (r.ok) ctx.salir(t(hecho)); else window.avisar(ctx.aviso(r));
    };
    caja.append(fila(ctx.boton(t('CERRAR SESIÓN'), 'boton sec', cierra(false, 'Sesión cerrada')),
      ctx.boton(t('CERRAR SESIÓN EN TODOS LOS APARATOS'), 'boton sec', cierra(true, 'Sesión cerrada en todos tus aparatos'))));
  }

  // enlaces directos para quien tiene el rol: «alfa» → la copia de pruebas, «admin» → el panel /gestion, «alfa», «beta» o «admin» → la beta de Android en Play (sin rol, sin función o sin red no se enseña nada)
  async function rolEnlaces(caja, base) {
    await CUENTA.roles.refrescar(['alfa', 'admin', 'beta']);   // una sola pregunta al servidor; sin red vale lo recordado
    const [alfa, admin, beta] = [!NUCLEO.alfa && CUENTA.roles.tiene('alfa'), CUENTA.roles.tiene('admin'), CUENTA.roles.tiene('beta')];
    if (!caja.isConnected || caja.querySelector('.cuenta-roles') || !(alfa || admin || beta)) return;
    const f = document.createElement('div'); f.className = 'cuenta-botones cuenta-roles';
    const enlace = (txt, href) => { const a = document.createElement('a'); a.className = 'boton sec'; a.href = href; a.textContent = txt; f.append(a); };
    if (alfa) enlace(t('IR A LA ALFA'), base + 'alfa/');
    if (admin) enlace(t('IR A GESTIÓN'), base + 'gestion/?seccion=tablero');   // directo al tablero; /gestion entra sola con esta misma sesión (tarea #146)
    if (alfa || beta || admin) enlace(t('BETA EN ANDROID'), base + 'beta/');   // la página de la prueba cerrada de Play (web/beta/), en la misma pestaña; solo la ven los roles alfa, beta y admin
    caja.querySelector('.cu-borrar-sub').before(f);
  }

  // BORRAR MI CUENTA: el botón rojo abre la confirmación; hay que escribir la palabra (BORRAR, o su traducción) y pulsar otra vez
  function seccionBorrar(caja, ctx) {
    const palabra = t(CUENTA_PERFIL.PALABRA_BORRAR);
    caja.insertAdjacentHTML('beforeend', sub('BORRAR MI CUENTA', ' cu-borrar-sub') + `<p>${esc(t('Se borran tu cuenta y tus partidas en la nube, en todos los juegos. No se puede deshacer.'))}</p>`
      + `<div class="cu-confirma" hidden><p>${esc(t('Escribe {p} para confirmar.', { p: palabra }))}</p><input id="cu-borrar" type="text" autocomplete="off" aria-label="${esc(t('Escribe {p} para confirmar.', { p: palabra }))}"></div>`);
    const confirma = caja.querySelector('.cu-confirma');
    const b = ctx.boton(t('BORRAR MI CUENTA'), 'boton cu-rojo', async () => {
      if (confirma.hidden) { confirma.hidden = false; caja.querySelector('#cu-borrar').focus(); return; }
      const r = await ctx.casos.borrarCuenta(caja.querySelector('#cu-borrar').value, palabra);
      if (r.ok) ctx.salir(t('Cuenta borrada')); else window.avisar(r.motivo === 'sin_confirmar' ? t('Escribe {p} para confirmar.', { p: palabra }) : ctx.aviso(r));
    });
    caja.append(fila(b));
  }

  function pintar(caja, ctx) {
    if (CUENTA_PERFIL.emailSeCambia(CUENTA.proveedores)) seccionEmail(caja, ctx);
    seccionDatos(caja, ctx); seccionSesion(caja, ctx); seccionBorrar(caja, ctx);
    caja.insertAdjacentHTML('beforeend', ctx.leyes());
    rolEnlaces(caja, ctx.base).catch(() => { /* sin red: sin enlaces por rol */ });
  }
  return Object.freeze({ pintar });
})();

;
// Fans Of · MI CUENTA de la web, la ventana nueva (tarea 1079, ADR 497): de momento solo bajo /alfa/, con la clase «web-nueva» que pone menu.js.
// La abre biblioteca/cuenta-web.js con su ctx. Cuatro vistas:
//   · fuera: ENTRAR (Google primero) y, tras pedir el enlace, MIRA TU CORREO, que se queda hasta entrar o elegir otro email.
//   · ficha: nombre y cara en una sola pantalla; sale sola la primera vez y desde «Cambiar cara o nombre».
//   · dentro: MIS JUEGOS (SEGUIR JUGANDO, GUARDADOS y TUS VOTOS DE HOY) y AJUSTES (cuenta-ajustes.js).
//   · espera: mientras llega el perfil.
// Las reglas son CUENTA_PERFIL y los casos de uso CUENTA_WEB_CASOS. Usa t(), esc(), CUENTA, CARAS_CUENTA, CUENTA_PESTANAS, CUENTA_AJUSTES y avisar().
'use strict';
const CUENTA_NUEVA = (() => {
  const PESTANAS = ['juegos', 'ajustes'], CARAS_DE_ENTRADA = 12;
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const titulo = texto => `<h3 class="ol" id="cuenta-titulo">${esc(texto)}</h3>`;
  let enviado = '';   // el email al que se ha mandado el enlace en esta visita

  // ---------- fuera: ENTRAR y MIRA TU CORREO ----------
  async function pedirEnlace(caja, ctx, motivo, email, b) {
    if (!CUENTA_PERFIL.limpiarEmail(email).ok) { window.avisar(t('Ese email no parece bien escrito')); return; }
    b.disabled = true;
    try { await ctx.enviarEnlace(email); enviado = email; fuera(caja, ctx, motivo); window.avisar(t('Mira tu correo y abre el enlace'), true); }
    catch (e) { b.disabled = false; ctx.fallo(e); }
  }
  function correo(caja, ctx, motivo, email) {
    caja.innerHTML = titulo(t('MIRA TU CORREO')) + `<p>${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(email) + '</b>' })}</p>`
      + `<p class="cu-vacio">${esc(t('¿No llega? Mira en el correo no deseado.'))}</p>`;
    const otra = ctx.boton(t('ENVIAR OTRA VEZ'), 'boton sec cu-ancho', () => pedirEnlace(caja, ctx, motivo, email, otra));
    caja.append(otra, ctx.boton(t('USAR OTRO EMAIL'), 'cu-enlace', () => { enviado = ''; fuera(caja, ctx, motivo); caja.querySelector('#cuenta-email-web').focus(); }));
  }
  function fuera(caja, ctx, motivo) {
    if (enviado) { correo(caja, ctx, motivo, enviado); return; }
    caja.innerHTML = titulo(t('ENTRAR')) + `<p>${esc(motivo || t('Guarda tu partida, sigue en otro aparato y vota los prototipos. Sin contraseña.'))}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '');   // de otra visita: puede haber caducado, así que se ofrece todo
    const google = document.createElement('div'); google.hidden = true;
    google.append(ctx.boton(t('ENTRAR CON GOOGLE'), 'boton ol cu-ancho', () => CUENTA.entrarConGoogle().catch(ctx.fallo)));
    google.insertAdjacentHTML('beforeend', `<p class="cu-o">${esc(t('o con tu email'))}</p>`);
    const form = document.createElement('form'); form.noValidate = true;   // Intro también lo envía; el aviso de email mal escrito es el nuestro
    form.innerHTML = '<input id="cuenta-email-web" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" aria-label="Email">';
    const b = ctx.boton(t('ENVIARME UN ENLACE'), 'boton ol cu-ancho', null); b.type = 'submit'; form.append(b);
    form.onsubmit = e => { e.preventDefault(); pedirEnlace(caja, ctx, motivo, form.querySelector('input').value.trim(), b); };
    caja.append(google, form);
    caja.insertAdjacentHTML('beforeend', `<small class="cuenta-edad">${esc(t('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.'))}</small>` + ctx.leyes());
    ctx.googleListo().then(si => { if (!si) return; google.hidden = false; b.className = 'boton sec cu-ancho'; });   // con Google, el email pasa a segundo
  }

  // ---------- ficha: nombre y cara ----------
  const caraBoton = (id, elegida) => `<button type="button" class="cu-cara-op${id === elegida ? ' on' : ''}" data-cara="${esc(id)}" role="radio" aria-checked="${id === elegida}" aria-label="${esc(CUENTA_PERFIL.nombrePersonaje(id, CARAS_CUENTA))}">`
    + `<img src="${esc(CARAS_CUENTA.ruta(id))}" alt="" width="72" height="72"></button>`;
  function ficha(caja, ctx, alAcabar) {
    const p = ctx.casos.perfil(), nueva = !p.nombre;
    let cara = p.cara, ids = CUENTA_PERFIL.carasDeEntrada(CARAS_CUENTA, cara, CARAS_DE_ENTRADA);
    caja.innerHTML = titulo(t(nueva ? '¿CÓMO TE LLAMAS?' : 'TU NOMBRE Y TU CARA')) + `<p>${esc(t('Es el que ven los demás en las clasificaciones y las partidas. Se cambia en todos tus juegos.'))}</p>`
      + `<form novalidate><input id="cuenta-nombre-web" type="text" maxlength="14" autocomplete="nickname" placeholder="${esc(t('Tu nombre'))}" aria-label="${esc(t('Tu nombre'))}" value="${esc(p.nombre)}">`
      + sub('ELIGE TU CARA') + `<div class="cu-caras" role="radiogroup" aria-label="${esc(t('ELIGE TU CARA'))}"></div></form>`;
    const form = caja.querySelector('form'), rejilla = caja.querySelector('.cu-caras');
    const pinta = () => { rejilla.innerHTML = ids.map(id => caraBoton(id, cara)).join(''); };
    rejilla.onclick = e => { const b = e.target.closest('.cu-cara-op'); if (!b) return; cara = b.dataset.cara; pinta(); rejilla.querySelector('.on').focus(); };
    const mas = ctx.boton(t('Ver las {n} caras', { n: CARAS_CUENTA.ids.length }), 'cu-enlace', () => { ids = CARAS_CUENTA.ids; mas.remove(); pinta(); });
    const listo = ctx.boton(t('GUARDAR Y SEGUIR'), 'boton ol cu-ancho', null); listo.type = 'submit';
    form.append(mas, listo);
    if (!nueva) form.append(ctx.boton(t('VOLVER'), 'cu-enlace', alAcabar));
    form.onsubmit = async e => {
      e.preventDefault(); listo.disabled = true;
      const r = await ctx.casos.guardarPerfil({ nombre: form.querySelector('input').value, cara });
      listo.disabled = false;
      if (r.cambiado) ctx.alCambiarPerfil();
      if (!r.ok) { window.avisar(ctx.aviso(r)); if (r.motivo !== 'red') form.querySelector('input').focus(); return; }
      alAcabar();
    };
    pinta();
  }

  // ---------- dentro: MIS JUEGOS y AJUSTES ----------
  const cuando = c => (c.clave === 'hoy' ? t('Hoy') : c.clave === 'ayer' ? t('Ayer') : t('Hace {n} días', { n: c.n }));
  // el cartel del juego; si aún no tiene, su primera captura
  function dibujo(j) {
    const im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.width = 1280; im.height = 720;
    im.onerror = () => { im.onerror = null; if (j.captura) im.src = j.captura; else im.remove(); };
    im.src = `biblioteca/anuncios/${j.id}.jpg`;
    return im;
  }
  function tarjeta(j, grande) {
    const a = document.createElement('a'); a.className = 'cu-seguir' + (grande ? ' grande' : ''); a.href = j.jugar;
    a.append(dibujo(j));
    a.insertAdjacentHTML('beforeend', `<span class="cu-pie"><span><b>${esc(j.nombre)}</b><small>${esc(cuando(j.cuando))}</small></span>${grande ? `<span class="boton ol">${esc(t('JUGAR'))}</span>` : ''}</span>`);
    return a;
  }
  async function seguir(hueco, ctx) {
    const r = await ctx.casos.seguirJugando(ctx.juegos(), new Date());
    if (!hueco.isConnected) return;   // ha cambiado de pestaña mientras llegaba
    hueco.innerHTML = sub('SEGUIR JUGANDO'); hueco.removeAttribute('aria-busy');
    if (!r.ok) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('No hemos podido leer tus partidas. Prueba otra vez en un rato.'))}</p>`); return; }
    if (!r.juegos.length) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('Cuando juegues con tu cuenta, tu partida saldrá aquí.'))}</p><a class="boton ol cu-ancho" href="games/pop/">${esc(t('JUGAR A {j}', { j: 'FANS OF POP' }))}</a>`); return; }
    const fila = document.createElement('div'); fila.className = 'cu-seguir-fila';
    fila.append(...r.juegos.map((j, i) => tarjeta(j, i === 0)));
    hueco.append(fila);
  }
  function misJuegos(panel, ctx) {
    const hueco = document.createElement('div'); hueco.className = 'cu-hueco'; hueco.setAttribute('aria-busy', 'true'); hueco.innerHTML = sub('SEGUIR JUGANDO');
    // los guardados y los votos pueden llegar del servidor con la ventana ya abierta: se repintan mientras siga en pantalla
    const marcados = document.createElement('div'), pinta = () => {
      if (!marcados.isConnected) { document.removeEventListener('votos:cambio', pinta); return; }
      marcados.innerHTML = ''; CUENTA_PESTANAS.marcados(marcados, ctx);
    };
    panel.append(hueco, marcados); seguir(hueco, ctx); pinta(); document.addEventListener('votos:cambio', pinta);
    CUENTA_PESTANAS.pase(panel);
  }
  function pestana(caja, ctx, cual, antes) {
    caja.querySelectorAll('.cu-pestanas button').forEach(b => { const on = b.dataset.pestana === cual; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const panel = caja.querySelector('.cu-panel'); panel.innerHTML = '';
    (cual === 'ajustes' ? CUENTA_AJUSTES.pintar : misJuegos)(panel, ctx);
    TRANSICION_PESTANAS.entra(panel, PESTANAS, antes, cual);
  }
  function dentro(caja, ctx) {
    enviado = '';
    let actual = 'juegos';
    caja.innerHTML = `<div class="cu-cab"><img class="cu-cara" width="88" height="88" alt=""><div class="cu-quien"><h3 class="ol" id="cuenta-titulo"></h3></div></div>`
      + `<div class="cu-pestanas" role="tablist"><button type="button" role="tab" data-pestana="juegos">${esc(t('MIS JUEGOS'))}</button><button type="button" role="tab" data-pestana="ajustes">${esc(t('AJUSTES'))}</button></div><div class="cu-panel" role="tabpanel"></div>`;
    caja.querySelector('.cu-quien').append(ctx.boton(t('Cambiar cara o nombre'), 'cu-enlace', ctx.abrirFicha));
    caja.querySelector('.cu-pestanas').onclick = e => { const b = e.target.closest('[data-pestana]'); if (!b || b.dataset.pestana === actual) return; const antes = actual; actual = b.dataset.pestana; pestana(caja, ctx, actual, antes); };
    ctx.pintarCabecera(); pestana(caja, ctx, actual, actual);
  }
  const espera = caja => { caja.innerHTML = titulo(t('Mi cuenta')) + `<p class="cu-vacio">${esc(t('Cargando…'))}</p>`; };

  // el tabulador no sale de la ventana mientras está abierta: del último control pasa al primero, y al revés. Se escucha en toda la página porque al
  // repintar una vista desaparece el botón que tenía el foco
  function encierraFoco(ventana, abierta) {
    document.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || !abierta()) return;
      const l = [...ventana.querySelectorAll('button, a[href], input, select')].filter(x => x.offsetParent && !x.disabled);
      const borde = e.shiftKey ? l[0] : l[l.length - 1], foco = document.activeElement;
      if (foco !== borde && foco !== ventana && ventana.contains(foco)) return;
      e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus();
    });
  }
  return Object.freeze({ fuera, ficha, dentro, espera, encierraFoco });
})();

;
// Fans Of · la CUENTA en la web de la librería (index.html de la raíz): entrar con Google o con un enlace al email y, dentro, la ventana MI CUENTA (tarea #299).
// Es la misma cuenta que usan los juegos (core/js/sistema/cuenta.js: el mismo navegador comparte la sesión), así que entrar aquí es entrar en todos.
// Sin contraseña. Un invitado (sin email) puede mirarlo todo; la cuenta hace falta para guardar favoritos en la nube y para votar (biblioteca/votos.js).
// MI CUENTA: arriba tu cara (88 px), tu nombre y tu email; debajo tres pestañas, PERFIL y MIS JUEGOS (biblioteca/cuenta-pestanas.js) y AJUSTES
// (biblioteca/cuenta-ajustes.js). Las reglas son CUENTA_PERFIL (cuenta-perfil.js) y los casos de uso CUENTA_WEB_CASOS (cuenta-casos.js); aquí se juntan
// con CUENTA de core (los puertos) y se pinta el marco. Tu cara también sale en el menú (menu.js, pintaMenuCuenta) y se recuerda en este navegador
// ('fansof-cuenta-cara') para que el menú de las demás páginas la pinte sin preguntar al servidor.
// Expone window.abrirCuenta(motivo), window.conCuenta(), window.avisar() y CUENTA_WEB.juegoFavorito() (el juego favorito del perfil);
// avisa con 'cuenta-cambio' cuando se entra o se sale y con 'cuenta-perfil' cuando llega o cambia el perfil.
// Usa lo que define index.html, novedades/ventana.js y tienda.js: t(), esc(), CUENTA, TARJETAS y datosDe().
'use strict';
const CUENTA_WEB = (() => {
  const base = location.pathname.replace(/[^/]*$/, '');
  const conCuenta = () => !!(CUENTA.activa && !CUENTA.invitado && CUENTA.email);
  window.conCuenta = conCuenta;

  // aviso corto abajo: lo usan también los favoritos y los votos
  let reloj = 0;
  window.avisar = (texto, bien) => {
    let a = document.getElementById('aviso-web');
    if (!a) { a = document.createElement('div'); a.id = 'aviso-web'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    a.textContent = texto; a.className = 'on' + (bien ? ' bien' : ''); clearTimeout(reloj); reloj = setTimeout(() => { a.className = ''; }, 4500);
  };
  window.toast = (m, bien) => window.avisar(m, bien);   // cuenta.js avisa con toast() al volver del enlace del email

  // los casos de uso con CUENTA de core como puertos
  const casos = CUENTA_WEB_CASOS.crear({ caras: CARAS_CUENTA, reglas: CUENTA_PERFIL, servidor: {
    leer: () => CUENTA.rpc('perfil_leer', {}),
    ponerCara: id => CUENTA.rpc('perfil_poner_cara', { p_cara: id }),
    ponerJuego: id => CUENTA.rpc('perfil_poner_juego', { p_juego: id }),
    ponerNombre: n => CUENTA.ponNombre(n),
    misDatos: () => CUENTA.rpc('mis_datos', {}),
    cambiarEmail: e => CUENTA.guardarConEmail(e),   // PUT /auth/v1/user con el email: Supabase manda el enlace de confirmación al nuevo
    emailPuede: () => CUENTA.rpc('cuenta_email_puede', {}),
    cerrar: alcance => CUENTA.cerrarSesion(alcance),
    borrar: () => CUENTA.borrarCuenta(),
    partidas: () => CUENTA.misPartidas(),
  } });
  let lista = null;   // los juegos que se pueden elegir como favorito: las tarjetas de la biblioteca (tienda.js)
  const juegos = () => lista || (lista = CUENTA_PERFIL.juegosDeBiblioteca(TARJETAS.map(s => { const d = datosDe(s); return { tarjeta: s.id, nombre: d.nombre, jugar: d.jugar, captura: d.capturas[0] }; })));
  const aviso = r => t(CUENTA_PERFIL.aviso(r.motivo), { m: r.mensaje || '?', f: CUENTA_NOMBRE.cuando(r.desde, IDIOMA.actual) });   // f: desde cuándo, con 'nombre_espera' o 'email_espera'

  // ---------- la cara del menú, recordada en este navegador para las demás páginas ----------
  const CARA_GUARDADA = 'fansof-cuenta-cara';
  let perfilListo = false;
  function caraGuardada() {
    try { const c = JSON.parse(localStorage.getItem(CARA_GUARDADA) || 'null'); return c && c.usuario === CUENTA.usuario ? c.src : ''; } catch (e) { return ''; }
  }
  function recordarCara(vista) {
    try {
      if (vista.tipo === 'cara') localStorage.setItem(CARA_GUARDADA, JSON.stringify({ usuario: CUENTA.usuario, src: CARAS_CUENTA.ruta(vista.id) }));
      else localStorage.removeItem(CARA_GUARDADA);
    } catch (e) { /* sin almacenamiento: el menú de las demás páginas enseña la foto de Google, como antes */ }
  }
  const caraVisible = () => CUENTA_PERFIL.caraVisible({ cara: casos.perfil().cara, foto: CUENTA.foto }, CARAS_CUENTA, '');
  function pintarMenu() {
    const con = conCuenta(), vista = caraVisible();
    const imagen = !con ? '' : (perfilListo ? (vista.tipo === 'defecto' ? '' : vista.src) : (caraGuardada() || CUENTA.foto));
    window.pintaMenuCuenta(con, imagen, con ? t('Mi cuenta') : t('Entrar'));
  }
  // el perfil ha llegado o ha cambiado: el menú, lo recordado y quien escuche (la franja de la portada)
  function alCambiarPerfil() {
    perfilListo = true; recordarCara(caraVisible()); pintarMenu(); pintarCabecera();
    document.dispatchEvent(new CustomEvent('cuenta-perfil'));
  }
  async function cargarPerfil() {
    if (!conCuenta()) { casos.olvidar(); perfilListo = false; pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-perfil')); return; }
    const r = await casos.cargar();
    if (r.ok) alCambiarPerfil();   // sin red se queda lo de antes (el menú con la cara recordada)
    return r;
  }

  // ---------- la ventana ----------
  const menu = document.getElementById('m-cuenta');
  const modal = document.createElement('div');
  modal.className = 'cuenta-fondo'; modal.hidden = true;
  modal.innerHTML = '<div class="cuenta-caja" role="dialog" aria-modal="true" aria-labelledby="cuenta-titulo"><button type="button" class="nov-x ol" aria-label="Cerrar" data-x>✕</button><div id="cuenta-cuerpo"></div></div>';
  document.body.appendChild(modal);
  const caja = modal.querySelector('.cuenta-caja'), cuerpo = modal.querySelector('#cuenta-cuerpo');
  const NUEVA = document.documentElement.classList.contains('web-nueva');   // la ventana nueva (biblioteca/cuenta-nueva.js), de momento solo en la alfa
  if (NUEVA) { caja.classList.add('cuenta-nueva'); caja.tabIndex = -1; CUENTA_NUEVA.encierraFoco(caja, () => !modal.hidden); }
  let abridor = null;   // quién abrió la ventana nueva: al cerrarla recupera el foco
  const cerrar = () => { modal.hidden = true; if (NUEVA && abridor) { abridor.focus(); abridor = null; } if (!document.getElementById('ficha') || document.getElementById('ficha').hidden) document.body.style.overflow = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-x]')) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) { cerrar(); e.stopImmediatePropagation(); } }, true);

  const fallo = e => window.avisar(e && e.prueba ? e.message : t('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual
  const leyes = () => `<small class="cuenta-leyes"><a href="${base}privacidad/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Privacidad'))}</a> · <a href="${base}condiciones/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Condiciones de uso'))}</a></small>`;
  const boton = (texto, clase, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = fn; return b; };
  let google = false, pestana = 'perfil';
  // un solo botón para el email: si ya hay cuenta con él, entra; si no, la crea (guardando también lo del invitado de este navegador)
  async function enviarEnlace(email) {
    try { await CUENTA.entrarConEmail(email); } catch (err) {
      if (!/signups? not allowed|not found/i.test(err.message)) throw err;
      await CUENTA.guardarConEmail(email);
    }
  }
  const googleListo = CUENTA.activa ? CUENTA.googleListo() : Promise.resolve(false);

  // tras salir o borrar la cuenta: todo vuelve a «Entrar»
  function salir(texto) {
    window.avisar(texto, true); casos.olvidar(); perfilListo = false; recordarCara({ tipo: 'defecto' });
    pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); document.dispatchEvent(new CustomEvent('cuenta-perfil')); cerrar();
  }
  // lo que reciben las pestañas
  const ctx = { casos, juegos, base, aviso, fallo, boton, leyes, alCambiarPerfil, salir, enviarEnlace, abrirFicha: () => abrirFicha(), googleListo: () => googleListo, pintarCabecera: () => pintarCabecera() };

  function pintarCabecera() {
    const cab = cuerpo.querySelector('.cu-cab'); if (!cab) return;
    const p = casos.perfil(), vista = caraVisible();
    const img = cab.querySelector('.cu-cara');
    img.onerror = () => { const d = CARAS_CUENTA.ruta(CUENTA_PERFIL.CARA_POR_DEFECTO); if (!img.src.endsWith(d)) img.src = d; };   // la foto de Google que no carga
    img.src = vista.src; img.referrerPolicy = vista.tipo === 'foto' ? 'no-referrer' : '';
    img.alt = vista.tipo === 'cara' ? CUENTA_PERFIL.nombrePersonaje(vista.id, CARAS_CUENTA) : '';
    cab.querySelector('h3').textContent = p.nombre || t('Aún sin nombre');
  }
  function pintarPestana(cual) {
    const antes = pestana; pestana = CUENTA_PERFIL.pestana(cual);
    cuerpo.querySelectorAll('.cu-pestanas button').forEach(b => { const on = b.dataset.pestana === pestana; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const panel = cuerpo.querySelector('.cu-panel'); panel.innerHTML = '';
    ({ perfil: CUENTA_PESTANAS.perfil, juegos: CUENTA_PESTANAS.juegos, ajustes: CUENTA_AJUSTES.pintar })[pestana](panel, ctx);
    TRANSICION_PESTANAS.entra(panel, CUENTA_PERFIL.PESTANAS, antes, pestana);   // el panel se desliza hacia el lado al que se va (biblioteca/transicion-pestanas.js)
  }
  const NOMBRES = { perfil: 'PERFIL', juegos: 'MIS JUEGOS', ajustes: 'AJUSTES' };
  function pintarDentro() {
    caja.classList.add('cuenta-dentro');
    cuerpo.innerHTML = `<div class="cu-cab"><img class="cu-cara" width="88" height="88" alt=""><div class="cu-quien"><h3 class="ol" id="cuenta-titulo"></h3><p class="cu-email">${esc(CUENTA.email)}</p></div></div>
      <div class="cu-pestanas" role="tablist">${CUENTA_PERFIL.PESTANAS.map(p => `<button type="button" role="tab" data-pestana="${p}">${esc(t(NOMBRES[p]))}</button>`).join('')}</div>
      <div class="cu-panel" role="tabpanel"></div>`;
    cuerpo.querySelector('.cu-pestanas').onclick = e => { const b = e.target.closest('[data-pestana]'); if (b) pintarPestana(b.dataset.pestana); };
    pintarCabecera(); pintarPestana(pestana);
  }

  function pintarFuera(motivo) {
    caja.classList.remove('cuenta-dentro');
    cuerpo.innerHTML = `<h3 class="ol" id="cuenta-titulo">${esc(t('ENTRAR'))}</h3>`
      + `<p>${esc(motivo || t('Entra con tu cuenta para marcar tus juegos favoritos y votar. Sin contraseña.'))}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '')
      + `<input id="cuenta-email-web" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" aria-label="Email">`;
    const fila = document.createElement('div'); fila.className = 'cuenta-botones';
    fila.append(boton(t('ENVIARME UN ENLACE'), 'boton ol', async () => {
      const v = (document.getElementById('cuenta-email-web').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { window.avisar(t('Ese email no parece bien escrito')); return; }
      try {
        await enviarEnlace(v);
        window.avisar(t('Mira tu correo y abre el enlace'), true); pintarFuera(motivo);
      } catch (err) { fallo(err); }
    }));
    if (google) fila.append(boton(t('ENTRAR CON GOOGLE'), 'boton sec', () => CUENTA.entrarConGoogle().catch(fallo)));
    cuerpo.append(fila);
    cuerpo.insertAdjacentHTML('beforeend', `<small class="cuenta-edad">${esc(t('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.'))}</small>` + leyes());
  }

  // ---------- la ventana nueva: qué vista toca ----------
  function ver(vista) {
    caja.classList.toggle('cuenta-dentro', vista === 'dentro'); caja.scrollTop = 0;
    if (vista === 'ficha') CUENTA_NUEVA.ficha(cuerpo, ctx, () => ver('dentro')); else CUENTA_NUEVA[vista](cuerpo, ctx);
    caja.focus({ preventScroll: true });
  }
  function verFuera(motivo) { caja.classList.remove('cuenta-dentro'); CUENTA_NUEVA.fuera(cuerpo, ctx, motivo); caja.focus({ preventScroll: true }); }
  // el perfil, pidiéndolo si aún no ha llegado; avisa y dice false si no se puede leer: sin él no se sabe si la cuenta tiene nombre
  async function tenerPerfil() {
    if (perfilListo) return true;
    const r = await cargarPerfil();
    if (r && !r.ok) window.avisar(aviso(r));
    return perfilListo;
  }
  async function abrirFicha() { if (await tenerPerfil() && !modal.hidden) ver('ficha'); }
  async function abrirNueva(motivo) {
    if (modal.hidden) abridor = document.activeElement;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    if (!conCuenta()) { verFuera(motivo); return; }
    if (!perfilListo) ver('espera');
    const hay = await tenerPerfil();
    if (modal.hidden) return;
    if (!conCuenta()) verFuera(motivo);   // la sesión había caducado y se ha sabido al pedir el perfil
    else ver(!hay || casos.perfil().nombre ? 'dentro' : 'ficha');
  }

  window.abrirCuenta = motivo => {
    if (NUEVA) { abrirNueva(motivo); return; }
    if (conCuenta()) { pestana = 'perfil'; pintarDentro(); cargarPerfil(); } else pintarFuera(motivo);
    modal.hidden = false; document.body.style.overflow = 'hidden';
    const i = document.getElementById('cuenta-email-web'); if (i) setTimeout(() => i.focus(), 50);
  };
  menu.onclick = e => { e.preventDefault(); window.abrirCuenta(); };
  pintarMenu();
  if (location.hash === '#cuenta') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => window.abrirCuenta(), 300); }   // venías de otra página de la web con «Entrar»
  googleListo.then(v => { google = v; });
  cargarPerfil();
  document.addEventListener('cuenta-cambio', () => { if (conCuenta() !== perfilListo) cargarPerfil(); });
  // al volver del enlace del email la sesión llega en la dirección: cuenta.js la lee al cargar la página, un momento después
  window.addEventListener('load', () => setTimeout(() => { pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); }, 1500));

  // el juego favorito de la cuenta si hay cuenta, perfil y el juego sigue en la biblioteca; si no, null
  const juegoFavorito = () => (conCuenta() && perfilListo ? CUENTA_PERFIL.juegoElegido(casos.perfil(), juegos()) : null);
  return Object.freeze({ juegoFavorito });
})();

;
// Fans Of · GUARDAR (favoritos, con un marcapáginas) y «¿LO RECOMIENDAS? SÍ / NO» de la librería (index.html de la raíz).
// En los de EN PAUSA el mismo voto pregunta «¿QUIERES QUE VUELVA?» (SÍ = que lo retomemos).
// Servidor: servidor/27-votos-de-juegos.sql y 28-recomendaciones.sql. Nada de emojis: los iconos se dibujan aquí (ICONO).
//   · El marcapáginas en cada tarjeta y en la ficha: tus guardados salen los primeros de la biblioteca. Sin cuenta se guardan solo en este navegador;
//     con cuenta, también en ella (así te siguen a otros aparatos). Junto a él se ve cuántas cuentas lo tienen guardado.
//   · En la ficha, SÍ / NO con una nota opcional y la barra de «% lo recomienda»: un voto por juego y día (el día cambia a las 00:00 de España) y otro al momento si el juego saca versión nueva.
//     Hace falta cuenta (no vale invitado). La nota la leemos solo nosotros: no se enseña a nadie.
// Usa lo que ya hay en la página: t(), esc(), TARJETAS, ENTRADAS, CUENTA, y de biblioteca/cuenta-web.js conCuenta(), abrirCuenta() y avisar().
// Expone VOTOS_WEB (tus guardados y tus votos de hoy) para MI CUENTA → MIS JUEGOS.
'use strict';
(() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // públicos: las reglas las pone la base de datos
  const GUARDADO = 'fansof-favoritos';
  // lo público del servidor (totales, puntos, recomendaciones), sin sesión: si no contesta, se vuelve a pedir a los 5, 15 y 45 s; agotados, alRendirse()
  const REINTENTOS = [5, 15, 45];
  function pedirPublico(rpc, alLlegar, alRendirse = () => {}, intento = 0) {
    const fallo = () => { if (intento < REINTENTOS.length) setTimeout(() => pedirPublico(rpc, alLlegar, alRendirse, intento + 1), REINTENTOS[intento] * 1000); else alRendirse(); };
    fetch(SERVIDOR + '/rest/v1/rpc/' + rpc, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(rpc + ': ' + r.status))))
      .then(alLlegar, fallo);   // un fallo dentro de alLlegar no se reintenta: es de programación y sale en la consola
  }
  const slug = id => id.replace(/^g-/, '');
  const leer = () => { try { const l = JSON.parse(localStorage.getItem(GUARDADO) || '[]'); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
  let favs = leer(), totales = {}, avisado = false, listo = false;   // listo: el servidor ya tiene las funciones (si no, solo van los guardados de este navegador y no se ve ni cuenta ni voto)
  const guardar = () => { try { localStorage.setItem(GUARDADO, JSON.stringify(favs)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const original = TARJETAS.slice();
  // las tarjetas viven en grupos (NUESTROS FAVORITOS, PROTOTIPOS y ARCHIVO): cada una se ordena dentro del suyo.
  // El grupo es lo que tiene justo antes de su tanda de tarjetas (el título o la nota) y su cola, lo que va justo después (null: el final de la sección).
  const vecino = (s, lado) => { let e = s[lado]; while (e && e.matches('section.game')) e = e[lado]; return e; };
  const grupo = new Map(), colas = new Map();
  for (const s of original) { const g = vecino(s, 'previousElementSibling'); grupo.set(s, g); colas.set(g, vecino(s, 'nextElementSibling')); }
  // ARCHIVO (data-archivo en index.html): el mismo SÍ / NO, pero la pregunta es si quieres que vuelva. Es informativo: no hay umbral que lo devuelva (ADR 104)
  // un recuerdo (data-recuerdo) está en el Archivo pero no se pide que vuelva: conserva el voto normal.
  const pideVuelta = id => { const s = document.getElementById(id); return !!(s && s.dataset.archivo && !('recuerdo' in s.dataset)); };
  const SI_TXT = id => (pideVuelta(id) ? 'Quiero que vuelva' : 'Lo recomiendo'), NO_TXT = id => (pideVuelta(id) ? 'Que siga archivado' : 'No lo recomiendo');
  const es = id => favs.includes(id);
  // los iconos, dibujados con el contorno grueso de la serie
  const ICONO = {
    marca: on => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 5h20v30l-10-8-10 8z" fill="${on ? '#ffcb3d' : 'none'}" stroke="#20102c" stroke-width="${on ? 3.5 : 6}" stroke-linejoin="round"/>${on ? '' : '<path d="M10 5h20v30l-10-8-10 8z" fill="none" stroke="#cdb9ea" stroke-width="3" stroke-linejoin="round"/>'}</svg>`,
    arriba: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6L6 22h9v12h10V22h9z" fill="#fff6ea" stroke="#20102c" stroke-width="3.5" stroke-linejoin="round"/></svg>',
    abajo: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34L6 18h9V6h10v12h9z" fill="#fff6ea" stroke="#20102c" stroke-width="3.5" stroke-linejoin="round"/></svg>',
  };
  let recomiendan = {};   // juego → { si, total }: el último voto de cada cuenta (28-recomendaciones.sql)

  // ---------- el orden: los favoritos primero ----------
  function ordenar() {
    // los de LOS MÁS PEDIDOS llevan su puesto (data-puesto): no se recolocan
    for (const s of [...original.filter(s => es(s.id)), ...original.filter(s => !es(s.id))].filter(s => !s.dataset.puesto)) s.parentNode.insertBefore(s, colas.get(grupo.get(s)));
  }
  const cuantos = id => totales[slug(id)] || 0;
  const etiqueta = id => `${ICONO.marca(es(id))}${cuantos(id) ? `<span>${cuantos(id)}</span>` : ''}`;
  function pintarCorazones() {
    for (const s of original) {
      const b = s.querySelector('.corazon'); if (!b) continue;
      b.innerHTML = etiqueta(s.id); b.classList.toggle('on', es(s.id)); b.setAttribute('aria-pressed', es(s.id));
      b.setAttribute('aria-label', es(s.id) ? t('Quitar de guardados') : t('Guardar'));
    }
    const f = document.getElementById('fi-fav');
    document.dispatchEvent(new CustomEvent('votos:cambio'));   // las tarjetas pequeñas del catálogo nuevo repintan sus botones
    if (f && ficha.id) { f.innerHTML = `${ICONO.marca(es(ficha.id))}<span>${esc(es(ficha.id) ? t('GUARDADO') : t('GUARDAR'))}${cuantos(ficha.id) ? ' · ' + cuantos(ficha.id) : ''}</span>`; f.classList.toggle('on', es(ficha.id)); f.setAttribute('aria-pressed', es(ficha.id)); }
  }
  async function alternar(id) {
    const si = !es(id);
    favs = si ? [...favs, id] : favs.filter(x => x !== id);
    guardar(); pintarCorazones(); ordenar();
    if (listo && conCuenta()) {
      totales[slug(id)] = Math.max(0, cuantos(id) + (si ? 1 : -1)); pintarCorazones();
      try { const r = await CUENTA.rpc('poner_favorito', { p_juego: slug(id), p_si: si }); if (r && r.ok === false && r.motivo === 'tope') avisar(t('Ya tienes muchos guardados. Quita alguno.')); } catch (e) { /* se reintenta al sincronizar la próxima vez */ }
    } else if (listo && si && !avisado) { avisado = true; avisar(t('Guardado en este navegador. Entra con tu cuenta para llevarte tus guardados a otros aparatos.'), true); }
  }
  for (const s of original) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'corazon';
    b.onclick = e => { e.stopPropagation(); alternar(s.id); };
    s.appendChild(b);
  }
  document.getElementById('fi-fav').onclick = () => { if (ficha.id) alternar(ficha.id); };

  // con cuenta: los de la cuenta y los de este navegador se juntan (y los que solo estaban aquí suben)
  async function sincronizar() {
    if (!listo || !conCuenta()) return;
    try {
      const nube = (await CUENTA.rpc('mis_favoritos', {})) || [], ids = nube.map(n => 'g-' + n).filter(id => original.some(s => s.id === id));
      for (const id of favs) if (!ids.includes(id) && original.some(s => s.id === id)) CUENTA.rpc('poner_favorito', { p_juego: slug(id), p_si: true }).catch(() => {});
      favs = [...new Set([...favs, ...ids])]; guardar(); ordenar(); pintarCorazones();
    } catch (e) { /* sin conexión: se queda lo de este navegador */ }
  }
  // los totales son públicos: se piden sin sesión (así quien solo mira no crea una cuenta de invitado)
  pedirPublico('favoritos_totales', d => {
      listo = true; totales = d && typeof d === 'object' ? d : {};
      caja.hidden = false; pintarCorazones(); pintarMinis(); sincronizar();
      if (!ficha.caja.hidden && ficha.id) { voto.clave = ''; cargarVoto(ficha.id); }
    });

  // LOS MÁS PEDIDOS (ADR 103): los puntos de cada juego (guardados + recomendaciones SÍ) y cuándo llegó el último; la portada destaca los 4 prototipos con más. Público y solo números.
  // Mientras llegan, un aviso en su sitio; sin respuesta tras los reintentos, el aviso ofrece REINTENTAR.
  const pedirDestacados = () => pedirPublico('votos_destacados', d => { if (d && typeof d === 'object') AGRUPAR.destacar(d); }, () => AGRUPAR.sinPedidos(pedirDestacados));
  AGRUPAR.esperarPedidos(); pedirDestacados();

  // ---------- SÍ / NO en la tarjeta: votar sin abrir la ficha (sin nota) ----------
  // Lo votado hoy se apunta en este navegador para marcar el botón; el servidor es quien manda (si ya habías votado, contesta ya_votado).
  // El formateador se crea una vez: crearlo cuesta (en un móvil, varios ms) y se pregunta por cada tarjeta al pintar (tarea 510 del tablero)
  const FECHA_MADRID = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' });
  const HOY = () => FECHA_MADRID.format(new Date());
  const CACHE = 'fansof-votos-hoy';
  // Lo leído se recuerda mientras el texto guardado y el día no cambien: la portada nueva pregunta por cada tarjeta a cada aviso. Nadie lo modifica
  // (apuntar() hace uno nuevo), así que recordarlo no cambia lo que se lee.
  let leido = { texto: null, hoy: '', c: null };
  function leerCache() {
    const hoy = HOY();
    let texto; try { texto = localStorage.getItem(CACHE); } catch (e) { texto = null; }
    if (leido.c && leido.texto === texto && leido.hoy === hoy) return leido.c;
    let c; try { c = JSON.parse(texto || '{}'); } catch (e) { c = null; }
    leido = { texto, hoy, c: c && c.dia === hoy ? c : { dia: hoy, v: {} } };
    return leido.c;
  }
  const votoDe = (c, id, ver) => c.v[id + '|' + ver] || 0;
  const votoGuardado = (id, ver) => votoDe(leerCache(), id, ver);
  function apuntar(id, ver, v) { const c = leerCache(), nuevo = { ...c, v: { ...c.v, [id + '|' + ver]: v } }; try { localStorage.setItem(CACHE, JSON.stringify(nuevo)); } catch (e) { /* solo vale mientras la página esté abierta */ } pintarMinis(); document.dispatchEvent(new CustomEvent('votos:cambio')); }
  const verDe = id => (ENTRADAS[id] && ENTRADAS[id].ver) || '';
  function pintarMinis() {
    const c = leerCache();   // una lectura para todas las tarjetas
    for (const s of original) {
      const box = s.querySelector('.votos-tarjeta'); if (!box) continue;
      box.hidden = !listo; const v = votoDe(c, s.id, verDe(s.id));
      box.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', Number(b.dataset.v) === v); b.classList.toggle('apagado', !!v && Number(b.dataset.v) !== v); });
    }
  }
  // SÍ (1) o NO (-1) sin abrir la ficha: desde la tarjeta de siempre o desde las pequeñas del catálogo nuevo (VOTOS_WEB.votar)
  async function votar(id, v) {
    const ver = verDe(id);
    if (!conCuenta()) { abrirCuenta(t('Entra con tu cuenta para votar.')); return; }
    if (!ENTRADAS[id]) { avisar(t('Cargando…')); return; }
    if (votoGuardado(id, ver)) { avisar(t('Hoy ya has votado este juego. Mañana puedes volver, o antes si sale una versión nueva.')); return; }
    try {
      const r = await CUENTA.rpc('votar_juego', { p_juego: slug(id), p_version: ver, p_voto: v, p_nota: '' });
      if (r && r.ok) { apuntar(id, ver, v); sumar(id, v); avisar(t('¡Voto enviado! Si quieres dejar una nota, abre la ficha del juego.'), true); }
      else if (r && r.motivo === 'ya_votado') { apuntar(id, ver, v); avisar(t('Hoy ya has votado este juego. Mañana puedes volver, o antes si sale una versión nueva.')); }
      else if (r && r.motivo === 'tope') avisar(t('Hoy has votado muchos juegos. Vuelve mañana.'));
      else if (r && r.motivo === 'sin_cuenta') abrirCuenta(t('Entra con tu cuenta para votar.'));
      else avisar(t('No se ha podido enviar el voto. Prueba otra vez.'));
    } catch (err) { avisar(t('No se ha podido enviar el voto. Prueba otra vez.')); }
  }
  for (const s of original) {
    const box = document.createElement('div'); box.className = 'votos-tarjeta'; box.hidden = true;
    box.innerHTML = `<button type="button" data-v="1" aria-label="${esc(t(SI_TXT(s.id)))}">${ICONO.arriba}</button><button type="button" data-v="-1" aria-label="${esc(t(NO_TXT(s.id)))}">${ICONO.abajo}</button>`;
    box.onclick = e => {
      e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
      votar(s.id, Number(b.dataset.v));
    };
    (s.querySelector('.cap-img') || s).appendChild(box);   // sobre la captura, abajo a la derecha: así no tapa el nombre ni la versión
  }

  // ---------- el voto de la ficha ----------
  const caja = document.getElementById('fi-voto'); caja.hidden = true;
  const voto = { clave: '', id: '', ver: '', estado: 'cargando', hecho: 0, elegido: 0 };
  // la barra de «% lo recomienda» (sin votos todavía, no sale)
  function barra(id) {
    const r = recomiendan[slug(id)]; if (!r || !r.total) return '';
    const pc = Math.round(100 * r.si / r.total), txt = pideVuelta(id) ? '{p} % quiere que vuelva' : '{p} % lo recomienda';
    return `<div class="reco-barra" role="img" aria-label="${esc(t(txt, { p: pc }))}"><i style="width:${pc}%"></i></div>`
      + `<div class="reco-datos"><span>${esc(t(txt, { p: pc }))}</span><span>${esc(t(r.total === 1 ? '1 voto' : '{n} votos', { n: r.total }))}</span></div>`;
  }
  // un voto nuevo se suma al momento (el recuento de verdad llega la próxima vez que se abre la web)
  function sumar(id, v) { const k = slug(id), r = recomiendan[k] || { si: 0, total: 0 }; recomiendan[k] = { si: r.si + (v > 0 ? 1 : 0), total: r.total + 1 }; }
  function pintarVoto() {
    const archivo = pideVuelta(voto.id), cab = `<h4 class="ol">${esc(t(archivo ? '¿QUIERES QUE VUELVA?' : '¿LO RECOMIENDAS?'))}</h4>`;
    if (voto.estado === 'cargando') { caja.innerHTML = cab + `<p>${esc(t('Cargando…'))}</p>` + barra(voto.id); return; }
    if (voto.estado === 'hecho') {
      caja.innerHTML = cab + `<p class="voto-gracias">${esc(t(archivo ? (voto.hecho > 0 ? '¡Gracias! Hoy has pedido que vuelva.' : '¡Gracias! Hoy has votado que siga archivado.') : (voto.hecho > 0 ? '¡Gracias! Hoy lo has recomendado.' : '¡Gracias! Hoy no lo has recomendado.')))}</p>` + barra(voto.id) + `<small>${esc(t('Mañana puedes volver a votar, o antes si sale una versión nueva.'))}</small>`;
      return;
    }
    const p = v => `aria-pressed="${voto.elegido === v}" aria-label="${esc(t(v > 0 ? SI_TXT(voto.id) : NO_TXT(voto.id)))}"`;
    caja.innerHTML = cab + `<p>${esc(t(archivo ? 'Un voto al día. Así sabemos cuánta gente quiere que vuelva.' : 'Un voto al día por juego. Si sale una versión nueva, puedes votar otra vez.'))}</p>`
      + `<div class="voto-botones"><button type="button" class="voto si ol" data-v="1" ${p(1)}>${ICONO.arriba}${esc(t('SÍ'))}</button><button type="button" class="voto no ol" data-v="-1" ${p(-1)}>${ICONO.abajo}${esc(t('NO'))}</button></div>`
      + (voto.elegido ? `<textarea id="voto-nota" maxlength="500" placeholder="${esc(t('¿Por qué? (opcional)'))}" aria-label="${esc(t('Nota'))}"></textarea>`
        + `<button type="button" class="boton ol voto-enviar">${esc(t('ENVIAR'))}</button><small>${esc(t('Tu nota la leemos solo nosotros: no se enseña a nadie más.'))}</small>`
        : (conCuenta() ? '' : `<small>${esc(t('Para votar necesitas entrar con tu cuenta.'))}</small>`)) + barra(voto.id);
  }
  async function cargarVoto(id) {
    if (!listo) return;
    const e = ENTRADAS[id], ver = (e && e.ver) || '';
    const clave = id + '|' + ver;
    if (voto.clave === clave && voto.estado !== 'cargando') return;   // ya está pintado (la ficha se repinta cuando llegan las novedades)
    Object.assign(voto, { clave, id, ver, estado: conCuenta() ? 'cargando' : 'libre', hecho: 0, elegido: 0 });
    pintarVoto();
    if (!conCuenta()) return;
    try {
      const r = await CUENTA.rpc('mi_voto_de_hoy', { p_juego: slug(id), p_version: ver });
      if (voto.clave !== clave) return;
      if (r && r.voto) { Object.assign(voto, { estado: 'hecho', hecho: r.voto }); apuntar(id, ver, r.voto); } else voto.estado = 'libre';
    } catch (err) { if (voto.clave !== clave) return; voto.estado = 'libre'; }
    pintarVoto();
  }
  caja.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('voto')) {
      if (!conCuenta()) { abrirCuenta(t('Entra con tu cuenta para votar.')); return; }
      voto.elegido = Number(b.dataset.v); pintarVoto();
      const n = document.getElementById('voto-nota'); if (n) n.focus({ preventScroll: true });
    } else if (b.classList.contains('voto-enviar')) {
      const nota = (document.getElementById('voto-nota') || {}).value || '', v = voto.elegido, clave = voto.clave;
      b.disabled = true;
      try {
        const r = await CUENTA.rpc('votar_juego', { p_juego: slug(voto.id), p_version: voto.ver, p_voto: v, p_nota: nota });
        if (voto.clave !== clave) return;
        if (r && r.ok) { Object.assign(voto, { estado: 'hecho', hecho: v }); apuntar(voto.id, voto.ver, v); sumar(voto.id, v); pintarVoto(); }
        else if (r && r.motivo === 'ya_votado') { Object.assign(voto, { estado: 'hecho', hecho: v }); apuntar(voto.id, voto.ver, v); pintarVoto(); }
        else if (r && r.motivo === 'tope') { avisar(t('Hoy has votado muchos juegos. Vuelve mañana.')); b.disabled = false; }
        else if (r && r.motivo === 'sin_cuenta') { abrirCuenta(t('Entra con tu cuenta para votar.')); b.disabled = false; }
        else { avisar(t('No se ha podido enviar el voto. Prueba otra vez.')); b.disabled = false; }
      } catch (err) { avisar(t('No se ha podido enviar el voto. Prueba otra vez.')); b.disabled = false; }
    }
  });

  document.addEventListener('ficha-abierta', ev => {
    pintarCorazones();
    const id = ev.detail.id;
    cargarVoto(id);
  });
  document.addEventListener('ficha-cerrada', () => { voto.clave = ''; });
  document.addEventListener('cuenta-cambio', () => { sincronizar(); if (!ficha.caja.hidden && ficha.id) { voto.clave = ''; cargarVoto(ficha.id); } pintarCorazones(); });

  // el recuento de recomendaciones es público: se pide sin sesión, como los guardados
  pedirPublico('recomendaciones_totales', d => { recomiendan = d && typeof d === 'object' ? d : {}; if (!ficha.caja.hidden && ficha.id && voto.estado !== 'cargando') pintarVoto(); });
  // lo que enseña MI CUENTA → MIS JUEGOS (biblioteca/cuenta-pestanas.js): tus guardados (ids de tarjeta, 'g-pop') y lo que votaste hoy desde este navegador
  // y lo que necesitan las tarjetas pequeñas del catálogo nuevo (biblioteca/portada-catalogo.js): su estado, los iconos y las dos acciones; avisa con 'votos:cambio'
  window.VOTOS_WEB = Object.freeze({
    estado: id => ({ listo, guardado: es(id), cuantos: cuantos(id), voto: votoGuardado(id, verDe(id)), si: SI_TXT(id), no: NO_TXT(id) }),
    icono: Object.freeze({ marca: on => ICONO.marca(on), arriba: ICONO.arriba, abajo: ICONO.abajo }),
    guardar: id => alternar(id),
    votar: (id, v) => votar(id, v),
    guardados: () => favs.slice(),
    votosDeHoy: () => { const v = new Map(); for (const [k, voto] of Object.entries(leerCache().v)) v.set(k.split('|')[0], voto); return [...v].map(([tarjeta, voto]) => ({ tarjeta, voto })); },
  });
  ordenar(); pintarCorazones();
  setInterval(pintarMinis, 3000);   // las versiones de cada juego llegan por separado: se repinta hasta que estén
})();

;
// Fans Of · el panel ALFA de la librería: solo lo ve quien ha entrado con una cuenta con el rol «alfa» (servidor/34-alfa-roles.sql).
// Lista los juegos de la copia de pruebas (alfa/actual.json, lo escribe la Action alfa.yml) con su versión y los enlaza a alfa/games/<juego>/.
// Sin rol, sin sesión o sin esa función en la base de datos no se enseña nada, ni un botón. Usa lo que define index.html: t(), esc(), CUENTA.
'use strict';
(() => {
  if (NUCLEO.alfa || !CUENTA.activa) return;   // en la propia copia de pruebas no hace falta
  const base = location.pathname.replace(/[^/]*$/, '');
  async function pintar() {
    if (document.getElementById('alfa-panel') || CUENTA.invitado) return;
    if (!CUENTA.roles.vigente()) await CUENTA.roles.refrescar(['alfa']);   // lo recordado vale unas horas (y sin red, también)
    if (!CUENTA.roles.tiene('alfa')) return;
    let a; try { a = await (await fetch(base + 'alfa/actual.json', { cache: 'no-store' })).json(); } catch (e) { return; }
    const lugar = [...document.querySelectorAll('h2.sec')].pop(); if (!lugar) return;
    const sec = document.createElement('section'); sec.id = 'alfa-panel';
    const fecha = a.fecha ? new Date(a.fecha).toLocaleString() : '';
    sec.innerHTML = `<h2 class="sec ol">${esc(t('ALFA'))}</h2>
      <p class="note">${esc(t('Copia de pruebas con lo último de main.'))} <b>${esc(a.hash || '')}</b> · ${esc(fecha)}<br>${esc(a.mensaje || '')}</p>
      <div class="partes">${Object.entries(a.juegos || {}).map(([j, v]) => `<a href="${base}alfa/games/${esc(j)}/"><b>${esc(j)}</b><span>${esc(v)}</span></a>`).join('')}</div>`;
    lugar.closest('section').before(sec);
  }
  document.addEventListener('cuenta-cambio', pintar);
  window.addEventListener('load', () => setTimeout(pintar, 800));
})();

;
// Fans Of · ALFA, las reglas de la puerta de probadores (tarea 698, ADR 441): adónde manda la puerta a quien no puede jugar la copia de pruebas y qué
// lee la librería de esa dirección. Solo datos y cuentas con textos: sin DOM, sin red, sin reloj. Lo usan core/js/sistema/alfa.js (el juego se va
// a la librería de la alfa, así se para entero) y web/biblioteca/puerta-alfa.js (pinta el aviso y, con el rol, devuelve al juego).
'use strict';
const ALFA_PUERTA_REGLAS = (() => {
  // por qué no se puede jugar: la clave va en la dirección y la frase la traduce quien la pinta
  const MOTIVOS = Object.freeze({
    'sin-red': 'No se ha podido comprobar tu acceso a la copia de pruebas. Revisa la conexión y recarga.',
    invitado: 'Esta es la copia de pruebas de Fans Of. Entra con tu cuenta de probador para jugar.',
    'sin-rol': 'Esta cuenta no tiene acceso a la copia de pruebas. Pídelo a Microblizz.',
  });
  const CARPETA = '/alfa/';

  // la raíz de la alfa de una ruta («/alfa/» o «/FansOf/alfa/»), o null si la ruta no está dentro
  function raiz(ruta) {
    const i = String(ruta || '').indexOf(CARPETA);
    return i < 0 ? null : ruta.slice(0, i + CARPETA.length);
  }

  // la vuelta, limpia, si es válida: una ruta de esta misma web (empieza por una sola «/», sin «\» ni caracteres de control ni espacios, que el
  // navegador quitaría), dentro de la alfa y que no sea la propia librería de la alfa. Se pasa por el lector de direcciones con un origen de
  // mentira y tiene que seguir en él. Si no, null.
  const ORIGEN = 'https://misma-web.invalid';
  function vuelta(v) {
    if (typeof v !== 'string' || !v.startsWith('/') || v.startsWith('//') || /[\\\s\u0000-\u001F\u007F]/.test(v)) return null;
    let u; try { u = new URL(v, ORIGEN); } catch (e) { return null; }   // una ruta que no se puede leer no es una vuelta (resultado con nombre: null)
    if (u.origin !== ORIGEN) return null;
    const r = raiz(u.pathname);
    return r && u.pathname !== r ? u.pathname + u.search + u.hash : null;
  }

  // la dirección de la librería de la alfa con el motivo y la vuelta; null si no estamos en la alfa o el motivo no existe
  // ubicacion: { pathname, search, hash } (el location de la página)
  function destino(ubicacion, motivo) {
    const r = raiz(ubicacion && ubicacion.pathname);
    if (!r || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    const v = vuelta(ubicacion.pathname + (ubicacion.search || '') + (ubicacion.hash || ''));
    return r + '?puerta=' + encodeURIComponent(motivo) + (v ? '&vuelta=' + encodeURIComponent(v) : '');
  }

  // lo que trae la dirección de la librería: { motivo, vuelta } (vuelta null si falta o no es válida), o null si no hay puerta
  function lee(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    const motivo = p.get('puerta');
    if (!motivo || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    return { motivo, vuelta: vuelta(p.get('vuelta')) };
  }

  // la búsqueda sin los parámetros de la puerta (para dejar la dirección limpia al cerrar el aviso)
  function sinPuerta(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    p.delete('puerta'); p.delete('vuelta');
    const s = p.toString();
    return s ? '?' + s : '';
  }

  // la librería pública, por encima de la alfa (adonde lleva «VOLVER A LA LIBRERÍA»)
  const publica = ruta => (raiz(ruta) || CARPETA).slice(0, -CARPETA.length + 1);

  // qué hace la librería con una puerta pendiente: puerta { motivo, vuelta } o null; cuenta { comprobada, alfa, invitado } (comprobada: el servidor
  // ha contestado; invitado: invitado de verdad, sin cuenta guardada). Devuelve { accion: 'nada' | 'volver' | 'cerrar' | 'aviso', a?, motivo? }
  function decide(puerta, cuenta) {
    if (!puerta) return { accion: 'nada' };
    if (cuenta.alfa) return puerta.vuelta ? { accion: 'volver', a: puerta.vuelta } : { accion: 'cerrar' };   // con el rol (recordado o recién visto), a jugar
    if (!cuenta.comprobada) return { accion: 'aviso', motivo: puerta.motivo };   // sin respuesta del servidor: el motivo con el que llegó
    return { accion: 'aviso', motivo: cuenta.invitado ? 'invitado' : 'sin-rol' };
  }

  return Object.freeze({ MOTIVOS, raiz, vuelta, destino, lee, sinPuerta, publica, decide });
})();
if (typeof module !== 'undefined') module.exports = ALFA_PUERTA_REGLAS;

;
// Fans Of · la puerta de probadores en la librería de la alfa (tarea 698, ADR 441). Un juego de la alfa abierto sin el rol «alfa» se va aquí
// (core/js/sistema/alfa.js) con ?puerta=<motivo>&vuelta=<juego>: se pinta el aviso «SOLO PROBADORES» encima de la librería, con ENTRAR CON GOOGLE
// (sin cuenta guardada) y VOLVER A LA LIBRERÍA (la pública). Si la cuenta tiene el rol, vuelve sola al juego. La puerta pendiente se guarda en la
// pestaña (sessionStorage) porque la vuelta de Google trae la página sin su búsqueda. Reglas puras en core/js/sistema/alfa-puerta-reglas.js.
// Usa lo que define index.html: t(), CUENTA.
'use strict';
(() => {
  const R = ALFA_PUERTA_REGLAS, CLAVE = 'fansof-alfa-puerta';
  if (!R.raiz(location.pathname)) return;   // solo la librería de la alfa: la pública nunca pinta la puerta (ni con ?puerta= ni con una pendiente)
  const guardada = () => { try { return R.lee(sessionStorage.getItem(CLAVE) || ''); } catch (e) { console.error('puerta alfa: no se lee la pestaña', e); return null; } };
  const guarda = q => { try { if (q) sessionStorage.setItem(CLAVE, q); else sessionStorage.removeItem(CLAVE); } catch (e) { console.error('puerta alfa: no se guarda en la pestaña', e); } };

  const deLaDireccion = R.lee(location.search);
  if (deLaDireccion) guarda(location.search);
  const puerta = deLaDireccion || guardada();
  if (!puerta) return;
  const conCuenta = typeof CUENTA !== 'undefined';
  let caja = null;
  // sin cuenta guardada: invitado de verdad, o ninguna cuenta (la librería no crea invitados; el juego sí)
  const sinCuentaGuardada = () => conCuenta && (!CUENTA.usuario || !!CUENTA.invitadoDeVerdad);

  function quita() { if (caja) caja.remove(); caja = null; document.body.style.overflow = ''; }
  function cierra() {   // se olvida la puerta y la dirección queda limpia
    guarda(null); quita();
    history.replaceState(null, '', location.pathname + R.sinPuerta(location.search) + location.hash);
  }
  const boton = (txt, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(txt); b.addEventListener('click', fn);
    b.style.cssText = 'font:800 15px system-ui,sans-serif;padding:10px 16px;border-radius:10px;border:3px solid #20102c;background:#ffcb3d;color:#20102c;cursor:pointer';
    return b;
  };
  function aviso(motivo) {
    quita();
    caja = document.createElement('div'); caja.id = 'puerta-alfa'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true');
    caja.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:#20102c;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;padding:24px';
    const dentro = document.createElement('div'); dentro.style.cssText = 'max-width:420px';
    const h = document.createElement('h1'); h.textContent = t('SOLO PROBADORES'); h.style.cssText = 'font:900 28px system-ui,sans-serif;margin:0 0 12px';
    const p = document.createElement('p'); p.textContent = t(R.MOTIVOS[motivo]);
    const botones = document.createElement('div'); botones.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px';
    if (conCuenta && CUENTA.activa && sinCuentaGuardada()) botones.append(boton('ENTRAR CON GOOGLE', () => CUENTA.entrarConGoogle().catch(e => { p.textContent = e.message; })));
    botones.append(boton('VOLVER A LA LIBRERÍA', () => { guarda(null); location.href = R.publica(location.pathname); }));
    dentro.append(h, p, botones); caja.append(dentro); document.body.append(caja); document.body.style.overflow = 'hidden';
  }
  function actua(cuenta) {
    const d = R.decide(puerta, cuenta);
    if (d.accion === 'volver') { guarda(null); location.replace(d.a); }
    else if (d.accion === 'cerrar') cierra();
    else if (d.accion === 'aviso') aviso(d.motivo);
  }

  // primero lo que se sabe ya (el rol recordado), para que el aviso salga sin esperar a la red; luego lo que diga el servidor
  const ahora = () => ({ comprobada: false, alfa: conCuenta && CUENTA.roles.tiene('alfa'), invitado: sinCuentaGuardada() });
  async function comprueba() {
    if (!conCuenta) return;
    const r = await CUENTA.roles.refrescar(['alfa']);
    actua(r.ok ? { comprobada: true, alfa: r.valor.roles.tiene('alfa'), invitado: sinCuentaGuardada() } : ahora());
  }
  actua(ahora());
  comprueba();
  document.addEventListener('cuenta-cambio', comprueba);   // al volver de entrar con Google, o al cambiar de cuenta
})();

;
// Fans Of · LA PORTADA NUEVA («Arcade nocturno», tarea #69): las piezas del rediseño que solo tiene la portada (ADR 128 y 303).
// El logo y la barra de abajo los monta menu.js, para todas las páginas (ADR 135); su estilo, en estilo/web.css y biblioteca/portada-nueva.css. Aquí se añade:
//   · el bloque «Tú decides cuál terminamos» alrededor de LOS MÁS PEDIDOS (agrupar.js lo crea cuando contesta el servidor), con su botón IR A VOTAR,
//   · la franja «Apóyanos» bajo la biblioteca, que lleva a la página de donaciones apoyanos/ (tarea #291),
//   · el número de novedades sin ver en «Novedades» del menú y de la barra, en vez de la tira amarilla del titular,
//   · y lo que la barra de abajo hace distinto en la portada («Votar» y «Novedades»).
// Las piezas llevan la clase «pn» (solo un nombre).
// Usa lo que ya hay en la página: t(), esc() y abrirNovedades() (novedades/ventana.js).
'use strict';
(() => {
  // a dónde lleva «Votar»: al bloque de los más pedidos si ya ha llegado; si no, al catálogo de todos los juegos (portada-catalogo.js, tarea #277)
  const sitioVotar = () => (document.getElementById('mas-pedidos') ? '#mas-pedidos' : '#catalogo');

  // la barra de abajo la monta menu.js para todas las páginas; aquí, lo que solo sabe la portada: a dónde lleva «Votar» y la ventana de novedades
  function barra() {
    const b = document.querySelector('.pn-barra'); if (!b) return;
    b.querySelector('[data-pn="votar"]').addEventListener('click', e => { e.currentTarget.href = sitioVotar(); });
    b.querySelector('[data-pn="novedades"]').addEventListener('click', e => {
      if (typeof abrirNovedades !== 'function') return;   // sin la ventana, el enlace baja a #novedades como siempre
      e.preventDefault(); abrirNovedades(e.currentTarget);
    });
  }
  // TÚ DECIDES CUÁL TERMINAMOS: envuelve LOS MÁS PEDIDOS cuando aparece (lo crea agrupar.js al contestar el servidor; sin respuesta no sale)
  function bloqueVotar() {
    const sec = document.getElementById('mas-pedidos');
    if (!sec || sec.querySelector('.pn-votar')) return !!sec;
    sec.insertAdjacentHTML('afterbegin', `<div class="pn pn-votar"><p class="pn-votar-t">${esc(t('TÚ DECIDES CUÁL TERMINAMOS'))}</p>
      <p class="pn-votar-p">${esc(t('Juega los prototipos y vota en su ficha: lo que más pedís es en lo que nos centramos.'))}</p></div>`);
    sec.insertAdjacentHTML('beforeend', `<a class="pn pn-ir-votar ol" href="#catalogo">${esc(t('IR A VOTAR'))}</a>`);
    return true;
  }
  function esperarVotar() {
    if (bloqueVotar()) return;
    const bib = document.getElementById('biblioteca'); if (!bib) return;
    const ojo = new MutationObserver(() => { if (bloqueVotar()) ojo.disconnect(); });
    ojo.observe(bib, { childList: true });
  }

  // APÓYANOS: una franja llamativa entre la biblioteca y lo legal; en el móvil es la forma de llegar a la página (el menú de arriba no enseña enlaces)
  function franjaApoyo() {
    const antes = document.getElementById('legal') || document.getElementById('comunidad'); if (!antes || document.querySelector('.pn-apoyanos')) return;
    antes.insertAdjacentHTML('beforebegin', `<a class="pn pn-apoyanos" href="apoyanos/"><span class="pn-apoyanos-t ol">${esc(t('APÓYANOS'))}</span>
      <span class="pn-apoyanos-p">${esc(t('Ayúdanos a pararle los pies a Microblizz.'))}</span><span class="pn-apoyanos-b">${esc(t('VER CÓMO'))}</span></a>`);
  }

  // NOVEDADES: con algo sin ver, un número en «Novedades» del menú de arriba y de la barra del móvil, en vez de la tira del titular (Arkioner, 23-11-2026).
  // Lo cuenta novedades/ventana.js (data-novedades-nuevas en <html> y el aviso 'novedades:nuevas'); abrir la ventana lo pone a cero.
  function insignias() {
    document.querySelectorAll('.pn-insignia').forEach(x => x.remove());
    const n = Number(document.documentElement.dataset.novedadesNuevas) || 0;
    if (!montada || !n) return;
    const txt = esc(n === 1 ? t('1 nueva') : t('{n} nuevas', { n }));
    document.querySelectorAll('#abrir-novedades, .pn-barra a[data-pn="novedades"]')
      .forEach(a => a.insertAdjacentHTML('beforeend', `<span class="pn pn-insignia" role="status" aria-label="${txt}">${n}</span>`));
  }
  document.addEventListener('novedades:nuevas', insignias);

  let montada = false;
  function aplicar() {
    if (montada) return;
    montada = true;
    barra(); esperarVotar(); franjaApoyo(); insignias();
  }
  aplicar();
})();

;
// Fans Of · LA PORTADA · buscar, filtrar por etiqueta y ordenar los juegos del catálogo (tarea #277, ADR 188). Regla pura: sin pantalla, reloj ni almacenamiento.
// La usa biblioteca/portada-catalogo.js. Un juego es { id, nombre, etiquetas: [..], favorito, orden, textos: [..] }:
//   orden  → su puesto en la página (desempata siempre);
//   textos → lo que se puede buscar además del nombre y las etiquetas (p. ej. lo mismo traducido al idioma de la pantalla).
// Órdenes (MODOS): «nuevos» (fecha de la última versión, novedades/fechas.json; sin fecha, al final), «nombre» (A-Z sin el «Fans of» del principio),
// «votados» (puntos de votos_destacados(); a igual puntos, quien llegó más tarde a ellos, como LOS MÁS PEDIDOS; sin puntos, al final) y «favoritos» (los favoritos arriba y luego el resto, cada parte en el orden de la página).
'use strict';
const CATALOGO = (() => {
  const MODOS = ['nuevos', 'nombre', 'votados', 'favoritos'];
  // minúsculas y sin tildes, para que «puzle» encuentre «Puzle» y «accion» encuentre «Acción»
  const plano = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const sinFansOf = n => plano(n).replace(/^fans of\s+/, '');
  const buscable = j => [j.nombre, ...(j.etiquetas || []), ...(j.textos || [])].map(plano).join(' | ');

  // texto: lo escrito en el buscador (todas sus palabras tienen que salir); etiqueta: la etiqueta elegida ('' = todas)
  function filtrar(juegos, { texto = '', etiqueta = '' } = {}) {
    const palabras = plano(texto).split(/\s+/).filter(Boolean), et = plano(etiqueta);
    return juegos.filter(j => (!et || (j.etiquetas || []).some(x => plano(x) === et))
      && palabras.every(p => buscable(j).includes(p)));
  }

  const porOrden = (a, b) => a.orden - b.orden;
  const COMPARA = {
    nuevos: ({ fechas }) => (a, b) => String((fechas && fechas[b.id]) || '').localeCompare(String((fechas && fechas[a.id]) || '')) || porOrden(a, b),
    nombre: () => (a, b) => sinFansOf(a.nombre).localeCompare(sinFansOf(b.nombre), 'es') || porOrden(a, b),
    votados: ({ votos }) => {
      const v = j => (votos && votos[j.id]) || {}, p = j => Number(v(j).puntos) || 0, llegada = j => Date.parse(v(j).ultimo) || 0;
      return (a, b) => p(b) - p(a) || llegada(b) - llegada(a) || porOrden(a, b);   // el mismo desempate que LOS MÁS PEDIDOS (grupos.js)
    },
    favoritos: () => (a, b) => (!!b.favorito - !!a.favorito) || porOrden(a, b),
  };
  // modo: uno de MODOS (otro cualquiera, «nuevos»); datos: { fechas: { id: 'AAAA-MM-DD…' }, votos: { id: { puntos } } }. Devuelve una lista nueva.
  const ordenar = (juegos, modo, datos = {}) => [...juegos].sort((COMPARA[modo] || COMPARA.nuevos)(datos));
  const modoValido = m => (MODOS.includes(m) ? m : 'nuevos');

  // las etiquetas para los botones de filtrar: las que más juegos tienen (al menos 2), y a igual número, la que sale antes en la página
  function etiquetasFrecuentes(juegos, cuantas = 8) {
    const cuenta = new Map();
    [...juegos].sort(porOrden).forEach(j => (j.etiquetas || []).forEach(x => cuenta.set(x, (cuenta.get(x) || 0) + 1)));
    return [...cuenta].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, cuantas).map(([x]) => x);
  }
  // NUESTROS FAVORITOS (la fila de arriba de la biblioteca): solo los favoritos, en el orden de la página
  const favoritos = juegos => juegos.filter(j => j.favorito).sort(porOrden);
  return { MODOS, filtrar, ordenar, modoValido, etiquetasFrecuentes, favoritos };
})();

;
// Fans Of · LA PORTADA · JUGADOS ÚLTIMAMENTE: la regla de qué juegos has abierto hace poco desde la web (Arkioner, 23-11-2026). Regla pura: sin pantalla,
// reloj ni almacenamiento; la pantalla (biblioteca/portada-catalogo.js) le pasa la lista guardada, la hora y los juegos que se ven en la portada.
// Una entrada es { id: 'karts', cuando: <ms> }; la lista va de la más reciente a la más vieja, sin repetir juego.
'use strict';
const JUGADOS = (() => {
  const GUARDA = 8;   // se guardan algunos más de los que se enseñan: si uno sale de la portada, el siguiente ocupa su sitio
  const valida = e => e && typeof e.id === 'string' && /^[a-z0-9-]+$/.test(e.id) && Number.isFinite(e.cuando);
  // lo leído del almacenamiento puede ser cualquier cosa: solo pasan las entradas bien formadas
  const limpia = lista => (Array.isArray(lista) ? lista.filter(valida) : []);
  // el juego al que lleva un enlace de la portada ('games/karts/', '/alfa/games/karts/?x=1'…), o '' si no lleva a un juego
  const idDeEnlace = href => (String(href || '').match(/(?:^|\/)games\/([a-z0-9-]+)\/?(?:[?#]|$)/) || [])[1] || '';
  // apunta que se ha abierto el juego id: sube el primero (sin repetirse) y la lista no pasa de GUARDA
  const anotar = (lista, id, cuando) => [{ id, cuando }, ...limpia(lista).filter(e => e.id !== id)].slice(0, GUARDA);
  // los n más recientes (6 si no se dice) de los que se ven en la portada (vivos: los ids que hay)
  const ultimos = (lista, vivos, n = 6) => limpia(lista).map(e => e.id).filter(id => vivos.includes(id)).slice(0, n);
  return Object.freeze({ GUARDA, idDeEnlace, anotar, ultimos });
})();

;
// Fans Of · LA PORTADA NUEVA · el catálogo con buscador y orden y la fila de NOVEDADES (tarea #277, ADR 188 y 303).
//   · JUGADOS ÚLTIMAMENTE: arriba del DESTACADO, hasta 6 juegos que abriste desde la web, para volver rápido (la regla, biblioteca/jugados.js). Cada enlace a un
//     juego que se toca en la portada se apunta en este navegador (fansof-jugados), para que la fila ya tenga algo al abrirlo.
//   · NUESTROS FAVORITOS: arriba de la biblioteca, una fila con los favoritos (los que marca /gestion → Juegos, ADR 203) y su JUGAR.
//   · NOVEDADES: bajo el carrusel DESTACADO, una fila que se desliza de lado con los juegos de versión más reciente (novedades/fechas.json).
//   · TODOS LOS JUEGOS: una sola rejilla con todo lo vivo (favoritos, que repiten, y prototipos juntos; el Archivo sigue aparte y plegado), cada juego con su captura,
//     y encima una barra fija con el buscador, el botón ORDENAR (abre una hoja desde abajo) y las etiquetas para filtrar. El orden se recuerda en el navegador.
// No mueve las tarjetas de siempre: pinta las suyas aparte (clase «pn») y portada-catalogo.css esconde los grupos de siempre (sus tarjetas siguen en la página y alimentan este catálogo). Buscar, filtrar y ordenar es la regla pura CATALOGO (biblioteca/catalogo.js). Usa de la página: TARJETAS, datosDe() y abrirFicha()
// (tienda.js), AGRUPAR.alVotos() (agrupar.js), esc() y t(). Las fechas llegan con el aviso «portada:destacado» de tienda.js.
'use strict';
(() => {
  const GUARDADO = 'fansof-portada-orden', MAX_NOVEDADES = 8, MAX_JUGADOS = 6, GUARDADO_JUGADOS = 'fansof-jugados';
  const leerJugados = () => { try { return JSON.parse(localStorage.getItem(GUARDADO_JUGADOS) || '[]'); } catch (e) { return []; } };
  const guardarJugados = l => { try { localStorage.setItem(GUARDADO_JUGADOS, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: la fila no sale */ } };
  // tocar cualquier enlace a un juego (JUGAR, la ficha, el DESTACADO…) lo apunta como jugado
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'), id = a ? JUGADOS.idDeEnlace(a.getAttribute('href')) : '';
    if (id) guardarJugados(JUGADOS.anotar(leerJugados(), id, Date.now()));
  }, true);
  const NOMBRES = { nuevos: 'Más nuevos', nombre: 'Nombre A-Z', votados: 'Más votados', favoritos: 'Favoritos primero' };
  const EXPLICA = { nuevos: 'La última versión publicada, arriba', nombre: 'Por orden alfabético', votados: 'Lo que más pide la gente', favoritos: 'Los que elegimos nosotros y luego el resto' };
  const leerModo = () => { try { return CATALOGO.modoValido(localStorage.getItem(GUARDADO)); } catch (e) { return 'nuevos'; } };
  const guardarModo = m => { try { localStorage.setItem(GUARDADO, m); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const estado = { texto: '', etiqueta: '', modo: leerModo(), fechas: {}, votos: {} };
  let juegos = [], montado = false;

  // los juegos vivos (sin el Archivo ni los que /gestion → Juegos quita de la portada, ADR 203), con lo que necesitan la regla y la tarjeta
  function leerJuegos() {
    return TARJETAS.filter(s => s.dataset.tipo !== 'Archivo' && !s.hidden && s.isConnected).map((s, orden) => {
      const d = datosDe(s);
      return { id: s.id.replace(/^g-/, ''), tarjeta: s.id, nombre: d.nombre, etiquetas: d.etiquetas,
        favorito: 'favorito' in s.dataset, orden, color: d.color, captura: d.capturas[0] || '', jugar: d.jugar };
    });
  }
  function sello(j) {
    if (document.querySelector(`#${j.tarjeta} .marca-nuevo`)) return `<span class="pn-sello pn-sello-nuevo">${esc(t('NUEVO'))}</span>`;
    return j.favorito ? `<span class="pn-sello pn-sello-fav">${esc(t('FAVORITO'))}</span>` : '';
  }
  function puntos(j) {
    const p = Number(estado.votos[j.id] && estado.votos[j.id].puntos) || 0;
    if (!p) return '';
    return `<span class="pn-puntos">${esc(p === 1 ? t('1 punto') : t('{p} puntos', { p }))}</span>`;
  }
  // GUARDAR (el marcapáginas) y SÍ / NO sobre la captura, como en las tarjetas de siempre: estado, iconos y acciones de VOTOS_WEB (votos.js).
  // Los votos salen cuando el servidor contesta (estado().listo); el marcapáginas, siempre (sin servidor se guarda en este navegador).
  function acciones(tarjeta) {
    if (typeof VOTOS_WEB === 'undefined') return '';
    const e = VOTOS_WEB.estado(tarjeta), I = VOTOS_WEB.icono;
    const marca = `<button type="button" class="pn-marca${e.guardado ? ' on' : ''}" data-accion="guardar" aria-pressed="${e.guardado}"
      aria-label="${esc(t(e.guardado ? 'Quitar de guardados' : 'Guardar'))}">${I.marca(e.guardado)}${e.cuantos ? `<span>${e.cuantos}</span>` : ''}</button>`;
    if (!e.listo) return marca;
    const voto = v => `<button type="button" data-accion="votar" data-v="${v}" aria-pressed="${e.voto === v}"${e.voto && e.voto !== v ? ' class="apagado"' : ''}
      aria-label="${esc(t(v > 0 ? e.si : e.no))}">${v > 0 ? I.arriba : I.abajo}</button>`;
    return `${marca}<span class="pn-votos">${voto(1)}${voto(-1)}</span>`;
  }
  // tras guardar o votar (aviso 'votos:cambio'), solo se repintan los botones: así no se pierde el foco ni se mueve nada.
  // Solo se toca la tarjeta cuyos botones cambian: el aviso llega varias veces al cargar y rehacer las ~60 de golpe da tirones (tarea 510 del tablero).
  // Los botones de .pn-acciones solo los escriben mini() y repintarAcciones(): lo que se les puso se recuerda aquí y se compara con eso.
  const pintado = new WeakMap();   // .pn-acciones → el HTML que se le puso la última vez
  const recienPintado = new Map();   // tarjeta → el HTML de sus botones en el último mini() (las de una misma pasada son iguales)
  function repintarAcciones() {
    document.querySelectorAll('.pn-mini').forEach(m => {
      const a = m.querySelector('.pn-acciones'), h = a && acciones(m.dataset.tarjeta);
      if (a && pintado.get(a) !== h) { a.innerHTML = h; pintado.set(a, h); }
    });
  }
  const anota = (tarjeta, h) => { recienPintado.set(tarjeta, h); return h; };
  // pone las tarjetas pequeñas en su caja y recuerda los botones con que salen, para que el próximo 'votos:cambio' no las rehaga si no cambian
  function poner(caja, html) {
    caja.innerHTML = html; FONDO_DIFERIDO.vigila(caja);
    caja.querySelectorAll('.pn-mini').forEach(m => { const a = m.querySelector('.pn-acciones'); if (a) pintado.set(a, recienPintado.get(m.dataset.tarjeta)); });
  }
  // una tarjeta pequeña: la captura de fondo, el sello, el nombre y su primera etiqueta; JUGAR abajo. Tocarla (fuera de JUGAR y los botones) abre la ficha.
  const mini = (j, conJugar = true) => `<article class="pn-mini" data-tarjeta="${esc(j.tarjeta)}" tabindex="0" role="button" aria-label="${esc(j.nombre)}" style="--wc:${esc(j.color)}">
    <div class="pn-mini-img"${FONDO_DIFERIDO.atributo(FONDO_DIFERIDO.miniatura(j.captura))}>${sello(j)}${puntos(j)}<span class="pn-acciones">${anota(j.tarjeta, acciones(j.tarjeta))}</span>
      <span class="pn-mini-n ol">${esc(j.nombre)}</span><span class="pn-mini-e">${esc(t(j.etiquetas[0] || ''))}</span></div>
    ${conJugar ? `<a class="pn-mini-jugar ol" href="${esc(j.jugar)}">${esc(t('JUGAR'))}</a>` : ''}</article>`;

  function pintarRejilla() {
    const caja = document.getElementById('pn-rejilla'); if (!caja) return;
    // las etiquetas traducidas se piden en cada búsqueda: el diccionario puede llegar después de montar
    const conTextos = juegos.map(j => ({ ...j, textos: j.etiquetas.map(x => t(x)) }));
    const lista = CATALOGO.ordenar(CATALOGO.filtrar(conTextos, estado), estado.modo, estado);
    poner(caja, lista.map(j => mini(j)).join(''));
    document.getElementById('pn-vacio').hidden = lista.length > 0;
    document.getElementById('pn-cuenta').textContent = lista.length === 1 ? t('1 juego') : t('{n} juegos', { n: lista.length });
    document.querySelector('#pn-ordenar .pn-ordenar-t').textContent = t(NOMBRES[estado.modo]);
  }
  function pintarNovedades() {
    const caja = document.getElementById('pn-novedades'); if (!caja) return;
    const lista = CATALOGO.ordenar(juegos.filter(j => estado.fechas[j.id]), 'nuevos', estado).slice(0, MAX_NOVEDADES);
    poner(caja, lista.map(j => mini(j, false)).join(''));
    caja.closest('.pn-fila').hidden = !lista.length;
  }
  // NUESTROS FAVORITOS: la fila de arriba de la biblioteca, con JUGAR (Arkioner, 23-11-2026: la rejilla sola los perdía de vista)
  function pintarFavoritos() {
    const caja = document.getElementById('pn-favoritos'); if (!caja) return;
    const lista = CATALOGO.favoritos(juegos);
    poner(caja, lista.map(j => mini(j)).join(''));
    caja.closest('.pn-fila').hidden = !lista.length;
  }
  // JUGADOS ÚLTIMAMENTE: los 6 más recientes (en PC caben en una fila, centrados; Arkioner, 23-11-2026) que siguen en la portada, con JUGAR (sustituye a «Seguir con tu favorito»: el favorito ya está en el perfil)
  function pintarJugados() {
    const caja = document.getElementById('pn-jugados'); if (!caja) return;
    const lista = JUGADOS.ultimos(leerJugados(), juegos.map(j => j.id), MAX_JUGADOS).map(id => juegos.find(j => j.id === id));
    poner(caja, lista.map(j => mini(j)).join(''));
    caja.closest('.pn-fila').hidden = !lista.length;
  }
  const pintar = () => { pintarJugados(); pintarFavoritos(); pintarRejilla(); pintarNovedades(); };

  function pintarEtiquetas() {
    const todas = [''].concat(CATALOGO.etiquetasFrecuentes(juegos));
    document.getElementById('pn-etiquetas').innerHTML = todas.map(x => `<button type="button" class="pn-etiqueta${x === estado.etiqueta ? ' on' : ''}" data-etiqueta="${esc(x)}"
      aria-pressed="${x === estado.etiqueta}">${esc(x ? t(x) : t('Todos'))}</button>`).join('');
  }
  function hojaHtml() {
    return `<div class="pn pn-velo" id="pn-velo" hidden></div>
    <div class="pn pn-hoja" id="pn-hoja" role="dialog" aria-modal="true" aria-labelledby="pn-hoja-t" hidden><div class="pn-asa"></div>
      <p class="pn-hoja-t ol" id="pn-hoja-t">${esc(t('ORDENAR POR'))}</p>
      ${CATALOGO.MODOS.map(m => `<button type="button" class="pn-op" data-modo="${m}"><span class="pn-punto"></span><span>${esc(t(NOMBRES[m]))}<small>${esc(t(EXPLICA[m]))}</small></span></button>`).join('')}
      <p class="pn-hoja-nota">${esc(t('Se acuerda de lo que eliges en este navegador.'))}</p></div>`;
  }
  function catalogoHtml() {
    return `<div class="pn pn-catalogo subsec" id="catalogo"><h3 class="grupo ol">${esc(t('TODOS LOS JUEGOS'))}</h3>
      <div class="pn-buscador"><label class="pn-busca"><span class="pn-lupa" aria-hidden="true"></span>
        <input type="search" id="pn-busca" placeholder="${esc(t('Buscar juego'))}" aria-label="${esc(t('Buscar juego o etiqueta'))}" autocomplete="off" enterkeyhint="search"></label>
        <button type="button" class="pn-ordenar ol" id="pn-ordenar" aria-haspopup="dialog"><span class="pn-ordenar-t"></span><span class="pn-flecha" aria-hidden="true"></span></button></div>
      <div class="pn-etiquetas" id="pn-etiquetas"></div>
      <p class="pn-cuenta" id="pn-cuenta" aria-live="polite"></p>
      <div class="pn-rejilla" id="pn-rejilla"></div>
      <p class="pn-vacio" id="pn-vacio" hidden>${esc(t('No hay ningún juego así. Prueba con otra palabra.'))}</p></div>`;
  }

  function abrirHoja(si) {
    document.getElementById('pn-hoja').hidden = !si; document.getElementById('pn-velo').hidden = !si;
    if (!si) { document.getElementById('pn-ordenar').focus(); return; }
    document.querySelectorAll('#pn-hoja .pn-op').forEach(b => { const on = b.dataset.modo === estado.modo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.querySelector('#pn-hoja .pn-op.on').focus();
  }
  function elegirModo(m) { estado.modo = CATALOGO.modoValido(m); guardarModo(estado.modo); abrirHoja(false); pintarRejilla(); }
  function elegirEtiqueta(x) { estado.etiqueta = x; pintarEtiquetas(); pintarRejilla(); }
  // tocar una tarjeta pequeña abre la ficha del juego, como las de siempre; JUGAR lleva al juego y los botones guardan o votan
  function alTocarMini(e) {
    const m = e.target.closest('.pn-mini'); if (!m || e.target.closest('a')) return;
    const b = e.target.closest('button[data-accion]');
    if (!b) { abrirFicha(m.dataset.tarjeta, false, false, m); return; }
    if (b.dataset.accion === 'guardar') VOTOS_WEB.guardar(m.dataset.tarjeta); else VOTOS_WEB.votar(m.dataset.tarjeta, Number(b.dataset.v));
  }
  function alTeclaMini(e) {
    const m = e.target.closest('.pn-mini');
    if (m && e.target === m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFicha(m.dataset.tarjeta, false, false, m); }
  }
  function escuchar() {
    document.getElementById('pn-busca').addEventListener('input', e => { estado.texto = e.target.value; pintarRejilla(); });
    document.getElementById('pn-ordenar').addEventListener('click', () => abrirHoja(true));
    document.getElementById('pn-velo').addEventListener('click', () => abrirHoja(false));
    document.getElementById('pn-hoja').addEventListener('click', e => { const b = e.target.closest('.pn-op'); if (b) elegirModo(b.dataset.modo); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('pn-hoja').hidden) abrirHoja(false); });
    document.getElementById('pn-etiquetas').addEventListener('click', e => { const b = e.target.closest('.pn-etiqueta'); if (b) elegirEtiqueta(b.dataset.etiqueta); });
    for (const id of ['catalogo', 'pn-fila-novedades', 'pn-fila-favoritos', 'pn-fila-jugados']) {
      document.getElementById(id).addEventListener('click', alTocarMini);
      document.getElementById(id).addEventListener('keydown', alTeclaMini);
    }
  }
  // la barra del buscador se pega justo debajo del menú de arriba (que en la portada va fijo y cambia de alto con el ancho)
  function medirMenu() {
    const menu = document.querySelector('nav.menu');
    document.documentElement.style.setProperty('--pn-menu-alto', (menu ? menu.offsetHeight : 0) + 'px');
  }

  function montar() {
    juegos = leerJuegos();
    document.getElementById('destacado').insertAdjacentHTML('afterbegin', `<div class="pn pn-fila pn-fila-jugados" id="pn-fila-jugados" hidden>
      <h3 class="grupo ol">${esc(t('JUGADOS ÚLTIMAMENTE'))}</h3><div class="pn-carril" id="pn-jugados"></div></div>`);
    document.getElementById('dest-puntos').insertAdjacentHTML('afterend', `<div class="pn pn-fila" id="pn-fila-novedades" hidden>
      <h3 class="grupo ol">${esc(t('NOVEDADES'))}</h3><div class="pn-carril" id="pn-novedades"></div></div>`);
    // antes del grupo viejo de favoritos (escondido por el CSS), así LOS MÁS PEDIDOS, que agrupar.js pone después de él, quedan debajo
    const nota = document.querySelector('#biblioteca .note');
    (nota || document.querySelector('#biblioteca > h2')).insertAdjacentHTML('afterend', `<div class="pn pn-fila pn-fila-favoritos subsec" id="pn-fila-favoritos" data-sin-tarjetas hidden>
      <h3 class="grupo ol">${esc(t('NUESTROS FAVORITOS'))}</h3><div class="pn-carril" id="pn-favoritos"></div></div>`);
    const archivo = document.getElementById('lista-archivo');
    if (archivo) archivo.insertAdjacentHTML('beforebegin', catalogoHtml()); else document.getElementById('biblioteca').insertAdjacentHTML('beforeend', catalogoHtml());
    document.body.insertAdjacentHTML('beforeend', hojaHtml());
    pintarEtiquetas(); pintar(); escuchar(); medirMenu();
    // si se llegó con #catalogo (Votar desde otra página) y el catálogo aún no estaba montado, el navegador no encontró el ancla: se baja aquí
    if (location.hash === '#catalogo') document.getElementById('catalogo').scrollIntoView();
    addEventListener('resize', medirMenu);
  }
  function aplicar() {
    if (montado) return;
    montado = true; montar();
  }
  // las fechas (y las marcas NUEVO) llegan cuando tienda.js pinta el DESTACADO; los puntos, cuando contesta el servidor (votos.js)
  document.addEventListener('portada:destacado', e => { estado.fechas = (e.detail && e.detail.fechas) || {}; if (montado) pintar(); });
  AGRUPAR.alVotos(v => { estado.votos = v || {}; if (montado) pintarRejilla(); });
  // /gestion → Juegos cambió alguna tarjeta con la portada ya pintada (portada-juegos.js): se vuelven a leer
  addEventListener('pageshow', () => { if (montado) pintarJugados(); });   // al volver de un juego con «atrás», la página puede venir de la caché tal cual
  document.addEventListener('votos:cambio', () => { if (montado) repintarAcciones(); });
  document.addEventListener('portada:recolocada', () => { if (montado) { juegos = leerJuegos(); pintar(); } });
  aplicar();
})();

;
// Fans Of · LA PORTADA CORTA · las reglas (tarea 1001): qué enlaces abren la biblioteca entera y qué novedades se enseñan. Sin pantalla ni red.
'use strict';
const PORTADA_PRINCIPAL_REGLA = (() => {
  // los apartados que se ven siempre: un enlace a cualquier otro (#biblioteca, #catalogo, #g-pop…) abre la biblioteca
  const A_LA_VISTA = ['', 'inicio', 'principales', 'novedades', 'lo-ultimo', 'quienes', 'votacion', 'cuenta', 'legal', 'comunidad'];
  const PRINCIPALES = ['g-pop', 'g-rumble', 'g-rouflage', 'g-karts'];
  const abre = hash => !A_LA_VISTA.includes(String(hash || '').replace(/^#/, ''));

  // la primera frase de una nota, sin etiquetas: «MUNDO DE NIEVE: ha llegado la Navidad.»
  const frase = nota => {
    const limpia = String(nota).replace(/<[^>]*>/g, '');
    const fin = limpia.search(/[.!?](\s|$)/);
    return fin < 0 ? limpia : limpia.slice(0, fin + 1);
  };

  // el relleno que llevan todos los juegos a la vez no es una novedad de ninguno
  const RELLENO = /MEJORAS POR DENTRO/;

  // Las `cuantas` notas más recientes de los juegos principales: resumen y fechas son novedades/resumen.json y fechas.json; ingles, resumen-en.json o null
  function novedades(resumen, fechas, ingles, cuantas = 3) {
    const reciente = id => fechas[id.slice(2)] || '';
    const juegos = PRINCIPALES.filter(id => !resumen.juegos[id]?.alfa).sort((a, b) => reciente(b).localeCompare(reciente(a)));
    const notas = juegos.flatMap(id => (resumen.juegos[id]?.ultima?.real || []).filter(es => !RELLENO.test(es))
      .map(es => ({ juego: id.slice(2), texto: frase(ingles?.[id]?.[es] || ingles?.['*']?.[es] || es) })));
    return notas.slice(0, cuantas);
  }
  return { abre, frase, novedades };
})();
if (typeof module !== 'undefined') module.exports = PORTADA_PRINCIPAL_REGLA;

;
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

;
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
