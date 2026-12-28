// Fans of Pop · LOS RETOS Y EL PASAPORTE EN PANTALLA (adaptador; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En el camino, bajo el nombre del mundo, el aviso «Retos 1/3» con 3 bolitas (canvas);
// al tocarlo, la ventana de los 3 retos con su barra y el hueco del sello; desde ella y desde «Mundos», el pasaporte: una página por región
// con un sello por mundo (el dibujo de su mundo que Yoshi ya hizo, en un aro de su color). Lola lo explica la primera vez (PP_TUTO, lola.js).
// Lo que cuenta y paga, en js/comun/retos/retos-juego.js; estilos en css/retos.css.
'use strict';
const PP_RETOS_VISTA = { region: 1 };
// cuántos retos lleva cumplidos el mundo m
const ppRetosCumplidos = m => { const D = ppRetosDe(m), p = ppRetosAvance(m); return D ? D.retos.filter((r, k) => PP_RETOS_R.hecho(r, p[k])).length : 0; };
/* ---------- en el camino (js/comun/camino/mapa.js) ---------- */
// el aviso bajo el nombre del mundo, centrado en el camino a la altura y; se toca para abrir la ventana de retos
function ppRetosChipMapa(c, m, y, cx = ppCamino().cx) {
  if (!ppRetosDe(m)) return;
  const n = ppRetosCumplidos(m), sello = !!ppRetosSave().sellos[m], w = 190, h = 44, x0 = cx - w / 2;
  c.save();
  c.fillStyle = sello ? '#e9fbf3' : '#fff'; c.strokeStyle = sello ? '#22b487' : '#ffc22e'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
  for (let k = 0; k < 3; k++) {
    c.beginPath(); c.arc(x0 + 26 + k * 24, y, 9, 0, Math.PI * 2);
    c.fillStyle = k < n ? '#ffc22e' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0a400'; c.stroke();
  }
  ppTexto(c, sello ? tr('¡Sello!') : tr('Retos {n}/3', { n }), x0 + 132, y + 1, 24, sello ? '#1a8a63' : '#7a4a00', 'center', '#fff');
  c.restore();
  PP_BOTONES_MAPA.push({ caja: [x0, y - h / 2 - 6, w, h + 12], f: () => ppVentanaRetos(m) });
}
// al llegar al camino (js/comun/pase/pase.js): un sello recién ganado se estampa en el pasaporte; si no, Lola presenta los retos la primera vez
function ppRetosAlLlegar() {
  const S = ppRetosSave();
  if (S.nuevo !== null && S.nuevo !== undefined && ppRetosDe(S.nuevo)) { const m = S.nuevo; S.nuevo = null; ppGuarda(); ppVentanaPasaporte(ppNumeroDeRegion(m), m); return true; }
  if (ppRetosDe(PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m)) ppTutorial('retosMapa');
  return false;
}
/* ---------- la ventana de retos ---------- */
function ppRetoFila(r, p) {
  const b = PP_RETOS_R.barra(r, p), ok = PP_RETOS_R.hecho(r, p), pct = Math.round((b.v / b.meta) * 100);
  return `<div class="pp-reto${ok ? ' pp-hecho' : ''}"><div class="pp-reto-txt">${ppEsc(ppRetoTexto(r))}</div>
    <div class="pp-reto-barra"><i style="width:${pct}%"></i></div>
    <div class="pp-reto-pie"><span>${ok ? ppEsc(tr('¡Hecho!')) : `${b.v} / ${b.meta}`}</span><span>${ppIcono('i-moneda', 22)} +${PP_RETOS_DATOS.PAGA.reto.monedas}</span></div></div>`;
}
function ppVentanaRetos(m) {
  const D = ppRetosDe(m); if (!D) return;
  const p = ppRetosAvance(m), sello = !!ppRetosSave().sellos[m];
  const t = ppAbre(`<h2>${tr('Retos del mundo')}</h2>
    <p class="pp-reto-mundo">${ppEsc(tr('Mundo {n} · {nombre}', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) }))}</p>
    <div class="pp-retos">${D.retos.map((r, k) => ppRetoFila(r, p[k])).join('')}</div>
    <div class="pp-reto-hueco${sello ? ' pp-hecho' : ''}"><img src="${ppRetosImg(D.sello)}" alt=""><span>${ppEsc(sello ? tr('¡Ya tienes el sello de este mundo!') : tr('Cumple los 3 y te pongo el sello en el pasaporte.'))}</span></div>`);
  t.classList.add('pp-retos-ventana');
  t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(ppNumeroDeRegion(m))));
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  // en el Mundo Píxel y en el Espacio Profundo, la segunda vez Lola explica su reto nuevo (la primera, los retos en general)
  const nuevo = SAVE.tuto.retos && D.retos.map(r => PP_RETOS_TUTO_NUEVO[r.tipo]).find(Boolean);
  ppTutorial(nuevo || 'retos');
}
// la explicación de Lola de cada tipo de reto nuevo de una región (PP_TUTO, js/comun/pantallas/lola.js)
const PP_RETOS_TUTO_NUEVO = Object.freeze({ tunel: 'retosTunel', agujero: 'retosAgujero' });
/* ---------- el pasaporte ---------- */
// cada hueco es la postal de su mundo (tarea 1023): apagada si aún no has llegado, a todo color si sí, con estrellita si ya lo pasaste; el sello ganado va encima
function ppPasaporteSello(m, nuevo) {
  const D = ppRetosDe(m), si = !!ppRetosSave().sellos[m], fondo = PP_MUNDOS[m].fondo;
  const clase = 'pp-sello' + (ppMundoAlcanzado(m) ? '' : ' pp-lejos') + (si ? ' pp-si' : '') + (si && m === nuevo ? ' pp-estampa' : '');
  const postal = fondo ? `<img class="pp-sello-postal" src="${ppRetosImg(fondo)}" alt="" loading="lazy">` : '';
  const tinta = si ? `<span class="pp-sello-tinta"><span class="pp-sello-aro"></span><img src="${ppRetosImg(D.sello)}" alt=""></span>` : '<span class="pp-sello-aro"></span>';
  const estrella = m < ppMundoAbierto() ? `<img class="pp-sello-estrella" src="${ppRetosImg('i-estrella')}" alt="">` : '';
  return `<div class="${clase}"${si ? ` style="--c:${D.color};--r:${(m % 4) * 3 - 5}deg;--i:${m % 10}"` : ` style="--i:${m % 10}"`}>${postal}${tinta}<b class="pp-sello-n">${m + 1}</b>${estrella}</div>`;
}
function ppPasaportePestanas(t, n) {
  const fila = document.createElement('div'); fila.className = 'pp-pasa-tabs';
  for (const r of PP_REGIONES) {
    if (!r.mundos.length || !PP_RETOS_DATOS.PREMIOS[r.n]) continue;
    const b = ppBoton(String(r.n), 'pp-pasa-tab' + (r.n === n ? ' pp-on' : ''), () => ppVentanaPasaporte(r.n));
    b.setAttribute('aria-label', tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }));
    fila.appendChild(b);
  }
  if (fila.children.length > 1) t.appendChild(fila);
}
// la página de la región n; `nuevo`: el mundo cuyo sello se acaba de ganar (se estampa con su animación)
function ppVentanaPasaporte(n, nuevo = null) {
  PP_RETOS_VISTA.region = n;
  const R = PP_REGIONES[n - 1], P = ppRetosPasaporte(n), premio = PP_RETOS_DATOS.PREMIOS[n];
  const t = ppAbre(`<h2>${tr('Pasaporte')}</h2>`, true);
  t.classList.add('pp-pasaporte');
  ppPasaportePestanas(t, n);
  t.insertAdjacentHTML('beforeend', `<div class="pp-pasa-libro"><p class="pp-pasa-reg">${ppEsc(tr('Región {n} · {nombre}', { n, nombre: tr(R.nombre) }))} · ${ppEsc(tr('{a} de {b} sellos', { a: P.llevas, b: P.total }))}</p>
    <div class="pp-pasa-sellos">${ppRetosMundosRegion(n).map(m => ppPasaporteSello(m, nuevo)).join('')}</div>
    <div class="pp-pasa-premio${P.completo ? ' pp-hecho' : ''}"><img src="${ppRetosImg(ppRetosFondoPremio(premio, n))}" alt=""><span>${ppEsc(P.completo ? tr('¡Pasaporte completo! Ya tienes su marco y su postal en el perfil.') : tr('Con los 10 sellos: su postal y su marco para el perfil. No se venden.'))}</span></div></div>`);
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  if (nuevo !== null) { play('ppPremio'); ppLolaDiceSello(); } else ppTutorial('pasaporte');
}
// el fondo del premio de la región n, del catálogo del perfil; si aún no está en él (el Mundo Píxel, hasta que el servidor lo conozca), el
// fondo de su último mundo, como la postal del Valle
function ppRetosFondoPremio(premio, n) {
  const d = PP_PERFIL_CAT.fondo.find(x => x.id === premio.fondo), M = PP_REGIONES[n - 1].mundos;
  return d ? d.img : (M.length && M[M.length - 1].fondo) || PP_PERFIL_CAT.fondo[0].img;
}
// Lola celebra el sello nuevo: la primera vez explica el pasaporte; después, una frase corta (sin consejos apagados, nada)
function ppLolaDiceSello() { if (!SAVE.tuto.pasaporte) ppTutorial('pasaporte'); else if (!SAVE.sinConsejos) ppLolaDice(tr('¡Sello nuevo! Te lo has ganado tú.')); }
