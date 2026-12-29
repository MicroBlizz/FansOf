// Fans Of · /gestion · INICIO (tarea 551, ADR 291): la primera pantalla, con lo que te espera hoy. Lee lo mismo que las otras pestañas (tablero, SQL,
// solicitudes de beta, reportes de prueba, comentarios y la publicación diaria), cada cosa por su lado para que un fallo no tape lo demás, y pinta las tarjetas que decide
// GESTION_INICIO_RESUMEN. Tocar una lleva a su pestaña. Encima, el saludo con el nombre del tablero (pepins → Daniel, arkioner → Rafael) y el marcador de la publicación diaria
// (tarea 1042): una línea bajo el saludo o, si va mal, la primera tarjeta.
'use strict';
(() => {
  const PAN = 'pan-inicio';
  const NOMBRES = { pepins: 'Daniel', arkioner: 'Rafael' };
  const SECCIONES = [['tuyo', 'Te esperan a ti'], ['novedad', 'Novedades']];
  let ultimas = [];
  let lecturaNav = null;   // lo último que dijo la ronda de navegadores, para su detalle
  let lecturaPub = null, webPub = null, marca = null;   // la publicación diaria: lo leído y lo que dice su marcador
  const lee = (nombre, args) => rpc(nombre, Object.assign({ p_token: leerToken() }, args)).catch(e => { console.warn('Inicio: no se ha podido leer ' + nombre + ' (' + e.message + ')'); return null; });

  async function datos() {
    const [tareas, reacciones, sqlEstado, betas, reportes, feedback, votos, navegadores, publicacion, web] = await Promise.all([
      lee('gestion_tareas'), lee('gestion_tarea_reacciones'), lee('gestion_sql_estado'), lee('gestion_solicitudes_beta'),
      lee('gestion_reportes_prueba', { p_estado: 'pendiente', p_dias: 90 }), lee('gestion_feedback'), lee('gestion_votos'), lee('gestion_navegadores_ronda'),
      lee('gestion_publicacion'), GESTION_INICIO_MARCADOR.leeRelease()]);
    return { tareas: tareas && (tareas.tareas || []), yo: (reacciones && reacciones.quien) || null, sql: sqlEstado, betas, reportes, feedback, votos, navegadores, publicacion, web };
  }
  const tarjeta = (t, i) => `<button type="button" class="in-tarjeta in-${t.id}" data-i="${i}">`
    + `<b class="in-n">${t.n === null ? '?' : (t.marca || t.n)}</b><span class="in-txt"><b>${esc(t.titulo)}</b>${t.detalle ? `<small>${esc(t.detalle)}</small>` : ''}</span><span class="in-flecha" aria-hidden="true">›</span></button>`;
  // El marcador que va mal sube a las tarjetas, delante de todo; si no, se queda en su línea bajo el saludo
  const tarjetaPublicacion = m => ({ id: 'publicacion', grupo: 'tuyo', n: 1, marca: '!', titulo: m.titulo, detalle: m.detalle });
  function html(L, yo) {
    const hola = `<h2 class="in-hola">Hola${NOMBRES[yo] ? ', ' + NOMBRES[yo] : ''}</h2>` + (marca.tono === 'mal' ? '' : GESTION_INICIO_MARCADOR.linea(marca));
    if (!L.length) return hola + '<div class="vacio"><b>Todo al día</b>No hay nada esperándote ni novedades sin mirar.</div>';
    return hola + SECCIONES.map(([g, titulo]) => {
      const de = L.map((t, i) => [t, i]).filter(([t]) => t.grupo === g);
      return de.length ? `<h3 class="in-sec">${titulo}</h3><div class="in-lista">${de.map(([t, i]) => tarjeta(t, i)).join('')}</div>` : '';
    }).join('');
  }
  async function cargar() {
    const pan = document.getElementById(PAN);
    if (!ultimas.length) pan.innerHTML = '<div class="caja ayuda">Cargando…</div>';
    const d = await datos();
    // Semaforín (cola-mascota.js) usa este mismo tablero en vez de pedirlo él: cero llamadas de más (Pepins, 05-12)
    if (d.tareas) document.dispatchEvent(new CustomEvent('gestion-tablero', { detail: { tareas: d.tareas, yo: d.yo } }));
    const nombre = j => GESTION_NAV.nombreDe(j);
    lecturaNav = d.navegadores;
    const aviso = GESTION_INICIO_NAVEGADORES.tarjeta(d.navegadores, nombre);   // el aviso va arriba del todo
    lecturaPub = d.publicacion; webPub = d.web;
    marca = GESTION_INICIO_PUBLICACION.marcador(lecturaPub, webPub);
    const publicacion = marca.tono === 'mal' ? tarjetaPublicacion(marca) : null;
    ultimas = [publicacion, aviso].filter(Boolean).concat(GESTION_INICIO_RESUMEN.tarjetas(d, nombre));
    pan.innerHTML = html(ultimas, d.yo);
  }
  const abrePublicacion = () => GESTION_INICIO_MARCADOR.abre(GESTION_INICIO_PUBLICACION.detalle(lecturaPub, webPub));
  document.getElementById(PAN).addEventListener('click', ev => {
    if (ev.target.closest('button[data-pub]')) { abrePublicacion(); return; }
    const b = ev.target.closest('button[data-i]'); if (!b) return;
    const t = ultimas[Number(b.dataset.i)]; if (!t) return;
    if (t.id === 'publicacion') { abrePublicacion(); return; }
    if (t.id === 'navegadores') { if (t.abre) GESTION_INICIO_DETALLE.abre(GESTION_INICIO_NAVEGADORES.detalle(lecturaNav, j => GESTION_NAV.nombreDe(j))); return; }
    GESTION_NAV.ir(t.ir[0], t.ir[1]);
  });
  GESTION_NAV.seccion({ id: 'inicio', pan: PAN, etiqueta: 'Inicio', orden: 0, grupo: 'inicio', cargar });
})();
