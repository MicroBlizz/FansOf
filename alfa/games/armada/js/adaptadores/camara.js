// Fans of Armada · adaptador · CÁMARA: qué trozo del mapa se ve y a cuánto aumento (ADR del zoom, tarea 728). Es pura: cuentas con
// números, sin DOM ni reloj. Una vista es { x, y, z }: la esquina de arriba a la izquierda del trozo visto, en unidades del mapa, y el
// aumento (1 = el mapa entero, que es lo que ocupa el lienzo). Los puntos «del lienzo» van en píxeles del lienzo (0..mapa.ancho), ya sin
// el estirado del CSS. Toda vista que sale de aquí está encajada: aumento entre 1 y `max`, y sin enseñar nada fuera del mapa.
'use strict';
AR.camara = (() => {
  const entera = () => ({ x: 0, y: 0, z: 1 });
  const limita = (v, min, max) => Math.min(max, Math.max(min, v));
  // la vista dentro de las reglas: aumento entre 1 y max y el trozo visto dentro del mapa
  function encaja(v, mapa, max) {
    const z = limita(v.z, 1, max);
    return { x: limita(v.x, 0, mapa.ancho - mapa.ancho / z), y: limita(v.y, 0, mapa.alto - mapa.alto / z), z };
  }
  // el punto del mapa que cae en un punto del lienzo
  const aMapa = (v, p) => ({ x: v.x + p.x / v.z, y: v.y + p.y / v.z });
  // acercar (factor > 1) o alejar (< 1) sin que se mueva lo que hay bajo el punto `p` del lienzo (la rueda del ratón, hacia el puntero)
  function acerca(v, factor, p, mapa, max) {
    return pellizco(v, { centro: p, largo: 1 }, { centro: p, largo: factor }, mapa, max);
  }
  // arrastrar la vista: lo que había en un punto del lienzo pasa a estar `d` píxeles más allá
  const mueve = (v, d, mapa, max) => encaja({ x: v.x - d.x / v.z, y: v.y - d.y / v.z, z: v.z }, mapa, max);
  // dos dedos: { centro, largo } de antes y de ahora (su punto medio en el lienzo y la distancia entre ellos). El aumento cambia lo que
  // cambia la distancia y lo que estaba bajo el centro de antes queda bajo el de ahora (pellizcar y mover a la vez)
  function pellizco(v, antes, ahora, mapa, max) {
    const m = aMapa(v, antes.centro);
    const z = limita(v.z * (antes.largo > 0 ? ahora.largo / antes.largo : 1), 1, max);
    return encaja({ x: m.x - ahora.centro.x / z, y: m.y - ahora.centro.y / z, z }, mapa, max);
  }
  // { centro, largo } de dos puntos del lienzo
  const dedos = (a, b) => ({ centro: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, largo: Math.hypot(a.x - b.x, a.y - b.y) });
  // la matriz del lienzo 2D (setTransform) que pinta el mapa con esta vista
  const matriz = v => [v.z, 0, 0, v.z, -v.x * v.z, -v.y * v.z];
  // el trozo de mapa visto: sus bordes en unidades del mapa (para la cámara ortográfica de los modelos 3D)
  const ventana = (v, mapa) => ({ izq: v.x, der: v.x + mapa.ancho / v.z, arriba: v.y, abajo: v.y + mapa.alto / v.z });
  // si está acercada (más de un 1 % de aumento)
  const acercada = v => v.z > 1.01;
  return Object.freeze({ entera, encaja, aMapa, acerca, mueve, pellizco, dedos, matriz, ventana, acercada });
})();
