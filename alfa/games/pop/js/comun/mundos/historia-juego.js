// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con los 10 pisos y dónde estás (se abre desde esa presentación);
// · el final, una sola vez, al vencer al CEO del último mundo (js/comun/pantallas/pantallas.js, ppVentanaMundoNuevo).
// Lo guardado: SAVE.historiaFin (el final ya contado). Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
'use strict';
// el capítulo del mundo y, si su piso tiene guardián disfrazado con frase (js/comun/mundos/regiones/r01-jefes.js), Lola lo presenta detrás
const ppHistoriaGuardian = m => { const j = typeof PP_JEFES !== 'undefined' && PP_MUNDOS[m] ? PP_JEFES.delFondo(PP_MUNDOS[m].fondo) : null; return j && j.lola ? ' ' + tr(j.lola) : ''; };
const ppHistoriaCapitulo = m => { const c = PP_HISTORIA.capitulo(m, PP_HISTORIA_TEXTOS); return c ? tr(c) + ppHistoriaGuardian(m) : ''; };
// la viñeta de Lola al lado de su dibujo (vacía si no hay capítulo)
function ppHistoriaVineta(m) {
  const c = ppHistoriaCapitulo(m);
  if (!c) return '';
  return `<div class="pp-his-vineta"><b>${tr('LOLA CUENTA')}</b><p>${c}</p><button type="button" class="pp-his-torre">${tr('LA TORRE')}</button></div>`;
}
// la ventana con los pisos: arriba el último; los que ya has abierto traen su capítulo
function ppHistoriaTorre(alCerrar = () => {}) {
  const actual = ppMundoActual();
  const filas = PP_HISTORIA.pisos(PP_MUNDOS.length, actual).map(p => {
    const M = PP_MUNDOS[p.m], c = p.estado === 'cerrado' ? '' : ppHistoriaCapitulo(p.m);
    const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
    const jefe = p.m === PP_MUNDOS.length - 1 ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
    return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(M.nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${c ? `<span>${c}</span>` : ''}</div></li>`;
  }).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre del CEO')}</h2></div><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el botón de La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en la viñeta no la cierra)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre'), v = el.querySelector('.pp-his-vineta');
  if (v) v.onclick = e => e.stopPropagation();
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
  ppHistoriaCabe(el);
}
// la viñeta no puede pisar las tarjetas de debajo (LO NUEVO, AL FINAL): si un capítulo largo (con su guardián, tarea 561) no cabe, su letra
// baja de punto en punto hasta que quepa, sin pasar de PP_HIS_LETRA_MIN
const PP_HIS_LETRA_MIN = 15;
function ppHistoriaCabe(el) {
  const p = el.querySelector('.pp-his-vineta p'), lola = el.querySelector('.pp-pre-lola'), tarjetas = el.querySelector('.pp-pre-tarjetas');
  if (!p || !lola || !tarjetas) return;
  const pisa = () => lola.getBoundingClientRect().bottom > tarjetas.getBoundingClientRect().top;
  for (let px = parseFloat(getComputedStyle(p).fontSize); pisa() && px > PP_HIS_LETRA_MIN; px--) p.style.fontSize = (px - 1) + 'px';
}
// el final, una sola vez: lo que se añade a la ventana de «¡Mundo superado!» del último jefe. Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const toca = PP_HISTORIA.finalToca(T.d.mundo, PP_MUNDOS.length, dif, SAVE.historiaFin);
    T.hisFinal = toca ? `<div class="pp-his-final"><b>${tr('El final de la Torre')}</b><p>${tr(PP_HISTORIA_TEXTOS.final)}</p></div>` : '';
    if (toca) { SAVE.historiaFin = true; ppGuarda(); }
  }
  return T.hisFinal;
}
