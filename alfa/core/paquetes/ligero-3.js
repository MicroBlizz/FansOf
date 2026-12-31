// Fans Of · paquete core/paquetes/ligero-3.js (construir, ADR 276): 22 archivos; la tabla de líneas va en core/paquetes/ligero-3.js.lineas.json
// Fans Of · CUENTA: la partida también en la nube (Supabase), sin que el jugador tenga que hacer nada. Plan: PLAN-CUENTAS.md (pasos 2 y 3).
//
// · La primera vez que hay conexión se crea una cuenta de invitado (sin nombre ni email) y se guarda en este navegador; vale para todos los juegos.
// · La partida se sigue guardando primero aquí (saveGame). Cada cambio la marca como pendiente y se sube un rato después, al ocultar la página
//   y al volver la conexión. En la nube hay una fila por juego, con un número de versión que sube en cada subida.
// · Al abrir el juego se mira la nube: si otro aparato subió una más nueva y aquí no hay nada pendiente, se usa esa (recargando la página);
//   si las dos cambiaron de verdad (la de aquí no está contenida en la de la nube: cuenta/dominio/sincronia.js, ADR 385), se pregunta cuál quedarse (una vez por
//   partida de la nube: cuenta/dominio/eleccion.js). Sin conexión no pasa nada: se juega igual y se sube al volver.
// · La nube también se mira al volver a la pestaña o a la app, y el final de la sesión se sube al ocultarse la página (con keepalive si cabe).
// · La partida de aquí es de la cuenta que la sincronizó (la nota del aparato apunta su dueña): con OTRA cuenta no se sube ni se ofrece (cuenta/adaptadores/cuenta-duena.js).
// · Los trozos: cuenta-almacen.js (la partida de aquí), cuenta-ventana.js (lo que ve la persona) y cuenta-duena.js (de quién es la partida).
// · No funciona dentro de otra página (el comparador), ni en un archivo abierto a mano, ni con ?nube=0.
'use strict';
const CUENTA = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co';
  const CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las reglas de la base de datos
  const SESION = 'fansof-cuenta', APARATO = 'fansof-aparato', META = SAVE_KEY + '-nube', ESPERA_CIERRE = 5000;
  const leer = (k, d) => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : d; } catch (e) { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const almacen = CUENTA_ALMACEN.crea({ almacen: (() => { try { return localStorage; } catch (e) { return null; } })(), clave: SAVE_KEY });   // la partida de este aparato
  const registra = (donde, e) => { if (typeof ERRORES !== 'undefined') ERRORES.registrar('cuenta', donde, e); };
  const sesion = () => leer(SESION, null) || {};

  const activa = (() => {
    let arriba = true; try { arriba = window.self === window.top; } catch (e) { arriba = false; }
    let apagada = false; try { apagada = new URLSearchParams(location.search).get('nube') === '0'; } catch (e) { /* sin dirección */ }
    return arriba && !apagada && !!AJUSTES.id && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  })();
  const juego = AJUSTES.nube || AJUSTES.id;      // la partida de la nube: la del juego, o otra si el juego la separa (Rouflage en la alfa: AJUSTES.nube)
  const aparato = leer(APARATO, null) || (() => { const a = Math.random().toString(36).slice(2, 10); escribir(APARATO, a); return a; })();
  // la nota del aparato (CUENTA_SINCRONIA): version (la de la nube con la que coincide lo de aquí), pendiente (hay cambios aquí sin subir), base (la huella de esa
  // partida), usuario, invitado y desechable (de quién es). Sin datos: pendiente si ya había partida. Es inmutable: se cambia con anota() o cambio().
  let meta = Object.freeze(leer(META, null) || { version: 0, pendiente: almacen.hay() });
  let cambios = 0, ocupado = false, temporizador = null, primero = null, estado = activa ? 'sin conectar' : 'apagada';   // primero: cuándo fue el primer cambio sin subir
  // el punto de control: la partida guardada al cargar (y, después, la de cuando se ocultó la página), para comparar con la nube sin lo que el juego guarde en los
  // primeros segundos (CUENTA_SINCRONIA.fiable). momento null: la página está oculta y aún no ha vuelto
  let control = { texto: almacen.texto(), momento: Date.now() };
  const bytes = t => { let n = 0; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); n += c < 0x80 ? 1 : c < 0x800 ? 2 : 3; } return n; };
  const guardarMeta = () => escribir(META, meta);
  // la nota nueva: lo dado sobre lo que había, con la cuenta de ahora de dueña (solo tras alinearDuena: antes, la dueña es otra)
  let cuentaDe = null;   // la cuenta con la que empezó la sincronización: si la sesión cambia a medias (cerrar sesión), lo que acabe no se apunta a otra
  const anota = datos => { if (cuentaDe !== null && sesion().usuario !== cuentaDe) return; meta = CUENTA_SINCRONIA.apunta(meta, sesion(), Object.assign({ version: meta.version, pendiente: meta.pendiente, base: meta.base || '' }, datos)); guardarMeta(); };
  // el invitado de prueba del panel DEV (ADR 227): hace de invitado y no envía lo que cambiaría la cuenta de verdad
  const prueba = CUENTA_INVITADO_PRUEBA.crea({ almacen: (() => { try { return sessionStorage; } catch (e) { return null; } })(), permitido: NUCLEO.alfa || NUCLEO.desarrollo });
  const paraSiPrueba = () => { if (prueba.activo()) throw CUENTA_INVITADO_PRUEBA.parada(typeof tr === 'function' ? tr('Invitado de prueba: no se envía nada') : 'Invitado de prueba: no se envía nada'); };

  const { pedir, token, deSesion } = CUENTA_SESION.crea({ servidor: SERVIDOR, clave: CLAVE, sesion: SESION, leer, escribir });   // la sesión: invitado al principio; se renueva sola antes de caducar

  // ---------- subir y bajar ----------
  async function deLaNube(t) {
    const filas = await pedir('/rest/v1/partidas?select=datos,version,cambiado,huellas&juego=eq.' + encodeURIComponent(juego), { tope: RED_TOPE.MS_LARGO }, t);   // la partida entera en datos lentos: tope largo (ADR 418)
    return filas && filas[0] ? filas[0] : null;
  }
  // Toda subida pasa por aquí (la de sincronizar y la de «LA DE ESTE APARATO»): con la pausa puesta no sale ninguna, y la que ya está
  // saliendo queda en `subiendo` para que pausa(true) pueda esperarla
  let subiendo = null;
  function subir(t, version, final) {
    if (pausada) return Promise.reject(new Error('pausada'));
    const esta = subeYa(t, version, final);
    const suya = esta.catch(() => { /* el fallo lo trata quien la pidió */ }).finally(() => { if (subiendo === suya) subiendo = null; });
    subiendo = suya;
    return esta;
  }
  // final: la página se oculta; si la subida cabe en una petición que sobrevive al cierre, sale con keepalive
  async function subeYa(t, version, final) {
    const antes = cambios, huella = CUENTA_ELECCION.huella(SAVE);
    const cuerpo = JSON.stringify({ p_juego: juego, p_datos: SAVE, p_version_esperada: version, p_aparato: aparato, p_huella: huella || null });
    const r = await pedir('/rest/v1/rpc/guardar_partida', Object.assign({ method: 'POST', tope: RED_TOPE.MS_LARGO, body: cuerpo }, final && CUENTA_SINCRONIA.cabe(bytes(cuerpo)) ? { keepalive: true } : {}), t);
    if (r && r.ok) { anota({ version: r.version, pendiente: cambios !== antes, base: huella }); estado = 'al día'; return null; }
    if (!r || typeof r.version !== 'number') throw new Error('respuesta rara');   // ni guardada ni choque (un proxy, una prueba que contesta vacío): como sin conexión, nunca una pregunta
    return r;   // choque: alguien subió otra antes
  }
  // Tras elegir en la ventana, se recuerda (CUENTA_ELECCION, tarea 408): no se vuelve a preguntar por esa misma partida de la nube.
  // recargando: { texto } de la partida que ya está escrita aquí (null si se ha borrado); hasta que la página se recargue, un guardado del juego no la pisa (cambio()).
  let eleccion = null, recargando = null;
  function recarga() { location.reload(); setTimeout(CUENTA_VENTANA.sinRecargar, 5000); }
  function usar(nube, datos) {   // la de la nube pasa a ser la de aquí; la página se recarga para que el juego la lea desde el principio
    if (!nube.datos || pausada) return;
    const texto = JSON.stringify(nube.datos);
    if (!almacen.escribe(texto)) { eleccion = CUENTA_ELECCION.elige('nube', nube.version); CUENTA_VENTANA.noSeUso(almacen.ultimoError()); return; }
    recargando = { texto };
    anota(Object.assign({ version: nube.version, pendiente: false, base: CUENTA_ELECCION.huella(nube.datos) }, datos));
    recarga();
  }
  // la partida de aquí contra la que se compara la de la nube. En una mirada (al abrir o al volver) con el punto de control fiable es la que había al abrir o al
  // ocultarse la página (lo que el juego guarde en esos segundos no es progreso que proteger); si no, la de ahora
  function localDe(mirada) {
    if (mirada && control.momento !== null && CUENTA_SINCRONIA.fiable(Date.now() - control.momento)) {
      if (control.texto === null) return { hay: false, huella: '' };
      try { return { hay: true, huella: CUENTA_ELECCION.huella(JSON.parse(control.texto)) }; } catch (e) { /* texto roto: se compara con la de ahora */ }
    }
    return { hay: true, huella: CUENTA_ELECCION.huella(SAVE) };
  }
  // la nube tiene una más nueva (al mirar, o en el choque de una subida): avance directo si lo de aquí ya está contenido en ella; si no, dos partidas de verdad
  function avanza(nube, t, mirada) {
    const aqui = localDe(mirada);
    if (CUENTA_SINCRONIA.nubeNueva(meta.pendiente && aqui.hay, CUENTA_SINCRONIA.contenida(aqui.huella, meta.base, nube.huellas)) === 'usar') {
      if (CUENTA_ELECCION.paso(eleccion, nube.version) !== 'nada') usar(nube);   // 'nada': ya se intentó con esta y el navegador no dejó guardarla; no se repite el aviso
      return Promise.resolve();
    }
    return preguntar(nube, t);
  }
  // Si la partida coincide (CUENTA_ELECCION.iguales: cuenta TODO menos la hora de la visita) no se pregunta; si no, un resumen de en qué se diferencian
  // Devuelve una promesa: sincronizaYa la espera, para que el reintento de «LA DE ESTE APARATO» quede dentro de la misma sincronización
  function preguntar(nube, t) {
    if (nube.datos && CUENTA_ELECCION.iguales(nube.datos, SAVE)) {   // son la misma partida: no se pregunta, solo se apunta que ya coinciden
      anota({ version: nube.version, pendiente: false, base: CUENTA_ELECCION.huella(nube.datos) }); estado = 'al día'; return Promise.resolve();
    }
    const paso = CUENTA_ELECCION.paso(eleccion, nube.version);
    // ya eligió la de aquí: se vuelve a subir sin preguntar; si la nube ha cambiado entretanto, eso sí se pregunta
    if (paso === 'subir') return subir(t, nube.version).then(choque => choque && (choque.datos ? preguntar(choque, t) : subir(t, 0)), () => { /* se intenta otra vez luego */ });   // sin datos: la de la nube ya no existe
    if (paso === 'preguntar' && typeof confirmBox === 'function') {   // 'nada': ya eligió la de la nube; no se sube la de aquí encima
      CUENTA_VENTANA.pregunta(SAVE, nube, () => usar(nube), () => {
        eleccion = CUENTA_ELECCION.elige('aqui', nube.version);
        subir(t, nube.version).catch(() => { /* se intenta otra vez luego: ya no se pregunta por esta partida de la nube */ });
      });
    }
    return Promise.resolve();
  }
  // pausa(true): no se sube ni se baja la partida hasta pausa(false) o hasta recargar; los cambios se siguen apuntando como pendientes.
  // La usa el reseteo de una cuenta de probador (probador.js) para que la partida de antes no vuelva a la nube. Devuelve una promesa:
  // al parar ESPERA a lo que ya esté en marcha (una sincronización o una subida, también la de «LA DE ESTE APARATO»), porque una subida
  // que ya ha salido no se puede deshacer: tiene que llegar al servidor antes que el reseteo. true si ha quedado todo quieto; false si a
  // los ESPERA_PAUSA ms sigue saliendo algo (sin red a medias): quien llama decide, y lo normal es no seguir y quitar la pausa.
  const ESPERA_PAUSA = 10000;
  let pausada = false, sincronizando = null;
  function pausa(si) {
    pausada = !!si;
    if (!pausada) return Promise.resolve(true);
    clearTimeout(temporizador);
    const quieto = Promise.all([sincronizando, subiendo]).then(() => true);
    return Promise.race([quieto, new Promise(r => setTimeout(() => r(!sincronizando && !subiendo), ESPERA_PAUSA))]);
  }
  // mirada: sincronizar(true) mira la nube como al abrir. Una que llega con otra sincronización en marcha (que no sea mirada) espera a que acabe y entonces mira;
  // dos juntas (visibilitychange y pageshow) son una
  let mirando = false;
  function sincronizar(alAbrir, final) {
    if (pausada) return Promise.resolve();
    if (sincronizando) return alAbrir && !mirando ? sincronizando.then(() => sincronizar(true)) : sincronizando;
    mirando = !!alAbrir;
    const esta = sincronizaYa(alAbrir, final).finally(() => { if (sincronizando === esta) { sincronizando = null; mirando = false; } });
    return (sincronizando = esta);
  }
  // de quién es la partida de aquí frente a la sesión de ahora (CUENTA_DUENA). true: la página se recarga con otra partida y no hay más que hacer
  async function alineaDuena(t) {
    const r = await CUENTA_DUENA.alinea({ meta, ses: sesion(), almacen, nubeDe: () => deLaNube(t), registra });
    if (r.meta !== meta || r.accion !== 'sigue') eleccion = null;   // otra dueña: lo elegido era de otra partida
    if (r.meta !== meta) { meta = r.meta; guardarMeta(); }
    if (r.accion === 'nube') usar(r.nube, { desechable: false });
    if (r.accion === 'partida') { recargando = { texto: r.texto }; recarga(); }
    return r.accion !== 'sigue';
  }
  // la mirada a la nube: true si ya no hay nada más que hacer (se usa la de la nube, se pregunta o ya coinciden)
  async function mira(t, mirada) {
    const nube = await deLaNube(t), vn = nube ? nube.version : 0;
    if (vn > meta.version) { await avanza(nube, t, mirada); return true; }
    if (vn < meta.version) anota({ version: vn, base: '' });   // la de la nube se borró: se vuelve a subir la de aquí
    if (!meta.pendiente && vn) { estado = 'al día'; return true; }
    return false;
  }
  async function sincronizaYa(alAbrir, final) {
    if (!activa || ocupado) return; ocupado = true;
    try {
      const t = await token(); cuentaDe = sesion().usuario || '';
      if (await alineaDuena(t)) return;
      if ((alAbrir || !meta.version) && await mira(t, alAbrir)) return;
      if (!meta.pendiente || (eleccion && eleccion.cual === 'nube')) return;   // eligió la nube y no se pudo guardar aquí: la de aquí no se sube
      if (CUENTA_SINCRONIA.contenida(CUENTA_ELECCION.huella(SAVE), meta.base, null)) { anota({ pendiente: false }); return; }   // lo de aquí es lo de la nube: nada que subir
      let choque = await subir(t, meta.version, final);
      if (choque && !choque.datos) { anota({ version: 0 }); choque = await subir(t, 0, final); }   // la de la nube ya no existe: se sube la de aquí
      if (choque) await avanza(choque, t, false);
    } catch (e) {
      estado = 'sin conexión';   // se intenta al volver la conexión, en el próximo cambio o al abrir otra vez
    } finally { ocupado = false; primero = null; }   // el tope de espera cuenta desde el primer cambio tras cada sincronización (también si acabó en choque o sin red)
  }

  // ---------- la cuenta de verdad: email (y Google cuando esté configurado) ----------
  // En la app de Android el login sale al navegador: vuelve por una página puente de la web (app-login/) que reabre la app con su esquema (games.fansof.<juego>://login#…)
  const nativa = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const volver = () => nativa() ? 'https://fansof.games/app-login/?app=games.fansof.' + AJUSTES.id : location.origin + location.pathname;   // los enlaces del email vuelven a esta misma página
  if (nativa()) {   // la app se reabre con la sesión en la dirección: se pasa a deLaDireccion() igual que en la web
    try {
      Capacitor.Plugins.App.addListener('appUrlOpen', e => {
        const i = (e.url || '').indexOf('#');
        if (i >= 0) { location.hash = e.url.slice(i); location.reload(); }
      });
      Capacitor.Plugins.App.addListener('pause', alOcultar);   // la app pasa a segundo plano: el final de la sesión sale ya
    } catch (err) { /* sin el plugin: el login sigue funcionando por la web */ }
  }
  // Al volver de un enlace del email, la sesión llega en la dirección (#access_token=…). Si es otra cuenta (entrar en otro aparato),
  // lo de aquí aún no está en ella: se compara con la nube al abrir y, si las dos tienen partida, se pregunta.
  let aviso = '';
  async function deLaDireccion() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.get('access_token') && !h.get('error_description')) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* se queda en la dirección */ }
    if (h.get('error_description')) { aviso = tr('El enlace no vale o ha caducado. Pide otro.'); return; }
    const t = h.get('access_token'), user = await pedir('/auth/v1/user', {}, t);
    const antes = leer(SESION, null), nueva = deSesion({ access_token: t, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, user });
    escribir(SESION, nueva);
    // una nota de antes del ADR 385 no dice de quién es: si entra otra cuenta, su versión era de la fila de la anterior y se compara desde cero, como siempre
    if (!meta.usuario && (!antes || antes.usuario !== nueva.usuario)) { meta = Object.freeze({ version: 0, pendiente: almacen.hay() }); guardarMeta(); eleccion = null; }
    aviso = tr('Listo: tu progreso se guarda en tu cuenta.');
  }
  // entrar y guardar la cuenta con email o Google (CUENTA_ENTRADA): invitado → cuenta conserva la partida; en otro aparato se entra en la que ya existe
  const { guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle } = CUENTA_ENTRADA.crea({ servidor: SERVIDOR, sesion: SESION, pedir, token, volver, paraSiPrueba, leer, escribir });
  // alcance: 'local' cierra solo la sesión de este navegador; 'global', todas las de la cuenta (en todos los aparatos: si el servidor no contesta, falla y
  // no se olvida nada, para no decir que se cerró lo que sigue abierto); sin alcance, lo de siempre (lo que haga Supabase por defecto, que hoy es 'global')
  async function cerrarSesion(alcance) {
    const s = leer(SESION, null), scope = ['local', 'global'].includes(alcance) ? '?scope=' + alcance : '';
    if (activa && s && meta.pendiente) await subirAntes();
    try { if (s) await pedir('/auth/v1/logout' + scope, { method: 'POST' }, s.access); } catch (e) { if (alcance === 'global') throw e; /* si no, da igual: se olvida aquí */ }
    try { localStorage.removeItem(SESION); } catch (e) { /* sin almacenamiento */ }
    CUENTA_ROLES.sesion.olvidar();   // los roles eran de esa cuenta (ADR 097)
    eleccion = null;   // la partida de la cuenta sigue en su cuenta: este aparato pasa a un invitado nuevo con partida nueva (alineaDuena, ADR 385)
    if (activa) Promise.resolve(sincronizando).then(() => sincronizar(false));   // sin esperarla y tras la que estuviera en marcha (que ya no apunta nada: anota): el juego se recarga con la partida del invitado nuevo
  }
  // antes de cerrar sesión se intenta subir lo pendiente, sin bloquear más de unos segundos ni fallar si no hay red
  async function subirAntes() {
    let reloj = null;
    try { await Promise.race([sincronizar(false), new Promise(r => { reloj = setTimeout(r, ESPERA_CIERRE); })]); } catch (e) { registra('cerrar-sesion', e); } finally { clearTimeout(reloj); }
  }
  async function borrarCuenta() {   // la cuenta y todas sus partidas en la nube; lo de este aparato no se toca
    await pedir('/rest/v1/rpc/borrar_mi_cuenta', { method: 'POST', body: '{}' }, await token());
    try { localStorage.removeItem(SESION); } catch (e) { /* sin almacenamiento */ }
    CUENTA_ROLES.sesion.olvidar();   // los roles eran de esa cuenta (ADR 097)
    meta = Object.freeze({ version: 0, pendiente: true }); guardarMeta(); eleccion = null;   // la partida de este aparato se queda sin dueña: pasa al invitado nuevo
  }

  // ---------- lo llama saveGame: hay algo nuevo que subir ----------
  function cambio() {
    if (!activa) return;
    if (recargando !== null) { almacen.restaura(recargando.texto); return; }   // la página se está recargando con otra partida: lo que el juego acaba de guardar era la de antes (si falla, ya estaba escrita)
    cambios++;
    if (!meta.pendiente) { meta = Object.freeze(Object.assign({}, meta, { pendiente: true })); guardarMeta(); }
    if (primero === null) primero = Date.now();
    clearTimeout(temporizador); temporizador = setTimeout(() => sincronizar(false), CUENTA_SINCRONIA.espera(Date.now() - primero));   // como mucho cada TOPE aunque no se deje de guardar
  }
  // al ocultarse la página o pasar la app a segundo plano: se anota el punto de control y el final de la sesión sale ya (keepalive si cabe)
  function alOcultar() {
    control = { texto: almacen.texto(), momento: null };
    setTimeout(() => { if (control.momento === null) control = { texto: almacen.texto(), momento: null }; }, 0);   // un juego que guarda al ocultarse lo hace después de este aviso: eso sí es progreso
    if (meta.pendiente) { clearTimeout(temporizador); sincronizar(false, true); }
  }
  // al volver: se mira la nube como al abrir; el punto de control vale desde ahora (solo si antes se ocultó: si no, sigue siendo el de cuando cargó)
  function alVolver() {
    if (control.momento === null) control = { texto: control.texto, momento: Date.now() };
    sincronizar(true);
  }

  // con la cuenta ya dentro y antes de sincronizar: si el servidor ha reseteado la cuenta entera (al quitarle el rol alfa, ADR 146), lo de
  // este navegador se limpia y la página se recarga (probador.js, cuentaReseteada); si no, se sincroniza como siempre
  async function alEntrar() {
    if (typeof PROBADOR !== 'undefined' && PROBADOR.cuentaReseteada && await PROBADOR.cuentaReseteada()) return;
    return sincronizar(true);
  }
  if (activa) {
    NUCLEO.alCargar(() => setTimeout(() => deLaDireccion().catch(() => { aviso = tr('No se ha podido entrar. Prueba otra vez.'); }).then(() => { if (aviso && typeof toast === 'function') toast(aviso, true); fire('cuenta'); return alEntrar(); }), 500));
    window.addEventListener('online', () => sincronizar(false));
    document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? alOcultar() : alVolver()));
    window.addEventListener('pagehide', alOcultar);
    window.addEventListener('pageshow', e => { if (e && e.persisted) alVolver(); });   // al abrir también salta pageshow: solo cuenta la que vuelve de la caché de páginas
  }
  // llamada a una función de la base de datos con la sesión de aquí; cuerpo puede ser una función que se evalúa justo después de tener la sesión; tope, los ms de RED_TOPE si no bastan los 15 s (un envío grande)
  const rpc = async (nombre, cuerpo, esperado, tope) => {
    const t = await token();
    try { return await pedir('/rest/v1/rpc/' + nombre, Object.assign({ method: 'POST', body: JSON.stringify(typeof cuerpo === 'function' ? cuerpo() : cuerpo) }, tope === undefined ? {} : { tope }), t); }
    catch (e) { if (typeof ERRORES !== 'undefined' && !(esperado && esperado(e))) ERRORES.servidor(nombre, e); throw e; }   // se apuntan (core/js/sistema/errores.js), menos los que esperado(e) dice que son un «no» de las reglas
  };
  // llamada a una Edge Function (servidor/funciones/<nombre>) con la sesión de aquí; devuelve lo que conteste (JSON). Hoy solo son pagos
  const funcion = async (nombre, cuerpo) => {
    const t = await token();
    try { return await pedir('/functions/v1/' + nombre, { method: 'POST', tope: 0, body: JSON.stringify(cuerpo || {}) }, t); }   // sin tope: lo que el servidor completa (un pago) no se puede cortar ni repetir
    catch (e) { if (typeof ERRORES !== 'undefined') ERRORES.servidor('fn:' + nombre, e); throw e; }
  };
  // PERFIL GLOBAL (servidor/36-perfil.sql): el nombre único de la cuenta para todos los juegos. Sin cuenta, sin red o sin esa función → null / no hace nada.
  const perfil = async () => { if (!activa || sesion().invitado !== false) return null; try { return await rpc('perfil_leer', {}); } catch (e) { return null; } };
  const ponNombre = nombre => rpc('perfil_nombre', { p_nombre: nombre }, e => typeof CUENTA_NOMBRE !== 'undefined' && CUENTA_NOMBRE.esperado(e && e.message));   // tarea 787
  // en qué juegos tienes partida en la nube y de cuándo es ([{ juego, cambiado }], la última primero), sin bajar la partida. Cada cuenta solo lee las suyas (servidor/01-cuentas.sql)
  const misPartidas = async () => { const t = await token(); return pedir('/rest/v1/partidas?select=juego,cambiado&order=cambiado.desc', {}, t); };
  return { activa, cambio, sincronizar, pausa, rpc, funcion, perfil, ponNombre, misPartidas, get usuario() { return sesion().usuario || ''; }, get roles() { return CUENTA_ROLES.sesion; },   // los roles de la cuenta (ADR 097)
    guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle, cerrarSesion, borrarCuenta,
    get estado() { return estado; }, get version() { return meta.version; }, get pendiente() { return meta.pendiente; },
    get invitado() { return prueba.activo() || sesion().invitado !== false; }, get invitadoDeVerdad() { return sesion().invitado !== false; }, invitadoPrueba: prueba, get email() { return sesion().email || ''; }, get emailPendiente() { return sesion().emailPendiente || ''; }, get foto() { return sesion().foto || ''; }, get proveedores() { return sesion().proveedores || []; } };
})();

