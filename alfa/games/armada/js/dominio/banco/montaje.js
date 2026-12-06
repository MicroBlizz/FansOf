// Fans of Armada · dominio · MONTAJE: junta un casco con las piezas elegidas para cada hueco. Los módulos pasan a ser instancias fijas del
// casco y las torres quedan aparte, con su arco, su familia y sus bocas, para que el adaptador las gire y dispare. Funciones puras.
// Una torre descansa mirando a `mira` (grados respecto a la proa: 0 la de proa, 180 la de popa) y su arco va respecto a esa mira.
'use strict';
AR.montaje = {
  ARCO_LIBRE: [-180, 180],
  // la instancia de una pieza puesta en un hueco
  _instancia(pieza, hueco, orient) {
    return { formas: pieza.formas, origen: hueco.c, orient, escala: hueco.escala || 1, giro: 0 };
  },
  // qué sale de poner una pieza en un hueco: { fija } o { torre }, o un error con nombre
  _pon(hueco, pieza) {
    const datos = { hueco: hueco.id, pieza: pieza.id };
    if (pieza.tipo !== hueco.tipo) return AR.error('pieza_no_cabe', datos);
    if (hueco.tipo === 'modulo') return { fija: AR.montaje._instancia(pieza, hueco, hueco.orient) };
    return {
      torre: {
        hueco: hueco.id, pieza: pieza.id, familia: pieza.familia,
        inst: AR.montaje._instancia(pieza, hueco, 'arriba'),
        mira: hueco.mira || 0, arco: hueco.arco || AR.montaje.ARCO_LIBRE, bocas: pieza.bocas || [],
      },
    };
  },
  // el error de la elección, si algún hueco o pieza no existe
  _invalida(casco, catalogo, eleccion) {
    for (const id of Object.keys(eleccion)) {
      const pieza = eleccion[id];
      if (!casco.huecos.some(h => h.id === id)) return AR.error('hueco_no_existe', { hueco: id, pieza });
      if (pieza && !catalogo[pieza]) return AR.error('pieza_no_existe', { hueco: id, pieza });
    }
    return null;
  },
  monta(casco, catalogo, eleccion) {
    const fallo = AR.montaje._invalida(casco, catalogo, eleccion);
    if (fallo) return fallo;
    const fijas = [{ formas: casco.formas, origen: [0, 0, 0], orient: 'arriba', escala: 1, giro: 0 }];
    const torres = [];
    for (const hueco of casco.huecos) {
      if (!eleccion[hueco.id]) continue;
      const r = AR.montaje._pon(hueco, catalogo[eleccion[hueco.id]]);
      if (r.ok === false) return r;
      if (r.fija) fijas.push(r.fija); else torres.push(r.torre);
    }
    return AR.ok({ fijas, torres, motores: casco.motores });
  },
};
