// Fans of Pop · CORTINILLA (dibujo y manejo): la cortinilla de los niveles con duelo, jefes y, en difícil, niveles difíciles (ADR 098), pintada en el lienzo
// encima de la sala. Estilo cozy del boceto A que eligió Pepins (16-11-2026, tarea #71): velo rosa sobre el fondo del mundo, cinta con el
// título, Lola («Tú») y el rival sobre cojines con su nombre, el VS dentro de una burbuja y la regla en la tarjeta «Así se gana».
// Mientras sale, el nivel espera (tutorial, ayudita y primer turno del rival); solo el botón ¡A JUGAR! la quita (ADR 100); un toque fuera
// del botón la completa (tarea #181).
// Lo que decide cuándo sale y cómo avanza está en cortinilla.js (puro).
'use strict';
// `yo` y `otro`: los paneles del VS con perfiles ({ perfil, cat, nombre }; tarea #41, ADR 130); null con el flag cerrado (Lola fija)
const PP_CORT = { activa: false, t: 0, rival: 'ceo', tipo: 'jefe', golpe: false, salida: null, alTerminar: null, yo: null, otro: null };
const ppCortActiva = () => PP_CORT.activa && (PP_PANT.actual === 'sala' || PP_PANT.actual === 'duelo');   // si saliste del nivel a medias, ya no cuenta
// `rival` (opcional): el panel de una persona en los duelos contra gente ({ perfil, cat, nombre }); sin él, el del jefe
function ppCortEmpieza(d, alTerminar, rival = null) {
  Object.assign(PP_CORT, { activa: true, t: 0, rival: PP_CORTINILLA.rivalDe(d), regla: (d.nim && d.nim.regla) || null, esc: !!d.esc, tipo: PP_CORTINILLA.tipoDe(d), golpe: false, salida: null, alTerminar });
  ppCortPaneles(rival);
  ppLolaAparca();   // si Lola estaba hablando, se calla y vuelve al pulsar ¡A JUGAR! (ppEmpiezaNivel)
  ppCortBoton();
  ppSintonia('popCortinilla');   // la presentación: suena una vez (js/comun/dibujo/cancion-cortinilla.js)
}
// los dos paneles del VS: el tuyo (lo que llevas puesto y el nombre de la cuenta) y el del rival (una persona o el jefe)
function ppCortPaneles(rival) {
  PP_CORT.yo = PP_CORT.otro = null;
  PP_MI.pideNombre();
  PP_CORT.yo = { perfil: PP_MI.perfil(), cat: PP_MI.cat, get nombre() { return PP_MI.nombre; } };
  PP_CORT.otro = rival || ppCortPanelJefe(PP_CORT.rival);
}
// el jefe: su frase y su título no están en el catálogo del jugador, así que van en un catálogo hecho para él
function ppCortPanelJefe(id) {
  const j = PP_CORTINILLA.perfilJefe(id, PP_CORT.esc, PP_JEFES.de(id)), cat = { ...PP_MI.cat, frase: [{ id: 'jefe', texto: j.frase }], titulo: [{ id: 'jefe', texto: j.titulo }] };
  return { perfil: j.perfil, cat, nombre: tr((ppSlimeDe(id) || PP_SLIMES.ceo).nombre) };
}
// los fondos de los dos paneles del VS de un nivel `d`: el de tu perfil y el del jefe (perfilJefe: el del CEO, el del espacial o el del escondido);
// es lo que hay que tener cargado antes de la cortinilla (PP_CARGA.deFondos, js/comun/partida/carga-dibujos.js)
function ppCortFondos(d) {
  const id = PP_CORTINILLA.rivalDe(d), jefe = PP_CORTINILLA.perfilJefe(id, !!d.esc, PP_JEFES.de(id)).perfil;
  return [PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat), PP_PERFIL.fondoDe(jefe, PP_MI.cat)];
}
// el botón es de DOM (con el estilo de los de Pop): sale cuando acaban las viñetas y se oculta al pulsarlo o al irse la cortinilla
function ppCortBoton() { const b = $pp('#pp-cort-jugar'); if (b) b.hidden = !(PP_CORT.activa && PP_CORT.salida === null && PP_CORTINILLA.puedePulsar(PP_CORT.t)); }
function ppCortPulsa() {
  if (!ppCortActiva() || PP_CORT.salida !== null || !PP_CORTINILLA.puedePulsar(PP_CORT.t)) return;
  PP_CORT.salida = 0; play('select'); ppCortBoton();
}
// un toque fuera del botón la completa al momento: todo puesto y ¡A JUGAR! a la vista (tarea #181); no empieza el duelo
function ppCortCompleta() {
  if (!ppCortActiva() || PP_CORT.salida !== null) return;
  PP_CORT.t = PP_CORTINILLA.completa(PP_CORT.t); ppCortBoton();
}
// entrar en otro nivel apaga la cortinilla que quedara abierta sin su callback
const ppCortCancela = () => { PP_CORT.activa = false; PP_CORT.alTerminar = null; ppCortBoton(); ppSintoniaCorta('popCortinilla'); };
function ppCortTermina() {
  if (!PP_CORT.activa) return;
  PP_CORT.activa = false; ppCortBoton(); ppSintoniaCorta('popCortinilla');   // al quitarse, vuelve la música del nivel (ppMusicaBucle)
  const sigue = PP_CORT.alTerminar; PP_CORT.alTerminar = null;
  if (sigue) sigue();
}
// `real`: los segundos de verdad desde la imagen anterior (la cortinilla va por reloj, tarea #181)
function ppCortAvanza(real) {
  if (!PP_CORT.activa) return;
  const dt = PP_CORTINILLA.paso(real);
  PP_CORT.t += dt; if (PP_CORT.salida !== null) PP_CORT.salida += dt;
  ppCortBoton();
  if (PP_CORTINILLA.fotograma(PP_CORT.t).golpe && !PP_CORT.golpe) { PP_CORT.golpe = true; ppBoing(0.5); ppVibra(25); }
  if (PP_CORTINILLA.terminada(PP_CORT.salida)) ppCortTermina();
}
// parte un texto en líneas que quepan en `ancho`
function ppEnvuelve(c, s, ancho) {
  const lineas = []; let linea = '';
  for (const p of s.split(' ')) {
    const prueba = linea ? linea + ' ' + p : p;
    if (linea && c.measureText(prueba).width > ancho) { lineas.push(linea); linea = p; } else linea = prueba;
  }
  if (linea) lineas.push(linea);
  return lineas;
}
// la regla en tres filas: su número, unas burbujas de Yoshi de muestra y el texto
const PP_CORT_PASOS = [
  { texto: 'Haz pop en las que quieras de una fila', color: '#ff8a2a', burbujas: ['b-menta-abajo', 'b-menta-abajo', 'b-menta-arriba'] },
  { texto: 'Pulsa ¡LISTO! y le toca a tu rival', color: '#4aa8f0', burbujas: ['b-cielo-arriba', 'b-cielo-arriba', 'b-cielo-arriba'] },
  { texto: 'Quien haga pop en la última, pierde', color: '#ff6eb5', burbujas: ['b-rosa-arriba'] },
];
const PP_CORT_FLOTA = [{ k: 'f-estrellita', x: 52, y: 196, l: 52 }, { k: 'f-corazon', x: 488, y: 186, l: 48 }, { k: 'f-nube', x: 474, y: 436, l: 66 }];   // `x`, `y`: los de pie
const PP_CORT_ROSA = '#c43a84';
// el centro de la cinta y de «Así se gana» en sus medidas de pie: en otra forma se trasladan enteras (`dx`, de la disposición)
const PP_CORT_CENTRO = 270;
// una caja redondeada con relleno, borde y sombra de golosina (como las ventanas de Pop)
function ppCortCaja(c, x, y, w, h, r, relleno, borde, sombra) {
  c.fillStyle = sombra; c.beginPath(); c.roundRect(x, y + 7, w, h, r); c.fill();
  c.fillStyle = relleno; c.strokeStyle = borde; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke();
}
function ppCortBurbuja(c, k, x, y, lado) {
  if (ppDibujaEn(c, k, x, y, lado)) return;
  c.fillStyle = '#ffb3d9'; c.beginPath(); c.arc(x, y, lado / 2, 0, Math.PI * 2); c.fill();
}
function ppCortCinta(c, a, { dx, dy }) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate(dx, dy - (1 - a) * 160);
  const g = c.createLinearGradient(0, 92, 0, 162); g.addColorStop(0, '#ffb3d9'); g.addColorStop(1, '#ff6eb5');
  ppCortCaja(c, 105, 92, 330, 70, 22, g, '#fff', PP_CORT_ROSA);
  ppTexto(c, tr(PP_CORT.tipo === 'jefe' ? '¡NIVEL JEFE!' : '¡DUELO!'), PP_CORT_CENTRO, 128, 50, '#fff', 'center', PP_CORT_ROSA);
  c.restore();
}
// cada uno en su cojín, con su nombre debajo: entra deslizándose desde su lado y luego respira despacito
function ppCortFigura(c, id, nombre, x, lado, a, t) {
  c.save(); c.globalAlpha = a; c.translate(x + lado * (1 - a) * 320, 0);
  c.fillStyle = '#ffb3d9'; c.beginPath(); c.ellipse(0, 366, 95, 26, 0, 0, Math.PI * 2); c.fill();
  const g = c.createRadialGradient(0, 356, 10, 0, 360, 95); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffd6ea');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 360, 95, 26, 0, 0, Math.PI * 2); c.fill();
  ppSlimeRepuestoOImagen(c, id, 0, 272 + Math.sin(t * 2.4 + lado) * 4, 78, t, 1);
  c.fillStyle = '#fff'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 4; c.beginPath(); c.roundRect(-95, 394, 190, 40, 20); c.fill(); c.stroke();
  ppTexto(c, nombre, 0, 415, 30, '#2a1a3a', 'center', '#fff');
  c.restore();
}
// cada panel entra desde su lado con la entrada de su perfil (PP_ADORNOS.entrada: normal, de un salto, girando o en una nube; nodo n8);
// el de la derecha respira un poco desfasado
const PP_CORT_PANEL = Object.freeze({ w: 232, h: 290 });
// `sitio`: su esquina; `escala`: en apaisado van algo más pequeños (los dos, de la disposición)
function ppCortPanel(c, p, lado, a, t, sitio, escala) {
  if (a <= 0.01 || !p) return;
  const { w, h } = PP_CORT_PANEL, e = PP_ADORNOS.entrada(p.perfil.entrada, a);
  c.save(); c.globalAlpha = Math.min(1, a * 1.6);
  c.translate(sitio.x + w * escala / 2 + lado * e.dx, sitio.y + h * escala / 2 + e.dy); c.scale(escala, escala); c.rotate(lado * e.giro); c.scale(e.escala, e.escala);
  if (p.perfil.entrada === 'nube') ppCortNube(c, w, h, a);
  if (p.perfil.entrada === 'giro') ppCortEntradaImg(c, 'en-estrellitas', 0, 0, w * 1.25, 1 - a);   // la estela mientras gira
  ppPerfilPanel(c, p.perfil, p.cat, p.nombre, -w / 2, -h / 2, w, h, t + (lado > 0 ? 1.3 : 0));
  if (p.perfil.entrada === 'salto') ppCortEntradaImg(c, 'en-polvo', 0, h / 2, w * 0.8, Math.max(0, 1 - Math.abs(a - 0.9) * 10));   // el polvo al caer
  c.restore();
}
// un dibujo de Yoshi de la entrada (js/comun/coleccion/perfil-catalogo.js) con su transparencia propia, no la del panel (que aún está apareciendo al
// empezar y dejaría la nube casi invisible); nada si aún no ha llegado
function ppCortEntradaImg(c, k, x, y, lado, alfa) {
  if (alfa <= 0.01 || !PP_IMG[k]) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); ppDibujaEn(c, k, x, y, lado, true); c.restore();
}
// la nube que trae el panel en la entrada «En una nube»: se deshace al llegar (la de Yoshi; si no ha llegado, tres círculos)
function ppCortNube(c, w, h, a) {
  if (PP_IMG['en-nube']) { ppCortEntradaImg(c, 'en-nube', 0, h / 2 + 4, w * 1.3, Math.max(0, 1 - a * a) * 0.95); return; }
  c.save(); c.globalAlpha = Math.max(0, 1 - a * a) * 0.95; c.fillStyle = '#fff'; c.strokeStyle = '#9fdcff'; c.lineWidth = 4;
  for (const [x, r] of [[-0.32, 0.2], [0, 0.27], [0.32, 0.2]]) { c.beginPath(); c.arc(x * w, h / 2 + 4, r * w, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
}
function ppCortVs(c, escala, x, y) {
  if (escala <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(escala, escala);
  ppCortBurbuja(c, 'b-rosa-arriba', 0, 0, 112);
  ppTexto(c, 'VS', 0, 2, 58, '#fff', 'center', PP_CORT_ROSA);
  c.restore();
}
function ppCortFlotantes(c, a, t, sitios) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a * 0.95;
  PP_CORT_FLOTA.forEach((f, i) => { const s = sitios ? sitios[i] : f; ppCortBurbuja(c, f.k, s.x, s.y + Math.sin(t * 1.6 + i * 2) * 6, f.l); });
  c.restore();
}
function ppCortFila(c, p, num, y, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate((1 - a) * 60, 0);
  c.fillStyle = p.color; c.beginPath(); c.arc(82, y, 22, 0, Math.PI * 2); c.fill();
  ppTexto(c, String(num), 82, y + 1, 34, '#fff', 'center', p.color);
  p.burbujas.forEach((k, i) => ppCortBurbuja(c, k, 133 + i * 31, y, 31));
  c.font = `600 ${Math.round(30 * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, tr(p.texto), 470 - 228);
  lineas.forEach((l, i) => ppTexto(c, l, 228, y + (i - (lineas.length - 1) / 2) * 27, 30, '#2a1a3a', 'left', '#fff8fc'));
  c.restore();
}
// dónde empieza la tarjeta «Así se gana» (alto lógico H) y lo que mide; ¡A JUGAR! va justo debajo (js/principal.js, tarea #269)
const PP_CORT_TARJETA_ALTO = 340;
const ppCortTarjetaY = H => Math.max(470, Math.round(H * 0.49));
// la tarjeta «Así se gana» con las tres filas, que van entrando una a una
function ppCortTarjeta(c, dx, y, f, t) {
  if (f.figuras <= 0.01) return;
  c.save(); c.translate(dx, 0);
  c.save(); c.globalAlpha = f.figuras; c.translate(0, (1 - f.figuras) * 80);
  ppCortCaja(c, 34, y, 472, PP_CORT_TARJETA_ALTO, 30, '#fff8fc', '#ff9ccf', 'rgba(196,58,132,0.3)');
  ppTexto(c, tr('Así se gana'), PP_CORT_CENTRO, y + 48, 38, '#e0468f', 'center', '#fff');
  c.restore();
  if (PP_CORT.regla) ppDcPintaTarjeta(c, y, f, t);   // los duelos nuevos: tres mini tableros y la barra (js/comun/nim/duelo-cruz-vs.js)
  else PP_CORT_PASOS.forEach((p, i) => ppCortFila(c, p, i + 1, y + 118 + i * 86, f.pasos[i] * f.figuras));
  c.restore();
}
function ppPintaCortinilla(c, t) {
  if (!PP_CORT.activa) return;
  const f = PP_CORTINILLA.fotograma(PP_CORT.t, PP_CORT.salida), H = PP_V.H, D = ppSitios(3).duelo.cortina;
  c.fillStyle = `rgba(255,232,243,${0.93 * f.panel})`; c.fillRect(0, 0, PP_V.W, H);   // el velo rosa: el fondo del mundo se intuye detrás
  ppCortFlotantes(c, f.figuras, t, D.flota);
  ppCortCinta(c, f.etiqueta, D.cinta);
  if (PP_CORT.yo) {   // el VS con perfiles (tarea #41): un panel por jugador y el VS entre los dos
    ppCortPanel(c, PP_CORT.yo, -1, f.figuras, t, D.yo, D.escala); ppCortPanel(c, PP_CORT.otro, 1, f.figuras, t, D.otro, D.escala);
    ppCortVs(c, f.vs, D.vs.x, D.vs.y);
  } else {
    ppCortFigura(c, 'lola', tr('Tú'), 125, -1, f.figuras, t);
    ppCortFigura(c, PP_CORT.rival, tr(ppSlimeDe(PP_CORT.rival).nombre), 415, 1, f.figuras, t);
    ppCortVs(c, f.vs, D.vs.x, 262);
  }
  ppCortTarjeta(c, D.tarjeta.dx, D.tarjeta.y === null ? ppCortTarjetaY(H) : D.tarjeta.y, f, t);
}
