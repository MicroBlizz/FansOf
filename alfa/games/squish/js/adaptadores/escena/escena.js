// Fans of Squish · adaptador · ESCENA: junta el taller, los modelos y el tablero en lo que usa la partida (puerto `escena`), y hace retratos.
'use strict';
SQ.creaEscena = (lienzo, ruta) => {
  const taller = SQ.creaTaller(lienzo), modelos = SQ.creaModelos(ruta), tablero = SQ.creaTablero(taller, modelos), { sc, cam, ren } = taller;
  // pinta solo a unos cuantos y devuelve un lienzo con ese trozo del mundo; `fondo(g, c)` pinta antes lo de detrás
  function retrato(ver, [x, y, w, h], px, fondo) {
    const cosas = sc.children.filter(q => q.isGroup || q.isMesh), seVeian = cosas.map(q => q.visible), nitidez = ren.getPixelRatio(), antes = ren.getSize(new THREE.Vector2());
    cosas.forEach(q => { q.visible = ver.includes(q); });
    cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100);
    taller.mide(px, Math.round(px * h / w), 1); taller.pinta();
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = px; c.height = Math.round(px * h / w);
    if (fondo) fondo(g, c);
    g.drawImage(ren.domElement, 0, 0);
    cam.clearViewOffset(); taller.mide(antes.x, antes.y, nitidez);
    cosas.forEach((q, i) => { q.visible = seVeian[i]; });
    return c;
  }
  return {
    retrato, modelos,
    cuerpo: (k, w, h) => new SQ.Cuerpo(taller, modelos.de(k), w, h),
    trasto(k) { const t = tablero.trasto(k); sc.add(t); return t; },
    tablero: tablero.monta, anima: tablero.anima, enciende: tablero.enciende, saltaTrasto: tablero.saltaTrasto, charcos: tablero.charcos, agujero: tablero.agujero,
    lienzo,
    mide(ancho, alto, nitidez) { cam.clearViewOffset(); taller.mide(ancho, alto, nitidez); },
    // mira solo a un trozo del mundo, [x, y, ancho, alto], y lo pinta de `ancho` por `alto` píxeles
    enfoca([x, y, w, h], ancho, alto) { cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100); taller.mide(ancho, alto, 1); },
    pinta: taller.pinta, tiembla: taller.tiembla,
  };
};