;
// Fans Of · CUENTA · dominio de los roles (ADR 097): qué roles tiene una cuenta y hasta cuándo vale lo que se sabe de ello. Reglas puras: sin red,
// sin reloj, sin almacenamiento ni pantalla; todo lo de fuera llega por los puertos de la capa de aplicación (cuenta/aplicacion/roles-casos.js).
// CUENTA_ROLES es el único objeto global del contexto: cada archivo cuelga de él sus piezas. Un resultado es { ok: true, valor } o { ok: false, error, datos }.
// Roles y RolesConfirmados son value objects: se crean con su fábrica (nunca con new), no cambian y se comparan por valor.
'use strict';
const CUENTA_ROLES = {};
CUENTA_ROLES.ok = valor => ({ ok: true, valor });
CUENTA_ROLES.error = (error, datos) => ({ ok: false, error, datos });
CUENTA_ROLES.HORAS_VALIDO = 6;   // cuánto se fía la página de un «sí» sin volver a preguntar (como el rol beta)
CUENTA_ROLES.MINUTOS_SIN_ROL = 30;   // y de un «no» quien no necesita la respuesta al instante (el panel DEV); la puerta de la alfa pregunta siempre

(() => {
  const { ok, error } = CUENTA_ROLES;
  const LLAVE = Symbol('solo las fábricas');
  const NOMBRE = /^[a-z0-9-]{1,24}$/;   // el mismo patrón que la tabla roles del servidor

  // La lista ya validada y ordenada, o el primer nombre que no vale
  function limpia(lista) {
    if (!Array.isArray(lista)) return error('lista-invalida');
    const malo = lista.find(n => typeof n !== 'string' || !NOMBRE.test(n));
    if (malo !== undefined) return error('rol-invalido', { rol: malo });
    return ok([...new Set(lista)].sort());
  }

  // El conjunto de roles de una cuenta
  class Roles {
    #lista;
    constructor(llave, lista) {
      if (llave !== LLAVE) throw new Error('Roles se crea con Roles.crear()');
      this.#lista = Object.freeze(lista);
      Object.freeze(this);
    }
    static crear(lista) { const r = limpia(lista); return r.ok ? ok(new Roles(LLAVE, r.valor)) : r; }
    static get vacio() { return VACIO; }
    tiene(nombre) { return this.#lista.includes(nombre); }
    get lista() { return this.#lista; }
    get esVacio() { return this.#lista.length === 0; }
    igual(otro) { return otro instanceof Roles && this.#lista.length === otro.lista.length && this.#lista.every((n, i) => n === otro.lista[i]); }
    // Lo que se acaba de averiguar de unos roles (preguntados) sustituye a lo que se sabía de ellos; los demás se quedan como estaban.
    // tenidos: de los preguntados, los que el servidor dice que sí. Un rol «tenido» que no se preguntó no se cuela.
    actualiza(preguntados, tenidos) {
      const p = limpia(preguntados), t = limpia(tenidos);
      if (!p.ok) return p;
      if (!t.ok) return t;
      const intactos = this.#lista.filter(n => !p.valor.includes(n));
      return Roles.crear([...intactos, ...t.valor.filter(n => p.valor.includes(n))]);
    }
  }
  const VACIO = new Roles(LLAVE, []);

  // Lo que se sabe de los roles de UNA cuenta y hasta cuándo se fía uno (ms del aparato): lo que se guarda en el navegador
  class RolesConfirmados {
    #usuario; #roles; #hasta;
    constructor(llave, usuario, roles, hasta) {
      if (llave !== LLAVE) throw new Error('RolesConfirmados se crea con RolesConfirmados.crear()');
      this.#usuario = usuario; this.#roles = roles; this.#hasta = hasta;
      Object.freeze(this);
    }
    // Un «sí» se fía 6 horas y un «no» (sin ningún rol) solo 30 minutos, para que quien recibe un rol no espere horas.
    // conservaHasta: si parte de los roles son de unos roles confirmados anteriores que no se ha vuelto a preguntar, no se les alarga la vida:
    // todo el conjunto caduca cuando caduca lo más viejo que lleva
    static crear({ usuario, roles, ahora, conservaHasta }) {
      if (typeof usuario !== 'string' || usuario === '') return error('usuario-vacio');
      if (!(roles instanceof Roles)) return error('roles-invalidos');
      if (!Number.isFinite(ahora)) return error('hora-invalida');
      const propio = ahora + (roles.esVacio ? CUENTA_ROLES.MINUTOS_SIN_ROL * 60e3 : CUENTA_ROLES.HORAS_VALIDO * 3600e3);
      return ok(new RolesConfirmados(LLAVE, usuario, roles, Number.isFinite(conservaHasta) ? Math.min(propio, conservaHasta) : propio));
    }
    // En la frontera: lo guardado en el navegador (JSON de cualquiera) se convierte aquí o se rechaza con su motivo
    static deDatos(datos) {
      if (!datos || typeof datos !== 'object' || typeof datos.u !== 'string' || datos.u === '' || !Number.isFinite(datos.hasta)) return error('datos-invalidos');
      const r = Roles.crear(datos.r);
      return r.ok ? ok(new RolesConfirmados(LLAVE, datos.u, r.valor, datos.hasta)) : r;
    }
    aDatos() { return { u: this.#usuario, r: [...this.#roles.lista], hasta: this.#hasta }; }
    get roles() { return this.#roles; }
    get usuario() { return this.#usuario; }
    get hasta() { return this.#hasta; }
    vigentePara(usuario, ahora) { return usuario !== '' && usuario === this.#usuario && ahora < this.#hasta; }
  }

  CUENTA_ROLES.Roles = Roles;
  CUENTA_ROLES.RolesConfirmados = RolesConfirmados;
})();

;
// Fans Of · CUENTA · casos de uso de los roles (ADR 097): saber qué roles tiene la cuenta que está dentro, preguntarlo al servidor y olvidarlo.
// Carga los puertos que le pasa la composición (cuenta/roles.js) y le pide las reglas al dominio (cuenta/dominio/roles.js); no sabe de Supabase,
// ni de localStorage, ni de la hora del aparato. Los puertos (cada uno, lo que el caso necesita y nada más):
//   sesion   { activa(), usuario(), invitado() }            la cuenta que está dentro ahora
//   servidor { async cuales(nombres) → nombres que sí }      el servidor (lanza si no responde)
//   almacen  { leer() → datos | null, guardar(datos) → bool } el navegador (guardar dice si se pudo)
//   reloj    { ahora() }                                     la hora del aparato
//   publicar()                                               aviso de que los roles han cambiado
'use strict';
CUENTA_ROLES.casos = ({ sesion, servidor, almacen, reloj, publicar }) => {
  const { ok, error, Roles, RolesConfirmados } = CUENTA_ROLES;
  // Lo guardado se lee una vez y se recuerda: preguntar «¿tiene el rol?» es barato aunque se haga en cada fotograma
  let guardado = null, leido = false;
  function confirmados() {
    if (!leido) {
      leido = true;
      const datos = almacen.leer(), r = datos ? RolesConfirmados.deDatos(datos) : null;
      guardado = r && r.ok ? r.valor : null;
    }
    return guardado;
  }

  // Los roles que se sabe que tiene ahora la cuenta: los de los últimos roles confirmados si vale para ella y sigue vigente; si no, ninguno
  function actuales() {
    const v = confirmados();
    return v && v.vigentePara(sesion.usuario(), reloj.ahora()) ? v.roles : Roles.vacio;
  }
  const tiene = nombre => actuales().tiene(nombre);
  // ¿hay unos roles confirmados vigentes de esta cuenta, sea sí o no? Sirve para no volver a preguntar lo que se acaba de saber
  function vigente() {
    const v = confirmados();
    return !!v && v.vigentePara(sesion.usuario(), reloj.ahora());
  }

  // El servidor es la autoridad (un invitado no puede tener ningún rol: no se le pregunta). Resultado con nombre:
  //   ok { roles, guardado }  guardado = que se pudo recordar en el navegador (sin eso, quien recarga por un cambio no acabaría nunca)
  //   error 'sin-cuenta' (sin cuenta posible: archivo suelto, iframe…) · 'sin-respuesta' (sin red) · 'cuenta-cambiada' (entró otra mientras se esperaba) · 'rol-invalido'
  async function refrescar(nombres) {
    if (!sesion.activa()) return error('sin-cuenta');
    const usuario = sesion.usuario(), preguntados = Roles.crear(nombres);
    if (!preguntados.ok) return preguntados;
    if (usuario === '') return ok({ roles: Roles.vacio, guardado: false });   // aún no ha entrado nadie (ni de invitado): sin roles, y no hay de quién guardarlo
    let tenidos = [];
    if (!sesion.invitado()) {
      try { tenidos = await servidor.cuales(preguntados.valor.lista); } catch (e) { return error('sin-respuesta'); }
    }
    if (sesion.usuario() !== usuario) return error('cuenta-cambiada');
    // lo de antes se mira ahora, con la respuesta ya aquí: si dos preguntan a la vez por roles distintos, el segundo no pisa lo que confirmó el primero
    return guarda(usuario, actuales(), preguntados.valor.lista, tenidos);
  }

  function guarda(usuario, antes, preguntados, tenidos) {
    const ahora = antes.actualiza(preguntados, tenidos);
    if (!ahora.ok) return ahora;
    const sinPreguntar = antes.lista.some(n => !preguntados.includes(n));   // roles de antes que no se han vuelto a preguntar: conservan su caducidad
    const nuevo = RolesConfirmados.crear({ usuario, roles: ahora.valor, ahora: reloj.ahora(), conservaHasta: sinPreguntar ? confirmados().hasta : undefined });
    if (!nuevo.ok) return nuevo;
    guardado = nuevo.valor; leido = true;
    const quedo = almacen.guardar(nuevo.valor.aDatos());
    if (!antes.igual(ahora.valor)) publicar();
    return ok({ roles: ahora.valor, guardado: quedo });
  }

  // Cerrar sesión o borrar la cuenta: ya no se sabe nada de nadie
  function olvidar() {
    const antes = actuales();
    guardado = null; leido = true;
    almacen.guardar(null);
    if (!antes.esVacio) publicar();
  }

  return Object.freeze({ actuales, tiene, vigente, refrescar, olvidar });
};

;
// Fans Of · CUENTA · adaptador del puerto «servidor» de los roles: pregunta a Supabase con la función mis_roles (servidor/128-mis-roles.sql), UNA sola
// llamada que devuelve todos los roles de la cuenta. Si no responde o contesta algo que no es una lista, lanza: el caso de uso lo traduce a «sin respuesta».
// No sabe qué hace nadie con el resultado.
'use strict';
CUENTA_ROLES.servidorSupabase = rpc => ({
  // nombres: roles que interesan → los que la cuenta sí tiene (el servidor da todos; aquí solo se filtran)
  async cuales(nombres) {
    if (nombres.length === 0) return [];
    const tenidos = await rpc('mis_roles', {});
    if (!Array.isArray(tenidos)) throw new Error('mis_roles no ha devuelto una lista');
    return nombres.filter(n => tenidos.includes(n));
  },
});

;
// Fans Of · CUENTA · adaptador del puerto «almacén» de los roles: los roles confirmados se guardan en este navegador (localStorage), en una sola clave.
// Un almacenamiento bloqueado o con basura no rompe nada: leer da null y guardar dice false (el caso de uso sigue sin recordar).
'use strict';
// obtener() da el almacenamiento (localStorage); puede lanzar, porque ya leerlo falla si el navegador lo bloquea
CUENTA_ROLES.almacenLocal = (obtener, clave = 'fansof-roles') => ({
  leer() { try { return JSON.parse(obtener().getItem(clave) || 'null'); } catch (e) { return null; } },
  // datos null borra lo guardado
  guardar(datos) {
    try {
      if (datos === null) obtener().removeItem(clave); else obtener().setItem(clave, JSON.stringify(datos));
      return true;
    } catch (e) { return false; }
  },
});

;
// Fans Of · CUENTA · composición de los roles (ADR 097): el único sitio que conoce a todos. Junta el dominio, los casos de uso y los adaptadores
// con la cuenta de este navegador (CUENTA, que ya está cargada) y lo deja en CUENTA_ROLES.sesion, que es lo que devuelve CUENTA.roles.
// Quien necesite un rol pregunta ahí (CUENTA.roles.tiene('alfa')) y, si quiere ponerlo al día, CUENTA.roles.refrescar([...]).
// Nadie llama ya por su cuenta a tiene_rol (ADR 097).
'use strict';
CUENTA_ROLES.compon = ({ cuenta, almacen, reloj = Date, publicar }) => CUENTA_ROLES.casos({
  sesion: { activa: () => !!cuenta.activa, usuario: () => cuenta.usuario, invitado: () => cuenta.invitadoDeVerdad },
  // ^ los roles, de la cuenta de verdad: no del «Ver como invitado» del panel DEV (ADR 227)
  servidor: CUENTA_ROLES.servidorSupabase(cuenta.rpc),
  almacen: CUENTA_ROLES.almacenLocal(almacen),
  reloj: { ahora: () => reloj.now() },
  publicar,
});
CUENTA_ROLES.sesion = CUENTA_ROLES.compon({
  cuenta: CUENTA,
  almacen: () => localStorage,
  publicar: () => fire('roles'),   // el aviso de siempre de core (utiles.js): quien quiera enterarse, hook('roles', ...)
});

;
// Fans Of · CUENTA · composición del cambio de nombre (tarea 787): junta el caso de uso (cuenta/aplicacion/nombre-casos.js) con la cuenta de
// este navegador (CUENTA, ya cargada) y lo deja en CUENTA_NOMBRE_CASOS.sesion. Las ventanas de nombre llaman a CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito).
'use strict';
CUENTA_NOMBRE_CASOS.sesion = CUENTA_NOMBRE_CASOS.crear({
  hayCuenta: () => typeof CUENTA !== 'undefined' && !!CUENTA.activa,
  invitado: () => !!CUENTA.invitado,
  poner: nombre => CUENTA.ponNombre(nombre),
});

;
// Fans Of · HORA DEL JUEGO: la hora de Supabase (servidor/108-hora-servidor.sql) para los temporizadores que no deben fiarse del
// reloj del aparato (la flota de Nova, por ejemplo). HORA.sincroniza() pregunta una vez y guarda la diferencia con el reloj de aquí;
// HORA.ahora() da la hora corregida. Sin cuenta o sin red se usa el reloj del aparato y HORA.delServidor dice false.
// Donde hay panel DEV (desarrollo, alfa y, con el rol «alfa», también la release y la app: ADR 096) se puede PONER LA HORA A MANO (ADR 047): HORA.pon('7:00', dias) o
// ?hora=7:00 en la dirección; sigue corriendo desde ahí, dura lo que la pestaña y HORA.suelta() vuelve a la real. Guía: docs/guia/core/hora.md.
'use strict';
const HORA = (() => {
  const CLAVE = 'fansof-hora-manual', MINUTO = 60000, DIA = 24 * 60 * MINUTO;
  let desfase = 0, delServidor = false, pidiendo = null, manual = null, leida = false;
  const sePuede = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.desarrollo || NUCLEO.alfa || (typeof NUCLEO.panelDev === 'function' && NUCLEO.panelDev()));
  const guarda = v => { try { if (v === null) sessionStorage.removeItem(CLAVE); else sessionStorage.setItem(CLAVE, String(v)); } catch (e) { /* sin guardar: dura hasta recargar */ } };
  // «7:00» (o «7») y los días que se adelanta → cuánto hay que sumar al reloj del aparato; null si no es una hora
  function desfaseDe(texto, dias, ahora) {
    const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(String(texto).trim());
    if (!m || +m[1] > 23 || +(m[2] || 0) > 59) return null;
    const d = new Date(ahora); d.setHours(+m[1], +(m[2] || 0), 0, 0);
    return d.getTime() + (dias || 0) * DIA - ahora;
  }
  function pon(texto, dias = 0) {
    if (!sePuede()) return false;
    const v = desfaseDe(texto, dias, Date.now());
    if (v === null) return false;
    manual = v; leida = true; guarda(v);
    return true;
  }
  function suelta() { manual = null; leida = true; guarda(null); }
  // la primera vez que se pide la hora: la de ?hora= o la que se puso en esta pestaña (solo donde se puede)
  // (si core aún no ha dicho si es desarrollo, no se da por leída: se vuelve a mirar en la siguiente)
  function lee() {
    if (leida || typeof NUCLEO === 'undefined' || !('desarrollo' in NUCLEO)) return;
    leida = true;
    if (!sePuede() || typeof location === 'undefined') return;
    const q = new URLSearchParams(location.search).get('hora');
    if (q !== null && pon(q)) return;
    try { const v = sessionStorage.getItem(CLAVE); if (v !== null && Number.isFinite(+v)) manual = +v; } catch (e) { /* sin guardar */ }
  }
  const ahora = () => { lee(); return Date.now() + (manual !== null ? manual : desfase); };
  function sincroniza() {
    if (delServidor) return Promise.resolve(true);
    if (pidiendo) return pidiendo;
    if (typeof CUENTA === 'undefined' || !CUENTA.activa) return Promise.resolve(false);
    const antes = Date.now();
    pidiendo = CUENTA.rpc('hora_servidor', {}).then(ms => {
      if (typeof ms !== 'number') return false;
      desfase = ms - (antes + Date.now()) / 2; delServidor = true;   // la mitad del viaje de ida y vuelta
      return true;
    }).catch(() => false).finally(() => { pidiendo = null; });
    return pidiendo;
  }
  return { ahora, sincroniza, pon, suelta, get delServidor() { return delServidor; }, get manual() { lee(); return manual !== null; } };
})();
if (typeof module !== 'undefined') module.exports = HORA;

;
// Fans Of · COLA SIN CONEXIÓN: lo que un juego tiene que mandar al servidor se apunta en una cola guardada en su partida y se manda en
// cuanto se puede, sin bloquear al jugador. Lo que falla por red se reintenta (al llamar a envia() y al volver la conexión); lo que el
// servidor rechaza para siempre se descarta. Core no sabe qué se manda: cada juego le pasa dónde guarda la cola, cómo se envía y qué
// errores no tienen arreglo. Guía: docs/guia/core/cola.md. Pruebas: tests/core/cola.test.mjs.
'use strict';
const COLA = (() => {
  // op: {
  //   lista()             el array guardado en la partida del juego (lo crea si no existe)
  //   guarda()            guarda la partida
  //   envia(cosa)         promesa: manda una al servidor (lanza si falla)
  //   definitivo(error)   true si ese error no se arregla reintentando: la cosa se descarta
  //   arregla?(cosa, error)  promesa opcional: true si ha arreglado la causa y se puede probar otra vez (una sola vez por cosa)
  // }
  function crea(op) {
    let enviando = null;
    async function mandaUna(cosa) {
      try { await op.envia(cosa); return 'hecha'; } catch (e) {
        if (!op.arregla) return op.definitivo(e) ? 'perdida' : 'espera';
        try {   // si arreglar falla (sin red, por ejemplo), cuenta su error
          if (!await op.arregla(cosa, e)) return op.definitivo(e) ? 'perdida' : 'espera';
          await op.envia(cosa); return 'hecha';
        } catch (e2) { return op.definitivo(e2) ? 'perdida' : 'espera'; }
      }
    }
    async function vacia() {
      const l = op.lista();
      while (l.length) {
        if (await mandaUna(l[0]) === 'espera') return false;   // sin red: se reintenta más tarde
        l.shift(); op.guarda();
      }
      return true;
    }
    // Manda lo pendiente; si ya se está mandando, espera a eso. Devuelve true si la cola ha quedado vacía.
    function envia() {
      if (!enviando) enviando = vacia().finally(() => { enviando = null; });
      return enviando;
    }
    function pon(cosa) { op.lista().push(cosa); op.guarda(); return envia(); }
    // tira lo pendiente sin mandarlo (el reseteo de una cuenta de probador: gancho 'probador-reseteo'). Lo que ya está saliendo no se puede parar
    function olvida() { op.lista().length = 0; op.guarda(); }
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', () => { envia(); });
    return { pon, envia, olvida, get pendientes() { return op.lista().length; } };
  }
  return { crea };
})();
if (typeof module !== 'undefined') module.exports = COLA;

;
// Fans Of · PAGOS: compras con dinero real dentro de la app de Android (Google Play Billing). docs/core/TIENDA.md.
// El plugin nativo `Pagos` (android-app/android/app/src/main/java/com/microblizz/fansof/Pagos.java) abre la hoja de pago de Google; el token que
// devuelve se manda a la Edge Function `pagos-play` (servidor/funciones/pagos-play), que lo comprueba con Google, entrega (servidor/90) y lo confirma.
// Aquí NUNCA se da nada: el saldo y lo entregado llegan del servidor. En la web y en desarrollo no hay plugin: MONEDAS.compraReal sigue como antes.
// Un juego engancha 'compra' (lo que acaba de llegar: {gemas, entradas, derecho, objeto}) y 'derechos' (las claves de reclamos del servidor, al restaurar)
// para aplicar lo que es suyo (Rumble: «Sin anuncios»).
'use strict';
const PAGOS = (() => {
  const tr = (t, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t, d) : t);
  let P = null;
  const plugin = () => {   // el plugin nativo, solo dentro de la app
    if (P !== null) return P;
    const C = window.Capacitor;
    P = (C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() && typeof C.isPluginAvailable === 'function' && C.isPluginAvailable('Pagos') && (typeof C.registerPlugin === 'function' ? C.registerPlugin('Pagos') : C.Plugins && C.Plugins.Pagos)) || false;
    return P;
  };
  const disponible = () => !!plugin() && typeof CUENTA !== 'undefined' && CUENTA.activa && typeof AJUSTES !== 'undefined' && !!AJUSTES.id;
  // tras una compra o al restaurar: el saldo del servidor manda (todo lo pendiente ya se mandó antes de comprar)
  // `dado`: un estado que el servidor acaba de devolver (el regalo de probador): se aplica ese y no se vuelve a preguntar
  async function refrescar(dado) {
    if (typeof ECO_SOMBRA === 'undefined' || typeof SAVE === 'undefined') return null;
    const r = dado || await CUENTA.rpc('estado', { p_juego: AJUSTES.id }); if (!r) return null;
    SAVE.gold = r.oro; SAVE.gems = r.gemas; SAVE.tickets = r.entradas; ECO_SOMBRA.apuntaLocal(r);
    if (Array.isArray(r.reclamos) && typeof fire === 'function') fire('derechos', r.reclamos);
    if (typeof saveGame === 'function') saveGame();
    if (typeof updateWallets === 'function') { try { updateWallets(); } catch (e) { /* la pantalla no está lista */ } }
    return r;
  }
  // el servidor comprueba el token con Google y entrega; aquí se apunta lo que llegó. Devuelve { real: true, gemas, entradas, derecho, objeto, repetida }
  async function verificar(producto, token) {
    const r = await CUENTA.funcion('pagos-play', { juego: AJUSTES.id, producto, token });
    if (!r || !r.ok) throw new Error((r && r.error) || 'pago');
    return entrega(r);
  }
  // lo que el servidor acaba de entregar (por Google Play o por una compra de probador, PROBADOR.compra): el objeto al inventario, el gancho
  // 'compra' y el saldo del servidor. Devuelve lo que recibe el juego en MONEDAS.compraReal: { real: true, gemas, entradas, derecho, objeto… }
  async function entrega(r) {
    if (r.objeto && r.objeto.u && typeof SAVE !== 'undefined' && Array.isArray(SAVE.inv) && !SAVE.inv.some(x => x.u === r.objeto.u)) SAVE.inv.push({ u: r.objeto.u, k: r.objeto.k, id: r.objeto.id, q: r.objeto.q });
    if (typeof fire === 'function') fire('compra', r);
    await refrescar().catch(() => { /* sin red justo ahora: el saldo llega en la próxima sincronización */ });
    return Object.assign({ real: true }, r);
  }
  // comprar un producto (su id en Play Console = el id de servidor/90): abre la hoja de Google y, al pagar, verifica y entrega
  async function comprar(producto) {
    const p = plugin(); if (!p) throw new Error('sin_plugin');
    if (typeof ECO_SOMBRA !== 'undefined') await ECO_SOMBRA.vaciar();   // que el servidor sepa todo lo ganado antes (si no hay red, falla aquí y no se cobra nada)
    const c = await p.comprar({ id: producto, usuario: CUENTA.usuario });
    return verificar(producto, c.token);
  }
  // al abrir la app: lo comprado que aún no se entregó (la app se cerró a medias, pago pendiente…) se entrega ahora; también deja el saldo al día
  let restaurando = null;
  function restaurar() {
    const p = plugin(); if (!p || !disponible()) return Promise.resolve();
    return restaurando || (restaurando = (async () => {
      try {
        const r = await p.pendientes();
        for (const c of (r && r.compras) || []) { try { await verificar(c.id, c.token); } catch (e) { /* ya entregada, pendiente o rechazada: nada que hacer aquí */ } }
        await refrescar();
      } catch (e) { /* sin Play o sin red: se vuelve a intentar al abrir la próxima vez */ }
    })().finally(() => { restaurando = null; }));
  }
  // precios de Google en la moneda del jugador: { id: 'texto' }; si falla (sin Play, sin red), vacío y se enseñan los euros del juego
  async function precios(ids) {
    const p = plugin(); if (!p || !ids || !ids.length) return {};
    try { const r = await p.productos({ ids }); const o = {}; for (const x of (r && r.productos) || []) o[x.id] = x.precio; return o; } catch (e) { return {}; }
  }
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cancelad/i.test(m) ? '' : /ya_comprado|ALREADY_OWNED/i.test(m) ? tr('Ya lo tienes') : /pendiente/.test(m) ? tr('Google todavía no ha confirmado el pago: lo recibirás en cuanto lo haga')
      : /pais/.test(m) ? tr('No se vende en tu país') : /cuenta_alfa/.test(m) ? tr('Las cuentas de probador no pueden pagar con dinero real; prueba la compra en la alfa.') : /cuenta/.test(m) ? tr('Esa compra se hizo con otra cuenta') : /sin_sesion|sin_conexion|Failed to fetch|NetworkError/i.test(m) ? tr('Necesitas conexión para comprar')
      : /NOT_SUPPORTED|UNAVAILABLE|sin_plugin/i.test(m) ? tr('Google Play no está disponible en este aparato') : tr('No se ha podido completar la compra. Si Google te ha cobrado, lo recibirás en unos minutos.');
  };
  if (typeof hook === 'function') hook('cuenta', () => setTimeout(restaurar, 3000));
  return { disponible, comprar, verificar, entrega, restaurar, refrescar, precios, errorTexto };
})();

;
// Fans Of · PAGOS_WEB: compras con euros en la WEB, con la ventana de pago de Paddle (docs/core/TIENDA.md §3, docs/decisiones/007-pasarela-web-paddle.md).
// Es la pareja de PAGOS (pagos.js, Google Play en la app de Android) y sigue sus mismas reglas: aquí NUNCA se da nada. El servidor (Edge Function `pagos`,
// servidor/funciones/pagos) crea el cobro con el precio de `productos`, lo comprueba con Paddle y entrega con las mismas funciones que la app.
// Solo funciona si: no es la app de Android, el grifo `pago-web` está abierto (primero en la alfa) y la config del servidor `paddle` trae el token público
// (`{ "token": "test_…" }` en pruebas, `live_…` el de verdad; `minimo`: los packs por debajo de ese precio no se ofrecen en la web, que la comisión fija se los come).
'use strict';
const PAGOS_WEB = (() => {
  const tr = (t, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t, d) : t);
  const app = () => { const C = window.Capacitor; return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform()); };
  const conf = () => { const c = typeof NUCLEO !== 'undefined' && NUCLEO.configRemota && NUCLEO.configRemota('paddle'); return c && typeof c === 'object' && /^(test|live)_[A-Za-z0-9]+$/.test(c.token || '') ? c : null; };
  const abierto = () => typeof NUCLEO !== 'undefined' && NUCLEO.grifo && NUCLEO.grifo('pago-web', 'Compras con euros en la web, con Paddle (docs/core/TIENDA.md §3)', false);   // grifo permanente (ADR 396); cerrado sin fila
  const disponible = () => !app() && abierto() && !!conf() && typeof CUENTA !== 'undefined' && CUENTA.activa && typeof AJUSTES !== 'undefined' && !!AJUSTES.id;
  const minimo = () => { const m = (conf() || {}).minimo; return typeof m === 'number' && m >= 0 ? m : 2; };   // en euros

  // Paddle.js se carga solo al ir a pagar (y una vez)
  let cargando = null, alAcabar = null;
  function carga() {
    if (window.Paddle && window.Paddle.Checkout) return Promise.resolve(window.Paddle);
    return cargando || (cargando = new Promise((bien, mal) => {
      const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.async = true;
      s.onload = () => {
        try {
          const c = conf(); if (!c) throw new Error('sin_config');
          if (c.token.startsWith('test_')) window.Paddle.Environment.set('sandbox');
          window.Paddle.Initialize({ token: c.token, eventCallback: ev => { if (alAcabar && ev && ev.name) alAcabar(ev); } });
          bien(window.Paddle);
        } catch (e) { cargando = null; mal(e); }
      };
      s.onerror = () => { cargando = null; mal(new Error('sin_conexion')); };
      document.head.appendChild(s);
    }));
  }
  // abre la ventana con la transacción que creó el servidor y espera a que se pague o se cierre
  function ventana(P, transaccion) {
    return new Promise((bien, mal) => {
      let pagado = false;
      alAcabar = ev => {
        if (ev.name === 'checkout.completed') { pagado = true; try { P.Checkout.close(); } catch (e) { /* ya cerrada */ } bien(); alAcabar = null; }
        else if (ev.name === 'checkout.closed' && !pagado) { alAcabar = null; mal(new Error('cancelada')); }
      };
      const idioma = typeof NUCLEO !== 'undefined' && NUCLEO.idioma ? NUCLEO.idioma : 'es';
      P.Checkout.open({ transactionId: transaccion, settings: { displayMode: 'overlay', theme: 'dark', locale: idioma, allowLogout: false } });
    });
  }
  // Paddle puede tardar unos segundos en dar el pago por bueno: se pregunta varias veces; si no, lo entrega su aviso (o el jugador al volver)
  async function confirmar(transaccion) {
    for (let i = 0; i < 6; i++) {
      const r = await CUENTA.funcion('pagos', { accion: 'confirmar', transaccion });
      if (r && r.ok) return r;
      if (!r || r.error !== 'pendiente') throw new Error((r && r.error) || 'pago');
      await new Promise(f => setTimeout(f, 1500 + i * 1000));
    }
    throw new Error('pendiente');
  }
  async function comprar(producto) {
    if (!disponible()) throw new Error('sin_pasarela');
    if (typeof ECO_SOMBRA !== 'undefined') await ECO_SOMBRA.vaciar();   // que el servidor sepa todo lo ganado antes (sin red, falla aquí y no se cobra nada)
    const c = await CUENTA.funcion('pagos', { accion: 'crear', juego: AJUSTES.id, producto });
    if (!c || !c.ok) throw new Error((c && c.error) || 'pago');
    const P = await carga();
    await ventana(P, c.transaccion);
    const r = await confirmar(c.transaccion);
    if (r.objeto && r.objeto.u && typeof SAVE !== 'undefined' && Array.isArray(SAVE.inv) && !SAVE.inv.some(x => x.u === r.objeto.u)) SAVE.inv.push({ u: r.objeto.u, k: r.objeto.k, id: r.objeto.id, q: r.objeto.q });
    if (typeof fire === 'function') fire('compra', r);
    if (typeof PAGOS !== 'undefined') await PAGOS.refrescar().catch(() => { /* sin red justo ahora: llega en la próxima sincronización */ });
    return Object.assign({ real: true }, r);
  }
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cancelad/i.test(m) ? '' : /ya_comprado/.test(m) ? tr('Ya lo tienes') : /pendiente/.test(m) ? tr('El pago todavía no está confirmado: lo recibirás en cuanto lo esté')
      : /compras_cerradas|sin_pasarela|sin_config/.test(m) ? tr('Las compras con euros solo están en la app de Android')
      : /cuenta_alfa/.test(m) ? tr('Las cuentas de probador no pueden pagar con dinero real; prueba la compra en la alfa.') : /cuenta/.test(m) ? tr('Esa compra se hizo con otra cuenta')
      : /sin_sesion|sin_conexion|Failed to fetch|NetworkError|HTTP 401/i.test(m) ? tr('Necesitas conexión para comprar') : tr('No se ha podido completar la compra. Si te han cobrado, lo recibirás en unos minutos.');
  };
  return { disponible, comprar, errorTexto, minimo };
})();

;
// El menú de compartir de Android dentro de la app (ADR 457): el WebView no tiene navigator.share y la app trae su propio plugin,
// android-app/…/Compartir.java. En la web y en una app sin el plugin no hace nada: cada juego sigue con su camino de siempre.
// · appPuedeCompartir(): ¿estamos en una app que sabe compartir?
// · appCompartir(texto, url, blob, nombre): abre el menú, con la imagen si va `blob`. Devuelve true si lo ha abierto.
'use strict';
function appPuedeCompartir() {
  const C = window.Capacitor;
  return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() && typeof C.isPluginAvailable === 'function' && C.isPluginAvailable('Compartir'));
}
async function appCompartir(texto, url, blob, nombre) {
  if (!appPuedeCompartir()) return false;
  const C = window.Capacitor, P = typeof C.registerPlugin === 'function' ? C.registerPlugin('Compartir') : C.Plugins && C.Plugins.Compartir;
  if (!P) return false;
  let imagen = null;
  if (blob) imagen = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || null); f.onerror = () => { console.warn('[compartir] no se lee la imagen: va solo el texto', f.error); r(null); }; f.readAsDataURL(blob); });
  try { await P.compartir({ texto, url, imagen, nombre: nombre || 'fansof.png' }); return true; } catch (e) { console.warn('[compartir]', e); return false; }
}

