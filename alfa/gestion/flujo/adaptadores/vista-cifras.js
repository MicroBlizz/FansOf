// Fans Of · /gestion · FLUJO · adaptador · VISTA de CIFRAS (tarea 837): pinta la tarjeta «Cifras de cada uno»: por persona sus tareas hechas y abiertas, los días
// medios por tarea, las urgentes y las que llevaron grafo, y debajo los juegos más trabajados con una barra partida verde (Pepins) y roja (Arkioner).
// Recibe lo que calcula FLUJO.cifras.resumen, o null mientras carga, o { error } si no se pudo leer (el resto del Flujo sigue igual). HTML en texto.
'use strict';
FLUJO.vistaCifras = (() => {
  const COLOR = Object.freeze({ pepins: '--fl-hecho', arkioner: '--fl-rojo' });
  const FONDO = Object.freeze({ pepins: '--fl-hecho-f', arkioner: '--fl-rojo-f' });
  const NOTA = 'Hechas y abiertas cuentan todo el tablero según su responsable (siguen el juego elegido). Los días medios van de crear la tarea a pasarla a «Hecho». '
    + 'Urgentes son las hechas con prioridad alta. «Por juego» enseña siempre los más trabajados, con lo de cada uno.';
  const recuadro = (g, esc) => `<div class="fl-duelista" style="background: var(${FONDO[g.id]})"><strong style="color: var(${COLOR[g.id]})">${esc(g.nombre)}</strong>`
    + `<b>${g.hechas}</b><span>hechas · ${g.abiertas} abiertas</span><span>${g.diasMedios} días de media por tarea</span>`
    + `<span>${g.urgentes} urgentes hechas · ${g.conGrafo} con grafo</span></div>`;
  // Una fila por juego: su nombre y la barra partida entre Pepins y Arkioner, tan larga como lo hecho (la del primero ocupa todo el ancho)
  const fila = (j, max, esc, nombreDe) => `<div class="fl-juego"><span class="fl-tit">${esc(nombreDe(j.clave))}</span>`
    + `<span class="fl-juego-barra" style="width: ${Math.round(100 * j.total / max)}%"><i style="flex: ${j.pepins}; background: var(${COLOR.pepins})"></i>`
    + `<i style="flex: ${j.arkioner}; background: var(${COLOR.arkioner})"></i></span><b>${j.pepins} · ${j.arkioner}</b></div>`;
  // La tarjeta entera. `c` = FLUJO.cifras.resumen(...), null (cargando) o { error: 'texto' }; `nombreDe(clave)` = el nombre del juego
  function html(c, esc, nombreDe) {
    const cab = '<section class="fl-tarjeta fl-cifras"><h2>Cifras de cada uno</h2>';
    if (!c) return `${cab}<p class="fl-nota">Cargando las cifras…</p></section>`;
    if (c.error) return `${cab}<p class="fl-nota">No se han podido leer las cifras: ${esc(c.error)}</p></section>`;
    const juegos = c.juegos.length ? `<h3>Por juego (hechas: Pepins · Arkioner)</h3><div class="fl-lista">${c.juegos.map(j => fila(j, c.max, esc, nombreDe)).join('')}</div>` : '';
    return `${cab}<div class="fl-gente">${c.gente.map(g => recuadro(g, esc)).join('')}</div>${juegos}<p class="fl-nota">${NOTA}</p></section>`;
  }
  return Object.freeze({ html });
})();
