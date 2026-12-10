// Fans Of · /gestion · INICIO (tarea 713, ADR 360): el detalle del aviso de navegadores viejos, en un <dialog> con el estilo de /gestion.
// Pinta lo que prepara GESTION_INICIO_NAVEGADORES.detalle: cuándo y qué commit, el motivo si salió rota, cada fallo con sus motivos y su captura, y aparte
// las páginas que fallaron y salieron bien al reintentarlas (no cuentan, pero se enseñan).
'use strict';
const GESTION_INICIO_DETALLE = (() => {
  let dlg = null;
  // la captura es un JPEG en base64: solo se pinta si lo parece (nada de meter en el src lo que llegue)
  const captura = c => (typeof c === 'string' && /^[A-Za-z0-9+/=]+$/.test(c) ? `<img class="in-captura" alt="Captura del fallo" src="data:image/jpeg;base64,${c}">` : '<small>Sin captura (se quitan a los 14 días)</small>');
  const fallo = f => `<li class="in-fallo"><b>${esc(f.pagina)} en ${esc(f.navegador)}</b><ul>${f.motivos.map(m => `<li>${esc(m)}</li>`).join('')}</ul>${captura(f.captura)}</li>`;
  function cuerpo(d) {
    const quien = `<p class="in-meta">Ronda del ${esc(fecha(d.apuntada))}${d.commit ? ' · commit ' + esc(d.commit.slice(0, 7)) : ''}</p>`;
    const rota = d.estado === 'rota' ? `<p class="aviso">No pudo terminar: ${esc(d.motivoRota)}</p>` : '';
    const lista = d.fallos.length ? `<ul class="in-fallos">${d.fallos.map(fallo).join('')}</ul>` : '<p class="in-meta">Sin fallos nuevos en esta ronda.</p>';
    const re = (d.reintentos || []).length ? `<p class="in-meta">Bien al reintentar (no cuentan): ${d.reintentos.map(r => esc(r.pagina) + ' en ' + esc(r.navegador)).join(' · ')}</p>` : '';
    return quien + rota + lista + re;
  }
  function crea() {
    dlg = document.createElement('dialog');
    dlg.className = 'in-modal'; dlg.setAttribute('aria-labelledby', 'in-modal-titulo');
    dlg.innerHTML = '<div class="in-modal-barra"><b id="in-modal-titulo">Ronda de navegadores viejos</b><button type="button" class="in-modal-cerrar" aria-label="Cerrar">Cerrar</button></div><div class="in-modal-cuerpo"></div>';
    dlg.addEventListener('click', ev => { if (ev.target === dlg || ev.target.closest('.in-modal-cerrar')) dlg.close(); });
    document.body.appendChild(dlg);
  }
  /** Abre el detalle (`d` de GESTION_INICIO_NAVEGADORES.detalle). */
  function abre(d) {
    if (!d) return;
    if (!dlg) crea();
    dlg.querySelector('.in-modal-cuerpo').innerHTML = cuerpo(d);
    if (!dlg.open) dlg.showModal();
  }
  return { abre, cuerpo };
})();
