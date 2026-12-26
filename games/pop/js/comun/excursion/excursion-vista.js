// Fans of Pop · LA PESTAÑA EXCURSIÓN de la ventana de compañeros (tareas 960 y 978, ADR 461 y 463; la llama js/comun/coleccion/pantalla-album.js):
// eliges sitio y quién va; mientras está fuera se ve cuánto falta; al volver, RECOGER REGALO. Con anuncios voluntarios
// para volver antes o doblar el regalo, y dos plazas con la tarjeta de 30 días. Aquí solo se pinta y se pregunta.
'use strict';
const PP_EXCURSION_SITIOS = Object.freeze({
  parque: { nombre: 'Parque', trae: 'Monedas' },
  playa: { nombre: 'Playa', trae: 'Una ayuda' },
  montana: { nombre: 'Montaña', trae: 'Un repetido' },
});
const PP_EXC_V = { sitio: 'parque', regalo: null, reloj: null, pide: null };   // pide: de quién es el anuncio que se está pidiendo
function ppExcDuracion(ms) {
  const { h, min } = PP_EXCURSION_R.horaMin(ms);
  if (!h) return tr('{n} min', { n: min });
  return min ? `${tr('{n} h', { n: h })} ${tr('{n} min', { n: min })}` : tr('{n} h', { n: h });
}
function ppExcSitios() {
  const fila = ppPfEl('div', 'pp-exc-sitios');
  for (const [k, s] of Object.entries(PP_EXCURSION_SITIOS)) {
    const b = ppPfEl('button', `pp-exc-sitio pp-exc-${k}` + (PP_EXC_V.sitio === k ? ' pp-on' : ''),
      `<i><b>${ppEsc(tr(s.nombre))}</b><span>${ppEsc(ppExcDuracion(PP_EXCURSION_R.SITIOS[k].ms))}</span><small>${ppEsc(tr(s.trae))}</small></i>`);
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
// quién va: tus compañeros que no están ya fuera
function ppExcElegir(t, e, x) {
  const quedan = PP_EXCURSION_R.tope(PP_EXCURSION.plazas()) - x.hechas;
  const libres = PP_COMP.IDS.filter(k => e.tiene[k] && !x.viajes.some(v => v.id === k));
  if (!libres.length) return;
  if (quedan <= 0) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Ya han salido todas las de hoy. ¡Mañana más!'))); return; }
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Elige el sitio y toca quién va. Te quedan {n} hoy.', { n: quedan })));
  t.appendChild(ppExcSitios());
  const caja = ppPfEl('div', 'pp-cm-pagina'), rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of libres) rejilla.appendChild(ppAlbCarta(e, id, '', ppExcManda));
  caja.appendChild(rejilla);
  t.appendChild(caja);
}
// repintar tras un anuncio: solo si la pestaña sigue a la vista
function ppExcRepinta() {
  if (ppAlbAbierta() && PP_ALB.tab === 'excursion') ppVentanaCompaneros();
}
// un botón de anuncio voluntario de la excursión de `id`. Lo pedido se apunta en PP_EXC_V.pide, así aguanta los repintados (vuelve el
// otro compañero, llega la tarjeta): hasta que acabe no se pide otro anuncio ni se recoge sin doblar el regalo de ese viaje
function ppExcAnuncio(conAnuncio, gratis, sitio, id, premio) {
  const b = ppBoton(ppTextoAnuncio(conAnuncio, gratis), 'pp-btn2 pp-anuncio', () => {
    if (PP_EXC_V.pide !== null) return;   // un doble toque no abre dos anuncios
    PP_EXC_V.pide = id;
    b.disabled = true;
    ppExcRepinta();
    ppVerAnuncio(sitio, () => { PP_EXC_V.pide = null; premio(); }, () => { PP_EXC_V.pide = null; ppExcRepinta(); });
  });
  b.disabled = PP_EXC_V.pide !== null;
  return b;
}
function ppExcRecoger(id, doble) {
  const r = PP_EXCURSION.recoge(id, doble);
  if (r.ok) {
    PP_EXC_V.regalo = r; play('ppPremio'); ppVibra([20, 30, 20]);
    ppExcGlobo();
  }
  ppExcRepinta();
}
function ppExcAdelanta(id) {
  if (PP_EXCURSION.adelanta(id).ok) { play('ppPremio'); ppExcGlobo(); }
  ppExcRepinta();
}
// un compañero de viaje: andando con la cuenta atrás, o ya de vuelta
function ppExcViaje(t, v) {
  const falta = PP_EXCURSION_R.falta(v, Date.now()), nombre = tr(ppSlimeDe(v.id).nombre), sitio = tr(PP_EXCURSION_SITIOS[v.sitio].nombre);
  const caja = ppPfEl('div', `pp-exc-viaje pp-exc-${v.sitio}` + (falta ? ' pp-exc-fuera' : ''));
  const dibujo = ppTrajeViste(ppCompMini(v.id, 130), v.id); dibujo.classList.add('pp-exc-anda');
  caja.appendChild(dibujo);
  t.appendChild(caja);
  if (!falta) {
    caja.appendChild(ppPfEl('h3', '', ppEsc(tr('¡{n} ha vuelto!', { n: nombre }))));
    const recoger = ppBoton(tr('RECOGER REGALO'), 'pp-btn pp-exc-recoger', () => ppExcRecoger(v.id, false));
    recoger.disabled = PP_EXC_V.pide === v.id;
    t.appendChild(recoger);
    if (ppHayAnuncios()) t.appendChild(ppExcAnuncio('VER ANUNCIO: REGALO DOBLE', 'GRATIS: REGALO DOBLE', 'pop-excursion-doble', v.id, () => ppExcRecoger(v.id, true)));
    return null;
  }
  caja.appendChild(ppPfEl('h3', '', ppEsc(tr('{n} está en: {s}', { n: nombre, s: sitio }))));
  const cuenta = ppPfEl('p', 'pp-exc-cuenta', ppEsc(tr('Vuelve en {t}', { t: ppExcDuracion(falta) })));
  caja.appendChild(cuenta);
  if (ppHayAnuncios() && PP_EXCURSION_R.puedeAdelantar(v, Date.now())) t.appendChild(ppExcAnuncio('VER ANUNCIO: 1 HORA ANTES', 'GRATIS: 1 HORA ANTES', 'pop-excursion-antes', v.id, () => ppExcAdelanta(v.id)));
  return { cuenta, v };
}
// las cuentas atrás: se paran solas al cerrar o repintar la ventana
function ppExcReloj(cuentas) {
  clearInterval(PP_EXC_V.reloj);
  if (!cuentas.length) return;
  PP_EXC_V.reloj = setInterval(() => {
    if (!cuentas[0].cuenta.isConnected || !ppAlbAbierta()) { clearInterval(PP_EXC_V.reloj); return; }
    for (const { cuenta, v } of cuentas) {
      const falta = PP_EXCURSION_R.falta(v, Date.now());
      if (!falta) { clearInterval(PP_EXC_V.reloj); ppVentanaCompaneros(); return; }
      cuenta.textContent = tr('Vuelve en {t}', { t: ppExcDuracion(falta) });
    }
  }, 5000);
}
// sin la tarjeta de 30 días: la segunda plaza, con un botón a la tienda (a un menor no se le vende, tarea #254)
function ppExcSegundaPlaza(t) {
  if (PP_EXCURSION.conTarjeta() || ppTarjetaEnTienda() !== 'comprar') return;   // sin saber aún si la tienes, no se ofrece
  t.appendChild(ppBoton(tr('DOS A LA VEZ: TARJETA DE 30 DÍAS'), 'pp-btn2 pp-oro pp-exc-plaza', () => ppTienda(() => ppVentanaCompaneros('excursion'), 'ofertas')));
}
// lo que acaba de traer
function ppExcRegalo(t, r) {
  const trozos = [ppPremioCandyHtml({ monedas: r.regalo.monedas + r.sobra, ayudas: r.regalo.ayudas }, 34)];
  if (r.repetido) trozos.push(`<b>${ppEsc(tr('+1 repetido de {n}', { n: tr(ppSlimeDe(r.id).nombre) }))}</b>`);
  t.appendChild(ppPfEl('div', 'pp-exc-regalo', `<b>${ppEsc(tr('Te ha traído:'))}</b>${trozos.join('')}`));
}
// el globo del botón COMPAÑEROS cuando alguien ha vuelto (o hay muebles nuevos en la casita, tarea 959)
function ppExcGlobo() {
  const b = $pp('#pp-companeros'); if (!b) return;
  const g = b.querySelector('.pp-am-globo'), hay = PP_EXCURSION.hayRegalo() + (PP_CASITA.nuevos().length || ppCasitaHayRegalo() ? 1 : 0);
  if (g) g.remove();
  if (hay) b.insertAdjacentHTML('beforeend', `<em class="pp-am-globo">${hay}</em>`);
}
function ppExcursionLlena(t) {
  const e = ppCole(), x = PP_EXCURSION.estado();
  if (PP_EXC_V.regalo) ppExcRegalo(t, PP_EXC_V.regalo);   // se borra al cambiar de pestaña o al volver a abrir
  ppExcReloj(x.viajes.map(v => ppExcViaje(t, v)).filter(Boolean));
  if (x.viajes.length < PP_EXCURSION.plazas()) ppExcElegir(t, e, x);
  ppExcSegundaPlaza(t);
  ppTarjetaPonAlDia(ppExcRepinta);   // si la tarjeta aún no se sabe, sale la segunda plaza al llegar la respuesta
  ppTutorial('excursion');
}
