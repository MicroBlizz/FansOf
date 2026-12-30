// Fans of Squish · adaptador · inicio · VIVOS: pinta a los animales de la cocina en su lienzo, encima del dibujo de la casa. El 3D es el mismo
// del tablero: mientras se está en el inicio mira solo a la cocina, y aquí se copia lo que ve.
'use strict';
SQ.creaVivos = (escena, lienzo) => {
  const g = lienzo.getContext('2d'), [x, y, w, h] = SQ.ventanaCasa();
  // `casilla`, en píxeles de pantalla
  function mide(casilla, nitidez) {
    const [, , ancho, alto] = SQ.INICIO.ventana;
    lienzo.width = Math.round(ancho * casilla * nitidez); lienzo.height = Math.round(alto * casilla * nitidez);
    escena.enfoca([x, y, w, h], lienzo.width, lienzo.height);
  }
  const seVe = () => { const r = lienzo.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  function pinta(E) {
    if (!seVe()) return;
    const e = lienzo.width / w;
    for (const a of E.A) a.pintaCara();
    escena.pinta();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
    g.drawImage(escena.lienzo, 0, 0, lienzo.width, lienzo.height);
    g.setTransform(e, 0, 0, e, -x * e, -y * e);
    for (const a of E.A) SQ.dibujo.sobreUno(g, a, E.tau);
    SQ.dibujo.vuelan(g, E);
  }
  // del dedo a casillas del mundo
  const donde = ev => { const r = lienzo.getBoundingClientRect(); return [x + (ev.clientX - r.left) / r.width * w, y + (ev.clientY - r.top) / r.height * h]; };
  return { mide, pinta, donde };
};
