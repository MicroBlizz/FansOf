// Fans Of · web · la ESCENA del asistente CrazyBunny (tarea 659): pone en la página el dron aparcado (en el menú, junto a ENTRAR), la capa
// con el dron que vuela, el haz, el holograma, el panel que habla, el aro y el rayito de las guías, y los efectos de los secretos.
// Solo pantalla: no decide nada (lo decide asistente.js con ASISTENTE_REGLAS). Cada toque se avisa con las funciones que le pasa monta().
'use strict';
const ASISTENTE_ESCENA = (() => {
  const D = ASISTENTE_DIBUJO, ANCHO = 200, ALTO = 300, MANTENER_MS = 1800;
  const t = (s, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(s, d) : s.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let el = {}, avisos = {}, escribiendo = null, acaba = null, bocaQuieta = 'risa', bocadilloFuera = null;

  // un toque corto o largo (mantener el dedo) sobre un elemento: corto(ev) o largo(ev)
  function toques(nodo, corto, largo) {
    let reloj = null, hecho = false;
    nodo.addEventListener('pointerdown', ev => { hecho = false; clearTimeout(reloj); reloj = setTimeout(() => { hecho = true; largo(ev); }, MANTENER_MS); });
    const suelta = ev => { clearTimeout(reloj); if (!hecho && ev.type === 'pointerup') corto(ev); hecho = true; };
    for (const tipo of ['pointerup', 'pointercancel', 'pointerleave']) nodo.addEventListener(tipo, suelta);
  }

  /** Monta todo. base: la carpeta asistente/ · on: { hangar, conejo(parte, largo), dron(largo), cerrar, voz } */
  function monta(base, on) {
    avisos = on;
    const cuenta = document.getElementById('m-cuenta'), menu = cuenta && cuenta.parentNode;
    if (!menu) return false;
    el.hangar = document.createElement('button');
    Object.assign(el.hangar, { type: 'button', className: 'cb-hangar', innerHTML: D.dron() });
    el.hangar.setAttribute('aria-label', t('Ayuda de nuestro asistente'));
    menu.insertBefore(el.hangar, cuenta);
    el.hangar.addEventListener('click', () => avisos.hangar());
    el.capa = document.createElement('div'); el.capa.className = 'cb-capa';
    el.capa.innerHTML = '<div class="cb-oscuro"></div><div class="cb-aro"></div><div class="cb-laser"></div>'
      + `<div class="cb-vuelo"><div class="cb-haz"><div class="cb-rayo"></div><div class="cb-base"></div><div class="cb-holo">${D.conejo(base)}</div></div>`
      + `<div class="cb-vuelo-dron" role="button" tabindex="-1" aria-hidden="true">${D.dron()}</div></div><p class="cb-bocadillo" aria-live="polite"></p>`
      + `<div class="cb-panel" role="dialog" aria-label="CrazyBunny"><div class="cb-quien">CRAZYBUNNY <small></small></div><p class="cb-dice" aria-live="polite"></p><div class="cb-botones"></div>`
      + `<button type="button" class="cb-redondo cb-voz"></button><button type="button" class="cb-redondo cb-cerrar" aria-label="${t('Cerrar')}">${ICONO_X}</button></div>`;
    document.body.appendChild(el.capa);
    const q = s => el.capa.querySelector(s);
    Object.assign(el, { vuelo: q('.cb-vuelo'), conejo: q('.cb-conejo'), dron: q('.cb-vuelo-dron'), panel: q('.cb-panel'), dice: q('.cb-dice'),
      botones: q('.cb-botones'), contador: q('.cb-quien small'), bocadillo: q('.cb-bocadillo'), aro: q('.cb-aro'), laser: q('.cb-laser'), voz: q('.cb-voz') });
    q('.cb-oscuro').addEventListener('click', () => avisos.cerrar());
    q('.cb-cerrar').addEventListener('click', () => avisos.cerrar());
    el.voz.addEventListener('click', () => avisos.voz());
    toques(el.conejo, ev => avisos.conejo(parteDe(ev), false), ev => avisos.conejo(parteDe(ev), true));
    toques(el.dron, () => avisos.dron(false), () => avisos.dron(true));
    return true;
  }
  const ICONO_X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5 L15 15 M15 5 L5 15" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const ICONO_VOZ = on => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8 H6 L10 4.5 V15.5 L6 12 H3 Z" fill="#20102c"/>`
    + (on ? '<path d="M13 7 Q15 10 13 13 M15 5 Q18.5 10 15 15" fill="none" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/>'
      : '<path d="M13 7.5 L18 12.5 M18 7.5 L13 12.5" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/>') + '</svg>';
  function parteDe(ev) {
    const r = el.conejo.getBoundingClientRect();
    return D.parte((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
  }

  // ---------- el vuelo ----------
  const pon = (x, y, s) => { const v = el.vuelo.style; v.setProperty('--x', x + 'px'); v.setProperty('--y', y + 'px'); v.setProperty('--s', s); };
  /** Dónde está el dron aparcado, como posición del grupo que vuela. */
  function enHangar() { const r = el.hangar.getBoundingClientRect(), s = r.width / 100; return [r.left - 50 * s, r.top, s]; }
  /** El sitio de proyectar: en medio del hueco que deja el panel. */
  function enMedio() {
    const arriba = el.panel.getBoundingClientRect().top || innerHeight - 220, s = Math.min(1, (arriba - 16) / ALTO);
    return [innerWidth / 2 - ANCHO * s / 2, Math.max(8, (arriba - ALTO * s) / 2), s];
  }
  /** El sitio junto a lo que enseña una guía (r: su rectángulo): debajo si cabe y, si no, encima. */
  function junto(r) {
    const s = 0.62, alto = ALTO * s, ancho = ANCHO * s, limite = el.panel.getBoundingClientRect().top || innerHeight;
    let y = r.bottom + 10;
    if (y + alto > limite) y = Math.max(4, r.top - alto - 30);   // encima: un poco más lejos, que el holograma asoma por debajo del grupo
    const x = Math.min(innerWidth - ancho - 6, Math.max(6, r.left + r.width / 2 - ancho / 2));
    return [x, y, s];
  }
  /** El sitio de la esquina: abajo a la derecha, pequeño, encima de la barra de abajo del móvil (como Semaforín en /gestion). */
  function enEsquina() {
    const s = 0.42, barra = document.querySelector('.pn-barra'), abajo = barra && barra.offsetHeight ? 84 : 16;
    return [innerWidth - ANCHO * s - 6, innerHeight - abajo - ALTO * s, s];
  }
  const esquina = on => el.capa.classList.toggle('cb-esquina', on);
  const enLaEsquina = () => el.capa.classList.contains('cb-esquina');
  /** El bocadillo de la esquina: escribe la frase moviendo la boca y se va solo a los `ms`. */
  function bocadillo(texto, ms = 7000) {
    clearTimeout(bocadilloFuera);
    const r = el.conejo.getBoundingClientRect();
    Object.assign(el.bocadillo.style, { right: Math.max(8, innerWidth - r.left - 14) + 'px', bottom: Math.max(8, innerHeight - r.top - r.height * 0.55) + 'px' });
    el.bocadillo.classList.add('cb-on');
    const fin = di(texto, el.bocadillo);
    bocadilloFuera = setTimeout(() => el.bocadillo.classList.remove('cb-on'), ms);
    return fin;
  }
  const callaBocadillo = () => { clearTimeout(bocadilloFuera); el.bocadillo.classList.remove('cb-on'); };
  async function despega() {
    el.vuelo.style.transition = 'none'; pon(...enHangar()); void el.vuelo.offsetWidth; el.vuelo.style.transition = '';
    el.hangar.classList.add('cb-fuera'); el.capa.classList.add('cb-volando', 'cb-abierto');
  }
  async function vuela(sitio, ms = 1000) { pon(...sitio); await espera(ms); }
  async function proyecta(on) { el.vuelo.classList.toggle('cb-proyecta', on); await espera(on ? 1250 : 450); }
  async function aterriza() {
    el.capa.classList.remove('cb-abierto', 'cb-guiando'); await vuela(enHangar(), 1000);
    el.capa.classList.remove('cb-volando'); el.hangar.classList.remove('cb-fuera');
  }

  // ---------- el panel ----------
  const panel = on => el.capa.classList.toggle('cb-con-panel', on);
  /** Dice el texto letra a letra moviendo la boca. Devuelve una promesa que acaba al terminar de escribir. */
  //  Si otra frase la corta, la cortada acaba igual (con lo que se había escrito): quien la esperaba sigue y nada se queda colgado.
  function di(texto, donde = el.dice) {
    clearInterval(escribiendo); if (acaba) acaba();
    donde.textContent = '';
    return new Promise(fin => {
      let i = 0;
      acaba = () => { acaba = null; clearInterval(escribiendo); el.conejo.dataset.boca = bocaQuieta; fin(); };
      escribiendo = setInterval(() => {
        donde.textContent = texto.slice(0, ++i);
        if (i % 3 === 0) el.conejo.dataset.boca = el.conejo.dataset.boca === 'masca' ? 'risa' : 'masca';
        if (i >= texto.length) acaba();
      }, 26);
    });
  }
  /** Los botones de abajo: [{ texto, clase, fn } o { texto, clase, href }] */
  function botones(lista) {
    el.botones.textContent = '';
    for (const b of lista) {
      const n = document.createElement(b.href ? 'a' : 'button');
      n.className = 'cb-boton' + (b.clase ? ' ' + b.clase : ''); n.textContent = b.texto;
      if (b.href) n.href = b.href; else { n.type = 'button'; n.addEventListener('click', b.fn); }
      el.botones.appendChild(n);
    }
    // con más o menos botones el panel cambia de alto: CrazyBunny se recoloca encima (salvo en una guía, que ya va a su sitio)
    if (abierto() && !el.capa.classList.contains('cb-guiando')) pon(...enMedio());
  }
  const contador = texto => { el.contador.textContent = texto; };
  function voz(on) { el.voz.innerHTML = ICONO_VOZ(on); el.voz.setAttribute('aria-label', t(on ? 'Quitar la voz' : 'Poner la voz')); }

  // ---------- la cara y los efectos ----------
  function cara(ojos, boca) { if (ojos) el.conejo.dataset.ojos = ojos; if (boca) { bocaQuieta = boca; el.conejo.dataset.boca = boca; } }
  /** Pone una clase en la capa durante `ms` (sin ms, para siempre; con ms = 0, la quita). */
  function clase(nombre, ms) {
    el.capa.classList.toggle(nombre, ms !== 0);
    if (ms) setTimeout(() => el.capa.classList.remove(nombre), ms);
  }
  function suelta(html, clase, estilo, ms) {
    const n = document.createElement('div'); n.className = clase; n.innerHTML = html; Object.assign(n.style, estilo);
    el.capa.appendChild(n); setTimeout(() => n.remove(), ms); return n;
  }
  function lluvia(dibujo, cuantas = 26) {
    for (let i = 0; i < cuantas; i++) suelta(dibujo(), 'cb-cae', { left: Math.random() * (innerWidth - 24) + 'px', animationDelay: Math.random() * 1.3 + 's' }, 3400);
  }
  const grito = texto => suelta('', 'cb-grito', {}, 1900).textContent = texto;
  const flash = () => suelta('', 'cb-flash', {}, 600);
  const escaner = () => suelta('', 'cb-escaner', {}, 3400);
  function chispas(cuantas = 14) {
    if (!abierto()) return;   // con el holograma guardado no hay de dónde salir
    const r = el.conejo.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    for (let i = 0; i < cuantas; i++) {
      const a = i / cuantas * Math.PI * 2, d = 50 + Math.random() * 40;
      suelta('', 'cb-chispa', { left: cx + 'px', top: cy + 'px', '--dx': Math.cos(a) * d + 'px', '--dy': Math.sin(a) * d + 'px' }, 900);
    }
  }
  function gigante() { const n = document.createElement('div'); n.className = 'cb-gigante'; n.innerHTML = D.zanahoria(); el.conejo.appendChild(n); setTimeout(() => n.remove(), 2700); }
  /** Un bocadillo pequeño junto al dron aparcado. */
  function nota(texto) {
    const r = el.hangar.getBoundingClientRect();
    suelta('', 'cb-nota', { top: r.bottom + 8 + 'px', left: Math.max(8, Math.min(innerWidth - 240, r.left - 90)) + 'px' }, 4600).textContent = texto;
  }
  /** El aro y el rayito sobre lo que enseña una guía (r: su rectángulo, o null para quitarlos). */
  function senala(r) {
    el.aro.classList.toggle('cb-on', !!r); el.laser.classList.toggle('cb-on', !!r);
    if (!r) return;
    Object.assign(el.aro.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    const d = el.dron.getBoundingClientRect(), x1 = d.left + d.width / 2, y1 = d.top + d.height * 0.8;
    const x2 = r.left + r.width / 2, y2 = r.top > y1 ? r.top : r.bottom;
    Object.assign(el.laser.style, { left: x1 + 'px', top: y1 + 'px', height: Math.hypot(x2 - x1, y2 - y1) + 'px', transform: `rotate(${Math.atan2(x1 - x2, y2 - y1) * 180 / Math.PI}deg)` });
  }
  const guiando = on => el.capa.classList.toggle('cb-guiando', on);
  const abierto = () => el.capa.classList.contains('cb-abierto');
  const dorado = on => { el.hangar.classList.toggle('cb-dorado', on); el.dron.classList.toggle('cb-dorado', on); };

  return { monta, despega, vuela, proyecta, aterriza, enMedio, junto, panel, di, botones, contador, voz, cara, clase, lluvia, grito, flash, escaner, chispas,
    gigante, nota, senala, guiando, abierto, dorado, enEsquina, esquina, enLaEsquina, bocadillo, callaBocadillo };
})();
