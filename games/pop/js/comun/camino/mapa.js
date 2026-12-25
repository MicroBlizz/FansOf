// Fans of Pop · MAPA: el camino de un mundo (como los juegos de niveles: una carretera que serpentea con un nivel en cada
// burbuja). Arriba, el mundo con flechas para ir a los ya abiertos y, si su jefe está ganado, el interruptor NORMAL/DIFÍCIL
// (el difícil se pinta de noche). Abajo, los corazones con el reloj del siguiente, las estrellas, las monedas y el equipo.
// Se arrastra para ver los niveles pasados; tocar uno ya pasado lo repite (para sacar más estrellas); antes sale su ficha (js/comun/mundos/ficha-nivel.js).
'use strict';
const PP_MAPA = { cam: null, obj: 0, m: null, dif: false, toque: null };
const PP_PASO = 128;   // distancia entre niveles
let PP_NODOS_MAPA = [], PP_BOTONES_MAPA = [];
function ppNivelPos(i) { return [270 + Math.sin(i * 1.15) * 140, PP_V.H * 0.64 - (i - PP_MAPA.cam) * PP_PASO]; }
function ppMapaVer(m, dif) { PP_MAPA.m = m; PP_MAPA.dif = dif === 2 ? 2 : dif ? 1 : 0; PP_MAPA.cam = null; }   // 0 fácil, 1 difícil, 2 pesadilla
// la manita que señala: dibujo de Yoshi (img/i-mano.png, Daniel eligió la semilla 11): manita kawaii con el ÍNDICE hacia
// abajo, el pulgar al lado y el puño rosa. La punta del índice está en la columna 16 de 22 de la fila de abajo: se coloca
// para que caiga justo en el centro del objetivo y pulsa arriba y abajo. Si aún no está, una flechita.
const PP_MANO_PUNTA = 16.5 / 22;
function ppMano(c, x, y, t) {
  const b = Math.abs(Math.sin(t * 5)) * 16, im = PP_IMG['i-mano'];
  c.save(); c.imageSmoothingEnabled = PP_LISO;
  if (im) { const s = PP_LISO ? 66 / im.width : 3, w = im.width * s, h = im.height * s; c.drawImage(im, Math.round(x - w * PP_MANO_PUNTA), Math.round(y - h - b + 3), w, h); }
  else { c.translate(x, y - b); c.beginPath(); c.moveTo(0, 0); c.lineTo(16, -28); c.lineTo(-16, -28); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a3a7a'; c.stroke(); }
  c.restore();
}
// el fondo de NOCHE del modo difícil: el mismo dibujo, oscurecido a azul noche y con estrellitas que parpadean
function ppNoche(c, t) {
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5a64c8'; c.fillRect(0, 0, 540, PP_V.H);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(16,20,64,0.32)'; c.fillRect(0, 0, 540, PP_V.H);
  for (let k = 0; k < 28; k++) {
    const x = (k * 157) % 530 + 5, y = (k * 241) % (PP_V.H * 0.8), a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + k * 2.3)), s = 3 + (k % 3) * 2;
    c.globalAlpha = a; c.fillStyle = k % 4 ? '#fff6c8' : '#ffd1ec';
    c.beginPath(); c.moveTo(x, y - s * 2); c.quadraticCurveTo(x, y, x + s * 2, y); c.quadraticCurveTo(x, y, x, y + s * 2); c.quadraticCurveTo(x, y, x - s * 2, y); c.quadraticCurveTo(x, y, x, y - s * 2); c.fill();
  }
  c.restore();
}
// el fondo ROJO de la pesadilla: el mismo dibujo teñido de rojo oscuro, con chispas que suben como brasas
function ppRojo(c, t) {
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#e04050'; c.fillRect(0, 0, 540, PP_V.H);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(70,0,12,0.38)'; c.fillRect(0, 0, 540, PP_V.H);
  for (let k = 0; k < 26; k++) {
    const x = (k * 157) % 530 + 5 + Math.sin(t * 1.3 + k) * 8, y = PP_V.H - ((t * (20 + (k % 5) * 9) + k * 97) % (PP_V.H + 40)), s = 2 + (k % 3);
    c.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(t * 2 + k)); c.fillStyle = k % 3 ? '#ffb070' : '#ff5a5a';
    c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
// una moneda en el lienzo (dibujo de Yoshi; si aún no está, una bolita dorada)
function ppMoneda(c, x, y, s) {
  if (ppDibujaEn(c, 'i-moneda', x, y, PP_LISO ? s * 1.25 : s, true)) return;
  c.beginPath(); c.arc(x, y, s * 0.42, 0, Math.PI * 2); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c98a12'; c.stroke();
}
// una perla (la moneda de pago); si aún no está el dibujo, una bolita rosa nacarada
function ppPerla(c, x, y, s) {
  if (ppDibujaEn(c, 'i-perla', x, y, PP_LISO ? s * 1.25 : s, true)) return;
  c.beginPath(); c.arc(x, y, s * 0.4, 0, Math.PI * 2); c.fillStyle = '#ffd1ec'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c43a84'; c.stroke();
  c.beginPath(); c.arc(x - s * 0.12, y - s * 0.12, s * 0.1, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
}
// el jefe en su burbuja del camino: el de ese mundo (ppRivalJefe, js/comun/mundos/niveles.js: el CEO, el CEO espacial en el 10 o el disfrazado de la
// región 2), centrado y grande (Pepins eligió el tamaño B el 04-12-2026; antes salía siempre el CEO de traje, más pequeño y un poco subido)
const PP_JEFE_CAMINO_R = 44;
function ppPintaJefeCamino(c, m, x, y, t) { ppSlimeRepuestoOImagen(c, ppRivalJefe(m), x, y, PP_JEFE_CAMINO_R, t, 1); }
// lo que dice un jefe aún sin ganar: «¡JEFE!» debajo o, si lo saltaste con perlas (pendiente, tarea #95), el banderín «¡TE ESPERA!» encima
function ppEtiquetaJefe(c, m, dif, x, y, r, t) {
  if (!dif && ppPendiente(m)) ppBanderin(c, x, y - r - 96, t);
  else ppTexto(c, tr('¡JEFE!'), x, y + r + 12, 26, '#ff8a2a', 'center', '#fff');
}
// el banderín naranja «¡TE ESPERA!» sobre un jefe pendiente (tarea #95): un mástil con su tela, que ondea y late
function ppBanderin(c, x, y, t) {
  const s = 1 + Math.sin(t * 5) * 0.06, ola = Math.sin(t * 4) * 4;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7a4a8a'; c.fillRect(-3, -6, 6, 58);
  c.beginPath(); c.moveTo(-82, -30); c.quadraticCurveTo(0, -38 + ola, 82, -30); c.lineTo(82, 10); c.quadraticCurveTo(0, 2 + ola, -82, 10); c.closePath();
  c.fillStyle = '#ff8a2a'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c2510a'; c.stroke();
  ppTexto(c, tr('¡TE ESPERA!'), 0, -11 + ola / 2, 24, '#fff', 'center', '#c2510a');
  c.restore();
}
// el «!» naranja que late en la flecha hacia un mundo con el jefe pendiente (izquierda: uno anterior; derecha: uno posterior)
function ppAvisoFlechas(c, m, t) {
  const lista = PP_P.pendientes || [], late = 1 + Math.abs(Math.sin(t * 5)) * 0.18;
  const pinta = x => {
    c.save(); c.translate(x, 40); c.scale(late, late);
    c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fillStyle = '#ff8a2a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, '!', 0, 1, 22, '#fff', 'center', '#c2510a');
    c.restore();
  };
  if (m > 0 && lista.some(k => k < m)) pinta(148);
  if (lista.some(k => k > m)) pinta(436);
}
// un botón redondo de caramelo con una flecha (dibujada, sin emojis)
function ppFlecha(c, x, y, dir) {
  c.save(); c.translate(x, y); c.scale(0.78, 0.78);   // más pequeña, para no tapar el nombre del mundo (tarea de nombres tapados, Pepins 09-12-2026)
  c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fillStyle = '#ff9ccf'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c43a84'; c.stroke();
  c.beginPath(); c.moveTo(-8 * dir, -12); c.lineTo(10 * dir, 0); c.lineTo(-8 * dir, 12); c.closePath(); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
// el botón del selector de regiones: un caramelo con la cuadrícula de mundos (dibujada, sin emojis)
function ppBotonRegiones(c, x, y) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fillStyle = '#ffb057'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c2510a'; c.stroke();
  c.fillStyle = '#fff';
  for (const [dx, dy] of [[-13, -13], [2, -13], [-13, 2], [2, 2]]) { c.beginPath(); c.roundRect(dx, dy, 11, 11, 3); c.fill(); }
  c.restore();
}
function ppPintaMapa(c, t) {
  const P = PP_P, actual = ppMundoActual();
  if (PP_MAPA.m === null || PP_MAPA.m > actual) ppMapaVer(actual, false);
  if (PP_MAPA.dif && !ppDifAbierto(PP_MAPA.m)) PP_MAPA.dif = 0;
  if (PP_MAPA.dif === 2 && !ppPesAbierta(PP_MAPA.m)) PP_MAPA.dif = 1;
  const m = PP_MAPA.m, dif = PP_MAPA.dif, M = PP_MUNDOS[m], inicio = ppInicioMundo(m), N = M.niveles, va = ppVaPor(m, dif);
  const est = ppEstDe(dif), pes = dif === 2, fondo = PP_YOSHI.fondoMapa(M.fondo);   // el del mundo, o el de un mundo píxel en pruebas (panel DEV)
  if (PP_MAPA.cam === null) ({ cam: PP_MAPA.cam, obj: PP_MAPA.obj } = PP_FICHA_REGLA.camara(va, N));   // un nivel por debajo del tuyo (js/comun/mundos/ficha-nivel-reglas.js)
  PP_MAPA.cam += (PP_MAPA.obj - PP_MAPA.cam) * (PP_MAPA.toque ? 0.5 : 0.08);   // la cámara sube sola hasta el nivel que toca
  ppPintaFondo(c, fondo, t, dif);   // difícil, de noche; pesadilla, en rojo (ppPintaFondo)
  // la carretera: borde rosa, centro blanco y puntitos de colores
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const tramo = (ancho, color, dash) => { c.beginPath(); c.setLineDash(dash || []); for (let i = 0; i < N; i++) { const [x, y] = ppNivelPos(i); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = ancho; c.strokeStyle = color; c.stroke(); };
  const suelo = ppCaminoSuelo(fondo);   // el camino de Yoshi, si el mundo lo tiene (js/comun/camino/mapa-camino.js)
  if (suelo) ppCaminoCarretera(c, tramo, suelo, pes ? '#c8323c' : dif ? '#8a8ff0' : PP_YOSHI.filo(fondo) || 'rgba(255,255,255,0.9)', PP_YOSHI.esPixel('cm-' + PP_YOSHI.camino(fondo) + '-suelo'));   // el filo, del color de su suelo
  else { tramo(46, pes ? '#c8323c' : dif ? '#8a8ff0' : '#ff9ccf'); tramo(34, pes ? '#ffe6e0' : '#fffaf2'); tramo(8, pes ? '#ff8a8a' : dif ? '#c8ccff' : '#ffd1ec', [2, 22]); }
  c.restore();
  PP_CAMINO_VIDA.detras(c, m, dif, N, t, !!suelo);   // la moneda escondida de un mundo píxel, detrás de su adorno (js/comun/camino/camino-vida.js, tarea 719)
  if (suelo) ppCaminoAdornos(c, fondo, N, t);
  PP_NODOS_MAPA = []; PP_BOTONES_MAPA = [];
  // con la ficha de nivel, los cerrados también se tocan: avisan de cuál pasar antes (js/comun/mundos/ficha-nivel.js)
  for (let i = N - 1; i >= 0; i--) {
    const [x, y] = ppNivelPos(i); if (y < -90 || y > PP_V.H + 90) continue;
    const g = inicio + i, hecho = i < va, aqui = i === va, jefe = ppEsJefe(g), dificil = ppEsDificil(g);
    const late = aqui ? 1 + Math.sin(t * 5) * 0.06 : 1, r = (jefe ? 60 : 46) * late;
    const oro = PP_DORADO.es(g, dif);   // el nivel dorado sorpresa de hoy (js/comun/camino/dorado-juego.js, tarea 966)
    const nodo = o => {   // la burbuja del nivel en el lienzo `o` (el mismo c, o el aparte de los bloqueados)
      o.save();
      if (aqui) { o.beginPath(); o.arc(x, y, r + 14 + Math.sin(t * 5) * 4, 0, Math.PI * 2); o.fillStyle = 'rgba(255,255,255,0.7)'; o.fill(); }
      const col = jefe || oro ? 'amarillo' : PP_COLORES[i % PP_COLORES.length], sp = 'b-' + col + (hecho ? '-abajo' : '-arriba');
      const placa = suelo && ppCaminoPlataforma(o, fondo, jefe, x, y, r * 2.3);   // la plataforma de Yoshi (js/comun/camino/mapa-camino.js)
      if (!placa && !ppDibujaEn(o, sp, x, y, r * 2.3, true)) { o.beginPath(); o.arc(x, y, r, 0, Math.PI * 2); o.fillStyle = ppColorBurbuja(i % 6, 1); o.fill(); o.lineWidth = 4; o.strokeStyle = '#7a4a8a'; o.stroke(); }
      if (jefe) ppPintaJefeCamino(o, m, x, y, t);
      else ppTexto(o, String(g + 1), x, y + 2, 46, '#fff', 'center', dificil || dif ? '#3a3a9a' : '#7a4a8a');
      o.restore();
    };
    if (oro) PP_DORADO.detras(c, x, y, r, t);
    if (i > va) { PP_BLOQUEADO.pinta(c, x, y, r * 3.4, nodo); PP_BLOQUEADO.candado(c, x + r * 0.62, y + r * 0.58, r * 0.78, fondo); }   // opaco, en pastel y con candado (js/comun/camino/mapa-bloqueado.js, tareas 901 y 936)
    else nodo(c);
    if (oro) PP_DORADO.delante(c, x, y, r, t);
    // debajo: las estrellas ganadas, o lo que hay en el nivel
    if (hecho) for (let k = 0; k < 3; k++) ppEstrella(c, x - 30 + k * 30, y + r + 10, 26, k < (est[g] || 0));
    else if (jefe) ppEtiquetaJefe(c, m, dif, x, y, r, t);
    else if (!dif && M.amigos.includes(i + 1)) ppTexto(c, tr('¡Amigo!'), x, y + r + 12, 22, '#ff6ec7', 'center', '#fff');
    else if (dificil) ppTexto(c, tr('Difícil'), x, y + r + 12, 22, '#c43a84', 'center', '#fff');
    if (aqui) ppMano(c, x, y, t);
    PP_NODOS_MAPA.push({ x, y, r: r + 26, g, dif, i, cerrado: PP_FICHA_REGLA.toque(i, va) === 'cerrado' });
  }
  PP_CAMINO_VIDA.encima(c, m, dif, va, t);   // en un mundo píxel: compañero, lucecitas y cuadraditos (tareas 718 a 721)
  ppPintaAmigosMapa(c, m, dif, t);   // las caras de los amigos junto a su nivel, solo en fácil (js/comun/camino/mapa-amigos.js)
  // arriba: el mundo, con flechas a los otros mundos abiertos, y el interruptor normal / difícil
  c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(20, 18, 500, 96, 24); c.fill();
  ppTitulo(c, tr('Mundo {n}', { n: m + 1 }), 270, 52, 40);
  // el nombre del mundo con la estrella al lado (tarea #373: sube de la barra de abajo)
  PP_MAPA.estrella = ppBarraNombreMundo(c, tr(M.nombre) + (pes ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : ''), 94, pes ? '#8a1020' : dif ? '#3a3a9a' : '#c43a84', P.estrellas);
  PP_BOTONES_MAPA.push({ x: 270, y: 66, r: 48, f: () => ppPresentaMundo(m) });   // radio 48: solo la tarjeta del título, sin pisar el selector de dificultad. Tocar el título vuelve a enseñar la presentación del mundo (tarea #272)
  if (m > 0) { ppFlecha(c, 126, 52, -1); PP_BOTONES_MAPA.push({ x: 126, y: 52, r: 34, f: () => PP_CARGA.cuando(PP_CARGA.deMundo(m - 1), () => ppMapaVer(m - 1, false)) }); }   // con los dibujos del otro mundo (js/comun/partida/carga-dibujos.js)
  // las flechas, a los lados del título (la esquina derecha queda libre: el camino ya no tiene pausa, tarea #272)
  if (m < actual) { ppFlecha(c, 414, 52, 1); PP_BOTONES_MAPA.push({ x: 414, y: 52, r: 34, f: () => PP_CARGA.cuando(PP_CARGA.deMundo(m + 1), () => ppMapaVer(m + 1, false)) }); }
  ppAvisoFlechas(c, m, t);   // un «!» en la flecha que lleva a un jefe pendiente
  ppBotonRegiones(c, 62, 66); PP_BOTONES_MAPA.push({ x: 62, y: 66, r: 28, f: () => ppVentanaRegiones() });   // el selector de las 10 regiones (js/comun/pantallas/pantalla-regiones.js, tarea #152)
  PP_AGENDA.botonMapa(c, 482, 56, { lado: 66 });   // la agenda de Lola, arriba a la derecha (js/comun/agenda/agenda-juego.js, tarea 588); el librito de Yoshi con contorno rosa, centrado en su hueco, con «Agenda» debajo (Pepins, 09-12-2026, tarea 592)
  // el selector FÁCIL · DIFÍCIL · PESADILLA (Daniel, 31-10-2026): cada modo sale cuando se abre; el que está cerrado, con candado gris
  if (ppDifAbierto(m)) {
    const y = 148, modos = [[tr('FÁCIL'), '#ff6eb5', '#c43a84'], [tr('DIFÍCIL'), '#4a54c8', '#2a2a7a'], [tr('PESADILLA'), '#c8323c', '#6a0a14']];
    const w = 150, x0 = 270 - (w * 3 + 8) / 2;
    c.fillStyle = 'rgba(255,255,255,0.78)'; c.beginPath(); c.roundRect(x0 - 4, y - 26, w * 3 + 16, 52, 26); c.fill();
    modos.forEach(([txt, col, borde], k) => {
      const x = x0 + k * (w + 4) + w / 2, abierto = k < 2 || ppPesAbierta(m), on = dif === k;
      if (on) { c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - 22, w, 44, 22); c.fill(); }
      ppTexto(c, txt, x, y + 1, 22, on ? '#fff' : abierto ? col : '#b8a8c0', 'center', on ? borde : '#fff');
      if (abierto) PP_BOTONES_MAPA.push({ x, y, r: 56, f: () => { if (dif !== k) ppMapaVer(m, k); } });
    });
  }
  const yr = ppDifAbierto(m) ? 226 : 150;
  ppRetosChipMapa(c, m, yr);   // los retos del mundo, bajo el título y el selector de modo (js/comun/retos/retos-vista.js, tarea #152)
  PP_DORADO.chip(c, yr + (ppRetosDe(m) ? 62 : 4), t);   // si hoy hay nivel dorado, el botón que lleva a él
  // abajo: la barra de corazones, monedas y perlas (tarea #373, boceto A de Pepins: una pastilla centrada, js/comun/pantallas/barra-recursos.js) y, con
  // amigos, el equipo debajo; encima de la barra fija INICIO · EQUIPO · TIENDA (js/comun/camino/camino-barra.js, tarea #267). La estrella, arriba
  const EM = ppEquipoMapa(dif), conEquipo = ppPrimerosVe('equipo') && EM.eq.length > 0, yb = PP_V.H - 126 - (conEquipo ? 136 : 84);
  PP_LATERAL.fijaTope(yb);   // hasta dónde bajan los botones del lateral derecho (js/comun/tienda/lateral-globo.js, tarea 739)
  // con el equipo abierto y amigos en el del modo (js/comun/coleccion/coleccion-juego.js), las cartitas bajo la barra (tarea 737, js/comun/camino/camino-equipo.js)
  if (conEquipo) PP_BOTONES_MAPA.push(...ppPintaEquipoCamino(c, EM.eq, EM.huecos, yb + 80, t));
  const vidas = ppVidas(), S = ppBarraRecursos(c, 'camino', 270, yb + 32);
  PP_MAPA.cuentas = [PP_MAPA.estrella, S.monedas, S.perlas];   // adonde vuela el regalo de un estreno (js/comun/pantallas/primeros-pasos-juego.js: la [1], las monedas)
  if (ppPrimerosVe('amigos')) ppPintaAvisoBuzon(c, S.corazones[0].x, yb - 6);   // regalos esperando en el buzón de corazones (js/comun/amigos/pantalla-buzon.js)
  if (ppPrimerosVe('amigos')) ppBotonesPedirMapa(vidas, S.corazones[0].x, S.corazones[1].x - S.corazones[0].x, S.corazones[0].y);   // pedir a amigos tocando un corazón (js/comun/amigos/pantalla-corazones.js)
  PP_BOTONES_MAPA.push({ x: S.mas.x, y: S.mas.y, r: S.mas.r, f: () => ppTienda(null, 'perlas') });
  PP_BOTONES_MAPA.push(...PP_INFINITAS.botones(S));   // con infinitos, los corazones y su etiqueta explican qué son (js/comun/mundos/infinitas.js, tarea 410)
  PP_CAMINO_VIDA.arriba(c, t, { arriba: (ppDifAbierto(m) ? 204 : 150) + 34, abajo: yb - 10 });   // el bocadillo y los «+monedas», encima de las barras; los toques, solo entre ellas
  PP_FICHA.pintaMapa(c, t, { m, inicio, va, N, abajo: yb - 10 });   // el botón MI NIVEL y el aviso de un nivel cerrado (js/comun/mundos/ficha-nivel.js, tarea 447)
  ppPintaAdelanto(c, t);   // encima de todo: el cartel de un amigo que te ha adelantado (tarea 384, js/comun/amigos/amigos-adelanta-juego.js)
}
/* ---------- tocar y arrastrar el mapa ---------- */
function ppMapaAbajo(lx, ly) { PP_MAPA.toque = { x: lx, y: ly, y0: ly, obj0: PP_MAPA.obj, movido: false }; }
function ppMapaMueve(lx, ly) {
  const q = PP_MAPA.toque; if (!q) return;
  if (Math.abs(ly - q.y0) > 14) q.movido = true;
  if (q.movido && PP_MAPA.m !== null) PP_MAPA.obj = clamp(q.obj0 + (ly - q.y0) / PP_PASO, 0, PP_MUNDOS[PP_MAPA.m].niveles - 1);   // bajar el dedo enseña los de más arriba
}
// un botón del camino es un círculo { x, y, r } o una caja { caja: [x, y, ancho, alto] } (el cartel de un amigo que adelanta, js/comun/amigos/amigos-adelanta-juego.js)
function ppMapaToca(b, x, y) {
  if (!b.caja) return Math.hypot(x - b.x, y - b.y) <= b.r;
  const [bx, by, w, h] = b.caja;
  return x >= bx && x <= bx + w && y >= by && y <= by + h;
}
function ppMapaArriba() {
  const q = PP_MAPA.toque; PP_MAPA.toque = null;
  if (!q || q.movido) return;
  for (const b of PP_BOTONES_MAPA) if (ppMapaToca(b, q.x, q.y)) { play('select'); b.f(); return; }
  // la burbuja más cercana al dedo (con la ficha también están las cerradas, y sus círculos se pisan con los vecinos)
  let cerca = null, dist = Infinity;
  for (const nd of PP_NODOS_MAPA) { const dd = Math.hypot(q.x - nd.x, q.y - nd.y); if (dd <= nd.r && dd < dist) { cerca = nd; dist = dd; } }
  if (cerca) PP_CARGA.cuando(PP_CARGA.deMundo(ppMundoDe(cerca.g)[0]), () => PP_FICHA.toca(cerca));   // con los dibujos de su mundo (js/comun/partida/carga-dibujos.js); luego su ficha (js/comun/mundos/ficha-nivel.js)
  else PP_CAMINO_VIDA.toca(q.x, q.y);   // la moneda escondida, el compañero o una cosita del fondo (js/comun/camino/camino-vida.js)
}
