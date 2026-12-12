// Fans Of · DESARROLLO: un botón «DEV» con utilidades para quien trabaja en el juego. Existe en la alfa y en modo desarrollo (NUCLEO.desarrollo:
// localhost, o ?dev=1 en la dirección; ?dev=0 lo apaga) y, en la web publicada y la app, solo con el rol «alfa» (ADR 096). En la web publicada, sin
// las de solo desarrollo (soloDesarrollo). En la app (solo la abre un probador) salen como en la alfa salvo las que allí no actúan (noEnApp: flags,
// modo desarrollo, ver como invitado), ADR 316. Es común: los dos juegos lo tienen igual.
// Para añadir una utilidad, apúntala en UTILIDADES: { titulo, pinta(caja), soloDesarrollo?, noEnApp? } y pinta lo suyo dentro de `caja`.
// La de «Probador» (cuentas con rol alfa, ADR 146) solo pinta: lo que hace está en probador.js (PROBADOR).
// Las de un solo juego van en ese juego: que defina UTILIDADES_JUEGO (una lista igual) y salen aquí, detrás de «Este juego».
// Las utilidades se agrupan en 5 pestañas de color (tarea 503 del tablero): cada una lleva su `tab` (probar, textos, pantalla, juego o avanzado) y,
// si hace falta, una frase de `ayuda`. Las de un juego van siempre en «Este juego». reparte() es pura y se prueba en Node (tests/core/desarrollo-pestanas.test.mjs).
'use strict';
(() => {
  const PESTANAS = [{ id: 'juego', titulo: 'Este juego', tono: '#86efac' }, { id: 'probar', titulo: 'Probar', tono: '#f5b14c' }, { id: 'textos', titulo: 'Textos', tono: '#5eead4' },
    { id: 'pantalla', titulo: 'Pantalla', tono: '#7dd3fc' }, { id: 'avanzado', titulo: 'Avanzado', tono: '#fca5a5' }];
  // las utilidades de cada pestaña (en la release se quitan las de solo desarrollo; en la app, las que allí no actúan); una pestaña sin utilidades no
  // sale. Sin `tab` válido, va a «Este juego»
  const sale = (u, enRelease, enApp) => !(enRelease && u.soloDesarrollo) && !(enApp && u.noEnApp);
  const reparte = (utilidades, enRelease, enApp = false) => PESTANAS.map(p => Object.assign({}, p, { utilidades: utilidades.filter(u => sale(u, enRelease, enApp) && (PESTANAS.some(q => q.id === u.tab) ? u.tab : 'juego') === p.id) })).filter(p => p.utilidades.length);
  if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = { PESTANAS, reparte }; return; }
  let pintaFlags = () => {}, pintaProbador = () => {};
  const CLAVE_DEPURA = 'fansof-idioma-depura';
  const guardado = () => { try { return localStorage.getItem(typeof AJUSTES !== 'undefined' && AJUSTES.guardado); } catch (e) { return null; } };
  const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); for (const h of hijos) e.append(h); return e; };
  const boton = (txt, fn, props = {}) => el('button', Object.assign({ textContent: txt, onclick: fn }, props));
  const aviso = txt => { const t = document.getElementById('dev-aviso'); if (t) { t.textContent = txt; clearTimeout(aviso.t); aviso.t = setTimeout(() => { t.textContent = ''; }, 3500); } };
  const copiar = async txt => { try { await navigator.clipboard.writeText(txt); aviso('Copiado al portapapeles'); } catch (e) { aviso('No se ha podido copiar: usa el recuadro'); } };

  // el contador de fps (#rend-fps de core y #medidor de Taxi) se puede ocultar desde aquí; lo recuerda este navegador. Solo existe en la alfa y en localhost.
  const CLAVE_FPS = 'fansof-fps-oculto';
  const fpsVisibles = () => { try { return localStorage.getItem(CLAVE_FPS) !== '1'; } catch (e) { return true; } };
  function poneFps(visible) {
    try { localStorage.setItem(CLAVE_FPS, visible ? '0' : '1'); } catch (e) { /* sin guardar */ }
    let st = document.getElementById('dev-fps-estilo');
    if (!st) { st = el('style', { id: 'dev-fps-estilo' }); document.head.appendChild(st); }
    st.textContent = visible ? '' : '#rend-fps,#medidor{display:none !important}';
  }
  poneFps(fpsVisibles());
  const UTILIDADES = [
    { titulo: 'Este juego', tab: 'juego', ayuda: 'Qué juego y qué versión es, para copiarlo en un reporte.', pinta(c) {
      const filas = [[tr('Juego'), (typeof AJUSTES !== 'undefined' && AJUSTES.nombre) || document.title], [tr('Versión'), typeof VERSION !== 'undefined' ? VERSION : '?'], [tr('Idioma'), NUCLEO.idioma],
        [tr('Navegador'), (navigator.languages || [navigator.language]).join(', ')], [tr('Partida guardada en'), (typeof AJUSTES !== 'undefined' && AJUSTES.guardado) || '?']];
      c.append(el('table', {}, ...filas.map(([a, b]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b })))));
      c.append(el('div', { className: 'fila' }, boton(tr('Copiar'), () => copiar(filas.map(([a, b]) => a + ': ' + b).join('\n')))));
    } },
    { titulo: 'Idioma', tab: 'textos', ayuda: 'Cambia el idioma del juego al momento.', pinta(c) {
      const fila = el('div', { className: 'fila' });
      for (const [i, txt] of [['', 'AUTO'], ['es', 'ESPAÑOL'], ['en', 'ENGLISH']]) fila.append(boton(txt, () => NUCLEO.elegirIdioma(i)));
      c.append(fila);
    } },
    { titulo: 'Textos sin traducir', tab: 'textos', pinta(c) {
      let on = false; try { on = localStorage.getItem(CLAVE_DEPURA) === '1'; } catch (e) { /* sin guardar */ }
      const caja = el('textarea', { readOnly: true, rows: 6, placeholder: tr('Aquí salen los textos que han salido en español (en inglés).') });
      c.append(el('p', { textContent: on ? tr('Apuntando: juega y vuelve a abrir esto para ver la lista.') : tr('Apagado: actívalo para apuntar los textos que salgan en español.') }));
      c.append(el('div', { className: 'fila' },
        boton(on ? tr('Dejar de apuntar') : tr('Empezar a apuntar'), () => { try { localStorage.setItem(CLAVE_DEPURA, on ? '0' : '1'); } catch (e) { /* sin guardar */ } location.reload(); }),
        boton(tr('Ver la lista'), () => { const l = typeof IDIOMA !== 'undefined' && IDIOMA.pendientes ? IDIOMA.pendientes() : []; caja.value = l.join('\n'); aviso(l.length + tr(' textos')); }),
        boton(tr('Copiar'), () => copiar(caja.value))));
      c.append(caja);
    } },
    { titulo: 'Aviso de actualizar', tab: 'probar', ayuda: 'Qué ve el juego de Google Play. Si no avisa de la versión nueva, copia esto en un reporte.', pinta(c) {   // tarea 777
      if (typeof ACTUALIZAR_DEV === 'undefined') { c.append(el('p', { textContent: tr('Este juego no carga el aviso de actualizar.') })); return; }
      ACTUALIZAR_DEV.pinta(c, { el, boton, copiar });
    } },
    { titulo: 'Hora del juego', tab: 'probar', pinta(c) {   // ADR 047: la hora puesta a mano (HORA.pon) dura lo que la pestaña; se recarga para que el juego la tome
      if (typeof HORA === 'undefined') { c.append(el('p', { textContent: tr('Este juego no carga la hora de core.') })); return; }
      const texto = () => new Date(HORA.ahora()).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const recarga = () => { const u = new URL(location.href); u.searchParams.delete('hora'); location.replace(u.toString()); };
      const hora = el('input', { type: 'time', value: '10:00' }), dias = el('input', { type: 'number', value: '0', min: '0', max: '365', style: 'width:4em' });
      c.append(el('p', { textContent: (HORA.manual ? tr('Puesta a mano: ') : tr('Real: ')) + texto(), style: HORA.manual ? 'color:#ff8a3d;font-weight:700' : '' }));
      c.append(el('div', { className: 'fila' }, hora, el('span', { textContent: tr('+ días') }), dias,
        boton(tr('Poner esta hora'), () => { if (HORA.pon(hora.value, +dias.value || 0)) recarga(); else aviso(tr('No es una hora válida')); }),
        boton(tr('Hora real'), () => { HORA.suelta(); recarga(); })));
    } },
    { titulo: 'Partida', tab: 'probar', ayuda: 'Copia, carga o borra la partida guardada de este juego.', pinta(c) {
      const caja = el('textarea', { rows: 4, placeholder: tr('La partida, en JSON. Pega aquí una para cargarla.') });
      c.append(el('div', { className: 'fila' },
        boton(tr('Ver / copiar la partida'), () => { caja.value = guardado() || ''; copiar(caja.value); }),
        boton(tr('Cargar la que hay en el recuadro'), () => { try { JSON.parse(caja.value); localStorage.setItem(AJUSTES.guardado, caja.value); location.reload(); } catch (e) { aviso(tr('No es un JSON válido')); } }),
        boton(tr('Borrar la partida'), () => { if (confirm(tr('¿Borrar la partida de este juego?'))) { try { localStorage.removeItem(AJUSTES.guardado); } catch (e) { /* sin guardar */ } location.reload(); } }, { className: 'peligro' })));
      c.append(caja);
    } },
    // la cuenta de probador (rol alfa, ADR 146; core/js/sistema/probador.js): solo sale con ese rol y en un juego con id. Se repinta al abrir el panel,
    // porque el rol llega de fondo. Los botones de moneda, solo si el juego declara moneda comprada (AJUSTES.monedas) o engancha 'probador-regalo'
    { titulo: 'Probador', tab: 'probar', pinta(c) {
      const conMoneda = () => (typeof MONEDAS !== 'undefined' && MONEDAS.activo()) || (typeof HOOKS !== 'undefined' && (HOOKS['probador-regalo'] || []).length > 0);
      const dice = txt => { panel.hidden = false; aviso(txt); };
      // toda petición acaba en un aviso: lo que dice el servidor, o que el juego ha fallado al aplicarlo (nunca se queda en «Pidiendo…»)
      const seguro = async (hazlo, di) => { try { await hazlo(); } catch (e) { console.error('Panel DEV · Probador', e); di(PROBADOR.texto('entrega')); } };
      const trasRegalo = (r, n, moneda) => (!r.ok ? PROBADOR.texto(r.error)
        : r.sinMostrar ? tr('El servidor ha sumado ') + n + ' de ' + moneda + tr(', pero este juego no lo enseña todavía: ') + r.sinMostrar : '+' + n + ' ' + moneda);
      const regala = (n, moneda) => { aviso(tr('Pidiendo al servidor…')); return seguro(async () => aviso(trasRegalo(await PROBADOR.regalo(n), n, moneda)), aviso); };
      function resetea(que) {   // la confirmación es la ventana del juego (queda debajo del panel: se cierra); sin ella, la del navegador
        const a = PROBADOR.avisoReseteo(que), hazlo = () => seguro(async () => { const r = await PROBADOR.resetea(que); if (!r.ok) dice(PROBADOR.texto(r.error)); }, dice);
        if (typeof confirmBox === 'function') { cierra(); confirmBox(a.titulo, a.texto, a.boton, hazlo); } else if (confirm(a.texto)) hazlo();
      }
      // el nombre de la moneda: el de MONEDAS si el juego declara AJUSTES.monedas; si solo engancha 'probador-regalo', el de AJUSTES.probador.moneda
      const nombreMoneda = () => (typeof MONEDAS !== 'undefined' && MONEDAS.activo() ? MONEDAS.nombre('comprada') : (typeof AJUSTES !== 'undefined' && AJUSTES.probador && AJUSTES.probador.moneda) || tr('moneda de pago'));
      pintaProbador = () => {
        const sale = typeof PROBADOR !== 'undefined' && !!PROBADOR.puede && PROBADOR.puede();
        c.textContent = ''; c.parentElement.hidden = !sale;
        if (!sale) return;
        if (conMoneda()) {
          const moneda = nombreMoneda();
          c.append(el('p', { textContent: tr('Suma ') + moneda + tr(' desde el servidor: vale también en la web publicada.') }));
          c.append(el('div', { className: 'fila' }, ...[100, 1000, 10000].map(n => boton('+' + n + ' ' + moneda, () => regala(n, moneda)))));
        }
        c.append(el('p', { textContent: tr('Resetear la cuenta en este juego, en el servidor y en este navegador. No se puede deshacer.') }));
        c.append(el('div', { className: 'fila' }, ...[['recursos', tr('Recursos')], ['progreso', tr('Progreso')], ['todo', tr('Todo')]].map(([que, txt]) => boton(txt, () => resetea(que), { className: 'peligro' }))));
      };
    } },
    { titulo: 'Recursos en la nube (sombra)', tab: 'avanzado', ayuda: 'Compara los recursos locales con los de la nube.', pinta(c) {
      const caja = el('textarea', { rows: 3, readOnly: true });
      const ver = () => { caja.value = typeof ECO_SOMBRA !== 'undefined' ? ECO_SOMBRA.informe() : tr('Sin modo sombra'); };
      c.append(el('div', { className: 'fila' },
        boton(tr('Mandar y comparar'), async () => { if (typeof ECO_SOMBRA !== 'undefined') await ECO_SOMBRA.enviar(); ver(); }),
        boton(tr('Ver'), ver)));
      c.append(caja); ver();
    } },
    { titulo: 'Caché y modo sin conexión', tab: 'avanzado', ayuda: 'Si algo no se actualiza, borra la caché y recarga.', pinta(c) {
      c.append(el('div', { className: 'fila' },
        boton(tr('Borrar la caché y recargar'), async () => {
          try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* sin sw */ }
          try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* sin caché */ }
          location.reload();
        }),
        boton(tr('Recargar'), () => location.reload())));
    } },
    { titulo: 'Flags de desarrollo', tab: 'avanzado', soloDesarrollo: true, noEnApp: true, pinta(c) {
      pintaFlags = () => {
        c.textContent = '';
        const nombres = Object.keys(NUCLEO.flagsDev), grifos = Object.keys(NUCLEO.grifosDev || {});
        if (!nombres.length && !grifos.length) { c.append(el('p', { textContent: tr('Ningún flag ni grifo registrado todavía (se registran al usarse con NUCLEO.flag o NUCLEO.grifo). Aquí mandan tus interruptores; en la web publicada mandan la tabla flags (flags) y la config del servidor (grifos).') })); return; }
        for (const n of nombres) {
          const on = NUCLEO.flag(n, NUCLEO.flagsDev[n]);
          c.append(el('div', { className: 'fila' }, boton((on ? 'ON  ' : 'OFF ') + n, () => { try { localStorage.setItem('fansof-flag-' + n, on ? '0' : '1'); } catch (e) { /* sin guardar */ } location.reload(); }), el('span', { textContent: `${NUCLEO.flagsDev[n]} · base de datos: ${NUCLEO.flagRemoto(n) ? (NUCLEO.flagRemoto(n).valor ? 'true' : 'false') + (NUCLEO.flagRemoto(n).porcentaje < 100 ? ' al ' + NUCLEO.flagRemoto(n).porcentaje + ' %' : '') : 'sin fila'}` })));
        }
        for (const n of grifos) {   // los grifos (ADR 359): permanentes, en la config del servidor
          const on = NUCLEO.grifo(n, NUCLEO.grifosDev[n]), g = NUCLEO.configRemota('grifo:' + n);
          c.append(el('div', { className: 'fila' }, boton((on ? 'ON  ' : 'OFF ') + 'grifo ' + n, () => { try { localStorage.setItem('fansof-grifo-' + n, on ? '0' : '1'); } catch (e) { /* sin guardar */ } location.reload(); }), el('span', { textContent: `${NUCLEO.grifosDev[n]} · base de datos: ${g ? (g.abierto ? 'abierto' : 'cerrado') : 'sin fila'}` })));
        }
      };
      pintaFlags();
      c.append(el('div', { className: 'fila' }, boton(tr('Leer la base de datos ahora'), async () => { await NUCLEO.leerFlags(); pintaFlags(); })));
    } },
    { titulo: 'Contador de fps', tab: 'pantalla', pinta(c) {
      c.append(el('p', { textContent: tr('Muestra u oculta los fps en pantalla (el de core y el medidor de Taxi). Visible por defecto; se recuerda en este navegador.') }));
      const b = boton('', () => { poneFps(!fpsVisibles()); pintaB(); });
      const pintaB = () => { b.textContent = fpsVisibles() ? tr('Ocultar los fps') : tr('Mostrar los fps'); };
      pintaB(); c.append(el('div', { className: 'fila' }, b));
    } },
    { titulo: 'Botones flotantes', tab: 'pantalla', soloDesarrollo: true, pinta(c) {   // donde FLOTANTES: la alfa, local y la app de un probador (ADR 217 y 316)
      c.append(el('p', { textContent: tr('DEV, comentarios y PROTOTIPO se arrastran a cualquier borde. La versión de la alfa y los fps no reciben toques: se mueven desde aquí. Todo se recuerda en este navegador.') }));
      const BORDES = [['izq', 'izquierda'], ['der', 'derecha'], ['arriba', 'arriba'], ['abajo', 'abajo']];
      for (const [id, nombre] of [['alfa', tr('Versión')], ['fps', 'fps']]) c.append(el('div', { className: 'fila' }, ...BORDES.map(([b, t]) => boton(nombre + ': ' + t, () => avisa(FLOTANTES.mueve(id, b), nombre + ' a ' + t)))));
      c.append(el('div', { className: 'fila' }, boton(tr('Devolverlos a su sitio de serie'), () => avisa(FLOTANTES.reinicia(), tr('Todos a su sitio de serie')))));
      function avisa(r, txt) { aviso(txt + (r.guardado ? '' : tr(' (sin guardar: vale hasta recargar)'))); }   // sin almacenamiento, vale hasta recargar
    } },
    { titulo: 'Ver como invitado', tab: 'probar', soloDesarrollo: true, noEnApp: true, pinta(c) {   // ADR 227: la alfa no deja entrar a un invitado de verdad
      if (typeof CUENTA === 'undefined' || !CUENTA.activa || !CUENTA.invitadoPrueba) { c.append(el('p', { textContent: tr('Aquí no hay cuenta.') })); return; }
      const p = CUENTA.invitadoPrueba, on = p.activo();
      c.append(el('p', { textContent: tr('Los juegos te tratan como invitado (comprar pide cuenta, Opciones enseña lo de invitado) sin cerrar tu sesión. Guardar o entrar con email o Google no envía nada. Se apaga al cerrar la pestaña.') }));
      c.append(el('div', { className: 'fila' }, boton(on ? tr('Volver a mi cuenta') : tr('Ver como invitado'), () => { if (p.pon(!on)) location.reload(); else aviso(tr('No se ha podido guardar en este navegador')); })));
    } },
    { titulo: 'Ahorro de batería', tab: 'pantalla', pinta(c) {
      if (typeof AHORRO === 'undefined') { c.append(el('p', { textContent: tr('Este juego no carga el ahorro de core.') })); return; }
      c.append(el('p', { textContent: tr('El mismo interruptor que en Opciones (ADR 218): se cambia en caliente, en mitad de la partida. Mira el contador de fps al cambiarlo.') }));
      const b = boton('', () => { AHORRO.cambia(); pintaB(); });
      const pintaB = () => { b.textContent = AHORRO.activo() ? tr('Apagar el ahorro') : tr('Encender el ahorro'); };
      pintaB(); c.append(el('div', { className: 'fila' }, b));
    } },
    { titulo: 'Modo desarrollo', tab: 'avanzado', soloDesarrollo: true, noEnApp: true, pinta(c) {
      c.append(el('p', { textContent: tr('Se activa solo en localhost, o con ?dev=1 en la dirección (se recuerda en este navegador).') }));
      c.append(el('div', { className: 'fila' }, boton(tr('Apagarlo en este navegador'), () => { try { localStorage.setItem('fansof-dev', '0'); } catch (e) { /* sin guardar */ } location.reload(); })));
    } },
  ];
  if (typeof UTILIDADES_JUEGO !== 'undefined') UTILIDADES.splice(1, 0, ...UTILIDADES_JUEGO.map(u => Object.assign({ soloDesarrollo: true }, u, { tab: 'juego', propia: true })));   // las propias del juego (ver arriba): escriben su partida, así que solo salen donde hay modo desarrollo o alfa; una puede salir en todas con soloDesarrollo: false

  const estilo = el('style', { textContent: `
    #dev-boton { position: fixed; left: 6px; bottom: 6px; z-index: 99998; font: 800 11px/1 system-ui, sans-serif; letter-spacing: 1px; padding: 6px 8px; border-radius: 8px; border: 2px solid #20102c; background: #ffcb3d; color: #20102c; opacity: 0.55; cursor: pointer; }
    #dev-boton:hover, #dev-boton:focus-visible { opacity: 1; }
    #dev-panel { position: fixed; inset: 0; z-index: 99999; background: rgba(6, 10, 16, .9); display: flex; align-items: flex-start; justify-content: center; overflow: auto; padding: 12px; box-sizing: border-box; font: 14px/1.4 system-ui, sans-serif; color: #e6e9f0; }
    #dev-panel[hidden], #dev-panel [hidden] { display: none; }
    #dev-panel .caja { width: 100%; max-width: 560px; background: #12151c; border: 3px solid #2c4a5a; border-radius: 14px; padding: 12px; }
    #dev-panel h2 { margin: 0 0 8px; font-size: 18px; color: #f5b14c; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    #dev-panel .pestanas { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 10px; }
    #dev-panel .pestanas button { min-height: 44px; background: transparent; color: #e6e9f0; border: 2px solid var(--tono); border-radius: 10px; padding: 2px 12px; }
    #dev-panel .pestanas button.activa { background: var(--tono); color: #10202b; }
    #dev-panel .sec { background: #1a1f29; border: 1px solid #2c4a5a; border-radius: 10px; padding: 10px; margin-bottom: 8px; }
    #dev-panel h3 { margin: 0 0 2px; font-size: 14px; color: #e6e9f0; }
    #dev-panel p { margin: 4px 0; color: #9fb3c0; }
    #dev-panel table { border-collapse: collapse; user-select: text; -webkit-user-select: text; } #dev-panel td { padding: 2px 10px 2px 0; vertical-align: top; } #dev-panel td:first-child { color: #9fb3c0; }
    #dev-panel .fila { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; }
    #dev-panel button { min-height: 44px; font: 700 13px system-ui, sans-serif; padding: 6px 12px; border-radius: 9px; border: 2px solid #2d8aa6; background: #1f5a6e; color: #e6e9f0; cursor: pointer; }
    #dev-panel button.peligro { background: #5a1f1f; border-color: #b91c1c; color: #fca5a5; }
    #dev-panel h2 button { min-height: 40px; background: transparent; border-color: #f5b14c; color: #f5b14c; }
    #dev-panel textarea { width: 100%; box-sizing: border-box; margin-top: 4px; background: #0b0e13; color: #e6e9f0; border: 2px solid #2c4a5a; border-radius: 8px; font: 12px/1.3 ui-monospace, monospace; }
    #dev-panel input { min-height: 40px; background: #0b0e13; color: #e6e9f0; border: 2px solid #2c4a5a; border-radius: 8px; padding: 0 8px; }
    #dev-aviso { min-height: 18px; color: #86efac; font-weight: 700; }
  ` });
  const panel = el('div', { id: 'dev-panel', hidden: true });
  panel.setAttribute('translate', 'no');
  const caja = el('div', { className: 'caja' });
  const cierra = () => { panel.hidden = true; };
  const nombre = typeof AJUSTES !== 'undefined' && AJUSTES.nombre ? ' · ' + AJUSTES.nombre : '';
  caja.append(el('h2', {}, tr('Desarrollo') + nombre, boton(tr('CERRAR'), cierra)), el('div', { id: 'dev-aviso' }));
  // con el rol «alfa» en la web publicada (sin modo desarrollo ni alfa) se quitan las que solo actúan en el modo desarrollo; en la app (que solo
  // abre el panel a un probador) salen como en la alfa, menos las que allí no actúan (ADR 316)
  const enApp = !!NUCLEO.nativa, enRelease = !NUCLEO.desarrollo && !NUCLEO.alfa && !enApp;
  const CLAVE_PESTANA = 'fansof-dev-pestana';
  const grupos = reparte(UTILIDADES, enRelease, enApp), tabs = el('div', { className: 'pestanas' }), cuerpos = {};
  const recuerda = () => { try { return localStorage.getItem(CLAVE_PESTANA); } catch (e) { return null; } };
  const ver = id => {
    for (const g of grupos) { cuerpos[g.id].hidden = g.id !== id; tabs.querySelector('[data-tab="' + g.id + '"]').classList.toggle('activa', g.id === id); }
    try { localStorage.setItem(CLAVE_PESTANA, id); } catch (e) { /* sin guardar */ }
  };
  for (const g of grupos) {
    const b = boton(tr(g.titulo), () => ver(g.id), { className: 'tab' }); b.dataset.tab = g.id; b.style.setProperty('--tono', g.tono); tabs.append(b);
    const cuerpo = cuerpos[g.id] = el('div'), entradas = [];
    for (const u of g.utilidades) {
      const sec = el('div', { className: 'sec' }, el('h3', { textContent: tr(u.titulo) })); if (u.ayuda) sec.append(el('p', { textContent: tr(u.ayuda) }));
      const c = el('div'); sec.append(c); cuerpo.append(sec); entradas.push({ u, sec, c });
      try { u.pinta(c); } catch (e) { c.textContent = 'Error: ' + e.message; }
    }
    if (g.id === 'juego' && typeof DEV_GRUPOS !== 'undefined') DEV_GRUPOS.convierte({ cuerpo, entradas, tr, aviso });   // «Este juego»: grupos plegables, atajos y buscador (desarrollo-grupos.js)
    caja.append(cuerpo);
  }
  if (!grupos.length) return;   // nada que enseñar: sin botón
  caja.insertBefore(tabs, cuerpos[grupos[0].id]);
  ver(grupos.some(g => g.id === recuerda()) ? recuerda() : grupos[0].id);
  panel.append(caja); panel.addEventListener('click', e => { if (e.target === panel) cierra(); });
  const abre = el('button', { id: 'dev-boton', textContent: 'DEV', title: 'Utilidades de desarrollo', onclick: () => { panel.hidden = !panel.hidden; if (!panel.hidden) { pintaFlags(); pintaProbador(); } } });
  abre.setAttribute('translate', 'no');
  document.head.append(estilo); document.body.append(abre, panel);
  FLOTANTES.movible(abre, { id: 'dev', borde: 'abajo', a: 0 });   // en la alfa, en local y en la app de un probador se arrastra a cualquier borde; de serie, abajo a la izquierda como siempre (ADR 217)
  pintaProbador();   // ya con su título puesto: sin cuenta de probador, el bloque no se ve
  if (new URLSearchParams(location.search).get('devabrir')) panel.hidden = false;
})();
