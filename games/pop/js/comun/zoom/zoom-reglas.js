// Fans of Pop · el ZOOM del tablero normal, sus reglas (dominio puro; tarea 152, nodo A15, boceto aprobado por Pepins el 03-12-2026:
// https://claude.ai/artifact/AKSZxnp1SShFrMV2x6MVLm). Los tableros de 7x7 o más (región 2) se miran por la ventana de siempre con zoom:
// al empezar se ven enteros, dos dedos acercan, uno arrastrando se mueve y un toque sin arrastrar hace pop. De cerca, cada burbuja
// mide como mucho CELDA_CERCA píxeles de pantalla. Las cuentas de la cámara son las de PP_CAMARA (js/comun/zoom/camara.js).
// · base = la geometría del tablero sin zoom ({ n, x, y, lado, celda }, ppGeomBase de js/comun/dibujo/pintar.js).
// Sin reloj, azar, DOM, PP_CFG ni estado: cada función devuelve algo nuevo.
'use strict';
const PP_ZOOM_REGLAS = (() => {
  const CAM = PP_CAMARA;   // js/comun/zoom/camara.js, cargado antes (en Node, con cargar-js)
  const LADO_MIN = 7;          // desde 7x7 hay zoom (tarea 571); los de 6x6 o menos se ven siempre enteros
  const CELDA_CERCA = 64;      // de cerca, la burbuja mide unos 64 píxeles de pantalla, como en el boceto
  const CELDA_LUPA = 50;       // con la lupa, unos 50: se ve medio tablero y se toca cómodo
  const MINI = 84, MARGEN = 10;   // el cuadrito que dice qué parte se ve: abajo a la derecha de la ventana
  const BORDE = 34;            // lo que asoma la bandeja alrededor de las burbujas (ppPintaTablero la pinta 34 más ancha)

  const usa = n => n >= LADO_MIN;
  const vista = base => ({ x: base.x, y: base.y, w: base.lado, h: base.lado });
  const zona = n => ({ x: 0, y: 0, lado: n });
  // el zoom más cercano, en píxeles de diseño por burbuja (escala = píxeles de pantalla por píxel de diseño); nunca menos que «entero»
  const zMax = (base, escala) => Math.max(base.celda, CELDA_CERCA / Math.max(escala, 0.01));
  const inicial = base => CAM.entera(vista(base), zona(base.n));
  const limita = (base, cam, escala) => CAM.limita(cam, vista(base), zona(base.n), zMax(base, escala));
  const arrastra = (base, cam, dx, dy, escala) => limita(base, CAM.mueve(cam, dx, dy), escala);
  const pellizca = (base, cam, px, py, factor, escala) => limita(base, CAM.zoomEn(cam, vista(base), px, py, cam.z * factor), escala);
  // la lupa (tarea 1085): sale cuando de lejos la burbuja mide menos de CELDA_COMODA píxeles de pantalla, y acerca desde el centro
  const CELDA_COMODA = 40;
  const quiereLupa = (base, escala) => base.celda * escala < CELDA_COMODA;
  const lupa = (base, cam, escala) => (acercado(base, cam) ? inicial(base)
    : pellizca(base, cam, base.x + base.lado / 2, base.y + base.lado / 2, CELDA_LUPA / (base.celda * Math.max(escala, 0.01)), escala));
  // la geometría con zoom: la misma forma que la base, con su esquina y su celda movidas
  function geom(base, cam) {
    const [x, y] = CAM.aPantalla(cam, vista(base), 0, 0);
    return { n: base.n, x, y, lado: base.n * cam.z, celda: cam.z };
  }
  const acercado = (base, cam) => cam.z > base.celda * 1.01;
  // lo que se recorta al pintar: la ventana y lo que asoma la bandeja
  const recorte = base => ({ x: base.x - BORDE, y: base.y - BORDE, w: base.lado + BORDE * 2, h: base.lado + BORDE * 2 });
  // el cuadrito y, dentro, el marco de lo que se ve (en píxeles de diseño)
  const mini = base => ({ x: base.x + base.lado - MINI - MARGEN, y: base.y + base.lado - MINI - MARGEN, lado: MINI });
  function marco(base, cam) {
    const m = mini(base), k = MINI / base.n, v = vista(base), n = base.n, cl = t => Math.min(n, Math.max(0, t));
    const [x0, y0] = CAM.aTablero(cam, v, v.x, v.y), [x1, y1] = CAM.aTablero(cam, v, v.x + v.w, v.y + v.h);
    return { x: m.x + cl(x0) * k, y: m.y + cl(y0) * k, w: (cl(x1) - cl(x0)) * k, h: (cl(y1) - cl(y0)) * k };
  }
  const enMini = (base, px, py) => { const m = mini(base); return px >= m.x && py >= m.y && px < m.x + m.lado && py < m.y + m.lado; };

  return Object.freeze({ LADO_MIN, CELDA_CERCA, usa, zMax, inicial, limita, arrastra, pellizca, geom, acercado, recorte, mini, marco, enMini, quiereLupa, lupa });
})();
if (typeof module !== 'undefined') module.exports = PP_ZOOM_REGLAS;
