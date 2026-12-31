// Fans Of · MI CUENTA de la web · las reglas (dominio, tarea #299): qué cara se enseña, limpiar el nombre y el email, qué juegos se pueden elegir
// como favorito, tus guardados y tus votos, el nombre del archivo de DESCARGAR MIS DATOS, la palabra de BORRAR MI CUENTA y el aviso de cada motivo.
// Puro: sin pantalla, red, reloj ni almacenamiento. Lo usan biblioteca/cuenta-casos.js (los casos de uso) y la pantalla (cuenta-web.js y sus pestañas).
// Las caras son las de biblioteca/caras-cuenta.js (CARAS_CUENTA), que se le pasan: así se prueba con node:test sin navegador.
'use strict';
const CUENTA_PERFIL = (() => {
  const PESTANAS = Object.freeze(['perfil', 'juegos', 'ajustes']);
  const CARA_POR_DEFECTO = 'bunny';
  const PALABRA_BORRAR = 'BORRAR';
  const texto = v => (typeof v === 'string' ? v : '');

  // el perfil que da el servidor (perfil_leer: {nombre, cara, juego} o null), siempre con las tres claves y congelado
  const perfil = datos => {
    const d = datos && typeof datos === 'object' ? datos : {};
    return Object.freeze({ nombre: texto(d.nombre), cara: texto(d.cara), juego: texto(d.juego) });
  };
  const VACIO = perfil(null);
  const conCambio = (p, cambio) => perfil({ ...p, ...cambio });
  const pestana = p => (PESTANAS.includes(p) ? p : 'perfil');

  // qué cara se enseña: la elegida si tiene imagen; si no, la foto de Google (solo https); si no, la de por defecto. raiz: '' en la portada, '../' en las demás
  function caraVisible({ cara, foto } = {}, caras, raiz = '') {
    if (caras.vale(cara)) return Object.freeze({ tipo: 'cara', id: cara, src: caras.ruta(cara, raiz) });
    if (/^https:\/\//.test(texto(foto))) return Object.freeze({ tipo: 'foto', id: '', src: foto });
    return Object.freeze({ tipo: 'defecto', id: '', src: caras.ruta(CARA_POR_DEFECTO, raiz) });
  }
  // la pestaña de grupo que se abre primero: la de la cara elegida, o la primera
  function grupoInicial(cara, caras) {
    const g = caras.vale(cara) ? caras.partes(cara)[0] : '';
    return caras.grupos.some(x => x.grupo === g) ? g : caras.grupos[0].grupo;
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

  // los juegos que se pueden elegir: las tarjetas de la biblioteca que llevan a games/<id>/ ({ tarjeta, nombre, jugar }), sin repetir
  function juegosDeBiblioteca(tarjetas) {
    const vistos = new Set(), out = [];
    for (const t of tarjetas || []) {
      const m = /^games\/([a-z0-9-]{1,40})\/$/.exec(texto(t.jugar));
      if (!m || vistos.has(m[1])) continue;
      vistos.add(m[1]); out.push(Object.freeze({ id: m[1], tarjeta: texto(t.tarjeta), nombre: texto(t.nombre), jugar: t.jugar, ...(t.captura ? { captura: texto(t.captura) } : {}) }));
    }
    return Object.freeze(out);
  }
  // el juego favorito del perfil, si sigue en la biblioteca (si se quitó la carpeta, nada)
  const juegoElegido = (p, juegos) => (juegos || []).find(j => j.id === texto(p && p.juego)) || null;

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
    juego_no_vale: 'Ese juego no vale. Elige otro.',
    nombre_corto: NOMBRE.AVISOS.nombre_corto, nombre_no_vale: NOMBRE.AVISOS.nombre_no_vale,   // los del nombre, de core (tarea 787)
    nombre_espera: NOMBRE.AVISOS.nombre_espera, no_disponible: NOMBRE.AVISOS.no_disponible,   // {f}: el día (lo pone la pantalla)
    email_mal: 'Ese email no parece bien escrito',
    email_igual: 'Ese ya es tu email.',
    email_espera: 'Podrás cambiar el email desde {f}.',   // {f}: el día (lo pone la pantalla)
    sin_confirmar: 'Escribe {p} para confirmar.',   // {p}: la palabra, ya traducida (la pone la pantalla)
    red: 'No ha salido bien: {m}',
  });
  const aviso = motivo => AVISOS[motivo] || AVISOS.red;

  const reglas = Object.freeze({ PESTANAS, CARA_POR_DEFECTO, PALABRA_BORRAR, AVISOS, VACIO, perfil, conCambio, pestana, caraVisible, grupoInicial, nombrePersonaje,
    limpiarNombre, motivoDelNombre, esperaDelNombre, limpiarEmail, emailSeCambia, confirmaBorrar, archivoDatos, juegosDeBiblioteca, juegoElegido, misJuegos, seguirJugando, carasDeEntrada, aviso });
  if (typeof module !== 'undefined') module.exports = reglas;
  return reglas;
})();
