// Fans of Pop · el MARCO del tablero de cada mundo (tarea 854, ADR 428): un marco ancho con el material que pinta Yoshi (arena, algodón, fieltro…)
// y, dentro, las filas de color. Con la bandeja de la tienda puesta, solo cambia el color de las filas; sin ella, las filas son las del mundo
// (`marco.filas`, js/comun/mundos/estilo-mundo.js). Se dibuja por código una vez por tablero y se guarda en un lienzo aparte, como bandeja.js.
// De momento solo se ve en la alfa y en localhost (ppMarcoVale); sin el dibujo del material cargado, sale la bandeja de siempre.
'use strict';
// ¿este mundo lleva marco ahora? Solo en la alfa y en localhost, y con el dibujo del material ya cargado (el de tu mundo y el siguiente van en la primera tanda; si aún no ha llegado, el tablero sale como siempre y cambia al llegar)
const ppMarcoVale = estilo => !!(estilo && estilo.marco && (ppEsPruebas() || estilo.marcoAbierto) && PP_IMG[estilo.marco.img]);
const PP_MARCO_RADIO = Object.freeze({ fuera: 0.84, material: 0.78, dentro: 0.57, filas: 0.52 });   // radios de las manchas, en celdas

// los radios de las manchas para celdas de `cs` px. El marco sobresale del tablero (radio - 0.5) celdas por cada lado: con celdas grandes (Memoria, 3x3)
// se salía de la pantalla y de su lienzo (margen de 40), y salía cortado (tarea 901). Se limita a MARCO_SOBRA px y las capas se juntan en la misma proporción
const PP_MARCO_SOBRA = 34;
function ppMarcoRadios(cs) {
  const k = Math.min(1, PP_MARCO_SOBRA / ((PP_MARCO_RADIO.fuera - 0.5) * cs));
  return Object.fromEntries(Object.entries(PP_MARCO_RADIO).map(([n, r]) => [n, 0.5 + (r - 0.5) * k]));
}
// los colores de las filas: los de la bandeja puesta (si no es la de siempre) o los del mundo
function ppMarcoFilas(marco) {
  const B = ppBandejaActual();
  return B.filas ? B.filas.map(([h, s, l]) => `hsl(${h} ${s}% ${l}%)`) : marco.filas;
}
function ppBandejaMarco(c, T, g, marco) {
  const img = PP_IMG[marco.img];
  if (!img) { ppBandeja(c, T, g, null, false); return; }   // el material aún no ha llegado: la bandeja de siempre
  const B = ppBandejaActual(), clave = [T.n, T.mask.join(''), marco.img, B.id].join(':');   // las filas y el reflejo salen de la bandeja puesta
  if (!T._marco || T._marco.clave !== clave) T._marco = { clave, cv: ppHazBandejaMarco(T, g, marco, img, ppMarcoFilas(marco), !!B.lujo) };
  const m = 40;
  c.imageSmoothingEnabled = true; c.drawImage(T._marco.cv, g.x - m, g.y - m, g.lado + m * 2, g.lado + m * 2);
}
// una pieza del lienzo recortada a la mancha de radio `radio`
function ppMarcoRecorte(g, m, esc, T, radio, pinta) {
  const [pieza, p] = ppBandejaLienzo(g, m, esc), [mascara, mk] = ppBandejaLienzo(g, m, esc);
  ppBandejaMancha(mk, T, g.celda, g.celda * radio, '#000', true);
  pinta(p);
  p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(mascara, 0, 0);
  return pieza;
}
function ppHazBandejaMarco(T, g, marco, img, filas, lujo) {
  const m = 40, esc = 2, cs = g.celda, R = ppMarcoRadios(cs), W = g.lado + m * 2;
  const [cv, c] = ppBandejaLienzo(g, m, esc);
  c.save(); c.translate(0, 7); c.globalAlpha = 0.35; ppBandejaMancha(c, T, cs, cs * R.fuera, '#3a2a1a', true); c.restore();   // sombra
  ppBandejaMancha(c, T, cs, cs * R.fuera, marco.borde, true);
  const material = ppMarcoRecorte(g, m, esc, T, R.material, p => p.drawImage(img, -m, -m, W, W));
  const dentro = ppMarcoRecorte(g, m, esc, T, R.filas, p => {
    ppBandejaFranjas(p, T, g, m, y => filas[y % filas.length]);
    p.globalAlpha = 0.2; p.drawImage(img, -m, -m, W, W); p.globalAlpha = 1;   // un poco del material también en las filas
    if (lujo) ppBandejaReflejo(p, g, m);
  });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(material, 0, 0); c.restore();
  ppBandejaMancha(c, T, cs, cs * R.dentro, marco.borde, true);   // el borde de las filas
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dentro, 0, 0); c.restore();
  return cv;
}
