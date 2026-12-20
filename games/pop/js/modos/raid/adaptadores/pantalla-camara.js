// Fans of Pop · RAID, la CÁMARA de la pantalla (adaptador, tarea 840; sale de pantalla.js): lo que mueve y mira la cámara del tablero con los dedos y los botones:
// arrastrar, pellizcar (y la rueda), ir hasta un zoom, el mapa de la cabecera, los botones + y −, el vistazo de la superbomba, el paso de cada fotograma, qué trozos se ven
// y el sitio de la bandeja. Guarda su estado en la raid abierta (`R.cam`, `R.anim`, `R.vistazo`, `R.mapaAbierto`, `R.mirando`), no en sí misma.
// · crea({ R, activa, vista }) → R() da la raid abierta (o null), activa() dice si hay una abierta y a la vista, y vista() el sitio del tablero (pantalla.js).
//   Devuelve { Z_MAX, Z_TOQUE, pon, arrastra, pellizca, animaA, botonMapa, tocaMapa, botonZoom, vistazo, avanzaCamara, mira, bandeja }.
// Depende de PP_RAID_CAMARA, PP_RAID_MINIMAPA, PP_RAID_CERCA, PP_RAID_CAMINO, PP_RAID_CONSEJOS, PP_RAID_SUCESOS, PP_RAID_SORPRESA_VISTA, SAVE y play.
'use strict';
const PP_RAID_PANTALLA_CAMARA = (() => {
  const Z_MAX = 60, Z_TOQUE = 50, ANIM_S = 0.35;
  const VISTAZO_S = 3;   // la superbomba: lo que se queda la cámara alejada (lo que dura su fiesta) para ver su alcance antes de volver sola (Pepins, 29-11-2026)
  const CAM = PP_RAID_CAMARA;
  function crea({ R: dame, activa, vista }) {
    const pon = cam => { const R = dame(); R.cam = CAM.limita(cam, vista(), R.zona, Z_MAX); };
    function arrastra(dx, dy) { if (activa()) { const R = dame(); R.anim = null; R.vistazo = null; pon(CAM.mueve(R.cam, dx, dy)); } }
    // la cámara con el zoom `z` (ya dentro de sus topes: si no, el tablero se correría sin cambiar de tamaño) y el punto (px, py) quieto
    function conZoom(px, py, z) {
      const R = dame();
      const v = vista(), zBien = Math.min(Z_MAX, Math.max(CAM.zMin(v, R.zona), z));
      return CAM.limita(CAM.zoomEn(R.cam, v, px, py, zBien), v, R.zona, Z_MAX);
    }
    function pellizca(px, py, factor) { if (activa()) { const R = dame(); R.anim = null; R.vistazo = null; R.cam = conZoom(px, py, R.cam.z * factor); } }
    // va hasta el zoom `z` con el punto (px, py) quieto, en un momento
    function animaA(px, py, z) { const R = dame(); R.anim = { de: R.cam, a: conZoom(px, py, z), t: 0 }; }
    // la moneda del mapa de la cabecera (solo de cerca): abre o guarda el mapa grande
    function botonMapa() { if (activa()) { const R = dame(); play('select'); R.mapaAbierto = !R.mapaAbierto; } }
    // con el mapa abierto: un toque en él lleva la cámara allí y lo guarda (true); uno fuera solo lo guarda y sigue al tablero (false)
    function tocaMapa(px, py) {
      const R = dame();
      if (!R.mapaAbierto) return false;
      const v = vista(), destino = PP_RAID_MINIMAPA.toca(v, R.zona, px, py);
      R.mapaAbierto = false;
      if (!destino) return false;
      play('select');
      R.vistazo = null;
      R.anim = { de: R.cam, a: CAM.limita({ ...destino, z: R.cam.z }, v, R.zona, Z_MAX), t: 0 };
      return true;
    }
    // los botones + y −: de la imagen de puntos a las burbujas y vuelta, por el centro de la ventana
    function botonZoom(dir) {
      const R = dame();
      if (!activa()) return;
      const v = vista(), lejos = R.cam.z < PP_RAID_CERCA.Z_BURBUJAS;
      R.vistazo = null;
      play('select');
      animaA(v.x + v.w / 2, v.y + v.h / 2, dir > 0 ? (lejos ? Z_TOQUE : Z_MAX) : (R.cam.z > Z_TOQUE * 0.6 ? PP_RAID_CERCA.Z_BURBUJAS * 1.3 : 0));
    }
    // la SUPERBOMBA en la casilla (bx, by): la cámara se aleja lo justo para ver todo su círculo (sin pasar del zoom en el que aún se ven las
    // burbujas), se queda VISTAZO_S y vuelve sola a donde estabas. Si mueves la cámara mientras, se queda donde la dejes
    // Devuelve dónde quedará la casilla en pantalla cuando la cámara llegue (para que el «+N» salga junto a la fiesta)
    function vistazo(bx, by) {
      const R = dame();
      const v = vista(), z = Math.max(CAM.zMin(v, R.zona), Math.min(R.cam.z, PP_RAID_CERCA.Z_BURBUJAS));
      const a = CAM.limita({ x: bx + 0.5, y: by + 0.5, z }, v, R.zona, Z_MAX);
      R.vistazo = { vuelve: CAM.vuelveA(R.cam, R.anim, R.vistazo), queda: VISTAZO_S };
      R.anim = { de: R.cam, a, t: 0 };
      return CAM.aPantalla(a, v, bx + 0.5, by + 0.5);
    }
    function avanzaCamara(dt) {
      const R = dame();
      const paso = CAM.cuentaVistazo(R.vistazo, !R.anim, dt);
      R.vistazo = paso.vistazo;
      if (paso.vuelta) R.anim = { de: R.cam, a: paso.vuelta, t: 0 };
      if (!R.anim) return;
      R.anim.t = Math.min(1, R.anim.t + dt / ANIM_S);
      const k = 1 - Math.pow(1 - R.anim.t, 3);
      R.cam = CAM.mezcla(R.anim.de, R.anim.a, k);
      if (R.anim.t >= 1) R.anim = null;
    }
    // dice a la sincronía qué trozos se ven: de lejos, todos los de la zona; de cerca, solo los de la ventana
    function mira() {
      const R = dame();
      const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS;
      if (cerca) PP_RAID_CAMINO.consejo('raidCerca');   // la primera vez que te acercas, Lola (js/comun/pantallas/lola.js); luego no hace nada
      const vis = CAM.visibles(R.cam, vista(), R.zona), ids = cerca ? CAM.trozos(vis) : R.trozosZona;
      const pops = cerca && R.sinc.reglas() >= 3 ? () => PP_RAID_CONSEJOS.popsVisibles(vis, R.sinc.popEn, R.sinc.viva) : null;   // reglas 3 (tarea 656): los pops vivos a la vista
      const k = PP_RAID_CONSEJOS.toca({ reglas: R.sinc.reglas(), trozos: cerca ? ids : null, zonas: R.sinc.zonas(), vistos: SAVE.tuto || {}, saltados: R.saltados, sorpresa: PP_RAID_SUCESOS.hayGanadas(R) && !PP_RAID_SORPRESA_VISTA.ocupada(), pops });
      if (k) PP_RAID_CAMINO.consejo(k, R.saltados);   // reglas 2 (tarea 626): el depósito de 100 y, de cerca, cada tipo nuevo la primera vez que se ve
      const clave = ids.join();
      if (clave === R.mirando) return;
      R.mirando = clave;
      R.sinc.mirar(ids);
    }

    // la bandeja: el trozo de la ventana que ocupa el tablero (de lejos, un cuadrado en medio; de cerca, la ventana entera)
    function bandeja(v) {
      const R = dame();
      const [x0, y0] = CAM.aPantalla(R.cam, v, R.zona.x, R.zona.y), [x1, y1] = CAM.aPantalla(R.cam, v, R.zona.x + R.zona.lado, R.zona.y + R.zona.lado);
      const x = Math.max(v.x, x0), y = Math.max(v.y, y0);
      return { x, y, w: Math.min(v.x + v.w, x1) - x, h: Math.min(v.y + v.h, y1) - y };
    }
    return { Z_MAX, Z_TOQUE, pon, arrastra, pellizca, animaA, botonMapa, tocaMapa, botonZoom, vistazo, avanzaCamara, mira, bandeja };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PANTALLA_CAMARA;
