// Fans Of · /gestion · INICIO (tarea 1042): pinta el marcador de la publicación diaria y su detalle. Lo que dice lo decide
// GESTION_INICIO_PUBLICACION; aquí solo está el HTML (todo lo que viene de la base, escapado) y la lectura del build.json de la release.
'use strict';
const GESTION_INICIO_MARCADOR = (() => {
  /** El build.json que sirve la web, o null (en local no existe y no se pide). */
  async function leeRelease() {
    const ruta = GESTION_INICIO_PUBLICACION.rutaBuild(location.href);
    if (!ruta) return null;
    try {
      const r = await fetch(ruta, { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      console.warn('Inicio: no se ha podido leer build.json (' + e.message + ')');
      return null;
    }
  }
  // La línea discreta bajo el saludo (bien o neutro). Con detalle que enseñar es un botón.
  function linea(m) {
    const dentro = `<span class="in-punto" aria-hidden="true"></span><span class="in-txt"><b>${esc(m.titulo)}</b><small>${esc(m.detalle)}</small></span>`;
    const clases = `in-pub in-pub-${m.tono}`;
    return m.abre ? `<button type="button" class="${clases}" data-pub>${dentro}<span class="in-flecha" aria-hidden="true">›</span></button>`
      : `<div class="${clases}">${dentro}</div>`;
  }
  const enlace = url => (url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">Ver su registro</a>` : '');
  const fila = (nombre, valor) => `<dt>${nombre}</dt><dd>${valor}</dd>`;
  function ultimaPublicada(p) {
    if (!p) return 'Ninguna todavía';
    const version = [p.alfa ? 'ALFA b' + p.alfa : '', p.commit].filter(Boolean).join(' · ');
    return esc([p.cuando, version].filter(Boolean).join(' · ')) + enlace(p.registro);
  }
  function cuerpo(d) {
    const p = d.pasada;
    const motivo = p.motivo ? fila('Motivo', esc(p.motivo)) : '';
    const avisos = p.avisos.length ? fila('Avisos', `<ul>${p.avisos.map(a => `<li>${esc(a)}</li>`).join('')}</ul>`) : '';
    return '<dl class="in-datos">'
      + fila('Última pasada', esc(p.cuando + ' · turno: ' + p.turno) + enlace(p.registro))
      + fila('Resultado', esc(p.resultado)) + motivo + avisos
      + fila('Última que publicó', ultimaPublicada(d.publicada))
      + fila('La web sirve', esc(d.web))
      + '</dl>';
  }
  /** Abre el detalle (`d` de GESTION_INICIO_PUBLICACION.detalle). */
  function abre(d) {
    if (d) GESTION_INICIO_DIALOGO.abre('Publicación diaria', cuerpo(d));
  }
  return { leeRelease, linea, cuerpo, abre };
})();
