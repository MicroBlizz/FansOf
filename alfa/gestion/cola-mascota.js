// Fans Of · /gestion: SEMAFORÍN, el semáforo con ojos (tareas 540 y 557), una broma tipo el clip de Word. Flota abajo a la derecha como un holograma
// del color de Yoshi, con manitas de guante blanco. Se mueve solo (respira, se balancea, saluda, se estira), mira hacia donde tocas o mueves el ratón,
// parpadea (duerme si Yoshi está apagado) y reacciona distinto según dónde le tocas (cola-mascota-reacciones.js). Suelta frases (cola-mascota-frases.js):
// al cambiar de color, al tocarlo, cada rato, al entrar en otra pestaña (su consejo) y al abrir una tarea del Tablero (lo que ve en ella).
// Cada 5 min mira el tablero y avisa de tareas nuevas o que cambian de columna; las que llegan a Hecho, con confeti (cola-mascota-confeti.js).
// Secretos: las luces verde, ámbar y rojo en orden (discoteca) y el dedo apretado (voltereta). La X lo esconde hasta el día siguiente; Ajustes > Semaforín lo vuelve a sacar (mascota-ajustes.js). Lo pinta la pastilla (cola-semaforo-pastilla.js) en cada refresco de la Cola; el dibujo es cola-mascota-dibujo.js.
// Usa de index.html rpc() y leerToken() para saber quién mira y sus tareas paradas del tablero.
'use strict';
const COLA_MASCOTA = (() => {
  const D = COLA_MASCOTA_DIBUJO, R = COLA_MASCOTA_REACCIONES;
  const OCULTA = 'fansof.gestion.mascota.oculta';   // localStorage: el día (AAAA-MM-DD) en que se escondió
  const CINTA = 'fansof.gestion.mascota.cinta';     // localStorage: '1' si lleva la cinta en la boca (callado hasta que se la quiten)
  const CADA_MS = 2 * 60e3, DURA_MS = 15e3, REACCION_MS = 4e3;   // una frase cada 2 min, a la vista 15 s (las de tocarle, 4 s)
  const GESTO_MS = 4e3, VOLTERETA_MS = 800, GIRA_MS = 900;                             // cada cuánto puede hacer algo él solo (más un poco al azar)
  const TABLERO_MS = 5 * 60e3;                      // el tablero se vuelve a leer cada 5 min: tareas paradas y avisos de cambios
  // por encima del detalle de una tarea del Tablero (.tb-panel, z-index 40, a pantalla completa): ahí también comenta y celebra
  const CSS = `.mc{position:fixed;right:8px;bottom:12px;z-index:41;display:flex;align-items:flex-end;gap:2px;pointer-events:none}
    @media (max-width:700px){.mc{bottom:calc(88px + env(safe-area-inset-bottom))}}
    .mc-bo{pointer-events:auto;position:relative;max-width:210px;margin-bottom:60px;background:#fffbe6;color:#1f2937;border:2px solid #1f2937;border-radius:14px 14px 4px 14px;padding:8px 12px;font-size:13px;font-weight:600;box-shadow:2px 3px 0 #1f2937}
    @media (min-width:701px){.mc-bo{margin-bottom:90px}}
    .mc-bo[hidden]{display:none}.mc-x{position:absolute;top:-11px;right:-11px;width:24px;height:24px;border-radius:50%;border:2px solid #1f2937;background:#e8312c;color:#fff;font:800 13px/1 sans-serif;padding:0;cursor:pointer}
    ${D.CSS}`;
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const escondidaHoy = () => { try { return localStorage.getItem(OCULTA) === hoy(); } catch (e) { return false; } };   // sin localStorage: se ve siempre
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function leeCinta() { try { return localStorage.getItem(CINTA) === '1'; } catch (e) { return false; } }   // sin localStorage: sin cinta al recargar
  function guardaCinta(puesta) {
    vivo.cinta = puesta;
    try { if (puesta) localStorage.setItem(CINTA, '1'); else localStorage.removeItem(CINTA); }
    catch (e) { console.warn('Semáforo con ojos: este navegador no deja guardar; la cinta dura hasta recargar.', e); }
  }

  let caja = null, listo = null, foto = null, dibujado = null, estado = null, vars = {}, plantilla = '', quita = 0, ultima = 0, contexto = { yo: null, paradas: [], revision: 0 }, donde = '';
  // lo que se anima: la cara y el gesto del momento (hasta cuándo), la mirada, el parpadeo, el salto, el temblor, los toques recientes y las manos
  const vivo = { cinta: leeCinta(), cara: 'normal', pose: 'reposo', hasta: 0, gira: -1e9, apreta: 0, estadoTarea: '', celebradas: new Set(), mira: { x: 0, y: 0 }, miraA: { x: 0, y: 0 }, puntero: 0, parpado: 0, parpadea: 0, gesto: 0, salto: -1e9, tiembla: 0, toques: [], mano: { i: { x: 50, y: 132 }, d: { x: 170, y: 132 } }, antes: 0, bucle: 0, tarea: 0 };
  function monta() {
    if (caja) return caja;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    caja = document.createElement('div'); caja.className = 'mc'; caja.hidden = true;
    caja.innerHTML = '<div class="mc-bo" hidden><span class="mc-txt" aria-live="polite"></span><button type="button" class="mc-x" aria-label="Esconder hasta mañana" title="Esconder hasta mañana">✕</button></div><span class="mc-sitio"></span>';
    document.body.appendChild(caja);
    caja.addEventListener('click', ev => { if (ev.target.closest('.mc-x')) esconde(true); });
    caja.addEventListener('pointerdown', toca);
    // secreto: el dedo apretado casi un segundo, voltereta; si se levanta o se va antes, nada
    const suelta = () => clearTimeout(vivo.apreta);
    caja.addEventListener('pointerup', suelta); caja.addEventListener('pointerleave', suelta); caja.addEventListener('pointercancel', suelta);
    document.addEventListener('pointermove', mira);
    document.getElementById('salir').addEventListener('click', () => esconde(false));
    document.addEventListener('gestion-abierta', () => { listo = leeTablero(); });
    document.addEventListener('gestion-seccion', ev => aconseja(ev.detail));
    document.addEventListener('gestion-tarea', ev => comenta(ev.detail));
    document.addEventListener('visibilitychange', arranca);
    if (!document.getElementById('vista-panel').hidden) listo = leeTablero();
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

  // ----- mirar y tocar -----
  const svg = () => caja.querySelector('.mc-cuerpo');
  // las pupilas miran hacia el puntero: más cerca, menos se van al borde del ojo
  function mira(ev) {
    if (!caja || caja.hidden || !svg()) return;
    const r = svg().getBoundingClientRect(), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * 0.33), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
    vivo.miraA = { x: dx / d * k, y: dy / d * k }; vivo.puntero = performance.now();
  }
  // el punto tocado en unidades del dibujo (las del viewBox), para saber qué luz o parte es
  function enDibujo(ev) {
    const s = svg(), m = s.getScreenCTM();
    if (!m) return { x: -1, y: -1 };
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  function toca(ev) {
    if (!svg() || !svg().contains(ev.target)) return;
    const z = ev.target.closest('[data-z]'), p = enDibujo(ev), ahora = performance.now();
    const r = R.alTocar(z ? z.dataset.z : R.zona(p.x, p.y), { toques: vivo.toques, ahora, dormido: vivo.cara === 'dormido', azar: Math.random, cinta: vivo.cinta });
    if (!r) return;
    vivo.toques = r.toques; reacciona(r, ahora);
    clearTimeout(vivo.apreta);
    vivo.apreta = setTimeout(() => reacciona(R.reaccion('voltereta', Math.random), performance.now()), VOLTERETA_MS);
  }
  function reacciona(r, ahora) {
    if (r.cinta !== undefined) guardaCinta(r.cinta);
    ponGesto(r, ahora);
    if (r.salto) vivo.salto = ahora;
    if (r.tiembla) vivo.tiembla = ahora + r.ms;
    if (r.gira) vivo.gira = ahora;
    // con la cinta puesta todo es «mmmf» (también la voltereta y el confeti), salvo al quitársela
    di(vivo.cinta && r.cinta === undefined ? R.tapado(Math.random) : r.frase, REACCION_MS, true); arranca();
  }
  // Una tarea llegó a Hecho: saca la pistola y dispara confeti desde la punta (una vez por tarea)
  function celebra(id) {
    if (vivo.celebradas.has(id) || caja.hidden) return;
    vivo.celebradas.add(id);
    reacciona(R.reaccion('confeti', Math.random), performance.now());
    setTimeout(() => { const m = svg() && svg().getScreenCTM(); if (m) { const p = new DOMPoint(184, 26).matrixTransform(m); COLA_MASCOTA_CONFETI.lanza(p.x, p.y); } }, 350);
  }
  function ponGesto(g, ahora) { vivo.cara = g.cara; vivo.pose = g.pose; vivo.hasta = ahora + g.ms; }

  // ----- la animación (solo con él a la vista y la pestaña delante) -----
  function arranca() { if (caja && !caja.hidden && !document.hidden && !vivo.bucle) { vivo.antes = performance.now(); vivo.bucle = requestAnimationFrame(paso); } }
  function paso(t) {
    vivo.bucle = 0;
    if (caja.hidden || document.hidden || !svg()) return;
    const dt = Math.min(50, t - vivo.antes); vivo.antes = t;
    piensa(t, dt);
    const v = quieto() ? 0 : 1, s = svg(), base = R.caraBase(estado && estado.estado);
    const dest = D.destinoManos(vivo.pose, t, v), km = Math.min(1, dt / (vivo.pose === 'choca' ? 50 : 110));
    for (const l of ['i', 'd']) { vivo.mano[l].x += (dest[l].x - vivo.mano[l].x) * km; vivo.mano[l].y += (dest[l].y - vivo.mano[l].y) * km; }
    s.querySelector('.mc-c').setAttribute('transform', D.cuerpo(t, { vivo: v, dormido: vivo.cara === 'dormido', salto: t - vivo.salto, tiembla: t < vivo.tiembla, susto: vivo.pose === 'susto', baila: vivo.pose === 'baila', gira: t - vivo.gira < GIRA_MS ? (t - vivo.gira) / GIRA_MS : -1 }));
    s.querySelector('.mc-cara').innerHTML = D.cara(vivo.cara, vivo.mira, vivo.parpado, t, vivo.cinta);
    s.querySelector('.mc-luces').innerHTML = D.luces(estado.color, t, vivo.pose === 'baila');
    s.querySelector('.mc-brazos').innerHTML = D.brazos(vivo.mano);
    s.querySelector('.mc-manos').innerHTML = D.manos(vivo.mano, vivo.pose);
    if (vivo.cara !== base || vivo.pose !== 'reposo' || v) vivo.bucle = requestAnimationFrame(paso);
  }
  // lo que decide en cada momento: volver a su cara, parpadear, hacer algo solo y mover los ojos sin prisa
  function piensa(t, dt) {
    const base = R.caraBase(estado && estado.estado);
    if (t > vivo.hasta) { vivo.cara = base; vivo.pose = 'reposo'; }
    if (vivo.cara !== 'dormido' && t > vivo.parpadea) { vivo.parpado = 1; vivo.parpadea = t + 2200 + Math.random() * 3000; }
    vivo.parpado = Math.max(0, vivo.parpado - dt / 140);
    if (t > vivo.gesto) {
      if (vivo.pose === 'reposo' && t - vivo.puntero > 2500) haceAlgo(t, base);
      vivo.gesto = t + GESTO_MS + Math.random() * 3000;
    }
    const k = Math.min(1, dt / 90);
    vivo.mira.x += (vivo.miraA.x - vivo.mira.x) * k; vivo.mira.y += (vivo.miraA.y - vivo.mira.y) * k;
  }
  function haceAlgo(t, base) {
    const g = R.gesto(base === 'dormido' || quieto(), Math.random);
    if (g && g.mira) vivo.miraA = g.mira;
    else if (g) ponGesto(g, t);
  }

  // ----- hablar -----
  async function leeTablero() {
    try {
      const [l, r] = await Promise.all([rpc('gestion_tareas', { p_token: leerToken() }), rpc('gestion_tarea_reacciones', { p_token: leerToken() })]);
      const yo = (r && r.quien) || null;
      const tareas = (l && l.tareas) || [];
      contexto = { yo, paradas: COLA_MASCOTA_FRASES.paradas(tareas, yo, Date.now()), revision: COLA_MASCOTA_FRASES.enRevision(tareas, yo) };
      const aviso = R.cambios(foto, tareas), hechas = R.aHecho(foto, tareas); foto = tareas;
      if (aviso && caja && !caja.hidden) { di(aviso); ponGesto({ cara: 'sorpresa', pose: 'susto', ms: 1500 }, performance.now()); arranca(); }
      if (hechas.length && caja) setTimeout(() => celebra(hechas[0]), aviso ? 1800 : 0);
    } catch (e) { contexto = { yo: null, paradas: [], revision: 0 }; console.warn('Semáforo con ojos: sin tablero (' + e.message + '); solo dirá frases del color.'); }
  }
  function habla() {
    const r = COLA_MASCOTA_FRASES.elige(estado, contexto, vars, Math.random, plantilla);
    if (!r.texto) return;
    plantilla = r.plantilla; di(r.texto);
  }
  // `aunTapado`: las reacciones a un toque (ya vienen como «mmmf» con la cinta); lo demás, con la cinta puesta, no se dice
  function di(texto, dura = DURA_MS, aunTapado = false) {
    ultima = Date.now();
    if (vivo.cinta && !aunTapado) return;
    const bo = caja.querySelector('.mc-bo'); caja.querySelector('.mc-txt').textContent = texto; bo.hidden = false;
    clearTimeout(quita); quita = setTimeout(() => { bo.hidden = true; }, dura);
  }

  // Al entrar en otra pestaña de /gestion (evento de nav.js), su consejo, si lo tiene y se ve el semáforo
  function aconseja(sitio) {
    const clave = sitio ? [sitio.grupo, sitio.juego, sitio.seccion].join('/') : '';
    if (!sitio || clave === donde || caja.hidden) return;
    donde = clave;
    const t = COLA_MASCOTA_FRASES.consejo(sitio, contexto);
    if (t) di(t);
  }
  // Al abrir una tarea en el Tablero (evento del controlador), lo que ve en ella, una vez por tarea abierta
  function comenta(t) {
    if (!t) { vivo.tarea = 0; return; }   // panel cerrado: al volver a abrir la misma, la comenta otra vez
    const antes = vivo.estadoTarea; vivo.estadoTarea = t.estado;
    if (t.id === vivo.tarea && t.estado === 'hecho' && antes !== 'hecho') return celebra(t.id);   // la acabas de pasar a Hecho
    if (caja.hidden || t.id === vivo.tarea) return;
    vivo.tarea = t.id;
    const f = R.comentaTarea(t, Date.now());
    if (f) { di(f); ponGesto({ cara: 'feliz', pose: 'saluda', ms: 1500 }, performance.now()); arranca(); }
  }

  // Buenos días, buenas tardes o buenas noches (Pepins, 04-12), con el nombre de quien mira cuando el tablero ya lo ha dicho
  function saluda() {
    (listo || Promise.resolve()).then(() => {
      di(COLA_MASCOTA_FRASES.saludo(new Date().getHours(), contexto.yo));
      ponGesto({ cara: 'feliz', pose: 'saluda', ms: 2000 }, performance.now()); arranca();
    });
  }

  /** Pone el semáforo con el estado `s` de COLA_SEMAFORO (null o sin color: se quita). `v`: { t, fin, suele } para rellenar las frases. */
  let ultimo = null;   // lo último que mandó la pastilla, para volver a pintarlo al sacarlo desde Ajustes
  function pinta(s, v) {
    ultimo = { s, v };
    const c = monta();
    const d = COLA_MASCOTA_FRASES.decide({ s, escondida: escondidaAqui || escondidaHoy(), enSesion: !document.getElementById('vista-panel').hidden, antes: dibujado });
    c.hidden = !d.ver; if (!d.ver) { dibujado = null; return; }
    estado = s; vars = v; c.dataset.holo = D.HOLO[s.color] || 'rojo';
    if (d.cambia) {
      const sitio = c.querySelector('.mc-sitio'), nuevo = !sitio.firstChild;
      dibujado = s.estado; vivo.hasta = 0;
      sitio.innerHTML = D.base();
      if (nuevo) { sitio.classList.add('aparece'); saluda(); }   // la primera vez se enciende como un holograma y saluda según la hora
      else habla();
    }
    arranca();
  }

  /** Escondido con la X (hasta mañana o, sin localStorage, hasta recargar). */
  const escondida = () => escondidaAqui || escondidaHoy();
  /** Lo vuelve a sacar ya (botón de Ajustes > Semaforín): olvida la X y, si la pastilla ya lo pintó alguna vez, lo pinta al momento. */
  function muestra() {
    escondidaAqui = false;
    try { localStorage.removeItem(OCULTA); } catch (e) { console.warn('Semáforo con ojos: este navegador no deja guardar.', e); }
    if (ultimo) pinta(ultimo.s, ultimo.v);
  }

  return { pinta, escondida, muestra };
})();
