// Fans of Armada · dominio · TORRETAS: cuánto gira una torre hacia su blanco sin salirse de su arco de tiro. Los giros son relativos a la
// proa de la nave y el rumbo al blanco es de mundo; todo en grados. Funciones puras.
'use strict';
AR.torretas = {
  // el giro relativo a la proa que pide el blanco
  deseado: (rumboNave, rumboAlBlanco) => AR.geo.norm(rumboAlBlanco - rumboNave),
  _dentro: (a, arco) => a >= arco[0] && a <= arco[1],
  // mete un ángulo en el arco: si cae fuera va al borde más cercano
  encierra(a, arco) {
    if (AR.torretas._dentro(a, arco)) return a;
    return Math.abs(AR.geo.dif(a, arco[0])) <= Math.abs(AR.geo.dif(a, arco[1])) ? arco[0] : arco[1];
  },
  // si el blanco está dentro del arco (para decidir si dispara)
  enArco: (rumboNave, rumboAlBlanco, arco) => AR.torretas._dentro(AR.torretas.deseado(rumboNave, rumboAlBlanco), arco),
  // el nuevo giro relativo: hacia el blanco, con un tope por paso y sin salirse del arco
  apunta(rumboNave, giroActual, rumboAlBlanco, arco, maximo) {
    const meta = AR.torretas.encierra(AR.torretas.deseado(rumboNave, rumboAlBlanco), arco);
    return AR.torretas.encierra(AR.geo.giraHacia(giroActual, meta, maximo), arco);
  },
};
