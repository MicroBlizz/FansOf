// Fans of Squish · adaptador · ESCENA: junta el taller, los modelos y el tablero en lo que usa la partida (puerto `escena`), y hace retratos.
'use strict';
SQ.creaEscena = (lienzo, ruta) => {
  const taller = SQ.creaTaller(lienzo), modelos = SQ.creaModelos(ruta), tablero = SQ.creaTablero(taller, modelos), { sc, cam, ren } = taller;
  // pinta solo a unos cuantos y devuelve un lienzo con ese trozo del mundo; `fondo(g, c)` pinta antes lo de detrás
  function retrato(ver, [x, y, w, h], px, fondo) {
    const cosas = sc.children.filter(q => q.isGroup || q.isMesh), seVeian = cosas.map(q => q.visible), nitidez = ren.getPixelRatio(), antes = ren.getSize(new THREE.Vector2()), lejos = taller.aleja(1), vista = cam.view && cam.view.enabled ? { ...cam.view } : null;
    cosas.forEach(q => { q.visible = ver.includes(q); });
    cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100);
    taller.mide(px, Math.round(px * h / w), 1); taller.pinta();
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = px; c.height = Math.round(px * h / w);
    if (fondo) fondo(g, c);
    g.drawImage(ren.domElement, 0, 0);
    if (vista) cam.setViewOffset(vista.fullWidth, vista.fullHeight, vista.offsetX, vista.offsetY, vista.width, vista.height); else cam.clearViewOffset();
    taller.mide(antes.x, antes.y, nitidez); taller.aleja(lejos);
    cosas.forEach((q, i) => { q.visible = seVeian[i]; });
    return c;
  }
  const tierra = SQ.creaTierra(), estrellas = SQ.creaEstrellas(sc, cam, tablero.trasto);
  let topo = null, espiral = null;   // del huerto: llegan con sus modelos
  return {
    retrato, modelos, tierra, estrellas,
    cuerpo: (k, w, h) => new SQ.Cuerpo(taller, modelos.de(k), w, h),
    trasto(k) { const t = tablero.trasto(k); sc.add(t); return t; },
    tablero: tablero.monta, anima: tablero.anima, enciende: tablero.enciende, saltaTrasto: tablero.saltaTrasto, charcos: tablero.charcos, agujero: tablero.agujero,
    vivo: tablero.vivo, botaSeta: tablero.botaSeta, saca: (q, retraso) => tablero.saca(q, retraso, () => tierra.terrones(...tablero.donde(q), 7, 2.6)),
    terrones: tierra.terrones, salpica: tierra.salpica, aleja: taller.aleja,
    abreHuerto(caras) { topo = SQ.creaTopo3d({ cuerpo: this.cuerpo, trasto: this.trasto }, caras); espiral = SQ.creaEspiral3d(sc, tablero.trasto); },
    // el topo y su túnel; devuelve la fuerza de la bombilla
    pintaHuerto(E, dt) { if (!topo) return 1; topo.pinta(E.topo, dt, E.tau); return espiral.pinta(E.tun); },
    lienzo,
    mide(ancho, alto, nitidez) { cam.clearViewOffset(); taller.mide(ancho, alto, nitidez); },
    // mira solo a un trozo del mundo, [x, y, ancho, alto], y lo pinta de `ancho` por `alto` píxeles
    enfoca([x, y, w, h], ancho, alto) { cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100); taller.mide(ancho, alto, 1); },
    pinta: taller.pinta, tiembla: taller.tiembla,
  };
};
