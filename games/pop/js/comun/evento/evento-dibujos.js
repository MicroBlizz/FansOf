// Fans of Pop · MUNDO DE NIEVE, dibujos de código (tarea 857): el copo kawaii (azul hielo con borde dorado), las estrellas, el gorro del jefe, el marco navideño (guirnalda, acebo, paisaje) y el dibujo de cada premio.
// El arte de Yoshi ya está (ev-copo, ev-gorro); estos son el repuesto si una imagen falta. Para otra pieza basta con subir la imagen `img-liso/ev-<clave>.png` (ev-copo, ev-gorro, ev-<tipo>-<id>) y sale ella en vez de este dibujo.
// Aquí solo se arman textos HTML y SVG; nada de partida guardada ni reloj. Los estilos, en css/evento.css.
'use strict';
const PP_EVENTO_DIBUJO = Object.freeze((() => {
  const svg = (cuerpo, vista = 64) => `<svg viewBox="0 0 ${vista} ${vista}" aria-hidden="true">${cuerpo}</svg>`;
  // la imagen de Yoshi si ya está (ppTieneImg), o lo de código
  const arte = (clave, px, codigo) => (ppTieneImg(clave) ? `<img class="pp-ev-arte" src="${ppDibujoRuta(clave)}" alt="" style="width:${px}px;height:${px}px">` : codigo);
  // los tres brazos del copo (cada uno cruza el centro), con sus ramitas
  const brazos = [0, 60, 120].map(a => `<path d="M32 7V57M25.5 14l6.5 6.5 6.5-6.5M25.5 50l6.5-6.5 6.5 6.5" transform="rotate(${a} 32 32)"/>`).join('');
  const COPO = svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#3d8fd1" stroke-width="8.5">${brazos}</g><g stroke="#fff" stroke-width="4.5">${brazos}</g></g>`
    + '<circle cx="32" cy="32" r="9.5" fill="#fff" stroke="#3d8fd1" stroke-width="2"/><circle cx="28.4" cy="31" r="1.5" fill="#1f6fb8"/><circle cx="35.6" cy="31" r="1.5" fill="#1f6fb8"/>'
    + '<path d="M29.6 34.4q2.4 2.2 4.8 0" fill="none" stroke="#1f6fb8" stroke-width="1.5" stroke-linecap="round"/><circle cx="26.3" cy="34.2" r="2.6" fill="#ff6fb5"/><circle cx="37.7" cy="34.2" r="2.6" fill="#ff6fb5"/>');
  // el copo suelto (para contadores y líneas): sin fondo
  const copoMini = px => arte('ev-copo', px, `<i class="pp-ev-mini" style="width:${px}px;height:${px}px">${COPO}</i>`);
  // el copo grande del botón y los títulos: círculo azul hielo con borde dorado y brillo
  const copo = px => arte('ev-copo', px, `<span class="pp-ev-copo" style="width:${px}px;height:${px}px">${COPO}</span>`);
  const estrella = llena => svg(`<path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.6 5.7 21.3l1.5-7.1L1.8 9.4 9 8.6z" fill="${llena ? '#ffd64a' : '#ffffff'}" fill-opacity="${llena ? 1 : 0.4}" stroke="${llena ? '#c27a00' : '#ffffff'}" stroke-width="1.6" stroke-linejoin="round"/>`, 24);
  const estrellas = n => `<span class="pp-ev-est">${[1, 2, 3].map(k => estrella(k <= n)).join('')}</span>`;
  // el gorro de Papá Noel (del jefe y del título): rojo con ribete y borla blancos
  const GORRO = svg('<path d="M9 46C9 22 26 8 44 12c8 2 10 12 9 34z" fill="#e8344f" stroke="#a3182f" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M20 22q8-8 18-6" fill="none" stroke="#ff8aa0" stroke-width="3" stroke-linecap="round"/><rect x="5" y="40" width="54" height="15" rx="7.5" fill="#fff" stroke="#ffb3d6" stroke-width="2.5"/>'
    + '<circle cx="52" cy="12" r="7.5" fill="#fff" stroke="#ffb3d6" stroke-width="2.5"/>', 64);
  const gorro = px => arte('ev-gorro', px, GORRO);
  const gorroSuelto = () => GORRO;   // solo el de código (el de Yoshi es una bola con gorro): el que se pone Lola
  // el acebo: dos hojas verdes con sus puntas y tres bayas rojas
  const acebo = () => svg('<path d="M6 30C14 8 30 8 40 20 32 26 20 38 6 30z" fill="#3ba95a" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 42C26 20 38 8 56 12 56 26 50 40 34 42z" fill="#2fa24f" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<circle cx="34" cy="30" r="6" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/><circle cx="43" cy="36" r="5.4" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/><circle cx="28" cy="38" r="5" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/>'
    + '<circle cx="32" cy="28" r="1.6" fill="#fff"/><circle cx="41" cy="34" r="1.5" fill="#fff"/>', 64);
  // la guirnalda de arriba: cuatro cuelgues con lucecitas de colores (se ajusta al ancho; las bombillas siguen redondas)
  const LUCES = ['#ff3b5c', '#ffd64a', '#3ec86a', '#4aa8e8', '#ff7ec0'];
  const guirnalda = () => {
    if (ppTieneImg('ev-guirnalda')) return `<img class="pp-ev-guirn" src="${ppDibujoRuta('ev-guirnalda')}" alt="">`;   // la flocada de Yoshi; sin ella, la de código
    let luces = '', k = 0;
    for (let s = 0; s < 4; s++) for (const t of [0.12, 0.37, 0.63, 0.88]) {
      const x = (s + t) * 100, y = 4 + 52 * t * (1 - t), c = LUCES[k++ % LUCES.length];
      luces += `<path d="M${x} ${y}v4" stroke="#1b6e34" stroke-width="1.5"/><ellipse cx="${x}" cy="${y + 8}" rx="4" ry="5.2" fill="${c}" stroke="#fff" stroke-width="1.4"/><ellipse cx="${x - 1.3}" cy="${y + 6}" rx="1.1" ry="1.6" fill="#fff"/>`;
    }
    return `<svg viewBox="0 0 400 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 4Q50 30 100 4T200 4T300 4T400 4" fill="none" stroke="#2fa24f" stroke-width="3" stroke-linecap="round"/>${luces}</svg>`;
  };
  // un abeto kawaii con carita, nieve y estrella
  const abeto = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-5" y="40" width="10" height="12" rx="3" fill="#c27a3a"/>`
    + '<path d="M0-44L24-8H-24z" fill="#3ba95a" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/><path d="M0-24L32 24H-32z" fill="#2fa24f" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<path d="M-9-33Q0-27 9-33L5-39H-5z" fill="#fff"/><path d="M-30 22Q-20 14-12 22T5 22 20 22 30 22L32 24H-32z" fill="#fff"/>'
    + '<path d="M0-52l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd64a" stroke="#c27a00" stroke-width="1.5" stroke-linejoin="round"/>'
    + '<circle cx="-7" cy="6" r="2.6" fill="#1f3a5a"/><circle cx="7" cy="6" r="2.6" fill="#1f3a5a"/><path d="M-3 11q3 3 6 0" fill="none" stroke="#1f3a5a" stroke-width="2" stroke-linecap="round"/>'
    + '<circle cx="-13" cy="11" r="3.4" fill="#ff7ec0"/><circle cx="13" cy="11" r="3.4" fill="#ff7ec0"/><circle cx="-14" cy="-6" r="3" fill="#ff3b5c"/><circle cx="12" cy="-12" r="3" fill="#ffd64a"/></g>';
  // el fondo de abajo: montañas de nieve, suelo rosa claro y dos abetos
  const paisaje = () => ppTieneImg('ev-fondo-flocado') ? '' : '<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 120L70 56l50 50 60-74 70 84 60-50 90 74v60H0z" fill="#e3f4ff"/>'
    + '<path d="M62 66l8-10 9 9-8 4zM172 44l8-12 10 14-9 4z" fill="#fff"/><path d="M0 150Q80 120 170 146T400 138v52H0z" fill="#fff"/><path d="M0 170Q100 150 220 168T400 160v30H0z" fill="#ffeaf3"/>'
    + abeto(42, 136, 0.95) + abeto(356, 142, 0.8) + '</svg>';
  // los exclusivos de Navidad, cada uno su dibujo (el catálogo real los sustituirá)
  const EXCLUSIVOS = {
    'avatar:duende': svg('<circle cx="32" cy="38" r="17" fill="#ffe2c4" stroke="#c27a00" stroke-width="2.5"/><path d="M13 32L32 4l19 28z" fill="#3ba95a" stroke="#26924a" stroke-width="2.5" stroke-linejoin="round"/>'
      + '<circle cx="32" cy="5" r="4" fill="#fff"/><circle cx="26" cy="39" r="2" fill="#1f6fb8"/><circle cx="38" cy="39" r="2" fill="#1f6fb8"/><path d="M28 45q4 3 8 0" fill="none" stroke="#c43a84" stroke-width="2" stroke-linecap="round"/>'),
    'skin:bola-navidad': svg('<rect x="27" y="4" width="10" height="8" rx="2" fill="#ffd64a" stroke="#c27a00" stroke-width="2"/><circle cx="32" cy="37" r="22" fill="#ff4a6a" stroke="#c43a4a" stroke-width="2.5"/>'
      + '<path d="M13 33q19 12 38 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="26" rx="4" ry="6" fill="#fff" opacity=".6" transform="rotate(30 24 26)"/>'),
    'marco:acebo': svg('<circle cx="32" cy="32" r="22" fill="#fff" stroke="#ffd64a" stroke-width="7"/><circle cx="32" cy="32" r="22" fill="none" stroke="#c27a00" stroke-width="1.6"/>'
      + '<path d="M44 8q10 2 8 11-9-1-8-11zM54 18q2 10-7 10 0-9 7-10z" fill="#3ba95a" stroke="#26924a" stroke-width="1.6"/><circle cx="48" cy="17" r="3.4" fill="#ff3a5a"/><circle cx="52" cy="22" r="3" fill="#ff3a5a"/>'),
    'companero:copito': svg('<ellipse cx="32" cy="40" rx="20" ry="17" fill="#fff" stroke="#3d8fd1" stroke-width="2.5"/><circle cx="25" cy="36" r="2.4" fill="#1f6fb8"/><circle cx="39" cy="36" r="2.4" fill="#1f6fb8"/>'
      + '<path d="M28 42q4 3.4 8 0" fill="none" stroke="#1f6fb8" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="42" r="2.6" fill="#ff9ccf"/><circle cx="43" cy="42" r="2.6" fill="#ff9ccf"/><path d="M16 52q16 6 32 0" fill="none" stroke="#ff4a6a" stroke-width="5" stroke-linecap="round"/>')
  };
  const REGALO = svg('<rect x="10" y="26" width="44" height="30" rx="4" fill="#ff8fc8" stroke="#c43a84" stroke-width="2.5"/><rect x="29" y="26" width="6" height="30" fill="#ffd64a"/><path d="M32 26c-12-14-18 2 0 0zM32 26c12-14 18 2 0 0z" fill="none" stroke="#c27a00" stroke-width="3"/>');
  const exclusivo = (tipo, id, px) => arte(id === 'ceonavidad' ? 'pg-ceonavidad' : `ev-${tipo}-${id}`, px, `<i class="pp-ev-excl-ico" style="width:${px}px;height:${px}px">${EXCLUSIVOS[tipo + ':' + id] || REGALO}</i>`);
  // el dibujo de un premio de tramo: su exclusivo o, si no, el cofre, la moneda, el infinito o la primera ayuda (los iconos de Pop)
  function premio(p, px) {
    if (p.exclusivo) return exclusivo(p.exclusivo.tipo, p.exclusivo.id, px + 6);
    if (p.cofre) return ppIcono('i-cofre', px + 6, '#ff9ccf');
    if (p.monedas) return ppIcono('i-moneda', px);
    if (p.infinitas) return ppIcono('i-infinito', px, '#ff4a6a');
    return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
  }
  return Object.freeze({ copo, copoMini, estrella, estrellas, gorro, gorroSuelto, acebo, guirnalda, paisaje, exclusivo, premio });
})());
