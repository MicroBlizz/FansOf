// Fans Of · paquete games/pop/paquetes/juego-7.js (construir, ADR 276): 60 archivos; la tabla de líneas va en games/pop/paquetes/juego-7.js.lineas.json
// Fans of Pop · PINTAR: todo lo que va en el lienzo (PP_V.W de ancho, PP_V.H de alto; dónde va cada cosa, js/comun/disposicion/disposicion-reglas.js). La bandeja de silicona y sus burbujas
// (dibujos de Yoshi: img/tablero.png y img/b-<color>-arriba|abajo.png, que aquí se aplastan y estiran), los slimes dentro, el marcador de arriba (corazones, toques y equipo),
// (la portada está en js/comun/pantallas/portada-azar.js y el mapa en js/comun/camino/mapa.js). Los dibujos de Yoshi se usan si están (sprites.js); si no, el repuesto pintado.
'use strict';
const PP_V = { W: 540, H: 960, forma: 'vertical', sc: 1, dpr: 1 };
const ppSitios = n => PP_DISPOSICION.de(PP_V, n);   // los sitios de ahora (guardados mientras el lienzo no cambie)
const ppPortadaSitios = () => PP_DISPOSICION.portada(PP_V);   // los de la portada (disposicion-portada-reglas.js)
const ppCamino = () => PP_DISPOSICION.camino(PP_V);   // los del camino (disposicion-camino-reglas.js)
const PP_FUENTE = "'Fredoka', 'Arial Rounded MT Bold', sans-serif";   // redondita y gordita (kawaii); Google Fonts
const PP_LETRA = 0.74;   // Fredoka es más ancha que la letra pixelada de antes: todos los tamaños se multiplican por esto
/* ---------- geometría del tablero ---------- */
// el lado del tablero y su sitio salen de la disposición (js/comun/disposicion/disposicion-reglas.js)
const ppLadoTablero = n => PP_DISPOSICION.lado(n);
function ppGeomBase(n, pantalla = typeof PP_PANT === 'undefined' ? '' : PP_PANT.actual) { if (pantalla === 'crea') return ppCreaGeom(n); const { x, y, lado } = ppSitios(n).tablero; return { n, x, y, lado, celda: lado / n }; }
// con zoom (tableros de 7x7 o más, js/comun/zoom/zoom-tablero.js) las burbujas se mueven y crecen dentro de la ventana de ppGeomBase
const ppGeom = n => PP_ZOOM.geom(ppGeomBase(n));
function ppCentro(g, i) { const x = i % g.n, y = (i - x) / g.n; return [g.x + (x + 0.5) * g.celda, g.y + (y + 0.5) * g.celda]; }
function ppCeldaEn(g, lx, ly) { if (lx < g.x || ly < g.y || lx >= g.x + g.lado || ly >= g.y + g.lado) return -1; return Math.floor((ly - g.y) / g.celda) * g.n + Math.floor((lx - g.x) / g.celda); }
// los colores de las filas (paleta «Chuche», Pepins 20-11-2026, tarea #260: propia de Fans Of, sin lila): una fila de cada color
const PP_FILAS = [[345, 85, 70], [175, 70, 52], [48, 95, 60], [140, 60, 52], [25, 95, 62], [215, 80, 64]];
const PP_COLORES = ['rosa', 'cielo', 'amarillo', 'menta', 'melocoton', 'azul'];   // el mismo orden que PP_FILAS, para los dibujos de burbuja
const ppSpriteBurbuja = (i, n, arriba) => 'b-' + PP_COLORES[Math.floor(i / n) % PP_COLORES.length] + (arriba === 2 ? '-doble' : arriba ? '-arriba' : '-abajo');
// la doble (mundo 2) usa su dibujo con nata; si aún no está, la normal
const ppSpriteArriba = (i, n, up) => (up >= 2 && ppTieneImg(ppSpriteBurbuja(i, n, 2)) ? ppSpriteBurbuja(i, n, 2) : ppSpriteBurbuja(i, n, true));
// con el estilo del mundo (tarea #110, js/comun/mundos/estilo-mundo.js) la burbuja de su mundo (el macaron en la Pastelería), si ya está cargada;
// la doble y lo que aún no tiene dibujo propio, la de siempre. `up` 0 = hundida.
function ppSpriteConEstilo(estilo, i, n, up) {
  if (estilo && estilo.pop) { const k = PP_POPS_JUEGO.sprite(estilo.pop, up, Math.floor(i / n)); if (ppTieneImg(k)) return k; }   // pop puesto (708), color por filas
  const normal = up ? ppSpriteArriba(i, n, up) : ppSpriteBurbuja(i, n, false);
  if (!estilo || !estilo.burbuja || (up >= 2 && !estilo.doble)) return normal;
  const k = ppSpriteDeEstilo(estilo, PP_COLORES[Math.floor(i / n) % PP_COLORES.length], up >= 2 ? 'doble' : up ? 'arriba' : 'abajo');
  return ppTieneImg(k) ? k : normal;
}
function ppColorBurbuja(i, n, luz = 0) { const [h, s, l] = PP_FILAS[Math.floor(i / n) % PP_FILAS.length]; return `hsl(${h} ${s}% ${Math.min(96, l + luz)}%)`; }
/* ---------- texto ---------- */
function ppTexto(c, s, x, y, tam, col = '#fff', alinea = 'center', borde = '#7a3a7a') {
  tam = Math.round(tam * PP_LETRA);
  c.font = `700 ${tam}px ${PP_FUENTE}`; c.textAlign = alinea; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = Math.max(4, tam / 5); c.strokeStyle = borde; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y);
}
function ppTitulo(c, s, x, y, tam) { c.save(); ppTexto(c, s, x + 4, y + 6, tam, '#c84a9a', 'center', '#c84a9a'); ppTexto(c, s, x, y, tam, '#ffd64a', 'center', '#7a4a8a'); c.restore(); }
/* ---------- una burbuja ---------- */
function ppBurbuja(c, cx, cy, r, i, n, up, slime, pista, trampa, t, estilo = null, hueco = false) {
  const [sx, sy, h] = ppAnim(i, up), arriba = ppSpriteConEstilo(estilo, i, n, up || 1), abajo = ppSpriteConEstilo(estilo, i, n, 0);
  const col = ppColorBurbuja(i, n), oscuro = ppColorBurbuja(i, n, -28), claro = ppColorBurbuja(i, n, 22);
  c.save(); c.translate(cx, cy);
  if (h > 0.05) {
    // la cúpula: sombra, cuerpo con luz arriba a la izquierda, brillo
    const rr = r * (0.85 + 0.15 * h);
    c.save(); c.scale(sx, sy);
    if (ppTieneImg(arriba)) {
      if (up >= 2 && PP_GOTEO.es(arriba)) PP_GOTEO.pinta(c, arriba.startsWith('b-') ? ppSpriteBurbuja(i, n, true) : ppSpriteConEstilo(estilo, i, n, 1), arriba, -4 * h, rr * 2.3, PP_GOTEO.avance(i, Math.floor(i / n), t));
      else ppDibujaEn(c, arriba, 0, -4 * h, rr * 2.3, true);
      if (hueco) PP_ESPACIO_DIBUJO.realza(c, -4 * h, rr, col);   // en el Espacio, la que falta destaca
      if (up >= 2 && !ppTieneImg(ppSpriteBurbuja(i, n, 2))) { c.beginPath(); c.arc(0, -4 * h, rr * 1.02, 0, Math.PI * 2); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); }   // repuesto de la doble: un aro blanco
      if (slime) ppSlimeRepuestoOImagen(c, slime, 0, -4 * h + rr * 0.05, rr * 0.6, t, 1);
      c.restore();
    } else {
    c.beginPath(); c.ellipse(4 * h, 6 * h, rr, rr * 0.95, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
    const gr = c.createRadialGradient(-rr * 0.35, -rr * 0.4, rr * 0.1, 0, 0, rr); gr.addColorStop(0, claro); gr.addColorStop(0.75, col); gr.addColorStop(1, oscuro);
    c.beginPath(); c.arc(0, -4 * h, rr, 0, Math.PI * 2); c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, -4 * h + rr * 0.12, rr * 0.62, t, 1);
    c.beginPath(); c.ellipse(-rr * 0.38, -4 * h - rr * 0.45, rr * 0.22, rr * 0.13, -0.6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    c.restore();
    }
  } else if (hueco) {
    c.save(); c.scale(sx, 1); PP_ESPACIO_DIBUJO.hueco(c, r);
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, r * 0.2, r * 0.5, t, 0.6, 0.55);
    c.restore();
  } else if (ppTieneImg(abajo)) {
    c.save(); c.scale(sx, 1);
    ppDibujaEn(c, abajo, 0, 0, r * 2.05, true);
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, r * 0.2, r * 0.5, t, 0.6, 0.55);
    c.restore();
  } else {
    // el cráter: hundida, con la luz al revés
    const rr = r * 0.88;
    c.save(); c.scale(sx, 1);
    const gr = c.createRadialGradient(rr * 0.3, rr * 0.35, rr * 0.1, 0, 0, rr); gr.addColorStop(0, col); gr.addColorStop(0.8, oscuro); gr.addColorStop(1, 'rgba(0,0,0,0.5)');
    c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
    c.beginPath(); c.ellipse(rr * 0.3, rr * 0.4, rr * 0.25, rr * 0.12, 0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    if (slime) ppSlimeRepuestoOImagen(c, slime, 0, rr * 0.25, rr * 0.5, t, 0.55, 0.55);
    c.restore();
  }
  if (trampa && h > 0.05) { ppTexto(c, '!', 0, -6, 34, '#ff4a4a'); }
  if (pista) { const p = 0.5 + 0.5 * Math.sin(t * 7); c.beginPath(); c.arc(0, -2, r * (0.95 + 0.1 * p), 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = `rgba(255,214,74,${0.5 + 0.5 * p})`; c.stroke(); }
  c.restore();
}
// el slime de Yoshi si está; si no, la gelatina pintada. `aplastado` < 1 lo achata (cuando su burbuja está reventada)
function ppSlimeRepuestoOImagen(c, id, cx, cy, r, t, alpha = 1, aplastado = 1) {
  if (!ppSlimeDe(id)) id = 'lola';   // el de un amigo con una versión más nueva del juego (o de la alfa): aquí no existe y se ve Lola (tarea 1085)
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.scale(1 + (1 - aplastado) * 0.6, aplastado);
  if (!ppDibujaEn(c, 'sl-' + id, 0, 0, r * 2.1)) ppSlimeRepuesto(c, id, 0, 0, r, t, 1);
  c.restore();
}
function ppSlimeRepuesto(c, id, cx, cy, r, t, alpha) {
  const d = ppSlimeDe(id), w = 1 + Math.sin(t * 4 + r) * 0.05;
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.scale(w, 2 - w);
  c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 1.05, -r * 0.6, 0, -r * 0.8); c.quadraticCurveTo(r * 1.05, -r * 0.6, r, r * 0.55); c.quadraticCurveTo(0, r * 0.95, -r, r * 0.55);
  c.fillStyle = d.color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
  c.beginPath(); c.ellipse(-r * 0.35, -r * 0.35, r * 0.2, r * 0.1, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
  // ojos
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.32, 0, r * 0.14, 0, Math.PI * 2); c.fillStyle = '#1a1030'; c.fill(); c.beginPath(); c.arc(s * r * 0.32 - 2, -2, r * 0.05, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
  c.beginPath(); c.arc(0, r * 0.25, r * 0.18, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = '#1a1030'; c.stroke();
  // el detalle de cada personaje
  c.lineWidth = 3; c.strokeStyle = '#1a1030';
  if (d.pinta === 'orejas') for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.4, -r * 1.1, r * 0.16, r * 0.5, s * 0.15, 0, Math.PI * 2); c.fillStyle = d.color; c.fill(); c.stroke(); c.beginPath(); c.ellipse(s * r * 0.4, -r * 1.1, r * 0.07, r * 0.33, s * 0.15, 0, Math.PI * 2); c.fillStyle = '#ffb3c6'; c.fill(); }
  if (d.pinta === 'antena') { c.beginPath(); c.moveTo(0, -r * 0.8); c.lineTo(0, -r * 1.2); c.stroke(); c.beginPath(); c.arc(0, -r * 1.3, r * 0.14, 0, Math.PI * 2); c.fillStyle = '#ff5a5a'; c.fill(); c.stroke(); }
  if (d.pinta === 'pelo') { c.beginPath(); c.moveTo(-r * 0.9, -r * 0.5); c.quadraticCurveTo(-r * 0.3, -r * 1.5, r * 0.7, -r * 1.05); c.quadraticCurveTo(r * 0.2, -r * 0.9, -r * 0.2, -r * 0.75); c.closePath(); c.fillStyle = '#ff7a2a'; c.fill(); c.stroke(); }
  if (d.pinta === 'dientes') { c.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * r * 0.18 - r * 0.08, r * 0.28); c.lineTo(k * r * 0.18 + r * 0.08, r * 0.28); c.lineTo(k * r * 0.18, r * 0.5); c.closePath(); c.fill(); c.stroke(); } }
  if (d.pinta === 'corbata') { c.beginPath(); c.moveTo(0, r * 0.15); c.lineTo(r * 0.12, r * 0.3); c.lineTo(0, r * 0.75); c.lineTo(-r * 0.12, r * 0.3); c.closePath(); c.fillStyle = '#ffd64a'; c.fill(); c.stroke(); }
  c.restore();
}
/* ---------- el tablero de silicona ---------- */
function ppPintaTablero(c, T, t) {
  const g = ppGeom(T.n), r = g.celda * (T.n >= 7 ? 0.44 : 0.4), estilo = PP_POPS_JUEGO.estiloCon(ppEstiloDeTablero(T), T.d ? T.d.mundo : -1, T.pop);   // pop puesto (708) o el de la portada (850)
  const hueco = !!T.d && PP_ESPACIO_DIBUJO.hunde(T.d.mundo);
  const ent = PP_FX.entrada, esc = 1 - Math.pow(ent, 2) * 0.6;
  const { cx } = ppSitios(T.n);
  c.save(); PP_ZOOM.recorta(c, T.n); c.translate(cx, g.y + g.lado / 2); c.scale(esc, esc); c.translate(-cx, -(g.y + g.lado / 2));
  // la base: la bandeja de silicona de Yoshi (estirada al tamaño del tablero) o, si aún no está, una pastel con borde grueso
  const bandeja = ppBandejaParaTablero(estilo, ppBandejaActual().id, ppMarcoVale(estilo));   // 'comprada', 'material' (la galleta de la Pastelería), 'marco' (tarea 854) o null
  const M = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js): apagado, pinta todo y no mide
  if (!M.pinta('bandeja')) { /* quitada en el medidor */ } else if ((T.mask && T.mask.some(v => !v)) || bandeja) (bandeja === 'marco' ? ppBandejaMarco(c, T, g, estilo.marco) : ppBandeja(c, T, g, bandeja === 'material' ? estilo.material : null, !!(estilo && estilo.relieve)));   // con forma, bonita o del mundo (js/comun/dibujo/bandeja.js)
  else if (PP_IMG.tablero) { c.imageSmoothingEnabled = PP_LISO; c.drawImage(PP_IMG.tablero, g.x - 34, g.y - 34, g.lado + 68, g.lado + 68); }
  else {
    c.beginPath(); c.roundRect(g.x - 14, g.y - 10 + 14, g.lado + 28, g.lado + 28, 36); c.fillStyle = '#c58ab8'; c.fill();
    c.beginPath(); c.roundRect(g.x - 14, g.y - 14, g.lado + 28, g.lado + 28, 36); c.fillStyle = T.tipo === 'jefe' ? '#ffe2b0' : '#e8d8ff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7a4a8a'; c.stroke();
  }
  M.marca('bandeja');
  for (let i = 0; i < T.up.length && M.pinta('burbujas'); i++) {
    const [cx, cy] = PP_MEC_DIBUJO.centro(g, T, i, t);
    if (T.mask && !T.mask[i]) continue;
    if (PP_MEC_DIBUJO.tapa(c, T, g, i, cx, cy)) continue;   // región 6: escondida
    if (T.mec && i === PP_MEC.objeto(T.mec)) continue;   // donde está la bola o la tetera no hay burbuja   // los huecos de la forma (corazón, flor…) no llevan burbuja
    if (T.esp && T.esp[i] === PP_ESP.gigante) continue;   // región 5: la pinta entera PP_GIGANTE_DIBUJO
    const up = ppDmUpVisto(T, i);   // la de nata del duelo del jefe, como la doble (js/comun/nim/duelo-manias-pinta.js)
    ppBurbuja(c, cx, cy, r, i, T.n, up, T.slimes[i] || null, T.pista === i, T.trampas.has(i), t, estilo, hueco);
    if (estilo && estilo.pop) PP_POPS_BRILLO.pinta(c, cx, cy, r, i, up, t, estilo.pop);
    if (estilo && estilo.caritas) ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, estilo.caritas, up);   // js/comun/dibujo/caritas.js
    if (ppEspecialVista(T.up[i], T.esp ? T.esp[i] : 0)) ppEspecial(c, cx, cy, r, i, T, t);
  }
  PP_GIGANTE_DIBUJO.pinta(c, T, g, t);   // región 5: la burbuja gigante de 2x2 (js/comun/dibujo/gigante-dibujo.js)
  PP_MEC_DIBUJO.pinta(c, T, g, t);   // la bola de nieve, el aro del carrusel o la tetera (js/comun/dibujo/mecanicas-dibujo.js)
  PP_ESPACIO_DIBUJO.agujeros(c, T, g, r, t);   // región 4: los agujeros gemelos en sus casillas sin burbuja (js/comun/dibujo/espacio-dibujo.js)
  M.marca('burbujas');
  if (M.pinta('arcoiris')) ppEscPinta(c, T, g, r, t);   // la burbuja brillante: sin T.esc (sin burbuja brillante) no pinta nada (js/comun/coleccion/escondidos-juego.js)
  M.marca('arcoiris');
  if (T.mano && T.desliza) PP_PRIMER_JEFE.mano(c, g, T.desliza, t);   // la práctica que se juega deslizando
  else if (T.mano && T.pista !== null) { const [mx, my] = ppCentro(g, T.pista); ppMano(c, mx, my, t); }
  if (T.jefeGuia) PP_PRIMER_JEFE.pinta(c, T, g, t);   // el jefe tutorial del duelo (js/comun/nim/primer-jefe.js)
  c.restore();
  PP_TUNEL_DIBUJO.marcas(c, T, g, r, t);   // región 3: la marquita de cada fila o columna con túnel, por fuera del recorte del zoom (js/comun/dibujo/tunel-dibujo.js)
}
/* ---------- estrellas ---------- */
function ppEstrella(c, x, y, s, llena) {
  if (PP_IMG['i-estrella']) { c.save(); if (!llena) c.globalAlpha = 0.3; ppDibujaEn(c, 'i-estrella', x, y, s, true); c.restore(); return; }
  c.save(); c.translate(x, y); c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = llena ? '#ffd64a' : 'rgba(255,255,255,0.6)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7a4a8a'; c.stroke(); c.restore();
}
/* ---------- marcador ---------- */
function ppCorazon(c, x, y, s, lleno) {
  if (PP_IMG['i-vida']) { c.save(); if (!lleno) c.globalAlpha = 0.28; ppDibujaEn(c, 'i-vida', x, y, PP_LISO ? s * 1.3 : s, true); c.restore(); return; }   // el liso trae aire alrededor
  c.save(); c.translate(x, y + s * 0.1); c.beginPath(); c.moveTo(0, s * 0.4); c.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.6, 0, -s * 0.25); c.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.4);
  c.fillStyle = lleno ? '#ff4a6a' : '#3a2a44'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke(); c.restore();
}
// monedas y perlas, siempre a la vista mientras juegas (Daniel, 31-10-2026). Empieza en x; devuelve dónde acaba
// monedas y perlas seguidas, sin montarse (cada cifra ocupa lo que mide)
function ppPintaMonedero(c, x, y) {
  c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`;
  const m = String(SAVE.monedas || 0), p = String(SAVE.perlas || 0);
  ppMoneda(c, x + 12, y, 26); ppTexto(c, m, x + 28, y + 1, 22, '#fff', 'left', '#c98a12');
  const x2 = x + 28 + c.measureText(m).width + 18;
  ppPerla(c, x2 + 12, y, 26); ppTexto(c, p, x2 + 28, y + 1, 22, '#fff', 'left', '#c43a84');
}
/* ---------- partículas, saltos y textos flotantes ---------- */
// la onda de un golpe en un mundo píxel: los cuadraditos que da PP_CHISPAS.anillo
function ppPintaAnillo(c, a) {
  c.globalAlpha = a.luz; c.fillStyle = '#ffffff';
  for (const q of a.puntos) c.fillRect(q.x, q.y, a.lado, a.lado);
  c.globalAlpha = 1;
}
function ppPintaEfectos(c, t) {
  const pixel = PP_FX.pixel;   // en un mundo píxel, en cuadraditos (js/comun/dibujo/chispas.js, tarea 618)
  for (let i = 0, paso = PP_AHORRO.pasoParticulas(); i < PP_FX.parts.length; i += paso) {
    const p = PP_FX.parts[i]; c.fillStyle = p.col;
    if (pixel) { const q = PP_CHISPAS.cuadro(p); c.fillRect(q.x, q.y, q.lado, q.lado); continue; }
    if (p.forma) { PP_NAVIDAD_FX.forma(c, p, p.r * (1 - p.t / p.vida)); continue; }   // copo o estrella (js/comun/dibujo/navidad-fx.js)
    c.beginPath(); c.arc(p.x, p.y, p.r * (1 - p.t / p.vida), 0, Math.PI * 2); c.fill();
  }
  const { arco = 220, salto = 160 } = PP_DISPOSICION.avisos(PP_V);   // lo que suben los vuelos y los saltos: menos en apaisado, para no salirse
  for (const s of PP_FX.saltos) { const k = Math.min(1, s.t / 0.8), y = s.y - Math.sin(k * Math.PI) * salto - k * 40; ppSlimeRepuestoOImagen(c, s.id, s.x, y, 34 + k * 16, t, 1); }
  for (const o of PP_FX.ondas) { const k = o.t / 0.45; if (pixel) { ppPintaAnillo(c, PP_CHISPAS.anillo(o.x, o.y, o.r * k, k)); continue; } c.beginPath(); c.arc(o.x, o.y, o.r * k, 0, Math.PI * 2); c.lineWidth = 10 * (1 - k); c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.stroke(); }
  PP_ATAQUE_FX.pinta(c);   // estela, cositas y golpes de los ataques de los compañeros (flag 'ataques-companeros')
  if (PP_FX.bola) PP_BOLA_NIEVE.pinta(c, t);   // la Bola de nieve del Muñeco de Nieve (js/comun/evento/bola-nieve.js)
  // el slime volando del equipo al tablero: en arco, girando y estirado en el aire
  for (const v of PP_FX.vuelos) {
    if (v.ataque) { PP_ATAQUE_FX.pintaVuelo(c, v, t); continue; }
    const k = Math.min(1, v.t / v.dur), x = v.x0 + (v.x1 - v.x0) * k, y = v.y0 + (v.y1 - v.y0) * k - Math.sin(k * Math.PI) * arco;
    c.save(); c.translate(x, y); c.rotate(k * Math.PI * 2); ppSlimeRepuestoOImagen(c, v.id, 0, 0, 34 + Math.sin(k * Math.PI) * 14, t, 1); c.restore();
    for (let e = 1; e <= 4; e++) { const kk = Math.max(0, k - e * 0.05), xx = v.x0 + (v.x1 - v.x0) * kk, yy = v.y0 + (v.y1 - v.y0) * kk - Math.sin(kk * Math.PI) * arco; c.beginPath(); c.arc(xx, yy, 8 - e * 1.5, 0, Math.PI * 2); c.fillStyle = `rgba(255,255,255,${0.5 - e * 0.1})`; c.fill(); }
  }
  // el letrero de COMBO: el kawaii junto al toque (js/comun/combos/combo-letrero.js)
  const g = PP_FX.combo && (PP_P && PP_P.T ? ppGeom(PP_P.T.n) : ppGeom(3));
  if (g) ppComboKawaii(c, PP_FX.combo, g);
  for (const x of PP_FX.textos) ppPintaFlota(c, x);
}
// un texto que flota: sube 50 y se apaga; el grande (en los duelos) se parte en líneas para caber (tarea #129)
function ppPintaFlota(c, x) {
  const k = x.t / x.dura;
  c.save(); c.globalAlpha = ppFlotaAlfa(k, x.grande);
  if (!x.grande) ppTexto(c, x.s, x.x, x.y - k * 50, x.tam, x.col);
  else ppPintaBocadillo(c, x);
  c.restore();
}
// el bocadillo de un duelo (tarea 805): blanco, con borde y letra de color, quieto y centrado a lo ancho para que se lea entero
function ppPintaBocadillo(c, x) {
  const B = PP_FLOTA.bocadillo, A = PP_DISPOSICION.avisos(PP_V), sitio = A.bocadillo || { x: A.x, ancho: B.ancho, cabe: PP_FLOTA.anchoDuelo, tam: x.tam };
  const { x: cx, ancho, cabe, tam } = sitio;
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppPartirLineas(x.s, cabe, s => c.measureText(s).width), alto = tam * PP_LETRA * 1.2;
  const h = lineas.length * alto + B.margen * 2, y0 = sitio.bajo ? sitio.bajo - h : x.y - h / 2, x0 = cx - ancho / 2;
  c.fillStyle = B.fondo; c.strokeStyle = B.borde; c.lineWidth = 6; c.beginPath(); c.roundRect(x0, y0, ancho, h, B.radio); c.fill(); c.stroke();
  lineas.forEach((l, j) => ppTexto(c, l, cx, y0 + B.margen + alto * (j + 0.5), tam, B.letra, 'center', B.fondo));
}
// como ppTexto, pero si no cabe en `ancho` la letra encoge (tarea #129)
function ppTextoCabe(c, s, x, y, tam, ancho, col, borde) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const w = c.measureText(s).width;
  ppTexto(c, s, x, y, w > ancho ? Math.floor((tam * ancho) / w) : tam, col, 'center', borde);
}
/* ---------- la sala entera ---------- */
function ppPintaSala(c, t) {
  const P = PP_P, T = P.T, M = PP_MEDIDOR;
  c.save();
  if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 7, rand(-1, 1) * PP_FX.temblor * 7);
  if (M.pinta('fondo')) ppPintaFondo(c, P.tipo === 'jefe' && !(T.d && T.d.fases > 1) ? 'fondo-jefe' : T.d ? ppFondoDeNivel(T.d) : 'fondo-jardin', t, T.d ? T.d.dif || 0 : 0);
  M.marca('fondo'); c.save(); c.translate(0, ppFxBote()); ppPintaTablero(c, T, t); ppPesPinta(c, T, t); c.restore();   // (ppPesPinta: los compañeros de Pesadilla de la región 2, js/comun/mundos/pesadilla-pinta.js) el botecito de la bandeja al tocar (tarea #110)
  if (T.nim) ppPintaFilaNim(c, T, t);
  PP_TUNEL_DIBUJO.avisos(c, t);   // región 3, con zoom: la flechita del pop que no se ve
  PP_ESPACIO_DIBUJO.ondas(c, T, t);   // región 4: el aro del planeta y el destello de los agujeros (js/comun/dibujo/espacio-dibujo.js)
  PP_TABLERO_VIDA.pinta(c, T, t);   // región 3: el compañero que anima y lo que se toca alrededor del tablero (js/comun/dibujo/tablero-vida.js)
  PP_NAVIDAD_FX.pinta(c, T, t);   // el Mundo de Nieve: la nevada sobre el tablero
  PP_ZOOM.pintaMini(c);   // de cerca, qué parte del tablero se ve
  PP_ZOOM.pintaLupa(c);
  PP_GRUA.pinta(c, T);   // mundo 53: el contador de cambios (js/comun/partida/grua.js)
  PP_MEC_R6B_DIBUJO.marcador(c, T);   // mundo 56: cuánto falta para subir de nivel (mecanicas-r6b-dibujo.js)
  PP_MEC_R6C_DIBUJO.marcador(c, T);   // mundos 57 y 58: el toque suelto o lo que le queda a la serpiente
  PP_MEC_R6D_DIBUJO.marcador(c, T);   // mundo 59: cuántos toques faltan para que dispare la torre
  if (M.pinta('marcador')) ppPintaMarcador(c, t);
  M.marca('marcador');   // con la fila del duelo del nivel
  ppEventoPintaJefe(c, T, t);   // el CEO Papá Noel sobre el tablero (js/comun/evento/evento-jefe-dibujo.js)
  PP_TABLERO_VIDA.asoma(c, T, t);   // el compañero grande que se asoma por la izquierda (tarea 764)
  if (M.pinta('efectos')) ppPintaEfectos(c, t);
  M.marca('efectos');
  c.restore();
  if (PP_FX.dano > 0) { c.fillStyle = `rgba(255,40,60,${PP_FX.dano * 0.35})`; c.fillRect(0, 0, PP_V.W, PP_V.H); }
}

;
// Fans of Pop · la cabecera kawaii de los modos que se pintan en el lienzo (crear, tablero del día, relax): una cinta con ondas, el título
// y la X redonda, siempre en el mismo sitio. Y la píldora blanca para las frases sueltas, que así se leen sobre cualquier fondo.
'use strict';
const PP_FRANJA_X = Object.freeze({ x: 490, y: 62, r: 34 });
function ppPintaFranja(c, titulo, color, sombra) {
  c.save();
  c.shadowColor = 'rgba(90,30,70,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  c.fillStyle = color; c.beginPath(); c.roundRect(14, 20, 512, 84, 34); c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff';
  for (let x = 40; x < 510; x += 36) { c.beginPath(); c.arc(x, 105, 13, 0, Math.PI); c.fill(); }
  ppTextoCabe(c, titulo, 236, 63, 36, 380, '#fff', sombra);
  const { x, y, r } = PP_FRANJA_X;
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x, y, r - 4, 0, Math.PI * 2); c.fill(); c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#8a4a00'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); c.stroke();
  c.restore();
}
function ppPintaPildora(c, texto, y, px, color, borde) {
  c.save();
  c.font = `700 ${Math.round(px * PP_LETRA)}px ${PP_FUENTE}`;
  const ancho = Math.min(520, c.measureText(texto).width + px * 1.8), alto = px * 2;
  c.fillStyle = '#fff'; c.strokeStyle = borde; c.lineWidth = 4;
  c.beginPath(); c.roundRect(270 - ancho / 2, y - alto / 2, ancho, alto, alto / 2); c.fill(); c.stroke();
  c.restore();
  ppTextoCabe(c, texto, 270, y, px, ancho - px, color, '#fff');
}

;
// Fans of Pop · EL CORAZÓN QUE SE ROMPE, las reglas puras (tarea 882): al perder un corazón, el de la barra tiembla, sale una grieta y las dos
// mitades se separan y caen girando hasta desaparecer. Dominio sin pantalla, reloj ni azar: dado el progreso `t` (0 a 1) dice en qué punto va.
// El dibujo está en js/comun/dibujo/corazon-roto/dibujo.js.
'use strict';
const PP_CORAZON_ROTO = Object.freeze({
  golpe: 0.15,      // hasta aquí, el corazón entero (el golpe)
  grieta: 0.3,      // desde aquí hay grieta y, hasta aquí, tiembla
  separaMax: 55,    // lo que se separa cada mitad, en % del lado del corazón (a la derecha y a la izquierda)
  caidaMax: 45,     // lo que cae cada mitad, en % del lado del corazón
  giroMax: 0.55,    // radianes que gira cada mitad
  // los huecos que se acaban de perder: de `vidas` (los que quedan) a `vistas` (los que había en el último dibujo sin golpe), o null si no bajó
  // el número. Así el bote de amigos, los infinitos y los castigos de varios corazones salen bien sin que la economía sepa nada del dibujo
  rotos(vistas, vidas) { return Number.isInteger(vistas) && vistas > vidas ? { desde: vidas, hasta: vistas } : null; },
  // ¿se rompe el hueco `i` con este rango (o null)?
  rompe(rango, i) { return !!rango && i >= rango.desde && i < rango.hasta; },
  // t < 0 o > 1 se recorta. Devuelve { entero, grieta, temblor (-1..1), sep, caida, giro, alfa } (sep, caida y giro de 0 a 1 de su máximo)
  fase(t) {
    const p = Math.min(1, Math.max(0, t));
    if (p < this.golpe) return { entero: true, grieta: false, temblor: 0, sep: 0, caida: 0, giro: 0, alfa: 1 };
    if (p < this.grieta) return { entero: true, grieta: true, temblor: Math.sin(p * 160), sep: 0, caida: 0, giro: 0, alfa: 1 };
    const s = (p - this.grieta) / (1 - this.grieta);
    return { entero: false, grieta: true, temblor: 0, sep: s, caida: s * s, giro: s, alfa: Math.max(0, 1 - Math.max(0, s - 0.7) / 0.3) };
  },
});

;
// Fans of Pop · EL CORAZÓN QUE SE ROMPE, el dibujo (tarea 882, Pepins 16-12-2026, opción A): el hueco del corazón perdido se queda vacío y encima el
// corazón tiembla, se agrieta y sus dos mitades se separan y caen girando. Las cifras salen de PP_CORAZON_ROTO (reglas.js).
// Lee de Pop: PP_IMG, PP_LISO, ppCorazon, ppDibujaEn. Lo usan la barra de corazones (js/comun/pantallas/barra-recursos.js) y el marcador del duelo (js/comun/partida/marcador.js).
'use strict';
// la grieta en zigzag, de arriba abajo, en fracciones del lado L del corazón (x, y desde su centro)
const PP_CORAZON_GRIETA = Object.freeze([[0.015, -0.4], [-0.085, -0.22], [0.075, -0.08], [-0.07, 0.08], [0.06, 0.22], [0, 0.38]]);
// una mitad (d = -1 izquierda, 1 derecha) del sprite, ya separada, caída y girada según la fase f
function ppMitadCorazon(c, x, y, L, d, f) {
  const R = PP_CORAZON_ROTO, g = PP_CORAZON_GRIETA;
  c.save(); c.translate(x + d * f.sep * R.separaMax / 100 * L, y + f.caida * R.caidaMax / 100 * L); c.rotate(d * f.giro * R.giroMax);
  c.beginPath(); c.moveTo(g[0][0] * L, -L / 2 - 4);
  g.forEach(p => c.lineTo(p[0] * L, p[1] * L));
  c.lineTo(0, L / 2 + 4); c.lineTo(d * L, L / 2 + 4); c.lineTo(d * L, -L / 2 - 4); c.closePath(); c.clip();
  c.globalAlpha = f.alfa; ppDibujaEn(c, 'i-vida', 0, 0, L, true); c.restore();
}
// los huecos que se rompen ahora en la barra (o null): con el golpe apagado (dano 0) apunta cuántos corazones hay; con el golpe, compara
// (PP_FX.dano lo pone ppFxDano en js/comun/dibujo/efectos.js; PP_FX.vidasVistas es lo último dibujado sin golpe)
function ppCorazonesRotos(vidas, dano) {
  if (dano <= 0) { PP_FX.vidasVistas = vidas; return null; }
  return PP_CORAZON_ROTO.rotos(PP_FX.vidasVistas, vidas);
}
// el corazón de la posición (x, y), de tamaño `s`, a punto `t` (0 a 1) de romperse. Sin el sprite liso, solo el hueco vacío
function ppCorazonRoto(c, x, y, s, t) {
  ppCorazon(c, x, y, s, false);   // el hueco, ya vacío
  if (!PP_IMG['i-vida']) return;
  const f = PP_CORAZON_ROTO.fase(t), L = PP_LISO ? s * 1.3 : s;
  if (f.entero) {
    c.save(); c.translate(f.temblor * L * 0.04, 0); ppDibujaEn(c, 'i-vida', x, y, L, true);
    if (f.grieta) { c.strokeStyle = '#5a1030'; c.lineWidth = Math.max(2, L * 0.025); c.beginPath(); PP_CORAZON_GRIETA.forEach((p, i) => (i ? c.lineTo(x + p[0] * L, y + p[1] * L) : c.moveTo(x + p[0] * L, y + p[1] * L))); c.stroke(); }
    c.restore(); return;
  }
  ppMitadCorazon(c, x, y, L, -1, f); ppMitadCorazon(c, x, y, L, 1, f);
}

;
// Fans of Pop · MARCADOR: la cabecera de la partida (corazones, monedero, toques, estrellas y título) y el panel «Tu equipo» de abajo
// con los huecos de los amigos. Sale de pintar.js (tarea #110) para dejarlo por debajo de 25 KB. Las ayudas van
// justo bajo el tablero y «Tu equipo» debajo de ellas (tarea #269); en los duelos del camino, igual, con ¡LISTO! entre las dos ayudas
// (tarea 343, Pepins 25-11-2026: «el equipo donde siempre, los objetos donde siempre»; css/ayudas.css).
'use strict';

/* ---------- los toques como burbujitas (tarea #110; solo con el estilo del mundo) ---------- */
const PP_BURBUJITAS_FILA = 10, PP_BURBUJITAS_MAX = 20;
// Regla (dominio, sin dibujo): cómo se enseñan los toques. Una burbujita por toque del límite, como mucho 10 por fila y 2 filas
// (repartidas a partes casi iguales: 15 = 8 + 7), las primeras ya gastadas. Con un límite de más de 20, raro, o si te has pasado
// (toques > limite): el número de siempre.
function ppToquesEnBurbujitas(limite, toques) {
  const valido = Number.isInteger(limite) && Number.isInteger(toques) && limite > 0 && toques >= 0;
  if (!valido || limite > PP_BURBUJITAS_MAX || toques > limite) return Object.freeze({ modo: 'numero' });
  const nFilas = Math.ceil(limite / PP_BURBUJITAS_FILA), porFila = Math.ceil(limite / nFilas), filas = [];
  for (let k = 0; k < limite; k += porFila) {
    const fila = [];
    for (let j = k; j < Math.min(limite, k + porFila); j++) fila.push(j < toques ? 'gastada' : 'queda');
    filas.push(Object.freeze(fila));
  }
  return Object.freeze({ modo: 'burbujitas', filas: Object.freeze(filas) });
}

// Las burbujitas, alineadas a la derecha en xDer (el borde de la última), la primera fila en y0. Las gastadas, hundidas: más
// pequeñas, oscuras y sin brillo; las que quedan, levantadas y con brillo. Cada una del color de una fila del tablero (PP_FILAS).
const PP_BURBUJITA = Object.freeze({ r: 8, paso: 19, salto: 20 });
function ppPintaToquesBurbujitas(c, filas, xDer, y0, borde, centro = false) {
  const { r, paso, salto } = PP_BURBUJITA;
  let k = 0;
  filas.forEach((fila, f) => {
    const der = centro ? xDer + ((fila.length - 1) * paso) / 2 + r : xDer;   // `centro`: xDer es el centro de cada fila
    fila.forEach((estado, j) => ppBurbujita(c, der - r - (fila.length - 1 - j) * paso, y0 + f * salto, r, PP_FILAS[k++ % PP_FILAS.length], estado === 'queda', borde));
  });
}
function ppBurbujita(c, x, y, r, [h, s, l], queda, borde) {
  c.save(); c.beginPath();
  if (queda) { c.arc(x, y - 1, r, 0, Math.PI * 2); c.fillStyle = `hsl(${h} ${s}% ${l}%)`; }
  else { c.arc(x, y + 1, r * 0.72, 0, Math.PI * 2); c.fillStyle = `hsl(${h} ${Math.round(s * 0.5)}% ${Math.round(l * 0.5)}%)`; }
  c.fill(); c.lineWidth = 2; c.strokeStyle = borde; c.stroke();
  if (queda) { c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.2, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); }
  c.restore();
}
// Regla (dominio): el contador dice los toques que QUEDAN, no «usados / límite» (tarea #182, Pepins: «Toques 6/20» no se entendía).
// Nunca menos de 0. Con burbujitas el rótulo lleva la cifra («Quedan 5»); con el número, el rótulo es «Quedan» y la cifra va grande debajo.
const ppToquesQuedan = (limite, toques) => Math.max(0, limite - toques);
// Reglas de POCOS TOQUES (dominio, tarea 443): ¿quedan pocos (entre 1 y `umbral`)? y ¿acabas de llegar a `umbral` gastando uno? (en un
// nivel que ya empieza con `umbral` o menos no se avisa: lo ves desde el principio)
const ppQuedanPocos = (limite, toques, umbral) => { const q = limite - toques; return q > 0 && q <= umbral; };
const ppLlegaAPocos = (limite, toques, umbral) => limite > umbral && limite - toques === umbral;
function ppRotuloToques(limite, toques, burbujitas) {
  return burbujitas ? tr('Quedan {n}', { n: ppToquesQuedan(limite, toques) }) : tr('Quedan');
}
// lo que se dice al sumar un toque, con quién lo da (tarea #182): «+1 toque: Caja de botín»
const ppTextoMasToque = quien => tr('+1 toque: {quien}', { quien: tr(quien) });
// Los toques, en todos los mundos (Pepins eligió el boceto C, 20-11-2026, tarea #182): «Quedan 6» y debajo las burbujitas, que se
// hunden al gastarse; con más de 20 (no caben), «Quedan» y la cifra grande. Sin el panel del mundo, el contorno es el de la tinta de siempre
// `dy`: cuánto bajan (en un nivel normal van en la segunda fila, bajo la barra de corazones, monedas y perlas: tarea #373)
function ppPintaToques(c, T, col, panel, tinta, dy = 0) {
  const { x, centro } = PP_DISPOSICION.de(PP_V, T.n).marcador.toques, alinea = centro ? 'center' : 'right';
  const reparto = ppToquesEnBurbujitas(T.limite, T.toques), burbujitas = reparto.modo === 'burbujitas';
  c.save(); ppLatidoToques(c, T, x, 50 + dy);   // con pocos, todo el contador late (tarea 443)
  ppTexto(c, ppRotuloToques(T.limite, T.toques, burbujitas), x, 34 + dy, burbujitas ? 28 : 22, tinta.rotulo, alinea, tinta.borde);   // de pie, a la izquierda del botón de pausa
  // con el último toque (o ninguno) el contorno avisa en el color del número de siempre, como avisaba el número
  const aviso = T.limite - T.toques <= 1;
  if (burbujitas) ppPintaToquesBurbujitas(c, reparto.filas, x, 60 + dy, aviso ? '#ff8a2a' : panel ? panel.borde : tinta.borde, centro);
  else ppTexto(c, String(ppToquesQuedan(T.limite, T.toques)), x, 70 + dy, 52, col, alinea, tinta.borde);
  c.restore();
}
// el latido: crece y vuelve, dos veces por segundo, alrededor de su esquina derecha (sin animación si el móvil pide menos movimiento)
function ppLatidoToques(c, T, x, y) {
  if (!ppQuedanPocos(T.limite, T.toques, PP_CFG.pocosToques) || REDUCED) return;
  const s = 1 + 0.09 * Math.abs(Math.sin(performance.now() / 1000 * Math.PI * 2));
  c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
}
// al gastar el toque que te deja en `PP_CFG.pocosToques`: el aviso grande y un sonido (lo llama ppTrasToque, js/comun/partida/toque.js)
function ppAvisoPocosToques(T, r) {
  if (r.libre || r.slime || T.nim || !ppLlegaAPocos(T.limite, T.toques, PP_CFG.pocosToques)) return;
  ppFlota(tr('¡Quedan {n} toques!', { n: PP_CFG.pocosToques }), null, 'sobre', '#ff8a2a', true);   // encima del tablero, sin tapar burbujas (tarea 1085)
  play('ppPista'); ppVibra([25]);
}

/* ---------- los paneles con el color del mundo ---------- */
// Un panel de la cabecera o del equipo: blanco translúcido de siempre o, con estilo, el fondo del mundo con su borde de 4 px
function ppPanelDelMundo(c, x, y, w, h, panel) {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 24);
  if (!panel) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill(); c.restore(); return; }
  c.globalAlpha = 0.85; c.fillStyle = panel.fondo; c.fill();
  c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = panel.borde; c.stroke(); c.restore();
}
// La tinta de los rótulos sobre el panel: la de siempre (rosa con borde lila) o blanca con el borde del mundo
function ppTintaPanel(panel) {
  if (!panel) return { rotulo: '#ffe6f4', borde: '#7a3a7a', titulo: '#7a4a8a' };
  return { rotulo: '#fff', borde: panel.borde, titulo: panel.borde };
}
// El borde de un hueco del equipo: rosa (o lila apagado si está vacío) o, con estilo, el borde del mundo
function ppBordeHueco(ocupado, panel) {
  if (panel) return ocupado ? panel.borde : panel.borde + '66';
  return ocupado ? '#ff6ec7' : 'rgba(122,74,138,0.35)';
}

// ¿sale el panel «Tu equipo»? En un nivel, al abrirse el equipo (tarea #140; antes, desde el primer amigo de la ruta); en un duelo del camino, si llevas equipo de Duelos
function ppHayPanelEquipo(P, duelo) {
  if (duelo) return ppEquipoNivel(P.T.d).length > 0;
  return ppPrimerosVe('equipo');   // Lola está en el equipo desde el principio: el panel sale al abrirse el equipo (nivel de PP_CFG.primeros)
}
// bajo la barra de un nivel normal: los toques a la derecha y el título con sus estrellas (y si es jefe o difícil) a la izquierda
function ppCabeceraNivel(c, T, panel, tinta) {
  const quedan = T.limite - T.toques, col = quedan < 0 ? '#ff5a5a' : quedan <= 1 ? '#ffd64a' : '#fff';
  const { toques, titulo, estrellas, aviso } = PP_DISPOSICION.de(PP_V, T.n).marcador;
  ppPintaToques(c, T, col, panel, tinta, toques.dy);
  ppTextoCabe(c, T.titulo || '', titulo.x, titulo.y, 34, titulo.ancho, '#ffd64a', tinta.titulo);
  const est = ppEstrellas(T); for (let k = 0; k < 3; k++) ppEstrella(c, estrellas.x + k * estrellas.paso, estrellas.y, 28, k < est);
  if (T.d && T.d.fases > 1) ppEventoPintaVida(c, T, aviso);
  else if (T.d && T.d.jefe) ppTextoCabe(c, tr('¡Pocos toques extra!'), aviso.x, aviso.y, 22, aviso.ancho, '#ff8a2a', '#fff');
  else if (T.d && T.d.dificil) ppTextoCabe(c, tr('¡Nivel difícil!'), aviso.x, aviso.y, 22, aviso.ancho, '#ff6ec7', '#fff');
}
function ppPintaMarcador(c, t) {
  const P = PP_P, panel = ppEstiloDeTablero(P.T).panel, tinta = ppTintaPanel(panel), duelo = !!(P.T && P.T.nim);
  const n = P.T ? P.T.n : 3, S = PP_DISPOSICION.de(PP_V, n), M = S.marcador, E = S.equipo, D = S.duelo;
  ppPanelDelMundo(c, M.x, M.y, M.w, duelo ? D.alto : M.alto, panel);
  const dano = PP_FX.dano;
  if (duelo) {   // nivel duelo: los corazones y el monedero de antes, y el rival, el turno y la regla (js/comun/nim/nimnivel.js); el equipo, abajo
    const vidas = ppVidas();
    const rotos = ppCorazonesRotos(vidas, dano);
    for (let i = 0; i < PP_CFG.vida; i++) { const x = D.vidas.x + i * D.vidas.paso; if (dano > 0 && PP_CORAZON_ROTO.rompe(rotos, i)) ppCorazonRoto(c, x, D.vidas.y, 34, 1 - dano); else ppCorazon(c, x, D.vidas.y, 34, i < vidas); }   // el perdido se rompe (tarea 882)
    ppPintaMonedero(c, D.monedero.x, D.monedero.y);   // bajo los corazones (de pie, la pausa va arriba a la derecha: Daniel, 17-11-2026)
    ppMarcadorNim(c, P.T, t);
  } else {
    // arriba, la barra de corazones, monedas y perlas (tarea #373, js/comun/pantallas/barra-recursos.js); debajo, el título con sus estrellas a la
    // izquierda y los toques a la derecha, junto a la pausa, que baja a esta fila (PP_BARRA_REGLAS.pausaBaja)
    ppBarraRecursos(c, 'nivel', M.barra.x, M.barra.y, { dano, y2: M.barra.y2, maximo: M.barra.maximo });
    if (P.T) ppCabeceraNivel(c, P.T, panel, tinta);
  }
  if (!ppHayPanelEquipo(P, duelo)) return;
  // el equipo, abajo: cada hueco con su slime, su pasiva y una barra de lo que le falta para actuar
  const y0 = ppEquipoY(n), caja = E.caja(y0, ppFilaBajoTablero(P.T), ppHuecosNivel());   // bajo las ayudas, algo más bajito: cabe en un móvil corto
  ppPanelDelMundo(c, caja.x, caja.y, caja.w, caja.h, panel);
  if (E.tituloX !== null) ppTexto(c, tr('Tu equipo'), E.tituloX, y0 + E.tituloDy, 24, tinta.rotulo, 'center', tinta.borde);   // en columna no cabe
  const eq = ppEquipoNivel(P.T && P.T.d);   // el equipo del modo del nivel
  for (let k = 0; k < ppHuecosNivel(); k++) ppPintaHuecoEquipo(c, P, eq[k], ppHuecoEquipo(k, n), t, panel);
}
// un hueco de «Tu equipo»: la caja con su slime y, debajo, su pasiva y su barra (o su rótulo si está listo, nueva dificultad)
function ppPintaHuecoEquipo(c, P, id, [x, y], t, panel) {
  const esc = ppEscalaEquipo(), bril = id ? PP_FX.brilla[id] || 0 : 0, lat = id ? ppPulsarLatido(id, t) : 0, br = Math.max(bril, lat);   // `lat`: el listo de la nueva dificultad, dorado y botando (js/comun/partida/pulsar.js)
  c.save(); c.translate(x, y - lat * 8 * esc); c.scale(esc * (1 + br * 0.25), esc * (1 + br * 0.25));
  c.beginPath(); c.roundRect(-44, -44, 88, 88, 18); c.fillStyle = br ? `rgba(255,214,74,${0.3 + br * 0.5})` : id ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = ppBordeHueco(!!id, panel); c.stroke();
  const fuera = id && P.T && P.T.lo && ppHabDescansan();   // en pesadilla los amigos no ayudan: en gris y con el sello de DESPEDIDO encima
  if (fuera) { c.globalAlpha = 0.5; c.filter = 'grayscale(1)'; }
  if (id && !PP_FX.vuelos.some(v => v.id === id) && !(PP_FX.bola && PP_FX.bola.id === id)) { ppSlimeRepuestoOImagen(c, id, 0, -4 - br * 14, 30, t, 1); ppTrajePinta(c, id, 0, -4 - br * 14, 30 * 2.1); }
  c.globalAlpha = 1; c.filter = 'none';
  if (fuera) ppSelloDespedido(c, 0, 0, 92);
  c.restore();
  if (id) ppPintaPieHueco(c, P, id, x, y, esc);
}
// bajo la caja del hueco: su pasiva y su barra (o su rótulo si está listo o armado)
function ppPintaPieHueco(c, P, id, x, y, esc) {
  const pie = PP_DISPOSICION.de(PP_V, 3).equipo.pie(ppHuecosNivel());
  const nom = tr(ppSlimeDe(id).pasiva); c.font = `700 ${Math.round(pie.tam * PP_LETRA)}px ${PP_FUENTE}`; const w = c.measureText(nom).width;
  ppTexto(c, nom, x, y + pie.nombre, w > pie.cabe ? Math.floor(pie.tam * pie.cabe / w) : pie.tam, '#fff');   // los nombres largos encogen para no pisar al vecino
  if (ppPulsarRotulo(c, id, x, y + pie.barra - 32)) return;   // listo o armado: un rótulo en el lugar de la barra
  const fx = ppFxNivel(id), parte = ppPulsarParte(P, id, fx);
  if (parte === null) return;
  c.fillStyle = '#1a1030'; c.beginPath(); c.roundRect(x - 36, y + pie.barra, 72, 10, 5); c.fill();
  c.fillStyle = fx.salta ? '#ff6ec7' : '#5be7ff'; c.beginPath(); c.roundRect(x - 36, y + pie.barra, Math.max(10, 72 * parte), 10, 5); c.fill();
}
// el sello de DESPEDIDO (el tampón rojo de Fans of Rouflage): torcido, con su marco doble, sobre el hueco del amigo
function ppSelloDespedido(c, x, y, ancho) {
  c.save(); c.translate(x, y); c.rotate(-0.22); c.scale(ancho / 100, ancho / 100);
  c.beginPath(); c.roundRect(-48, -18, 96, 36, 6); c.fillStyle = 'rgba(255,240,244,0.88)'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#1a1030'; c.stroke();
  c.lineWidth = 2.6; c.strokeStyle = '#ff4b5c'; c.strokeRect(-43, -13, 86, 26);
  const txt = tr('DESPEDIDO'); c.font = `700 16px ${PP_FUENTE}`; const w = c.measureText(txt).width;
  if (w > 78) c.scale(78 / w, 78 / w);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4b5c'; c.fillText(txt, 0, 1);
  c.restore();
}
// el centro del hueco k del equipo (para pintarlo y para que el slime salga volando desde ahí)
// con huecos comprados (5 o 6) se juntan y encogen un poco para caber
const ppEscalaEquipo = () => PP_DISPOSICION.de(PP_V, 3).equipo.escala(ppHuecosNivel());
function ppHuecoEquipo(k, n) { return PP_DISPOSICION.de(PP_V, n).equipo.hueco(k, ppHuecosNivel(), ppEquipoY(n)); }
// la altura del rótulo «Tu equipo»: bajo el tablero o, si el nivel tiene ayudas, bajo ellas (tarea #269, css/ayudas.css)
function ppEquipoY(n) { return PP_DISPOSICION.de(PP_V, n).equipo.y(ppGeomBase(n), ppFilaBajoTablero(PP_P && PP_P.T)); }

;
// Fans of Pop · LA BARRA DE CORAZONES, MONEDAS Y PERLAS, las reglas (dominio puro, tarea #373; Pepins eligió el boceto A el 25-11-2026,
// reportes 53, 55 y 60): qué grupos salen en cada pantalla, cómo se escriben las cifras, dónde va cada pieza dentro de la pastilla y
// cuándo baja el botón de pausa. Sin dibujo ni reloj: el lienzo y el HTML están en js/comun/pantallas/barra-recursos.js.
'use strict';
const PP_BARRA_REGLAS = Object.freeze((() => {
  // los grupos de cada pantalla, en orden; el «+» de la tienda solo en el camino (en Memoria no se gastan corazones)
  const GRUPOS = Object.freeze({
    camino: Object.freeze(['corazones', 'monedas', 'perlas', 'mas']),
    nivel: Object.freeze(['corazones', 'monedas', 'perlas']),
    memoria: Object.freeze(['monedas', 'perlas']),
    victoria: Object.freeze(['corazones', 'monedas', 'perlas']),
  });
  const grupos = pantalla => GRUPOS[pantalla] || Object.freeze([]);
  // las medidas de la pastilla en el lienzo (540 de ancho), a escala 1; si no cabe en `maximo`, se encoge entera
  const MEDIDAS = Object.freeze({ alto: 64, corazon: 36, icono: 36, hueco: 6, sep: 2, margenSep: 12, mas: 36, margenMas: 10, bordeIzq: 16, bordeDer: 12, maximo: 500 });

  // una cifra con los puntos de los miles (1.234); de 100.000 en adelante, corta: 123K y 1,2M. Lo que no es un número válido, 0
  function cifra(n) {
    const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    if (v >= 1e6) return String(Math.floor(v / 1e5) / 10).replace('.', ',') + 'M';
    if (v >= 1e5) return Math.floor(v / 1e3) + 'K';
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // el ancho de una pieza: los corazones (`anchos.vidas`, 5 si no dice), un icono con su cifra (`anchos` trae lo que mide cada cifra) o el «+»
  function anchoPieza(tipo, anchos, M) {
    if (tipo === 'corazones') return (Number.isInteger(anchos.vidas) && anchos.vidas > 0 ? anchos.vidas : 5) * M.corazon;
    if (tipo === 'mas') return M.mas;
    return M.icono + M.hueco + Math.max(0, Number(anchos[tipo]) || 0);
  }
  // dónde va cada pieza, desde el borde izquierdo de la pastilla: un separador entre grupos y el «+» al final, sin separador.
  // Devuelve { ancho, alto, esc, piezas: [{ tipo, x, w }] }; esc (≤ 1) encoge la pastilla entera si pasa de `maximo`
  function medidas(lista, anchos = {}, maximo = MEDIDAS.maximo) {
    const M = MEDIDAS, piezas = [];
    let x = M.bordeIzq;
    lista.forEach((tipo, k) => {
      if (k > 0 && tipo !== 'mas') { piezas.push(Object.freeze({ tipo: 'sep', x: x + M.margenSep, w: M.sep })); x += M.sep + 2 * M.margenSep; }
      if (tipo === 'mas') x += M.margenMas;
      const w = anchoPieza(tipo, anchos, M);
      piezas.push(Object.freeze({ tipo, x, w }));
      x += w;
    });
    const ancho = x + M.bordeDer, esc = ancho > maximo ? maximo / ancho : 1;
    return Object.freeze({ ancho, alto: M.alto, esc, piezas: Object.freeze(piezas) });
  }

  // la etiqueta que cuelga bajo los corazones: 'infinitas' (el tiempo que les queda, tarea 410), 'corazon' (el reloj del
  // siguiente, si falta alguno) o null (ninguna)
  const etiqueta = (vidas, max, infinitas) => (infinitas === true ? 'infinitas' : vidas < max ? 'corazon' : null);
  // la pausa baja a la segunda fila en un nivel normal (la barra ocupa la de arriba entera); en los duelos sigue arriba
  const pausaBaja = (pantalla, duelo) => pantalla === 'sala' && !duelo;
  // el nombre del mundo y la estrella del camino, centrados juntos en `centro`: { xNombre, xChip } (el nombre, centrado en xNombre)
  function nombreConEstrella(anchoNombre, anchoChip, centro, hueco = 12) {
    const total = anchoNombre + hueco + anchoChip, x0 = centro - total / 2;
    return Object.freeze({ xNombre: x0 + anchoNombre / 2, xChip: x0 + anchoNombre + hueco });
  }
  // el tamaño de letra del nombre del mundo: el normal, o menor si con la estrella no cabe en el hueco entre los botones de los lados (360 de ancho)
  function tamNombre(tam, anchoNombre, anchoChip, hueco = 12, disponible = 360) {
    const sitio = disponible - hueco - anchoChip;
    return anchoNombre <= sitio ? tam : Math.max(14, Math.floor(tam * sitio / anchoNombre));
  }
  return { GRUPOS, MEDIDAS, grupos, cifra, medidas, etiqueta, pausaBaja, nombreConEstrella, tamNombre };
})());

;
// Fans of Pop · LA BARRA DE CORAZONES, MONEDAS Y PERLAS (tarea #373, boceto A de Pepins, 25-11-2026): una sola pastilla blanca centrada,
// con los corazones, las monedas y las perlas a la misma altura y separadores punteados; el reloj del siguiente corazón cuelga como una
// etiqueta bajo los corazones y, en el camino, el «+» de la tienda va dentro, al final. La misma pieza en el camino, el nivel y
// Memoria (en el lienzo) y en la victoria (en HTML, js/comun/victoria/victoria-panel.js). Qué sale y dónde lo dicen las reglas (js/comun/pantallas/barra-recursos-reglas.js).
'use strict';
const PP_BARRA_TINTA = Object.freeze({ fondo: '#fff', borde: '#ffb3d6', sombra: '#f4a5cb', cifra: '#7a4a8a', puntos: '#f3bfd9', reloj: '#ff6eb5', relojBorde: '#c43a84' });
const PP_BARRA_LETRA = 26;   // la letra de las cifras en el lienzo (la misma en monedas y perlas)
const ppBarraFuente = () => `700 ${PP_BARRA_LETRA}px ${PP_FUENTE}`;

// la pausa baja bajo la barra en un nivel normal; en un nivel con duelo, no (PP_BARRA_REGLAS.pausaBaja)
const ppBarraPausaBaja = pantalla => PP_BARRA_REGLAS.pausaBaja(pantalla, !!(PP_P && PP_P.T && PP_P.T.nim));

/* ---------- en el lienzo ---------- */
// las piezas, cada una en su sitio (coordenadas de la pastilla, a escala 1); `mid` es la mitad del alto
function ppBarraCorazones(c, p, mid, opc) {
  const vidas = ppVidas(), llenos = ppInfinitas() ? PP_CFG.vida : vidas, dano = opc.dano || 0, paso = PP_BARRA_REGLAS.MEDIDAS.corazon;
  const rotos = ppCorazonesRotos(vidas, dano);
  for (let i = 0; i < PP_CFG.vida; i++) {
    const x = p.x + paso / 2 + i * paso;
    if (dano > 0 && PP_CORAZON_ROTO.rompe(rotos, i)) ppCorazonRoto(c, x, mid, 38, 1 - dano);   // los que se acaban de perder se rompen (tarea 882)
    else ppCorazon(c, x, mid, 38, i < llenos);   // el dibujo trae aire: a 38 se ve del alto de la moneda, sin montarse
  }
}
function ppBarraCifra(c, p, mid, pinta, txt) {
  pinta(c, p.x + PP_BARRA_REGLAS.MEDIDAS.icono / 2, mid, 34);   // la moneda y la perla llenan su dibujo: a 34 miden lo que un corazón
  c.font = ppBarraFuente(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = PP_BARRA_TINTA.cifra;
  c.fillText(txt, p.x + PP_BARRA_REGLAS.MEDIDAS.icono + PP_BARRA_REGLAS.MEDIDAS.hueco, mid + 2);
}
function ppBarraSeparador(c, p, mid) {
  c.fillStyle = PP_BARRA_TINTA.puntos;
  for (let y = -14; y <= 10; y += 8) { c.beginPath(); c.roundRect(p.x, mid + y, p.w, 4, 1); c.fill(); }
}
// el «+» verde de la tienda, como el de siempre
function ppBarraMas(c, p, mid) {
  const x = p.x + p.w / 2;
  c.beginPath(); c.arc(x, mid, 16, 0, Math.PI * 2); c.fillStyle = '#4fc964'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#26924a'; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(x - 8, mid - 2.5, 16, 5); c.fillRect(x - 2.5, mid - 8, 5, 16);
}
function ppBarraPieza(c, p, mid, txt, opc) {
  if (p.tipo === 'corazones') ppBarraCorazones(c, p, mid, opc);
  else if (p.tipo === 'monedas') ppBarraCifra(c, p, mid, ppMoneda, txt.monedas);
  else if (p.tipo === 'perlas') ppBarraCifra(c, p, mid, ppPerla, txt.perlas);
  else if (p.tipo === 'sep') ppBarraSeparador(c, p, mid);
  else if (p.tipo === 'mas') ppBarraMas(c, p, mid);
}
// la etiqueta rosa que cuelga bajo los corazones (x: su borde izquierdo; y: su centro): el reloj del siguiente corazón o, con
// corazones infinitos, su dibujo y el tiempo que les queda, latiendo un poco (tarea 410). Devuelve su ancho y su alto
function ppBarraReloj(c, x, y, esc, tipo) {
  const inf = tipo === 'infinitas', txt = inf ? ppInfinitasReloj() : tr('+1 en {t}', { t: ppReloj(ppFaltaVida()) });
  const tam = Math.round(17 * esc), ico = inf ? 24 * esc : 0;
  c.font = `700 ${tam}px ${PP_FUENTE}`;
  const w = c.measureText(txt).width + 18 * esc + ico, h = 26 * esc, late = inf && !REDUCED ? 1 + Math.sin(Date.now() / 250) * 0.04 : 1;
  c.save(); c.translate(x + w / 2, y); c.scale(late, late); c.translate(-x - w / 2, -y);
  c.beginPath(); c.roundRect(x, y - h / 2 + 3 * esc, w, h, h / 2); c.fillStyle = PP_BARRA_TINTA.relojBorde; c.fill();
  c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fillStyle = PP_BARRA_TINTA.reloj; c.fill(); c.lineWidth = 3 * esc; c.strokeStyle = '#fff'; c.stroke();
  if (inf) ppDibujaEn(c, 'i-infinito', x + 5 * esc + ico / 2, y, ico + 4 * esc, true);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + (w + ico) / 2, y + 1);
  c.restore();
  return { w, h };
}
// La barra de `pantalla` ('camino', 'nivel', 'memoria') centrada en (cx, cy). opc: { dano, maximo }.
// Devuelve dónde quedó cada cosa, en coordenadas del lienzo: { corazones: [{x, y, r}], monedas: {x, y}, perlas: {x, y}, mas: {x, y, r}, reloj: {x, y, w, h, tipo}, abajo }
function ppBarraRecursos(c, pantalla, cx, cy, opc = {}) {
  const grupos = PP_BARRA_REGLAS.grupos(pantalla);
  if (opc.y2 === undefined) return ppBarraPastilla(c, grupos, cx, cy, opc);
  // en dos filas (el panel del nivel apaisado): los corazones arriba y lo demás en `y2`; se pinta antes lo de abajo para que el reloj quede encima
  const abajo = ppBarraPastilla(c, grupos.filter(g => g !== 'corazones'), cx, opc.y2, opc);
  const arriba = ppBarraPastilla(c, grupos.filter(g => g === 'corazones'), cx, cy, opc);
  return { ...abajo, ...arriba, abajo: Math.max(abajo.abajo, arriba.abajo) };
}
// una pastilla con esos grupos, centrada en (cx, cy)
function ppBarraPastilla(c, grupos, cx, cy, opc) {
  const R = PP_BARRA_REGLAS, txt = { monedas: R.cifra(SAVE.monedas), perlas: R.cifra(SAVE.perlas || 0) };
  c.font = ppBarraFuente();
  const L = R.medidas(grupos, { monedas: c.measureText(txt.monedas).width, perlas: c.measureText(txt.perlas).width, vidas: PP_CFG.vida }, opc.maximo);
  const x0 = cx - L.ancho * L.esc / 2, y0 = cy - L.alto * L.esc / 2, mid = L.alto / 2;
  c.save(); c.translate(x0, y0); c.scale(L.esc, L.esc);
  c.fillStyle = PP_BARRA_TINTA.sombra; c.beginPath(); c.roundRect(0, 6, L.ancho, L.alto, mid); c.fill();
  c.fillStyle = PP_BARRA_TINTA.fondo; c.beginPath(); c.roundRect(0, 0, L.ancho, L.alto, mid); c.fill();
  c.lineWidth = 5; c.strokeStyle = PP_BARRA_TINTA.borde; c.stroke();
  for (const p of L.piezas) ppBarraPieza(c, p, mid, txt, opc);
  c.restore();
  const S = ppBarraSitios(L, x0, y0);
  if (S.reloj) Object.assign(S.reloj, ppBarraReloj(c, S.reloj.x, S.reloj.y, L.esc, S.reloj.tipo));
  ppBarraBote(c, L, S, x0, y0);
  return S;
}
// el bote de corazones de amigos (tarea 756, js/comun/amigos/bote-reglas.js): una etiqueta dorada colgada bajo los corazones, a la derecha
// del reloj, solo si hay algo dentro y con su interruptor (ppAmigosBote)
function ppBarraBote(c, L, S, x0, y0) {
  const cor = L.piezas.find(p => p.tipo === 'corazones'), n = ppBote(), e = L.esc;
  if (!cor || n <= 0 || !ppAmigosBote()) return;
  const x = S.reloj ? S.reloj.x + S.reloj.w + 6 * e : x0 + (cor.x - 4) * e, y = y0 + (L.alto + 4) * e;
  const txt = tr('Bote {n}', { n }), tam = Math.round(17 * e), ico = 22 * e, h = 26 * e;
  c.save();
  c.font = `700 ${tam}px ${PP_FUENTE}`;
  const w = c.measureText(txt).width + 18 * e + ico;
  c.beginPath(); c.roundRect(x, y - h / 2 + 3 * e, w, h, h / 2); c.fillStyle = '#c48a00'; c.fill();
  c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fillStyle = '#ffc21a'; c.fill(); c.lineWidth = 3 * e; c.strokeStyle = '#fff'; c.stroke();
  const im = PP_IMG['ab-corazon'];   // el corazón del bote de Yoshi (preparar_amigos.py); si no ha llegado, el de siempre
  if (im) c.drawImage(im, x + 6 * e, y - ico * im.height / im.width / 2, ico, ico * im.height / im.width); else ppCorazon(c, x + 6 * e + ico / 2, y, ico, true);
  c.fillStyle = '#5a2a00'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + (w + ico) / 2, y + 1);
  c.restore();
  S.bote = { x, y, w, h };
  if (!S.reloj) S.abajo += 18 * e;
}
// dónde quedó cada pieza (para los toques y para lo que vuela hasta la barra) y, si falta algún corazón, dónde cuelga el reloj
function ppBarraSitios(L, x0, y0) {
  const e = L.esc, cy = y0 + L.alto * e / 2, en = x => x0 + x * e, S = { corazones: [], abajo: y0 + (L.alto + 6) * e };
  for (const p of L.piezas) {
    if (p.tipo === 'corazones') for (let i = 0; i < PP_CFG.vida; i++) S.corazones.push({ x: en(p.x + (i + 0.5) * PP_BARRA_REGLAS.MEDIDAS.corazon), y: cy, r: PP_BARRA_REGLAS.MEDIDAS.corazon / 2 * e + 1 });
    else if (p.tipo === 'mas') S.mas = { x: en(p.x + p.w / 2), y: cy, r: (PP_BARRA_REGLAS.MEDIDAS.mas / 2 + 10) * e };   // el botón y un margen para el pulgar, a la escala de la barra
    else if (p.tipo !== 'sep') S[p.tipo] = { x: en(p.x + PP_BARRA_REGLAS.MEDIDAS.icono / 2), y: cy };
  }
  const cor = L.piezas.find(p => p.tipo === 'corazones');
  const tipo = cor ? PP_BARRA_REGLAS.etiqueta(ppVidas(), PP_CFG.vida, ppInfinitas()) : null;
  if (tipo) { S.reloj = { x: en(cor.x - 4), y: y0 + (L.alto + 4) * e, tipo }; S.abajo += 18 * e; }
  return S;
}

// el nombre del mundo en la cabecera del camino con su chip de estrellas al lado, centrados juntos; devuelve dónde quedó la estrella
function ppBarraNombreMundo(c, texto, y, borde, estrellas) {
  const cuenta = PP_BARRA_REGLAS.cifra(estrellas);
  c.font = `700 20px ${PP_FUENTE}`;
  const anchoChip = 46 + c.measureText(cuenta).width;
  c.font = `700 ${Math.round(28 * PP_LETRA)}px ${PP_FUENTE}`;
  const tam = PP_BARRA_REGLAS.tamNombre(28, c.measureText(texto).width, anchoChip);   // un nombre largo encoge para no pisar los botones de los lados
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const anchoNombre = c.measureText(texto).width, sitio = PP_BARRA_REGLAS.nombreConEstrella(anchoNombre, anchoChip, ppCamino().cx);
  ppTexto(c, texto, sitio.xNombre, y, tam, '#fff', 'center', borde);
  c.beginPath(); c.roundRect(sitio.xChip, y - 14, anchoChip, 28, 14); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f6d36a'; c.stroke();
  ppEstrella(c, sitio.xChip + 17, y, 26, true);
  c.font = `700 20px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = PP_BARRA_TINTA.cifra; c.fillText(cuenta, sitio.xChip + 34, y + 1);
  return { x: sitio.xChip + 17, y };
}

/* ---------- en HTML (la victoria y el pase) ---------- */
// las mismas piezas; conserva las clases que buscan las monedas que vuelan y las cifras que cuentan (js/comun/victoria/victoria-panel.js, js/comun/pase/pase.js)
function ppBarraRecursosHtml(monedas) {
  const R = PP_BARRA_REGLAS, llenos = ppInfinitas() ? PP_CFG.vida : Math.min(PP_CFG.vida, ppVidas());
  const pieza = {
    corazones: () => `<div class="pp-vic-vidas">${Array.from({ length: PP_CFG.vida }, (_, k) => `<span class="pp-vic-vida${k < llenos ? '' : ' pp-vacia'}">${ppIcono('i-vida', 46, '#ff6e8a')}</span>`).join('')}</div>`,
    monedas: () => `<div class="pp-vic-caja pp-vic-caja-mon">${ppIcono('i-moneda', 34)}<b class="pp-vic-mon">${R.cifra(monedas)}</b></div>`,
    perlas: () => `<div class="pp-vic-caja pp-vic-caja-per">${ppIcono('i-perla', 34, '#ffd1ec')}<b class="pp-vic-per">${R.cifra(SAVE.perlas || 0)}</b></div>`,
  };
  return `<div class="pp-vic-arriba">${R.grupos('victoria').map(g => pieza[g]()).join('<i class="pp-vic-sep"></i>')}</div>`;
}

;
// Fans of Pop · CORTINILLA (dominio): cuándo sale la cortinilla de entrada a un nivel con duelo y cómo avanza en el tiempo. Todo son
// funciones puras (sin reloj, azar, SAVE ni dibujo): el dibujo está en pintar-cortinilla.js. ADR 098 (tarea #18, Arkioner, 11-11-2026; ampliada a los difíciles el mismo día).
// ADR 100 (tarea #42, 12-11-2026): ya no acaba sola ni con un toque: se queda puesta hasta que se pulsa el botón ¡A JUGAR!, y entonces sale.
// Tarea #181 (Pepins, 19-11-2026): un toque en cualquier sitio la completa al momento (todo puesto y el botón a la vista) y avanza por
// reloj, no por imágenes: en un móvil lento no pasa de unos 2,6 s.
'use strict';
const PP_CORTINILLA = Object.freeze((() => {
  const ENTRA = [0, 0.32], FIGURAS = [0.22, 0.64], ETIQUETA = [0.45, 0.7], BOTON = [2.3, 2.6];   // el botón sale cuando acaban las viñetas
  const SALIDA = 0.32;   // segundos que tarda en irse una vez pulsado el botón
  const SALTO_MAX = 0.25;   // lo más que avanza de una vez: si la pestaña estuvo oculta, no se salta la entrada de golpe
  const PASOS = [1.09, 1.5, 1.98], PASO_DUR = 0.26, VS = { desde: 0.7, pico: 0.93, asienta: 1.09, escala: 1.35 };
  const tramo = (t, [a, b]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const lerp = (a, b, k) => a + (b - a) * k;
  // La cortinilla es de los niveles con duelo (los jefes y, en difícil, los niveles difíciles): en Pesadilla siguen la regla del «Lights Out», sin duelo, y no sale
  const salePara = d => !!(d && d.nim && !d.practica);   // la práctica de una ayuda de duelo entra directa (tarea 1005)
  const tipoDe = d => (d.jefe ? 'jefe' : 'duelo');   // el rótulo: «¡NIVEL JEFE!» o «¡DUELO!»
  const rivalDe = d => d.nim.rival;   // 'ceo' o 'ceoespacial'
  // el panel del jefe en el VS con perfiles (tarea #41, ADR 130): no compra nada, lleva siempre lo mismo. Frase y título son suyos
  // (no están en el catálogo del jugador); el resto son ids del catálogo. Un rival desconocido lleva lo del CEO.
  const JEFES = Object.freeze({
    ceo: Object.freeze({ marco: 'estrellas', fondo: 'feria', frase: 'Aquí mando yo.', titulo: 'CEO de MicroBlizz' }),
    ceoespacial: Object.freeze({ marco: 'estrellas', fondo: 'espacio', frase: 'En el espacio nadie oye tu pop.', titulo: 'CEO en órbita' }),
  });
  // el compañero escondido al que se reta por su burbuja arcoíris (tarea #329): no es un jefe, lleva lo suyo
  const ESCONDIDO = Object.freeze({ marco: 'sencillo', fondo: 'jardin', frase: '¡A que no me pillas!', titulo: 'Compañero escondido' });
  // `propio`: un jefe disfrazado de la región 2 (PP_JEFES) trae su frase y su título; su marco y su fondo, los del CEO
  function perfilJefe(rival, escondido = false, propio = null) {
    const j = escondido ? ESCONDIDO : JEFES[rival] || (propio ? { ...JEFES.ceo, frase: propio.frase, titulo: propio.titulo } : JEFES.ceo);
    return Object.freeze({ perfil: Object.freeze({ personaje: rival, marco: j.marco, fondo: j.fondo, frase: 'jefe', titulo: 'jefe', pegatinas: Object.freeze([]), efecto: 'normal', entrada: 'normal' }),
      frase: j.frase, titulo: j.titulo });
  }
  const golpeVs = t => (t < VS.desde ? 0 : t < VS.pico ? lerp(0, VS.escala, (t - VS.desde) / (VS.pico - VS.desde)) : t < VS.asienta ? lerp(VS.escala, 1, (t - VS.pico) / (VS.asienta - VS.pico)) : 1);
  // todo lo que se ve en el segundo t: de 0 (fuera) a 1 (puesto); `vs` es la escala del VS (pasa de 1 al golpearlo).
  // `salida` son los segundos desde que se pulsó el botón (null mientras espera): la cortinilla se queda puesta hasta entonces
  function fotograma(t, salida = null) {
    const fuera = salida === null ? 1 : 1 - tramo(salida, [0, SALIDA]);
    return {
      boton: tramo(t, BOTON) * fuera,
      panel: tramo(t, ENTRA) * fuera, figuras: tramo(t, FIGURAS) * fuera, etiqueta: tramo(t, ETIQUETA) * fuera,
      vs: golpeVs(t) * fuera, pasos: PASOS.map(a => tramo(t, [a, a + PASO_DUR]) * fuera), golpe: t >= VS.pico,
    };
  }
  const puedePulsar = t => t >= BOTON[0];
  const terminada = salida => salida !== null && salida >= SALIDA;
  // el tiempo que avanza con una imagen que tardó `real` segundos (por reloj, con tope) y el instante tras un toque: todo puesto
  const paso = real => Math.min(SALTO_MAX, Math.max(0, real || 0));
  const completa = t => Math.max(t, BOTON[1]);
  return { puedePulsar, salePara, tipoDe, rivalDe, perfilJefe, fotograma, terminada, paso, completa };
})());

;
// Fans of Pop · LOS ADORNOS DEL DUELO (dominio; tarea #41, ADR 130, nodo n8): las reglas de lo que se luce en partida con el perfil de
// jugador: lanzar pegatinas (y cuáles se aceptan del rival), qué efecto de pop sale en cada pop y cómo entra cada panel en el VS.
// Funciones puras: sin reloj (el momento llega como `ahora`, en segundos), azar, SAVE, red ni dibujo. El dibujo y los botones, en
// js/modos/duelo/duelo-adornos.js. Los errores son resultados con nombre: no_la_tienes, espera, no_vale.
'use strict';
const PP_ADORNOS = Object.freeze((() => {
  const PAUSA = 2;   // segundos entre pegatina y pegatina (para que nadie llene la pantalla del otro)
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const tiene = (perfil, id) => !!(perfil && Array.isArray(perfil.pegatinas) && typeof id === 'string' && perfil.pegatinas.includes(id));
  const libre = (ultimo, ahora) => ultimo === null || ultimo === undefined || ahora - ultimo >= PAUSA;
  // lanzar una de tus pegatinas: solo las que llevas puestas y no más de una cada PAUSA segundos
  function lanzar(perfil, id, ultimo, ahora) {
    if (!tiene(perfil, id)) return error('no_la_tienes');
    if (!libre(ultimo, ahora)) return error('espera');
    return ok({ id, mensaje: Object.freeze({ t: 'pegatina', id }) });
  }
  // la pegatina que manda el rival: solo una de las que lleva en su perfil (el comprobado por el servidor) y con la misma pausa
  function recibir(perfilRival, m, ultimo, ahora) {
    if (!m || m.t !== 'pegatina' || !tiene(perfilRival, m.id)) return error('no_vale');
    if (!libre(ultimo, ahora)) return error('espera');
    return ok({ id: m.id });
  }
  // el efecto de pop de quien revienta: el tuyo, el de tu rival (persona) o el normal (el CEO no compra)
  function efectoDe(quien, mio, rival) {
    const p = quien === 'yo' ? mio : quien === 'rival' ? rival : null;
    return (p && typeof p.efecto === 'string' && p.efecto) || 'normal';
  }
  // cómo está un panel del VS mientras entra (`a` de 0 a 1): desplazamiento hacia fuera de su lado (dx, en px, ya con su signo
  // aplicado por quien pinta), altura (dy), giro (vueltas en radianes) y escala. La normal se desliza desde su lado.
  const ENTRADAS = Object.freeze({
    normal: a => ({ dx: (1 - a) * 320, dy: 0, giro: 0, escala: 1 }),
    salto: a => ({ dx: (1 - a) * 320, dy: -Math.sin(a * Math.PI) * 140, giro: 0, escala: 1 }),
    giro: a => ({ dx: (1 - a) * 200, dy: 0, giro: (1 - a) * Math.PI * 2, escala: 0.3 + 0.7 * a }),
    nube: a => ({ dx: 0, dy: (1 - a) * 520, giro: 0, escala: 1 }),
  });
  function entrada(tipo, a) {
    const k = Math.min(1, Math.max(0, a));
    return Object.freeze((ENTRADAS[tipo] || ENTRADAS.normal)(k));
  }
  // dónde cae una pegatina (reporte 88, tarea 632: antes caían siempre en el mismo sitio): al azar en el lado del rival. La tuya
  // (lado -1) cae arriba, donde está tu rival; la suya (lado 1) cae abajo, en tu lado. `u` y `v` son dos números de 0 a 1 que pone
  // quien llama (el azar no entra aquí); `alto` es el alto del lienzo (540 de ancho). Deja sitio para la pegatina grande (180 px).
  const CAIDA = Object.freeze({ x0: 110, x1: 430, arriba: [0.2, 0.38], abajo: [0.56, 0.74] });
  const entre = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, Number(k) || 0));
  function destino(lado, u, v, alto) {
    const [y0, y1] = lado < 0 ? CAIDA.arriba : CAIDA.abajo;
    return Object.freeze({ x: Math.round(entre(CAIDA.x0, CAIDA.x1, u)), y: Math.round(alto * entre(y0, y1, v)) });
  }
  return { PAUSA, lanzar, recibir, efectoDe, entrada, destino };
})());

;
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

;
// Fans of Pop · LA TRANSICIÓN A COMBATE, reglas puras (tarea 1010): al pulsar un compañero escondido los pops tapan la pantalla con una
// forma (espiral, círculo, cuadrado o cortinilla, por turnos) y al destaparla sale su duelo. Aquí: qué forma toca, cuándo sale cada pop y
// en qué momento va cada fase. Sin reloj, azar ni DOM; lo dibuja transicion.js.
'use strict';
const PP_TRANS_R = (() => {
  const FORMAS = Object.freeze(['espiral', 'circulo', 'cuadrado', 'cortinilla']);
  // milisegundos: dos destellos, tapar, un respiro con todo tapado y destapar. `ENTRA`: lo que tarda cada pop en crecer o encoger
  const T = Object.freeze({ destello: 360, tapa: 760, respiro: 180, destapa: 460, entra: 150 });
  const CUBIERTA = T.destello + T.tapa + T.respiro / 2;   // aquí ya no se ve nada de debajo: se abre la ventana
  const TOTAL = T.destello + T.tapa + T.respiro + T.destapa;

  // la forma número `n` (se turnan, así se ven las cuatro)
  const forma = n => FORMAS[((Math.floor(n) % FORMAS.length) + FORMAS.length) % FORMAS.length] || FORMAS[0];

  const acota = v => Math.min(1, Math.max(0, v));
  // Cuándo tapa la forma `f` la celda (x, y) de la pantalla (de 0 a 1 cada una): 0 la primera, 1 la última. `fila`: su fila en la rejilla;
  // `asp`: alto entre ancho de la pantalla (para que el círculo sea redondo)
  const ORDEN = {
    espiral(x, y, fila, asp) {   // un remolino de dos brazos que engordan hasta taparlo todo
      const dx = x - 0.5, dy = (y - 0.5) * asp, r = Math.hypot(dx, dy) / Math.hypot(0.5, 0.5 * asp);
      return acota((((Math.atan2(dy, dx) / Math.PI + r * 1.6) % 1) + 1) % 1);
    },
    circulo: (x, y, fila, asp) => acota(Math.hypot(x - 0.5, (y - 0.5) * asp) / Math.hypot(0.5, 0.5 * asp)),   // un redondel que crece desde el centro
    cuadrado: (x, y) => acota(Math.floor((1 - Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)) * 2) * 6) / 5),   // marcos, uno dentro de otro
    cortinilla: (x, y, fila) => acota(Math.floor(fila / 3) % 2 ? 1 - x : x),   // tiras que entran una por cada lado
  };
  const orden = (f, x, y, fila = 0, asp = 1) => ORDEN[f](x, y, fila, asp);
  const SIGUE = Object.freeze(['circulo', 'cortinilla']);   // destapan en el mismo orden en que taparon: el hueco sigue su camino

  // El tamaño (0 a 1) del pop de orden `o` en el instante `t`. Destapa al revés de como tapó, menos las de `SIGUE`
  function escala(f, o, t) {
    const sale = T.destello + o * (T.tapa - T.entra);
    if (t < sale) return 0;
    const quita = T.destello + T.tapa + T.respiro + (SIGUE.includes(f) ? o : 1 - o) * (T.destapa - T.entra);
    if (t < quita) return acota((t - sale) / T.entra);
    return acota(1 - (t - quita) / T.entra);
  }
  // lo blanco de los dos destellos del principio (0 a 1)
  const destello = t => (t >= 0 && t < T.destello ? Math.abs(Math.sin((t / T.destello) * Math.PI * 2)) : 0);

  // La rejilla al tresbolillo que cubre `ancho` x `alto` con huecos imposibles (discos de radio `radio`): { paso, radio, celdas: [{ x, y, fila }] }
  function rejilla(ancho, alto) {
    const paso = Math.max(36, Math.min(ancho, alto) / 6), alta = paso * 0.86, celdas = [];
    for (let fila = 0; (fila - 1) * alta < alto; fila++) {
      for (let x = fila % 2 ? paso / 2 : 0; x < ancho + paso / 2; x += paso) celdas.push({ x, y: fila * alta, fila });
    }
    return { paso, radio: paso * 0.66, celdas };
  }

  return Object.freeze({ FORMAS, T, CUBIERTA, TOTAL, forma, orden, escala, destello, rejilla });
})();
if (typeof module !== 'undefined') module.exports = PP_TRANS_R;

;
// Fans of Pop · LA TRANSICIÓN A COMBATE, dibujo (tarea 1010): un lienzo encima de toda la pantalla donde los pops de la biblioteca (con su
// carita) tapan y destapan según transicion-reglas.js. Mientras dura no llegan los toques a lo de debajo. Solo en pruebas (ppEsPruebas).
'use strict';
const PP_TRANS = (() => {
  const R = PP_TRANS_R, FONDOS = ['#ffb3d9', '#ffd6a5', '#fff3a0', '#a8f0c6', '#9fdcff'];
  let pops = null, activa = false;

  // los pops que salen: uno de cada tanto de los que tienen dibujo, para que haya colores; se piden antes (ppEscEntra) para que ya estén
  function prepara() {
    if (pops) return;
    const conArte = PP_POPS.filter(p => p.arte !== false && p.mundo >= 0), salto = Math.max(1, Math.floor(conArte.length / 7));
    pops = conArte.filter((_, k) => k % salto === 0).slice(0, 7).map((p, k) => PP_POPS_VISTA.muestra(p.id, 96, false, k));
  }

  function lienzo() {
    const cv = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1);
    cv.id = 'pp-transicion';
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:1000;touch-action:none';
    cv.width = Math.round(window.innerWidth * k); cv.height = Math.round(window.innerHeight * k);
    document.body.appendChild(cv);
    return cv;
  }

  function pinta(c, f, G, t, ancho, alto) {
    c.clearRect(0, 0, ancho, alto);
    c.globalAlpha = R.destello(t) * 0.75; c.fillStyle = '#fff'; c.fillRect(0, 0, ancho, alto); c.globalAlpha = 1;
    for (const q of G.celdas) {
      const e = R.escala(f, R.orden(f, q.x / ancho, q.y / alto, q.fila, alto / ancho), t);
      if (!e) continue;
      const n = (q.fila * 3 + Math.round(q.x / G.paso)) % pops.length, lado = G.paso * 1.45 * e;
      c.fillStyle = FONDOS[n % FONDOS.length];
      c.beginPath(); c.arc(q.x, q.y, G.radio * e, 0, Math.PI * 2); c.fill();   // el disco de debajo: sin huecos entre pops
      c.drawImage(pops[n], q.x - lado / 2, q.y - lado / 2, lado, lado);
    }
  }

  // pasa la forma `n` y llama a `cubierta` una vez, con la pantalla tapada (o al momento si ya hay otra en marcha)
  function lanza(n, cubierta) {
    if (activa) return;
    activa = true;
    prepara();
    const f = R.forma(n), cv = lienzo(), c = cv.getContext('2d'), k = cv.width / window.innerWidth;
    const ancho = window.innerWidth, alto = window.innerHeight, G = R.rejilla(ancho, alto);
    c.scale(k, k);
    let inicio = null, hecho = false, sonado = 0;
    const abre = () => { if (!hecho) { hecho = true; cubierta(); } };
    const fin = () => { if (!activa) return; abre(); activa = false; cv.remove(); clearTimeout(red); };
    const red = setTimeout(fin, R.TOTAL + 1500);   // con la app en segundo plano no hay fotogramas: se acaba igual
    play('ppSalto');
    const paso = ahora => {
      if (!activa) return;
      if (inicio === null) inicio = ahora;
      const t = ahora - inicio;
      if (t >= R.TOTAL) { fin(); return; }
      if (t > R.T.destello && !hecho && t > R.T.destello + sonado * 90) play('ppPop', sonado++);
      if (t >= R.CUBIERTA && !hecho) { abre(); ppVibra(25); }
      pinta(c, f, G, t, ancho, alto);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  return Object.freeze({ prepara, lanza, activa: () => activa });
})();

;
// Fans of Pop · «ASÍ SE GANA» DE LOS DUELOS NUEVOS (dibujo; tarea 486, Pepins 02-12-2026: «el más visual, con los dibujos de los pops»):
// en la cortinilla de un duelo con regla (js/comun/dibujo/pintar-cortinilla.js) la tarjeta lleva tres mini tableros que enseñan la jugada de esa regla
// (filas, tramo o cruz), el turno del rival y la última burbuja, y debajo la barra de estrellas. Solo dibuja; la regla viene de PP_CORT.regla.
'use strict';
// los tres pasos de cada regla: el texto de la jugada y el dibujo (celdas del 3x3 que se marcan, cuáles se hunden y cómo se mueve el dedo)
const PP_DC_VS = Object.freeze({
  filas: { texto: 'Haz pop en las que quieras de una fila', marca: [3, 4], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [3, 4, 5] },
  tramo: { texto: 'Desliza por burbujas seguidas', marca: [3, 4, 5], linea: [3, 5], resto: 'Suelta y juega el rival', hundidas: [3, 4, 5] },
  cruz: { texto: 'Haz pop en las que quieras de una fila o columna', marca: [1, 7], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [1, 4, 7] },
});
const PP_DC_COLS = Object.freeze(['#ff8a2a', '#4aa8f0', '#ff6eb5']);
const PP_DC_TABLERO = 100;   // lado del mini tablero, en píxeles lógicos
// un mini tablero 3x3 con su marco de color; `celdas` dice cómo se pinta cada una: 'arriba', 'marca', 'hundida' o 'ultima'
function ppDcMini(c, x, y, borde, celdas, t, linea) {
  const L = PP_DC_TABLERO, s = L / 3;
  c.save(); c.translate(x - L / 2, y);
  c.fillStyle = '#fff'; c.strokeStyle = borde; c.lineWidth = 4; c.beginPath(); c.roundRect(0, 0, L, L, 14); c.fill(); c.stroke();
  celdas.forEach((k, i) => {
    const cx = (i % 3 + 0.5) * s, cy = (Math.floor(i / 3) + 0.5) * s, pulso = 1 + Math.sin(t * 6) * 0.06;
    c.beginPath(); c.arc(cx, cy, s * 0.36 * (k === 'marca' || k === 'ultima' ? pulso : 1), 0, Math.PI * 2);
    c.fillStyle = k === 'hundida' ? '#dcd3da' : k === 'marca' ? '#ffd64a' : k === 'ultima' ? '#ff6eb5' : borde; c.fill();
    if (k === 'marca' || k === 'ultima') { c.lineWidth = 3; c.strokeStyle = k === 'marca' ? '#ff8a2a' : '#c43a84'; c.stroke(); }
  });
  if (linea) ppDcDedo(c, linea, s, t);
  c.restore();
}
// el dedo que desliza de la primera a la última celda de la línea, una y otra vez
function ppDcDedo(c, [a, b], s, t) {
  const k = (t * 0.8) % 1, x0 = (a % 3 + 0.5) * s, x1 = (b % 3 + 0.5) * s, y = (Math.floor(a / 3) + 0.5) * s, x = x0 + (x1 - x0) * k;
  c.strokeStyle = 'rgba(42,26,58,0.6)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x, y); c.stroke();
  c.fillStyle = 'rgba(42,26,58,0.75)'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
}
// las celdas de cada mini tablero de la regla
function ppDcCeldas(v, paso) {
  const base = Array(9).fill('arriba');
  if (paso === 0) v.marca.forEach(i => { base[i] = 'marca'; });
  else if (paso === 1) v.hundidas.forEach(i => { base[i] = 'hundida'; });
  else { base.fill('hundida'); base[4] = 'ultima'; }
  return base;
}
// un paso: su mini tablero, su número y su frase
function ppDcPaso(c, v, paso, cx, y, a, t) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 30);
  ppDcMini(c, cx, y, PP_DC_COLS[paso], ppDcCeldas(v, paso), t, paso === 0 ? v.linea : null);
  c.fillStyle = PP_DC_COLS[paso]; c.beginPath(); c.arc(cx, y + PP_DC_TABLERO + 18, 15, 0, Math.PI * 2); c.fill();
  ppTexto(c, String(paso + 1), cx, y + PP_DC_TABLERO + 19, 24, '#fff', 'center', PP_DC_COLS[paso]);
  c.font = `600 ${Math.round(21 * PP_LETRA)}px ${PP_FUENTE}`;
  const texto = [v.texto, v.resto, 'Quien haga pop en la última, pierde'][paso], lineas = ppEnvuelve(c, tr(texto), 138);
  lineas.forEach((l, i) => ppTexto(c, l, cx, y + PP_DC_TABLERO + 46 + i * 21, 21, '#2a1a3a', 'center', '#fff8fc'));
  c.restore();
}
// la franja de abajo: las tres estrellas, la barra y lo que significa
function ppDcFranja(c, y, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  c.fillStyle = '#ffe3a8'; c.beginPath(); c.roundRect(50, y, 440, 46, 16); c.fill();
  for (let k = 0; k < 3; k++) ppEstrella(c, 78 + k * 30, y + 17, 26, true);
  ppDcPintaCapsula(c, 62, y + 31, 88, 12, 70);   // la misma cápsula de la barra (js/comun/nim/duelo-cruz-pinta.js)
  c.font = `600 ${Math.round(18 * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, tr('La barra baja solo en tu turno. ¡Piensa rápido!'), 320);
  lineas.forEach((l, i) => ppTexto(c, l, 168, y + 23 + (i - (lineas.length - 1) / 2) * 19, 18, '#7a4a1a', 'left', '#fff8fc'));
  c.restore();
}
// la tarjeta entera, con los pasos entrando uno a uno (f: el fotograma de js/comun/dibujo/cortinilla.js)
function ppDcPintaTarjeta(c, y, f, t) {
  const v = PP_DC_VS[PP_CORT.regla] || PP_DC_VS.filas;
  [118, PP_CORT_CENTRO, 422].forEach((cx, i) => ppDcPaso(c, v, i, cx, y + 66, f.pasos[i] * f.figuras, t));
  ppDcFranja(c, y + 284, f.pasos[2] * f.figuras);
}

;
// Fans of Pop · el DIBUJO DE REPUESTO de las piezas de aspa de la región 2 (tarea #152, nodo B2), por código, (todas solo sirven de repuesto: la grande, la larga y la normal las dibujó Yoshi, tarea 575; la camaleona y el hielo, tarea 799) hasta que Yoshi dibuje las
// suyas (i-aspa-grande, i-aspa-larga, i-camaleon: B7). Cada una se reconoce de un vistazo: el aspa de hielo lleva escarcha, la grande
// lleva dos puntos por brazo, la larga cruza toda la burbuja con flechas y la camaleón enseña su cara de ahora: una equis verde (aspa) o
// una cruz naranja (cruz) con su ojito. Lo llama ppEspecial (js/comun/dibujo/bandeja.js) con el tipo de burbuja `e` (PP_ESP, de 6 a 11).
'use strict';
// un trazo con borde oscuro y relleno claro desde el centro hasta cada punta `puntas` (pares [dx, dy] en unidades de r)
function ppTrazoAspa(c, x, y, r, puntas, color, ancho) {
  c.lineCap = 'round';
  for (const [w, col] of [[r * (ancho + 0.14), '#4a2b2f'], [r * ancho, color]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (const [dx, dy] of puntas) { c.moveTo(x, y); c.lineTo(x + dx * r, y + dy * r); }
    c.stroke();
  }
}
const ppPuntaDe = (k, s) => [[-k, -k], [k, -k], [-k, k], [k, k]].map(([a, b]) => [a * s, b * s]);
function ppPunto(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
// el aspa grande: la equis más larga, con un punto a 1 casilla y otro a 2 de cada esquina
function ppDibujaAspaGrande(c, x, y, r) {
  if (PP_IMG['i-aspa-grande']) { ppDibujaEn(c, 'i-aspa-grande', x, y, r * 2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.58, 1), '#ffffff', 0.18);
  for (const [dx, dy] of ppPuntaDe(1, 1)) { ppPunto(c, x + dx * r * 0.28, y + dy * r * 0.28, r * 0.1, '#f7c531'); ppPunto(c, x + dx * r * 0.58, y + dy * r * 0.58, r * 0.12, '#ff6f91'); }
}
// el aspa larga: dos diagonales de borde a borde con una punta de flecha en cada extremo
function ppDibujaAspaLarga(c, x, y, r) {
  if (PP_IMG['i-aspa-larga']) { ppDibujaEn(c, 'i-aspa-larga', x, y, r * 2.2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.66, 1), '#ffffff', 0.16);
  for (const [dx, dy] of ppPuntaDe(1, 1)) {
    const px = x + dx * r * 0.66, py = y + dy * r * 0.66;
    ppPunto(c, px, py, r * 0.15, '#45a9f0');
    ppPunto(c, x + dx * r * 0.36, y + dy * r * 0.36, r * 0.07, '#3fc79a');
  }
}
// la escarcha del aspa de hielo (la del hielo de la Heladería, más suave) y encima su equis
function ppDibujaAspaHielo(c, x, y, r) {
  if (PP_IMG['i-aspa-hielo']) { ppDibujaEn(c, 'i-aspa-hielo', x, y, r * 2.1, true); return; }   // el dibujo de Yoshi (tarea 799); si no ha llegado, el de código
  c.globalAlpha = 0.5; c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(x, y, r * 0.98, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#8fd8ff'; c.stroke();
  ppDibujaAspa(c, x, y, r);
}
// la camaleona: su cara de ahora (equis verde si es aspa, cruz naranja si es cruz) y un ojito que mira al lado del que va a cambiar
function ppDibujaCamaleon(c, x, y, r, esCruz) {
  if (PP_IMG['i-camaleon']) {   // el dibujo de Yoshi (tarea 799): la camaleona con su equis; la cara de cruz es el mismo dibujo girado 45 grados
    c.save(); c.translate(x, y); if (esCruz) c.rotate(Math.PI / 4); ppDibujaEn(c, 'i-camaleon', 0, 0, r * 2.2, true); c.restore(); return;
  }
  const puntas = esCruz ? [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]] : ppPuntaDe(0.42, 1);
  ppTrazoAspa(c, x, y, r, puntas, esCruz ? '#ff9f43' : '#3fc79a', 0.22);
  ppPunto(c, x, y, r * 0.2, '#ffffff'); ppPunto(c, x + (esCruz ? -1 : 1) * r * 0.05, y, r * 0.09, '#1a1030');
}
// el que llama es ppEspecial: `e` el tipo de la burbuja (PP_ESP); `miel`: la camaleona tiene miel (T.miel)
function ppDibujaAspas(c, x, y, r, e, miel) {
  if (e === PP_ESP.aspaHielo) ppDibujaAspaHielo(c, x, y, r);
  else if (e === PP_ESP.aspaGrande) ppDibujaAspaGrande(c, x, y, r);
  else if (e === PP_ESP.aspaLarga) ppDibujaAspaLarga(c, x, y, r);
  else if (e === PP_ESP.camaleon || e === PP_ESP.camaleonCruz) ppDibujaCamaleon(c, x, y, r, e === PP_ESP.camaleonCruz);
  else ppDibujaAspa(c, x, y, r);
  if (miel) { ppPunto(c, x, y + r * 0.5, r * 0.3, '#e8a317'); ppPunto(c, x - r * 0.08, y + r * 0.42, r * 0.09, '#fff1b0'); }   // la gotita de miel de la Copita de Ambrosía
}

;
// Fans of Pop · el DIBUJO del truco TÚNEL y de la MONEDA PÍXEL de la región 3 (tarea 614), por código y a cuadritos, hasta que llegue el arte
// en píxeles (tarea 615). Tres cosas: la MARQUITA en cada extremo de una fila o columna con túnel, la MONEDA encima de su burbuja y los AVISOS
// de cada toque: el «+1» de la moneda y, con zoom, la
// FLECHITA en el borde de la ventana cuando revienta una burbuja que no se ve. Las reglas del túnel, en js/comun/mundos/regiones/tunel.js.
// Lo llaman ppPintaTablero (js/comun/dibujo/pintar.js), ppEspecial (bandeja.js) y ppFxToque (efectos.js).
'use strict';
const PP_TUNEL_DIBUJO = (() => {
  const est = { avisos: [] };   // avisos: { x, y, dx, dy, t0 } la flechita del borde
  const OSCURO = '#17456b', VIDA = 0.9;
  const cuadro = (c, x, y, s, col) => { c.fillStyle = col; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.ceil(s), Math.ceil(s)); };
  // una flechita a cuadritos que mira hacia (dx, dy): tres escalones
  function flecha(c, x, y, dx, dy, s, col) {
    for (let k = 0; k < 3; k++) for (let j = -k; j <= k; j++) cuadro(c, x - dx * (k - 1) * s + dy * j * s, y - dy * (k - 1) * s + dx * j * s, s, col);
  }
  // la marquita (Pepins eligió la tubería el 07-12-2026): la boca de una tubería verde a cuadritos, pegada al borde. `luz` (0 a 1): brilla
  // porque algo acaba de pasar por el túnel (tarea 724)
  function tubo(c, x, y, dx, r, luz = 0) {
    const a = r * 1.3, g = r * 0.42, w = dx ? g : a, h = dx ? a : g;
    c.fillStyle = OSCURO; c.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4);
    c.fillStyle = luz > 0 ? '#9dffb8' : '#3fd66b'; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = '#b8ffcf'; c.fillRect(x - w / 2, y - h / 2, dx ? w * 0.3 : w, dx ? h : h * 0.3);
    if (luz > 0) { c.save(); c.globalAlpha = luz * 0.7; c.fillStyle = '#ffffff'; c.fillRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); c.restore(); }
  }
  // las bocas de la tubería de la fila (o columna) `k`: { i, porFila, lado, x, y, dx, r } por cada extremo que se ve
  function bocasLinea(T, g, r, k, porFila, fuera) {
    const ex = ppExtremos(T.n, T.mask, k, porFila);
    if (!ex || !(T.mask[ex[0]] & (porFila ? PP_TUNEL.fila : PP_TUNEL.columna))) return;
    const d = g.celda * 0.68 - r * 0.15, b = ppGeomBase(T.n), m = g.celda * 0.8;
    ex.forEach((i, lado) => {
      const [cx, cy] = ppCentro(g, i), s = lado ? 1 : -1, x = cx + (porFila ? s * d : 0), y = cy + (porFila ? 0 : s * d);
      if (x < b.x - m || y < b.y - m || x > b.x + b.lado + m || y > b.y + b.lado + m) return;   // con zoom, la marquita de lo que no se ve no se pinta
      fuera.push({ i, porFila, lado, x, y, dx: porFila ? s : 0, r: Math.max(r, 12) });
    });
  }
  // todas las bocas a la vista del tablero T (también para tocarlas, js/comun/dibujo/tablero-vida.js)
  function bocas(T) {
    if (!T || !T.mask || T.nim || !T.mask.some(v => v > 1)) return [];
    const g = ppGeom(T.n), r = g.celda * 0.4, v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    return v;
  }
  // las marquitas: una fuera de cada extremo de cada fila (bit PP_TUNEL.fila) o columna (PP_TUNEL.columna) con túnel; las que acaban de
  // usarse brillan y tiemblan (PP_TABLERO_VIDA)
  function marcas(c, T, g, r, t) {
    if (!T.mask || T.nim || !T.mask.some(v => v > 1)) return;
    c.save(); c.imageSmoothingEnabled = false;
    const v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    for (const o of v) {
      const e = PP_TABLERO_VIDA.boca(o.i, o.porFila, t), mueve = e.tiembla ? Math.round(Math.sin(t * 60) * 3) : 0;
      tubo(c, o.x + (o.porFila ? 0 : mueve), o.y + (o.porFila ? mueve : 0), o.dx, o.r, e.luz);
    }
    c.restore();
  }
  // la moneda píxel: un disco dorado a cuadritos con su brillo, que late
  const MONEDA = ['.####.', '######', '##oo##', '##oo##', '######', '.####.'];
  function moneda(c, x, y, r, t) {
    const s = r * 0.22 * (1 + Math.sin(t * 4) * 0.05), x0 = x - s * 2.5, y0 = y - s * 2.5;
    c.save(); c.imageSmoothingEnabled = false;
    cuadro(c, x, y, s * 6.9, '#7a4a12');
    MONEDA.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch !== '.') cuadro(c, x0 + i * s, y0 + j * s, s * 1.04, ch === 'o' ? '#fff3a8' : '#ffc928'); }));
    c.restore();
  }
  // tras un toque: el «+1» de cada moneda y, con zoom, una flechita en el borde por cada pop que queda fuera de la ventana
  function toque(T, i, r) {
    const g = ppGeom(T.n);
    PP_TABLERO_VIDA.tunel(T, i, r);   // la tubería por la que ha pasado el pop brilla (tarea 724)
    for (const j of r.pops) if (T.esp && T.esp[j] === PP_ESP.moneda) { const [x, y] = ppCentro(g, j); ppFlota(tr('+1 toque'), x, y - 20, '#e09a00'); }
    if (!PP_ZOOM.activo(T.n)) return;
    const b = ppGeomBase(T.n), vistos = new Set();
    for (const j of r.pops) {
      const [x, y] = ppCentro(g, j), dx = x < b.x ? -1 : x > b.x + b.lado ? 1 : 0, dy = y < b.y ? -1 : y > b.y + b.lado ? 1 : 0;
      if ((!dx && !dy) || vistos.has(dx + ',' + dy)) continue;
      vistos.add(dx + ',' + dy);
      est.avisos.push({ x: Math.min(b.x + b.lado - 14, Math.max(b.x + 14, x)), y: Math.min(b.y + b.lado - 14, Math.max(b.y + 14, y)), dx, dy, t0: null });
    }
  }
  // las flechitas del borde (fuera del recorte del zoom): salen, laten y se van
  function avisos(c, t) {
    for (const a of est.avisos) if (a.t0 === null) a.t0 = t;
    est.avisos = est.avisos.filter(a => t - a.t0 < VIDA);
    c.save(); c.imageSmoothingEnabled = false;
    for (const a of est.avisos) {
      const k = (t - a.t0) / VIDA, sale = Math.sin(k * Math.PI * 3) * 4;
      c.globalAlpha = k < 0.75 ? 1 : (1 - k) * 4;
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 7.5, OSCURO);
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 6, '#ffd400');
    }
    c.restore();
  }
  return Object.freeze({ marcas, bocas, moneda, toque, avisos });
})();

;
// Fans of Pop · el DIBUJO de la región 4 «Espacio Profundo» (tarea 745): los AGUJEROS NEGROS GEMELOS (dibujos de Yoshi i-agujero-rosa e i-agujero-menta,
// elegidos por Pepins el 09-12-2026) en sus casillas sin burbuja, girando despacio; y los AVISOS de cada toque: el aro del PLANETA que se abre a dos
// casillas y el destello de los dos agujeros cuando la cruz pasa por ellos. También el planeta fantasma, el de un planeta ya hundido (tarea 804). Las reglas, en js/comun/mundos/regiones/espacio.js.
// Lo llaman ppPintaTablero (pintar.js: agujeros, dentro del zoom; ondas, encima), ppFxToque (efectos.js: toque) y el salto de un compañero (partida.js: salto).
'use strict';
const PP_ESPACIO_DIBUJO = (() => {
  const est = { ondas: [] };   // { tipo: 'aro' | 'agujero' | 'onda' | 'portal', i, t0, rosa? } — ver toque y salto
  const VIDA = 0.55, VIDA_SALTO = 0.85;
  const vida = o => (o.tipo === 'onda' || o.tipo === 'portal' ? VIDA_SALTO : VIDA);
  // el PLANETA FANTASMA (tarea 804, Pepins 10-12-2026): el hueco de un planeta hundido guarda su poder (ppEfecto mira `esp`, no si sigue arriba),
  // así que se pinta transparente y latiendo despacio, para que se vea que tocarlo vuelve a hacer pop en su anillo
  function fantasma(c, x, y, r, i, t) {
    c.save(); c.globalAlpha = 0.38 + Math.sin(t * 2 + i) * 0.08;
    ppIconoEsp(c, 'i-planeta', x, y, r * 2.1, '#ffb36b');
    c.restore();
  }
  // los agujeros del tablero: el dibujo girando y latiendo un poco; si aún no ha llegado, un círculo oscuro con borde de su color. Y los planetas fantasma
  function agujeros(c, T, g, r, t) {
    if (!T.esp) return;
    for (let i = 0; i < T.esp.length; i++) {
      if (T.esp[i] === PP_ESP.planeta && !T.up[i] && (!T.mask || T.mask[i])) { const [x, y] = ppCentro(g, i); fantasma(c, x, y, r, i, t); continue; }
      if (!ppEsAgujero(T.esp[i])) continue;
      const [x, y] = ppCentro(g, i), rosa = T.esp[i] === PP_ESP.agujeroRosa, k = rosa ? 'i-agujero-rosa' : 'i-agujero-menta';
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.8 + i) * 0.12); c.scale(1 + Math.sin(t * 2.2 + i) * 0.03, 1 + Math.sin(t * 2.2 + i) * 0.03);
      if (PP_IMG[k]) ppDibujaEn(c, k, 0, 0, r * 2.7, true);
      else { c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.fillStyle = '#1d1840'; c.fill(); c.lineWidth = r * 0.25; c.strokeStyle = rosa ? '#ff9ccf' : '#7fe8d4'; c.stroke(); }
      c.restore();
    }
  }
  // tras el toque en i: el aro si era un planeta y el destello de los dos agujeros si la cruz ha pasado por ellos
  function toque(T, i, r) {
    if (!T.esp) return;
    const e = T.esp[i];
    if (e === PP_ESP.planeta) est.ondas.push({ tipo: 'aro', i, t0: null });
    if (e === 2 || e === PP_ESP.planeta || (e >= 4 && e <= PP_ESP.camaleonCruz)) return;   // solo la cruz de siempre pasa por los agujeros (ppEfecto, niveles.js)
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).some(j => r.pops.includes(j) || (r.subes || []).includes(j) || (r.grietas || []).includes(j))) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'agujero', i: h, t0: null });
  }
  // un COMPAÑERO cae en i (Pepins, 10-12-2026, tarea 747: «no se ve» lo que hacen): en un planeta, una onda rosa que se abre hasta su anillo;
  // pegado a un agujero, un portal de colores en ese agujero y en su gemelo, por donde sale la cruz
  function salto(T, i) {
    if (!T.esp || !T.mask) return;
    if (T.esp[i] === PP_ESP.planeta) { est.ondas.push({ tipo: 'onda', i, t0: null }); return; }
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).length) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'portal', i: h, t0: null, rosa: T.esp[h] === PP_ESP.agujeroRosa });
  }
  function pintaSalto(c, o, x, y, k, celda) {
    c.globalAlpha = Math.min(1, (1 - k) * 1.6);
    if (o.tipo === 'onda') {
      const r = celda * (0.6 + 2.2 * k);
      c.fillStyle = 'rgba(255, 110, 199, 0.28)'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = celda * 0.32; c.strokeStyle = '#ff6ec7'; c.stroke();
      c.lineWidth = celda * 0.12; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke();
      return;
    }
    const rosa = o.rosa, r = celda * (0.7 + 1.1 * k);
    for (let a = 0; a < 3; a++) {
      c.lineWidth = celda * 0.18; c.strokeStyle = a === 1 ? '#ffffff' : rosa ? '#ff6ec7' : '#4fdcc0';
      c.beginPath(); c.arc(x, y, r * (1 - a * 0.25), k * 9 + a * 2, k * 9 + a * 2 + Math.PI * 1.4); c.stroke();
    }
  }
  // el aro del planeta: un cuadrado redondeado a dos casillas que se abre y se apaga; el destello: un círculo blanco que crece
  function ondas(c, T, t) {
    for (const o of est.ondas) if (o.t0 === null) o.t0 = t;
    est.ondas = est.ondas.filter(o => t - o.t0 < vida(o));
    if (!est.ondas.length || !T || !T.n) return;
    const g = ppGeom(T.n);
    c.save();
    for (const o of est.ondas) {
      const k = (t - o.t0) / vida(o), [x, y] = ppCentro(g, o.i);
      if (o.tipo === 'onda' || o.tipo === 'portal') { pintaSalto(c, o, x, y, k, g.celda); continue; }
      c.globalAlpha = 1 - k;
      if (o.tipo === 'aro') {
        const d = g.celda * (1.6 + 0.9 * k);
        c.lineWidth = g.celda * 0.28; c.strokeStyle = '#ffb36b'; c.beginPath(); c.roundRect(x - d, y - d, 2 * d, 2 * d, g.celda * 0.7); c.stroke();
      } else {
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, g.celda * (0.5 + 0.7 * k), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  // en los mundos del Espacio (31 a 40) los pops son oscuros y el reventado casi no se distinguía: se pinta como un hueco
  const hunde = mundo => mundo >= 30 && mundo < 40;
  function hueco(c, r) {
    c.beginPath(); c.arc(0, 0, r * 0.92, 0, Math.PI * 2); c.fillStyle = 'rgba(8,10,35,0.55)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(160,190,255,0.55)'; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.22, 0, Math.PI * 2); c.fillStyle = 'rgba(160,190,255,0.5)'; c.fill();
  }
  // y la que falta por pulsar se aclara con el color de su fila, para que destaque sobre los huecos (tarea 1085)
  function realza(c, y, r, color) {
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.6; c.fillStyle = color;
    c.beginPath(); c.arc(0, y, r * 1.08, 0, Math.PI * 2); c.fill(); c.restore();
  }
  return Object.freeze({ agujeros, toque, salto, ondas, hunde, hueco, realza });
})();

;
// Fans of Pop · el DIBUJO de la burbuja gigante de la región 5 (tarea 948): la Reina de Yoshi (bg-<color>-arriba / -abajo, la eligió Pepins el
// 24-12-2026) ocupando sus 2x2 casillas, con un aro de estallido al reventar (nada enseña cuántos toques le faltan). La regla, en js/comun/mundos/regiones/gigante.js.
// Lo llaman ppPintaTablero (pintar.js: pinta) y ppFxToque (efectos.js: estalla).
'use strict';
const PP_GIGANTE_DIBUJO = (() => {
  const colorDe = (a, n) => PP_COLORES[Math.floor(a / n) % PP_COLORES.length];
  // el centro del cuadrado de 2x2 cuya casilla de arriba a la izquierda es `a`
  const centro = (g, a) => [g.x + (a % g.n + 1) * g.celda, g.y + (Math.floor(a / g.n) + 1) * g.celda];
  // si el dibujo aún no ha llegado: una burbuja grande de su color
  function repuesto(c, a, n, r) {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = ppColorBurbuja(a, n); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a1030'; c.stroke();
  }
  function una(c, T, g, a, t) {
    const up = T.up[a], [sx, sy, h] = ppAnim(a, up), arriba = h > 0.05, r = g.celda * 0.95, [x, y] = centro(g, a);
    const im = PP_IMG['bg-' + colorDe(a, g.n) + (arriba ? '-arriba' : '-abajo')];
    const total = Math.max(2, (T.d && T.d.need && T.d.need[a]) || 0), f = up ? Math.max(0, Math.min(1, (total - up) / (total - 1))) : 0;
    const late = arriba ? 1 + Math.sin(t * (2 + 10 * f) + a) * (0.012 + 0.012 * f) : 1, talla = (arriba ? 0.85 + 0.15 * h : 1) * late;
    c.save(); c.translate(x, y); c.scale(sx * talla, (arriba ? sy : 1) * talla);
    if (!im) repuesto(c, a, g.n, arriba ? r : r * 0.8);
    else {
      const w = r * 2, alto = w * im.height / im.width;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(im, -r, arriba ? r - alto : -alto / 2, w, alto);   // levantada, la coronita sobresale por arriba
    }
    if (arriba) enfado(c, r, f);
    if (ppGiganteCeldas(g.n, T.esp, a).includes(T.pista)) { const p = 0.5 + 0.5 * Math.sin(t * 7); c.beginPath(); c.arc(0, 0, r * (1 + 0.05 * p), 0, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = `rgba(255,214,74,${0.5 + 0.5 * p})`; c.stroke(); }
    c.restore();
  }
  // la cara se va enfadando según los golpes que lleva (0 a 1): coloretes cada vez más rojos, cejas cada vez más fruncidas y al final la marca
  // de enfado. Va por código encima del dibujo (su cara está en -0.29..0.29 de ancho; los ojos, en y = -0.1)
  function enfado(c, r, f) {
    if (f <= 0) return;
    c.save(); c.lineCap = 'round';
    c.fillStyle = `rgba(255,55,90,${0.3 + 0.55 * f})`;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.4, r * 0.1, r * (0.13 + 0.09 * f), r * (0.09 + 0.06 * f), 0, 0, Math.PI * 2); c.fill(); }
    const ojoY = -r * 0.12, x = r * 0.3;
    c.strokeStyle = '#3a1020'; c.lineWidth = r * 0.075; c.globalAlpha = Math.min(1, f * 2);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * (x + r * 0.13), ojoY - r * (0.25 + 0.03 * f)); c.lineTo(s * (x - r * 0.13), ojoY - r * (0.25 - 0.13 * f)); c.stroke(); }
    if (f > 0.66) {
      c.strokeStyle = '#e8203c'; c.lineWidth = r * 0.07;
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(r * (0.58 + dx * 0.15), r * (-0.5 + dy * 0.04)); c.quadraticCurveTo(r * (0.58 + dx * 0.04), r * (-0.5 + dy * 0.04), r * (0.58 + dx * 0.04), r * (-0.5 + dy * 0.15)); c.stroke(); }
    }
    c.restore();
  }
  // los compañeros atrapados en sus casillas salen encima, cada uno en la suya
  function atrapados(c, T, g, a, t) {
    for (const j of ppGiganteCeldas(g.n, T.esp, a)) {
      if (!T.slimes[j]) continue;
      const [x, y] = ppCentro(g, j);
      ppSlimeRepuestoOImagen(c, T.slimes[j], x, y, g.celda * 0.26, t, T.up[j] ? 1 : 0.6, T.up[j] ? 1 : 0.55);
    }
  }
  function pinta(c, T, g, t) {
    if (!ppHayGigante(T.esp)) return;
    for (const a of ppGigantesEn(g.n, T.esp, [...T.up.keys()])) { una(c, T, g, a, t); atrapados(c, T, g, a, t); }
  }
  // al reventar: un aro grande y una lluvia de gotas desde su centro
  function estalla(T, pops) {
    if (!ppHayGigante(T.esp)) return;
    const g = ppGeom(T.n);
    for (const a of ppGigantesEn(T.n, T.esp, pops)) {
      const [x, y] = centro(g, a), col = ppColorBurbuja(a, T.n);
      PP_FX.ondas.push({ x, y, t: 0, r: g.celda * 3 });
      for (let k = 0; k < 28; k++) { const ang = rand(0, Math.PI * 2), v = rand(180, 420); PP_FX.parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 160, r: rand(5, 11), t: 0, vida: rand(0.5, 0.9), col: k % 4 ? col : '#ffffff' }); }
      PP_FX.temblor = Math.max(PP_FX.temblor, 0.9);
    }
  }
  return Object.freeze({ pinta, estalla });
})();

;
// Fans of Pop · el DIBUJO de las mecánicas de los mundos 53 y 54 (tarea 744): la grúa imán (el contador, las dos burbujas que se van a cambiar, el
// destello del cambio y la manita que enseña a arrastrar) y la muralla con sus antorchas. La antorcha es la cosita f-altar-antorcha de Yoshi (pálida
// hasta que se revienta su burbuja; después, encendida); si no ha llegado, se pinta aquí. Las reglas, en mundos/mecanicas/mecanicas.js. Lo llaman mecanicas-dibujo.js y partida/grua.js.
'use strict';
const PP_MEC_R6_DIBUJO = (() => {
  const CAMBIO = 0.35, IMAN = '#e8364f', TINTA = '#4a2a6a';
  let anim = null;   // el último cambio: { e, a, b, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

  // un imán de herradura de tamaño r, con las puntas hacia abajo
  function iman(c, x, y, r) {
    c.save(); c.translate(x, y); c.lineCap = 'butt';
    const herradura = () => { c.beginPath(); c.moveTo(-r * 0.55, r * 0.55); c.lineTo(-r * 0.55, -r * 0.1); c.arc(0, -r * 0.1, r * 0.55, Math.PI, 0); c.lineTo(r * 0.55, r * 0.55); };
    herradura(); c.lineWidth = r * 0.62; c.strokeStyle = TINTA; c.stroke();
    herradura(); c.lineWidth = r * 0.44; c.strokeStyle = IMAN; c.stroke();
    c.fillStyle = '#fff'; for (const s of [-1, 1]) c.fillRect(s * r * 0.55 - r * 0.22, r * 0.27, r * 0.44, r * 0.26);
    c.restore();
  }
  // el botón con el imán y los cambios que quedan; cogido (e.armada), en amarillo
  function boton(c, { x, y, r }, e) {
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(74,42,106,0.4)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = !e.usos ? '#cfc6da' : e.armada ? '#ffd64a' : '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = e.armada ? TINTA : '#fff'; c.stroke();
    iman(c, x, y - r * 0.02, r * 0.75);
    const bx = x + r * 0.75, by = y + r * 0.65;
    circulo(c, bx, by, r * 0.48); c.fillStyle = e.usos ? '#ff8a2a' : '#8a7a9a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.68)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(String(e.usos), bx, by + 2);
    c.restore();
  }
  // un marco alrededor de la casilla i
  function marco(c, g, i, color) {
    const [x, y] = ppCentro(g, i), m = g.celda * 0.5;
    c.beginPath(); c.roundRect(x - m, y - m, m * 2, m * 2, m * 0.5); c.lineWidth = g.celda * 0.2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = g.celda * 0.1; c.strokeStyle = color; c.stroke();
  }
  const cambio = (T, a, b) => { anim = { e: T.mec, a, b, t0: null }; };
  function destelloCambio(c, T, g, t) {
    if (!anim || anim.e !== T.mec) return;
    if (anim.t0 === null) anim.t0 = t;
    const f = (t - anim.t0) / CAMBIO; if (f >= 1) { anim = null; return; }
    c.save(); c.globalAlpha = 1 - f;
    marco(c, g, anim.a, '#ffd64a'); marco(c, g, anim.b, '#ffd64a');
    c.restore();
  }
  // dos vecinas vivas y distintas, lo más cerca del centro: las que enseña la manita
  function ejemplo(T) {
    const n = T.n, m = (n - 1) / 2, vivas = i => i >= 0 && i < n * n && T.mask[i] && T.up[i];
    const distinta = (a, b) => T.up[a] !== T.up[b] || (T.esp && T.esp[a] !== T.esp[b]);
    const pares = [...Array(n * n).keys()].filter(a => vivas(a) && a % n < n - 1 && vivas(a + 1) && distinta(a, a + 1));
    const lejos = a => (a % n + 0.5 - m) ** 2 + (Math.floor(a / n) - m) ** 2;
    return pares.length ? pares.reduce((a, b) => (lejos(b) < lejos(a) ? b : a)) : -1;
  }
  // primer nivel, hasta el primer toque o cambio: la manita arrastra una burbuja hasta su vecina
  function manita(c, T, g, t) {
    if (!T.mec.demo || T.toques) return;
    const a = ejemplo(T); if (a < 0) return;
    const [ax, ay] = ppCentro(g, a), [bx] = ppCentro(g, a + 1), f = Math.min(1, (t % 1.6) / 1.1);
    marco(c, g, a, IMAN); marco(c, g, a + 1, IMAN);
    ppMano(c, ax + (bx - ax) * f * f * (3 - 2 * f), ay, t);
  }
  function grua(c, T, g, t) {
    destelloCambio(c, T, g, t);
    const h = PP_GRUA.enCurso(T);
    if (!h) { manita(c, T, g, t); return; }
    marco(c, g, h.a, IMAN);
    if (h.b >= 0) marco(c, g, h.b, '#ffd64a');
    const [x, y] = ppCentro(g, h.b >= 0 ? h.b : h.a);
    iman(c, x, y - g.celda * 1.5, g.celda * 0.8);
  }
  // un sillar de la muralla en la casilla i (las hiladas van contrapeadas)
  function piedra(c, g, i, x, y) {
    const m = g.celda * 0.5, par = Math.floor(i / g.n) % 2;
    c.save();
    c.beginPath(); c.roundRect(x - m, y - m, m * 2, m * 2, m * 0.24); c.fillStyle = (i % 3 ? '#9aa3bd' : '#8b94b0'); c.fill(); c.lineWidth = g.celda * 0.07; c.strokeStyle = '#454a66'; c.stroke();
    c.beginPath(); c.moveTo(x - m, y); c.lineTo(x + m, y);
    c.moveTo(x + (par ? -m : m) * 0.35, y - m); c.lineTo(x + (par ? -m : m) * 0.35, y); c.moveTo(x + (par ? m : -m) * 0.35, y); c.lineTo(x + (par ? m : -m) * 0.35, y + m);
    c.stroke();
    c.beginPath(); c.moveTo(x - m * 0.7, y - m * 0.7); c.lineTo(x - m * 0.1, y - m * 0.7); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineCap = 'round'; c.stroke();
    c.restore();
  }
  function llama(c, x, y, r, t) {
    const a = r * (1 + 0.12 * Math.sin(t * 9 + x));
    for (const [k, color] of [[1, '#ff7a2a'], [0.6, '#ffd64a']]) {
      c.beginPath(); c.moveTo(x, y - a * 1.5 * k); c.quadraticCurveTo(x + a * k, y - a * 0.2 * k, x, y + a * 0.5 * k); c.quadraticCurveTo(x - a * k, y - a * 0.2 * k, x, y - a * 1.5 * k);
      c.fillStyle = color; c.fill();
    }
  }
  // la antorcha de Yoshi con alto `h`, centrada en (x, y); si el dibujo no ha llegado, la pintada por código (apagada o con llama)
  function palo(c, x, y, h, encendida, t) {
    const im = PP_IMG['f-altar-antorcha'];
    if (im) { const w = h * im.width / im.height; c.drawImage(im, x - w / 2, y - h / 2, w, h); return; }
    const s = h / 1.35;
    c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.12); c.lineTo(x + s * 0.3, y - s * 0.12); c.lineTo(x + s * 0.12, y + s * 0.62); c.lineTo(x - s * 0.12, y + s * 0.62); c.closePath();
    c.fillStyle = '#b8743a'; c.fill(); c.lineWidth = s * 0.1; c.strokeStyle = '#5a2a1a'; c.stroke();
    if (encendida) llama(c, x, y - s * 0.4, s * 0.42, t);
    else { circulo(c, x, y - s * 0.26, s * 0.23); c.fillStyle = '#4a3a4a'; c.fill(); c.stroke(); }
  }
  // apagada (la burbuja sigue arriba): un aro amarillo de borde rojo que la marca y, dentro, la antorcha pálida
  function apagada(c, x, y, s, t) {
    circulo(c, x, y, s * (0.72 + 0.07 * Math.sin(t * 5))); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = s * 0.2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = s * 0.11; c.strokeStyle = '#e8364f'; c.stroke();
    c.globalAlpha = 0.45; palo(c, x, y, s * 1.2, false, t);
  }
  // encendida (reventada): sin aro, más grande, a todo color, con un resplandor que late y chispas que suben
  function encendida(c, x, y, s, t) {
    const r = s * (1.35 + 0.12 * Math.sin(t * 6)), luz = c.createRadialGradient(x, y - s * 0.2, s * 0.2, x, y - s * 0.2, r);
    luz.addColorStop(0, 'rgba(255,255,210,1)'); luz.addColorStop(0.55, 'rgba(255,190,30,0.9)'); luz.addColorStop(1, 'rgba(255,120,20,0)');
    circulo(c, x, y - s * 0.2, r); c.fillStyle = luz; c.fill();
    palo(c, x, y - s * 0.2, s * (2 + 0.08 * Math.sin(t * 9 + x)), true, t);
    c.fillStyle = '#fff3a0';
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.9 + k / 3) % 1;
      c.globalAlpha = 1 - f; circulo(c, x + (k - 1) * s * 0.55, y - s * (0.35 + f * 0.9), s * 0.09); c.fill();
    }
  }
  // una antorcha en su casilla: apagada mientras la burbuja sigue arriba; al reventar, encendida
  function antorcha(c, T, g, i, t) {
    const [x, y] = ppCentro(g, i);
    c.save();
    (T.up[i] ? apagada : encendida)(c, x, y, g.celda, t);
    c.restore();
  }
  function antorchas(c, T, g, t) { for (const i of T.mec.antorchas) antorcha(c, T, g, i, t); }
  return Object.freeze({ boton, grua, cambio, piedra, antorchas });
})();

;
// Fans of Pop · el DIBUJO de las mecánicas de los mundos 55 y 56 (tarea 744): los charcos de aceite con su flecha, el kart que cruza al
// resbalar (f-circuito-kart, de Yoshi) y el marcador de «subes de nivel» (casilla-horda, de Yoshi) con lo que falta o el poder armado.
// Las reglas, en mundos/mecanicas/charco-horda.js. Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6B_DIBUJO = (() => {
  const CRUCE = 0.35, TINTA = '#4a1f10';
  let cruce = null;   // el último resbalón: { e, de, a, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const dibujo = (c, nombre, x, y, ancho) => {
    const im = PP_IMG[nombre]; if (!im) return;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
  };
  // el aceite bajo la burbuja (un charco irregular con su brillo) y la flecha gorda encima, hacia donde resbala
  function charco(c, T, g, i, a, t) {
    const [x, y] = ppCentro(g, i), [bx, by] = ppCentro(g, a), s = g.celda, giro = Math.atan2(by - y, bx - x);
    c.save();
    c.beginPath(); c.ellipse(x, y + s * 0.12, s * 0.56, s * 0.46, (i % 5) * 0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(96,46,14,0.5)'; c.fill();
    c.lineWidth = s * 0.08; c.strokeStyle = TINTA; c.stroke();
    circulo(c, x - s * 0.44, y + s * 0.34, s * 0.14); c.fillStyle = 'rgba(96,46,14,0.75)'; c.fill();
    c.translate(x, y); c.rotate(giro); c.translate(s * (0.1 + 0.06 * Math.sin(t * 5 + i)), 0);
    c.beginPath(); c.moveTo(s * 0.46, 0); c.lineTo(s * 0.04, -s * 0.34); c.lineTo(s * 0.04, -s * 0.13); c.lineTo(-s * 0.34, -s * 0.13);
    c.lineTo(-s * 0.34, s * 0.13); c.lineTo(s * 0.04, s * 0.13); c.lineTo(s * 0.04, s * 0.34); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = s * 0.16; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = '#ffd64a'; c.fill();
    c.restore();
  }
  const resbala = (e, { de, a }) => { cruce = { e, de, a, t0: null }; };
  function kart(c, T, g, t) {
    if (!cruce || cruce.e !== T.mec) return;
    if (cruce.t0 === null) cruce.t0 = t;
    const f = (t - cruce.t0) / CRUCE; if (f >= 1) { cruce = null; return; }
    const [ax, ay] = ppCentro(g, cruce.de), [bx, by] = ppCentro(g, cruce.a);
    dibujo(c, 'f-circuito-kart', ax + (bx - ax) * f, ay + (by - ay) * f, g.celda * 2);
  }
  function charcos(c, T, g, t) {
    for (const [i, a] of Object.entries(T.mec.charcos)) if (T.up[i]) charco(c, T, g, +i, a, t);
    kart(c, T, g, t);
  }
  // el botón redondo junto al tablero (el sitio del de la grúa): lo que falta para subir de nivel, o el poder armado
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || e.tipo !== 'horda' || T.nim || T.hecho || T.repite) return;
    const { x, y, r } = PP_GRUA.sitio(T), armado = e.poder && PP_HORDA.PODER[e.poder];
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(160,60,120,0.35)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = armado ? '#ffd64a' : '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (armado || e.pendientes ? 1 : e.xp / PP_MEC_CH.HORDA_CADA));
    c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#ff5fa8'; c.stroke();
    dibujo(c, armado ? armado.dibujo : 'casilla-horda', x, y - r * 0.08, r * 1.25);
    const bx = x + r * 0.72, by = y + r * 0.66;
    circulo(c, bx, by, r * 0.48); c.fillStyle = '#ff5fa8'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.58)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(String(armado ? '!' : e.pendientes ? '!' : PP_MEC_CH.HORDA_CADA - e.xp), bx, by + 2);
    c.restore();
  }
  return Object.freeze({ charcos, resbala, marcador });
})();

;
// Fans of Pop · el DIBUJO de las mecánicas de los mundos 57 y 58 (tarea 744), con los dibujos de Yoshi: en las ISLAS ESPEJO, las nubes del
// canal, el aro del reflejo y la avioneta que cruza al repetirse el toque; en la SERPIENTE, su recorrido, las flechas de hacia dónde va, el
// cuerpo y la cabeza. Y el marcador redondo de las dos. Las reglas, en mundos/mecanicas/espejo-serpiente.js. Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6C_DIBUJO = (() => {
  const VUELO = 0.4, PASO = 0.25, TINTA = '#2a5a2a', COLA = 4, DELANTE = 5;
  const CABEZA = { x: 0.04, y: 0, w: 0.72, h: 0.46 };   // el trozo de f-serpiente-cola que es la cabeza
  let vuelo = null;   // el último toque repetido: { e, de, a, t0 }
  let paso = null;   // el último paso de la serpiente: { e, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const dibujo = (c, nombre, x, y, ancho) => {
    const im = PP_IMG[nombre]; if (!im) return false;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
    return true;
  };
  function toque(e, r) {
    if (r.espejo) vuelo = { e, ...r.espejo, t0: null };
    const s = r.serpiente; if (!s) return;
    if (s.golpe) { ppFlota(tr('¡En la cabeza!'), null, 'medio', '#4a9a50'); play('ppPremio'); return; }
    paso = { e, t0: null };
    if (s.infla >= 0 && !e.energia) ppFlota(tr('¡La serpiente se ha cansado!'), null, 'medio', '#4a9a50');
  }
  // --- islas espejo ---
  // el canal de en medio: una raya de puntos con nubes, de arriba abajo del tablero
  function canal(c, g) {
    const x = g.x + g.n * g.celda / 2;
    c.save(); c.lineCap = 'round'; c.setLineDash([g.celda * 0.25, g.celda * 0.45]);
    c.beginPath(); c.moveTo(x, g.y + g.celda); c.lineTo(x, g.y + g.celda * (g.n - 1)); c.lineWidth = g.celda * 0.2; c.strokeStyle = '#fff'; c.stroke();
    c.restore();
    for (const k of [0.16, 0.5, 0.84]) dibujo(c, 'f-cielo-nube', x, g.y + g.n * g.celda * k, g.celda * 1.5);
  }
  function aro(c, g, i, t) {
    const [x, y] = ppCentro(g, PP_MEC_ES.reflejo(g.n, i)), r = g.celda * (0.5 + 0.06 * Math.sin(t * 6));
    c.save(); c.setLineDash([r * 0.5, r * 0.3]); c.lineDashOffset = -t * r;
    circulo(c, x, y, r); c.lineWidth = r * 0.34; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.18; c.strokeStyle = '#3a7ac0'; c.stroke();
    c.restore();
  }
  function avioneta(c, T, g, t) {
    if (!vuelo || vuelo.e !== T.mec) return;
    if (vuelo.t0 === null) vuelo.t0 = t;
    const f = (t - vuelo.t0) / VUELO; if (f >= 1) { vuelo = null; return; }
    const [ax, ay] = ppCentro(g, vuelo.de), [bx, by] = ppCentro(g, vuelo.a);
    dibujo(c, 'f-cielo-avion', ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * g.celda * 2, g.celda * 2);
  }
  function espejo(c, T, g, t) {
    canal(c, g);
    const i = PP_FX.pulsada >= 0 ? PP_FX.pulsada : T.pista;
    if (!T.mec.suelto && !T.hecho && i !== null && i >= 0) aro(c, g, i, t);
    avioneta(c, T, g, t);
  }
  // --- serpiente ---
  const en = (e, k) => e.ruta[((e.paso + k) % e.ruta.length + e.ruta.length) % e.ruta.length];
  // el recorrido entero, flojo, y las próximas casillas con su flecha: hacia dónde va
  function recorrido(c, T, g, t) {
    const e = T.mec, p = e.ruta.map(i => ppCentro(g, i));
    c.save(); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    c.setLineDash([g.celda * 0.1, g.celda * 0.4]); c.lineWidth = g.celda * 0.14; c.strokeStyle = 'rgba(40,110,50,0.55)'; c.stroke(); c.setLineDash([]);
    if (e.energia > 0) for (let k = DELANTE; k > 0; k--) {
      const [ax, ay] = ppCentro(g, en(e, k - 1)), [bx, by] = ppCentro(g, en(e, k)), s = g.celda * (0.4 - k * 0.025);
      c.save(); c.globalAlpha = (1 - (k - 1) / (DELANTE + 1)) * (0.8 + 0.2 * Math.sin(t * 6 - k));
      c.translate(bx, by); c.rotate(Math.atan2(by - ay, bx - ax));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.85); c.lineTo(-s * 0.7, s * 0.85); c.closePath();
      c.lineWidth = s * 0.55; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
    c.restore();
  }
  // dónde se pinta el trozo k (0 la cabeza, negativos la cola): se desliza desde la casilla de antes
  function punto(g, e, k, f) {
    const [ax, ay] = ppCentro(g, en(e, k - 1)), [bx, by] = ppCentro(g, en(e, k));
    return [ax + (bx - ax) * f, ay + (by - ay) * f];
  }
  // el cuerpo, de la cola a la cabeza: un tubo seguido que se afina, con sus manchas y su barriga
  function cuerpo(c, g, e, f) {
    const p = [...Array(COLA + 1).keys()].map(k => punto(g, e, k - COLA, f)), ancho = k => g.celda * (0.4 + 0.55 * k / COLA);
    c.save(); c.lineCap = c.lineJoin = 'round';
    for (const [color, mas] of [[TINTA, g.celda * 0.22], ['#a8dc78', 0]]) for (let k = 0; k < COLA; k++) {
      c.beginPath(); c.moveTo(...p[k]); c.lineTo(...p[k + 1]); c.lineWidth = ancho(k) + mas; c.strokeStyle = color; c.stroke();
    }
    for (let k = 1; k < COLA; k++) {
      const [x, y] = p[k], r = ancho(k) / 2;
      circulo(c, x - r * 0.1, y + r * 0.4, r * 0.38); c.fillStyle = '#fff2c0'; c.fill();
      circulo(c, x + r * 0.15, y - r * 0.3, r * 0.34); c.fillStyle = '#6fb356'; c.fill();
    }
    c.restore();
  }
  function cabeza(c, g, e, f, t) {
    const [x, y] = punto(g, e, 0, f), dormida = e.quieta > 0 || !e.energia, im = PP_IMG['f-serpiente-cola'], w = g.celda * 1.9;
    if (im) {
      const h = w * (im.height * CABEZA.h) / (im.width * CABEZA.w), vaiven = dormida ? 0 : Math.sin(t * 5) * g.celda * 0.06;
      c.drawImage(im, im.width * CABEZA.x, im.height * CABEZA.y, im.width * CABEZA.w, im.height * CABEZA.h, x - w / 2, y - h * 0.62 + vaiven, w, h);
    } else { circulo(c, x, y, g.celda * 0.55); c.fillStyle = '#a8dc78'; c.fill(); c.lineWidth = g.celda * 0.1; c.strokeStyle = TINTA; c.stroke(); }
    if (!dormida) return;
    c.save(); c.font = `700 ${Math.round(g.celda * 0.85)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.lineWidth = g.celda * 0.18; c.strokeStyle = '#fff'; c.fillStyle = '#3a7ac0';
    const ty = y - g.celda * (0.9 + 0.1 * Math.sin(t * 3));
    c.strokeText('Zz', x + g.celda * 0.7, ty); c.fillText('Zz', x + g.celda * 0.7, ty); c.restore();
  }
  function serpiente(c, T, g, t) {
    const e = T.mec;
    let f = 1;
    if (paso && paso.e === e) {
      if (paso.t0 === null) paso.t0 = t;
      f = Math.min(1, (t - paso.t0) / PASO);
      if (f >= 1) paso = null;
    }
    recorrido(c, T, g, t); cuerpo(c, g, e, f); cabeza(c, g, e, f, t);
  }
  // --- el botón redondo junto al tablero (el sitio del de la grúa) ---
  function chapa(c, T, imagen, texto, color, lleno) {
    const { x, y, r } = PP_GRUA.sitio(T);
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(160,60,120,0.35)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lleno); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = color; c.stroke();
    dibujo(c, imagen, x, y - r * 0.08, r * 1.25);
    const bx = x + r * 0.72, by = y + r * 0.66;
    circulo(c, bx, by, r * 0.48); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.58)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(texto, bx, by + 2);
    c.restore();
  }
  // en las islas, solo con el toque suelto; en la serpiente, las burbujas que aún puede volver a inflar
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || T.nim || T.hecho || T.repite) return;
    if (e.suelto) chapa(c, T, 'casilla-cielo', '1', '#3a7ac0', 1);
    if (e.ruta) chapa(c, T, 'casilla-serpiente', e.quieta ? 'Zz' : String(e.energia), '#4a9a50', e.energia / T.d.mec.energia);
  }
  return Object.freeze({ toque, espejo, serpiente, marcador, chapa });
})();

;
// Fans of Pop · el DIBUJO de las mecánicas de los mundos 59 y 60 (tarea 744), con los dibujos de Yoshi: la TORRE con sus balas, su marcador y el
// aviso de colocarla; y las CARTAS boca abajo, lo que el compañero ha mirado y el giro al tocarlas. Las reglas, en mundos/mecanicas/torres-cartas.js.
// Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6D_DIBUJO = (() => {
  const TIRO = 0.4, GIRO = 0.7, TINTA = '#6a2a5a';
  const CARA = Object.freeze({ regalo: { texto: '+2', color: '#2f9a4a', dibujo: 'f-jefazo-corona' }, trampa: { texto: '¡!', color: '#d8405a', dibujo: 'f-jefazo-bandera' } });
  let tiro = null;   // el último disparo: { e, celdas, t0 }
  let giro = null;   // la última carta girada: { e, i, que, t0 }
  function dibujo(c, nombre, x, y, ancho) {
    const im = PP_IMG[nombre]; if (!im) return false;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
    return true;
  }
  function toque(e, r) {
    const tc = r.tc; if (!tc) return;
    if (tc.disparo) { tiro = { e, celdas: tc.disparo, t0: null }; play('ppPista'); }
    if (!tc.carta) return;
    giro = { e, ...tc.carta, t0: null };
    const regalo = tc.carta.que === 'regalo';
    ppFlota(regalo ? tr('¡Regalo! +2 toques') : tr('¡Trampa! Se inflan las de al lado'), null, 'medio', CARA[tc.carta.que].color);
    play(regalo ? 'ppPremio' : 'ppUnpop');
  }
  // un rótulo con borde blanco, centrado en (x, y)
  function rotulo(c, texto, x, y, alto, color) {
    c.save(); c.font = `700 ${Math.round(alto)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = alto * 0.28; c.strokeStyle = '#fff'; c.strokeText(texto, x, y); c.fillStyle = color; c.fillText(texto, x, y);
    c.restore();
  }
  function balas(c, e, g, t) {
    if (!tiro || tiro.e !== e) return;
    if (tiro.t0 === null) tiro.t0 = t;
    const f = (t - tiro.t0) / TIRO; if (f >= 1) { tiro = null; return; }
    const [ax, ay] = ppCentro(g, e.torre);
    for (const j of tiro.celdas) {
      const [bx, by] = ppCentro(g, j);
      dibujo(c, 'f-laberinto-bala', ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * g.celda, g.celda * 0.7);
    }
  }
  function torre(c, T, g, t) {
    const e = T.mec;
    if (e.torre === -1) { if (!T.hecho) rotulo(c, tr('¡Coloca tu torre!'), g.x + g.n * g.celda / 2, g.y + g.celda * 0.6, g.celda * 1.1, TINTA); return; }
    const [x, y] = ppCentro(g, e.torre), salta = tiro && tiro.e === e ? 1.12 : 1 + 0.03 * Math.sin(t * 3);
    if (!dibujo(c, 'f-laberinto-torre', x, y - g.celda * 0.45, g.celda * 1.9 * salta)) { c.beginPath(); c.arc(x, y, g.celda * 0.6, 0, Math.PI * 2); c.fillStyle = '#ff9ac0'; c.fill(); }
    rotulo(c, String(PP_MEC_TC.CADA - e.cuenta), x + g.celda * 0.8, y + g.celda * 0.4, g.celda * 0.9, TINTA);
    balas(c, e, g, t);
  }
  function carta(c, x, y, ancho) {
    if (dibujo(c, 'casilla-jefazo', x, y, ancho)) return;
    c.beginPath(); c.roundRect(x - ancho * 0.4, y - ancho * 0.5, ancho * 0.8, ancho, ancho * 0.12); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = ancho * 0.08; c.strokeStyle = TINTA; c.stroke();
  }
  // lo que hay por la otra cara (la que ha mirado el compañero, o la recién girada)
  function cara(c, que, x, y, ancho) {
    const k = CARA[que];
    dibujo(c, k.dibujo, x, y - ancho * 0.2, ancho * 0.8);
    rotulo(c, k.texto, x, y + ancho * 0.25, ancho * 0.6, k.color);
  }
  // la carta recién girada: se estrecha, enseña su cara y se va
  function girando(c, e, g, t) {
    if (!giro || giro.e !== e) return;
    if (giro.t0 === null) giro.t0 = t;
    const f = (t - giro.t0) / GIRO; if (f >= 1) { giro = null; return; }
    const [x, y] = ppCentro(g, giro.i), ancho = g.celda * 1.9;
    c.save(); c.translate(x, y - f * g.celda); c.scale(Math.max(0.05, Math.abs(Math.cos(Math.min(1, f * 2) * Math.PI))), 1);
    if (f < 0.25) carta(c, 0, 0, ancho); else cara(c, giro.que, 0, 0, ancho);
    c.restore();
  }
  function cartas(c, T, g, t) {
    const e = T.mec;
    Object.keys(e.cartas).map(Number).forEach((i, k) => {
      const [x, y] = ppCentro(g, i), ancho = g.celda * 1.5 * (1 + 0.05 * Math.sin(t * 3 + k));
      carta(c, x, y, ancho);
      if (e.vistas.includes(i)) cara(c, e.cartas[i], x, y, ancho);
    });
    girando(c, e, g, t);
  }
  // el botón redondo junto al tablero: los toques que faltan para el disparo
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || e.torre === undefined || T.nim || T.hecho || T.repite) return;
    const faltan = PP_MEC_TC.CADA - e.cuenta;
    PP_MEC_R6C_DIBUJO.chapa(c, T, 'casilla-laberinto', e.torre < 0 ? '?' : String(faltan), '#c0508a', e.torre < 0 ? 1 : e.cuenta / PP_MEC_TC.CADA);
  }
  return Object.freeze({ toque, torre, cartas, marcador });
})();

;
// Fans of Pop · el DIBUJO de las mecánicas de mundo (tarea 1012): la bola de nieve y sus flechas, el aro del carrusel y la tetera con su nivel de té;
// de la región 6 (tarea 744), las escondidas, los números de los expedientes, las cerradas atenuadas y el destello al destaparse
// (la muralla, las antorchas y la grúa, en mecanicas-r6-dibujo.js; los charcos, en mecanicas-r6b-dibujo.js; las islas espejo y
// la serpiente, en mecanicas-r6c-dibujo.js; la torre y las cartas, en mecanicas-r6d-dibujo.js).
// Con los dibujos de Yoshi (mec-bola, mec-tetera, mec-carrusel) si han llegado; si no, pintados aquí. Las reglas, en mundos/mecanicas/mecanicas.js.
// Lo llaman ppPintaTablero (pintar.js: pinta y centro) y ppFxToque (efectos.js: toque).
'use strict';
const PP_MEC_DIBUJO = (() => {
  const RODAR = 0.4, GIRAR = 0.35, CHORRO = 0.7, TE = '#d9962f', BORDE = '#7a4a8a';
  const DESTAPAR = 0.6, TINTA = '#4a2a6a';
  let anim = null;   // la última animación: { e, tipo, desde, celdas, t0 } (t0 se pone al pintarla)
  let brillo = null;   // las casillas recién destapadas o abiertas: { e, celdas, t0 }
  const avance = (e, tipo, t, dura) => {
    if (!anim || anim.e !== e || anim.tipo !== tipo) return 1;
    if (anim.t0 === null) anim.t0 = t;
    return Math.min(1, (t - anim.t0) / dura);
  };
  function destapa(T, celdas) {
    if (!T.mec || !celdas.length) return;
    brillo = { e: T.mec, celdas, t0: null };
    if (T.mec.muro) { ppFlota(tr('¡Se abre la muralla!'), null, 'medio', '#e07a00'); play('ppPremio'); }
  }
  function toque(T, r) {
    const e = T.mec; if (!e) return;
    if (r.destapadas) destapa(T, r.destapadas);
    if (r.resbala) PP_MEC_R6B_DIBUJO.resbala(e, r.resbala);
    PP_MEC_R6C_DIBUJO.toque(e, r);
    PP_MEC_R6D_DIBUJO.toque(e, r);
    if (r.camino) anim = { e, tipo: 'rueda', desde: r.desde, t0: null };
    else if (r.chorro !== null) anim = { e, tipo: 'chorro', fila: r.chorro, t0: null };
    else if (r.gira) anim = { e, tipo: 'gira', t0: null };
  }
  // el centro de la casilla i; las del carrusel, mientras gira, van llegando desde la anterior
  function centro(g, T, i, t) {
    const fin = ppCentro(g, i), e = T.mec;
    if (!e || !e.aro) return fin;
    const k = e.aro.indexOf(i), f = k < 0 ? 1 : avance(e, 'gira', t, GIRAR);
    if (f >= 1) return fin;
    const ini = ppCentro(g, e.aro[(k + e.aro.length - 1) % e.aro.length]), s = f * f * (3 - 2 * f);
    return [ini[0] + (fin[0] - ini[0]) * s, ini[1] + (fin[1] - ini[1]) * s];
  }
  function dibujo(c, nombre, r) {
    const im = PP_IMG[nombre]; if (!im) return false;
    const w = r * 2, h = w * im.height / im.width;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, -r, -h / 2, w, h);
    return true;
  }
  const disco = (c, x, y, r, color, borde = null) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); if (borde) { c.lineWidth = r * 0.12; c.strokeStyle = borde; c.stroke(); } };
  function carita(c, r) {
    for (const s of [-1, 1]) { disco(c, s * r * 0.3, -r * 0.05, r * 0.09, '#3a2a44'); disco(c, s * r * 0.5, r * 0.18, r * 0.13, 'rgba(255,120,150,0.55)'); }
    c.beginPath(); c.arc(0, r * 0.08, r * 0.17, 0.2, Math.PI - 0.2); c.lineWidth = r * 0.08; c.strokeStyle = '#3a2a44'; c.lineCap = 'round'; c.stroke();
  }
  // las 4 flechitas de las casillas pegadas a la bola: tocar ahí la empuja hacia allá
  function flechas(c, T, g, t) {
    const e = T.mec, x0 = e.c % g.n, y0 = Math.floor(e.c / g.n), late = 1 + 0.1 * Math.sin(t * 5);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = x0 + dx, y = y0 + dy, i = y * g.n + x;
      if (x < 0 || y < 0 || x >= g.n || y >= g.n || !T.mask[i]) continue;
      const [cx, cy] = ppCentro(g, i), s = g.celda * 0.26 * late;
      c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dy, dx));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.55, -s * 0.85); c.lineTo(-s * 0.2, 0); c.lineTo(-s * 0.55, s * 0.85); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = s * 0.45; c.strokeStyle = '#2f6fb0'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
  }
  function bola(c, T, g, t) {
    const e = T.mec, f = avance(e, 'rueda', t, RODAR), fin = ppCentro(g, e.c), ini = f < 1 ? ppCentro(g, anim.desde) : fin;
    if (f >= 1 && !T.hecho) flechas(c, T, g, t);
    const x = ini[0] + (fin[0] - ini[0]) * f, y = ini[1] + (fin[1] - ini[1]) * f, grande = PP_MEC.grande(e), r = g.celda * (grande ? 1.35 : 0.8);
    c.save(); c.translate(x, y); if (f < 1) c.rotate(f * Math.PI * 2);
    disco(c, 0, r * 0.12, r, 'rgba(60,90,140,0.25)');
    if (!dibujo(c, 'mec-bola', r * 1.25)) { disco(c, 0, 0, r, '#fff', '#8fc3ea'); disco(c, -r * 0.35, -r * 0.4, r * 0.2, '#e3f3ff'); carita(c, r); }
    c.restore();
  }
  function aro(c, T, g, t) {
    const e = T.mec, p = e.aro.map(i => ppCentro(g, i));
    c.save(); c.lineJoin = c.lineCap = 'round';
    const traza = () => { c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    traza(); c.lineWidth = g.celda * 0.3; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    traza(); c.setLineDash([g.celda * 0.45, g.celda * 0.45]); c.lineDashOffset = -t * g.celda * 0.7; c.lineWidth = g.celda * 0.18; c.strokeStyle = '#e8364f'; c.stroke(); c.setLineDash([]);
    for (let k = 0; k < p.length; k += 4) {   // cuatro flechas: hacia dónde gira
      const [ax, ay] = p[k], [bx, by] = p[(k + 1) % p.length], s = g.celda * 0.26;
      c.save(); c.translate((ax + bx) / 2, (ay + by) / 2); c.rotate(Math.atan2(by - ay, bx - ax));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.8); c.lineTo(-s * 0.7, s * 0.8); c.closePath();
      c.lineWidth = s * 0.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#e8364f'; c.fill(); c.restore();
    }
    c.restore();
  }
  // el nivel de té: una barrita bajo la tetera, con la marca a partir de la que ya se puede servir
  function barra(c, e, g) {
    const w = g.celda * 2.4, h = g.celda * 0.42, y = g.celda * 0.95;
    c.beginPath(); c.roundRect(-w / 2, y, w, h, h / 2); c.fillStyle = '#fff6e6'; c.fill();
    if (e.te) { c.beginPath(); c.roundRect(-w / 2, y, w * e.te / PP_MEC.TE_MAX, h, h / 2); c.fillStyle = TE; c.fill(); }
    c.beginPath(); c.roundRect(-w / 2, y, w, h, h / 2); c.lineWidth = h * 0.18; c.strokeStyle = BORDE; c.stroke();
    const m = -w / 2 + w * PP_MEC.TE_CHORRO / PP_MEC.TE_MAX;
    c.beginPath(); c.moveTo(m, y - h * 0.3); c.lineTo(m, y + h * 1.3); c.stroke();
  }
  function tetera(c, T, g, t) {
    const e = T.mec, lista = e.te >= PP_MEC.TE_CHORRO, [x, y] = ppCentro(g, e.c), r = g.celda * 1.15;
    if (e.armada) for (let fila = 0; fila < g.n; fila++) {   // eligiendo fila: todas se ofrecen
      const v = PP_MEC.fila(g.n, T.mask, fila); if (!v.length) continue;
      const [ax, ay] = ppCentro(g, v[0]), [bx] = ppCentro(g, v[v.length - 1]);
      c.beginPath(); c.roundRect(ax - g.celda * 0.45, ay - g.celda * 0.38, bx - ax + g.celda * 0.9, g.celda * 0.76, g.celda * 0.38);
      c.fillStyle = `rgba(217,150,47,${0.16 + 0.1 * Math.sin(t * 5 + fila * 0.6)})`; c.fill();
    }
    c.save(); c.translate(x, y);
    c.beginPath(); c.ellipse(0, r * 0.72, r * 1.05, r * 0.34, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = r * 0.09; c.strokeStyle = BORDE; c.stroke();   // un platito debajo
    if (lista) disco(c, 0, 0, r * (1.2 + 0.08 * Math.sin(t * 6)), 'rgba(255,214,74,0.55)');
    c.save(); if (e.armada) c.rotate(-0.4); else if (lista) c.translate(0, -Math.abs(Math.sin(t * 4)) * g.celda * 0.12);
    if (!dibujo(c, 'mec-tetera', r * 1.5)) {
      c.strokeStyle = BORDE; c.lineWidth = r * 0.22; c.lineCap = 'round';
      c.beginPath(); c.arc(r * 0.75, 0, r * 0.38, -1.4, 1.4); c.stroke(); c.beginPath(); c.moveTo(-r * 0.6, r * 0.15); c.quadraticCurveTo(-r, 0, -r * 1.05, -r * 0.45); c.stroke();
      disco(c, 0, r * 0.05, r * 0.78, '#ffe39a', BORDE); disco(c, 0, -r * 0.75, r * 0.17, '#7cc7f0', BORDE); carita(c, r * 0.8);
    }
    c.restore(); barra(c, e, g); c.restore();
  }
  // el chorro: una ola de té que cruza la fila, con su vapor
  function chorro(c, T, g, t) {
    const e = T.mec, f = avance(e, 'chorro', t, CHORRO); if (f >= 1) return;
    const v = PP_MEC.fila(g.n, T.mask, anim.fila), [ax, ay] = ppCentro(g, v[0]), [bx] = ppCentro(g, v[v.length - 1]), punta = ax + (bx - ax) * Math.min(1, f * 1.8);
    c.save(); c.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1;
    c.beginPath(); c.moveTo(ax, ay);
    for (let x = ax; x <= punta; x += g.celda / 4) c.lineTo(x, ay + Math.sin(x / g.celda * 3 - t * 14) * g.celda * 0.12);
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = g.celda * 0.55; c.strokeStyle = TE; c.stroke(); c.lineWidth = g.celda * 0.16; c.strokeStyle = '#ffe1a0'; c.stroke();
    for (let k = 0; k < 6; k++) disco(c, ax + (punta - ax) * (k + 0.5) / 6, ay - g.celda * (0.4 + f * 1.2 + (k % 2) * 0.3), g.celda * 0.16, 'rgba(255,255,255,0.7)');
    c.restore();
  }
  // una escondida o una de detrás de la muralla: en vez de burbuja, un hueco a trazos o un sillar (true: no pintes la burbuja)
  function tapa(c, T, g, i, x, y) {
    if (T.mec && T.mec.muro && T.mec.muro.includes(i)) { PP_MEC_R6_DIBUJO.piedra(c, g, i, x, y); return true; }
    if (!T.mec || !T.mec.ocultas || !T.mec.ocultas.includes(i)) return false;
    const r = g.celda * 0.4;
    c.save();
    disco(c, x, y, r, 'rgba(70,40,100,0.22)');
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.setLineDash([r * 0.55, r * 0.35]); c.lineCap = 'round';
    c.lineWidth = r * 0.3; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.14; c.strokeStyle = TINTA; c.stroke();
    c.restore();
    return true;
  }
  // los expedientes: cada numerada lleva su número bien grande; las cerradas van atenuadas
  function numeros(c, T, g, t) {
    const e = T.mec, cerradas = PP_MEC.cerradas(e, T.up);
    e.nums.forEach((i, k) => {
      if (!T.up[i]) return;
      const [x, y] = ppCentro(g, i), cerrada = cerradas.includes(i), late = cerrada ? 1 : 1 + 0.08 * Math.sin(t * 5), r = g.celda * 0.66 * late;
      c.save();
      if (cerrada) disco(c, x, y, g.celda * 0.5, 'rgba(60,45,80,0.55)');
      disco(c, x, y, r, cerrada ? '#cfc6da' : '#ffd64a', cerrada ? '#6a5a7a' : TINTA);
      c.font = `700 ${Math.round(r * 1.55)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = cerrada ? '#5a4a6a' : TINTA; c.fillText(String(k + 1), x, y + r * 0.08);
      c.restore();
    });
  }
  // al destapar (o abrir): un aro que crece y se apaga
  function destello(c, T, g, t) {
    if (!brillo || brillo.e !== T.mec) return;
    if (brillo.t0 === null) brillo.t0 = t;
    const f = (t - brillo.t0) / DESTAPAR; if (f >= 1) { brillo = null; return; }
    c.save(); c.globalAlpha = 1 - f;
    for (const i of brillo.celdas) {
      const [x, y] = ppCentro(g, i), r = g.celda * (0.35 + f * 0.8);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.lineWidth = g.celda * 0.22; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = g.celda * 0.1; c.strokeStyle = '#ffd64a'; c.stroke();
    }
    c.restore();
  }
  const PINTA = {
    bola, carrusel: aro, tetera: (c, T, g, t) => { tetera(c, T, g, t); chorro(c, T, g, t); },
    camuflaje: destello, orden: (c, T, g, t) => { numeros(c, T, g, t); destello(c, T, g, t); },
    grua: (c, T, g, t) => { destello(c, T, g, t); PP_MEC_R6_DIBUJO.grua(c, T, g, t); },
    muralla: (c, T, g, t) => { PP_MEC_R6_DIBUJO.antorchas(c, T, g, t); destello(c, T, g, t); },
    charco: (c, T, g, t) => PP_MEC_R6B_DIBUJO.charcos(c, T, g, t),
    horda: () => {},   // lo suyo va fuera del tablero: el marcador (ppPintaSala) y la ventana (partida/horda.js)
    espejo: (c, T, g, t) => PP_MEC_R6C_DIBUJO.espejo(c, T, g, t),
    serpiente: (c, T, g, t) => PP_MEC_R6C_DIBUJO.serpiente(c, T, g, t),
    torre: (c, T, g, t) => PP_MEC_R6D_DIBUJO.torre(c, T, g, t),
    cartas: (c, T, g, t) => PP_MEC_R6D_DIBUJO.cartas(c, T, g, t),
  };
  function pinta(c, T, g, t) { if (T.mec) PINTA[T.mec.tipo](c, T, g, t); }
  return Object.freeze({ pinta, centro, toque, tapa, destapa });
})();

;
// Fans of Pop · BANDEJA: la silicona de los tableros con forma (Daniel, 30-10-2026): en vez
// de la bandeja cuadrada de Yoshi, el borde sigue la forma del tablero (concha, corazón, cucurucho…) y cada fila lleva su franja
// de color pastel, como el juguete de verdad. Se dibuja por código una vez por tablero y se guarda en un lienzo aparte.
// Con el estilo de un mundo que trae material (tarea #110: la Pastelería), la bandeja de siempre pasa a ser una galleta de mantequilla.
// Aquí va también lo que llevan encima las burbujas especiales de los mundos 3 a 6 (hielo, concha y cereza).
'use strict';
// LAS BANDEJAS BONITAS (Daniel, 30-10-2026, «cosas bonitas» con monedas): solo cambian el color de la silicona, no ayudan a ganar.
// `filas`: el color [tono, saturación, luz] de cada franja (se repiten). La arcoíris es la de siempre (gratis); la dorada solo
// la da el pase. Con una que no sea la arcoíris, también los tableros cuadrados usan esta bandeja dibujada.
const PP_BANDEJAS = [
  { id: 'arcoiris', nombre: 'Arcoíris', precio: 0, filas: null },
  { id: 'fresa', nombre: 'Fresa', precio: 300, filas: [[345, 85, 72], [330, 80, 80]] },
  { id: 'menta', nombre: 'Menta', precio: 300, filas: [[150, 60, 70], [170, 55, 78]] },
  { id: 'cielo', nombre: 'Cielo', precio: 400, filas: [[200, 85, 72], [215, 80, 80]] },
  { id: 'caramelo', nombre: 'Caramelo', precio: 500, filas: [[40, 95, 68], [25, 95, 72], [50, 95, 74]] },
  { id: 'lavanda', nombre: 'Lavanda', precio: 600, filas: [[270, 60, 76], [290, 55, 82]] },
  { id: 'chuche', nombre: 'Chuche', precio: 800, filas: [[345, 85, 72], [195, 85, 72], [52, 95, 70], [130, 65, 70]] },
  { id: 'dorada', nombre: 'Dorada', precio: null, filas: [[45, 95, 62], [40, 90, 72]] },   // solo con el pase
  // la del Pack Fundador (tarea 415, ADR 401): oro intenso con el reflejo de las de lujo; no se vende ni sale del pase: solo la da el Pack Fundador (`soloFundador`)
  { id: 'fundador', nombre: 'Fundador', precio: null, soloFundador: true, lujo: true, filas: [[43, 100, 52], [38, 100, 60], [48, 100, 66]] },
  // las de temporada: solo con el Pase dorado de su mes (js/comun/pase/pase-temas.js, tarea #165); en la tienda salen solo si la tienes
  { id: 'escarcha', nombre: 'Escarcha', precio: null, temporada: true, filas: [[200, 90, 82], [190, 70, 88]] },
  { id: 'corazones', nombre: 'Corazones', precio: null, temporada: true, filas: [[340, 90, 78], [350, 85, 84]] },
  { id: 'brote', nombre: 'Brote', precio: null, temporada: true, filas: [[120, 60, 74], [95, 70, 78]] },
  { id: 'charco', nombre: 'Charco', precio: null, temporada: true, filas: [[205, 85, 70], [185, 75, 78]] },
  { id: 'petalo', nombre: 'Pétalo', precio: null, temporada: true, filas: [[325, 90, 82], [55, 95, 80]] },
  { id: 'helado', nombre: 'Helado', precio: null, temporada: true, filas: [[48, 95, 80], [340, 85, 84], [160, 60, 80]] },
  { id: 'ola', nombre: 'Ola', precio: null, temporada: true, filas: [[175, 70, 68], [190, 80, 78]] },
  { id: 'farolillo', nombre: 'Farolillo', precio: null, temporada: true, filas: [[30, 95, 66], [5, 85, 72]] },
  { id: 'pupitre', nombre: 'Pupitre', precio: null, temporada: true, filas: [[45, 90, 72], [30, 60, 66]] },
  { id: 'hojas', nombre: 'Hojas', precio: null, temporada: true, filas: [[25, 85, 64], [40, 90, 70], [10, 75, 66]] },
  { id: 'calabaza', nombre: 'Calabaza', precio: null, temporada: true, filas: [[28, 95, 62], [100, 45, 60]] },
  { id: 'nieve', nombre: 'Nieve', precio: null, temporada: true, filas: [[0, 80, 66], [140, 55, 62], [200, 30, 92]] },
  // las DE LUJO (tarea #187): con euros, a precio fijo y sin azar; solo estética. `euros` es lo que se enseña y `producto`, el
  // producto de la tienda (precios finales como los packs, ADR 213; aún no existen en Play ni en el servidor). `lujo`: el reflejo nacarado.
  { id: 'nacar', nombre: 'Nácar', precio: null, euros: '1,99 €', producto: 'pop_bandeja_nacar', lujo: true, filas: [[20, 85, 90], [180, 60, 88], [340, 75, 90]] },
  { id: 'galaxia', nombre: 'Galaxia', precio: null, euros: '1,99 €', producto: 'pop_bandeja_galaxia', lujo: true, filas: [[220, 75, 42], [195, 85, 50], [230, 65, 34]] },
  { id: 'aurora', nombre: 'Aurora', precio: null, euros: '1,99 €', producto: 'pop_bandeja_aurora', lujo: true, filas: [[150, 70, 60], [175, 75, 62], [335, 80, 72]] },
];
const ppBandejaDe = id => PP_BANDEJAS.find(b => b.id === id) || PP_BANDEJAS[0];
const ppBandejaActual = () => ppBandejaDe(SAVE.bandeja || 'arcoiris');
const ppTieneBandeja = id => id === 'arcoiris' || !!(SAVE.bandejas && SAVE.bandejas[id]);
// el color de la franja y de la fila de la bandeja que llevas puesta
function ppColorFranja(y) { const B = ppBandejaActual(); const [h, s, l] = B.filas ? B.filas[y % B.filas.length] : PP_FILAS[y % PP_FILAS.length]; return `hsl(${h} ${s}% ${Math.min(94, l + (B.filas ? 0 : 20))}%)`; }
// una muestra pequeña en HTML (las franjas de colores)
function ppBandejaMuestra(id, px = 30) {
  const B = ppBandejaDe(id), f = B.filas || PP_FILAS.map(([h, s, l]) => [h, s, Math.min(94, l + 20)]);
  const reflejo = B.lujo ? `${PP_REFLEJO_CSS},` : '';
  return `<span class="pp-muestra" style="width:${px}px;height:${px}px;background:${reflejo}linear-gradient(${f.map(([h, s, l], k) => `hsl(${h} ${s}% ${l}%) ${k * 100 / f.length}% ${(k + 1) * 100 / f.length}%`).join(',')})"></span>`;
}
// el reflejo nacarado de las bandejas de lujo: unas franjas de luz en diagonal (en la muestra y sobre la silicona)
const PP_REFLEJO_CSS = 'linear-gradient(135deg,rgba(255,255,255,0) 30%,rgba(255,255,255,0.55) 45%,rgba(255,255,255,0) 60%)';
function ppBandejaReflejo(rl, g, m) {
  const W = g.lado + m * 2, luz = rl.createLinearGradient(-m, -m, g.lado + m, g.lado + m);
  for (const [k, a] of [[0, 0], [0.3, 0], [0.42, 0.45], [0.5, 0.15], [0.62, 0.4], [0.75, 0], [1, 0]]) luz.addColorStop(k, `rgba(255,255,255,${a})`);
  rl.fillStyle = luz; rl.fillRect(-m, -m, W, W);
}
// `material` (opcional, el del estilo del mundo: la galleta de la Pastelería) cambia la silicona de franjas por una pieza de galleta
// `relieve` (opcional, del estilo del mundo: el botón del Jardín) le da volumen de molde de silicona (js/comun/dibujo/bandeja-relieve.js)
function ppBandeja(c, T, g, material, relieve = false) {
  const clave = T.n + ':' + Array.from(T.mask).join('') + ':' + (PP_LISO ? 1 : 0) + ':' + (material ? 'material:' + material.relleno : ppBandejaActual().id) + (relieve ? ':relieve' : '');
  if (!T._bandeja || T._bandeja.clave !== clave) T._bandeja = { clave, cv: ppHazBandeja(T, g, material, relieve) };
  const m = 40;
  c.imageSmoothingEnabled = true; c.drawImage(T._bandeja.cv, g.x - m, g.y - m, g.lado + m * 2, g.lado + m * 2);
}
// un lienzo aparte del tamaño de la bandeja (con su margen m), a escala esc y con el origen en la esquina del tablero
function ppBandejaLienzo(g, m, esc) {
  const W = (g.lado + m * 2) * esc, cv = document.createElement('canvas'); cv.width = W; cv.height = W;
  const c = cv.getContext('2d'); c.scale(esc, esc); c.translate(m, m); return [cv, c];
}
// la mancha que sigue la forma: un círculo por burbuja y un puente entre vecinas (y el hueco entre cuatro), del radio r
// `fillete` (el marco de cada mundo, tarea 901): las esquinas de dentro (donde falta una burbuja de un cuadrado de cuatro) salen redondas en vez de en ángulo recto
function ppBandejaMancha(c, T, cs, r, color, fillete = false) {
  const n = T.n; c.fillStyle = color;
  for (let i = 0; i < n * n; i++) {
    if (!T.mask[i]) continue;
    const x = (i % n) * cs + cs / 2, y = Math.floor(i / n) * cs + cs / 2, der = i % n < n - 1 && T.mask[i + 1], aba = i + n < n * n && T.mask[i + n];
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (der) c.fillRect(x, y - r, cs, r * 2);
    if (aba) c.fillRect(x - r, y, r * 2, cs);
    if (der && aba && T.mask[i + n + 1]) c.fillRect(x, y, cs, cs);
    if (fillete) ppBandejaFillete(c, T, cs, r, x, y, i);
  }
}
// las esquinas de dentro de la burbuja `i` (centro x, y): hacia cada diagonal con sus dos vecinas pero sin ella, un cuarto de círculo cóncavo
// de radio cs - r centrado en el centro de la que falta (así las capas del marco, de distinto r, quedan con curvas paralelas)
function ppBandejaFillete(c, T, cs, r, x, y, i) {
  const n = T.n, f = cs - r, col = i % n, fila = Math.floor(i / n);
  if (f <= 0) return;
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const cx = col + sx, cy = fila + sy;
    if (cx < 0 || cx >= n || cy < 0 || cy >= n || T.mask[cy * n + cx] || !T.mask[fila * n + cx] || !T.mask[cy * n + col]) continue;
    const kx = x + sx * r, ky = y + sy * r;   // el vértice de la esquina de dentro
    c.save(); c.beginPath(); c.rect(Math.min(kx, kx + sx * f), Math.min(ky, ky + sy * f), f, f); c.clip();
    c.beginPath(); c.rect(kx - f, ky - f, f * 3, f * 3); c.arc(x + sx * cs, y + sy * cs, f, 0, Math.PI * 2); c.fill('evenodd');
    c.restore();
  }
}
function ppHazBandeja(T, g, material, relieve = false) {
  const m = 40, esc = 2, cs = g.celda;
  const [cv, c] = ppBandejaLienzo(g, m, esc);
  c.save(); c.translate(0, 7);   // sombra (semitransparente)
  if (material) { c.globalAlpha = 0.4; ppBandejaMancha(c, T, cs, cs * 0.68, material.sombra); } else ppBandejaMancha(c, T, cs, cs * 0.68, 'rgba(122,58,122,0.35)');
  c.restore();
  ppBandejaMancha(c, T, cs, cs * 0.68, material ? material.borde : '#7a4a8a');   // borde
  if (relieve) ppBandejaCanto(c, T, cs);   // el canto del molde: grueso por abajo y con luz por arriba
  // el relleno, recortado a la forma con una máscara: la franja de cada fila o la pieza de galleta
  const [mascara, mk] = ppBandejaLienzo(g, m, esc); ppBandejaMancha(mk, T, cs, cs * 0.6, '#000');
  const [relleno, rl] = ppBandejaLienzo(g, m, esc);
  if (material) ppBandejaGalleta(rl, T, g, m, material); else ppBandejaFranjas(rl, T, g, m);
  if (!material && ppBandejaActual().lujo) ppBandejaReflejo(rl, g, m);   // el nacarado de las de lujo
  const luz = rl.createLinearGradient(0, -m, 0, g.lado / 2); luz.addColorStop(0, 'rgba(255,255,255,0.35)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  rl.fillStyle = luz; rl.fillRect(-m, -m, g.lado + m * 2, g.lado / 2 + m);   // brillo arriba
  rl.setTransform(1, 0, 0, 1, 0, 0); rl.globalCompositeOperation = 'destination-in'; rl.drawImage(mascara, 0, 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(relleno, 0, 0); c.restore();
  if (relieve) ppBandejaAsientos(c, T, cs);   // el asiento hundido de cada botón
  return cv;
}
// la silicona de siempre: la franja de cada fila (el tono de sus burbujas, más claro) con una rayita entre franjas, como el molde
function ppBandejaFranjas(fr, T, g, m, colorDe = ppColorFranja) {
  const n = T.n, cs = g.celda;
  for (let y = 0; y < n; y++) {
    const y0 = y ? y * cs : -m, y1 = y === n - 1 ? g.lado + m : (y + 1) * cs;
    fr.fillStyle = colorDe(y); fr.fillRect(-m, y0, g.lado + m * 2, y1 - y0);
    if (y) { fr.fillStyle = 'rgba(122,74,138,0.25)'; fr.fillRect(-m, y * cs - 1, g.lado + m * 2, 2); }
  }
}
// la galleta de mantequilla: una sola pieza del color del material, un poco más tostada hacia el borde, y una fila de puntitos
// horneados siguiendo el borde por dentro (en cada lado de una burbuja que no tiene vecina)
function ppBandejaGalleta(gl, T, g, m, material) {
  const cs = g.celda;
  gl.fillStyle = material.relleno; gl.fillRect(-m, -m, g.lado + m * 2, g.lado + m * 2);
  gl.save(); gl.globalAlpha = 0.18; ppBandejaMancha(gl, T, cs, cs * 0.6, material.borde); gl.globalAlpha = 1;
  ppBandejaMancha(gl, T, cs, cs * 0.5, material.relleno); gl.restore();   // el tostado: el borde de la pieza, algo más oscuro
  for (let i = 0; i < T.n * T.n; i++) if (T.mask[i]) ppBandejaPuntitos(gl, T, i, cs, material);
}
// los puntitos de un lado de la burbuja i sin vecina (o en el borde del tablero): tres por lado, hundidos (oscuro con un brillo debajo)
function ppBandejaPuntitos(gl, T, i, cs, material) {
  const n = T.n, x = (i % n), y = Math.floor(i / n), cx = x * cs + cs / 2, cy = y * cs + cs / 2, d = cs * 0.5, rp = Math.max(1.5, cs * 0.035);
  const lados = [[0, -1, y > 0], [0, 1, y < n - 1], [-1, 0, x > 0], [1, 0, x < n - 1]];
  for (const [dx, dy, dentro] of lados) {
    if (dentro && T.mask[i + dx + dy * n]) continue;   // tiene vecina: ese lado no es borde
    for (const k of [-1, 0, 1]) {
      const px = cx + dx * d + (dy ? k * cs / 3 : 0), py = cy + dy * d + (dx ? k * cs / 3 : 0);
      gl.fillStyle = material.adorno; gl.beginPath(); gl.arc(px, py + rp * 0.6, rp, 0, Math.PI * 2); gl.fill();
      gl.fillStyle = material.borde; gl.globalAlpha = 0.6; gl.beginPath(); gl.arc(px, py, rp, 0, Math.PI * 2); gl.fill(); gl.globalAlpha = 1;
    }
  }
}
// lo que llevan encima las burbujas especiales de los mundos 3 a 6 (Yoshi: i-copo, i-concha, i-cereza; si aún no están, un
// repuesto dibujado): HIELO = escarcha azul con un copo; CONCHA = una concha; TRIPLE = una cereza sobre la nata
// cómo se ve lo de encima de una burbuja: 'arriba' (entera), 'aplastada' (una especial hundida sigue siendo especial: si la tocas otra vez hace
// su efecto, así que enseña su icono en oscuro; tarea 842) o null (nada: una normal, o una triple ya hundida)
const PP_ESPECIAL_APLASTADA = 0.45;   // lo que se ve del icono de una especial hundida
function ppEspecialVista(up, e) {
  if (up) return up === 3 || e ? 'arriba' : null;
  return e ? 'aplastada' : null;
}
function ppEspecial(c, cx, cy, r, i, T, t) {
  const [, , h] = ppAnim(i, T.up[i]), y = cy - 4 * h, e = T.esp ? T.esp[i] : 0, hundida = ppEspecialVista(T.up[i], e) === 'aplastada';
  c.save();
  if (hundida) c.globalAlpha = PP_ESPECIAL_APLASTADA;
  if (e === 1 && hundida) ppIconoEsp(c, 'i-copo', cx, y, r * 1.05, '#bfe9ff');   // el hielo hundido: solo el copo, sin la escarcha
  else if (e === 1) {
    c.globalAlpha = 0.5; c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(cx, y, r * 0.98, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#8fd8ff'; c.stroke();
    for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * 2.1; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 3, 0, Math.PI * 2); c.fill(); }
    ppIconoEsp(c, 'i-copo', cx, y, r * 1.05, '#bfe9ff');
  } else if (e === 2) ppIconoEsp(c, 'i-concha', cx, y + r * 0.05, r * 1.25, '#ffc9a8');
  else if (e === 3) ppIconoEsp(c, 'i-cohete', cx, y, r * 1.15, '#ff9ccf');     // cohete: su fila
  else if (e === 4) ppIconoEsp(c, 'i-burbujas', cx, y, r * 1.15, '#bfe9ff');   // burbujeante: un 3x3
  else if (e === 5) ppIconoEsp(c, 'i-petalo', cx, y, r * 1.15, '#ffc4e6');     // pétalo: su columna
  else if (e === PP_ESP.moneda) PP_TUNEL_DIBUJO.moneda(c, cx, y, r, t);   // la moneda píxel de la región 3 (js/comun/dibujo/tunel-dibujo.js)
  else if (e === PP_ESP.planeta) ppIconoEsp(c, 'i-planeta', cx, y, r * 2.1, '#ffb36b');   // el planeta con anillo de la región 4 (regiones/espacio.js)
  else if (e >= 6) ppDibujaAspas(c, cx, y, r, e, !!(T.miel && T.miel.has(i)));                              // aspas (región 2): dibujadas por código (js/comun/dibujo/aspas-dibujo.js)
  if (T.up[i] === 3) ppIconoEsp(c, 'i-cereza', cx, y - r * 0.55, r * 0.75, '#ff4a6a');
  c.restore();
}
// el aspa: el dibujo de Yoshi (i-aspa, tarea 575) y, si aún no ha llegado, el de repuesto por código: una equis blanca con borde, con una chispa de color en cada punta
function ppDibujaAspa(c, x, y, r) {
  if (PP_IMG['i-aspa']) { ppDibujaEn(c, 'i-aspa', x, y, r * 1.6, true); return; }
  const d = r * 0.42;
  c.lineCap = 'round';
  for (const [ancho, color] of [[r * 0.34, '#4a2b2f'], [r * 0.2, '#ffffff']]) {
    c.lineWidth = ancho; c.strokeStyle = color; c.beginPath();
    c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); c.stroke();
  }
  [['#ff6f91', -1, -1], ['#f7c531', 1, -1], ['#3fc79a', -1, 1], ['#45a9f0', 1, 1]].forEach(([col, sx, sy]) => { c.fillStyle = col; c.beginPath(); c.arc(x + sx * d, y + sy * d, r * 0.11, 0, Math.PI * 2); c.fill(); });
}
function ppIconoEsp(c, k, x, y, s, col) {
  if (PP_IMG[k]) { ppDibujaEn(c, k, x, y, s, true); return; }
  c.beginPath(); c.arc(x, y, s * 0.3, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.stroke();
}

;
// Fans of Pop · las BANDEJAS DE LUJO (tarea #187): tres bandejas con euros a precio fijo (las de PP_BANDEJAS con `euros`), sin
// azar y solo estéticas. Aquí van su tarjeta de la tienda y su compra; la tienda (js/comun/tienda/tienda.js) las pinta en la pestaña Bandejas.
// Los productos (`producto`) tienen precio final, como los packs (ADR 213), y los entrega el servidor (servidor/271, ADR 362).
'use strict';
const ppEsBandejaLujo = B => !!(B && B.euros && B.producto);
// la tarjeta: la muestra, el nombre, la etiqueta «DE LUJO» y el precio en euros
function ppTarjetaBandejaLujoHtml(B) {
  return `${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('DE LUJO')}</small><b>${B.euros}</b>`;
}
// la compra con euros (ppCompraEuros, js/comun/tienda/ofertas.js). La de prueba (panel DEV) la da aquí mismo; la de verdad la entrega el
// servidor, y al volver solo se guarda y se llama a alAcabar. `alAcabar` (opcional): repintar la tienda, por ejemplo.
function ppCompraBandejaLujo(B, alAcabar) {
  const html = `<p>${ppBandejaMuestra(B.id, 40)} ${tr(B.nombre)} · ${B.euros}</p>`;
  ppCompraEuros(tr('Bandeja {b}', { b: tr(B.nombre) }), html, B.producto, () => {
    SAVE.bandejas = Object.assign(SAVE.bandejas || {}, { [B.id]: true });
    SAVE.bandeja = B.id; ppGuarda();
    if (alAcabar) alAcabar();
  }, alAcabar);
}

;
// Fans of Pop · EL DIBUJO DE LAS OFERTAS DE APOYO (tarea 415, ADR 401): la medalla «Fundador», la tele de «Sin anuncios», la taza del café y los churros.
// Son los dibujos de repuesto, por código: se usan hasta que Yoshi entregue sus imágenes (of-fundador, of-sin-anuncios, of-cafe y of-churros en img-liso/;
// PP_IMG_APOYO_HECHAS, en js/comun/dibujo/sprites.js, dice cuáles ya están) y, en cuanto una carga, se pinta ella y no el repuesto.
// · ppApoyoPinta(c, clave, cx, cy, lado): dibuja `clave` ('of-…') centrada en (cx, cy) y cabe en `lado`.
// · ppApoyoIcono(clave, px): lo mismo como imagen en HTML para las tarjetas y las ventanas (la de Yoshi con ppIcono o el repuesto en un PNG pequeño).
// Solo dibuja: sin SAVE ni red. Colores de Fans Of (oro, rosa, cielo); nada lila ni gris.
'use strict';
const PP_APOYO_DIBUJO = Object.freeze((() => {
  const ORO = ['#fff3a0', '#ffc22e', '#c27a00'], ROSA = '#ff6ec7', TINTA = '#7a3a7a';
  const disco = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const cara = (c, x, y, s) => {   // dos ojitos y una sonrisa, de tamaño s
    disco(c, x - s * 0.5, y, s * 0.16, TINTA); disco(c, x + s * 0.5, y, s * 0.16, TINTA);
    c.strokeStyle = TINTA; c.lineWidth = Math.max(1.5, s * 0.14); c.lineCap = 'round'; c.beginPath(); c.arc(x, y + s * 0.2, s * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    disco(c, x - s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)'); disco(c, x + s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)');
  };
  // la medalla dorada con una cinta rosa y una estrella en el centro
  function medalla(c, L) {
    c.fillStyle = ROSA; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.03;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * L * 0.06, -L * 0.1); c.lineTo(d * L * 0.3, -L * 0.1 + 0); c.lineTo(d * L * 0.34, L * 0.46); c.lineTo(d * L * 0.17, L * 0.36); c.lineTo(d * L * 0.02, L * 0.46); c.closePath(); c.fill(); c.stroke(); }
    const g = c.createRadialGradient(-L * 0.1, -L * 0.15, L * 0.04, 0, -L * 0.05, L * 0.34);
    g.addColorStop(0, ORO[0]); g.addColorStop(0.6, ORO[1]); g.addColorStop(1, ORO[2]);
    c.fillStyle = g; c.beginPath(); c.arc(0, -L * 0.1, L * 0.32, 0, Math.PI * 2); c.fill(); c.strokeStyle = ORO[2]; c.stroke();
    c.fillStyle = '#fff6c8'; c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? L * 0.07 : L * 0.17; c.lineTo(Math.cos(a) * r, -L * 0.1 + Math.sin(a) * r); }
    c.closePath(); c.fill();
  }
  // la tele de los anuncios, dormida y tachada: sin anuncios
  function tele(c, L) {
    c.fillStyle = '#7ec8ff'; c.strokeStyle = '#2f7fc0'; c.lineWidth = L * 0.04;
    c.beginPath(); c.roundRect(-L * 0.38, -L * 0.28, L * 0.76, L * 0.56, L * 0.1); c.fill(); c.stroke();
    c.fillStyle = '#eaf7ff'; c.beginPath(); c.roundRect(-L * 0.3, -L * 0.2, L * 0.6, L * 0.4, L * 0.06); c.fill();
    c.strokeStyle = TINTA; c.lineWidth = L * 0.03; c.beginPath(); c.arc(-L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.arc(L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.strokeStyle = ROSA; c.lineWidth = L * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(-L * 0.36, L * 0.3); c.lineTo(L * 0.36, -L * 0.3); c.stroke();
  }
  // la taza con su cara, su asa y el vapor
  function taza(c, L) {
    c.strokeStyle = '#ff9ccf'; c.lineWidth = L * 0.04; c.lineCap = 'round';
    for (const x of [-0.12, 0.04, 0.2]) { c.beginPath(); c.moveTo(L * x, -L * 0.22); c.bezierCurveTo(L * (x - 0.06), -L * 0.3, L * (x + 0.06), -L * 0.36, L * x, -L * 0.44); c.stroke(); }
    c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L * 0.34, L * 0.04, L * 0.12, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.035;
    c.beginPath(); c.moveTo(-L * 0.36, -L * 0.14); c.lineTo(L * 0.36, -L * 0.14); c.lineTo(L * 0.3, L * 0.3); c.quadraticCurveTo(L * 0.28, L * 0.4, L * 0.16, L * 0.4); c.lineTo(-L * 0.16, L * 0.4); c.quadraticCurveTo(-L * 0.28, L * 0.4, -L * 0.3, L * 0.3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7a3a2a'; c.beginPath(); c.ellipse(0, -L * 0.14, L * 0.36, L * 0.07, 0, 0, Math.PI * 2); c.fill();
    cara(c, 0, L * 0.1, L * 0.1);
  }
  // un cucurucho de papel con churros dorados y un montoncito de azúcar
  function churros(c, L) {
    c.fillStyle = '#ffd64a'; c.strokeStyle = '#c27a00'; c.lineWidth = L * 0.03; c.lineCap = 'round';
    [-0.16, 0, 0.16].forEach((x, k) => { c.save(); c.translate(L * x, -L * 0.06); c.rotate((k - 1) * 0.18); c.beginPath(); c.roundRect(-L * 0.06, -L * 0.34, L * 0.12, L * 0.46, L * 0.05); c.fill(); c.stroke(); c.restore(); });
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84';
    c.beginPath(); c.moveTo(-L * 0.3, -L * 0.04); c.lineTo(L * 0.3, -L * 0.04); c.lineTo(L * 0.18, L * 0.42); c.lineTo(-L * 0.18, L * 0.42); c.closePath(); c.fill(); c.stroke();
    cara(c, 0, L * 0.16, L * 0.09);
  }
  const PINTA = { 'of-fundador': medalla, 'of-sin-anuncios': tele, 'of-cafe': taza, 'of-churros': churros };
  const hay = clave => Object.prototype.hasOwnProperty.call(PINTA, clave);
  // `clave` centrada en (cx, cy) dentro de `lado`: la imagen de Yoshi si ya cargó; si no, el repuesto por código
  function pinta(c, clave, cx, cy, lado) {
    if (typeof ppDibujaEn === 'function' && ppDibujaEn(c, clave, cx, cy, lado, true)) return;
    if (!hay(clave)) return;
    c.save(); c.translate(cx, cy); PINTA[clave](c, lado); c.restore();
  }
  const cache = new Map();
  // una imagen en HTML: la de Yoshi (ppIcono) o el repuesto pintado en un lienzo y guardado (uno por clave y tamaño)
  function icono(clave, px) {
    if (typeof PP_IMG !== 'undefined' && PP_IMG[clave]) return ppIcono(clave, px);
    const k = clave + ':' + px;
    if (!cache.has(k)) {
      const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(px * d);
      cv.width = W; cv.height = W;
      const c = cv.getContext('2d'); c.scale(d, d); pinta(c, clave, px / 2, px / 2, px);
      cache.set(k, cv.toDataURL('image/png'));
    }
    return `<img class="pp-ico" data-i="${clave}" src="${cache.get(k)}" alt="" style="width:${px}px;height:${px}px">`;
  }
  return { hay, pinta, icono };
})());
const ppApoyoPinta = PP_APOYO_DIBUJO.pinta, ppApoyoIcono = PP_APOYO_DIBUJO.icono;

;
// Fans of Pop · EL RELIEVE DE LA BANDEJA (tarea #110, Daniel 19-11-2026): con el botón de silicona, la bandeja plana no casaba
// con él. En los mundos cuyo estilo pide `relieve`, la bandeja (cuadrada o con forma, la de siempre o una comprada) se dibuja
// como el molde de un pop-it de verdad: canto grueso con luz arriba y sombra abajo, y un asiento hundido bajo cada botón.
// Las medidas son datos (PP_RELIEVE) y las cuentas, dominio puro; el dibujo va sobre el lienzo de la bandeja (js/comun/dibujo/bandeja.js).
'use strict';

const PP_RELIEVE = Object.freeze({
  canto: 5,          // píxeles que asoma el canto por debajo
  luz: 3,            // píxeles de luz en el filo de arriba
  asiento: 0.47,     // radio del asiento, en celdas (el botón mide 0,46)
  sombra: 0.06,      // lo que baja la sombra del asiento, en celdas
});
// las casillas con botón: [x, y] del centro de cada una, en celdas (dominio)
function ppRelieveAsientos(mask, n) {
  const sal = [];
  for (let i = 0; i < n * n; i++) if (mask[i]) sal.push([(i % n) + 0.5, Math.floor(i / n) + 0.5]);
  return sal;
}
// el canto: una capa oscura que asoma por debajo del borde y un filo claro por arriba, siguiendo la forma
function ppBandejaCanto(c, T, cs) {
  c.save(); c.globalCompositeOperation = 'destination-over'; c.translate(0, PP_RELIEVE.canto);
  ppBandejaMancha(c, T, cs, cs * 0.68, '#55305f'); c.restore();
  c.save(); c.translate(0, -PP_RELIEVE.luz); c.globalAlpha = 0.45;
  ppBandejaMancha(c, T, cs, cs * 0.635, '#ffffff'); c.restore();
}
// el asiento de cada botón: una sombra redonda algo caída, el aro del molde y un filo de luz abajo a la derecha
function ppBandejaAsientos(c, T, cs) {
  const r = cs * PP_RELIEVE.asiento;
  for (const [x, y] of ppRelieveAsientos(T.mask, T.n)) {
    const cx = x * cs, cy = y * cs;
    c.beginPath(); c.arc(cx, cy + cs * PP_RELIEVE.sombra, r, 0, Math.PI * 2); c.fillStyle = 'rgba(70,25,80,0.22)'; c.fill();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = 'rgba(70,25,80,0.16)'; c.fill();
    c.lineWidth = Math.max(1.5, cs * 0.03); c.lineCap = 'round';
    c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.75); c.strokeStyle = 'rgba(70,25,80,0.3)'; c.stroke();
    c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.05, Math.PI * 0.75); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
  }
}

;
// Fans of Pop · el MARCO del tablero de cada mundo (tarea 854, ADR 428): un marco ancho con el material que pinta Yoshi (arena, algodón, fieltro…)
// y, dentro, las filas de color. Con la bandeja de la tienda puesta, solo cambia el color de las filas; sin ella, las filas son las del mundo
// (`marco.filas`, js/comun/mundos/estilo-mundo.js). Se dibuja por código una vez por tablero y se guarda en un lienzo aparte, como bandeja.js.
// De momento solo se ve en la alfa y en localhost (ppMarcoVale); sin el dibujo del material cargado, sale la bandeja de siempre.
'use strict';
// ¿este mundo lleva marco ahora? Solo en la alfa y en localhost, y con el dibujo del material ya cargado (el de tu mundo y el siguiente van en la primera tanda; si aún no ha llegado, el tablero sale como siempre y cambia al llegar)
const ppMarcoVale = estilo => !!(estilo && estilo.marco && (ppEsPruebas() || estilo.marcoAbierto) && PP_IMG[estilo.marco.img]);
const PP_MARCO_RADIO = Object.freeze({ fuera: 0.84, material: 0.78, dentro: 0.57, filas: 0.52 });   // radios de las manchas, en celdas

// los radios de las manchas para celdas de `cs` px. El marco sobresale del tablero (radio - 0.5) celdas por cada lado: con celdas grandes (Memoria, 3x3)
// se salía de la pantalla y de su lienzo (margen de 40), y salía cortado (tarea 901). Se limita a MARCO_SOBRA px y las capas se juntan en la misma proporción
const PP_MARCO_SOBRA = 34;
function ppMarcoRadios(cs) {
  const k = Math.min(1, PP_MARCO_SOBRA / ((PP_MARCO_RADIO.fuera - 0.5) * cs));
  return Object.fromEntries(Object.entries(PP_MARCO_RADIO).map(([n, r]) => [n, 0.5 + (r - 0.5) * k]));
}
// los colores de las filas: los de la bandeja puesta (si no es la de siempre) o los del mundo
function ppMarcoFilas(marco) {
  const B = ppBandejaActual();
  return B.filas ? B.filas.map(([h, s, l]) => `hsl(${h} ${s}% ${l}%)`) : marco.filas;
}
function ppBandejaMarco(c, T, g, marco) {
  const img = PP_IMG[marco.img];
  if (!img) { ppBandeja(c, T, g, null, false); return; }   // el material aún no ha llegado: la bandeja de siempre
  const B = ppBandejaActual(), clave = [T.n, T.mask.join(''), marco.img, B.id].join(':');   // las filas y el reflejo salen de la bandeja puesta
  if (!T._marco || T._marco.clave !== clave) T._marco = { clave, cv: ppHazBandejaMarco(T, g, marco, img, ppMarcoFilas(marco), !!B.lujo) };
  const m = 40;
  c.imageSmoothingEnabled = true; c.drawImage(T._marco.cv, g.x - m, g.y - m, g.lado + m * 2, g.lado + m * 2);
}
// una pieza del lienzo recortada a la mancha de radio `radio`
function ppMarcoRecorte(g, m, esc, T, radio, pinta) {
  const [pieza, p] = ppBandejaLienzo(g, m, esc), [mascara, mk] = ppBandejaLienzo(g, m, esc);
  ppBandejaMancha(mk, T, g.celda, g.celda * radio, '#000', true);
  pinta(p);
  p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(mascara, 0, 0);
  return pieza;
}
function ppHazBandejaMarco(T, g, marco, img, filas, lujo) {
  const m = 40, esc = 2, cs = g.celda, R = ppMarcoRadios(cs), W = g.lado + m * 2;
  const [cv, c] = ppBandejaLienzo(g, m, esc);
  c.save(); c.translate(0, 7); c.globalAlpha = 0.35; ppBandejaMancha(c, T, cs, cs * R.fuera, '#3a2a1a', true); c.restore();   // sombra
  ppBandejaMancha(c, T, cs, cs * R.fuera, marco.borde, true);
  const material = ppMarcoRecorte(g, m, esc, T, R.material, p => p.drawImage(img, -m, -m, W, W));
  const dentro = ppMarcoRecorte(g, m, esc, T, R.filas, p => {
    ppBandejaFranjas(p, T, g, m, y => filas[y % filas.length]);
    p.globalAlpha = 0.2; p.drawImage(img, -m, -m, W, W); p.globalAlpha = 1;   // un poco del material también en las filas
    if (lujo) ppBandejaReflejo(p, g, m);
  });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(material, 0, 0); c.restore();
  ppBandejaMancha(c, T, cs, cs * R.dentro, marco.borde, true);   // el borde de las filas
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dentro, 0, 0); c.restore();
  return cv;
}

;
// Fans of Pop · el camino de Yoshi en el mapa (tarea 324, js/comun/dibujo/yoshi-nuevo.js): en los 7 mundos que lo tienen,
// la carretera se pinta con su suelo, salen sus adornos entre los niveles y cada nivel es su plataforma (la del jefe, la de «VS»).
// Si el dibujo aún no ha llegado, devuelve null o false y js/comun/camino/mapa.js pinta lo de siempre.
'use strict';
// el suelo del camino del mundo (su imagen), o null si no toca
function ppCaminoSuelo(fondo) {
  const w = PP_YOSHI.camino(fondo);
  if (!w) return null;
  PP_YOSHI.pide(fondo);
  return PP_IMG['cm-' + w + '-suelo'] || null;
}
// la carretera con el suelo de Yoshi: un borde y el dibujo repetido, que baja con la cámara
// `pixel`: el suelo de un mundo píxel (64 px): más grande y sin suavizado, para que se vean sus cuadraditos
function ppCaminoCarretera(c, tramo, suelo, borde, pixel = false) {
  tramo(54, borde);
  const pat = c.createPattern(suelo, 'repeat'), s = pixel ? 2 : 0.5;
  const [dx, dy] = ppCamino().corre(PP_MAPA.cam, PP_PASO);
  pat.setTransform(new DOMMatrix().scale(s).translateSelf(dx / s, dy / s));
  c.imageSmoothingEnabled = !pixel;
  tramo(44, pat);
}
// los adornos entre niveles (PP_YOSHI.adorno dice cuáles), con su sombra y un balanceo suave
function ppCaminoAdornos(c, fondo, N, t) {
  const w = PP_YOSHI.camino(fondo);
  for (let i = 0; i < N; i++) {
    const a = PP_YOSHI.adorno(i); if (!a) continue;
    const sitio = ppCamino().adorno(i, PP_MAPA.cam, PP_PASO, a.aparte), [ax, ay] = sitio;
    if (!ppCamino().seVe(sitio, 70)) continue;
    c.save(); c.globalAlpha = 0.18; c.fillStyle = '#3a2040';
    c.beginPath(); c.ellipse(ax, ay + a.lado * 0.42, a.lado * 0.36, a.lado * 0.09, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.translate(ax, ay + a.lado * 0.45); c.rotate(Math.sin(t * 1.6 + i * 1.3) * 0.05); if (a.gira) c.scale(-1, 1);
    ppDibujaEn(c, 'cm-' + w + '-adorno-' + a.n, 0, -a.lado * 0.45, a.lado, true); c.restore();
  }
}
// la plataforma de un nivel, movida para que el centro de su cara caiga en (x, y), donde va el número; false si no la hay
function ppCaminoPlataforma(c, fondo, jefe, x, y, lado) {
  const w = PP_YOSHI.camino(fondo), pk = w + (jefe ? '-vs' : '-nivel');
  if (!w || !PP_IMG['cm-' + pk]) return false;
  const [dx, dy] = PP_YOSHI.cara[pk] || [0, 0];
  return !!ppDibujaEn(c, 'cm-' + pk, x - dx * lado, y - dy * lado, lado, true);
}

;
// Fans of Pop · los niveles del camino que aún no se pueden jugar (tarea 901, pedido de Pepins el 16-12): ya no son transparentes (se veía la
// punta de la línea del camino por dentro); salen OPACOS, en un pastel más apagado, con el candado de peluche de su mundo
// (tarea 936: img-liso/cd-<mundo>.png, herramientas/comfyui/pop/preparar_candados.py). Se siguen sin poder jugar (la regla
// es la de siempre: PP_FICHA_REGLA.toque en mapa.js; esto solo cambia cómo se ven).
'use strict';
const PP_BLOQUEADO = (() => {
  let cv = null;   // un lienzo aparte, el mismo para todos (cada nivel se pinta, se lava y se pega al momento)
  const LAVADO = 'rgba(255,236,244,0.5)';   // el velo pastel: blanco rosado, ni gris ni lila
  const GRANDE = 1.75;  // el dibujo del mundo va algo más grande que el de código, para que se distinga en el móvil
  // `dibuja(o)` pinta el nivel en `o` como si fuera el lienzo `c`; se lava y se pega en (x, y), opaco
  function pinta(c, x, y, lado, dibuja) {
    const k = c.getTransform().a, W = Math.ceil(lado * k);   // a: la escala total de `c` (pantalla y dpr)
    if (!cv) cv = document.createElement('canvas');
    if (cv.width !== W) { cv.width = W; cv.height = W; }
    const o = cv.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, W);
    o.setTransform(k, 0, 0, k, W / 2 - x * k, W / 2 - y * k); o.imageSmoothingEnabled = false;
    dibuja(o);
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.fillStyle = LAVADO; o.fillRect(0, 0, W, W); o.globalCompositeOperation = 'source-over';
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(cv, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  const pedidos = new Set();   // los candados de mundo ya pedidos: cada uno se baja la primera vez que se ve su mundo
  function dibujoDeMundo(fondo) {
    if (!fondo || typeof PP_IMG === 'undefined') return null;
    const k = 'cd-' + fondo.replace('fondo-', '');
    if (!PP_IMG[k] && !pedidos.has(k)) {
      pedidos.add(k);
      ppCargaUna(k, ppDibujoRuta(k), () => new Image()).then(ok => { if (!ok) console.warn('Pop: no llegó el candado ' + k + '; se pinta el de repuesto'); });
    }
    return PP_IMG[k] || null;
  }
  // el candado del mundo de `fondo`, centrado en (x, y); mientras no llega su dibujo (o si no tiene), el de código. `s` es el ancho del de código
  function candado(c, x, y, s, fondo) {
    const im = dibujoDeMundo(fondo);
    if (!im) { repuesto(c, x, y, s); return; }
    const lado = s * GRANDE;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  // el candadito: cuerpo ámbar con cara de sueño y el arco blanco; `s` es su ancho
  function repuesto(c, x, y, s) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.lineWidth = s * 0.16; c.strokeStyle = '#7a4a2a'; c.beginPath(); c.arc(0, -s * 0.12, s * 0.27, Math.PI, 0); c.stroke();   // el arco, con su contorno
    c.lineWidth = s * 0.08; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -s * 0.12, s * 0.27, Math.PI, 0); c.stroke();
    c.fillStyle = '#ffb347'; c.strokeStyle = '#7a4a2a'; c.lineWidth = s * 0.07;
    c.beginPath(); c.roundRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.62, s * 0.16); c.fill(); c.stroke();
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.arc(-s * 0.15, s * 0.14, s * 0.05, 0, Math.PI * 2); c.arc(s * 0.15, s * 0.14, s * 0.05, 0, Math.PI * 2); c.fill();   // los ojitos
    c.lineWidth = s * 0.05; c.beginPath(); c.arc(0, s * 0.2, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();   // la sonrisa
    c.restore();
  }
  return Object.freeze({ pinta, candado, dibujoDeMundo });
})();

;
// Fans of Pop · NIVEL DORADO SORPRESA, las reglas (tarea 966, ADR 459): unos días sale y otros no; cuando sale, uno de tus últimos niveles
// normales ya ganados (fácil, sin jefes ni duelos) se pone dorado y ganarlo ese día da el doble de su premio, una sola vez. Dominio puro:
// el día (AAAA-MM-DD) y los niveles ganados entran por parámetro; lo conecta js/comun/camino/dorado-juego.js.
'use strict';
const PP_DORADO_R = (() => {
  const CADA = 2, ULTIMOS = 5, MINIMO = 3;   // sale un día de cada dos (de media), entre los 5 últimos, con 3 ganados como poco
  // un número repartido a partir de un texto (FNV-1a y una mezcla final, para que dos días seguidos no alternen)
  const mezcla = texto => {
    let h = 2166136261;
    for (let k = 0; k < texto.length; k++) h = Math.imul(h ^ texto.charCodeAt(k), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const sale = dia => mezcla(dia) % CADA === 0;
  // `ganados`: [{ g, jefe, dificil }], del más antiguo al más nuevo
  const candidatos = ganados => ganados.filter(n => !n.jefe && !n.dificil).slice(-ULTIMOS).map(n => n.g);
  // lo de hoy: { dia, g, cobrado } o null. `guardado`: lo de la última vez; `niveles()`: los candidatos (solo se pide si hace falta).
  // Un reloj atrasado (guardado de un día posterior) no saca otro; `forzado` (panel DEV) sale aunque hoy no tocara.
  function delDia(guardado, hoy, niveles, forzado = false) {
    if (guardado && guardado.dia >= hoy) return guardado.dia === hoy ? guardado : null;
    if (!forzado && !sale(hoy)) return null;
    const ids = niveles();
    if (ids.length < MINIMO) return null;
    return { dia: hoy, g: ids[mezcla('nivel ' + hoy) % ids.length], cobrado: false };
  }
  // el doble de lo que daría ese nivel ganado por primera vez con esas estrellas
  const premio = (estrellas, cfg) => (cfg.nivel + estrellas * cfg.estrella) * 2;
  return Object.freeze({ CADA, ULTIMOS, MINIMO, sale, candidatos, delDia, premio });
})();
if (typeof module !== 'undefined') module.exports = PP_DORADO_R;

;
// Fans of Pop · NIVEL DORADO SORPRESA en el juego (tarea 966, ADR 459): qué nivel está dorado hoy, su cobro al ganarlo, y lo que se ve en
// el camino (el aura y el cartel «x2» de su burbuja y el botón que lleva a él). Las reglas, en js/comun/camino/dorado-reglas.js.
// De momento solo en la alfa y en localhost (ppEsPruebas). SAVE.dorado: lo de hoy; SAVE.devDorado: el día forzado desde el panel DEV.
'use strict';
const PP_DORADO = (() => {
  // los niveles fáciles ganados, del primero al último
  function ganados() {
    const lista = [];
    for (let m = 0; m <= ppMundoActual() && m < PP_MUNDOS.length; m++) {
      const ini = ppInicioMundo(m);
      for (let g = ini; g < ini + ppVaPor(m, 0); g++) lista.push({ g, jefe: ppEsJefe(g), dificil: ppEsDificil(g, 0) });
    }
    return lista;
  }
  const sigueGanado = g => { const [m, l] = ppMundoDe(g); return ppVaPor(m, 0) >= l; };   // tras «empezar de nuevo» puede no estarlo
  // el dorado de hoy sin cobrar, o null
  function hoy() {
    if (!ppEsPruebas() || !PP_P) return null;
    const dia = ppHoy(), e = PP_DORADO_R.delDia(SAVE.dorado, dia, () => PP_DORADO_R.candidatos(ganados()), SAVE.devDorado === dia);
    if (!e || e.cobrado) return null;
    if (e !== SAVE.dorado) { SAVE.dorado = e; ppGuarda(); }
    return sigueGanado(e.g) ? e : null;
  }
  const es = (g, dif) => { if (dif) return false; const e = hoy(); return !!e && e.g === g; };
  // al ganar un nivel (ppSalaHecha): si era el dorado, el doble al monedero y al premio de la victoria
  function alGanar(T) {
    if (!es(T.d.g, T.d.dif)) return;
    const monedas = PP_DORADO_R.premio(T.estrellas, PP_CFG.monedas);
    SAVE.dorado = { ...SAVE.dorado, cobrado: true };
    T.premio.monedas += monedas; T.premio.dorado = monedas;
    SAVE.monedas += monedas; ppGuarda();
  }
  // panel DEV: hoy sale, aunque no tocara o ya se hubiera cobrado
  function fuerza() {
    SAVE.devDorado = ppHoy(); SAVE.dorado = null; ppGuarda();
    return hoy() ? '' : tr('Hacen falta 3 niveles normales ganados');
  }

  /* ---------- en el lienzo del camino ---------- */
  // detrás de la burbuja: un halo y rayos dorados que giran
  function detras(c, x, y, r, t) {
    c.save(); c.translate(x, y);
    const halo = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.9);
    halo.addColorStop(0, 'rgba(255,214,64,0.95)'); halo.addColorStop(1, 'rgba(255,214,64,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(0, 0, r * 1.9, 0, Math.PI * 2); c.fill();
    c.rotate(t * 0.6); c.fillStyle = 'rgba(255,236,140,0.85)';
    for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.2, -r * 1.75); c.lineTo(r * 0.2, -r * 1.75); c.closePath(); c.fill(); }
    c.restore();
  }
  function destello(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
    c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
  }
  // delante: el aro dorado, tres destellos y el cartel «x2» al lado
  function delante(c, x, y, r, t) {
    c.save();
    c.lineWidth = 9; c.strokeStyle = '#e8a200'; c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#ffe36a'; c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fff';
    [[-r, -r * 0.7], [r * 0.95, r * 0.35], [-r * 0.6, r * 0.95]].forEach(([dx, dy], k) => destello(c, x + dx, y + dy, 6 + 8 * Math.abs(Math.sin(t * 3 + k * 2))));
    const px = x + r + 22, py = y - r * 0.55, s = 1 + Math.sin(t * 5) * 0.07;
    c.translate(px, py); c.rotate(0.16); c.scale(s, s);
    c.fillStyle = '#ff5a5f'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 27, 0, Math.PI * 2); c.stroke(); c.fill();
    ppTexto(c, 'x2', 0, 2, 32, '#fff', 'center', '#a3161c');
    c.restore();
  }
  // lleva la cámara al nivel dorado, cambiando de mundo o de modo si hace falta
  function ve(g) {
    const [m, l] = ppMundoDe(g), i = Math.max(0, l - 2);   // la cámara, un nivel por debajo
    PP_CARGA.cuando(PP_CARGA.deMundo(m), () => {
      if (PP_MAPA.m !== m || PP_MAPA.dif) { ppMapaVer(m, 0); PP_MAPA.cam = i; }
      PP_MAPA.obj = i;
    });
  }
  let estrella = null;   // la estrella de Yoshi (ic-dorado), pedida la primera vez que sale el botón
  function pintaEstrella(c, x, y, lado) {
    if (!estrella) { estrella = new Image(); estrella.src = ppDibujoRuta('ic-dorado'); }
    if (estrella.complete && estrella.naturalWidth) c.drawImage(estrella, x - lado / 2, y - lado / 2, lado, lado);
  }
  // el botón dorado bajo el título: dice que hoy hay nivel dorado y lleva a él
  function chip(c, y, t, cx = ppCamino().cx, escala = 1) {
    const e = hoy();
    if (!e) return;
    const w = 270, h = 52, x0 = cx - w / 2, s = (1 + Math.sin(t * 4) * 0.03) * escala;
    c.save(); c.translate(cx, y); c.scale(s, s); c.translate(-cx, -y);
    const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#ffe870'); gr.addColorStop(1, '#ffb400');
    c.fillStyle = gr; c.strokeStyle = '#b56a00'; c.lineWidth = 4; c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
    pintaEstrella(c, x0 + 12, y, 62); pintaEstrella(c, x0 + w - 12, y, 62);
    ppTexto(c, tr('¡NIVEL DORADO!'), cx, y + 2, 27, '#fff', 'center', '#8a4b00');
    c.restore();
    PP_BOTONES_MAPA.push({ caja: [cx - (w * escala) / 2, y - (h * escala) / 2, w * escala, h * escala], f: () => ve(e.g) });
    ppTutorial('dorado');
  }
  return Object.freeze({ hoy, es, alGanar, fuerza, detras, delante, chip });
})();

;
// Fans of Pop · LA BARRA DE COMPAÑEROS DEL CAMINO (tarea 737, opción 3 «cartitas» que eligió Pepins el 09-12-2026): bajo la barra de corazones,
// una franja amarilla con una cartita de color por hueco del equipo (el compañero y su nombre) y un + en los huecos libres; tocar cualquiera
// abre tu equipo. La llama ppPintaMapa (js/comun/camino/mapa.js) en cada fotograma, solo con el equipo abierto y algún compañero puesto.
'use strict';
const PP_CAMINO_EQUIPO = Object.freeze({ alto: 66, carta: [54, 56], paso: 70,
  colores: ['#ff6ec7', '#38c6e0', '#ffb02e', '#7ad35a', '#ff8a2a'], fondos: ['#ffd9ee', '#d4f5fb', '#fff0c9', '#e4f8d6', '#ffe1c8'], giros: [-4, 3, -2, 4, -3] });
// la cartita k: torcida un poco, con su marco de color; dentro, el compañero o un +
function ppCaminoCarta(c, k, id, x, y, t) {
  const K = PP_CAMINO_EQUIPO, [w, h] = K.carta, col = K.colores[k % 5];
  c.save(); c.translate(x, y); c.rotate((K.giros[k % 5] * Math.PI) / 180);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.roundRect(-w / 2 - 4, -h / 2, w + 8, h + 8, 14); c.fill();
  if (id) { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, K.fondos[k % 5]); c.fillStyle = g; }
  else c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill();
  c.lineWidth = id ? 5 : 3; c.strokeStyle = id ? col : '#ffc93a'; c.stroke();
  if (id) { ppSlimeRepuestoOImagen(c, id, 0, -2, 18, t, 1); ppTrajePinta(c, id, 0, -2, 18 * 2.1); }
  else ppTexto(c, '+', 0, 1, 34, '#e09a00', 'center', '#fff');
  c.restore();
  if (!id) return;
  const d = ppSlimeDe(id), nombre = tr((d && d.nombre) || id);
  c.font = `700 ${Math.round(13 * PP_LETRA)}px ${PP_FUENTE}`;
  const ancho = Math.min(K.paso - 2, c.measureText(nombre).width + 12);
  c.fillStyle = col; c.beginPath(); c.roundRect(x - ancho / 2, y + h / 2 - 9, ancho, 19, 9.5); c.fill();
  ppTextoCabe(c, nombre, x, y + h / 2 + 0.5, 13, ancho - 8, '#fff', col);
}
// la franja entera; arriba: donde empieza (bajo la barra de corazones). Devuelve los toques (abren tu equipo)
function ppPintaEquipoCamino(c, eq, huecos, arriba, t) {
  const K = PP_CAMINO_EQUIPO, y = arriba + K.alto / 2, { cx, franja: F } = ppCamino();
  c.fillStyle = 'rgba(194,122,0,0.35)'; c.beginPath(); c.roundRect(F.x, arriba + 4, F.w, K.alto, 22); c.fill();
  const g = c.createLinearGradient(0, arriba, 0, arriba + K.alto); g.addColorStop(0, '#fff8dc'); g.addColorStop(1, '#ffe9a6');
  c.fillStyle = g; c.beginPath(); c.roundRect(F.x, arriba, F.w, K.alto, 22); c.fill();
  c.lineWidth = 4; c.strokeStyle = '#ffc93a'; c.beginPath(); c.roundRect(F.x + 2, arriba + 2, F.w - 4, K.alto - 4, 20); c.stroke();
  const toques = [];
  for (let k = 0; k < huecos; k++) {
    const x = cx + (k - (huecos - 1) / 2) * K.paso;
    ppCaminoCarta(c, k, eq[k], x, y, t);
    toques.push({ x, y, r: 30, f: () => { play('select'); ppVentanaCompaneros('equipo'); } });
  }
  return toques;
}

;
// Fans of Pop · MAPA: el camino de un mundo (como los juegos de niveles: una carretera que serpentea con un nivel en cada
// burbuja). Arriba, el mundo con flechas para ir a los ya abiertos y, si su jefe está ganado, el interruptor NORMAL/DIFÍCIL
// (el difícil se pinta de noche). Abajo, los corazones con el reloj del siguiente, las estrellas, las monedas y el equipo.
// Se arrastra para ver los niveles pasados; tocar uno ya pasado lo repite (para sacar más estrellas); antes sale su ficha (js/comun/mundos/ficha-nivel.js).
'use strict';
const PP_MAPA = { cam: null, obj: 0, m: null, dif: false, toque: null };
const PP_PASO = 128;   // distancia entre niveles
let PP_NODOS_MAPA = [], PP_BOTONES_MAPA = [];
function ppNivelPos(i) { return ppCamino().nodo(i, PP_MAPA.cam, PP_PASO); }   // dónde va cada nivel: js/comun/disposicion/disposicion-camino-reglas.js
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
  const K = ppCamino();
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5a64c8'; c.fillRect(0, 0, K.ancho, K.alto);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(16,20,64,0.32)'; c.fillRect(0, 0, K.ancho, K.alto);
  for (let k = 0; k < 28; k++) {
    const [x, y] = K.estrella(k), a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + k * 2.3)), s = 3 + (k % 3) * 2;
    c.globalAlpha = a; c.fillStyle = k % 4 ? '#fff6c8' : '#ffd1ec';
    c.beginPath(); c.moveTo(x, y - s * 2); c.quadraticCurveTo(x, y, x + s * 2, y); c.quadraticCurveTo(x, y, x, y + s * 2); c.quadraticCurveTo(x, y, x - s * 2, y); c.quadraticCurveTo(x, y, x, y - s * 2); c.fill();
  }
  c.restore();
}
// el fondo ROJO de la pesadilla: el mismo dibujo teñido de rojo oscuro, con chispas que suben como brasas
function ppRojo(c, t) {
  const K = ppCamino();
  c.save();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#e04050'; c.fillRect(0, 0, K.ancho, K.alto);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(70,0,12,0.38)'; c.fillRect(0, 0, K.ancho, K.alto);
  for (let k = 0; k < 26; k++) {
    const [x, y] = K.brasa(k, t), s = 2 + (k % 3);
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
  if (!dif && ppPendiente(m)) ppBanderin(c, x, y - ppCamino().banderin(r), t);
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
  const lista = PP_P.pendientes || [], late = 1 + Math.abs(Math.sin(t * 5)) * 0.18, T = ppCamino().titulo;
  const pinta = ({ x, y }) => {
    c.save(); c.translate(x, y); c.scale(late, late);
    c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fillStyle = '#ff8a2a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, '!', 0, 1, 22, '#fff', 'center', '#c2510a');
    c.restore();
  };
  if (m > 0 && lista.some(k => k < m)) pinta(T.avisoAtras);
  if (lista.some(k => k > m)) pinta(T.avisoAdelante);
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
  const fondo = PP_YOSHI.fondoMapa(M.fondo);   // el del mundo, o el de un mundo píxel en pruebas (panel DEV)
  if (PP_MAPA.cam === null) ({ cam: PP_MAPA.cam, obj: PP_MAPA.obj } = PP_FICHA_REGLA.camara(va, N));   // un nivel por debajo del tuyo (js/comun/mundos/ficha-nivel-reglas.js)
  PP_MAPA.cam += (PP_MAPA.obj - PP_MAPA.cam) * (PP_MAPA.toque ? 0.5 : 0.08);   // la cámara sube sola hasta el nivel que toca
  ppPintaFondo(c, fondo, t, dif);   // difícil, de noche; pesadilla, en rojo (ppPintaFondo)
  const suelo = ppCaminoSuelo(fondo);   // el camino de Yoshi, si el mundo lo tiene (js/comun/camino/mapa-camino.js)
  ppMapaCarretera(c, fondo, suelo, dif, N);
  PP_CAMINO_VIDA.detras(c, m, dif, N, t, !!suelo);   // la moneda escondida de un mundo píxel, detrás de su adorno (js/comun/camino/camino-vida.js, tarea 719)
  if (suelo) ppCaminoAdornos(c, fondo, N, t);
  PP_NODOS_MAPA = []; PP_BOTONES_MAPA = [];
  const vista = { m, dif, M, inicio, va, N, fondo, suelo, est: ppEstDe(dif) };
  ppMapaNiveles(c, vista, t);
  PP_CAMINO_VIDA.encima(c, m, dif, va, t);   // en un mundo píxel: compañero, lucecitas y cuadraditos (tareas 718 a 721)
  ppPintaAmigosMapa(c, m, dif, t);   // las caras de los amigos junto a su nivel, solo en fácil (js/comun/camino/mapa-amigos.js)
  ppMapaTitulo(c, m, dif, P.estrellas, actual);
  ppAvisoFlechas(c, m, t);   // un «!» en la flecha que lleva a un jefe pendiente
  ppMapaBotonesTitulo(c);
  if (ppDifAbierto(m)) ppMapaSelector(c, m, dif);
  ppMapaChips(c, m, t);
  const abajo = ppMapaPie(c, dif, t);
  PP_CAMINO_VIDA.arriba(c, t, { arriba: ppCamino().libreArriba(ppDifAbierto(m)), abajo: abajo.libre });   // el bocadillo y los «+monedas», encima de las barras; los toques, solo entre ellas
  PP_FICHA.pintaMapa(c, t, { m, inicio, va, N, abajo: abajo.libre });   // el botón MI NIVEL y el aviso de un nivel cerrado (js/comun/mundos/ficha-nivel.js, tarea 447)
  ppPintaAdelanto(c, t);   // encima de todo: el cartel de un amigo que te ha adelantado (tarea 384, js/comun/amigos/amigos-adelanta-juego.js)
}
// los retos del mundo y, si hoy hay nivel dorado, el botón que lleva a él
function ppMapaChips(c, m, t) {
  const K = ppCamino(), sel = ppDifAbierto(m), y = K.chips(sel, !!ppRetosDe(m)), x = K.chipsX(sel);
  ppRetosChipMapa(c, m, y.retos, x.retos);   // bajo el título y el selector de modo (js/comun/retos/retos-vista.js, tarea #152)
  PP_DORADO.chip(c, y.dorado, t, x.dorado, K.escalaDorado);
}
// la carretera: borde rosa, centro blanco y puntitos de colores (o la de Yoshi)
function ppMapaCarretera(c, fondo, suelo, dif, N) {
  const pes = dif === 2;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const tramo = (ancho, color, dash) => { c.beginPath(); c.setLineDash(dash || []); for (let i = 0; i < N; i++) { const [x, y] = ppNivelPos(i); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = ancho; c.strokeStyle = color; c.stroke(); };
  if (suelo) ppCaminoCarretera(c, tramo, suelo, ppMapaTinta(dif, '#c8323c', '#8a8ff0', PP_YOSHI.filo(fondo) || 'rgba(255,255,255,0.9)'), PP_YOSHI.esPixel('cm-' + PP_YOSHI.camino(fondo) + '-suelo'));   // el filo, del color de su suelo
  else { tramo(46, ppMapaTinta(dif, '#c8323c', '#8a8ff0', '#ff9ccf')); tramo(34, pes ? '#ffe6e0' : '#fffaf2'); tramo(8, ppMapaTinta(dif, '#ff8a8a', '#c8ccff', '#ffd1ec'), [2, 22]); }
  c.restore();
}
// el color según el modo: pesadilla, difícil o fácil
const ppMapaTinta = (dif, pesadilla, dificil, facil) => (dif === 2 ? pesadilla : dif ? dificil : facil);
// las burbujas de los niveles, de arriba abajo; con la ficha de nivel, los cerrados también se tocan: avisan de cuál pasar antes (js/comun/mundos/ficha-nivel.js)
function ppMapaNiveles(c, v, t) {
  for (let i = v.N - 1; i >= 0; i--) {
    const pos = ppNivelPos(i);
    if (ppCamino().seVe(pos, 90)) ppMapaNivel(c, v, i, pos, t);
  }
}
function ppMapaNivel(c, v, i, [x, y], t) {
  const g = v.inicio + i, aqui = i === v.va;
  const n = { i, g, x, y, aqui, hecho: i < v.va, jefe: ppEsJefe(g), dificil: ppEsDificil(g, v.dif) };
  n.r = (n.jefe ? 60 : 46) * (aqui ? 1 + Math.sin(t * 5) * 0.06 : 1);
  n.oro = PP_DORADO.es(g, v.dif);   // el nivel dorado sorpresa de hoy (js/comun/camino/dorado-juego.js, tarea 966)
  ppMapaBurbuja(c, v, n, t);
  ppMapaDebajo(c, v, n, t);
  if (aqui) ppMano(c, x, y, t);
  PP_NODOS_MAPA.push({ x, y, r: n.r + 26, g, dif: v.dif, i, cerrado: PP_FICHA_REGLA.toque(i, v.va) === 'cerrado' });
}
function ppMapaBurbuja(c, v, n, t) {
  const { x, y, r, oro } = n;
  const nodo = o => ppMapaNodo(o, v, n, t);   // la burbuja del nivel en el lienzo `o` (el mismo c, o el aparte de los bloqueados)
  if (oro) PP_DORADO.detras(c, x, y, r, t);
  if (n.i > v.va) { PP_BLOQUEADO.pinta(c, x, y, r * 3.4, nodo); PP_BLOQUEADO.candado(c, x + r * 0.62, y + r * 0.58, r * 0.78, v.fondo); }   // opaco, en pastel y con candado (js/comun/camino/mapa-bloqueado.js, tareas 901 y 936)
  else nodo(c);
  if (oro) PP_DORADO.delante(c, x, y, r, t);
}
function ppMapaNodo(o, v, n, t) {
  const { i, x, y, r, jefe } = n;
  o.save();
  if (n.aqui) { o.beginPath(); o.arc(x, y, r + 14 + Math.sin(t * 5) * 4, 0, Math.PI * 2); o.fillStyle = 'rgba(255,255,255,0.7)'; o.fill(); }
  const col = jefe || n.oro ? 'amarillo' : PP_COLORES[i % PP_COLORES.length], sp = 'b-' + col + (n.hecho ? '-abajo' : '-arriba');
  const placa = v.suelo && ppCaminoPlataforma(o, v.fondo, jefe, x, y, r * 2.3);   // la plataforma de Yoshi (js/comun/camino/mapa-camino.js)
  if (!placa && !ppDibujaEn(o, sp, x, y, r * 2.3, true)) { o.beginPath(); o.arc(x, y, r, 0, Math.PI * 2); o.fillStyle = ppColorBurbuja(i % 6, 1); o.fill(); o.lineWidth = 4; o.strokeStyle = '#7a4a8a'; o.stroke(); }
  if (jefe) ppPintaJefeCamino(o, v.m, x, y, t);
  else ppTexto(o, String(n.g + 1), x, y + 2, 46, '#fff', 'center', n.dificil || v.dif ? '#3a3a9a' : '#7a4a8a');
  o.restore();
}
// debajo de un nivel: las estrellas ganadas, o lo que hay en él
function ppMapaDebajo(c, v, n, t) {
  const { i, g, x, y, r } = n;
  if (n.hecho) for (let k = 0; k < 3; k++) ppEstrella(c, x - 30 + k * 30, y + r + 10, 26, k < (v.est[g] || 0));
  else if (n.jefe) ppEtiquetaJefe(c, v.m, v.dif, x, y, r, t);
  else if (!v.dif && v.M.amigos.includes(i + 1)) ppTexto(c, tr('¡Amigo!'), x, y + r + 12, 22, '#ff6ec7', 'center', '#fff');
  else if (n.dificil) ppTexto(c, tr('Difícil'), x, y + r + 12, 22, '#c43a84', 'center', '#fff');
}
// arriba: el mundo, con flechas a los otros mundos abiertos
function ppMapaTitulo(c, m, dif, estrellas, actual) {
  const T = ppCamino().titulo, M = PP_MUNDOS[m];
  c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(T.caja.x, T.caja.y, T.caja.w, T.caja.h, 24); c.fill();
  ppTitulo(c, tr('Mundo {n}', { n: m + 1 }), T.mundo.x, T.mundo.y, 40);
  // el nombre del mundo con la estrella al lado (tarea #373: sube de la barra de abajo)
  const nombre = tr(M.nombre) + (dif === 2 ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : '');
  PP_MAPA.estrella = ppBarraNombreMundo(c, nombre, T.nombreY, ppMapaTinta(dif, '#8a1020', '#3a3a9a', '#c43a84'), estrellas);
  PP_BOTONES_MAPA.push({ ...T.toque, f: () => ppPresentaMundo(m) });   // radio 48: solo la tarjeta del título, sin pisar el selector de dificultad. Tocar el título vuelve a enseñar la presentación del mundo (tarea #272)
  // las flechas, a los lados del título (la esquina derecha queda libre: el camino ya no tiene pausa, tarea #272)
  if (m > 0) ppMapaFlecha(c, T.atras, -1, m - 1);
  if (m < actual) ppMapaFlecha(c, T.adelante, 1, m + 1);
}
// la flecha que lleva al mundo `a`, con sus dibujos (js/comun/partida/carga-dibujos.js)
function ppMapaFlecha(c, { x, y }, dir, a) {
  ppFlecha(c, x, y, dir);
  PP_BOTONES_MAPA.push({ x, y, r: 34, f: () => PP_CARGA.cuando(PP_CARGA.deMundo(a), () => ppMapaVer(a, false)) });
}
function ppMapaBotonesTitulo(c) {
  const { regiones: R, agenda: A } = ppCamino().titulo;
  ppBotonRegiones(c, R.x, R.y); PP_BOTONES_MAPA.push({ x: R.x, y: R.y, r: 28, f: () => ppVentanaRegiones() });   // el selector de las 10 regiones (js/comun/pantallas/pantalla-regiones.js, tarea #152)
  PP_AGENDA.botonMapa(c, A.x, A.y, { lado: A.lado });   // la agenda de Lola, arriba a la derecha (js/comun/agenda/agenda-juego.js, tarea 588); el librito de Yoshi con contorno rosa, centrado en su hueco, con «Agenda» debajo (Pepins, 09-12-2026, tarea 592)
}
// el selector FÁCIL · DIFÍCIL · PESADILLA (Daniel, 31-10-2026): cada modo sale cuando se abre; el que está cerrado, con candado gris
function ppMapaSelector(c, m, dif) {
  const { x: x0, y, ancho: w } = ppCamino().selector;
  const modos = [[tr('FÁCIL'), '#ff6eb5', '#c43a84'], [tr('DIFÍCIL'), '#4a54c8', '#2a2a7a'], [tr('PESADILLA'), '#c8323c', '#6a0a14']];
  c.fillStyle = 'rgba(255,255,255,0.78)'; c.beginPath(); c.roundRect(x0 - 4, y - 26, w * 3 + 16, 52, 26); c.fill();
  modos.forEach(([txt, col, borde], k) => {
    const x = x0 + k * (w + 4) + w / 2, abierto = k < 2 || ppPesAbierta(m), on = dif === k;
    if (on) { c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - 22, w, 44, 22); c.fill(); }
    ppTexto(c, txt, x, y + 1, 22, on ? '#fff' : abierto ? col : '#b8a8c0', 'center', on ? borde : '#fff');
    if (abierto) PP_BOTONES_MAPA.push({ x, y, r: 56, f: () => { if (dif !== k) ppMapaVer(m, k); } });
  });
}
// abajo: la barra de corazones, monedas y perlas (tarea #373, boceto A de Pepins: una pastilla centrada, js/comun/pantallas/barra-recursos.js) y, con
// amigos, el equipo debajo; encima de la barra fija INICIO · EQUIPO · TIENDA (js/comun/camino/camino-barra.js, tarea #267). La estrella, arriba
function ppMapaPie(c, dif, t) {
  const EM = ppEquipoMapa(dif), conEquipo = ppPrimerosVe('equipo') && EM.eq.length > 0, A = ppCamino().abajo(conEquipo);
  PP_LATERAL.fijaTope(A.tope);   // hasta dónde bajan los botones del lateral derecho (js/comun/tienda/lateral-globo.js, tarea 739)
  ppLolaSuelo(A.tope);
  // con el equipo abierto y amigos en el del modo (js/comun/coleccion/coleccion-juego.js), las cartitas bajo la barra (tarea 737, js/comun/camino/camino-equipo.js)
  if (conEquipo) PP_BOTONES_MAPA.push(...ppPintaEquipoCamino(c, EM.eq, EM.huecos, A.equipo, t));
  const vidas = ppVidas(), S = ppBarraRecursos(c, 'camino', ppCamino().cx, A.barra);
  PP_MAPA.cuentas = [PP_MAPA.estrella, S.monedas, S.perlas];   // adonde vuela el regalo de un estreno (js/comun/pantallas/primeros-pasos-juego.js: la [1], las monedas)
  if (ppPrimerosVe('amigos')) ppMapaAmigosPie(c, vidas, S.corazones, A.buzon);
  PP_BOTONES_MAPA.push({ x: S.mas.x, y: S.mas.y, r: S.mas.r, f: () => ppTienda(null, 'perlas') });
  PP_BOTONES_MAPA.push(...PP_INFINITAS.botones(S));   // con infinitos, los corazones y su etiqueta explican qué son (js/comun/mundos/infinitas.js, tarea 410)
  return A;
}
// en el camino Lola habla por encima de las barras de abajo (corazones, compañeros y menú), sin taparlas; fuera de él vuelve a su sitio
// (ppIrA). Tumbado manda css/apaisado.css
function ppLolaSuelo(tope) {
  const v = (PP_V.H - tope + 8) + 'px';
  if (PP_UI.style.getPropertyValue('--pp-lola-suelo') !== v) PP_UI.style.setProperty('--pp-lola-suelo', v);
}
hook('pp-pantalla', p => { if (p !== 'mapa') PP_UI.style.removeProperty('--pp-lola-suelo'); });
function ppMapaAmigosPie(c, vidas, corazones, yBuzon) {
  ppPintaAvisoBuzon(c, corazones[0].x, yBuzon);   // regalos esperando en el buzón de corazones (js/comun/amigos/pantalla-buzon.js)
  ppBotonesPedirMapa(vidas, corazones[0].x, corazones[1].x - corazones[0].x, corazones[0].y);   // pedir a amigos tocando un corazón (js/comun/amigos/pantalla-corazones.js)
}
/* ---------- tocar y arrastrar el mapa ---------- */
function ppMapaAbajo(lx, ly) { PP_MAPA.toque = { x: lx, y: ly, y0: ly, obj0: PP_MAPA.obj, movido: false }; }
function ppMapaMueve(lx, ly) {
  const q = PP_MAPA.toque; if (!q) return;
  const K = ppCamino(), dx = lx - q.x, dy = ly - q.y0;
  if (Math.abs(K.avance(dx, dy)) > 14) q.movido = true;
  if (q.movido && PP_MAPA.m !== null) PP_MAPA.obj = clamp(q.obj0 + K.arrastre(dx, dy, PP_PASO), 0, PP_MUNDOS[PP_MAPA.m].niveles - 1);
}
// un botón del camino es un círculo { x, y, r } o una caja { caja: [x, y, ancho, alto] } (el cartel de un amigo que adelanta, js/comun/amigos/amigos-adelanta-juego.js)
function ppMapaToca(b, x, y) {
  if (!b.caja) return Math.hypot(x - b.x, y - b.y) <= b.r;
  const [bx, by, w, h] = b.caja;
  return x >= bx && x <= bx + w && y >= by && y <= by + h;
}
// qué hay en (x, y): { boton }, { nodo } (la burbuja más cercana: con la ficha también están las cerradas, y sus círculos se pisan con los
// vecinos) o null. Fuera de lo tocable del camino (bajo las columnas apaisadas) solo valen los botones
function ppMapaEn(x, y) {
  const boton = PP_BOTONES_MAPA.find(b => ppMapaToca(b, x, y));
  if (boton) return { boton };
  if (!ppCamino().tocable(x)) return null;
  let cerca = null, dist = Infinity;
  for (const nd of PP_NODOS_MAPA) { const dd = Math.hypot(x - nd.x, y - nd.y); if (dd <= nd.r && dd < dist) { cerca = nd; dist = dd; } }
  return cerca && { nodo: cerca };
}
function ppMapaArriba() {
  const q = PP_MAPA.toque; PP_MAPA.toque = null;
  if (!q || q.movido) return;
  const en = ppMapaEn(q.x, q.y), cerca = en && en.nodo;
  if (en && en.boton) { play('select'); en.boton.f(); return; }
  if (cerca) PP_CARGA.cuando(PP_CARGA.deMundo(ppMundoDe(cerca.g)[0]), () => PP_FICHA.toca(cerca));   // con los dibujos de su mundo (js/comun/partida/carga-dibujos.js); luego su ficha (js/comun/mundos/ficha-nivel.js)
  else if (ppCamino().tocable(q.x)) PP_CAMINO_VIDA.toca(q.x, q.y);   // la moneda escondida, el compañero o una cosita del fondo (js/comun/camino/camino-vida.js)
}

;
// Fans of Pop · LAS CARAS DE LOS AMIGOS EN EL MAPA DEL CAMINO (tarea #145, ADR 189).
// · ppPintaAmigosMapa(c, m, dif, t): lo llama ppPintaMapa en cada fotograma; solo en el modo fácil y con un latido
//   ya recibido (PP_AMIGOS_SRV.ultimo(): nunca habla con el servidor). Junto a cada nivel del mundo m apila hasta 3 caritas de los amigos que van por él.
// · ppAmigosMapaPuestos(grupos, posDe, hasta): lo PURO (dónde va cada cara respecto al nivel y a qué lado); sin dibujo ni globales del juego.
// · Cada personaje se dibuja una vez en un canvas pequeño (ppAmigosMapaCara) para no repintar el compañero entero cada fotograma. No reciben toques.
'use strict';
const PP_AMIGOS_MAPA = Object.freeze({ cara: 34, paso: 30, hueco: 68, porNivel: 3, nombreMax: 14, anchoNombre: 120, fuera: 90 });   // el nombre entero (14 letras, como en amigos-reglas.js); si no cabe en anchoNombre, la letra encoge (reporte 105)
const ppAmigosMapaCaches = new Map();   // personaje -> { cv, veces, hasta }
// puestos de las caras: grupos = [{ nivel, codigos }] (PP_AMIGOS_REGLAS.carasMapa), posDe(nivel) = [x, y] del centro; hasta = alto de la pantalla;
// mitad = el centro del camino; camino = su disposición (dónde va cada cara y si el nivel se ve). El nombre, solo si hay una sola cara.
function ppAmigosMapaPuestos(grupos, posDe, hasta, mitad = PP_DISPOSICION.camino({}).cx, camino = PP_DISPOSICION.camino({})) {
  const K = PP_AMIGOS_MAPA, puestos = [];
  for (const g of grupos) {
    const pos = posDe(g.nivel);
    if (!camino.amigoVisto(pos, K.fuera, hasta)) continue;
    const n = g.codigos.length;
    g.codigos.forEach((codigo, k) => {
      const [x, y] = camino.amigo(pos, k, n, mitad, K.hueco, K.paso);
      puestos.push({ codigo, nivel: g.nivel, x, y, nombre: n === 1 });
    });
  }
  return puestos;
}
const ppAmigosMapaCorto = n => Array.from(String(n || '')).slice(0, PP_AMIGOS_MAPA.nombreMax).join('');
// el personaje del perfil del amigo (un id de compañero); sin perfil, Lola
const ppAmigosMapaPersonaje = a => (a && a.perfil && typeof a.perfil.personaje === 'string' && a.perfil.personaje) || 'lola';
// el dibujo pequeño de un personaje, cacheado; se rehace unas pocas veces por si su imagen aún no había cargado
function ppAmigosMapaCara(id) {
  const K = PP_AMIGOS_MAPA, ahora = Date.now();
  let e = ppAmigosMapaCaches.get(id);
  if (e && ahora < e.hasta) return e.cv;
  const lado = K.cara + 12;
  const cv = e ? e.cv : document.createElement('canvas');
  cv.width = lado; cv.height = lado;
  const g = cv.getContext('2d');
  g.beginPath(); g.arc(lado / 2, lado / 2, K.cara / 2 + 2, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();   // el contorno blanco grueso
  g.save(); g.beginPath(); g.arc(lado / 2, lado / 2, K.cara / 2 - 1, 0, Math.PI * 2); g.clip(); g.fillStyle = '#ffeaf6'; g.fill();
  ppSlimeRepuestoOImagen(g, id, lado / 2, lado / 2 + 3, K.cara * 0.5, 0, 1);
  g.restore();
  const veces = (e ? e.veces : 0) + 1;
  ppAmigosMapaCaches.set(id, { cv, veces, hasta: veces < 4 ? ahora + 1500 : Infinity });
  return cv;
}
function ppAmigosMapaPinta(c, puestos, porCodigo) {
  const lado = PP_AMIGOS_MAPA.cara + 12;
  for (const p of puestos) {
    const a = porCodigo.get(p.codigo);
    c.drawImage(ppAmigosMapaCara(ppAmigosMapaPersonaje(a)), p.x - lado / 2, p.y - lado / 2);
    const nombre = p.nombre && a ? ppAmigosMapaCorto(a.nombre) : '';
    const medio = PP_AMIGOS_MAPA.anchoNombre / 2;
    if (nombre) ppTextoCabe(c, nombre, ppCamino().nombreAmigo(p.x, medio), p.y + lado / 2 + 2, 16, PP_AMIGOS_MAPA.anchoNombre, '#fff', '#c43a84');
  }
}
function ppPintaAmigosMapa(c, m, dif, t) {
  if (dif) return;
  if (typeof PP_AMIGOS_SRV === 'undefined' || typeof PP_AMIGOS_SRV.ultimo !== 'function') return;
  const l = PP_AMIGOS_SRV.ultimo();
  if (!l || !Array.isArray(l.amigos) || !l.amigos.length) return;
  const grupos = PP_AMIGOS_REGLAS.carasMapa(l.amigos, m, PP_AMIGOS_MAPA.porNivel);
  const N = PP_MUNDOS[m].niveles;
  const puestos = ppAmigosMapaPuestos(grupos.filter(g => g.nivel < N), ppNivelPos, PP_V.H, ppCamino().cx, ppCamino());
  ppAmigosMapaPinta(c, puestos, new Map(l.amigos.map(a => [a.codigo, a])));
}
if (typeof module !== 'undefined') module.exports = { ppAmigosMapaPuestos, ppAmigosMapaCorto, ppAmigosMapaPersonaje };

;
// Fans of Pop · REGLAS del camino con vida del Mundo Píxel (dominio; tareas 718 a 721, las ideas del boceto que eligió Pepins el 08-12-2026):
// qué mundos lo llevan, detrás de qué adorno se esconde la moneda de cada camino, cuáles has encontrado y cuándo toca el premio de las 10,
// qué frase dice el compañero de rescate junto a su nivel 7 y cuándo se enciende cada lucecita de los niveles ganados. Funciones puras:
// sin SAVE, reloj, azar, DOM ni dibujo (la hora y lo guardado llegan de fuera). Lo usa js/comun/camino/camino-vida.js.
// Las monedas de las cositas del camino (tarea 718) usan las reglas del tablero (PP_TABLERO_VIDA_R.moneda): comparten su tope al día.
'use strict';
const PP_CAMINO_VIDA_R = Object.freeze((() => {
  const PRIMERO = 20, MUNDOS = 10;   // los mundos 21 a 30 (índices 20 a 29)
  const PAGA = Object.freeze({ moneda: 10, premio: 100 });   // monedas por cada moneda escondida · el premio de Lola con las 10
  const FRASE_ATRAPADO = '¡Sácame de aquí en el nivel 7!';
  const FRASES = Object.freeze(['¡Gracias por sacarme!', '¡Este mundo mola!', '¡Vamos a por el jefe!']);
  const esPixel = m => Number.isInteger(m) && m >= PRIMERO && m < PRIMERO + MUNDOS;
  // los huecos del camino con adorno (los de PP_YOSHI.adorno: 2 de cada 5) donde cabe la moneda: ni el primero ni el último nivel
  const huecos = N => { const l = []; for (let i = 2; i <= N - 2; i++) if (i % 5 === 1 || i % 5 === 3) l.push(i); return l; };
  // el hueco de la moneda escondida del mundo m (siempre el mismo), o -1 si no es un mundo píxel o el camino es muy corto
  function sitioMoneda(m, N) {
    const l = huecos(N);
    return esPixel(m) && l.length ? l[(m * 3 + 1) % l.length] : -1;
  }
  // lo guardado: { vistas: [mundos], premio: bool }; algo roto o vacío empieza de cero
  function limpia(est) {
    const vistas = est && Array.isArray(est.vistas) ? [...new Set(est.vistas.filter(esPixel))].sort((a, b) => a - b) : [];
    return { vistas, premio: !!(est && est.premio) };
  }
  const encontrada = (est, m) => limpia(est).vistas.includes(m);
  // coges la moneda del mundo m: la cuenta nueva, cuántas llevas, y si toca ahora el premio de las 10 (una sola vez)
  function coge(est, m) {
    const e = limpia(est);
    if (!esPixel(m) || e.vistas.includes(m)) return { nueva: false, est: e, n: e.vistas.length, premio: false };
    const vistas = [...e.vistas, m].sort((a, b) => a - b), premio = vistas.length >= MUNDOS && !e.premio;
    return { nueva: true, est: { vistas, premio: e.premio || premio }, n: vistas.length, premio };
  }
  // la frase número k del compañero: sin rescatar, siempre la de que lo saques; rescatado, las de gracias, una tras otra
  const frase = (rescatado, k) => (rescatado ? FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length] : FRASE_ATRAPADO);
  // las lucecitas del nivel ganado i a la hora t: 3 cuadraditos alrededor, que se encienden por turnos a saltos (estilo píxel).
  // Devuelve [{ dx, dy, lado }] de las encendidas ahora (respecto al centro del nivel)
  const LUCES = Object.freeze([[-54, -42, 10], [52, -32, 8], [-42, 46, 8]]);
  function luces(i, t) {
    const paso = Math.floor(t * 3) + i * 2;
    return LUCES.filter((_, j) => (paso + j) % 3 !== 0).map(([dx, dy, lado]) => ({ dx, dy, lado }));
  }
  // los cuadraditos que saltan al reventar algo: dónde está el número j de n a los `pasa` segundos (cae con gravedad), o null si ya se fue
  const VIDA = 0.6;
  function cuadradito(j, n, pasa) {
    if (pasa < 0 || pasa >= VIDA) return null;
    const a = (j / n) * Math.PI * 2, v = 120 + (j % 3) * 50;
    return { dx: Math.cos(a) * v * pasa, dy: (Math.sin(a) * v - 120) * pasa + 400 * pasa * pasa, alfa: 1 - pasa / VIDA };
  }
  return { PRIMERO, MUNDOS, PAGA, FRASE_ATRAPADO, FRASES, VIDA, esPixel, huecos, sitioMoneda, limpia, encontrada, coge, frase, luces, cuadradito };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO_VIDA_R;

;
// Fans of Pop · EL CAMINO CON VIDA del Mundo Píxel (adaptador; tareas 718 a 721, ideas del boceto que eligió Pepins el 08-12-2026), solo en
// los mundos 21 a 30: 718) las cositas que flotan por el fondo se tocan, revientan en cuadraditos y a veces sueltan 1 moneda (el mismo tope al
// día que las del tablero, SAVE.cositasMonedas); 719) cada camino esconde una moneda detrás de un adorno (SAVE.monedasEscondidas) y con las 10
// Lola da un premio; 720) el compañero de rescate asoma junto a su nivel 7 y dice una frase al tocarlo; 721) lucecitas que parpadean junto a los
// niveles ganados. Nada tapa los niveles; con «Ahorro de batería» no salen las cositas ni las lucecitas. Las reglas, en camino-vida-reglas.js.
// Lo llaman js/comun/camino/mapa.js (pinta y toca) y js/comun/dibujo/fondo.js (qué cosita se ve).
'use strict';
const PP_CAMINO_VIDA = (() => {
  const R = PP_CAMINO_VIDA_R, LADO = 66, DICE = 2.2, COLS = ['#ffffff', '#fff3a0', '#ffb3d9', '#9fdcff', '#a8f0c6'];
  const est = { m: null, t: 0, ocultas: {}, saltos: [], textos: [], bocadillo: null, frase: 0, moneda: null, comp: null, dichos: {}, libre: { arriba: 0, abajo: 0 } };
  // ¿está el camino de un mundo píxel en pantalla? (en modo fácil, difícil o pesadilla)
  const enCamino = () => PP_PANT.actual === 'mapa' && R.esPixel(PP_MAPA.m);
  // en el fondo (fondo.js): ¿se pinta la figura k? La reventada en el camino no, hasta que vuelve
  const seVe = (k, t) => !enCamino() || PP_TABLERO_VIDA_R.seVe(est.ocultas, k, t);
  // Lola explica cada cosa una vez (ppTutorial la apunta); aquí, como mucho una llamada por camino abierto y no una por fotograma
  function lola(k) { if (!est.dichos[k]) { est.dichos[k] = true; ppTutorial(k); } }
  function cuadraditos(x, y, n) { est.saltos.push({ x, y, n, t0: est.t }); }
  function flota(s, x, y, col) { est.textos.push({ s, x, y, col, t0: est.t }); }
  function dice(s, x, y) { est.bocadillo = { s, x, y, t0: est.t }; }
  // dónde va cada cosa, en js/comun/disposicion/disposicion-camino-reglas.js; `dentro` la aparta de los botones de los lados
  const DENTRO = x => ppCamino().dentro(x);
  // 719: dónde asoma la moneda escondida del mundo m (detrás del adorno de su hueco, por fuera), o null si ya la tienes o no hay
  function sitioMoneda(m, N, t) {
    const i = R.sitioMoneda(m, N), a = i >= 0 && PP_YOSHI.adorno(i);
    if (!a || R.encontrada(SAVE.monedasEscondidas, m)) return null;
    const K = ppCamino(), [ax, ay] = K.adorno(i, PP_MAPA.cam, PP_PASO, a.aparte), fuera = K.porFuera(ax);
    const asoma = l => ax + l * a.lado * 0.55, cx = DENTRO(asoma(fuera)) === asoma(fuera) ? asoma(fuera) : DENTRO(asoma(-fuera));   // por fuera; si no cabe, por dentro
    return { x: cx, y: ay - a.lado * 0.2 - Math.abs(Math.sin(t * 1.5)) * 8, r: 36 };
  }
  // 720: dónde asoma el compañero de rescate del mundo m: al lado de su nivel, hacia el centro y un poco más abajo
  function sitioComp(m) {
    const M = PP_MUNDOS[m], id = (PP_RESCATES[m] || [])[0], l = M && M.amigos[0];
    if (!id || !l) return null;
    const [x, y] = ppCamino().companero(ppNivelPos(l - 1));
    return { id, x, y };
  }
  // antes que los adornos (mapa.js): la moneda escondida, para que el adorno la tape un poco
  // `adornos`: si el camino pinta sus adornos (con el suelo de Yoshi ya cargado); sin ellos la moneda no tiene detrás de qué esconderse
  function detras(c, m, dif, N, t, adornos) {
    est.t = t;
    if (est.m !== m) Object.assign(est, { m, ocultas: {}, saltos: [], textos: [], bocadillo: null, dichos: {} });
    if (R.esPixel(m)) lola('caminoPixel');   // lo primero que cuenta Lola en un camino píxel
    est.moneda = R.esPixel(m) && !dif && adornos ? sitioMoneda(m, N, t) : null;
    const mo = est.moneda;
    if (!mo || !ppCamino().seVe([mo.x, mo.y], 40)) return;
    PP_TUNEL_DIBUJO.moneda(c, mo.x, mo.y, 26, t); lola('caminoMoneda');
    if (Math.floor(t * 2) % 2) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(mo.x + 14), Math.round(mo.y - 26), 8, 8); }   // un destello que llama la atención
  }
  function pintaComp(c, s, rescatado, t) {
    const alto = rescatado ? Math.abs(Math.sin(t * 2.4)) * 10 : 0;
    c.save(); c.imageSmoothingEnabled = false;
    if (!ppDibujaEn(c, 'sl-' + s.id, s.x, s.y - alto, LADO)) ppSlimeRepuesto(c, s.id, s.x, s.y - alto, LADO * 0.4, t, 1);
    if (!rescatado) {   // aún atrapado: dentro de una pompa, como en su nivel
      c.beginPath(); c.arc(s.x, s.y, LADO * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
    }
    c.restore();
  }
  // 721: las lucecitas junto a los niveles ganados (solo adorno)
  function pintaLuces(c, va, t) {
    if (!PP_AHORRO.flotantes()) return;
    c.save(); c.fillStyle = '#ffffff';
    for (let i = 0; i < va; i++) {
      const [x, y] = ppNivelPos(i); if (!ppCamino().seVe([x, y], 60)) continue;
      for (const l of R.luces(i, t)) c.fillRect(Math.round(DENTRO(x + l.dx) - l.lado / 2), Math.round(y + l.dy - l.lado / 2), l.lado, l.lado);
    }
    c.restore();
  }
  function pintaSaltos(c, t) {
    est.saltos = est.saltos.filter(s => t - s.t0 < R.VIDA);
    c.save();
    for (const s of est.saltos) for (let j = 0; j < s.n; j++) {
      const p = R.cuadradito(j, s.n, t - s.t0); if (!p) continue;
      c.globalAlpha = p.alfa; c.fillStyle = COLS[j % COLS.length]; c.fillRect(Math.round(s.x + p.dx) - 4, Math.round(s.y + p.dy) - 4, 8, 8);
    }
    c.restore();
  }
  function pintaTextos(c, t) {
    est.textos = est.textos.filter(x => t - x.t0 < 1);
    for (const x of est.textos) { c.save(); c.globalAlpha = 1 - (t - x.t0); ppTexto(c, x.s, x.x, x.y - (t - x.t0) * 50, 26, x.col); c.restore(); }
  }
  function pintaBocadillo(c, t) {
    const b = est.bocadillo; if (!b) return;
    if (t - b.t0 > DICE) { est.bocadillo = null; return; }
    c.save(); c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`;
    const w = c.measureText(b.s).width + 28, x = ppCamino().bocadillo(b.x, w), y = b.y - 70;
    c.fillStyle = '#fffaf2'; c.strokeStyle = '#c43a84'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(x, y, w, 44, 14); c.fill(); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a2a4a'; c.fillText(b.s, x + w / 2, y + 23);
    c.restore();
  }
  // después de los niveles (mapa.js): el compañero, las lucecitas y los cuadraditos; la primera vez, Lola lo explica
  function encima(c, m, dif, va, t) {
    est.t = t;
    if (!R.esPixel(m)) { est.comp = null; return; }
    pintaLuces(c, va, t);
    est.comp = dif ? null : sitioComp(m);
    if (est.comp && ppCamino().seVe([est.comp.x, est.comp.y], 60)) { pintaComp(c, est.comp, !!ppCole().tiene[est.comp.id], t); lola('caminoComp'); }
    pintaSaltos(c, t);
  }
  // al final del camino (mapa.js), encima de las barras: el bocadillo y los «+monedas». `libre`: { arriba, abajo }, la franja sin barras (solo ahí valen los toques)
  function arriba(c, t, libre) {
    est.libre = libre;
    if (!R.esPixel(est.m)) return;
    pintaTextos(c, t);
    pintaBocadillo(c, t);
  }
  // 719: coges la moneda escondida: monedas, la cuenta de 10 y, con la última, el premio de Lola
  function cogeMoneda(m, s) {
    const r = R.coge(SAVE.monedasEscondidas, m);
    if (!r.nueva) return;
    SAVE.monedasEscondidas = r.est; SAVE.monedas += R.PAGA.moneda;
    cuadraditos(s.x, s.y, 10); flota(tr('+{m} monedas', { m: R.PAGA.moneda }), s.x, s.y - 30, '#e09a00');
    dice(tr('¡Moneda escondida {n} de 10!', { n: r.n }), s.x, s.y);
    play('ppPremio');
    if (r.premio) { SAVE.monedas += R.PAGA.premio; flota(tr('+{m} monedas', { m: R.PAGA.premio }), ppCamino().premio.x, ppCamino().premio.y, '#e09a00'); ppTutorial('monedasPixel'); }
    ppGuarda();
  }
  // 718: una cosita del fondo revienta: cuadraditos, pop y, a veces, una moneda (tope al día compartido con el tablero)
  function tocaCosita(x, y) {
    if (!PP_AHORRO.flotantes()) return false;
    const k = PP_TABLERO_VIDA.cositaEn(x, y, est.t, est.ocultas);   // lo mismo que en el tablero (js/comun/dibujo/tablero-vida.js)
    if (k < 0) return false;
    est.ocultas = PP_TABLERO_VIDA_R.revienta(est.ocultas, k, est.t);
    cuadraditos(x, y, 12); play('ppPop', k);
    if (PP_TABLERO_VIDA.cositaPaga()) flota(tr('+1 moneda'), x, y - 30, '#e09a00');
    return true;
  }
  // un toque en el camino que no era de un botón ni de un nivel (desde mapa.js): true si era para algo de aquí
  function toca(x, y) {
    if (!enCamino() || y < est.libre.arriba || y > est.libre.abajo) return false;   // bajo el título o las barras no se ve nada: nada que tocar
    const mo = est.moneda, co = est.comp;
    if (mo && Math.hypot(mo.x - x, mo.y - y) < mo.r) { cogeMoneda(PP_MAPA.m, mo); return true; }
    if (co && Math.hypot(co.x - x, co.y - y) < LADO * 0.6) {
      dice(tr(R.frase(!!ppCole().tiene[co.id], est.frase++)), co.x, co.y); play('ppPista'); return true;
    }
    return tocaCosita(x, y);
  }
  return Object.freeze({ seVe, detras, encima, arriba, toca });
})();

;
// Fans of Pop · FICHA DE NIVEL, la regla (tarea 447, Pepins 30-11-2026): dónde se coloca la cámara del camino, qué pasa al tocar un
// nivel (abierto: su ficha; cerrado: un aviso), cuándo sale el botón MI NIVEL, qué objetivo enseña la ficha y qué ficha se abre sola
// tras ¡SIGUIENTE!. Dominio puro: recibe números y devuelve decisiones; lo conecta js/comun/mundos/ficha-nivel.js.
'use strict';
const PP_FICHA_REGLA = (() => {
  // tu nivel en un mundo de N niveles donde vas por `va` (N o más: el mundo está acabado y se mira el último)
  const tuNivel = (va, N) => Math.max(0, Math.min(va, N - 1));
  // la cámara al entrar en el camino: un nivel por debajo del tuyo, y sube sola hasta él
  function camara(va, N) { const obj = tuNivel(va, N); return Object.freeze({ cam: Math.max(0, obj - 1), obj }); }
  // tocar el nivel i: hasta el tuyo, su ficha; más allá, cerrado
  const toque = (i, va) => (i <= va ? 'ficha' : 'cerrado');
  // MI NIVEL: hacia dónde queda tu nivel si su burbuja (altura y) está fuera de la franja visible [arriba, abajo]; null si se ve
  function miNivel(y, arriba, abajo) { if (y < arriba) return 'arriba'; if (y > abajo) return 'abajo'; return null; }
  // lo que pide el nivel d (de ppNivel): un duelo contra su rival, o hacer pop en todas con `toques`; `amigo` si hay uno atrapado.
  // `extra`: los toques que se suman al empezar (racha y Nubecita, ppMargenAlEmpezar), salvo en los tutoriales y en Pesadilla
  function objetivo(d, primera, extra = 0) {
    if (d.nim) return Object.freeze({ tipo: 'duelo', rival: d.nim.rival });
    const mas = d.tutorial || d.lo ? 0 : extra;
    return Object.freeze({ tipo: 'pop', toques: d.limite + mas, amigo: !!(primera && d.amigos) });
  }
  // tras ¡SIGUIENTE!, la ficha del nivel que te toca en ese mundo; ninguna si ya lo tienes acabado
  const tras = (va, N) => (va < N ? va : null);
  return Object.freeze({ tuNivel, camara, toque, miNivel, objetivo, tras });
})();
if (typeof module !== 'undefined') module.exports = PP_FICHA_REGLA;

;
// Fans of Pop · FICHA DE NIVEL (tarea 447, Pepins 30-11-2026; ADR 253, boceto B «con tu equipo»): tocar un nivel del camino ya no
// entra directo, abre su ficha (nivel, mundo, estrellas, objetivo, tu equipo, ¡JUGAR! y AHORA NO). Además, el camino se coloca en tu
// nivel cada vez que llegas a él, sale el botón MI NIVEL si te alejas, un nivel cerrado avisa de cuál pasar antes y ¡SIGUIENTE! deja
// abierta la ficha del nivel que toca. Siempre activo (flag retirado el 01-12-2026).
// Las decisiones son de js/comun/mundos/ficha-nivel-reglas.js; aquí, la ventana y lo que se pinta en el lienzo del camino (js/comun/camino/mapa.js), en un solo
// objeto PP_FICHA que usan mapa.js (alCamino, toca, pintaMapa), pase.js (toma, abreSiguiente) y primeros-pasos-juego.js (siguiente).
'use strict';
const PP_FICHA = (() => {
  const R = PP_FICHA_REGLA, AVISO_S = 1.8;   // lo que dura el aviso de un nivel cerrado
  const estado = { pendiente: false, aviso: null, t: 0 };

  /* ---------- la ventana ---------- */
  function objetivoHtml(ob) {
    const et = `<span class="pp-ficha-et">${tr('OBJETIVO')}</span>`;
    if (ob.tipo === 'duelo') return et + `<b>${tr('Duelo contra {n}', { n: tr(ppSlimeDe(ob.rival).nombre) })}</b><em class="pp-ficha-chica">${tr('¡Pierde quien haga pop en la última!')}</em>`;
    return et + `<b>${tr('Haz pop en todas las burbujas')}</b><em>${tr('en {n} toques', { n: ob.toques })}</em>`
      + (ob.amigo ? `<span class="pp-ficha-amigo">${tr('¡Y rescata al amigo atrapado!')}</span>` : '');
  }
  // tu equipo en ese nivel, solo si actúa: en Pesadilla (si descansan) no sale
  function equipo(ids) {
    if (!ids.length) return null;
    const caja = document.createElement('div'), fila = document.createElement('div');
    caja.className = 'pp-ficha-equipo'; fila.className = 'pp-ficha-fila';
    caja.innerHTML = `<span class="pp-ficha-et pp-ficha-et-eq">${tr('Tu equipo')}</span>`;
    for (const id of ids) fila.appendChild(ppTrajeViste(ppCompMini(id, 68), id));
    caja.appendChild(fila);
    return caja;
  }
  const equipoQueActua = d => (d.lo && ppHabDescansan() ? [] : ppEquipoNivel(d).filter(Boolean));
  function ventana(g, dif) {
    const d = ppNivel(g, dif), ids = equipoQueActua(d), est = ppEstDe(dif)[g] || 0;
    const extra = ppRachaToques() + (ids.includes('nubecita') && !ppPulsarActivo(d) ? ppFxDe('nubecita').extra : 0);   // como ppMargenAlEmpezar (js/comun/partida/partida.js)
    const ob = R.objetivo(d, ppEsPrimeraVez(g, dif), extra);
    const t = ppAbre(`<h2>${ppTituloNivel(d, g, dif)}</h2><p class="pp-sub pp-ficha-mundo">${tr(PP_MUNDOS[d.mundo].nombre)}</p>`
      + ppEstrellasHtml(est) + `<div class="pp-ficha-obj">${objetivoHtml(ob)}</div>`);
    t.classList.add('pp-ficha');
    if (PP_DORADO.es(g, dif)) t.querySelector('.pp-ficha-obj').insertAdjacentHTML('afterend', `<p class="pp-ficha-oro">${tr('¡Nivel dorado! Hoy da hasta {n} monedas', { n: PP_DORADO_R.premio(3, PP_CFG.monedas) })}</p>`);
    const eq = equipo(ids);
    if (eq) t.appendChild(eq);
    t.appendChild(ppBoton(tr('¡JUGAR!'), 'pp-btn', () => { ppCierra(); ppEntra(g, dif); }));
    t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
  }

  /* ---------- lo que se engancha al camino ---------- */
  // al llegar al camino (ppIrA): la cámara vuelve a tu nivel
  function alCamino() { PP_MAPA.cam = null; }
  // tocar la burbuja de un nivel (ppMapaArriba): su ficha o el aviso de cerrado
  function toca(nd) {
    if (nd.cerrado) { play('ppDano'); estado.aviso = { i: nd.i, desde: estado.t }; return; }
    play('ppNodo'); ventana(nd.g, nd.dif);
  }
  // ¡SIGUIENTE! tras ganar: al camino, con la ficha del nivel que toca pendiente
  function siguiente() { estado.pendiente = true; ppAlCamino(); }
  // ppAlLlegarAlCamino la recoge al llegar, y se gasta aunque salga antes otra cosa, para que no aparezca más tarde
  function toma() { const hay = estado.pendiente; estado.pendiente = false; return hay; }
  // la ficha del nivel que toca en el mundo que se ve; false si ese mundo ya está acabado (tras un jefe manda su ¡VAMOS!)
  function abreSiguiente() {
    const m = PP_MAPA.m, dif = PP_MAPA.dif;
    if (m === null) return false;
    const i = R.tras(ppVaPor(m, dif), PP_MUNDOS[m].niveles);
    if (i === null) return false;
    ventana(ppInicioMundo(m) + i, dif);
    return true;
  }

  /* ---------- en el lienzo del camino (ppPintaMapa) ---------- */
  // el botón MI NIVEL, centrado sobre la barra de abajo, con su flechita hacia donde queda tu nivel
  function botonMiNivel(c, lado, tuyo, abajo) {
    const w = 250, h = 66, K = ppCamino(), [x, y] = K.botonNivel(lado, abajo);
    c.save();
    c.fillStyle = '#11807a'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + 6, w, h, 33); c.fill();
    const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#8eeee4'); gr.addColorStop(1, '#22b8b0');
    c.fillStyle = gr; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 33); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    ppTexto(c, tr('MI NIVEL'), x - 20, y + 1, 32, '#fff', 'center', '#11807a');
    const [a, b, punta] = K.flecha(lado, x + 86, y);
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...punta); c.closePath();
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    c.restore();
    PP_BOTONES_MAPA.push({ caja: [x - w / 2, y - h / 2, w, h], f: () => { PP_MAPA.obj = tuyo; } });
  }
  // el aviso de un nivel cerrado: un cartelito encima de su burbuja, que tiembla al salir y se va solo
  function pintaAviso(c, t, tuyo) {
    const a = estado.aviso;
    if (!a) return;
    const pasa = t - a.desde;
    if (pasa > AVISO_S || pasa < 0) { estado.aviso = null; return; }
    const [sx, y] = ppCamino().avisoCerrado(ppNivelPos(a.i)), tiembla = pasa < 0.3 ? Math.sin(pasa * 60) * 6 : 0, x = sx + tiembla;
    c.save(); c.globalAlpha = Math.min(1, (AVISO_S - pasa) * 3);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 170, y - 30, 340, 60, 30); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#ff6ec7'; c.stroke();
    ppTexto(c, tr('Antes, pasa el nivel {n}', { n: tuyo + 1 }), x, y + 1, 28, '#c43a84', 'center', '#fff');
    c.restore();
  }
  // i: { m, inicio, va, N, abajo (donde empieza la barra de abajo) }
  function pintaMapa(c, t, i) {
    estado.t = t;
    const tuyo = R.tuNivel(i.va, i.N);
    pintaAviso(c, t, i.inicio + tuyo);
    const [eje, desde, hasta] = ppCamino().tramo(ppDifAbierto(i.m), i.abajo);
    const lado = R.miNivel(ppNivelPos(tuyo)[eje], desde, hasta);
    if (lado) botonMiNivel(c, lado, tuyo, i.abajo);
  }
  return Object.freeze({ estado, alCamino, toca, siguiente, toma, abreSiguiente, pintaMapa });
})();

;
// Fans Of · SALAS con amigos, comunes a todos los juegos: código de 4 letras, enlace para compartir (?sala=CODIGO) y un canal en directo para la partida.
// Es el sistema de salas de Rouflage (games/rouflage/js/comun/red/pvp-red.js) hecho común; el servidor está en servidor/89-salas.sql (salas_crear, salas_unirse, salas_estado, salas_poner, salas_salir).
// La sala vive mientras alguno de sus jugadores siga dentro (señal cada 2 s); quien se va puede volver con el código. El anfitrión es el de menor orden que sigue ahí.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/salas.js', ...] })). Necesita la cuenta de core (CUENTA) y una cuenta vinculada.
// SALAS.red(juego) da la red del servidor; con ?salas=local (solo para desarrollar), una de PRUEBAS entre pestañas del mismo navegador, sin servidor ni cuenta.
// Una red: crear(max, misDatos) y unirse(codigo, misDatos) → Promise<sala>; seguir(aviso) avisa con la sala cada vez que cambia; misDatos(d) cambia los tuyos;
// poner(d, empezar) (anfitrión) cambia los de la sala o la arranca; salir(); canal(alMensaje, alEstado) → { enviar(d), cerrar() }.
// sala = { sala, codigo, max, estado: 'espera'|'jugando', datos, anfitrion, jugadores: [{ orden, nombre, datos, vivo, yo }] }.
'use strict';
const SALAS = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las funciones del servidor
  const LATIDO = 2000;
  const local = () => /[?&]salas=local/.test(location.search) && (typeof NUCLEO === 'undefined' || NUCLEO.desarrollo || NUCLEO.alfa);
  // ¿se puede jugar en línea? (cuenta vinculada, no invitado)
  const puede = () => local() || (typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.invitado);
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar con amigos entra con tu cuenta.'
      : /could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'Las salas con amigos todavía no están abiertas en el servidor. Pronto.'
      : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /codigo_no_valido/.test(m) ? 'Ese código no existe o la sala ya se cerró.' : /sala_llena/.test(m) ? 'La sala está llena.'
      : /sala_empezada/.test(m) ? 'Esa partida ya empezó.' : /faltan_jugadores/.test(m) ? 'Hacen falta al menos dos personas para empezar.'
      : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede hacer eso.' : /demasiadas_salas/.test(m) ? 'Ya estás en demasiadas salas.' : 'Necesitas conexión para jugar con amigos.';
  };
  // el enlace para compartir y el código que trae la dirección
  const enlace = codigo => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('sala', codigo); if (local()) u.searchParams.set('salas', 'local'); return u.toString(); };
  const codigoUrl = () => { const m = /[?&]sala=([A-Za-z]{4})\b/.exec(location.search); return m ? m[1].toUpperCase() : null; };
  const quitaCodigoUrl = () => { try { const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u.toString()); } catch (e) { /* da igual */ } };

  // ---------- el canal en directo (Supabase Realtime, protocolo Phoenix), como el de Rouflage ----------
  function canalServidor(juego, sala, alMensaje, alEstado) {
    const topic = 'realtime:' + juego + '-sala-' + sala;
    let ws = null, ref = 0, vivo = true, unido = false, reintentos = 0, cola = [];
    const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(Object.assign({ ref: String(++ref) }, o))); };
    const abre = () => {
      if (!vivo) return;
      unido = false;
      ws = new WebSocket(SERVIDOR.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + CLAVE + '&vsn=1.0.0');
      ws.onopen = () => { reintentos = 0; manda({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } }); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !unido) { unido = m.payload && m.payload.status === 'ok'; if (unido) { for (const d of cola) manda(d); cola = []; if (alEstado) alEstado('unido'); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'r') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    const latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'r', payload: datos } }; if (unido) manda(d); else if (cola.length < 40) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
    };
  }

  // ---------- la red del servidor ----------
  function redServidor(juego) {
    let sala = null, mios = null, tic = null, aviso = null;
    const rpc = (n, c) => CUENTA.rpc(n, c);
    const toma = r => { if (r && r.sala) { sala = r; if (aviso) aviso(r); } return r; };
    const sondeo = async () => {
      if (!sala) return;
      try { const r = await rpc('salas_estado', { p_sala: sala.sala, p_datos: mios }); mios = null; if (!sala) return; if (r && r.sala) toma(r); else { sala = null; if (aviso) aviso(null, new Error('codigo_no_valido')); return; } }
      catch (e) { /* un corte: se reintenta en el siguiente latido */ }
      tic = setTimeout(sondeo, LATIDO);
    };
    const entra = r => { toma(r); clearTimeout(tic); tic = setTimeout(sondeo, LATIDO); return r; };
    return {
      crear: (max, d) => rpc('salas_crear', { p_juego: juego, p_max: max, p_datos: d || {} }).then(entra),
      unirse: (codigo, d) => rpc('salas_unirse', { p_juego: juego, p_codigo: String(codigo).toUpperCase(), p_datos: d || {} }).then(entra),
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; clearTimeout(tic); tic = setTimeout(sondeo, 50); },
      poner: (d, empezar) => rpc('salas_poner', { p_sala: sala.sala, p_datos: d || {}, p_empezar: !!empezar }).then(toma),
      salir() { const s = sala; sala = null; aviso = null; clearTimeout(tic); if (s) rpc('salas_salir', { p_sala: s.sala }).catch(() => { /* da igual */ }); },
      canal: (alMensaje, alEstado) => canalServidor(juego, sala.sala, alMensaje, alEstado),
      get sala() { return sala; },
    };
  }

  // ---------- pruebas: pestañas del mismo navegador (BroadcastChannel). Cada pestaña anuncia sus datos; la que entró antes y sigue es el anfitrión y anuncia los de la sala ----------
  function redLocal(juego) {
    let id = Math.random().toString(36).slice(2, 8), t0 = Date.now();
    let bc = null, codigo = null, max = 2, mios = {}, datos = {}, estado = 'espera', aviso = null, tic = null, sala = null, host = null;
    const vistos = new Map();   // id → { t0, datos, visto }
    const calcula = () => {
      for (const [k, v] of vistos) if (k !== id && Date.now() - v.visto > 2500) vistos.delete(k);
      vistos.set(id, { t0, datos: mios, visto: Date.now() });
      const lista = [...vistos.entries()].sort((a, b) => a[1].t0 - b[1].t0 || (a[0] < b[0] ? -1 : 1)); host = lista[0][0];
      sala = { sala: 'local-' + codigo, juego, codigo, max, estado, datos, anfitrion: lista[0][0] === id,
        jugadores: lista.map(([k, v]) => ({ orden: v.t0, nombre: 'Pestaña ' + k.slice(0, 3).toUpperCase(), datos: v.datos, vivo: true, yo: k === id })) };
      return sala;
    };
    const anuncia = () => { if (!bc) return; const s = calcula(); bc.postMessage({ t: 'yo', id, t0, datos: mios }); if (s.anfitrion) bc.postMessage({ t: 'sala', id, datos, estado, max }); if (aviso) aviso(s); };
    const abre = (c, d) => {
      codigo = c; mios = d || {}; t0 = Date.now();
      // al recargar la pestaña se vuelve con el mismo sitio (como en el servidor, donde manda la cuenta)
      const k = 'fansof-salas-' + juego + '-' + c; try { const g = JSON.parse(sessionStorage.getItem(k) || 'null'); if (g) { id = g.id; t0 = g.t0; } else sessionStorage.setItem(k, JSON.stringify({ id, t0 })); } catch (e) { /* sin guardar */ }
      bc = new BroadcastChannel('fansof-salas-' + juego + '-' + c);
      bc.onmessage = e => {
        const m = e.data; if (!m) return;
        if (m.t === 'yo') vistos.set(m.id, { t0: m.t0, datos: m.datos, visto: Date.now() });
        else if (m.t === 'sala' && m.id !== id && (calcula(), host === m.id)) { datos = m.datos; estado = m.estado; max = m.max; }
        else if (m.t === 'canal' && canalLocal) canalLocal(m.d);
      };
      clearInterval(tic); tic = setInterval(anuncia, 700); anuncia();
    };
    let canalLocal = null;
    return {
      crear(n, d) { max = n; abre(String.fromCharCode(...[0, 0, 0, 0].map(() => 65 + Math.floor(Math.random() * 26))), d); return Promise.resolve(sala); },
      unirse(c, d) {
        abre(String(c).toUpperCase(), d);
        return new Promise((ok, mal) => setTimeout(() => {
          const s = calcula(), yo = s.jugadores.find(j => j.yo);
          if (s.jugadores.length < 2) { this.salir(); mal(new Error('codigo_no_valido')); } else if (s.jugadores.indexOf(yo) >= max) { this.salir(); mal(new Error('sala_llena')); } else ok(s);
        }, 1600));
      },
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; anuncia(); },
      poner(d, empezar) {
        if (!calcula().anfitrion) return Promise.reject(new Error('no_eres_anfitrion'));
        if (empezar && sala.jugadores.length < 2) return Promise.reject(new Error('faltan_jugadores'));
        datos = Object.assign({}, datos, d || {}); if (empezar) estado = 'jugando'; anuncia(); return Promise.resolve(sala);
      },
      salir() { clearInterval(tic); aviso = null; canalLocal = null; try { if (bc) bc.close(); } catch (e) { /* ya cerrado */ } bc = null; sala = null; vistos.clear(); },
      canal(alMensaje, alEstado) { canalLocal = alMensaje; if (alEstado) setTimeout(() => alEstado('unido'), 0); return { enviar: d => { if (bc) bc.postMessage({ t: 'canal', d }); }, cerrar: () => { canalLocal = null; } }; },
      get sala() { return sala; },
    };
  }

  return { red: juego => (local() ? redLocal(juego) : redServidor(juego)), puede, local, errorTexto, enlace, codigoUrl, quitaCodigoUrl };
})();

;
// Fans Of · ENTREGA SEGURA para el canal en directo de las salas (añadido opcional de salas.js): los broadcast de Supabase no se confirman ni se guardan,
// así que si el otro está desconectado el mensaje se pierde. Aquí cada mensaje «seguro» lleva un número, el que lo recibe responde «visto» y quien lo
// mandó lo reenvía cada pocos segundos (y al volver a unirse) hasta que le llega ese «visto». Un repetido se confirma pero no se entrega dos veces.
// libreta() es el dominio puro (sin reloj ni DOM); canal(red, alMensaje, alEstado, opciones) lo une a red.canal de salas.js. Los mensajes sueltos pasan tal cual.
// Pruebas: tests/core/salas-entrega.test.mjs.
'use strict';
const SALAS_ENTREGA = (() => {
  const esN = n => Number.isInteger(n) && n > 0;
  const NADA = () => ({ dato: null, responde: null });

  // la cuenta de lo mandado y de lo recibido de un lado de la sala
  function libreta() {
    let n = 0;
    const pend = new Map();   // n → mensaje sin confirmar, en orden de envío
    const vistos = new Set();
    function llegaSeguro(m) {
      if (!esN(m.n)) return NADA();
      const nueva = !vistos.has(m.n);
      vistos.add(m.n);
      return { dato: nueva ? m.d : null, responde: { e: 'visto', n: m.n } };
    }
    return {
      sale(datos) { const m = { e: 'seguro', n: ++n, d: datos }; pend.set(m.n, m); return m; },
      llega(m) {
        if (m === null || m === undefined) return NADA();
        if (m.e === 'seguro') return llegaSeguro(m);
        if (m.e === 'visto') { pend.delete(m.n); return NADA(); }
        return { dato: m, responde: null };
      },
      pendientes: () => [...pend.values()],
    };
  }

  const RELOJ = { cada: (f, ms) => setInterval(f, ms), para: id => clearInterval(id) };

  // abre el canal base y le pone encima la libreta
  function canal(red, alMensaje, alEstado, { cada = 3000, reloj = RELOJ } = {}) {
    const lib = libreta();
    let base = null, vivo = true;
    const reenvia = () => { if (vivo && base) for (const m of lib.pendientes()) base.enviar(m); };
    const recibe = m => {
      const r = lib.llega(m);
      if (r.responde && base) base.enviar(r.responde);
      if (r.dato !== null && vivo) alMensaje(r.dato);
    };
    const estado = e => { if (e === 'unido') reenvia(); if (alEstado) alEstado(e); };
    base = red.canal(recibe, estado);
    const id = reloj.cada(reenvia, cada);
    return {
      enviar: d => base.enviar(d),
      enviarSeguro(d) { const m = lib.sale(d); base.enviar(m); },
      pendientes: () => lib.pendientes().length,
      cerrar() { vivo = false; reloj.para(id); base.cerrar(); },
    };
  }

  return { libreta, canal };
})();
if (typeof module !== 'undefined') module.exports = SALAS_ENTREGA;

;
// Fans of Pop · DUELO contra el CEO (fase 3 de la propuesta, 30-10-2026): el juego de verdad del pop-it, por turnos (es el «Nim»
// de los matemáticos, versión «pierde quien coge la última»). En tu turno revientas las burbujas que quieras, pero todas de la MISMA
// fila, y pulsas ¡LISTO!; luego le toca al CEO. Quien haga pop en la última, pierde burbuja.
// El CEO sabe la jugada perfecta, pero se equivoca a veces: empieza fallando mucho y, cada vez que le ganas, falla menos
// (SAVE.duelo.fallo, entre PP_CFG.duelo.fallo[0] y [1]). Cada victoria da monedas, las 5 primeras del día. No gasta corazones.
// Más adelante (fase 7) será PvP contra otra gente, con el CEO de reserva si no hay nadie en línea.
'use strict';
let PP_DUELO = null;   // { T, turno: 'yo' | 'ceo', fila, esta: [], fin: null | 'gana' | 'pierde', ultimo }
// un tablero de 6 filas de largos al azar (de 1 a 6), centradas: el arcoíris del pop-it
// espera (con su aviso) los dos fondos de la cortinilla contra el CEO y entonces corre `siga`: quien cierra una ventana antes de lanzar el duelo, o saca un
// aviso después, lo hace dentro de `siga` para no dejar una pantalla vacía ni un aviso sin duelo si el jugador cancela la espera
const ppDueloCeoCuando = siga => PP_CARGA.cuando(PP_CARGA.deFondos(ppCortFondos({ nim: { rival: 'ceo' } })), siga);
function ppNuevoDuelo() {
  if (PP_CARGA.espera(PP_CARGA.deFondos(ppCortFondos({ nim: { rival: 'ceo' } })), ppNuevoDuelo)) return;   // la cortinilla pinta tu panel y el del CEO: solo sus dos fondos (js/comun/partida/carga-dibujos.js)
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  for (let y = 0; y < n; y++) {
    const largo = 1 + Math.floor(Math.random() * n), x0 = Math.floor((n - largo) / 2);
    for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; }
  }
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  PP_DUELO = { T, turno: Math.random() < 0.5 ? 'yo' : 'ceo', fila: null, esta: [], fin: null };
  ppAdnEmpieza();
  ppCortEmpieza({ nim: { rival: 'ceo' } }, ppDueloEmpieza);   // la cortinilla de duelo (ADR 098); al acabar o saltarla, Lola y el turno del CEO
  ppIrA('duelo'); ppFxEntraSala(T); ppDueloBoton();
}
// lo que pasa al empezar de verdad el duelo contra el CEO de la portada (tras su cortinilla)
function ppDueloEmpieza() {
  if (!PP_DUELO || PP_PANT.actual !== 'duelo') return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  if (!PP_LOLA.actual && PP_LOLA.cola.length) ppLolaSiguiente();
  if (ppHabDPrevia()) ppHabCeoPrevia(PP_DUELO);   // Pellizco y Saque del equipo de Duelos (más abajo, con js/comun/nim/habilidades-duelo.js)
  else { ppDueloDiceQuien(PP_DUELO); if (PP_DUELO.turno === 'ceo') setTimeout(ppTurnoCeo, 1100); }
}
// quién empieza, como en los niveles con duelo y contra gente (tarea 511): «¡Empiezas tú!» o «¡Empieza el CEO!»
function ppDueloDiceQuien(D) {
  if (D.turno === 'yo') ppFlota(tr('¡Empiezas tú!'), 270, 240, '#ffd64a');
  else if (D.turno === 'ceo') ppFlota(tr('¡Empieza el CEO!'), 270, 240, '#ff8a2a');
}
// revienta UNA burbuja del duelo (de quien sea); devuelve true si era la última (y quien la revienta pierde)
// `quien`: 'yo', 'rival' (persona) o 'ceo', para su efecto de pop (js/modos/duelo/duelo-adornos.js, tarea #41)
function ppDueloRevienta(i, quien = 'ceo') {
  const T = PP_DUELO.T; T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  ppAdnPop(T, i, quien);
  return ppFilasDuelo(T).every(v => v === 0);
}
// toque de quien juega
function ppDueloToque(i) {
  const D = PP_DUELO; if (ppHabDQuitaToque(D, i)) return;   // el Pellizco antes del primer turno (js/comun/nim/habilidades-duelo.js)
  if (!D || D.fin || D.turno !== 'yo' || i < 0 || !D.T.mask[i] || !D.T.up[i]) return;
  const fila = Math.floor(i / D.T.n);
  if (D.fila !== null && fila !== D.fila) { ppFlota(tr('¡Solo en la misma fila!'), 270, 240, '#ff6ec7'); play('ppDano'); return; }
  D.fila = fila; D.esta.push(i); ppLolaToque();
  if (ppDueloRevienta(i, 'yo')) { if (D.pvp) ppPvpManda(D.esta.slice()); ppDueloFin('pierde'); return; }   // contra gente, el rival tiene que verla
  if (!ppFilasDuelo(D.T)[fila]) { ppDueloListo(); return; }   // ya no queda otra que pulsar en la fila: el turno pasa solo, sin ¡LISTO! (tarea 1063)
  ppDueloBoton();
}
function ppDueloListo() {
  const D = PP_DUELO; if (!D || D.fin || D.turno !== 'yo' || !D.esta.length) return;
  if (D.pvp) { ppPvpManda(D.esta.slice()); D.turno = 'rival'; D.fila = null; D.esta = []; ppDueloBoton(); return; }   // contra gente (js/modos/duelo/pvp.js)
  D.turno = 'ceo'; D.fila = null; D.esta = []; ppDueloBoton();
  setTimeout(ppTurnoCeo, 700);
}
function ppTurnoCeo() {
  const D = PP_DUELO; if (!D || D.fin || PP_PANT.actual !== 'duelo') return;
  if (ppCortActiva()) { setTimeout(ppTurnoCeo, 120); return; }
  if (PP_PANT.pausa) { setTimeout(ppTurnoCeo, 500); return; }
  const T = D.T, [fila, cuantas] = ppNimJugada(ppFilasDuelo(T), ppHabDFallo(SAVE.duelo.fallo));   // con el Despiste del equipo, falla más
  const sitios = []; for (let x = 0; x < T.n; x++) { const i = fila * T.n + x; if (T.mask[i] && T.up[i]) sitios.push(i); }
  sitios.sort(() => Math.random() - 0.5);
  D.fila = fila; ppFxHabilidad('ceo'); PP_ATAQUE_FX.luce('ceo', 'tablero');   // luce: su ataque al tablero, solo se ve (js/comun/ataques/ataques-fx.js)
  sitios.slice(0, cuantas).forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i)) { ppDueloFin('gana'); return; }
    if (k === cuantas - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; ppDueloBoton(); } }, 500);
  }, 380 * (k + 1)));
}
function ppDueloFin(res) {
  const D = PP_DUELO; if (D.fin) return; D.fin = res; ppDueloBoton();
  if (res === 'gana') ppPaseDuelo();   // puntos y misión, una vez por duelo (js/comun/pase/pase-nuevo.js)
  const S = SAVE.duelo, [mucho, poco] = PP_CFG.duelo.fallo;
  if (S.dia !== ppHoy()) { S.dia = ppHoy(); S.hoy = 0; }
  let monedas = 0;
  if (D.pvp) {   // contra gente: sus propias victorias; las monedas, de la misma bolsa del día que contra el CEO
    SAVE.pvp = SAVE.pvp || { gan: 0, per: 0 };
    ppPvpResultado(res);   // para el ranking «Contra gente», comprobado por el servidor (js/modos/duelo/pvp.js, tarea 697)
    if (res === 'gana') { SAVE.pvp.gan++; if (S.hoy < PP_CFG.duelo.premiosDia) { S.hoy++; monedas = PP_CFG.duelo.premio; SAVE.monedas += monedas; } } else SAVE.pvp.per++;
    ppGuarda(); ppSubeMarcas(); play(res === 'gana' ? 'ppVictoria' : 'ppDerrota');
    setTimeout(() => {
      const n = ppEsc(D.pvp.nombre);
      const t = ppAbre(`<h2>${res === 'gana' ? tr('¡Has ganado a {n}!', { n }) : tr('{n} te ha ganado', { n })}</h2>
        ${monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>` : ''}
        <p class="pp-sub">${tr('Contra gente: {g} victorias · {p} derrotas', { g: SAVE.pvp.gan, p: SAVE.pvp.per })}</p>`);
      t.appendChild(ppBoton(tr('OTRO RIVAL'), 'pp-btn', () => { ppSalDuelo(); ppPvpBuscar(); }));
      t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalDuelo(); }));
    }, 900);
    return;
  }
  if (res === 'gana') { S.gan++; S.fallo = Math.max(poco, S.fallo - PP_CFG.duelo.paso); if (S.hoy < PP_CFG.duelo.premiosDia) { S.hoy++; monedas = PP_CFG.duelo.premio; SAVE.monedas += monedas; } monedas += ppHabDMonedas(); }   // la Hucha del equipo de Duelos
  else { S.per++; S.fallo = Math.min(mucho, S.fallo + PP_CFG.duelo.paso / 2); }
  if (res === 'gana') ppViaDuelo(false);   // cuenta para Patito y Zorrito (el CEO del menú no cuenta como jefe)
  ppGuarda(); ppSubeMarcas();
  play(res === 'gana' ? 'ppVictoria' : 'ppDerrota');
  setTimeout(() => {
    const t = ppAbre(`<h2>${res === 'gana' ? tr('¡Has ganado al CEO!') : tr('El CEO gana esta vez')}</h2>
      <p class="pp-sub">${res === 'gana' ? tr('Le has dejado la última burbuja. Dice que el tablero estaba amañado.') : tr('Te ha tocado hacer pop en la última burbuja. Se ríe como un villano de oficina.')}</p>
      ${monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>` : res === 'gana' ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas del duelo. ¡Vuelve mañana!')}</p>` : ''}
      <p class="pp-sub">${tr('Victorias: {g} · Derrotas: {p}', { g: S.gan, p: S.per })}</p>`);
    t.appendChild(ppBoton(tr('¡OTRO DUELO!'), 'pp-btn', () => ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); })));
    t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalDuelo(); }));
  }, 900);
}
function ppSalDuelo() { if (PP_DUELO && PP_DUELO.pvp) ppPvpLimpia(); PP_DUELO = null; ppDueloBoton(); ppIrA('titulo'); }
// el botón ¡LISTO! (HTML, debajo del tablero): solo en tu turno y con algo reventado
function ppDueloBoton() {
  const b = $pp('#pp-listo'); if (!b) return;
  b.classList.remove('pp-en-fila');   // en el duelo de la portada va en su sitio de siempre (en el del camino, en la fila de ayudas)
  b.hidden = !(PP_DUELO && !PP_DUELO.fin && PP_DUELO.turno === 'yo' && PP_DUELO.esta.length);
}
/* ---------- dibujo ---------- */
// las caras de arriba: con el perfil abierto (tarea #41), los personajes elegidos; si no, Lola contra el CEO o un amigo de gelatina
function ppDueloCaras(D) {
  const yo = PP_MI.perfil().personaje;
  if (!D.pvp) return [yo, 'ceo'];
  return [yo, D.pvp.perfil ? D.pvp.perfil.personaje : 'nubecita'];
}
function ppPintaDuelo(c, t) {
  const D = PP_DUELO, T = D.T, g = ppGeom(T.n), M = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js)
  c.save(); if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 5, rand(-1, 1) * PP_FX.temblor * 5);
  if (M.pinta('fondo')) ppPintaFondo(c, 'fondo-jefe', t);
  M.marca('fondo');
  if (M.pinta('marcador')) ppPintaCabeceraDuelo(c, D, t);
  M.marca('marcador');
  ppPintaTablero(c, T, t);   // marca él la bandeja, las burbujas y la arcoíris
  if (M.pinta('marcador')) ppPintaPieDuelo(c, D, g, t);
  M.marca('marcador');
  if (M.pinta('efectos')) { ppPintaEfectos(c, t); ppAdnPinta(c); }   // ppAdnPinta: tu efecto de pop, el del rival y las pegatinas que vuelan (js/modos/duelo/duelo-adornos.js)
  M.marca('efectos');
  c.restore();
}
// arriba: tú contra el CEO, y de quién es el turno
function ppPintaCabeceraDuelo(c, D, t) {
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.roundRect(20, 18, 500, PP_CABECERA_DUELO, 24); c.fill();
  const br = PP_FX.brilla.ceo || 0;
  const rival = D.pvp ? D.pvp.nombre.slice(0, 14) : tr('El CEO');   // contra gente, su apodo y un amigo de gelatina
  const [yo, suyo] = ppDueloCaras(D);
  // todo más grande (tarea #129): las caras, los nombres y el turno; lo que no cabe en su sitio encoge
  if (!PP_FX.vuelos.some(v => v.id === suyo)) ppSlimeRepuestoOImagen(c, suyo, 400, 100 - br * 12, 48, t, 1);   // a la izquierda del botón de pausa (mientras vuela con su ataque, solo en el aire)
  ppSlimeRepuestoOImagen(c, yo, 130, 100, 46, t, 1);
  ppTextoCabe(c, tr('Tú'), 130, 164, 30, 150, '#fff', '#c43a84');
  ppTextoCabe(c, rival, 400, 164, 30, 150, '#fff', '#3a3a6a');
  ppTitulo(c, tr('DUELO'), 265, 62, 44);
  ppPintaMonedero(c, 28, 32);   // arriba a la izquierda: a la derecha va el botón de pausa
  const txt = D.fin ? (D.fin === 'gana' ? tr('¡Ganas!') : D.pvp ? tr('¡Gana {n}!', { n: rival }) : tr('¡Gana el CEO!')) : D.turno === 'yo' ? tr('Tu turno') : D.pvp ? tr('Piensa {n}…', { n: rival }) : tr('Piensa el CEO…');
  const quedan = D.pvp ? ppPvpQuedan(D) : null;   // contra gente, los últimos segundos del turno (js/modos/duelo/pvp.js, tarea 694)
  if (quedan === null) ppTextoCabe(c, txt, 265, 126, 40, 165, D.turno === 'yo' ? '#ffd64a' : '#fff', '#7a4a8a');
  else ppTextoCabe(c, tr('{t} · {s} s', { t: txt, s: quedan }), 265, 126, 40, 165, '#ff6e6e', '#7a4a8a');
}
// abajo del tablero: la fila en la que estás jugando, marcada, y la regla
function ppPintaPieDuelo(c, D, g, t) {
  if (D.fila !== null && !D.fin) {
    c.save(); c.lineWidth = 6; c.strokeStyle = D.turno === 'yo' ? '#ffd64a' : '#8a8aa8'; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
    c.beginPath(); c.roundRect(g.x - 6, g.y + D.fila * g.celda + 2, g.lado + 12, g.celda - 4, g.celda / 2); c.stroke(); c.restore();
  }
  ppReglaDuelo(c, { x: 270, y: g.y + g.lado + 44, tam: 30, ancho: 480 }, '#fff', '#c43a84');   // en dos líneas y grande (tarea #129; js/comun/nim/nimnivel.js)
}
// Pellizco y Saque del equipo de Duelos en el duelo contra el CEO (lo llama ppDueloEmpieza; el resto, en js/comun/nim/habilidades-duelo.js): sin Saque, empieza quien tocó al azar
function ppHabCeoPrevia(D) {
  const azar = D.turno; D.turno = 'espera'; ppDueloBoton();
  D.previa = { T: D.T, natural: () => (azar === 'ceo' ? 'rival' : 'yo'), empieza: quien => ppHabCeoTurno(D, quien) };
  ppHabDPreviaSigue(D.previa);
}
function ppHabCeoTurno(D, quien) {
  D.previa = null;
  if (PP_DUELO !== D || D.fin) return;
  D.turno = quien === 'rival' ? 'ceo' : 'yo'; ppDueloBoton(); ppDueloDiceQuien(D);
  if (D.turno === 'ceo') setTimeout(ppTurnoCeo, 1100);
}
// el puerto del modo duelo (js/comun/pantallas/modos.js): su tablero y cómo va, para el medidor de fps y los ataques; su botón de salir de la
// pausa; y retar a un amigo y los retos que trae el latido (js/modos/duelo/amigos-reto.js)
PP_MODOS.apunta('duelo', {
  tablero: () => PP_DUELO && PP_DUELO.T,
  estado: T => ({ fin: PP_DUELO.fin || null, empezado: T.pops > 0 }),
  salir: () => ppSalDuelo(),
  textoSalir: () => tr('Salir del duelo'),
  retar: (codigo, nombre) => ppAmigosRetar(codigo, nombre),
  retos: lista => ppAmigosRetos(lista),
});

;
// Fans of Pop · EL PERFIL EN LOS DUELOS CONTRA GENTE (aplicación, por puertos; tarea #41, ADR 130, nodo n7): lo que lleva puesto tu rival
// para su panel del VS. Se pide al servidor (pop_perfil_sala, servidor/150), que lo comprueba: así nadie luce lo que no pagó y la sala no
// tiene que dar su cuenta. Nunca la foto (ADR 098). Las reglas están en js/comun/coleccion/perfil.js (PP_PERFIL.deSala); el pegamento con la sala, en js/modos/duelo/pvp.js.
'use strict';
const PP_PVP_PERFIL = Object.freeze({
  // `rpc(nombre, cuerpo)`: la llamada al servidor (CUENTA.rpc); `cat`: el catálogo con los personajes (PP_MI.cat)
  crea({ rpc, cat }) {
    // el perfil del jugador de esa `orden` en la sala; sin red, sin cuenta o si el servidor no contesta, lo de serie (lo gratis)
    async function rival(sala, orden) {
      let lista = null;
      try { lista = await rpc('pop_perfil_sala', { p_sala: sala }); } catch (e) { lista = null; }   // sin respuesta: lo de serie, como quien nunca se puso nada
      return PP_PERFIL.deSala(lista, orden, cat);
    }
    return Object.freeze({ rival });
  },
});

;
// Fans of Pop · REGLAS PURAS del duelo contra gente: qué jugada vale y quién pierde por tiempo, por ausencia o por salir de la app. Sin reloj (el tiempo
// entra como número en ms), sin DOM ni red. jugada(T, celdas) valida una jugada recibida; reloj/quedan/alVolver miden los topes y pausaLola para tu reloj mientras habla Lola; mensajeFin/leeFin son el aviso
// con el que quien pierde se lo dice al rival para que gane él y no ganen los dos. Pruebas: tests/pop/modos/duelo/pvp-reglas.test.mjs.
'use strict';
const PP_PVP_REGLAS = (() => {
  const MOTIVOS_FIN = ['tiempo', 'fuera', 'ultima', 'perdiste'];   // 'perdiste': quien gana por tiempo o ausencia del otro se lo dice

  const celdaBuena = (T, i) => Number.isInteger(i) && i >= 0 && i < T.n * T.n && T.mask[i] === 1 && T.up[i] === 1;

  // ¿vale esta jugada? Todas las celdas distintas, del tablero, con mask y up a 1 y en la misma fila
  function jugada(T, celdas) {
    if (!Array.isArray(celdas) || !celdas.length) return { ok: false, motivo: 'vacia' };
    if (new Set(celdas).size !== celdas.length || !celdas.every(i => celdaBuena(T, i))) return { ok: false, motivo: 'no_vale' };
    const fila = Math.floor(celdas[0] / T.n);
    if (!celdas.every(i => Math.floor(i / T.n) === fila)) return { ok: false, motivo: 'dos_filas' };
    return { ok: true, celdas, fila };
  }

  // qué pasa ahora: 'pierdo_tiempo' | 'rival_ido' | 'rival_tiempo' | 'sigue'
  function reloj(estado, ahora, topes) {
    const enTurno = ahora - estado.desdeTurno;
    if (estado.turno === 'yo' && enTurno >= topes.turno) return 'pierdo_tiempo';
    if (ahora - estado.ultimaSenal >= topes.ausente) return 'rival_ido';
    if (estado.turno === 'rival' && enTurno >= topes.turno + topes.margen) return 'rival_tiempo';
    return 'sigue';
  }

  // mientras Lola explica en TU turno (un globo que se va solo, 3 a 8 s; tarea 885), tu reloj no corre: se le suma lo que pasó desde la última
  // mirada (previo), sin pasar de ahora y como mucho topes.pausa en todo el duelo. Ese tope es menor que el margen que te da el rival, así que su
  // reloj y el tuyo nunca discrepan en quién perdió. estado: { turno, desdeTurno, pausado }; devuelve el mismo estado con los dos números al día
  function pausaLola(estado, ahora, previo, habla, topes) {
    if (!habla || estado.turno !== 'yo') return estado;
    const suma = Math.max(0, Math.min(ahora - previo, ahora - estado.desdeTurno, topes.pausa - estado.pausado));
    return { ...estado, desdeTurno: estado.desdeTurno + suma, pausado: estado.pausado + suma };
  }

  // segundos enteros que le quedan al turno en curso (sin margen), nunca menos de 0
  const quedan = (estado, ahora, topes) => Math.max(0, Math.ceil((topes.turno - (ahora - estado.desdeTurno)) / 1000));

  // al volver a la app tras estar fuera
  const alVolver = (fueraMs, topes) => (fueraMs >= topes.fuera ? 'pierdo_fuera' : 'sigue');

  const mensajeFin = motivo => ({ t: 'fin', motivo });
  const leeFin = m => (m && m.t === 'fin' && MOTIVOS_FIN.includes(m.motivo) ? m.motivo : null);

  return { jugada, reloj, pausaLola, quedan, alVolver, mensajeFin, leeFin };
})();
if (typeof module !== 'undefined') module.exports = PP_PVP_REGLAS;

;
// Fans of Pop · DUELOS CONTRA GENTE (31-10-2026, Daniel: «un modo contra la gente, tus amigos, y al azar»). El mismo duelo de
// js/modos/duelo/duelo.js (pop-it por turnos, pierde quien revienta la última), pero contra otra persona, sobre las SALAS de core
// (core/js/sistema/salas.js, servidor/89-salas.sql):
// · RETAR A UN AMIGO: abres una sala y compartes su código de 4 letras o el enlace (?sala=CODIGO); tu amigo entra con él.
// · RIVAL AL AZAR: pop_buscar_rival (servidor/104) te mete en la sala de alguien que espera o abre una tuya. Si en
//   PP_PVP_ESPERA segundos no aparece nadie, juegas contra el CEO y el juego lo dice claro (nunca se hace pasar por una persona).
// El anfitrión reparte el tablero (las filas) y quién empieza; cada jugada viaja por el canal en directo de la sala. Si tu rival se
// va a mitad, ganas. Solo cuentas vinculadas (como las salas de los demás juegos).
// Tarea 694 (ADR 400): las jugadas van con entrega segura (core/js/sistema/salas-entrega.js: se reenvían hasta que el otro dice «visto») y las
// reglas de tiempo y ausencia son de js/modos/duelo/pvp-reglas.js con las cifras de PP_CFG.dueloGente (js/modos/duelo/ajustes-duelos.js): cada turno
// tiene un tope, el rival se da por ido tras un rato sin ninguna señal (latido por el canal) y quien vuelve a la app tras estar fuera demasiado pierde
// él y se lo dice al otro, para que nunca ganen los dos. Quien gana por tiempo o ausencia también se lo dice al otro («perdiste»).
// Cada móvil apunta en sus datos de la sala qué versión del duelo juega (PP_PVP_VERSION): contra uno de antes (sin ese dato, p. ej. la release
// mientras la alfa ya lleva esto) se juega como antes: jugadas sueltas, sin reloj y «se ha ido» con los 20 s de la sala.
'use strict';
const PP_PVP = { red: null, sala: null, buscando: null, espera: null, fueraDesde: null };
const PP_PVP_VERSION = 2;
const PP_PVP_DATOS = () => ({ pvp: PP_PVP_VERSION });   // lo que cada uno pone en sus datos de la sala
const PP_PVP_ESPERA = 25;   // segundos buscando rival antes de jugar contra el CEO
// el perfil del rival para el VS (js/comun/amigos/pvp-perfil.js, tarea #41): lo pide al servidor con la cuenta
const PP_PVP_PERFIL_SRV = PP_PVP_PERFIL.crea({ rpc: (nombre, cuerpo) => CUENTA.rpc(nombre, cuerpo), cat: PP_MI.cat });
// el VS lleva el panel de perfil de cada uno: el tuyo se espera antes de entrar (su fondo) y el del rival, cuando llega su perfil (ppPvpCortinilla)
const ppPvpFondosPide = () => PP_CARGA.deFondos([PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
/* ---------- el menú de duelos ---------- */
function ppVentanaDuelos() {
  if (PP_CARGA.espera(ppPvpFondosPide(), ppVentanaDuelos)) return;
  ppPvpMandaPendientes();   // los resultados de duelos que no llegaron al servidor (tarea 697)
  const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${tr('Por turnos, pop en una fila. ¡Pierde quien haga la última!')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('CONTRA EL CEO'), 'pp-btn', () => ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); })));
  col.appendChild(ppBoton(tr('RIVAL AL AZAR'), 'pp-btn2 pp-rosa', ppPvpBuscar));
  col.appendChild(ppBoton(tr('RETAR A UN AMIGO'), 'pp-btn2 pp-social', ppPvpCrear));
  col.appendChild(ppBoton(tr('TENGO UN CÓDIGO'), 'pp-btn2 pp-azul', ppPvpPideCodigo));
  if (typeof ppVentanaPareja === 'function' && ppEsPruebas()) col.appendChild(ppBoton(tr('EN PAREJA'), 'pp-btn2 pp-social', ppVentanaPareja));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><small>${tr('Victorias contra gente: {g} · Derrotas: {p}', { g: (SAVE.pvp || {}).gan || 0, p: (SAVE.pvp || {}).per || 0 })}</small></p>`);
  ppBotonVolver(t, ppCierra, { tema: 'duelos' });
}
const ppPvpPuede = () => { if (typeof SALAS !== 'undefined' && SALAS.puede()) return true; ppPvpAviso(tr(typeof SALAS !== 'undefined' ? SALAS.errorTexto('cuenta_no_vinculada') : 'Necesitas conexión para jugar con amigos.')); return false; };
function ppPvpAviso(txt) { const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${txt}</p>`); ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' }); }
const ppPvpError = e => ppPvpAviso(tr(SALAS.errorTexto(e)));
/* ---------- buscar rival al azar ---------- */
function ppPvpBuscar() {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const t = ppAbre(`<h2>${tr('Buscando rival…')}</h2><div class="pp-cofre pp-gira">${ppIcono('i-pista', 90, '#bfe9ff')}</div><p class="pp-sub" id="pp-pvp-cuenta"></p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  const red = PP_PVP.red = SALAS.red('pop'), t0 = Date.now();
  PP_PVP.espera = setInterval(() => {
    const el = $pp('#pp-pvp-cuenta'), quedan = Math.max(0, PP_PVP_ESPERA - Math.floor((Date.now() - t0) / 1000));
    if (el) el.textContent = tr('Si nadie aparece en {n} s, te reta el CEO.', { n: quedan });
    if (quedan <= 0) { ppPvpLimpia(); ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); ppFlota(tr('No hay nadie, ¡te reta el CEO!'), 270, 240, '#ff8a2a'); }); }
  }, 500);
  CUENTA.rpc('pop_buscar_rival', { p_datos: PP_PVP_DATOS() })
    .then(s => { if (PP_PVP.red !== red) return; red.seguir(ppPvpSala); return red.unirse(s.codigo, PP_PVP_DATOS()); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- retar a un amigo ---------- */
// abre una sala nueva de 2 y, cuando está creada, llama a alCrear(s); lo usa también el reto desde Amigos (js/modos/duelo/amigos-reto.js)
function ppPvpAbreSala(alCrear) {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  red.crear(2, PP_PVP_DATOS()).then(s => { if (PP_PVP.red === red) alCrear(s); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
// pasa el código o el enlace de la sala por donde el móvil deje (compartir o portapapeles)
function ppPvpComparte(s) {
  const enlace = SALAS.enlace(s.codigo), txt = tr('¡Te reto a un duelo de burbujas en Fans of Pop! Código: {c}', { c: s.codigo });
  if (navigator.share) navigator.share({ title: 'Fans of Pop', text: txt, url: enlace }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + enlace).then(() => ppFlota(tr('¡Enlace copiado!'), 270, 300, '#4fc964'));
}
function ppPvpCrear() {
  ppPvpAbreSala(s => {
    const t = ppAbre(`<h2>${tr('Reta a un amigo')}</h2><p class="pp-sub">${tr('Pásale este código o el enlace:')}</p><p class="pp-codigo">${s.codigo}</p>
      <p class="pp-sub" id="pp-pvp-estado">${tr('Esperando a tu amigo…')}</p>`);
    t.appendChild(ppBoton(tr('COMPARTIR ENLACE'), 'pp-btn', () => ppPvpComparte(s)));
    t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  });
}
function ppPvpPideCodigo() {
  const t = ppAbre(`<h2>${tr('Tengo un código')}</h2><p class="pp-sub">${tr('Escribe las 4 letras que te ha pasado tu amigo:')}</p>
    <input id="pp-pvp-codigo" class="pp-entrada" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false">`);
  t.appendChild(ppBoton(tr('ENTRAR'), 'pp-btn', () => { const c = ($pp('#pp-pvp-codigo').value || '').trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) ppPvpEntraCodigo(c); }));
  ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' });
  setTimeout(() => { const i = $pp('#pp-pvp-codigo'); if (i) i.focus(); }, 50);
}
function ppPvpEntraCodigo(codigo) {
  if (PP_CARGA.espera(ppPvpFondosPide(), () => ppPvpEntraCodigo(codigo))) return;
  if (SALAS.codigoUrl()) SALAS.quitaCodigoUrl();
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  const t = ppAbre(`<h2>${tr('Entrando…')}</h2><p class="pp-codigo">${codigo}</p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));   // si el servidor no contesta, se puede salir (tarea 973)
  // si al entrar ya habías cancelado, se sale de la sala para no dejar al amigo esperando a nadie
  red.unirse(codigo, PP_PVP_DATOS()).then(() => { if (PP_PVP.red !== red) red.salir(); }).catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- la sala: empezar, jugadas y abandonos ---------- */
// cada vez que cambia la sala
function ppPvpSala(s) {
  if (!s) return;   // la sala ya no existe (se cerró mientras estabas fuera): el duelo lo acaban el latido o el aviso del rival
  PP_PVP.sala = s;
  const vivos = s.jugadores.filter(j => j.vivo), rival = s.jugadores.find(j => !j.yo);
  if (s.estado === 'espera' && s.anfitrion && vivos.length >= 2) {
    // el anfitrión reparte: 6 filas de largos al azar y quién empieza
    const filas = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 6)), ordenes = s.jugadores.map(j => j.orden);
    PP_PVP.red.poner({ filas, empieza: ordenes[Math.floor(Math.random() * ordenes.length)] }, true).catch(() => {});
  }
  if (s.estado === 'jugando' && s.datos && s.datos.filas && !(PP_DUELO && PP_DUELO.pvp)) ppPvpEmpieza(s);
  // tu rival ha salido de la sala a propósito (ya no está en ella): ganas. Si solo calla (sin red, otra app), lo decide el latido (ppPvpMira);
  // contra un móvil de antes, como antes: más de 20 s sin dar señales a la sala
  const D = PP_DUELO;
  if (D && D.pvp && !D.fin && s.estado === 'jugando' && (!rival || (!D.pvp.nuevo && !rival.vivo))) ppPvpGana(tr('Tu rival se ha ido'));
}
function ppPvpEmpieza(s) {
  clearInterval(PP_PVP.espera);
  ppCierra();
  const yo = s.jugadores.find(j => j.yo), rival = s.jugadores.find(j => !j.yo);
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  s.datos.filas.forEach((largo, y) => { const x0 = Math.floor((n - largo) / 2); for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; } });
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  const ahora = Date.now();
  PP_DUELO = { T, turno: s.datos.empieza === yo.orden ? 'yo' : 'rival', fila: null, esta: [], fin: null,
    pvp: { nombre: (rival && rival.nombre) || tr('Tu rival'), canal: null, perfil: null, espera: [], desdeTurno: ahora, ultimaSenal: ahora, mirado: ahora, pausado: 0, tic: null,
      nuevo: !!(rival && rival.datos && rival.datos.pvp >= PP_PVP_VERSION) } };
  PP_DUELO.pvp.canal = SALAS_ENTREGA.canal(PP_PVP.red, m => ppPvpMensaje(m));   // los mensajes sueltos de un móvil de antes pasan tal cual
  if (PP_DUELO.pvp.nuevo) {
    PP_DUELO.pvp.tic = setInterval(ppPvpMira, PP_CFG.dueloGente.latido);
    PP_DUELO.pvp.ticLola = setInterval(ppPvpLolaMira, PP_CFG.dueloGente.lolaCada);   // el globo de Lola dura 3 a 8 s: el latido (5 s) no lo vería entero
    document.addEventListener('visibilitychange', ppPvpVisible); }
  ppPvpEmpiezaServidor(s);   // la pareja de este duelo, para el ranking (tarea 697)
  if (typeof ppAmigosConocido === 'function') ppAmigosConocido(s);   // sugeridos de la pestaña Amigos (js/modos/duelo/amigos-reto.js)
  ppIrA('duelo'); ppFxEntraSala(T); ppDueloBoton(); ppAdnEmpieza();
  play('ppRescate');
  ppPvpCortinilla(s, rival);
}
// con el perfil abierto (tarea #41), el duelo contra gente abre con la cortinilla: tu panel contra el de tu rival. Sale enseguida con lo de
// serie y, cuando el servidor contesta, se cambia por lo que lleva puesto de verdad
function ppPvpCortinilla(s, rival) {
  const D = PP_DUELO, panel = { perfil: PP_PERFIL.inicial(PP_MI.cat), cat: PP_MI.cat, nombre: D.pvp.nombre };
  D.pvp.perfil = panel.perfil;
  ppCortEmpieza({ nim: { rival: 'ceo' } }, ppPvpArranca, panel);
  if (rival) PP_PVP_PERFIL_SRV.rival(s.sala, rival.orden).then(p => {
    if (PP_DUELO !== D) return;
    D.pvp.perfil = p;
    // su panel cambia cuando su fondo está, sin aviso ni fallo (pideCallado): en pleno duelo no se tapa la partida ni se recarga la página; si no
    // llega, se queda el de por defecto. Llegue cuando llegue, vale mientras sigas en este duelo, aunque ya haya cambiado la pantalla
    PP_CARGA.pideCallado(PP_CARGA.deFondos([PP_PERFIL.fondoDe(p, PP_MI.cat)]), () => { if (PP_DUELO === D) panel.perfil = p; });
  });
}
// empieza de verdad (tras la cortinilla, si la hay): los tutoriales, quién empieza y las jugadas del rival que llegaron mientras tanto
function ppPvpArranca() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  ppFlota(D.turno === 'yo' ? tr('¡Empiezas tú!') : tr('Empieza {n}', { n: D.pvp.nombre }), 270, 240, '#ffd64a');
  D.pvp.desdeTurno = Date.now();   // el reloj del primer turno empieza al acabar la cortinilla
  D.pvp.espera.splice(0).forEach(ppPvpMensaje);
}
// tu jugada, al pulsar ¡LISTO! (o al reventar la última, que pierdes)
function ppPvpManda(celdas) {
  const D = PP_DUELO; if (!D || !D.pvp || !D.pvp.canal) return;
  const m = { t: 'jugada', celdas };
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(m); else D.pvp.canal.enviar(m);   // un móvil de antes no entiende la entrega segura
  D.pvp.desdeTurno = Date.now();
}
// la jugada del rival: sus burbujas se revientan una a una
function ppPvpMensaje(m) {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin || !m) return;
  D.pvp.ultimaSenal = Date.now();   // cualquier cosa que llega (también el latido) dice que tu rival sigue ahí
  if (m.t === 'latido') return;
  if (m.t === 'pegatina') { ppAdnRecibe(m); return; }   // una pegatina que lanza tu rival (js/modos/duelo/duelo-adornos.js)
  if (ppCortActiva()) { D.pvp.espera.push(m); return; }   // mientras tú ves la cortinilla, lo del rival espera (ppPvpArranca)
  const fin = PP_PVP_REGLAS.leeFin(m);
  if (fin === 'perdiste') { ppPvpFin('pierde', tr('¡Se acabó tu tiempo!')); return; }   // tu rival te dio por perdido (tiempo o ausencia)
  if (fin) { ppPvpFin('gana', fin === 'tiempo' ? tr('A tu rival se le acabó el tiempo') : tr('Tu rival se ha ido')); return; }
  if (m.t === 'jugada' && D.turno === 'rival') ppPvpJugadaRival(D, m.celdas);
}
// la jugada del rival, si vale (pvp-reglas.js: celdas vivas de una sola fila): sus burbujas se revientan una a una y luego te toca
function ppPvpJugadaRival(D, celdasMsg) {
  const r = PP_PVP_REGLAS.jugada(D.T, celdasMsg); if (!r.ok) return;
  D.fila = r.fila;
  r.celdas.forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i, 'rival')) { ppDueloFin('gana'); return; }
    if (k === r.celdas.length - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; D.pvp.desdeTurno = Date.now(); ppDueloBoton(); play('ppPista'); } }, 400);
  }, 300 * (k + 1)));
}
/* ---------- el reloj: latido, tope del turno, ausencia y salir de la app (tarea 694) ---------- */
const ppPvpEstadoReloj = D => ({ turno: D.turno === 'yo' ? 'yo' : 'rival', desdeTurno: D.pvp.desdeTurno, ultimaSenal: D.pvp.ultimaSenal });
// cada PP_CFG.dueloGente.latido ms: tu señal al rival y mirar los topes (no corre durante la cortinilla; mientras habla Lola, ppPvpLolaMira)
function ppPvpMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  D.pvp.canal.enviar({ t: 'latido' });
  const ahora = Date.now();
  if (ppCortActiva()) { D.pvp.desdeTurno = ahora; return; }
  const que = PP_PVP_REGLAS.reloj(ppPvpEstadoReloj(D), ahora, PP_CFG.dueloGente);
  if (que === 'pierdo_tiempo') ppPvpPierde('tiempo', tr('¡Se acabó tu tiempo!'));
  else if (que === 'rival_ido') ppPvpGana(tr('Tu rival se ha ido'));
  else if (que === 'rival_tiempo') ppPvpGana(tr('A tu rival se le acabó el tiempo'));
}
// cada PP_CFG.dueloGente.lolaCada ms: el globo de Lola que se va solo (el tutorial del primer duelo) no gasta tu turno (pvp-reglas.js pausaLola, con su tope)
function ppPvpLolaMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  const ahora = Date.now(), previo = D.pvp.mirado; D.pvp.mirado = ahora;
  if (!ppCortActiva()) ppPvpPausaLola(D, ahora, previo);
}
function ppPvpPausaLola(D, ahora, previo) {
  const f = PP_LOLA.actual, habla = !!f && PP_LOLA_SOLA.seVaSola(f);   // aparcado por la cortinilla, actual es null
  const p = PP_PVP_REGLAS.pausaLola({ turno: D.turno, desdeTurno: D.pvp.desdeTurno, pausado: D.pvp.pausado }, ahora, previo, habla, PP_CFG.dueloGente);
  D.pvp.desdeTurno = p.desdeTurno; D.pvp.pausado = p.pausado;
}
// segundos que le quedan a TU turno, para la cabecera (js/modos/duelo/duelo.js); null si no hay que enseñarlos (aún no, o no es tu turno)
function ppPvpQuedan(D) {
  if (!D || !D.pvp || !D.pvp.nuevo || D.fin || D.turno !== 'yo' || ppCortActiva()) return null;
  const s = PP_PVP_REGLAS.quedan(ppPvpEstadoReloj(D), Date.now(), PP_CFG.dueloGente);
  return s <= PP_CFG.dueloGente.aviso ? s : null;
}
// el final que decide este móvil o que llega del otro
function ppPvpFin(res, txt) { const D = PP_DUELO; if (!D || D.fin) return; ppCortCancela(); ppFlota(txt, 270, 240, res === 'gana' ? '#ff8a2a' : '#ff6ec7'); ppDueloFin(res); }
// ganas por tiempo o ausencia del rival: se lo dices («perdiste») por si sigue ahí, para que no gane él también
function ppPvpGana(txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin('perdiste'));
  ppPvpFin('gana', txt);
}
// pierdes tú (tiempo o fuera demasiado): se lo dices al rival con entrega segura para que gane él, y no los dos
function ppPvpPierde(motivo, txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin(motivo));
  ppPvpFin('pierde', txt);
}
// al volver a la app: si has estado fuera demasiado rato, pierdes tú (tu rival ya te habrá dado por ido o lo hará con tu aviso).
// Solo escucha mientras dura un duelo contra un móvil nuevo (lo pone ppPvpEmpieza y lo quita ppPvpLimpia)
function ppPvpVisible() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) { PP_PVP.fueraDesde = null; return; }
  if (document.hidden) { PP_PVP.fueraDesde = Date.now(); return; }
  const fuera = PP_PVP.fueraDesde === null ? 0 : Date.now() - PP_PVP.fueraDesde; PP_PVP.fueraDesde = null;
  if (PP_PVP_REGLAS.alVolver(fuera, PP_CFG.dueloGente) === 'pierdo_fuera') ppPvpPierde('fuera', tr('Has estado fuera demasiado rato'));
}
/* ---------- el resultado para el ranking (tarea 697, ADR 410) ---------- */
// La pestaña «Contra gente» del ranking cuenta solo las victorias que tu rival no discute (servidor/317-pop-duelos-comprobados.sql): al empezar el duelo
// se apunta la pareja en el servidor (pop_duelo_empieza) y al acabar, si ganaste o perdiste (pop_duelo_resultado). El resultado espera en
// SAVE.pvpPendientes hasta que el servidor contesta: un corte de red no lo pierde y se manda otra vez al abrir los duelos. Con las salas de pruebas
// (?salas=local) no hay nada que apuntar. Un fallo ya lo apunta CUENTA.rpc en errores_juego; un servidor de antes sin la función no es un fallo.
const PP_PVP_PENDIENTES_MAX = 10;
const ppPvpSinFuncion = e => /could not find|PGRST202|HTTP 404/i.test(String((e && e.message) || e));
const ppPvpConServidor = () => typeof CUENTA !== 'undefined' && !SALAS.local();
function ppPvpEmpiezaServidor(s) {
  if (!ppPvpConServidor() || !s || !s.sala) return;
  CUENTA.rpc('pop_duelo_empieza', { p_sala: s.sala }, ppPvpSinFuncion)
    .catch(() => { /* apuntado por CUENTA.rpc: al acabar, pop_duelo_resultado apunta la pareja si aún puede */ });
}
function ppPvpResultado(res) {
  const s = PP_PVP.sala; if (!ppPvpConServidor() || !s || !s.sala) return;
  SAVE.pvpPendientes = (SAVE.pvpPendientes || []).concat([{ sala: s.sala, gana: res === 'gana' }]).slice(-PP_PVP_PENDIENTES_MAX);
  ppGuarda(); ppPvpMandaPendientes();
}
// manda los resultados que esperan; el que el servidor contesta (bien o con su motivo) sale de la lista
function ppPvpMandaPendientes() {
  if (!ppPvpConServidor() || !CUENTA.activa) return;
  for (const p of (SAVE.pvpPendientes || []).slice()) {
    CUENTA.rpc('pop_duelo_resultado', { p_sala: p.sala, p_gana: p.gana }, ppPvpSinFuncion)
      .then(r => {
        SAVE.pvpPendientes = (SAVE.pvpPendientes || []).filter(x => x.sala !== p.sala); ppGuarda();
        if (r && r.ok) PP_RANK.datos = {};   // el ranking se vuelve a pedir con la cifra nueva
      })
      .catch(() => { /* sin red o servidor de antes: se queda en la lista para la próxima vez */ });
  }
}
function ppPvpLimpia() {
  clearInterval(PP_PVP.espera);
  if (PP_DUELO && PP_DUELO.pvp) { clearInterval(PP_DUELO.pvp.tic); clearInterval(PP_DUELO.pvp.ticLola); }
  document.removeEventListener('visibilitychange', ppPvpVisible); PP_PVP.fueraDesde = null;
  if (PP_DUELO && PP_DUELO.pvp && PP_DUELO.pvp.canal) PP_DUELO.pvp.canal.cerrar();
  if (PP_PVP.red) PP_PVP.red.salir();
  PP_PVP.red = null; PP_PVP.sala = null;
}

;
// Fans of Pop · RANKING MUNDIAL (31-10-2026, Daniel: «el mejor del mundo al Memoria, al modo normal, difícil…»), con el servidor
// (servidor/104-pop-ranking-y-rival.sql). Cuatro clasificaciones: la mejor ronda de MEMORIA, las ESTRELLAS del camino normal, las del
// DIFÍCIL y las victorias CONTRA GENTE (desde la tarea 697 las cuenta el servidor con el resultado de cada duelo: servidor/317-pop-duelos-comprobados.sql). Se suben solas (ppSubeMarcas) al acabar algo que
// pueda mejorarlas y al arrancar, con la cuenta de core (también la de invitado, sin pedir nada). En el ranking solo sale tu apodo.
'use strict';
const PP_RANK = { tab: 'estrellas', filtro: 'todo', datos: {}, subiendo: false };   // filtro: el de la pestaña «Estrellas»
const ppHayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
// tus marcas de ahora: las estrellas salen de tu récord por nivel (SAVE.mejor: 'd' delante = difícil, 'p' = pesadilla; reglas en js/comun/amigos/ranking-reglas.js).
// Suben también el difícil solo y la pesadilla sola (servidor/307-pop-ranking-por-dificultad.sql)
function ppMisMarcas() {
  const duelos = (SAVE.duelo ? SAVE.duelo.gan : 0) + (SAVE.pvp ? SAVE.pvp.gan : 0) + (SAVE.dueloNivel || 0), memoria = (SAVE.memoria && SAVE.memoria.marca) || 0;   // Memoria: solo rondas sin ayudas (tarea 439)
  return PP_RANKING_REGLAS.marcasConDificultad(SAVE.mejor, duelos, memoria);
}
function ppSubeMarcas() {
  if (!ppHayRanking()) return;
  PP_COMBO.sube();   // los puntos de combo de la semana van aparte (js/comun/combos/combos.js, tarea 396)
  if (PP_RANK.subiendo) return;
  const R = PP_RANKING_REGLAS, m = ppMisMarcas(), clave = R.claveSubida(m);
  if (clave === SAVE.marcasSubidas || !R.hayMarcas(m)) return;
  PP_RANK.subiendo = true;
  CUENTA.rpc('pop_marca', R.paramsMarca(m))
    .then(() => { SAVE.marcasSubidas = clave; ppGuarda(); PP_RANK.datos = {}; })
    .catch(e => { if (/marca_imposible/.test(String(e && (e.message || e)))) { SAVE.marcasSubidas = clave; ppGuarda(); } })
    .finally(() => { PP_RANK.subiendo = false; });
}
window.addEventListener('online', () => setTimeout(ppSubeMarcas, 1500));
// con los combos (js/comun/combos/combos.js, tarea 396), la pestaña «Combos»: los puntos de combo de esta semana. El reto del día ya no es una pestaña
// (tarea 411: «Hoy» parecía un ranking mundial roto): tiene su propia ventana, que se abre desde su tarjeta de Memoria
const PP_RANK_TABS = [['estrellas', 'Estrellas'], ['memoria', 'Memoria'], ['duelos', 'Duelos']];   // «duelos»: las victorias contra gente que cuenta el servidor (tarea 697), no lo que manda el móvil
// «Estrellas» es el global con un filtro dentro (tarea 809, ADR 402); no hay pestaña «Difícil»
const ppRankTabs = () => [['combos', 'Combos'], ...PP_RANK_TABS];
// la tabla de pop_ranking y la unidad de la pestaña `tab`; la de «Estrellas», la del filtro elegido
function ppRankTabla(tab) {
  if (tab === 'estrellas') { const f = PP_RANKING_REGLAS.filtroDe(PP_RANK.filtro); return [f[2], tr(f[3])]; }
  return [tab === 'combos' ? 'combos:' + PP_COMBO.lunes() : tab, { estrellas: tr('estrellas'), memoria: tr('rondas'), combos: tr('puntos'), duelos: tr('victorias') }[tab]];   // el de la semana, con su lunes
}
// los botones del filtro de «Estrellas»: Todo, Fácil, Difícil y Pesadilla, con el estilo de las pestañas
function ppRankFiltro(t) {
  const caja = document.createElement('div'); caja.className = 'pp-tabs pp-rank-filtro';
  for (const [k, txt] of PP_RANKING_REGLAS.FILTROS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_RANK.filtro === k ? ' pp-on' : ''); b.textContent = tr(txt);
    b.onclick = () => { play('select'); PP_RANK.filtro = k; ppVentanaRanking(); }; caja.appendChild(b);
  }
  t.appendChild(caja);
}
function ppVentanaRanking(tab) {
  if (tab) PP_RANK.tab = tab;
  if (!ppRankTabs().some(([k]) => k === PP_RANK.tab)) PP_RANK.tab = 'estrellas';
  ppSubeMarcas();
  const t = ppAbre(`<h2>${tr('Ranking mundial')}</h2>`, true);
  t.classList.add('pp-rank-pantalla');   // a pantalla completa (tarea 1023; Pepins, 27-12-2026), como la de Memoria
  const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
  for (const [k, txt] of ppRankTabs()) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_RANK.tab === k ? ' pp-on' : ''); b.textContent = tr(txt);
    b.onclick = () => { play('select'); ppVentanaRanking(k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs);
  if (PP_RANK.tab === 'estrellas') ppRankFiltro(t);
  const caja = document.createElement('div'); caja.className = 'pp-ranking'; t.appendChild(caja);
  ppBotonVolver(t, ppCierra, { tema: 'ranking' });
  const [tabla, unidad] = ppRankTabla(PP_RANK.tab);
  const nota = PP_RANK.tab === 'combos' ? '<br>' + tr('COMBO x3 = 1 punto, x4 = 2… Se empieza de cero cada lunes.') : '';
  ppRankLista(caja, tabla, unidad, nota);
}
// el ranking del RETO DEL DÍA `dia` (js/modos/memoria/reto-dia.js; tarea 411): su propia ventana, con «Volver» a `volver`
function ppVentanaRankingReto(dia, volver) {
  const t = ppAbre(`<h2>${tr('RETO DEL DÍA')}</h2><p class="pp-sub">${tr('Ranking de hoy. Solo cuenta el intento gratis.')}</p>`, true);
  const caja = document.createElement('div'); caja.className = 'pp-ranking'; t.appendChild(caja);
  ppBotonVolver(t, volver, { tema: 'ranking' });
  ppRankLista(caja, 'hoy:' + dia, tr('rondas'), '');
}
// el podio de los 3 primeros (tarea 1023): 2.º, 1.º y 3.º, cada escalón con su compañero encima, que cae y se queda botando; sin jugador, el escalón queda vacío
const PP_RANK_PODIO = [[2, 'bunny'], [1, 'lola'], [3, 'copito']];
function ppRankPodio(tres) {
  return '<div class="pp-podio">' + PP_RANK_PODIO.map(([n, id]) => {
    const f = tres[n - 1];
    return `<div class="pp-escalon pp-e${n}${f && f.yo ? ' pp-yo' : ''}">${f ? ppViaDibujoHtml(id, n === 1 ? 84 : 68) : ''}<i>${n}</i>`
      + `<span>${f ? ppEsc(f.nombre || '') : ''}</span><b>${f ? Number(f.puntos).toLocaleString() : ''}</b></div>`;
  }).join('') + '</div>';
}
const ppRankFila = f => `<div class="pp-rfila pp-rk${f.yo ? ' pp-yo' : ''}"><i>${f.puesto}.</i><span>${ppEsc(f.nombre || '')}</span><b>${Number(f.puntos).toLocaleString()}</b></div>`;
// la lista `k` en `caja` (de lo ya pedido o del servidor): el podio de los 3 primeros, las filas hasta el 50, tu fila y los participantes en `unidad`, con `nota` debajo
function ppRankLista(caja, k, unidad, nota) {
  caja.dataset.k = k;   // si mientras carga se abre otra lista en esta caja, la respuesta vieja no se pinta
  const pinta = d => {
    if (!caja.isConnected || caja.dataset.k !== k) return;
    if (!d.lista.length) { caja.innerHTML = `<p class="pp-sub">${tr('Todavía no hay nadie: ¡abre tú el ranking!')}</p>`; return; }
    caja.innerHTML = ppRankPodio(d.lista.slice(0, 3)) + d.lista.slice(3).map(ppRankFila).join('') + (d.yo && d.yo.puesto > 50 ? `<div class="pp-rpuntos">…</div>${ppRankFila(d.yo)}` : '')
      + (d.lista.length < 8 ? `<p class="pp-sub pp-hueco">${tr('¡Aún cabe gente!')}</p>` : '')   // la lista tiene alto fijo (tarea 462): el hueco no queda vacío
      + `<p class="pp-sub"><small>${d.yo ? '' : tr('Juega para salir aquí.') + ' '}${tr('{n} participantes · en {u}', { n: d.total, u: unidad })}${nota}</small></p>`;
  };
  if (!ppHayRanking()) { caja.innerHTML = `<p class="pp-sub">${tr('El ranking necesita conexión.')}</p>`; return; }
  if (PP_RANK.datos[k]) { pinta(PP_RANK.datos[k]); return; }
  caja.innerHTML = `<p class="pp-sub">${tr('Cargando…')}</p>`;
  ppRankPide(k)
    .then(d => { PP_RANK.datos[k] = d || { lista: [], yo: null, total: 0 }; pinta(PP_RANK.datos[k]); })
    .catch(() => { if (caja.isConnected && caja.dataset.k === k) caja.innerHTML = `<p class="pp-sub">${tr('No se ha podido cargar. Prueba otra vez en un rato.')}</p>`; });
}
const ppEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// lo que se pide al servidor: el del reto del día, al modo Memoria (js/modos/memoria/reto-dia.js, por js/comun/pantallas/modos.js); el de combos, a js/comun/combos/combo-servidor.js; los demás, a pop_ranking
function ppRankPide(k) {
  const ok = r => { if (!r.ok) throw new Error(r.error); return r; };
  if (k.startsWith('combos:')) return PP_COMBO.ranking(k.slice(7)).then(ok);
  if (!k.startsWith('hoy:')) return CUENTA.rpc('pop_ranking', { p_tabla: k });
  return (PP_MODOS.pide('memoria', 'rankingDelDia', k.slice(4)) || Promise.resolve({ ok: false, error: 'sin_memoria' })).then(ok);   // sin Memoria, «no se ha podido cargar»
}

;
// Fans of Pop · MEMORIA, LAS REGLAS (dominio, tarea #141 fase 1): qué tablero toca en cada ronda (crece de 3x3 a 4x4 y luego a la
// forma del mundo), la nota de cada burbuja (de grave a aguda por orden), la velocidad y las ayudas de cada dificultad, el instrumento
// de cada mundo, qué mundos se pueden elegir, el récord de cada dificultad y las dos ayudas de la fase 2 (ADR 216): seguir tras fallar
// (una vez por partida) y repetir la melodía (con monedas, contadas; tarea 419), y la marca del ranking (solo rondas sin ayudas; tarea 439). Todo son funciones puras sobre los datos que se les pasan
// (PP_CFG.memoria, PP_FORMAS, PP_FORMAS_MUNDO): sin reloj, azar, SAVE ni dibujo. Lo usan js/modos/memoria/memoria.js y js/modos/memoria/memoria-elige.js.
'use strict';
const PP_MEM_R = (() => {
  const DIFICULTADES = Object.freeze(['facil', 'normal', 'dificil']);
  const PENTA = [0, 2, 4, 7, 9];   // los grados de la pentatónica (semitonos dentro de la octava)
  const DO5 = 523.25;              // la primera nota de PP_NOTAS: el 3x3 suena igual que antes
  const MAX_ARRIBA = 12;           // la nota más aguda: la 13.ª de PP_NOTAS (2637 Hz); los tableros grandes bajan por abajo

  // la dificultad válida (lo que no se conoce es Normal)
  const dificultad = id => (DIFICULTADES.includes(id) ? id : 'normal');
  // lo de cada dificultad: cuánto se multiplica el paso y su mínimo, a los cuántos segundos de duda brilla la buena (0 = nunca) y si
  // la melodía se ve (luces) o solo se oye
  function ajustesDe(cfg, id) {
    const d = cfg.dificultades[dificultad(id)];
    return Object.freeze({ id: dificultad(id), paso: d.paso, pasoMin: d.pasoMin, pista: d.pista, luces: d.luces });
  }
  // cuánto dura cada burbuja de la melodía en la ronda r (segundos): la de siempre por el multiplicador de la dificultad
  const paso = (cfg, id, r) => {
    const d = ajustesDe(cfg, id);
    return Math.max(cfg.pasoMin * d.pasoMin, (cfg.paso - (r - 1) * cfg.acelera) * d.paso);
  };
  // ¿brilla ya la buena como pista? (Fácil, tras `pista` segundos sin tocar)
  const tocaPista = (ajustes, espera) => ajustes.pista > 0 && espera >= ajustes.pista;

  // el tablero de la ronda r en el mundo m: lleno de 3x3, lleno de 4x4 y, desde `crece.forma`, la forma del mundo
  function formaDe(cfg, formas, formasMundo, m, r) {
    const c = cfg.crece;
    if (r < c.lado4) return lleno(cfg.lado);
    if (r < c.forma) return lleno(4);
    const propias = formasMundo[m] && formasMundo[m][c.ladoForma];
    if (propias && propias.length) return propias[0];
    const comunes = formas[c.ladoForma];
    return comunes[((m % comunes.length) + comunes.length) % comunes.length];
  }
  const lleno = n => Array.from({ length: n }, () => '#'.repeat(n));
  // de las filas de texto ('#' = burbuja) al tablero: { lado, mask }
  const mascara = forma => ({ lado: forma.length, mask: forma.join('').split('').map(ch => (ch === '#' ? 1 : 0)) });
  // ¿cambia el tablero al empezar la ronda r? (para avisar y dar un respiro)
  const crece = (cfg, r) => r === cfg.crece.lado4 || r === cfg.crece.forma;

  // el puesto de la burbuja i entre las que hay (de arriba a la izquierda a abajo a la derecha)
  function puesto(mask, i) { let k = 0; for (let j = 0; j < i; j++) if (mask[j]) k++; return k; }
  // la nota (Hz) de la burbuja con puesto k de `total`: la pentatónica desde Do5 hacia arriba; si no caben, empieza más grave
  function nota(k, total) {
    const s = k - Math.max(0, total - 1 - MAX_ARRIBA), oct = Math.floor(s / 5), g = PENTA[((s % 5) + 5) % 5];
    return Math.round(DO5 * Math.pow(2, oct + g / 12));
  }
  // la burbuja que se añade a la melodía: una de las del tablero que no sea la última (no se vería), elegida con `u` (de 0 a 1, el azar
  // de quien llama: el de siempre o el del reto del día, con semilla)
  function elige(mask, ultima, u) {
    const libres = [...mask.keys()].filter(i => mask[i] && i !== ultima);
    return libres[Math.min(libres.length - 1, Math.floor(u * libres.length))];
  }
  // la melodía en el tablero nuevo: cada burbuja pasa a la del tablero nuevo más cercana a su mismo sitio (en proporción)
  function traduce(sec, nViejo, maskNuevo, nNuevo) {
    return sec.map(i => {
      const x = ((i % nViejo) + 0.5) / nViejo * nNuevo - 0.5, y = (Math.floor(i / nViejo) + 0.5) / nViejo * nNuevo - 0.5;
      let mejor = -1, dist = Infinity;
      maskNuevo.forEach((v, j) => {
        if (!v) return;
        const d = (j % nNuevo - x) ** 2 + (Math.floor(j / nNuevo) - y) ** 2;
        if (d < dist - 1e-9) { dist = d; mejor = j; }
      });
      return mejor;
    });
  }

  // el instrumento del mundo m (el de la caja de música si no tiene)
  const instrumento = (cfg, m) => cfg.instrumentos[m] || cfg.instrumentos[0];
  // qué mundos se pueden elegir: los que ya has alcanzado en el camino (`nivel`, desde 0); el primero, siempre
  function abiertos(nivel, niveles) {
    let inicio = 0;
    return niveles.map(n => { const si = inicio <= Math.max(0, nivel); inicio += n; return si; });
  }
  // el mundo elegido si se puede; si no, el último abierto
  function mundoValido(m, abiertosLista) {
    if (abiertosLista[m]) return m;
    return Math.max(0, abiertosLista.lastIndexOf(true));
  }

  // el récord de una dificultad: Normal es el de siempre (S.record; al ranking va S.marca, sin ayudas); Fácil y Difícil, en S.records
  const recordDe = (S, id) => (dificultad(id) === 'normal' ? S.record || 0 : (S.records && S.records[dificultad(id)]) || 0);
  // lo que cambia en S al acabar con `rondas` en esa dificultad (solo si es récord); `nuevo` dice si lo es
  function conRecord(S, id, rondas) {
    const d = dificultad(id);
    if (rondas <= recordDe(S, d)) return { nuevo: false, cambios: {} };
    if (d === 'normal') return { nuevo: true, cambios: { record: rondas } };
    return { nuevo: true, cambios: { records: Object.assign({}, S.records, { [d]: rondas }) } };
  }
  // la marca del RANKING (tarea 439): solo Normal y solo con rondas `limpias` (sin ayudas); S.marca. Devuelve lo que cambia ({} si nada)
  const conMarca = (S, id, limpias) => (dificultad(id) === 'normal' && limpias > (S.marca || 0) ? { marca: limpias } : {});
  // las rondas superadas antes de la primera ayuda (`ayudaEn`: la ronda en la que se usó; sin ayuda, todas)
  const rondasLimpias = (e, rondas) => (e.ayudaEn ? Math.min(rondas, e.ayudaEn - 1) : rondas);

  /* ---------- las ayudas (fase 2, ADR 216). `e` es el estado de la partida: { limpio, seguido, fase, sec, pistas, pistaRonda } ---------- */
  // en una partida `limpio` (un duelo contra gente, cuando lo haya) no vale ninguna ayuda
  const ok = () => Object.freeze({ ok: true });
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  // ¿se ofrece seguir tras este fallo? Una vez por partida y solo si ya has repetido alguna melodía (`desdeRonda`)
  const puedeSeguir = (e, cfg) => !e.limpio && !e.seguido && e.sec.length >= cfg.seguir.desdeRonda;
  // lo que cambia al seguir: apunta la ronda de la primera ayuda (desde ahí no sube al ranking) y la misma ronda, con la misma melodía, se enseña otra vez desde el principio
  const trasSeguir = e => Object.freeze({ seguido: true, ayudaEn: e.ayudaEn || e.sec.length, fase: 'mira', paso: 0, sigue: 0 });
  // cuántas veces queda «Repetir melodía» en esta partida
  const pistasQuedan = (e, cfg) => (e.limpio ? 0 : Math.max(0, cfg.pista.porPartida - (e.pistas || 0)));
  // ¿se ve el botón? En tu turno, si quedan y no la has usado ya en esta ronda
  const hayPista = (e, cfg) => e.fase === 'toca' && pistasQuedan(e, cfg) > 0 && e.pistaRonda !== e.sec.length;
  // ¿se puede usar ahora con esas monedas? Los fallos, con nombre: limpio, fase, agotada, ronda, monedas
  function puedePista(e, monedas, cfg) {
    if (e.limpio) return error('limpio');
    if (e.fase !== 'toca') return error('fase');
    if (pistasQuedan(e, cfg) <= 0) return error('agotada');
    if (e.pistaRonda === e.sec.length) return error('ronda');
    if (!(monedas >= cfg.pista.monedas)) return error('monedas');
    return ok();
  }
  // lo que cambia al usarla: apunta la ronda de la primera ayuda, una menos, gastada en esta ronda, y la melodía se enseña otra vez (tu turno empieza de cero)
  const trasPista = e => Object.freeze({ pistas: (e.pistas || 0) + 1, pistaRonda: e.sec.length, ayudaEn: e.ayudaEn || e.sec.length, fase: 'mira', paso: 0, sigue: 0 });
  // el cobro de la partida cuando se cobra dos veces (al fallar y al acabar tras seguir): el récord vale si lo fue alguna vez y las
  // monedas se suman
  const sumaCobro = (a, b) => Object.freeze(a ? { nuevo: a.nuevo || b.nuevo, monedas: a.monedas + b.monedas, lleno: b.lleno } : { ...b });

  return Object.freeze({ elige, puedeSeguir, trasSeguir, pistasQuedan, hayPista, puedePista, trasPista, sumaCobro, DIFICULTADES, dificultad, ajustesDe, paso, tocaPista, formaDe, mascara, crece, puesto, nota, traduce, instrumento, abiertos, mundoValido, recordDe, conRecord, conMarca, rondasLimpias });
})();

;
// Fans of Pop · MEMORIA, LA CANCIÓN DE CADA MUNDO (tarea de Daniel, 16-12-2026): cada pop que aciertas en tu turno toca la siguiente nota de una
// canción de dominio público, con el instrumento del mundo; la canción sigue de ronda en ronda y vuelve a empezar al acabar. Lo que se enseña
// (la melodía al azar, con la nota de cada burbuja) no cambia: solo suena distinto lo que aciertas. Dominio puro: notas MIDI y cuentas, sin reloj,
// azar, SAVE ni sonido. Lo usa js/modos/memoria/memoria.js (ppMemToque). Autores y fechas: docs/guia/juegos/pop/memoria.md.
'use strict';
const PP_CANCION_R = (() => {
  // el orden de la lista es el de los mundos: Sakura cae en el 1 y en el 8, el del koto; las demás rotan
  const CANCIONES = Object.freeze([
    Object.freeze({ id: 'jingle', nombre: 'Jingle Bells', notas: [76, 76, 76, 76, 76, 76, 76, 79, 72, 74, 76, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 79] }),
    Object.freeze({ id: 'sakura', nombre: 'Sakura', notas: [69, 69, 71, 69, 69, 71, 69, 71, 72, 71, 69, 71, 69, 65, 64] }),
    Object.freeze({ id: 'oda', nombre: 'Oda a la Alegría', notas: [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74] }),
    Object.freeze({ id: 'estrellita', nombre: 'Estrellita', notas: [72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72] }),
    Object.freeze({ id: 'fray', nombre: 'Fray Santiago', notas: [72, 74, 76, 72, 72, 74, 76, 72, 76, 77, 79, 76, 77, 79] }),
    Object.freeze({ id: 'elisa', nombre: 'Para Elisa', notas: [76, 75, 76, 75, 76, 71, 74, 72, 69] }),
    Object.freeze({ id: 'noche', nombre: 'Noche de Paz', notas: [79, 81, 79, 76, 79, 81, 79, 76, 86, 86, 83, 84, 84, 79, 81, 81, 84, 83, 81, 79, 81, 79, 76] }),
  ]);
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // la canción del mundo m: rotan por orden
  const deMundo = m => CANCIONES[entero(m) % CANCIONES.length];
  // la frecuencia (Hz) de la nota número `paso` (cuenta desde 0; al acabar la canción vuelve a empezar)
  const nota = (cancion, paso) => 440 * 2 ** ((cancion.notas[entero(paso) % cancion.notas.length] - 69) / 12);
  return Object.freeze({ CANCIONES, deMundo, nota });
})();

;
// Fans of Pop · MODO RELAX, las reglas (tarea 964): los paisajes que se pueden elegir, el tamaño de cada tablero y lo que revienta un
// toque y los tableros de cada día. Sin corazones, toques, estrellas ni premios: al vaciar un tablero cae otro más grande; hay unos gratis al día
// y cada anuncio voluntario da más (tarea 970). Dominio puro; lo conecta js/modos/relax/relax.js.
'use strict';
const PP_RELAX_R = (() => {
  // `fondo`: el dibujo de un mundo; `noche`: su versión de noche; `cancion`: la tranquila que ya tiene el juego (core, musica-mundos)
  const PAISAJES = Object.freeze([
    Object.freeze({ id: 'lago', nombre: 'Lago de noche', fondo: 'fondo-lago', noche: true, cancion: 'mundo-lago' }),
    Object.freeze({ id: 'playa', nombre: 'Playa de noche', fondo: 'fondo-playa', noche: true, cancion: 'mundo-mar' }),
    Object.freeze({ id: 'bosque', nombre: 'Bosque de día', fondo: 'fondo-bosque', noche: false, cancion: 'mundo-bosque' }),
  ]);
  const LADOS = Object.freeze([3, 4, 4, 5, 5, 6, 6, 7]);   // del 8.º tablero del día en adelante, 7x7: con más habría que hacer zoom
  const GRATIS = 10, POR_ANUNCIO = 5;
  const entero = v => (Number.isInteger(v) && v > 0 ? v : 0);
  // el paisaje guardado o, si no existe, el primero
  const paisaje = id => PAISAJES.find(p => p.id === id) || PAISAJES[0];
  // el lado del tablero número `n` del día (desde 0)
  const lado = n => LADOS[Math.min(n, LADOS.length - 1)];
  // lo guardado, puesto en el día `hoy`: otro día empieza de cero (conserva el paisaje)
  const delDia = (s, hoy) => (s.dia === hoy ? { paisaje: s.paisaje, dia: hoy, hechos: entero(s.hechos), extra: entero(s.extra) } : { paisaje: s.paisaje, dia: hoy, hechos: 0, extra: 0 });
  const quedan = d => Math.max(0, GRATIS + d.extra - d.hechos);
  const conTablero = d => ({ ...d, hechos: d.hechos + 1 });
  const conAnuncio = d => ({ ...d, extra: d.extra + POR_ANUNCIO });
  // las burbujas que revienta tocar: las de `afectadas` que sigan levantadas
  const revienta = (up, afectadas) => afectadas.filter(i => up[i] > 0);
  const vacio = up => Array.from(up).every(v => !v);
  return Object.freeze({ PAISAJES, GRATIS, POR_ANUNCIO, paisaje, lado, delDia, quedan, conTablero, conAnuncio, revienta, vacio });
})();
if (typeof module !== 'undefined') module.exports = PP_RELAX_R;

;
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
  const t = ppAbre(`<h2>${tr('¡Qué a gusto!')}</h2><img class="pp-dibujo-ventana" src="${ppDibujoRuta('dib-lola-siesta')}" alt=""><p class="pp-sub">${tr('Has hecho {n} tableros hoy.', { n: ppRelaxDia().hechos })}</p><p class="pp-sub">${tr('Mañana tienes otros {n}.', { n: PP_RELAX_R.GRATIS })}</p>`);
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
  ppPintaFranja(c, tr('RELAX'), '#4aa8e8', '#1c5f99');
  ppRelaxPintaPie(c, R);
  ppPintaEfectos(c, t);
}
// la frase y los circulitos de los paisajes; el puesto, con el aro dorado
function ppRelaxPintaPie(c, R) {
  ppPintaPildora(c, tr('Al terminar el tablero, cae otro'), PP_V.H - 138, 22, '#2b5f8a', '#9fd4ff');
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

;
// Fans of Pop · EL TABLERO DEL DÍA, las reglas (tarea 963, ADR 460): cada día un tablero igual para todos y con un solo intento. Qué
// nivel toca, lo guardado de hoy, el límite de toques y el premio. Dominio puro: el día (AAAA-MM-DD), los niveles y lo guardado entran
// por parámetro; lo conecta js/modos/diario/diario.js.
'use strict';
const PP_DIARIO_R = (() => {
  const MARGEN = 2;    // toques de sobra sobre el mínimo: difícil, pero sin compañeros ni ayudas se puede
  const SALTO = 37;    // primo: recorre todos los niveles antes de repetir y no da dos días seguidos del mismo mundo
  const LADO_MAX = 6;  // con 7x7 o más haría falta el zoom de la sala
  const TOQUES_MIN = 6, TOQUES_MAX = 16;   // mínimo de toques del tablero: ni regalado ni eterno
  const MS_DIA = 86400000;
  // los niveles candidatos, en el orden en que se prueban el día `dia`: el que toca y, por si no vale (muy grande), los siguientes
  function orden(dia, niveles) {
    const n = niveles.length, ini = ((Math.round(Date.parse(dia) / MS_DIA) * SALTO) % n + n) % n;
    return niveles.map((_, k) => niveles[(ini + k) % n]);
  }
  // `ficha(g)`: { lado, minimo } de ese nivel
  const vale = ({ lado, minimo }) => lado <= LADO_MAX && minimo >= TOQUES_MIN && minimo <= TOQUES_MAX;
  const elige = (dia, niveles, ficha) => orden(dia, niveles).find(g => vale(ficha(g))) ?? null;
  // lo de hoy: lo guardado si es de hoy (o de un día posterior: un reloj atrasado no da otro intento); si no, uno sin empezar
  function delDia(guardado, hoy, nivel) {
    if (guardado && guardado.dia >= hoy) return guardado;
    return { dia: hoy, g: nivel(), toques: [], fin: null, estrellas: 0, monedas: 0 };
  }
  const limite = minimo => minimo + MARGEN;
  const conToque = (e, i) => ({ ...e, toques: [...e.toques, i] });
  // el premio por resolverlo: el doble de lo que da un nivel con esas estrellas
  const premio = (estrellas, cfg) => (cfg.nivel + estrellas * cfg.estrella) * 2;
  const acaba = (e, gana, estrellas, cfg) => (gana ? { ...e, fin: 'gana', estrellas, monedas: premio(estrellas, cfg) } : { ...e, fin: 'pierde' });
  return Object.freeze({ MARGEN, LADO_MAX, TOQUES_MIN, TOQUES_MAX, orden, vale, elige, delDia, limite, conToque, premio, acaba });
})();
if (typeof module !== 'undefined') module.exports = PP_DIARIO_R;

;
// Fans of Pop · EL TABLERO DEL DÍA en el juego (tarea 963, ADR 460): un nivel de pop-it del modo Difícil de la región 1, el mismo para
// todos ese día, sin compañeros, ayudas ni toques de racha, y un solo intento. Cada toque se guarda (SAVE.diario): salir a medias y
// volver sigue donde estaba. Al resolverlo paga monedas una vez; se gane o no, se puede compartir. No cuesta corazones.
// Las reglas puras, en js/modos/diario/diario-reglas.js. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
let PP_DIA = null;   // { T, mundo }
const PP_DIA_X = Object.freeze({ x: 490, y: 62, r: 34 });
// los niveles que pueden salir: los de pop-it de la región 1 (sin duelos ni jefes)
function ppDiarioNiveles() {
  const lista = [];
  for (let m = 0; m < PP_MUNDOS_POR_REGION && m < PP_MUNDOS.length; m++) {
    const ini = ppInicioMundo(m);
    for (let g = ini; g < ini + PP_MUNDOS[m].niveles; g++) if (!ppEsNim(g, 1)) lista.push(g);
  }
  return lista;
}
// lo que las reglas miran de un nivel para saber si vale
function ppDiarioFicha(g) {
  const d = ppNivel(g, 1);
  return { lado: d.lado, minimo: d.minimo ?? d.opt.length };
}
const ppDiarioHoy = () => PP_DIARIO_R.delDia(SAVE.diario, ppHoy(), () => PP_DIARIO_R.elige(ppHoy(), ppDiarioNiveles(), ppDiarioFicha));
const ppDiarioHecho = () => !!SAVE.diario && SAVE.diario.dia >= ppHoy() && !!SAVE.diario.fin;
// el tablero de hoy con los toques que ya se dieron
function ppDiarioTablero(e) {
  const d = ppNivel(e.g, 1), T = ppNuevoTablero(d, { pista: 0, equipo: [] });
  T.limite = PP_DIARIO_R.limite(T.minimo);
  for (const i of e.toques) ppToca(T, i);
  return T;
}
function ppNuevoDiario() {
  const e = ppDiarioHoy();
  if (e.fin) { ppDiarioVentana(); return; }
  const mundo = ppNivel(e.g, 1).mundo;
  if (PP_CARGA.espera(PP_CARGA.deMundo(mundo), ppNuevoDiario)) return;
  SAVE.diario = e; ppGuarda();
  PP_DIA = { T: ppDiarioTablero(e), mundo };
  ppCierra(); ppIrA('diario'); ppFxEntraSala(PP_DIA.T);
  ppTutorial('diario');
  // con otra versión del juego el nivel puede haber cambiado y los toques guardados ya lo acaban: se cierra
  const T = PP_DIA.T;
  if (T.hecho || T.toques >= T.limite) ppDiarioAcaba(T.hecho);
}
function ppSalDiario() { PP_DIA = null; ppCierra(); ppIrA('titulo'); }
function ppDiarioPop(i) {
  const T = PP_DIA.T;
  if (i < 0 || !T.mask[i] || T.hecho) return;
  const r = ppToca(T, i); if (!r) return;
  SAVE.diario = PP_DIARIO_R.conToque(SAVE.diario, i);
  ppLolaToque(); ppFxToque(T, i, r);
  if (r.hecho || r.sinToques) ppDiarioAcaba(r.hecho);
  ppGuarda();
}
function ppDiarioAcaba(gana) {
  const T = PP_DIA.T; T.hecho = true;
  SAVE.diario = PP_DIARIO_R.acaba(SAVE.diario, gana, gana ? ppEstrellas(T) : 0, PP_CFG.monedas);
  SAVE.monedas += SAVE.diario.monedas;
  if (gana) ppFxConfeti(T);
  play(gana ? 'ppVictoria' : 'ppDerrota');
  setTimeout(() => { if (PP_DIA && PP_DIA.T === T) ppDiarioVentana(); }, 900);
}
// el resultado de hoy (al acabar y al volver a tocar el botón de la portada)
function ppDiarioVentana() {
  const e = SAVE.diario, gana = e.fin === 'gana';
  const t = ppAbre(`<h2>${tr(gana ? '¡Resuelto!' : '¡Casi!')}</h2>`);
  if (gana) t.insertAdjacentHTML('beforeend', `<p class="pp-diario-est">${[1, 2, 3].map(k => `<span${k > e.estrellas ? ' class="pp-apagada"' : ''}>${ppIcono('i-estrella', 62, '#ffc52e')}</span>`).join('')}</p><p class="pp-sub">+${ppMonedasHtml(e.monedas)}</p>`);
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('¡Mañana hay otro!')}</p>`);
  const comp = ppBoton(tr('COMPARTIR'), 'pp-btn', () => { play('select'); ppCompartirTexto(ppDiarioTexto(e), comp); });
  t.appendChild(comp);
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-volver', ppSalDiario));
}
function ppDiarioTexto(e) {
  const fecha = e.dia.slice(8, 10) + '/' + e.dia.slice(5, 7);
  if (e.fin !== 'gana') return tr('Tablero del día {fecha} de Fans of Pop: hoy me ha podido. ¿Tú lo sacas?', { fecha });
  return tr('Tablero del día {fecha} de Fans of Pop: resuelto en {n} toques, {e} de 3 estrellas. ¿Me superas?', { fecha, n: e.toques.length, e: e.estrellas });
}
// un toque en el lienzo (lo llama js/principal.js): la X o una burbuja
function ppDiarioToque(lx, ly) {
  if (Math.hypot(lx - PP_DIA_X.x, ly - PP_DIA_X.y) <= PP_DIA_X.r + 6) { play('select'); ppSalDiario(); return; }
  ppDiarioPop(ppCeldaEn(ppGeom(PP_DIA.T.n), lx, ly));
}
/* ---------- dibujo ---------- */
// qué hace la burbuja especial de ese mundo (la frase de Lola, escrita fija: así no se da por explicada para el camino, quien aún no ha llegado)
const ppDiarioPista = m => (m > 0 && m < 9 ? PP_TUTO['w' + (m + 1) + 'n1'][0].t : '');
function ppPintaDiario(c, t) {
  const { T, mundo } = PP_DIA;
  ppPintaFondo(c, PP_MUNDOS[mundo].fondo, t);
  ppPintaTablero(c, T, t);
  ppPintaFranja(c, tr('TABLERO DEL DÍA'), '#ffab2e', '#8a4b00');
  ppPintaPildora(c, tr('Quedan {n} toques', { n: Math.max(0, T.limite - T.toques) }), 156, 32, '#a8326c', '#ff9ccb');
  const pista = ppDiarioPista(mundo);
  if (pista) ppPintaPildora(c, tr(pista), PP_V.H - 170, 22, '#7a3a7a', '#ff9ccb');
  ppPintaPildora(c, tr('Solo un intento'), PP_V.H - 108, 24, '#8a4b00', '#ffc52e');
  ppPintaEfectos(c, t);
}
// el botón de la portada (js/comun/pantallas/portada-barra.js): lo que toca hoy, con un calendario (ic-dia, de Yoshi) o, ya jugado, un visto verde
const PP_DIARIO_VISTO = '<svg class="pp-diario-ico" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" fill="#4fc964" stroke="#fff" stroke-width="4"/><path d="M14 26l8 8 15-17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ppDiarioIcono = () => (ppDiarioHecho() ? PP_DIARIO_VISTO : `<img class="pp-diario-ico" src="${ppDibujoRuta('ic-dia')}" alt="">`);
function ppDiarioBoton() {
  const b = $pp('#pp-diario'); if (!b) return;
  b.hidden = !ppEsPruebas();
  b.innerHTML = ppDiarioIcono() + `<span>${tr(ppDiarioHecho() ? 'HOY YA ESTÁ' : 'TABLERO DEL DÍA')}</span>`;
}
// el puerto del modo (js/comun/pantallas/modos.js)
PP_MODOS.apunta('diario', {
  boton: ppDiarioBoton,
  tablero: () => PP_DIA && PP_DIA.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppSalDiario(),
  textoSalir: () => tr('Salir'),
});

;
// Fans of Pop · CREA TU NIVEL, las reglas (tarea 958): qué se puede pintar en el tablero de 7x7, cuándo se puede retar y cómo va un nivel
// dentro de un enlace (sin servidor): ?nivel=<casillas en base 36>-<toques a igualar>&de=<nombre>. Dominio puro; lo conecta js/modos/crea/crea.js.
'use strict';
const PP_CREA_R = (() => {
  const LADO = 7, LADO_XL = 10, LADO_XXL = 12, LADO_XXXL = 14, LADO_JUMBO = 16, MINIMO = 6, TOPE_TOQUES = 999, NOMBRE_MAX = 20;
  // huecos para guardar niveles (tarea 988; sin tope para quien juega: el 999 solo protege de un guardado roto) y tableros grandes, en perlas
  const HUECOS_GRATIS = 1, HUECOS_TOPE = 999, PRECIO_HUECO = 10, PRECIO_XL = 30;
  // los tamaños: `clave` es dónde se guarda el dibujo en el hueco y `marca` la letra que va delante en el enlace.
  // Los precios de XXL, XXXL y Jumbo son una propuesta, a falta del sí de Daniel (tarea 996)
  const TAMANOS = Object.freeze([
    Object.freeze({ lado: LADO, clave: 'n', marca: '', nombre: '', precio: 0 }),
    Object.freeze({ lado: LADO_XL, clave: 'x', marca: 'X', nombre: 'XL', precio: PRECIO_XL }),
    Object.freeze({ lado: LADO_XXL, clave: 'y', marca: 'Y', nombre: 'XXL', precio: 50 }),
    Object.freeze({ lado: LADO_XXXL, clave: 'z', marca: 'Z', nombre: 'XXXL', precio: 70 }),
    Object.freeze({ lado: LADO_JUMBO, clave: 'j', marca: 'J', nombre: 'JUMBO', precio: 100 }),
  ]);
  const tamano = lado => TAMANOS.find(t => t.lado === lado) || TAMANOS[0];
  // lo que se puede poner en una casilla; la posición en la lista es el número que viaja en el enlace y `esp` el de PP_ESP
  const PIEZAS = Object.freeze([
    Object.freeze({ id: 'vacia', esp: 0 }),
    Object.freeze({ id: 'normal', esp: 0 }),
    Object.freeze({ id: 'hielo', esp: 1 }),
    Object.freeze({ id: 'concha', esp: 2 }),
    Object.freeze({ id: 'cohete', esp: 3 }),
  ]);
  const HERRAMIENTAS = Object.freeze(['normal', 'hielo', 'concha', 'cohete', 'vacia']);
  const vacio = (lado = LADO) => Array(lado * lado).fill(0);
  const ladoDe = dibujo => (TAMANOS.find(t => t.lado * t.lado === dibujo.length) || TAMANOS[0]).lado;
  const numero = id => PIEZAS.findIndex(p => p.id === id);
  // el dibujo con esa casilla cambiada (el mismo dibujo si no cambia nada o la casilla o la herramienta no existen)
  function pinta(dibujo, i, herramienta) {
    const n = numero(herramienta);
    if (n < 0 || !Number.isInteger(i) || i < 0 || i >= dibujo.length || dibujo[i] === n) return dibujo;
    const d = dibujo.slice(); d[i] = n; return d;
  }
  const cuantas = dibujo => dibujo.filter(v => v > 0).length;
  const vale = dibujo => cuantas(dibujo) >= MINIMO;
  // lo que necesita ppNuevoTablero: la forma, los golpes de cada burbuja y las especiales
  const tablero = dibujo => ({ lado: ladoDe(dibujo), mask: dibujo.map(v => (v ? 1 : 0)), need: dibujo.map(v => (v ? 1 : 0)), esp: dibujo.map(v => PIEZAS[v].esp) });
  const toquesValen = t => Number.isInteger(t) && t >= 1 && t <= TOPE_TOQUES;
  const nombreLimpio = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, NOMBRE_MAX);
  // un tablero grande lleva delante su letra (el base 36 va en minúsculas)
  function codifica(dibujo) {
    let n = 0n;
    for (const v of dibujo) n = n * 5n + BigInt(v);
    return tamano(ladoDe(dibujo)).marca + n.toString(36);
  }
  // el dibujo de un código, o null si no es de un tablero que valga
  function descodifica(codigo) {
    const d = lee(codigo, (TAMANOS.find(t => t.marca && codigo[0] === t.marca) || TAMANOS[0]).lado);
    return d && vale(d) ? d : null;
  }
  /* ---------- lo guardado: huecos, tamaños comprados y el pase de un anuncio ---------- */
  const hueco = h => {
    const g = h || {}, t = TAMANOS.some(x => x.clave === g.t) ? g.t : 'n';
    const dibujos = Object.fromEntries(TAMANOS.map(x => [x.clave, g[x.clave] || null]));
    return { ...dibujos, t, ...(g.a ? { a: g.a } : {}) };
  };
  // lo guardado puesto en forma: { huecos, extra, act, xl, grandes, pase }; el dibujo único de antes pasa al primer hueco.
  // El XL sigue en `xl`; XXL, XXXL y Jumbo comprados, en `grandes` por su clave
  function estado(guardado) {
    const g = guardado || {}, extra = Math.min(HUECOS_TOPE - HUECOS_GRATIS, Math.max(0, Math.floor(g.extra) || 0));
    const lista = Array.isArray(g.huecos) ? g.huecos : [{ n: g.dibujo }];
    const huecos = Array.from({ length: HUECOS_GRATIS + extra }, (_, i) => hueco(lista[i]));
    const grandes = TAMANOS.slice(2).map(t => t.clave).filter(k => Array.isArray(g.grandes) && g.grandes.includes(k));
    return { huecos, extra, act: Number.isInteger(g.act) && g.act >= 0 && g.act < huecos.length ? g.act : 0, xl: g.xl === true, grandes, pase: g.pase === true };
  }
  const puedeXL = e => e.xl || e.pase;
  const puede = (e, lado) => (lado === LADO ? true : lado === LADO_XL ? puedeXL(e) : (e.grandes || []).includes(tamano(lado).clave));
  const compraTamano = (e, lado) => {
    if (lado === LADO_XL) return { ...e, xl: true };
    const { clave } = tamano(lado);
    return lado === LADO || puede(e, lado) ? e : { ...e, grandes: [...(e.grandes || []), clave] };
  };
  const quedanHuecos = e => e.huecos.length < HUECOS_TOPE;
  const compraHueco = e => (quedanHuecos(e) ? { ...e, extra: e.extra + 1, huecos: [...e.huecos, hueco()], act: e.huecos.length } : e);
  const elige = (e, i) => (i >= 0 && i < e.huecos.length ? { ...e, act: i } : e);
  const conHueco = (e, cambio) => ({ ...e, huecos: e.huecos.map((h, i) => (i === e.act ? { ...h, ...cambio } : h)) });
  // cada hueco guarda un dibujo por tamaño: cambiar de tamaño no borra ninguno
  const guarda = (e, dibujo) => { const { clave } = tamano(ladoDe(dibujo)); return conHueco(e, { [clave]: codifica(dibujo), t: clave }); };
  const cambiaLado = (e, lado) => conHueco(e, { t: tamano(lado).clave });
  // el dibujo del hueco puesto; sin permiso para su tamaño, el normal. Un código que no valga (a medio pintar) se lee igual
  function dibujoDe(e) {
    const h = e.huecos[e.act], puesto = TAMANOS.find(t => t.clave === h.t) || TAMANOS[0];
    const t = puede(e, puesto.lado) ? puesto : TAMANOS[0];
    return lee(h[t.clave] || '', t.lado) || vacio(t.lado);
  }
  function lee(codigo, lado) {
    const m = /^([XYZJ]?)([0-9a-z]{1,120})$/.exec(codigo);
    if (!m) return null;
    let n = [...m[2]].reduce((a, c) => a * 36n + BigInt(parseInt(c, 36)), 0n);
    const d = vacio(lado);
    for (let i = d.length - 1; i >= 0; i--) { d[i] = Number(n % 5n); n /= 5n; }
    return n === 0n ? d : null;
  }
  /* ---------- la decoración (tarea 993): fondo, pop, figuras que flotan y música ---------- */
  // viaja y se guarda como «fondo.pop.flota.musica»; vacío es «lo de siempre». Los nombres que no existan los descarta la pantalla
  const DECO = Object.freeze(['f', 'p', 'l', 'm']);
  const decoLee = codigo => {
    const partes = String(codigo || '').split('.');
    return Object.fromEntries(DECO.map((k, i) => [k, /^[a-z0-9-]{1,30}$/.test(partes[i] || '') ? partes[i] : '']));
  };
  const decoCodifica = deco => (DECO.some(k => deco && deco[k]) ? DECO.map(k => deco[k] || '').join('.') : '');
  const decoDe = e => decoLee(e.huecos[e.act].a);
  const guardaDeco = (e, deco) => conHueco(e, { a: decoCodifica(deco) });
  // el enlace de un reto: `base` sin query ni ancla
  function enlace(base, dibujo, toques, de, deco) {
    const adorno = decoCodifica(deco);
    const limpia = String(base).split('#')[0].split('?')[0];
    const nombre = nombreLimpio(de);
    return `${limpia}?nivel=${codifica(dibujo)}-${toques}${nombre ? '&de=' + encodeURIComponent(nombre) : ''}${adorno ? '&deco=' + adorno : ''}`;
  }
  // el reto que trae una cadena de búsqueda (location.search): { dibujo, toques, de }, null si no trae ninguno
  // y { roto: true } si lo trae mal (se dice, no se calla)
  function deUrl(search) {
    const q = new URLSearchParams(search || ''), v = q.get('nivel');
    if (v === null) return null;
    const [codigo, t, ...resto] = v.split('-'), dibujo = descodifica(codigo), toques = Number(t);
    if (!dibujo || !toquesValen(toques) || resto.length) return { roto: true };
    const adorno = decoCodifica(decoLee(q.get('deco')));
    return { dibujo, toques, de: nombreLimpio(q.get('de')), ...(adorno ? { deco: adorno } : {}) };
  }
  // cómo queda quien juega un reto frente a la marca
  const resultado = (mios, marca) => (mios < marca ? 'mejor' : mios === marca ? 'igual' : 'peor');
  return Object.freeze({ LADO, LADO_XL, LADO_XXL, LADO_XXXL, LADO_JUMBO, TAMANOS, tamano, puede, compraTamano, MINIMO, HUECOS_TOPE, PRECIO_HUECO, PRECIO_XL, estado, puedeXL, quedanHuecos, compraHueco, elige, guarda, cambiaLado, dibujoDe, ladoDe, PIEZAS, HERRAMIENTAS, vacio, pinta, cuantas, vale, tablero, codifica, descodifica, enlace, deUrl, resultado, nombreLimpio, decoLee, decoCodifica, decoDe, guardaDeco });
})();
if (typeof module !== 'undefined') module.exports = PP_CREA_R;

;
// Fans of Pop · CREA TU NIVEL (tarea 958): pintas un tablero con el dedo, lo pasas y retas a alguien con un enlace a igualar tus toques.
// Sin corazones, sin premios y sin límite de toques. Se entra por Amigos; el último dibujo se guarda en SAVE.crea.
// Las reglas puras, en js/modos/crea/crea-reglas.js; el reto y el enlace, en js/modos/crea/crea-reto.js. De momento solo en la alfa y en localhost.
'use strict';
// { fase: 'pinta' | 'juega', paso: 'pinta' | 'decora', cat, dibujo, deco, herramienta, T, minimo, reto (null si es tuyo), pintando }
// La decoración (fondo, pops, figuras y música), en js/modos/crea/crea-deco.js; lo que se ve del cohete, en crea-cohete.js.
let PP_CREA = null;
const PP_CREA_X = Object.freeze({ x: 490, y: 62, r: 34 });
const PP_CREA_NOMBRES = Object.freeze({ normal: 'NORMAL', hielo: 'HIELO', concha: 'CONCHA', cohete: 'COHETE', vacia: 'BORRAR' });
const PP_CREA_ICONOS = Object.freeze({ hielo: 'i-copo', concha: 'i-concha', cohete: 'i-cohete' });
function ppCreaTablero(dibujo) {
  const { lado, mask, need, esp } = PP_CREA_R.tablero(dibujo);
  return ppNuevoTablero({ g: 0, mundo: 0, lado, mask, need, esp, opt: [], limite: 9999, amigos: 0, jefe: false }, { equipo: [] });
}
function ppCreaAbre() {
  if (PP_CARGA.espera(PP_CARGA.deMundo(0), ppCreaAbre)) return;
  SAVE.crea = PP_CREA_R.estado(SAVE.crea);
  PP_CREA = { fase: 'pinta', paso: 'pinta', cat: 'f', dibujo: PP_CREA_R.dibujoDe(SAVE.crea), herramienta: 'normal', T: null, minimo: null, reto: null, pintando: false };
  PP_CREA_ZOOM.empieza(); PP_POPS_JUEGO.alDia(); ppCierra(); ppIrA('crea'); ppCreaPinta(); ppTutorial('crea');
}
function ppCreaSal() { PP_CREA = null; $pp('#pp-crea').hidden = true; $pp('#pp-crea-huecos').hidden = true; ppCierra(); ppIrA('titulo'); }
// deja de jugar y vuelve a pintar (con lo que haya en el dibujo)
function ppCreaPinta() {
  const C = PP_CREA;
  C.fase = 'pinta'; C.reto = null; PP_FX.celdas = {};
  C.dibujo = PP_CREA_R.dibujoDe(SAVE.crea);   // tras un reto o con el pase del anuncio gastado, lo del hueco
  C.deco = PP_CREA_R.decoDe(SAVE.crea);
  ppCreaRehaz(); ppCreaCuenta();
  if (C.minimo === null) C.paso = 'pinta';   // un hueco vacío no se puede decorar
  ppCreaPanel();
}
function ppCreaRehaz() {
  const T = ppCreaTablero(PP_CREA.dibujo), pop = ppCreaSkin();
  if (pop !== null) T.pop = pop;   // lo lee ppPintaTablero (js/comun/dibujo/pintar.js)
  PP_CREA.T = T;
}
// los toques con los que se puede pasar lo pintado (al soltar el dedo, no en cada casilla)
function ppCreaCuenta() {
  const C = PP_CREA, T = C.T;
  C.minimo = PP_CREA_R.vale(C.dibujo) ? ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp).length : null;
}
function ppCreaJuega(reto = null) {
  const C = PP_CREA;
  C.fase = 'juega'; C.reto = reto; PP_FX.celdas = {}; PP_FX.parts = []; C.vuelos = [];
  PP_CREA_ZOOM.empieza(); ppCreaRehaz(); ppCierra(); ppCreaPanel(); ppFxEntraSala(C.T);
  if (C.T.esp.includes(PP_ESP.cohete)) ppCreaCoheteLola();
}
/* ---------- los toques del lienzo (los llama js/principal.js) ---------- */
function ppCreaAbajo(lx, ly, id = 0, t = 0) {
  if (Math.hypot(lx - PP_CREA_X.x, ly - PP_CREA_X.y) <= PP_CREA_X.r + 6) { play('select'); ppCreaSal(); return; }
  if (PP_CREA_ZOOM.abajo(id, lx, ly, t)) return;   // jugando o decorando, o con dos dedos (js/modos/crea/crea-zoom.js)
  if (PP_CREA.fase !== 'pinta' || PP_CREA.paso !== 'pinta') return;
  PP_CREA.pintando = true; ppCreaMueve(lx, ly, id);
}
function ppCreaMueve(lx, ly, id = 0) {
  const C = PP_CREA; if (!C || PP_CREA_ZOOM.mueve(id, lx, ly) || C.fase !== 'pinta' || !C.pintando) return;
  const n = PP_CREA_R.ladoDe(C.dibujo), b = ppCreaCaja(n);
  if (lx < b.x || ly < b.y || lx >= b.x + b.lado || ly >= b.y + b.lado) return;   // fuera de la ventana no hay burbujas a la vista
  const d = PP_CREA_R.pinta(C.dibujo, ppCeldaEn(ppGeom(n), lx, ly), C.herramienta);
  if (d === C.dibujo) return;
  C.dibujo = d; PP_FX.celdas = {}; ppCreaRehaz(); play('select');
}
function ppCreaArriba(id = 0, t = 0) {
  const C = PP_CREA; if (!C || PP_CREA_ZOOM.arriba(id, t) || !C.pintando) return;
  C.pintando = false;
  SAVE.crea = PP_CREA_R.guarda(SAVE.crea, C.dibujo); ppGuarda();
  ppCreaCuenta(); ppCreaPanel();
}
function ppCreaPop(i) {
  const T = PP_CREA.T;
  if (i < 0 || !T.mask[i] || T.hecho) return;
  const r = ppToca(T, i); if (!r) return;
  ppFxToque(T, i, r); ppCreaCoheteToque(T, r); ppCreaPanel();
  if (!r.hecho) return;
  ppFxConfeti(T); play('ppVictoria');
  setTimeout(() => { if (PP_CREA && PP_CREA.T === T) ppCreaFin(); }, 900);
}
/* ---------- los botones de abajo ---------- */
function ppCreaPieza(id) {
  const b = ppBoton('', 'pp-crea-pieza' + (PP_CREA.herramienta === id ? ' pp-puesta' : ''), () => { PP_CREA.herramienta = id; ppCreaPanel(); if (id === 'cohete') ppCreaCoheteLola(); });
  const ico = PP_CREA_ICONOS[id];
  b.innerHTML = `${ico ? ppIcono(ico, 58, '#7fd0ff') : `<i class="pp-crea-${id}"></i>`}<span>${tr(PP_CREA_NOMBRES[id])}</span>`;
  return b;
}
function ppCreaTexto(texto) { const p = document.createElement('p'); p.className = 'pp-crea-texto'; p.textContent = texto; return p; }
function ppCreaPanel() {
  const C = PP_CREA, panel = $pp('#pp-crea'), caja = document.createElement('div');
  panel.hidden = false; caja.className = 'pp-crea-caja'; panel.replaceChildren(caja);
  ppCreaPintaHuecos(C.fase === 'pinta');
  if (C.fase === 'juega') {
    caja.append(ppCreaTexto(C.reto ? tr('Toques: {n} · a igualar: {m}', { n: C.T.toques, m: C.reto.toques }) : tr('Toques: {n}', { n: C.T.toques })));
    caja.append(ppBoton(tr('EMPEZAR DE NUEVO'), 'pp-btn2 pp-azul', () => ppCreaJuega(C.reto)));
    if (!C.reto) caja.append(ppBoton(tr('CAMBIAR EL DIBUJO'), 'pp-btn2 pp-azul', ppCreaPinta));
    return;
  }
  caja.append(ppCreaPasos(), ...(C.paso === 'pinta' ? ppCreaPanelPinta() : ppCreaPanelDeco()));
}
function ppCreaPanelPinta() {
  const C = PP_CREA, fila = document.createElement('div'); fila.className = 'pp-crea-piezas';
  fila.append(...PP_CREA_R.HERRAMIENTAS.map(ppCreaPieza));
  const listo = C.minimo !== null;
  const sigue = ppBoton(tr('DECORAR'), 'pp-btn pp-pago', () => ppCreaPaso('decora'));
  sigue.disabled = !listo;
  return [ppCreaTamanos(), fila, ppCreaTexto(listo ? tr('Se puede pasar en {n} toques', { n: C.minimo }) : tr('Pinta al menos {n} burbujas', { n: PP_CREA_R.MINIMO })), sigue];
}
/* ---------- dibujo ---------- */
// la bandeja rosa: mientras se dibuja se ven los huecos de toda la rejilla
function ppCreaPintaBandeja(c, g, r) {
  c.save();
  c.shadowColor = 'rgba(120,50,110,.3)'; c.shadowBlur = 18; c.shadowOffsetY = 10;
  c.fillStyle = '#ffd6ea'; c.beginPath(); c.roundRect(g.x - 20, g.y - 20, g.lado + 40, g.lado + 40, 52); c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 8; c.strokeStyle = '#ff77b4'; c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(g.x - 9, g.y - 9, g.lado + 18, g.lado + 18, 42); c.stroke();
  PP_CREA.dibujo.forEach((v, i) => {
    if (v) return;
    const [cx, cy] = ppCentro(g, i);
    c.fillStyle = '#ffc2de'; c.beginPath(); c.arc(cx, cy, r * 0.78, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f7a8cd'; c.beginPath(); c.arc(cx, cy - 2, r * 0.6, 0, Math.PI * 2); c.fill();
  });
  c.restore();
}
function ppCreaPintaBurbujas(c, t) {
  const T = PP_CREA.T, g = ppGeom(T.n), r = g.celda * 0.44, estilo = PP_POPS_JUEGO.estiloCon(ppEstiloDeTablero(T), 0, T.pop);
  ppCreaPintaBandeja(c, g, r);
  for (let i = 0; i < T.up.length; i++) {
    if (!T.mask[i]) continue;
    const [cx, cy] = ppCentro(g, i);
    ppBurbuja(c, cx, cy, r, i, T.n, T.up[i], null, false, false, t, estilo);
    if (estilo && estilo.caritas) ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, estilo.caritas, T.up[i]);
    if (ppEspecialVista(T.up[i], T.esp ? T.esp[i] : 0)) ppEspecial(c, cx, cy, r, i, T, t);
  }
}
// la franja de arriba: rosa, con su festón y la burbuja dorada de cerrar
function ppPintaCrea(c, t) {
  const { fondo, flota } = ppCreaEscena();
  ppPintaFondo(c, fondo, t, false, flota);
  c.save(); PP_CREA_ZOOM.recorta(c);
  if (PP_CREA.fase === 'pinta') ppCreaPintaBurbujas(c, t); else { ppPintaTablero(c, PP_CREA.T, t); ppCreaCohetePinta(c, t); }
  c.restore();
  PP_CREA_ZOOM.pintaMini(c); PP_CREA_ZOOM.pintaPista(c, t);
  ppPintaFranja(c, tr(PP_CREA.reto ? 'RETO' : 'CREA TU NIVEL'), '#ff77b4', '#a8326c');
  ppPintaEfectos(c, t);
}
// el puerto del modo (js/comun/pantallas/modos.js)
PP_MODOS.apunta('crea', {
  tablero: () => PP_CREA && PP_CREA.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppCreaSal(),
  textoSalir: () => tr('Salir'),
});

;
// Fans of Pop · CREA TU NIVEL, la decoración (tarea 993): el segundo paso, donde se elige fondo, pops, figuras que flotan y música.
// Solo lo desbloqueado (Pepins, 26-12-2026): lo de cada mundo al que se ha llegado y los pops ganados. Cómo se guarda y viaja en el
// enlace, en js/modos/crea/crea-reglas.js. Quien recibe un reto ve lo que eligió quien lo creó, lo tenga o no.
'use strict';
const PP_CREA_CATS = Object.freeze([['f', 'Fondo'], ['p', 'Pops'], ['l', 'Flotan'], ['m', 'Música']]);
const ppCreaClave = mundo => PP_MUNDOS[mundo].fondo.replace(/^fondo-/, '');
// el fondo de una clave elegida; si no existe (o no hay), el del primer mundo
const ppCreaFondoDe = clave => (PP_MUNDOS.find(m => m.fondo === 'fondo-' + clave) || PP_MUNDOS[0]).fondo;
const ppCreaFlotasDe = fondo => PP_FLOTA_MUNDO[fondo] || PP_YOSHI.flotasDe(fondo);
// el tablero va arriba, debajo de los huecos, y encoge en los móviles cortos para que el panel de abajo quepa entero
function ppCreaCaja(n) {
  const alto = PP_V.H < 1080 ? 360 : 410, arriba = 204;
  const lado = Math.min(n > 7 ? 500 : ppLadoTablero(n), PP_V.H - arriba - alto - 24);   // los grandes, casi a todo lo ancho
  return { n, x: (540 - lado) / 2, y: arriba, lado, celda: lado / n };
}
const ppCreaGeom = n => PP_CREA_ZOOM.geom(ppCreaCaja(n));   // con lo acercado (js/modos/crea/crea-zoom.js)
// lo que se pinta detrás del tablero
function ppCreaEscena() {
  const { f, l } = PP_CREA.deco, fondo = ppCreaFondoDe(f);
  if (!l) return { fondo, flota: null };
  const suyo = ppCreaFondoDe(l);
  PP_YOSHI.pide(suyo);   // sus figuras, si aún no han llegado
  return { fondo, flota: { lista: ppCreaFlotasDe(suyo), n: 12 } };
}
// el pop con el que se ve el nivel: el elegido aquí o, en uno tuyo, el que lleves puesto. false: las burbujas de siempre;
// null: un reto de antes, que no lo dice (se ve con el de quien lo juega)
function ppCreaSkin() {
  const p = PP_CREA.deco.p || (PP_CREA.reto ? '' : PP_POPS_JUEGO.puesta() || 'ninguno');
  if (p === 'ninguno') return false;
  return p && PP_POPS_R.conArte(p) ? p : null;
}
// el fondo cuya canción suena, o null (la del juego). La lee js/principal.js
const ppCreaCancion = () => (PP_CREA.deco.m ? ppCreaFondoDe(PP_CREA.deco.m) : null);
function ppCreaPaso(paso) { PP_CREA.paso = paso; ppCreaPanel(); }
function ppCreaPasos() {
  const fila = document.createElement('div'); fila.className = 'pp-crea-pasos';
  for (const [paso, texto] of [['pinta', 'PINTAR'], ['decora', 'DECORAR']]) {
    const b = ppBoton(`${fila.children.length + 1} ${tr(texto)}`, PP_CREA.paso === paso ? 'pp-puesto' : '', () => ppCreaPaso(paso));
    b.disabled = paso === 'decora' && PP_CREA.minimo === null;
    fila.appendChild(b);
  }
  return fila;
}
function ppCreaElige(campo, clave) {
  PP_CREA.deco = { ...PP_CREA.deco, [campo]: clave };
  ppCreaGuarda(PP_CREA_R.guardaDeco(SAVE.crea, PP_CREA.deco));
  ppCreaRehaz(); ppCreaPanel();
}
function ppCreaOpcion({ clave, img, foto, texto }, campo, puesta) {
  const b = ppBoton('', 'pp-crea-opcion' + (clave === puesta ? ' pp-puesto' : ''), () => ppCreaElige(campo, clave));
  b.dataset.clave = clave;
  b.innerHTML = `<img alt="" loading="lazy"${foto ? ' class="pp-crea-foto"' : ''} src="${img}"><span>${ppEsc(texto)}</span>`;
  return b;
}
function ppCreaCerrada(texto) {
  const b = document.createElement('div'); b.className = 'pp-crea-opcion pp-cerrada';
  b.innerHTML = `${PP_CREA_CANDADO}<span>${ppEsc(texto)}</span>`;
  return b;
}
// las opciones de un apartado, todas desbloqueadas
function ppCreaOpciones(campo) {
  if (campo === 'p') {
    const tiene = Object.keys(PP_POPS_JUEGO.estado().tiene).filter(id => PP_POPS_R.conArte(id));
    const normal = { clave: 'ninguno', img: ppDibujoRuta('b-cielo-arriba'), texto: tr('Normal') };
    return [normal, ...tiene.map(id => ({ clave: id, img: ppDibujoRuta(PP_POPS_R.sprite(id, 'arriba')), texto: PP_POPS_VISTA.nombre(id) }))];
  }
  const mundos = PP_MUNDOS.map((m, i) => i).filter(ppMundoAlcanzado);
  const lista = mundos.map(i => {
    const fondo = PP_MUNDOS[i].fondo, clave = ppCreaClave(i), texto = tr(PP_MUNDOS[i].nombre);
    if (campo === 'l') return { clave, img: ppDibujoRuta(ppCreaFlotasDe(fondo)[0]), texto };
    return { clave, img: ppDibujoRuta(fondo), foto: true, texto: campo === 'm' ? '♪ ' + texto : texto };
  });
  if (campo === 'm') lista.unshift({ clave: '', img: ppDibujoRuta(PP_MUNDOS[0].fondo), foto: true, texto: tr('La del juego') });
  return lista;
}
// lo marcado: lo elegido o, si no se ha elegido nada, lo que se está viendo
function ppCreaPuesta(campo) {
  const v = PP_CREA.deco[campo];
  if (campo === 'p') return ppCreaSkin() || 'ninguno';
  return v || (campo === 'm' ? '' : ppCreaClave(0));
}
function ppCreaPanelDeco() {
  const campo = PP_CREA.cat, cats = document.createElement('div'), fila = document.createElement('div');
  cats.className = 'pp-crea-cats'; fila.className = 'pp-crea-opciones';
  cats.append(...PP_CREA_CATS.map(([k, texto]) => ppBoton(tr(texto), k === campo ? 'pp-puesto' : '', () => { PP_CREA.cat = k; ppCreaPanel(); })));
  const puesta = ppCreaPuesta(campo);
  fila.append(...ppCreaOpciones(campo).map(o => ppCreaOpcion(o, campo, puesta)));
  const falta = PP_MUNDOS.find((m, i) => !ppMundoAlcanzado(i));
  if (falta) fila.appendChild(ppCreaCerrada(campo === 'p' ? tr('Gana mundos') : tr('Llega a {mundo}', { mundo: tr(falta.nombre) })));
  queueMicrotask(() => { const b = fila.querySelector('.pp-puesto'); if (b) fila.scrollLeft = b.offsetLeft - fila.offsetLeft - 120; });
  const sigue = ppBoton(tr('PROBAR Y RETAR'), 'pp-btn', () => ppCreaJuega());
  sigue.disabled = PP_CREA.minimo === null;
  return [cats, fila, sigue];
}

;
// Fans of Pop · CREA TU NIVEL, el cohete que se ve (tarea 992): el cohete hace lo mismo que en los niveles (levanta las hundidas de su
// fila, js/comun/dibujo/cohetes.js). Aquí solo se enseña: al reventar despegan dos cohetes hacia los lados y cada burbuja sube al pasar
// por ella. Lola lo explica la primera vez que se elige o se juega con uno.
'use strict';
const PP_CREA_COHETE = Object.freeze({ paso: 0.11, sale: 0.12, vuelo: 0.8 });   // segundos por casilla, antes de despegar y lo que dura
function ppCreaCoheteLola() {
  // si Lola aún está con el consejo de entrada, se quita: el del cohete se dice ahora y no en el siguiente nivel
  if (!SAVE.tuto.creaCohete && PP_LOLA.actual === PP_TUTO.crea[0]) ppLolaCierra();
  ppTutorial('creaCohete');
}
// tras un toque (lo llama ppCreaPop, después de ppFxToque)
function ppCreaCoheteToque(T, r) {
  const n = T.n, col = i => i % n, fila = i => (i - (i % n)) / n;
  for (const c of r.pops) {
    if (!T.esp || T.esp[c] !== PP_ESP.cohete) continue;
    PP_CREA.vuelos.push({ c, t0: null });
    for (const j of r.subes) if (fila(j) === fila(c) && PP_FX.celdas[j]) PP_FX.celdas[j].demora = PP_CREA_COHETE.sale + Math.abs(col(j) - col(c)) * PP_CREA_COHETE.paso;
  }
}
function ppCreaCohetePinta(c, t) {
  const g = ppGeom(PP_CREA.T.n), s = g.celda;
  PP_CREA.vuelos = PP_CREA.vuelos.filter(v => v.t0 === null || t - v.t0 < PP_CREA_COHETE.vuelo);
  for (const v of PP_CREA.vuelos) {
    if (v.t0 === null) v.t0 = t;
    const k = t - v.t0 - PP_CREA_COHETE.sale;
    if (k < 0) continue;
    const [cx, cy] = ppCentro(g, v.c);
    for (const lado of [-1, 1]) {
      const x = cx + lado * (k / PP_CREA_COHETE.paso) * s;
      if (x < g.x - s / 2 || x > g.x + g.lado + s / 2) continue;
      for (let e = 1; e <= 4; e++) {
        const xx = x - lado * e * s * 0.28;
        if ((xx - cx) * lado < 0) break;
        c.fillStyle = e % 2 ? '#ffffff' : '#ffc4e0'; c.beginPath(); c.arc(xx, cy + (e % 2 ? 4 : -4), s * (0.2 - e * 0.03), 0, Math.PI * 2); c.fill();
      }
      c.save(); c.translate(x, cy); c.scale(lado, 1); c.rotate(Math.PI / 4);   // el dibujo mira arriba a la derecha
      ppIconoEsp(c, 'i-cohete', 0, 0, s * 1.05, '#ff9ccf');
      c.restore();
    }
  }
}

;
// Fans of Pop · CREA TU NIVEL, acercar y alejar el tablero (tarea 996): dos dedos acercan y mueven, el cuadrito de la esquina vuelve a
// verlo entero y una pildorita lo enseña la primera vez sin parar nada. Pintando, un dedo sigue pintando; si llega el segundo, el trazo
// a medias se deshace. Las cuentas de la cámara son las del tablero normal (js/comun/zoom/zoom-reglas.js) y los gestos, PP_GESTOS.
'use strict';
const PP_CREA_ZOOM = (() => {
  const R = PP_ZOOM_REGLAS, PISTA_S = 7, PISTA_DESDE = 10, BORDE = 20;   // la pista, unos segundos y solo en tableros donde hace falta
  const est = { n: 0, cam: null, gestos: null, pintor: null, pista: 0 };
  const escala = () => PP_V.sc || 1;
  const base = () => ppCreaCaja(PP_CREA_R.ladoDe(PP_CREA.dibujo));
  const pintando = () => PP_CREA.fase === 'pinta' && PP_CREA.paso === 'pinta';
  const dentro = (b, x, y) => x >= b.x && y >= b.y && x < b.x + b.lado && y < b.y + b.lado;
  function empieza() { est.cam = null; est.pintor = null; est.pista = 0; if (est.gestos) est.gestos.suelta(); }
  // la geometría con la que se pinta y se toca el tablero
  function geom(b) {
    if (est.n !== b.n || !est.cam) { est.n = b.n; est.cam = R.inicial(b); }
    est.cam = R.limita(b, est.cam, escala());
    return R.geom(b, est.cam);
  }
  function toca(x, y) { if (PP_CREA && PP_CREA.fase === 'juega') ppCreaPop(ppCeldaEn(ppGeom(PP_CREA.T.n), x, y)); }
  const arrastra = (dx, dy) => { est.cam = R.arrastra(base(), est.cam, dx, dy, escala()); };
  function pellizca(x, y, f) {
    est.cam = R.pellizca(base(), est.cam, x, y, f, escala());
    if (Math.abs(f - 1) > 0.01) sabido();
  }
  const gestos = () => est.gestos || (est.gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca }));
  // llega el segundo dedo mientras se pintaba: se deshace el trazo y los dos pasan a mover la cámara
  function aDosDedos(id, x, y, t) {
    const p = est.pintor; est.pintor = null;
    PP_CREA.pintando = false; PP_CREA.dibujo = p.antes; ppCreaRehaz();
    gestos().abajo(p.id, p.x, p.y, t); gestos().abajo(id, x, y, t);
  }
  // los tres devuelven true si el zoom se queda con el dedo
  function abajo(id, x, y, t) {
    const b = base();
    // el segundo dedo vale caiga donde caiga; el primero, solo dentro del tablero
    if (est.gestos && est.gestos.dedos()) { est.gestos.abajo(id, x, y, t); return true; }
    if (est.pintor && est.pintor.id !== id) { aDosDedos(id, x, y, t); return true; }
    if (!dentro(b, x, y)) return false;
    if (est.cam && R.acercado(b, est.cam) && R.enMini(b, x, y)) { est.cam = R.inicial(b); return true; }   // el cuadrito: «ver todo»
    if (pintando()) { est.pintor = { id, x, y, antes: PP_CREA.dibujo }; return false; }
    gestos().abajo(id, x, y, t); return true;
  }
  function mueve(id, x, y) {
    if (est.pintor && est.pintor.id === id) { est.pintor.x = x; est.pintor.y = y; return false; }
    if (!est.gestos || !est.gestos.dedos()) return false;
    est.gestos.mueve(id, x, y); return true;
  }
  function arriba(id, t) {
    if (est.pintor && est.pintor.id === id) { est.pintor = null; return false; }
    if (!est.gestos || !est.gestos.dedos()) return false;
    est.gestos.arriba(id, t); return true;
  }
  const cancela = () => { est.pintor = null; if (est.gestos) est.gestos.suelta(); };
  function rueda(x, y, deltaY) {
    if (!PP_CREA || !deltaY || !dentro(base(), x, y)) return false;
    pellizca(x, y, Math.exp(-Math.max(-100, Math.min(100, deltaY)) * 0.0014));
    return true;
  }
  /* ---------- el dibujo ---------- */
  // lo que se sale de la ventana (la bandeja, sin pisar los huecos de arriba ni los botones de abajo) no se ve
  const ventana = b => ({ x: b.x - BORDE, y: b.y - BORDE, w: b.lado + BORDE * 2, h: b.lado + BORDE * 2 });
  function recorta(c) {
    if (!est.cam || !R.acercado(base(), est.cam)) return;   // sin acercar, la bandeja se ve entera
    const r = ventana(base());
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 52); c.clip();
  }
  // de cerca, un marco rosa alrededor de la ventana
  function pintaMarco(c, b) {
    const r = ventana(b);
    c.save(); c.lineWidth = 8; c.strokeStyle = '#ff77b4'; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 52); c.stroke(); c.restore();
  }
  function pintaMini(c) {
    const b = base();
    if (!est.cam || !R.acercado(b, est.cam)) return;
    pintaMarco(c, b);
    const m = R.mini(b), k = m.lado / b.n, f = R.marco(b, est.cam);
    c.save(); c.fillStyle = 'rgba(168,50,108,0.6)'; c.beginPath(); c.roundRect(m.x - 5, m.y - 5, m.lado + 10, m.lado + 10, 14); c.fill();
    c.fillStyle = '#fff';
    const quedan = PP_CREA.fase === 'juega' ? PP_CREA.T.up : PP_CREA.dibujo;   // jugando, solo lo que sigue levantado
    quedan.forEach((v, i) => { if (v) c.fillRect(m.x + (i % b.n) * k + 0.5, m.y + Math.floor(i / b.n) * k + 0.5, k - 1, k - 1); });
    c.strokeStyle = '#ffd34d'; c.lineWidth = 4; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
  }
  function sabido() { if (!SAVE.tuto.creaZoom) { SAVE.tuto.creaZoom = 1; ppGuarda(); } }
  // la pildorita con dos yemas que se separan; se va sola o en cuanto se pellizca
  function pintaPista(c, t) {
    const b = base();
    if (SAVE.tuto.creaZoom || b.n < PISTA_DESDE) return;
    if (!est.pista) est.pista = t;
    if (t - est.pista > PISTA_S) { sabido(); return; }
    const y = b.y + b.lado - 30, abre = 10 + 22 * Math.abs(Math.sin(t * 2.2));
    c.save(); c.fillStyle = 'rgba(255,79,160,0.85)'; c.strokeStyle = '#fff'; c.lineWidth = 4;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(270 + s * abre, y - 62 - s * abre * 0.6, 14, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
    ppPintaPildora(c, tr('Acerca con dos dedos'), y, 22, '#a8326c', '#ff77b4');
  }
  return Object.freeze({ empieza, geom, abajo, mueve, arriba, cancela, rueda, recorta, pintaMini, pintaPista });
})();

;
// Fans of Pop · CREA TU NIVEL, el reto (tarea 958): la ventana al pasar un nivel, el envío del enlace y lo que pasa al abrir un enlace
// de otra persona (?nivel=). El tablero y el dibujo, en js/modos/crea/crea.js; el formato del enlace, en js/modos/crea/crea-reglas.js.
'use strict';
// en la app la página es local: el enlace tiene que apuntar a la web
const ppCreaBase = () => (appPuedeCompartir() ? PP_VIC_WEB : location.href);
function ppCreaFin() {
  if (PP_CREA.reto) ppCreaFinReto(); else ppCreaFinMio();
}
function ppCreaFinMio() {
  const n = PP_CREA.T.toques;
  const t = ppAbre(`<h2>${tr('¡Nivel listo!')}</h2><p class="pp-sub">${tr('Lo has pasado en {n} toques.', { n })}</p><p class="pp-sub">${tr('A ver quién lo iguala.')}</p>`);
  const enviar = ppBoton(tr('ENVIAR RETO'), 'pp-btn', () => { play('select'); ppCreaEnvia(n, enviar); });
  t.append(enviar,
    ppBoton(tr('MEJORAR MI MARCA'), 'pp-btn2 pp-azul', () => ppCreaJuega()),
    ppBoton(tr('CAMBIAR EL DIBUJO'), 'pp-btn2 pp-azul', () => { ppCierra(); ppCreaPinta(); }));
}
// comparte el enlace con el menú del móvil; sin él, lo copia
function ppCreaEnvia(toques, boton) {
  const url = PP_CREA_R.enlace(ppCreaBase(), PP_CREA.dibujo, toques, PP_MI.nombreCuenta(), { ...PP_CREA.deco, p: ppCreaSkin() || 'ninguno' });
  const texto = tr('He inventado un nivel en Fans of Pop y lo paso en {n} toques. ¿Lo igualas?', { n: toques });
  const copia = () => ppCreaCopia(texto + ' ' + url, boton);
  if (appPuedeCompartir()) { appCompartir(texto, url).then(abierto => { if (abierto) ppCreaGastaPase(); else copia(); }); return; }
  if (!navigator.share) { copia(); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url }).then(ppCreaGastaPase, e => { if (!e || e.name !== 'AbortError') copia(); });
}
// sin menú de compartir: se copia el mensaje con su enlace; si tampoco deja copiar, se enseña el enlace
function ppCreaCopia(mensaje, boton) {
  const falla = e => {
    console.warn('[crea] no se ha podido copiar el reto', e);
    const p = ppCreaTexto(mensaje); p.classList.add('pp-crea-copia'); boton.after(p);
  };
  if (!navigator.clipboard) { falla(new Error('sin portapapeles')); return; }
  navigator.clipboard.writeText(mensaje).then(() => { boton.textContent = tr('¡Copiado!'); ppCreaGastaPase(); }, falla);
}
function ppCreaFinReto() {
  const { reto, T } = PP_CREA, que = PP_CREA_R.resultado(T.toques, reto.toques);
  const titulo = { mejor: '¡Has ganado!', igual: '¡Lo has igualado!', peor: '¡Casi!' }[que];
  const t = ppAbre(`<h2>${tr(titulo)}</h2><p class="pp-sub">${tr('Lo has pasado en {n} toques.', { n: T.toques })}</p><p class="pp-sub">${tr('Había que igualar {m}.', { m: reto.toques })}</p>`);
  t.append(ppBoton(tr(que === 'peor' ? 'REPETIR' : 'JUGAR OTRA VEZ'), 'pp-btn', () => ppCreaJuega(reto)),
    ppBoton(tr('CREAR EL MÍO'), 'pp-btn2 pp-azul', ppCreaAbre),
    ppBoton(tr('Portada'), 'pp-btn2 pp-volver', ppCreaSal));
}
// abre el reto de un enlace: la presentación y, al pulsar JUGAR, el tablero
function ppCreaAbreReto(reto) {
  if (PP_CARGA.espera(PP_CARGA.deMundo(0), () => ppCreaAbreReto(reto))) return;
  PP_CREA = { fase: 'juega', paso: 'pinta', cat: 'f', dibujo: reto.dibujo, deco: PP_CREA_R.decoLee(reto.deco), herramienta: 'normal', T: null, minimo: null, reto, pintando: false, vuelos: [] };
  ppCreaRehaz(); ppCierra(); ppIrA('crea'); ppCreaPanel();
  const t = ppAbre(`<h2 id="pp-crea-quien"></h2><p class="pp-sub">${tr('Ha inventado este nivel para ti.')}</p><p class="pp-sub">${tr('Pásalo en {n} toques o menos.', { n: reto.toques })}</p>`);
  $pp('#pp-crea-quien').textContent = tr('¡{nombre} te reta!', { nombre: reto.de || tr('Alguien') });   // el nombre viene del enlace: como texto, nunca como HTML
  t.appendChild(ppBoton(tr('JUGAR'), 'pp-btn', () => ppCreaJuega(reto)));
}
function ppCreaEnlaceArranca() {
  const reto = PP_CREA_R.deUrl(location.search);
  if (!reto || !ppEsPruebas()) return;
  const u = new URL(location.href); u.searchParams.delete('nivel'); u.searchParams.delete('de');
  history.replaceState(null, '', u.toString());   // al recargar no se vuelve a abrir
  setTimeout(() => {
    if (!reto.roto) { ppCreaAbreReto(reto); return; }
    const t = ppAbre(`<h2>${tr('Este enlace no funciona')}</h2><p class="pp-sub">${tr('Pide que te lo manden otra vez.')}</p>`);
    t.appendChild(ppBoton(tr('VALE'), 'pp-btn', ppCierra));
  }, 1500);
}

;
// Fans of Pop · CREA TU NIVEL, lo que se paga: los tableros grandes (XL de 10x10: tarea 986, 30 perlas para siempre o un anuncio por un
// nivel; XXL, XXXL y Jumbo: tarea 996) y los huecos para guardar niveles (tarea 988: 1 gratis, sin tope, a 10 perlas). Jugar un reto es siempre gratis.
// Precios y lo guardado, en js/modos/crea/crea-reglas.js; las perlas se apuntan con el motivo 'crea'.
'use strict';
const PP_CREA_CANDADO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffd23f" stroke="#fff" stroke-width="2"/></svg>';
function ppCreaGuarda(estado) { SAVE.crea = estado; ppGuarda(); }
// el hueco o el tamaño han cambiado: se carga su dibujo
function ppCreaRecarga() { PP_CREA.herramienta = 'normal'; PP_CREA_ZOOM.empieza(); ppCreaPinta(); }
/* ---------- el tamaño ---------- */
function ppCreaTamanos() {
  const lado = PP_CREA_R.ladoDe(PP_CREA.dibujo), fila = document.createElement('div');
  fila.className = 'pp-crea-tamanos';
  fila.append(...PP_CREA_R.TAMANOS.map(t => {
    const b = ppBoton('', lado === t.lado ? 'pp-puesto' : '', () => ppCreaTamano(t.lado));
    b.innerHTML = `${PP_CREA_R.puede(SAVE.crea, t.lado) ? '' : PP_CREA_CANDADO}<b>${t.nombre || '7x7'}</b>${t.nombre ? `<small>${t.lado}x${t.lado}</small>` : ''}`;
    return b;
  }));
  return fila;
}
function ppCreaTamano(lado) {
  if (lado === PP_CREA_R.ladoDe(PP_CREA.dibujo)) return;
  if (!PP_CREA_R.puede(SAVE.crea, lado)) { ppCreaVentanaTamano(lado); return; }
  ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, lado)); ppCreaRecarga();
}
/* ---------- tableros grandes ---------- */
function ppCreaAbreTamano(lado) { ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, lado)); ppCierra(); ppCreaRecarga(); }
function ppCreaVentanaTamano(lado) {
  const { nombre, precio } = PP_CREA_R.tamano(lado), otra = () => ppCreaVentanaTamano(lado);
  const t = ppAbre(`<h2>${tr('Tableros {t}', { t: nombre })}</h2><p class="pp-sub">${tr('De {n}x{n}: caben dibujos mucho más grandes.', { n: lado })}</p>`);
  const compra = ppBoton('', 'pp-btn2 pp-pago', () => ppConfirmaPerlas(precio, tr('Tableros {t} para siempre', { t: nombre }), () => ppCreaCompraTamano(lado), otra));
  compra.innerHTML = `${tr('SIEMPRE')} · ${ppPerlasPrecioHtml(precio, 28)}`;
  t.appendChild(compra);
  if (lado === PP_CREA_R.LADO_XL && ppHayAnuncios()) {   // un nivel con anuncio, solo en el XL
    const ver = ppBoton(ppTextoAnuncio('ANUNCIO: 1 NIVEL', 'GRATIS: 1 NIVEL'), 'pp-btn2 pp-anuncio', () => {
      ver.disabled = true;   // un doble toque no abre dos anuncios
      ppVerAnuncio('pop-crea-xl', ppCreaPremioXL, () => { ver.disabled = false; });
    });
    t.appendChild(ver);
  }
  t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
}
function ppCreaCompraTamano(lado) {
  const { precio } = PP_CREA_R.tamano(lado);
  if (!PP_CREA_R.puede({ ...SAVE.crea, pase: false }, lado) && !ppPerlas(-precio, 'crea')) {
    ppFaltanPerlas(precio, () => ppCreaCompraTamano(lado), () => ppCreaVentanaTamano(lado)); return;
  }
  SAVE.crea = PP_CREA_R.compraTamano(SAVE.crea, lado);
  if (PP_CREA) ppCreaAbreTamano(lado); else ppGuarda();
}
function ppCreaPremioXL() {
  SAVE.crea = { ...SAVE.crea, pase: true };
  if (PP_CREA) ppCreaAbreTamano(PP_CREA_R.LADO_XL); else ppGuarda();
}
// el pase del anuncio vale para un nivel: se gasta al enviarlo
function ppCreaGastaPase() {
  if (!PP_CREA || PP_CREA.reto || PP_CREA_R.ladoDe(PP_CREA.dibujo) !== PP_CREA_R.LADO_XL || SAVE.crea.xl) return;
  ppCreaGuarda({ ...SAVE.crea, pase: false });
}
/* ---------- los huecos ---------- */
function ppCreaPintaHuecos(ver) {
  const caja = $pp('#pp-crea-huecos');
  caja.hidden = !ver; caja.replaceChildren();
  if (!ver) return;
  SAVE.crea.huecos.forEach((h, i) => caja.appendChild(ppBoton(String(i + 1), 'pp-crea-hueco' + (i === SAVE.crea.act ? ' pp-puesto' : ''), () => ppCreaHueco(i))));
  if (!PP_CREA_R.quedanHuecos(SAVE.crea)) { ppCreaCentraHueco(caja); return; }
  const mas = ppBoton('', 'pp-crea-hueco pp-mas', () => ppConfirmaPerlas(PP_CREA_R.PRECIO_HUECO, tr('Un hueco para guardar otro nivel'), ppCreaCompraHueco));
  mas.innerHTML = `<b>+</b>${ppPerlasHtml(PP_CREA_R.PRECIO_HUECO, 24)}`;
  mas.setAttribute('aria-label', tr('Un hueco para guardar otro nivel'));
  caja.appendChild(mas);
  ppCreaCentraHueco(caja);
}
// con muchos huecos la fila se desliza: el puesto, a la vista
function ppCreaCentraHueco(caja) {
  const b = caja.querySelector('.pp-puesto');
  if (b) caja.scrollLeft = b.offsetLeft - (caja.clientWidth - b.offsetWidth) / 2;
}
function ppCreaHueco(i) {
  if (i === SAVE.crea.act) return;
  ppCreaGuarda(PP_CREA_R.elige(SAVE.crea, i)); ppCreaRecarga();
}
function ppCreaCompraHueco() {
  if (!PP_CREA_R.quedanHuecos(SAVE.crea)) return;
  if (!ppPerlas(-PP_CREA_R.PRECIO_HUECO, 'crea')) { ppFaltanPerlas(PP_CREA_R.PRECIO_HUECO, ppCreaCompraHueco); return; }
  ppCierra(); ppCreaGuarda(PP_CREA_R.compraHueco(SAVE.crea)); play('ppPremio');   // ppCierra: si vienes de «Te faltan perlas», que no quede abierto
  if (PP_CREA) ppCreaRecarga();
}

;
// Fans of Pop · JUGAR EN PAREJA, las reglas (tarea 967): de quién es el turno, cómo cambia con cada toque, cuándo acaba y qué tablero viaja
// a la sala. Puro: sin reloj, azar, red ni DOM. La sala y los mensajes, en pareja-sesion.js; la pantalla, en pareja.js.
'use strict';
const PP_PAREJA_R = (() => {
  const TURNO = 20, SILENCIO = 30, LATIDO = 5, VERSION = 1;
  const FRASES = Object.freeze(['¡Genial!', '¡Ahí no!', '¡Casi!']);
  // estado: turno (orden de quien toca), n (número de la jugada que se espera) y fin (null, 'ganada', 'perdida' o 'rota')
  const empieza = turno => Object.freeze({ turno, n: 0, fin: null });
  const esSuTurno = (e, quien) => !e.fin && e.turno === quien;
  // ¿vale esta jugada de `quien`? Un mensaje repetido, atrasado o fuera de turno no
  const vale = (e, quien, n) => esSuTurno(e, quien) && n === e.n;
  const trasToque = (e, otro, { hecho, sinToques }) => Object.freeze({ turno: otro, n: e.n + 1, fin: hecho ? 'ganada' : sinToques ? 'perdida' : null });
  const pasa = (e, otro) => Object.freeze({ turno: otro, n: e.n + 1, fin: null });
  const rota = e => (e.fin ? e : Object.freeze({ turno: e.turno, n: e.n, fin: 'rota' }));
  const quedan = (limiteMs, ahoraMs) => Math.max(0, Math.ceil((limiteMs - ahoraMs) / 1000));
  // el nivel que se juega en pareja: el de quien invita; si es un duelo, el anterior que no lo sea
  function nivelPara(g, total, esDuelo) {
    let n = Math.max(0, Math.min(g, total - 1));
    while (n > 0 && esDuelo(n)) n--;
    return n;
  }
  // lo que del nivel `d` viaja en los datos de la sala, para que los dos móviles monten el mismo tablero aunque su versión sea otra
  const tableroDe = d => ({ v: VERSION, g: d.g, mundo: d.mundo, lado: d.lado, mask: Array.from(d.mask), need: Array.from(d.need),
    esp: d.esp ? Array.from(d.esp) : null, opt: Array.from(d.opt), limite: d.limite, minimo: d.minimo ?? d.opt.length });
  const entero = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const lista = (x, largo) => Array.isArray(x) && x.length === largo && x.every(v => entero(v, 0, 99));
  // los datos llegan de otro móvil: solo se montan si tienen la forma de un tablero
  function tableroVale(t, mundos) {
    if (!t || t.v !== VERSION || !entero(t.lado, 3, 12) || !entero(t.mundo, 0, mundos - 1) || !entero(t.g, 0, 100000)) return false;
    const n = t.lado * t.lado;
    return lista(t.mask, n) && lista(t.need, n) && (t.esp === null || lista(t.esp, n)) && entero(t.limite, 1, 999) && entero(t.minimo, 0, 999)
      && Array.isArray(t.opt) && t.opt.every(i => entero(i, 0, n - 1));
  }
  return Object.freeze({ TURNO, SILENCIO, LATIDO, VERSION, FRASES, empieza, esSuTurno, vale, trasToque, pasa, rota, quedan, nivelPara, tableroDe, tableroVale });
})();
if (typeof module !== 'undefined') module.exports = PP_PAREJA_R;

;
// Fans of Pop · JUGAR EN PAREJA, la sesión (tarea 967): la sala de 2 (salas de core, juego «pop-pareja»), el envío de cada toque con entrega
// segura (core/js/sistema/salas-entrega.js), el turno de 20 s y la ausencia. No pinta nada: avisa por los ganchos que le pasan. El reloj y la
// red llegan de fuera, así la prueba juega con dos móviles a la vez (tests/pop/integracion/pareja-dos-clientes.test.mjs). Reglas: pareja-reglas.js.
'use strict';
const PP_PAREJA_SESION = (() => {
  // o: red (SALAS.red), entrega (SALAS_ENTREGA), R (PP_PAREJA_R), reloj { ahora, cada, para }, tablero() (lo pone quien invita),
  // valeTablero(t), alEmpezar(tablero, pareja), alTocar(i, mio) → { hecho, sinToques }, alPasar(mio), alFrase(k), alFin(fin), alError(e)
  function crea(o) {
    const { R, reloj } = o;
    let canal = null, sala = null, estado = null, yo = null, otro = null, cerrada = false, limite = 0, senal = 0, latido = 0;
    const ahora = () => reloj.ahora();
    const nuevoTurno = () => { limite = ahora() + R.TURNO * 1000; };
    function acaba(siguiente) {
      estado = siguiente;
      if (estado.fin) o.alFin(estado.fin); else nuevoTurno();
    }
    const rompe = () => { if (estado && !estado.fin) acaba(R.rota(estado)); };
    function juega(i, mio) {
      const r = o.alTocar(i, mio);
      if (r) acaba(R.trasToque(estado, mio ? otro : yo, r));
      return !!r;
    }
    function pasa(mio) { o.alPasar(mio); acaba(R.pasa(estado, mio ? otro : yo)); }
    const llega = {
      toque: m => { if (R.vale(estado, otro, m.n)) juega(m.i, false); },
      pasa: m => { if (R.vale(estado, otro, m.n)) pasa(false); },
      frase: m => { if (Number.isInteger(m.k) && R.FRASES[m.k]) o.alFrase(m.k); },
      adios: () => rompe(),
      latido: () => {},
    };
    function mensaje(m) {
      if (cerrada || !estado || !m || !Object.hasOwn(llega, m.t)) return;
      senal = ahora();
      llega[m.t](m);
    }
    function empieza(s) {
      const mio = s.jugadores.find(j => j.yo), suyo = s.jugadores.find(j => !j.yo);
      if (!mio || !suyo) return;
      if (!o.valeTablero(s.datos.tablero)) { cerrada = true; o.alError(new Error('tablero_no_valido')); return; }
      yo = mio.orden; otro = suyo.orden; estado = R.empieza(s.datos.empieza);
      senal = latido = ahora(); nuevoTurno();
      canal = o.entrega.canal(o.red, mensaje, null, { reloj });
      o.alEmpezar(s.datos.tablero, suyo.nombre);
    }
    function reparte(s) {
      const mio = s.jugadores.find(j => j.yo);
      o.red.poner({ tablero: o.tablero(), empieza: mio.orden }, true).catch(e => { if (!cerrada) o.alError(e); });
    }
    let repartido = false;
    function cambia(s) {
      if (cerrada || !s) return;
      sala = s;
      if (s.estado === 'espera' && s.anfitrion && !repartido && s.jugadores.filter(j => j.vivo).length >= 2) { repartido = true; reparte(s); }
      if (s.estado !== 'jugando' || !s.datos || !s.datos.tablero) return;
      if (!estado) empieza(s);
      else if (!s.jugadores.some(j => !j.yo)) rompe();   // ha salido de la sala a propósito
    }
    // si el último toque aún no ha llegado, se sigue reenviando un rato antes de salir: si no, la otra persona vería «se ha ido»
    function despide() {
      const sale = () => { if (canal) canal.cerrar(); o.red.salir(); };
      if (!canal || !canal.pendientes()) { sale(); return; }
      const tope = ahora() + 10000;
      const id = reloj.cada(() => { if (canal.pendientes() && ahora() < tope) return; reloj.para(id); sale(); }, 500);
    }
    return {
      crear() { o.red.seguir(cambia); return o.red.crear(2, {}).then(s => { if (cerrada) o.red.salir(); return s.codigo; }); },
      unirse(codigo) { o.red.seguir(cambia); return o.red.unirse(codigo, {}).then(() => { if (cerrada) o.red.salir(); }); },
      toca(i) {
        if (cerrada || !estado || !R.esSuTurno(estado, yo)) return false;
        const n = estado.n;
        if (!juega(i, true)) return false;
        canal.enviarSeguro({ t: 'toque', n, i });
        return true;
      },
      frase(k) { if (canal && !cerrada && R.FRASES[k]) canal.enviar({ t: 'frase', k }); },
      // se llama un par de veces por segundo; `espera`: mientras Lola habla, tu turno no corre
      tic(espera = false) {
        if (cerrada || !estado || estado.fin) return;
        const t = ahora();
        if (t - latido >= R.LATIDO * 1000) { latido = t; canal.enviar({ t: 'latido' }); }
        if (t - senal >= R.SILENCIO * 1000) { rompe(); return; }
        if (!R.esSuTurno(estado, yo)) return;
        if (espera) nuevoTurno();
        else if (t >= limite) { canal.enviarSeguro({ t: 'pasa', n: estado.n }); pasa(true); }
      },
      vista: () => ({ sala, estado, miTurno: !!estado && R.esSuTurno(estado, yo), quedan: R.quedan(limite, ahora()) }),
      cierra() {
        if (cerrada) return;
        cerrada = true;
        if (canal && estado && !estado.fin) canal.enviar({ t: 'adios' });
        despide();
      },
    };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_PAREJA_SESION;
