// Fans Of · /gestion · MEDIR LA CARGA · la vista (adaptador; tarea 499 del tablero): rellena la lista de juegos con biblioteca/juegos.json,
// lanza la medida con lo elegido (producción y/o alfa, la portada y un juego) en esta misma pestaña y, al volver, deja el informe en texto con un botón para copiarlo. Recuerda lo elegido en este navegador. Guía: docs/guia/herramientas/medir-carga.md.
'use strict';
CARGA_MEDIDA.vista = (() => {
  const CLAVE = 'fansof-medir-carga';   // lo elegido la última vez (solo comodidad: sin él sale lo de siempre)
  const $ = id => document.getElementById(id);
  const local = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  function recuerda() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { console.warn('medir-carga: no se pudo leer lo elegido', e); return {}; }
  }
  function guarda(eleccion) {
    try { localStorage.setItem(CLAVE, JSON.stringify(eleccion)); } catch (e) { console.warn('medir-carga: no se pudo guardar lo elegido', e); }
  }

  async function rellenaJuegos(elegido) {
    const sel = $('cm-juego');
    try {
      const r = await fetch('../../biblioteca/juegos.json', { cache: 'no-store' });
      const { juegos } = await r.json();
      for (const j of juegos) { const o = document.createElement('option'); o.value = j.id; o.textContent = j.nombre || j.id; sel.appendChild(o); }
    } catch (e) {
      console.warn('medir-carga: sin lista de juegos', e);
      $('cm-aviso').textContent = 'No se pudo leer la lista de juegos: solo se mide la portada.';
    }
    sel.value = elegido == null ? 'pop' : elegido;
  }

  function aparato() {
    const c = navigator.connection;
    return { ancho: innerWidth, alto: innerHeight, dpr: Math.round(devicePixelRatio * 100) / 100, nucleos: navigator.hardwareConcurrency || null,
      memoria: navigator.deviceMemory || null, red: c ? { tipo: c.effectiveType, mbps: c.downlink, rtt: c.rtt, ahorro: !!c.saveData } : null };
  }
  const cuando = () => new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

  function eleccion() {
    const sel = $('cm-juego');
    return { entornos: CARGA_MEDIDA.ENTORNOS.filter(e => $('cm-' + e).checked), portada: $('cm-portada').checked, juego: sel.value, nombreJuego: sel.value ? sel.selectedOptions[0].textContent : '' };
  }

  async function medir() {
    const e = eleccion(); guarda(e);
    const paginas = CARGA_MEDIDA.direcciones({ ...e, raiz: CARGA_MEDIDA.raices(location.pathname, local()) });
    if (!paginas.length) { $('cm-aviso').textContent = 'Elige producción, alfa o las dos, y la portada, un juego o los dos.'; return; }
    $('cm-medir').disabled = true; $('cm-aviso').textContent = 'Comprobando…';
    let malas;
    try { malas = await CARGA_MEDIDA.medidor.comprueba(paginas); } catch (err) {
      console.warn('medir-carga: no se pudo comprobar', err); malas = [{ nombre: 'la comprobación', motivo: 'sin red' }];
    }
    $('cm-medir').disabled = false;
    if (malas.length) { $('cm-aviso').textContent = 'No se puede medir: ' + malas.map(m => `${m.nombre} (${m.motivo})`).join('; ') + '.'; return; }
    if (!CARGA_MEDIDA.medidor.empieza(paginas)) $('cm-aviso').textContent = 'Este navegador no deja guardar la medida (sessionStorage bloqueado).';
  }

  // Al volver de medir: el informe de lo apuntado
  function enseña(fin) {
    const informe = CARGA_MEDIDA.texto({ cuando: cuando(), aparato: aparato(), navegador: navigator.userAgent, resumenes: fin.datos.map(CARGA_MEDIDA.resumen) });
    $('cm-texto').textContent = (fin.cortada ? `(La medida se cortó al llegar a ${fin.cortada}: sale solo lo medido hasta ahí.)\n\n` : '') + informe;
    $('cm-resultados').hidden = false;
    $('cm-resultados').scrollIntoView();
  }

  async function copiar() {
    const boton = $('cm-copiar');
    try { await navigator.clipboard.writeText($('cm-texto').textContent); boton.textContent = 'COPIADO'; }
    catch (e) {   // sin permiso del portapapeles: se deja el texto seleccionado para copiarlo a mano
      console.warn('medir-carga: no se pudo copiar', e);
      getSelection().selectAllChildren($('cm-texto')); boton.textContent = 'SELECCIONADO: CÓPIALO';
    }
    setTimeout(() => { boton.textContent = 'COPIAR'; }, 2500);
  }

  function arranca() {
    const r = recuerda();
    for (const e of CARGA_MEDIDA.ENTORNOS) $('cm-' + e).checked = r.entornos ? r.entornos.includes(e) : true;
    $('cm-portada').checked = r.portada !== false;
    if (local()) { $('cm-alfa').checked = false; $('cm-alfa').disabled = true; }
    rellenaJuegos(r.juego);
    $('cm-medir').addEventListener('click', medir);
    $('cm-copiar').addEventListener('click', copiar);
    const fin = CARGA_MEDIDA.medidor.recoge();
    if (fin) enseña(fin);
  }

  return Object.freeze({ arranca });
})();
CARGA_MEDIDA.vista.arranca();
