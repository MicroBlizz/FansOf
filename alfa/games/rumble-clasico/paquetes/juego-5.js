// Fans Of · paquete games/rumble-clasico/paquetes/juego-5.js (construir, ADR 276): 16 archivos; la tabla de líneas va en games/rumble-clasico/paquetes/juego-5.js.lineas.json
// Fans of Rumble · PvP: la red del servidor (Supabase): cola, sala, un RPC por turno y cierre con puntos
'use strict';
/* Usa las funciones de la base de datos pvp_buscar, pvp_estado, pvp_salir, pvp_jugar, pvp_cerrar y pvp_clasificacion (contrato en PLAN-CUENTAS.md, punto 9).
   Cumple la interfaz de 19d-pvp-red.js: buscar(modo, equipo, aviso) → { cancelar() }. El servidor guarda y valida el equipo (mazo, niveles, estrellas, objetos) y da la semilla:
   los equipos con los que se juega salen de lo que devuelve pvp_estado, nunca de lo que diga el otro cliente. */
// retardo: turnos de margen de red. En desarrollo se elige en la pantalla de PvP (guarda fansof-pvp-d) (los DOS jugadores el mismo; si no, la partida se anula)
const pvpRetardo = () => { let d = 0; try { d = NUCLEO.desarrollo ? +localStorage.getItem('fansof-pvp-d') : 0; } catch (e) { /* sin guardar */ } return d >= 1 && d <= 10 ? d : PVP_SRV.retardo; };
const PVP_SRV = { retardo: 5, turnoMs: 200, sondeoMs: 1500, cierreMs: 5000 };   // cada cuánto se habla con el servidor mientras se juega · se espera una sala · se pregunta por el cierre

const pvpErrorTexto = e => {
  const m = String((e && e.message) || e);
  if (ENERGIA.esError(e)) { ENERGIA.cargar().then(() => ENERGIA.avisoSin()); return ENERGIA.textoSin(); }
  return /cuenta_no_vinculada/.test(m) ? 'Para jugar PvP necesitas vincular tu cuenta (Opciones → Cuenta)' : /sin_sesion|refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego (una cuenta por navegador o perfil)'
    : /mazo_no_valido/.test(m) ? 'Tu mazo no vale para el PvP' : /objeto_no_es_tuyo/.test(m) ? 'Llevas un objeto que no está en tu cuenta' : /sala_no_valida/.test(m) ? 'La sala ya no existe'
    : /demasiadas_jugadas/.test(m) ? 'Demasiadas jugadas seguidas' : 'Necesitas conexión para jugar PvP';
};
const pvpFacDeMazo = mazo => { for (const c of mazo) { const f = FACTION_ORDER.find(x => FACTIONS[x].leader === c.c); if (f) return f; } return (FACTION_ORDER.find(x => mazo.every(c => FACTIONS[x].units.includes(c.c) || (FACTIONS[x].gacha || []).includes(c.c) || FACTIONS[x].leader === c.c))) || ''; };
// lo que devuelve el servidor (mazo [{c, n, st}] y equipo [{s, u, t, o, q}]) → el equipo que entiende el motor
function pvpEquipoDeServidor(mazo, equipo) {
  const fac = pvpFacDeMazo(mazo), F = FACTIONS[fac] || {}, eq = { fac, deck: [], lvl: {}, stars: {}, ab: {}, equip: {}, modo: (equipo && equipo.length) ? 'salvaje' : 'estandar' };
  for (const c of mazo) { if (c.c !== F.leader) eq.deck.push(c.c); eq.lvl[c.c] = c.n || 1; if (c.st) eq.stars[c.c] = c.st; }
  for (const it of equipo || []) {   // la clave es ab_<carta> o eq_<ranura>; el tipo lo pone el servidor (t)
    const x = { k: it.t === 'ab' ? 'ab' : 'eq', id: it.o, q: (it.q || []).slice() };
    if (x.k === 'ab') eq.ab[String(it.s).replace(/^ab_/, '')] = x; else eq.equip[String(it.s).replace(/^eq_/, '')] = x;
  }
  return eq;
}
// jugada de motor → trozo corto para el servidor (menos de 200 caracteres) y al revés
const pvpAServidor = m => (m.t === 'rendir' ? { v: VERSION, t: Math.floor(SIM.tick / PVP.T), r: 1 } : { v: VERSION, d: PVP.D, t: m.turno, k: m.tick, h: m.h, p: m.partes, c: m.cmds.map(c => [c.slot, c.key, c.x, c.y]), ...(m.f ? { f: m.f } : {}) });
const pvpDeServidor = (d, equipo) => d.r ? { t: 'rendir' } : ({ t: 't', turno: d.t, tick: d.k, h: d.h, f: d.f, cmds: (d.c || []).map(c => ({ team: equipo, slot: c[0], key: c[1], x: c[2], y: c[3] })) });

PVPNET.redes.servidor = {
  nombre: 'Servidor',
  disponible: () => typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.invitado,
  buscar(modo, equipo, aviso) {
    let activo = true, tic = null, sala = null, error = e => { activo = false; clearTimeout(tic); PVP_SRV.ultimo = 'ERROR ' + String((e && e.message) || e).slice(0, 160); toast(pvpErrorTexto(e), true); if (typeof pvpPinta === 'function') { PVP_UI.busca = null; clearInterval(PVP_UI.tic); pvpPinta(); } };
    const F = FACTIONS[equipo.fac], uid = {};   // el servidor comprueba que cada objeto sea tuyo: se manda el identificador de la copia, no lo que hace
    if (modo === 'salvaje') { const E = SAVE.equip[equipo.fac] || {}; for (const s in E) if (E[s]) uid['eq_' + s] = E[s]; for (const k of equipo.deck.concat(F.leader)) if (SAVE.abEquip[k]) uid['ab_' + k] = SAVE.abEquip[k]; }   // claves libres: ab_<carta> y eq_<ranura>
    const mazo = equipo.deck.concat(F.leader);
    const sondeo = async () => {
      if (!activo) return;
      try {
        const nom = sondeo.primera ? 'pvp_estado' : 'pvp_buscar';
        const r = await (sondeo.primera ? CUENTA.rpc('pvp_estado', {}) : CUENTA.rpc('pvp_buscar', { p_juego: AJUSTES.id, p_modo: modo, p_mazo: mazo, p_equipo: uid }));
        sondeo.primera = true; PVP_SRV.ultimo = nom + ' → ' + JSON.stringify(r).slice(0, 140);   // para ver qué responde el servidor (en desarrollo se enseña en la pantalla de buscar rival)
        if (!activo) return;
        const salaId = r && (r.sala || (r.estado && r.estado.sala));
        if (salaId) { await empieza(r.lado ? r : await CUENTA.rpc('pvp_estado', {})); return; }
        tic = setTimeout(sondeo, PVP_SRV.sondeoMs);
      } catch (e) { error(e); }
    };
    const empieza = async st => {
      if (!activo || !st || !st.sala) return;
      activo = false; sala = st.sala;
      const seat = st.lado === 'a' ? 'p' : 'e', equipos = { p: pvpEquipoDeServidor(st.mazo_a || [], st.equipo_a), e: pvpEquipoDeServidor(st.mazo_b || [], st.equipo_b) };
      let desde = 0, cola = [], ultimaH = null, vivo = true, cerrando = false, enVuelo = 0, ultimaLlamada = 0, temporizador = null;
      // UNA llamada a la vez (si van varias a la vez, el servidor les da el mismo número de orden y falla con «duplicate key … pvp_jugadas_pkey»). Cada turno sale en cuanto está listo;
      // en cuanto vuelve una respuesta, si hay algo en cola se manda ya, y si no, se pregunta cada 250 ms por lo del rival.
      const bucle = async () => {
        if (!vivo || enVuelo >= 1) return;
        enVuelo++; ultimaLlamada = Date.now();
        const items = cola.splice(0, 20), ult = items.length ? items[items.length - 1] : null; if (ult && ult.h) ultimaH = { k: ult.k, h: ult.h };
        try {
          const tr0 = performance.now();
          const r = await CUENTA.rpc('pvp_jugar', { p_sala: sala, p_jugadas: items.map(({ n, ...it }) => it), p_desde: desde, p_tick_huella: ultimaH ? ultimaH.k : null, p_huella: ultimaH ? parseInt(ultimaH.h, 16) : null });
          const dtr = performance.now() - tr0; PVP.rtt = PVP.rtt ? PVP.rtt * 0.8 + dtr * 0.2 : dtr; PVP.rttMax = Math.max(PVP.rttMax || 0, dtr); PVP.llamadas = (PVP.llamadas || 0) + 1;   // lo que tarda cada llamada al servidor (se ve en desarrollo)
          for (const x of (r && r.rival) || []) { if (x.s > desde) desde = x.s; if (x.d.v !== VERSION) { PVP.error = 'version'; pvpEstado('error'); continue; } if (x.d.d != null && x.d.d !== PVP.D) { PVP.error = 'retardo'; pvpEstado('error'); continue; } pvpRecibir(pvpDeServidor(x.d, seat === 'p' ? 'e' : 'p')); }   // otra versión del juego = otra simulación: no se puede seguir
          if (r && r.desync) pvpEstado('desync');
        } catch (e) {   // sin conexión: se repite; el motor avisa de la espera y, al final, del abandono
          PVP.fallos = (PVP.fallos || 0) + 1; PVP.ultimoError = String((e && e.message) || e).slice(0, 80);
          if (/duplicate key|pvp_jugadas_pkey/i.test(PVP.ultimoError)) items.length = 0;   // el servidor ya tiene esos mensajes (la respuesta se perdió): no se mandan otra vez
          for (const it of items) it.n = (it.n || 0) + 1;
          cola.unshift(...items.filter(it => it.n < 8));   // un mensaje que el servidor rechaza una y otra vez se descarta, para que no bloquee a los demás
        }
        enVuelo--;
        if (vivo && cola.length) bucle();   // lo que se ha encolado mientras esperábamos sale ya
      };
      // cerrar la partida: ganador ('p' o 'e' del motor) → el servidor decide los puntos; si el rival aún no ha cerrado se vuelve a preguntar
      const cerrar = async (ganadorEquipo, huella, alResultado, stats) => {
        if (cerrando) return; cerrando = true; vivo = false; clearInterval(temporizador);
        if (stats) CUENTA.rpc('pvp_anotar', { p_sala: sala, p_stats: stats }).catch(() => { /* son solo cifras para curiosear */ });
        const g = ganadorEquipo === 'p' ? 'a' : 'b';
        for (let i = 0; i < 30; i++) {
          try { const r = await CUENTA.rpc('pvp_cerrar', { p_sala: sala, p_ganador: g, p_huella: typeof huella === 'string' ? parseInt(huella, 16) : huella }); if (alResultado) alResultado(r); if (r && r.estado !== 'esperando') return; } catch (e) { if (alResultado) alResultado({ error: pvpErrorTexto(e) }); return; }
          await new Promise(res => setTimeout(res, PVP_SRV.cierreMs));
        }
      };
      aviso({ retardo: pvpRetardo(), seat, seed: st.semilla, equipos, rival: { nombre: st.rival || st.nombre_rival || 'Rival', look: st.rival_look || null }, red: { enviar: m => { cola.push(pvpAServidor(m)); bucle(); } }, cerrar, parar: () => { vivo = false; clearInterval(temporizador); } });
      bucle(); temporizador = setInterval(() => { if (Date.now() - ultimaLlamada >= 250) bucle(); }, 100);
    };
    // v0.9.110: antes de entrar en la cola se sube la partida a la nube, para que el rival vea tu marco y tu título de ahora (el servidor los lee de ahí)
    Promise.resolve(CUENTA.sincronizar && CUENTA.sincronizar(false)).catch(() => { /* sin nube: el rival ve lo último que se subió */ }).then(sondeo);
    return { cancelar() { activo = false; clearTimeout(tic); if (!sala) CUENTA.rpc('pvp_salir', {}).catch(() => { /* ya no estaba en la cola */ }); } };
  },
  async resumen() { return CUENTA.rpc('pvp_resumen', {}); },   // partidas, unidades caídas, hechizos y CAOS de la última hora
  async temporada() { return CUENTA.rpc('pvp_temporada', {}); },   // {id, nombre, inicio} de la temporada activa (Alpha, Beta…)
  async clasificacion(modo) { return CUENTA.rpc('pvp_clasificacion', { p_juego: AJUSTES.id, p_modo: modo }); },
};

;
// Fans of Rumble · las pestañas del Salón de la Fama (la pantalla es común: core/js/clasificacion.js)
'use strict';
// La pestaña del PvP enseña la clasificación del PvP con esto a true (9-10-2026: el PvP ya está abierto). El cartel EN CONSTRUCCIÓN
// vive ahora en la pestaña Clanes (decisión de Daniel: el cartel se queda), que sigue en obras hasta que haya clanes.
const SALON_PVP = true;
// Colores de cada dificultad, los mismos que sus pestañas en la campaña. extra = la dificultad más alta con estrellas (1 Fácil … 5 Mítica).
const SALON_DIF = { 1: ['f', '#1f9a5a'], 2: ['n', '#5b3a8f'], 3: ['h', '#c0283d'], 4: ['x', '#c4621f'], 5: ['m', '#7a2fd6'] };
const salonDif = n => { const D = SALON_DIF[n]; if (!D || !CDIFF[D[0]]) return ''; return `Máximo: <span class="salon-dif" style="background:${D[1]}">${CDIFF[D[0]].name.toUpperCase()}</span>`; };

