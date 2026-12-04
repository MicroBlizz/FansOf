// Fans of Pop · el MONTONCITO de dibujos (tarea 532, Pepins 03-12-2026: «x10, ¿de qué?»): cuando algo da varias de una misma cosa, su dibujo
// repetido en un montón que crece con la cantidad, para que se vea de un vistazo qué te llevas y cuánto. Lo usan los botones de comprar una
// ayuda (js/comun/tienda/ayuda-compra.js), las tarjetas x3 y x10 de la tienda (js/comun/tienda/tienda-venta.js) y la ventana de premios
// de la raid (js/modos/raid/adaptadores/ventana.js). css/ayudas.css coloca cada dibujo (.pp-monton).
// · ppMontonDibujos(n): cuántos dibujos lleva el montón de n: 1, 2, 3 (de 3 a 9) o 5 (10 o más).
// · ppMonton(dibujo, n, px): el HTML del montón de n con `dibujo` (el HTML de un icono de px de lado).
'use strict';
const ppMontonDibujos = n => (n >= 10 ? 5 : n >= 3 ? 3 : n === 2 ? 2 : 1);
function ppMonton(dibujo, n, px) {
  const d = ppMontonDibujos(n);
  return `<span class="pp-monton pp-monton-${d}" style="--m:${px}px" aria-hidden="true">${`<span>${dibujo}</span>`.repeat(d)}</span>`;
}
if (typeof module !== 'undefined') module.exports = { ppMonton, ppMontonDibujos };