;
// Fans Of · DERECHOS: lo que la cuenta tiene comprado para siempre en un juego («sin anuncios», una mejora…), para los juegos ligeros,
// que no llevan la economía de los grandes (ADR 123 y 125; los grandes los reciben por PAGOS y el gancho 'derechos').
// La verdad está en la cuenta: el servidor apunta cada compra en `reclamos` (servidor/90, entregar_compra) y aquí se lee con la función
// `estado` del juego. Se guarda una copia en este navegador para jugar sin red y desde el primer fotograma. Las compras de prueba
// (solo en modo desarrollo) van aparte, en `prueba`, y fuera del modo desarrollo no cuentan.
// Sin globales ni DOM: todo entra por puertos. almacenamiento (como localStorage, o null), clave (la de la copia), cuenta (como CUENTA,
// o null), juego (AJUSTES.id), desarrollo (bool), vale(clave) (qué derechos son de este juego), alCambiar(claves) y enLinea().
'use strict';
const DERECHOS = {};
DERECHOS.crea = ({ almacenamiento, clave, cuenta, juego, desarrollo, vale, alCambiar = () => {}, enLinea = () => true }) => {
  const mios = l => (Array.isArray(l) ? l.filter(c => typeof c === 'string' && vale(c)) : []);
  const junta = (...listas) => [...new Set(listas.flat())];
  function lee() {
    try { const j = almacenamiento && JSON.parse(almacenamiento.getItem(clave)); return { servidor: mios(j && j.servidor), prueba: mios(j && j.prueba) }; }
    catch (error) { console.warn('Derechos: copia ilegible', error); return { servidor: [], prueba: [] }; }
  }
  const copia = lee();
  function escribe() {
    if (!almacenamiento) return;
    try { almacenamiento.setItem(clave, JSON.stringify(copia)); } catch (error) { console.warn('Derechos: no se guarda la copia', error); }
  }
  const claves = () => junta(copia.servidor, desarrollo ? copia.prueba : []);
  const tiene = c => claves().includes(c);
  const cambia = () => { escribe(); alCambiar(claves()); };
  // pregunta a la cuenta lo que tiene comprado; sin cuenta o sin red se queda la copia. Devuelve una promesa con las claves.
  // Si se piden varias a la vez (al arrancar y tras una compra), solo vale la última: una respuesta vieja no pisa una compra recién hecha.
  // Sin conexión ni se pregunta (no es un fallo del servidor que haya que apuntar)
  let pedida = 0;
  async function refresca() {
    if (!cuenta || !cuenta.activa || !juego || !enLinea()) return claves();
    const esta = ++pedida;
    let r;
    try { r = await cuenta.rpc('estado', { p_juego: juego }); } catch (error) { return claves(); }   // sin red: la copia vale hasta la próxima
    if (esta !== pedida) return claves();
    copia.servidor = mios(r && r.reclamos);   // sin monedero (nunca ha comprado nada) es null: ninguno
    cambia();
    return claves();
  }
  // lo que llega de una compra (el resultado de MONEDAS.compraReal): la de prueba apunta `c`, la clave que se quería comprar;
  // la de verdad apunta el derecho que dice el servidor y vuelve a preguntarle, porque es él quien manda
  function llega(r, c) {
    if (r && r.prueba && vale(c)) copia.prueba = junta(copia.prueba, [c]);
    else if (r && r.real && typeof r.derecho === 'string' && vale(r.derecho)) copia.servidor = junta(copia.servidor, [r.derecho]);
    else return;
    cambia();
    if (r.real) refresca();
  }
  // borra las compras de prueba (el panel DEV)
  function olvidaPruebas() { copia.prueba = []; cambia(); }
  // borra toda la copia, la del servidor y las de prueba (el reseteo de una cuenta de probador: gancho 'probador-reseteo')
  function olvida() { copia.servidor = []; copia.prueba = []; cambia(); }
  return { claves, tiene, refresca, llega, olvidaPruebas, olvida };
};
if (typeof module !== 'undefined') module.exports = DERECHOS;

