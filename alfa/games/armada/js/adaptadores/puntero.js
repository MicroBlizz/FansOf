// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. La orden tiene dos asas: la punta (para
// girarla) y el aro del sitio (para moverla); un enemigo vivo se pulsa para darle prioridad de fuego; lo demás es mapa (una orden nueva).
// Es pura: recibe el punto y la vista, y no toca el DOM.
'use strict';
AR.puntero = (() => {
  // el asa de giro está a `largo` del sitio; `punta` y `aro` son los radios en los que se agarra cada asa, en unidades del mapa
  const ASA = { largo: 46, punta: 18, aro: 26 };

  // dónde está la punta de una orden
  function punta(orden) {
    return AR.geo.avanza(orden, orden.orientacion, ASA.largo);
  }
  function asaDe(p, orden) {
    if (!orden) return null;
    if (AR.geo.dist(p, punta(orden)) <= ASA.punta) return 'giro';
    return AR.geo.dist(p, orden) <= ASA.aro ? 'sitio' : null;
  }
  // { tipo: 'giro' | 'sitio' | 'enemigo' | 'mapa', id? }. Las asas ganan a lo que tengan debajo
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return { tipo: asa };
    const enemigo = vista.naves.find(n => n.viva && n.bando !== 'jugador' && AR.geo.dist(p, n) <= n.largo * 0.75);
    return enemigo ? { tipo: 'enemigo', id: enemigo.id } : { tipo: 'mapa' };
  }
  return { ASA, punta, queAgarra };
})();
