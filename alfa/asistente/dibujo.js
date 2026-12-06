// Fans Of · web · el DIBUJO del asistente (tarea 659): CrazyBunny en holograma y el dron que lo proyecta.
// CrazyBunny es el kawaii de Fans of Pets con su cara por piezas (ojos y boca cambian). Los adornos, la zanahoria y el dron, en SVG con código. El dron copia el aspecto del dron de las mascotas de Rouflage (mascotas-vivas4.js) y lleva debajo
// la lente que enciende el haz. Solo devuelve texto HTML y SVG: la pantalla (asistente.js) lo mete en la página y lo mueve con CSS.
'use strict';
const ASISTENTE_DIBUJO = (() => {
  const OL = '#20102c';   // el contorno de todos los dibujos de Fans Of (core/js/sistema/utiles.js)
  const camino = (d, color, lw = 2.2, extra = '') => `<path d="${d}" fill="${color}"${lw ? ` stroke="${OL}" stroke-width="${lw}" stroke-linejoin="round"` : ''}${extra}/>`;

  const zanahoriaPiezas = () =>
    camino('M-1 -27 Q-8 -39 -3 -41 Q0 -33 1 -28 Z', '#5cc23a', 1.5) + camino('M1 -27 Q7 -37 3 -40 Q-1 -33 -1 -28 Z', '#47a82f', 1.5)
    + camino('M-6.5 -26 Q0 -30 6.5 -26 L1.3 2 Q0 4 -1.3 2 Z', '#ff8a1f')
    + '<path d="M-4.5 -18 L-1 -17.2 M1 -11 L3.4 -11.6 M-3 -5 L-0.6 -4.6" stroke="#c45a12" stroke-width="1.2"/>';

  // CrazyBunny es el kawaii de Fans of Pets (dibujo de Yoshi, games/pets/img): el cuerpo con la cara vacía y encima los ojos y la boca,
  // copiados en asistente/img/. Cada pieza es [x, y, ancho, alto] en distancias entre ojos desde el punto medio de los ojos,
  // como las fichas de games/pets/js/caras.js; en el dibujo de 640 px ese punto está en (318.5, 263) y los ojos a 127.5 px.
  const LIENZO = 640, CX = 318.5, CY = 263, D = 127.5;
  const PIEZAS = {
    ojos: { loco: [-0.842, -0.3183, 1.6984, 0.6872], cerrados: [-0.7812, -0.1492, 1.5364, 0.2538], cachorrito: [-0.8361, -0.5607, 1.653, 0.878],
      triste: [-0.8224, -0.4922, 1.605, 0.7682], bostezo: [-0.7675, -0.2178, 1.5159, 0.3087] },
    boca: { risa: [-0.5497, 0.2978, 1.1138, 0.6083], masca: [-0.3148, 0.0634, 0.6379, 0.6448], bostezo: [-0.4657, 0.0909, 0.9328, 0.7476],
      triste: [-0.2051, 0.2486, 0.4253, 0.1921], base: [-0.1845, 0.2486, 0.3704, 0.1509] },
  };
  const pc = v => (v / LIENZO * 100).toFixed(3) + '%';
  /** El estilo (left, top, width, height en %) de una pieza de la cara dentro del cuadro de CrazyBunny. */
  function sitio(zona, nombre) {
    const [x, y, w, h] = PIEZAS[zona][nombre];
    return `left:${pc(CX + x * D)};top:${pc(CY + y * D)};width:${pc(w * D)};height:${pc(h * D)}`;
  }
  /** CrazyBunny: el cuerpo y una imagen por cada ojo y boca posibles (el CSS enseña solo la de data-ojos y data-boca). `base`: la carpeta asistente/. */
  function conejo(base) {
    const img = (zona, n) => `<img class="cb-pieza" data-${zona}="${n}" src="${base}img/${zona}-${n}.webp" style="${sitio(zona, n)}" alt="" draggable="false">`;
    return `<div class="cb-conejo" data-ojos="loco" data-boca="risa"><img class="cb-cuerpo" src="${base}img/cuerpo.webp" alt="" draggable="false">`
      + Object.keys(PIEZAS.boca).map(n => img('boca', n)).join('') + Object.keys(PIEZAS.ojos).map(n => img('ojos', n)).join('')
      + `<svg class="cb-extra" viewBox="0 0 640 640" aria-hidden="true">${gorro()}${calabaza()}</svg>`
      + '<div class="cb-zetas"><b>z</b><b>Z</b></div></div>';
  }
  /** Qué parte de CrazyBunny hay en el punto (x, y) del cuadro, en tantos por uno: corona, oreja, zanahoria, barriga o cabeza (null fuera). */
  function parte(x, y) {
    const px = x * LIENZO, py = y * LIENZO;
    if (py >= 90 && py <= 170 && px >= 265 && px <= 365) return 'corona';
    if (py >= 50 && py <= 195 && ((px >= 170 && px <= 268) || (px >= 370 && px <= 470))) return 'oreja';
    if (px >= 120 && px <= 230 && py >= 320 && py <= 495) return 'zanahoria';
    if (px >= 235 && px <= 420 && py >= 380 && py <= 530) return 'barriga';
    if (px >= 160 && px <= 480 && py >= 150 && py <= 600) return 'cabeza';
    return null;
  }
  // los adornos de las fiestas, dibujados con código encima de la corona (en el lienzo de 640)
  const gorro = () => `<g class="cb-gorro"><path d="M240 150 Q300 20 420 60 Q380 90 372 150 Z" fill="#e8343c" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`
    + `<rect x="226" y="140" width="164" height="34" rx="17" fill="#fff" stroke="${OL}" stroke-width="8"/><circle cx="426" cy="62" r="22" fill="#fff" stroke="${OL}" stroke-width="8"/></g>`;
  const calabaza = () => `<g class="cb-calabaza"><path d="M318 62 q-6 -26 14 -36" fill="none" stroke="#3f8f2a" stroke-width="10" stroke-linecap="round"/>`
    + `<ellipse cx="318" cy="118" rx="78" ry="56" fill="#ff8a1f" stroke="${OL}" stroke-width="8"/><path d="M318 64 V172 M276 70 Q260 118 278 168 M360 70 Q376 118 358 168" fill="none" stroke="#c45a12" stroke-width="6"/>`
    + `<path d="M288 110 l14 -16 l14 16 Z M322 110 l14 -16 l14 16 Z M292 136 q26 18 52 0" fill="${OL}"/></g>`;

  /** El dron (aspecto del dron de mascotas de Rouflage): caja con ojo rojo, dos brazos con hélice, patitas y la lente de abajo. */
  function dron() {
    const helice = x => `<g transform="translate(${x} -5.2)"><ellipse class="cb-helice" cx="0" cy="0" rx="4.2" ry="0.7" fill="rgba(220,226,240,.9)" stroke="${OL}" stroke-width="0.6"/></g>`;
    return `<svg class="cb-dron-svg" viewBox="-11 -8 22 15" aria-hidden="true">`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="#3a4258" stroke-width="1.2" stroke-linecap="round"/>`
      + `<path d="M-3 3 L-4 6 M3 3 L4 6" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<rect class="cb-dron-cuerpo" x="-5" y="-3" width="10" height="6" rx="2.4" fill="#3a4258" stroke="${OL}" stroke-width="0.9"/>`
      + '<rect class="cb-dron-tapa" x="-4.4" y="-2.6" width="8.8" height="1.4" rx="0.7" fill="#596582"/>'
      + '<ellipse cx="1.6" cy="0.4" rx="2.4" ry="2.2" fill="#1b2030"/>'
      + '<ellipse class="cb-dron-ojo" cx="1.6" cy="0.4" rx="1.2" ry="1.2" fill="#ff3b4f"/><circle cx="2" cy="0" r="0.4" fill="#fff"/>'
      + '<ellipse class="cb-lente" cx="0" cy="3.4" rx="1.8" ry="0.8" fill="#7ff3ff"/>'
      + helice(-8.6) + helice(8.6) + '</svg>';
  }

  /** Un corazón para San Valentín. */
  const corazon = () => `<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 C-6 7 2 -4 10 4 C18 -4 26 7 10 17 Z" fill="#ff5c8a" stroke="${OL}" stroke-width="1.2"/></svg>`;
  /** Una zanahoria suelta para la lluvia del secreto «¡CAOS!». */
  const zanahoria = () => `<svg viewBox="-9 -42 18 46" aria-hidden="true">${zanahoriaPiezas()}</svg>`;

  return { conejo, parte, sitio, dron, zanahoria, corazon };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_DIBUJO;
