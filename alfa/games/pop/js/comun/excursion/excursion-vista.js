// Fans of Pop · LA PESTAÑA EXCURSIÓN de la ventana de compañeros (tarea 960, ADR 461; la llama js/comun/coleccion/pantalla-album.js):
// eliges sitio y quién va; mientras está fuera se ve cuánto falta; al volver, RECOGER REGALO. Aquí solo se pinta y se pregunta.
'use strict';
const PP_EXCURSION_SITIOS = Object.freeze({
  parque: { nombre: 'Parque', trae: 'Monedas' },
  playa: { nombre: 'Playa', trae: 'Una ayuda' },
  montana: { nombre: 'Montaña', trae: 'Un repetido' },
});
const PP_EXC_V = { sitio: 'parque', regalo: null, reloj: null };
function ppExcDuracion(ms) {
  const { h, min } = PP_EXCURSION_R.horaMin(ms);
  if (!h) return tr('{n} min', { n: min });
  return min ? `${tr('{n} h', { n: h })} ${tr('{n} min', { n: min })}` : tr('{n} h', { n: h });
}
function ppExcSitios() {
  const fila = ppPfEl('div', 'pp-exc-sitios');
  for (const [k, s] of Object.entries(PP_EXCURSION_SITIOS)) {
    const b = ppPfEl('button', `pp-exc-sitio pp-exc-${k}` + (PP_EXC_V.sitio === k ? ' pp-on' : ''),
      `<b>${ppEsc(tr(s.nombre))}</b><span>${ppEsc(ppExcDuracion(PP_EXCURSION_R.SITIOS[k].ms))}</span><small>${ppEsc(tr(s.trae))}</small>`);
    b.type = 'button';
    b.onclick = () => { play('select'); PP_EXC_V.sitio = k; ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  return fila;
}
function ppExcManda(id) {
  const r = PP_EXCURSION.manda(id, PP_EXC_V.sitio);
  if (r.ok) { PP_EXC_V.regalo = null; play('ppPremio'); } else PP_ALB.aviso = ppAlbError(r.error);
  ppVentanaCompaneros();
}
// quién va: tus compañeros
function ppExcElegir(t, e, hechas) {
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Elige el sitio y toca quién va. Te quedan {n} hoy.', { n: PP_EXCURSION_R.MAX_DIA - hechas })));
  t.appendChild(ppExcSitios());
  const caja = ppPfEl('div', 'pp-cm-pagina'), rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of PP_COMP.IDS.filter(k => e.tiene[k])) rejilla.appendChild(ppAlbCarta(e, id, '', ppExcManda));
  caja.appendChild(rejilla);
  t.appendChild(caja);
}
function ppExcRecoger() {
  const r = PP_EXCURSION.recoge();
  if (r.ok) {
    PP_EXC_V.regalo = r; play('ppPremio'); ppVibra([20, 30, 20]);
    ppExcGlobo();
  }
  ppVentanaCompaneros();
}
// el compañero de viaje: andando con la cuenta atrás, o ya de vuelta
function ppExcViaje(t, v) {
  const falta = PP_EXCURSION_R.falta(v, Date.now()), nombre = tr(ppSlimeDe(v.id).nombre), sitio = tr(PP_EXCURSION_SITIOS[v.sitio].nombre);
  const caja = ppPfEl('div', `pp-exc-viaje pp-exc-${v.sitio}` + (falta ? ' pp-exc-fuera' : ''));
  const dibujo = ppTrajeViste(ppCompMini(v.id, 130), v.id); dibujo.classList.add('pp-exc-anda');
  caja.appendChild(dibujo);
  t.appendChild(caja);
  if (!falta) {
    caja.appendChild(ppPfEl('h3', '', ppEsc(tr('¡{n} ha vuelto!', { n: nombre }))));
    t.appendChild(ppBoton(tr('RECOGER REGALO'), 'pp-btn pp-exc-recoger', ppExcRecoger));
    return;
  }
  caja.appendChild(ppPfEl('h3', '', ppEsc(tr('{n} está en: {s}', { n: nombre, s: sitio }))));
  const cuenta = ppPfEl('p', 'pp-exc-cuenta', ppEsc(tr('Vuelve en {t}', { t: ppExcDuracion(falta) })));
  caja.appendChild(cuenta);
  ppExcReloj(cuenta, v);
}
// la cuenta atrás: se para sola al cerrar o repintar la ventana
function ppExcReloj(cuenta, v) {
  clearInterval(PP_EXC_V.reloj);
  PP_EXC_V.reloj = setInterval(() => {
    if (!cuenta.isConnected || !ppAlbAbierta()) { clearInterval(PP_EXC_V.reloj); return; }
    const falta = PP_EXCURSION_R.falta(v, Date.now());
    if (!falta) { clearInterval(PP_EXC_V.reloj); ppVentanaCompaneros(); return; }
    cuenta.textContent = tr('Vuelve en {t}', { t: ppExcDuracion(falta) });
  }, 5000);
}
// lo que acaba de traer
function ppExcRegalo(t, r) {
  const trozos = [ppPremioCandyHtml({ monedas: r.regalo.monedas + r.sobra, ayudas: r.regalo.ayudas }, 34)];
  if (r.repetido) trozos.push(`<b>${ppEsc(tr('+1 repetido de {n}', { n: tr(ppSlimeDe(r.id).nombre) }))}</b>`);
  t.appendChild(ppPfEl('div', 'pp-exc-regalo', `<b>${ppEsc(tr('Te ha traído:'))}</b>${trozos.join('')}`));
}
// el globo del botón COMPAÑEROS cuando alguien ha vuelto
function ppExcGlobo() {
  const b = $pp('#pp-companeros'); if (!b) return;
  const g = b.querySelector('.pp-am-globo'), hay = PP_EXCURSION.hayRegalo();
  if (!hay && g) g.remove();
  if (hay && !g) b.insertAdjacentHTML('beforeend', '<em class="pp-am-globo">1</em>');
}
function ppExcursionLlena(t) {
  const e = ppCole(), x = PP_EXCURSION.estado();
  if (PP_EXC_V.regalo) { ppExcRegalo(t, PP_EXC_V.regalo); PP_EXC_V.regalo = null; }   // se enseña una vez
  if (x.viaje) ppExcViaje(t, x.viaje);
  else if (x.hechas >= PP_EXCURSION_R.MAX_DIA) t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Ya han salido todas las de hoy. ¡Mañana más!')));
  else ppExcElegir(t, e, x.hechas);
  ppTutorial('excursion');
}
