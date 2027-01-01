// Fans of Pop · PRINCIPAL (la composición): el tamaño del lienzo (el lienzo es de js/comun/dibujo/lienzo.js), los toques (una burbuja en la sala, el duelo o Memoria, un nodo en el mapa), el teclado,
// el bucle de cada fotograma y el arranque.
'use strict';

function ppAjusta() {
  const forma = PP_APAISADO.ahora(), bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600;
  const pad = estrecho || forma === 'apaisada' ? 0 : 24;   // apaisado llena la ventana: sin margen ni marco de móvil
  const { W: LW, H: LH } = PP_DISPOSICION.lienzo({ forma, estrecho, bw, bh });   // lo que mide el lienzo (js/comun/disposicion/disposicion-reglas.js)
  const cambia = forma !== PP_V.forma || (forma === 'apaisada' && (LW !== PP_V.W || LH !== PP_V.H));
  PP_V.forma = forma;
  let w = bw - pad * 2, h = (w * LH) / LW;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * LW) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / LW);
  PP_ESCENARIO.style.width = w + 'px'; PP_ESCENARIO.style.height = h + 'px';
  PP_V.W = LW; PP_V.H = LH; PP_V.sc = w / LW; PP_V.dpr = PP_AHORRO.densidad(Math.min(window.devicePixelRatio || 1, 3));   // con «Ahorro de batería», 1,5 como mucho (js/comun/partida/ahorro-juego.js)
  PP_CV.width = Math.round(w * PP_V.dpr); PP_CV.height = Math.round(h * PP_V.dpr);
  PP_UI.style.setProperty('--pp-ancho', LW + 'px'); PP_UI.style.height = LH + 'px'; PP_UI.style.transform = `scale(${w / LW})`;
  PP_UI.style.setProperty('--pp-bajo-tablero', ppSitios(3).ayudas.y + 'px');   // el borde de abajo del tablero, para las ayudas (tareas #129 y #269)
  PP_UI.classList.toggle('pp-crea-corto', LH < 1080);   // en pantallas cortas, más juntos
  PP_UI.style.setProperty('--pp-bajo-tarjeta', ppCortTarjetaY(LH) + PP_CORT_TARJETA_ALTO + 24 + 'px');   // ¡A JUGAR!, pegado bajo «Así se gana» (tarea #269)
  PP_APAISADO.viste();
  if (cambia) PP_APAISADO.limpia();
}
/* ---------- los toques ---------- */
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
  if (PP_PANT.actual === 'relax' && PP_RELAX) { ppRelaxToque(lx, ly); return; }
  if (PP_PANT.actual === 'crea' && PP_CREA) { ppCreaAbajo(lx, ly, e.pointerId, e.timeStamp); return; }
  if (PP_PANT.actual === 'pareja') { ppParejaToque(lx, ly); return; }
  if (PP_PANT.actual === 'diario' && PP_DIA) { ppDiarioToque(lx, ly); return; }
  if (!PP_P) return;
  if (PP_PANT.actual === 'sala' && PP_P.T) {
    if (!PP_ZOOM.enLupa(lx, ly) && PP_TABLERO_VIDA.toca(lx, ly)) return;   // mundo píxel: las cositas del fondo, la tubería y el compañero (js/comun/dibujo/tablero-vida.js)
    if (PP_VISTA.abajo(e.pointerId, lx, ly)) return;   // Satelitín en Pesadilla: el dedo sobre una burbuja enseña qué cambiaría (js/comun/mundos/pesadilla-vista.js)
    if (PP_ZOOM.abajo(e.pointerId, lx, ly, e.timeStamp)) return;   // 8x8 o más: toca, arrastra o pellizca al soltar (js/comun/zoom/zoom-tablero.js)
    const i = ppCeldaEn(ppGeom(PP_P.T.n), lx, ly);
    if (i >= 0) ppToque(i);
  } else if (PP_PANT.actual === 'mapa') ppMapaAbajo(lx, ly);
});
// el mapa se arrastra para ver los niveles pasados; se elige al soltar sin haber arrastrado
// en el jefe con 'tramo' (js/comun/nim/duelo-cruz.js) se desliza el dedo por burbujas seguidas y la jugada sale al soltar
const ppTramoT = () => (PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre ? PP_P.T : null);
PP_CV.addEventListener('pointermove', e => {
  const [lx, ly] = ppLogico(e), T = ppTramoT();
  if (PP_PANT.actual === 'crea') { ppCreaMueve(lx, ly, e.pointerId); return; }
  if (PP_VISTA.mueve(e.pointerId, lx, ly) || PP_ZOOM.mueve(e.pointerId, lx, ly)) return;
  if (T) ppDcArrastra(T, ppCeldaEn(ppGeom(T.n), lx, ly)); else if (PP_PANT.actual === 'mapa') ppMapaMueve(lx, ly);
});
// si el navegador cancela el gesto (llamada, gesto del sistema), el tramo a medias se descarta sin reventar nada
window.addEventListener('pointercancel', () => { PP_CREA_ZOOM.cancela(); ppCreaArriba(); PP_VISTA.cancela(); PP_ZOOM.cancela(); const T = ppTramoT(); if (T) ppDcCancela(T); });
window.addEventListener('pointerup', e => {
  if (PP_PANT.actual === 'crea') { ppCreaArriba(e.pointerId, e.timeStamp); return; }
  if (PP_VISTA.arriba(e.pointerId) || PP_ZOOM.arriba(e.pointerId, e.timeStamp)) return;
  const T = ppTramoT(); if (T) { ppDcSuelta(T); return; }
  if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppMapaArriba(); else PP_MAPA.toque = null;
});
PP_CV.addEventListener('wheel', e => { const [lx, ly] = ppLogico(e); if (PP_PANT.actual === 'crea' ? PP_CREA_ZOOM.rueda(lx, ly, e.deltaY) : PP_ZOOM.rueda(lx, ly, e.deltaY)) e.preventDefault(); }, { passive: false });   // en el ordenador, la rueda acerca
document.addEventListener('keydown', e => {   // apaisado y con ratón, el teclado es de js/comun/entrada/raton-teclado.js
  if (e.key !== 'Escape' || PP_RATON.activo() || PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa' || PP_PANT.actual === 'raid') return;   // en el camino no hay pausa (tarea #272)
  if (PP_PANT.actual === 'relax') { ppSalRelax(); return; }
  if (PP_PANT.actual === 'diario') { ppSalDiario(); return; }
  if (PP_PANT.actual === 'crea') { ppCreaSal(); return; }
  if (PP_PANT.actual === 'pareja') { ppParejaSalPregunta(); return; }
  if (PP_PANT.pausa) ppQuitaPausa(); else ppPausa();   // Esc abre y cierra la pausa (las demás ventanas se cierran con sus botones)
});
/* ---------- el bucle ---------- */
let PP_ULT = 0;
function ppFotograma(ahora) {
  requestAnimationFrame(ppFotograma);
  const real = (ahora - PP_ULT) / 1000 || 0.016, dt = Math.min(0.05, real); PP_ULT = ahora;   // la cortinilla va por reloj (`real`, tarea #181)
  const t = ahora / 1000, c = PP_CTX;
  ppMusicaBucle(ppMundoEnPantalla(), ppFondoEventoEnPantalla()); ppAdnMira(); PP_RENDIMIENTO.mira(ahora);   // la fila de pegatinas del duelo (js/modos/duelo/duelo-adornos.js) y los fps de cada nivel, duelo o memoria (js/comun/partida/rendimiento-partida.js)
  c.setTransform(PP_V.sc * PP_V.dpr, 0, 0, PP_V.sc * PP_V.dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  PP_MEDIDOR.empieza();   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js): cada fotograma empieza a contar aquí, pinte la pantalla que pinte
  if (PP_PANT.actual === 'sala' && PP_P && PP_P.T) { if (ppFotogramaSala(c, t, dt, real)) return; }
  else if (PP_PANT.actual === 'mapa' && PP_P) ppPintaMapa(c, t);
  else if (PP_PANT.actual === 'duelo' && PP_DUELO) ppFotogramaDuelo(c, t, dt, real);
  else if (PP_PANT.actual === 'memoria' && PP_MEM) { if (!PP_PANT.pausa) { ppFxAvanza(dt); if (!PP_LOLA.actual) ppMemAvanza(dt); } ppPintaMemoria(c, t); }   // la melodía espera a que Lola acabe de explicar
  else if (PP_PANT.actual === 'relax' && PP_RELAX) { if (!PP_PANT.pausa) { ppFxAvanza(dt); ppRelaxAvanza(dt); } ppPintaRelax(c, t); }
  else if (PP_PANT.actual === 'pareja' && PP_PAREJA) { ppFxAvanza(dt); ppPintaPareja(c, t); }
  else if (PP_PANT.actual === 'crea' && PP_CREA) { if (!PP_PANT.pausa) ppFxAvanza(dt); ppPintaCrea(c, t); }
  else if (PP_PANT.actual === 'diario' && PP_DIA) { if (!PP_PANT.pausa) ppFxAvanza(dt); ppPintaDiario(c, t); }
  else if (PP_PANT.actual === 'raid') PP_RAID_PANTALLA.pinta(c, t, dt);   // la raid entre todos (js/modos/raid/adaptadores/pantalla.js, tarea 448)
  else ppPintaPortada(c, t, dt);
  PP_RATON.pinta(c);   // el realce y el cursor, encima de lo pintado (js/comun/entrada/raton-teclado.js)
}
// un fotograma de la sala de un nivel: avanza (si no hay pausa) y pinta; la cortinilla de jefe va encima (js/comun/dibujo/pintar-cortinilla.js) y el
// medidor DEV cuenta su parte (js/comun/dibujo/medidor-partes.js). true si la tapa de la victoria se queda con el fotograma
function ppFotogramaSala(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppVictoriaReloj(PP_P.T, dt); ppDcReloj(PP_P.T, dt); }   // la barra de estrellas del duelo (js/comun/nim/duelo-cruz.js)
  if (ppVictoriaTapa()) return true;
  ppPintaSala(c, t);
  PP_VIDEO.pinta(c);   // el título del vídeo de la mejor jugada, mientras se repite para grabarla (tarea 962)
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
// el mundo cuyos dibujos pinta la pantalla de ahora (null si no es de un mundo): lo que mira PP_CARGA.vigila
function ppMundoEnPantalla() {
  const p = PP_PANT.actual;
  if (p === 'sala' && PP_P && PP_P.T && PP_P.T.d) return PP_P.T.d.mundo;
  if (p === 'mapa') return PP_MAPA.m;
  if (p === 'relax' && PP_RELAX) return PP_RELAX.mundo;
  if (p === 'diario' && PP_DIA) return PP_DIA.mundo;
  if (p === 'crea') return 0;
  if (p === 'pareja' && ppParejaJugando()) return PP_PAREJA.T.d.mundo;
  return p === 'memoria' && PP_MEM ? PP_MEM.mundo : null;
}
// el fondo del nivel de mundo evento que se está jugando (trae su propia canción), o null
function ppFondoEventoEnPantalla() {
  if (PP_PANT.actual === 'crea' && PP_CREA) return ppCreaCancion();   // la elegida al decorar (js/modos/crea/crea-deco.js)
  const d = PP_PANT.actual === 'sala' && PP_P && PP_P.T ? PP_P.T.d : null;
  return d && d.evento ? d.fondo : null;
}
function ppArranque() {
  ppDibujosCssPon();   // los dibujos del CSS, con su huella, antes de abrir ninguna ventana (js/comun/dibujo/dibujos-css.js)
  const salio = ppRevisaDentro();   // si se cerró el juego a media partida (después de tocar), se pierde ese corazón
  const imagenes = PP_CARGA.arranca();   // la primera tanda de dibujos, que ya va en marcha desde js/comun/partida/carga-dibujos.js; la segunda sigue por detrás (tarea 153)
  ppAjusta();
  window.addEventListener('resize', PP_APAISADO.redimensiona);
  if (typeof hook === 'function') hook('ahorro', ppAjusta);   // «Ahorro de batería» en caliente: el lienzo se rehace con su densidad
  $pp('#pp-jugar').onclick = () => ppEmpieza(false);
  $pp('#pp-seguir').onclick = () => ppEmpieza(true);
  $pp('#pp-duelo').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('duelos')) return; PP_P = null; ppVentanaDuelos(); };   // CEO, amigo o al azar (js/modos/duelo/pvp.js)
  $pp('#pp-memoria').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('memoria')) return; PP_P = null; ppEligeMemoria(); };   // antes de jugar, el mundo y la dificultad (js/modos/memoria/memoria-elige.js, tarea #141)
  $pp('#pp-relax').onclick = () => { ppCargaSonidos(); play('select'); PP_P = null; ppNuevoRelax(); };   // js/modos/relax/relax.js (tarea 964)
  $pp('#pp-diario').onclick = () => { ppCargaSonidos(); play('select'); PP_P = null; ppNuevoDiario(); };   // js/modos/diario/diario.js (tarea 963)
  $pp('#pp-cort-jugar').onclick = ppCortPulsa;
  $pp('#pp-listo').onclick = () => { if (ppCortActiva()) return; play('select'); if (PP_PANT.actual === 'sala') ppNimListo(); else ppDueloListo(); };
  $pp('#pp-lola-vale').onclick = () => { play('select'); const f = PP_LOLA.actual; ppLolaSiguiente(); if (f && f.alVale) f.alVale(); };   // alVale: ¡Estrenar! (tarea 729)
  $pp('#pp-lola-saltar').onclick = () => { play('select'); if (PP_LOLA.actual && PP_LOLA.actual.luego) ppLolaSiguiente(); else ppLolaSalta(); };   // «Saltar»: sin consejos (js/comun/pantallas/lola.js); «Luego»: solo cierra el globo
  PP_UI.addEventListener('pointerdown', e => { if (e.target === PP_UI) ppLolaSacude(); });   // un toque en lo oscuro (la capa de css/lola.css): ¡VALE! salta (tarea #248)
  $pp('#pp-pausa').onclick = () => { play('select'); ppPausa(); };
  $pp('#pp-tienda').onclick = () => { ppCargaSonidos(); play('select'); ppTienda(null, 'ofertas'); };
  $pp('#pp-opciones').onclick = () => { ppCargaSonidos(); play('select'); ppOpciones(); };
  $pp('#pp-ranking').onclick = () => { ppCargaSonidos(); play('select'); if (ppPrimerosToca('ranking')) ppVentanaRanking(); };   // js/comun/amigos/ranking.js
  $pp('#pp-perfil').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('perfil')) return; PP_SRV.arranca(); ppVentanaPerfil(); };   // js/comun/coleccion/pantalla-perfil.js
  $pp('#pp-amigos').onclick = () => { ppCargaSonidos(); play('select'); ppAmigosAbre(); };   // js/comun/amigos/pantalla-amigos-ventana.js (tarea #145)
  $pp('#pp-companeros').onclick = () => { ppCargaSonidos(); play('select'); ppVentanaCompaneros('album'); };   // js/comun/coleccion/pantalla-album.js (tarea #142)
  setTimeout(() => { ppPerfilBoton(); ppCompanerosBoton(); ppAmigosBoton(); if (PP_PANT.actual === 'titulo') ppPrimerosPortada(); PP_SRV.arranca(); ppRecogeCompras(); ppTarjetaMira(); ppProbadorRevisa(); }, 2500);   // con los flags ya leídos: los botones PERFIL, COMPAÑEROS y AMIGOS y el monedero de perlas del servidor (tareas #41 y #142) y lo comprado por recoger (ADR 362)
  setTimeout(ppSubeMarcas, 3000);   // lo que aún no esté en el ranking mundial
  if (typeof SALAS !== 'undefined' && SALAS.codigoUrl()) setTimeout(() => ppPvpEntraCodigo(SALAS.codigoUrl()), 1500);   // un enlace de reto de un amigo
  ppCorazonEnlaceArranca();   // un enlace de corazón de un amigo (?corazon=, js/comun/amigos/pantalla-corazones-enlace.js)
  ppAmigosEnlaceArranca();   // un enlace de amigo (?amigo=, js/comun/amigos/pantalla-amigos-regalos.js)
  ppCreaEnlaceArranca();   // un reto de «Crea tu nivel» (?nivel=, js/modos/crea/crea-reto.js, tarea 958)
  ppParejaEnlaceArranca();   // un enlace para jugar en pareja (?pareja=, js/modos/pareja/pareja.js, tarea 967)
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
    performance.mark('pp-lista');   // el arranque que mide la prueba de rendimiento (js/dev/banco-juego.js): la portada ya se ve…
    requestAnimationFrame(() => { performance.mark('pp-portada'); PP_CARGA.trasPortada(); });   // …y su primer fotograma pintado (se pide tras el de ppFotograma, que ya está pedido); con la portada pintada empieza, en reposo, la segunda tanda de dibujos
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
PP_BANCO.arranca();   // la prueba de rendimiento (?banco=1&nube=0) o su resultado pendiente (js/dev/banco-juego.js, tarea 404)
