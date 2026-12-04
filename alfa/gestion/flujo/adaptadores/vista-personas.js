// Fans Of · /gestion · FLUJO · adaptador · VISTA de PERSONAS (tarea 554): pinta la tarjeta «Lo que hizo cada uno» como el boceto aprobado por Pepins:
// un recuadro por persona (tareas hechas esta semana, la pasada y días con movimiento) y las barras de las últimas 8 semanas, rosa Pepins y verde Arkioner.
// Recibe lo que calcula FLUJO.personas.resumen, o null mientras carga, o { error } si no se pudo leer (el resto del Flujo sigue igual). HTML y SVG en texto.
'use strict';
FLUJO.vistaPersonas = (() => {
  const COLOR = Object.freeze({ pepins: '--fl-rosa', arkioner: '--fl-hecho' });
  const NOTA = 'Cuenta las tareas que pasaron a «Hecho» cada semana, según su responsable (lo que hace Claude para cada uno cuenta como suyo). '
    + 'Las horas no se guardan en ningún sitio; lo más cercano son los días con algún movimiento en sus tareas. El historial del tablero empieza a principios de noviembre de 2026.';

  // Cada cuánto va una raya de la escala: como mucho 5 rayas, para que en el móvil no se amontonen
  function pasoDe(max) {
    for (let base = 1; ; base *= 10) {
      const p = [1, 2, 5].map(x => x * base).find(x => max / x <= 5);
      if (p) return p;
    }
  }
  // Las semanas desde la primera con algo (las de antes del historial no dicen nada); como mínimo, esta
  const desdeLaPrimera = semanas => { const i = semanas.findIndex(s => s.pepins || s.arkioner); return semanas.slice(i < 0 ? -1 : i); };
  const veces = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  function recuadro(p, diasSemana, esc) {
    return `<div class="fl-persona"><div class="fl-cara" style="background: var(${COLOR[p.id]})" aria-hidden="true">${esc(p.nombre[0])}</div>`
      + `<div><strong>${esc(p.nombre)}</strong><b>${p.hechas}</b><span>${p.hechas === 1 ? 'tarea hecha' : 'tareas hechas'} esta semana · la pasada, ${p.pasada}</span>`
      + `<span>Con movimiento ${p.dias} de ${veces(diasSemana, 'día', 'días')} de esta semana</span></div></div>`;
  }

  // Las barras de las últimas 8 semanas (desde la primera con algo) en un SVG de `ancho` (más estrecho en el móvil), dos por semana
  function barras(todas, ancho) {
    const semanas = desdeLaPrimera(todas);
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
      s += `<text x="${cx}" y="224" text-anchor="middle" font-size="${estrecho ? 10 : 12}" font-weight="700" fill="var(--fl-suave)">${sem.actual ? 'Esta' : sem.etiqueta}</text>`;
    });
    return `<svg viewBox="0 0 ${W} 240" width="100%" role="img" aria-label="Tareas hechas por cada uno cada semana">${s}</svg>`;
  }
  const leyenda = `<div class="fl-leyenda fl-en-fila"><div><i style="background: var(${COLOR.pepins})"></i>Pepins</div><div><i style="background: var(${COLOR.arkioner})"></i>Arkioner</div></div>`;

  // La tarjeta entera. `p` = FLUJO.personas.resumen(...), null (cargando) o { error: 'texto' }
  function html(p, esc) {
    const cab = '<section class="fl-tarjeta fl-personas"><h2>Lo que hizo cada uno</h2>';
    if (!p) return `${cab}<p class="fl-nota">Cargando lo de cada uno…</p></section>`;
    if (p.error) return `${cab}<p class="fl-nota">No se ha podido leer lo de cada uno: ${esc(p.error)}</p></section>`;
    return `${cab}<div class="fl-gente">${p.gente.map(g => recuadro(g, p.diasSemana, esc)).join('')}</div>`
      + `<div data-fl-barras-personas>${barras(p.semanas, 0)}</div>${leyenda}<p class="fl-nota">${NOTA}</p></section>`;
  }
  // Rehace las barras con el ancho que tienen de verdad
  function ajusta(cont, p) {
    const sitio = cont.querySelector('[data-fl-barras-personas]');
    if (sitio && sitio.clientWidth && p && p.semanas) sitio.innerHTML = barras(p.semanas, sitio.clientWidth);
  }
  return Object.freeze({ html, ajusta, barras, pasoDe, desdeLaPrimera });
})();