;
// Fans Of · ALFA, las reglas de la puerta de probadores (tarea 698, ADR 441): adónde manda la puerta a quien no puede jugar la copia de pruebas y qué
// lee la librería de esa dirección. Solo datos y cuentas con textos: sin DOM, sin red, sin reloj. Lo usan core/js/sistema/alfa.js (el juego se va
// a la librería de la alfa, así se para entero) y web/biblioteca/puerta-alfa.js (pinta el aviso y, con el rol, devuelve al juego).
'use strict';
const ALFA_PUERTA_REGLAS = (() => {
  // por qué no se puede jugar: la clave va en la dirección y la frase la traduce quien la pinta
  const MOTIVOS = Object.freeze({
    'sin-red': 'No se ha podido comprobar tu acceso a la copia de pruebas. Revisa la conexión y recarga.',
    invitado: 'Esta es la copia de pruebas de Fans Of. Entra con tu cuenta de probador para jugar.',
    'sin-rol': 'Esta cuenta no tiene acceso a la copia de pruebas. Pídelo a Microblizz.',
  });
  const CARPETA = '/alfa/';

  // la raíz de la alfa de una ruta («/alfa/» o «/FansOf/alfa/»), o null si la ruta no está dentro
  function raiz(ruta) {
    const i = String(ruta || '').indexOf(CARPETA);
    return i < 0 ? null : ruta.slice(0, i + CARPETA.length);
  }

  // la vuelta, limpia, si es válida: una ruta de esta misma web (empieza por una sola «/», sin «\» ni caracteres de control ni espacios, que el
  // navegador quitaría), dentro de la alfa y que no sea la propia librería de la alfa. Se pasa por el lector de direcciones con un origen de
  // mentira y tiene que seguir en él. Si no, null.
  const ORIGEN = 'https://misma-web.invalid';
  function vuelta(v) {
    if (typeof v !== 'string' || !v.startsWith('/') || v.startsWith('//') || /[\\\s\u0000-\u001F\u007F]/.test(v)) return null;
    let u; try { u = new URL(v, ORIGEN); } catch (e) { return null; }   // una ruta que no se puede leer no es una vuelta (resultado con nombre: null)
    if (u.origin !== ORIGEN) return null;
    const r = raiz(u.pathname);
    return r && u.pathname !== r ? u.pathname + u.search + u.hash : null;
  }

  // la dirección de la librería de la alfa con el motivo y la vuelta; null si no estamos en la alfa o el motivo no existe
  // ubicacion: { pathname, search, hash } (el location de la página)
  function destino(ubicacion, motivo) {
    const r = raiz(ubicacion && ubicacion.pathname);
    if (!r || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    const v = vuelta(ubicacion.pathname + (ubicacion.search || '') + (ubicacion.hash || ''));
    return r + '?puerta=' + encodeURIComponent(motivo) + (v ? '&vuelta=' + encodeURIComponent(v) : '');
  }

  // lo que trae la dirección de la librería: { motivo, vuelta } (vuelta null si falta o no es válida), o null si no hay puerta
  function lee(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    const motivo = p.get('puerta');
    if (!motivo || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    return { motivo, vuelta: vuelta(p.get('vuelta')) };
  }

  // la búsqueda sin los parámetros de la puerta (para dejar la dirección limpia al cerrar el aviso)
  function sinPuerta(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    p.delete('puerta'); p.delete('vuelta');
    const s = p.toString();
    return s ? '?' + s : '';
  }

  // la librería pública, por encima de la alfa (adonde lleva «VOLVER A LA LIBRERÍA»)
  const publica = ruta => (raiz(ruta) || CARPETA).slice(0, -CARPETA.length + 1);

  // qué hace la librería con una puerta pendiente: puerta { motivo, vuelta } o null; cuenta { comprobada, alfa, invitado } (comprobada: el servidor
  // ha contestado; invitado: invitado de verdad, sin cuenta guardada). Devuelve { accion: 'nada' | 'volver' | 'cerrar' | 'aviso', a?, motivo? }
  function decide(puerta, cuenta) {
    if (!puerta) return { accion: 'nada' };
    if (cuenta.alfa) return puerta.vuelta ? { accion: 'volver', a: puerta.vuelta } : { accion: 'cerrar' };   // con el rol (recordado o recién visto), a jugar
    if (!cuenta.comprobada) return { accion: 'aviso', motivo: puerta.motivo };   // sin respuesta del servidor: el motivo con el que llegó
    return { accion: 'aviso', motivo: cuenta.invitado ? 'invitado' : 'sin-rol' };
  }

  return Object.freeze({ MOTIVOS, raiz, vuelta, destino, lee, sinPuerta, publica, decide });
})();
if (typeof module !== 'undefined') module.exports = ALFA_PUERTA_REGLAS;

;
// Fans Of · ALFA: la puerta y la franja de la copia de pruebas (la carpeta /alfa/ de la web, que pone sola la Action alfa.yml; ver PLAN-REPOS.md).
// En la release no hace nada. En /alfa/: franja «ALFA <hash>» abajo y, sin cuenta con el rol «alfa», se va a la librería de la alfa con el aviso «Solo probadores».
// El rol lo lleva CUENTA.roles (core/js/cuenta/, ADR 097): se recuerda 6 horas por cuenta (así no se pregunta en cada carga) y se vuelve a comprobar de fondo.
'use strict';
(() => {
  if (!NUCLEO.alfa) return;
  const [build, hash] = (String(NUCLEO.version).split('-a')[1] || '').split('.');   // «<versión>-a<build>.<hash>»

  // la franja: siempre visible y no estorba: no recibe toques. FLOTANTES la pone en su sitio de serie, que no pisa el botón DEV, y desde el
  // panel DEV se manda a otro borde (ADR 217)
  const franja = document.createElement('div');
  franja.id = 'alfa-franja';
  franja.textContent = 'ALFA b' + (build || '?') + ' · ' + (hash || '');
  franja.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99980;pointer-events:none;background:#7a2cff;color:#fff;font:800 11px/1 system-ui,sans-serif;padding:4px 7px;border-radius:6px;border:2px solid #20102c;opacity:.9';
  const poner = () => { document.body.append(franja); FLOTANTES.movible(franja, { id: 'alfa', borde: 'arriba', a: 0.5, arrastre: false }); };
  document.body ? poner() : window.addEventListener('DOMContentLoaded', poner);

  // Sin acceso, el juego se va: la página entera se cambia por la librería de la alfa, que pinta el aviso «Solo probadores» (web/biblioteca/puerta-alfa.js)
  // y devuelve aquí a quien entra con el rol. Ir a otra página es lo único que para de verdad el bucle, la música y las promesas de cualquier juego;
  // vaciar la página dejaba el juego vivo pidiendo lo que ya no estaba (tarea 698, ADR 441). No se toca nada antes de irse.
  function puerta(motivo) {
    location.replace(ALFA_PUERTA_REGLAS.destino(location, motivo) || ALFA_PUERTA_REGLAS.publica(location.pathname));
  }

  async function comprobar() {
    if (typeof CUENTA === 'undefined') return;
    const r = await CUENTA.roles.refrescar(['alfa']);
    if (!r.ok) {   // sin cuenta posible (archivo suelto, iframe del comparador…) no se exige nada; sin red, solo se juega con el rol recordado
      if (r.error === 'sin-respuesta' && !CUENTA.roles.tiene('alfa')) puerta('sin-red');
    } else if (!r.valor.roles.tiene('alfa')) puerta(CUENTA.invitadoDeVerdad ? 'invitado' : 'sin-rol');
  }

  if (typeof CUENTA !== 'undefined' && CUENTA.roles.tiene('alfa')) setTimeout(comprobar, 5000);   // recordado: juega ya y se vuelve a mirar de fondo
  else NUCLEO.alCargar(comprobar);   // al acabar de cargar la página y su código (ADR 093)
})();

;
// Fans Of · BANDERAS: el selector de idioma de Opciones (automático, español, inglés y los demás que tenga el juego: NUCLEO.idiomas): una bandera por idioma dentro de un <span id="idioma-banderas">.
// Lo usan la pantalla de Opciones de core (opciones.js) y los juegos ligeros (ligero.js). Cambiar de idioma recarga la página (lo guarda NUCLEO en este navegador).
'use strict';
const idiomaElegido = () => { try { return localStorage.getItem('fansof-idioma') || ''; } catch (e) { return ''; } };
// una bandera por idioma (y un globo para «el del navegador»): no pasa nada hasta que se toca una, y tocar la que ya está puesta no recarga
const BANDERAS = [
  ['', 'Automático (el idioma del navegador)', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#2b6cb0"/><circle cx="15" cy="10" r="7" fill="none" stroke="#fff" stroke-width="1.4"/><ellipse cx="15" cy="10" rx="3" ry="7" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M8 10h14M9.2 6.6h11.6M9.2 13.4h11.6" stroke="#fff" stroke-width="1.2" fill="none"/></svg>'],
  ['es', 'Español', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>'],
  ['en', 'English', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/></svg>'],
  ['pt', 'Português (Brasil)', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5L27 10 15 17.5 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.8 8.8q4.4-1.2 8.4 1.6" stroke="#fff" stroke-width="0.9" fill="none"/></svg>'],
  ['fr', 'Français', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/></svg>'],
  ['de', 'Deutsch', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#000"/><rect y="6.7" width="30" height="6.6" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/></svg>'],
  ['it', 'Italiano', '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/></svg>'],
];
// pinta las banderas dentro de `caja` y devuelve la función que marca la elegida (hay que llamarla al abrir Opciones)
function pintarBanderas(caja) {
  if (!caja) return () => {};
  caja.innerHTML = '';
  const tiene = (typeof NUCLEO !== 'undefined' && NUCLEO.idiomas) || ['es', 'en'];
  for (const [id, nombre, svg] of BANDERAS) {
    if (id && !tiene.includes(id)) continue;      // solo los idiomas que este juego tiene traducidos
    const b = document.createElement('button'); b.type = 'button'; b.dataset.idioma = id; b.title = nombre; b.setAttribute('aria-label', nombre); b.innerHTML = svg;
    b.addEventListener('click', () => { if (idiomaElegido() === id) return; play('select'); NUCLEO.elegirIdioma(id); });
    caja.appendChild(b);
  }
  return () => { for (const b of caja.children) b.setAttribute('aria-pressed', String(b.dataset.idioma === idiomaElegido())); };
}

;
// Fans Of · VOLUMEN: cuánto suenan los efectos y la música, cada uno por su lado (ADR 037). Lo comparten los juegos que guardan dos números en su partida:
// `vol` (efectos) y `mus` (música), de 0 a 1. Funciones puras sobre esa partida: sin DOM, sin reloj y sin azar.
//   VOLUMEN.crear({ musicaBase })  →  { general(s), musica(s), apagado(s), migra(s) }
//     musicaBase: lo que suena la música del juego con la barra a la mitad, multiplicado por dos (cada juego tiene su mezcla)
//     general(s) / musica(s)   lo que piden volGeneral() y volMusica() del motor de sonido (core/js/sistema/sonido.js)
//     apagado(s)               true si las dos barras están a cero (sonidoApagado())
//     migra(s)                 pasa una partida antigua (`muted` y `musica`) a las dos barras y la devuelve
// Las barras de Opciones las pone OPCIONES.sonido (core/js/sistema/opciones-comunes.js). Efectos por defecto 1; música por defecto 0,5.
'use strict';
const VOLUMEN = (() => {
  const VOL_DEFECTO = 1, MUS_DEFECTO = 0.5;
  const limita = (v, d) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : d);
  function crear({ musicaBase }) {
    return {
      general: s => limita(s.vol, VOL_DEFECTO),
      musica: s => musicaBase * limita(s.mus, MUS_DEFECTO),
      apagado: s => limita(s.vol, VOL_DEFECTO) === 0 && limita(s.mus, MUS_DEFECTO) === 0,
      migra(s) {
        if (s.muted) { s.vol = 0; s.mus = 0; }
        if (s.musica === false) s.mus = 0;
        delete s.muted; delete s.musica;
        s.vol = limita(s.vol, VOL_DEFECTO); s.mus = limita(s.mus, MUS_DEFECTO);
        return s;
      },
    };
  }
  return { crear, VOL_DEFECTO, MUS_DEFECTO };
})();

;
// Fans Of · HORIZONTAL: los juegos que se juegan con el móvil tumbado (ADR 133). Dice si la pantalla está de pie y, con un toque del
// jugador, pone la pantalla completa y la fija en horizontal: así se juega aunque el móvil tenga bloqueado el giro automático.
//   HORIZONTAL.crea({ ventana, documento, pantalla, traducir })  →  el mismo objeto (para las pruebas: el entorno de mentira)
//   HORIZONTAL.deCanto()      true si la pantalla está de pie (más alta que ancha, con un 10 % de margen)
//   HORIZONTAL.puedeFijar()   true si el navegador sabe poner pantalla completa y fijar el giro (Chrome de Android sí; el iPhone no)
//   HORIZONTAL.fijar(op)      promesa con el resultado, con nombre: 'fijada', 'ya-tumbada', 'sin-soporte' (no hay pantalla completa),
//                             'sin-pantalla-completa' (el navegador la ha negado) o 'sin-fijar' (pantalla completa, pero sin fijar el giro).
//                             Solo actúa con la pantalla de pie; con { siempre: true } también tumbada (para quitar la barra del navegador al jugar).
//   HORIZONTAL.enCompleta()   true si ya está a pantalla completa
//   HORIZONTAL.salir()        quita la pantalla completa (el botón de Opciones que la pone y la quita): 'salida' o 'no-estaba'
// fijar() solo se llama dentro de un toque o una tecla (el navegador no deja pedir la pantalla completa sin un gesto del jugador).
//   HORIZONTAL.lineas()       las frases del aviso ya traducidas: «toca para jugar en horizontal» si se puede fijar; si no, «gira el móvil»
//                             y que quite el bloqueo de giro. Cada juego las pinta a su manera (su inglés está en core/idioma/en-extra.js).
// Las frases pasan por el tr() del juego; un juego sin idioma (Beams, que no carga NUCLEO) las ve en español tal cual.
'use strict';
const HORIZONTAL = (() => {
  const MARGEN = 1.1;

  function crea({ ventana, documento, pantalla, traducir = (t) => t }) {
    const raiz = () => documento.documentElement;
    const deCanto = () => ventana.innerHeight > ventana.innerWidth * MARGEN;
    const sabeCompleta = () => !!(raiz() && (raiz().requestFullscreen || raiz().webkitRequestFullscreen));
    const sabeFijar = () => !!(pantalla && pantalla.orientation && typeof pantalla.orientation.lock === 'function');
    const puedeFijar = () => sabeCompleta() && sabeFijar();

    const enCompleta = () => !!(documento.fullscreenElement || documento.webkitFullscreenElement);

    async function completa() {
      if (enCompleta()) return true;
      const el = raiz(), pide = el.requestFullscreen || el.webkitRequestFullscreen;
      try { await pide.call(el, { navigationUI: 'hide' }); return true; }
      catch (err) { console.warn('HORIZONTAL: sin pantalla completa', err); return false; }
    }

    async function fijar({ siempre = false } = {}) {
      if (!deCanto() && (!siempre || enCompleta())) return 'ya-tumbada';   // tumbada y ya a pantalla completa: no hay nada que hacer
      if (!sabeCompleta()) return 'sin-soporte';
      if (!(await completa())) return 'sin-pantalla-completa';
      if (!sabeFijar()) return 'sin-fijar';   // a pantalla completa, pero este navegador no fija el giro
      try { await pantalla.orientation.lock('landscape'); return 'fijada'; }
      catch (err) { console.warn('HORIZONTAL: el navegador no fija el giro', err); return 'sin-fijar'; }
    }

    async function salir() {
      if (!enCompleta()) return 'no-estaba';
      const sal = documento.exitFullscreen || documento.webkitExitFullscreen;
      try { await sal.call(documento); return 'salida'; }
      catch (err) { console.warn('HORIZONTAL: no se quita la pantalla completa', err); return 'no-estaba'; }
    }

    // Se llama tr para que herramientas/idioma.py e idioma_claves.py encuentren las claves.
    const tr = traducir;
    const lineas = () => (puedeFijar() ? [tr('Toca para jugar en horizontal'), tr('o gira el móvil')]
      : [tr('Gira el móvil para jugar'), tr('Si no cambia, quita el bloqueo de giro')]);

    return Object.freeze({ deCanto, puedeFijar, fijar, enCompleta, salir, lineas });
  }

  // El tr() del juego se busca al pintar (puede cargarse después que este archivo); sin él, las frases salen en español.
  const delJuego = (t) => (typeof globalThis.tr === 'function' ? globalThis.tr(t) : t);
  const propio = typeof window === 'undefined' ? null : crea({ ventana: window, documento: document, pantalla: window.screen, traducir: delJuego });
  return Object.freeze({
    crea, MARGEN,
    deCanto: () => propio.deCanto(),
    puedeFijar: () => propio.puedeFijar(),
    fijar: (op) => propio.fijar(op),
    enCompleta: () => propio.enCompleta(),
    salir: () => propio.salir(),
    lineas: () => propio.lineas(),
  });
})();

;
// Fans Of · COMPONENTE de OPCIONES: las filas que repite la pantalla de Opciones de casi todos los juegos (volumen, interruptores, idioma, cuenta, novedades, instalar, versión),
// hechas una sola vez, con el mismo aspecto (la lista `.opt-list` de core/css) y los mismos textos (ya traducidos en core/idioma). Es de core: ningún `if` de juego.
// Qué pone el juego: sus datos y sus acciones, como funciones (leer y guardar el volumen, abrir sus novedades…); el componente pone el aspecto y el orden.
//   OPCIONES.lista({ filas: [...], versionTexto, claseVersion, alCerrar, cerrarTexto })  →  { lista, version, cerrar }   la lista entera, en orden, para colocarla en la ventana del juego
//   OPCIONES.fila(titulo, texto, control)                 una fila «.opt-row» con un título, una explicación (opcional) y su control (un botón, una barra…)
//   OPCIONES.volumen(titulo, leer, guardar, [texto])      barra 0-100; leer() y guardar(v) trabajan con 0 a 1
//   OPCIONES.sonido({ efectos: [leer, guardar], musica: [leer, guardar] })   las dos barras seguidas, Efectos y Música, cada una con su valor de 0 a 1 (ADR 037)
//   OPCIONES.interruptor(titulo, texto, leer, guardar, [[si, no]])   botón ENCENDIDO / APAGADO (o los dos textos que se pasen)
//   OPCIONES.idioma()  OPCIONES.cuenta()  OPCIONES.novedades(abre, [texto])  OPCIONES.instalar()  OPCIONES.versionTexto(texto, [clase])
// En `filas` de lista() va cada fila ya hecha (con OPCIONES.xxx) o un texto: 'idioma', 'cuenta', 'instalar', 'ahorro'. Las filas propias del juego se hacen con OPCIONES.fila().
// Qué trae core ya hecho y NO está aquí (porque depende de cada partida): «Datos de partida anónimos» (core/js/sistema/datos-partida.js) viaja dentro de la fila de Cuenta; la música del menú y el
// progreso (copiar, cargar, borrar) siguen en core/js/sistema/opciones.js para los juegos con la lista de Opciones en el HTML. Pendiente: llevar también esos al componente (core/LEEME.md).
'use strict';
const OPCIONES = (() => {
  const t = (x, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(x, d) : x);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function fila(titulo, texto, control) {
    const f = el('div', 'opt-row'), s = el('span'); s.append(el('b', '', titulo));
    if (texto) s.append(document.createElement('br'), document.createTextNode(texto));
    f.append(s); if (control) f.append(control); return f;
  }
  function volumen(titulo, leer, guardar, texto) {
    const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = Math.round(leer() * 100);
    r.oninput = () => guardar(r.value / 100); r.onchange = () => { if (typeof play === 'function') play('select'); };
    return fila(titulo, texto || '', r);
  }
  // Efectos y Música por separado: dos barras de volumen con sus títulos ya traducidos. Cada juego pasa, para cada una, [leer, guardar]
  function sonido(o) {
    const par = document.createDocumentFragment();
    par.append(volumen(t('Efectos'), o.efectos[0], o.efectos[1]), volumen(t('Música'), o.musica[0], o.musica[1]));
    return par;
  }
  function interruptor(titulo, texto, leer, guardar, etiquetas) {
    const [si, no] = etiquetas || ['ENCENDIDO', 'APAGADO'], b = el('button', 'btn-ghost ol'), pinta = () => { const on = !!leer(); b.textContent = t(on ? si : no); if (!etiquetas) b.setAttribute('aria-checked', String(on)); };
    if (!etiquetas) { b.setAttribute('role', 'switch'); b.setAttribute('aria-label', titulo); }   // solo el de ENCENDIDO / APAGADO: un juego puede vestirlo de interruptor (ADR de Opciones de Pop)
    b.onclick = () => { guardar(!leer()); if (typeof play === 'function') play('select'); pinta(); }; pinta();
    return fila(titulo, texto, b);
  }
  function idioma() {
    const banderas = el('span', 'idioma-fl'); banderas.id = 'idioma-banderas';
    const f = fila(t('Idioma / Language'), t('Automático: el del navegador. Al cambiarlo se recarga la página.'), banderas);
    try { pintarBanderas(banderas)(); } catch (e) { /* sin banderas */ }
    return f;
  }
  const cuenta = () => window.filaCuenta || null;   // la fila de cuenta (con el interruptor de datos dentro) que pone core cuando hay cuenta
  function novedades(abre, texto) { const b = el('button', 'btn-ghost ol', t('VER')); b.onclick = abre; return fila(t('Novedades'), texto || t('Lo nuevo de cada versión.'), b); }
  const instalar = () => (typeof installApp === 'function' ? (() => { const b = el('button', 'btn-ghost ol', t('INSTALAR')); b.onclick = installApp; return fila(t('Instalar en el móvil'), t('Ábrelo como una app: a pantalla completa y sin la barra del navegador.'), b); })() : null);
  const versionTexto = (txt, clase) => el('p', clase || 'opt-ver', txt);   // el pie con la versión (core/css/menus.css: .opt-ver); un juego puede pasar su propia clase
  function lista(o) {
    const l = el('div', 'opt-list'), mapa = { idioma, cuenta, instalar, ahorro: () => (typeof AHORRO !== 'undefined' ? AHORRO.fila() : null) };   // 'ahorro': core/js/sistema/ahorro.js
    for (const x of o.filas || []) { const f = typeof x === 'string' ? (mapa[x] ? mapa[x]() : null) : x; if (f) l.append(f); }
    const version = o.versionTexto ? versionTexto(o.versionTexto, o.claseVersion) : null;
    let cerrar = null; if (o.alCerrar) { cerrar = el('button', 'btn-big ol', t(o.cerrarTexto || 'CERRAR')); cerrar.onclick = () => { if (typeof play === 'function') play('select'); o.alCerrar(); }; }
    return { lista: l, version, cerrar };
  }
  return { fila, volumen, sonido, interruptor, idioma, cuenta, novedades, instalar, versionTexto, lista };
})();

;
// Fans Of · CUENTA en la pantalla de Opciones: una fila que pone core en cualquier juego (encima de «Tu progreso»; en un juego ligero, window.filaCuenta).
// Invitado: guardar con email o entrar en una cuenta que ya existe. Con cuenta: cerrar sesión o borrarla. La lógica está en cuenta.js.
'use strict';
(() => {
  if (!CUENTA.activa) return;
  const ancla = document.getElementById('btn-export'), lista = ancla && ancla.closest('.opt-list');
  const fila = document.createElement('div'); fila.className = 'opt-row col'; fila.id = 'opt-cuenta';
  if (lista) lista.insertBefore(fila, ancla.closest('.opt-row'));
  else window.filaCuenta = fila;   // un juego ligero (core/js/sistema/ligero.js) no tiene esa lista: pone esta fila donde quiera en sus Opciones
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const boton = (texto, fn, peligro) => { const b = document.createElement('button'); b.className = 'btn-ghost ol' + (peligro ? ' danger' : ''); b.textContent = texto; b.onclick = () => { play('select'); fn(); }; return b; };
  const marcado = (accion, b) => { b.setAttribute('data-cuenta', accion); return b; };   // para que un juego pueda vestir cada uno (Pop)
  const fallo = e => toast(e && e.prueba ? e.message : tr('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual

  // pide un email en la ventana de confirmación; ok recibe lo escrito
  function pedirEmail(titulo, texto, ok) {
    confirmBox(titulo, texto + '<br><br><input id="cuenta-email" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" style="width:100%;font-size:18px;padding:8px;border-radius:10px">', tr('ENVIAR'), () => {
      const v = (document.getElementById('cuenta-email').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast(tr('Ese email no parece bien escrito')); return; }
      ok(v);
    });
    setTimeout(() => { const i = document.getElementById('cuenta-email'); if (i) i.focus(); }, 50);
  }
  const edad = () => tr('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.');

  const ponen = (...b) => b.filter(Boolean), base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  // los botones para guardar o entrar; los usan Opciones y la ventana «necesitas una cuenta» (con la misma lógica)
  function botonesInvitado() {
    return ponen(
      google && marcado('google', boton(tr('CONTINUAR CON GOOGLE'), () => confirmBox(tr('ENTRAR CON GOOGLE'), tr('Entrarás con tu cuenta de Google: si es nueva se crea sola, y si ya la tenías recuperas tu progreso.') + '<small>' + edad() + '</small>', tr('CONTINUAR'), () => CUENTA.entrarConGoogle().catch(fallo)))),
      marcado('email', boton(tr('GUARDAR CON EMAIL'), () => pedirEmail(tr('GUARDAR TU PROGRESO'), tr('Te mandaremos un enlace, sin contraseña. Al abrirlo, tu progreso queda guardado en tu cuenta.') + '<small>' + edad() + '</small>',
        e => CUENTA.guardarConEmail(e).then(() => { toast(tr('Mira tu correo y abre el enlace'), true); pintar(); }, fallo)))),
      marcado('entrar', boton(tr('YA TENGO CUENTA'), () => pedirEmail(tr('ENTRAR EN TU CUENTA'), tr('Te mandaremos un enlace para entrar. Si aquí también has jugado, después te preguntaremos con qué partida sigues.'),
        e => CUENTA.entrarConEmail(e).then(() => toast(tr('Mira tu correo y abre el enlace'), true), err => (/signups? not allowed|not found/i.test(err.message) ? toast(tr('No hay ninguna cuenta con ese email')) : fallo(err)))))));
  }
  // Ventana «necesitas una cuenta» para lo que solo va con cuenta (p. ej. PvP). `destino` es el nombre con el que el juego,
  // al volver con la cuenta ya vinculada, retoma lo que iba a hacer (hook 'cuenta-vuelta'). Devuelve false si no hace falta.
  // `textos` (opcional, ya en español; se traducen aquí): { titulo, cancelar } para cambiar el título y el botón de salir (tarea #155).
  window.pedirCuenta = (motivo, destino, textos = {}) => {
    if (!CUENTA.activa || !CUENTA.invitado) return false;
    try { if (destino && !CUENTA.invitadoPrueba.activo()) localStorage.setItem('fansof-tras-cuenta', destino + '|' + Date.now()); } catch (e) { /* sin memoria: no se retoma solo */ }
    confirmBox(tr(textos.titulo || 'NECESITAS UNA CUENTA'), esc(tr(motivo)) + '<small>' + tr('Sin contraseña: entras con Google o con un enlace al email. Tu progreso se queda en tu cuenta.') + ' ' + edad() + '</small><div id="cuenta-modal" class="row" style="flex-direction:column;gap:8px;margin-top:10px"></div>', null, null, tr(textos.cancelar || 'AHORA NO'));
    document.getElementById('cuenta-modal').append(...botonesInvitado());
    return true;
  };
  // entrada visible en el menú principal: junto a «Cómo se juega», mientras sigas como invitado
  const links = document.querySelector('.links'), enlace = links && document.createElement('button');
  if (enlace) { enlace.className = 'btn-link'; enlace.id = 'btn-cuenta-menu'; enlace.textContent = tr('Iniciar sesión / crear cuenta'); enlace.onclick = () => { play('select'); window.pedirCuenta('Con una cuenta guardas tu progreso, juegas en otros aparatos y entras en el PvP.'); }; links.prepend(enlace); }
  const entrada = () => { if (enlace) enlace.hidden = !CUENTA.invitado; };
  let google = false;   // se sabe al preguntar al servidor; hasta entonces no hay botón
  function pintar() {
    entrada();
    fila.innerHTML = ''; const span = document.createElement('span'), fila2 = document.createElement('div'); fila2.className = 'row';
    if (CUENTA.invitado) {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + (CUENTA.emailPendiente
        ? tr('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })
        : tr('Tu progreso se guarda como invitado, solo en este navegador. Guárdalo con tu email para no perderlo y jugar en otros aparatos.'));
      fila2.append(...botonesInvitado());
    } else {
      span.innerHTML = '<b>' + tr('Cuenta') + '</b><br>' + tr('Tu progreso se guarda en tu cuenta {e}: puedes jugar en cualquier aparato.', { e: '<b>' + esc(CUENTA.email) + '</b>' });
      fila2.append(
        boton(tr('CERRAR SESIÓN'), () => confirmBox(tr('¿CERRAR SESIÓN?'), tr('Tu progreso sigue en tu cuenta. Este aparato empieza una partida nueva de invitado; al volver a entrar, recuperas la tuya.'), tr('CERRAR SESIÓN'), () => CUENTA.cerrarSesion().then(() => { toast(tr('Sesión cerrada'), true); pintar(); }))),
        boton(tr('BORRAR CUENTA'), () => confirmBox(tr('¿BORRAR TU CUENTA?'), tr('Se borran tu cuenta y tus partidas en la nube, de todos los juegos. Lo que hay en este aparato se queda.') + '<small>' + tr('No se puede deshacer.') + '</small>', tr('BORRAR'), () => CUENTA.borrarCuenta().then(() => { toast(tr('Cuenta borrada'), true); pintar(); }, fallo)), true));
    }
    const leyes = document.createElement('small'); leyes.innerHTML = '<a href="' + base + 'privacidad/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Privacidad') + '</a> · <a href="' + base + 'condiciones/?idioma=' + IDIOMA.actual + '" target="_blank" rel="noopener">' + tr('Condiciones de uso') + '</a>';
    fila.append(span, fila2, leyes);
  }
  pintar();
  CUENTA.googleListo().then(v => { if (v) { google = true; pintar(); } });
  hook('cuenta', pintar);
  // al volver del enlace del email o de Google con la cuenta ya vinculada, el juego retoma lo que iba a hacer
  hook('cuenta', () => { if (CUENTA.invitado) return; let d = ''; try { const g = (localStorage.getItem('fansof-tras-cuenta') || '').split('|'); d = Date.now() - (+g[1] || 0) < 3600000 ? g[0] : '';   /* un destino de hace más de una hora (se cerró la ventana sin crear cuenta) ya no vale */ localStorage.removeItem('fansof-tras-cuenta'); } catch (e) { /* nada */ } if (d) setTimeout(() => fire('cuenta-vuelta', d), 300); });
})();

;
// Fans Of · CÓDIGOS REGALO COMUNES (tarea 118, ADR 380): lo que comparten todos los juegos para canjear un código que se da en las redes. El jugador lo escribe
// en OPCIONES → CÓDIGO REGALO y el servidor (servidor/291-codigos-regalo.sql) comprueba y da el premio. Core no pinta ninguna ventana: cada juego pone la suya
// con su estilo y le pasa a CODIGOS lo que escribe el jugador. Un solo objeto global, sin nada de ningún juego dentro.
// · Dominio (puro, sin DOM, reloj, azar ni CUENTA): limpio(texto), valido(codigo), textoError(clave) y resultado(respuesta).
// · Aplicación: canjear(juego, texto, puertos) → promesa de { ok:true, codigo, premio, dado, estado } o { ok:false, error }; consulta(juego, puertos) → promesa de
//   { ok:true, lista } o { ok:false, error }; vivos(juego, puertos) → promesa de la lista ([] si no se pudo). Los puertos (rpc, activa, invitado, clave) se
//   inyectan; por defecto usan CUENTA (core/js/sistema/cuenta.js), y así se prueba con dobles (tests/core/codigos.test.mjs).
// · Errores con nombre: no_existe, ya_usado, caducado, agotado, espera, invitado (los del servidor), vacio (nada escrito o demasiado corto, sin llamar al
//   servidor) y red (sin cuenta, sin conexión o el servidor no contesta). El texto de cada uno, en español, sale de textoError y se traduce al pintar con tr().
// Guía: docs/guia/core/codigos-regalo.md.
'use strict';
const CODIGOS = (() => {
  const MIN = 3, MAX = 24;
  const TEXTOS = Object.freeze({
    no_existe: 'Ese código no existe. Revisa que esté bien escrito.',
    ya_usado: 'Ya has canjeado este código.',
    caducado: 'Este código ya ha caducado.',
    agotado: 'Este código ya se ha agotado.',
    espera: 'Demasiados intentos. Prueba otra vez dentro de un rato.',
    invitado: 'Para canjear códigos necesitas una cuenta.',
    vacio: 'Escribe el código.',
    red: 'No se ha podido comprobar el código. Revisa tu conexión y prueba otra vez.',
  });
  // ---------- dominio ----------
  // mayúsculas, solo A-Z, 0-9 y guion, hasta 24 caracteres (lo mismo que acepta el servidor)
  const limpio = texto => String(texto == null ? '' : texto).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, MAX);
  const valido = codigo => typeof codigo === 'string' && codigo.length >= MIN && codigo.length <= MAX && /^[A-Z0-9-]+$/.test(codigo);
  // la frase en español de un error; una clave que no se conoce da la de fallo de red
  const textoError = clave => (Object.prototype.hasOwnProperty.call(TEXTOS, clave) ? TEXTOS[clave] : TEXTOS.red);
  const fallo = error => Object.freeze({ ok: false, error });
  // lo que contesta el servidor, como resultado con nombre
  function resultado(r) {
    if (r && r.ok === true) return Object.freeze({ ok: true, codigo: r.codigo || '', premio: r.premio || {}, dado: r.dado || {}, estado: r.estado == null ? null : r.estado });
    const e = r && typeof r.error === 'string' && Object.prototype.hasOwnProperty.call(TEXTOS, r.error) ? r.error : 'red';
    return fallo(e === 'vacio' ? 'red' : e);
  }
  // ---------- aplicación ----------
  const hayCuenta = () => typeof CUENTA !== 'undefined' && !!CUENTA && !!CUENTA.activa;
  const PUERTOS = Object.freeze({
    activa: hayCuenta,
    invitado: () => hayCuenta() && !!CUENTA.invitado,
    rpc: (nombre, args) => (hayCuenta() ? CUENTA.rpc(nombre, args) : Promise.reject(new Error('sin_cuenta'))),
    clave: () => 'codigo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
  });
  const con = puertos => Object.assign({}, PUERTOS, puertos || {});
  async function canjear(juego, texto, puertos) {
    const p = con(puertos), codigo = limpio(texto);
    if (!valido(codigo)) return fallo('vacio');
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');   // un invitado no canjea: el juego le pide crear la cuenta
    try { return resultado(await p.rpc('canjear', { p_juego: juego, p_codigo: codigo, p_clave: p.clave() })); }
    catch (e) { return fallo('red'); }   // el rpc ya apunta su error en core/js/sistema/errores.js; aquí es «sin red»
  }
  // los códigos que la cuenta canjeó y siguen encendidos: { ok:true, lista:[{ codigo, premio }] } o { ok:false, error } (sin cuenta, invitado o sin red)
  async function consulta(juego, puertos) {
    const p = con(puertos);
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');
    try {
      const r = await p.rpc('codigos_vivos', { p_juego: juego });
      return Array.isArray(r) ? Object.freeze({ ok: true, lista: r }) : fallo('red');
    } catch (e) { return fallo('red'); }
  }
  const vivos = async (juego, puertos) => { const r = await consulta(juego, puertos); return r.ok ? r.lista : []; };
  return Object.freeze({ MIN, MAX, limpio, valido, textoError, resultado, canjear, consulta, vivos });
})();
if (typeof module !== 'undefined') module.exports = CODIGOS;

;
// Fans Of · DATOS DE PARTIDA: el interruptor de core para ayudar a mejorar los juegos con datos ANÓNIMOS de las partidas (rendimiento, equilibrio…).
// Está en TODOS los juegos, recojan datos o no: antes de mandar nada que salga de una partida, se pregunta DATOS.activo() (rendimiento.js y la telemetría ya lo hacen).
// Viene ENCENDIDO por defecto (interés legítimo: mejorar los juegos, sin nombre, email ni cuenta; ver privacidad/); en Opciones se apaga. La elección es una sola para toda la web.
// La fila de Opciones sale sola junto a la de Cuenta: en los juegos con la lista de Opciones de core, debajo de Cuenta; en un juego ligero va dentro de window.filaCuenta,
// así que cualquier juego que ya coloque la fila de Cuenta coloca también esta sin tocar nada.
'use strict';
const DATOS = (() => {
  const CLAVE = 'fansof-datos';
  const leer = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch (e) { return true; } };
  let on = leer();
  const poner = v => { on = !!v; try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch (e) { /* sin almacenamiento: vale para esta sesión */ } };
  {
    const ancla = document.getElementById('btn-export'), lista = ancla && ancla.closest('.opt-list');
    const fila = document.createElement('div'); fila.className = 'opt-row'; fila.id = 'opt-datos';
    const span = document.createElement('span'), boton = document.createElement('button'); boton.className = 'btn-ghost ol';
    const pinta = () => {
      span.innerHTML = '<b></b><br><small></small>';
      span.firstChild.textContent = tr('Datos de partida anónimos');
      span.lastChild.innerHTML = tr('Ayúdanos a mejorar los juegos con datos anónimos de tus partidas: sin nombre, sin email y sin cuenta. Puedes apagarlo cuando quieras.') + ' <a href="' + location.pathname.replace(/games\/[^/]*\/.*$/, '') + 'privacidad/?idioma=' + (typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') + '" target="_blank" rel="noopener">' + tr('Privacidad') + '</a>';
      boton.textContent = on ? tr('ENCENDIDO') : tr('APAGADO');
      boton.setAttribute('role', 'switch'); boton.setAttribute('aria-label', tr('Datos de partida anónimos')); boton.setAttribute('aria-checked', String(on));
    };
    boton.onclick = () => { poner(!on); if (typeof play === 'function') play('select'); pinta(); };
    fila.append(span, boton);
    if (lista) lista.insertBefore(fila, ancla.closest('.opt-row'));
    else if (window.filaCuenta) { const g = document.createElement('div'); g.style.display = 'contents'; g.append(window.filaCuenta, fila); window.filaCuenta = g; }   // juego ligero: viaja con la fila de Cuenta
    else window.filaCuenta = fila;   // sin cuenta (CUENTA apagada): el juego coloca esta como colocaría la de Cuenta
    pinta(); document.addEventListener('DOMContentLoaded', pinta);
  }
  return { activo: () => on, poner };
})();