// Mítica semanal (js/10d-mitica-semanal.js): una pestaña con tres vistas (esta semana, la pasada y la suma de todas). La vista se elige con
// los botones que van dentro de su explicación; al cambiarla se olvida lo cargado para que el Salón la pida de nuevo.
const MIT_VISTAS = [
  { id: 'mitica', nombre: 'Esta semana', explica: 'Estrellas de la Mítica ganadas esta semana. Cada lunes vuelven a 0: los 10 primeros se llevan un título.', vacio: 'Gana una estrella en la Mítica esta semana para entrar.' },
  { id: 'mitica_pasada', nombre: 'Semana pasada', explica: 'Así quedó la semana pasada. Los 10 primeros ya tienen su título en el armario.', vacio: 'La semana pasada no ganaste estrellas en la Mítica.' },
  { id: 'mitica_total', nombre: 'De siempre', explica: 'Todas las estrellas de la Mítica semanal, sumando todas las semanas.', vacio: 'Gana tu primera estrella en la Mítica para entrar.' },
];
let mitVista = 'mitica';
const mitV = () => MIT_VISTAS.find(v => v.id === mitVista) || MIT_VISTAS[0];
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-mitv]'); if (!b || b.dataset.mitv === mitVista) return;
  play('select'); mitVista = b.dataset.mitv; delete SALON_UI.cache.mitica; salonPinta(); $('#salon-list').scrollTop = 0;
});

const SALON = {
  pestanas: [
    { id: 'campana', nombre: 'Campaña', tabla: 'campana', icono: STAR_SVG, unidad: 'estrellas',
      explica: 'Quién tiene más estrellas de campaña, sumando todas las dificultades. Si empatan, gana quien haya superado la más difícil.',
      vacio: 'Gana tu primera estrella en la campaña para entrar.',
      info: r => salonDif(r.extra) },
    { id: 'mitica', nombre: 'Mítica', icono: STAR_SVG, unidad: 'estrellas',
      get explica() { return `${mitV().explica}<span class="mit-vistas">${MIT_VISTAS.map(v => `<button type="button" data-mitv="${v.id}" aria-pressed="${v.id === mitVista}">${v.nombre}</button>`).join('')}</span>`; },
      get vacio() { return mitV().vacio; },
      cargar: async () => {
        if (typeof CUENTA === 'undefined' || !CUENTA.activa) throw new Error('sin_nube');
        return CUENTA.rpc('clasificacion', { p_juego: AJUSTES.id, p_tabla: mitVista });
      },
      info: r => mitVista === 'mitica_total' ? (r.extra === 1 ? '1 semana' : `${fmt(r.extra)} semanas`) : (r.extra === 1 ? '1 nivel' : `${fmt(r.extra)} niveles`) },
    { id: 'poder', nombre: 'Poder', tabla: 'poder', icono: FLAME_SVG, unidad: 'poder',
      explica: 'Poder es la suma de los niveles de todos tus personajes. Cada mejora te sube en el Salón.',
      vacio: 'Mejora un personaje para entrar.',
      info: r => r.extra === 1 ? '1 personaje mejorado' : `${fmt(r.extra)} personajes mejorados` },
    { id: 'pvp', nombre: 'Copas PvP', icono: CROWN_SVG, unidad: 'copas',
      explica: 'Copas del PvP (modo Estándar): ganas contra gente de verdad y subes; pierdes y bajas.',
      vacio: 'Juega una partida de PvP para entrar.',
      obras: () => !SALON_PVP,
      // cuando se abra el PvP, la lista sale de su propia clasificación (modo Estándar)
      cargar: async () => {
        if (typeof CUENTA === 'undefined' || !CUENTA.activa) throw new Error('sin_nube');
        const l = (await PVPNET.redes.servidor.clasificacion('estandar')) || [];
        const lista = l.map((r, i) => ({ puesto: i + 1, nombre: r.nombre, avatar: r.avatar || (r.look && r.look.avatar), fac: r.fac || (r.look && r.look.fac), look: r.look || null, valor: r.puntos, extra: r.jugadas, yo: !!r.yo }));   // look: marco y título (v0.9.110)
        return { lista, yo: lista.find(r => r.yo) || null, total: lista.length };
      },
      info: r => r.extra === 1 ? '1 partida' : `${fmt(r.extra)} partidas` },
    { id: 'clanes', nombre: 'Clanes', icono: CROWN_SVG, unidad: '',
      explica: 'Aquí irán los clanes: juntaos con otros fans y subid juntos en el Salón.',
      obras: () => true },
  ],
};

;
// Fans Of · SALÓN DE LA FAMA: la clasificación mundial de cada juego (pantalla común).
//
// Cada juego que lo quiera carga, en este orden, su js/clasificacion.js (que define SALON) y este archivo. La pantalla la crea este archivo:
// el juego solo pone un botón con data-salon en su menú. Los datos salen de la función clasificacion(p_juego, p_tabla) del servidor
// (servidor/20-clasificacion.sql), que solo cuenta lo que el servidor sabe de verdad: nada de lo que diga el móvil.
//
// SALON = { pestanas: [ {
//   id, nombre,                    // la pestaña
//   tabla      'campana' | 'poder' // la clasificación del servidor (o cargar: async () => ({ lista, yo, total }) si sale de otro sitio)
//   explica, vacio, unidad, icono  // el texto de arriba · el de abajo si aún no estás · lo que se cuenta («estrellas») · su icono (SVG)
//   info(r)                        // la línea pequeña bajo el nombre (HTML)
//   obras()                        // true → en vez de la lista sale el cartel EN CONSTRUCCIÓN, con las excusas de SALON_EXCUSAS
// } ], retrato(r) }                // opcional: qué personaje dibujar para una fila (si no, su retrato o el líder de su facción)
//
// Tu puesto en el menú: un elemento con data-salon-puesto (dentro del botón data-salon) dice «Tu puesto: 4.º» con el mejor puesto que
// tengas en cualquier pestaña, y el botón abre esa pestaña. Se pide al volver al menú (como mucho una vez por minuto: SALON_ESPERA).
'use strict';
const SALON_EXCUSAS = [
  'Para acelerar las obras hemos tomado una decisión valiente: despedir al equipo que hacía las obras.',
  'Fecha de apertura: Pronto™. Es el mismo Pronto™ que prometimos en 2019, pero ahora con más sinergias.',
  'Puedes reservar tu primer puesto por solo 19,99 €. No te garantiza nada, pero te da una sensación muy agradable.',
  'Nuestros mejores ingenieros están trabajando en ello. Bueno, uno. Es el becario. Está de vacaciones.',
  'Esta sección ha sido adquirida por Microblizz por 69.000 millones. Su único cambio: ahora tiene el logo más grande.',
  'Hemos encargado un estudio de 400 páginas para decidir de qué color pintar el cartel. Ha salido amarillo.',
  'Los premios ya están comprados. Los hemos guardado en una caja de botín: te tocarán con un 0,03 % de probabilidad.',
  'Hemos contratado a una consultora para acabar antes. Su primera recomendación: una reunión para planificar la siguiente reunión.',
  'Las obras van según lo previsto. Lo previsto era no acabar nunca.',
  'Para que esto abra antes, puedes comprar el Pase de Obras Premium. Incluye un casco amarillo (cosmético, no protege).',
  'El cartel ha costado más que todo lo que hay detrás. Prioridades.',
  'Retraso causado por factores externos: el becario ha encontrado otro trabajo. Con sueldo.',
  'Estamos escuchando a la comunidad. Y la comunidad pide que acabemos. Seguimos escuchando.',
  'Microblizz anuncia una versión remasterizada de esta obra. Es la misma, pero con el cartel en 4K.',
  'Toda la información sobre la apertura se dará en la MicroBlizzCon. Las entradas cuestan 300 €.',
];
const SALON_UI = { tab: '', cache: {}, frase: 0, pide: 0 };
const SALON_ESPERA = 60000;   // lo que dura en memoria una clasificación ya pedida (no se pregunta al servidor en cada toque)
const salonEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const salonTab = () => SALON.pestanas.find(p => p.id === SALON_UI.tab) || SALON.pestanas[0];

