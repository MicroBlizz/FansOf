// Fans Of · paquete core/paquetes/comun-2.js (construir, ADR 276): 12 archivos; la tabla de líneas va en core/paquetes/comun-2.js.lineas.json
// Fans Of · PROBADOR: lo que hace una cuenta de probador (rol «alfa», ADR 146) sin dinero real. Comprar lo que se vende con euros sin que se
// cobre (en la alfa y en localhost; lo entrega el servidor como una compra de verdad), sumarse moneda comprada y resetear su cuenta en un juego.
// El rol lo comprueba siempre el servidor (servidor/161 y 162): aquí solo se decide qué se enseña y se llama.
// Un solo objeto global. Sin globales ni DOM dentro: todo entra por puertos (abajo, en PROBADOR.crea), así que se prueba en Node
// (tests/core/probador.test.mjs). Al final del archivo, la composición con lo de este navegador, que solo corre en una página.
// Los casos de uso devuelven un resultado con nombre, nunca lanzan por un fallo previsto: { ok: true, valor } o { ok: false, error }, con error:
//   sin_cuenta (sin cuenta activa o sin juego) · sin_rol · solo_alfa (comprar fuera de la alfa y de localhost) · sin_red · datos ·
//   ya_comprado · producto (no existe en el servidor) · sin_monedero · sin_funcion (el servidor aún no tiene el SQL) · servidor ·
//   entrega (el servidor ya lo ha dado, pero este juego ha fallado al aplicarlo) · ocupado (la partida no acaba de subir: no se resetea)
// Ganchos para lo que es de cada juego (hook de utiles.js; guía: docs/guia/core/monedas-y-tienda.md, «Cuentas de probador»):
//   hook('probador-regalo', (estado, cantidad) => …)   tras un regalo: `estado` es lo que devolvió el servidor. Si el juego no puede
//                                                      enseñarlo todavía, devuelve un texto con el motivo (sale en el panel DEV)
//   hook('probador-reseteo', (que, lugar) => …)        tras resetear en el servidor y antes de recargar: el juego limpia su copia local.
//                                                      También salta, con que = 'todo' y lugar.cuenta = true, cuando el servidor ha
//                                                      reseteado la cuenta entera (al quitarle el rol): cuentaReseteada, abajo
'use strict';
const PROBADOR = {};
PROBADOR.ROL = 'alfa';
PROBADOR.QUE = Object.freeze(['recursos', 'progreso', 'todo']);
PROBADOR.TOPE_REGALO = 100000;   // el del servidor (regalo_probador)
PROBADOR.MARCA = 'fansof-probador-borra';   // en sessionStorage: las claves que hay que volver a borrar al arrancar tras un reseteo
PROBADOR.MARCA_CUENTA = 'fansof-cuenta-reseteada';   // en localStorage, por juego y cuenta: el último reseteo de la cuenta entera ya limpiado aquí

// Qué fallo es, por lo que dice el servidor (CUENTA.rpc lanza con su mensaje y su estado HTTP). Los que tienen nombre van antes que el estado:
// una función que no existe llega como 404 (PGRST202); sin estado HTTP no hubo respuesta
PROBADOR.FALLOS = Object.freeze([
  [/sin_sesion/, 'sin_cuenta'], [/sin_rol_alfa/, 'sin_rol'], [/producto_no_existe/, 'producto'], [/sin_monedero/, 'sin_monedero'],
  [/que_no_valido|juego_no_valido|\bdatos\b/, 'datos'], [/PGRST202|Could not find the function|HTTP 404/i, 'sin_funcion'],
  [/sin_conexion|Failed to fetch|NetworkError|Load failed/i, 'sin_red'],
]);
PROBADOR.nombraError = e => {
  const m = String((e && e.message) || e), f = PROBADOR.FALLOS.find(([re]) => re.test(m));
  if (f) return f[1];
  if (e && e.estado === 404) return 'sin_funcion';
  return e && e.estado >= 400 ? 'servidor' : 'sin_red';
};

