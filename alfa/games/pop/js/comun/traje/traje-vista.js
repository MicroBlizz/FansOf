// Fans of Pop · LOS TRAJES en pantalla (tarea 965, ADR 462): pone el gorro encima de la miniatura de un compañero TUYO, lo pinta en
// el lienzo (camino y tablero) y la fila de gorros de su ficha. Nunca en las caras de tus amigos: cada pantalla lo pide.
'use strict';
const PP_TRAJE_ANCHO = 0.52, PP_TRAJE_BASE = 70 / 80;   // el gorro mide este trozo del cuadro y se apoya en esa parte de su lienzo
const ppTrajeRuta = gorro => ppDibujoRuta(PP_TRAJE_DIBUJO.clave(gorro));
const ppTrajeHtml = gorro => `<img src="${ppTrajeRuta(gorro)}" alt="">`;
// la caja del gorro dentro de un cuadro de lado 1: { x, y, w, h }
function ppTrajeCaja(id) {
  const [cx, cy] = PP_TRAJE_ANCLAS[id] || [0.5, 0.2], w = PP_TRAJE_ANCHO, h = w * 0.8;
  return { x: cx - w / 2, y: cy + w * 0.08 - h * PP_TRAJE_BASE, w, h };
}
// `caja`: la de ppCompMini. Devuelve la misma, con su gorro si lleva
function ppTrajeViste(caja, id, gorro = PP_TRAJE.de(id)) {
  if (!gorro) return caja;
  const s = document.createElement('span'), c = ppTrajeCaja(id), pct = v => (v * 100).toFixed(1) + '%';
  s.className = 'pp-tj-gorro'; s.innerHTML = ppTrajeHtml(gorro);
  Object.assign(s.style, { left: pct(c.x), top: pct(c.y), width: pct(c.w), height: pct(c.h) });
  caja.classList.add('pp-tj-puesto'); caja.appendChild(s);
  return caja;
}
/* ---------- en un lienzo ---------- */
const PP_TRAJE_IMG = {};   // gorro -> su imagen, pedida una vez
function ppTrajeImagen(gorro) {
  let im = PP_TRAJE_IMG[gorro];
  if (!im) { im = PP_TRAJE_IMG[gorro] = new Image(); im.src = ppTrajeRuta(gorro); }
  return im.complete && im.naturalWidth ? im : null;
}
// el compañero `id` está pintado centrado en (cx, cy) dentro de un cuadro de `lado`
function ppTrajePinta(c, id, cx, cy, lado) {
  const gorro = PP_TRAJE.de(id), im = gorro && ppTrajeImagen(gorro);
  if (!im) return;
  const k = ppTrajeCaja(id);
  c.drawImage(im, cx - lado / 2 + k.x * lado, cy - lado / 2 + k.y * lado, k.w * lado, k.h * lado);
}
/* ---------- la fila de la ficha ---------- */
function ppTrajeBoton(id, gorro, puesto) {
  const info = PP_TRAJE_R.GORROS.find(g => g.id === gorro), nombre = info ? tr(info.nombre) : tr('Sin gorro');
  const b = ppPfEl('button', 'pp-tj-op' + (puesto === gorro ? ' pp-on' : ''), info ? ppTrajeHtml(gorro) : '<i class="pp-tj-nada">×</i>');
  b.type = 'button'; b.setAttribute('aria-label', nombre); b.title = nombre;
  b.onclick = () => { play('select'); PP_TRAJE.pon(id, gorro); ppVentanaCompanero(id); };
  return b;
}
// bajo la habilidad: tus gorros ganados y el candado del siguiente, con el mundo que lo da
function ppTrajeFicha(t, id) {
  if (!ppEsPruebas()) return;
  const lista = PP_TRAJE.ganados(), puesto = PP_TRAJE.de(id), caja = ppPfEl('div', 'pp-tj', `<b>${ppEsc(tr('Gorros'))}</b>`);
  if (lista.length) {
    const fila = ppPfEl('div', 'pp-tj-fila');
    fila.append(ppTrajeBoton(id, null, puesto), ...lista.map(g => ppTrajeBoton(id, g, puesto)));
    caja.appendChild(fila);
  }
  const sig = PP_TRAJE_R.GORROS.find(g => !lista.includes(g.id) && PP_MUNDOS[g.mundo]);
  if (sig) caja.appendChild(ppPfEl('small', '', ppEsc(tr('Supera el mundo {m} y ganas: {g}', { m: tr(PP_MUNDOS[sig.mundo].nombre), g: tr(sig.nombre) }))));
  t.appendChild(caja);
}
// la primera vez que abres Compañeros con un gorro ganado, Lola lo cuenta
function ppTrajeAvisa() { if (PP_TRAJE.ganados().length) ppTutorial('traje'); }
