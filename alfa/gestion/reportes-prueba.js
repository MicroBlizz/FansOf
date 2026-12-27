// Fans Of · /gestion: REPORTES DE PRUEBA, una pestaña dentro de cada juego y otra en Jugadores con los de todos los juegos (tarea 551, ADR 291),
// con fichas para quedarse con los de un juego. La captura sale sola al lado del texto cuando el reporte se ve en pantalla, los datos técnicos van
// plegados y «Pasar al tablero» crea su tarea en Ideas y lo apunta en la conversación del reporte.
//
// Lo que mandan los probadores con el botón «!» (core/js/sistema/reporte-prueba.js): su nota, dónde estaban y cómo iba el juego,
// los últimos 60 s de recorrido y una captura. Cada reporte tiene una conversación corta: quien lo arregla cuenta qué hizo y quien
// prueba, lo que ve. El flujo: pendiente → Visto (quien arregla cree que está) → Hecho (quien prueba lo confirma) o Reabrir con un
// comentario (vuelve a pendiente). Hecho y Descartado se borran solos 3 días después (servidor/100), con su conversación y captura.
// Datos (servidor/98, 99 y 100): gestion_reportes_prueba, gestion_reporte_prueba_captura, gestion_reporte_prueba_estado,
// gestion_reporte_prueba_comentar. Los datos técnicos y la captura, que vienen de fuera, los limpia reportes-prueba-datos.js. Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fecha(), textoError() y $().
'use strict';
(() => {
  let juegoActual = null, todos = false, filtro = '';
  let reportes = [];
  const ESTADOS = { pendiente: 'pendiente', visto: 'visto', hecho: 'hecho', descartado: 'descartado' };
  const DIAS_HASTA_BORRAR = 3;
  function estadoTexto(r) {
    const texto = ESTADOS[r.estado] || r.estado;
    if (!r.resuelto) return texto;
    const quedan = Math.max(0, DIAS_HASTA_BORRAR - (Date.now() - new Date(r.resuelto).getTime()) / 86400000);
    return `${texto}${r.resuelto_por ? ' por ' + r.resuelto_por : ''} · se borra en ${quedan < 1 ? 'menos de un día' : Math.ceil(quedan) + ' días'}`;
  }
  const faltaSql = e => /does not exist|PGRST202|404/.test(String(e.message));

  // --- cómo se pinta un reporte
  function conversacionHtml(r) {
    const mensajes = (r.comentarios || []).map(c => `<div class="meta"><b>${esc(c.autor)}</b> · ${fecha(c.creado)}<br>${esc(c.texto)}</div>`).join('');
    return `<div class="rp-conversacion">${mensajes}
      <textarea class="rp-comentario" rows="2" maxlength="2000" placeholder="Comentario: qué hiciste o qué ves al probarlo"></textarea>
      <div class="cab"><button type="button" data-comentar="${r.id}">Comentar</button><button type="button" data-reabrir="${r.id}">Reabrir con el comentario</button></div></div>`;
  }
  function reporteHtml(r) {
    const cabecera = (todos ? `<span class="rp-juego">${esc(GESTION_NAV.nombreDe(r.juego))}</span>` : '') + `<span class="codigo">#${r.id}</span><span class="estado">${esc(r.version)}${r.alfa ? ' (alfa)' : ''} · ${esc(r.plataforma)}</span>`
      + `<span class="estado">${esc(r.nombre || r.usuario_corto)}</span><span class="estado">${fecha(r.creado)}</span><span class="estado">${esc(estadoTexto(r))}</span>`;
    const botones = `<button type="button" class="rp-tablero" data-tablero="${r.id}">Pasar al tablero</button><button type="button" data-estado="visto" data-id="${r.id}">Visto</button>`
      + `<button type="button" class="fuerte" data-estado="hecho" data-id="${r.id}" title="Confirmado: se borra en 3 días">Hecho</button>`
      + `<button type="button" data-estado="descartado" data-id="${r.id}" title="Se borra en 3 días">Descartar</button>`;
    return `<article class="cuenta ${r.estado === 'pendiente' ? '' : 'apagado'}" data-id="${r.id}">
      <div class="cab">${cabecera}</div>
      <div class="rp-cuerpo">${r.con_captura ? `<button type="button" class="rp-captura" data-ver="${r.id}" aria-label="Ampliar la captura">captura</button>` : ''}<b class="rp-texto">${esc(r.texto)}</b></div>
      ${GESTION_REPORTE_DATOS.html(r.datos, esc)}
      ${conversacionHtml(r)}
      <div class="cab">${botones}</div>
    </article>`;
  }
  // En la pestaña de todos los juegos, una ficha por juego (con cuántos hay) para quedarse con los de uno
  function fichas() {
    if (!todos) return '';
    const n = {}; reportes.forEach(r => { n[r.juego] = (n[r.juego] || 0) + 1; });
    const juegos = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1));
    return GESTION_FICHAS.html([{ valor: '', n: reportes.length, texto: 'Todos' }, ...juegos.map(j => ({ valor: j, n: n[j], texto: GESTION_NAV.nombreDe(j) }))], filtro, esc);
  }
  function pinta() {
    if (filtro && !reportes.some(r => r.juego === filtro)) filtro = '';
    const L = reportes.filter(r => !filtro || r.juego === filtro);
    $('rp-fichas').innerHTML = fichas();
    $('rp-lista').innerHTML = L.length ? L.map(reporteHtml).join('') : '<div class="meta">No hay reportes con ese filtro.</div>';
    vigila();
  }
  // La captura se pide sola cuando el reporte entra en pantalla (pesa: no se piden todas de golpe)
  let ojo = null;
  function vigila() {
    if (typeof IntersectionObserver === 'undefined') return;   // sin él, se pide al tocarla
    if (ojo) ojo.disconnect();
    ojo = new IntersectionObserver(ent => ent.forEach(e => { if (e.isIntersecting) { ojo.unobserve(e.target); verCaptura(e.target).catch(err => console.warn('Reportes: captura no leída (' + err.message + ')')); } }), { rootMargin: '200px' });
    $('rp-lista').querySelectorAll('button.rp-captura[data-ver]').forEach(b => ojo.observe(b));
  }

  // --- datos
  async function cargar(juego) {
    if (juego) juegoActual = juego;
    const p_juego = todos ? null : juegoActual;
    $('rp-aviso').textContent = '';
    try {
      const r = await rpc('gestion_reportes_prueba', { p_token: leerToken(), p_juego, p_estado: $('rp-estado').value || null, p_dias: 90 });
      reportes = r.reportes || [];
      pinta();
      const etiqueta = 'Reportes de prueba' + (r.pendientes ? ' (' + r.pendientes + ')' : '');
      if (todos) GESTION_NAV.etiqueta('pruebas-todos', etiqueta); else GESTION_NAV.etiqueta('pruebas', etiqueta, juegoActual);
    } catch (e) { $('rp-aviso').textContent = faltaSql(e) ? 'Falta aplicar servidor/99 y 100 (reportes de prueba) en Supabase.' : textoError(e); }
  }
  // Pide la captura y la pone en su sitio; si ya está, tocarla la amplía o la vuelve a reducir
  async function verCaptura(boton) {
    if (boton.querySelector('img')) { boton.classList.toggle('grande'); return; }
    if (boton.disabled) return;
    boton.disabled = true;
    try {
      const r = await rpc('gestion_reporte_prueba_captura', { p_token: leerToken(), p_id: Number(boton.dataset.ver) });
      const src = GESTION_REPORTE_DATOS.capturaValida(r.captura);
      if (!src) { boton.textContent = r.captura ? 'captura no válida' : 'sin captura'; return; }
      const img = document.createElement('img'); img.src = src; img.alt = 'captura';
      boton.replaceChildren(img);
    } finally { boton.disabled = false; }
  }
  // «Pasar al tablero»: la tarea nace en Ideas con el texto del reporte, y el reporte lo dice en su conversación
  async function aTablero(boton) {
    const r = reportes.find(x => x.id === Number(boton.dataset.tablero)); if (!r) return;
    boton.disabled = true;
    const texto = String(r.texto || '').replace(/\s+/g, ' ').trim();
    const titulo = GESTION_NAV.nombreDe(r.juego) + ': ' + (texto.length > 90 ? texto.slice(0, 89) + '…' : texto);
    let g = null;
    try { g = await rpc('gestion_tarea_guardar', { p_token: leerToken(), p_tarea: { titulo, juego: r.juego, descripcion: 'Reporte de prueba #' + r.id + ' (' + r.version + ', ' + r.plataforma + '): ' + texto } }); }
    finally { if (!g || !g.ok) boton.disabled = false; }
    if (!g.ok) throw new Error('el tablero no la ha guardado (' + (g.motivo || '?') + ')');
    // la tarea ya existe: si la nota no se guarda, se dice su número para no crearla dos veces
    try { await rpc('gestion_reporte_prueba_comentar', { p_token: leerToken(), p_id: r.id, p_texto: 'Pasado al tablero: tarea ' + g.id, p_reabrir: false }); }
    catch (e) { $('rp-aviso').textContent = 'Creada la tarea ' + g.id + ' del tablero, pero no se ha podido apuntar en el reporte: no la vuelvas a pasar.'; boton.textContent = 'Tarea ' + g.id; return; }
    await cargar();
  }
  async function cambiaEstado(boton) {
    await rpc('gestion_reporte_prueba_estado', { p_token: leerToken(), p_id: Number(boton.dataset.id), p_estado: boton.dataset.estado });
    await cargar();
  }
  async function comenta(boton, reabrir) {
    const id = Number(reabrir ? boton.dataset.reabrir : boton.dataset.comentar);
    const texto = boton.closest('article').querySelector('.rp-comentario').value.trim();
    if (!texto) { $('rp-aviso').textContent = 'Escribe el comentario primero.'; return; }
    await rpc('gestion_reporte_prueba_comentar', { p_token: leerToken(), p_id: id, p_texto: texto, p_reabrir: reabrir });
    await cargar();
  }

  $('rp-lista').addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.ver) await verCaptura(b);
      else if (b.dataset.tablero) await aTablero(b);
      else if (b.dataset.estado) await cambiaEstado(b);
      else if (b.dataset.comentar) await comenta(b, false);
      else if (b.dataset.reabrir) await comenta(b, true);
    } catch (e) { $('rp-aviso').textContent = textoError(e); }
  });
  $('rp-recargar').onclick = () => cargar();
  $('rp-estado').onchange = () => cargar();
  // una pestaña en cada juego (juego '*': todas usan el mismo panel; nav.js le pasa a cargar el id del juego)
  GESTION_FICHAS.enlaza($('rp-fichas'), valor => { filtro = valor; pinta(); });
  GESTION_NAV.seccion({ id: 'pruebas', pan: 'pan-pruebas', juego: '*', etiqueta: 'Reportes de prueba', orden: 1, cargar: j => { todos = false; return cargar(j); } });
  // la de todos los juegos, en Jugadores: el mismo panel, sin juego
  GESTION_NAV.seccion({ id: 'pruebas-todos', pan: 'pan-pruebas', grupo: 'jugadores', etiqueta: 'Reportes de prueba', orden: 1.5, cargar: () => { todos = true; return cargar(); } });
})();
