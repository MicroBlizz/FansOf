// Fans Of Nova · NV.Expositor: reglas puras de la nave de expositor en las pantallas fuera de la partida (modo 3D, flag nova-3d, ADR 255), sin reloj, azar ni DOM.
// Decide si una pantalla usa lonchas, en qué tamaño entero se amplía el lienzo pequeño, a qué escala va la pila y dónde cae en pantalla un punto de la nave (anclajes, aros).
'use strict';
NV.Expositor = (() => {
  const K = 0.72;            // la inclinación de la cámara fija (la misma de NV.Camara.VISTAS.fija)
  const VUELTA = 24;         // segundos por vuelta del expositor: despacio
  const TAU = Math.PI * 2;

  // ¿Esta pantalla pinta en lonchas? Con el flag abierto Y la vista 3D elegida (cualquiera menos d2)
  const usa3d = (flag, vista) => !!flag && !!vista && vista !== 'd2';
  // El entero por el que se amplía el lienzo pequeño: los píxeles de pantalla por píxel del presupuesto (mínimo 1; 2 si no es un número)
  function ampliacion(pixel) {
    const n = Math.round(pixel);
    return n >= 1 ? n : (pixel > 0 ? 1 : 2);
  }
  // Lado del lienzo pequeño para un lado grande: justo el que, ampliado `z` veces, cubre el grande
  const ladoPequeno = (lado, z) => Math.max(1, Math.ceil(lado / z));
  // Píxeles de la pila por unidad de nave, cuando la nave se dibuja a `e` píxeles grandes por unidad y el lienzo se amplía `z` veces
  const escalaPila = (e, z) => e / z;
  // El giro del expositor en el instante t (segundos): una vuelta cada VUELTA, siempre en [0, 2π)
  function giro(t, vuelta = VUELTA) { const g = (t / vuelta) * TAU; return ((g % TAU) + TAU) % TAU; }
  // Dónde cae, respecto al centro del casco y en píxeles del lienzo pequeño, un punto (x, y) de la nave (unidades de nave, proa arriba) a altura z de pila:
  // se gira con la nave, se aplasta por K y sube z píxeles. e = píxeles pequeños por unidad de nave.
  function punto(x, y, z, e, ang, k = K) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [(x * c - y * s) * e, (x * s + y * c) * e * k - z];
  }
  // La escala (píxeles por unidad de nave) con la que una nave de la clase k cabe, aunque gire, en un cuadrado de `lado` píxeles (como el menú de naves: 330 + 80 por clase de largo)
  const encaje = (lado, k) => (0.9 * lado) / (330 + 80 * (k > 0 ? k : 0));
  return { K, VUELTA, usa3d, ampliacion, ladoPequeno, escalaPila, giro, punto, encaje };
})();