/* ---------- la pantalla (la crea este archivo: el juego no tiene que escribirla) ---------- */
(function salonMonta() {
  const s = document.createElement('section'); s.id = 'scr-salon'; s.className = 'screen top salon'; s.hidden = true;
  s.innerHTML = `<div class="scr-head"><button class="icon-btn back" aria-label="Volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2 class="h2 ol">SALÓN DE LA FAMA</h2></div>`
    + `<div class="tabs salon-tabs" role="group" aria-label="Clasificación"></div><p class="deck-sub salon-sub" id="salon-sub"></p>`
    + `<div class="scroll-list salon-list" id="salon-list"></div><div class="salon-pie" id="salon-pie"></div>`;
  const ref = document.querySelector('.screen'); ref.parentNode.insertBefore(s, ref);
  s.querySelector('.back').addEventListener('click', () => { play('select'); goHome(); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-salon]'); if (b) { play('select'); openSalon(b.dataset.salon || ''); } });
})();

function openSalon(tab) {
  if (tab && SALON.pestanas.some(p => p.id === tab)) SALON_UI.tab = tab;
  if (!SALON_UI.tab) SALON_UI.tab = SALON.pestanas[0].id;
  show('scr-salon'); salonPinta(); $('#salon-list').scrollTop = 0;
}

/* ---------- pedir los datos ---------- */
async function salonCarga(P) {
  const c = SALON_UI.cache[P.id]; if (c && Date.now() - c.t < SALON_ESPERA) return c.d;
  let d;
  if (P.cargar) d = await P.cargar();
  else {
    if (typeof CUENTA === 'undefined' || !CUENTA.activa) throw new Error('sin_nube');
    d = await CUENTA.rpc('clasificacion', { p_juego: AJUSTES.id, p_tabla: P.tabla });
  }
  d = { lista: (d && d.lista) || [], yo: (d && d.yo) || null, total: (d && d.total) || 0 };
  SALON_UI.cache[P.id] = { t: Date.now(), d }; return d;
}

/* ---------- pintar ---------- */
function salonPinta() {
  const P = salonTab(), obras = !!(P.obras && P.obras());
  $('#scr-salon .salon-tabs').innerHTML = SALON.pestanas.map(p => `<button class="tab ol" data-st="${p.id}" aria-pressed="${p.id === P.id}">${salonEsc(p.nombre)}${p.obras && p.obras() ? '<i class="salon-obra-chip">OBRAS</i>' : ''}</button>`).join('');
  for (const b of document.querySelectorAll('#scr-salon [data-st]')) b.onclick = () => { if (b.dataset.st === SALON_UI.tab) return; play('select'); SALON_UI.tab = b.dataset.st; salonPinta(); $('#salon-list').scrollTop = 0; };
  $('#salon-sub').innerHTML = P.explica || '';
  if (obras) { salonObras(); return; }
  const pide = ++SALON_UI.pide, L = $('#salon-list'), pie = $('#salon-pie');
  const cache = SALON_UI.cache[P.id];
  if (!cache) { L.innerHTML = salonEsperando(); pie.innerHTML = ''; }
  salonCarga(P).then(d => { if (pide === SALON_UI.pide && !$('#scr-salon').hidden) salonLista(P, d); })
    .catch(e => { if (pide === SALON_UI.pide) salonSinRed(e); });
}
function salonEsperando() {
  return `<div class="salon-cargando" role="status"><span class="salon-giro" aria-hidden="true"></span><b>Contando a los fans…</b><small>Microblizz está comprobando que nadie haya pagado por subir. Todavía.</small></div>`
    + '<div class="salon-hueco"></div>'.repeat(5);
}
function salonSinRed(e) {
  const nube = /sin_nube/.test(String(e && e.message));
  $('#salon-list').innerHTML = `<div class="salon-aviso"><b class="ol">${nube ? 'SIN CONEXIÓN' : 'NO SE HA PODIDO CARGAR'}</b><p>${nube ? 'El Salón de la Fama vive en los servidores de Microblizz y ahora mismo no los encontramos. Probablemente los estén vendiendo.' : 'Los servidores de Microblizz no responden. Han dicho que vuelven en cinco minutos, como siempre.'}</p><button class="btn-up ol" id="salon-otra">REINTENTAR</button></div>`;
  $('#salon-pie').innerHTML = '';
  $('#salon-otra').onclick = () => { play('select'); delete SALON_UI.cache[salonTab().id]; salonPinta(); };
}
function salonRetrato(r) {
  const vale = k => k && typeof ART !== 'undefined' && ART[k] && (TYPES[k] || TOPS[k]);
  if (SALON.retrato) { const k = SALON.retrato(r); if (vale(k)) return k; }
  if (vale(r.avatar)) return r.avatar;
  const F = FACTIONS[r.fac]; if (F && vale(F.leader)) return F.leader;
  const prim = FACTION_ORDER.map(f => FACTIONS[f] && FACTIONS[f].leader).find(vale);
  return prim || '';
}
const salonValor = (P, r) => `<span class="salon-val"><i aria-hidden="true">${P.icono || ''}</i><b class="ol">${fmt(r.valor)}</b><small>${salonEsc(P.unidad || '')}</small></span>`;
// v0.9.110: con marco y título si el juego tiene armario (el servidor manda r.look solo con lo que de verdad es suyo)
const salonConLook = r => r && r.look && typeof lookCanvas === 'function';
const salonCara = r => (salonConLook(r) ? `<span class="salon-cara lk">${lookCanvas(Object.assign({}, r.look, { avatar: salonRetrato(r) }), 46)}</span>` : `<span class="salon-cara"><canvas data-sr="${salonRetrato(r)}" aria-hidden="true"></canvas></span>`);
const salonTitulo = r => (salonConLook(r) && r.look.titulo && typeof tituloHtml === 'function' ? tituloHtml(r.look.titulo, 'salon-tt') : '');
function salonFila(P, r, mia) {
  return `<div class="salon-fila${r.yo ? ' yo' : ''}${mia ? ' mia' : ''}"><b class="salon-pos ol">${fmt(r.puesto)}</b>${salonCara(r)}`
    + `<span class="salon-quien"><b>${salonEsc(r.nombre)}${r.yo ? ' <em>(tú)</em>' : ''}</b>${salonTitulo(r)}<small>${P.info ? P.info(r) : ''}</small></span>${salonValor(P, r)}</div>`;
}
function salonPodio(P, top) {
  const sitio = [1, 0, 2].filter(i => top[i]);
  return `<div class="salon-podio">${sitio.map(i => { const r = top[i]; return `<div class="sp-col sp-${i + 1}${r.yo ? ' yo' : ''}">`
    + `${i === 0 ? `<span class="sp-corona" aria-hidden="true">${CROWN_SVG}</span>` : ''}<span class="sp-halo"><canvas data-sr="${salonRetrato(r)}" aria-hidden="true"></canvas></span>`
    + `<b class="sp-nom ol">${salonEsc(r.nombre)}</b>${salonTitulo(r)}<small class="sp-info">${P.info ? P.info(r) : ''}</small>`
    + `<div class="sp-base"><span class="sp-num ol">${i + 1}</span>${salonValor(P, r)}</div></div>`; }).join('')}</div>`;
}
function salonLista(P, d) {
  const L = $('#salon-list'), pie = $('#salon-pie'), top = d.lista.slice(0, 3), resto = d.lista.slice(3);
  if (!d.lista.length) L.innerHTML = `<div class="salon-aviso"><b class="ol">EL SALÓN ESTÁ VACÍO</b><p>Nadie ha entrado todavía. Es tu oportunidad de ser el número 1 sin tener que pagar a nadie.</p></div>`;
  else L.innerHTML = salonPodio(P, top) + resto.map(r => salonFila(P, r, false)).join('')
    + (d.total > d.lista.length ? `<p class="salon-mas">Y ${fmt(d.total - d.lista.length)} fans más intentándolo.</p>` : '');
  if (d.yo) pie.innerHTML = salonFila(P, d.yo, true);
  else pie.innerHTML = `<div class="salon-fila mia fuera"><span class="salon-quien"><b>Aún no estás en el Salón</b><small>${salonEsc(P.vacio || '')}</small></span></div>`;
  for (const cv of document.querySelectorAll('#scr-salon canvas[data-sr]')) if (cv.dataset.sr) { const big = cv.closest('.sp-halo'); drawArt(cv, cv.dataset.sr, big ? 74 : 40, big ? 68 : 36); }
  if (typeof pintaLooks === 'function') pintaLooks($('#scr-salon'));
}

/* ---------- la pestaña en obras ---------- */
function salonObras() {
  const E = (salonTab().excusas || SALON_EXCUSAS);
  SALON_UI.frase = SALON_UI.frase % E.length;
  const cono = '<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 2 L33 44 H7 Z" fill="#ff7a1a" style="stroke: var(--outline)" stroke-width="3" stroke-linejoin="round"/><path d="M14.5 20 H25.5 L27.8 28 H12.2 Z" fill="#fff6ea"/><rect x="2" y="43" width="36" height="7" rx="2" fill="#c4510a" style="stroke: var(--outline)" stroke-width="3"/></svg>';
  $('#salon-list').innerHTML = `<div class="salon-obras"><div class="so-cinta" aria-hidden="true"><span>PRÓXIMAMENTE™ · PRÓXIMAMENTE™ · PRÓXIMAMENTE™ · PRÓXIMAMENTE™</span></div>`
    + `<button class="so-cartel" id="so-cartel" aria-label="Otra excusa"><span class="so-tornillo"></span><span class="so-tornillo d"></span><b>EN CONSTRUCCIÓN</b><p id="so-frase">${salonEsc(E[SALON_UI.frase])}</p><small>Toca el cartel para otra excusa</small></button>`
    + `<div class="so-conos">${cono}${cono}${cono}</div><p class="so-firma">Obra patrocinada por Microblizz · Presupuesto: tres conos y un becario</p></div>`;
  $('#salon-pie').innerHTML = '';
  $('#so-cartel').onclick = () => {
    SALON_UI.frase = (SALON_UI.frase + 1) % E.length; play('select');
    const c = $('#so-cartel'); c.classList.remove('meneo'); void c.offsetWidth; c.classList.add('meneo');
    $('#so-frase').textContent = E[SALON_UI.frase];
  };
}

/* ---------- tu puesto en el botón del menú (motiva: si vas bajo, a jugar) ---------- */
let salonPuestoVez = 0;   // si se piden dos a la vez (al abrir el juego y al volver al menú), solo escribe la última
async function salonPuesto() {
  const vez = ++salonPuestoVez;
  const els = document.querySelectorAll('[data-salon-puesto]'); if (!els.length) return;
  if (typeof CUENTA === 'undefined' || !CUENTA.activa) return;   // sin nube: se queda «Los mejores fans»
  let mejor = null;
  for (const P of SALON.pestanas.filter(p => !(p.obras && p.obras()))) {
    try { const d = await salonCarga(P); if (d.yo && (!mejor || d.yo.puesto < mejor.puesto)) mejor = { puesto: d.yo.puesto, tab: P.id }; }
    catch (e) { /* esa pestaña no ha cargado: se miran las demás */ }
  }
  if (vez !== salonPuestoVez) return;
  for (const el of els) {
    el.textContent = mejor ? `Tu puesto: ${fmt(mejor.puesto)}.º` : '¡Aún no estás!';
    const b = el.closest('[data-salon]'); if (b) { b.dataset.salon = mejor ? mejor.tab : ''; b.classList.toggle('top3', !!mejor && mejor.puesto <= 3); }
  }
}
hook('pantalla', id => { if (id === 'scr-title') salonPuesto(); });
NUCLEO.alCargar(() => setTimeout(salonPuesto, 2500));   // al abrir el juego, cuando ya hay sesión en la nube y todo el código (ADR 093)

;
// Fans of Rumble · Campaña 3 (segunda parte): mecánicas de IAhorro y de Los Creadores, campos de sus jefes y tablas de dibujo
'use strict';
/* ---------- v0.9.23 ----------
   Va al final, antes del arranque, porque completa tablas que se crean en archivos anteriores. */
Object.assign(BOSS_QUOTE, BOSS_QUOTE_IA);
const QUOTES_IA = {
  p: ['IAhorro ha generado una disculpa. Se nota que no la ha escrito nadie.', 'IAhorro se ha desconectado. Los creadores vuelven al estudio.', 'IAhorro promete «mejorar el modelo». Nadie se lo cree.'],
  e: ['IAhorro ha generado tu derrota en 0,3 segundos.', 'IAhorro te da las gracias por los datos de entrenamiento.', 'Error: victoria no encontrada en los datos de entrenamiento.'],
  d: ['Empate. IAhorro dice que ha ganado (se lo ha inventado).'],
};
Object.assign(FUR, {
  promptbot: ['#475569', '#22e3ff'], copiapega: ['#334155', '#e2e8f0'], alucinador: ['#334155', '#ffcb3d'], dronia: ['#1e293b', '#94a3b8'], granjaserv: ['#1e293b', '#22e3ff', '#7be04a'], clonador: ['#334155', '#7df3ff'],
  indie: ['#7c3aed', '#e0a872', '#ff9a3c'], jam: ['#ff9a3c', '#f1c27d'], tester: ['#16a34a', '#facc15'], pixelartista: ['#0ea5e9', '#ff5f6d', '#ffcb3d'], compositora: ['#1f2937', '#facc15', '#ff9ef0'], disenadora: ['#f59e0b', '#93c5fd'], prototipo: ['#9ca3af', '#d6d3d1', '#7be04a'], freelance: ['#475569', '#92400e'],
});
BIG.push('prototipo', 'granjaserv', 'clonador');
AMB_KIND.creadores = 'pixel';
FAC_COLOR.creadores = '#ff9a3c';
EQ_HEAD.indie = -52; EQ_HAND.indie = [-14, -20]; EQ_BACK.indie = [-10, -30, -0.4];
MENU_TRACKS.splice(10, 0, ['creadores', 'Los Creadores']);
MENU_TRACKS.push(['boss12', 'Jefe: Generador de Clones'], ['boss13', 'Jefe: CyberMarine entrenado'], ['boss14', 'Jefe: StreamKing generado'], ['boss15', 'Jefe: IAhorro']);

// ---- campos de los 4 jefes nuevos
Object.assign(TERRAINS, {
  prompts: {
    name: 'LA GRANJA DE PROMPTS', sub: 'Un río de datos con tres puentes, cables por el suelo y prompts que caen del techo.',
    ground: ['#0b2a33', 0.35], weather: 'pixels', tint: ['#cfefff', 0.05], river: { c: ['#06161d', '#0e5a6e', '#22e3ff'], float: 'binary' }, bridges: [110, 270, 430], bstyle: 'metal',
    zones: [{ kind: 'trip', art: 'cable', n: 2, v: 0.7, rx: 34, ry: 14, say: '¡TROPIEZO!' }],
    fall: { art: 'paper', every: 8, warn: 1.4, r: 34, dmg: 0.04, stun: 0.8, say: 'PROMPT: «HAZ UN JUEGO IGUAL»' },
  },
  datos: {
    name: 'EL ALMACÉN DE DATOS', sub: 'La sala fría: el río de datos está congelado (se cruza por donde quieras) y el suelo pulido resbala. Caen discos duros.',
    ground: ['#d8ecff', 0.32], weather: 'snow', tint: ['#dfeeff', 0.06], river: { c: ['#8fc6e8', '#cfeaff', '#ffffff'], float: 'ice', frozen: true }, bridges: [110, 430], bstyle: 'metal',
    zones: [{ kind: 'slide', art: 'marble', n: 2, v: 1.4, rx: 34, ry: 18 }],
    fall: { art: 'box', every: 9, warn: 1.5, r: 34, dmg: 0.07, stun: 0.5, say: 'DATOS SIN PERMISO' },
  },
  estudio: {
    name: 'EL ESTUDIO VACÍO', sub: 'Río de arte generado, pintura que frena, cristales rotos y focos que caen sobre sillas vacías.',
    ground: ['#2b1446', 0.28], weather: 'confetti', tint: ['#f0d8ff', 0.04], river: { c: ['#2b1446', '#6d28c9', '#ff9ef0'], float: 'binary' }, bridges: [110, 270, 430], bstyle: 'neon',
    zones: [{ kind: 'slow', art: 'paint', n: 2, v: 0.6, rx: 32, ry: 17 }, { kind: 'spike', art: 'shards', n: 1, v: 1, rx: 30, ry: 15 }],
    fall: { art: 'spot', every: 9, warn: 1.5, r: 38, dmg: 0.08, stun: 0.5, say: 'ARTE CON SEIS DEDOS' },
  },
  nucleo: {
    name: 'EL NÚCLEO DE IAHORRO', sub: 'Los servidores se sobrecalientan (las grietas queman), las alfombras de datos aceleran y, de vez en cuando, IAhorro se reinicia.',
    ground: ['#06161d', 0.42], weather: 'pixels', glow: true, tint: ['#bfefff', 0.08], river: { c: ['#06161d', '#0e7490', '#7df3ff'], float: 'binary' }, bridges: [270], bstyle: 'metal',
    zones: [{ kind: 'burn', art: 'lava', n: 2, v: 0.035, rx: 30, ry: 17 }, { kind: 'fast', art: 'boost', n: 1, v: 1.5, rx: 30, ry: 15, say: '¡TURBO!' }],
    fall: { art: 'lag', every: 9, warn: 1.3, r: 46, dmg: 0, stun: 1.2, say: 'REINICIANDO…' },
  },
});
Object.assign(TERRAIN_OF, { 12: 'prompts', 13: 'datos', 14: 'estudio', 15: 'nucleo' });

// ---- mecánicas: ENTRENADA CON TU TRABAJO (IAhorro), SIN CRUNCH (Creadores) y el ¡HOTFIX! de la IndieDev
function iaUpdate(dt) {
  if (G.state !== 'play') return;
  // IAhorro copia la última unidad que has sacado
  if (G.efac === 'iahorro' && G.mode !== 'sandbox' && !G.pvp) {
    const PS = CFG.passives.iahorro; if (S.e.copyT == null) S.e.copyT = PS.every * 0.8;
    S.e.copyT -= dt;
    if (S.e.copyT <= 0) {
      S.e.copyT = PS.every;
      const mine = units.filter(u => u.team === 'p' && !u.summon && !u.isClone && !u.sequel && !isLeader(u.type) && CFG.cards[u.type]).sort((a, b) => b.id - a.id)[0];
      if (mine) {
        const k = mine.type, x = clamp(270 + srand(-90, 90), 40, W - 40), y = srand(300, 360);
        const n = Math.min(3, CFG.cards[k].count || 1);
        for (let i = 0; i < n; i++) {
          const v = spawnUnit('e', k, clamp(x + (i - (n - 1) / 2) * 22, 30, W - 30), y);
          v.corrupt = true; v.iaCopy = true; v.maxHp = v.hp = Math.max(1, Math.round(v.maxHp * PS.power)); v.mDmg *= PS.power;
        }
        addNum(x, y, 60, `COPIA DE ${CFG.cards[k].name.toUpperCase()}`, '#7df3ff', 14); play('blink'); puff(x, y, 14, '#7df3ff', 80, 8, false, 20);
        if (!G.iaShown) { G.iaShown = true; banner('ENTRENADA CON TU TRABAJO', 'Pasiva de IAhorro: cada 25 s copia la última unidad que has sacado', 'enemy'); } else chatEv('sub', null, null, 0.5, 30);
      }
    }
  }
  const PC = CFG.passives.creadores;
  for (const u of units) {
    if (!u.alive || u.deployT > 0) continue;
    // SIN CRUNCH: tras 3 s sin recibir daño, se cura un 2 % por segundo
    if (facOf(u.team) === 'creadores' && u.hp < u.maxHp && G.t - (u.hitAt == null ? -99 : u.hitAt) >= PC.after) {
      u.hp = Math.min(u.maxHp, u.hp + u.maxHp * PC.regen * dt);
      if (Math.random() < dt * 0.6) parts.push({ type: 'plus', x: u.x + rand(-8, 8), y: u.y, z: topOf(u) * 0.8, vx: 0, vy: 0, vz: 18, g: 0, life: 0.7, max: 0.7 });
    }
    // ¡HOTFIX! de la IndieDev: cura a los cercanos y les quita los aturdimientos
    const H = u.d.hotfix; if (!H) continue;
    u.hfT = (u.hfT == null ? H.cd * 0.6 : u.hfT) - dt; if (u.hfT > 0) continue;
    const near = units.filter(o => o.alive && o.team === u.team && o.deployT <= 0 && dst(o, u) <= H.r);
    if (!near.some(o => o.hp < o.maxHp || o.stunT > 0)) { u.hfT = 0.5; continue; }
    u.hfT = H.cd; const P = u.mLvl || 1;
    for (const o of near) { const amt = Math.min(H.heal * P, o.maxHp - o.hp); o.hp += amt; o.stunT = 0; o.slowT = 0; if (amt >= 1) addNum(o.x, o.y, topOf(o) * 0.75 + 4, '+' + Math.round(amt), '#8cf05a', 15); }
    ring(u.x, u.y, 8, H.r, 'rgba(124,58,237,.8)', 0.5, 4, true); addNum(u.x, u.y, topOf(u) + 18, '¡HOTFIX!', '#c4b5fd', 15); play('heal');
  }
}

;
// Fans of Rumble · Cosas que solo pasan dentro de la app de Android (Capacitor)
'use strict';
/* ---------- v0.9.27 ----------
   En la web este archivo no hace nada. Dentro de la app:
   · Botón ATRÁS del móvil: en partida, pausa (o sigue si ya está en pausa); en una ventana, la cierra;
     en otra pantalla, vuelve al menú; en el menú principal, deja el juego en segundo plano.
   · No se usa el modo sin conexión de la web (la app ya lleva el juego dentro): lo decide core/js/nucleo.js. */
const NATIVE = NUCLEO.nativa;
function nativeBack(AppP) {
  if (G.state === 'play' || G.state === 'paused') { $('#btn-pause').click(); return; }   // el mismo botón pausa y sigue
  if (G.state === 'countdown' || G.state === 'ending') return;
  const sc = curScreen(), el = sc ? document.getElementById(sc) : null;
  if (el && el.classList.contains('modal')) {   // ventana encima: se cierra con su propio botón
    const b = [...el.querySelectorAll('.back, [id$="-close"], [id$="-cancel"], [id$="-no"]')].find(x => !x.hidden && x.getClientRects().length);
    if (b) b.click();
    return;
  }
  if (sc && sc !== 'scr-title') { const b = el.querySelector('.back, [data-back]'); if (b) b.click(); else goHome(); return; }
  if (AppP.minimizeApp) AppP.minimizeApp(); else AppP.exitApp();
}
if (NATIVE) {
  document.documentElement.classList.add('native');
  const AppP = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppP) AppP.addListener('backButton', () => { try { nativeBack(AppP); } catch (e) { /* si falla, no hace nada */ } });
}

