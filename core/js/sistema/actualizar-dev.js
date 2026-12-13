// Fans Of · Diagnóstico del aviso de actualizar en el panel DEV (tarea 777, docs/guia/core/actualizar.md): qué versión tiene la app, si el aviso está
// encendido, si el juego sabe contarlo y qué respondió Google Play la última vez (o ahora, con «Preguntar a Google ahora»). Todo sale de ACTUALIZAR
// (actualizar.js) y del móvil: no manda nada a ningún servidor. ACTUALIZAR_DEV.filas(d) es pura (tests/core/actualizar-dev.test.mjs); pinta() la usa
// el panel DEV (desarrollo.js), que le pasa sus piezas (el, boton, copiar).
'use strict';
const ACTUALIZAR_DEV = (() => {
  const t = s => (typeof tr === 'function' ? tr(s) : s);
  const si = b => (b ? t('Sí') : t('No'));
  const QUE = { preguntar: 'Pidió la versión nueva a Google', lista: 'Versión nueva ya bajada: avisa', obligar: 'Versión importante: obliga a actualizar', nada: 'Nada que avisar', a_mano: 'Pregunta a mano: solo mira', fallo: 'Google dio un error' };
  const SIN_PLUGIN = { sin_capacitor: 'No es la app: no hay Capacitor', no_nativa: 'Capacitor dice que no es una app nativa', sin_comprobar: 'App muy vieja: Capacitor no sabe comprobar plugins',
    plugin_no_registrado: 'La app no trae el plugin «Actualizar»', sin_registrar: 'Capacitor no sabe registrar plugins' };
  const MOTIVO = { sin_plugin: 'Esta app no trae el aviso', grifo_cerrado: 'El aviso está apagado (grifo)', sin_juego: 'Este juego no sabe avisar' };
  const hace = (en, ahora) => { const s = Math.max(0, Math.round((ahora - en) / 1000)); return s < 120 ? t('hace {n} s').replace('{n}', s) : t('hace {n} min').replace('{n}', Math.round(s / 60)); };

  // lo que dijo Google: [etiqueta, valor, tono]
  function filasInfo(info) {
    if (!info) return [];
    return [[t('Google: hay versión nueva'), si(info.hay), info.hay ? 'ok' : ''], [t('Versión en Play'), String(info.version || '?'), ''],
      [t('Importancia'), t('{n} de 5').replace('{n}', info.prioridad || 0), ''], [t('Puede: normal / ya'), si(info.flexible) + ' / ' + si(info.inmediata), ''],
      [t('Ya bajada'), si(info.descargada), '']];
  }
  function filasUltimo(u, ahora) {
    if (!u) return [[t('Última pregunta a Google'), t('Todavía ninguna'), 'mal']];
    const filas = [[t('Última pregunta a Google'), hace(u.en, ahora), ''], [t('Qué hizo el juego'), t(QUE[u.que] || u.que), u.que === 'fallo' ? 'mal' : '']];
    if (u.motivo) filas.push([t('Por qué'), t(MOTIVO[u.motivo] || u.motivo), 'mal']);
    if (u.error) filas.push([t('Error de Google'), u.error, 'mal']);
    return filas.concat(filasInfo(u.info));
  }
  // el aviso no arrancó: por qué (sinPlugin: { motivo, plugins }, errorInicio), con los plugins que la app dice tener
  function filasSinApp(d) {
    const sp = d.sinPlugin;
    const filas = [[t('Aviso en esta app'), t('No: solo va en la app de Android de Google Play'), 'mal']];
    if (!sp) return filas.concat([[t('Por qué'), t('El aviso ni siquiera arrancó'), 'mal']]);
    if (sp.motivo) filas.push([t('Por qué'), t(SIN_PLUGIN[sp.motivo] || sp.motivo), 'mal']);
    if (d.errorInicio) filas.push([t('Falló al conectarse'), d.errorInicio, 'mal']);
    if (sp.plugins && sp.plugins.length) filas.push([t('Plugins de la app'), sp.plugins.join(', '), '']);
    return filas;
  }
  // d: { app (hay aviso en esta app), version (de la app), estado: { grifo, lista, obligatoria, empezado }, ultimo, ahora, sinPlugin, errorInicio }
  function filas(d) {
    const base = [[t('Tu versión (app)'), String(d.version || '?'), '']];
    if (!d.app) return base.concat(filasSinApp(d));
    const e = d.estado || {};
    const sabe = e.lista && e.obligatoria ? t('Sí (normal e importante)') : e.lista ? t('Solo el normal') : e.obligatoria ? t('Solo el importante') : t('No');
    return base.concat([[t('Aviso encendido'), si(e.grifo), e.grifo ? 'ok' : 'mal'], [t('El juego sabe avisar'), sabe, e.lista || e.obligatoria ? 'ok' : 'mal'],
      [t('Ya ha empezado a mirar'), si(e.empezado), e.empezado ? '' : 'mal']], filasUltimo(d.ultimo, d.ahora));
  }

  // la versión de la app (versionCode) con el plugin App de Capacitor; en la web, ninguna
  async function version() {
    const C = typeof window !== 'undefined' && window.Capacitor;
    const App = C && C.Plugins && C.Plugins.App;
    if (!App || typeof App.getInfo !== 'function') return null;
    try { return (await App.getInfo()).build; } catch (e) { return '?'; }
  }
  function datos(ultimo) {
    const app = typeof ACTUALIZAR !== 'undefined' && typeof ACTUALIZAR.ultimo === 'function';
    const A = typeof ACTUALIZAR !== 'undefined' ? ACTUALIZAR : {};
    return { app, estado: app ? ACTUALIZAR.estado() : null, ultimo: app ? ultimo || ACTUALIZAR.ultimo() : null, ahora: Date.now(), sinPlugin: A.sinPlugin, errorInicio: A.errorInicio };
  }
  // pinta la tabla en la caja del panel; «Preguntar a Google ahora» la vuelve a pintar con la respuesta de este momento
  function pinta(c, { el, boton, copiar }) {
    const tabla = el('table'), caja = el('textarea', { readOnly: true, rows: 3 });
    const muestra = async ultimo => {
      const d = Object.assign(datos(ultimo), { version: await version() });
      const fs = filas(d);
      tabla.replaceChildren(...fs.map(([a, b, tono]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b, style: tono ? 'color:' + (tono === 'ok' ? '#86efac' : '#fca5a5') + ';font-weight:700' : '' }))));
      caja.value = fs.map(([a, b]) => a + ': ' + b).join('\n');
    };
    const pregunta = async ev => {   // el botón se apaga mientras pregunta: una respuesta vieja no pisa a la nueva
      if (typeof ACTUALIZAR === 'undefined' || !ACTUALIZAR.preguntar) { caja.value = t('No se puede preguntar: el aviso no arrancó en esta app (mira la tabla de arriba).'); return; }
      const b = ev && ev.currentTarget;
      if (b) b.disabled = true;
      caja.value = t('Preguntando a Google…');
      try {
        const r = await ACTUALIZAR.preguntar();
        await muestra({ en: Date.now(), que: r.error ? 'fallo' : 'a_mano', info: r.info || null, error: r.error });
      } catch (e) {
        caja.value = t('Google no contestó:') + ' ' + String((e && e.message) || e);   // el puente nativo falló: se ve en vez de quedarse en «Preguntando»
      } finally { if (b) b.disabled = false; }
    };
    c.append(tabla, el('div', { className: 'fila' }, boton(t('Preguntar a Google ahora'), pregunta), boton(t('Copiar'), () => copiar(caja.value))), caja);
    muestra(null);
  }
  return { filas, pinta };
})();
if (typeof module !== 'undefined') module.exports = ACTUALIZAR_DEV;
