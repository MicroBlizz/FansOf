// Fans Of · paquete paquetes/portada-5.js (construir, ADR 276): 28 archivos; la tabla de líneas va en paquetes/portada-5.js.lineas.json
// Fans Of · LA WEB · la ruta de un archivo de la web desde cualquier página (tarea 925): la portada está en la raíz y /juegos/ y /archivo/, una carpeta más adentro.
// Cada página lo dice en su <html data-raiz="../">; sin nada, está en la raíz. RUTA_WEB('games/pop/') → 'games/pop/' en la portada y '../games/pop/' en /juegos/.
'use strict';
const RUTA_WEB = ruta => (document.documentElement.dataset.raiz || '') + ruta;

;
// Fans Of · LA WEB · los dos ayudantes de texto de las páginas con núcleo: t(frase, datos) traduce y esc(x) deja un texto listo para meterlo en HTML.
// tr() llega con el idioma, que se carga aparte: hasta entonces el texto va tal cual (y la página lo traduce sola al pintarlo).
'use strict';
const t = (s, datos) => (typeof tr === 'function' ? tr(s, datos) : s);
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

;
// Fans Of · LA WEB · lo público del servidor (votos, guardados y puntos), sin sesión: así quien solo mira no crea una cuenta de invitado.
// SERVIDOR_PUBLICO.pide(función, alLlegar, alRendirse): si no contesta, se vuelve a pedir a los 5, 15 y 45 s; agotados, alRendirse(error). Lo usan votos.js, pagina-juegos.js y portada.js.
'use strict';
const SERVIDOR_PUBLICO = (() => {
  const URL_BASE = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // públicos: las reglas las pone la base de datos
  const REINTENTOS = [5, 15, 45];
  const avisa = e => console.warn('servidor: no ha contestado', e);
  function pide(rpc, alLlegar, alRendirse = avisa, intento = 0) {
    const fallo = e => { if (intento < REINTENTOS.length) setTimeout(() => pide(rpc, alLlegar, alRendirse, intento + 1), REINTENTOS[intento] * 1000); else alRendirse(e); };
    fetch(URL_BASE + '/rest/v1/rpc/' + rpc, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(rpc + ': ' + r.status))))
      .then(alLlegar, fallo);   // un fallo dentro de alLlegar no se reintenta: es de programación y sale en la consola
  }
  return Object.freeze({ pide });
})();

;
// Fans Of · LA PORTADA · qué marcas lleva cada tarjeta tras los cambios de /gestion → Juegos (ADR 203). Regla pura: sin pantalla, almacenamiento ni red.
// La usa biblioteca/portada-juegos.js. Cada tarjeta se describe con lo que dice el repo en su <section> de index.html:
//   { id, tipo: 'Prototipo'|'Archivo', favorito, archivo: texto de data-archivo, alfa: lleva data-alfa }.
// De ahí sale el catálogo que pide JUEGOS_PORTADA (core/js/sistema/juegos-portada.js), con el mismo estado que herramientas/juegos_catalogo.py,
// y, con las filas y la plataforma, las marcas que hacen que grupos.js, agrupar.js y tienda.js la pinten en su sitio:
//   archivo    → data-tipo «Archivo», sin data-favorito (un favorito archivado deja de serlo) y data-archivo con su motivo (el del repo o, si no tenía, el de siempre).
//   favoritos  → data-tipo «Prototipo», con data-favorito y sin data-archivo.
//   prototipos → data-tipo «Prototipo», sin data-favorito ni data-archivo.
//   oculta     → fuera de la portada (hidden).
'use strict';
const PORTADA_JUEGOS_REGLA = (() => {
  const TEXTO_ARCHIVO = 'Archivado: ya no lo mantenemos. Se juega tal cual está, sin arreglos. Si quieres que vuelva, vótalo.';   // su inglés, en biblioteca/en.js

  const estadoDe = r => {
    if (r.tipo === 'Archivo') return 'archivo';
    return r.alfa ? 'alfa' : 'vivo';
  };
  const catalogoDe = repos => repos.map(r => ({ id: r.id, estado: estadoDe(r), favorito: !!r.favorito }));

  const marcasDe = (repo, seccion) => {
    if (seccion === 'archivo') return { tipo: 'Archivo', favorito: false, archivo: repo.archivo || TEXTO_ARCHIVO };
    return { tipo: 'Prototipo', favorito: seccion === 'favoritos', archivo: '' };
  };

  // Una entrada congelada por tarjeta, en su orden: { id, seccion, tipo, favorito, archivo, oculta }. Sin filas, las marcas son las del repo.
  const plan = (repos, filas, plataforma) => JUEGOS_PORTADA.aplica(catalogoDe(repos), filas, plataforma).map((a, i) => Object.freeze({
    id: a.id, seccion: a.seccion, ...marcasDe(repos[i], a.seccion), oculta: !a.enPortada,
  }));

  // ¿Cambia algo de lo que se ve entre dos planes? (para recolocar solo si hace falta)
  const difieren = (a, b) => JSON.stringify(a) !== JSON.stringify(b);

  return Object.freeze({ catalogoDe, plan, difieren, TEXTO_ARCHIVO });
})();

;
// Fans Of · LA WEB · los juegos como datos (tarea 925): del catálogo (biblioteca/juegos.json) y los cambios de /gestion → Juegos (ADR 203) a lo que pintan la portada, el Archivo
// y Mi cuenta. Regla pura: sin pantalla, red ni almacenamiento. Usa PORTADA_JUEGOS_REGLA (portada-juegos-regla.js); la ruta de cada archivo se la dan (ruta-web.js).
'use strict';
const JUEGOS_DATOS_REGLA = (() => {
  const repoDe = j => ({ id: j.id, tipo: j.estado === 'archivo' ? 'Archivo' : 'Prototipo', favorito: j.favorito, archivo: j.archivo || '', alfa: j.estado === 'alfa' });
  // un juego listo para pintar: seccion es 'favoritos', 'prototipos' o 'archivo'; cartel, su dibujo o su primera captura
  function juegoDe(j, p, ruta) {
    const captura = ruta('biblioteca/capturas/' + j.capturas[0]);
    return Object.freeze({ id: j.id, tarjeta: 'g-' + j.id, nombre: j.nombre, color: j.color, etiqueta: j.etiqueta, seccion: p.seccion, archivo: p.archivo,
      jugar: ruta(`games/${j.id}/`), ficha: ruta('juegos/#juego-' + j.id), captura, cartel: j.cartel ? ruta(`biblioteca/anuncios/${j.id}.jpg`) : captura });
  }
  // los que se ven, en el orden del catálogo: fuera los que /gestion quita y, en la web pública, los que solo existen en la alfa
  function visibles(catalogo, filas, plataforma, ruta) {
    const juegos = catalogo.juegos.filter(j => j.estado !== 'alfa' || plataforma === 'alfa');
    const plan = PORTADA_JUEGOS_REGLA.plan(juegos.map(repoDe), filas, plataforma);
    return juegos.map((j, i) => (plan[i].oculta ? null : juegoDe(j, plan[i], ruta))).filter(Boolean);
  }
  return Object.freeze({ visibles });
})();

;
// Fans Of · LA WEB · baja el catálogo de juegos (biblioteca/juegos.json) una vez y lo da listo para pintar (tarea 925). JUEGOS_DATOS.lista() es una promesa con los juegos que se
// ven, con los cambios de /gestion que haya guardados en este navegador. Si no llega, la promesa falla y quien la pide decide qué enseñar; la siguiente vez se vuelve a pedir.
'use strict';
const JUEGOS_DATOS = (() => {
  let bajada = null;
  const baja = () => fetch(RUTA_WEB('biblioteca/juegos.json'), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('juegos.json: ' + r.status); return r.json(); });
  function lista() {
    if (!bajada) { bajada = baja(); bajada.catch(() => { bajada = null; }); }   // el fallo lo recibe quien llama: aquí solo se olvida para poder reintentar
    return bajada.then(c => JUEGOS_DATOS_REGLA.visibles(c, JUEGOS_PORTADA_DATOS.filas(), JUEGOS_PORTADA_DATOS.plataforma(), RUTA_WEB));
  }
  return Object.freeze({ lista });
})();

