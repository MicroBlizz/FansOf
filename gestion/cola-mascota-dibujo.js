// Fans Of · /gestion: el DIBUJO de Semaforín, el semáforo con ojos (tarea 557). Un holograma del color de Yoshi (Pepins, 04-12) que sale
// de un proyector: cuerpo, cara con sus expresiones, tres luces grandes, brazos y manitas de guante blanco. Solo devuelve texto SVG y CSS
// (sin DOM ni reloj: el momento `t` en ms llega de fuera); lo pone en la página y lo anima cola-mascota.js. Las zonas que se tocan: cola-mascota-reacciones.js.
'use strict';
const COLA_MASCOTA_DIBUJO = (() => {
  const T = '#1f2937';   // la tinta: en el holograma la cambia el CSS por la luz del color (reglas [stroke="#1f2937"])
  const LUZ = { rojo: '#e8312c', ambar: '#ffb000', verde: '#22b14c' };
  const LY = { rojo: 99, ambar: 135, verde: 171 };
  // Color del holograma según la luz de Yoshi: verde libre, naranja ocupado, rojo apagado o en pausa
  const HOLO = { verde: 'verde', ambar: 'naranja', rojo: 'rojo' };
  const VIEWBOX = '0 -64 220 326';   // el haz sube hasta y -64 para que la voltereta no se corte (Pepins, 05-12)

  const CSS = `.mc[data-holo=verde]{--h:#3dff8a;--hl:#8affb8;--hc:#0e7d45;--hd:#0c3320}
    .mc[data-holo=naranja]{--h:#ff9a2e;--hl:#ffc27a;--hc:#8a4a0e;--hd:#3a2008}
    .mc[data-holo=rojo]{--h:#ff4a3d;--hl:#ff9a8f;--hc:#8a1e16;--hd:#3a0f0b}
    .mc-cuerpo{pointer-events:none;width:120px;height:178px;flex:none;overflow:visible;filter:drop-shadow(0 0 4px var(--h))}   /* en el móvil, más grande (Pepins, 05-12) */
    @media (min-width:701px){.mc-cuerpo{width:138px;height:205px}}   /* en el PC, como antes */
    .mc-toca *{pointer-events:visiblePainted;cursor:pointer;touch-action:none}   /* sin scroll ni zoom al lanzarlo o pellizcarlo (tarea 590) */
    .mc-sitio{animation:mc-titila 6s infinite}
    .mc-sitio.aparece{animation:mc-aparece .7s ease-out}
    @keyframes mc-titila{0%,46%,50%,100%{opacity:1}47%{opacity:.5}48%{opacity:.9}49%{opacity:.6}}
    @keyframes mc-aparece{0%{transform:scaleY(.02);opacity:0}30%{transform:scaleY(.02);opacity:1}60%{transform:scaleY(1.05);opacity:.4}75%{opacity:1}85%{opacity:.55}100%{transform:none;opacity:1}}
    .mc-cuerpo [stroke="${T}"]{stroke:var(--hl)}.mc-cuerpo [fill="${T}"]{fill:var(--hl)}
    .mc-cuerpo [fill="#2b2b2b"]{fill:var(--hc);fill-opacity:.8}.mc-cuerpo [fill="#fffbe6"]{fill:var(--hd)}
    .mc-cuerpo [fill="#fefefe"]{fill:var(--hd)}.mc-cuerpo [fill="#3f3a34"]{fill:var(--hd)}
    @media (prefers-reduced-motion:reduce){.mc-sitio,.mc-sitio.aparece{animation:none}}`;

  /** El esqueleto: proyector, sombra, cuerpo y los huecos que se repintan (brazos, cara, luces, manos). `cuerpo` es lo que se mueve entero. */
  const base = () => `<svg class="mc-cuerpo" viewBox="${VIEWBOX}" role="img" aria-label="Semaforín, el semáforo de Yoshi">
    <defs><linearGradient id="mc-haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--h)" stop-opacity="0"/><stop offset=".45" style="stop-color:var(--h)" stop-opacity=".07"/><stop offset="1" style="stop-color:var(--h)" stop-opacity=".1"/></linearGradient><pattern id="mc-rayas" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#fff" opacity=".14"/></pattern></defs>
    <path d="M74 252 L26 -64 L194 -64 L146 252 Z" fill="url(#mc-haz)"/>
    <ellipse cx="110" cy="252" rx="44" ry="8" style="fill:var(--h)" opacity=".55"/><ellipse cx="110" cy="252" rx="30" ry="4" style="fill:var(--hl)" opacity=".85"/>
    <g class="mc-c"><g class="mc-toca">
      <rect data-z="palo" x="104" y="196" width="12" height="46" rx="3" fill="${T}"/><rect data-z="palo" x="84" y="238" width="52" height="9" rx="4" fill="${T}"/>
      <g class="mc-brazos"></g>
      <rect x="62" y="14" width="96" height="186" rx="30" fill="#2b2b2b" stroke="${T}" stroke-width="3"/>
      <rect x="62" y="14" width="96" height="186" rx="30" fill="url(#mc-rayas)" pointer-events="none"/>
      <rect x="70" y="22" width="80" height="54" rx="20" fill="#fffbe6"/>
      <g class="mc-cara"></g><g class="mc-luces"></g><g class="mc-manos"></g><g class="mc-extras"></g>
    </g></g></svg>`;

  /** Las tres luces, grandes, con la de `color` encendida y latiendo; con `disco` (el modo secreto), las tres encendidas y cambiando de color.
   *  `modo` (secretos, tarea 590): 'intermitente' (solo la ámbar, parpadeando), 'alreves' (la roja abajo, los Inocentes) o 'apagadas' (malabares). */
  function luces(color, t, disco, modo) {
    const ks = Object.keys(LY), ys = modo === 'alreves' ? [LY.verde, LY.ambar, LY.rojo] : ks.map(k => LY[k]);
    return ks.map((k, i) => {
      const on = modo === 'apagadas' ? false : modo === 'intermitente' ? k === 'ambar' && Math.floor(t / 500) % 2 === 0 : disco || color === k;
      const y = ys[i], c = disco ? LUZ[ks[(i + Math.floor(t / 180)) % 3]] : LUZ[k];
      const halo = on ? `<circle cx="110" cy="${y}" r="${(20 + Math.sin(t / 300) * 1.5).toFixed(1)}" fill="${c}" opacity=".3" pointer-events="none"/>` : '';
      return `${halo}<circle data-z="${k}" cx="110" cy="${y}" r="17" fill="${on ? c : '#3f3a34'}" stroke="${T}" stroke-width="2"/><circle cx="104" cy="${y - 6}" r="4.5" fill="#fff" opacity="${on ? 0.7 : 0.15}" pointer-events="none"/>`;
    }).join('');
  }

  // ----- la cara -----
  const trazo = (d, w = 3) => `<path d="${d}" stroke="${T}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // los ojos en espiral del mareo (agitar el móvil)
  const espiral = (cx, t) => `<circle cx="${cx}" cy="42" r="10" fill="#fefefe" stroke="${T}" stroke-width="2.5"/><g transform="rotate(${(t / 4 % 360).toFixed(0)} ${cx} 42)">${trazo(`M${cx} 42 m0 -1 a1.5 1.5 0 1 1 -1 2 a4 4 0 1 1 4 -4 a6.5 6.5 0 1 1 -7 7`, 2)}</g>`;
  const OJO_CERRADO = { feliz: 'M-8 2 q8 -10 16 0', risa: 'M-8 2 q8 -10 16 0', dormido: 'M-8 0 q8 6 16 0' };
  /** Un ojo en (cx, 42): cerrado, apretado de dolor o abierto con la pupila hacia `m` ({ x, y } de -1 a 1) y el párpado `p` (0 abierto, 1 cerrado). */
  function ojo(cx, cara, m, p, t) {
    if (cara === 'mareado') return espiral(cx, t);
    if (OJO_CERRADO[cara]) return `<g transform="translate(${cx} 42)">${trazo(OJO_CERRADO[cara], 3.5)}</g>`;
    if (cara === 'dolor') return `<g transform="translate(${cx} 42) scale(${cx < 110 ? 1 : -1} 1)">${trazo('M-7 -6 l12 6 l-12 6', 3.5)}</g>`;
    const r = cara === 'sorpresa' ? 11 : 9, pr = cara === 'enfadado' ? 3.2 : cara === 'sorpresa' ? 3.5 : 4.5, a = r - pr - 1.5;
    const px = (cx + m.x * a).toFixed(1), py = (42 + m.y * a).toFixed(1);
    const medio = cara === 'aburrido' ? `<rect x="${cx - r - 1}" y="${41 - r}" width="${2 * r + 2}" height="${r + 1}" fill="#fffbe6"/>${trazo(`M${cx - r} 42 h${2 * r}`, 2.5)}` : '';
    const parpado = p > 0 ? `<rect x="${cx - r - 1}" y="${41 - r}" width="${2 * r + 2}" height="${((2 * r + 2) * p).toFixed(1)}" fill="#fffbe6"/>` : '';
    return `<circle cx="${cx}" cy="42" r="${r}" fill="#fefefe" stroke="${T}" stroke-width="2.5"/><circle cx="${px}" cy="${py}" r="${pr}" fill="${T}"/>${medio}${parpado}`;
  }
  const CEJAS = {
    normal: ['M83 27 q10 -4 18 0', 'M119 27 q10 -4 18 0'], feliz: ['M83 26 q10 -6 18 0', 'M119 26 q10 -6 18 0'], risa: ['M83 26 q10 -6 18 0', 'M119 26 q10 -6 18 0'],
    sorpresa: ['M82 22 q10 -7 18 0', 'M120 22 q10 -7 18 0'], enfadado: ['M83 26 l18 7', 'M137 26 l-18 7'], concentrado: ['M83 27 l18 4', 'M137 27 l-18 4'],
    dolor: ['M83 31 l18 -5', 'M137 31 l-18 -5'], mareado: ['M83 24 q10 6 18 0', 'M119 28 q10 -6 18 0'], aburrido: ['M83 30 h18', 'M119 30 h18'], dormido: ['M83 31 h18', 'M119 31 h18'],
  };
  function boca(cara, t) {
    switch (cara) {
      case 'feliz': return `<path d="M98 61 q12 12 24 0 z" fill="${T}"/>`;
      case 'risa': return `<path d="M96 60 q14 ${(14 + Math.sin(t / 60) * 3).toFixed(1)} 28 0 z" fill="${T}"/>`;
      case 'sorpresa': return `<ellipse cx="110" cy="65" rx="5" ry="6.5" fill="${T}"/>`;
      case 'enfadado': return trazo('M100 68 q10 -7 20 0');
      case 'dolor': return trazo('M99 65 q3 -3 6 0 t6 0 t6 0');
      case 'mareado': return trazo('M97 66 q4 -5 8 0 t8 0 t8 0');
      case 'aburrido': case 'concentrado': return trazo('M102 65 h16');
      case 'dormido': return `<ellipse cx="110" cy="65" rx="3.5" ry="${(3 + Math.sin(t / 700) * 1.5).toFixed(1)}" fill="${T}"/>`;
      default: return trazo('M101 64 q9 6 18 0');
    }
  }
  function extras(cara, t) {
    if (cara === 'dormido') { const f = t / 60 % 12; return `<text x="150" y="${(10 - f).toFixed(1)}" font-size="13" font-weight="800" fill="${T}" opacity="${(1 - f / 12).toFixed(2)}">z</text>`; }
    if (cara === 'enfadado') return `<path d="M144 14 l6 -6 M148 18 l8 -2 M142 10 l2 -8" stroke="#e8312c" stroke-width="3" stroke-linecap="round"/>`;
    if (cara === 'feliz' || cara === 'risa') return '<ellipse cx="80" cy="57" rx="6" ry="3.5" fill="#ff7a6b" opacity=".7"/><ellipse cx="140" cy="57" rx="6" ry="3.5" fill="#ff7a6b" opacity=".7"/>';
    return '';
  }
  // la cinta americana que le tapa la boca (Pepins, 05-12): dos tiras en aspa con el borde rasgado
  const tira = rot => `<g transform="translate(110 65) rotate(${rot})"><path d="M-22 -7 h44 l-2 3.5 l2 3.5 l-2 3.5 l2 3.5 h-44 l2 -3.5 l-2 -3.5 l2 -3.5 z" fill="#cfd6df" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>${trazo('M-16 -2 h10 M2 2 h12', 1.2)}</g>`;
  const cinta = () => tira(-12) + tira(14);
  /** La cara entera con la expresión `cara` (las de COLA_MASCOTA_REACCIONES), la mirada `m` y el parpadeo `p`; con `tapada`, la cinta en la boca. Lo desconocido se ve como «normal». */
  function cara(c, m, p, t, tapada) {
    const ceja = CEJAS[c] || CEJAS.normal;
    return `<g data-z="ojos">${ojo(92, c, m, p, t)}${ojo(128, c, m, p, t)}</g>${trazo(ceja[0])}${trazo(ceja[1])}${tapada ? cinta() : boca(c, t)}${extras(c, t)}`;
  }

  // ----- brazos y manitas de guante blanco (opción A de Pepins) -----
  const guante = (x, y, lado) => `<g data-z="manos" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="10" fill="#fff" stroke="${T}" stroke-width="2.5"/><circle cx="${lado * 9}" cy="-6" r="4.5" fill="#fff" stroke="${T}" stroke-width="2.2"/>${trazo('M-4 -4 v6 M1 -5 v7', 1.6)}</g>`;
  const brazo = (sx, h, lado) => `<path data-z="manos" d="M${sx} 96 Q${((sx + h.x) / 2 + lado * 10).toFixed(1)} ${((96 + h.y) / 2 + 10).toFixed(1)} ${h.x.toFixed(1)} ${h.y.toFixed(1)}" stroke="${T}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  /** Los brazos (detrás del cuerpo) y las manos (delante) para las posiciones `mano` ({ i, d } con { x, y }). */
  const brazos = mano => brazo(64, mano.i, -1) + brazo(156, mano.d, 1);
  // la pistola de confeti (tarea terminada): un tubo de rayas que asoma de la mano derecha hacia arriba
  const pistola = h => `<g transform="translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(-30)" pointer-events="none"><path d="M-5 -4 L-9 -34 L9 -34 L5 -4 Z" fill="#ffb000" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-7 -16 h14 M-8 -26 h16" stroke="#e8312c" stroke-width="3"/><ellipse cy="-34" rx="9" ry="3" fill="#22b14c" stroke="${T}" stroke-width="2"/></g>`;
  /** Las manos (delante) en `mano`; con la pose «pistola», la de confeti en la derecha. */
  const manos = (mano, pose) => (pose === 'pistola' ? pistola(mano.d) : '') + guante(mano.i.x, mano.i.y, 1) + guante(mano.d.x, mano.d.y, -1);

  const REPOSO = (b) => ({ i: { x: 50 - b / 2, y: 132 + b }, d: { x: 170 + b / 2, y: 132 - b } });
  const POSES = {
    saluda: (t, b) => ({ i: { x: 50, y: 130 + b }, d: { x: 186 + Math.sin(t / 90) * 10, y: 30 } }),
    ojo: () => ({ i: { x: 50, y: 130 }, d: { x: 132, y: 44 } }),
    cruzado: () => ({ i: { x: 128, y: 140 }, d: { x: 92, y: 136 } }),
    susto: () => ({ i: { x: 40, y: 50 }, d: { x: 180, y: 50 } }),
    cosquillas: t => ({ i: { x: 86 + Math.sin(t / 50) * 4, y: 140 }, d: { x: 134 - Math.sin(t / 50) * 4, y: 140 } }),
    choca: () => ({ i: { x: 50, y: 130 }, d: { x: 196, y: 64 } }),
    jarras: () => ({ i: { x: 56, y: 166 }, d: { x: 164, y: 166 } }),
    estira: () => ({ i: { x: 60, y: 6 }, d: { x: 160, y: 6 } }),
    baila: t => ({ i: { x: 38, y: 50 + Math.sin(t / 150) * 22 }, d: { x: 182, y: 50 - Math.sin(t / 150) * 22 } }),
    pistola: (t, b) => ({ i: { x: 50, y: 130 + b }, d: { x: 184, y: 64 } }),
    // secretos (tarea 590): malabares, trompetilla y abanicarse
    malabares: t => ({ i: { x: 64, y: 118 + Math.max(0, Math.sin(t / 190)) * 10 }, d: { x: 156, y: 118 + Math.max(0, -Math.sin(t / 190)) * 10 } }),
    trompeta: (t, b) => ({ i: { x: 50, y: 130 + b }, d: { x: 150, y: 76 } }),
    abanico: t => ({ i: { x: 50, y: 132 }, d: { x: 174 + Math.sin(t / 70) * 8, y: 44 + Math.cos(t / 70) * 6 } }),
  };
  /** Adónde van las manos en la pose `pose` en el momento `t`; `vivo` de 0 a 1 es cuánto se balancean en reposo. */
  function destinoManos(pose, t, vivo) {
    const b = Math.sin(t / 500) * 4 * vivo;
    return Object.hasOwn(POSES, pose) ? POSES[pose](t, b) : REPOSO(b);
  }
  /** Cómo se mueve el cuerpo entero: respira, se balancea, salta (`salto`: ms desde el salto), tiembla, baila y da la voltereta
   *  (`gira`: de 0 a 1 mientras gira, o -1). Secretos: `vuela` (de 0 a 1: sube de golpe y baja despacio en paracaídas, o -1),
   *  `alreves` (boca abajo) y `pequeno` (encogido). Devuelve el transform SVG. */
  function cuerpo(t, e) {
    const v = e.vivo;
    let y = Math.sin(t / 420) * 3 * v, rot = Math.sin(t / 900) * 3 * v;
    if (e.dormido) { y = Math.sin(t / 900) * 1.5 * v; rot = 4 * v; }
    if (e.salto >= 0 && e.salto < 500) y -= Math.sin(e.salto / 500 * Math.PI) * 28 * v;
    if (e.tiembla) rot += Math.sin(t / 30) * 4 * v;
    if (e.susto) y -= 6 * v;
    if (e.baila) { y -= Math.abs(Math.sin(t / 150)) * 10 * v; rot += Math.sin(t / 300) * 8 * v; }
    const vuelta = e.gira >= 0 && e.gira < 1 ? 360 * e.gira * v : 0;
    if (vuelta) y -= Math.sin(e.gira * Math.PI) * 40 * v;
    if (e.vuela >= 0 && e.vuela < 1) y -= (e.vuela < 0.15 ? e.vuela / 0.15 : 1 - (e.vuela - 0.15) / 0.85) * 420;
    const s = (1 + Math.sin(t / 420) * 0.012 * v) * (e.pequeno ? 0.6 : 1), sy = (e.pequeno ? 1.2 : 2) - s;
    return `translate(0 ${y.toFixed(1)}) rotate(${(vuelta + (e.alreves ? 180 : 0)).toFixed(1)} 110 120) rotate(${rot.toFixed(1)} 110 240) translate(110 240) scale(${s.toFixed(3)} ${sy.toFixed(3)}) translate(-110 -240)`;
  }

  return { CSS, HOLO, base, luces, cara, brazos, manos, destinoManos, cuerpo };
})();