// Puertos (los que son función se preguntan en el momento: la cuenta y el rol llegan de fondo):
//   cuenta()            como CUENTA, o null: { activa, usuario, roles: { tiene, refrescar }, rpc(nombre, cuerpo) }
//   entorno()           { alfa, desarrollo } (NUCLEO)
//   juego()             AJUSTES.id, o ''
//   antes()             promesa: manda al servidor lo pendiente antes de pedirle algo (ECO_SOMBRA.vaciar); lanza sin red
//   entrega(r)          promesa: aplica al juego lo que el servidor acaba de entregar y devuelve lo que recibe la tienda (PAGOS.entrega)
//   aplica(estado)      promesa: el estado del monedero que devuelve el servidor pasa a ser el de aquí (PAGOS.refrescar)
//   dispara(nombre, …)  fire de utiles.js
//   pausa(si)           promesa: para (y reanuda) todo lo que este juego manda solo al servidor, la partida (CUENTA.pausa) y lo pendiente
//                       de la economía (ECO_SOMBRA.pausa). Al parar espera a lo que ya esté saliendo: true si ha quedado todo quieto
//   olvidaPendiente()   tira lo pendiente de mandar de core (ECO_SOMBRA.olvidaCola)
//   clavesPartida()     las claves del navegador de la partida de core y de su copia en la nube
//   clavesCuenta()      las demás claves de core que son de la cuenta en este juego (el estado de ECO_SOMBRA)
//   sincronizada()      ¿la partida de este navegador ya estuvo en la nube de esta cuenta? (CUENTA.version > 0)
//   almacen(), sesion() como localStorage y sessionStorage · recarga() · enLinea() · tr(texto) · consola
PROBADOR.crea = ({ cuenta, entorno, juego, antes, entrega, aplica, dispara, pausa, olvidaPendiente, clavesPartida, clavesCuenta = () => [],
  sincronizada = () => false, almacen, sesion, recarga, enLinea = () => true, tr = t => t, consola = console }) => {
  const { ROL, QUE, TOPE_REGALO, MARCA, MARCA_CUENTA, nombraError } = PROBADOR;
  const ok = valor => ({ ok: true, valor }), error = nombre => ({ ok: false, error: nombre });

  // ¿hay dentro una cuenta de probador? El rol es el último confirmado por el servidor (CUENTA.roles, ADR 097)
  const puede = () => { const c = cuenta(); return !!(c && c.activa && c.roles && c.roles.tiene(ROL) && juego()); };
  // ¿es un sitio de pruebas? La copia alfa, o localhost en modo desarrollo. En la release y en la app, nunca
  const enPruebas = () => { const e = entorno(); return !!(e && (e.alfa || e.desarrollo)); };
  // pregunta el rol al servidor si no consta, una vez por carga y por cuenta (en localhost nadie más lo hace). No vale mirar si hay roles
  // vigentes: otro pudo preguntar antes por otro rol (el de admin de los reportes) y entonces «alfa» no se ha preguntado nunca.
  // Devuelve una promesa con puede()
  let preguntado = null;
  async function confirma() {
    const c = cuenta(), quien = (c && c.usuario) || '';
    if (c && c.activa && c.roles && !c.roles.tiene(ROL) && preguntado !== quien) {
      const r = await c.roles.refrescar([ROL]);
      if (r && r.ok && quien) preguntado = quien;   // sin respuesta, o sin nadie dentro todavía, se vuelve a preguntar la próxima vez
    }
    return puede();
  }
  // por qué no se puede pedir nada ahora, o '' si se puede
  function falta() {
    const c = cuenta();
    if (!c || !c.activa || !juego()) return 'sin_cuenta';
    if (!c.roles || !c.roles.tiene(ROL)) return 'sin_rol';
    return enLinea() ? '' : 'sin_red';
  }
  async function pide(nombre, cuerpo, mandaAntes) {
    try { if (mandaAntes) await antes(); return ok(await cuenta().rpc(nombre, cuerpo)); }
    catch (e) { return error(nombraError(e)); }   // el fallo ya queda apuntado por CUENTA.rpc (errores.js); aquí se le pone nombre
  }

  // Compra un producto de `productos` sin cobrar. valor: lo mismo que recibe el juego en una compra real ({ real: true, gemas, entradas,
  // derecho, objeto… }) y además probador: true
  async function compra(producto) {
    const f = falta(); if (f) return error(f);
    if (!enPruebas()) return error('solo_alfa');
    if (typeof producto !== 'string' || !producto) return error('datos');
    const r = await pide('compra_probador', { p_producto: producto }, true);
    if (!r.ok) return r;
    if (!r.valor || !r.valor.ok) return error(r.valor && r.valor.error === 'ya_comprado' ? 'ya_comprado' : 'servidor');
    return aplicado(async () => ok(Object.assign(await entrega(r.valor), { probador: true })));
  }
  // el servidor ya ha hecho su parte: si lo de aquí falla (un gancho del juego, guardar la partida), es un fallo de programación, pero quien
  // llama recibe su resultado con nombre para poder avisar, y el fallo queda en la consola (y en la caja negra)
  async function aplicado(hazlo) {
    try { return await hazlo(); }
    catch (e) { consola.error('Probador: el servidor lo ha dado, pero aquí ha fallado al aplicarlo', e); return error('entrega'); }
  }

  // Suma moneda comprada desde el servidor. valor: el estado que devuelve (el de `estado`, o el propio de un juego con su economía).
  // sinMostrar: si el servidor lo ha sumado pero este juego no puede enseñarlo todavía, el motivo que da su gancho
  async function regalo(cantidad) {
    const f = falta(); if (f) return error(f);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > TOPE_REGALO) return error('datos');
    const r = await pide('regalo_probador', { p_juego: juego(), p_cantidad: cantidad }, true);
    if (!r.ok) return r;
    return aplicado(async () => {
      await aplica(r.valor);
      const motivo = dispara('probador-regalo', r.valor, cantidad);   // un gancho que no puede enseñarlo devuelve por qué
      return typeof motivo === 'string' && motivo ? Object.assign(r, { sinMostrar: motivo }) : r;
    });
  }

  function borra(claves) {
    for (const k of claves) { try { almacen().removeItem(k); } catch (e) { consola.warn('Probador: no se puede borrar ' + k, e); } }
  }
  // Lo de este navegador tras un reseteo. Core ya ha tirado lo pendiente de mandar y, con «recursos», ha puesto el saldo que deja el servidor
  // (resetea); con «todo» borra la partida; lo demás lo dice cada juego en su gancho, que recibe `lugar`: { respuesta, cuenta, olvida(clave),
  // olvidaPartida() }. Las claves que el juego da a olvida() se borran del navegador ahora y otra vez al arrancar (alArrancar).
  // extra: { cuenta: true, claves: [...] } cuando lo reseteado es la cuenta entera (cuentaReseteada)
  function limpia(que, respuesta, extra = {}) {
    const claves = [...(extra.claves || [])], olvidaPartida = () => { claves.push(...clavesPartida()); };
    if (que === 'todo') olvidaPartida();
    try { dispara('probador-reseteo', que, { respuesta, cuenta: !!extra.cuenta, olvida: k => { claves.push(k); }, olvidaPartida }); }
    catch (e) { consola.error('Probador: un gancho de reseteo ha fallado', e); }   // el servidor ya está reseteado: se acaba de limpiar y se recarga
    borra(claves);
    try { if (claves.length) sesion().setItem(MARCA, JSON.stringify(claves)); } catch (e) { consola.warn('Probador: no se apunta el borrado', e); }
  }
  // Al arrancar la página: lo que el juego haya vuelto a guardar mientras se recargaba (al ocultarse la página) se borra otra vez
  function alArrancar() {
    let claves;
    try { const s = sesion(); claves = JSON.parse(s.getItem(MARCA)); s.removeItem(MARCA); }
    catch (e) { consola.warn('Probador: no se lee el borrado pendiente', e); return; }
    if (Array.isArray(claves)) borra(claves.filter(k => typeof k === 'string'));
  }

  // Resetea la cuenta en este juego (servidor/162): que = 'recursos' | 'progreso' | 'todo'. valor: lo que devuelve el servidor (lo borrado, en cifras).
  // 1) Se para todo lo que sale solo hacia el servidor (la partida y lo pendiente de la economía) y se espera a lo que ya estuviera saliendo:
  //    así nada de antes llega al servidor después del reseteo. Si no acaba, no se resetea ('ocupado') y todo sigue como estaba.
  // 2) Si el servidor falla, se reanuda y no se ha perdido nada, tampoco lo pendiente.
  // 3) Si acepta, ya no hay vuelta: se tira lo pendiente, se limpia lo de aquí y se recarga SIEMPRE, aunque algo de aquí falle por el
  //    camino (queda en la consola). Nada vuelve a mandarse hasta la recarga: la pausa no se quita.
  async function resetea(que) {
    const f = falta(); if (f) return error(f);
    if (!QUE.includes(que)) return error('datos');
    if (!await pausa(true)) { await pausa(false); return error('ocupado'); }
    const r = await pide('resetear_cuenta', { p_juego: juego(), p_que: que }, false);
    if (!r.ok) { await pausa(false); return r; }
    try {
      olvidaPendiente();
      const queda = r.valor && r.valor.recursos && r.valor.recursos.queda;   // con qué se queda el monedero (lo de una cuenta nueva)
      if (que === 'recursos' && queda) await aplica(queda);
    } catch (e) { consola.error('Probador: el servidor ya está reseteado, pero aquí ha fallado algo al limpiar', e); }
    finally { limpiaYRecarga(que, r.valor); }
    return r;
  }
  // limpia lo local y recarga pase lo que pase; solo si ni recargar se puede se quita la pausa, para que la página no se quede muda
  function limpiaYRecarga(que, respuesta, extra) {
    try { limpia(que, respuesta, extra); } catch (e) { consola.error('Probador: no se ha podido limpiar este navegador', e); }
    try { recarga(); } catch (e) { consola.error('Probador: no se ha podido recargar', e); pausa(false); }
  }

  // EL RESETEO DE LA CUENTA ENTERA (al quitarle el rol alfa, servidor/162 y cuenta_reseteada): el servidor lo ha borrado todo, de todos los
  // juegos, y este navegador puede seguir con la partida de antes. Se mira al entrar la cuenta, antes de sincronizar (lo llama cuenta.js).
  // Aquí solo se puede limpiar el juego que está abierto, así que la marca de «ya limpiado» va por juego y cuenta: cada juego se limpia la
  // primera vez que se abre tras el reseteo. Se limpia igual que un reseteo «todo» (mismo gancho, con lugar.cuenta = true) y además el estado
  // de la economía (clavesCuenta). No se tocan las preferencias del aparato ni la sesión. Devuelve una promesa: true si va a recargar.
  //   · sin marca local: solo se limpia si la partida de aquí ya estuvo en la nube de esta cuenta (es de antes del reseteo); una partida de
  //     invitado recién traída a la cuenta, o un navegador sin nada, no se toca y solo se apunta la marca.
  //   · la marca se guarda ANTES de limpiar: si el navegador no deja guardarla, no se limpia (se recargaría una y otra vez).
  //   · si el servidor no contesta o aún no tiene la función, no pasa nada: se mirará la próxima vez.
  // cuándo dice el servidor que se reseteó la cuenta entera: su fecha (texto ISO), o null si nunca, si no contesta o si aún no tiene la función
  async function fechaReseteo(c) {
    let fecha;
    try { fecha = await c.rpc('cuenta_reseteada', {}); }
    catch (e) { if (nombraError(e) === 'servidor') consola.warn('Probador: no se sabe si la cuenta se ha reseteado', e); return null; }
    return typeof fecha === 'string' && Number.isFinite(Date.parse(fecha)) ? fecha : null;
  }
  // apunta ese reseteo como visto en este juego y dice si falta limpiarlo aquí. Si la marca no se puede guardar, no falta (no se limpia)
  function faltaLimpiar(clave, fecha) {
    let vista;
    try { vista = almacen().getItem(clave); almacen().setItem(clave, fecha); if (almacen().getItem(clave) !== fecha) return false; }
    catch (e) { consola.warn('Probador: no se puede apuntar el reseteo de la cuenta', e); return false; }
    return vista ? !(Date.parse(vista) >= Date.parse(fecha)) : sincronizada();
  }
  async function cuentaReseteada() {
    const c = cuenta(), quien = (c && c.usuario) || '';
    if (!c || !c.activa || !quien || c.invitadoDeVerdad || !juego() || !enLinea()) return false;
    const fecha = await fechaReseteo(c);
    if (!fecha || !faltaLimpiar(MARCA_CUENTA + ':' + juego() + ':' + quien, fecha)) return false;
    await pausa(true);   // lo que aún esté saliendo acaba antes; ya no sale nada más hasta la recarga
    try { olvidaPendiente(); } catch (e) { consola.error('Probador: no se ha podido tirar lo pendiente', e); }
    limpiaYRecarga('todo', { cuenta_reseteada: fecha }, { cuenta: true, claves: clavesCuenta() });
    return true;
  }

  const TEXTOS = {
    sin_cuenta: () => tr('Entra con tu cuenta de probador'),
    sin_rol: () => tr('Esta cuenta no es de probador'),
    solo_alfa: () => tr('Las cuentas de probador no pueden pagar con dinero real; prueba la compra en la alfa.'),
    sin_red: () => tr('Necesitas conexión para esto'),
    datos: () => tr('El servidor no acepta esos datos'),
    ya_comprado: () => tr('Ya lo tienes'),
    producto: () => tr('Ese producto no está en el servidor'),
    sin_monedero: () => tr('Todavía no tienes cartera en este juego: juega un poco y prueba otra vez'),
    sin_funcion: () => tr('El servidor todavía no tiene las funciones de probador'),
    servidor: () => tr('El servidor ha dado un error y ya queda apuntado'),
    entrega: () => tr('El servidor ya lo ha dado, pero el juego ha fallado al aplicarlo. Recarga la página para verlo.'),
    ocupado: () => tr('La partida todavía se está guardando en la nube. Espera un momento y prueba otra vez.'),
  };
  const texto = nombre => (TEXTOS[nombre] || TEXTOS.servidor)();
  const RESETEOS = {
    recursos: () => tr('Se borran tus recursos de este juego, en tu cuenta y en este navegador: monedas, objetos, cartas y lo comprado. El progreso se queda. No se puede deshacer.'),
    progreso: () => tr('Se borra tu progreso en este juego, en tu cuenta y en este navegador: la partida guardada, las misiones, los logros y el pase. Los recursos se quedan. No se puede deshacer.'),
    todo: () => tr('Se borra todo lo tuyo de este juego, en tu cuenta y en este navegador: recursos, progreso y lo pendiente de mandar. No se puede deshacer.'),
  };
  // lo que dice la ventana de confirmación de cada reseteo: { titulo, texto, boton }, o null si `que` no vale
  const avisoReseteo = que => (RESETEOS[que] ? { titulo: tr('RESETEAR LA CUENTA'), texto: RESETEOS[que](), boton: tr('RESETEAR') } : null);

  return { puede, enPruebas, confirma, compra, regalo, resetea, cuentaReseteada, alArrancar, texto, avisoReseteo };
};

