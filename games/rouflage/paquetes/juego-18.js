// Fans Of · paquete games/rouflage/paquetes/juego-18.js (construir, ADR 276): 7 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-18.js.lineas.json
// Fans of Rouflage · TRAE A UN COLADO (referidos, boceto 4 aprobado por Daniel el 23-10-2026). Cada cuenta tiene su código; el enlace ?inv=CODIGO
// lo apunta en quien llega nuevo (rouflage_ref_apuntar, servidor/80-rouflage-referidos.sql). Cuando el nuevo juega su SEGUNDA partida (rouflage_ref_partida,
// al acabar cada una), ganan los dos: él 300 Gotas y quien le invitó 200, y quien invita se lleva premios del armario al traer 1, 3, 5 y 10 amigos
// (las piezas «Trae amigos · N»). El código también viaja solo en los enlaces de reto (reto.js) y de sala (pvp-pantallas.js): cada cosa que compartes trae gente.
'use strict';

const REF = { codigo: '', datos: null, pidiendo: null };
const refUrl = c => urlJuego() + '?inv=' + c;      // (dentro de la app, la dirección de la web: util.js)
const refLee = k => { try { return localStorage.getItem(k) || ''; } catch (_) { return ''; } };
const refPon = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (_) { /* sin guardar */ } };
// añade tu código a un enlace que vas a compartir (si ya lo sabes)
const refEnlace = url => (REF.codigo ? url + (url.includes('?') ? '&' : '?') + 'inv=' + REF.codigo : url);

// tu código y tus amigos (la primera vez el servidor te da el código)
function refPide() {
  if (REF.pidiendo) return REF.pidiendo;
  if (!RFRED.conSesion()) return Promise.resolve(null);
  REF.pidiendo = Promise.resolve(RFRED.rpc('rouflage_ref_mio', {})).then(d => { REF.datos = d; REF.codigo = (d && d.codigo) || ''; refPon('rouflage-mi-codigo', REF.codigo); return d; })
    .catch(e => { console.warn('[referidos]', e); return null; }).finally(() => { REF.pidiendo = null; });
  return REF.pidiendo;
}

