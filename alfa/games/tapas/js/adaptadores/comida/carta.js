// Fans Of Tapas · adaptador · CARTA NUEVA (a prueba): los dibujos que ha elegido Pepins uno a uno (dibujos/), en el formato de los ingredientes; los que
// ha dejado como estaban (calamar, brava, pincho, espeto) son los de siempre.
'use strict';
FT.creaCarta = (obrador, deSiempre) => {
  const COMO_ESTABAN = ['calamar', 'brava', 'pincho', 'espeto'];
  const nueva = ([nombre, dibuja]) => {
    obrador.siembra(7);
    const { c, G, mide, giro } = dibuja(obrador), partes = obrador.despieza(G, mide, giro);
    return { nombre, color: c, r: 1, partes, entera: obrador.junta(partes) };
  };
  return Object.entries(FT.dibujos).map(nueva).concat(deSiempre.filter(t => COMO_ESTABAN.includes(t.nombre)));
};