if (typeof module !== 'undefined') module.exports = PROBADOR;
// La composición con este navegador: PROBADOR.puede(), .compra(), .regalo(), .resetea()… Se carga antes que cuenta.js para que el borrado
// pendiente de un reseteo (alArrancar) ocurra antes de que nadie lea la partida
if (typeof window !== 'undefined' && typeof NUCLEO !== 'undefined' && typeof fire === 'function') {
  Object.assign(PROBADOR, PROBADOR.crea({
    cuenta: () => (typeof CUENTA !== 'undefined' ? CUENTA : null),
    entorno: () => NUCLEO,
    juego: () => (typeof AJUSTES !== 'undefined' && AJUSTES.id) || '',
    antes: () => (typeof ECO_SOMBRA !== 'undefined' ? ECO_SOMBRA.vaciar() : Promise.resolve()),
    entrega: r => PAGOS.entrega(r),
    aplica: estado => (estado && typeof estado.gemas === 'number' ? PAGOS.refrescar(estado) : Promise.resolve(null)),   // el estado propio de un juego lo aplica su gancho
    dispara: (...a) => fire(...a),
    pausa: async si => (await Promise.all([CUENTA.pausa(si), typeof ECO_SOMBRA !== 'undefined' ? ECO_SOMBRA.pausa(si) : true])).every(Boolean),
    olvidaPendiente: () => { if (typeof ECO_SOMBRA !== 'undefined') ECO_SOMBRA.olvidaCola(); },
    clavesPartida: () => [SAVE_KEY, SAVE_KEY + '-nube', SAVE_KEY + '-apartada'],   // la partida, su nota de la nube y la apartada de la cuenta (ADR 385)
    clavesCuenta: () => [SAVE_KEY + '-sombra'],
    sincronizada: () => CUENTA.version > 0,
    almacen: () => localStorage, sesion: () => sessionStorage,
    recarga: () => location.reload(),
    enLinea: () => navigator.onLine !== false,
    tr: t => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t) : t),
  }));
  PROBADOR.alArrancar();
  // en la alfa el rol lo pregunta alfa.js y en la release panel-dev.js; en localhost, nadie más: se pregunta cuando la cuenta ya ha entrado
  if (NUCLEO.desarrollo && !NUCLEO.alfa) hook('cuenta', () => { PROBADOR.confirma().catch(e => console.error('Probador: ' + e.message)); });
}

;
// Fans Of · PROBADOR_PARTIDA: qué queda de la partida de este navegador cuando una cuenta de probador se resetea en un juego (ADR 146).
// Para los juegos que llevan la partida de core (SAVE y newSave: Rumble, TD, Survivors). El servidor ya está reseteado (servidor/162): aquí se
// deja la copia local igual que él, para que al recargar no vuelva lo borrado ni suba otra vez a la nube.
// · PROBADOR_PARTIDA.tras(save, que, nueva, propio) es pura: devuelve la partida que queda, sin tocar la que recibe. `nueva` es la partida
//   recién estrenada del juego (su newSave()): cada clave que se resetea toma su valor de ahí, o se borra si una partida nueva no la trae.
// · Core clasifica las claves que pone core (RECURSOS, PROGRESO, SIEMPRE); cada juego declara las suyas en AJUSTES.probador =
//   { recursos: [...], progreso: [...] }. Una clave con punto es un campo de dentro ('pass.prem', 'ads.noAds').
// · El saldo (gold, gems, tickets) no se toca aquí: con «recursos» lo pone core con lo que devuelve el servidor (probador.js).
// · No se tocan: ajustes, nombre, avatar, los relojes y topes del día (giftDay, gratisT, gratisD, idle), el pase PvP ni nada de PvP.
// Al final, el gancho 'probador-reseteo' para los juegos que declaran AJUSTES.probador. Tests: tests/core/probador-partida.test.mjs.
'use strict';
const PROBADOR_PARTIDA = {};
// con «recursos»: lo que el servidor borra de inventario, cartas, garantía y compras (el pase premium y lo de la tienda de gemas)
PROBADOR_PARTIDA.RECURSOS = Object.freeze(['units', 'inv', 'invSeq', 'abEquip', 'equip', 'pity', 'fijos', 'pass.prem']);
// con «progreso»: los puntos y cobros del pase (premium se queda: es una compra), la racha de días (el día del último cobro se queda, como
// en el servidor), misiones, estadísticas y logros
PROBADOR_PARTIDA.PROGRESO = Object.freeze(['pass.xp', 'pass.free', 'pass.paid', 'login.day', 'login.best', 'daily', 'weekly', 'stats', 'achC', 'achR', 'dayMark']);
// con cualquiera de los dos: el modo pruebas (su copia de la partida de antes se olvida en el gancho, y sin ella no se podría quitar)
PROBADOR_PARTIDA.SIEMPRE = Object.freeze(['testAll']);
// qué lista de SAVE.look llena cada tipo de artículo de la tienda de gemas (core/js/sistema/tienda-fija.js, entregas)
PROBADOR_PARTIDA.LOOK = Object.freeze({ marco: a => [['marcos', 'marco', [a.id]]], titulo: a => [['titulos', 'titulo', [a.id]]], frases: a => [['frases', 'frase', a.frases || []], ['emotes', 'emote', a.emotes || []]] });

