// Fans of Squish · adaptador · ICONOS que se pintan desde el código: estrellas, corazones y la corona. Los fijos van en index.html.
'use strict';
SQ.iconos = (() => {
  const dibujo = (d, color, clase = '') => `<svg${clase} viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${color}" stroke="#35121a" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  const ESTRELLA = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';
  const CORAZON = 'M12 21C3 14.5 2 10.5 2 8a5.2 5.2 0 0 1 10-2.2A5.2 5.2 0 0 1 22 8c0 2.500-1 6.500-10 13z';
  const tres = pinta => [1, 2, 3].map(pinta).join('');
  return {
    estrellas: (n, si = '#ffd23a', no = '#e9cfa6') => tres(i => dibujo(ESTRELLA, i <= n ? si : no)),
    vidas: n => tres(i => dibujo(CORAZON, i <= n ? '#ff5d8a' : '#d9b48c')),
    vida: dibujo(CORAZON, '#ff5d8a'),
    estrella: dibujo(ESTRELLA, '#ffd23a'),
    corona: dibujo('M3 19L2 7l5.500 4L12 4l4.500 7L22 7l-1 12z', '#ffd23a', ' class="sq-cor"'),
  };
})();
