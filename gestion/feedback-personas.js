// Fans Of · /gestion → Comentarios → vista «Por persona»: alfas y betas (aceptaron que les escribamos al asumir el rol) con cuántos comentarios
// llevan y cuántos son buena idea, para saber a quién recompensar. «Ver sus comentarios» abre los de esa persona y ahí se marca la buena idea.
// Datos: gestion_feedback_personas(token), gestion_feedback_de(token, usuario) y gestion_feedback_buena_idea(token, id, buena), servidor/213.
// Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fecha(), textoError() y $(). votos.js (que se carga antes) decide qué se enseña según #v-vista.
'use strict';
const GESTION_FEEDBACK_PERSONAS = (() => {
  const sinFuncion = e => /Could not find the function|PGRST202|does not exist/.test(String(e && e.message));
  const AYUDA = '<details class="caja ayuda"><summary>Qué es esto: Por persona</summary>Alfas y betas: aceptaron que les escribamos al asumir el rol. Marca las buenas ideas para saber a quién recompensar.</details>';
  const botonBuena = c => `<button data-buena="${c.buena_idea ? 0 : 1}" data-id="${esc(c.id)}">${c.buena_idea ? 'Quitar buena idea' : '★ Buena idea'}</button>`;
  function comentario(c) {
    return `<div class="caja" data-id="${esc(c.id)}"><div class="meta"><span class="codigo">${esc(c.juego)}</span> · ${esc(c.tipo)} · versión ${esc(c.version || '?')} · ${fecha(c.creado)} · ${esc(c.estado)}`
      + `${c.estado === 'resuelto' && c.resuelto_version ? ' en ' + esc(c.resuelto_version) : ''}${c.buena_idea ? ' · <b>★ buena idea</b>' : ''}</div>`
      + `<p style="margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(c.texto)}</p>${c.gestion_nota ? `<div class="meta">${esc(c.gestion_nota)}</div>` : ''}`
      + `<div class="accion">${botonBuena(c)}</div></div>`;
  }
  const comentarios = L => (L && L.length ? L.map(comentario).join('') : '<div class="vacio"><b>Sin comentarios</b></div>');
  function tarjeta(p) {
    const u = esc(p.usuario);
    return `<article class="cuenta" data-usuario="${u}"><div class="cab"><span class="codigo">${esc(p.email || 'cuenta ' + p.corto)}</span>`
      + `${(p.roles || []).map(r => `<span class="estado si">${esc(r)}</span>`).join('')}${p.nombre ? `<span class="meta">${esc(p.nombre)}</span>` : ''}</div>`
      + `<div class="meta">${p.total} comentarios · ${p.buenas} buenas ideas · ${p.pendientes} pendientes</div>`
      + `<div class="meta">Juegos: ${esc((p.juegos || []).join(', ') || '—')} · último comentario ${fecha(p.ultimo)}</div>`
      + `<div class="accion"><button data-de="${u}">Ver sus comentarios</button></div><div class="g-comentarios"></div></article>`;
  }
  async function cargar() {
    $('v-aviso').textContent = '';
    try {
      const d = await rpc('gestion_feedback_personas', { p_token: leerToken() });
      const L = (d && d.personas) || [];
      $('v-personas').innerHTML = AYUDA + (L.length ? L.map(tarjeta).join('') : '<div class="vacio"><b>Aún no hay alfas ni betas con comentarios</b></div>');
    } catch (e) { $('v-aviso').textContent = sinFuncion(e) ? 'La función del servidor aún no está aplicada.' : textoError(e); }
  }
  async function abrir(art, usuario) {
    const L = await rpc('gestion_feedback_de', { p_token: leerToken(), p_usuario: usuario });
    art.querySelector('.g-comentarios').innerHTML = comentarios(L);
  }
  async function alPulsar(ev) {
    const b = ev.target.closest('button[data-de], button[data-buena]'); if (!b) return;
    const art = b.closest('article'); b.disabled = true; $('v-aviso').textContent = '';
    try {
      if (b.dataset.buena !== undefined) await rpc('gestion_feedback_buena_idea', { p_token: leerToken(), p_id: Number(b.dataset.id), p_buena: b.dataset.buena === '1' });
      await abrir(art, art.dataset.usuario);
    } catch (e) { $('v-aviso').textContent = sinFuncion(e) ? 'La función del servidor aún no está aplicada.' : textoError(e); }
    finally { b.disabled = false; }   // «Ver sus comentarios» se puede volver a pulsar para refrescar; las cuentas de la tarjeta, con Actualizar
  }
  $('v-personas').onclick = alPulsar;
  const enPersonas = () => $('v-vista').value === 'personas';
  $('v-vista').addEventListener('change', () => { if (enPersonas()) cargar(); });
  $('v-recargar').addEventListener('click', () => { if (enPersonas()) cargar(); });
  return { cargar, tarjeta, comentarios, comentario };
})();