(() => {
  const copia = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const esObjeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
  // el objeto que contiene el último tramo de la ruta, o null si no existe
  function padre(raiz, tramos) {
    let o = raiz;
    for (const t of tramos.slice(0, -1)) { if (!esObjeto(o[t])) return null; o = o[t]; }
    return o;
  }
  // deja una clave como en una partida nueva; si esta no la trae, la borra. Un campo de dentro solo se toca si su padre existe
  function repone(save, nueva, ruta) {
    const tramos = ruta.split('.'), ultimo = tramos[tramos.length - 1], donde = padre(save, tramos), origen = padre(nueva, tramos);
    if (!donde) return;
    if (origen && origen[ultimo] !== undefined) donde[ultimo] = copia(origen[ultimo]); else delete donde[ultimo];
  }
  // lo comprado en la tienda de gemas sale del armario: lo que dan los artículos apuntados en save.fijos ('fijo:<id>'). Lo demás del
  // armario (lo de serie y lo ganado en los pases o en la mítica) se queda
  function quitaComprado(save, articulos) {
    const look = save.look;
    if (!esObjeto(look) || !Array.isArray(save.fijos)) return;
    for (const clave of save.fijos) {
      const a = articulos[String(clave).replace(/^fijo:/, '')], da = a && PROBADOR_PARTIDA.LOOK[a.tipo];
      for (const [lista, tipo, ids] of da ? da(a) : []) {
        if (Array.isArray(look[lista])) look[lista] = look[lista].filter(id => !ids.includes(id));
        if (Array.isArray(look.nuevos)) look.nuevos = look.nuevos.filter(n => !ids.some(id => n === tipo + ':' + id));
      }
    }
  }

  // save: la partida de ahora · que: 'recursos' | 'progreso' | 'todo' · nueva: newSave() del juego ·
  // propio: { recursos: [claves], progreso: [claves], articulos: AJUSTES.tiendaFija.articulos }. Con otro `que`, devuelve una copia igual
  PROBADOR_PARTIDA.tras = (save, que, nueva, propio = {}) => {
    const queda = copia(save), P = PROBADOR_PARTIDA, rutas = [];
    if (que === 'recursos' || que === 'todo') { quitaComprado(queda, propio.articulos || {}); rutas.push(...P.RECURSOS, ...(propio.recursos || [])); }
    if (que === 'progreso' || que === 'todo') rutas.push(...P.PROGRESO, ...(propio.progreso || []));
    if (rutas.length) rutas.push(...P.SIEMPRE);
    for (const r of rutas) repone(queda, nueva, r);
    return queda;
  };
})();

if (typeof module !== 'undefined') module.exports = PROBADOR_PARTIDA;
// El gancho: con el servidor ya reseteado y antes de recargar (probador.js, limpia). Solo en los juegos que llevan la partida de core y
// declaran AJUSTES.probador; los que tienen su propia partida (Rouflage, Paperwork, Pop) enganchan el suyo y aquí no pasa nada.
// La partida se cambia sin sustituir el objeto (hay quien guarda la referencia) y se guarda: así queda pendiente de subir a la nube
if (typeof window !== 'undefined' && typeof hook === 'function') hook('probador-reseteo', (que, lugar) => {
  const propio = typeof AJUSTES !== 'undefined' && AJUSTES.probador;
  if (!propio || typeof SAVE === 'undefined' || !SAVE || typeof newSave !== 'function') return;
  if (typeof PRUEBAS_COPIA !== 'undefined') lugar.olvida(PRUEBAS_COPIA);   // la partida de antes del modo pruebas no puede volver
  if (que === 'todo') return;   // la partida entera ya la borra core
  const articulos = (AJUSTES.tiendaFija && AJUSTES.tiendaFija.articulos) || {};
  const queda = PROBADOR_PARTIDA.tras(SAVE, que, newSave(), { recursos: propio.recursos, progreso: propio.progreso, articulos });
  for (const k of Object.keys(SAVE)) delete SAVE[k];
  Object.assign(SAVE, queda);
  saveGame();
});

;
// Fans Of · CUENTA · INVITADO DE PRUEBA (tarea 318, ADR 227): el interruptor del panel DEV «Ver como invitado». Encendido, CUENTA.invitado dice
// que sí aunque dentro haya una cuenta de verdad, para revisar en la alfa las ventanas de invitado («Primero, tu cuenta», guardar con email…),
// a las que una cuenta de invitado de verdad no llega (la alfa solo deja pasar a probadores). Lo que cambiaría la cuenta de verdad no se envía
// (cuenta.js lo para). Solo vale en la alfa y en el modo desarrollo, y dura hasta cerrar la pestaña (se guarda en sessionStorage).
// Sin DOM ni globales del navegador: el almacén y si está permitido entran por `crea`, así que se prueba en Node.
'use strict';
const CUENTA_INVITADO_PRUEBA = (() => {
  const CLAVE = 'fansof-invitado-prueba';
  // almacen: como sessionStorage (o null si no hay) · permitido: la alfa o el modo desarrollo
  function crea({ almacen, permitido }) {
    const lee = () => { try { return !!almacen && almacen.getItem(CLAVE) === '1'; } catch (e) { return false; /* sin almacenamiento: apagado */ } };
    const activo = () => !!permitido && lee();
    // enciende o apaga; devuelve si quedó guardado (fuera de la alfa y del modo desarrollo, o sin almacenamiento, no se guarda nada)
    function pon(encendido) {
      if (!permitido || !almacen) return false;
      try { if (encendido) almacen.setItem(CLAVE, '1'); else almacen.removeItem(CLAVE); return true; } catch (e) { return false; /* sin almacenamiento */ }
    }
    return Object.freeze({ activo, pon, permitido: !!permitido });
  }
  // el fallo con nombre que devuelven las acciones paradas (guardar o entrar con email o Google)
  const parada = mensaje => Object.assign(new Error(mensaje), { prueba: true });
  return Object.freeze({ CLAVE, crea, parada });
})();
if (typeof module !== 'undefined') module.exports = CUENTA_INVITADO_PRUEBA;

