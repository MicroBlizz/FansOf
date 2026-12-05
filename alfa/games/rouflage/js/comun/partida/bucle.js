// Fans of Rouflage · EL BUCLE: el reloj de la partida (RELOJ), ajustar el lienzo a la pantalla (ajusta) y cada fotograma: avanzar la partida,
// mover la cámara, dibujar y refrescar el marcador. Lo pone en marcha principal.js al arrancar.
'use strict';

function ajusta() {
  VW = Math.max(240, window.innerWidth); VH = Math.max(200, window.innerHeight);
  DPR = dprGraficos();   // la calidad de OPCIONES (opciones.js): Alta hasta 2 (con más el móvil trabaja el doble y casi no se nota), Normal 1,5, Baja 1
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  if (TALLER.abierto) encuadraTaller();
}
let RELOJ = 0, _ultimo = 0, _latido = 0;
function fotograma(ahora) {
  if (!opcionesFotograma(ahora)) { requestAnimationFrame(fotograma); return; }      // el ahorro de batería se salta fotogramas (opciones.js)
  const dt = Math.min(0.05, (ahora - _ultimo) / 1000 || 0); _ultimo = ahora;
  if (!J.pausa) {
    RELOJ += dt; avanzaPartida(dt); avanzaFx(dt); avanzaTaller(dt); bocadilloAvanza(dt);
    // el corazón: late más deprisa cuanto más sospechan de ti
    if (J.fase === 'caza' && J.peligro > 0.3) { _latido -= dt; if (_latido <= 0) { _latido = 1.05 - J.peligro * 0.6; play('latido', 0.4 + J.peligro * 0.6); } }
  }
  midePartida();
  avanzaCamara(dt); if (!escenarioAbierto()) dibuja(RELOJ); refrescaHud(false); chatAvanza(dt); vigilaMusica();      // en MI ESCENARIO (escenario.js) no se ve el mapa: no se pinta
  requestAnimationFrame(fotograma);
}
