// Fans of Squish · adaptador · inicio · MADRIGUERA: junta lo que se mueve en la pantalla de inicio: los animales (vivos.js), el título
// (titulo.js) y la casa: humo de la olla, farolillos, nubes y los ojos de las habitaciones a oscuras, que miran al dedo y parpadean.
'use strict';
// un farolillo de papel encendido, colgado de su cuerda
SQ.FAROL = `<svg viewBox="0 0 60 116" aria-hidden="true"><defs><radialGradient id="sq-luz" cx=".42" cy=".4" r=".65"><stop offset="0" stop-color="#fffbd6"/><stop offset=".45" stop-color="#ffdf55"/><stop offset="1" stop-color="#ff9a26"/></radialGradient></defs>
<path d="M30 0v54" stroke="#5a2a18" stroke-width="4"/><g stroke="#35121a" stroke-width="3" stroke-linejoin="round"><ellipse cx="30" cy="79" rx="26" ry="22" fill="url(#sq-luz)"/><rect x="19" y="52" width="22" height="8" rx="3" fill="#ff5a4d"/><rect x="19" y="97" width="22" height="8" rx="3" fill="#ff5a4d"/></g>
<path d="M30 60v37M17 63q-8 16 0 32M43 63q8 16 0 32" fill="none" stroke="#e8801c" stroke-width="2.200" stroke-linecap="round"/><path d="M30 106v9" stroke="#ff5a4d" stroke-width="4" stroke-linecap="round"/></svg>`;
SQ.creaMadriguera = ({ escena, voz, suena, letras }) => {
  const { $, INICIO } = SQ, casa = $('casa'), { azar } = SQ.puertos;
  const u = n => `calc(var(--u) * ${n})`;
  const cosa = (clase, { x, y, w }, dentro = '') => {
    const q = document.createElement('div');
    q.className = clase; q.innerHTML = dentro; q.style.left = u(x); q.style.top = u(y);
    if (w) q.style.width = u(w);
    casa.insertBefore(q, $('vivos'));
    return q;
  };
  const foto = n => `<img src="${NUCLEO.ruta(`./img/inicio/${n}.webp`)}" alt="">`;
  INICIO.nubes.forEach(q => cosa('sq-nube', q, foto('nube-' + q.n)));
  cosa('sq-humo', INICIO.humo, '<i></i><i></i><i></i><i></i>');
  INICIO.faroles.forEach(q => cosa('sq-farol', q, SQ.FAROL));
  const ojos = INICIO.ojos.map(q => { const d = cosa('sq-ojos', q, '<i><b></b></i><i><b></b></i>'); d.style.setProperty('--c', q.color); return { d, x: q.x, y: q.y, parp: 1 + azar() * 4, mira: 0 }; });
  const vivos = SQ.creaVivos(escena, $('vivos')), titulo = SQ.creaTitulo($('logo'), voz, letras);
  let casilla = 60, dedo = null, tocado = false;

  const enCasa = e => { const r = casa.getBoundingClientRect(); return [(e.clientX - r.left) / casilla, (e.clientY - r.top) / casilla]; };
  function miran(o, dt) {
    if ((o.parp -= dt) < 0) { o.parp = 1.5 + azar() * 4.5; o.d.classList.add('sq-cierra-ojos'); setTimeout(() => o.d.classList.remove('sq-cierra-ojos'), 140 + azar() * 160); }
    if ((o.mira -= dt) > 0) return;
    o.mira = dedo ? 0.08 : 0.8 + azar() * 1.8;
    const [dx, dy] = dedo ? [dedo[0] - o.x, dedo[1] - o.y] : [azar() - 0.5, azar() - 0.5], l = Math.hypot(dx, dy) || 1;
    o.d.style.setProperty('--mx', (dx / l).toFixed(2)); o.d.style.setProperty('--my', (dy / l).toFixed(2));
  }
  // al tocar una habitación a oscuras, los ojos se esconden un momento
  const seEsconden = ([x, y]) => {
    const o = ojos.find(q => Math.hypot(q.x - x, q.y - y) < 0.6);
    if (!o) return;
    o.d.classList.add('sq-escondidos'); voz.pop();
    setTimeout(() => o.d.classList.remove('sq-escondidos'), 1100);
  };
  casa.addEventListener('pointerdown', e => {
    dedo = enCasa(e); tocado = false; suena();
    const letra = e.target.dataset.letra;
    if (letra !== undefined) { const r = e.target.getBoundingClientRect(); titulo.toca(+letra, e.clientX < r.left + r.width / 2 ? 1 : -1); return; }
    tocado = SQ.tocaCasa(...vivos.donde(e), e.pointerId);
    if (!tocado) seEsconden(dedo);
  });
  casa.addEventListener('pointermove', e => { if (!dedo) return; dedo = enCasa(e); const s = SQ.E.suj; if (s && s.id === e.pointerId) SQ.rozaCasa(...vivos.donde(e)); });
  // al deslizar la casa, el navegador se queda el dedo y avisa con pointercancel
  for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, () => { dedo = null; if (SQ.E.escena === 'inicio') SQ.dejaCasa(); });
  casa.addEventListener('click', e => { if (tocado) { e.stopPropagation(); tocado = false; } }, true);   // si era un animal, no se abre la cocina

  return {
    mide(c, nitidez) { casilla = c; vivos.mide(c, nitidez); titulo.mide(); },
    entra: titulo.entra,
    pinta(E, dt) { titulo.mueve(E.tau, dt); for (const o of ojos) miran(o, dt); vivos.pinta(E); },
  };
};
