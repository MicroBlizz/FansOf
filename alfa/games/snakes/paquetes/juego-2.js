// Fans Of · paquete games/snakes/paquetes/juego-2.js (construir, ADR 276): 2 archivos; la tabla de líneas va en games/snakes/paquetes/juego-2.js.lineas.json
// Fans of Snakes · Pantalla: el orden de todo lo que se pinta (tablero, marcador, y encima la pantalla en la que estés: portada,
// mapa, tienda, ranking, cartas o final). El marcador de arriba de la partida está en js/hud.js.
'use strict';

const enPartida = () => ['juego', 'cartas', 'pausa', 'fin'].includes(JUEGO.modo);

function pintaTodo(W, H, dt) {
  UI.length = 0; UI.enter = null; UI.atras = null;   // los botones de este fotograma (js/dibujo.js)
  const retro = esRetro() && enPartida(), fr = esFrenesi() && JUEGO.modo === 'juego', jugando = enPartida();
  // el fondo de toda la pantalla
  if (retro) { G.fillStyle = '#3a3f33'; G.fillRect(0, 0, W, H); }
  else if (fr) { G.fillStyle = `hsl(${(JUEGO.t * 120 + 200) % 360} 60% ${7 + Math.sin(JUEGO.t * 20) * 2}%)`; G.fillRect(0, 0, W, H); }
  else { G.fillStyle = '#06110a'; G.fillRect(0, 0, W, H); }
  G.save(); aplicaTemblor();
  if (jugando && locuraActiva('texto')) pintaTableroTexto();
  else {
    const zoom = jugando && camaraGigante(dt);
    pintaFondo(retro);
    if (jugando) { pintaMuros(retro); pintaManzanas(retro); pintaItems(retro); pintaSerpiente(retro); }
    pintaEfectos(retro);
    if (zoom) G.restore();
  }
  if (jugando) { pintaAcciones(W, H); pintaApagon(); pintaAnuncio(); }
  G.restore();
  if (JUEGO.modo === 'juego') pintaMandos(retro, dt);
  if (jugando) { pintaVS(dt); pintaMarcador(W, retro, fr); pintaMisCartas(retro); pintaFranja(W, retro); pintaTutorial(W, dt); }
  else pintaMarcadorMenu(W);
  if (JUEGO.modo === 'cartas') pintaCartas(W, H);
  if (JUEGO.modo === 'menu') pintaPortada(W, H);
  if (JUEGO.modo === 'mapa') pintaMapa(W, H);
  if (JUEGO.modo === 'tienda') pintaTienda(W, H);
  if (JUEGO.modo === 'ranking') pintaRanking(W, H);
  if (JUEGO.modo === 'fin') pintaFin(W, H);
  if (OPC.abierto) { OPC.t += dt; pintaOpciones(W, H); }
  pintaAnuncioPremio(W, H, dt);
}





;
// Fans of Snakes · Arranque y bucle: el mundo mide 200 de ancho y el canvas va a la resolución real de la pantalla (con la
// densidad de píxeles del móvil). Recoge el dedo (o el ratón) y se lo pasa a js/entrada.js.
'use strict';

const PAN = { W: 200, H: 400, k: 1 };
const DEDOS = new Set(); let PRIMARIO = null;   // los dedos que hay en la pantalla y el que manda
const cv = document.getElementById('juego');
G = cv.getContext('2d');

function ajusta() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), r = document.getElementById('caja').getBoundingClientRect();
  const W = 200, H = Math.max(360, Math.min(440, Math.round(r.height / r.width * W)));
  const css = Math.min(r.width / W, r.height / H);
  PAN.W = W; PAN.H = H; PAN.k = css * dpr;
  cv.width = Math.round(W * PAN.k); cv.height = Math.round(H * PAN.k);
  cv.style.width = Math.round(W * css) + 'px'; cv.style.height = Math.round(H * css) + 'px';
  calculaTablero(W, H);
}

let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  avanzaJuego(dt);
  vigilaMusica();
  G.setTransform(PAN.k, 0, 0, PAN.k, 0, 0);
  G.imageSmoothingEnabled = !esRetro();
  pintaTodo(PAN.W, PAN.H, dt);
  requestAnimationFrame(fotograma);
}

async function arranca() {
  cargaGuarda();
  ajusta();
  try { await Promise.race([document.fonts.load('800 20px "Baloo 2"'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sin letra propia */ }
  document.getElementById('carga').hidden = true;
  const punto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height]; };
  // varios dedos: el primero manda (con Toques y Cruz, cada toque nuevo manda); los demás, con Palanca, son el nitro
  cv.addEventListener('pointerdown', e => {
    audioInit(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* da igual */ } e.preventDefault();
    if (JUEGO.modo !== 'juego') { DEDOS.clear(); PRIMARIO = null; }   // fuera de la partida un dedo que no soltó nunca no puede dejar los botones sin respuesta
    DEDOS.add(e.pointerId);
    if (PRIMARIO === null || ((SAVE.control === 'toques' || SAVE.control === 'cruz') && JUEGO.modo === 'juego')) { PRIMARIO = e.pointerId; dedoBaja(...punto(e)); }
  });
  cv.addEventListener('pointermove', e => { if (e.pointerId === PRIMARIO && DEDO.activo) dedoMueve(...punto(e)); });
  const suelta = (e, cancela) => { DEDOS.delete(e.pointerId); if (e.pointerId !== PRIMARIO) return; PRIMARIO = null; if (cancela) { DEDO.activo = false; sueltaPalanca(); } else dedoSube(...punto(e)); };
  cv.addEventListener('pointerup', e => suelta(e, false));
  cv.addEventListener('pointercancel', e => suelta(e, true));
  const sueltaTodo = () => { DEDOS.clear(); PRIMARIO = null; DEDO.activo = false; sueltaPalanca(); };   // la pestaña pierde el foco con el dedo puesto
  window.addEventListener('blur', sueltaTodo); document.addEventListener('visibilitychange', () => { if (document.hidden) sueltaTodo(); });
  window.addEventListener('resize', ajusta);
  setTimeout(subePendiente, 4000);   // lo que no esté aún en el ranking mundial (js/ranking.js)
  requestAnimationFrame(fotograma);
}
arranca();
