// Fans Of · paquete juegos/paquetes/catalogo-3.js (construir, ADR 276): 19 archivos; la tabla de líneas va en juegos/paquetes/catalogo-3.js.lineas.json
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
// Fans Of · core · RED_TOPE: el tiempo máximo (15 s) de toda llamada al servidor. Sin tope, una petición que se queda sin respuesta (pasar de wifi a
// datos) espera para siempre y deja colgado lo que la espera. ADR 418. Usa AbortController + setTimeout y no el tope nativo de AbortSignal (Pop llega a Chrome 93, ADR 349).
//   RED_TOPE.MS                       el tope por defecto: 15000
//   RED_TOPE.MS_LARGO                 el tope largo: 60000, para lo que no se puede cortar a los 15 s sin perderlo (renovar el token, subir y bajar la partida)
//   RED_TOPE.pide(url, op, ms)        como fetch(url, op): promesa de la Response; el tope cubre hasta tener la cabecera de la respuesta
//     ms = 0 o null: SIN tope (sin temporizador), para lo que no se puede repetir ni cortar (pagos); un ms sin dar sigue siendo 15 s
//   RED_TOPE.pideTexto(url, op, ms)   promesa de { r, cuerpo }: el tope cubre también la lectura del cuerpo (r.text()), que es donde se cuelga pedir()
// Al cumplirse el tope lanza un Error con name 'TimeoutError' y message 'tiempo_agotado', SIN .estado: quien llama lo trata como un fallo de red.
// Con op.keepalive (el guardado al cerrar la página) va sin tope, fetch tal cual. Si el que llama manda op.signal, aborta con él o con el tope, lo que pase antes.
// No reintenta nada: cada juego decide qué se puede repetir.
'use strict';
const RED_TOPE = (() => {
  const MS = 15000, MS_LARGO = 60000;
  const agotado = () => { const e = new Error('tiempo_agotado'); e.name = 'TimeoutError'; return e; };
  // corre fetch(url, op) y luego lee(r), con tope sobre todo ello; limpia el temporizador y el oyente del signal del que llama al acabar
  function conTope(url, op, ms, lee) {
    const ctl = new AbortController(), fuera = op.signal;
    return new Promise((resuelve, rechaza) => {
      const alAbortar = () => ctl.abort();
      const limpia = () => { if (t !== null) clearTimeout(t); if (fuera) fuera.removeEventListener('abort', alAbortar); };
      const t = ms ? setTimeout(() => { limpia(); ctl.abort(); rechaza(agotado()); }, ms) : null;   // ms 0/null: sin tope
      if (fuera) { if (fuera.aborted) ctl.abort(); else fuera.addEventListener('abort', alAbortar, { once: true }); }
      fetch(url, Object.assign({}, op, { signal: ctl.signal })).then(lee).then(v => { limpia(); resuelve(v); }, e => { limpia(); rechaza(e); });
    });
  }
  const pide = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones) : conTope(url, opciones, ms, r => r));
  const textoDe = async r => ({ r, cuerpo: await r.text() });
  const pideTexto = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones).then(textoDe) : conTope(url, opciones, ms, textoDe));
  return Object.freeze({ MS, MS_LARGO, pide, pideTexto });
})();
if (typeof module !== 'undefined') module.exports = RED_TOPE;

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