;
// Fans Of · TRANSICION_PESTANAS (tarea 517, paso 3): al cambiar de pestaña en Mi cuenta (MIS JUEGOS, AJUSTES) el contenido se desliza desde el lado
// al que se va: hacia la derecha entra por la derecha, hacia la izquierda por la izquierda. El movimiento lo hace
// biblioteca/transicion-pestanas.css con la clase del panel. Lo llama pintarPestana() de biblioteca/cuenta-web.js; devuelve true si animó.
'use strict';
const TRANSICION_PESTANAS = (() => {
  const activa = () => !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // entra(panel, orden, desde, hasta): `orden` es la lista de pestañas de izquierda a derecha; `desde` y `hasta` son dos de ellas.
  function entra(panel, orden, desde, hasta) {
    const a = orden.indexOf(desde), b = orden.indexOf(hasta);
    if (a < 0 || b < 0 || a === b || !activa()) return false;
    panel.classList.remove('tp-der', 'tp-izq');
    void panel.offsetWidth;   // sin esto, volver a poner la misma clase no repite la animación
    panel.classList.add(b > a ? 'tp-der' : 'tp-izq');
    return true;
  }
  return { entra };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_PESTANAS;

;
// Fans Of · TRANSICION_CABECERA (tarea 517, paso 5): la cabecera de la web (el menú de arriba con su logo) se encoge al bajar y vuelve a su tamaño arriba del todo.
// Pone la clase `menu-chico` en <html> pasados LIMITE píxeles de scroll (el tamaño lo cambia biblioteca/transicion-cabecera.css)
// y mantiene --pn-menu-alto (lo que baja la barra del buscador pegada debajo) al día mientras el menú cambia de alto.
'use strict';
const TRANSICION_CABECERA = (() => {
  const LIMITE = 40, CLASE = 'menu-chico';
  let mira = null;
  const raiz = () => document.documentElement;
  const alScroll = () => raiz().classList.toggle(CLASE, scrollY > LIMITE);
  const alto = menu => raiz().style.setProperty('--pn-menu-alto', menu.offsetHeight + 'px');
  function encender() {
    addEventListener('scroll', alScroll, { passive: true }); alScroll();
    const menu = document.querySelector('nav.menu');
    if (menu && typeof ResizeObserver === 'function') { mira = new ResizeObserver(() => alto(menu)); mira.observe(menu); }
  }
  encender();
  return { CLASE, LIMITE };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_CABECERA;

;
// Fans Of · LA WEB · MIS_VOTOS: tus juegos guardados y lo que has votado hoy, recordados en este navegador (tarea 925). Los usan los botones de /juegos/ (votos.js) y
// Mi cuenta → MIS JUEGOS (cuenta-pestanas.js), que también sale en la portada. Los ids son de tarjeta: 'g-pop'.
'use strict';
const MIS_VOTOS = (() => {
  const GUARDADO = 'fansof-favoritos', CACHE = 'fansof-votos-hoy';
  const lee = clave => { try { return localStorage.getItem(clave); } catch (e) { return null; /* sin almacenamiento */ } };
  const escribe = (clave, v) => { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const desJson = texto => { try { return JSON.parse(texto); } catch (e) { return null; /* guardado roto: como si no hubiera nada */ } };

  // ---------- guardados ----------
  function guardados() { const l = desJson(lee(GUARDADO)); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; }
  const guarda = l => escribe(GUARDADO, l);
  // los de la cuenta y los de este navegador se juntan, y los que solo estaban aquí suben. rpc: la llamada al servidor con la sesión; vale: ¿sigue siendo un juego de la web?
  async function sincroniza(rpc, vale) {
    const nube = ((await rpc('mis_favoritos', {})) || []).map(n => 'g-' + n).filter(vale), aqui = guardados();
    for (const id of aqui.filter(x => !nube.includes(x) && vale(x))) {
      rpc('poner_favorito', { p_juego: id.slice(2), p_si: true }).catch(e => console.warn('guardados: no ha subido ' + id, e));
    }
    const juntos = [...new Set([...aqui, ...nube])];
    guarda(juntos);
    return juntos;
  }

  // ---------- lo votado hoy ----------
  // Se apunta aquí para marcar el botón; el servidor es quien manda (si ya habías votado, contesta ya_votado).
  // El formateador se crea una vez: crearlo cuesta (en un móvil, varios ms) y se pregunta por cada tarjeta al pintar (tarea 510 del tablero)
  const FECHA_MADRID = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' });
  // Lo leído se recuerda mientras el texto guardado y el día no cambien: el catálogo pregunta por cada tarjeta a cada aviso. Nadie lo modifica (apunta() hace uno nuevo).
  let leido = { texto: null, hoy: '', c: null };
  function deHoy() {
    const hoy = FECHA_MADRID.format(new Date()), texto = lee(CACHE);
    if (leido.c && leido.texto === texto && leido.hoy === hoy) return leido.c;
    const c = desJson(texto);
    leido = { texto, hoy, c: c && c.dia === hoy ? c : { dia: hoy, v: {} } };
    return leido.c;
  }
  const voto = (id, ver) => deHoy().v[id + '|' + ver] || 0;
  function apunta(id, ver, v) { const c = deHoy(); escribe(CACHE, { ...c, v: { ...c.v, [id + '|' + ver]: v } }); }
  // [{ tarjeta, voto }], uno por juego aunque se haya votado en varias versiones
  function votosDeHoy() {
    const v = new Map(Object.entries(deHoy().v).map(([k, x]) => [k.split('|')[0], x]));
    return [...v].map(([tarjeta, x]) => ({ tarjeta, voto: x }));
  }
  return Object.freeze({ guardados, guarda, sincroniza, voto, apunta, votosDeHoy });
})();

;
// Fans Of · las caras de cuenta: las caras que se pueden elegir para la cuenta en la web (menú y Mi cuenta), agrupadas por juego.
// Solo datos y funciones puras: los grupos con sus ids y la ruta de cada imagen (biblioteca/caras/<grupo>/<personaje>.png, pintadas por
// herramientas/caras/pintar-caras.js con el marco de avatar de core). La web usa esas imágenes y NO carga los dibujos de los personajes.
// Las 24 de la serie llevan la id sin prefijo ('bunny'); las de un juego, 'juego:personaje' ('pop:lola'): es el formato que valida el servidor.
'use strict';
const CARAS_CUENTA = (() => {
  const GRUPOS = [
    { grupo: 'serie', nombre: 'Fans Of', ids: ['bunny', 'fox', 'squirrel', 'huron', 'necrolord', 'ghostmage', 'banshee', 'twitchking', 'hater', 'epicchampion', 'thundergod', 'medusa',
      'cybermarine', 'hackerkid', 'memelord', 'synthcat', 'progamer', 'vikingo', 'heroe', 'detective', 'ceo', 'becario', 'soportebot', 'plusbot', 'beaver', 'meercat', 'junkcoon', 'mechavaca'] },
    { grupo: 'pop', nombre: 'Fans of Pop', ids: ['pop:lola', 'pop:bunny', 'pop:becario', 'pop:cofre', 'pop:ceo', 'pop:copito', 'pop:medusa', 'pop:algodon',
      'pop:nubecita', 'pop:hada', 'pop:sirena', 'pop:maneki', 'pop:astro'] },
    { grupo: 'rouflage', nombre: 'Fans of Rouflage', ids: ['rouflage:colado'] },
  ];
  const grupos = Object.freeze(GRUPOS.map(g => Object.freeze({ ...g, ids: Object.freeze([...g.ids]) })));
  const ids = Object.freeze(grupos.flatMap(g => g.ids));
  const dentro = new Set(ids);
  // el grupo de una id y su personaje: 'pop:lola' es del grupo pop y personaje lola; sin prefijo, de la serie
  const partes = id => { const i = id.indexOf(':'); return i < 0 ? ['serie', id] : [id.slice(0, i), id.slice(i + 1)]; };
  // la imagen de una cara; raiz es lo que lleva delante la página para llegar a la raíz de la web ('' o '../'); null si la id no está en la lista
  const ruta = (id, raiz = '') => {
    if (typeof id !== 'string' || !dentro.has(id)) return null;
    const [grupo, personaje] = partes(id);
    return raiz + 'biblioteca/caras/' + grupo + '/' + personaje + '.png';
  };
  const vale = id => typeof id === 'string' && dentro.has(id);
  const caras = Object.freeze({ grupos, ids, ruta, vale, partes });
  if (typeof module !== 'undefined') module.exports = caras;
  return caras;
})();

;
// Fans Of · MI CUENTA de la web · las reglas (dominio, tarea #299): qué cara se enseña, limpiar el nombre y el email, los juegos de la
// biblioteca, tus guardados y tus votos, el nombre del archivo de DESCARGAR MIS DATOS, la palabra de BORRAR MI CUENTA y el aviso de cada motivo.
// Puro: sin pantalla, red, reloj ni almacenamiento. Lo usan biblioteca/cuenta-casos.js (los casos de uso) y la pantalla (cuenta-web.js y sus pestañas).
// Las caras son las de biblioteca/caras-cuenta.js (CARAS_CUENTA), que se le pasan: así se prueba con node:test sin navegador.
'use strict';
const CUENTA_PERFIL = (() => {
  const CARA_POR_DEFECTO = 'bunny';
  const PALABRA_BORRAR = 'BORRAR';
  const texto = v => (typeof v === 'string' ? v : '');

  // el perfil que da el servidor (perfil_leer: {nombre, cara, …} o null), siempre con nombre y cara y congelado
  const perfil = datos => {
    const d = datos && typeof datos === 'object' ? datos : {};
    return Object.freeze({ nombre: texto(d.nombre), cara: texto(d.cara) });
  };
  const VACIO = perfil(null);
  const conCambio = (p, cambio) => perfil({ ...p, ...cambio });

  // qué cara se enseña: la elegida si tiene imagen; si no, la foto de Google (solo https); si no, la de por defecto. raiz: '' en la portada, '../' en las demás
  function caraVisible({ cara, foto } = {}, caras, raiz = '') {
    if (caras.vale(cara)) return Object.freeze({ tipo: 'cara', id: cara, src: caras.ruta(cara, raiz) });
    if (/^https:\/\//.test(texto(foto))) return Object.freeze({ tipo: 'foto', id: '', src: foto });
    return Object.freeze({ tipo: 'defecto', id: '', src: caras.ruta(CARA_POR_DEFECTO, raiz) });
  }
  // el nombre del personaje para el aria-label: 'pop:lola' → 'Lola'
  const nombrePersonaje = (id, caras) => { const p = caras.partes(texto(id))[1] || ''; return p.charAt(0).toUpperCase() + p.slice(1); };

  // el nombre y lo que contesta el servidor al cambiarlo: las reglas de core (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE; en node se piden)
  const NOMBRE = typeof CUENTA_NOMBRE !== 'undefined' ? CUENTA_NOMBRE : require('../core/js/cuenta/dominio/nombre.js');
  const limpiarNombre = v => NOMBRE.limpiar(v);
  const motivoDelNombre = mensaje => NOMBRE.motivo(mensaje).motivo;
  const esperaDelNombre = mensaje => NOMBRE.motivo(mensaje).desde;   // con 'nombre_espera', desde cuándo se puede (texto ISO); si no, ''
  function limpiarEmail(v, actual = '') {
    const e = texto(v).trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { ok: false, motivo: 'email_mal' };
    if (e.toLowerCase() === texto(actual).toLowerCase()) return { ok: false, motivo: 'email_igual' };
    return { ok: true, valor: e };
  }
  // ¿se enseña TU EMAIL? No si se entra solo con Google (lista no vacía sin 'email'); si no se sabe (sesión antigua, lista vacía), sí
  const emailSeCambia = proveedores => !(Array.isArray(proveedores) && proveedores.length > 0 && !proveedores.includes('email'));
  const confirmaBorrar = (escrito, palabra = PALABRA_BORRAR) => texto(escrito).trim().toUpperCase() === texto(palabra).toUpperCase() && !!palabra;

  // DESCARGAR MIS DATOS: «fansof-mis-datos-AAAA-MM-DD.json» con la fecha que da quien llama ({ año, mes, dia })
  const dos = n => String(n).padStart(2, '0');
  const archivoDatos = ({ año, mes, dia }) => `fansof-mis-datos-${año}-${dos(mes)}-${dos(dia)}.json`;

  // MIS JUEGOS: tus guardados (ids de tarjeta 'g-pop') y tus votos ([{ tarjeta, voto }]) como juegos de la biblioteca; lo que ya no está, fuera
  function misJuegos({ guardados = [], votos = [] } = {}, juegos = []) {
    const deTarjeta = id => juegos.find(j => j.tarjeta === id);
    return Object.freeze({
      guardados: guardados.map(deTarjeta).filter(Boolean),
      votos: votos.map(v => { const j = deTarjeta(v.tarjeta); return j && Object.freeze({ ...j, voto: v.voto > 0 ? 1 : -1 }); }).filter(Boolean),
    });
  }

  // SEGUIR JUGANDO: tus partidas en la nube ([{ juego, cambiado }]) como juegos de la biblioteca, la última primero. La copia de pruebas guarda aparte algunos
  // juegos ('nova-alfa'): cuentan como el mismo, con la fecha más nueva. Lo que no está en la biblioteca, fuera. cuando: { clave: 'hoy'|'ayer'|'dias', n }
  const medianoche = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  function cuandoFue(fecha, ahora) {
    const n = Math.max(0, Math.round((medianoche(ahora) - medianoche(fecha)) / 86400000));
    return Object.freeze({ clave: n === 0 ? 'hoy' : n === 1 ? 'ayer' : 'dias', n });
  }
  const MAXIMO_SEGUIR = 5;   // uno a lo grande y cuatro debajo: con más, los guardados y los votos quedarían enterrados
  function seguirJugando(partidas, juegos, ahora) {
    const ultima = new Map();
    for (const p of Array.isArray(partidas) ? partidas : []) {
      const id = texto(p && p.juego).replace(/-alfa$/, ''), ms = Date.parse(texto(p && p.cambiado));
      if (Number.isFinite(ms) && ms > (ultima.get(id) || 0)) ultima.set(id, ms);
    }
    return Object.freeze([...ultima].sort((a, b) => b[1] - a[1]).map(([id, ms]) => {
      const j = (juegos || []).find(x => x.id === id);
      return j && Object.freeze({ ...j, cuando: cuandoFue(new Date(ms), ahora) });
    }).filter(Boolean).slice(0, MAXIMO_SEGUIR));
  }
  // las primeras caras que se ofrecen: n repartidas entre los dos primeros grupos, y siempre la elegida (delante si no estaba)
  function carasDeEntrada(caras, elegida, n) {
    const [a, b] = caras.grupos, ids = [...a.ids.slice(0, Math.ceil(n / 2)), ...b.ids.slice(0, Math.floor(n / 2))];
    return Object.freeze(!caras.vale(elegida) || ids.includes(elegida) ? ids : [elegida, ...ids.slice(0, n - 1)]);
  }

  // el aviso de cada motivo (la pantalla lo traduce con t()); 'red' lleva {m} con el mensaje
  const AVISOS = Object.freeze({
    sin_perfil: 'Antes pon tu nombre en TU NOMBRE: luego ya puedes elegir esto.',
    sin_cuenta: 'Entra con tu cuenta para guardarlo.',
    sin_sesion: 'Entra con tu cuenta para guardarlo.',
    cara_no_vale: 'Esa cara no vale. Elige otra.',
    nombre_corto: NOMBRE.AVISOS.nombre_corto, nombre_no_vale: NOMBRE.AVISOS.nombre_no_vale,   // los del nombre, de core (tarea 787)
    nombre_espera: NOMBRE.AVISOS.nombre_espera, no_disponible: NOMBRE.AVISOS.no_disponible,   // {f}: el día (lo pone la pantalla)
    email_mal: 'Ese email no parece bien escrito',
    email_igual: 'Ese ya es tu email.',
    email_espera: 'Podrás cambiar el email desde {f}.',   // {f}: el día (lo pone la pantalla)
    sin_confirmar: 'Escribe {p} para confirmar.',   // {p}: la palabra, ya traducida (la pone la pantalla)
    red: 'No ha salido bien: {m}',
  });
  const aviso = motivo => AVISOS[motivo] || AVISOS.red;

  const reglas = Object.freeze({ CARA_POR_DEFECTO, PALABRA_BORRAR, AVISOS, VACIO, perfil, conCambio, caraVisible, nombrePersonaje,
    limpiarNombre, motivoDelNombre, esperaDelNombre, limpiarEmail, emailSeCambia, confirmaBorrar, archivoDatos, misJuegos, seguirJugando, carasDeEntrada, aviso });
  if (typeof module !== 'undefined') module.exports = reglas;
  return reglas;
})();

;
// Fans Of · MI CUENTA de la web · los casos de uso (aplicación, tarea #299): leer el perfil, elegir cara, cambiar el nombre y el email,
// descargar mis datos, cerrar sesión (aquí o en todos los aparatos) y borrar la cuenta. Cada uno devuelve un resultado con nombre:
// { ok: true, … } o { ok: false, motivo } (los motivos y sus avisos, en CUENTA_PERFIL). Sin pantalla: lo de fuera llega por puertos.
// Guarda el último perfil en memoria y lo cambia al momento cuando el servidor dice que sí, así la cara nueva se ve sin volver a pedirlo.
// Puertos (los pone cuenta-web.js con CUENTA de core; los tests, de mentira):
//   servidor: { leer(), ponerCara(id), ponerNombre(nombre), misDatos(), cambiarEmail(email), emailPuede(), cerrar(alcance 'local'|'global'), borrar(), partidas() }
//   caras: CARAS_CUENTA · reglas: CUENTA_PERFIL
'use strict';
const CUENTA_WEB_CASOS = (() => {
  function crear({ servidor, caras, reglas }) {
    let actual = reglas.VACIO;
    const mensaje = e => String((e && e.message) || '?');
    const red = e => ({ ok: false, motivo: 'red', mensaje: mensaje(e) });
    // lo que contesta perfil_poner_cara: {ok:true,…} o {ok:false, motivo}; otra cosa es un fallo
    const respuesta = r => (r && r.ok === true ? null : { ok: false, motivo: (r && r.motivo) || 'red', mensaje: '' });

    async function cargar() {
      try { actual = reglas.perfil(await servidor.leer()); return { ok: true, perfil: actual }; } catch (e) { return red(e); }
    }
    async function elegirCara(id) {
      if (!caras.vale(id)) return { ok: false, motivo: 'cara_no_vale' };
      let r; try { r = await servidor.ponerCara(id); } catch (e) { return red(e); }
      const mal = respuesta(r); if (mal) return mal;
      actual = reglas.conCambio(actual, { cara: id }); return { ok: true, perfil: actual };
    }
    async function cambiarNombre(escrito) {
      const n = reglas.limpiarNombre(escrito); if (!n.ok) return n;
      try {
        const r = await servidor.ponerNombre(n.valor);
        actual = reglas.conCambio(actual, { nombre: (r && r.nombre) || n.valor }); return { ok: true, perfil: actual };
      } catch (e) { const motivo = reglas.motivoDelNombre(mensaje(e)); return { ok: false, motivo, mensaje: mensaje(e), desde: reglas.esperaDelNombre(mensaje(e)) }; }
    }
    // la ficha (nombre y cara a la vez): solo manda lo que cambia, porque cambiar el nombre tiene espera. El nombre va antes: sin él no hay perfil donde
    // guardar la cara. cambiado: si algo ha llegado a guardarse, aunque lo otro falle
    async function guardarPerfil({ nombre, cara }) {
      const antes = actual, n = reglas.limpiarNombre(nombre);
      if (!n.ok) return { ...n, cambiado: false };
      let r = { ok: true, perfil: actual };
      if (n.valor !== actual.nombre) r = await cambiarNombre(nombre);
      if (r.ok && cara && cara !== actual.cara) r = await elegirCara(cara);
      return { ...r, cambiado: actual !== antes };
    }
    // tus partidas en la nube como juegos, la última primero
    async function seguirJugando(juegos, ahora) {
      try { return { ok: true, juegos: reglas.seguirJugando(await servidor.partidas(), juegos, ahora) }; } catch (e) { return red(e); }
    }
    // el email nuevo no cambia hasta que se abre el enlace que llega a ese correo. Antes se pregunta al servidor si puede (solo para dar un buen aviso: él manda)
    async function cambiarEmail(escrito, emailActual) {
      const e = reglas.limpiarEmail(escrito, emailActual); if (!e.ok) return e;
      let p = null;
      try { p = await servidor.emailPuede(); } catch (x) { p = null; /* sin red o sin la función en el servidor: se pide igual y el servidor decide */ }
      if (p && p.ok === true && p.puede === false) return { ok: false, motivo: 'email_espera', desde: p.desde || '' };
      try { await servidor.cambiarEmail(e.valor); return { ok: true, email: e.valor }; } catch (err) { return red(err); }
    }
    async function descargarDatos(fecha) {
      let r; try { r = await servidor.misDatos(); } catch (e) { return red(e); }
      if (!r || r.ok === false) return { ok: false, motivo: (r && r.motivo) || 'red', mensaje: '' };
      return { ok: true, archivo: reglas.archivoDatos(fecha), texto: JSON.stringify(r, null, 2) };
    }
    async function cerrarSesion(enTodos) {
      try { await servidor.cerrar(enTodos ? 'global' : 'local'); } catch (e) { return red(e); }
      actual = reglas.VACIO; return { ok: true };
    }
    async function borrarCuenta(escrito, palabra) {
      if (!reglas.confirmaBorrar(escrito, palabra)) return { ok: false, motivo: 'sin_confirmar' };
      try { await servidor.borrar(); } catch (e) { return red(e); }
      actual = reglas.VACIO; return { ok: true };
    }
    const olvidar = () => { actual = reglas.VACIO; };
    return Object.freeze({ perfil: () => actual, cargar, elegirCara, cambiarNombre, guardarPerfil, seguirJugando, cambiarEmail, descargarDatos, cerrarSesion, borrarCuenta, olvidar });
  }
  const casos = Object.freeze({ crear });
  if (typeof module !== 'undefined') module.exports = casos;
  return casos;
})();

;
// Fans Of · MI CUENTA de la web · lo de MIS JUEGOS que no es SEGUIR JUGANDO (pantalla, tarea #299): tus guardados y tus votos de hoy como enlaces
// (los da biblioteca/votos.js, VOTOS_WEB) y el caos primordial ilimitado. Lo pinta biblioteca/cuenta-nueva.js con el ctx de cuenta-web.js.
// Usa t(), esc(), CUENTA y CUENTA_PERFIL.
'use strict';
const CUENTA_PESTANAS = (() => {
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const enlace = (j, extra = '') => `<li><a href="${esc(j.jugar)}">${esc(j.nombre)}</a>${extra}</li>`;
  function lista(guardados, votos) {
    const voto = v => `<span class="cu-voto${v.voto > 0 ? ' si' : ''}">${esc(t(v.voto > 0 ? 'Lo recomiendas' : 'No lo recomiendas'))}</span>`;
    return sub('GUARDADOS') + (guardados.length ? `<ul class="cu-lista">${guardados.map(j => enlace(j)).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Aún no has guardado ningún juego: toca el marcapáginas de su tarjeta.'))}</p>`)
      + sub('TUS VOTOS DE HOY') + (votos.length ? `<ul class="cu-lista">${votos.map(v => enlace(v, voto(v))).join('')}</ul>`
      : `<p class="cu-vacio">${esc(t('Hoy aún no has votado. Vota en la ficha de cada juego: un voto al día.'))}</p>`);
  }
  // el caos primordial ilimitado: es de la cuenta y vale en todos los juegos (la función pide un juego, pero el pase no depende de él)
  function pase(caja) {
    const p = document.createElement('p'); p.className = 'cuenta-pase'; caja.append(p);
    CUENTA.rpc('pvp_energia', { p_juego: 'rumble' }).then(e => {
      if (!e || !p.isConnected) return;
      const vivo = e.pase_hasta && new Date(e.pase_hasta) > new Date();
      if (!vivo && !e.activa) return;
      const f = vivo ? new Date(e.pase_hasta).toLocaleDateString(IDIOMA.actual === 'en' ? 'en-GB' : 'es-ES') : '';
      p.innerHTML = '<b>' + esc(t('CAOS PRIMORDIAL ILIMITADO')) + '</b>: ' + esc(vivo ? t('activo hasta el {f}. Vale en todos los juegos.', { f }) : t('sin activar. Se usa la energía de cada juego.'));
    }).catch(() => { /* sin red o sin la función: no se enseña nada */ });
  }
  async function marcados(caja, ctx) {
    const mios = CUENTA_PERFIL.misJuegos({ guardados: MIS_VOTOS.guardados(), votos: MIS_VOTOS.votosDeHoy() }, await ctx.juegos());
    caja.innerHTML = '';   // si se ha pedido dos veces seguidas, vale la última
    caja.insertAdjacentHTML('beforeend', lista(mios.guardados, mios.votos));
  }
  return Object.freeze({ marcados, pase });
})();

;
// Fans Of · MI CUENTA de la web · la pestaña AJUSTES (pantalla, tarea #299). La abre biblioteca/cuenta-web.js con su ctx.
//   · TU EMAIL: cambiarlo (llega un enlace al nuevo; hasta abrirlo sigue el de antes). No sale si se entra solo con Google (CUENTA.proveedores).
//   · TUS DATOS: DESCARGAR MIS DATOS, todo lo que la base guarda de tu cuenta (mis_datos(), servidor/182) en «fansof-mis-datos-AAAA-MM-DD.json».
//   · SESIÓN: CERRAR SESIÓN (este navegador) y CERRAR SESIÓN EN TODOS LOS APARATOS.
//   · los enlaces por rol (alfa, gestión, beta en Android), BORRAR MI CUENTA en rojo (hay que escribir BORRAR) y Privacidad · Condiciones.
// Usa t(), esc(), CUENTA, NUCLEO, CUENTA_PERFIL y avisar().
'use strict';
const CUENTA_AJUSTES = (() => {
  const sub = (texto, clase = '') => `<h4 class="cuenta-sub ol${clase}">${esc(t(texto))}</h4>`;
  const fila = (...botones) => { const f = document.createElement('div'); f.className = 'cuenta-botones'; f.append(...botones); return f; };

  function seccionEmail(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('TU EMAIL') + `<p>${t('Ahora entras con {e}.', { e: '<b>' + esc(CUENTA.email) + '</b>' })}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo para terminar el cambio.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '')
      + `<input id="cu-email-nuevo" type="email" autocomplete="email" inputmode="email" placeholder="${esc(t('Tu email nuevo'))}" aria-label="${esc(t('Tu email nuevo'))}">`);
    caja.append(fila(ctx.boton(t('CAMBIAR EMAIL'), 'boton sec', async () => {
      const r = await ctx.casos.cambiarEmail(caja.querySelector('#cu-email-nuevo').value, CUENTA.email);
      if (!r.ok) { window.avisar(ctx.aviso(r)); return; }
      window.avisar(t('Mira el correo de {e} y abre el enlace para terminar.', { e: r.email }), true);
      caja.innerHTML = ''; pintar(caja, ctx);   // sale el aviso de «te hemos enviado un enlace»
    })));
  }

  // el archivo lo guarda el navegador (sin pasar por ningún servidor nuestro)
  function guardarArchivo(nombre, texto) {
    const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function seccionDatos(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('TUS DATOS') + `<p>${esc(t('Todo lo que guardamos de tu cuenta, en un archivo.'))}</p>`);
    const b = ctx.boton(t('DESCARGAR MIS DATOS'), 'boton sec', async () => {
      b.disabled = true;
      const hoy = new Date(), r = await ctx.casos.descargarDatos({ año: hoy.getFullYear(), mes: hoy.getMonth() + 1, dia: hoy.getDate() });
      b.disabled = false;
      if (!r.ok) { window.avisar(ctx.aviso(r)); return; }
      guardarArchivo(r.archivo, r.texto); window.avisar(t('Descargado: {a}', { a: r.archivo }), true);
    });
    caja.append(fila(b));
  }

  function seccionSesion(caja, ctx) {
    caja.insertAdjacentHTML('beforeend', sub('SESIÓN'));
    const cierra = (enTodos, hecho) => async () => {
      const r = await ctx.casos.cerrarSesion(enTodos);
      if (r.ok) ctx.salir(t(hecho)); else window.avisar(ctx.aviso(r));
    };
    caja.append(fila(ctx.boton(t('CERRAR SESIÓN'), 'boton sec', cierra(false, 'Sesión cerrada')),
      ctx.boton(t('CERRAR SESIÓN EN TODOS LOS APARATOS'), 'boton sec', cierra(true, 'Sesión cerrada en todos tus aparatos'))));
  }

  // enlaces directos para quien tiene el rol: «alfa» → la copia de pruebas, «admin» → el panel /gestion, «alfa», «beta» o «admin» → la beta de Android en Play (sin rol, sin función o sin red no se enseña nada)
  async function rolEnlaces(caja, base) {
    await CUENTA.roles.refrescar(['alfa', 'admin', 'beta']);   // una sola pregunta al servidor; sin red vale lo recordado
    const [alfa, admin, beta] = [!NUCLEO.alfa && CUENTA.roles.tiene('alfa'), CUENTA.roles.tiene('admin'), CUENTA.roles.tiene('beta')];
    if (!caja.isConnected || caja.querySelector('.cuenta-roles') || !(alfa || admin || beta)) return;
    const f = document.createElement('div'); f.className = 'cuenta-botones cuenta-roles';
    const enlace = (txt, href) => { const a = document.createElement('a'); a.className = 'boton sec'; a.href = href; a.textContent = txt; f.append(a); };
    if (alfa) enlace(t('IR A LA ALFA'), base + 'alfa/');
    if (alfa) enlace(t('JUEGOS EN ALFA'), base + 'juegos-alfa/');   // la lista con la versión de cada juego de la copia de pruebas (tarea 925)
    if (admin) enlace(t('IR A GESTIÓN'), base + 'gestion/?seccion=tablero');   // directo al tablero; /gestion entra sola con esta misma sesión (tarea #146)
    if (alfa || beta || admin) enlace(t('BETA EN ANDROID'), base + 'beta/');   // la página de la prueba cerrada de Play (web/beta/), en la misma pestaña; solo la ven los roles alfa, beta y admin
    caja.querySelector('.cu-borrar-sub').before(f);
  }

  // BORRAR MI CUENTA: el botón rojo abre la confirmación; hay que escribir la palabra (BORRAR, o su traducción) y pulsar otra vez
  function seccionBorrar(caja, ctx) {
    const palabra = t(CUENTA_PERFIL.PALABRA_BORRAR);
    caja.insertAdjacentHTML('beforeend', sub('BORRAR MI CUENTA', ' cu-borrar-sub') + `<p>${esc(t('Se borran tu cuenta y tus partidas en la nube, en todos los juegos. No se puede deshacer.'))}</p>`
      + `<div class="cu-confirma" hidden><p>${esc(t('Escribe {p} para confirmar.', { p: palabra }))}</p><input id="cu-borrar" type="text" autocomplete="off" aria-label="${esc(t('Escribe {p} para confirmar.', { p: palabra }))}"></div>`);
    const confirma = caja.querySelector('.cu-confirma');
    const b = ctx.boton(t('BORRAR MI CUENTA'), 'boton cu-rojo', async () => {
      if (confirma.hidden) { confirma.hidden = false; caja.querySelector('#cu-borrar').focus(); return; }
      const r = await ctx.casos.borrarCuenta(caja.querySelector('#cu-borrar').value, palabra);
      if (r.ok) ctx.salir(t('Cuenta borrada')); else window.avisar(r.motivo === 'sin_confirmar' ? t('Escribe {p} para confirmar.', { p: palabra }) : ctx.aviso(r));
    });
    caja.append(fila(b));
  }

  function pintar(caja, ctx) {
    if (CUENTA_PERFIL.emailSeCambia(CUENTA.proveedores)) seccionEmail(caja, ctx);
    seccionDatos(caja, ctx); seccionSesion(caja, ctx); seccionBorrar(caja, ctx);
    caja.insertAdjacentHTML('beforeend', ctx.leyes());
    rolEnlaces(caja, ctx.base).catch(() => { /* sin red: sin enlaces por rol */ });
  }
  return Object.freeze({ pintar });
})();

;
// Fans Of · MI CUENTA de la web, las vistas de la ventana (tarea 1079, ADR 497); la abre cuenta-web.js.
// La abre biblioteca/cuenta-web.js con su ctx. Cuatro vistas:
//   · fuera: ENTRAR (Google primero) y, tras pedir el enlace, MIRA TU CORREO, que se queda hasta entrar o elegir otro email.
//   · ficha: nombre y cara en una sola pantalla; sale sola la primera vez y desde «Cambiar cara o nombre».
//   · dentro: MIS JUEGOS (SEGUIR JUGANDO, GUARDADOS y TUS VOTOS DE HOY) y AJUSTES (cuenta-ajustes.js).
//   · espera: mientras llega el perfil.
// Las reglas son CUENTA_PERFIL y los casos de uso CUENTA_WEB_CASOS. Usa t(), esc(), CUENTA, CARAS_CUENTA, CUENTA_PESTANAS, CUENTA_AJUSTES y avisar().
'use strict';
const CUENTA_NUEVA = (() => {
  const PESTANAS = ['juegos', 'ajustes'], CARAS_DE_ENTRADA = 12;
  const sub = texto => `<h4 class="cuenta-sub ol">${esc(t(texto))}</h4>`;
  const titulo = texto => `<h3 class="ol" id="cuenta-titulo">${esc(texto)}</h3>`;
  let enviado = '';   // el email al que se ha mandado el enlace en esta visita

  // ---------- fuera: ENTRAR y MIRA TU CORREO ----------
  async function pedirEnlace(caja, ctx, motivo, email, b) {
    if (!CUENTA_PERFIL.limpiarEmail(email).ok) { window.avisar(t('Ese email no parece bien escrito')); return; }
    b.disabled = true;
    try { await ctx.enviarEnlace(email); enviado = email; fuera(caja, ctx, motivo); window.avisar(t('Mira tu correo y abre el enlace'), true); }
    catch (e) { b.disabled = false; ctx.fallo(e); }
  }
  function correo(caja, ctx, motivo, email) {
    caja.innerHTML = titulo(t('MIRA TU CORREO')) + `<p>${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(email) + '</b>' })}</p>`
      + `<p class="cu-vacio">${esc(t('¿No llega? Mira en el correo no deseado.'))}</p>`;
    const otra = ctx.boton(t('ENVIAR OTRA VEZ'), 'boton sec cu-ancho', () => pedirEnlace(caja, ctx, motivo, email, otra));
    caja.append(otra, ctx.boton(t('USAR OTRO EMAIL'), 'cu-enlace', () => { enviado = ''; fuera(caja, ctx, motivo); caja.querySelector('#cuenta-email-web').focus(); }));
  }
  function fuera(caja, ctx, motivo) {
    if (enviado) { correo(caja, ctx, motivo, enviado); return; }
    caja.innerHTML = titulo(t('ENTRAR')) + `<p>${esc(motivo || t('Guarda tu partida, sigue en otro aparato y vota los prototipos. Sin contraseña.'))}</p>`
      + (CUENTA.emailPendiente ? `<p class="cuenta-pendiente">${t('Te hemos enviado un enlace a {e}. Ábrelo en este aparato para terminar.', { e: '<b>' + esc(CUENTA.emailPendiente) + '</b>' })}</p>` : '');   // de otra visita: puede haber caducado, así que se ofrece todo
    const google = document.createElement('div'); google.hidden = true;
    google.append(ctx.boton(t('ENTRAR CON GOOGLE'), 'boton ol cu-ancho', () => CUENTA.entrarConGoogle().catch(ctx.fallo)));
    google.insertAdjacentHTML('beforeend', `<p class="cu-o">${esc(t('o con tu email'))}</p>`);
    const form = document.createElement('form'); form.noValidate = true;   // Intro también lo envía; el aviso de email mal escrito es el nuestro
    form.innerHTML = '<input id="cuenta-email-web" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" aria-label="Email">';
    const b = ctx.boton(t('ENVIARME UN ENLACE'), 'boton ol cu-ancho', null); b.type = 'submit'; form.append(b);
    form.onsubmit = e => { e.preventDefault(); pedirEnlace(caja, ctx, motivo, form.querySelector('input').value.trim(), b); };
    caja.append(google, form);
    caja.insertAdjacentHTML('beforeend', `<small class="cuenta-edad">${esc(t('Para guardar tu cuenta tienes que tener 14 años o más. Si eres menor, pide a tu padre, madre o tutor que lo haga contigo.'))}</small>` + ctx.leyes());
    ctx.googleListo().then(si => { if (!si) return; google.hidden = false; b.className = 'boton sec cu-ancho'; });   // con Google, el email pasa a segundo
  }

  // ---------- ficha: nombre y cara ----------
  const caraBoton = (id, elegida) => `<button type="button" class="cu-cara-op${id === elegida ? ' on' : ''}" data-cara="${esc(id)}" role="radio" aria-checked="${id === elegida}" aria-label="${esc(CUENTA_PERFIL.nombrePersonaje(id, CARAS_CUENTA))}">`
    + `<img src="${esc(CARAS_CUENTA.ruta(id, RUTA_WEB('')))}" alt="" width="72" height="72"></button>`;
  function ficha(caja, ctx, alAcabar) {
    const p = ctx.casos.perfil(), nueva = !p.nombre;
    let cara = p.cara, ids = CUENTA_PERFIL.carasDeEntrada(CARAS_CUENTA, cara, CARAS_DE_ENTRADA);
    caja.innerHTML = titulo(t(nueva ? '¿CÓMO TE LLAMAS?' : 'TU NOMBRE Y TU CARA')) + `<p>${esc(t('Es el que ven los demás en las clasificaciones y las partidas. Se cambia en todos tus juegos.'))}</p>`
      + `<form novalidate><input id="cuenta-nombre-web" type="text" maxlength="14" autocomplete="nickname" placeholder="${esc(t('Tu nombre'))}" aria-label="${esc(t('Tu nombre'))}" value="${esc(p.nombre)}">`
      + sub('ELIGE TU CARA') + `<div class="cu-caras" role="radiogroup" aria-label="${esc(t('ELIGE TU CARA'))}"></div></form>`;
    const form = caja.querySelector('form'), rejilla = caja.querySelector('.cu-caras');
    const pinta = () => { rejilla.innerHTML = ids.map(id => caraBoton(id, cara)).join(''); };
    rejilla.onclick = e => { const b = e.target.closest('.cu-cara-op'); if (!b) return; cara = b.dataset.cara; pinta(); rejilla.querySelector('.on').focus(); };
    const mas = ctx.boton(t('Ver las {n} caras', { n: CARAS_CUENTA.ids.length }), 'cu-enlace', () => { ids = CARAS_CUENTA.ids; mas.remove(); pinta(); });
    const listo = ctx.boton(t('GUARDAR Y SEGUIR'), 'boton ol cu-ancho', null); listo.type = 'submit';
    form.append(mas, listo);
    if (!nueva) form.append(ctx.boton(t('VOLVER'), 'cu-enlace', alAcabar));
    form.onsubmit = async e => {
      e.preventDefault(); listo.disabled = true;
      const r = await ctx.casos.guardarPerfil({ nombre: form.querySelector('input').value, cara });
      listo.disabled = false;
      if (r.cambiado) ctx.alCambiarPerfil();
      if (!r.ok) { window.avisar(ctx.aviso(r)); if (r.motivo !== 'red') form.querySelector('input').focus(); return; }
      alAcabar();
    };
    pinta();
  }

  // ---------- dentro: MIS JUEGOS y AJUSTES ----------
  const cuando = c => (c.clave === 'hoy' ? t('Hoy') : c.clave === 'ayer' ? t('Ayer') : t('Hace {n} días', { n: c.n }));
  // el dibujo del juego: su cartel o, si aún no tiene, su primera captura (juegos-datos-regla.js)
  function dibujo(j) {
    const im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.width = 1280; im.height = 720;
    im.onerror = () => im.remove();
    im.src = j.cartel;
    return im;
  }
  function tarjeta(j, grande) {
    const a = document.createElement('a'); a.className = 'cu-seguir' + (grande ? ' grande' : ''); a.href = j.jugar;
    a.append(dibujo(j));
    a.insertAdjacentHTML('beforeend', `<span class="cu-pie"><span><b>${esc(j.nombre)}</b><small>${esc(cuando(j.cuando))}</small></span>${grande ? `<span class="boton ol">${esc(t('JUGAR'))}</span>` : ''}</span>`);
    return a;
  }
  async function seguir(hueco, ctx) {
    const r = await ctx.juegos().then(juegos => ctx.casos.seguirJugando(juegos, new Date()), e => { console.warn('Mi cuenta: no ha llegado el catálogo de juegos', e); return { ok: false }; });
    if (!hueco.isConnected) return;   // ha cambiado de pestaña mientras llegaba
    hueco.innerHTML = sub('SEGUIR JUGANDO'); hueco.removeAttribute('aria-busy');
    if (!r.ok) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('No hemos podido leer tus partidas. Prueba otra vez en un rato.'))}</p>`); return; }
    if (!r.juegos.length) { hueco.insertAdjacentHTML('beforeend', `<p class="cu-vacio">${esc(t('Cuando juegues con tu cuenta, tu partida saldrá aquí.'))}</p><a class="boton ol cu-ancho" href="${RUTA_WEB('games/pop/')}">${esc(t('JUGAR A {j}', { j: 'FANS OF POP' }))}</a>`); return; }
    const fila = document.createElement('div'); fila.className = 'cu-seguir-fila';
    fila.append(...r.juegos.map((j, i) => tarjeta(j, i === 0)));
    hueco.append(fila);
  }
  function misJuegos(panel, ctx) {
    const hueco = document.createElement('div'); hueco.className = 'cu-hueco'; hueco.setAttribute('aria-busy', 'true'); hueco.innerHTML = sub('SEGUIR JUGANDO');
    // los guardados y los votos pueden llegar del servidor con la ventana ya abierta: se repintan mientras siga en pantalla
    const marcados = document.createElement('div'), pinta = () => {
      if (!marcados.isConnected) { document.removeEventListener('votos:cambio', pinta); return; }
      CUENTA_PESTANAS.marcados(marcados, ctx).catch(e => console.warn('Mi cuenta: no ha llegado el catálogo de juegos', e));
    };
    panel.append(hueco, marcados); seguir(hueco, ctx); pinta(); document.addEventListener('votos:cambio', pinta);
    CUENTA_PESTANAS.pase(panel);
  }
  function pestana(caja, ctx, cual, antes) {
    caja.querySelectorAll('.cu-pestanas button').forEach(b => { const on = b.dataset.pestana === cual; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const panel = caja.querySelector('.cu-panel'); panel.innerHTML = '';
    (cual === 'ajustes' ? CUENTA_AJUSTES.pintar : misJuegos)(panel, ctx);
    TRANSICION_PESTANAS.entra(panel, PESTANAS, antes, cual);
  }
  function dentro(caja, ctx) {
    enviado = '';
    let actual = 'juegos';
    caja.innerHTML = `<div class="cu-cab"><img class="cu-cara" width="88" height="88" alt=""><div class="cu-quien"><h3 class="ol" id="cuenta-titulo"></h3></div></div>`
      + `<div class="cu-pestanas" role="tablist"><button type="button" role="tab" data-pestana="juegos">${esc(t('MIS JUEGOS'))}</button><button type="button" role="tab" data-pestana="ajustes">${esc(t('AJUSTES'))}</button></div><div class="cu-panel" role="tabpanel"></div>`;
    caja.querySelector('.cu-quien').append(ctx.boton(t('Cambiar cara o nombre'), 'cu-enlace', ctx.abrirFicha));
    caja.querySelector('.cu-pestanas').onclick = e => { const b = e.target.closest('[data-pestana]'); if (!b || b.dataset.pestana === actual) return; const antes = actual; actual = b.dataset.pestana; pestana(caja, ctx, actual, antes); };
    ctx.pintarCabecera(); pestana(caja, ctx, actual, actual);
  }
  const espera = caja => { caja.innerHTML = titulo(t('Mi cuenta')) + `<p class="cu-vacio">${esc(t('Cargando…'))}</p>`; };

  // el tabulador no sale de la ventana mientras está abierta: del último control pasa al primero, y al revés. Se escucha en toda la página porque al
  // repintar una vista desaparece el botón que tenía el foco
  function encierraFoco(ventana, abierta) {
    document.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || !abierta()) return;
      const l = [...ventana.querySelectorAll('button, a[href], input, select')].filter(x => x.offsetParent && !x.disabled);
      const borde = e.shiftKey ? l[0] : l[l.length - 1], foco = document.activeElement;
      if (foco !== borde && foco !== ventana && ventana.contains(foco)) return;
      e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus();
    });
  }
  return Object.freeze({ fuera, ficha, dentro, espera, encierraFoco });
})();

;
// Fans Of · la CUENTA en la web de la librería (index.html de la raíz): entrar con Google o con un enlace al email y, dentro, la ventana MI CUENTA (tarea #299).
// Es la misma cuenta que usan los juegos (core/js/sistema/cuenta.js: el mismo navegador comparte la sesión), así que entrar aquí es entrar en todos.
// Sin contraseña. Un invitado (sin email) puede mirarlo todo; la cuenta hace falta para guardar favoritos en la nube y para votar (biblioteca/votos.js).
// MI CUENTA: qué vista toca (entrar, la ficha de nombre y cara, o dentro); las vistas son CUENTA_NUEVA (cuenta-nueva.js), con los guardados, los votos y el pase de
// cuenta-pestanas.js y los AJUSTES de cuenta-ajustes.js. Las reglas son CUENTA_PERFIL (cuenta-perfil.js) y los casos de uso CUENTA_WEB_CASOS (cuenta-casos.js);
// aquí se juntan con CUENTA de core (los puertos). Tu cara también sale en el menú (menu.js, pintaMenuCuenta) y se recuerda en este navegador
// ('fansof-cuenta-cara') para que el menú de las demás páginas la pinte sin preguntar al servidor.
// Expone window.abrirCuenta(motivo), window.conCuenta() y window.avisar(); avisa con 'cuenta-cambio' cuando se entra o se sale.
// La llevan la portada y /juegos/. Usa t() y esc() (textos-web.js), CUENTA, RUTA_WEB y JUEGOS_DATOS.
'use strict';
(() => {
  const base = RUTA_WEB('');
  const conCuenta = () => !!(CUENTA.activa && !CUENTA.invitado && CUENTA.email);
  window.conCuenta = conCuenta;

  // aviso corto abajo: lo usan también los favoritos y los votos
  let reloj = 0;
  window.avisar = (texto, bien) => {
    let a = document.getElementById('aviso-web');
    if (!a) { a = document.createElement('div'); a.id = 'aviso-web'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    a.textContent = texto; a.className = 'on' + (bien ? ' bien' : ''); clearTimeout(reloj); reloj = setTimeout(() => { a.className = ''; }, 4500);
  };
  window.toast = (m, bien) => window.avisar(m, bien);   // cuenta.js avisa con toast() al volver del enlace del email

  // los casos de uso con CUENTA de core como puertos
  const casos = CUENTA_WEB_CASOS.crear({ caras: CARAS_CUENTA, reglas: CUENTA_PERFIL, servidor: {
    leer: () => CUENTA.rpc('perfil_leer', {}),
    ponerCara: id => CUENTA.rpc('perfil_poner_cara', { p_cara: id }),
    ponerNombre: n => CUENTA.ponNombre(n),
    misDatos: () => CUENTA.rpc('mis_datos', {}),
    cambiarEmail: e => CUENTA.guardarConEmail(e),   // PUT /auth/v1/user con el email: Supabase manda el enlace de confirmación al nuevo
    emailPuede: () => CUENTA.rpc('cuenta_email_puede', {}),
    cerrar: alcance => CUENTA.cerrarSesion(alcance),
    borrar: () => CUENTA.borrarCuenta(),
    partidas: () => CUENTA.misPartidas(),
  } });
  const juegos = () => JUEGOS_DATOS.lista();   // promesa: si el catálogo no llega, lo dice quien pinta
  const aviso = r => t(CUENTA_PERFIL.aviso(r.motivo), { m: r.mensaje || '?', f: CUENTA_NOMBRE.cuando(r.desde, IDIOMA.actual) });   // f: desde cuándo, con 'nombre_espera' o 'email_espera'

  // ---------- la cara del menú, recordada en este navegador para las demás páginas ----------
  const CARA_GUARDADA = 'fansof-cuenta-cara';
  let perfilListo = false;
  function caraGuardada() {
    try { const c = JSON.parse(localStorage.getItem(CARA_GUARDADA) || 'null'); return c && c.usuario === CUENTA.usuario && c.src ? (/^https?:/.test(c.src) ? c.src : base + c.src) : ''; } catch (e) { return ''; }
  }
  function recordarCara(vista) {
    try {
      if (vista.tipo === 'cara') localStorage.setItem(CARA_GUARDADA, JSON.stringify({ usuario: CUENTA.usuario, src: CARAS_CUENTA.ruta(vista.id) }));
      else localStorage.removeItem(CARA_GUARDADA);
    } catch (e) { /* sin almacenamiento: el menú de las demás páginas enseña la foto de Google, como antes */ }
  }
  const caraVisible = () => CUENTA_PERFIL.caraVisible({ cara: casos.perfil().cara, foto: CUENTA.foto }, CARAS_CUENTA, base);
  function pintarMenu() {
    const con = conCuenta(), vista = caraVisible();
    const imagen = !con ? '' : (perfilListo ? (vista.tipo === 'defecto' ? '' : vista.src) : (caraGuardada() || CUENTA.foto));
    window.pintaMenuCuenta(con, imagen, con ? t('Mi cuenta') : t('Entrar'));
  }
  // el perfil ha llegado o ha cambiado: el menú, lo recordado y la cabecera
  function alCambiarPerfil() {
    perfilListo = true; recordarCara(caraVisible()); pintarMenu(); pintarCabecera();
  }
  // los guardados de la cuenta, para MIS JUEGOS; en /juegos/ ya los trae votos.js
  function traerGuardados() {
    if (typeof VOTOS_WEB !== 'undefined') return;
    juegos().then(l => MIS_VOTOS.sincroniza((f, x) => CUENTA.rpc(f, x), id => l.some(j => j.tarjeta === id)))
      .then(() => document.dispatchEvent(new CustomEvent('votos:cambio')), e => console.warn('Mi cuenta: no han llegado tus guardados', e));
  }
  async function cargarPerfil() {
    if (!conCuenta()) { casos.olvidar(); perfilListo = false; pintarMenu(); return; }
    const r = await casos.cargar();
    if (r.ok) { alCambiarPerfil(); traerGuardados(); }   // sin red se queda lo de antes (el menú con la cara recordada)
    return r;
  }

  // ---------- la ventana ----------
  const menu = document.getElementById('m-cuenta');
  const modal = document.createElement('div');
  modal.className = 'cuenta-fondo'; modal.hidden = true;
  modal.innerHTML = '<div class="cuenta-caja cuenta-nueva" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cuenta-titulo"><button type="button" class="nov-x ol" aria-label="Cerrar" data-x>✕</button><div id="cuenta-cuerpo"></div></div>';
  document.body.appendChild(modal);
  const caja = modal.querySelector('.cuenta-caja'), cuerpo = modal.querySelector('#cuenta-cuerpo');
  CUENTA_NUEVA.encierraFoco(caja, () => !modal.hidden);
  let abridor = null;   // quién abrió la ventana: al cerrarla recupera el foco
  const cerrar = () => { modal.hidden = true; if (abridor) { abridor.focus(); abridor = null; } if (!document.getElementById('ficha') || document.getElementById('ficha').hidden) document.body.style.overflow = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-x]')) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) { cerrar(); e.stopImmediatePropagation(); } }, true);

  const fallo = e => window.avisar(e && e.prueba ? e.message : t('No ha salido bien: {m}', { m: (e && e.message) || '?' }));   // el invitado de prueba del panel DEV (ADR 227) lo dice tal cual
  const leyes = () => `<small class="cuenta-leyes"><a href="${base}privacidad/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Privacidad'))}</a> · <a href="${base}condiciones/?idioma=${IDIOMA.actual}" target="_blank" rel="noopener">${esc(t('Condiciones de uso'))}</a></small>`;
  const boton = (texto, clase, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = fn; return b; };
  // un solo botón para el email: si ya hay cuenta con él, entra; si no, la crea (guardando también lo del invitado de este navegador)
  async function enviarEnlace(email) {
    try { await CUENTA.entrarConEmail(email); } catch (err) {
      if (!/signups? not allowed|not found/i.test(err.message)) throw err;
      await CUENTA.guardarConEmail(email);
    }
  }
  const googleListo = CUENTA.activa ? CUENTA.googleListo() : Promise.resolve(false);

  // tras salir o borrar la cuenta: todo vuelve a «Entrar»
  function salir(texto) {
    window.avisar(texto, true); casos.olvidar(); perfilListo = false; recordarCara({ tipo: 'defecto' });
    pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); cerrar();
  }
  // lo que reciben las pestañas
  const ctx = { casos, juegos, base, aviso, fallo, boton, leyes, alCambiarPerfil, salir, enviarEnlace, abrirFicha: () => abrirFicha(), googleListo: () => googleListo, pintarCabecera: () => pintarCabecera() };

  function pintarCabecera() {
    const cab = cuerpo.querySelector('.cu-cab'); if (!cab) return;
    const p = casos.perfil(), vista = caraVisible();
    const img = cab.querySelector('.cu-cara');
    img.onerror = () => { const d = CARAS_CUENTA.ruta(CUENTA_PERFIL.CARA_POR_DEFECTO); if (!img.src.endsWith(d)) img.src = base + d; };   // la foto de Google que no carga
    img.src = vista.src; img.referrerPolicy = vista.tipo === 'foto' ? 'no-referrer' : '';
    img.alt = vista.tipo === 'cara' ? CUENTA_PERFIL.nombrePersonaje(vista.id, CARAS_CUENTA) : '';
    cab.querySelector('h3').textContent = p.nombre || t('Aún sin nombre');
  }

  // ---------- qué vista toca ----------
  function ver(vista) {
    caja.classList.toggle('cuenta-dentro', vista === 'dentro'); caja.scrollTop = 0;
    if (vista === 'ficha') CUENTA_NUEVA.ficha(cuerpo, ctx, () => ver('dentro')); else CUENTA_NUEVA[vista](cuerpo, ctx);
    caja.focus({ preventScroll: true });
  }
  function verFuera(motivo) { caja.classList.remove('cuenta-dentro'); CUENTA_NUEVA.fuera(cuerpo, ctx, motivo); caja.focus({ preventScroll: true }); }
  // el perfil, pidiéndolo si aún no ha llegado; avisa y dice false si no se puede leer: sin él no se sabe si la cuenta tiene nombre
  async function tenerPerfil() {
    if (perfilListo) return true;
    const r = await cargarPerfil();
    if (r && !r.ok) window.avisar(aviso(r));
    return perfilListo;
  }
  async function abrirFicha() { if (await tenerPerfil() && !modal.hidden) ver('ficha'); }
  async function abrir(motivo) {
    if (modal.hidden) abridor = document.activeElement;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    if (!conCuenta()) { verFuera(motivo); return; }
    if (!perfilListo) ver('espera');
    const hay = await tenerPerfil();
    if (modal.hidden) return;
    if (!conCuenta()) verFuera(motivo);   // la sesión había caducado y se ha sabido al pedir el perfil
    else ver(!hay || casos.perfil().nombre ? 'dentro' : 'ficha');
  }

  window.abrirCuenta = motivo => { abrir(motivo); };
  menu.onclick = e => { e.preventDefault(); window.abrirCuenta(); };
  pintarMenu();
  if (location.hash === '#cuenta') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => window.abrirCuenta(), 300); }   // venías de otra página de la web con «Entrar»
  cargarPerfil();
  document.addEventListener('cuenta-cambio', () => { if (conCuenta() !== perfilListo) cargarPerfil(); });
  // al volver del enlace del email la sesión llega en la dirección: cuenta.js la lee al cargar la página, un momento después
  window.addEventListener('load', () => setTimeout(() => { pintarMenu(); document.dispatchEvent(new CustomEvent('cuenta-cambio')); }, 1500));
})();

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
// Fans Of · la puerta de probadores en la librería de la alfa (tarea 698, ADR 441). Un juego de la alfa abierto sin el rol «alfa» se va aquí
// (core/js/sistema/alfa.js) con ?puerta=<motivo>&vuelta=<juego>: se pinta el aviso «SOLO PROBADORES» encima de la librería, con ENTRAR CON GOOGLE
// (sin cuenta guardada) y VOLVER A LA LIBRERÍA (la pública). Si la cuenta tiene el rol, vuelve sola al juego. La puerta pendiente se guarda en la
// pestaña (sessionStorage) porque la vuelta de Google trae la página sin su búsqueda. Reglas puras en core/js/sistema/alfa-puerta-reglas.js.
// Usa lo que define index.html: t(), CUENTA.
'use strict';
(() => {
  const R = ALFA_PUERTA_REGLAS, CLAVE = 'fansof-alfa-puerta';
  if (!R.raiz(location.pathname)) return;   // solo la librería de la alfa: la pública nunca pinta la puerta (ni con ?puerta= ni con una pendiente)
  const guardada = () => { try { return R.lee(sessionStorage.getItem(CLAVE) || ''); } catch (e) { console.error('puerta alfa: no se lee la pestaña', e); return null; } };
  const guarda = q => { try { if (q) sessionStorage.setItem(CLAVE, q); else sessionStorage.removeItem(CLAVE); } catch (e) { console.error('puerta alfa: no se guarda en la pestaña', e); } };

  const deLaDireccion = R.lee(location.search);
  if (deLaDireccion) guarda(location.search);
  const puerta = deLaDireccion || guardada();
  if (!puerta) return;
  const conCuenta = typeof CUENTA !== 'undefined';
  let caja = null;
  // sin cuenta guardada: invitado de verdad, o ninguna cuenta (la librería no crea invitados; el juego sí)
  const sinCuentaGuardada = () => conCuenta && (!CUENTA.usuario || !!CUENTA.invitadoDeVerdad);

  function quita() { if (caja) caja.remove(); caja = null; document.body.style.overflow = ''; }
  function cierra() {   // se olvida la puerta y la dirección queda limpia
    guarda(null); quita();
    history.replaceState(null, '', location.pathname + R.sinPuerta(location.search) + location.hash);
  }
  const boton = (txt, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(txt); b.addEventListener('click', fn);
    b.style.cssText = 'font:800 15px system-ui,sans-serif;padding:10px 16px;border-radius:10px;border:3px solid #20102c;background:#ffcb3d;color:#20102c;cursor:pointer';
    return b;
  };
  function aviso(motivo) {
    quita();
    caja = document.createElement('div'); caja.id = 'puerta-alfa'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true');
    caja.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:#20102c;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;padding:24px';
    const dentro = document.createElement('div'); dentro.style.cssText = 'max-width:420px';
    const h = document.createElement('h1'); h.textContent = t('SOLO PROBADORES'); h.style.cssText = 'font:900 28px system-ui,sans-serif;margin:0 0 12px';
    const p = document.createElement('p'); p.textContent = t(R.MOTIVOS[motivo]);
    const botones = document.createElement('div'); botones.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px';
    if (conCuenta && CUENTA.activa && sinCuentaGuardada()) botones.append(boton('ENTRAR CON GOOGLE', () => CUENTA.entrarConGoogle().catch(e => { p.textContent = e.message; })));
    botones.append(boton('VOLVER A LA LIBRERÍA', () => { guarda(null); location.href = R.publica(location.pathname); }));
    dentro.append(h, p, botones); caja.append(dentro); document.body.append(caja); document.body.style.overflow = 'hidden';
  }
  function actua(cuenta) {
    const d = R.decide(puerta, cuenta);
    if (d.accion === 'volver') { guarda(null); location.replace(d.a); }
    else if (d.accion === 'cerrar') cierra();
    else if (d.accion === 'aviso') aviso(d.motivo);
  }

  // primero lo que se sabe ya (el rol recordado), para que el aviso salga sin esperar a la red; luego lo que diga el servidor
  const ahora = () => ({ comprobada: false, alfa: conCuenta && CUENTA.roles.tiene('alfa'), invitado: sinCuentaGuardada() });
  async function comprueba() {
    if (!conCuenta) return;
    const r = await CUENTA.roles.refrescar(['alfa']);
    actua(r.ok ? { comprobada: true, alfa: r.valor.roles.tiene('alfa'), invitado: sinCuentaGuardada() } : ahora());
  }
  actua(ahora());
  comprueba();
  document.addEventListener('cuenta-cambio', comprueba);   // al volver de entrar con Google, o al cambiar de cuenta
})();