;
// Fans of Rumble · Avisos al móvil (solo dentro de la app de Android): notificaciones que el propio móvil enseña a su hora.
// No usan servidor ni internet. Textos elegidos por Daniel (9-10-2026).
'use strict';
/* ---------- cómo funciona ----------
   · Al dejar la app en segundo plano (o cerrarla) se calcula el plan (avisosPlan) y se programan con el plugin
     @capacitor/local-notifications. Al volver a la app se borran todos: se recalculan al salir otra vez.
   · Normas: como mucho 2 al día, nunca entre las 22:00 y las 9:00 (lo que caiga ahí se mueve a las 9:00 o 10:00),
     y solo los próximos 3 días. Si hay más, se quedan los más importantes (horas extra > ausencia > pase > los de la mañana).
   · El permiso de Android se pide después de la primera victoria con el tutorial hecho, con una ventana de Lola (no al abrir).
     SAVE.avisos: undefined (aún no se ha preguntado) · true · false. Interruptor en Opciones (solo en la app).
   · En la web este archivo no programa nada; avisosPlan() se puede probar igual. */
const AVISOS = { manana: 10, mananaMin: 0, tarde: 19, silencioDesde: 22, silencioHasta: 9, maxDia: 2, dias: 3, ausencia: 48 };
const AV_PRIO = { idle: 4, ausencia: 3, pase: 2, manana: 1 };
const avPlugin = () => (NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
const avDia = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
function avHorario(t) {   // lo que cae de noche se pasa a la mañana
  const d = new Date(t), h = d.getHours();
  if (h >= AVISOS.silencioDesde) { d.setDate(d.getDate() + 1); d.setHours(AVISOS.silencioHasta, 0, 0, 0); }
  else if (h < AVISOS.silencioHasta) d.setHours(AVISOS.silencioHasta, 0, 0, 0);
  return d.getTime();
}
function avAlas(dias, hora, min, desde) { const d = new Date(desde); d.setDate(d.getDate() + dias); d.setHours(hora, min || 0, 0, 0); return d.getTime(); }
const avLider = fac => { const k = FACTIONS[fac] && FACTIONS[fac].leader; return (k && CFG.cards[k] && CFG.cards[k].name) || tr('Tu líder'); };

// el plan: [{ id, at (ms), title, body, tipo }]
function avisosPlan(now = Date.now()) {
  const L = [];
  // 1) horas extra llenas
  if (typeof idleState === 'function') {
    if (typeof idleTick === 'function') idleTick();
    const I = idleState(), falta = (IDLE.cap - I.h) * 3600000, at = I.last + falta;
    if (falta > 60000) L.push({ tipo: 'idle', at: avHorario(at), title: tr('¡ALMACÉN LLENO!'), body: tr('%1 ha llenado el almacén y amenaza con montar un sindicato. Ven a RECOGER.').replace('%1', avLider(I.fac)) });
  }
  // 2) si no vuelves en 2 días
  L.push({ tipo: 'ausencia', at: avHorario(now + AVISOS.ausencia * 3600000), title: 'Fans Of: Rumble', body: tr('Microblizz ha notado tu ausencia. Y se ha alegrado. Vuelve a fastidiarles.') });
  // 3) premios del pase sin cobrar
  if (typeof passClaimable === 'function' && passClaimable() > 0) L.push({ tipo: 'pase', at: avHorario(now + 24 * 3600000), title: tr('PASE DE BATALLA'), body: tr('Tienes premios del pase sin cobrar. Microblizz se los quedará si no vienes.') });
  // 4) por la mañana: el lunes, la Mítica (si la tienes abierta); los demás días, el regalo de la tienda y las misiones nuevas, por turnos
  const miticaAbierta = typeof worldOpenD === 'function' && (() => { try { return worldOpenD(0, 'm'); } catch (e) { return false; } })();
  for (let d = 0; d <= AVISOS.dias; d++) {
    const at = avAlas(d, AVISOS.manana, AVISOS.mananaMin, now); if (at <= now + 10 * 60000) continue;
    if (d === 0 && SAVE.giftDay === todayStr()) continue;   // hoy ya lo ha cogido
    const dia = new Date(at), lunes = dia.getDay() === 1, n = Math.floor(at / 86400000) % 3;
    if (lunes && miticaAbierta) L.push({ tipo: 'manana', at, title: tr('MÍTICA SEMANAL'), body: tr('Es lunes: la Mítica ha vuelto a empezar. Las estrellas no se ganan solas.') });
    else if (n === 0) L.push({ tipo: 'manana', at, title: tr('REGALO DIARIO'), body: tr('Tu regalo diario te espera. Contabilidad aún no se ha dado cuenta.') });
    else if (n === 1) L.push({ tipo: 'manana', at, title: tr('MISIONES NUEVAS'), body: tr('Misiones nuevas. Microblizz ha encontrado más trabajo para ti.') });
    else L.push({ tipo: 'manana', at, title: tr('REGALO DIARIO'), body: tr('Hay algo GRATIS en la tienda. Microblizz jura que no es una trampa.') });
  }
  // normas: dentro de los próximos días, como mucho 2 al día, los más importantes primero
  const fin = avAlas(AVISOS.dias + 1, 0, 0, now), porDia = {}, out = [];
  for (const a of L.filter(x => x.at > now && x.at < fin).sort((x, y) => AV_PRIO[y.tipo] - AV_PRIO[x.tipo] || x.at - y.at)) {
    const k = avDia(a.at); if ((porDia[k] || 0) >= AVISOS.maxDia) continue;
    porDia[k] = (porDia[k] || 0) + 1; out.push(a);
  }
  return out.sort((x, y) => x.at - y.at).map((a, i) => Object.assign(a, { id: 7101 + i }));
}

async function avisosBorra() {
  const P = avPlugin(); if (!P) return;
  try { const p = await P.getPending(); if (p && p.notifications && p.notifications.length) await P.cancel({ notifications: p.notifications.map(n => ({ id: n.id })) }); } catch (e) { /* sin avisos pendientes */ }
}
async function avisosProgramar() {
  const P = avPlugin(); if (!P) return;
  await avisosBorra();
  if (SAVE.avisos !== true) return;
  try {
    const perm = await P.checkPermissions(); if (perm.display !== 'granted') return;
    const plan = avisosPlan(); if (!plan.length) return;
    await P.schedule({ notifications: plan.map(a => ({ id: a.id, title: a.title, body: a.body, schedule: { at: new Date(a.at) }, smallIcon: 'ic_stat_aviso', iconColor: '#ffcb3d' })) });
  } catch (e) { /* si el móvil no deja, no pasa nada */ }
}
// pedir el permiso (ventana de Lola y, si dice que sí, la de Android)
function avisosPregunta() {
  if (!avPlugin() || SAVE.avisos !== undefined) return;
  SAVE.avisos = false; saveGame();   // solo se pregunta una vez; si dice que sí, pasa a true
  confirmBox('¿TE AVISO?', `<b>Lola</b>: ¿quieres que te avise cuando tu líder llene el almacén de horas extra, cuando tengas regalos o misiones nuevas…?<small>Como mucho 2 avisos al día y nunca de noche. Se quitan cuando quieras en Opciones.</small>`, '¡SÍ, AVÍSAME!', async () => {
    try { const r = await avPlugin().requestPermissions(); SAVE.avisos = r.display === 'granted'; } catch (e) { SAVE.avisos = false; }
    saveGame(); avisosOpcion(); toast(SAVE.avisos ? 'Te avisaré. Microblizz no.' : 'Sin permiso del móvil no puedo avisarte. Puedes darlo en Opciones.', true);
  });
}

/* ---------- en la app: al salir se programan, al volver se borran; el permiso, tras la primera victoria ---------- */
if (NATIVE) {
  const AppP = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppP) { AppP.addListener('pause', () => { avisosProgramar(); }); AppP.addListener('resume', () => { avisosBorra(); }); }
  avisosBorra();
  let antes = '';
  setInterval(() => {
    if (G.state === 'end' && antes !== 'end' && G.mode !== 'pvp' && SAVE.tut && SAVE.tut.done && G.winner === verEquipo() && SAVE.avisos === undefined) setTimeout(() => { if (curScreen() === 'scr-end') avisosPregunta(); }, 2200);
    antes = G.state;
  }, 300);
}

/* ---------- Opciones (solo en la app): avisos sí / no ---------- */
function avisosOpcion() { const b = $('#btn-avisos'); if (b) b.textContent = SAVE.avisos ? 'SÍ' : 'NO'; }
(function avisosFila() {
  if (!NATIVE || $('#btn-avisos')) return;
  const fila = document.querySelector('#btn-chat') && document.querySelector('#btn-chat').closest('.opt-row'); if (!fila) return;
  fila.insertAdjacentHTML('beforebegin', '<div class="opt-row"><span><b>Avisos al móvil</b><br>Horas extra llenas, regalos, misiones y el pase. Como mucho 2 al día y nunca de noche.</span><button class="btn-ghost ol" id="btn-avisos">NO</button></div>');
  $('#btn-avisos').addEventListener('click', async () => {
    play('select');
    if (SAVE.avisos) { SAVE.avisos = false; saveGame(); avisosOpcion(); avisosBorra(); return; }
    try { const r = await avPlugin().requestPermissions(); SAVE.avisos = r.display === 'granted'; } catch (e) { SAVE.avisos = false; }
    saveGame(); avisosOpcion();
    if (!SAVE.avisos) toast('Android no deja: activa las notificaciones de la app en los ajustes del móvil', true);
  });
  $('#btn-options').addEventListener('click', avisosOpcion); avisosOpcion();
})();