;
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
// Fans Of · FLAGS: abrir o cerrar cosas de los juegos desde la base de datos (tabla `flags`, servidor/22-flags.sql), sin desplegar.
// Lo nuevo o a medias se esconde tras NUCLEO.desarrollo (sin más) o, si hace falta un flag propio, tras NUCLEO.flag('nombre', 'qué hace', valorEnWeb).
// · En desarrollo vale true salvo que se apague en el panel DEV (así se prueba todo).
// · En la web publicada manda la tabla: se lee al arrancar y cada 5 minutos, y se guarda el último valor por si no hay red. Si una lectura falla, se repite
//   a los 5, 15 y 45 segundos en vez de esperar 5 minutos (ADR 206: sin eso, una portada abierta sin red se quedaba sin lo nuevo hasta recargar). Sin fila ni valor guardado vale
//   `valorEnWeb` (false si no se pone; true para algo ya abierto que se quiere poder cerrar de golpe).
// · Cada fila vale para un juego o para todos ('*') y para una plataforma ('alfa', 'web', 'android') o todas ('*'); manda la más concreta. `porcentaje` abre el flag solo a ese % de jugadores.
// · Se pregunta cada vez que se necesita (no se guarda en una constante) para que un cambio llegue sin recargar; NUCLEO.alCambiarFlags(fn) avisa de los cambios.
// · Dos nombres tienen efecto propio, sin escribir código: 'mantenimiento' (valor true: sale una franja con el mensaje) y 'version-minima' (dato = '0.9.110': a quien tenga una
//   versión anterior le sale un aviso para recargar).
// · Los flags SOLO abren o cierran. Los valores que siempre se aplican (hoy, las monedas) son CONFIG DEL SERVIDOR: tabla `config_servidor` (servidor/70), que se lee aquí con NUCLEO.configRemota(clave).
// · GRIFOS (ADR 359): interruptores PERMANENTES en `config_servidor` (clave 'grifo:<nombre>', valor { abierto, mensaje?, mensaje_en? }), por juego y plataforma. NUCLEO.grifo('nombre', 'qué corta', abiertoSinFila):
//   en desarrollo manda el panel DEV (localStorage 'fansof-grifo-<nombre>'); fuera, la fila y, sin ella, abiertoSinFila (true por defecto: cortar algo que ya funciona). Se pregunta en el momento.
//   'mantenimiento' vale si su grifo está abierto o la fila de flags (transición); 'version-minima' sale de la config ({ version }) o, si no, del dato del flag.
// Cada flag queda registrado en el panel DEV. Al terminar la tarea, el flag se quita del código y su fila de la tabla (ver CLAUDE.md). El cliente solo oculta: lo que protege algo se comprueba también en el servidor.
'use strict';
(() => {
  const GUARDADOS = 'fansof-flags-remotos';
  const juegoActual = (location.pathname.match(/\/games\/([^/]+)/) || [])[1] || '';
  const plataforma = NUCLEO.nativa ? 'android' : NUCLEO.alfa ? 'alfa' : 'web';
  const flagsDev = {};      // nombre → descripción de los flags usados en esta página
  const grifosDev = {};     // nombre → descripción de los grifos usados en esta página
  const oyentes = [];
  let remotos = {}, config = {}, ultimaLectura = 0;   // nombre → { valor, porcentaje, mensaje, dato }
  const REINTENTOS = [5, 15, 45];   // segundos tras cada lectura fallida seguida; agotados, queda la lectura de cada 5 minutos
  let fallos = 0, reintento = null;
  function reintentar() {
    if (reintento || fallos >= REINTENTOS.length) return;
    reintento = setTimeout(() => { reintento = null; leerFlags(); }, REINTENTOS[fallos++] * 1000);
  }
  try { const g = JSON.parse(localStorage.getItem(GUARDADOS) || 'null'); if (g && g.r) remotos = g.r; if (g && g.c) config = g.c; } catch (e) { /* sin guardar */ }
  // el «cubo» de este navegador (0-99): fijo, para que un 10 % sean siempre los mismos jugadores
  const cubo = (() => {
    try { let c = localStorage.getItem('fansof-cubo'); if (c === null) { c = String(Math.floor(Math.random() * 100)); localStorage.setItem('fansof-cubo', c); } return +c; } catch (e) { return Math.floor(Math.random() * 100); }
  })();
  const flag = (nombre, descripcion = '', enProduccion = false) => {
    flagsDev[nombre] = descripcion;
    if (NUCLEO.desarrollo) { try { return localStorage.getItem('fansof-flag-' + nombre) !== '0'; } catch (e) { return true; } }
    const r = remotos[nombre];
    return r ? !!r.valor && cubo < r.porcentaje : enProduccion;
  };
  const flagRemoto = nombre => remotos[nombre];
  const configRemota = clave => config[clave];   // el JSON de esa clave para este juego (o el de todos), o undefined
  const grifoFila = nombre => { const g = config['grifo:' + nombre]; return g && typeof g === 'object' ? g : null; };
  const grifo = (nombre, descripcion = '', abiertoSinFila = true) => {
    grifosDev[nombre] = descripcion;
    if (NUCLEO.desarrollo) { try { return localStorage.getItem('fansof-grifo-' + nombre) !== '0'; } catch (e) { return true; } }
    const g = grifoFila(nombre);
    if (g) return !!g.abierto;
    const f = remotos[nombre];   // TRANSICIÓN (tarea 711): mientras no haya fila del grifo, vale la vieja del flag del mismo nombre; se quita al borrar esas filas
    return f ? !!f.valor : abiertoSinFila;
  };
  const textoMensaje = r => (r ? ((NUCLEO.idioma !== 'es' && r.mensaje_en) || r.mensaje || '') : '');
  const grifoMensaje = nombre => textoMensaje(grifoFila(nombre) || remotos[nombre]);   // transición: sin fila del grifo, el mensaje del flag viejo
  const flagMensaje = nombre => textoMensaje(remotos[nombre]);
  const alCambiarFlags = fn => { oyentes.push(fn); };
  const comparaVersion = (a, b) => { const x = String(a).split('-')[0].split('.').map(Number), y = String(b).split('-')[0].split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };

  // la franja de arriba: mantenimiento o versión vieja
  let franja = null;
  // mantenimiento: la fila del grifo (config) o, mientras dure la transición y no la haya, la de flags
  function mantenimiento() {
    const g = grifoFila('mantenimiento'), m = remotos.mantenimiento;
    if (g) return { abierto: !!g.abierto, mensaje: grifoMensaje('mantenimiento') };   // con fila del grifo, manda el grifo (cerrarlo en Config quita la franja)
    return { abierto: !!(m && m.valor), mensaje: flagMensaje('mantenimiento') };
  }
  function versionMinima() {
    const c = config['version-minima'], v = remotos['version-minima'];
    return (c && c.version) || (v && v.dato) || '';
  }
  function avisos() {
    const man = mantenimiento(), min = versionMinima();
    const t = man.abierto ? (man.mensaje || 'Estamos de mantenimiento: puede que algo no funcione.')
      : min && comparaVersion(NUCLEO.version, min) < 0 ? 'Hay una versión nueva del juego: recarga para seguir.' : '';
    if (!t) { if (franja) { franja.remove(); franja = null; } return; }
    const traduce = typeof tr === 'function' && !(man.abierto && man.mensaje) ? tr : x => x;
    if (!franja) {
      franja = document.createElement('div'); franja.id = 'franja-flags'; franja.setAttribute('role', 'status');
      franja.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99990;background:#ffcb3d;color:#20102c;font:700 14px/1.3 system-ui,sans-serif;padding:8px 12px;text-align:center;border-bottom:3px solid #20102c';
      document.body.append(franja);
    }
    franja.textContent = traduce(t) + ' ';
    if (!man.abierto) {
      const b = document.createElement('button'); b.textContent = typeof tr === 'function' ? tr('RECARGAR') : 'RECARGAR';
      b.style.cssText = 'font:800 13px system-ui,sans-serif;padding:4px 10px;border-radius:8px;border:2px solid #20102c;background:#fff;color:#20102c;cursor:pointer';
      b.onclick = async () => {
        try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* sin sw */ }
        try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* sin caché */ }
        location.reload();
      };
      franja.append(b);
    }
  }

  const URL_REST = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/', CLAVE_REST = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
  // { ok, json() } con el tope de 15 s también sobre el cuerpo (con RED_TOPE.pide el r.json() posterior no lo tendría)
  const pide = async tabla => { const { r, cuerpo } = await RED_TOPE.pideTexto(URL_REST + tabla, { cache: 'no-store', headers: { apikey: CLAVE_REST } }); return { ok: r.ok, json: () => JSON.parse(cuerpo) }; };
  const vale = f => (f.juego === '*' || f.juego === juegoActual) && (f.plataforma === undefined || f.plataforma === '*' || f.plataforma === plataforma);
  const puntosDe = f => (f.juego === '*' ? 0 : 2) + (f.plataforma === undefined || f.plataforma === '*' ? 0 : 1);
  // de las filas que valen aquí, gana la más concreta (juego pesa más que plataforma); fila(f) da el valor a guardar
  function masConcretas(filas, nombreDe, fila) {
    const v = {}, puntos = {};
    for (const f of filas) {
      if (!vale(f)) continue;
      const n = nombreDe(f), p = puntosDe(f);
      if (!(n in puntos) || p > puntos[n]) { puntos[n] = p; v[n] = fila(f); }
    }
    return v;
  }
  async function leerConfig() {   // sin la tabla (o sin red) se queda la última; sin la columna `plataforma` (aún no creada) se pide sin ella
    try {
      let rc = await pide('config_servidor?select=clave,juego,plataforma,valor');
      if (!rc.ok) rc = await pide('config_servidor?select=clave,juego,valor');
      if (rc.ok) return masConcretas(await rc.json(), f => f.clave, f => f.valor);
    } catch (e) { /* sin red */ }
    return config;
  }
  async function leerFlags() {
    // en el ordenador de pruebas no se leen; la app de Android también se llama «localhost» por dentro (Capacitor) y SÍ los lee (ADR 311)
    if (!/^https?:$/.test(location.protocol) || (!NUCLEO.nativa && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname))) return;
    try {
      const r = await pide('flags?select=nombre,juego,plataforma,valor,porcentaje,mensaje,mensaje_en,dato');
      if (!r.ok) { reintentar(); return; }
      const v = masConcretas(await r.json(), f => f.nombre, f => ({ valor: f.valor, porcentaje: f.porcentaje, mensaje: f.mensaje, mensaje_en: f.mensaje_en, dato: f.dato }));
      const c = await leerConfig();
      const cambio = JSON.stringify(v) !== JSON.stringify(remotos) || JSON.stringify(c) !== JSON.stringify(config);
      remotos = v; config = c; ultimaLectura = Date.now(); fallos = 0;
      try { localStorage.setItem(GUARDADOS, JSON.stringify({ r: v, c })); } catch (e) { /* sin guardar */ }
      avisos();
      if (cambio) oyentes.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
    } catch (e) { reintentar(); }   // sin red: se queda el último valor y se vuelve a probar pronto
  }

  Object.assign(NUCLEO, { flag, flagRemoto, configRemota, flagMensaje, grifo, grifoMensaje, grifosDev, alCambiarFlags, flagsDev, leerFlags });
  if (!/[?&]sinflags\b/.test(location.search)) {   // el comparador de partidas lo apaga para no depender de la red
    NUCLEO.alCargar(() => { avisos(); leerFlags(); });   // al acabar de cargar la página y su código (ADR 093)
    setInterval(leerFlags, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ultimaLectura > 5 * 60 * 1000) leerFlags(); });
  }
})();