;
// Fans Of · LA PORTADA · en qué grupo de la biblioteca va cada tarjeta (ADR 102 y 104). Regla pura: sin pantalla ni almacenamiento. La usa biblioteca/agrupar.js.
// Solo hay dos tipos (data-tipo): «Prototipo», todo lo vivo, y «Archivo», lo parado. Aparte, data-favorito marca a mano «Nuestros favoritos».
//   favoritos  → «Nuestros favoritos»: los prototipos que eligen Arkioner o Pepins (hoy Rouflage y Karts).
//   prototipos → todo lo demás que no está archivado.
//   archivo    → lo parado; un favorito archivado deja de ser favorito.
// De los prototipos, los 3 con más votos suben al podio de «Tú decides cuál evoluciona» (ADR 103, podio.js): masPedidos(). Ni los favoritos ni el Archivo entran.
'use strict';
const GRUPOS = (() => {
  const de = (tipo, favorito) => {
    if (tipo === 'Archivo') return 'archivo';
    return favorito ? 'favoritos' : 'prototipos';
  };
  // datos: lo que contesta votos_destacados() (SQL 126), { idDelJuego: { puntos, ultimo } }; ids: los prototipos en el orden de la página.
  // Gana quien tiene más puntos; si empatan, quien llegó más tarde a ellos (su voto contado más reciente); si aún empatan, el primero de la página. Sin puntos no entra.
  const masPedidos = (datos, ids, cuantos) => ids
    .map((id, orden) => { const d = (datos && datos[id]) || {}; return { id, orden, puntos: Number(d.puntos) || 0, llegada: Date.parse(d.ultimo) || 0 }; })
    .filter(x => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || b.llegada - a.llegada || a.orden - b.orden)
    .slice(0, cuantos)
    .map(x => ({ id: x.id, puntos: x.puntos }));
  // ¿Un toque en la tarjeta abre su ficha? Sí, salvo que caiga en algo de DENTRO de la tarjeta que ya hace otra cosa (un enlace, su plegable de novedades).
  // tarjeta y objetivo: elementos (closest y contains).
  const tocaAbreFicha = (tarjeta, objetivo) => {
    const propio = objetivo.closest('a, details');
    return !propio || !tarjeta.contains(propio);
  };
  return { de, masPedidos, tocaAbreFicha };
})();

