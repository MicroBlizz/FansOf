// Fans Of · /gestion · INICIO (tarea 1042), dominio: el marcador de la publicación diaria automática.
// Sin red, reloj ni DOM: recibe lo que devuelve gestion_publicacion ({ ahora, pasada, publicada }, o null si la lectura falló) y el build.json de la
// release ({ canal, hash, fecha }, o null). «Hace cuánto», «hoy» y «ayer» salen de `ahora`, la hora de la base, y se cuentan en hora de Madrid.
'use strict';
const GESTION_INICIO_PUBLICACION = (() => {
  const LIMITE_HORAS = 24;   // pasa a las 8:34 y a las 17:04 de Madrid (con Yoshi apagado, hasta 6 h después): un día sin pasada es que algo falla
  const HORA = 3600000;
  const TURNOS = { manana: 'mañana (8:34)', tarde: 'tarde (17:04)', mano: 'a mano' };
  const RESULTADOS = { publicada: 'Publicó', nada: 'No había nada nuevo', parada: 'Parada', rota: 'Fallo' };
  const PROBLEMAS = { parada: 'La publicación diaria se ha parado', rota: 'La publicación diaria ha fallado' };
  const REGISTRO = 'https://github.com/MicroBlizz/FansOf-dev/actions/runs/';
  const EN_MADRID = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

  function partes(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return null;
    return Object.fromEntries(EN_MADRID.formatToParts(t).map(x => [x.type, x.value]));
  }
  const dia = p => Date.UTC(+p.year, +p.month - 1, +p.day) / (24 * HORA);

  /** «hoy 8:41», «ayer 17:10» o «el 27-12 8:40» (sin `ahora`, siempre la fecha). Vacío si no hay fecha. */
  function cuando(iso, ahora) {
    const p = iso ? partes(iso) : null;
    if (!p) return '';
    const hora = Number(p.hour) + ':' + p.minute, hoy = ahora ? partes(ahora) : null;
    const hace = hoy ? dia(hoy) - dia(p) : null;
    if (hace === 0) return 'hoy ' + hora;
    return hace === 1 ? 'ayer ' + hora : 'el ' + p.day + '-' + p.month + ' ' + hora;
  }

  const mismoCommit = (a, b) => !!a && !!b && (a.startsWith(b) || b.startsWith(a));
  /** «ALFA b2156 · bfbd3dc» si la web sirve el commit de la última que publicó y tuvo alfa; si no, solo el hash. Vacío sin build.json. */
  function version(web, publicada) {
    if (!web || !web.hash) return '';
    const hash = String(web.hash);
    return publicada && publicada.alfa && mismoCommit(hash, publicada.commit) ? 'ALFA b' + publicada.alfa + ' · ' + hash : hash;
  }
  function release(web, publicada, ahora) {
    const v = version(web, publicada);
    if (!v) return 'no se ha podido leer';
    const fecha = cuando(web.fecha, ahora);
    return fecha ? v + ', de ' + fecha : v;
  }

  const avisosDe = pasada => (Array.isArray(pasada.avisos) ? pasada.avisos.map(String) : []);
  const cuantosAvisos = n => (n ? n + ' ' + (n === 1 ? 'aviso' : 'avisos') : '');
  const horasDesde = (ahora, antes) => (Date.parse(ahora) - Date.parse(antes)) / HORA;

  // Lo que dice el marcador según la última pasada: { tono, titulo, dice } (`dice`: lo propio de ese estado)
  function estado(pasada, ahora) {
    const horas = horasDesde(ahora, pasada.apuntada);
    if (horas > LIMITE_HORAS) return { tono: 'mal', titulo: 'La publicación diaria no ha pasado', dice: 'Hace ' + Math.floor(horas) + ' h de la última' };
    if (pasada.estado === 'publicada' || pasada.estado === 'nada') {
      return { tono: 'bien', titulo: 'Publicación diaria · Va bien', dice: pasada.estado === 'nada' ? 'No había nada nuevo' : 'Publicó' };
    }
    return { tono: 'mal', titulo: PROBLEMAS[pasada.estado] || 'La publicación diaria va mal', dice: pasada.motivo || '' };
  }

  const unir = l => l.filter(Boolean).join(' · ');

  /** El marcador: { tono: 'bien' | 'mal' | 'neutro', titulo, detalle, abre } (`abre`: hay una pasada que enseñar en el detalle). */
  function marcador(lectura, web) {
    if (!lectura) return { tono: 'neutro', titulo: 'Publicación diaria: no se ha podido leer', detalle: 'Web: ' + release(web, null, null), abre: false };
    const { ahora, pasada, publicada } = lectura;
    const sirve = 'Web: ' + release(web, publicada, ahora);
    if (!pasada) return { tono: 'neutro', titulo: 'Aún no ha habido ninguna pasada', detalle: unir(['Publicación diaria', sirve]), abre: false };
    const e = estado(pasada, ahora);
    return { tono: e.tono, titulo: e.titulo, abre: true,
      detalle: unir([e.dice, 'Última pasada ' + cuando(pasada.apuntada, ahora), sirve, cuantosAvisos(avisosDe(pasada).length)]) };
  }

  const registro = id => (/^[1-9]\d*$/.test(String(id)) ? REGISTRO + id : '');

  const resumenPasada = (p, ahora) => ({ turno: TURNOS[p.turno] || String(p.turno || ''), cuando: cuando(p.apuntada, ahora),
    resultado: RESULTADOS[p.estado] || String(p.estado || ''), motivo: p.motivo || '', avisos: avisosDe(p), registro: registro(p.ejecucion) });
  const resumenPublicada = (p, ahora) => ({ cuando: cuando(p.apuntada, ahora), commit: String(p.commit || '').slice(0, 7), alfa: p.alfa || null,
    registro: registro(p.ejecucion) });

  /** Lo que enseña el detalle, o null si no hay pasada. */
  function detalle(lectura, web) {
    if (!lectura || !lectura.pasada) return null;
    const { ahora, pasada, publicada } = lectura;
    return { pasada: resumenPasada(pasada, ahora), publicada: publicada ? resumenPublicada(publicada, ahora) : null, web: release(web, publicada, ahora) };
  }

  const LOCALES = ['localhost', '127.0.0.1', '[::1]'];   // en local no hay build.json (como en web/pie.js)
  /** La dirección del build.json de la release (vacía en local): el de la raíz de la web, también cuando /gestion se abre desde la alfa (/alfa/gestion/). */
  const rutaBuild = pagina => (LOCALES.includes(new URL(pagina).hostname) ? '' : new URL('../build.json', pagina).href.replace(/\/alfa\/build\.json$/, '/build.json'));

  return { marcador, detalle, cuando, version, rutaBuild };
})();
if (typeof module !== 'undefined') module.exports = GESTION_INICIO_PUBLICACION;