;
// Fans Of · CORE · LOS JUEGOS DE LA PORTADA Y DEL ANUNCIO · cómo sale cada juego tras aplicar los cambios de /gestion → Juegos (tabla juego_portada) sobre el catálogo del repo (ADR 203). Regla pura: sin pantalla, almacenamiento, reloj, azar ni red.
// Entrada: el catálogo (biblioteca/juegos.json: { id, estado: 'vivo'|'alfa'|'archivo', favorito }), las filas de juego_portada
// ({ juego, plataforma: 'alfa'|'web', seccion, en_portada, en_anuncio }; null = lo del repo) y la plataforma que se pinta ('alfa' o 'web').
//   seccion    → la de la fila o, si no trae, la del repo: 'archivo' si está archivado; si no, 'favoritos' si es favorito; si no, 'prototipos'.
//   enPortada  → la fila (o sí); en la web, un juego solo de alfa nunca sale.
//   enAnuncio  → la fila (o sí), pero solo si puedeAnuncio: el anuncio solo se enciende para un juego que se ve (Arkioner, 22-11-2026).
//   motivo     → por qué no puede anunciarse, el primero que aplique en este orden: 'sin_publicar' (estado alfa, en cualquier plataforma),
//                'fuera_de_portada' y 'archivo' (en el Archivo del panel o archivado en el repo: el anuncio solo elige los vivos del repo). null si puede.
// Una fila con valores que no valen (sección o plataforma desconocida, algo que no es booleano) cuenta como null; la de un juego que no está en el catálogo se ignora.
'use strict';
const JUEGOS_PORTADA = (() => {
  const SECCIONES = ['favoritos', 'prototipos', 'archivo'];
  const PLATAFORMAS = ['alfa', 'web'];
  const CAMPOS = ['seccion', 'en_portada', 'en_anuncio'];
  const VACIA = Object.freeze({ seccion: null, en_portada: null, en_anuncio: null });

  const bool = v => (typeof v === 'boolean' ? v : null);
  // La fila con solo lo que vale; lo demás, null.
  const limpia = fila => Object.freeze({
    seccion: SECCIONES.includes(fila && fila.seccion) ? fila.seccion : null,
    en_portada: bool(fila && fila.en_portada),
    en_anuncio: bool(fila && fila.en_anuncio),
  });
  const conValor = fila => CAMPOS.some(c => fila[c] !== null);

  // { idDelJuego: fila limpia } con las filas de esa plataforma; si un juego repite fila, gana la última.
  const filasDe = (filas, plataforma) => {
    const mapa = new Map();
    for (const f of filas || []) {
      if (f && f.plataforma === plataforma && PLATAFORMAS.includes(plataforma)) mapa.set(f.juego, limpia(f));
    }
    return mapa;
  };

  const seccionDelRepo = juego => {
    if (juego.estado === 'archivo') return 'archivo';
    return juego.favorito ? 'favoritos' : 'prototipos';
  };

  const motivoDe = (juego, seccion, enPortada) => {
    if (juego.estado === 'alfa') return 'sin_publicar';
    if (!enPortada) return 'fuera_de_portada';
    if (seccion === 'archivo' || juego.estado === 'archivo') return 'archivo';   // el anuncio solo elige entre los vivos del repo (promo-juegos.js)
    return null;
  };

  const ajusta = (juego, fila, plataforma) => {
    const seccion = fila.seccion ?? seccionDelRepo(juego);
    const enPortada = (fila.en_portada ?? true) && !(plataforma === 'web' && juego.estado === 'alfa');
    const motivo = motivoDe(juego, seccion, enPortada);
    const puedeAnuncio = motivo === null;
    return Object.freeze({
      id: juego.id, seccion, enPortada,
      enAnuncio: puedeAnuncio && (fila.en_anuncio ?? true),
      puedeAnuncio, motivo, cambiado: conValor(fila),
    });
  };

  // Cómo sale cada juego del catálogo, en su orden. Lista y elementos congelados.
  const aplica = (catalogo, filas, plataforma) => {
    const mapa = filasDe(filas, plataforma);
    return Object.freeze((catalogo || []).map(j => ajusta(j, mapa.get(j.id) || VACIA, plataforma)));
  };

  // Los ids que pueden salir en nuestro anuncio en esa plataforma.
  const anunciables = (catalogo, filas, plataforma) => aplica(catalogo, filas, plataforma).filter(a => a.enAnuncio).map(a => a.id);

  // ¿«Pasar a la web» cambiaría algo? Compara lo que vale de cada fila; sin fila = todo null.
  const difiere = (filaAlfa, filaWeb) => {
    const a = limpia(filaAlfa), w = limpia(filaWeb);
    return CAMPOS.some(c => a[c] !== w[c]);
  };

  return Object.freeze({ aplica, anunciables, difiere });
})();

