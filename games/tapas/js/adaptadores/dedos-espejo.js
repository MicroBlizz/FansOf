// Fans Of Tapas · adaptador · DEDOS EN LA BARRA EN ESPEJO: un dedo que baja a compás vale para cualquier marca, de golpe o de cortar, se
// quede quieto o salga deslizando. Cada dedo cuenta una vez al bajar; lo que corte después por el camino lo lleva comida/cortes.js.
'use strict';
// golpea(m): cae el cuchillo y devuelve el roce; alGolpe(j, roce) y alCorte(j, dedo): el acierto de una marca de cada clase
FT.creaDedosEspejo = ({ R, carril, cortes, ahora, recien, golpea, adorna, alGolpe, alCorte }) => {
  let espera = null;   // el dedo que ha bajado algo pronto a por una comida
  function acierta(j, dedo, m) {
    j.bola.n = j.n; dedo.acertado = true;
    const roce = golpea(m);
    if (j.bola.corte) alCorte(j, dedo); else alGolpe(j, roce);
  }
  function cobra() {
    if (!espera) return;
    const { j, dedo, m } = espera;
    espera = null;
    if (carril.viva(j.bola)) acierta(j, dedo, m);   // si no, su tajo ya la ha cruzado
  }
  return {
    // m: dónde cae, en la mesa. Devuelve lo que queda pendiente hasta saber si desliza (interfaz/toques.js), o null
    baja(x, y, dedo, m) {
      cobra();
      const j = carril.juzga(ahora()), que = FT.juzgaDedo(j);
      dedo.contado = !!que;
      if (que === 'espera') { espera = { j, dedo, m }; dedo.acertado = true; return { vale: cobra }; }
      if (que) { acierta(j, dedo, m); adorna(x, y); return null; }
      if (!cortes.toca(ahora())) { golpea(m); adorna(x, y); }   // con una comida a punto, el cuchillo no cae: puede ser un tajo
      return recien() ? null : j.error < 0 ? 'Pronto' : 'Tarde';
    },
    // el que bajó antes de tiempo y sale deslizando: si ya es el pulso de un golpe, vale una vez
    desliza(dedo, m) {
      if (dedo.contado) return;
      dedo.contado = true;
      const j = carril.juzga(ahora(), false);
      if (j.n) acierta(j, dedo, m);
    },
    // el tajo que no ha llegado a cruzar la comida cuenta por cuándo bajó el dedo
    paso() { if (espera && cortes.desde(espera.j.bola, ahora()) > R.clavado) cobra(); },
    limpia() { espera = null; },
  };
};
