// Fans Of · /gestion: la pestaña COMENTARIOS. Los votos SÍ/NO son un simple contador; lo importante son las notas: cada una guarda la versión del juego
// que estaba desplegada cuando se escribió, y aquí se marca si está pendiente, resuelta (con la versión que la arregló) o descartada.
// Lo que se está escribiendo y qué se manda al guardar: votos-notas.js (GESTION_NOTAS).
// Datos: gestion_votos(token) y gestion_voto_marcar(...), servidor/30 y 31. Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fmt(), fecha(), textoError() y $().
'use strict';
(() => {
  let V = null, F = null;
  const borradores = GESTION_NOTAS.crear(), claveDe = a => GESTION_NOTAS.clave(a.dataset.o, a.dataset.id);
  const actuales = {};   // juego → versión desplegada ahora (se lee del index.html del juego en esta misma web)
  const num = v => String(v || '').split('.').map(n => parseInt(n, 10) || 0);
  const mayor = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 4; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  async function versionDe(juego) {
    if (juego in actuales) return actuales[juego];
    actuales[juego] = '';
    const dir = '../games/' + encodeURIComponent(juego);   // también los prototipos que eran demos (ADR 142)
    try {
      const r = await fetch(dir + '/index.html', { cache: 'no-cache' }); if (!r.ok) return '';
      const m = /nucleo\.js\?v=([\d.]+)/.exec(await r.text()); if (m) { actuales[juego] = m[1]; return m[1]; }
      const n = await fetch(dir + '/js/novedades.js', { cache: 'no-cache' });   // los que no cargan nucleo.js: la primera entrada de novedades
      const k = n.ok && /v:\s*'([\d.]+)'/.exec(await n.text()); if (k) { actuales[juego] = k[1]; return k[1]; }
    } catch (e) { /* sin esa carpeta */ }
    return '';
  }
  const ORDEN = { nuevos: { valor: v => v.creado || '', desc: true }, viejos: { valor: v => v.creado || '' }, juego: { valor: v => v.juego } };   // Más nuevos primero, más antiguos o por juego
  const ESTADOS = { pendiente: 'pendiente', resuelto: 'resuelto', descartado: 'descartado' };
  function tarjeta(v) {
    const borrador = borradores.de(GESTION_NOTAS.clave(v.origen, v.id)), campos = GESTION_NOTAS.campos(v, borrador, actuales[v.juego]);
    const act = actuales[v.juego] || '', nueva = act && v.version && mayor(act, v.version);
    const estado = `<span class="estado${v.estado === 'pendiente' ? ' si' : ''}">${ESTADOS[v.estado] || v.estado}${v.estado === 'resuelto' && v.resuelto_version ? ' en ' + esc(v.resuelto_version) : ''}</span>`;
    const pista = v.estado === 'pendiente' && nueva ? `<div class="meta">Ya hay una versión posterior desplegada (${esc(act)}): puede que ya esté resuelto.</div>` : '';
    const hecho = v.gestionado ? `<div class="meta">${esc(v.gestionado_por || '')} · ${fecha(v.gestionado)}${v.gestion_nota ? ' · ' + esc(v.gestion_nota) : ''}</div>` : '';
    return `<article class="cuenta${v.estado === 'pendiente' ? '' : ' marcada'}" data-id="${v.id}" data-o="${v.origen}"><div class="cab"><span class="codigo">${esc(v.juego)}</span>${estado}`
      + `<span class="meta">${v.origen === 'juego' ? 'desde el juego · ' + esc(v.tipo) + (v.beta ? ' · <b>beta</b>' : '') + (v.buena_idea ? ' · <b>★ buena idea</b>' : '') : v.voto > 0 ? 'biblioteca · SÍ lo recomienda' : 'biblioteca · NO lo recomienda'} · escrito en la versión <b>${esc(v.version || '?')}</b> · ${fecha(v.creado)}${act ? ' · ahora ' + esc(act) : ''}</span></div>`
      + respuestas(v)
      + `<p style="margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(v.nota)}</p><div class="meta">${v.origen === 'juego' ? (v.contacto ? 'Acepta que le escribamos: ' + esc(v.email || '(sin email)') : 'Sin permiso para contactar · cuenta ' + esc(v.corto)) : esc(v.email || 'cuenta ' + v.corto)}</div>${pista}${hecho}`
      + `<div class="accion"><input type="text" class="g-ver" placeholder="Versión que lo resuelve" maxlength="24" value="${esc(campos.version)}" aria-label="Versión que lo resuelve">`
      + `<input type="text" class="g-nota" placeholder="Nota del equipo (opcional)" maxlength="300" value="${esc(campos.nota)}" aria-label="Nota del equipo"><button data-guardar${GESTION_NOTAS.hayCambios(v, borrador) ? '' : ' disabled'}>Guardar nota</button></div><div class="aviso g-aviso" role="alert"></div>`
      + `<div class="accion">${v.origen === 'juego' ? `<button data-buena="${v.buena_idea ? 0 : 1}">${v.buena_idea ? 'Quitar buena idea' : '★ Buena idea'}</button>` : ''}${v.estado !== 'resuelto' ? '<button data-e="resuelto">Resuelto</button>' : ''}${v.estado !== 'descartado' ? '<button data-e="descartado">Descartar</button>' : ''}${v.estado !== 'pendiente' ? '<button data-e="pendiente">Reabrir</button>' : ''}</div></article>`;
  }
  // las respuestas a las preguntas del feedback ({id_de_pregunta: respuesta}); el texto libre sale debajo, como siempre
  const respuestas = v => (v.respuestas && Object.keys(v.respuestas).length
    ? '<div class="meta" style="margin:6px 0">' + Object.entries(v.respuestas).map(([k, r]) => `<div><b>${esc(k)}</b>: ${esc(r)}</div>`).join('') + '</div>' : '');
  // los comentarios de la biblioteca (votos con nota) y el feedback que mandan desde los juegos, juntos y por fecha
  const todos = () => [...V.votos.filter(v => v.nota).map(v => Object.assign({ origen: 'biblioteca' }, v)),
    ...((F && F.feedback) || []).map(f => Object.assign({ origen: 'juego', nota: f.texto }, f))].sort((a, b) => (a.creado < b.creado ? 1 : -1));
  // el filtro «quién lo manda»: beta = gente de confianza, sin topes (la marca la pone el servidor al guardar, SQL 127); los comentarios de la biblioteca no la llevan
  const deQuien = (v, quien) => !quien || (quien === 'beta' ? !!v.beta : !v.beta);
  // el resumen de arriba: la línea de los juegos, botones con los juegos que tienen pendientes (tocar uno filtra) y los votos de todos en un desplegable cerrado
  function resumen(fb, juego, abierto) {
    const pend = {}; for (const v of todos()) if (v.estado === 'pendiente') pend[v.juego] = (pend[v.juego] || 0) + 1;
    const con = Object.keys(pend).sort((a, b) => pend[b] - pend[a] || (a < b ? -1 : 1));
    const botones = con.map(j => `<button type="button" class="v-chip${j === juego ? ' activa' : ''}" data-j="${esc(j)}" aria-pressed="${j === juego}">${esc(j)} · ${fmt(pend[j])}</button>`).join('');
    const votos = V.juegos.length ? V.juegos.map(j => `<div><b>${esc(j.juego)}</b><span>SÍ ${fmt(j.arriba)} · NO ${fmt(j.abajo)} · ${fmt(pend[j.juego] || 0)} pendientes</span></div>`).join('') : '<div><b>Sin votos todavía</b></div>';
    return `<div class="v-res"><b>Desde los juegos</b><span>${fmt(fb.length)} comentarios · ${fmt(fb.filter(f => f.estado === 'pendiente').length)} pendientes · ${fmt(fb.filter(f => f.beta).length)} de beta · ${fmt(fb.filter(f => f.contacto).length)} aceptan contacto</span>`
      + `<div class="v-chips">${botones || '<span>Nada pendiente</span>'}</div><details class="v-votos"${abierto ? ' open' : ''}><summary>Votos de los ${fmt(V.juegos.length)} juegos</summary><div class="cifras">${votos}</div></details></div>`;
  }
  function pinta() {
    if (!V) return;
    const juego = $('v-juego').value, ver = $('v-estado').value, quien = $('v-quien').value;
    $('v-juego').innerHTML = '<option value="">todos los juegos</option>' + [...new Set([...V.juegos.map(j => j.juego), ...((F && F.feedback) || []).map(f => f.juego)])].sort().map(j => `<option value="${esc(j)}"${j === juego ? ' selected' : ''}>${esc(j)}</option>`).join('');
    const fb = (F && F.feedback) || [];
    const abierto = !!$('v-resumen').querySelector('.v-votos[open]');   // el desplegable sigue abierto al repintar
    $('v-resumen').innerHTML = resumen(fb, juego, abierto);
    const base = GESTION_BUSCAR.filtra(todos().filter(v => (!juego || v.juego === juego) && deQuien(v, quien)), $('v-buscar').value, v => [v.juego, v.nota, v.tipo, v.email, v.gestion_nota].join(' ')), cuenta = e => base.filter(v => v.estado === e).length;
    $('v-fichas').innerHTML = GESTION_FICHAS.html([{ valor: 'pendiente', n: cuenta('pendiente'), texto: 'Pendientes' }, { valor: 'resuelto', n: cuenta('resuelto'), texto: 'Resueltos' }, { valor: 'descartado', n: cuenta('descartado'), texto: 'Descartados' }, { valor: 'todos', n: base.length, texto: 'Todos' }], ver, esc);
    const L = GESTION_BUSCAR.ordena(base.filter(v => ver === 'todos' || ver === v.estado), $('v-orden').value, ORDEN);
    const porPersona = $('v-vista').value === 'personas';   // la vista «por persona» la pinta feedback-personas.js
    $('v-barra').hidden = porPersona;   // el buscador y el orden son de la lista, no de «por persona»
    $('v-lista').hidden = porPersona; $('v-personas').hidden = !porPersona;
    $('v-lista').innerHTML = L.length ? L.map(tarjeta).join('') : '<div class="vacio"><b>Nada con ese filtro</b></div>';
    for (const j of new Set(L.map(v => v.juego))) if (!(j in actuales)) versionDe(j).then(() => pinta());
  }
  async function leer() {
    V = await rpc('gestion_votos', { p_token: leerToken() });
    F = await rpc('gestion_feedback', { p_token: leerToken() }).catch(() => null);   // si la función aún no está, solo salen los de la biblioteca
  }
  async function cargar() {
    try {
      await leer();
      $('v-aviso').textContent = ''; pinta(); return true;
    }
    catch (e) { $('v-aviso').textContent = /Could not find the function|PGRST202/.test(String(e.message)) ? 'La función del servidor aún no está aplicada.' : textoError(e); return false; }
  }
  $('v-resumen').onclick = ev => { const b = ev.target.closest('.v-chip'); if (!b) return; $('v-juego').value = b.classList.contains('activa') ? '' : b.dataset.j; pinta(); };   // tocar otra vez el mismo, quita el filtro
  const busca = k => todos().find(v => GESTION_NOTAS.clave(v.origen, v.id) === k);
  // guarda la nota y la versión de un comentario; con un estado nuevo, además lo cambia
  async function guardar(a, estado) {
    const k = claveDe(a), borrador = borradores.de(k), escrito = { nota: a.querySelector('.g-nota').value, version: a.querySelector('.g-ver').value };
    if (!estado) await leer();   // solo la nota: con el estado de ahora mismo, para no reabrir lo que otra persona ha resuelto entretanto
    const v = busca(k); if (!v) throw new Error('el comentario ya no está en la lista');
    if (!estado && borrador.version === undefined) escrito.version = GESTION_NOTAS.campos(v, borrador, actuales[v.juego]).version;
    const p = GESTION_NOTAS.peticion(v, estado, escrito);
    await rpc(p.funcion, { p_token: leerToken(), ...p.datos });
    if (await cargar()) { borradores.olvida(k, borrador, GESTION_NOTAS.seGuardan(p.datos.p_estado)); pinta(); }   // si no se pudo recargar, lo escrito sigue en su sitio
  }
  $('v-lista').oninput = ev => {
    const campo = ev.target.classList.contains('g-nota') ? 'nota' : ev.target.classList.contains('g-ver') ? 'version' : ''; if (!campo) return;
    const a = ev.target.closest('article'), k = claveDe(a);
    borradores.escribe(k, campo, ev.target.value); a.querySelector('button[data-guardar]').disabled = !GESTION_NOTAS.hayCambios(busca(k), borradores.de(k));
  };
  $('v-lista').onclick = async ev => {
    const b = ev.target.closest('button[data-e], button[data-buena], button[data-guardar]'); if (!b) return;
    const a = b.closest('article'), aviso = a.querySelector('.g-aviso'); b.disabled = true; aviso.textContent = '';
    try {
      if (b.dataset.buena === undefined) return await guardar(a, b.dataset.e);
      await rpc('gestion_feedback_buena_idea', { p_token: leerToken(), p_id: Number(a.dataset.id), p_buena: b.dataset.buena === '1' });
      await cargar();
    } catch (e) { aviso.textContent = textoError(e); b.disabled = false; }   // en su tarjeta: el aviso de arriba no se ve en una lista larga
  };
  $('v-barra').innerHTML = GESTION_BUSCAR.barra('v', [['nuevos', 'Más nuevos primero'], ['viejos', 'Más antiguos primero'], ['juego', 'Por juego']], esc);
  $('v-buscar').oninput = $('v-orden').onchange = pinta;
  $('salir').addEventListener('click', () => { $('v-estado').value = 'pendiente'; });   // al cambiar de cuenta, la ficha vuelve a «Pendientes»
  GESTION_FICHAS.enlaza($('v-fichas'), valor => { $('v-estado').value = valor; pinta(); });
  GESTION_NAV.seccion({ id: 'votos', pan: 'pan-votos', etiqueta: 'Comentarios', orden: 2, cargar });
  $('v-juego').onchange = $('v-quien').onchange = $('v-vista').onchange = pinta; $('v-recargar').onclick = cargar;
  $('salir').addEventListener('click', () => { V = F = null; borradores.vacia(); });
})();
