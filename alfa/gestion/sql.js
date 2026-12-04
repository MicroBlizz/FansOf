// Fans Of · /gestion → Global → SQL (ADR 110, «main manda»): cómo van los SQL del servidor. Un SQL se aplica solo al llegar a main: el servicio de Yoshi
// (herramientas/sql/aplica.py) lo ensaya con su vuelta atrás y lo aplica, en orden. Aquí se ve la señal del servicio, el fichero que toca y lo último aplicado.
// Solo lo que puede perder datos espera aquí la aprobación de Arkioner o de Pepins (dos toques: el segundo confirma), con copia de la base justo antes.
// Si uno falla o se rechaza, la cola se para en él: se corrige el fichero en main o se pulsa «Reintentar». Nada se ejecuta desde el navegador.
// Deshacer en producción el último aplicado (SQL 139): dos toques; Yoshi lo hace con copia previa y con la vuelta atrás que se ensayó al aplicarlo.
// El vigía (SQL 140): la última copia nocturna válida (en rojo si falló o pasa de 26 h) y la validación de cada noche (cambios hechos por fuera del motor).
// Datos (servidor/133-sql-en-orden.sql, 139 y 140): gestion_sql_estado, gestion_sql_aprueba (con la huella del texto leído), gestion_sql_rechaza, gestion_sql_reintenta,
// gestion_sql_deshaz (con la huella de la vuelta atrás), gestion_sql_deshaz_quita y gestion_sql_vigia.
// Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fecha(), textoError() y $(); GESTION_NAV (nav.js).
'use strict';
const GESTION_SQL = (() => {
  const ESTADOS = { pendiente: 'le toca: Yoshi lo coge en la siguiente vuelta', esperando: 'puede perder datos: espera tu aprobación', aprobado: 'aprobado: Yoshi lo aplica en la siguiente vuelta',
    aplicando: 'ensayándose y aplicándose ahora', fallido: 'falló: no se aplicó', rechazado: 'rechazado', deshecho: 'deshecho' };
  const MOTOR = { al_dia: 'Al día: todo lo de main está aplicado.', aplicando: 'Aplicando un SQL.', espera_boton: 'Esperando una aprobación.', bloqueado: 'Parado: algo impide seguir.' };
  const CALLADO = 5 * 60 * 1000;   // sin señal más de este tiempo, el servicio se da por caído
  let armado = null;   // el fichero cuyo «Aprobar», «Volver a aplicarlo» o «Deshacer» ya se pulsó una vez
  const SEGURO = { aprobar: 'Seguro: aplicar en producción', reaplicar: 'Seguro: aplicar en producción', deshacer: 'Seguro: deshacer en producción' };
  const pan = document.createElement('div'); pan.id = 'pan-sql'; pan.hidden = true;
  $('pan-config').parentNode.appendChild(pan);

  // La pestaña dice cuántos esperan aprobación y, con «!», si algo más pide atención (se calcula al entrar en /gestion, sin abrirla)
  const etiqueta = (n, aviso) => 'SQL' + (n > 0 || aviso ? ' (' + [n > 0 ? n : '', aviso ? '!' : ''].filter(Boolean).join(' · ') + ')' : '');
  const corta = h => String(h || '').slice(0, 12);
  const boton = (accion, s, texto, clase) => `<button${clase ? ` class="${clase}"` : ''} data-sql="${accion}" data-fichero="${esc(s.fichero)}" data-huella="${esc(s.huella)}">${texto}</button>`;
  // qué se puede hacer con el fichero que toca, según su estado
  const ACCIONES = {
    esperando: s => boton('aprobar', s, armado === s.fichero ? SEGURO.aprobar : 'Aprobar', 'peligro') + boton('rechazar', s, 'Rechazar'),
    aprobado: s => boton('rechazar', s, 'Retirar la aprobación'),
    fallido: s => boton('reintentar', s, 'Reintentar'),
    rechazado: s => boton('reintentar', s, 'Volver a ponerlo en espera'),
    deshecho: s => boton('reaplicar', s, armado === s.fichero ? SEGURO.reaplicar : 'Volver a aplicarlo', 'peligro'),
  };
  const PARADA = { fallido: 'La cola está parada aquí: los SQL posteriores no se aplican hasta que este se corrija en main (vuelve a intentarse solo) o pulses «Reintentar».',
    rechazado: 'La cola está parada aquí hasta que el fichero cambie o salga de main.', deshecho: 'No se vuelve a aplicar hasta que el fichero cambie o salga de main, o pulses «Volver a aplicarlo» (dos toques).' };
  // la hora con la que se mide el silencio del servicio es la de la base (viene en la respuesta), no la del reloj de quien mira
  const horaDe = d => (d.generado && new Date(d.generado).getTime()) || Date.now();
  function motor(m, ahora) {
    if (!m) return '<div class="caja"><b>Servicio de Yoshi:</b> todavía no ha dado señal.</div>';
    const callado = ahora - new Date(m.visto).getTime() > CALLADO;
    return `<div class="caja"><b>Servicio de Yoshi:</b> ${esc(MOTOR[m.estado] || m.estado)}`
      + (m.detalle ? `<div class="meta">${esc(m.detalle)}</div>` : '')
      + `<div class="meta">Última señal: ${fecha(m.visto)}${m.commit_main ? ' · main en ' + esc(String(m.commit_main).slice(0, 7)) : ''}</div>`
      + (callado ? '<div class="aviso" role="alert">Lleva más de cinco minutos sin dar señal: Yoshi está apagado o el servicio svc-aplica-sql está parado. Mientras tanto no se aplica nada.</div>' : '') + '</div>';
  }
  function enCola(s) {
    const acciones = ACCIONES[s.estado] ? `<div class="accion">${ACCIONES[s.estado](s)}</div>` : '';
    return `<article class="cuenta"><div class="cab"><span class="codigo">${esc(s.fichero)}</span><span class="estado si">${esc(ESTADOS[s.estado] || s.estado)}</span>`
      + `<span class="meta">${s.boton ? 'con botón' : 'automático'} · huella ${esc(corta(s.huella))}${s.aprobado_por ? ' · aprobado por ' + esc(s.aprobado_por) : ''}</span></div>`
      + (s.boton ? `<div class="meta"><b>Puede perder datos:</b> ${esc(s.motivos || 'lo declara el fichero')}. Antes de aplicarlo Yoshi hace una copia de la base y lo ensaya; si algo falla, no se aplica.</div>` : '')
      + (s.texto ? `<details${s.estado === 'esperando' ? ' open' : ''}><summary>El SQL entero</summary><pre>${esc(s.texto)}</pre></details>` : '')
      + (s.resultado ? `<details open><summary>Resultado</summary><pre>${esc(s.resultado)}</pre></details>` : '')
      + (PARADA[s.estado] ? `<div class="meta">${PARADA[s.estado]}</div>` : '') + acciones + '</article>';
  }
  // Lo que tardó el fichero en aplicarse (SQL 137); los aplicados antes no se midieron
  const tardo = ms => ms == null ? '-' : ms < 1000 ? ms + ' ms' : ms < 60000 ? (ms / 1000).toFixed(1).replace('.', ',') + ' s' : minutos(Math.round(ms / 1000));
  const minutos = s => Math.floor(s / 60) + ' min ' + (s % 60) + ' s';
  const aplicado = a => `<tr><td>${esc(a.fichero)}</td><td>${fecha(a.aplicado)}</td><td>${tardo(a.duracion_ms)}</td><td>${esc(a.via || '-')}</td><td>${esc(a.aprobacion || '-')}</td><td>${esc(a.nota || '-')}</td><td>${esc(corta(a.huella) || '-')}</td></tr>`;
  // Deshacer: el servidor dice cuál se puede (d.deshacible: el último aplicado, posterior al motor y con su vuelta atrás ensayada; SQL 139)
  const DESHACER = { pedido: 'pedido: Yoshi lo deshace en la siguiente vuelta, con copia previa', deshaciendo: 'deshaciéndose ahora', fallido: 'no se deshizo' };
  function peticion(p) {
    const accion = p.estado === 'pedido' ? boton('quitar', p, 'Retirar la petición') : p.estado === 'fallido' ? boton('quitar', p, 'Quitar el aviso') : '';
    return `<article class="cuenta"><div class="cab"><span class="codigo">Deshacer ${esc(p.fichero)}</span><span class="estado si">${esc(DESHACER[p.estado] || p.estado)}</span>`
      + `<span class="meta">pedido por ${esc(p.pedido_por)} · ${fecha(p.pedido_en)}</span></div>`
      + (p.resultado ? `<details open><summary>Resultado</summary><pre>${esc(p.resultado)}</pre></details>` : '') + (accion ? `<div class="accion">${accion}</div>` : '') + '</article>';
  }
  function deshacer(d) {
    if (d.deshacer) return '<h3>Deshacer</h3>' + peticion(d.deshacer);
    const u = d.deshacible;
    if (!u) return '';
    const s = { fichero: u.fichero, huella: u.vuelta };
    return `<h3>Deshacer</h3><div class="caja"><div class="meta">El último aplicado es ${esc(u.fichero)}. Si hace falta, se deshace en producción con la vuelta atrás que se ensayó al aplicarlo; antes, Yoshi hace una copia de la base. Lo que el fichero añadió (una columna, una tabla) se pierde. No se vuelve a aplicar solo.</div>`
      + `<div class="accion">${boton('deshacer', s, armado === u.fichero ? SEGURO.deshacer : 'Deshacer ' + esc(u.fichero), 'peligro')}</div></div>`;
  }
  // El vigía (SQL 140): las copias y la validación nocturna, con la hora de la base
  const DIA_Y_PICO = 26 * 3600 * 1000, DOS_HORAS = 2 * 3600 * 1000;
  const PARADO = '<div class="aviso" role="alert">El vigía no da señal: el servicio svc-aplica-sql de Yoshi está parado o el vigía falla (mira su registro). Mientras tanto nadie mira las copias ni la base.</div>';
  const NOCHE = { bien: 'Bien: nadie ha cambiado la base por fuera del motor.', diferencias: 'Hay cambios hechos por fuera del motor.',
    no_se_pudo: 'No se pudo validar (se reintenta solo en una hora).', primera_foto: 'Primera foto guardada: la noche que viene se compara con ella.' };
  const hace = ms => ms < 3600000 ? Math.max(0, Math.round(ms / 60000)) + ' min' : Math.round(ms / 3600000) + ' h';
  // Lo que pone algo en rojo, una sola vez para la pantalla y para la marca de la pestaña
  const ROJO = {
    copia: (v, ahora) => !!v && !!v.copia_visto && (!v.copia_valida || ahora - Date.parse(v.copia_valida) > DIA_Y_PICO || (!!v.copia_fallida && Date.parse(v.copia_fallida) > Date.parse(v.copia_valida))),
    copiasCalladas: (v, ahora) => !!v && !!v.copia_visto && ahora - Date.parse(v.copia_visto) > DOS_HORAS,
    validacionVieja: (v, ahora) => !!v && !!v.validado && ahora - Date.parse(v.validado) > DIA_Y_PICO + DOS_HORAS,   // la de anoche puede llegar hasta las 06:30 UTC, con sus reintentos
    diferencias: v => !!v && v.resultado === 'diferencias',
  };
  function copias(v, ahora) {
    if (!v || !v.copia_visto) return '<div class="meta"><b>Copia nocturna:</b> el servicio aún no ha mirado las copias.</div>';
    const valida = v.copia_valida ? Date.parse(v.copia_valida) : 0;
    const mal = ROJO.copia(v, ahora), callado = ROJO.copiasCalladas(v, ahora);
    return `<div class="meta"><b>Copia nocturna:</b> ${valida ? 'la última válida es de ' + fecha(v.copia_valida) + ' (hace ' + hace(ahora - valida) + ')' : 'no hay ninguna válida'}. ${esc(v.copia_detalle || '')}</div>`
      + (mal ? '<div class="aviso" role="alert">La copia nocturna de la base ha fallado o tiene más de 26 horas: mira el servicio svc-copias-supabase en Yoshi (docs/servidor/COPIAS.md).</div>' : '')
      + (callado ? PARADO : '');
  }
  function validacion(v, ahora) {
    if (!v || !v.validado) return '<div class="meta"><b>Validación nocturna:</b> aún no ha corrido (cada noche desde las 04:30 UTC).</div>';
    const vieja = ROJO.validacionVieja(v, ahora);
    return `<div class="meta"><b>Validación nocturna:</b> ${esc(NOCHE[v.resultado] || v.resultado)} · ${fecha(v.validado)}</div>`
      + (vieja ? PARADO : '')
      + (v.detalle ? `<details${v.resultado === 'diferencias' ? ' open' : ''}><summary>Detalle</summary><pre>${esc(v.detalle)}</pre></details>` : '')
      + (ROJO.diferencias(v) ? '<div class="aviso" role="alert">Alguien ha cambiado la base sin pasar por un SQL de main: el cambio va en un fichero nuevo de servidor/ (o se deshace a mano con un SQL nuevo).</div>' : '');
  }
  function vigilancia(r) {
    if (!r) return '';
    if (r.error) return `<h3>Copias y validación nocturna</h3><div class="caja"><div class="aviso" role="alert">No se pudo leer: ${esc(r.error)}</div></div>`;
    const ahora = Date.parse(r.ahora) || Date.now();
    return '<h3>Copias y validación nocturna</h3><div class="caja">' + copias(r.vigia, ahora) + validacion(r.vigia, ahora) + '</div>';
  }
  function vista(d, aviso, ahora) {
    const C = d.cola || [], A = d.aplicados || [];
    return '<div class="caja ayuda"><b>SQL del servidor.</b> Un SQL se aplica solo al llegar a main: el servicio de Yoshi lo ensaya en una copia de la base (lo aplica, lo deshace con su vuelta atrás '
      + 'y comprueba que queda igual) y después lo aplica en producción, siempre en orden. Solo lo que puede perder datos espera aquí tu aprobación.'
      + '<div class="accion"><button data-sql="refrescar">Refrescar</button></div></div>'
      + `<div class="aviso" id="sql-aviso" role="alert">${esc(aviso || '')}</div>` + motor(d.motor, ahora == null ? horaDe(d) : ahora) + vigilancia(d.vigilancia)
      + (C.length ? '<h3>El que toca</h3>' + C.map(enCola).join('') : '')
      + deshacer(d) + (A.length ? '<h3>Últimos aplicados</h3><div class="caja tabla-caja"><table class="sql-aplicados"><thead><tr><th>Fichero</th><th>Cuándo</th><th>Tardó</th><th>Por dónde</th><th>Con qué permiso</th><th>Ensayo</th><th>Huella</th></tr></thead><tbody>' + A.map(aplicado).join('') + '</tbody></table></div>' : '');
  }
  // un servidor sin el SQL 133 no tiene la función: se dice claro en vez de un error técnico
  const sinFuncion = e => /Could not find the function|PGRST202|does not exist/.test(String(e && e.message));
  // sin el SQL 140 no hay vigía: la pantalla sigue sin esa parte; y un fallo al leerlo se dice en su sitio sin quitar los botones del motor
  async function leerVigia() {
    try { return await rpc('gestion_sql_vigia', { p_token: leerToken() }); } catch (e) { return sinFuncion(e) ? null : { error: textoError(e) }; }
  }
  const esperan = d => (d.cola || []).filter(s => s.estado === 'esperando').length;
  // Cierto si algo pide atención aparte de aprobar: el servicio parado o callado, un fallo en la cola o al deshacer, o el vigía en rojo
  function pideAtencion(d, ahora) {
    const m = d.motor, r = d.vigilancia, v = r && r.vigia, hora = (r && Date.parse(r.ahora)) || ahora;
    const motorMal = !m || m.estado === 'bloqueado' || ahora - new Date(m.visto).getTime() > CALLADO;
    const colaMal = (d.cola || []).some(s => s.estado === 'fallido') || (!!d.deshacer && d.deshacer.estado === 'fallido');
    return motorMal || colaMal || (!!r && (!!r.error || Object.values(ROJO).some(f => f(v, hora))));
  }
  async function cargar() {
    try {
      const [d, vigia] = await Promise.all([rpc('gestion_sql_estado', { p_token: leerToken() }), leerVigia()]);
      d.vigilancia = vigia;
      pan.innerHTML = vista(d, ''); GESTION_NAV.etiqueta('sql', etiqueta(esperan(d), pideAtencion(d, horaDe(d))));
    } catch (e) {
      pan.innerHTML = `<div class="caja">${sinFuncion(e) ? 'Esta pantalla necesita el SQL 133 del servidor, que aún no está aplicado: lo aplica solo el servicio de Yoshi en cuanto arranque con la versión nueva.' : esc(textoError(e))}</div>`;
    }
  }
  const MOTIVOS = { huella_cambiada: 'El SQL ha cambiado en main desde que lo abriste: vuelve a leerlo.', estado: 'Ese SQL ya no está esperando.', no_existe: 'Ese SQL ya no está en la cola.',
    no_es_el_ultimo: 'Ese SQL ya no es el último aplicado: solo se deshace el último.', del_motor: 'El motor (SQL 133 y 139) y lo anterior no se deshacen desde aquí.',
    sin_vuelta_ensayada: 'Ese SQL no tiene una vuelta atrás ensayada: no se puede deshacer desde aquí.', ya_pedido: 'Ya hay una petición de deshacer en marcha.' };
  const LLAMADAS = {
    aprobar: (fichero, huella) => rpc('gestion_sql_aprueba', { p_token: leerToken(), p_fichero: fichero, p_huella: huella }),
    rechazar: fichero => rpc('gestion_sql_rechaza', { p_token: leerToken(), p_fichero: fichero, p_motivo: null }),
    reintentar: fichero => rpc('gestion_sql_reintenta', { p_token: leerToken(), p_fichero: fichero }),
    reaplicar: fichero => rpc('gestion_sql_reintenta', { p_token: leerToken(), p_fichero: fichero }),
    deshacer: (fichero, huella) => rpc('gestion_sql_deshaz', { p_token: leerToken(), p_fichero: fichero, p_vuelta: huella }),
    quitar: () => rpc('gestion_sql_deshaz_quita', { p_token: leerToken() }),
  };
  async function pulsar(b) {
    const { sql, fichero, huella } = b.dataset;
    if (sql === 'refrescar') { armado = null; b.disabled = true; b.textContent = 'Leyendo…'; await cargar(); return; }
    if (SEGURO[sql] && armado !== fichero) { armado = fichero; b.textContent = SEGURO[sql]; return; }
    armado = null; b.disabled = true;
    const r = await LLAMADAS[sql](fichero, huella);
    await cargar();
    if (r && r.ok === false && $('sql-aviso')) $('sql-aviso').textContent = MOTIVOS[r.motivo] || 'No se pudo: la lista ha cambiado.';
  }
  pan.onclick = async ev => {
    const b = ev.target.closest('button[data-sql]'); if (!b) return;
    try { await pulsar(b); } catch (e) { if ($('sql-aviso')) $('sql-aviso').textContent = textoError(e); b.disabled = false; }
  };
  GESTION_NAV.seccion({ id: 'sql', pan: 'pan-sql', etiqueta: 'SQL', orden: 7.5, cargar });
  document.addEventListener('gestion-abierta', cargar);   // al entrar en /gestion: la marca de la pestaña sale sin abrirla
  return { cargar, etiqueta, vista, enCola, motor, pulsar, vigilancia, pideAtencion };
})();
