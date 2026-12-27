// Fans of Pop · EL FONDO EN APAISADO (tarea 939): el dibujo vertical del mundo, nítido y centrado, sobre su dibujo ancho, que lleva los
// lados pintados (js/comun/dibujo/fondo-ancho.js); mientras ese no llega, sobre él mismo ampliado y difuminado. La unión es suave en los
// dos casos. Se compone UNA vez por dibujo y tamaño en un lienzo aparte; en cada fotograma solo se copia. Lo pide ppPintaFondo (fondo.js).
'use strict';
const PP_FONDO_APAISADO = (() => {
  let hecho = null;   // { im, ancho, w, h, lienzo }
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // el nítido, con los dos costados fundidos en transparente
  function nitido(im, w, h, funde, liso) {
    const cv = lienzo(w, h), g = cv.getContext('2d'), parte = funde / w;
    g.imageSmoothingEnabled = liso;
    g.drawImage(im, 0, 0, w, h);
    const velo = g.createLinearGradient(0, 0, w, 0);
    for (const [p, a] of [[0, 0], [parte, 1], [1 - parte, 1], [1, 0]]) velo.addColorStop(p, `rgba(0,0,0,${a})`);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = velo; g.fillRect(0, 0, w, h);
    return cv;
  }
  // `im` difuminado sin `filter`, que Safari no tiene en el lienzo: se encoge a mitades hasta quedar en nada y se vuelve a ampliar a dobles
  function borroso(im) {
    const pasa = (de, w, h) => {
      const cv = lienzo(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), g = cv.getContext('2d');
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(de, 0, 0, cv.width, cv.height);
      return cv;
    };
    let cv = im;
    while (cv.width > 40) cv = pasa(cv, cv.width / 2, cv.height / 2);
    while (cv.width < 320) cv = pasa(cv, cv.width * 2, cv.height * 2);
    return cv;
  }
  function pintaDifuminado(g, im, w, h) {
    const amplia = Math.max(w / im.width, h / im.height) * 1.1;   // algo más: los costados no repiten el nítido a la misma escala
    const aw = im.width * amplia, ah = im.height * amplia;
    g.drawImage(borroso(im), (w - aw) / 2, (h - ah) / 2, aw, ah);
  }
  // `f`: { im, ancho, liso } y los sitios de PP_DISPOSICION.fondo · w x h: los píxeles del lienzo de verdad; k: píxeles por unidad de diseño
  function compone(f, w, h, k) {
    const cv = lienzo(w, h), g = cv.getContext('2d'), nw = Math.round(f.w * k), l = f.lados;
    g.imageSmoothingEnabled = !l || f.liso; g.imageSmoothingQuality = 'high';
    if (l) g.drawImage(f.ancho, l.x * k, l.y * k, l.w * k, l.h * k);
    else pintaDifuminado(g, f.im, w, h);
    g.drawImage(nitido(f.im, nw, Math.round(f.h * k), Math.min(48 * k, nw / 6), f.liso), Math.round(f.x * k), Math.round(f.y * k));
    return cv;
  }
  function pinta(c, f) {
    const w = PP_CV.width, h = PP_CV.height, { im, ancho } = f;
    if (!hecho || hecho.im !== im || hecho.ancho !== ancho || hecho.w !== w || hecho.h !== h) hecho = { im, ancho, w, h, lienzo: compone(f, w, h, w / PP_V.W) };
    c.imageSmoothingEnabled = true;
    c.drawImage(hecho.lienzo, 0, 0, PP_V.W, PP_V.H);
  }
  return Object.freeze({ pinta });
})();
