// Fans of Pop · MODO RELAX (tarea 964, ADR del mismo nombre): hacer pop sin prisa. Sin corazones, sin límite de toques y sin premios;
// al vaciar el tablero cae otro más grande. Hay unos
// gratis al día y, al gastarlos, una ventana ofrece un anuncio voluntario (solo donde hay anuncios: si no, no hay límite; tarea 970). Abajo se elige el paisaje (se recuerda en SAVE.relax) y arriba, la X sale a la portada.
// Las reglas puras, en js/modos/relax/relax-reglas.js. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
let PP_RELAX = null;   // { T, paisaje (de PP_RELAX_R), mundo (índice del mundo de su fondo), reloj (para el siguiente) }
const PP_RELAX_X = Object.freeze({ x: 490, y: 62, r: 34 });
// dónde va el circulito del paisaje k (abajo, centrados)
const ppRelaxCirculo = k => ({ x: 270 + (k - (PP_RELAX_R.PAISAJES.length - 1) / 2) * 86, y: PP_V.H - 66, r: 32 });
const ppRelaxEn = (c, lx, ly) => Math.hypot(lx - c.x, ly - c.y) <= c.r + 6;
const ppRelaxMundo = p => Math.max(0, PP_MUNDOS.findIndex(M => M.fondo === p.fondo));
// lo de hoy (tableros hechos y ganados con anuncios), que se guarda en SAVE.relax
const ppRelaxDia = () => PP_RELAX_R.delDia(SAVE.relax, ppHoy());
const ppRelaxAgotado = () => ppHayAnuncios() && PP_RELAX_R.quedan(ppRelaxDia()) === 0;
function ppRelaxTablero(mundo) {
  const lado = PP_RELAX_R.lado(ppRelaxDia().hechos), mask = Array(lado * lado).fill(1);
  return ppNuevoTablero({ g: 0, mundo, lado, mask, need: mask.slice(), opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
function ppNuevoRelax(id = SAVE.relax.paisaje) {
  const paisaje = PP_RELAX_R.paisaje(id), mundo = ppRelaxMundo(paisaje);
  const grupos = [...PP_CARGA.deMundo(mundo), ...PP_CARGA.deFondos(PP_RELAX_R.PAISAJES.map(p => p.fondo))];
  if (PP_CARGA.espera(grupos, () => ppNuevoRelax(id))) return;   // los tres fondos (para los circulitos) y las burbujas de su mundo
  for (const p of PP_RELAX_R.PAISAJES) if (p.noche) { PP_YOSHI.pide(p.fondo); PP_YOSHI.pideNoche(p.fondo, true); }
  PP_RELAX = { T: ppRelaxTablero(mundo), paisaje, mundo, reloj: 0 };
  ppIrA('relax'); ppMusica(paisaje.cancion); ppFxEntraSala(PP_RELAX.T);
  if (ppRelaxAgotado()) ppRelaxVentana(); else ppTutorial('relax');
}
function ppSalRelax() { PP_RELAX = null; ppCierra(); ppIrA('titulo'); }
function ppRelaxSiguiente() { const R = PP_RELAX; R.T = ppRelaxTablero(R.mundo); ppFxEntraSala(R.T); play('ppSala'); }
// gastados los de hoy: ver un anuncio y seguir, o salir
function ppRelaxVentana() {
  const t = ppAbre(`<h2>${tr('¡Qué a gusto!')}</h2><p class="pp-sub">${tr('Has hecho {n} tableros hoy.', { n: ppRelaxDia().hechos })}</p><p class="pp-sub">${tr('Mañana tienes otros {n}.', { n: PP_RELAX_R.GRATIS })}</p>`);
  const n = PP_RELAX_R.POR_ANUNCIO;
  const ver = ppBoton(ppTextoAnuncio('VER ANUNCIO: +{n} TABLEROS', 'GRATIS: +{n} TABLEROS', { n }), 'pp-btn2 pp-anuncio', () => {
    ver.disabled = true;   // un doble toque no abre dos anuncios
    ppVerAnuncio('pop-relax', ppRelaxPremio, () => { ver.disabled = false; });
  });
  t.appendChild(ver);
  t.appendChild(ppBoton(tr('Salir'), 'pp-btn2 pp-azul', ppSalRelax));
}
function ppRelaxPremio() {
  SAVE.relax = PP_RELAX_R.conAnuncio(ppRelaxDia()); ppGuarda();
  if (!PP_RELAX) return;
  ppCierra(); ppRelaxSiguiente();
}
function ppRelaxPaisaje(id) {
  if (id === PP_RELAX.paisaje.id) return;
  play('select'); SAVE.relax.paisaje = id; ppGuarda(); ppNuevoRelax(id);
}
function ppRelaxPop(i) {
  const R = PP_RELAX, T = R.T;
  if (i < 0 || !T.mask[i] || R.reloj > 0) return;
  const pops = PP_RELAX_R.revienta(T.up, ppVecinas(T, i)); if (!pops.length) return;
  for (const j of pops) T.up[j] = 0;
  const hecho = PP_RELAX_R.vacio(T.up);
  ppLolaToque();
  ppFxToque(T, i, { pops, grietas: [], subes: [], hecho });
  if (!hecho) return;
  SAVE.relax = PP_RELAX_R.conTablero(ppRelaxDia()); ppGuarda();
  R.reloj = 1.1;   // el confeti se ve y cae el siguiente
}
// un toque en el lienzo (lo llama js/principal.js): la X, un paisaje o una burbuja
function ppRelaxToque(lx, ly) {
  if (ppRelaxEn(PP_RELAX_X, lx, ly)) { play('select'); ppSalRelax(); return; }
  const k = PP_RELAX_R.PAISAJES.findIndex((p, j) => ppRelaxEn(ppRelaxCirculo(j), lx, ly));
  if (k >= 0) { ppRelaxPaisaje(PP_RELAX_R.PAISAJES[k].id); return; }
  ppRelaxPop(ppCeldaEn(ppGeom(PP_RELAX.T.n), lx, ly));
}
function ppRelaxAvanza(dt) {
  const R = PP_RELAX; if (R.reloj <= 0) return;
  R.reloj -= dt; if (R.reloj > 0) return;
  if (ppRelaxAgotado()) ppRelaxVentana(); else ppRelaxSiguiente();
}
/* ---------- dibujo ---------- */
function ppPintaRelax(c, t) {
  const R = PP_RELAX;
  ppPintaFondo(c, R.paisaje.fondo, t, R.paisaje.noche);
  ppPintaTablero(c, R.T, t);
  ppRelaxPintaCabecera(c);
  ppRelaxPintaPie(c, R);
  ppPintaEfectos(c, t);
}
function ppRelaxPintaCabecera(c) {
  c.save(); c.lineWidth = 5;
  c.fillStyle = '#fff'; c.strokeStyle = '#7fd0ff'; c.beginPath(); c.roundRect(24, 32, 164, 60, 30); c.fill(); c.stroke();
  ppTexto(c, tr('RELAX'), 106, 63, 30, '#2b5f8a', 'center', '#fff');
  const { x, y, r } = PP_RELAX_X;
  c.fillStyle = '#3f9fe0'; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11); c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11); c.stroke();
  c.restore();
}
// la frase y los circulitos de los paisajes; el puesto, con el aro dorado
function ppRelaxPintaPie(c, R) {
  ppTexto(c, tr('Al terminar el tablero, cae otro'), 270, PP_V.H - 130, 24, '#fff', 'center', '#2b5f8a');
  PP_RELAX_R.PAISAJES.forEach((p, k) => {
    const { x, y, r } = ppRelaxCirculo(k), im = (p.noche && PP_IMG[p.fondo + '-dificil']) || PP_IMG[p.fondo];
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#2b5f8a'; c.fill(); c.clip();
    if (im && im.width) c.drawImage(im, 0, (im.height - im.width) / 2, im.width, im.width, x - r, y - r, r * 2, r * 2);
    c.restore();
    c.save(); c.lineWidth = 6; c.strokeStyle = p.id === R.paisaje.id ? '#ffd23f' : '#fff'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); c.restore();
  });
}
// el puerto del modo Relax (js/comun/pantallas/modos.js): su tablero; no se gana ni se pierde
PP_MODOS.apunta('relax', {
  tablero: () => PP_RELAX && PP_RELAX.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppSalRelax(),
  textoSalir: () => tr('Salir de Relax'),
});