;
// Fans of Rumble · Arte pintado por Yoshi (ADR 084): el interruptor y sus ajustes. Lo usan arte.js y animar.js de esta carpeta.
// Mientras se prueba, solo en la alfa: flag 'rumble-arte-pintado' (cerrado en la web; la fila de la tabla flags lo abre en 'alfa').
// AJUSTES.artePintado = true lo deja siempre encendido (demo Fans of Rumble v2) y = false siempre apagado (demo Fans of Rumble Clásico).
// Apagado no se descarga ninguna imagen (arte.js y animar.js empiezan a bajarlas cuando se enciende).
'use strict';
const PINTADO = Object.freeze({
  // ¿se usa el arte pintado? Se pregunta cada vez (el flag puede cambiar sin recargar: ver arte.js, que lo rehace todo)
  activo: () => AJUSTES.artePintado === true
    || (AJUSTES.artePintado !== false && NUCLEO.flag('rumble-arte-pintado', 'Arte pintado por Yoshi: personajes animados, cartas de frente, edificios, fondos y puentes', false)),
  // carpeta de las imágenes, desde la página que carga el juego
  ruta: () => AJUSTES.rutaPintado || 'img/pintado/',
  // la dirección de una imagen de esa carpeta, con su huella o su ?v= (NUCLEO.ruta, ADR 276); con un NUCLEO de prueba sin ruta, tal cual
  archivo: rel => { const src = PINTADO.ruta() + rel; return typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src; },
  // Tamaño en el campo de cada personaje animado respecto a su dibujo de siempre (1 = igual). Lo eligió Daniel con una fila
  // de todos de pie junto a la torre (6-11-2026): el bastón, la pistola o lo que sobresale hacía que algunos salieran pequeños.
  tamano: Object.freeze({ beaver: 1.1, meercat: 1.2, mechavaca: 1.15, vaca: 1.15, becario: 1.2 }),
  // Tamaño de torres, bases y sus escombros respecto a su caja de siempre (Daniel, 7-11-2026: «son ridículos»)
  edificios: Object.freeze({ tower: 1.5, base: 1.35, rubble: 1.5 }),
  // y alguno suelto, por su nombre (manda sobre el de su tipo): la madriguera, algo más pequeña (Daniel, 7-11-2026: «aún la veo grande»)
  edificioSuelto: Object.freeze({ p_base: 1.2 }),
  // y cuántos píxeles más abajo se dibujan, para que tapen las esquinas de los caminos (solo el dibujo, no dónde están)
  bajarEdificios: 28,
});

