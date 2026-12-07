// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. Cada paso de la orden tiene dos asas: la
// punta (para girarlo) y el aro del sitio (para moverlo); junto al último paso salen el «+» (añade un paso) y la «✕» (quita el último);
// un enemigo vivo se pulsa para darle prioridad de fuego; una nave propia viva, para seleccionarla (la ya seleccionada cuenta como mapa);
// lo demás es mapa (una orden nueva). Es pura: recibe el punto y la vista, y no toca el DOM.
'use strict';
AR.puntero = (() => {
  // el asa de giro está a `largo` del sitio; `punta` y `aro` son los radios en los que se agarra cada asa, y `boton` el del «+» y la
  // «✕», que salen a `lejos` del último paso, por detrás de su punta y abiertos `abre` grados a cada lado (en unidades del mapa)
  const ASA = { largo: 46, punta: 18, aro: 26, boton: 16, lejos: 50, abre: 40 };

  // dónde está la punta de un paso
  function punta(paso) {
    return AR.geo.avanza(paso, paso.orientacion, ASA.largo);
  }
  // los pasos de una orden, en orden: el primero es la orden misma
  const pasos = orden => (orden ? [orden, ...(orden.siguientes || [])] : []);
  // dónde van el «+» y la «✕» de una orden: junto a su último paso. Sin `max` (cuántos pasos caben), no hay botones
  function botones(orden, max) {
    const lista = pasos(orden);
    if (!lista.length || !max) return {};
    const ultimo = lista[lista.length - 1];
    const detras = ultimo.orientacion + 180;
    return {
      mas: lista.length < max ? AR.geo.avanza(ultimo, detras - ASA.abre, ASA.lejos) : null,
      quita: lista.length > 1 ? AR.geo.avanza(ultimo, detras + ASA.abre, ASA.lejos) : null,
    };
  }
  function botonEn(p, orden, max) {
    const b = botones(orden, max);
    return ['mas', 'quita'].find(k => b[k] && AR.geo.dist(p, b[k]) <= ASA.boton) || null;
  }
  // el asa de algún paso bajo el punto (los últimos ganan: van encima), o null. En modo blanco solo el primero se gira: los demás
  // enseñan al blanco el mismo lado
  function asaDe(p, orden) {
    const lista = pasos(orden);
    for (let i = lista.length - 1; i >= 0; i--) {
      const giraPaso = i === 0 || !orden.mira;
      if (giraPaso && AR.geo.dist(p, punta(lista[i])) <= ASA.punta) return { tipo: 'giro', indice: i };
      if (AR.geo.dist(p, lista[i]) <= ASA.aro) return { tipo: 'sitio', indice: i };
    }
    return null;
  }
  // { tipo: 'mas' | 'quita' | 'giro' | 'sitio' | 'enemigo' | 'nave' | 'mapa', indice?, id? }. Las asas ganan a lo que tengan debajo,
  // un enemigo a una nave propia, y las naves a los botones. vista.maxPasos: cuántos pasos caben en una orden
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return asa;
    const debajo = bando => vista.naves.find(n => n.viva && !n.escolta && (n.bando === 'jugador') === bando && AR.geo.dist(p, n) <= n.largo * 0.75);
    const enemigo = debajo(false);
    if (enemigo) return { tipo: 'enemigo', id: enemigo.id };
    const propia = debajo(true);   // la seleccionada no: pulsar sobre ella da una orden en su sitio (para girar sin moverse)
    if (propia && propia.id !== vista.seleccionada) return { tipo: 'nave', id: propia.id };
    const boton = botonEn(p, vista.orden, vista.maxPasos);
    return boton ? { tipo: boton } : { tipo: 'mapa' };
  }
  return { ASA, punta, pasos, botones, queAgarra };
})();
