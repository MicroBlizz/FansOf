// Fans Of Nova · NV.Camara: reglas puras de la cámara en el modo 3D (flag nova-3d), sin reloj, azar ni DOM.
// La cámara de referencia (la de juego de siempre) es la de las reglas; la de dibujo puede alejarse para que la nave no pase de cierto
// ancho de la pantalla. Y con el modo 3D, lo que se ve ya no decide quién dispara: solo el alcance de cada arma (ADR 255).
'use strict';
NV.Camara = (() => {
  const TOPE_NAVE = 0.08;   // la nave ocupa como mucho el 8 % del ancho al crecer (salvo que ya ocupe más en rango 1)…
  const CRECE_CLASE = 0.015;   // …y 1,5 puntos más por cada clase que sube (acorazado ~14 %): que se note que crece (Arkioner, 2-12)
  const EVOLUCION = Object.freeze({ zoom: 1.6, entra: 0.4, dura: 2.2, sale: 0.8 });   // al cambiar de clase la cámara se acerca a tu nave: cuánto y en cuántos segundos

  // Fracción máxima del ancho que puede ocupar la nave: el 8 %, o lo que ya ocupa en rango 1 si es más (el rango 1 no cambia de zoom)
  function topeNave(anchoRango1, vistaRango1) {
    if (!(anchoRango1 > 0) || !(vistaRango1 > 0)) return TOPE_NAVE;
    return Math.max(TOPE_NAVE, anchoRango1 / vistaRango1);
  }
  // El tope en la clase k: el de la clase 0 (`base`, de topeNave) más CRECE_CLASE por clase
  function topeClase(base, k) { return base + CRECE_CLASE * (k > 0 ? k : 0); }
  // Acercamiento del momento de evolución a los `t` segundos del cambio de clase: 1 (nada) fuera; sube en `entra`, se queda y baja en `sale`
  function zoomEvolucion(t) {
    const E = EVOLUCION; if (!(t >= 0) || t >= E.dura) return 1;
    const sube = Math.min(1, t / E.entra), baja = Math.min(1, (E.dura - t) / E.sale), u = Math.min(sube, baja);
    return 1 + (E.zoom - 1) * u * u * (3 - 2 * u);   // suave al entrar y al salir
  }
  // Ancho de la vista de dibujo: la de referencia, o más si la nave `anchoNave` pasaría de la fracción `tope`
  function vista(ref, anchoNave, tope) {
    if (!(anchoNave > 0) || !(tope > 0)) return ref;
    return Math.max(ref, anchoNave / tope);
  }
  // Las tres vistas (ADR 255). K = inclinación (el eje y del mundo se aplasta por K, así que en vertical se ve hh/K de mundo) y centroY =
  // fracción del alto, desde arriba, donde se dibuja la nave. Un solo sitio: las usa también la vista 3D.
  const VISTAS = Object.freeze({
    d2: Object.freeze({ K: 1, centroY: 0.5 }),
    fija: Object.freeze({ K: 0.72, centroY: 0.55 }),
    cola: Object.freeze({ K: 0.6, centroY: 0.66, gira: true }),
  });
  const MARGEN_ALTO = 0.17;   // altura máxima de las pilas de lonchas, como fracción del ancho visible (mundo): algo fuera del borde asoma por ella. Medida con las pilas reales (vuelo + altura de la pila, tarea 482): capitán 0,169, jefe 0,144, nido 0,131, roca 0,118
  const HOLGURA_NACE = 1.15;  // lo que nace fuera de la vista lo hace a este múltiplo del radio visto

  // Margen por la altura de las pilas, en unidades de mundo, para una pantalla de medio ancho `hw`
  function margenAlto(hw) { return hw > 0 ? 2 * hw * MARGEN_ALTO : 0; }
  // Radio del círculo, centrado en la nave, que contiene todo lo que enseña una vista. hw/hh = mitad del ancho y del alto de la pantalla en
  // mundo (como si fuera 2D); el borde vertical más lejano es el de abajo o el de arriba según centroY, y se estira por 1/K. `rot` no
  // cambia nada (un círculo no se nota al girar) pero se admite para quien lo pase.
  function radioVisto({ hw, hh, centroY = 0.5, K = 1, margenAlto: m = 0 }) {
    const lejos = Math.max(centroY, 1 - centroY) * 2 * hh;
    return Math.hypot(hw, lejos / (K > 0 ? K : 1) + (m > 0 ? m : 0));
  }
  // El mayor radio de una lista de vistas ({ hw, hh, centroY, K, margenAlto }): lo que nace debe nacer fuera de TODAS
  function radioVistoMax(vistas) { return vistas.reduce((mx, v) => Math.max(mx, radioVisto(v)), 0); }
  // El de las tres vistas a la vez, para una pantalla de medio ancho hw y medio alto hh (en mundo)
  function radioVistoTodas(hw, hh) {
    const m = margenAlto(hw);
    return radioVistoMax(Object.values(VISTAS).map(v => ({ hw, hh, centroY: v.centroY, K: v.K, margenAlto: m })));
  }
  // Distancia a la que debe nacer algo lejos de la nave: fuera de todas las vistas
  function distNace(hw, hh) { return radioVistoTodas(hw, hh) * HOLGURA_NACE; }
  // Cuánto más allá del punto de llegada (a `llega` de la nave) parte un salto FTL para que su origen quede fuera de todas las vistas
  function lejosSalto(hw, hh, llega, base) { return Math.max(base, distNace(hw, hh) - llega); }
  // ¿Cuenta el objetivo para disparar? En modo 3D, siempre (manda el alcance); si no, solo si está en pantalla.
  function cuentaParaDisparar(modo3d, enPantalla) { return modo3d || enPantalla; }

  return { TOPE_NAVE, CRECE_CLASE, EVOLUCION, VISTAS, topeClase, zoomEvolucion, MARGEN_ALTO, HOLGURA_NACE, topeNave, vista, cuentaParaDisparar, margenAlto, radioVisto, radioVistoMax, radioVistoTodas, distNace, lejosSalto };
})();
