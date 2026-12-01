// Fans Of · la ventana NOVEDADES de la librería (index.html de la raíz) y la carga de la versión y las novedades de cada juego.
// Usa lo que define index.html antes: text(), grab(), show() y fail(). Lo que guarda (ENTRADAS, NOV_BOLETIN) lo usa también biblioteca/tienda.js.
'use strict';
// ---------- la ventana NOVEDADES ----------
// Nunca se abre sola (ADR 101): si hay algo nuevo desde la última visita en este navegador (un boletín nuevo o la versión nueva de algún juego)
// sale una tira discreta («Novedades · N nuevas») que la abre al pulsar. Desde la pestaña Novedades del menú se abre siempre, con todo.
// JUEGOS NUEVOS sale de novedades/lista.js (escrito a mano) y ACTUALIZACIONES, de novedades/resumen.json (el js/novedades.js de cada juego de la portada): la nota entera de su
// última versión. Si ya habías venido, solo los juegos que han cambiado (y un botón para ver los demás).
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
  // las demos sin informe propio; las que ya tienen js/novedades.js salen solas en su línea
  for (const o of (b && b.otros) || []) if (!JUEGOS.some(j => j[0] === o.tarjeta)) fila(o.tarjeta, o.nombre, '', t(o.texto));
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
function abrirNovedades(desde, soloCambios) {
  if (nov.pendiente) nov.pendiente();   // abrirla por donde sea (la tira, el menú, la barra) da lo nuevo por visto
  filtrar(soloCambios || null);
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
document.getElementById('nov-todas').onclick = () => filtrar(null);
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
// Se recuerda en este navegador qué boletín y qué versión de cada juego viste. La ventana sale sola si cambió algo (o si es la primera vez).
const VISTO = 'fansof-novedades-visto';
const leerVisto = () => { try { const v = JSON.parse(localStorage.getItem(VISTO) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
// con `cambios` (lista de ids) se enseñan solo esos juegos y el botón VER TODAS; sin él, todo
function filtrar(cambios) {
  const solo = cambios ? new Set(cambios) : null;
  for (const f of document.querySelectorAll('#nov-act .nov-fila')) f.hidden = !!solo && !solo.has(f.id.slice(4));
  document.getElementById('nov-nuevos').hidden = !!solo && !solo.has('boletin');
  document.getElementById('nov-todas').hidden = !solo;
  document.getElementById('nov-desde').hidden = !solo;
}
// la tira: contar lo nuevo y abrir la ventana con solo eso; abrirla o cerrar la tira da lo nuevo por visto
function mostrarAviso(cambios, guardar) {
  const aviso = document.getElementById('nov-aviso'), boton = document.getElementById('nov-aviso-abrir');
  boton.textContent = cambios.length === 1 ? t('Novedades · 1 nueva') : t('Novedades · {n} nuevas', { n: cambios.length });
  // con el estilo nuevo la tira no se ve (portada-nueva.css): el número lo pone portada-nueva.js en «Novedades» del menú y de la barra, con este aviso
  const nuevas = n => { document.documentElement.dataset.novedadesNuevas = String(n); document.dispatchEvent(new CustomEvent('novedades:nuevas', { detail: { n } })); };
  const visto = () => { aviso.hidden = true; nov.pendiente = null; guardar(); nuevas(0); };
  nov.pendiente = visto; nuevas(cambios.length);
  boton.onclick = () => { visto(); abrirNovedades(boton, cambios); };
  document.getElementById('nov-aviso-x').onclick = visto;
  aviso.hidden = false;
}
Promise.allSettled([INFORMES, BOLETIN, cargada])
  .then(() => new Promise(r => setTimeout(r, 50)))   // que se pinten las filas
  .then(() => {
    const antes = leerVisto(), ahora = { b: NOV_BOLETIN ? NOV_BOLETIN.id : '', v: {} };
    for (const [id] of JUEGOS) if (ENTRADAS[id] && ENTRADAS[id].propias && ENTRADAS[id].ver) ahora.v[id] = ENTRADAS[id].ver;
    const guardar = () => { try { localStorage.setItem(VISTO, JSON.stringify(ahora)); } catch (e) { /* sin almacenamiento: el aviso sale siempre */ } };
    const cambios = LO_NUEVO.cambios(antes, ahora);
    if (location.hash === '#novedades') { guardar(); abrirNovedades(); return; }   // desde el menú de otra página (…/#novedades): todas
    if (!cambios || !cambios.length) { guardar(); return; }   // primera visita (o sin memoria) o nada nuevo: la portada no se interrumpe (ADR 101)
    mostrarAviso(cambios, guardar);
  });