;
// Fans Of · CORE · LOS CAMBIOS DE /gestion → Juegos (tabla juego_portada, ADR 203): las filas que la portada y nuestro anuncio aplican encima del catálogo del repo.
// Adaptador: la tabla se pide una sola vez al cargar (por REST y sin sesión) y la última respuesta se guarda en el navegador, como los flags (flags.js).
//   filas()       → las filas guardadas, al instante (sin esperar a la red); sin nada guardado, ninguna (= todo como en el repo).
//   plataforma()  → 'alfa' en la copia de pruebas; si no, 'web' (la app de Android cuenta como web).
//   alCambiar(fn) → fn() cuando llegan filas distintas de las guardadas; si no cambian, no avisa.
// Sin red, con un error o con algo que no es la lista de filas se queda con lo guardado. ?sinflags (el comparador de partidas) no pide nada.
// La regla de qué hace cada fila está en juegos-portada.js (JUEGOS_PORTADA).
'use strict';
const JUEGOS_PORTADA_DATOS = (() => {
  const GUARDADO = 'fansof-juego-portada';
  const URL_TABLA = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/juego_portada?select=juego,plataforma,seccion,en_portada,en_anuncio&order=juego,plataforma';   // en orden: el mismo contenido no cuenta como cambio
  const CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
  const oyentes = [];
  // solo filas con juego y plataforma de texto; lo demás de cada fila lo limpia la regla
  const validas = d => (Array.isArray(d) ? d.filter(f => f && typeof f === 'object' && typeof f.juego === 'string' && typeof f.plataforma === 'string') : null);
  const leer = () => {
    try { return validas(JSON.parse(localStorage.getItem(GUARDADO) || 'null')) || []; } catch (e) { return []; /* sin almacenamiento o guardado roto: como el repo */ }
  };
  let filas = Object.freeze(leer());

  const guardar = l => { try { localStorage.setItem(GUARDADO, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const recibe = datos => {
    const nuevas = validas(datos);
    if (!nuevas) return;   // no es la lista de filas: se queda lo guardado
    const cambio = JSON.stringify(nuevas) !== JSON.stringify(filas);
    filas = Object.freeze(nuevas); guardar(nuevas);
    if (cambio) oyentes.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  };
  const pide = () => {
    if (typeof fetch !== 'function' || !/^https?:$/.test(location.protocol) || /[?&]sinflags\b/.test(location.search)) return;
    RED_TOPE.pideTexto(URL_TABLA, { cache: 'no-store', headers: { apikey: CLAVE } })   // el tope cubre también el cuerpo
      .then(({ r, cuerpo }) => { if (!r.ok) throw new Error('juego_portada ' + r.status); return JSON.parse(cuerpo); })
      .then(recibe, () => { /* sin red, 404 o JSON roto: se queda lo guardado */ });
  };
  const plataforma = () => (typeof NUCLEO !== 'undefined' && NUCLEO.alfa ? 'alfa' : 'web');
  pide();
  return Object.freeze({ filas: () => filas, plataforma, alCambiar: fn => { oyentes.push(fn); } });
})();
