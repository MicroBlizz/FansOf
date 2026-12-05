// Fans Of · /gestion · MONITOR · adaptador · VISTA: el HTML de la sección (una función por trozo, todas puras: datos dentro, texto fuera). Arriba una fila por juego con dos pastillas
// (Fallos y Dificultad); al abrir un juego, sus tramos, sus raros y sus errores por versión. Los colores salen de las variables de gestion.css (ok, debil, clara, suave). `esc` es el de la página.
// Cada fila ámbar o roja lleva «Mandar a refinar», o «Ver tarea N» si ya hay una abierta (MONITOR.tareaAbierta).
'use strict';
MONITOR.vista = (() => {
  const ETIQUETA = { verde: 'Bien', ambar: 'Ojo', rojo: 'Mal', gris: 'Sin datos' };
  const dia = x => String(x || '').slice(0, 10) || '—';
  const num = n => Number(n || 0).toLocaleString('es-ES');
  const pct = m => (m ? `${MONITOR.pct(m.tasa)} %` : '—');
  const pctAband = m => (m ? `${MONITOR.pct(m.abandono)} %` : '—');
  const pastilla = (etiqueta, v, esc) => `<span class="mo-past mo-${esc(v.color)}"><b>${esc(etiqueta)}</b> ${esc(ETIQUETA[v.color])}: ${esc(v.motivo)}</span>`;
  const pideAyuda = v => v.color === 'ambar' || v.color === 'rojo';

  // El botón de una fila: nada si va bien, «Ver tarea N» si ya hay una, «Mandar a refinar» si no. `tramo` vacío = los fallos del juego
  function boton(juego, tramo, v, tareas, esc, ocupado) {
    if (!pideAyuda(v)) return '';
    const t = MONITOR.tareaAbierta(tareas, juego, tramo || 'fallos');
    if (t) return `<a class="mo-boton" href="?seccion=tablero&amp;tarea=${esc(t.id)}">Ver tarea ${esc(t.id)}</a>`;
    return `<button type="button" class="mo-boton fuerte" data-refinar="${esc(juego)}|${esc(tramo)}"${ocupado ? ' disabled' : ''}>Mandar a refinar</button>`;
  }

  // Un tramo en la lista: nombre, intentos, % que gana a la primera, % que abandona, su color con el motivo y el botón; los grises, atenuados
  function tramo(juego, t, tareas, esc, ocupado) {
    return `<li class="mo-tramo mo-fila-${esc(t.color)}"><b class="mo-tn">${esc(t.tramo)}</b>`
      + `<span class="mo-cifra"><i>Intentos</i>${num(t.intentos)}</span><span class="mo-cifra"><i>Gana a la primera</i>${pct(t.medidas)}</span>`
      + `<span class="mo-cifra"><i>Abandona</i>${pctAband(t.medidas)}</span>`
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

  // Lo de dentro de un juego abierto
  function detalle(fila, datos, tareas, esc, ocupado) {
    const de = k => (datos[k] || []).filter(x => x.juego === fila.juego);
    const tramos = fila.tramos.length ? `<ul class="mo-lista">${fila.tramos.map(t => tramo(fila.juego, t, tareas, esc, ocupado)).join('')}</ul>` : '<p class="mo-vacio">Este juego aún no ha mandado tramos.</p>';
    return `<div class="mo-dentro"><h3>Fallos</h3><div class="mo-fila-fallos mo-fila-${esc(fila.fallos.color)}">${pastilla('', fila.fallos, esc)}${boton(fila.juego, '', fila.fallos, tareas, esc, ocupado)}</div>`
      + `<h4>Errores por versión</h4>${errores(de('errores'), de('versiones'), esc)}<h4>Raros</h4>${raros(de('raros'), esc)}<h3>Tramos</h3>${tramos}</div>`;
  }

  // Un juego: la fila de arriba (pulsable) y, si está abierto, su detalle
  function juego(fila, o, esc) {
    const abierto = o.abierto === fila.juego;
    const nombre = o.nombre ? o.nombre(fila.juego) : fila.juego;
    return `<section class="mo-juego${abierto ? ' abierto' : ''}"><button type="button" class="mo-cab" data-juego="${esc(fila.juego)}" aria-expanded="${abierto}">`
      + `<span class="mo-nombre">${esc(nombre)}</span><span class="mo-n">${num(fila.intentos)} intentos</span>`
      + `${pastilla('Fallos', fila.fallos, esc)}${pastilla('Dificultad', fila.dificultad, esc)}</button>`
      + (abierto ? detalle(fila, o.datos, o.tareas, esc, o.ocupado) : '') + '</section>';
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
  @media (max-width: 520px) { .mo-boton { width: 100%; justify-content: center; } .mo-motivo { flex-basis: 100%; } }`;

  return { lista, mensaje, ESTILO, juego, detalle, tramo };
})();
