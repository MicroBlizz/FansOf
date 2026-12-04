// Fans Of · /gestion: el SEMÁFORO CON OJOS (tarea 540), una broma tipo el clip de Word. Flota abajo a la derecha con el color de Yoshi,
// mira hacia donde tocas o mueves el ratón, parpadea (duerme si está apagado) y suelta frases (cola-mascota-frases.js): al cambiar de color,
// al tocarlo, cada rato y, al entrar en otra pestaña, su consejo. La X lo esconde hasta el día siguiente. Lo pinta la pastilla (cola-semaforo-pastilla.js) en cada refresco de la Cola.
// Usa de index.html rpc() y leerToken() para saber quién mira y sus tareas paradas del tablero.
'use strict';
const COLA_MASCOTA = (() => {
  const OCULTA = 'fansof.gestion.mascota.oculta';   // localStorage: el día (AAAA-MM-DD) en que se escondió
  const CADA_MS = 2 * 60e3, DURA_MS = 15e3;         // una frase cada 2 min, a la vista 15 s
  const TABLERO_MS = 30 * 60e3;                     // las tareas paradas se vuelven a leer cada media hora
  const CSS = `.mc{position:fixed;right:12px;bottom:16px;z-index:31;display:flex;align-items:flex-end;gap:6px;pointer-events:none}
    @media (max-width:700px){.mc{bottom:calc(92px + env(safe-area-inset-bottom))}}
    .mc-cuerpo{pointer-events:auto;cursor:pointer;width:56px;height:112px;flex:none;filter:drop-shadow(0 3px 4px #0004)}
    .mc-bo{pointer-events:auto;position:relative;max-width:210px;margin-bottom:52px;background:#fffbe6;color:#1f2937;border:2px solid #1f2937;border-radius:14px 14px 4px 14px;padding:8px 12px;font-size:13px;font-weight:600;box-shadow:2px 3px 0 #1f2937}
    .mc-bo[hidden]{display:none}.mc-x{position:absolute;top:-11px;right:-11px;width:24px;height:24px;border-radius:50%;border:2px solid #1f2937;background:#e8312c;color:#fff;font:800 13px/1 sans-serif;padding:0;cursor:pointer}
    .mc-parpado{transform-origin:center;transform-box:fill-box;animation:mc-parpadeo 4.5s infinite}@keyframes mc-parpadeo{0%,94%,100%{transform:scaleY(0)}97%{transform:scaleY(1)}}`;
  const LUZ = { rojo: '#e8312c', ambar: '#ffb000', verde: '#22b14c' };
  const svg = (c, cara) => {
    const luz = (k, y) => `<circle cx="37" cy="${y}" r="11" fill="${c === k ? LUZ[k] : '#4a4a4a'}"/>`;
    const ojos = cara === 'dormido'
      ? '<path d="M21 20 q6 5 12 0 M41 20 q6 5 12 0" stroke="#1f2937" stroke-width="2.5" fill="none" stroke-linecap="round"/><text x="55" y="13" font-size="9" font-weight="800" fill="#1f2937">z</text>'
      : '<circle cx="27" cy="19" r="6" fill="#fff" stroke="#1f2937" stroke-width="2"/><circle cx="47" cy="19" r="6" fill="#fff" stroke="#1f2937" stroke-width="2"/>'
        + '<g class="mc-pupilas"><circle cx="27" cy="19" r="3" fill="#1f2937"/><circle cx="47" cy="19" r="3" fill="#1f2937"/></g>'
        + '<rect class="mc-parpado" x="20" y="12" width="34" height="14" rx="6" fill="#f8f8f8"/>'
        + (cara === 'concentrado' ? '<path d="M20 11 l12 4 M54 11 l-12 4" stroke="#1f2937" stroke-width="2.5" stroke-linecap="round"/>' : '');
    return `<svg class="mc-cuerpo" viewBox="0 0 74 150" role="img" aria-label="Semáforo de Yoshi"><rect x="33" y="118" width="8" height="28" fill="#1f2937"/><rect x="20" y="142" width="34" height="6" rx="3" fill="#1f2937"/>`
      + '<path d="M8 32 L2 46 M66 32 L72 46" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/><rect x="6" y="2" width="62" height="120" rx="20" fill="#2b2b2b" stroke="#1f2937" stroke-width="3"/>'
      + `<rect x="12" y="8" width="50" height="22" rx="10" fill="#f8f8f8"/>${ojos}${luz('rojo', 48)}${luz('ambar', 74)}${luz('verde', 100)}</svg>`;
  };
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const escondidaHoy = () => { try { return localStorage.getItem(OCULTA) === hoy(); } catch (e) { return false; } };   // sin localStorage: se ve siempre

  let caja = null, dibujado = null, rect = null, estado = null, vars = {}, plantilla = '', quita = 0, ultima = 0, contexto = { yo: null, paradas: [], revision: 0 }, donde = '';
  function monta() {
    if (caja) return caja;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    caja = document.createElement('div'); caja.className = 'mc'; caja.hidden = true;
    caja.innerHTML = '<div class="mc-bo" hidden><span class="mc-txt" aria-live="polite"></span><button type="button" class="mc-x" aria-label="Esconder hasta mañana" title="Esconder hasta mañana">✕</button></div><span class="mc-sitio"></span>';
    document.body.appendChild(caja);
    caja.addEventListener('click', ev => {
      if (ev.target.closest('.mc-x')) esconde(true);
      else if (ev.target.closest('.mc-cuerpo')) habla();
    });
    document.addEventListener('pointermove', mira);
    document.getElementById('salir').addEventListener('click', () => esconde(false));
    window.addEventListener('resize', () => { rect = null; });
    document.addEventListener('gestion-abierta', leeTablero);
    document.addEventListener('gestion-seccion', ev => aconseja(ev.detail));
    if (!document.getElementById('vista-panel').hidden) leeTablero();
    setInterval(() => { if (!caja.hidden && !document.hidden && Date.now() - ultima >= CADA_MS) habla(); }, 15e3);
    setInterval(() => { if (!caja.hidden && !document.hidden) leeTablero(); }, TABLERO_MS);   // las tareas paradas cambian durante el día
    return caja;
  }
  // La X lo guarda hasta mañana (`hastaManana`); Salir solo lo quita. Al volver a salir, se redibuja y saluda.
  let escondidaAqui = false;   // sin localStorage, la X vale hasta recargar
  function esconde(hastaManana) {
    if (hastaManana) {
      try { localStorage.setItem(OCULTA, hoy()); }
      catch (e) { escondidaAqui = true; console.warn('Semáforo con ojos: este navegador no deja guardar; se esconde hasta recargar.'); }
    }
    caja.hidden = true; dibujado = null;
  }
  // las pupilas miran hacia el puntero, como mucho 2 px
  function mira(ev) {
    const p = caja && caja.querySelector('.mc-pupilas'); if (!p || caja.hidden) return;
    const r = rect || (rect = caja.querySelector('.mc-cuerpo').getBoundingClientRect()), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * 0.13), d = Math.hypot(dx, dy) || 1;
    p.setAttribute('transform', `translate(${(2.2 * dx / d).toFixed(1)} ${(2.2 * dy / d).toFixed(1)})`);
  }
  async function leeTablero() {
    try {
      const [l, r] = await Promise.all([rpc('gestion_tareas', { p_token: leerToken() }), rpc('gestion_tarea_reacciones', { p_token: leerToken() })]);
      const yo = (r && r.quien) || null;
      const tareas = (l && l.tareas) || [];
      contexto = { yo, paradas: COLA_MASCOTA_FRASES.paradas(tareas, yo, Date.now()), revision: COLA_MASCOTA_FRASES.enRevision(tareas, yo) };
    } catch (e) { contexto = { yo: null, paradas: [], revision: 0 }; console.warn('Semáforo con ojos: sin tablero (' + e.message + '); solo dirá frases del color.'); }
  }
  function habla() {
    const r = COLA_MASCOTA_FRASES.elige(estado, contexto, vars, Math.random, plantilla);
    if (!r.texto) return;
    plantilla = r.plantilla; di(r.texto);
  }
  function di(texto) {
    ultima = Date.now();
    const bo = caja.querySelector('.mc-bo'); caja.querySelector('.mc-txt').textContent = texto; bo.hidden = false;
    clearTimeout(quita); quita = setTimeout(() => { bo.hidden = true; }, DURA_MS);
  }

  // Al entrar en otra pestaña de /gestion (evento de nav.js), su consejo, si lo tiene y se ve el semáforo
  function aconseja(sitio) {
    const clave = sitio ? [sitio.grupo, sitio.juego, sitio.seccion].join('/') : '';
    if (!sitio || clave === donde || caja.hidden) return;
    donde = clave;
    const t = COLA_MASCOTA_FRASES.consejo(sitio, contexto);
    if (t) di(t);
  }

  /** Pone el semáforo con el estado `s` de COLA_SEMAFORO (null o sin color: se quita). `v`: { t, fin, suele } para rellenar las frases. */
  function pinta(s, v) {
    const c = monta();
    const d = COLA_MASCOTA_FRASES.decide({ s, escondida: escondidaAqui || escondidaHoy(), enSesion: !document.getElementById('vista-panel').hidden, antes: dibujado });
    c.hidden = !d.ver; if (!d.ver) { dibujado = null; return; }
    estado = s; vars = v;
    if (d.cambia) { dibujado = s.estado; rect = null; c.querySelector('.mc-sitio').innerHTML = svg(s.color, COLA_MASCOTA_FRASES.cara(s.estado)); habla(); }
  }

  return { pinta };
})();
