// Fans Of · /gestion · FLUJO · principal (tarea #321): la COMPOSICIÓN de la pestaña «Flujo» del grupo Tablero, justo después de «Tablero». Al abrirla pide
// gestion_tareas (y aparte gestion_flujo_personas, para la tarjeta «Lo que hizo cada uno», tarea 554, y gestion_flujo_grandes, para «Las tareas más grandes», tarea 593), se queda con las tareas y la hora, y repinta con FLUJO.resumen y FLUJO.vista cada vez que se elige otro juego (sin volver a pedir nada).
// Tocar una tarea de las listas abre su enlace directo en el Tablero (TABLERO.enlaceTarea, tarea #302). Usa de gestion/index.html: rpc(), leerToken(),
// esc(), fecha(), textoError() y $(); de catalogo.js y nav.js, el nombre de cada juego.
'use strict';
(() => {
  const PAN = 'pan-flujo';
  let turno = 0;   // cada carga tiene su número: una respuesta de una carga vieja no pisa lo de la nueva
  const estado = { tareas: null, ahora: null, clave: '', nombres: {}, dias: null, diasError: '', periodo: 'semana', grandes: null, grandesError: '', cifras: null, cifrasError: '', hechas: null, nombresError: '' };   // dias: lo de cada persona (gestion_flujo_personas, tarea 554); periodo: cómo se ven (tarea 564)
  const enlace = id => TABLERO.enlaceTarea(location, id);
  const nombreDe = clave => (clave === FLUJO.SIN_JUEGO ? 'Sin juego' : estado.nombres[clave] || GESTION_NAV.nombreDe(clave));
  // Los nombres de los juegos salen de biblioteca/juegos.json (GESTION_CATALOGO, como la pestaña «Juegos»); si no se puede leer, se dice y se ven los de nav.js o el id
  async function leeNombres() {
    try {
      const r = await fetch('../biblioteca/juegos.json', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const nombres = Object.fromEntries(GESTION_CATALOGO.leer(await r.json()).map(j => [j.id, j.nombre]));
      estado.nombresError = '';
      return nombres;
    } catch (e) {
      estado.nombresError = e.message;
      return {};
    }
  }

  function repinta() {
    const juegos = FLUJO.juegos(estado.tareas, nombreDe);
    if (estado.clave && !juegos.some(j => j.clave === estado.clave)) estado.clave = '';   // el juego elegido ya no tiene tareas
    const r = FLUJO.resumen(estado.tareas, estado.ahora, { clave: estado.clave, nombre: nombreDe(estado.clave) });
    FLUJO.vista.pinta($(PAN), { r, juegos, clave: estado.clave, cuando: fecha(estado.ahora.toISOString()), esc, enlace, personas: personas(), grandes: grandes(), duelo: duelo(), cadaUno: cifras(), nombreDe });
    if (estado.nombresError) $(PAN).insertAdjacentHTML('afterbegin', `<div class="caja aviso">No se ha podido leer el catálogo de juegos: ${esc(estado.nombresError)}</div>`);
  }
  // La tarjeta «Lo que hizo cada uno»: su resumen, null mientras carga o { error } si no se pudo leer (el resto del Flujo no depende de ella)
  function personas() {
    if (estado.diasError) return { error: estado.diasError };
    if (!estado.dias) return null;
    const r = FLUJO.personas.resumen(estado.dias, estado.ahora, estado.clave, estado.periodo);
    // El desplegable de tareas hechas va aparte: si aún carga o falla, la tarjeta se ve igual, sin él
    return { ...r, hechas: estado.hechas ? FLUJO.hechas.resumen(estado.hechas, estado.ahora, estado.clave, estado.periodo) : null };
  }
  // «El duelo de la semana» (tarea 837): sale de lo de cada uno y, para la tarea estrella, de las tareas grandes; si fallan solo las grandes, se pinta sin estrella
  function duelo() {
    if (estado.diasError) return { error: estado.diasError };
    if (!estado.dias || (!estado.grandes && !estado.grandesError)) return null;   // sin las grandes (fallo) se pinta igual, sin tarea estrella
    return FLUJO.duelo.resumen(estado.dias, estado.grandes || [], estado.ahora, estado.clave);
  }
  // «Cifras de cada uno» (tarea 837): null mientras carga o { error } si no se pudo leer
  function cifras() {
    if (estado.cifrasError || estado.diasError) return { error: estado.cifrasError || estado.diasError };
    return estado.cifras && estado.dias ? FLUJO.cifras.resumen(estado.cifras, estado.dias, estado.clave) : null;
  }
  // La tarjeta «Las tareas más grandes» (tarea 593): su resumen, null mientras carga o { error } si no se pudo leer
  function grandes() {
    if (estado.grandesError) return { error: estado.grandesError };
    return estado.grandes ? FLUJO.grandes.resumen(estado.grandes, estado.clave) : null;
  }
  // Pide aparte una función de solo lectura y guarda lo que devuelve en `estado[campo]` (o el error en `estado[campo + 'Error']`):
  // si tarda o falla, el resto del Flujo ya está pintado
  async function cargaAparte(mio, funcion, campo, saca) {
    let datos = null, error = '';
    try {
      datos = saca(await rpc(funcion, { p_token: leerToken() }));
    } catch (e) {
      error = textoError(e);
    }
    if (mio !== turno) return;
    estado[campo] = datos; estado[campo + 'Error'] = error;
    if (estado.tareas) repinta();   // las tareas de esta carga ya están: si no, las pinta cargar() con esto dentro
  }
  async function cargar() {
    const cont = $(PAN);
    cont.innerHTML = '<div class="caja ayuda">Cargando el flujo del tablero…</div>';
    const mio = ++turno;
    estado.tareas = null; estado.dias = null; estado.diasError = ''; estado.grandes = null; estado.grandesError = ''; estado.cifras = null; estado.cifrasError = ''; estado.hechas = null;
    const deCadaUno = cargaAparte(mio, 'gestion_flujo_personas', 'dias', d => (d && d.dias) || []);
    const lasGrandes = cargaAparte(mio, 'gestion_flujo_grandes', 'grandes', d => (d && d.tareas) || []);
    const lasCifras = cargaAparte(mio, 'gestion_flujo_cifras', 'cifras', d => (d && d.filas) || []);
    const lasHechas = cargaAparte(mio, 'gestion_flujo_hechas', 'hechas', d => (d && d.tareas) || []);   // el desplegable de «Lo que hizo cada uno»
    try {
      const [datos, nombres] = await Promise.all([rpc('gestion_tareas', { p_token: leerToken() }), leeNombres()]);
      if (mio !== turno) return;
      estado.nombres = nombres;
      estado.tareas = (datos && datos.tareas) || [];
      estado.ahora = new Date();
      repinta();
    } catch (e) {
      if (mio !== turno) return;
      cont.innerHTML = `<div class="caja aviso">No se ha podido leer el tablero: ${esc(textoError(e))}</div>`;
    }
    await Promise.all([deCadaUno, lasGrandes, lasCifras, lasHechas]);
  }
  const elige = clave => { estado.clave = clave; repinta(); };
  function conecta() {
    const cont = $(PAN);
    cont.addEventListener('click', ev => {
      if (ev.target.closest('[data-fl-todos]')) elige('');
      const p = ev.target.closest('[data-fl-periodo]');
      if (p) { estado.periodo = FLUJO.personas.periodoDe(p.dataset.flPeriodo); repinta(); }   // solo vuelve a calcular: los datos ya están
    });
    cont.addEventListener('change', ev => { const s = ev.target.closest('[data-fl-juego]'); if (s) elige(s.value); });
    let espera = null;   // al girar el móvil o cambiar el ancho, las barras se rehacen con su ancho nuevo
    window.addEventListener('resize', () => {
      clearTimeout(espera);
      espera = setTimeout(() => { if (estado.tareas && !cont.hidden) FLUJO.vista.ajusta(cont, FLUJO.resumen(estado.tareas, estado.ahora, { clave: estado.clave }), personas()); }, 150);
    });
  }
  conecta();
  GESTION_NAV.seccion({ id: 'flujo', pan: PAN, etiqueta: 'Flujo', orden: 0.5, grupo: 'tablero', cargar });
})();
