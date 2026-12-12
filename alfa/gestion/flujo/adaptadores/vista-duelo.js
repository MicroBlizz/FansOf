// Fans Of · /gestion · FLUJO · adaptador · VISTA del DUELO (tarea 837): pinta la tarjeta «El duelo de la semana»: una barra partida (verde Pepins, rojo Arkioner)
// con el marcador y quién va por delante, y debajo, por persona, su ritmo contra la semana pasada, su racha de días, su récord y su tarea estrella.
// Recibe lo que calcula FLUJO.duelo.resumen, o null mientras carga, o { error } si no se pudo leer (el resto del Flujo sigue igual). HTML en texto.
'use strict';
FLUJO.vistaDuelo = (() => {
  const COLOR = Object.freeze({ pepins: '--fl-hecho', arkioner: '--fl-rojo' });
  const FONDO = Object.freeze({ pepins: '--fl-hecho-f', arkioner: '--fl-rojo-f' });
  const NOTA = 'Tareas que pasaron a «Hecho» esta semana según su responsable. El ritmo compara con la semana pasada hasta el mismo día; la racha son los días seguidos '
    + 'con alguna tarea hecha (hoy no la rompe hasta que acabe); el récord es la mejor semana de cada uno; la tarea estrella, la de más pasos que cerró esta semana.';
  const veces = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  const titular = d => {
    if (!d.total) return 'Esta semana aún no hay tareas hechas';
    if (!d.lider) return 'Empate esta semana';
    return `${d.gente.find(g => g.id === d.lider).nombre} va por delante`;
  };
  const ritmo = g => (g.delta > 0 ? `▲ ${g.delta} más que la semana pasada` : g.delta < 0 ? `▼ ${-g.delta} menos que la semana pasada` : '= igual que la semana pasada');
  // Un recuadro por persona: sus cuatro datos, uno por línea
  function recuadro(g, esc) {
    const star = g.estrella ? `<span>Tarea estrella: ${esc(g.estrella.nombre)} (${veces(g.estrella.nodos, 'paso', 'pasos')})</span>` : '<span>Tarea estrella: ninguna con grafo aún</span>';
    return `<div class="fl-duelista" style="background: var(${FONDO[g.id]})"><strong style="color: var(${COLOR[g.id]})">${esc(g.nombre)}</strong>`
      + `<b>${g.semana}</b><span>${g.semana === 1 ? 'tarea hecha' : 'tareas hechas'} esta semana</span><span>${ritmo(g)}</span>`
      + `<span>Racha: ${veces(g.racha, 'día', 'días')} seguidos</span>`
      + `<span>Récord: ${veces(g.record, 'tarea', 'tareas')} en una semana${g.esRecord ? ' · ¡récord igualado o batido!' : ''}</span>${star}</div>`;
  }
  // La tarjeta entera. `d` = FLUJO.duelo.resumen(...), null (cargando) o { error: 'texto' }
  function html(d, esc) {
    const cab = '<section class="fl-tarjeta fl-duelo"><h2>El duelo de la semana</h2>';
    if (!d) return `${cab}<p class="fl-nota">Cargando el duelo…</p></section>`;
    if (d.error) return `${cab}<p class="fl-nota">No se ha podido leer el duelo: ${esc(d.error)}</p></section>`;
    const [a, b] = d.gente;
    return `${cab}<div class="fl-marcador" role="img" aria-label="${esc(`${a.nombre} ${a.semana}, ${b.nombre} ${b.semana}`)}">`
      + `<div style="width: ${d.pctPepins}%; background: var(${COLOR.pepins})"></div><div style="width: ${100 - d.pctPepins}%; background: var(${COLOR.arkioner})"></div></div>`
      + `<p class="fl-titular">${esc(a.nombre)} ${a.semana} · ${esc(b.nombre)} ${b.semana} — ${esc(titular(d))}</p>`
      + `<div class="fl-gente">${d.gente.map(g => recuadro(g, esc)).join('')}</div><p class="fl-nota">${NOTA}</p></section>`;
  }
  return Object.freeze({ html });
})();
