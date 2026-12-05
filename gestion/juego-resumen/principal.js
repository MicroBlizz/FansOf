// Fans Of · /gestion · RESUMEN de cada juego (tarea 551, ADR 291): la primera pestaña de un juego, con tarjetas de lo suyo (reportes de prueba, tareas,
// comentarios, flags y rendimiento) como las de Inicio. Lee lo mismo que esas pestañas, cada cosa por su lado para que un fallo no tape lo demás;
// las tarjetas las decide GESTION_JUEGO_RESUMEN. Tocar una lleva a su pestaña: las del juego (reportes, rendimiento) o la común ya filtrada por él.
// Usa lo de gestion/index.html: rpc(), leerToken(), esc() y $(); el aspecto, el de Inicio (inicio/inicio.css).
'use strict';
(() => {
  const PAN = 'pan-juego';
  let juego = null, ultimas = [];
  const lee = (nombre, args) => rpc(nombre, Object.assign({ p_token: leerToken() }, args)).catch(e => { console.warn('Resumen: no se ha podido leer ' + nombre + ' (' + e.message + ')'); return null; });

  async function datos(id) {
    const [reportes, tareas, feedback, votos, flags, rend] = await Promise.all([
      lee('gestion_reportes_prueba', { p_juego: id, p_estado: 'pendiente', p_dias: 90 }), lee('gestion_tareas'), lee('gestion_feedback'), lee('gestion_votos'),
      lee('gestion_flags'), lee('gestion_rendimiento')]);
    return { reportes, tareas: tareas && (tareas.tareas || []), feedback, votos, flags, rendimiento: rend && (rend.filas || []) };
  }
  const tarjeta = (t, i) => `<button type="button" class="in-tarjeta in-${t.id}" data-i="${i}">`
    + `<b class="in-n">${t.n === null ? '?' : t.n}</b><span class="in-txt"><b>${esc(t.titulo)}</b>${t.detalle ? `<small>${esc(t.detalle)}</small>` : ''}</span><span class="in-flecha" aria-hidden="true">›</span></button>`;

  async function cargar(id) {
    const pan = $(PAN);
    if (juego !== id) { ultimas = []; pan.innerHTML = '<div class="caja ayuda">Cargando…</div>'; }
    juego = id;
    const d = await datos(id);
    if (juego !== id) return;   // se cambió de juego mientras se leía
    ultimas = GESTION_JUEGO_RESUMEN.tarjetas(d, id);
    pan.innerHTML = `<div class="in-lista">${ultimas.map(tarjeta).join('')}</div>`;
  }
  // Cada tarjeta, a su pestaña: las del juego dentro del juego; las comunes, filtradas por él
  const IR = {
    pruebas: id => GESTION_NAV.ir(id, 'pruebas'),
    rendimiento: id => GESTION_NAV.ir(id, 'rendimiento'),
    tablero: id => GESTION_NAV.abreFiltrada('tablero', id),
    flags: id => GESTION_NAV.abreFiltrada('flags', id),
    votos: id => { GESTION_NAV.ir('global', 'votos'); const s = $('v-juego'); if (s) { s.value = id; s.dispatchEvent(new Event('change')); } },
  };
  $(PAN).addEventListener('click', ev => {
    const b = ev.target.closest('button[data-i]'); if (!b) return;
    const t = ultimas[Number(b.dataset.i)]; if (t && IR[t.ir]) IR[t.ir](juego);
  });
  GESTION_NAV.seccion({ id: 'resumen', pan: PAN, juego: '*', etiqueta: 'Resumen', orden: 0, cargar: id => cargar(id) });   // en todos los juegos (nav.js)
})();