;
// Fans Of · core · CUENTA_ELECCION (dominio, sin reloj, azar, almacenamiento ni DOM): las reglas de la ventana «¿QUÉ PARTIDA QUIERES?»
// de cuenta.js. Compara dos partidas (huella: cuenta TODO menos la hora de la última visita), arma las filas del resumen y decide qué hacer
// con una partida de la nube que choca con la de aquí, recordando lo que la persona ya eligió (tarea 408, ADR 239: tras elegir, no se
// vuelve a preguntar por esa misma partida de la nube; si la nube cambia, sí).
//   CUENTA_ELECCION.iguales(a, b)              true si son la misma partida (no hace falta preguntar)
//   CUENTA_ELECCION.huella(s)                  la huella de una partida, sin la hora de la visita ('' si no se puede calcular): la usa CUENTA_SINCRONIA (ADR 385)
//   CUENTA_ELECCION.diferencias(a, b)          cuántos apartados de la partida difieren
//   CUENTA_ELECCION.filas(aqui, alla)          [[texto, aquí, nube]] de dos resúmenes [[texto, número]], solo las que difieren
//   CUENTA_ELECCION.paso(eleccion, version)    'preguntar' | 'subir' (ya eligió la de aquí: se sube sin preguntar) | 'nada' (ya eligió la nube)
//   CUENTA_ELECCION.elige(cual, version)       la elección que se recuerda: { cual: 'nube' | 'aqui', version }
//   CUENTA_ELECCION.resumenComun(s)            las filas del resumen de los juegos completos (quien no define resumenPartida)
'use strict';
const CUENTA_ELECCION = (() => {
  const canon = v => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => (v[k] === undefined ? o : (o[k] = canon(v[k]), o), o), {}) : v);
  // null si no se puede pasar a texto (con un ciclo): esa partida no es igual a nada, así se pregunta y nunca se da por igual sin serlo
  const huella = s => { try { const t = JSON.stringify(canon(s)); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h + ':' + t.length; } catch (e) { return null; } };
  const distintas = (a, b) => { const ha = huella(a); return ha === null || ha !== huella(b); };
  // idle.last es la hora de la última visita: cambia en cada apertura y no es progreso, así que no cuenta
  const sinHora = s => (s && s.idle && typeof s.idle === 'object' ? Object.assign({}, s, { idle: Object.assign({}, s.idle, { last: undefined }) }) : s);
  const iguales = (a, b) => !distintas(sinHora(a), sinHora(b));
  const huellaDe = s => huella(sinHora(s)) || '';
  function diferencias(a, b) {
    const A = sinHora(a) || {}, B = sinHora(b) || {};
    return Object.keys(Object.assign({}, A, B)).filter(k => distintas(A[k], B[k])).length;
  }
  const filas = (aqui, alla) => aqui.map((f, i) => [f[0], f[1], alla[i] ? alla[i][1] : 0]).filter(f => f[1] !== f[2]);
  // solo la MISMA versión: una más nueva es que el otro aparato ha seguido jugando; una más vieja, que la fila de la nube es otra (cuenta reseteada)
  function paso(eleccion, version) {
    if (!eleccion || version !== eleccion.version) return 'preguntar';
    return eleccion.cual === 'aqui' ? 'subir' : 'nada';
  }
  const elige = (cual, version) => Object.freeze({ cual: cual === 'aqui' ? 'aqui' : 'nube', version: +version || 0 });
  // las filas de los juegos completos (Rumble, TD, …), para quien no define resumenPartida(s): [[texto en español, número], …]
  const suma = (o, f) => Object.keys(o || {}).reduce((a, k) => a + (f ? f(o[k]) : +o[k]) || a, 0);
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), cuenta = o => Object.keys(o || {}).length;
  const lista = v => (Array.isArray(v) ? v : []);
  const resumenComun = s => [
    ['Oro', num(s.gold)], ['Gemas', num(s.gems)],
    ['Nivel de las cartas (suma)', suma(s.units, u => num(u && u.lvl))], ['XP de las cartas', suma(s.units, u => num(u && u.xp))],
    ['Cartas conseguidas', cuenta(s.cards)], ['Estrellas de las cartas', suma(s.cards, c => num(c && c.st))],
    ['Habilidades y objetos', lista(s.inv).length], ['Con contrato indefinido', lista(s.inv).filter(i => i && i.lock).length],
    ['Equipados', cuenta(s.abEquip) + suma(s.equip, e => cuenta(e))], ['Mazos', cuenta(s.decks)], ['Tickets', num(s.tickets)], ['Facciones desbloqueadas', lista(s.unlocked).length], ['Estrellas de los niveles', suma(s.stars, num)],
    ['Niveles de campaña pasados', cuenta(s.camp)], ['XP del pase', num(s.pass && s.pass.xp)], ['Logros', lista(s.achDone).length],
  ];
  return Object.freeze({ iguales, huella: huellaDe, diferencias, filas, paso, elige, resumenComun });
})();

;
// Fans Of · core · CUENTA_SINCRONIA (dominio, sin reloj, azar, almacenamiento ni DOM): las reglas con las que cuenta.js decide qué hacer con la
// partida de este aparato y la de la nube sin preguntar de más (tarea 740, ADR 385). La idea es la de git: si lo de aquí ya está contenido en
// la nube (es una de sus versiones anteriores), se avanza a la de la nube sin preguntar; y una partida es de la cuenta que la sincronizó.
// La nota del aparato (meta) es { version, pendiente, base, usuario, invitado, desechable }:
//   version y pendiente   lo de siempre: la versión de la nube con la que coincide lo de aquí y si hay cambios sin subir
//   base                  la huella (CUENTA_ELECCION.huella) de la partida de esa versión
//   usuario, invitado     la cuenta dueña de la partida de este aparato y si era de invitado
//   desechable            la partida nació en este aparato tras salir de una cuenta de verdad: nunca pasa a una cuenta de verdad (sí a otro invitado, si su sesión se pierde)
//   CUENTA_SINCRONIA.contenida(huella, base, huellasNube)   true si lo de aquí es la base o una versión anterior de la nube
//   CUENTA_SINCRONIA.nubeNueva(pendiente, contenida)        'usar' (avance directo) | 'preguntar' (dos partidas de verdad)
//   CUENTA_SINCRONIA.deQuien(meta, sesion)                  'propia' | 'sin-dueno' | 'heredable' (de invitado: pasa a la cuenta) | 'ajena'
//   CUENTA_SINCRONIA.seAparta(meta)                         true si una partida ajena se guarda aparte (era de una cuenta de verdad y tiene cambios sin subir)
//   CUENTA_SINCRONIA.vuelve(apartada, sesion)               true si la partida apartada es de esta cuenta
//   CUENTA_SINCRONIA.apunta(meta, sesion, datos)            la nota nueva: los datos dados y, de dueña, la cuenta de la sesión
//   CUENTA_SINCRONIA.hereda(sesion, hayPartida, meta)       la nota de una partida de invitado que pasa a la cuenta de la sesión (entre invitados sigue siendo desechable)
//   CUENTA_SINCRONIA.estrena(sesion)                        la nota de una partida recién nacida al cambiar de cuenta
//   CUENTA_SINCRONIA.fiable(haceMs)                         true si el punto de control (la partida al abrir o al volver) aún vale para comparar
//   CUENTA_SINCRONIA.espera(haceMs)                         ms hasta la próxima subida: ESPERA tras el último guardado, sin pasar de TOPE desde el primero
//   CUENTA_SINCRONIA.cabe(bytes)                            true si la subida cabe en una petición que sobrevive al cierre de la página
'use strict';
const CUENTA_SINCRONIA = (() => {
  const ESPERA = 10000, TOPE = 30000, CONTROL = 60000, KEEPALIVE = 60000, VUELTA = 30000;
  const contenida = (huella, base, huellasNube) => !!huella && (huella === base || (Array.isArray(huellasNube) && huellasNube.includes(huella)));
  const nubeNueva = (pendiente, estaContenida) => (!pendiente || estaContenida ? 'usar' : 'preguntar');
  function deQuien(meta, sesion) {
    if (!meta.usuario) return 'sin-dueno';
    if (meta.usuario === sesion.usuario) return 'propia';
    return meta.invitado && (sesion.invitado || !meta.desechable) ? 'heredable' : 'ajena';   // de invitado a invitado (su sesión se perdió) siempre pasa
  }
  const seAparta = meta => !!meta.usuario && !meta.invitado && !!meta.pendiente;
  const vuelve = (apartada, sesion) => !!apartada && !!apartada.meta && apartada.meta.usuario === sesion.usuario;
  const duena = sesion => ({ usuario: sesion.usuario || '', invitado: !!sesion.invitado });
  const apunta = (meta, sesion, datos) => Object.freeze(Object.assign({ version: 0, pendiente: false, base: '', desechable: !!(meta && meta.desechable) }, datos, duena(sesion)));
  const hereda = (sesion, hayPartida, meta) => apunta(null, sesion, { pendiente: !!hayPartida, desechable: !!(meta && meta.desechable && sesion.invitado) });
  const estrena = sesion => apunta(null, sesion, { desechable: !!sesion.invitado });
  const fiable = haceMs => haceMs >= 0 && haceMs < CONTROL;
  const espera = haceMs => Math.max(0, Math.min(ESPERA, TOPE - haceMs));
  const cabe = bytes => bytes <= KEEPALIVE;
  return Object.freeze({ ESPERA, TOPE, VUELTA, contenida, nubeNueva, deQuien, seAparta, vuelve, apunta, hereda, estrena, fiable, espera, cabe });
})();

