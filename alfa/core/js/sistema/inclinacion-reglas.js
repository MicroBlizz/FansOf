// Fans Of · INCLINACIÓN, las reglas (dominio, sin reloj, DOM ni sensor): de cada lectura del sensor de orientación del móvil (beta, gamma
// y lo girada que está la pantalla) saca cuánto se inclina el móvil respecto a como lo sueles coger, de -1 a 1 en cada eje.
// El «centro» sigue despacio a la postura de cada momento: así cualquier forma de coger el móvil cuenta como quieto, y una inclinación
// que se mantiene se va olvidando sola (lo que se mueve vuelve a su sitio). La usa core/js/sistema/inclinacion.js (ADR 320).
'use strict';
const INCLINACION_REGLAS = (() => {
  const RAD = Math.PI / 180;
  const TOPE = 15;       // grados de inclinación para llegar al tope (1)
  const SUAVE = 0.3;     // cuánto se acerca cada lectura a la nueva: el sensor tiembla
  const CENTRO = 0.015;  // cuánto se acerca el centro a la postura de cada lectura (a unas 60 por segundo, se olvida en un par de segundos;
                         // un móvil que mande menos lecturas tarda más en olvidar: va por lectura, no por tiempo)
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  // la diferencia entre dos ángulos, de -180 a 180 (el sensor salta de 180 a -180)
  const dif = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
  const INICIO = Object.freeze({ listo: false, cx: 0, cy: 0, x: 0, y: 0 });
  /** Grados de la lectura vistos desde la pantalla: `lado` (lo que baja su lado derecho) y `largo` (lo que baja su parte de arriba).
   * `giro`: 0, 90, 180 o 270, lo girada que muestra el sistema la pantalla. Sin datos del sensor, null. */
  function angulos(beta, gamma, giro) {
    if (typeof beta !== 'number' || typeof gamma !== 'number' || !isFinite(beta) || !isFinite(gamma)) return null;
    const lado = Math.asin(lim(Math.cos(beta * RAD) * Math.sin(gamma * RAD), -1, 1)) / RAD;   // vale con el móvil de pie o tumbado
    const g = (((giro || 0) % 360) + 360) % 360;
    if (g === 90) return { lado: beta, largo: lado };    // tumbado: el lado derecho de la pantalla es la parte de abajo del móvil
    if (g === 270) return { lado: -beta, largo: -lado };
    if (g === 180) return { lado: -lado, largo: beta };
    return { lado, largo: -beta };
  }
  /** Un paso: el estado de antes y una lectura ({ lado, largo }) → el estado nuevo. `x` e `y` van de -1 a 1. */
  function paso(e, m) {
    if (!m) return e;
    if (!e.listo) return Object.freeze({ listo: true, cx: m.lado, cy: m.largo, x: 0, y: 0 });
    const cx = e.cx + dif(m.lado, e.cx) * CENTRO, cy = e.cy + dif(m.largo, e.cy) * CENTRO;
    const ox = lim(dif(m.lado, cx) / TOPE, -1, 1), oy = lim(dif(m.largo, cy) / TOPE, -1, 1);
    return Object.freeze({ listo: true, cx, cy, x: e.x + (ox - e.x) * SUAVE, y: e.y + (oy - e.y) * SUAVE });
  }
  return Object.freeze({ INICIO, angulos, paso, TOPE });
})();