;
// Fans of Rumble · Arte pintado: las hojas de animación de los personajes (img/pintado/anim/<clave>.webp). Lo escribe
// herramientas/comfyui/rumble_v2/fotogramas.py: no editar a mano. celda = tamaño de cada fotograma en píxeles,
// n = fotogramas por animación, alto = píxeles que mide el personaje quieto, pies = [x, y] del apoyo en la celda
// para cada lado, filas = qué animación es cada fila. animar.js pinta el fotograma que toca.
'use strict';
const V2_ANIM = {"bunny":{"celda":[253,242],"n":8,"alto":220,"pies":{"der":[124,233],"izq":[148,229],"esp":[117,236]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"squirrel":{"celda":[269,259],"n":8,"alto":220,"pies":{"der":[120,248],"izq":[156,246],"esp":[124,245]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"beaver":{"celda":[283,250],"n":8,"alto":220,"pies":{"der":[141,242],"izq":[136,242],"esp":[145,235]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar"]},"meercat":{"celda":[244,253],"n":8,"alto":220,"pies":{"der":[127,244],"izq":[136,245],"esp":[129,243]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"junkcoon":{"celda":[275,260],"n":8,"alto":220,"pies":{"der":[135,249],"izq":[144,245],"esp":[134,248]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"mechavaca":{"celda":[292,289],"n":8,"alto":220,"pies":{"der":[142,264],"izq":[153,266],"esp":[147,265]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"vaca":{"celda":[318,274],"n":8,"alto":220,"pies":{"der":[161,257],"izq":[150,257],"esp":[158,258]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"becario":{"celda":[266,260],"n":8,"alto":220,"pies":{"der":[144,242],"izq":[121,242],"esp":[140,242]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"fox":{"celda":[282,248],"n":8,"alto":220,"pies":{"der":[122,231],"izq":[155,232]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir"]},"fallen":{"celda":[290,275],"n":8,"alto":220,"pies":{"der":[145,262],"izq":[133,264],"esp":[159,262]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"starbot":{"celda":[328,277],"n":8,"alto":220,"pies":{"der":[181,246],"izq":[156,246],"esp":[185,250]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar"]},"cajabotin":{"celda":[289,291],"n":8,"alto":220,"pies":{"der":[149,267],"izq":[153,272],"esp":[155,266]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]},"huron":{"celda":[287,270],"n":8,"alto":220,"pies":{"der":[139,262],"izq":[126,260],"esp":[142,258]},"filas":["der-quieto","der-andar","der-atacar","der-golpe","der-morir","izq-quieto","izq-andar","izq-atacar","izq-golpe","izq-morir","esp-quieto","esp-andar","esp-atacar","esp-golpe"]}};

;
// Fans of Rumble · Arte pintado (ADR 084): cambia los dibujos hechos con código por las imágenes pintadas por Yoshi (img/pintado/).
// Se carga justo antes de js/21-arranque.js: ahí ya existen buildSprites, drawVector, buildBG y buildBridges.
// Solo con PINTADO.activo() (ajustes.js); si se apaga o se enciende con la partida abierta, se rehace todo (rehaz, al final).
// Lo que aún no tiene imagen se sigue viendo como siempre; cada imagen entra en cuanto se descarga.
'use strict';
const V2 = (() => {   // (se sigue llamando V2: lo usan animar.js y la demo v2)
  // personajes y edificios con imagen pintada: el nombre es el del dibujo (ART) y el archivo img/pintado/<nombre>.webp
  const SPRITES = [
    'bunny', 'squirrel', 'fox', 'beaver', 'meercat', 'junkcoon', 'mechavaca', 'vaca', 'huron', 'p_tower', 'p_base', 'p_rubble',
    'ceo', 'becario', 'starbot', 'fallen', 'e_tower', 'e_base', 'e_rubble',
  ];
  // retrato DE FRENTE de las cartas (regla de Daniel, 7-11-2026: siempre de cara, mirando recto y centrado): img/pintado/frente/<nombre>.webp
  const FRENTE = ['bunny', 'beaver', 'squirrel', 'fox', 'meercat', 'junkcoon', 'mechavaca', 'vaca', 'huron',
    'becario', 'starbot', 'fallen', 'cajabotin', 'soportebot', 'parchebot'];
  // fondos del campo: facción|plaza -> archivo (todo en WebP: pesa poco en el móvil)
  // (el de Animales se baja al empezar; los demás, la primera vez que hacen falta)
  const FONDOS = {
    'animales|mb': 'fondo-animales-mb', 'animales|ph': 'fondo-animales-ph', 'animales|ia': 'fondo-animales-ia',
    'nomuertos|mb': 'fondo-nomuertos-mb', 'streamers|mb': 'fondo-streamers-mb', 'heroes|mb': 'fondo-heroes-mb', 'ciber|mb': 'fondo-ciber-mb',
    'memes|mb': 'fondo-memes-mb', 'gamer|mb': 'fondo-gamer-mb', 'olvidados|mb': 'fondo-olvidados-mb', 'pop|mb': 'fondo-pop-mb',
  };
  const pedidos = new Set();   // fondos que ya se están bajando
  const IMG = {};   // nombre -> Image ya descargada
  const carga = (nombre, listo) => {
    const im = new Image();
    im.onload = () => { IMG[nombre] = im; try { listo(); } catch (e) { console.warn('[pintado]', nombre, e); } };
    im.onerror = () => { /* aún no está pintada: se queda el dibujo original */ };
    im.src = PINTADO.archivo(nombre + '.webp');
  };

  const alturaBarra = {};   // altura de siempre de la barra de vida de cada edificio agrandado (para subirla una vez y poder volver)
  // el sprite pintado ocupa la caja del original (BOX), con los pies en el mismo punto de apoyo
  function aplicaSprite(key) {
    const im = IMG[key]; if (!im || !BOX[key]) return;
    const rol = (key.match(/_(tower|base|rubble)$/) || [])[1], e = PINTADO.edificioSuelto[key] || (rol ? PINTADO.edificios[rol] : 1);   // torres y bases, más grandes
    const baja = e !== 1 ? PINTADO.bajarEdificios : 0;   // el dibujo, un poco más abajo para tapar las esquinas de los caminos
    const [w, h, ax, ay0] = BOX[key].map(n => n * e), ay = ay0 - baja;
    if (e !== 1 && TOPS[key]) { if (!(key in alturaBarra)) alturaBarra[key] = TOPS[key]; TOPS[key] = Math.round(alturaBarra[key] * e - baja); }   // la barra de vida, encima
    const c = document.createElement('canvas'); c.width = Math.ceil(w * RES); c.height = Math.ceil(h * RES);
    const x = c.getContext('2d'); x.scale(RES, RES); x.imageSmoothingQuality = 'high';
    const pie = key.endsWith('_rubble') ? h : Math.min(h, ay0 + 3);   // los escombros llenan la caja; el resto apoya los pies
    const k = Math.min(w / im.width, pie / im.height), iw = im.width * k, ih = im.height * k;
    x.drawImage(im, ax - iw / 2, pie - ih, iw, ih);
    const blanco = document.createElement('canvas'); blanco.width = c.width; blanco.height = c.height;
    const bx = blanco.getContext('2d'); bx.drawImage(c, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#fff'; bx.fillRect(0, 0, c.width, c.height);
    let gris = null;
    if (TYPES[key]) { gris = document.createElement('canvas'); gris.width = c.width; gris.height = c.height; const gx = gris.getContext('2d'); gx.drawImage(c, 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#9aa3a0'; gx.fillRect(0, 0, c.width, c.height); }
    const sp = { c, w: blanco, g: gris, wd: w, ht: h, ax, ay, v2: true };
    if (SPR[key]) Object.assign(SPR[key], sp); else SPR[key] = sp;
    if (typeof CORRUPT !== 'undefined') delete CORRUPT[key];   // el tinte de los corrompidos se rehace con la imagen nueva
  }


  // buildSprites: el original y, encima, lo que ya está pintado (apagado: el original y las barras a su altura de siempre)
  const buildSpritesOriginal = buildSprites;
  buildSprites = function () {
    buildSpritesOriginal();
    for (const k in alturaBarra) TOPS[k] = alturaBarra[k];
    if (PINTADO.activo()) SPRITES.forEach(aplicaSprite);
  };

  // cartas, retratos y pantalla de título: si hay imagen, se dibuja la imagen a la misma altura
  const drawVectorOriginal = drawVector;
  // la parte con dibujo de una imagen (sin el aire transparente de alrededor), en sus píxeles; se calcula una vez
  const cajas = new WeakMap();
  function cajaVisible(img) {
    if (cajas.has(img)) return cajas.get(img);
    const w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const a = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    const caja = x1 < 0 ? { x: 0, y: 0, w, h } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    cajas.set(img, caja); return caja;
  }
  // un dibujo pintado, de pie en (x, y) y centrado: todos con la misma altura h para que ninguno salga diminuto ni cortado
  // (los muy anchos, como la mechavaca, se encogen para no salirse por los lados)
  function dibujaAjustado(c, img, x, y, h, flip) {
    const b = cajaVisible(img), k = Math.min(h / b.h, (h * CARTA_ANCHO_MAX) / b.w);
    c.save(); c.imageSmoothingQuality = 'high'; c.translate(x, y); c.scale(flip, 1);
    c.drawImage(img, b.x, b.y, b.w, b.h, -b.w * k / 2, -b.h * k, b.w * k, b.h * k); c.restore();
  }
  const CARTA_ANCHO_MAX = 1.35;   // ancho máximo del dibujo respecto a su alto
  drawVector = function (c, key, x, y, h, flip = 1) {
    if (!PINTADO.activo()) return drawVectorOriginal(c, key, x, y, h, flip);
    const fr = IMG['frente/' + key];
    if (fr) return dibujaAjustado(c, fr, x, y, h, 1);   // de frente: centrado y sin voltear (aunque el original lo volteara)
    const sp = SPR[key];
    if (!sp || !sp.v2) return drawVectorOriginal(c, key, x, y, h, flip);
    if (TYPES[key]) return dibujaAjustado(c, sp.c, x, y, h, flip);   // personajes: la misma altura para todos
    const top = TOPS[key], sc = h / (top || sp.ay);
    c.save(); c.translate(x, y); c.scale(sc * flip, sc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore();
  };

  // el fondo del campo pintado (sin puentes: van aparte)
  const buildBGOriginal = buildBG;
  buildBG = function (fac = 'animales', plaza = 'mb') {
    if (!PINTADO.activo()) return buildBGOriginal(fac, plaza);
    const clave = fac + '|' + plaza, im = IMG[FONDOS[clave]];
    if (!im) { pideFondo(clave); return buildBGOriginal(fac, plaza); }
    const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
    return cv;
  };

  // los puentes pintados, en el sitio de siempre (con el estilo normal; los de colores especiales siguen como en el original)
  const buildBridgesOriginal = buildBridges;
  buildBridges = function () {
    const im = IMG.puente;
    if (!im || BRIDGE_STYLE || !PINTADO.activo()) return buildBridgesOriginal();
    const cv = document.createElement('canvas'); cv.width = W * BG_RES; cv.height = H * BG_RES;
    const c = cv.getContext('2d'); c.scale(BG_RES, BG_RES); c.imageSmoothingQuality = 'high';
    for (const bx of BRIDGES) { const T = RIVER.top - 16, B = RIVER.bottom + 16; c.drawImage(im, bx - 40, T, 80, B - T); }
    return cv;
  };

  // lo que llega tarde se cambia en caliente
  const listo = () => typeof READY !== 'undefined' && READY;
  function pideFondo(clave) {
    if (!FONDOS[clave] || pedidos.has(clave)) return;
    pedidos.add(clave);
    carga(FONDOS[clave], () => {
      if (typeof BG_KEY !== 'undefined' && BG_KEY === clave) { const [f, p] = clave.split('|'); BG = buildBG(f, p); }
    });
  }
  // el retrato de frente va centrado en su casilla: se quita el desplazamiento de ART_FIT (y se devuelve si se apaga)
  const encuadre = {};
  function centraRetrato(k) {
    if (typeof ART_FIT === 'undefined' || !IMG['frente/' + k]) return;
    if (!(k in encuadre)) encuadre[k] = ART_FIT[k];
    const f = encuadre[k] || [0, 0.92];
    if (PINTADO.activo()) ART_FIT[k] = [0, f[1]]; else if (encuadre[k]) ART_FIT[k] = encuadre[k]; else delete ART_FIT[k];
  }
  // la portada se dibuja al entrar, casi siempre antes de que llegue su imagen: se vuelve a dibujar cuando llega
  const repintaPortada = () => { if (listo() && typeof drawTitleArt === 'function') drawTitleArt(); };
  const repintaCartas = k => { if (typeof elCards !== 'undefined') elCards.forEach(el => { if (el.dataset.card && (!k || el.dataset.card === k)) renderCard(el, el.dataset.card); }); };
  // las imágenes se bajan solo cuando el arte pintado está encendido (y una sola vez)
  let bajando = false;
  function bajaTodo() {
    if (bajando || !PINTADO.activo()) return;
    bajando = true;
    SPRITES.forEach(k => carga(k, () => { if (listo() && PINTADO.activo()) aplicaSprite(k); }));
    FRENTE.forEach(k => carga('frente/' + k, () => { centraRetrato(k); repintaCartas(k); repintaPortada(); }));
    pideFondo('animales|mb');
    carga('puente', () => { if (listo()) BRIDGE_LAYER = buildBridges(); });
  }
  bajaTodo();

  // si el flag cambia con el juego abierto, se rehace todo lo dibujado (sprites, fondo, puentes, cartas)
  let estaba = PINTADO.activo();
  const ponColores = () => { if (typeof ponArtePintado === 'function') ponArtePintado(PINTADO.activo()); };
  ponColores();
  NUCLEO.alCambiarFlags(() => {
    bajaTodo(); ponColores();
    const ahora = PINTADO.activo(); if (ahora === estaba || !listo()) { estaba = ahora; return; }
    estaba = ahora;
    buildSprites(); FRENTE.forEach(centraRetrato); repintaCartas();
    if (BG_KEY) { const [f, p] = BG_KEY.split('|'); BG = buildBG(f, p); }
    BRIDGE_LAYER = buildBridges();
    repintaPortada();
  });

  return { SPRITES, FONDOS, IMG, dibujaAjustado };
})();

;
// Fans of Rumble · Arte pintado (ADR 084): personajes animados fotograma a fotograma (hojas de img/pintado/anim/, datos en anim.js).
// Cinco animaciones (quieto, andar, atacar, golpe, morir) y los dos lados pintados aparte: nunca se voltea el dibujo,
// así el arma no cambia de mano al girar (Daniel). Si sube por el camino se le ve de espaldas («esp»), cuando la hoja la tiene.
// Se carga después de arte.js y antes de 21-arranque.js. Solo con PINTADO.activo() (ajustes.js).
// El personaje que aún no tiene hoja se sigue viendo como antes (imagen pintada o dibujo original).
'use strict';
const V2A = (() => {
  const HOJA = {};                                  // clave -> Image de la hoja
  const DUR = { atacar: 0.5, golpe: 0.32, morir: 0.9 };   // las que se juegan una vez (segundos)
  const FPS = { quieto: 7, andar: 12 };             // las que se repiten
  const cache = {};                                 // fotogramas ya preparados para drawUnit
  const muertos = [];                               // los que están haciendo la animación de morir
  const fila = (D, lado, a) => { const i = D.filas.indexOf(lado + '-' + a); return i >= 0 ? i : D.filas.indexOf(lado + '-quieto'); };
  const escala = (key, D) => (BOX[key][3] + 3) / D.alto;   // unidades del juego por píxel: el quieto mide lo que el dibujo de siempre
  const escalaCampo = (key, D) => escala(key, D) * (PINTADO.tamano[key] || 1);   // en el campo, con el tamaño que eligió Daniel

  // un fotograma listo para drawUnit, que da la vuelta al dibujo cuando u.face = -1: si va a darle la vuelta, se guarda ya
  // volteado (espejo), así queda bien (el izquierdo pintado y la espalda tal cual, nunca el derecho en espejo)
  function fotograma(key, D, lado, a, col, espejo) {
    const id = key + '|' + lado + '|' + a + '|' + col + '|' + espejo;
    if (cache[id]) return cache[id];
    const im = HOJA[key], [cw, ch] = D.celda, f = Math.max(0, fila(D, lado, a)), sc = escalaCampo(key, D);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d');
    if (espejo) { x.translate(cw, 0); x.scale(-1, 1); }
    x.drawImage(im, col * cw, f * ch, cw, ch, 0, 0, cw, ch);
    const masc = color => { const m = document.createElement('canvas'); m.width = cw; m.height = ch; const mx = m.getContext('2d'); mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = color; mx.fillRect(0, 0, cw, ch); return m; };
    const [px, py] = D.pies[lado] || D.pies.der;
    const r = { c, w: masc('#fff'), g: masc('#9aa3a0'), wd: cw * sc, ht: ch * sc, ax: (espejo ? cw - px : px) * sc, ay: py * sc, corrupto: null };
    r.corrupt = () => { if (!r.corrupto) { const t = document.createElement('canvas'); t.width = cw; t.height = ch; const tx = t.getContext('2d'); tx.drawImage(c, 0, 0); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = 'rgba(110,0,60,.34)'; tx.fillRect(0, 0, cw, ch); r.corrupto = t; } return r.corrupto; };
    return (cache[id] = r);
  }

  // qué animación toca a cada unidad (los golpes y ataques se juegan enteros; andar y quieto se repiten)
  function estado(u, D) {
    const v = u.v2 || (u.v2 = { a: 'quieto', t0: G.t, lunge: false, hit: false });
    if (u.lungeT > 0 && !v.lunge) { v.a = 'atacar'; v.t0 = G.t; }
    v.lunge = u.lungeT > 0;
    const golpe = u.hitT > 0 || u.kbT > 0;
    if (golpe && !v.hit && v.a !== 'atacar') { v.a = 'golpe'; v.t0 = G.t; }
    v.hit = golpe;
    const t = G.t - v.t0;
    if (DUR[v.a] && t < DUR[v.a]) return [v.a, Math.min(D.n - 1, Math.floor(t / DUR[v.a] * D.n))];
    const a = u.deployT > 0 ? 'quieto' : u.moving && u.stunT <= 0 ? 'andar' : 'quieto';
    if (v.a !== a) { v.a = a; v.t0 = G.t; }
    if (u.deployT > 0 || u.stunT > 0) return [a, 0];
    return [a, Math.floor((G.t - v.t0) * FPS[a] + (u.id || 0)) % D.n];
  }

  // de lado o de espaldas: de espaldas mientras sube (va hacia arriba más que hacia los lados) y la hoja tiene esa animación;
  // al atacar o recibir un golpe sigue con la vista que llevaba
  function vista(u, D, a) {
    const v = u.v2, dx = u.x - (v.x ?? u.x), dy = u.y - (v.y ?? u.y);
    v.x = u.x; v.y = u.y;
    if (u.moving && (dx || dy)) v.sube = dy < 0 && -dy > Math.abs(dx) * 0.7;
    else if (!u.moving && !u.target) v.sube = false;   // parado y sin pelea: de lado; peleando sigue como llegó
    const lado = u.face < 0 ? 'izq' : 'der';
    return v.sube && D.filas.includes('esp-' + a) ? 'esp' : lado;
  }

  // drawUnit del original con el fotograma que toca puesto en su sprite (y se deja como estaba al acabar)
  const drawUnitOriginal = drawUnit;
  drawUnit = function (u) {
    const D = V2_ANIM[u.type];
    if (!D || !HOJA[u.type] || !PINTADO.activo()) return drawUnitOriginal(u);
    const s = SPR[u.type], antes = { c: s.c, w: s.w, g: s.g, wd: s.wd, ht: s.ht, ax: s.ax, ay: s.ay };
    const [a, col] = estado(u, D), lado = vista(u, D, a), f = fotograma(u.type, D, lado, a, col, u.face < 0);
    const corrAntes = CORRUPT[u.type], T = TYPES[u.type], pieAntes = T.foot;
    T.foot = null;   // los pies dibujados del original no: la animación ya trae los suyos (se veían superpuestos)
    Object.assign(s, { c: f.c, w: f.w, g: f.g, wd: f.wd, ht: f.ht, ax: f.ax, ay: f.ay });
    if (u.corrupt) CORRUPT[u.type] = f.corrupt();
    try { drawUnitOriginal(u); }
    finally { Object.assign(s, antes); T.foot = pieAntes; if (u.corrupt) { if (corrAntes) CORRUPT[u.type] = corrAntes; else delete CORRUPT[u.type]; } }
  };

  // al morir, se queda en el suelo haciendo su animación y luego se desvanece
  const killOriginal = kill;
  kill = function (t, src) {
    const D = t && t.kind === 'unit' && V2_ANIM[t.type];
    if (D && HOJA[t.type] && PINTADO.activo() && D.filas.some(f => f.endsWith('-morir'))) muertos.push({ key: t.type, x: t.x, y: t.y, lado: t.face < 0 ? 'izq' : 'der', t0: G.t, corrupt: !!t.corrupt });
    return killOriginal(t, src);
  };
  const locasSueloOriginal = locasSuelo;
  locasSuelo = function () {
    locasSueloOriginal();
    for (let i = muertos.length - 1; i >= 0; i--) {
      const m = muertos[i], t = G.t - m.t0, D = V2_ANIM[m.key];
      if (t < 0 || t > DUR.morir + 1.4 || !D) { muertos.splice(i, 1); continue; }
      const [cw, ch] = D.celda, sc = escalaCampo(m.key, D), f = fila(D, m.lado, 'morir'), col = Math.min(D.n - 1, Math.floor(t / DUR.morir * D.n));
      const [px, py] = D.pies[m.lado] || D.pies.der;
      ctx.save(); ctx.globalAlpha = t > DUR.morir + 0.8 ? Math.max(0, 1 - (t - DUR.morir - 0.8) / 0.6) : 1;
      ctx.drawImage(HOJA[m.key], col * cw, f * ch, cw, ch, m.x - px * sc, m.y - py * sc, cw * sc, ch * sc);
      ctx.restore();
    }
  };

  // cartas, retratos y título: el retrato de frente si lo tiene (lo pinta arte.js); si no, el primer fotograma del quieto,
  // ajustado como los demás (misma altura, centrado: V2.dibujaAjustado)
  const drawVectorAntes = drawVector, marco = {};
  drawVector = function (c, key, x, y, h, flip = 1) {
    const D = V2_ANIM[key];
    if (!D || !HOJA[key] || V2.IMG['frente/' + key] || !PINTADO.activo()) return drawVectorAntes(c, key, x, y, h, flip);
    const lado = flip < 0 ? 'izq' : 'der', id = key + '-' + lado;
    if (!marco[id]) {
      const [cw, ch] = D.celda, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      cv.getContext('2d').drawImage(HOJA[key], 0, fila(D, lado, 'quieto') * ch, cw, ch, 0, 0, cw, ch); marco[id] = cv;
    }
    V2.dibujaAjustado(c, marco[id], x, y, h, 1);
  };

  // las hojas se bajan solo cuando el arte pintado está encendido (y una sola vez)
  let bajando = false;
  function bajaHojas() {
    if (bajando || !PINTADO.activo()) return;
    bajando = true;
    for (const key in V2_ANIM) {
      const im = new Image();
      im.onload = () => { HOJA[key] = im; };
      im.src = PINTADO.archivo('anim/' + key + '.webp');
    }
  }
  bajaHojas();
  NUCLEO.alCambiarFlags(bajaHojas);
  return { HOJA, muertos };
})();

;
// Fans of Rumble · Arte pintado: las hojas del derrumbe de torres y bases (img/pintado/derrumbe/<clave>.webp). Lo escribe
// herramientas/comfyui/rumble_v2/derrumbe_hoja.py: no editar a mano. celda = tamaño de cada fotograma, n = fotogramas,
// caja0 = [x, y, ancho, alto] del edificio entero en el primero, humo = fotogramas del humo de las ruinas
// (<clave>-humo.webp, misma celda). derrumbe.js lo pinta encima del sitio del edificio.
'use strict';
const V2_DERRUMBE = {"p_tower":{"celda":[440,439],"n":12,"caja0":[90,43,254,360],"humo":12},"p_base":{"celda":[453,453],"n":12,"caja0":[54,43,351,360],"humo":12},"e_tower":{"celda":[447,422],"n":12,"caja0":[106,27,182,360]},"e_base":{"celda":[446,393],"n":12,"caja0":[88,0,270,360]}};

;
// Fans of Rumble · Arte pintado: el derrumbe pintado de torres y bases (vídeo de Yoshi en fotogramas, img/pintado/derrumbe/<clave>.webp;
// datos en derrumbe-datos.js). Al caer un edificio que tiene hoja, en vez de los escombros de siempre se ve la animación encima
// de su sitio, y el último fotograma (el montón de escombros) se queda. Sin partículas dibujadas: solo temblor, fogonazo y sonido.
// Si el edificio tiene además humo pintado (<clave>-humo.webp, misma celda), al acabar el derrumbe se repite en bucle de ida y
// vuelta y sustituye al humo de partículas de las ruinas (ruinSmoke, 06d-unidades.js).
// Se carga después de animar.js. Solo con PINTADO.activo(); sin hoja, como antes.
'use strict';
(() => {
  const HOJA = {};    // clave del edificio -> Image de la hoja
  const HUMO = {};    // clave del edificio -> Image de la hoja del humo de sus ruinas
  const DUR = 1.4;    // segundos que dura el derrumbe
  const DUR_HUMO = 2; // segundos que dura una pasada del humo (lo que dura el vídeo de Yoshi)

  // fotograma de la hoja que toca a los t segundos de empezar el derrumbe: primero el derrumbe y, si hay humo, su bucle
  // de ida y vuelta (0..n-1..1), para que no salte al volver a empezar
  function fotograma(t, D, hayHumo) {
    if (t < DUR || !hayHumo) return { humo: false, col: Math.min(D.n - 1, Math.max(0, Math.floor(t / DUR * D.n))) };
    const m = D.humo, ciclo = 2 * m - 2, i = Math.floor((t - DUR) / DUR_HUMO * m) % Math.max(1, ciclo);
    return { humo: true, col: i < m ? i : ciclo - i };
  }

  // dónde pinta arte.js el edificio vivo (aplicaSprite): de pie en (s.x, s.y), centrado y con su escala
  function rectVivo(s, key) {
    const im = V2.IMG[key], b = BOX[key]; if (!im || !b) return null;
    const e = PINTADO.edificioSuelto[key] || PINTADO.edificios[s.role] || 1, baja = e !== 1 ? PINTADO.bajarEdificios : 0;
    const [w, h, , ay0] = b.map(n => n * e), pie = Math.min(h, ay0 + 3), k = Math.min(w / im.width, pie / im.height);
    return { x: s.x - im.width * k / 2, y: s.y - (ay0 - baja) + pie - im.height * k, h: im.height * k };
  }

  const drawStructOriginal = drawStruct;
  drawStruct = function (s) {
    const key = s.skin + '_' + s.role, D = V2_DERRUMBE[key];
    if (s.alive || s.hidden || s.derrumbeT == null || !D || !HOJA[key] || !PINTADO.activo()) return drawStructOriginal(s);
    const r = rectVivo(s, key); if (!r) return drawStructOriginal(s);
    const [cw, ch] = D.celda, [bx, by, , bh] = D.caja0, k = r.h / bh;
    const f = fotograma(G.t - s.derrumbeT, D, !!HUMO[key]);
    ctx.drawImage(f.humo ? HUMO[key] : HOJA[key], f.col * cw, 0, cw, ch, r.x - bx * k, r.y - by * k, cw * k, ch * k);
  };

  // con humo pintado, las ruinas no echan el humo de partículas (derrumbeT solo existe si cayó con su hoja de derrumbe)
  const ruinSmokeOriginal = ruinSmoke;
  ruinSmoke = function (s, dt) {
    const key = s.skin + '_' + s.role;
    if (s.derrumbeT != null && HUMO[key] && PINTADO.activo()) return;
    return ruinSmokeOriginal(s, dt);
  };

  // con hoja pintada, nada de partículas dibujadas con código (polvo, astillas, chispas, anillo, destello ni humo: Daniel,
  // 7-11-2026, «hay que sustituir todo lo vectorial»): solo el temblor, el fogonazo de pantalla y el sonido
  const structDeathFxOriginal = structDeathFx;
  structDeathFx = function (s) {
    const key = s.skin + '_' + s.role;
    if (!V2_DERRUMBE[key] || !HOJA[key] || !PINTADO.activo()) return structDeathFxOriginal(s);
    s.derrumbeT = G.t;
    screenFlash(s.role === 'base' ? 0.5 : 0.3); shake(14); play('boom');
  };

  // las hojas se bajan solo cuando el arte pintado está encendido (y una sola vez)
  let bajando = false;
  function bajaHojas() {
    if (bajando || !PINTADO.activo()) return;
    bajando = true;
    const baja = (key, nombre, destino) => {
      const im = new Image();
      im.onload = () => { destino[key] = im; };
      im.src = PINTADO.archivo('derrumbe/' + nombre + '.webp');
    };
    for (const key in V2_DERRUMBE) {
      baja(key, key, HOJA);
      if (V2_DERRUMBE[key].humo) baja(key, key + '-humo', HUMO);
    }
  }
  bajaHojas();
  NUCLEO.alCambiarFlags(bajaHojas);
})();

;
// Fans of Rumble · Arte pintado: las hojas del «colgado» (la unidad mientras arrastras su carta; img/pintado/colgado/<clave>.webp).
// Lo escribe herramientas/comfyui/rumble_v2/colgado_hoja.py: no editar a mano. celda = tamaño de cada fotograma, n = fotogramas,
// alto = lo que mide el cuerpo en el primero, pies = [x, y] abajo en el centro del cuerpo. colgado.js lo pinta al arrastrar.
'use strict';
const V2_COLGADO = {"bunny":{"celda":[224,244],"n":16,"alto":240,"pies":[110,240]},"squirrel":{"celda":[245,252],"n":16,"alto":240,"pies":[126,240]},"becario":{"celda":[142,250],"n":16,"alto":240,"pies":[71,240]}};

;
// Fans of Rumble · Arte pintado (ADR 084): el «colgado», la unidad mientras arrastras su carta al campo (idea de Daniel,
// 7-11-2026). Cuelga de unas pinzas invisibles un poco por encima del sitio donde caerá, de cara, pataleando o de brazos
// cruzados, en bucle de ida y vuelta (hojas de img/pintado/colgado/, datos en colgado-datos.js, de colgado_hoja.py).
// Sustituye a drawGhostUnit (07d-particulas.js) solo con PINTADO.activo() y si ese personaje tiene hoja; si no, como siempre.
'use strict';
(() => {
  const HOJA = {};      // clave -> Image de la hoja
  const FPS = 8;        // fotogramas por segundo del bucle
  const ALZA = 14;      // píxeles del juego que cuelga por encima del suelo

  // columna de la hoja a los t segundos: ida y vuelta (0..n-1..1), para que no salte al volver a empezar
  function columna(t, n) {
    const ciclo = Math.max(1, 2 * n - 2), i = Math.floor(t * FPS) % ciclo;
    return i < n ? i : ciclo - i;
  }

  const drawGhostUnitOriginal = drawGhostUnit;
  drawGhostUnit = function (key, x, y) {
    const D = V2_COLGADO[key], im = HOJA[key];
    if (!D || !im || !PINTADO.activo() || !BOX[key]) return drawGhostUnitOriginal(key, x, y);
    const sc = (BOX[key][3] + 3) / D.alto * (PINTADO.tamano[key] || 1);   // el mismo tamaño que en el campo (animar.js)
    const [cw, ch] = D.celda, [px, py] = D.pies;
    ctx.drawImage(im, columna(G.t, D.n) * cw, 0, cw, ch, x - px * sc, y - ALZA - py * sc, cw * sc, ch * sc);
  };

  // las hojas se bajan solo cuando el arte pintado está encendido (y una sola vez)
  let bajando = false;
  function bajaHojas() {
    if (bajando || !PINTADO.activo()) return;
    bajando = true;
    for (const key in V2_COLGADO) {
      const im = new Image();
      im.onload = () => { HOJA[key] = im; };
      im.src = PINTADO.archivo('colgado/' + key + '.webp');
    }
  }
  bajaHojas();
  NUCLEO.alCambiarFlags(bajaHojas);
})();

;
// Fans of Rumble · Arranque del juego (va el último)
'use strict';
/* =========================================================
   LOOP
   ========================================================= */
let last = performance.now();
// v0.9.39: contador de FPS (Opciones) · cuenta las imágenes dibujadas y lo enseña dos veces por segundo
const FPS = { n: 0, t0: 0, box: null };
function fpsShow() { FPS.box = FPS.box || document.getElementById('fps-box'); if (FPS.box) FPS.box.hidden = !SAVE.fps; FPS.n = 0; FPS.t0 = performance.now(); }
function fpsCount(now) {
  if (!SAVE.fps || !FPS.box) return;
  FPS.n++; const pas = now - FPS.t0; if (pas < 500) return;
  const f = Math.round((FPS.n * 1000) / pas); FPS.n = 0; FPS.t0 = now;
  FPS.box.textContent = 'FPS ' + f;
  FPS.box.className = f >= 50 || (SAVE.ahorro && f >= 27) ? '' : f >= 25 ? 'medio' : 'malo';
}
function frame(now) {
  if (SAVE.ahorro && now - last < 28) { requestAnimationFrame(frame); return; }   // v0.9.39: modo ahorro = máximo 30 imágenes por segundo
  const real = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.state === 'play' || G.state === 'ending') {   // la partida va a pasos fijos (simStep); el x2, el parón del golpe y la cámara lenta solo cambian cuántos pasos caben en cada fotograma
    const steps = Math.max(1, Math.round(G.timeScale));   // v0.9.11: el x2 solo acelera la partida
    let stop = 1; if (G.hitstop > 0) { G.hitstop -= real; stop = 0.07; }   // v0.9.24: parón del golpe
    SIM.acc += real * steps * G.slowmo * stop;
    for (let n = 0; SIM.acc >= SIM_DT; n++) {
      if (n >= (PVP.on ? 3 : SIM_MAX)) { SIM.acc = PVP.on ? Math.min(SIM.acc, SIM_DT * 2) : 0; break; }   // PvP: nunca más de 3 ticks por fotograma, para no dar saltos al recuperarse
      SIM.acc -= SIM_DT;
      if (simStep(SIM_DT) === false) { SIM.acc = 0; break; }   // PvP: esperando al rival: se para y, al llegar, sigue a su paso (sin acumular tiempo atrasado que luego se gastaría de golpe)
      if (G.state !== 'play' && G.state !== 'ending') break;
    }
    if (PVP.on) pvpTic(real);
    if (G.state === 'ending') { G.endT -= real * steps; if (G.endT <= 0) { G.state = 'end'; G.slowmo = 1; showEnd(); } }
  } else { SIM.acc = 0; simStep(real); }   // menús y cuenta atrás: un solo paso con el tiempo real
  if (G.state === 'play' || G.state === 'ending' || G.state === 'countdown') hud.update();
  musicUpdate();
  vistaRender(render); fpsCount(now);
  if (G.state === 'title') idleFrame(real);   // v0.9.14: HORAS EXTRA
  requestAnimationFrame(frame);
}
async function boot() {
  applyLook(); setSoundIcon();
  try { await Promise.race([Promise.all([document.fonts.load('40px "Luckiest Guy"'), document.fonts.load('700 16px "Baloo 2"')]), new Promise(r => setTimeout(r, 1800))]); } catch (e) { /* fonts optional */ }
  buildSprites(); BRIDGE_LAYER = buildBridges(); setFaction(G.faction); updateWallets(); idleTick(); facItemsRetro(); if (typeof frasesRetro === 'function') frasesRetro(); achInit(); achDay(); achSoon(); saveGame(); READY = true;
  fpsShow(); requestAnimationFrame(t => { last = t; frame(t); });
  setInterval(tutTick, 250); titlePopups();
}
window.__FOR = { equipAll, facItemsRetro, fitsFac, FAC_ITEM, wearer, chooseFor, openPick, equipFromInv, VIEWX: VIEW, drawEquip, EQ_HAND, EQ_HEAD, bossOf, bossHp, bossOpen, BDIFF, BOSS_HP, BOSS_TIERS, buildBossPrep, grantRewards, deckOf, deckPool, ownsCard, cardPull, cardStars, openDeck, get deckEdit() { return deckEdit; }, cardPool, showCardPulls, isSpell, castSpell, applySpell, spellAim, spellPow, leapPrey, enemyExtras, get spells() { return spells; }, IDLE, idleState, idleTick, idleRates, idlePower, idleCollect, idleSetHero, openIdlePick, idleUI, idleSc, idleFrame, inHealCone, healAim, HEAL_BACK, updateGame, updateUnit, updateStruct, updateProjs, updatePassives, dmgMult, cdMult, ownerOf, ownerName, enemyLabel, losOf, isCorp, CORP, CEO_WI, BOSS_QUOTE, CHAT, CHAT_PH, CHAT_BOSS, CHAT_UNIT, CHAT_VS, CHAT_FAC, QUIPS, QUIPS_FAC, QUIPS_CORRUPT, TRACKS, PROJ, THEMES, AMB_KIND, FAC_COLOR, ICONS, SKINS, ROLES, FUR, NEWS, buildBG, ensureBG, get projs() { return projs; }, bases, towers, expireUnit, bounceShot, effStats, hudMods, hurt, kill, attack, CDIFF, ENEMY_GEAR, starsD, worldOpenD, levelOpenD, mythicWeek, MYTH_DEB, MYTH_BUF, openRoulette, rlSpin, applyItem, legendaryPrize, get campDiff() { return campDiff; }, set campDiff(v) { campDiff = v; }, chatEv, stat, ACHF, ACH_CATS, achProgF, achReady, achScan, achClaim, achInit, achName, achTotals, achDay, buildAchs, get achCat() { return achCat; }, set achCat(v) { achCat = v; }, LOGIN, loginState, openLogin, claimLogin, openNews, titlePopups, tutWant, tutTick, tutStep, tutFinish, curScreen, applySpeed, VERSION, buyStarter, get music() { return M; }, updateWallets, pull, pullCost, showCardTip, hideCardTip, roleOf, fitText, migrateSave, newCopy, addCopy, valsOf, avgQ, tierOf, rollQ, invGet, openInv, buildInv, openItem, massList, scrapValue, snapSpot, wornSet, QTIERS, G, get S() { return S; }, get units() { return units; }, get structs() { return structs; }, get parts() { return parts; }, get revives() { return revives; }, tryPlayerDeploy, playerPlay, spawnUnit, startMatch, setFaction, CFG, SPR, ART, BOX, TYPES, TOPS, drawVector, FACTIONS, get SAVE() { return SAVE; }, set SAVE(v) { SAVE = v; }, saveGame, setupMatch, startGame, openPrep, WORLDS, ECON, ABILITIES, ITEMS, findLevel, levelUp, pull, openCamp, buildColl, goHome, PASS, SHOP, passLevel, addPassXp, buildPass, openShop, buildMissions, makeShareImage, chatSay, missionEvent, get missionTab() { return missionTab; }, set missionTab(v) { missionTab = v; } };
boot();

;
// Fans of Rumble · Frases y emoticonos en la partida: el botón del bocadillo, el panel (opción A, elegida por Daniel),
// los bocadillos encima de cada sede y la CPU, que contesta. En PvP viajan dentro del mensaje de turno (19b-pvp.js: PVP.frase).
// No tocan la simulación: no pueden descuadrar una partida PvP. Los datos están en js/retos-armario.js; el armario, en core/js/frases.js.
'use strict';
const FRP = { cd: 2.5, max: 3, ventana: 10, dura: 2.8 };   // segundos entre una y otra · como mucho 3 cada 10 s · lo que dura el bocadillo
const FR_ST = { abierto: false, mias: [], mute: false, ultimaCpu: 0, raf: 0, vivos: [], visto: { estado: '', p: 0, e: 0 } };
// lo que dice la CPU (según la empresa rival; con una facción corrompida, las de «otros»)
const FR_CPU = {
  microblizz: { inicio: ['Tu juego ha sido adquirido', 'Bienvenido a la reestructuración'], responde: ['Hemos tomado nota', 'Pasa por caja', 'Eso no estaba en el contrato', 'Tu opinión ha sido archivada'], gana: ['Despedido', 'Rentabilidad récord'], pierde: ['Esa torre nos sobraba', 'Ya la cobraremos en un DLC'] },
  phony: { inicio: ['Esto ahora es de suscripción'], responde: ['Mensaje solo para suscriptores Plus', 'Remasterizado a 70 €', 'Error de conexión. Pague para reintentar'], gana: ['Renovación automática activada'], pierde: ['Servidores en mantenimiento'] },
  iahorro: { inicio: ['Te ha sustituido una IA'], responde: ['Generado en 3 segundos', 'Como modelo de lenguaje, me río', 'Respuesta optimizada'], gana: ['Optimizado'], pierde: ['Error 404: torre no encontrada'] },
  otros: { inicio: ['¡Hola!', 'Que gane el mejor'], responde: ['Bien jugado', 'Uy…', 'JAJAJA', '¿Y eso?'], gana: ['¡Toma!', 'Para la próxima'], pierde: ['Uy…', 'Ha sido el lag'] },
};
const frEnPartida = () => G.state === 'play' && !G.autoplay;
const frRivalFuera = () => !!SAVE.frOff || FR_ST.mute;
const frCpuDe = () => FR_CPU[G.efac] || (G.mode === 'camp' || G.mode === 'boss' ? FR_CPU[ownerOf()] : null) || FR_CPU.otros;
const frRivalNombre = () => (PVP.on ? PVP.rival || 'Rival' : G.efac && FACTIONS[G.efac] ? enemyLabel(G.efac) : ownerName());

/* ---------- el bocadillo: arriba el del rival, abajo el tuyo ---------- */
function frBocadillo(quien, f) {   // f: { frase } | { emote } | { txt } (lo de la CPU)
  const el = $(quien === 'yo' ? '#fr-yo' : '#fr-rival'); if (!el) return;
  const D = f.frase ? FRD('frase')[f.frase] : f.emote ? FRD('emote')[f.emote] : null;
  if ((f.frase || f.emote) && !D) return;   // un id que no existe (otra versión): no se enseña
  const nombre = quien === 'yo' ? pname() : frRivalNombre();
  el.className = 'fr-bubble ' + (quien === 'yo' ? 'yo' : 'rival') + (f.emote ? ' em' : '') + (D && D.rar ? ' rar-' + D.rar : '');
  el.style.setProperty('--rc', D ? rarColor(D.rar) : '#c3c9d4');
  el.innerHTML = `<b class="fr-who">${esc(nombre)}</b>` + (f.emote ? `<canvas data-em="${f.emote}" data-lw="92" aria-hidden="true"></canvas>` : `<span class="fr-say">${esc(f.frase ? D.t : f.txt)}</span>`);
  if (f.emote) pintaEmote(el.querySelector('canvas'), f.emote, 92, 0);
  el.hidden = false; el.classList.remove('sale'); void el.offsetWidth; el.classList.add('sale');
  const v = { el, t0: performance.now(), em: f.emote && D.anim ? f.emote : null };
  FR_ST.vivos = FR_ST.vivos.filter(x => x.el !== el).concat(v);
  clearTimeout(el._tm); el._tm = setTimeout(() => { el.classList.add('fuera'); setTimeout(() => { el.hidden = true; el.classList.remove('fuera'); }, 280); FR_ST.vivos = FR_ST.vivos.filter(x => x !== v); }, FRP.dura * 1000);
  if (v.em && !FR_ST.raf) FR_ST.raf = requestAnimationFrame(frAnima);
}
function frAnima(now) {   // los emoticonos que se mueven (billetes, directo, el foco de la directora)
  FR_ST.raf = 0; let alguno = false;
  for (const v of FR_ST.vivos) if (v.em) { const cv = v.el.querySelector('canvas'); if (cv) { pintaEmote(cv, v.em, 92, (now - v.t0) / 1000); alguno = true; } }
  if (alguno) FR_ST.raf = requestAnimationFrame(frAnima);
}
function frLimpia() { for (const s of ['#fr-yo', '#fr-rival']) { const el = $(s); if (el) { clearTimeout(el._tm); el.hidden = true; } } FR_ST.vivos = []; frCierra(); }

/* ---------- mandar una ---------- */
function frPuede() {
  const ahora = performance.now() / 1000; FR_ST.mias = FR_ST.mias.filter(t => ahora - t < FRP.ventana);
  const ult = FR_ST.mias[FR_ST.mias.length - 1];
  if (ult != null && ahora - ult < FRP.cd) return false;
  return FR_ST.mias.length < FRP.max;
}
function frManda(f) {
  if (!frEnPartida()) return;
  if (!frPuede()) { play('deny'); toast('Más despacio: hasta Microblizz respira entre reunión y reunión'); return; }
  FR_ST.mias.push(performance.now() / 1000); frCierra(); play('pop'); frBocadillo('yo', f); frBoton();
  stat('frase', 1);
  if (PVP.on) { PVP.frase = f.frase ? 'f:' + f.frase : 'e:' + f.emote; return; }   // sale con el próximo turno
  if (Math.random() < 0.65) frCpu('responde', 1.1 + Math.random() * 0.9);
}
// la CPU dice algo (con un poco de retraso, y no más de una vez cada 6 s)
function frCpu(cuando, retraso = 0.6) {
  if (PVP.on || G.mode === 'sandbox' || frRivalFuera()) return;
  const ahora = performance.now() / 1000; if (ahora - FR_ST.ultimaCpu < 6) return; FR_ST.ultimaCpu = ahora;
  const L = frCpuDe()[cuando]; if (!L) return;
  setTimeout(() => { if (frEnPartida() && !frRivalFuera()) { play('blip'); frBocadillo('rival', { txt: pick(L) }); } }, retraso * 1000);
}
// lo del rival en PvP (lo llama pvpRecibir)
function frDelRival(cod) {
  if (typeof cod !== 'string' || frRivalFuera() || !frEnPartida()) return;
  const [t, id] = cod.split(':'); if ((t !== 'f' && t !== 'e') || !id) return;
  play('blip'); frBocadillo('rival', t === 'f' ? { frase: id } : { emote: id });
}

/* ---------- el botón y el panel ---------- */
function frBoton() {
  const b = $('#btn-fr'); if (!b) return;
  b.hidden = !frEnPartida() || !ARM() || !!G.tutMatch;   // en la partida guiada no sale (allí se aprende a jugar cartas)
  if (b.hidden && FR_ST.abierto) frCierra();
  const ahora = performance.now() / 1000, ult = FR_ST.mias[FR_ST.mias.length - 1], falta = ult == null ? 0 : Math.max(0, FRP.cd - (ahora - ult));
  b.style.setProperty('--cd', String(falta / FRP.cd)); b.classList.toggle('espera', falta > 0);
}
function frAbre() {
  if (!frEnPartida()) return;
  const P = frasesPuestas(), p = $('#fr-panel');
  p.innerHTML = `<div class="frp-h"><b class="ol">TUS FRASES</b><button class="frp-mute${FR_ST.mute ? ' on' : ''}" id="frp-mute" aria-pressed="${FR_ST.mute}">${FR_ST.mute ? ICO_MUDO : ICO_VOZ}<span>${FR_ST.mute ? 'Rival silenciado' : 'Silenciar al rival'}</span></button></div>`
    + `<div class="frp-f">${P.frase.map(id => { const D = FRD('frase')[id]; return `<button class="frp-fr" data-frm="frase:${id}" style="--rc:${rarColor(D.rar)}">${esc(D.t)}</button>`; }).join('')}</div>`
    + `<div class="frp-e">${P.emote.map(id => { const D = FRD('emote')[id]; return `<button class="frp-em rar-${D.rar}" data-frm="emote:${id}" style="--rc:${rarColor(D.rar)}" aria-label="${esc(D.name)}"><canvas data-em="${id}" data-lw="64" aria-hidden="true"></canvas></button>`; }).join('')}</div>`
    + '<p class="frp-pie">Cámbialas en el <b>Armario</b> (tu perfil).</p>';
  pintaEmotes(p);
  for (const b of p.querySelectorAll('[data-frm]')) b.onclick = e => { e.stopPropagation(); const [t, id] = b.dataset.frm.split(':'); frManda(t === 'frase' ? { frase: id } : { emote: id }); };
  $('#frp-mute').onclick = e => { e.stopPropagation(); FR_ST.mute = !FR_ST.mute; play('select'); if (FR_ST.mute) { const r = $('#fr-rival'); r.hidden = true; } frAbre(); };
  p.hidden = false; FR_ST.abierto = true; $('#btn-fr').setAttribute('aria-expanded', 'true'); play('select');
}
function frCierra() { const p = $('#fr-panel'); if (p) p.hidden = true; FR_ST.abierto = false; const b = $('#btn-fr'); if (b) b.setAttribute('aria-expanded', 'false'); }
const ICO_VOZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const ICO_MUDO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';

(function frMonta() {
  const ui = $('#ui'); if (!ui || $('#btn-fr')) return;
  ui.insertAdjacentHTML('beforeend', '<div class="fr-bubble rival" id="fr-rival" hidden aria-live="polite"></div><div class="fr-bubble yo" id="fr-yo" hidden></div>'
    + '<div id="fr-panel" hidden></div>');
  // v0.9.118 (opción C de Daniel): el botón va al final de la fila del CAOS, en la franja de las cartas, sin tapar el campo
  const fila = document.querySelector('#tray .chaos-row');
  (fila || ui).insertAdjacentHTML('beforeend', '<button id="btn-fr" class="btn-fr" hidden aria-label="Frases y emoticonos" aria-expanded="false"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 6.5h22a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14l-6.5 5v-5H5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z" fill="#fff6ea" stroke="#20102c" stroke-width="2.6" stroke-linejoin="round"/><circle cx="10" cy="15" r="2.2" fill="#a3168f"/><circle cx="16" cy="15" r="2.2" fill="#a3168f"/><circle cx="22" cy="15" r="2.2" fill="#a3168f"/></svg></button>');

  const b = $('#btn-fr');
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); if (FR_ST.abierto) { frCierra(); play('select'); } else frAbre(); });
  $('#fr-panel').addEventListener('pointerdown', e => e.stopPropagation());
  // tocar fuera del panel lo cierra (y ese toque no hace nada más)
  window.addEventListener('pointerdown', e => { if (FR_ST.abierto && !e.target.closest('#fr-panel, #btn-fr')) frCierra(); }, true);
  // vigila la partida: al empezar, al caer torres y al acabar (sin tocar la simulación)
  setInterval(() => {
    const V = FR_ST.visto, st = G.state;
    if (st !== V.estado) {
      if (st === 'countdown') { frLimpia(); FR_ST.mias = []; FR_ST.mute = false; FR_ST.ultimaCpu = 0; PVP.frase = null; }
      if (st === 'play' && V.estado === 'countdown' && Math.random() < 0.45) frCpu('inicio', 1.2);
      if (st !== 'play' && st !== 'paused') frLimpia();
      if (st === 'paused') frCierra();
      V.estado = st;
    }
    if (S && st === 'play') {
      const yo = verEquipo(), otro = other(yo);
      if (S[otro].crowns > V.e) { if (Math.random() < 0.5) frCpu('gana', 0.9); }
      if (S[yo].crowns > V.p) { if (Math.random() < 0.4) frCpu('pierde', 1.4); }
      V.p = S[yo].crowns; V.e = S[otro].crowns;
    } else if (st === 'countdown') { V.p = 0; V.e = 0; }
    frBoton();
  }, 200);
})();

/* ---------- Opciones: frases del rival sí / no ---------- */
(function frOpcion() {
  const fila = document.querySelector('#btn-chat') && document.querySelector('#btn-chat').closest('.opt-row'); if (!fila || $('#btn-frases')) return;
  fila.insertAdjacentHTML('afterend', '<div class="opt-row"><span><b>Frases del rival</b><br>Las frases y los emoticonos que te manda el rival (o la CPU) durante la partida.</span><button class="btn-ghost ol" id="btn-frases">SÍ</button></div>');
  const pinta = () => { $('#btn-frases').textContent = SAVE.frOff ? 'NO' : 'SÍ'; };
  $('#btn-frases').addEventListener('click', () => { SAVE.frOff = !SAVE.frOff; saveGame(); pinta(); play('select'); });
  $('#btn-options').addEventListener('click', pinta); pinta();
})();