;
// Fans Of · CUENTA · las reglas del NOMBRE de la cuenta (el mismo en todos los juegos, servidor/36-perfil.sql; tarea 782): limpiarlo como lo limpia
// el servidor (letras, números, espacio, '_', '.' y '-', sin espacios de más, de 3 a 14) y traducir lo que contesta perfil_nombre a un motivo con
// nombre. Desde el SQL 299 el nombre se cambia gratis una vez cada 7 días: entonces el servidor dice 'nombre_espera <fecha ISO>' y aquí sale la fecha (y cómo enseñarla).
// También el aviso de cada motivo (en español: lo traduce quien lo enseña) y cuáles son un «no» de las reglas, que no es un fallo (tarea 787).
// Puro: sin red, reloj, almacenamiento ni pantalla. Lo usan el caso de uso de core (cuenta/aplicacion/nombre-casos.js), Pop, Jump, la ventana de
// nombre de core (retos-pantallas.js), cuenta.js y la web (biblioteca/cuenta-perfil.js).
'use strict';
const CUENTA_NOMBRE = (() => {
  const MIN = 3, MAX = 14, DIAS = 7;
  const texto = v => (typeof v === 'string' ? v : '');
  // { ok: true, valor } o { ok: false, motivo: 'nombre_corto' }
  function limpiar(v) {
    const limpio = texto(v).replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX);
    return limpio.length < MIN ? { ok: false, motivo: 'nombre_corto' } : { ok: true, valor: limpio };
  }
  // el mensaje del error de perfil_nombre → { motivo, desde }; `desde` (texto ISO) solo con 'nombre_espera'
  function motivo(mensaje) {
    const m = texto(mensaje), espera = m.match(/nombre_espera (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)/);
    if (espera) return { motivo: 'nombre_espera', desde: espera[1] };
    for (const k of ['sin_cuenta', 'nombre_no_vale', 'nombre_corto']) if (m.includes(k)) return { motivo: k, desde: '' };
    if (/perfil_nombre|404|PGRST/.test(m)) return { motivo: 'no_disponible', desde: '' };
    return { motivo: 'red', desde: '' };
  }
  // el momento desde el que se puede (texto ISO), para el aviso: día y hora en el idioma del juego («17 de diciembre, 13:00»); la hora porque
  // el plazo acaba a la misma hora del cambio, y con solo el día se podría probar ese día antes de tiempo
  function cuando(iso, idioma) {
    const d = new Date(texto(iso));
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(idioma === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
  // el aviso de cada motivo; {f} es el día y la hora de cuando() (lo pone quien lo enseña)
  const AVISOS = Object.freeze({
    nombre_corto: 'Tiene que tener al menos 3 letras o números.',
    nombre_no_vale: 'Ese nombre no está permitido. Prueba con otro.',
    nombre_espera: 'Ya te cambiaste el nombre hace poco: podrás cambiarlo otra vez el {f}.',
    sin_cuenta: 'Para cambiar tu nombre hace falta una cuenta.',
    no_disponible: 'Esto todavía no está disponible. Vuelve a probar en un rato.',
    red: 'Sin conexión: prueba otra vez en un rato',
  });
  const aviso = m => AVISOS[m] || AVISOS.red;
  // ¿este mensaje de perfil_nombre es un «no» de las reglas (corto, no vale, aún no toca)? Esos no se apuntan como errores. 'sin_cuenta' sí:
  // las ventanas no preguntan por un invitado, así que si llega es que el juego y el servidor no están de acuerdo
  const esperado = mensaje => ['nombre_espera', 'nombre_corto', 'nombre_no_vale'].includes(motivo(mensaje).motivo);
  const reglas = Object.freeze({ MIN, MAX, DIAS, AVISOS, limpiar, motivo, cuando, aviso, esperado });
  if (typeof module !== 'undefined') module.exports = reglas;
  return reglas;
})();

;
// Fans Of · CUENTA · el caso de uso CAMBIAR EL NOMBRE de la cuenta (tarea 787): limpiar lo escrito, pedírselo al servidor (perfil_nombre, que
// lo deja cambiar gratis una vez cada 7 días: servidor/299) y traducir lo que conteste a un resultado con nombre. Lo usan todas las ventanas
// de nombre: la de core (retos-pantallas.js: Rumble, TD, Survivors), la de Pop (pantalla-nombre.js) y la del ranking de Jump.
// Puertos (los pone la composición, cuenta/nombre.js; los tests, de mentira):
//   hayCuenta() → hay cuenta de core en este juego · invitado() → es un invitado (sin nombre de cuenta) · poner(nombre) → promesa de { nombre }
// cambiar(escrito) → { ok: true, nombre } o { ok: false, motivo, desde } (motivos y avisos en el dominio, cuenta/dominio/nombre.js).
'use strict';
const CUENTA_NOMBRE_CASOS = (() => {
  const REGLAS = typeof CUENTA_NOMBRE !== 'undefined' ? CUENTA_NOMBRE : require('../dominio/nombre.js');
  const no = (motivo, desde = '') => ({ ok: false, motivo, desde });
  function crear({ hayCuenta, invitado, poner }) {
    async function cambiar(escrito) {
      const n = REGLAS.limpiar(escrito);
      if (!n.ok) return no(n.motivo);
      if (!hayCuenta()) return no('red');
      if (invitado()) return no('sin_cuenta');
      try {
        const r = await poner(n.valor);
        return { ok: true, nombre: (r && typeof r.nombre === 'string' && r.nombre) || n.valor };
      } catch (e) { const m = REGLAS.motivo(e && e.message); return no(m.motivo, m.desde); }
    }
    return Object.freeze({ cambiar });
  }
  const casos = { crear, sesion: null };   // sesion: el de esta cuenta, ya compuesto (cuenta/nombre.js)
  if (typeof module !== 'undefined') module.exports = casos;
  return casos;
})();

;
// Fans Of · core · CUENTA_ALMACEN (adaptador): la partida de ESTE aparato en el almacenamiento del navegador, tal como la lee y la escribe cuenta.js:
// su texto, escribirla, borrarla y la partida apartada (la de una cuenta con cambios sin subir que se deja aparte al entrar con otra; ADR 385).
// Ningún método lanza: sin almacenamiento, lleno o bloqueado, dan false o null y quien llama decide. El almacén (localStorage) llega por parámetro.
//   CUENTA_ALMACEN.crea({ almacen, clave }) devuelve:
//     texto()              el texto de la partida guardada, o null si no hay
//     hay()                true si hay partida guardada
//     escribe(texto)       true si se pudo guardar; borra() true si se pudo borrar; restaura(texto) escribe, o borra si texto es null
//     aparta(meta, texto)  guarda aparte (una sola, clave + '-apartada') la partida y su nota; true si se pudo
//     apartada()           { meta, texto } de la partida apartada, o null
//     quitaApartada()      olvida la apartada
//     ultimoError()        el último error del almacén (lleno, bloqueado), o null
'use strict';
const CUENTA_ALMACEN = (() => {
  function crea({ almacen, clave }) {
    const claveApartada = clave + '-apartada';
    const lee = k => { try { return almacen.getItem(k); } catch (e) { return null; } };   // sin almacenamiento: como si no hubiera nada
    let fallo = null;   // el último error del almacén, para que quien llama lo apunte
    const pon = (k, v) => { try { almacen.setItem(k, v); return true; } catch (e) { fallo = e; return false; } };   // lleno o bloqueado: lo dice quien llama
    const quita = k => { try { almacen.removeItem(k); return true; } catch (e) { fallo = e; return false; } };   // bloqueado: no se pudo, y se dice
    const texto = () => { const t = lee(clave); return typeof t === 'string' ? t : null; };
    const escribe = t => pon(clave, t), borra = () => quita(clave);
    const restaura = t => (t === null ? borra() : escribe(t));
    const aparta = (meta, t) => typeof t === 'string' && pon(claveApartada, JSON.stringify({ meta, texto: t }));
    function apartada() {
      try { const o = JSON.parse(lee(claveApartada)); return o && o.meta && typeof o.texto === 'string' ? o : null; } catch (e) { return null; }   // texto roto: no hay apartada
    }
    return Object.freeze({ texto, hay: () => !!texto(), escribe, borra, restaura, aparta, apartada, quitaApartada: () => quita(claveApartada), ultimoError: () => fallo });
  }
  return Object.freeze({ crea });
})();

;
// Fans Of · core · CUENTA_VENTANA (adaptador): las ventanas de la partida en la nube que ve la persona: «¿QUÉ PARTIDA QUIERES?» (dos partidas
// de verdad), el aviso de que el navegador no deja guardar la de la nube y el de que la página no se ha recargado. Las reglas son de
// CUENTA_ELECCION y CUENTA_SINCRONIA y lo que se hace tras elegir lo decide cuenta.js: aquí solo se dibuja y se pregunta.
// Usa lo que ya hay en la página (confirmBox, tr, fmt, play, ERRORES) y, para el resumen de cada partida, resumenPartida(s) si el juego la define.
//   CUENTA_VENTANA.pregunta(aqui, nube, alNube, alAqui)   enseña en qué se diferencian las dos partidas; alNube() o alAqui() según lo elegido
//   CUENTA_VENTANA.noSeUso(error)                         avisa de que no se pudo guardar la de la nube (y lo apunta en los errores)
//   CUENTA_VENTANA.sinRecargar()                          pide recargar a mano si la página no se fue sola
'use strict';
const CUENTA_VENTANA = (() => {
  // lo que se enseña de cada partida: [qué, valor]; el que valga 0 en las dos no sale. Un juego con otra partida (los ligeros)
  // define resumenPartida(s) con sus propias filas [[texto en español, número], …]; si no, valen las de los juegos completos (CUENTA_ELECCION.resumenComun).
  const resumen = s => (typeof resumenPartida === 'function' ? resumenPartida(s || {}) : CUENTA_ELECCION.resumenComun(s || {}));
  const apunta = (donde, e) => { if (typeof ERRORES !== 'undefined') ERRORES.registrar('cuenta', donde, e); };
  function tabla(aqui, nube) {
    const n = v => (typeof fmt === 'function' ? fmt(v) : String(v)), mas = (x, y) => (x > y ? ' ▲' : '');
    const filas = CUENTA_ELECCION.filas(resumen(aqui), resumen(nube.datos || {})), otras = CUENTA_ELECCION.diferencias(aqui, nube.datos);
    const cuando = nube.cambiado ? '<br><small>' + tr('En la nube') + ': ' + new Date(nube.cambiado).toLocaleString(NUCLEO.idioma) + '</small>' : '';
    return '<table style="width:100%;margin-top:8px;font-size:.9em"><tr><th></th><th>' + tr('En este aparato') + '</th><th>' + tr('En la nube') + '</th></tr>' +
      filas.map(f => `<tr><td style="text-align:left">${tr(f[0])}</td><td>${n(f[1])}${mas(f[1], f[2])}</td><td>${n(f[2])}${mas(f[2], f[1])}</td></tr>`).join('') +
      `<tr><td colspan="3"><small>${tr('Apartados de la partida que difieren: {n}', { n: otras })}</small></td></tr></table>` + cuando;
  }
  function pregunta(aqui, nube, alNube, alAqui) {
    confirmBox(tr('¿QUÉ PARTIDA QUIERES?'), tr('Has jugado en este aparato y en otro, y las dos partidas son distintas. Elige con cuál sigues; la otra se pierde. ▲ marca dónde hay más.') + tabla(aqui, nube),
      tr('LA DE LA NUBE'), alNube);
    const no = document.getElementById('cf-no');
    if (!no) return;
    no.textContent = tr('LA DE ESTE APARATO');
    no.onclick = () => {
      if (typeof play === 'function') play('select');
      (typeof cerrarConfirmBox === 'function' ? cerrarConfirmBox : () => { document.getElementById('scr-confirm').hidden = true; })();
      alAqui();
    };
  }
  // el navegador no deja guardar (memoria llena, modo privado): se dice, se apunta para buscar la causa y se sigue con la de aquí, sin subirla
  function noSeUso(e) {
    apunta('usar-nube', (e && (e.name || e.message)) || e);
    if (typeof confirmBox === 'function') confirmBox(tr('NO SE HA PODIDO CAMBIAR'), tr('Este navegador no deja guardar la partida de la nube (puede que tenga la memoria llena). Sigues con la de este aparato y no se sube: la de la nube no se toca. Al volver a abrir el juego se te preguntará otra vez.'), '', null, tr('VALE'));
  }
  // la página ya debería haberse ido; si a los 5 s sigue aquí, se apunta y se pide recargar (mientras, lo que guarde el juego no pisa la de la nube: cuenta.js cambio())
  function sinRecargar() {
    apunta('usar-nube', 'sin recargar');
    if (typeof confirmBox !== 'function') return;
    confirmBox(tr('VUELVE A ABRIR EL JUEGO'), tr('Para seguir con la partida de la nube hay que volver a abrir el juego. Lo que juegues antes no se guarda.'), tr('RECARGAR'), () => location.reload());
    const no = document.getElementById('cf-no'); if (no) no.hidden = true;
  }
  return Object.freeze({ pregunta, noSeUso, sinRecargar });
})();

;
// Fans Of · core · CUENTA_DUENA (adaptador): al empezar cada sincronización, de quién es la partida de este aparato frente a la sesión de ahora
// y qué hacer si es de otra cuenta (tarea 740, ADR 385). Las reglas son de CUENTA_SINCRONIA (deQuien, seAparta, vuelve, apunta, hereda, estrena);
// aquí solo se aplican sobre el almacén de la partida (CUENTA_ALMACEN) y se pide la nube de la cuenta de ahora. No toca la nota (meta) ni recarga
// la página: devuelve qué ha pasado y cuenta.js lo aplica.
//   CUENTA_DUENA.alinea({ meta, ses, almacen, nubeDe, registra })   promesa de { meta, accion, nube, texto }:
//     accion 'sigue'    la partida de aquí es de esta cuenta (o pasa a ella): meta es la nota a guardar (la misma si no cambia)
//     accion 'nube'     la de aquí era de otra cuenta y no se toca: se usa la partida de la nube de esta, en nube
//     accion 'partida'  la partida de aquí ya es la de esta cuenta (una apartada que vuelve, o ninguna: texto null); hay que recargar la página
//     accion 'espera'   el navegador no deja escribir o borrar: la de la otra cuenta sigue aquí, sin subirse, y se intenta en la próxima sincronización
//   nubeDe() da la fila de la nube de esta cuenta ({ datos, version, … } o null); registra(donde, error) apunta un fallo en los errores.
'use strict';
const CUENTA_DUENA = (() => {
  const nota = (meta, ses) => CUENTA_SINCRONIA.apunta(meta, ses, { version: meta.version || 0, pendiente: !!meta.pendiente, base: meta.base || '' });
  // la partida de aquí es de otra cuenta: ni se sube ni se ofrece. Nada se pisa hasta saber que lo que lo sustituye está escrito; si el navegador no
  // deja escribir o borrar, se apunta y se espera (accion 'espera'): la partida de la otra cuenta sigue aquí con su nota, sin subirse
  async function ajena(p) {
    const previa = p.almacen.apartada(), actual = p.almacen.texto(), debe = actual !== null && CUENTA_SINCRONIA.seAparta(p.meta);
    if (previa && CUENTA_SINCRONIA.vuelve(previa, p.ses)) {   // vuelve la apartada de esta cuenta; la de ahora, si hay que guardarla, ocupa su sitio
      if (!p.almacen.escribe(previa.texto)) { p.registra('recuperar', 'no se pudo recuperar la partida apartada'); return { meta: p.meta, accion: 'espera' }; }
      if (!debe) p.almacen.quitaApartada(); else if (!p.almacen.aparta(p.meta, actual)) p.registra('apartar', 'no se pudo guardar aparte la partida de otra cuenta');
      return { meta: previa.meta, accion: 'partida', texto: previa.texto };
    }
    if (debe && !p.almacen.aparta(p.meta, actual)) p.registra('apartar', 'no se pudo guardar aparte la partida de otra cuenta');
    const nube = await p.nubeDe();
    if (nube && nube.datos) return { meta: p.meta, accion: 'nube', nube };
    if (actual !== null && !p.almacen.borra()) { p.registra('borrar', 'no se pudo quitar la partida de otra cuenta'); return { meta: p.meta, accion: 'espera' }; }
    return { meta: CUENTA_SINCRONIA.estrena(p.ses), accion: 'partida', texto: null };
  }
  async function alinea(p) {
    const quien = CUENTA_SINCRONIA.deQuien(p.meta, p.ses);
    if (quien === 'ajena') return ajena(p);
    if (quien === 'sin-dueno') return { meta: nota(p.meta, p.ses), accion: 'sigue' };
    if (quien === 'heredable') return { meta: CUENTA_SINCRONIA.hereda(p.ses, p.almacen.hay(), p.meta), accion: 'sigue' };
    // propia: si la cuenta dejó de ser de invitado (se guardó con email o Google, mismo usuario), la nota lo apunta ya, para que no pase por heredable
    return { meta: !!p.meta.invitado !== !!p.ses.invitado ? nota(p.meta, p.ses) : p.meta, accion: 'sigue' };
  }
  return Object.freeze({ alinea });
})();

;
// Fans Of · core · CUENTA_SESION (adaptador): la sesión de la cuenta contra Supabase: invitado al principio y renovada sola antes de caducar, y la llamada
// con la que cuenta.js habla con el servidor. Una sola renovación a la vez, también entre pestañas (candado del navegador). Si el servidor rechaza la
// renovación, esa sesión se olvida y se sigue como invitado (con una cuenta de verdad se avisa de que hay que entrar otra vez).
//   CUENTA_SESION.crea({ servidor, clave, sesion, leer, escribir })   sesion: la clave donde se guarda; leer(k, defecto) y escribir(k, valor): el almacén
//     pedir(ruta, opciones, token)   llamada a Supabase: devuelve el JSON, o lanza un Error con .estado (el HTTP). Con 15 s de tope (RED_TOPE); opciones.tope pone otro (RED_TOPE.MS_LARGO, 60 s: renovar el
//       token, que rota el refresh token, y subir o bajar la partida); tope = 0 (o null) la manda SIN tope y no se pasa a fetch: solo las funciones de borde de pagos, porque
//       cortar dejaría al cliente mostrando error de una compra que el servidor sí dio (ADR 418)
//     token()                        promesa del token de acceso vigente (renovándolo o creando el invitado si hace falta)
//     deSesion(datos)                la sesión de aquí a partir de lo que contesta Supabase (con `proveedores`: con qué se entra, p. ej. ['email','google']; [] si no se sabe)
'use strict';
const CUENTA_SESION = (() => {
  function crea({ servidor, clave, sesion, leer, escribir }) {
    async function pedir(ruta, opciones = {}, token) {
      const { tope, ...op } = opciones;   // tope: ms; sin darlo, 15 s; 0 o null, sin tope
      const cab = { apikey: clave, 'Content-Type': 'application/json' }; if (token) cab.Authorization = 'Bearer ' + token;
      if (NUCLEO.alfa) cab['X-Plataforma'] = 'alfa';   // solo la copia de pruebas la declara (la release no manda nada nuevo)
      const { r, cuerpo } = await RED_TOPE.pideTexto(servidor + ruta, Object.assign({ cache: 'no-store' }, op, { headers: cab }), tope === undefined ? RED_TOPE.MS : tope);   // el tope cubre también leer el cuerpo (sin .estado: fallo de red)
      const datos = cuerpo ? JSON.parse(cuerpo) : null;
      if (!r.ok) { const e = new Error((datos && (datos.msg || datos.message || datos.error_description)) || ('HTTP ' + r.status)); e.estado = r.status; throw e; }
      return datos;
    }
    const deSesion = d => ({ access: d.access_token, refresh: d.refresh_token, caduca: Date.now() + (d.expires_in || 3600) * 1000, usuario: d.user && d.user.id, invitado: !!(d.user && d.user.is_anonymous), email: (d.user && d.user.email) || '', emailPendiente: (d.user && d.user.new_email) || '', proveedores: (d.user && d.user.app_metadata && Array.isArray(d.user.app_metadata.providers) ? d.user.app_metadata.providers : []), foto: (d.user && d.user.app_metadata && (d.user.app_metadata.providers || []).includes('google') && d.user.user_metadata && /^https:\/\//.test(d.user.user_metadata.avatar_url || d.user.user_metadata.picture || '') && (d.user.user_metadata.avatar_url || d.user.user_metadata.picture)) || '' });   // foto: solo la del perfil público de Google, si entraste con Google
    let renovando = null;   // una sola renovación a la vez: con varias llamadas seguidas (PvP) la segunda reusaba el refresh_token ya gastado
    function token() {
      const s0 = leer(sesion, null);
      if (s0 && s0.caduca - Date.now() > 60000) return Promise.resolve(s0.access);
      // entre pestañas y juegos del mismo origen también una sola: con un candado del navegador (renovar() vuelve a leer la sesión al entrar, así que la segunda ya la encuentra renovada)
      if (!renovando) renovando = (navigator.locks && navigator.locks.request ? navigator.locks.request('fansof-cuenta-renovar', renovar) : renovar()).finally(() => { renovando = null; });
      return renovando;
    }
    async function renovar() {
      let s = leer(sesion, null);
      if (s && s.caduca - Date.now() > 60000) return s.access;
      try {
        if (s && s.refresh) s = deSesion(await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', tope: RED_TOPE.MS_LARGO, body: JSON.stringify({ refresh_token: s.refresh }) }));
        else s = deSesion(await pedir('/auth/v1/signup', { method: 'POST', tope: RED_TOPE.MS_LARGO, body: JSON.stringify({ data: {} }) }));
      } catch (e) {
        // otra pestaña pudo renovarla a la vez: se usa la suya si ya está
        const otra = leer(sesion, null); if (otra && otra.caduca - Date.now() > 60000) return otra.access;
        // el servidor rechaza la renovación (token ya usado o borrado): esa sesión no vuelve a servir. Se olvida y se sigue como invitado, en vez de fallar en cada acción;
        // con una cuenta de verdad se avisa de que hay que entrar otra vez (la partida de la nube se recupera al entrar: allí se pregunta con cuál seguir)
        if (s && s.refresh && [400, 401, 403].includes(e.estado)) {
          try { localStorage.removeItem(sesion); } catch (x) { /* sin almacenamiento */ }
          if (s.invitado === false) setTimeout(() => { if (typeof toast === 'function') toast(tr('Tu sesión había caducado. Entra otra vez para recuperar tu cuenta.'), true); }, 1500);
          return renovar();
        }
        throw e;
      }
      escribir(sesion, s); return s.access;
    }
    return Object.freeze({ pedir, token, deSesion });
  }
  return Object.freeze({ crea });
})();

;
// Fans Of · core · CUENTA_ENTRADA (adaptador): las llamadas con las que un invitado guarda su cuenta con email o Google y con las que se entra en
// una cuenta que ya existe desde otro aparato. Sacadas tal cual de cuenta.js (ADR 385), que las expone como siempre (CUENTA.guardarConEmail, …).
//   CUENTA_ENTRADA.crea({ servidor, sesion, pedir, token, volver, paraSiPrueba, leer, escribir })   →   { guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle }
//   servidor: la dirección de Supabase · sesion: la clave de la sesión guardada · pedir y token: los de CUENTA_SESION · volver(): adónde vuelve el enlace
//   paraSiPrueba(): lanza si está puesto el invitado de prueba del panel DEV (ADR 227) · leer y escribir: el almacén de cuenta.js
'use strict';
const CUENTA_ENTRADA = (() => {
  function crea({ servidor: SERVIDOR, sesion: SESION, pedir, token, volver, paraSiPrueba, leer, escribir }) {
    // invitado → cuenta con email: llega un enlace; al abrirlo, esta misma cuenta (con su partida) queda guardada con ese email
    async function guardarConEmail(email) {
      paraSiPrueba();
      const user = await pedir('/auth/v1/user?redirect_to=' + encodeURIComponent(volver()), { method: 'PUT', body: JSON.stringify({ email }) }, await token());
      const s = leer(SESION, null); if (s) { s.emailPendiente = user.new_email || email; escribir(SESION, s); }
    }
    // en otro aparato: entrar en una cuenta que ya existe (no crea ninguna)
    async function entrarConEmail(email) {
      paraSiPrueba();
      await pedir('/auth/v1/otp?redirect_to=' + encodeURIComponent(volver()), { method: 'POST', body: JSON.stringify({ email, create_user: false }) });
    }
    // Google: solo si el servidor lo tiene activado (así el botón no sale hasta que la credencial esté puesta)
    async function googleListo() {
      try { const a = await pedir('/auth/v1/settings'); return !!(a && a.external && a.external.google); } catch (e) { return false; }
    }
    // invitado → cuenta con Google: se enlaza a esta misma cuenta (conserva la partida); hace falta «manual linking» activado en Supabase
    async function guardarConGoogle() {
      paraSiPrueba();
      const r = await pedir('/auth/v1/user/identities/authorize?provider=google&skip_http_redirect=true&redirect_to=' + encodeURIComponent(volver()), {}, await token());
      location.href = r.url;
    }
    // en otro aparato: entrar con la cuenta de Google que ya tienes
    async function entrarConGoogle() { paraSiPrueba(); location.href = SERVIDOR + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(volver()); }
    return Object.freeze({ guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle });
  }
  return Object.freeze({ crea });
})();
