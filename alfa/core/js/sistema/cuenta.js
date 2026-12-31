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