;
// Fans Of · LA WEB · el podio de «Tú decides cuál evoluciona» (tarea 925): los tres prototipos con más votos, con su dibujo, sus puntos y su puesto. Sale en la portada y en /juegos/.
// Usa t() (textos-web.js), así que se pinta con el diccionario ya cargado. Quién sube lo decide GRUPOS.masPedidos (grupos.js). Tocar uno abre su ficha, donde se vota. Con menos de tres votados no hay podio y queda solo el texto.
'use strict';
const PODIO = (() => {
  const PUESTOS = 3;
  function escalon(j, puesto, puntos) {
    const a = document.createElement('a'), im = document.createElement('img'), nombre = document.createElement('span'), p = document.createElement('small'), n = document.createElement('b');
    a.className = 'ev-p' + puesto; a.href = j.ficha;
    im.alt = ''; im.width = 1280; im.height = 720; im.src = j.cartel;
    nombre.textContent = j.nombre.replace(/^FANS OF /, ''); nombre.translate = false;
    p.textContent = puntos === 1 ? t('1 punto') : t('{p} puntos', { p: puntos });
    n.textContent = puesto;
    a.append(im, nombre, p, n);
    return a;
  }
  // los tres primeros, del 1.º al 3.º; el orden en pantalla (2, 1, 3) lo pone el CSS, así el teclado y el lector de pantalla van por puesto
  function pinta(caja, juegos, votos) {
    const prototipos = juegos.filter(j => j.seccion === 'prototipos');
    const top = GRUPOS.masPedidos(votos, prototipos.map(j => j.id), PUESTOS);
    caja.replaceChildren(...(top.length < PUESTOS ? [] : top.map((x, i) => escalon(prototipos.find(j => j.id === x.id), i + 1, x.puntos))));
  }
  return Object.freeze({ pinta });
})();

