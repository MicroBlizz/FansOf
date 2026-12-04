// Fans Of · paquete games/pop/paquetes/juego-9.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/pop/paquetes/juego-9.js.lineas.json
// Fans of Pop · ATRÁS, la regla: qué hace el botón atrás del móvil según lo que hay en pantalla (tarea 446, Pepins 27-11-2026; ADR 242).
// Ventana abierta: la pausa (o su «¿Salir del nivel?») sigue jugando, nuestra pregunta de salir se cierra, una con X hace lo de su X
// y una sin X no hace nada (nunca acepta nada por ti). Sin ventana: en un nivel, duelo o Memoria, la pausa de siempre; en el camino,
// a la portada; en la raid, la cierra como su X; en la portada, «¿Salir de Fans of Pop?». Con la presentación de un mundo, la cortinilla de un jefe o el nivel ya
// acabado (ganado o sin toques, mientras llega su ventana), nada.
// Dominio puro: recibe una foto de la pantalla y devuelve el nombre de lo que toca. Lo conecta js/comun/pantallas/atras.js.
'use strict';
const PP_ATRAS_REGLA = (() => {
  const JUGANDO = new Set(['sala', 'duelo', 'memoria']);
  // e: { pantalla, ventana, pausa, pregunta (nuestra «¿Salir?»), conX, encima (presentación o cortinilla), fin (nivel acabado) }
  function que(e) {
    if (e.ventana) {
      if (e.pregunta) return 'cierra';
      if (e.pausa) return 'sigue';
      return e.conX ? 'x' : 'nada';
    }
    if (e.encima || e.fin) return 'nada';
    if (JUGANDO.has(e.pantalla)) return 'pausa';
    if (e.pantalla === 'mapa') return 'portada';
    if (e.pantalla === 'raid') return 'raid';
    if (e.pantalla === 'titulo') return 'pregunta';
    return 'nada';
  }
  return Object.freeze({ que });
})();
if (typeof module !== 'undefined') module.exports = PP_ATRAS_REGLA;

;
// Fans of Pop · ATRÁS: engancha Pop al botón atrás de core (core/js/sistema/atras.js, hook 'atras'; tarea 446, ADR 242).
// Saca la foto de la pantalla, pregunta a la regla (js/comun/pantallas/atras-regla.js) y hace lo que toca: cerrar, pulsar la X, la pausa, la portada
// o preguntar si salir. Así atrás ya no te saca del juego a mitad de nivel ni cuesta un corazón al volver.
'use strict';
const PP_ATRAS = (() => {
  const CLASE = 'pp-atras-salir';
  const tarjeta = () => $pp('#pp-tarjeta');
  // el aviso «Cargando dibujos…» puesto (no el de fallo, que se quita recargando; js/comun/partida/carga-dibujos.js)
  const ppEsperaVisible = () => { const e = $pp('#pp-espera'); return !!e && !e.hidden && !e.classList.contains('pp-espera-falla'); };
  function foto() {
    const t = tarjeta(), T = PP_P && PP_P.T;
    return {
      pantalla: PP_PANT.actual, ventana: !$pp('#pp-modal').hidden, pausa: PP_PANT.pausa,
      pregunta: !!t && t.classList.contains(CLASE),
      conX: !!(t && t.querySelector(':scope > .pp-cab .pp-cerrar')),
      encima: ppPresentaAbierta() || ppCortActiva(),
      fin: !!(T && (T.hecho || T.parado)),   // nivel ganado (su fiesta) o sin toques: en un momento sale su ventana
    };
  }
  // en la portada: ¿salir de verdad? NO te deja en Pop; SÍ sale (core: a la página de antes o, en la app, la cierra)
  function pregunta() {
    const t = ppAbre(`<h2>${tr('¿Salir de Fans of Pop?')}</h2>`);
    t.classList.add(CLASE);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppCierra));
    col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', () => { ppCierra(); ATRAS.sal(); }));
  }
  const hace = {
    cierra: () => ppCierra(),
    sigue: () => ppQuitaPausa(),
    x: () => tarjeta().querySelector(':scope > .pp-cab .pp-cerrar').click(),
    pausa: () => ppPausa(),
    portada: () => { ppGuardaCamino(); PP_P = null; ppIrA('titulo'); },
    raid: () => { PP_RAID_PANTALLA.cierra(); },   // como la X de la raid   // como INICIO en la barra del camino (js/comun/camino/camino-barra.js)
    pregunta,
    nada: () => {},
  };
  // con el aviso de espera puesto, atrás lo quita y cancela lo que se iba a abrir, antes que cualquier otra cosa
  function pulsa() {
    if (ppEsperaVisible()) { PP_CARGA.cancela(); return 'cancela'; }
    const que = PP_ATRAS_REGLA.que(foto()); hace[que](); return que;
  }
  return Object.freeze({ foto, pulsa, CLASE });
})();
hook('atras', () => { PP_ATRAS.pulsa(); });

