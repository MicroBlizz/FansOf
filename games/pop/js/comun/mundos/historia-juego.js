// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026; un piso por región desde la tarea 619, 09-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con un piso por región, dónde estás y los capítulos ya abiertos (se abre desde esa presentación);
// · el final de cada región, una sola vez, al vencer a su último jefe (js/comun/pantallas/pantallas.js, ppVentanaMundoNuevo).
// Lo guardado: SAVE.historiaFines (los finales ya contados, por número de región; SAVE.historiaFin es el de antes, solo la región 1).
// Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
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
// los finales ya contados (con el de antes, que solo era de la región 1)
const ppHistoriaVistos = () => PP_HISTORIA.vistos(SAVE.historiaFin, SAVE.historiaFines);
// un piso: el nombre de su región y, si ya has llegado, los capítulos abiertos con el nombre de su mundo y el final si ya salió
function ppHistoriaPiso(p, arriba, vistos) {
  const caps = [];
  for (let m = p.desde; m <= p.hasta && m < PP_MUNDOS.length; m++) { const c = ppHistoriaCapitulo(m); if (c) caps.push(`<span><u>${tr(PP_MUNDOS[m].nombre)}</u> ${c}</span>`); }
  const fin = vistos.includes(p.n) ? PP_HISTORIA.final(p.r, PP_HISTORIA_TEXTOS) : '';
  if (fin) caps.push(`<span class="pp-his-fin">${tr(fin)}</span>`);
  const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
  const jefe = arriba ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
  return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(PP_REGIONES[p.r].nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${caps.join('')}</div></li>`;
}
// la ventana con los pisos, uno por región abierta: arriba el último
function ppHistoriaTorre(alCerrar = () => {}) {
  const regiones = Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR), vistos = ppHistoriaVistos();
  const filas = PP_HISTORIA.pisos(regiones, ppMundoActual()).map(p => ppHistoriaPiso(p, p.r === regiones - 1, vistos)).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre Interdimensional')}</h2></div><p class="pp-his-entrada">${tr(PP_HISTORIA_TEXTOS.entrada)}</p><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el botón de La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en la viñeta no la cierra)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre'), v = el.querySelector('.pp-his-vineta');
  if (v) v.onclick = e => e.stopPropagation();
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
  ppHistoriaCabeYa(el);
}
// la viñeta no puede pisar las tarjetas de debajo (LO NUEVO, AL FINAL): las tarjetas van justo debajo de ella (Pepins, 05-12-2026, reporte 117:
// boceto B, letra grande como la de las tarjetas). Solo si así taparan «Toca para empezar», su letra baja de punto en punto hasta que quepa,
// sin pasar de PP_HIS_LETRA_MIN. Medidas en la capa de 540 x 960 (offsetTop/offsetHeight: no les afecta la escala de la pantalla)
const PP_HIS_LETRA_MIN = 15, PP_HIS_HUECO = 16;
function ppHistoriaCabe(el) {
  const p = el.querySelector('.pp-his-vineta p'), lola = el.querySelector('.pp-pre-lola'), tarjetas = el.querySelector('.pp-pre-tarjetas');
  if (!p || !lola || !tarjetas || !lola.offsetHeight) return;   // sin pintar (oculta) no se mide: se queda el sitio del CSS
  const toca = el.querySelector('.pp-pre-toca');
  const coloca = () => { tarjetas.style.top = (lola.offsetTop + lola.offsetHeight + PP_HIS_HUECO) + 'px'; };
  const tapa = () => !!toca && tarjetas.offsetTop + tarjetas.offsetHeight > toca.offsetTop;
  coloca();
  for (let px = parseFloat(getComputedStyle(p).fontSize); tapa() && px > PP_HIS_LETRA_MIN; px--) { p.style.fontSize = (px - 1) + 'px'; coloca(); }
  if (tapa()) tarjetas.style.top = (toca.offsetTop - tarjetas.offsetHeight - PP_HIS_HUECO) + 'px';   // ni a 15 cabe: las tarjetas, siempre enteras
}
// al abrir la presentación y otra vez cuando acaba de cargar la letra (con otra letra la viñeta mide distinto)
function ppHistoriaCabeYa(el) {
  ppHistoriaCabe(el);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!el.hidden) ppHistoriaCabe(el); });
}
// el final de una región, una sola vez: lo que se añade a la ventana de «¡Mundo superado!». Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const vistos = ppHistoriaVistos(), r = PP_HISTORIA.finalToca(T.d.mundo, dif, vistos, PP_HISTORIA_TEXTOS);
    T.hisFinal = r < 0 ? '' : `<div class="pp-his-final"><b>${tr('Fin del piso {n}: {nombre}', { n: r + 1, nombre: tr(PP_REGIONES[r].nombre) })}</b><p>${tr(PP_HISTORIA.final(r, PP_HISTORIA_TEXTOS))}</p></div>`;
    if (r >= 0) { SAVE.historiaFines = [...vistos, r + 1]; ppGuarda(); }
  }
  return T.hisFinal;
}
