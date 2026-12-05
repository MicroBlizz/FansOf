// Fans Of · /gestion: los EXTRAS que se dibujan encima de Semaforín con sus secretos (tarea 590): gorro de Navidad, gafas de sol, paracaídas,
// pajarito, gotas de sudor, lágrimas de risa, trompetilla y las tres bolas de los malabares. Solo devuelve texto SVG en las unidades del dibujo
// (cola-mascota-dibujo.js: cuerpo de x 62 a 158 y de y 14 a 200, ojos en y 42, boca en y 65); el momento `t` en ms llega de fuera.
'use strict';
const COLA_MASCOTA_EXTRAS = (() => {
  const TINTA = '#16202c';   // distinta de la tinta del cuerpo para que el holograma no la recoloree
  const gorro = () => `<g pointer-events="none"><path d="M70 22 Q104 -40 150 -18 Q132 -6 150 22 Z" fill="#e8312c" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="64" y="12" width="92" height="16" rx="8" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/><circle cx="152" cy="-16" r="9" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/></g>`;
  const gafas = () => `<g pointer-events="none"><rect x="78" y="33" width="28" height="18" rx="7" fill="${TINTA}"/><rect x="114" y="33" width="28" height="18" rx="7" fill="${TINTA}"/>
    <path d="M106 39 h8 M78 38 l-10 -4 M142 38 l10 -4" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/><path d="M83 37 l7 0 M119 37 l7 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></g>`;
  // el paracaídas: una cúpula de gajos rojos y blancos con sus cuerdas a los hombros
  const paracaidas = () => `<g pointer-events="none"><path d="M40 -40 Q110 -120 180 -40 Z" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/>
    <path d="M40 -40 Q58 -86 82 -94 L92 -40 Z M110 -100 L128 -40 L92 -40 Z M138 -94 Q162 -86 180 -40 L128 -40 Z" fill="#e8312c"/>
    <path d="M40 -40 L66 20 M92 -40 L90 14 M128 -40 L130 14 M180 -40 L154 20" stroke="${TINTA}" stroke-width="1.6"/></g>`;
  const pajaro = t => { const ala = Math.sin(t / 90) > 0 ? -6 : 2; return `<g transform="translate(124 6)" pointer-events="none"><ellipse rx="13" ry="10" fill="#ffd23f" stroke="${TINTA}" stroke-width="2"/>
    <circle cx="8" cy="-9" r="7" fill="#ffd23f" stroke="${TINTA}" stroke-width="2"/><circle cx="10" cy="-10" r="1.8" fill="${TINTA}"/><path d="M15 -9 l7 2 l-7 2 z" fill="#ff8a1f"/>
    <path d="M-4 -2 q-8 ${ala} -14 ${ala + 2}" stroke="${TINTA}" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-4 9 v6 M2 9 v6" stroke="#ff8a1f" stroke-width="2"/></g>`; };
  const gota = (x, y, color) => `<path d="M${x} ${y.toFixed(1)} q-5 8 0 11 q5 -3 0 -11 z" fill="${color}" stroke="${TINTA}" stroke-width="1.2"/>`;
  const sudor = t => { const c = (t / 900) % 1; return `<g pointer-events="none">${gota(64, 28 + c * 30, '#5ab4ff')}${gota(154, 22 + ((c + 0.5) % 1) * 30, '#5ab4ff')}</g>`; };
  const lagrimas = t => { const c = (t / 500) % 1; return `<g pointer-events="none">${gota(78, 48 + c * 22, '#8fd3ff')}${gota(142, 48 + c * 22, '#8fd3ff')}</g>`; };
  // la trompetilla, en la boca y hacia la derecha, con dos notitas que salen
  const trompeta = t => `<g pointer-events="none"><path d="M116 64 L150 58 L162 46 L162 84 L150 72 Z" fill="#ffb000" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="${(170 + (t / 20) % 20).toFixed(1)}" y="${(44 - (t / 30) % 20).toFixed(1)}" font-size="16" font-weight="800" fill="#ffb000" stroke="${TINTA}" stroke-width=".8">♪</text></g>`;
  // tres bolas (sus luces) que suben y bajan entre las manos en cascada
  const BOLAS = ['#e8312c', '#ffb000', '#22b14c'];
  function malabares(t) {
    return '<g pointer-events="none">' + BOLAS.map((c, i) => {
      const f = ((t / 1200) + i / 3) % 1, x = 70 + 80 * (f < 0.5 ? f * 2 : 2 - f * 2), y = 110 - Math.sin(f * Math.PI * 2 % Math.PI) * 120;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${c}" stroke="${TINTA}" stroke-width="2"/>`;
    }).join('') + '</g>';
  }
  const DIBUJO = { gafas, paracaidas, pajaro, sudor, lagrimas, trompeta, malabares };
  /** Lo que va encima del cuerpo con los efectos `activos` (nombres de COLA_MASCOTA_SECRETOS) y la ropa de la fecha (`ropa`: { gorro, finde }). */
  function encima(activos, ropa, t) {
    const lleva = new Set(activos.filter(n => Object.hasOwn(DIBUJO, n)));
    if (ropa.finde) lleva.add('gafas');
    if (activos.includes('vuela')) lleva.add('paracaidas');
    return (ropa.gorro && !lleva.has('pajaro') ? gorro() : '') + [...lleva].map(n => DIBUJO[n] ? DIBUJO[n](t) : '').join('');
  }
  return { encima, BOLAS };
})();