;
// Fans Of · LA PORTADA · JUGADOS ÚLTIMAMENTE: la regla de qué juegos has abierto hace poco desde la web (Arkioner, 23-11-2026). Regla pura: sin pantalla,
// reloj ni almacenamiento; la pantalla (biblioteca/portada-catalogo.js) le pasa la lista guardada, la hora y los juegos que se ven en la portada.
// Una entrada es { id: 'karts', cuando: <ms> }; la lista va de la más reciente a la más vieja, sin repetir juego.
'use strict';
const JUGADOS = (() => {
  const GUARDA = 8;   // se guardan algunos más de los que se enseñan: si uno sale de la portada, el siguiente ocupa su sitio
  const valida = e => e && typeof e.id === 'string' && /^[a-z0-9-]+$/.test(e.id) && Number.isFinite(e.cuando);
  // lo leído del almacenamiento puede ser cualquier cosa: solo pasan las entradas bien formadas
  const limpia = lista => (Array.isArray(lista) ? lista.filter(valida) : []);
  // el juego al que lleva un enlace de la portada ('games/karts/', '/alfa/games/karts/?x=1'…), o '' si no lleva a un juego
  const idDeEnlace = href => (String(href || '').match(/(?:^|\/)games\/([a-z0-9-]+)\/?(?:[?#]|$)/) || [])[1] || '';
  // apunta que se ha abierto el juego id: sube el primero (sin repetirse) y la lista no pasa de GUARDA
  const anotar = (lista, id, cuando) => [{ id, cuando }, ...limpia(lista).filter(e => e.id !== id)].slice(0, GUARDA);
  // los n más recientes (6 si no se dice) de los que se ven en la portada (vivos: los ids que hay)
  const ultimos = (lista, vivos, n = 6) => limpia(lista).map(e => e.id).filter(id => vivos.includes(id)).slice(0, n);
  return Object.freeze({ GUARDA, idDeEnlace, anotar, ultimos });
})();

;
// Fans Of · LA WEB · apunta en este navegador (fansof-jugados) cada juego que se abre desde la web, para la fila SIGUE JUGANDO de la portada. La regla, en jugados.js.
// APUNTA_JUGADOS.lee() → lo apuntado, tal como está guardado (jugados.js descarta lo que no valga).
'use strict';
const APUNTA_JUGADOS = (() => {
  const GUARDADO = 'fansof-jugados';
  const lee = () => { try { return JSON.parse(localStorage.getItem(GUARDADO) || '[]'); } catch (e) { return []; /* sin almacenamiento o roto: nada jugado */ } };
  const guarda = l => { try { localStorage.setItem(GUARDADO, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: la fila no sale */ } };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'), id = a ? JUGADOS.idDeEnlace(a.getAttribute('href')) : '';
    if (id) guarda(JUGADOS.anotar(lee(), id, Date.now()));
  }, true);
  return Object.freeze({ lee });
})();

;
// Fans Of · LA PORTADA (tarea 925): la fila SIGUE JUGANDO, con los últimos juegos que abriste desde la web (sin ninguno no sale), y el podio de los más votados.
// Lo demás de la portada es HTML fijo de index.html. Datos: JUEGOS_DATOS, APUNTA_JUGADOS y el servidor de votos.
'use strict';
(() => {
  const MAX_JUGADOS = 6;
  function tarjeta(j) {
    const a = document.createElement('a'), im = document.createElement('img'), n = document.createElement('b');
    a.href = j.jugar; n.textContent = j.nombre; n.translate = false;
    im.alt = ''; im.width = 1280; im.height = 720; im.src = j.cartel;
    a.append(im, n);
    return a;
  }
  function pintaJugados(juegos) {
    const ids = JUGADOS.ultimos(APUNTA_JUGADOS.lee(), juegos.map(j => j.id), MAX_JUGADOS);
    document.getElementById('sg-juegos').replaceChildren(...ids.map(id => tarjeta(juegos.find(j => j.id === id))));
    document.getElementById('sigue').hidden = !ids.length;
  }
  let juegos = [], votos = null;
  function pinta() {
    pintaJugados(juegos);
    if (votos) PODIO.pinta(document.getElementById('ev-podio'), juegos, votos);
  }
  const lee = () => JUEGOS_DATOS.lista().then(l => { juegos = l; pinta(); });
  lee().then(() => {
    addEventListener('pageshow', pinta);   // al volver de un juego con «atrás», la página puede venir de la caché tal cual
    JUEGOS_PORTADA_DATOS.alCambiar(lee);   // los cambios de /gestion → Juegos pueden llegar después del catálogo
    SERVIDOR_PUBLICO.pide('votos_destacados', v => PUERTA_CARGA.alCodigo(() => { votos = v; pinta(); }));   // el podio lleva texto: espera al diccionario
  }).catch(e => console.warn('portada: no ha llegado el catálogo de juegos; sale sin SIGUE JUGANDO ni podio', e));
})();

;
// Fans Of · qué hay de nuevo desde la última visita: la regla de la ventana NOVEDADES, sin pantalla ni almacenamiento (ADR 101). La usa novedades/ventana.js.
'use strict';
const LO_NUEVO = (() => {
  // antes y ahora son { b: id del boletín, v: { idJuego: versión } }. Devuelve los ids que cambiaron ('boletin' si hay uno nuevo)
  // o null si no hay memoria de una visita anterior: en la primera visita no hay «desde la última vez» que contar.
  function cambios(antes, ahora) {
    if (!antes) return null;
    const ids = Object.keys(ahora.v).filter(id => antes.v && antes.v[id] !== ahora.v[id]);
    if (ahora.b && ahora.b !== antes.b) ids.push('boletin');
    return ids;
  }
  return { cambios };
})();

;
// Fans Of · portada · de novedades/resumen.json a lo que usa la ventana NOVEDADES (las ENTRADAS de cada tarjeta), su inglés (resumen-en.json, solo si el idioma no es
// español) y el historial completo de un juego, que solo se baja cuando hace falta (la ficha o el desplegable «Novedades» de una tarjeta).
// Lógica sin pantalla: la usan novedades/ventana.js y biblioteca/tienda.js.
'use strict';
const NOVEDADES_RESUMEN = (() => {
  // Del resumen (sin 'fuente', las notas son las del propio juego: <carpeta>js/novedades.js) y los ids de las tarjetas: las ENTRADAS ({ ver, entries: [la última nota], propias, notas, fuente, diccionarios }) y los ids que el resumen no conoce.
  function entradasDe(resumen, ids) {
    const juegos = (resumen && resumen.juegos) || {}, entradas = {}, faltan = [];
    for (const id of ids) {
      const r = juegos[id];
      if (!r) { faltan.push(id); continue; }
      entradas[id] = { ver: r.ver, entries: r.ultima ? [r.ultima] : [], propias: !r.fuente, notas: r.notas || 0, fuente: r.fuente || r.carpeta + 'js/novedades.js', diccionarios: r.diccionarios || [] };
    }
    return { entradas, faltan };
  }
  // De resumen-en.json ({ id: { frase: inglés } }) y los ids de las tarjetas: los diccionarios de las últimas notas (para IDIOMA.add), en el orden de los ids.
  const inglesDe = (en, ids) => ['*', ...ids].filter(id => en && en[id]).map(id => en[id]);
  // ¿falta por bajar lo anterior a la última nota?
  const faltaHistorial = e => !!e && !e.completo && e.notas > e.entries.length;
  // historialDe(id): Promise que baja (una sola vez por fuente, sin caché) el js/novedades.js del juego, saca su NEWS y, si la página no está en español,
  // carga antes sus diccionarios (en orden). Deja ENTRADAS[id].entries con todo y .completo. Un fallo no se recuerda: se puede reintentar.
  function crearHistorial({ entradas, text, grab, cargaScript, enEspanol }) {
    const bajadas = {};
    const bajar = e => {
      if (!bajadas[e.fuente]) {
        bajadas[e.fuente] = text(e.fuente).then(src => {
          const todas = grab(src, 'NEWS', '];');
          if (!todas) throw new Error('sin NEWS en ' + e.fuente);
          return (enEspanol() ? Promise.resolve() : e.diccionarios.reduce((p, d) => p.then(() => cargaScript(d)), Promise.resolve())).then(() => todas);
        });
        bajadas[e.fuente].catch(() => { delete bajadas[e.fuente]; });   // el fallo le llega a quien pidió; aquí solo se olvida para poder reintentar
      }
      return bajadas[e.fuente];
    };
    return id => {
      const e = entradas[id];
      if (!e) return Promise.reject(new Error('juego sin entrada: ' + id));
      if (e.completo) return Promise.resolve(e.entries);
      return bajar(e).then(todas => { e.entries = todas; e.completo = true; return todas; });
    };
  }
  // Lo que se hace al abrir la ficha de un juego o el desplegable «Novedades» de su tarjeta. `e` es ENTRADAS[id] y `vista` = { cargando(), pinta(entries), falla(error), vigente() }:
  // sin entrada (aún no llegó resumen.json) no se hace nada, y quien lo recibe vuelve a llamar con los desplegables que ya estén abiertos; con el historial ya bajado (por la
  // otra vía) se pinta sin pedir nada; si falta, se pide con «cargando» antes, y un fallo no borra lo que se ve ni se recuerda (se reintenta al volver a abrir). Devuelve
  // una promesa con lo que pasó: 'sin-resumen', 'listo', 'bajado' o 'fallo' (el caso de `vigente()` falso, que se cerró antes de llegar, también cuenta como 'bajado' o 'fallo').
  function alAbrirHistorial(id, e, historialDe, vista) {
    if (!e) return Promise.resolve('sin-resumen');
    if (!faltaHistorial(e)) { vista.pinta(e.entries); return Promise.resolve('listo'); }
    vista.cargando();
    return historialDe(id).then(
      () => { if (vista.vigente()) vista.pinta(e.entries); return 'bajado'; },
      err => { if (vista.vigente()) vista.falla(err); return 'fallo'; });
  }
  return { entradasDe, inglesDe, faltaHistorial, crearHistorial, alAbrirHistorial };
})();

;
// Fans Of · LA WEB · el número de novedades sin ver en «Novedades» del menú y de la barra del móvil (Arkioner, 23-11-2026). Lo cuentan novedades/ventana.js (en /juegos/) y
// novedades/aviso-portada.js (en la portada) con el aviso 'novedades:nuevas' { n }; abrir la ventana lo pone a cero.
'use strict';
document.addEventListener('novedades:nuevas', e => {
  const n = e.detail.n, t = (s, datos) => (typeof tr === 'function' ? tr(s, datos) : s);
  document.querySelectorAll('.pn-insignia').forEach(x => x.remove());
  if (!n) return;
  document.querySelectorAll('#abrir-novedades, .pn-barra a[data-pn="novedades"]').forEach(a => {
    const s = document.createElement('span');
    s.className = 'pn pn-insignia'; s.textContent = n; s.setAttribute('role', 'status'); s.setAttribute('aria-label', n === 1 ? t('1 nueva') : t('{n} nuevas', { n }));
    a.append(s);
  });
});

;
// Fans Of · NOVEDADES DE LA WEB: lo que enseña la ventana NOVEDADES de la librería (index.html de la raíz), que se abre
// cada vez que se carga la página y desde la pestaña Novedades del menú. Es una ventana corta, de un vistazo:
//   · JUEGOS NUEVOS: lo escribes aquí (`nuevos`): nombre, una sola frase, su carpeta y el id de su tarjeta en la librería.
//   · ACTUALIZACIONES: una línea por juego que sale sola del NEWS de cada juego (su versión y los títulos en negrita
//     de su último informe), así que se pone al día con cada despliegue. Cada juego y cada demo de la librería tiene su
//     js/novedades.js (NEWS); una demo nueva sin él se puede apuntar aquí, en `otros`, con una frase corta.
// Cuando publiques un juego o una demo nueva, o cambies una demo sin NEWS: pon arriba un boletín nuevo con `id` nuevo
// (la fecha basta). Solo se enseña el primero. Frases cortas: el detalle ya está en la tarjeta de cada juego.
//   · MEJORAS DE LA WEB (`mejoras`, opcional): una frase por mejora de core que se ve, contada una sola vez para todos los juegos (ADR 298):
//     cuando solo cambia core, los juegos salen sin versión ni nota propia. Lo que no se ve no se cuenta.
// Cada frase nueva lleva su inglés en novedades/en.js.
'use strict';
const NOVEDADES_WEB = [
  {
    id: '2026-12-28-tapas',
    fecha: '28 de diciembre de 2026',
    nuevos: [
      { nombre: 'FANS OF TAPAS', tarjeta: 'g-tapas', enlace: 'games/tapas/', texto: 'Prototipo nuevo: corta al compás de un can-can en rock flamenco mientras el boquerón te esquiva, y sube tu bar a lo más alto del ranking.' },
    ],
    otros: [],
  },
  {
    id: '2026-11-18-kingdom',
    fecha: '18 de noviembre de 2026',
    nuevos: [
      { nombre: 'FANS OF KINGDOM', tarjeta: 'g-kingdom', enlace: 'games/kingdom/', texto: 'Prototipo recuperado: el primer Fans of Asalto vuelve con nombre propio. Compra a los Animales Locos, combina sus 7 clases y baja por la mazmorra de Microblizz en batallas automáticas.' },
      { nombre: 'FANS OF SPY', tarjeta: 'g-spy', enlace: 'games/spy/', texto: 'Prototipo nuevo: sigilo por turnos con cartas, en 3D. Cuela a CrazyBunny en la torre de Microblizz sin que te vean los Becarios.' },
    ],
    otros: [],
  },
  {
    id: '2026-11-18',
    fecha: '18 de noviembre de 2026',
    nuevos: [
      { nombre: 'FANS OF SPY', tarjeta: 'g-spy', enlace: 'games/spy/', texto: 'Prototipo nuevo: sigilo por turnos con cartas, en 3D. Cuela a CrazyBunny en la torre de Microblizz sin que te vean los Becarios.' },
    ],
    otros: [],
  },
  {
    id: '2026-11-05',
    fecha: '5 de noviembre de 2026',
    nuevos: [
      { nombre: 'FANS OF BASEMENT', tarjeta: 'g-basement', enlace: 'games/basement/', texto: 'Prototipo nuevo: baja por el hueco del ascensor de Microblizz con la grapadora disparando sola, sin quedarte sin café, y sube con la caja llena de botín.' },
    ],
    otros: [],
  },
  {
    id: '2026-11-04',
    fecha: '4 de noviembre de 2026',
    nuevos: [
      { nombre: 'FANS OF KARTS', tarjeta: 'g-karts', enlace: 'games/karts/', texto: 'Ya se puede jugar en la web: 16 pistas, copa, PvP de hasta 8 y salas con amigos, con la física revisada pieza a pieza.' },
    ],
    otros: [],
  },
  {
    id: '2026-11-01',
    fecha: '1 de noviembre de 2026',
    nuevos: [
      { nombre: 'FANS OF SHELTER', tarjeta: 'g-shelter', enlace: 'games/shelter/', texto: 'Prototipo nuevo: de día explora, pica y craftea con CrazyBunny; de noche aguanta la horda con la zanahoria gigante girando sola. Sin botones.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-30',
    fecha: '30 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF POP', tarjeta: 'g-pop', enlace: 'games/pop/', texto: 'Demo nueva y muy kawaii: haz pop en las burbujas de un tablero gigante y rescata a los amigos atrapados. Próximamente.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-29',
    fecha: '29 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF TAXI', tarjeta: 'g-taxi', enlace: 'games/taxi/', texto: 'Prototipo nuevo en 3D: lleva pasajeros contra el reloj, corre carreras y dale esquinazo a la policía. Próximamente.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-21b',
    fecha: '21 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF SNAKES', tarjeta: 'g-snakes', enlace: 'games/snakes/', texto: 'Demo nueva: la serpiente de siempre con Frenesí. Roza tu cola para cargarlo y córtatela por monedas; los «?» son locuras.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-21a',
    fecha: '21 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF AUTO', tarjeta: 'g-auto', enlace: 'games/auto/', texto: 'Demo nueva: el barrio visto desde arriba como en la primera PlayStation. Roba coches, huye de los Moderadores y haz los recados de las tres bandas.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-20c',
    fecha: '20 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF BEAMS', tarjeta: 'g-beams', enlace: 'games/beams/', texto: 'Demo nueva: el matamarcianos espacial de la serie. Captura naves de Microblizz y conviértelas en tu escolta, tu escudo o tu super rayo.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-20b',
    fecha: '20 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF KARTS', tarjeta: 'g-karts', enlace: 'games/karts/', texto: 'Ya es un juego: 16 pistas, modo copa, PvP de hasta 8 y salas con amigos.' },
      { nombre: 'FANS OF JUMP', tarjeta: 'g-jump', enlace: 'games/jump/', texto: 'El prólogo de los Animales Locos: salta con CrazyBunny de tronco en tronco y rescata a su pandilla de la ola de barro de Microblizz.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-18a',
    fecha: '18 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF DECKS', tarjeta: 'g-decks', enlace: 'games/decks/', texto: 'El constructor de mazos de la serie, en fase alfa: sobrevive a la semana en Microblizz a golpe de carta. Cuéntanos qué te parece.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-15a',
    fecha: '15 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF NOVA', tarjeta: 'g-nova', enlace: 'games/nova/', texto: 'El juego espacial de la serie: una nave que crece comiendo chatarra, cartas y armas que se fusionan.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-14c',
    fecha: '14 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF RATKOV', tarjeta: 'g-ratkov', enlace: 'games/ratkov/', texto: 'Deja de ser prototipo y pasa a juego: mochila Tetris, sigilo con abrecartas y cada animal con lo suyo.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-14b',
    fecha: '14 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF RATKOV', tarjeta: 'g-ratkov', enlace: 'games/ratkov/', texto: 'Shooter de extracción en la ciudad nevada de Microblizz: entra, registra, monta anomalías y sal antes de la ventisca.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-14a',
    fecha: '14 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF DARK', tarjeta: 'g-dark', enlace: 'games/dark/', texto: "Rehecho como un shooter de los 90: primera persona, píxel gordo y una antorcha contra la oscuridad." },
    ],
    otros: [],
  },
  {
    id: '2026-10-13b',
    fecha: '13 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF DUNGEONS', tarjeta: 'g-dungeons', enlace: 'games/dungeons/', texto: 'Roguelike por turnos: sube la Torre de Microblizz con CrazyBunny, CyberMarine o NecroLord. Pixel art nuevo de 32 bits.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-13a',
    fecha: '13 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF ROUFLAGE', tarjeta: 'g-rouflage', enlace: 'games/rouflage/', texto: 'Ya es un juego: PvP en salas de 10, granadas y señuelos para esconderte mejor.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-11f',
    fecha: '11 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF RECRUIT', tarjeta: 'g-recruit', enlace: 'games/recruit/', texto: 'Corre y dispara como en las recreativas: CrazyBunny, la MechaVaca y SurvivalBot en pixel art.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-11e',
    fecha: '11 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF ISLAND', tarjeta: 'g-island', enlace: 'games/island/', texto: 'Plataformas en una isla tropical con CrazyBunny, todo hecho con lonchas apiladas.' },
    ],
    otros: [],
  },
  {
    id: '2026-10-11d',
    fecha: '11 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF RECRUIT', tarjeta: 'g-recruit', enlace: 'games/recruit/', texto: 'Corre y dispara como en las recreativas: CrazyBunny, la MechaVaca y SurvivalBot en pixel art.' },
      { nombre: 'FANS OF CRUSH', tarjeta: 'g-crush', enlace: 'games/crush/', texto: 'Tres en raya con los Animales Locos: sube la Escalera Corporativa de Microblizz y despide al jefe de RRHH.' },
      { nombre: 'FANS OF DARK', tarjeta: 'g-dark', enlace: 'games/dark/', texto: 'Mazmorras en 3D: baja con un Animal Loco, llena la mochila y sal por un portal antes de que la niebla te alcance.' },
      { nombre: 'FANS OF KARTS', tarjeta: 'g-karts', enlace: 'games/karts/', texto: 'Carreras de karts en pixel art de consola portátil: 3 pistas, 6 pilotos y objetos con mala idea.' },
      { nombre: 'FANS OF ROUFLAGE', tarjeta: 'g-rouflage', enlace: 'games/rouflage/', texto: 'El escondite con pintura: píntate como el suelo y que los becarios no te despidan.' },
      { nombre: 'FANS OF ROGUELITE', tarjeta: 'g-roguelite', enlace: 'games/roguelite/', texto: 'Roguelite en pixel art, emitido en directo con su chat: 3 mundos de 40 días contra Microblizz.' },
      { nombre: 'FANS OF TACTICS ADVANCE', tarjeta: 'g-tactics-advance', enlace: 'games/tactics-advance/', texto: 'Tácticas por casillas en pixel art de consola portátil, con tutorial de Lola.' },
      { nombre: 'FANS OF RUMBLE 3D', tarjeta: 'g-rumble-3d', enlace: 'games/rumble-3d/', texto: 'El boceto en 3D: una misión corta contra SurvivalBot, con comentarista.' },
    ],
    otros: [
      { nombre: 'TERMINAL SHOCK', tarjeta: 'g-terminal-shock', texto: 'Demo más larga: 13 salas, Zoe y personajes estilo PS1.' },
    ],
  },
  {
    id: '2026-10-11c',
    fecha: '11 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF CRUSH', tarjeta: 'g-crush', enlace: 'games/crush/', texto: 'Tres en raya con los Animales Locos: sube la Escalera Corporativa de Microblizz y despide al jefe de RRHH.' },
      { nombre: 'FANS OF DARK', tarjeta: 'g-dark', enlace: 'games/dark/', texto: 'Mazmorras en 3D: baja con un Animal Loco, llena la mochila y sal por un portal antes de que la niebla te alcance.' },
      { nombre: 'FANS OF KARTS', tarjeta: 'g-karts', enlace: 'games/karts/', texto: 'Carreras de karts en pixel art de consola portátil: 3 pistas, 6 pilotos y objetos con mala idea.' },
      { nombre: 'FANS OF ROUFLAGE', tarjeta: 'g-rouflage', enlace: 'games/rouflage/', texto: 'El escondite con pintura: píntate como el suelo y que los becarios no te despidan.' },
      { nombre: 'FANS OF ROGUELITE', tarjeta: 'g-roguelite', enlace: 'games/roguelite/', texto: 'Roguelite en pixel art, emitido en directo con su chat: 3 mundos de 40 días contra Microblizz.' },
      { nombre: 'FANS OF TACTICS ADVANCE', tarjeta: 'g-tactics-advance', enlace: 'games/tactics-advance/', texto: 'Tácticas por casillas en pixel art de consola portátil, con tutorial de Lola.' },
      { nombre: 'FANS OF RUMBLE 3D', tarjeta: 'g-rumble-3d', enlace: 'games/rumble-3d/', texto: 'El boceto en 3D: una misión corta contra SurvivalBot, con comentarista.' },
    ],
    otros: [
      { nombre: 'TERMINAL SHOCK', tarjeta: 'g-terminal-shock', texto: 'Demo más larga: 13 salas, Zoe y personajes estilo PS1.' },
    ],
  },
  {
    id: '2026-10-11b',
    fecha: '11 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF DARK', tarjeta: 'g-dark', enlace: 'games/dark/', texto: 'Mazmorras en 3D: baja con un Animal Loco, llena la mochila y sal por un portal antes de que la niebla te alcance.' },
      { nombre: 'FANS OF KARTS', tarjeta: 'g-karts', enlace: 'games/karts/', texto: 'Carreras de karts en pixel art de consola portátil: 3 pistas, 6 pilotos y objetos con mala idea.' },
      { nombre: 'FANS OF ROUFLAGE', tarjeta: 'g-rouflage', enlace: 'games/rouflage/', texto: 'El escondite con pintura: píntate como el suelo y que los becarios no te despidan.' },
      { nombre: 'FANS OF ROGUELITE', tarjeta: 'g-roguelite', enlace: 'games/roguelite/', texto: 'Roguelite en pixel art, emitido en directo con su chat: 3 mundos de 40 días contra Microblizz.' },
      { nombre: 'FANS OF TACTICS ADVANCE', tarjeta: 'g-tactics-advance', enlace: 'games/tactics-advance/', texto: 'Tácticas por casillas en pixel art de consola portátil, con tutorial de Lola.' },
      { nombre: 'FANS OF RUMBLE 3D', tarjeta: 'g-rumble-3d', enlace: 'games/rumble-3d/', texto: 'El boceto en 3D: una misión corta contra SurvivalBot, con comentarista.' },
    ],
    otros: [
      { nombre: 'TERMINAL SHOCK', tarjeta: 'g-terminal-shock', texto: 'Demo más larga: 13 salas, Zoe y personajes estilo PS1.' },
    ],
  },
  {
    id: '2026-10-10-b',
    fecha: '10 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF ROUFLAGE', tarjeta: 'g-rouflage', enlace: 'games/rouflage/', texto: 'El escondite con pintura: píntate como el suelo y que los becarios no te despidan.' },
      { nombre: 'FANS OF ROGUELITE', tarjeta: 'g-roguelite', enlace: 'games/roguelite/', texto: 'Roguelite en pixel art, emitido en directo con su chat: 3 mundos de 40 días contra Microblizz.' },
      { nombre: 'FANS OF TACTICS ADVANCE', tarjeta: 'g-tactics-advance', enlace: 'games/tactics-advance/', texto: 'Tácticas por casillas en pixel art de consola portátil, con tutorial de Lola.' },
      { nombre: 'FANS OF RUMBLE 3D', tarjeta: 'g-rumble-3d', enlace: 'games/rumble-3d/', texto: 'El boceto en 3D: una misión corta contra SurvivalBot, con comentarista.' },
    ],
    otros: [
      { nombre: 'TERMINAL SHOCK', tarjeta: 'g-terminal-shock', texto: 'Demo más larga: 13 salas, Zoe y personajes estilo PS1.' },
    ],
  },
  {
    id: '2026-10-10',
    fecha: '10 de octubre de 2026',
    nuevos: [
      { nombre: 'FANS OF ROGUELITE', tarjeta: 'g-roguelite', enlace: 'games/roguelite/', texto: 'Roguelite en pixel art, emitido en directo con su chat: 3 mundos de 40 días contra Microblizz.' },
      { nombre: 'FANS OF TACTICS ADVANCE', tarjeta: 'g-tactics-advance', enlace: 'games/tactics-advance/', texto: 'Tácticas por casillas en pixel art de consola portátil, con tutorial de Lola.' },
      { nombre: 'FANS OF RUMBLE 3D', tarjeta: 'g-rumble-3d', enlace: 'games/rumble-3d/', texto: 'El boceto en 3D: una misión corta contra SurvivalBot, con comentarista.' },
    ],
    otros: [
      { nombre: 'TERMINAL SHOCK', tarjeta: 'g-terminal-shock', texto: 'Demo más larga: 13 salas, Zoe y personajes estilo PS1.' },
    ],
  },
];

