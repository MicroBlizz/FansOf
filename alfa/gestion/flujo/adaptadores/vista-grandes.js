// Fans Of · /gestion · FLUJO · adaptador · VISTA de GRANDES (tarea 593): pinta la tarjeta «Las tareas más grandes» con el diseño que eligió Pepins
// (barras): arriba un recuadro por persona con sus pasos y tareas, y debajo las tareas con más pasos, cada una con una barra tan larga como sus
// pasos, verde si es de Pepins y roja si es de Arkioner (los colores de «Lo que hizo cada uno»). Tocar una abre la tarea en el Tablero.
// Recibe lo que calcula FLUJO.grandes.resumen, o null mientras carga, o { error } si no se pudo leer (el resto del Flujo sigue igual). HTML en texto.
'use strict';
FLUJO.vistaGrandes = (() => {
  const COLOR = Object.freeze({ pepins: '--fl-hecho', arkioner: '--fl-rojo', '': '--fl-rosa' });
  const FONDO = Object.freeze({ pepins: '--fl-hecho-f', arkioner: '--fl-rojo-f' });
  const NOMBRE = Object.freeze({ pepins: 'Pepins', arkioner: 'Arkioner', '': 'Sin responsable' });
  const NOTA = 'Tareas hechas con grafo, de la que más pasos (nodos) tiene a la que menos. Cada una cuenta para su responsable. Toca una para abrirla en el Tablero.';
  const veces = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  const recuadro = g => `<div class="fl-grande-total" style="background: var(${FONDO[g.id]})"><b>${g.pasos}</b>`
    + `<span>${g.pasos === 1 ? 'paso' : 'pasos'} de ${NOMBRE[g.id]} en ${veces(g.tareas, 'tarea', 'tareas')}</span></div>`;
  // Una fila: el puesto, el nombre y la barra (como mínimo lo justo para que quepan el nombre de la persona y la cifra)
  const fila = (t, max, esc, enlace) => `<a class="fl-grande" href="${esc(enlace(t.id))}"><span class="fl-puesto">${t.puesto}</span>`
    + `<span class="fl-tit">${esc(t.nombre)}</span><span class="fl-grande-barra" style="width: ${Math.round(100 * t.nodos / max)}%; background: var(${COLOR[t.responsable]})">`
    + `<span>${NOMBRE[t.responsable]}</span><span>${t.nodos}</span></span></a>`;

  // La tarjeta entera. `g` = FLUJO.grandes.resumen(...), null (cargando) o { error: 'texto' }; `enlace(id)` = el enlace de la tarea en el Tablero
  function html(g, esc, enlace) {
    const cab = '<section class="fl-tarjeta fl-grandes"><h2>Las tareas más grandes</h2>';
    if (!g) return `${cab}<p class="fl-nota">Cargando las tareas más grandes…</p></section>`;
    if (g.error) return `${cab}<p class="fl-nota">No se han podido leer las tareas más grandes: ${esc(g.error)}</p></section>`;
    if (!g.ranking.length) return `${cab}<p class="fl-nota">Aún no hay tareas hechas con grafo aquí.</p></section>`;
    return `${cab}<div class="fl-grandes-totales">${g.gente.map(recuadro).join('')}</div>`
      + `<div class="fl-lista">${g.ranking.map(t => fila(t, g.max, esc, enlace)).join('')}</div><p class="fl-nota">${NOTA}</p></section>`;
  }
  return Object.freeze({ html });
})();
