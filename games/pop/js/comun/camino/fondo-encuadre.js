// Fans of Pop · EL ENCUADRE DEL FONDO en el lienzo (tarea 761): prepara una sola vez, en un lienzo aparte, el dibujo de fondo subido según
// js/comun/camino/fondo-encuadre-reglas.js, y lo devuelve en lugar de la imagen. Lo usa ppPintaFondo (js/comun/dibujo/fondo.js).
'use strict';
const PP_FONDO_ENCUADRE = (() => {
  const R = PP_FONDO_ENCUADRE_REGLAS;
  const hechos = new Map();   // imagen original -> su lienzo ya encuadrado
  function pinta(c, im, t) {
    if (!t.espejo) { c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, t.dy, t.dw, t.dh); return; }
    c.save(); c.translate(0, t.dy + t.dh); c.scale(1, -1); c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, 0, t.dw, t.dh); c.restore();
  }
  function prepara(k, im, sube) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    const lz = document.createElement('canvas'); lz.width = w; lz.height = h;
    const c = lz.getContext('2d'); c.imageSmoothingEnabled = !PP_YOSHI.esPixel(k);   // un mundo píxel, sin suavizado
    for (const t of R.trozos(sube, w, h)) pinta(c, im, t);
    return lz;
  }
  // el dibujo del fondo `k` listo para pintar: el subido si el mundo lo pide, si no la misma imagen (también si aún no ha cargado)
  function de(k, im) {
    const sube = R.de(k);
    if (!sube || !im || !(im.naturalWidth || im.width)) return im;
    if (!hechos.has(im)) hechos.set(im, prepara(k, im, sube));
    return hechos.get(im);
  }
  return Object.freeze({ de });
})();