/* ---------- al llegar por un enlace ?inv= ---------- */
// lo llama el arranque: guarda el código (para apuntarlo en cuanto haya sesión) y lo quita de la dirección
function refEntrada() {
  const q = new URLSearchParams(location.search), c = (q.get('inv') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (c.length === 6 && !refLee('rouflage-inv-hecho')) refPon('rouflage-inv', c);
  if (q.has('inv')) { q.delete('inv'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
  refApunta();
}
function refApunta() {
  const c = refLee('rouflage-inv'); if (!c || !RFRED.conSesion()) return;
  Promise.resolve(RFRED.rpc('rouflage_ref_apuntar', { p_codigo: c })).then(r => {
    refPon('rouflage-inv', ''); refPon('rouflage-inv-hecho', '1');
    if (r && r.ok) avisa(tr('Te ha invitado {n}: al jugar tu segunda partida, ganáis los dos', { n: r.nombre || tr('un amigo') }), 'bueno');
    if (r && (r.ok || r.ya)) Promise.resolve(RFRED.rpc('rouflage_amigo_anadir', { p_codigo: c })).then(() => { if (typeof amgLatido === 'function') amgLatido(); }).catch(() => {});      // y quedáis de amigos (amigos.js)
  }).catch(e => {
    const m = String((e && e.message) || e);
    if (/codigo_no_valido|es_tuyo|cuenta_antigua/.test(m)) { refPon('rouflage-inv', ''); refPon('rouflage-inv-hecho', '1'); }      // no vale: se olvida. Sin red: se intenta la próxima vez
  });
}
// al acabar cada partida: si llegaste invitado, se cuenta (en la segunda, premio para los dos)
function refPartida() {
  if (!refLee('rouflage-inv-hecho') || refLee('rouflage-inv-cobrado') || !RFRED.conSesion()) return;
  Promise.resolve(RFRED.rpc('rouflage_ref_partida', {})).then(r => {
    if (!r) return;
    if (r.premio) {
      refPon('rouflage-inv-cobrado', '1'); play('crown');
      avisa(tr('¡Premio de amigos! {g} Gotas para ti y otras para {n}', { g: r.gotas || 300, n: r.padrino || tr('tu amigo') }), 'bueno');
      if (typeof RFS !== 'undefined' && RFS.activo()) Promise.resolve(CUENTA.rpc('rf_estado', {})).then(e => { if (e) { RFS.aplica(e); if (!E('p-titulo').hidden) refrescaTitulo(); } }).catch(() => {});      // las Gotas nuevas, ya
    } else if (r.nada) refPon('rouflage-inv-cobrado', '1');
  }).catch(() => { /* sin red: la próxima */ });
}

/* ---------- la pantalla TRAE A UN COLADO ---------- */
// los premios de reclutador: las piezas del armario «Trae amigos · N», ordenadas
function refPremios() {
  const out = [];
  for (const c of CATALOGO_AR) for (const it of c.items) { const m = it.de === 'amigos' && /· (\d+)$/.exec(String(it.txt)); if (m) out.push({ cat: c.id, it, n: +m[1] }); }
  return out.sort((a, b) => a.n - b.n);
}
async function abreInvita() {
  pantalla('p-invita'); refPinta();
  if (!RFRED.conSesion()) { E('inv-codigo').textContent = '—'; E('inv-nota').textContent = tr('Necesitas conexión para tener tu código.'); return; }
  await refPide(); refPinta();
}
function refPinta() {
  const d = REF.datos || { amigos: [], cuentan: 0 }, n = d.cuentan || 0;
  E('inv-codigo').textContent = REF.codigo || '…';
  E('b-inv-compartir').disabled = !REF.codigo;
  E('inv-nota').textContent = '';
  const prem = refPremios(), sig = prem.find(p => p.n > n), tope = sig ? sig.n : (prem.length ? prem[prem.length - 1].n : 1);
  E('inv-escalera-t').textContent = tr('PREMIOS DE RECLUTADOR · {n} DE {t}', { n, t: tope });
  E('inv-barra').style.width = Math.round(Math.min(1, n / tope) * 100) + '%';
  const esc = E('inv-escalera'); esc.innerHTML = '';
  for (const p of prem) {
    const hecho = n >= p.n, el = document.createElement('div');
    el.className = 'inv-esc' + (hecho ? ' hecho' : p === sig ? ' siguiente' : '');
    const k = arLienzo(40, 40); arPinta(k, (c, w) => p.it.x(c, w)); el.appendChild(k);
    const s = document.createElement('small'); s.textContent = p.n === 1 ? tr('1 amigo') : tr('{n} amigos', { n: p.n }); el.appendChild(s);
    const b = document.createElement('b'); b.textContent = tr(p.it.n); el.appendChild(b);
    esc.appendChild(el);
  }
  const lista = E('inv-lista'); lista.innerHTML = '';
  for (const a of (d.amigos || []).slice(0, 6)) {
    const f = document.createElement('div'); f.className = 'inv-fila';
    const nom = document.createElement('span'); nom.textContent = a.nombre || tr('Fan'); f.appendChild(nom);
    const est = document.createElement('b'); est.textContent = a.cuenta ? tr('Ya cuenta') : tr('{n} de 2 partidas', { n: a.partidas || 0 }); est.className = a.cuenta ? 'si' : ''; f.appendChild(est);
    lista.appendChild(f);
  }
  lista.hidden = !(d.amigos || []).length;
}
async function refComparte() {
  if (!REF.codigo) return;
  play('select');
  const url = refUrl(REF.codigo), texto = tr('Juega conmigo a Fans of Rouflage, el escondite con pintura. Con mi código {c} ganamos los dos.', { c: REF.codigo });
  if (await appCompartir(texto, url)) return;      // dentro de la app: el menú de Android (util.js)
  if (navigator.share) { navigator.share({ title: 'Fans of Rouflage', text: texto, url }).catch(() => { /* cancelado */ }); return; }
  Promise.resolve(navigator.clipboard && navigator.clipboard.writeText(texto + ' ' + url)).then(() => avisa(tr('Enlace copiado: pégaselo a tus amigos'), 'bueno')).catch(() => avisa(url, 'bueno'));
}

function preparaReferidos() {
  if (!PANTALLAS.includes('p-invita')) PANTALLAS.push('p-invita');
  REF.codigo = refLee('rouflage-mi-codigo');
  E('b-inv-compartir').onclick = refComparte;
  E('b-inv-volver').onclick = () => { play('select'); irTitulo(); };
  // al acabar cada partida se cuenta para el premio de amigos (como el aviso de guardar el progreso, titulo.js)
  const fin = economiaPartida;
  economiaPartida = r => { refPartida(); return fin(r); };
}

;
// Fans of Rouflage · EL RETO «¿ME ENCUENTRAS?» (bocetos 5 y 6, aprobados por Daniel el 23-10-2026). Al acabar una partida de colado, COMPARTIR guarda tu
// escondite en el servidor (rouflage_reto_crear, servidor/79-rouflage-retos.sql: mapa, sitio, postura, animal y tu pintura) y manda la foto CON EL ENLACE
// ?reto=CODIGO. Quien lo abre (sin cuenta, sin descargar nada) ve quién le reta y en qué sala está, y juega un mini reto de becario: luces encendidas,
// empieza cerca de esa sala, 20 segundos y 3 cartas de despido, nada de bots ni de pistas. Al acabar se apunta el resultado y puede DEVOLVERLE EL RETO
// (jugar de colado y compartir su propia foto) o jugar una partida entera. La foto, el sitio y la pintura se guardan al hacer la foto (foto.js).
'use strict';

const RETO = { activo: false, d: null, tiempo: 20, cartas: 3, creando: null, codigo: '' };
const retoUrl = c => refEnlace(urlJuego() + '?reto=' + c);      // con tu código de amigo, si lo tienes (referidos.js)

// crear el reto con lo que guardó la foto (FOTO.reto): una vez por foto. Devuelve el código, o null si no hay red (entonces se comparte sin enlace de reto)
function retoCrear() {
  const f = FOTO.reto; if (!f) return Promise.resolve(null);
  if (RETO.creando) return RETO.creando;
  const cuerpo = { p_mapa: f.mapa, p_x: f.x, p_y: f.y, p_postura: f.postura, p_animal: f.animal, p_piel: f.piel, p_camo: f.camo, p_nombre: (typeof TIT !== 'undefined' && TIT.nombre) || '' };
  RETO.creando = Promise.race([RFRED.rpc('rouflage_reto_crear', cuerpo), new Promise((_, no) => setTimeout(() => no(new Error('tarda')), 4000))])
    .then(r => (RETO.codigo = (r && r.codigo) || '')).catch(e => { console.warn('[reto]', e); RETO.creando = null; return null; });
  return RETO.creando;
}

/* ---------- abrir un reto: ?reto=CODIGO ---------- */
// lo llama el arranque (principal.js): si el enlace trae un reto, se abre en vez del título. Devuelve si lo ha abierto
function retoEntrada() {
  const q = new URLSearchParams(location.search), c = (q.get('reto') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  if (c.length !== 5) return false;
  q.delete('reto'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);      // recargar no vuelve a abrirlo
  retoAbre(c); return true;
}
async function retoAbre(c) {
  escenaTitulo(); pantalla('p-reto'); retoPinta('cargando');
  let d = null; try { d = await RFRED.rpcAnon('rouflage_reto_leer', { p_codigo: c }); } catch (e) { console.warn('[reto]', e); }
  if (!d || !d.piel || !MAPAS[d.mapa]) { retoPinta('error'); return; }
  RETO.d = d; retoPinta('intro');
}
// la ventana del reto: cargando, no existe, la presentación y el resultado
function retoPinta(estado, res) {
  const d = RETO.d, caja = E('reto-caja'); caja.dataset.estado = estado; E('p-reto').classList.toggle('abajo', estado === 'fin');
  const t = E('reto-titulo'), s = E('reto-sub'), x = E('reto-datos');
  E('b-reto-ir').hidden = estado !== 'intro'; E('b-reto-devolver').hidden = E('b-reto-jugar').hidden = estado !== 'fin';
  E('b-reto-titulo').hidden = estado === 'fin' || estado === 'cargando';
  x.textContent = '';
  if (estado === 'cargando') { t.textContent = tr('¿ME ENCUENTRAS?'); s.textContent = tr('Cargando el reto…'); return; }
  if (estado === 'error') { t.textContent = tr('ESTE RETO NO EXISTE'); s.textContent = tr('Puede que el enlace esté mal copiado o que el reto tenga más de 30 días. Pero puedes jugar igual.'); return; }
  const quien = d.nombre || tr('Tu amigo'), z = zonaEnMapa(d);
  if (estado === 'intro') {
    t.textContent = tr('RETO DE {n}', { n: quien.toUpperCase() });
    s.textContent = tr('Se ha escondido en {sala} ({mapa}). Tienes {s} segundos y {c} cartas de despido. Toca donde creas que está.', { sala: z, mapa: tr(MAPAS[d.mapa].nombre), s: RETO.tiempo, c: RETO.cartas });
    x.textContent = d.jugados ? tr('Lo han encontrado {e} de {j}', { e: d.encontrados, j: d.jugados }) : tr('Eres el primero en intentarlo');
    return;
  }
  // el resultado
  t.textContent = res.encontrado ? tr('¡ENCONTRADO EN {s} S!', { s: Math.max(1, Math.round(res.segundos)) }) : tr('¡SE TE HA ESCAPADO!');
  s.textContent = res.encontrado ? tr('{n} se lo merecía. Ahora te toca esconderte a ti.', { n: quien }) : tr('{n} estaba ahí, delante de tus narices. ¿Te vengas?', { n: quien });
  x.textContent = res.jugados ? tr('Lo han encontrado {e} de {j}', { e: res.encontrados, j: res.jugados }) : '';
}
// el nombre de la sala donde está escondido (cargando ese mapa un momento si hace falta: los nombres salen de sus datos)
function zonaEnMapa(d) {
  try { if (MAPA.id !== d.mapa) cargaMapa(d.mapa); const z = zonaEn(d.x, d.y); return z && z.nombre ? tr(z.nombre) : tr('el mapa'); } catch (e) { return tr('el mapa'); }
}

// un sitio libre para empezar: en la misma sala que el escondido, a 150-260 de distancia (o más cerca si la sala es pequeña)
function retoSitio(x, y) {
  const z = zonaEn(x, y);
  for (const [r0, r1, misma] of [[150, 260, true], [90, 170, true], [120, 260, false]]) {
    for (let i = 0; i < 250; i++) {
      const a = Math.random() * TAU, r = r0 + Math.random() * (r1 - r0), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (px < 30 || py < 40 || px > ANCHO - 30 || py > ALTO - 10) continue;
      if (misma && z && zonaEn(px, py) !== z) continue;
      if (cabe(px, py)) return [px, py];
    }
  }
  return SALIDA_CAZADORES[1];
}

/* ---------- la partida del reto ---------- */
function retoEmpieza() {
  const d = RETO.d; if (!d) return;
  audioInit(); play('select'); pantalla(null);
  if (MAPA.id !== d.mapa) cargaMapa(d.mapa);
  limpiaPartida(); modoPon({ m: 'normal', x: { dia: 1 } });      // con las luces encendidas, como en la foto
  RETO.activo = true; J.modo = 'cazador'; J.t = 0; eventosPrepara();
  // el escondido: su animal, su postura y su pintura, ya congelado. No silba ni se mueve
  const k = nuevoEnte('camaleon', NOMBRES[d.animal] ? d.animal : 'bunny', d.nombre || tr('Tu amigo'), d.x, d.y);
  cambiaPostura(k, POSTURAS[d.postura] ? d.postura : 'firmes'); k.silbido = 1e9; k.granada = 0; k.reto = true; k.congelado = true; k.hielo = 1;
  const img = new Image();
  img.onload = () => { k.pctx.save(); k.pctx.globalCompositeOperation = 'copy'; k.pctx.drawImage(img, 0, 0); k.pctx.restore(); k.pintado = true; mideCamuflaje(k); };
  img.src = 'data:image/png;base64,' + d.piel;
  // tú: el becario, cerca y mirando hacia su sala
  const [sx, sy] = retoSitio(d.x, d.y);
  const yo = nuevoEnte('cazador', 'becario', tr('Tú'), sx, sy); yo.jugador = true; J.yo = yo; J.cuenta = yo.pts; yo.balas = RETO.cartas;
  yo.dir = Math.atan2(d.y - sy, d.x - sx); yo.mira = d.x >= sx ? 1 : -1; vistePartida(yo, ropaPartida());
  cambiaFase('caza');
  J.reloj = RETO.tiempo; J.recta = true; J.pings = 1e9;      // sin RECTA FINAL ni pistas: solo tus ojos
  cartel(tr('¡ENCUÉNTRALO!'), tr('{s} segundos y {c} cartas', { s: RETO.tiempo, c: RETO.cartas }));
  avanzaCamara(0, true); refrescaHud(true);
}
// el final del reto: en vez de la pantalla de siempre, el resultado (y se apunta en el servidor)
function retoAcaba(victoria) {
  REPORTE.suceso('reto', { victoria: !!victoria });
  J.fase = 'fin'; J.tFase = 0; J.finMostrado = true; RETO.activo = false;
  const k = J.camaleones.find(e => e.reto), segundos = RETO.tiempo - Math.max(0, J.reloj);
  if (k && !k.fuera) { descongela(k); fxTexto(k.x, k.y - 74, k.nombre, '#fff6ea', 14); }
  play(victoria ? 'crown' : 'deny'); if (typeof chatConsejoCierra === 'function') chatConsejoCierra();
  const res = { encontrado: victoria, segundos, jugados: (RETO.d.jugados || 0) + 1, encontrados: (RETO.d.encontrados || 0) + (victoria ? 1 : 0) };
  Promise.resolve(RFRED.rpcAnon('rouflage_reto_resultado', { p_codigo: RETO.d.codigo, p_encontrado: victoria, p_segundos: segundos })).catch(() => {});
  setTimeout(() => { pantalla('p-reto'); retoPinta('fin', res); }, 1300);
}

function preparaReto() {
  if (!PANTALLAS.includes('p-reto')) PANTALLAS.push('p-reto');
  E('b-reto-ir').onclick = retoEmpieza;
  E('b-reto-titulo').onclick = () => { play('select'); RETO.d = null; irTitulo(); };
  E('b-reto-jugar').onclick = () => { play('select'); RETO.d = null; irTitulo(); };
  E('b-reto-devolver').onclick = () => { RETO.d = null; abreBots('camaleon'); avisa(tr('Escóndete y, al acabar, comparte tu foto para devolverle el reto'), 'bueno'); };
  // el reto acaba con su propia pantalla, no con la del final de siempre
  const fin = termina;
  termina = (victoria, motivo, f) => { if (!RETO.activo || !J.camaleones.some(e => e.reto)) { RETO.activo = false; return fin(victoria, motivo, f); } if (J.fase !== 'fin') retoAcaba(!!victoria); };
}

;
// Fans of Rouflage · LA BARRA DE ARRIBA DE LOS MENÚS y EL BOTÓN DE ATRÁS (decidido por Daniel el 24-10-2026: «tengo que tirar para abajo y para arriba
// y buscar dónde volver»). Cada menú que tiene un botón de volver recibe arriba una barra fija con una flecha naranja a la izquierda y su título en medio;
// la flecha pulsa el botón de volver de siempre (así hace lo mismo que hacía), y ese botón de abajo se esconde. Solo se desplaza lo de dentro del menú.
// Además el botón de atrás del móvil (la app de Android o el gesto del navegador) vuelve al menú anterior; en partida abre la pausa.
// Lo que no lleva flecha: el título, MI ESCENARIO (tiene su barra), la pausa, el final y los avisos pequeños (cada botón hace una cosa distinta).
'use strict';
// pantalla → botón que hace de «volver». En «Cómo se juega» ENTENDIDO se queda también abajo: la primera vez es el que te lleva a jugar.
const BARRA_MENU = {
  volver: {
    'p-bots': 'b-bots-volver', 'p-ayuda': 'b-ayuda-ok', 'p-opciones': 'b-opciones-ok', 'p-pvp': 'b-pvp-volver', 'p-amigos': 'b-amigos-volver',
    'p-clasif': 'b-clasif-volver', 'p-pvp-info': 'b-info-ok', 'p-armario': 'b-ar-volver', 'p-tienda': 'b-tienda-volver', 'p-gacha': 'b-gacha-volver',
    'p-pase': 'b-pase-volver', 'p-misiones': 'b-mis-volver', 'p-talentos': 'b-tal-volver', 'p-diario': 'b-diario-volver',
    'p-amigoslista': 'b-amg-volver', 'p-temporada': 'b-tem-volver', 'p-invita': 'b-inv-volver', 'p-perfil': 'b-pf-volver',
  },
  seQueda: ['b-ayuda-ok'],
  // donde el título va dentro de una cabecera propia, se sube la cabecera entera
  cabecera: { 'p-armario': '.ar-cabeza', 'p-gacha': '.gacha-cab' },
};
const FLECHA_ATRAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function preparaBarrasMenu() {
  for (const [id, idVolver] of Object.entries(BARRA_MENU.volver)) {
    const p = E(id), vol = E(idVolver); if (!p || !vol) continue;
    const caja = p.querySelector(':scope > .caja'); if (!caja || caja.querySelector(':scope > .mb-barra')) continue;
    p.classList.add('con-barra');
    const barra = document.createElement('div'); barra.className = 'mb-barra';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mb-atras'; b.id = 'mb-atras-' + id.slice(2);
    b.setAttribute('data-tr-aria', ''); b.setAttribute('aria-label', typeof tr === 'function' ? tr('Volver') : 'Volver'); b.innerHTML = FLECHA_ATRAS;
    b.onclick = () => { if (!vol.disabled) vol.click(); };
    const titulo = (BARRA_MENU.cabecera[id] && caja.querySelector(BARRA_MENU.cabecera[id])) || caja.querySelector(':scope > h2');
    const medio = titulo || document.createElement('span'); medio.classList.add('mb-titulo');
    // una cabecera propia (con su contador o su botón de info) ocupa también el hueco de la derecha
    if (titulo && titulo.tagName !== 'H2') { medio.classList.add('mb-ancho'); barra.append(b, medio); } else barra.append(b, medio, document.createElement('span'));
    caja.prepend(barra);
    if (!BARRA_MENU.seQueda.includes(idVolver)) vol.classList.add('mb-escondido');
    const viejo = caja.querySelector('.gacha-atras'); if (viejo && viejo !== vol) viejo.classList.add('mb-escondido');
    // al abrir el menú, su contenido empieza arriba
    new MutationObserver(() => { if (!p.hidden) caja.scrollTop = 0; }).observe(p, { attributes: true, attributeFilter: ['hidden'] });
  }
}

/* ---------- el botón de atrás del móvil ---------- */
function pantallaVisible() { return [...document.querySelectorAll('.pantalla')].find(p => !p.hidden) || null; }
// devuelve true si ha hecho algo (y entonces no hay que salir del juego)
function atrasMovil() {
  const avisoCompra = document.querySelector('.ar-compra:not([hidden])');
  if (avisoCompra && typeof arCompraCierra === 'function') { arCompraCierra(); return true; }
  const p = pantallaVisible();
  if (p) {
    if (p.id === 'p-titulo') return false;
    const f = p.querySelector('.mb-atras'); if (f) { f.click(); return true; }
    if (p.id === 'p-pausa') { E('b-seguir').click(); return true; }
    if (p.id === 'p-escenario') { E('b-esc-volver').click(); return true; }
    return true;      // la pausa, el final y los avisos: se responden con sus botones, atrás no hace nada
  }
  if (typeof TALLER !== 'undefined' && TALLER.abierto && typeof cierraTaller === 'function') { cierraTaller(); return true; }
  if (typeof VISITA !== 'undefined' && VISITA.activa) { if (visitaMenuAbierto()) visitaMenuCierra(); else visitaMenu(); return true; }      // de visita: el botón de atrás abre (o cierra) el MENÚ, como la pausa (visita.js)
  if (typeof accionPausa === 'function' && J && (J.fase === 'prep' || J.fase === 'caza' || J.fase === 'cuenta')) { accionPausa(); return true; }
  return true;
}
function preparaAtrasMovil() {
  const nativa = window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform();
  const App = nativa && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App && App.addListener) {
    App.addListener('backButton', e => { if (atrasMovil()) return; if (e && e.canGoBack) history.back(); else if (App.exitApp) App.exitApp(); });
    return;
  }
  if (nativa) return;
  // en el navegador: una entrada de historial de más; si el atrás se usa dentro del juego, se vuelve a poner
  try { history.pushState({ rouflage: 1 }, ''); } catch (_) { return; }
  addEventListener('popstate', () => {
    if (atrasMovil()) { try { history.pushState({ rouflage: 1 }, ''); } catch (_) { /* nada */ } }
    else history.back();
  });
}

/* ---------- el título cabe siempre entero (sin desplazarse arriba y abajo) ---------- */
// Si la pantalla es bajita, el título se reduce entero en la misma proporción hasta caber (--escala-titulo, estilo-barra.css).
function encajaTitulo() {
  const p = E('p-titulo'), c = p && p.querySelector('.titulo-caja'); if (!c || p.hidden) return;
  const r = document.documentElement.style;
  const actual = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--escala-titulo')) || 1;
  const cs = getComputedStyle(p);
  const hueco = p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const natural = c.getBoundingClientRect().height / actual;
  const z = Math.max(0.5, Math.min(1, (hueco - 2) / natural));
  if (Math.abs(z - actual) > 0.005) r.setProperty('--escala-titulo', String(Math.round(z * 1000) / 1000));
}
function preparaTituloFijo() {
  const p = E('p-titulo'), c = p && p.querySelector('.titulo-caja'); if (!c) return;
  const otra = () => requestAnimationFrame(encajaTitulo);
  addEventListener('resize', otra);
  addEventListener('orientationchange', () => setTimeout(otra, 250));
  new MutationObserver(otra).observe(p, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(otra).observe(c, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
  otra();
}

preparaBarrasMenu();
preparaAtrasMovil();
preparaTituloFijo();

;
// Fans of Rouflage · CÓDIGO REGALO (decidido por Daniel el 25-10-2026): en OPCIONES, el botón CÓDIGO REGALO abre una ventana para escribir los
// códigos que se dan en las redes sociales (HALLOWEEN26…). Cada jugador puede canjear cada código una vez; lo comprueba y lo da el servidor
// (rf_canjear, servidor/94-rouflage-codigos.sql): Gotas, Acciones, ropa del armario y pegatinas. Hace falta cuenta (con invitados se podría repetir
// sin fin): a un invitado se le pide crearla y al volver se le abre otra vez la ventana. Las Gotas salen con la mancha de pintura de las misiones
// (celebraGotas, misiones-celebra.js); la ropa y las pegatinas, dibujadas. Los códigos se crean en /gestion → Códigos. Va después de menu-barra.js.
'use strict';

PANTALLAS.push('p-codigo');
BARRA_MENU.volver['p-codigo'] = 'b-cod-volver'; preparaBarrasMenu();      // menu-barra.js ya puso las barras al cargarse: esta se añade ahora (no repite las otras)
ICONOS.regalo = '<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M2.5 9h19v-3.5h-19z"/><path d="M12 5.5v15"/><path d="M12 5.5c-1.6-3.2-5.6-3-5.6-.8 0 1.6 2.6 1.4 5.6.8zM12 5.5c1.6-3.2 5.6-3 5.6-.8 0 1.6-2.6 1.4-5.6.8z"/>';

const COD = { ocupado: false, desde: null };
const COD_ERRORES = {
  no_existe: 'Ese código no existe. Revisa que esté bien escrito.',
  ya_usado: 'Ya has canjeado este código.',
  caducado: 'Este código ya ha caducado.',
  agotado: 'Este código ya se ha agotado.',
  espera: 'Demasiados intentos. Prueba otra vez dentro de un rato.',
  invitado: 'Para canjear códigos necesitas una cuenta.',
};
const codLimpio = t => String(t || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);

function abreCodigo() {
  play('select'); pantalla('p-codigo');
  E('cod-aviso').textContent = ''; E('cod-premio').hidden = true; E('cod-premio').innerHTML = '';
  E('cod-gotas').textContent = String(SAVE.gotas || 0);
}
function codAviso(texto, malo) { const a = E('cod-aviso'); a.textContent = texto; a.classList.toggle('malo', !!malo); }

async function codCanjea() {
  if (COD.ocupado) return;
  const cod = codLimpio(E('cod-campo').value);
  if (cod.length < 3) { play('deny'); codAviso(tr('Escribe el código.'), true); return; }
  if (typeof CUENTA !== 'undefined' && CUENTA.invitado && typeof pedirCuenta === 'function') { play('select'); pedirCuenta(COD_ERRORES.invitado, 'codigo'); return; }
  if (!RFS.activo()) { play('deny'); codAviso(tr('Necesitas conexión para esto'), true); return; }
  COD.ocupado = true; const b = E('b-cod-canjear'); b.disabled = true; codAviso(tr('Comprobando…'));
  COD.desde = b.getBoundingClientRect();
  try {
    const r = await CUENTA.rpc('rf_canjear', { p_clave: 'codigo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8), p_codigo: cod });
    if (r && r.error) {
      play('deny'); codAviso(tr(COD_ERRORES[r.error] || 'Ese código no existe. Revisa que esté bien escrito.'), true);
      if (r.error === 'invitado' && typeof pedirCuenta === 'function') pedirCuenta(COD_ERRORES.invitado, 'codigo');
      return;
    }
    const antes = SAVE.gotas || 0;
    RFS.aplica(r); guardaPartida(); E('cod-campo').value = '';
    codAviso(tr('¡Código canjeado!'));
    codPremio(r.premio || []);
    const ganadas = (SAVE.gotas || 0) - antes;
    if (ganadas > 0) celebraGotas(ganadas, COD.desde, E('cod-gotas'));
    else { play('crown'); E('cod-gotas').textContent = String(SAVE.gotas || 0); }
    if (typeof arPintaTodo === 'function') try { arPintaTodo(); } catch (_) { /* el armario se repinta al abrirlo */ }
  } catch (e) { RFS.error(e); codAviso(RFS.errorTexto(e), true); }
  finally { COD.ocupado = false; b.disabled = false; }
}
// lo que ha tocado: las piezas y pegatinas dibujadas, las Acciones y las Gotas (las Gotas, además, vuelan al contador)
function codPremio(lista) {
  const caja = E('cod-premio'); caja.innerHTML = '';
  const tarjeta = (dibujo, titulo, sub) => {
    const d = document.createElement('div'); d.className = 'cod-cosa';
    const k = arLienzo(64, 64); arPinta(k, dibujo); d.appendChild(k);
    const t = document.createElement('b'); t.className = 'ol'; t.textContent = titulo; d.appendChild(t);
    if (sub) { const s = document.createElement('small'); s.textContent = sub; d.appendChild(s); }
    caja.appendChild(d);
  };
  for (const h of lista) {
    const k = h.pieza || h.repetida;
    if (k) {
      const [c, i] = String(k).split(':'), it = arItem(c, i), cat = arCat(c);
      if (it) tarjeta((cv, w) => it.x(cv, w), tr(it.n), h.repetida ? tr('Ya la tenías: +{n} Gotas', { n: h.gotas }) : cat ? tr(cat.corto) : '');
    } else if (h.todo != null) {      // el código de desarrollo (servidor/95): todas las piezas y, aquí, todos los mapas abiertos
      SAVE.mapasDev = true; guardaPartida();
      tarjeta((cv, w) => ARD.ICONOS.candado(cv, w), tr('¡TODO DESBLOQUEADO!'), tr('{n} cosas nuevas y todos los mapas', { n: h.todo }));
    } else if (h.acciones) tarjeta((cv, w) => pintaAcciones(cv, w), '+' + h.acciones, tr('Acciones'));
    else if (h.gotas) tarjeta((cv, w) => pintaGotas(cv, w), '+' + h.gotas, tr('Gotas'));
  }
  caja.hidden = !caja.children.length;
}

function preparaCodigos() {
  const b = E('b-op-codigo'); if (!b) return;
  b.onclick = abreCodigo;
  E('b-cod-volver').onclick = () => { play('select'); pantalla('p-opciones'); };
  E('b-cod-canjear').onclick = codCanjea;
  const campo = E('cod-campo');
  campo.oninput = () => { const v = codLimpio(campo.value); if (v !== campo.value) campo.value = v; if (E('cod-aviso').classList.contains('malo')) codAviso(''); };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); codCanjea(); } };
  // un invitado que crea la cuenta desde aquí vuelve a la ventana con su código escrito
  hook('cuenta-vuelta', d => { if (d === 'codigo') abreCodigo(); });
}

;
// Fans of Rouflage · RENDIMIENTO de la partida: avisa a core (RENDIMIENTO) de cuándo empieza y acaba una partida, y le da lo que pesa.
// Core mide los fps y los manda solo si el jugador deja encendido «Datos de partida anónimos» (DATOS.activo()); aquí no se envía nada.
'use strict';
let _midiendo = false, _rendT = 0, _fase = null;
function midePartida() {
  if (_fase !== J.fase) { _fase = J.fase; REPORTE.suceso('fase', { id: J.fase, modo: J.modo }); }   // la caja negra: cada cambio de fase de la partida
  const jugando = J.fase === 'prep' || J.fase === 'caza' || J.fase === 'cuenta';
  if (jugando && !_midiendo) { _midiendo = true; RENDIMIENTO.activar({ mostrar: false }); }
  else if (!jugando && _midiendo) { _midiendo = false; RENDIMIENTO.parar(); }
  if (!_midiendo || J.pausa) return;
  const ahora = performance.now(); if (ahora - _rendT < 1000) return; _rendT = ahora;   // los máximos se apuntan una vez por segundo
  RENDIMIENTO.dato('entes', J.entes ? J.entes.length : 0);
}

;
// Fans of Rouflage · EL BUCLE: el reloj de la partida (RELOJ), ajustar el lienzo a la pantalla (ajusta) y cada fotograma: avanzar la partida,
// mover la cámara, dibujar y refrescar el marcador. Lo pone en marcha principal.js al arrancar.
'use strict';

function ajusta() {
  VW = Math.max(240, window.innerWidth); VH = Math.max(200, window.innerHeight);
  DPR = dprGraficos();   // la calidad de OPCIONES (opciones.js): Alta hasta 2 (con más el móvil trabaja el doble y casi no se nota), Normal 1,5, Baja 1
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  if (TALLER.abierto) encuadraTaller();
}
let RELOJ = 0, _ultimo = 0, _latido = 0;
function fotograma(ahora) {
  if (!opcionesFotograma(ahora)) { requestAnimationFrame(fotograma); return; }      // el ahorro de batería se salta fotogramas (opciones.js)
  const dt = Math.min(0.05, (ahora - _ultimo) / 1000 || 0); _ultimo = ahora;
  if (!J.pausa) {
    RELOJ += dt; avanzaPartida(dt); avanzaFx(dt); avanzaTaller(dt); bocadilloAvanza(dt);
    // el corazón: late más deprisa cuanto más sospechan de ti
    if (J.fase === 'caza' && J.peligro > 0.3) { _latido -= dt; if (_latido <= 0) { _latido = 1.05 - J.peligro * 0.6; play('latido', 0.4 + J.peligro * 0.6); } }
  }
  midePartida();
  avanzaCamara(dt); if (!escenarioAbierto()) dibuja(RELOJ); refrescaHud(false); chatAvanza(dt); vigilaMusica();      // en MI ESCENARIO (escenario.js) no se ve el mapa: no se pinta
  requestAnimationFrame(fotograma);
}

;
// Fans of Rouflage (prototipo) · ARRANQUE: espera a las letras (el mapa lleva carteles), construye el mapa, ajusta el lienzo a la
// pantalla y pone en marcha el bucle (comun/partida/bucle.js): solo compone el juego.
'use strict';

async function arranca() {
  traducePagina(); ponIconos();
  // las letras de la serie: se esperan un poco, porque los carteles del mapa se pintan una sola vez
  try { await Promise.race([Promise.all([document.fonts.load('20px "Luckiest Guy"'), document.fonts.load('800 12px "Baloo 2"')]), new Promise(r => setTimeout(r, 2500))]); } catch (_) { /* sin letras: salen las del sistema */ }
  preparaAlubia(); cargaMapa(mapaElegido());
  ajusta(); window.addEventListener('resize', ajusta);
  preparaInterfaz(); BARRAS.escucha(); PINTURA.prepara(); preparaOpciones(); preparaMenusPintar(); preparaEligeMapa(); preparaPvp(); preparaArmario(); preparaEscenario(); preparaDiario(); preparaEconomia(); preparaTienda(); preparaGacha(); preparaReinicio(); preparaZoomCazador(); preparaMisiones(); preparaTalentos(); preparaTitulo(); preparaReto(); preparaReferidos(); preparaAvisos(); preparaGuia(); preparaAmigos(); preparaTemporada(); preparaCodigos(); preparaUnidades();
  try { await Promise.race([RFS.arranca(), new Promise(r => setTimeout(r, 12000))]); } catch (_) { /* sin cuenta: la partida local */ }      // la cuenta del servidor (servidor.js): Gotas, Acciones, colección… Si falla o tarda, el juego arranca igual (antes se quedaba en los tres puntos)
  refEntrada();      // un enlace ?inv= de un amigo (referidos.js)
  const modo = new URLSearchParams(location.search).get('modo');   // ?modo=camaleon o ?modo=cazador entra directo (para probar)
  if (modo === 'camaleon' || modo === 'cazador') { pantalla(null); empiezaPartida(modo); } else if (!retoEntrada()) { irTitulo(); pvpEntradaDirecta(); }      // un enlace ?reto= abre el reto (reto.js) en vez del título
  E('carga').hidden = true;
  requestAnimationFrame(t => { _ultimo = t; fotograma(t); });
}
// al salir de la pestaña en mitad de una partida, pausa
document.addEventListener('visibilitychange', () => { if (document.hidden && !J.pvp && (J.fase === 'prep' || J.fase === 'caza' || J.fase === 'cuenta') && !J.pausa) accionPausa(); });
arranca();
