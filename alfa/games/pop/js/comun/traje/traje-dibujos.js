// Fans of Pop · LOS GORROS dibujados por código (tarea 965, ADR 462): prototipo en SVG, hasta que Pepins pida el arte de Yoshi.
// Todos en un lienzo de 100×80 con el centro de la cabeza en x = 50 y el borde que se apoya en y = 70.
'use strict';
const PP_TRAJE_SVG = (() => {
  const o = 'stroke="#4a2c2a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  // una florecilla de cinco pétalos
  const flor = (x, y, r, color, centro = '#ffd23a') => [0, 1, 2, 3, 4].map(k => {
    const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
    return `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${color}" ${o}/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="${(r * 0.7).toFixed(1)}" fill="${centro}" ${o}/>`;
  const G = {
    flor: `<path d="M50 62 Q22 52 14 68 Q32 80 50 70Z" fill="#5fc46a" ${o}/>${flor(58, 48, 16, '#fff')}`,
    chef: `<path d="M26 50 Q6 46 14 28 Q20 16 34 22 Q38 4 54 6 Q68 6 68 22 Q86 16 88 34 Q90 48 74 50Z" fill="#fff" ${o}/><rect x="25" y="48" width="50" height="22" rx="5" fill="#fff" ${o}/><path d="M38 54 V64 M50 54 V64 M62 54 V64" ${o} fill="none"/>`,
    helado: `<path d="M20 68 Q12 30 50 24 Q88 30 80 68 Q72 76 68 64 Q62 78 54 68 Q46 80 40 67 Q32 74 30 65 Q24 74 20 68Z" fill="#ff8ab5" ${o}/><path d="M32 46 Q38 34 50 34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="56" cy="18" r="10" fill="#e8344f" ${o}/><path d="M58 9 Q64 0 74 4" fill="none" ${o}/>`,
    paja: `<ellipse cx="50" cy="66" rx="48" ry="12" fill="#ffd66b" ${o}/><path d="M24 64 Q24 28 50 28 Q76 28 76 64 Q50 74 24 64Z" fill="#ffe08a" ${o}/><path d="M25 52 Q50 62 75 52 L76 62 Q50 72 24 62Z" fill="#ff5a5f" ${o}/>`,
    fiesta: `<path d="M26 70 L52 12 L76 70 Q50 80 26 70Z" fill="#2fb8ff" ${o}/><path d="M36 48 Q52 58 67 48 M44 30 Q52 36 60 30" stroke="#ffd23a" stroke-width="7" fill="none"/><circle cx="52" cy="12" r="9" fill="#ff5a5f" ${o}/>`,
    aureola: `<ellipse cx="50" cy="44" rx="34" ry="12" fill="none" stroke="#b56a00" stroke-width="13"/><ellipse cx="50" cy="44" rx="34" ry="12" fill="none" stroke="#ffd23a" stroke-width="7"/><path d="M28 39 Q38 33 52 33" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    corona: `<path d="M10 68 Q50 44 90 68" fill="none" stroke="#3fa852" stroke-width="7" stroke-linecap="round"/>${flor(18, 63, 8, '#ff8ab5')}${flor(82, 63, 8, '#ff8ab5')}${flor(34, 55, 9, '#6fd0ff')}${flor(66, 55, 9, '#6fd0ff')}${flor(50, 52, 11, '#fff')}`,
    marinero: `<path d="M24 56 Q20 26 50 26 Q80 26 76 56Z" fill="#fff" ${o}/><path d="M22 52 Q50 62 78 52 L80 68 Q50 80 20 68Z" fill="#2456b8" ${o}/><circle cx="50" cy="44" r="8" fill="#ffd23a" ${o}/>`,
    lazo: `<path d="M50 56 Q18 26 14 50 Q12 74 50 62 Q88 74 86 50 Q82 26 50 56Z" fill="#ff6fa0" ${o}/>${flor(50, 58, 9, '#ffd7e6')}`,
    antenas: `<path d="M30 70 Q28 46 20 32 M70 70 Q72 46 80 32" fill="none" ${o}/><path d="M20 66 Q50 52 80 66" fill="none" stroke="#2456b8" stroke-width="8" stroke-linecap="round"/><path d="M19 10 L24 22 L37 23 L27 31 L30 44 L19 37 L8 44 L11 31 L1 23 L14 22Z M81 10 L86 22 L99 23 L89 31 L92 44 L81 37 L70 44 L73 31 L63 23 L76 22Z" fill="#ffd23a" ${o}/>`,
  };
  const svg = id => (G[id] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" width="200" height="160" aria-hidden="true">${G[id]}</svg>` : '');
  return Object.freeze({ svg });
})();
