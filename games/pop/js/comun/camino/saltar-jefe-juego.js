// Fans of Pop · SALTAR AL JEFE en el juego (tarea #95, ADR 152): lo que se ve y se toca. Las reglas están en js/comun/camino/saltar-jefe.js (PP_SALTO).
// Siempre activo (flag retirado el 01-12-2026).
// · ppBotonSaltarJefe(t, d): el botón rosa «ABRIR MUNDO n · 40 perlas» en la ventana de perder con el jefe (ppNimFin, js/comun/nim/nimnivel.js).
// · Las ventanas: «¿Abrir la Pastelería?» (o «Te faltan N perlas»), y «¡Mundo abierto!» con ¡VAMOS! al mapa del mundo nuevo.
// · ppGanaPendiente(m): al ganar a un jefe pendiente (ppSalaHecha, js/comun/partida/partida.js), deja de estarlo.
'use strict';
// lo que dice la regla del jefe que se acaba de perder (los fallos ya cuentan este)
const ppSaltoOferta = d => PP_SALTO.ofrece(PP_P.nivel, { jefe: d.jefe, dif: d.dif, g: d.g, mundo: d.mundo, fallos: (SAVE.fallos || {})[ppClaveNivel(d)] || 0, mundos: PP_MUNDOS.length }, PP_CFG.saltarJefe);
// «la Pastelería» / «el Jardín» / «los Agujeros Gemelos»: cada frase con su artículo, para que se traduzca entera (`los`: la del plural, región 4)
const ppConArt = (m, la, el, los = el) => tr({ la, los }[PP_MUNDOS[m].art] || el, { mundo: tr(PP_MUNDOS[m].nombre) });

function ppBotonSaltarJefe(t, d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) return;
  const b = ppBoton('', 'pp-btn2 pp-rosa', () => ppVentanaAbrirMundo(d));
  b.innerHTML = `${tr('ABRIR MUNDO {n}', { n: r.siguiente + 1 })} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
  t.appendChild(b);
}
// la miniatura del mundo: su fondo recortado en apaisado (sin el dibujo aún, un degradado rosa)
function ppMiniMundo(m) {
  const cv = document.createElement('canvas'), W = 240, H = 135, im = PP_IMG[PP_MUNDOS[m].fondo];
  cv.width = W; cv.height = H; cv.className = 'pp-mini-mundo';
  const c = cv.getContext('2d');
  if (im) { const h = im.width * H / W; c.imageSmoothingEnabled = PP_LISO; c.drawImage(im, 0, (im.height - h) / 2, im.width, h, 0, 0, W, H); }
  else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd1ec'); gr.addColorStop(1, '#c8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
  return cv;
}
// ¿abrir el mundo siguiente? Con las perlas justas o más, ABRIR; si no llegan, cuántas faltan y la tienda (que vuelve aquí)
function ppVentanaAbrirMundo(d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) { ppAlCamino(); return; }
  if (PP_CARGA.espera(PP_CARGA.deMundo(r.siguiente), () => ppVentanaAbrirMundo(d), ppAlCamino)) return;   // la miniatura es el fondo del mundo siguiente (js/comun/partida/carga-dibujos.js)
  const sig = r.siguiente, paga = PP_SALTO.paga(SAVE.perlas || 0, r.perlas);
  const t = ppAbre(`<h2>${ppConArt(sig, '¿Abrir la {mundo}?', '¿Abrir el {mundo}?', '¿Abrir los {mundo}?')}</h2>`);
  t.appendChild(ppMiniMundo(sig));
  const espera = ppConArt(d.mundo, 'Te espera en la {mundo}: vuelve cuando quieras.', 'Te espera en el {mundo}: vuelve cuando quieras.', 'Te espera en los {mundo}: vuelve cuando quieras.');
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Pasas al mundo {n} sin ganar a este jefe.', { n: sig + 1 })} ${espera}</p><p class="pp-sub">${tr('Su modo difícil se abre cuando le ganes.')}</p>`);
  if (paga.ok) {
    const b = ppBoton('', 'pp-btn2 pp-verde', () => ppConfirmaPerlas(r.perlas, ppMiniMundo(sig), () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)));   // tarea 438
    b.innerHTML = `${tr('ABRIR')} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
    t.appendChild(b);
  } else {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Te faltan {n} perlas: tienes {x} y cuesta {p}.', { n: paga.faltan, x: SAVE.perlas || 0, p: r.perlas })}</b></p>`);
    t.appendChild(ppBoton(tr('TIENDA'), 'pp-btn2 pp-oro', () => ppTienda(() => ppVentanaAbrirMundo(d), 'perlas')));
  }
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppAlCamino));
}
// pagar y saltar: el camino pasa al nivel 1 del mundo siguiente y el jefe queda pendiente
function ppSaltaJefe(d, r) {
  const av = ppAvanceDificultad(), e = av ? ppAvanceSaltaJefe(d.mundo) : null;   // con el flag, lo decide PP_AVANCE (js/comun/partida/avance-juego.js)
  const s = av ? { ok: !!e } : PP_SALTO.salta({ nivel: PP_P.nivel, pendientes: PP_P.pendientes }, d.mundo, ppInicioMundo(r.siguiente));
  if (!s.ok) { ppAlCamino(); return; }
  if (!ppPerlas(-r.perlas, 'mundo')) { ppFaltanPerlas(r.perlas, () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)); return; }   // no llegaban de verdad (lo pendiente con el servidor): a la tienda, que vuelve aquí
  if (av) ppAvanceAplica(e); else { PP_P.nivel = s.nivel; PP_P.pendientes = [...s.pendientes]; }
  ppGuardaCamino(); play('ppVictoria');
  ppVentanaMundoAbierto(r.siguiente);
}
function ppVentanaMundoAbierto(m) {
  const t = ppAbre(`<h2>${tr('¡Mundo abierto!')}</h2>`);
  t.appendChild(ppMiniMundo(m));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Mundo {n}: {nombre}.', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) })}</p>`);
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { ppMapaVer(m, 0); ppAlCamino(); }));
}
// al ganar a un jefe: si estaba pendiente deja de estarlo (true); el camino no se mueve, ya iba por delante
function ppGanaPendiente(m) {
  const r = PP_SALTO.gana(PP_P.pendientes, m);
  if (r.ok) PP_P.pendientes = [...r.pendientes];
  return r.ok;
}