;
// Fans Of · LA PORTADA · cuántos juegos tienen novedades que no has visto, para el número de «Novedades» (insignia-novedades.js). La ventana está en /juegos/ (ventana.js), que es quien
// lo da por visto. Aquí solo se compara y, en la primera visita, se guarda el punto de partida (fansof-novedades-visto). La regla, en lo-nuevo.js y resumen.js; el boletín, en lista.js.
'use strict';
(() => {
  const VISTO = 'fansof-novedades-visto';
  const visto = () => { try { return JSON.parse(localStorage.getItem(VISTO) || 'null'); } catch (e) { return null; /* sin memoria: como una primera visita */ } };
  const antes = visto();
  const guarda = ahora => { try { localStorage.setItem(VISTO, JSON.stringify(ahora)); } catch (e) { /* sin almacenamiento: no hay «última vez» que recordar */ } };
  const trae = ruta => fetch(ruta, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(ruta + ': ' + r.status); return r.json(); });
  const conIdioma = new Promise(r => PUERTA_CARGA.alCodigo(r));   // el número lleva su texto para lectores de pantalla, ya traducido
  Promise.all([trae('novedades/resumen.json'), JUEGOS_DATOS.lista(), conIdioma]).then(([resumen, juegos]) => {
    const { entradas } = NOVEDADES_RESUMEN.entradasDe(resumen, juegos.map(j => j.tarjeta));
    const v = Object.fromEntries(Object.entries(entradas).filter(([, e]) => e.propias && e.ver).map(([id, e]) => [id, e.ver]));
    const ahora = { b: NOVEDADES_WEB.length ? NOVEDADES_WEB[0].id : '', v }, cambios = LO_NUEVO.cambios(antes, ahora);
    if (!cambios) { guarda(ahora); return; }   // primera visita: no hay «desde la última vez» que contar
    document.dispatchEvent(new CustomEvent('novedades:nuevas', { detail: { n: cambios.length } }));
  }).catch(e => console.warn('portada: no se han podido contar las novedades', e));
})();
