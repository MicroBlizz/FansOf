// Fans Of · /gestion · MONITOR · principal: la COMPOSICIÓN. Crea el repositorio de la monitorización y el del tablero con el `rpc` de la página, los casos de uso y la pantalla, y apunta la pestaña
// «Monitorización» en Jugadores. Es el único archivo de la sección que conoce a la vez la página, el servidor y la pantalla. Usa de gestion/index.html: rpc(), leerToken(), esc(), textoError() y $(); de nav.js, GESTION_NAV.seccion y nombreDe.
'use strict';
(() => {
  const casos = MONITOR.casos({ repositorio: MONITOR.repositorio({ rpc, leerToken }), tablero: TABLERO.repositorioServidor({ rpc, leerToken }), ahora: () => new Date() });
  const est = { filas: [], datos: {}, tareas: [], abierto: null, ocupado: false, serie: {}, tramo: null };   // serie: la pestaña de cada juego; tramo: el cuadrito elegido
  const aviso = texto => { $('mo-aviso').textContent = texto || ''; };
  const pinta = () => { $('mo-lista').innerHTML = MONITOR.vista.lista(est.filas, { ...est, nombre: GESTION_NAV.nombreDe }, esc); };

  async function cargar() {
    aviso(''); const r = await casos.cargar();
    if (!r.ok) { aviso(MONITOR.vista.mensaje(r, textoError)); return; }
    Object.assign(est, r.valor);
    if (r.valor.sinTareas) aviso('No se han podido leer las tareas del tablero: no se sabrá cuáles ya existen.');
    pinta();
  }
  // «Mandar a refinar» de una fila: `clave` es «juego|tramo» (tramo vacío = los fallos del juego)
  async function refinar(clave) {
    const [juego, tramo] = clave.split('|'), fila = est.filas.find(f => f.juego === juego);
    const v = fila && (tramo ? fila.tramos.find(t => t.tramo === tramo) : fila.fallos);
    if (!v || est.ocupado) return;
    est.ocupado = true; aviso(''); pinta();
    const r = await casos.mandarARefinar(juego, v);
    est.ocupado = false;
    if (!r.ok) aviso(r.error === 'rechazada' ? 'El tablero ha rechazado la tarea (' + r.datos.motivo + ').' : MONITOR.vista.mensaje(r, textoError));
    else {
      est.tareas = [...est.tareas, r.valor.tarea];
      if (!r.valor.movida) aviso('La tarea se creó pero se quedó en Ideas: muévela a «En refinamiento» desde el tablero.');
    }
    pinta();
  }
  $('mo-lista').addEventListener('click', ev => {
    const j = ev.target.closest('[data-juego]'), b = ev.target.closest('[data-refinar]'), s = ev.target.closest('[data-serie]'), t = ev.target.closest('[data-tramo]');
    if (b) refinar(b.dataset.refinar);
    else if (s) { const [juego, serie] = s.dataset.serie.split('|'); est.serie = { ...est.serie, [juego]: serie }; est.tramo = null; pinta(); }
    else if (t) { est.tramo = est.tramo === t.dataset.tramo ? null : t.dataset.tramo; pinta(); }
    else if (j) { est.abierto = est.abierto === j.dataset.juego ? null : j.dataset.juego; est.tramo = null; pinta(); }
  });
  $('mo-estilo').textContent = MONITOR.vista.ESTILO;
  GESTION_NAV.seccion({ id: 'monitor', pan: 'pan-monitor', etiqueta: 'Monitorización', orden: 4.5, cargar });
})();
