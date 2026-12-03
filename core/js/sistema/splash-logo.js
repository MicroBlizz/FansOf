// Fans Of · SPLASH · el dibujo del logo FOG: el icono elegido por Pepins (5-11-2026, core/img/logo-fog.webp; azul noche desde el 22-11-2026) y «FANS OF GAMES» debajo.
// Es una pieza aparte para poder cambiar el logo sin tocar la lógica de splash.js. Devuelve el SVG como texto.
// Recibe la temporada (SPLASH_REGLAS.temporada, ADR 252): pinta el FOG oficial y, encima y transparente, el de esa estación
// (core/img/logo-fog-<estación>.webp), al que splash.js funde. Sin temporada, solo el oficial.
// Las clases fog-* las anima splash.js. Guía: docs/guia/core/splash.md. ADR 051.
'use strict';
const SPLASH_LOGO = (() => {
  // la imagen va en core/img/: se busca a partir de donde se cargó este archivo (core/js/sistema/), sirva para cualquier juego.
  // ?v= sube al cambiar la imagen: el sw.js de cada juego guarda las imágenes y sin él seguiría dando la vieja
  const yo = typeof document !== 'undefined' && document.currentScript;
  const ICONOS = { normal: 'logo-fog.webp?v=2', invierno: 'logo-fog-invierno.webp?v=1', primavera: 'logo-fog-primavera.webp?v=1', verano: 'logo-fog-verano.webp?v=1', otono: 'logo-fog-otono.webp?v=1' };
  const suelta = (archivo) => yo && yo.src ? new URL('../../img/' + archivo, yo.src).href : 'core/img/' + archivo;
  // Dentro de un paquete (ADR 276) currentScript engaña: si NUCLEO ya existe, core dice dónde está y NUCLEO.ruta da la huella (si no la hay, lo de antes)
  const ruta = (archivo) => {
    if (typeof NUCLEO === 'undefined' || !NUCLEO.ruta || !NUCLEO.core) return suelta(archivo);
    const r = NUCLEO.ruta(NUCLEO.core + 'img/' + archivo.split('?')[0]);
    return r.includes('?h=') ? r : NUCLEO.core + 'img/' + archivo;
  };
  return (temporada) => `<svg class="fog-logo" viewBox="0 0 300 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fans Of Games">
<image class="fog-icono" href="${ruta(ICONOS.normal)}" x="20" y="10" width="260" height="260"/>${ICONOS[temporada] && temporada !== 'normal' ? `<image class="fog-temporada" href="${ruta(ICONOS[temporada])}" x="20" y="10" width="260" height="260"/>` : ''}
<text class="fog-nombre" x="150" y="335" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22" letter-spacing="7" fill="#ffd21f" stroke="#20102c" stroke-width="5" paint-order="stroke" stroke-linejoin="round">FANS OF GAMES</text>
</svg>`;
})();
if (typeof module !== 'undefined') module.exports = SPLASH_LOGO;