;
// Fans of Pop · PRINCIPAL: el lienzo y su tamaño, los toques (una burbuja en la sala, el duelo o Memoria, un nodo en el mapa), el teclado,
// el bucle de cada fotograma y el arranque.
'use strict';
const PP_CV = document.getElementById('cv'), PP_CTX = PP_CV.getContext('2d');
const PP_ESCENARIO = document.getElementById('stage'), PP_UI = document.getElementById('pp-ui');

function ppAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600, pad = estrecho ? 0 : 24;
  const LH = estrecho ? clamp(Math.round((540 * bh) / Math.max(1, bw)), 960, 1170) : 960;
  let w = bw - pad * 2, h = (w * LH) / 540;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * 540) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / 540);
  PP_ESCENARIO.style.width = w + 'px'; PP_ESCENARIO.style.height = h + 'px';
  PP_V.H = LH; PP_V.sc = w / 540; PP_V.dpr = PP_AHORRO.densidad(Math.min(window.devicePixelRatio || 1, 3));   // con «Ahorro de batería», 1,5 como mucho (js/comun/partida/ahorro-juego.js)
  PP_CV.width = Math.round(w * PP_V.dpr); PP_CV.height = Math.round(h * PP_V.dpr);
  PP_UI.style.height = LH + 'px'; PP_UI.style.transform = `scale(${w / 540})`;
  const g = ppGeom(3); PP_UI.style.setProperty('--pp-bajo-tablero', g.y + g.lado + 'px');   // el borde de abajo del tablero, para las ayudas (tareas #129 y #269)
  PP_UI.style.setProperty('--pp-bajo-tarjeta', ppCortTarjetaY(LH) + PP_CORT_TARJETA_ALTO + 24 + 'px');   // ¡A JUGAR!, pegado bajo «Así se gana» (tarea #269)
}
/* ---------- los toques ---------- */
function ppLogico(e) { const r = PP_CV.getBoundingClientRect(); return [(e.clientX - r.left) / PP_V.sc, (e.clientY - r.top) / PP_V.sc]; }
PP_CV.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!$pp('#pp-modal').hidden) return;
  ppCargaSonidos();
  const [lx, ly] = ppLogico(e);
  if (ppExplicaToque(lx, ly)) return;   // un compañero de «Tu equipo»: su bocadillo (js/comun/coleccion/equipo-explica.js); si no, lo cierra
  if (PP_PANT.actual === 'titulo') { ppPortadaToque(lx, ly); return; }
  if (ppCortActiva()) { ppCortCompleta(); return; }   // la cortinilla de duelo solo se quita con su botón (ADR 100); un toque la completa (#181)
  if (PP_PANT.actual === 'duelo' && PP_DUELO) { ppDueloToque(ppCeldaEn(ppGeom(PP_DUELO.T.n), lx, ly)); return; }
  if (PP_PANT.actual === 'memoria' && PP_MEM) { ppMemToque(ppCeldaEn(ppGeom(PP_MEM.T.n), lx, ly)); return; }
  if (!PP_P) return;
  if (PP_PANT.actual === 'sala' && PP_P.T) {
    const i = ppCeldaEn(ppGeom(PP_P.T.n), lx, ly);
    if (i >= 0) ppToque(i);
  } else if (PP_PANT.actual === 'mapa') ppMapaAbajo(lx, ly);
});
// el mapa se arrastra para ver los niveles pasados; se elige al soltar sin haber arrastrado
// en el jefe con 'tramo' (js/modos/duelo/duelo-cruz.js) se desliza el dedo por burbujas seguidas y la jugada sale al soltar
const ppTramoT = () => (PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre ? PP_P.T : null);
PP_CV.addEventListener('pointermove', e => {
  const [lx, ly] = ppLogico(e), T = ppTramoT();
  if (T) ppDcArrastra(T, ppCeldaEn(ppGeom(T.n), lx, ly)); else if (PP_PANT.actual === 'mapa') ppMapaMueve(lx, ly);
});
// si el navegador cancela el gesto (llamada, gesto del sistema), el tramo a medias se descarta sin reventar nada
window.addEventListener('pointercancel', () => { const T = ppTramoT(); if (T) ppDcCancela(T); });
window.addEventListener('pointerup', () => {
  const T = ppTramoT(); if (T) { ppDcSuelta(T); return; }
  if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppMapaArriba(); else PP_MAPA.toque = null;
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa' || PP_PANT.actual === 'raid') return;   // en el camino no hay pausa (tarea #272)
  if (PP_PANT.pausa) ppQuitaPausa(); else ppPausa();   // Esc abre y cierra la pausa (las demás ventanas se cierran con sus botones)
});
/* ---------- el bucle ---------- */
let PP_ULT = 0;
function ppFotograma(ahora) {
  requestAnimationFrame(ppFotograma);
  const real = (ahora - PP_ULT) / 1000 || 0.016, dt = Math.min(0.05, real); PP_ULT = ahora;   // la cortinilla va por reloj (`real`, tarea #181)
  const t = ahora / 1000, c = PP_CTX;
  ppMusicaBucle(); ppAdnMira(); PP_RENDIMIENTO.mira(ahora);   // la fila de pegatinas del duelo (js/modos/duelo/duelo-adornos.js) y los fps de cada nivel, duelo o memoria (js/pruebas/rendimiento-partida.js)
  c.setTransform(PP_V.sc * PP_V.dpr, 0, 0, PP_V.sc * PP_V.dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  PP_MEDIDOR.empieza();   // el medidor por partes del panel DEV (js/pruebas/medidor-partes.js): cada fotograma empieza a contar aquí, pinte la pantalla que pinte
  if (PP_PANT.actual === 'sala' && PP_P && PP_P.T) { if (ppFotogramaSala(c, t, dt, real)) return; }
  else if (PP_PANT.actual === 'mapa' && PP_P) ppPintaMapa(c, t);
  else if (PP_PANT.actual === 'duelo' && PP_DUELO) ppFotogramaDuelo(c, t, dt, real);
  else if (PP_PANT.actual === 'memoria' && PP_MEM) { if (!PP_PANT.pausa) { ppFxAvanza(dt); if (!PP_LOLA.actual) ppMemAvanza(dt); } ppPintaMemoria(c, t); }   // la melodía espera a que Lola acabe de explicar
  else if (PP_PANT.actual === 'raid') PP_RAID_PANTALLA.pinta(c, t, dt);   // la raid entre todos (js/modos/raid/adaptadores/pantalla.js, tarea 448)
  else ppPintaPortada(c, t, dt);
}
// un fotograma de la sala de un nivel: avanza (si no hay pausa) y pinta; la cortinilla de jefe va encima (js/comun/dibujo/pintar-cortinilla.js) y el
// medidor DEV cuenta su parte (js/pruebas/medidor-partes.js). true si la tapa de la victoria se queda con el fotograma
function ppFotogramaSala(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppVictoriaReloj(PP_P.T, dt); ppDcReloj(PP_P.T, dt); }   // la barra de estrellas del duelo (js/modos/duelo/duelo-cruz.js)
  if (ppVictoriaTapa()) return true;
  ppPintaSala(c, t);
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
  return false;
}
// un fotograma del duelo contra el CEO de la portada (js/modos/duelo/duelo.js), con su cortinilla encima
function ppFotogramaDuelo(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppAdnAvanza(dt); }
  ppPintaDuelo(c, t);
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
}
function ppEmpieza(seguir) {
  ppCargaSonidos(); play('select');
  PP_PORTADA.T = null; PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_MAPA.m = null;
  if (!(seguir && ppSigueCamino())) ppNuevaRuta();
  if (PP_PRIMEROS.directo(ppPrimeros()) && ppVidas() > 0) { ppEntra(); return; }   // partida nueva: JUGAR entra directo en el nivel 1 (tarea #140)
  ppIrA('mapa');
}
// el mundo cuyos dibujos pinta la pantalla de ahora (null si no es de un mundo): lo que mira PP_CARGA.vigila
function ppMundoEnPantalla() {
  const p = PP_PANT.actual;
  if (p === 'sala' && PP_P && PP_P.T && PP_P.T.d) return PP_P.T.d.mundo;
  if (p === 'mapa') return PP_MAPA.m;
  return p === 'memoria' && PP_MEM ? PP_MEM.mundo : null;
}
function ppArranque() {
  const salio = ppRevisaDentro();   // si se cerró el juego a media partida (después de tocar), se pierde ese corazón
  const imagenes = PP_CARGA.arranca();   // la primera tanda de dibujos, que ya va en marcha desde js/comun/partida/carga-dibujos.js; la segunda sigue por detrás (tarea 153)
  ppAjusta();
  window.addEventListener('resize', ppAjusta);
  if (typeof hook === 'function') hook('ahorro', ppAjusta);   // «Ahorro de batería» en caliente: el lienzo se rehace con su densidad
  $pp('#pp-jugar').onclick = () => ppEmpieza(false);
  $pp('#pp-seguir').onclick = () => ppEmpieza(true);
  $pp('#pp-duelo').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('duelos')) return; PP_P = null; ppVentanaDuelos(); };   // CEO, amigo o al azar (js/modos/duelo/pvp.js)
  $pp('#pp-memoria').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('memoria')) return; PP_P = null; ppEligeMemoria(); };   // antes de jugar, el mundo y la dificultad (js/modos/memoria/memoria-elige.js, tarea #141)
  $pp('#pp-cort-jugar').onclick = ppCortPulsa;
  $pp('#pp-listo').onclick = () => { if (ppCortActiva()) return; play('select'); if (PP_PANT.actual === 'sala') ppNimListo(); else ppDueloListo(); };
  $pp('#pp-lola-vale').onclick = () => { play('select'); ppLolaSiguiente(); };
  $pp('#pp-lola-saltar').onclick = () => { play('select'); ppLolaSalta(); };   // «Saltar»: sin consejos (js/comun/pantallas/lola.js)
  PP_UI.addEventListener('pointerdown', e => { if (e.target === PP_UI) ppLolaSacude(); });   // un toque en lo oscuro (la capa de css/lola.css): ¡VALE! salta (tarea #248)
  $pp('#pp-pausa').onclick = () => { play('select'); ppPausa(); };
  $pp('#pp-tienda').onclick = () => { ppCargaSonidos(); play('select'); ppTienda(null, 'ofertas'); };
  $pp('#pp-opciones').onclick = () => { ppCargaSonidos(); play('select'); ppOpciones(); };
  $pp('#pp-ranking').onclick = () => { ppCargaSonidos(); play('select'); if (ppPrimerosToca('ranking')) ppVentanaRanking(); };   // js/comun/amigos/ranking.js
  $pp('#pp-perfil').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('perfil')) return; PP_SRV.arranca(); ppVentanaPerfil(); };   // js/comun/coleccion/pantalla-perfil.js
  $pp('#pp-amigos').onclick = () => { ppCargaSonidos(); play('select'); ppAmigosAbre(); };   // js/comun/amigos/pantalla-amigos-ventana.js (tarea #145)
  $pp('#pp-companeros').onclick = () => { ppCargaSonidos(); play('select'); ppVentanaCompaneros('album'); };   // js/comun/coleccion/pantalla-album.js (tarea #142)
  setTimeout(() => { ppPerfilBoton(); ppCompanerosBoton(); ppAmigosBoton(); if (PP_PANT.actual === 'titulo') ppPrimerosPortada(); PP_SRV.arranca(); }, 2500);   // con los flags ya leídos: los botones PERFIL, COMPAÑEROS y AMIGOS y el monedero de perlas del servidor (tareas #41 y #142)
  setTimeout(ppSubeMarcas, 3000);   // lo que aún no esté en el ranking mundial
  if (typeof SALAS !== 'undefined' && SALAS.codigoUrl()) setTimeout(() => ppPvpEntraCodigo(SALAS.codigoUrl()), 1500);   // un enlace de reto de un amigo
  ppCorazonEnlaceArranca();   // un enlace de corazón de un amigo (?corazon=, js/comun/amigos/pantalla-corazones-enlace.js)
  ppAmigosEnlaceArranca();   // un enlace de amigo (?amigo=, js/comun/amigos/pantalla-amigos-regalos.js)
  PP_RAID_CAMINO.enlaceArranca();   // un enlace de la raid (?raid=1, js/modos/raid/adaptadores/camino.js)
  ppIrA('titulo');
  // la portada sale cuando ha llegado la primera tanda de dibujos (portada, camino y el mundo del jugador), sin tope de tiempo: hasta entonces
  // la tapa la splash de core (esperaListo en index.html, ADR 091), y así no asoman los de repuesto del primer boceto. Si alguno no llega ni
  // al segundo intento, la splash se queda con «No se ha podido cargar» y su botón «Reintentar» (tarea #130). El resto de dibujos llega por
  // detrás y quien los necesita espera con su aviso (ADR 262)
  PP_ESCENARIO.style.visibility = 'hidden';
  imagenes.then(faltan => {
    PP_ESCENARIO.style.visibility = ''; const carga = $pp('#carga'); if (carga) carga.remove();
    if (!faltan.length) NUCLEO.listo();
    if (salio) ppVentanaSalioAMedias();   // y se dice por qué falta un corazón (tarea #185)
    else if (faltan.length && typeof SPLASH !== 'undefined') SPLASH.falla('pop/img-liso/' + faltan[0] + '.png');
  });
  requestAnimationFrame(ppFotograma);
  setInterval(() => PP_CARGA.vigila(ppMundoEnPantalla()), 200);   // la red de js/comun/partida/carga-dibujos.js: un mundo sin sus dibujos no se enseña
  setInterval(() => { if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) { ppPintaLateral(); ppPintaCaminoAyudas(); } }, 1000);   // los relojes de las ofertas y cuántas ayudas tienes
  setInterval(ppBuzonVigila, 5000);   // el buzón de corazones de los amigos: al llegar al camino y cada minuto (js/comun/amigos/pantalla-buzon.js)
  setInterval(ppAmigosVigila, 5000);   // la pestaña Amigos: en la portada o el camino, al llegar y cada 45 s (js/comun/amigos/pantalla-amigos.js)
}
ppArranque();
PP_BANCO.arranca();   // la prueba de rendimiento (?banco=1&nube=0) o su resultado pendiente (js/pruebas/banco-juego.js, tarea 404)
