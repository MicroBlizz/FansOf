// Fans Of · /gestion · MONITOR · adaptador · VISTA: el HTML de la sección (una función por trozo, todas puras: datos dentro, texto fuera). Arriba una fila por juego con dos pastillas
// (Fallos y Dificultad); al abrir un juego, sus tramos, sus raros y sus errores por versión. Los colores salen de las variables de gestion.css (ok, debil, clara, suave). `esc` es el de la página.
// Cada fila ámbar o roja lleva «Mandar a refinar», o «Ver tarea N» si ya hay una abierta (MONITOR.tareaAbierta). Dentro de un juego: arriba lo que va mal, luego un mapa de
// cuadritos por serie (pestañas Normal, Difícil…; `o.serie[juego]` y `o.tramo` los elige la pantalla) y plegados los fallos, errores y raros (abiertos si piden ayuda).
'use strict';
MONITOR.vista = (() => {
  const ETIQUETA = { verde: 'Bien', ambar: 'Ojo', rojo: 'Mal', gris: 'Sin datos' };
  const dia = x => String(x || '').slice(0, 10) || '—';
  const num = n => Number(n || 0).toLocaleString('es-ES');
  const pct = m => (m ? `${MONITOR.pct(m.tasa)} %` : '—');
  const pctAband = m => (m ? `${MONITOR.pct(m.abandono)} %` : '—');
  const pctPagando = m => (m && m.pagando != null ? `${MONITOR.pct(m.pagando)} %` : '—');
  const porJugador = m => (m && m.porJugador != null ? m.porJugador.toLocaleString('es-ES', { maximumFractionDigits: 1 }) : '—');
  const decimal = n => (n == null ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 }));   // las medias de sobran y quedan (null: aún sin datos)
  const pastilla = (etiqueta, v, esc) => `<span class="mo-past mo-${esc(v.color)}"><b>${esc(etiqueta)}</b> ${esc(ETIQUETA[v.color])}: ${esc(v.motivo)}</span>`;
  const pideAyuda = v => v.color === 'ambar' || v.color === 'rojo';
  const TOPE_ARRIBA = 5;   // los peores que se ven arriba; el resto, en el mapa

  // El botón de una fila: nada si va bien, «Ver tarea N» si ya hay una, «Mandar a refinar» si no. `tramo` vacío = los fallos del juego
  function boton(juego, tramo, v, tareas, esc, ocupado) {
    if (!pideAyuda(v)) return '';
    const t = MONITOR.tareaAbierta(tareas, juego, tramo || 'fallos');
    if (t) return `<a class="mo-boton" href="?seccion=tablero&amp;tarea=${esc(t.id)}">Ver tarea ${esc(t.id)}</a>`;
    return `<button type="button" class="mo-boton fuerte" data-refinar="${esc(juego)}|${esc(tramo)}"${ocupado ? ' disabled' : ''}>Mandar a refinar</button>`;
  }

  // Un tramo en la lista: nombre, intentos, victorias / derrotas (los abandonos van aparte, en %), % que gana a la primera, % de victorias pagando toques, % que abandona, toques que sobran al ganar y pops que quedan al perder (medias), su color con el motivo y el botón; los grises, atenuados
  function tramo(juego, t, tareas, esc, ocupado) {
    return `<li class="mo-tramo mo-fila-${esc(t.color)}"><b class="mo-tn">${esc(t.tramo)}</b>`
      + `<span class="mo-cifra"><i>Intentos</i>${num(t.intentos)}</span><span class="mo-cifra"><i>Gana / pierde</i>${num(t.ganados)} / ${num(t.perdidos)}</span><span class="mo-cifra"><i>Gana a la primera</i>${pct(t.medidas)}</span><span class="mo-cifra"><i>Gana pagando</i>${pctPagando(t.medidas)}</span>`
      + `<span class="mo-cifra"><i>Abandona</i>${pctAband(t.medidas)}</span>`
      + `<span class="mo-cifra"><i>Intentos por jugador</i>${porJugador(t.medidas)}</span>`
      + `<span class="mo-cifra"><i>Toques que sobran al ganar</i>${decimal(t.sobran_media)}</span><span class="mo-cifra"><i>Pops que quedan al perder</i>${decimal(t.quedan_media)}</span>`
      + `<span class="mo-motivo">${pastilla('', t, esc)}</span>${boton(juego, t.tramo, t, tareas, esc, ocupado)}</li>`;
  }

  // Raros del juego (agrupados por nombre y versión), el más repetido primero
  function raros(lista, esc) {
    if (!lista.length) return '<p class="mo-vacio">Ningún raro en este periodo.</p>';
    const filas = [...lista].sort((a, b) => b.veces - a.veces).map(r => `<li><b>${esc(r.nombre)}</b> · ${num(r.veces)} · versión ${esc(r.version)} · ${esc(dia(r.ultimo))}`
      + (r.detalle ? `<br><span class="mo-detalle">${esc(r.detalle)}</span>` : '') + '</li>');
    return `<ul class="mo-lista">${filas.join('')}</ul>`;
  }

  // Errores por versión: los del periodo sumados, con el día que se vio por primera vez y marcando la más nueva
  function errores(lista, versiones, esc) {
    if (!lista.length) return '<p class="mo-vacio">Ningún error en este periodo.</p>';
    const porVersion = new Map();
    for (const e of lista) {
      const a = porVersion.get(e.version) || { version: e.version, veces: 0, ultimo: '' };
      porVersion.set(e.version, { ...a, veces: a.veces + e.veces, ultimo: e.dia > a.ultimo ? e.dia : a.ultimo });
    }
    const nueva = MONITOR.versionNueva(versiones);
    const filas = [...porVersion.values()].sort((a, b) => MONITOR.compararNatural(b.version, a.version)).map(v => {
      const visto = versiones.find(x => x.version === v.version);
      return `<li><b>${esc(v.version)}</b>${nueva && nueva.version === v.version ? ' <span class="mo-nueva">la más nueva</span>' : ''} · ${num(v.veces)} errores`
        + ` · último ${esc(dia(v.ultimo))}${visto ? ` · vista desde ${esc(dia(visto.primero))}` : ''}</li>`;
    });
    return `<ul class="mo-lista">${filas.join('')}</ul>`;
  }

  // Las pestañas de series (Normal, Difícil…) con cuántos tramos tiene cada una y cuántos piden atención
  function pestanas(juego, series, actual, esc) {
    return '<div class="mo-tabs" role="tablist">' + series.map(s => `<button type="button" role="tab" class="mo-tab${s.serie === actual ? ' sel' : ''}" aria-selected="${s.serie === actual}"`
      + ` data-serie="${esc(juego)}|${esc(s.serie)}">${esc(s.titulo)} <span class="mo-n">${num(s.tramos.length)}</span>${s.mal ? ` <span class="mo-mal">${num(s.mal)}</span>` : ''}</button>`).join('') + '</div>';
  }
  // El mapa de una serie: un cuadrito de color por tramo; el elegido, marcado, y su tarjeta debajo
  function mapa(juego, serie, elegido, tareas, esc, ocupado) {
    const cuadros = serie.tramos.map(t => `<button type="button" class="mo-c mo-c-${esc(t.color)}${t.tramo === elegido ? ' sel' : ''}" data-tramo="${esc(t.tramo)}"`
      + ` title="${esc(t.tramo)}: ${esc(t.motivo)}" aria-label="${esc(t.tramo)}: ${esc(ETIQUETA[t.color])}, ${esc(t.motivo)}">${esc(t.corto)}</button>`).join('');
    const sel = serie.tramos.find(t => t.tramo === elegido);
    return `<div class="mo-mapa">${cuadros}</div><p class="mo-leyenda"><span class="mo-c-rojo">■</span> Mal · <span class="mo-c-ambar">■</span> Ojo · <span class="mo-c-verde">■</span> Bien · <span class="mo-c-gris">■</span> Pocos datos · Toca uno para ver sus cifras</p>`
      + (sel ? `<ul class="mo-lista">${tramo(juego, sel, tareas, esc, ocupado)}</ul>` : '');
  }
  // Lo de dentro de un juego abierto: primero lo que va mal, luego el mapa por series y al final, plegados si van bien, los fallos, errores y raros
  function detalle(fila, datos, tareas, esc, ocupado, o = {}) {
    const de = k => (datos[k] || []).filter(x => x.juego === fila.juego);
    const mal = MONITOR.problemas(fila.tramos), series = MONITOR.series(fila.tramos);
    const pedida = o.serie && o.serie[fila.juego], actual = series.find(s => s.serie === pedida) || series.find(s => s.mal) || series[0];
    const resto = mal.length - TOPE_ARRIBA;
    const arriba = mal.length ? `<ul class="mo-lista">${mal.slice(0, TOPE_ARRIBA).map(t => tramo(fila.juego, t, tareas, esc, ocupado)).join('')}</ul>`
      + (resto > 0 ? `<p class="mo-vacio">Y ${num(resto)} más: están en el mapa, en rojo y ámbar (el número de cada pestaña dice cuántos).</p>` : '') : '<p class="mo-vacio">Ningún tramo en rojo ni en ámbar.</p>';
    const tramos = actual ? pestanas(fila.juego, series, actual.serie, esc) + mapa(fila.juego, actual, o.tramo, tareas, esc, ocupado) : '<p class="mo-vacio">Este juego aún no ha mandado tramos.</p>';
    const abierto = pideAyuda(fila.fallos) ? ' open' : '';
    return `<div class="mo-dentro"><h3>Lo que va mal</h3>${arriba}<h3>Tramos</h3>${tramos}`
      + `<details class="mo-mas"${abierto}><summary>${pastilla('Fallos', fila.fallos, esc)} · errores y raros</summary>`
      + `<div class="mo-fila-fallos mo-fila-${esc(fila.fallos.color)}">${pastilla('', fila.fallos, esc)}${boton(fila.juego, '', fila.fallos, tareas, esc, ocupado)}</div>`
      + `<h4>Errores por versión</h4>${errores(de('errores'), de('versiones'), esc)}<h4>Raros</h4>${raros(de('raros'), esc)}</details></div>`;
  }

  // Un juego: la fila de arriba (pulsable) y, si está abierto, su detalle
  function juego(fila, o, esc) {
    const abierto = o.abierto === fila.juego;
    const nombre = o.nombre ? o.nombre(fila.juego) : fila.juego;
    return `<section class="mo-juego${abierto ? ' abierto' : ''}"><button type="button" class="mo-cab" data-juego="${esc(fila.juego)}" aria-expanded="${abierto}">`
      + `<span class="mo-nombre">${esc(nombre)}</span><span class="mo-n">${num(fila.intentos)} intentos</span>`
      + `${pastilla('Fallos', fila.fallos, esc)}${pastilla('Dificultad', fila.dificultad, esc)}</button>`
      + (abierto ? detalle(fila, o.datos, o.tareas, esc, o.ocupado, o) : '') + '</section>';
  }

  // Todo el panel. Sin juegos: el texto claro de que aún no hay partidas
  function lista(filas, o, esc) {
    if (!filas.length) return '<div class="vacio"><b>Todavía no hay partidas</b>Cuando juegue gente, aparecerá aquí.</div>';
    return filas.map(f => juego(f, o, esc)).join('');
  }

  // El texto de un error de los casos, para el aviso de arriba
  function mensaje(r, textoError) {
    if (r.error === 'sin-funcion') return 'La función de monitorización aún no está aplicada en el servidor (servidor/242-tramos.sql).';
    if (r.error === 'sin-acceso') return 'La sesión ha caducado. Vuelve a entrar.';
    if (r.error === 'rechazada') return 'El servidor ha rechazado la petición. Prueba otra vez.';
    return textoError(r.datos && r.datos.causa);
  }

  const ESTILO = `
  .mo-juego { background: var(--panel); border: 1px solid var(--linea); border-radius: 6px; margin-bottom: 8px; min-width: 0; }
  .mo-cab { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; width: 100%; min-height: 44px; padding: 10px 12px; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  .mo-nombre { font-weight: 700; font-size: 16px; min-width: 90px; }
  .mo-n { color: var(--suave); font-size: 12px; }
  .mo-past { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; line-height: 1.4; background: var(--bg); color: var(--suave); border: 1px solid var(--linea); max-width: 100%; }
  .mo-past b { font-weight: 700; }
  .mo-verde { background: var(--ok-fondo); color: var(--ok); border-color: transparent; }
  .mo-ambar { background: var(--debil-fondo); color: var(--debil); border-color: transparent; }
  .mo-rojo { background: var(--clara-fondo); color: var(--clara); border-color: transparent; }
  .mo-dentro { padding: 4px 12px 14px; border-top: 1px solid var(--linea); }
  .mo-dentro h3 { margin: 14px 0 6px; font-size: 14px; } .mo-dentro h4 { margin: 12px 0 4px; font-size: 13px; color: var(--suave); }
  .mo-lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .mo-lista li { overflow-wrap: anywhere; }
  .mo-detalle { color: var(--suave); font-size: 12px; }
  .mo-nueva { font-size: 11px; font-weight: 700; color: var(--debil); background: var(--debil-fondo); border-radius: 4px; padding: 0 5px; }
  .mo-vacio { color: var(--suave); margin: 4px 0; }
  .mo-tramo { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 8px 10px; border: 1px solid var(--linea); border-left-width: 4px; border-radius: 6px; }
  .mo-fila-verde { border-left-color: var(--ok); } .mo-fila-ambar { border-left-color: var(--debil); } .mo-fila-rojo { border-left-color: var(--clara); }
  .mo-fila-gris { opacity: .6; }
  .mo-tn { min-width: 44px; font-family: var(--mono); }
  .mo-cifra { display: inline-flex; flex-direction: column; font-size: 13px; line-height: 1.25; min-width: 70px; }
  .mo-cifra i { font-style: normal; font-size: 11px; color: var(--suave); }
  .mo-motivo { flex: 1 1 220px; min-width: 0; }
  .mo-fila-fallos { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 8px 10px; border: 1px solid var(--linea); border-left-width: 4px; border-radius: 6px; }
  .mo-boton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 12px; border-radius: 6px; font-weight: 600; text-decoration: none; }
  a.mo-boton { border: 1px solid var(--linea); color: var(--texto); background: var(--panel); }
  .mo-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
  .mo-tab { min-height: 40px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 20px; background: var(--bg); color: var(--texto); font: inherit; font-size: 13px; cursor: pointer; }
  .mo-tab.sel { background: var(--texto); color: var(--panel); border-color: var(--texto); } .mo-tab.sel .mo-n { color: inherit; }
  .mo-mal { display: inline-block; min-width: 18px; padding: 0 5px; border-radius: 9px; background: var(--clara); color: #fff; font-size: 11px; font-weight: 700; text-align: center; }
  .mo-mapa { display: grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap: 4px; }
  .mo-c { min-height: 40px; padding: 0 2px; border: 1px solid var(--linea); border-radius: 5px; font: inherit; font-size: 12px; font-family: var(--mono); cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--suave); background: var(--bg); }
  .mo-c.mo-c-verde { background: var(--ok-fondo); color: var(--ok); border-color: var(--ok); }
  .mo-c.mo-c-ambar { background: var(--debil-fondo); color: var(--debil); border-color: var(--debil); font-weight: 700; }
  .mo-c.mo-c-rojo { background: var(--clara-fondo); color: var(--clara); border-color: var(--clara); font-weight: 700; }
  .mo-c.sel { outline: 3px solid var(--texto); outline-offset: 1px; }
  .mo-leyenda { color: var(--suave); font-size: 12px; margin: 6px 0 8px; } .mo-leyenda .mo-c-verde { color: var(--ok); } .mo-leyenda .mo-c-ambar { color: var(--debil); } .mo-leyenda .mo-c-rojo { color: var(--clara); } .mo-leyenda .mo-c-gris { color: var(--linea); }
  .mo-mas { margin-top: 14px; } .mo-mas > summary { cursor: pointer; min-height: 44px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--suave); }
  @media (max-width: 520px) { .mo-boton { width: 100%; justify-content: center; } .mo-motivo { flex-basis: 100%; } }`;

  return { lista, mensaje, ESTILO, juego, detalle, tramo };
})();
