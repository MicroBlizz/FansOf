// Fans of Armada · adaptador · CÁMARA: qué trozo del mapa se ve y a cuánto aumento (ADR del zoom, tarea 728). Es pura: cuentas con
// números, sin DOM ni reloj. Una vista es { x, y, z }: la esquina de arriba a la izquierda del trozo visto, en unidades del mapa, y el
// aumento (1 = el mapa entero, que es lo que ocupa el lienzo). Los puntos «del lienzo» van en píxeles del lienzo (0..mapa.ancho), ya sin
// el estirado del CSS. `lim` = { minimo, maximo } (ARMADA.camara; sin minimo, 1). Toda vista que sale de aquí está encajada: aumento entre
// minimo y maximo y, acercada, sin enseñar nada fuera del mapa. Alejada por debajo de 1 (tarea 743) se ve un marco alrededor del mapa, y
// el mapa se puede mover dentro de él hasta tocar el borde del lienzo: así lo pegado al borde sale de debajo de la interfaz
'use strict';
AR.camara = (() => {
  const limita = (v, min, max) => Math.min(max, Math.max(min, v));
  const minimo = lim => (lim && lim.minimo) || 1;
  // de dónde a dónde puede ir la esquina en un eje: con el trozo visto más pequeño que el mapa, dentro de él; más grande, el mapa dentro
  // del trozo visto
  function eje(v, largo, z) {
    const sobra = largo - largo / z;
    return limita(v, Math.min(0, sobra), Math.max(0, sobra));
  }
  // la vista dentro de las reglas
  function encaja(v, mapa, lim) {
    const z = limita(v.z, minimo(lim), lim.maximo);
    return { x: eje(v.x, mapa.ancho, z), y: eje(v.y, mapa.alto, z), z };
  }
  // el mapa entero, sin aumento (la de antes de montar la cámara)
  const entera = () => ({ x: 0, y: 0, z: 1 });
  // todo: lo más alejado, con el mapa en medio del marco (VER TODO y el principio de cada combate)
  function todo(mapa, lim) {
    const z = minimo(lim);
    return { x: (mapa.ancho - mapa.ancho / z) / 2, y: (mapa.alto - mapa.alto / z) / 2, z };
  }
  // con aumento z y el punto p del mapa en medio del lienzo (ACERCAR del inspector del laboratorio, tarea 903), encajada
  const centra = (p, z, mapa, lim) => encaja({ x: p.x - mapa.ancho / (2 * z), y: p.y - mapa.alto / (2 * z), z }, mapa, lim);
  // si la vista no es la de todo: acercada o movida (más de un 1 % de aumento o de un píxel del lienzo)
  function acercada(v, mapa, lim) {
    const t = todo(mapa, lim);
    return v.z > t.z * 1.01 || Math.hypot(v.x - t.x, v.y - t.y) * v.z > 1;
  }
  // el punto del mapa que cae en un punto del lienzo
  const aMapa = (v, p) => ({ x: v.x + p.x / v.z, y: v.y + p.y / v.z });
  // acercar (factor > 1) o alejar (< 1) sin que se mueva lo que hay bajo el punto `p` del lienzo (la rueda del ratón, hacia el puntero)
  function acerca(v, factor, p, mapa, lim) {
    return pellizco(v, { centro: p, largo: 1 }, { centro: p, largo: factor }, mapa, lim);
  }
  // arrastrar la vista: lo que había en un punto del lienzo pasa a estar `d` píxeles más allá
  const mueve = (v, d, mapa, lim) => encaja({ x: v.x - d.x / v.z, y: v.y - d.y / v.z, z: v.z }, mapa, lim);
  // dos dedos: { centro, largo } de antes y de ahora (su punto medio en el lienzo y la distancia entre ellos). El aumento cambia lo que
  // cambia la distancia y lo que estaba bajo el centro de antes queda bajo el de ahora (pellizcar y mover a la vez)
  function pellizco(v, antes, ahora, mapa, lim) {
    const m = aMapa(v, antes.centro);
    const z = limita(v.z * (antes.largo > 0 ? ahora.largo / antes.largo : 1), minimo(lim), lim.maximo);
    return encaja({ x: m.x - ahora.centro.x / z, y: m.y - ahora.centro.y / z, z }, mapa, lim);
  }
  // { centro, largo } de dos puntos del lienzo
  const dedos = (a, b) => ({ centro: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, largo: Math.hypot(a.x - b.x, a.y - b.y) });
  // la matriz del lienzo 2D (setTransform) que pinta el mapa con esta vista
  const matriz = v => [v.z, 0, 0, v.z, -v.x * v.z, -v.y * v.z];
  // el trozo de mapa visto: sus bordes en unidades del mapa (para la cámara ortográfica de los modelos 3D); alejada, más allá del mapa
  const ventana = (v, mapa) => ({ izq: v.x, der: v.x + mapa.ancho / v.z, arriba: v.y, abajo: v.y + mapa.alto / v.z });
  return Object.freeze({ entera, todo, encaja, centra, aMapa, acerca, mueve, pellizco, dedos, matriz, ventana, acercada });
})();
