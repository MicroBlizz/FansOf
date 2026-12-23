// Fans Of · /gestion · INICIO (tarea 713, ADR 360), dominio: el aviso de la ronda diaria de navegadores viejos.
// Sin red, reloj ni DOM: recibe lo que devuelve gestion_navegadores_ronda ({ ahora, ronda }, o null si la lectura falló; la hora es la de la base)
// y devuelve la tarjeta { id, grupo, n, marca, titulo, detalle, ir, abre } o null si no hay nada que avisar (una noche limpia no enseña nada).
// `abre` es true cuando hay un detalle que enseñar (ver `detalle`); `marca` es el signo que sustituye al número en los avisos sin cuenta.
'use strict';
const GESTION_INICIO_NAVEGADORES = (() => {
  const LIMITE_HORAS = 36;   // la ronda sale entre las 09:00 y las 21:00 UTC, según se encienda Yoshi (ADR 445): pasado eso, hoy ya no hay
  const HORA = 3600000;
  const AVISO = { id: 'navegadores', grupo: 'tuyo', ir: null };

  const horasDesde = (ahora, antes) => Math.floor((Date.parse(ahora) - Date.parse(antes)) / HORA);
  const cuenta = f => f.conocido == null && !f.tambien_actual && !f.reintento;
  const cuentan = ronda => (ronda.fallos || []).filter(cuenta);
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);

  // 'chromium-90' → { familia: 'Chromium', version: '90' }
  function navegador(id) {
    const [, fam, ver] = /^(.*?)(?:-([^-]*))?$/.exec(String(id));
    return { familia: fam.charAt(0).toUpperCase() + fam.slice(1), version: ver || '' };
  }
  const nombreNavegador = id => { const n = navegador(id); return n.version ? n.familia + ' ' + n.version : n.familia; };
  // 'games/rouflage' → su nombre para la gente; 'portada' → 'Portada'
  const nombrePagina = (pagina, nombre) => (pagina === 'portada' ? 'Portada' : nombre(String(pagina).replace(/^games\//, '')));
  // [79, 90] → «79 y 90»; [79, 80, 90] → «79, 80 y 90»
  const unir = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]);

  // «Rouflage en Chromium 79 y 90 · Pop en Chromium 109»
  function resumenFallos(lista, nombre) {
    const porPagina = new Map();
    lista.forEach(f => {
      const n = navegador(f.navegador), fams = porPagina.get(f.pagina) || new Map();
      fams.set(n.familia, (fams.get(n.familia) || []).concat(n.version));
      porPagina.set(f.pagina, fams);
    });
    return [...porPagina].map(([pagina, fams]) => nombrePagina(pagina, nombre) + ' en '
      + [...fams].map(([fam, vs]) => (fam + ' ' + unir([...new Set(vs)])).trim()).join(', ')).join(' · ');
  }

  const sinHacer = (lectura, ronda) => ({ ...AVISO, n: 1, marca: '!', titulo: 'La ronda de navegadores viejos no se ha hecho',
    detalle: ronda ? 'Última: hace ' + horasDesde(lectura.ahora, ronda.apuntada) + ' h' : 'Nunca', abre: !!ronda });
  const rota = ronda => ({ ...AVISO, n: 1, marca: '!', titulo: 'La ronda de navegadores viejos no ha podido terminar', detalle: ronda.motivo_rota || '', abre: true });
  const conFallos = (lista, nombre) => ({ ...AVISO, n: lista.length, titulo: 'Navegadores viejos: ' + plural(lista.length, 'fallo', 'fallos'),
    detalle: resumenFallos(lista, nombre), abre: true });
  const ilegible = { ...AVISO, n: null, titulo: 'Ronda de navegadores viejos', detalle: 'No se ha podido leer', abre: false };

  /** La tarjeta que toca, o null. `lectura`: { ahora, ronda } (null si falló); `nombre(juego)`: su nombre para la gente. */
  function tarjeta(lectura, nombre) {
    if (!lectura) return ilegible;
    const ronda = lectura.ronda, nom = nombre || (j => j);
    if (!ronda || horasDesde(lectura.ahora, ronda.apuntada) > LIMITE_HORAS) return sinHacer(lectura, ronda);
    if (ronda.estado === 'rota') return rota(ronda);
    const lista = cuentan(ronda);
    return lista.length ? conFallos(lista, nom) : null;
  }

  /** Lo que enseña el detalle: cuándo y qué commit, el motivo si salió rota y los fallos que cuentan con su navegador, motivos y captura. */
  function detalle(lectura, nombre) {
    const ronda = lectura && lectura.ronda, nom = nombre || (j => j);
    if (!ronda) return null;
    return { apuntada: ronda.apuntada, commit: ronda.commit || '', estado: ronda.estado, motivoRota: ronda.motivo_rota || '',
      fallos: cuentan(ronda).map(f => ({ pagina: nombrePagina(f.pagina, nom), navegador: nombreNavegador(f.navegador),
        motivos: f.motivos || [], captura: f.captura || null })),
      // los que fallaron y salieron bien al reintentar: no cuentan, se enseñan aparte
      reintentos: (ronda.fallos || []).filter(f => f.reintento).map(f => ({ pagina: nombrePagina(f.pagina, nom), navegador: nombreNavegador(f.navegador), motivos: f.motivos || [] })) };
  }
  return { tarjeta, detalle, resumenFallos, nombreNavegador };
})();
if (typeof module !== 'undefined') module.exports = GESTION_INICIO_NAVEGADORES;
