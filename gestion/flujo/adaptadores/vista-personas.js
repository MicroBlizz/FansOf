// Fans Of · /gestion · FLUJO · adaptador · VISTA de PERSONAS (tareas 554 y 564): pinta la tarjeta «Lo que hizo cada uno»: el selector de periodo
// (días, semanas, meses o años), un recuadro por persona (tareas hechas en este tramo, el anterior y días con movimiento) y las barras de cada tramo,
// verde Pepins y rojo Arkioner (los eligió Pepins). Recibe lo que calcula FLUJO.personas.resumen, o null mientras carga, o { error } si no se pudo leer
// (el resto del Flujo sigue igual). HTML y SVG en texto.
'use strict';
FLUJO.vistaPersonas = (() => {
  const COLOR = Object.freeze({ pepins: '--fl-hecho', arkioner: '--fl-rojo' });
  // Lo que cambia según el periodo: el botón, cómo se dice este tramo y el anterior, y de qué son los días con movimiento
  const TEXTOS = Object.freeze({
    dia: Object.freeze({ boton: 'Días', este: 'hoy', anterior: 'ayer' }),
    semana: Object.freeze({ boton: 'Semanas', este: 'esta semana', anterior: 'la pasada' }),
    mes: Object.freeze({ boton: 'Meses', este: 'este mes', anterior: 'el pasado' }),
    anio: Object.freeze({ boton: 'Años', este: 'este año', anterior: 'el pasado' }),
  });
  const NOTA = 'Cuenta las tareas que pasaron a «Hecho», según su responsable (lo que hace Claude para cada uno cuenta como suyo). '
    + 'Las horas no se guardan en ningún sitio; lo más cercano son los días con algún movimiento en sus tareas. El historial del tablero empieza a principios de noviembre de 2026.';

  // Cada cuánto va una raya de la escala: como mucho 5 rayas, para que en el móvil no se amontonen
  function pasoDe(max) {
    for (let base = 1; ; base *= 10) {
      const p = [1, 2, 5].map(x => x * base).find(x => max / x <= 5);
      if (p) return p;
    }
  }
  // Los tramos desde el primero con algo (los de antes del historial no dicen nada); como mínimo, el actual
  const desdeLaPrimera = tramos => { const i = tramos.findIndex(s => s.pepins || s.arkioner); return tramos.slice(i < 0 ? -1 : i); };
  const veces = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  // Días con movimiento: por días basta con decir si hoy hubo; en lo demás, cuántos de los que lleva el tramo
  const movimiento = (p, periodo, diasLleva) => (periodo === 'dia' ? (p.dias ? 'Hoy con movimiento' : 'Hoy sin movimiento')
    : `Con movimiento ${p.dias} de ${veces(diasLleva, 'día', 'días')} de ${TEXTOS[periodo].este}`);
  function recuadro(p, periodo, diasLleva, esc, extra = '') {
    const t = TEXTOS[periodo];
    return `<div class="fl-persona"><div class="fl-cara" style="background: var(${COLOR[p.id]})" aria-hidden="true">${esc(p.nombre[0])}</div>`
      + `<div><strong>${esc(p.nombre)}</strong><b>${p.hechas}</b><span>${p.hechas === 1 ? 'tarea hecha' : 'tareas hechas'} ${t.este} · ${t.anterior}, ${p.pasada}</span>`
      + `<span>${movimiento(p, periodo, diasLleva)}</span></div></div>${extra}`;
  }
  // El desplegable de tareas hechas de una persona (`l` = FLUJO.hechas.resumen(...)[id]); sin nada, no hay desplegable
  function desplegable(id, l, esc, enlace, nombreDe) {
    if (!l || !l.total) return '';
    const dias = l.dias.map(d => `<div class="fl-hecha-dia">${esc(d.etiqueta)}</div>` + d.tareas.map(t => `<a class="fl-hecha" href="${esc(enlace(t.id))}"><i>#${t.id}</i><s>${esc(t.nombre)}</s>`
      + `<small>${esc(nombreDe(t.juego))} · ${t.hora}${t.nodos ? ' · con grafo' : ''}</small></a>`).join('')).join('');
    return `<details class="fl-hechas fl-hechas-${id}"><summary>${veces(l.total, 'tarea hecha', 'tareas hechas')}: ver cuáles</summary>${dias}</details>`;
  }
  // Los botones del periodo, con el elegido marcado
  const selector = periodo => '<div class="fl-filtro fl-periodo" role="group" aria-label="Ver por">'
    + FLUJO.personas.ORDEN.map(id => `<button type="button" data-fl-periodo="${id}" aria-pressed="${id === periodo}">${TEXTOS[id].boton}</button>`).join('') + '</div>';

  // Las barras de cada tramo (desde el primero con algo) en un SVG de `ancho` (más estrecho en el móvil), dos por tramo; `actual` = cómo se llama el de ahora
  function barras(todos, ancho, actual = 'Esta') {
    const semanas = desdeLaPrimera(todos);
    const W = ancho && ancho < 480 ? 340 : 560, estrecho = W < 480;
    const max = Math.max(1, ...semanas.flatMap(s => [s.pepins, s.arkioner])), alto = 170, base = 200, bloque = (W - 40) / semanas.length;
    const barra = Math.min(estrecho ? 14 : 24, bloque / 2 - 4), paso = pasoDe(max);
    let s = '';
    for (let v = 0; v <= max; v += paso) {
      const y = base - alto * v / max;
      s += `<line x1="40" x2="${W - 4}" y1="${y}" y2="${y}" stroke="var(--fl-linea)" stroke-width="1"/><text x="34" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--fl-suave)">${v}</text>`;
    }
    semanas.forEach((sem, i) => {
      const cx = 40 + bloque * i + bloque / 2;
      ['pepins', 'arkioner'].forEach((id, j) => {
        const n = sem[id], h = Math.max(n ? 3 : 0, alto * n / max), x = cx - barra - 2 + j * (barra + 4);
        s += `<rect x="${x}" y="${base - h}" width="${barra}" height="${h}" rx="${estrecho ? 4 : 6}" fill="var(${COLOR[id]})"/>`;
        if (n) s += `<text x="${x + barra / 2}" y="${base - h - 5}" text-anchor="middle" font-size="${estrecho ? 10 : 12}" font-weight="800" fill="var(--fl-fg)">${n}</text>`;
      });
      s += `<text x="${cx}" y="224" text-anchor="middle" font-size="${estrecho ? 10 : 12}" font-weight="700" fill="var(--fl-suave)">${sem.actual ? actual : sem.etiqueta}</text>`;
    });
    return `<svg viewBox="0 0 ${W} 240" width="100%" role="img" aria-label="Tareas hechas por cada uno">${s}</svg>`;
  }
  const leyenda = `<div class="fl-leyenda fl-en-fila"><div><i style="background: var(${COLOR.pepins})"></i>Pepins</div><div><i style="background: var(${COLOR.arkioner})"></i>Arkioner</div></div>`;

  // La tarjeta entera. `p` = FLUJO.personas.resumen(...), null (cargando) o { error: 'texto' }
  function html(p, esc, enlace = () => '#', nombreDe = k => k) {
    const cab = '<section class="fl-tarjeta fl-personas"><div class="fl-personas-cab"><h2>Lo que hizo cada uno</h2>';
    if (!p) return `${cab}</div><p class="fl-nota">Cargando lo de cada uno…</p></section>`;
    if (p.error) return `${cab}</div><p class="fl-nota">No se ha podido leer lo de cada uno: ${esc(p.error)}</p></section>`;
    const periodo = FLUJO.personas.periodoDe(p.periodo);
    return `${cab}${selector(periodo)}</div><div class="fl-gente">${p.gente.map(g => `<div class="fl-bloque">${recuadro(g, periodo, p.diasLleva, esc, desplegable(g.id, p.hechas && p.hechas[g.id], esc, enlace, nombreDe))}</div>`).join('')}</div>`
      + `<div data-fl-barras-personas>${barras(p.tramos, 0, p.actual)}</div>${leyenda}<p class="fl-nota">${NOTA}</p></section>`;
  }
  // Rehace las barras con el ancho que tienen de verdad
  function ajusta(cont, p) {
    const sitio = cont.querySelector('[data-fl-barras-personas]');
    if (sitio && sitio.clientWidth && p && p.tramos) sitio.innerHTML = barras(p.tramos, sitio.clientWidth, p.actual);
  }
  return Object.freeze({ html, ajusta, barras, pasoDe, desdeLaPrimera });
})();
