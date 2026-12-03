// Fans Of · paquete games/ratkov/paquetes/juego-2.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/ratkov/paquetes/juego-2.js.lineas.json
// Fans of Ratkov · LA INCURSIÓN: entrar por un sitio al azar, registrar contenedores (se mantiene el botón y lo de dentro aparece poco a poco),
// la ventisca que llega (el reloj: cuando llega, el frío te mata en segundos), las salidas (el metro siempre; el puente, según el día;
// la alcantarilla, con palanca) y el final: si sales, te lo quedas todo; si caes, pierdes lo que llevabas menos la riñonera.
'use strict';
const RAID = { activa: false, t: 0, dur: 540, ventisca: 0, eq: null, mochila: [], bolsillos: [], rinonera: [], cuentas: {}, salidas: {}, dano: 0, deDonde: null, cerca: null, registro: null, salida: null, hayAuditor: false, hayLag: false, aviso2: false, aviso1: false, abierto: null };
const VALOR_ENTRADA = () => valorLista(RAID.mochila) + valorLista(RAID.bolsillos);

function sorteaBotin(tabla) {
  if (!tabla) return [];
  const sale = [], lista = tabla.sale.map(s => [s, s[1]]);
  for (const [id, n] of tabla.fijo || []) sale.push(nuevoObj(id, n));
  const veces = entero(tabla.veces[0], tabla.veces[1]);
  for (let k = 0; k < veces; k++) {
    const [id, , a, b] = sorteo(lista); const o = nuevoObj(id, entero(a, b));
    if (ARMAS[id]) o.bal = entero(0, ARMAS[id].carg);
    if (o.dur != null) o.dur = Math.round(o.dur * entre(0.35, 1));
    const igual = sale.find(s => s.id === id && apilable(s)); if (igual) igual.n += o.n; else sale.push(o);
  }
  return sale;
}

function empiezaIncursion() {
  RAID.tuto = false; document.body.classList.remove('en-tuto'); el('h-tuto').hidden = true; if (TUTO.marca) TUTO.marca.visible = false;
  // lo que llevas sale del refugio (si caes, se pierde)
  RAID.avisoSoborno = false; RAID.soborno = null; preparaTren(); preparaMinisMapa(); copiaAntesDeEntrar();
  RAID.seguro = !!SAVE.seguro; SAVE.seguro = false; RAID.phony = null;
  ajustaMochilas(); RAID.eq = copia(SAVE.equipo); RAID.mochila = copia(SAVE.mochila); RAID.bolsillos = copia(SAVE.bolsillos); RAID.rinonera = copia(SAVE.rinonera);
  RAID.dur = dif().dur; RAID.t = 0; RAID.ventisca = 0; RAID.dano = 0; RAID.deDonde = null; RAID.registro = null; RAID.salida = null; RAID.abierto = null; RAID.aviso2 = false; RAID.aviso1 = false;
  RAID.cuentas = { bajas: 0, carroneros: 0, auditor: 0, lag: 0 }; RAID.hayAuditor = false; RAID.hayLag = false; RAID.valorEntrada = VALOR_ENTRADA();
  // el mapa como nuevo: contenedores cerrados, cuerpos fuera, la verja del despacho cerrada
  MAPA.contenedores = MAPA.contenedores.filter(c => c.tipo !== 'cadaver');
  // algunas cosas vienen con cerradura: las cajas fuertes siempre; archivadores y cajas militares, a veces
  for (const c of MAPA.contenedores) { c.abierto = false; c.cosas = null; c.dim = null; c.cerradura = !c.tuto && (c.tipo === 'caja_fuerte' || (c.tipo === 'archivador' && azar(0.4)) || (c.tipo === 'militar' && azar(0.3))); if (c.tipo === 'verja') { c.cerrado = true; c.sol.abierto = false; c.verja.visible = true; } }
  limpiaEnemigos(); limpiaBalas(); quitaJugador();
  RAID.salidas = {}; for (const s of SALIDAS) RAID.salidas[s.id] = s.siempre || s.pide ? true : azar(s.prob);
  const ent = ENTRADAS[entero(0, ENTRADAS.length - 1)];
  creaJugador(ent.x, ent.z, ent.a);
  pueblaMapa();
  // no puede haber nadie encima de donde entras
  for (const e of ENEMIGOS) if (lejos(e.x, e.z, JUG.x, JUG.z) < 22) { e.casa = libreCerca(e.casa.x + (e.x - JUG.x) * 0.8, e.casa.z + (e.z - JUG.z) * 0.8, e.radio); e.x = e.casa.x; e.z = e.casa.z; }
  el('titulo').hidden = true; el('refugio').hidden = true;
  RAID.activa = true; MOTOR.escena.fog.near = 50; MOTOR.escena.fog.far = 95;
  muestraHud(true); musica('ciber');
  avisa(tr('Has entrado en el Distrito Microblizz. Encuentra botín y sal antes de la ventisca.'), 'info');
  const abiertas = SALIDAS.filter(s => RAID.salidas[s.id]).map(s => tr(s.n) + (s.pide ? ' (' + tr('con palanca') + ')' : s.cond === 'horario' ? ' (' + tr('a ratos') + ')' : s.cond === 'sinMochila' ? ' (' + tr('sin mochila') + ')' : '')).join(', ');
  setTimeout(() => avisa(trf('Salidas de hoy: %1.', abiertas), 'info'), 1500);
  if (!RAID.salidas.puente) setTimeout(() => avisa(tr('El puente del este está cerrado hoy, pero su guardia acepta sobornos.'), 'info'), 3200);
}

function avanzaIncursion(dt) {
  if (!RAID.activa) return;
  RAID.t += dt;
  avanzaTren(dt);
  // la ventisca: los últimos 90 segundos sube; al final, ruge
  const queda = RAID.dur - RAID.t;
  RAID.ventisca = queda > 90 ? 0 : queda > 0 ? 0.35 * (1 - queda / 90) : Math.min(1, 0.35 + (-queda) / 20);
  if (queda < 120 && !RAID.aviso2) { RAID.aviso2 = true; avisa(tr('La ventisca llega en 2 minutos. Busca una salida.'), 'malo'); play('alarma'); }
  if (queda < 45 && !RAID.aviso1) { RAID.aviso1 = true; avisa(tr('¡La ventisca está aquí! Sal ya o te congelarás.'), 'malo'); play('alarma'); }
  const f = MOTOR.escena.fog; f.near = 50 - RAID.ventisca * 44; f.far = 95 - RAID.ventisca * 72;
  MOTOR.hemi.intensity = 0.68 - RAID.ventisca * 0.2;
  vientoSuena(0.15 + RAID.ventisca * 0.85);
  if (RAID.tuto) avanzaTutorial(dt);
  avanzaMini(dt); avanzaCura(dt); avanzaMinisMapa(dt);
  avanzaJugador(dt); avanzaEnemigos(dt); avanzaBalas(dt); avanzaGranadas(dt); avanzaParticulas(dt);
  if (!JUG || !JUG.vivo) return;
  // registrar: lo más cercano que se pueda abrir
  RAID.cerca = null; let dMin = 1.9;
  for (const c of MAPA.contenedores) { const d = lejos(JUG.x, JUG.z, c.x, c.z); if (d < dMin) { dMin = d; RAID.cerca = c; } }
  const c = RAID.cerca;
  avanzaSoborno(); avanzaTrampaCerca();   // junto al puente cerrado, el toque de REGISTRAR soborna (antes de que lo gaste frotarse las manos)
  // en el móvil basta un toque: registra solo mientras sigas al lado (moverte lejos o disparar lo corta)
  // junto a un bidón con fuego (y sin nada que registrar al lado): cada toque frota las manos y calienta mucho, más si vas rápido
  const alFuego = !c && fuegoCerca(JUG.x, JUG.z) < RADIO_CALOR;
  RAID.alFuego = alFuego && JUG.frio > 1;
  const frota = pulsado('frota') | (!c && pulsado('registrar'));
  if (frota && alFuego) frotaManos();
  if (pulsado('registrar') && c) RAID.tapReg = c;
  if (RAID.tapReg && RAID.tapReg !== c) RAID.tapReg = null;
  const quiere = ENT.accion || (!!RAID.tapReg && RAID.tapReg === c);
  if (c && quiere && !JUG.uso && JUG.recarga <= 0) {
    if (c.tipo === 'verja' && c.cerrado) {
      if (cuantos(RAID.mochila, 'tarjeta') + cuantos(RAID.bolsillos, 'tarjeta') + cuantos(RAID.rinonera, 'tarjeta') <= 0) { if (!RAID.registro) avisa(tr('Cerrado. Hace falta la tarjeta roja de directivo.'), 'malo'); RAID.registro = { c, t: 0, max: 99 }; }
      else { if (!RAID.registro || RAID.registro.c !== c) RAID.registro = { c, t: 0, max: 2.2 }; RAID.registro.t += dt; if (RAID.registro.t >= 2.2) abreVerja(c); }
    } else if (c.abierto && c.tipo !== 'verja') { if (!RAID.registro) { abreBotin(c); RAID.registro = { c, t: 99, max: 99 }; } }
    else if (c.hackeo && !c.abierto) { if (!MINI.tipo && !RAID.registro) abreTerminal(c); RAID.registro = { c, t: 99, max: 99 }; }
    else if (c.cerradura) { if (!MINI.tipo && !RAID.registro) abreCerradura(c); RAID.registro = { c, t: 99, max: 99 }; }
    else if (c.tipo !== 'verja') {
      const base = c.t || (TABLAS[c.tipo] ? TABLAS[c.tipo].t : 1.5), max = base * (SAVE.animal === 'junkcoon' ? 0.5 : 1);
      if (!RAID.registro || RAID.registro.c !== c) { RAID.registro = { c, t: 0, max }; play('registra'); }
      RAID.registro.t += dt; if (Math.random() < dt * 3) play('registra');
      if (RAID.registro.t >= max) { c.abierto = true; if (!c.cosas) c.cosas = c.fijo ? c.fijo.map(([id, n]) => nuevoObj(id, n)) : sorteaBotin(TABLAS[c.tipo]); abreBotin(c, true); RAID.registro.t = 99; }
    }
  } else if (!quiere) RAID.registro = null;
  if (RAID.registro && RAID.registro.t >= 50) RAID.tapReg = null;
  if (RAID.abierto && lejos(JUG.x, JUG.z, RAID.abierto.x, RAID.abierto.z) > 2.6) cierraVentana('v-botin');
  // las salidas
  let enSalida = null;
  for (const s of RAID.tuto ? [TUTO_SALIDA] : SALIDAS) {
    if (!RAID.salidas[s.id] || (s.cond === 'horario' && !(RAID.tren && RAID.tren.esta))) continue;   // el tren, solo mientras está parado
    if (s.dentro ? s.dentro(JUG) : lejos(JUG.x, JUG.z, s.x, s.z) < s.r) enSalida = s;
  }
  if (enSalida) {
    if (enSalida.cond === 'sinMochila' && RAID.eq.mochila) { if (!RAID.salida || RAID.salida.s !== enSalida) { avisa(tr('La rejilla es muy estrecha: con la mochila puesta no pasas. Suéltala en MOCHILA.'), 'malo'); RAID.salida = { s: enSalida, t: 99, bloqueada: true }; } }
    else if (enSalida.pide && cuantos(RAID.mochila, enSalida.pide) + cuantos(RAID.bolsillos, enSalida.pide) + cuantos(RAID.rinonera, enSalida.pide) <= 0) { if (!RAID.salida || RAID.salida.s !== enSalida) { avisa(tr('La tapa no se mueve. Te hace falta una palanca.'), 'malo'); RAID.salida = { s: enSalida, t: 99, bloqueada: true }; } }
    else { if (!RAID.salida || RAID.salida.s !== enSalida) { RAID.salida = { s: enSalida, t: 6 }; play('select'); } RAID.salida.t -= dt; if (RAID.salida.t <= 0) { play('salida'); if (RAID.tuto) terminaTutorial(); else terminaIncursion(true, enSalida); } }
  } else RAID.salida = null;
  RAID.dano = Math.max(0, RAID.dano - dt * 1.5); if (RAID.deDonde) { RAID.deDonde.t -= dt; if (RAID.deDonde.t <= 0) RAID.deDonde = null; }
}
function frotaManos() {
  const ahora = performance.now() / 1000, rapido = ahora - (RAID.frotaT || -9) < 0.4;
  RAID.frotaT = ahora; RAID.frotaRacha = rapido ? Math.min(10, (RAID.frotaRacha || 0) + 1) : 1;
  JUG.frio = Math.max(0, JUG.frio - (5 + RAID.frotaRacha * 0.8));
  RAID.frotaVis = 0.7; RAID.frotaLado = -(RAID.frotaLado || 1);
  play('registra');
}
function abreVerja(c) {
  let q = quitar(RAID.mochila, 'tarjeta', 1); if (!q) q = quitar(RAID.bolsillos, 'tarjeta', 1); if (!q) quitar(RAID.rinonera, 'tarjeta', 1);
  compacta(RAID.mochila); c.cerrado = false; c.sol.abierto = true; c.verja.visible = false; c.abierto = true; c.cosas = [];
  play('puerta'); avisa(tr('El Despacho del Director está abierto. Huele a puro y a despidos.'), 'bien'); RAID.registro = { c, t: 99, max: 99 };
  oyeRuido(c.x, c.z, 20);
}

// el final: sales o caes
function terminaIncursion(vivo, salida) {
  if (!RAID.activa) return;
  RAID.activa = false; cierraTodas(); vientoCalla();
  const cu = SAVE.cuentas; cu.incursiones++; cu.bajas += RAID.cuentas.bajas; cu.carroneros += RAID.cuentas.carroneros; cu.auditor += RAID.cuentas.auditor; cu.lag += RAID.cuentas.lag;
  const valor = valorLista(RAID.mochila) + valorLista(RAID.bolsillos) + valorLista(RAID.rinonera);
  const ganado = Math.max(0, valor - RAID.valorEntrada);
  let perdido = [];
  if (vivo) {
    cu.salidas++; if (salida && salida.id === 'alcantarilla') cu.alcantarilla++;
    cu.mejor = Math.max(cu.mejor, ganado);
    SAVE.equipo = RAID.eq; SAVE.mochila = compacta(RAID.mochila); SAVE.bolsillos = RAID.bolsillos; SAVE.rinonera = RAID.rinonera;
    musica('win');
  } else {
    cu.caidas++;
    perdido = [...['arma1', 'arma2', 'chaleco', 'casco', 'mochila'].map(k => RAID.eq[k]), ...RAID.mochila, ...RAID.bolsillos].filter(Boolean);
    // el seguro de Phony: cada cosa puesta vuelve al alijo… si no pierde el papeleo (3 de cada 10)
    if (RAID.seguro) { RAID.phony = { vuelve: [], perdido: [] }; for (const k of PUESTO) { const o = RAID.eq[k]; if (!o) continue; if (azar(0.7)) { meterAlijo(sinSitio(copia(o))); RAID.phony.vuelve.push(o); } else RAID.phony.perdido.push(o); } }
    SAVE.equipo = { arma1: null, arma2: null, chaleco: null, casco: null, mochila: null }; SAVE.mochila = []; SAVE.bolsillos = [null, null, null]; SAVE.rinonera = RAID.rinonera;
    musica('lose');
  }
  revisaEncargos(); guardaPartida();
  setTimeout(() => muestraFin(vivo, salida, ganado, perdido), vivo ? 400 : 1600);
}

;
// Fans of Ratkov · EL HUD: vida, frío y estados (sangrando, desincronizado, con prisa, helado, sobrepeso), el reloj de la ventisca, el arma
// con sus balas, el peso, lo que estás haciendo (registrar, recargar, curarte), la cuenta atrás de la salida, los avisos, el minimapa,
// los bolsillos y las marcas de los contenedores cercanos. Todo es HTML encima del juego, así se traduce solo.
'use strict';
const HUD = { t: 0, marcas: [], mapa: null, ultimos: {} };
function muestraHud(si) {
  el('hud').hidden = !si;
  if (si) { pintaBolsillos(); if (!HUD.mapa) HUD.mapa = planoDelMapa(4); }
}
// cambia un texto solo si es distinto (para no tocar el HTML en cada fotograma)
function pon(id, txt) { if (HUD.ultimos[id] === txt) return; HUD.ultimos[id] = txt; el(id).textContent = txt; }
function ancho(id, f) { const v = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; if (HUD.ultimos[id] === v) return; HUD.ultimos[id] = v; el(id).style.width = v; }

// el minijuego del fuego: dos manos que se frotan cada vez que tocas (cuanto más rápido, más calienta)
function pintaFrota(dt) {
  const ver = RAID.alFuego || RAID.frotaVis > 0; el('h-frota').hidden = !ver; if (!ver) return;
  RAID.frotaVis = Math.max(0, (RAID.frotaVis || 0) - dt);
  const g = el('h-frota-c').getContext('2d'), v = RAID.frotaVis / 0.7, lado = (RAID.frotaLado || 1) * Math.round(v * 5);
  g.clearRect(0, 0, 48, 28);
  const mano = (x, y, pal) => { g.fillStyle = '#07090c'; g.fillRect(x - 1, y - 1, 14, 18); g.fillRect(x + 12, y + 3, 5, 6); g.fillStyle = pal; g.fillRect(x, y, 12, 16); g.fillRect(x + 12, y + 4, 3, 4); g.fillStyle = '#ffffff55'; g.fillRect(x + 2, y + 2, 3, 6); };
  mano(9 + lado, 7, '#c8322e'); mano(25 - lado, 5, '#8a2a2a');
  if (v > 0.2) { g.fillStyle = '#ffd27a'; for (let i = 0; i < 4; i++) g.fillRect(22 + ((i * 7 + lado * 3) % 9) - 4, 2 + ((i * 5) % 6), 2, 2); }
  const racha = RAID.frotaRacha || 0, rap = RAID.frotaVis > 0 && racha >= 4;
  pon('h-frota-t', rap ? tr('¡QUE ARDE!') : ENT.tactil ? tr('¡FROTA! TOCA RÁPIDO') : trf('¡FROTA! PULSA %1 RÁPIDO', nombreTecla(teclasDe('accion')[0])));
  el('h-frota').classList.toggle('arde', rap);
}
function avanzaHud(dt) {
  if (!JUG) return;
  const J = JUG; HUD.t += dt;
  pon('h-vida-n', String(Math.ceil(J.vida))); ancho('h-vida-b', J.vida / J.max);
  el('h-vida-b').style.background = J.vida < J.max * 0.3 ? '#ff4b5c' : '#7ee04a';
  pon('h-frio-n', String(Math.floor(J.frio))); ancho('h-frio-b', J.frio / 100);
  const ag = J.aguante == null ? 1 : J.aguante; pon('h-aguante-n', String(Math.round(ag * 100))); ancho('h-aguante-b', ag);
  // solo se toca la página cuando algo cambia (en el móvil, cada cambio cuesta)
  const colAg = J.agotado ? '#ff4b5c' : J.corre ? '#ffcb3d' : '#6ad8ff';
  if (HUD.ultimos.colAg !== colAg) { HUD.ultimos.colAg = colAg; el('h-aguante-b').style.background = colAg; }
  if (HUD.ultimos.agacha !== !!J.agacha) { HUD.ultimos.agacha = !!J.agacha; el('b-agacha').classList.toggle('activo', !!J.agacha); pon('b-agacha', J.agacha ? tr('DE PIE') : tr('AGACHARSE')); }
  // DESPEDIR: un cartel encima del enemigo al que puedes despedir por la espalda
  const bd = J.blancoDespide || J.sinAbrecartas, hd = el('h-despide'); hd.hidden = !bd; hd.classList.toggle('falta', !J.blancoDespide);
  if (bd && !J.blancoDespide) { const p = sueloAPantalla(bd.x, 2.4, bd.z); hd.style.left = Math.max(70, Math.min(innerWidth - 70, p.x)) + 'px'; hd.style.top = Math.max(40, p.y) + 'px'; pon('h-despide', tr('SIN ABRECARTAS')); }
  else if (bd) { const p = sueloAPantalla(bd.x, 2.4, bd.z); hd.style.left = Math.max(70, Math.min(innerWidth - 70, p.x)) + 'px'; hd.style.top = Math.max(40, p.y) + 'px'; pon('h-despide', ENT.tactil ? tr('DESPEDIR') : '[' + nombreTecla(teclasDe('despide')[0]) + '] ' + tr('DESPEDIR')); }
  // estados
  const est = []; if (J.sangra) est.push(['SANGRANDO', 'malo']); if (J.lag > 0) est.push(['DESINCRONIZADO', 'raro']); if (J.prisa > 0) est.push(['HORAS EXTRA', 'bien']); if (J.agacha) est.push(['AGACHADO', 'bien']); if (J.agotado) est.push(['SIN ALIENTO', 'malo']);
  if (J.frio >= 100) est.push(['CONGELÁNDOTE', 'malo']); else if (J.frio > 70) est.push(['TIRITANDO', 'malo']);
  if (fuegoCerca(J.x, J.z) < RADIO_CALOR) est.push(['AL CALOR', 'bien']);
  const colFr = fuegoCerca(J.x, J.z) < RADIO_CALOR ? '#ffb347' : ''; if (HUD.ultimos.colFr !== colFr) { HUD.ultimos.colFr = colFr; el('h-frio-b').style.background = colFr; }
  const peso = pesoEncima(RAID.eq, RAID.mochila, RAID.bolsillos, RAID.rinonera); if (peso > PESO_LIBRE) est.push(['SOBREPESO', 'malo']);
  const clave = est.map(e => e[0]).join('|');
  if (HUD.ultimos.est !== clave) { HUD.ultimos.est = clave; el('h-estados').innerHTML = est.map(([t, c]) => '<span class="' + c + '">' + esc(tr(t)) + '</span>').join(''); }
  // el reloj
  const queda = RAID.dur - RAID.t;
  pon('h-reloj-t', queda > 0 ? tr('VENTISCA EN') : tr('VENTISCA')); pon('h-reloj-n', queda > 0 ? mmss(queda) : tr('¡YA!'));
  el('h-reloj').classList.toggle('prisa', queda < 120);
  // el arma
  const o = armaJ(), st = statsArma(o);
  if (o) {
    pon('h-arma-n', nombreDe(o.id));
    pon('h-arma-m', st.anom === 'crack' ? '∞' : (o.bal || 0) + ' / ' + balasDisponibles(st.cal));
    pon('h-arma-r', J.cuelgue > 0 ? tr('NO RESPONDE') : J.recarga > 0 ? tr('RECARGANDO…') : st.anom ? tr(OBJ[o.anom].n) : '');
  } else { pon('h-arma-n', tr('SIN ARMA')); pon('h-arma-m', '—'); pon('h-arma-r', ''); }
  pon('h-peso-n', peso.toFixed(1) + ' / ' + PESO_LIBRE + ' kg'); el('h-peso').classList.toggle('malo', peso > PESO_LIBRE);
  // lo que estás haciendo
  let acc = null, f = 0;
  const r = RAID.registro;
  if (J.uso) { acc = trf('Usando: %1', nombreDe(J.uso.id)); f = 1 - J.uso.t / J.uso.max; }
  else if (J.recarga > 0) { acc = tr('Recargando'); f = 1 - J.recarga / st.rec; }
  else if (r && r.t < r.max && r.max < 50) { acc = r.c.tipo === 'verja' ? tr('Abriendo la verja') : tr('Registrando'); f = r.t / r.max; }
  el('h-accion').hidden = !acc; if (acc) { pon('h-accion-t', acc); ancho('h-accion-b', f); }
  // el botón de acción dice qué harías
  const c = RAID.cerca;
  const txt = !c ? tr('REGISTRAR') : c.tipo === 'verja' ? (c.cerrado ? tr('ABRIR VERJA') : tr('REGISTRAR')) : c.hackeo && !c.abierto ? tr('HACKEAR TERMINAL') : c.cerradura && !c.abierto ? tr('ABRIR CERRADURA') : c.abierto ? tr('MIRAR') : c.tipo === 'cadaver' ? tr('REGISTRAR CUERPO') : tr('REGISTRAR');
  const frota = !c && RAID.alFuego, txtB = RAID.trampaCerca ? tr('DESACTIVAR TRAMPA') : RAID.soborno ? trf('SOBORNAR (%1)', miles(PRECIO_SOBORNO)) : frota ? tr('FROTAR MANOS') : txt;
  pon('b-accion', J.blancoDespide ? tr('DESPEDIR') : txtB); el('b-accion').classList.toggle('apagado', !c && !frota && !J.blancoDespide && !RAID.soborno && !RAID.trampaCerca);
  pintaFrota(dt);
  // el botón de disparar (apuntado automático) se convierte en REGISTRAR si estás junto a algo y no hay nadie a tiro
  if (modoAuto()) {
    const f = el('b-fuego'), accion = (frota || !!c || !!RAID.soborno || !!RAID.trampaCerca) && !ENT.blanco && !ENT.fuego && !(c && c.tipo === 'verja' && !c.cerrado && c.abierto && !c.cosas);
    const modo = J.blancoDespide ? 'despide' : accion ? 'accion' : 'fuego';
    f.dataset.modo = modo; f.classList.toggle('accion', modo !== 'fuego'); pon('b-fuego', modo === 'despide' ? tr('DESPEDIR') : accion ? txtB : tr('DISPARAR'));
  }
  // la salida
  const s = RAID.salida; el('h-salida').hidden = !s || s.bloqueada;
  if (s && !s.bloqueada) { pon('h-salida-n', trf('SALIENDO POR: %1', tr(s.s.n).toUpperCase())); pon('h-salida-t', String(Math.ceil(s.t))); }
  // efectos de pantalla
  const u = MOTOR.postMat.uniforms; u.frio.value = Math.max(0, (J.frio - 40) / 60); u.dano.value = RAID.dano; u.lag.value = J.lag > 0 ? 0.8 : J.cuelgue > 0 ? 0.4 : 0; u.hora.value = HUD.t; u.blanco.value = RAID.ventisca * 0.45;
  // la mira del ratón
  const mira = el('h-mira'); mira.hidden = ENT.tactil || !ENT.raton; if (!mira.hidden) { mira.style.left = ENT.raton.x + 'px'; mira.style.top = ENT.raton.y + 'px'; mira.classList.toggle('lejos', !!(st && ENT.distRaton > st.alc)); }
  // bolsillos (cuántos quedan)
  if ((HUD.tb = (HUD.tb || 0) + dt) > 0.3) { HUD.tb = 0; pintaBolsillos(); }
  marcasContenedores(); pintaMinimapa();
}

/* ---------- avisos ---------- */
function avisa(texto, tipo = 'info') {
  const caja = el('h-avisos'); if (!caja) return;
  const d = document.createElement('div'); d.className = 'aviso ' + tipo; d.textContent = texto; caja.prepend(d);
  while (caja.children.length > (ENT.tactil ? 2 : 4)) caja.lastChild.remove();   // en el móvil, dos a la vez: más tapan el juego
  setTimeout(() => d.classList.add('fuera'), 4200); setTimeout(() => d.remove(), 5000);
  // con la mochila o el botín abiertos los avisos quedan debajo de la ventana: los que importan (no cabe, te dan…) salen también arriba
  if (tipo === 'malo' && typeof ventanaAbierta === 'function' && ventanaAbierta() && typeof toast === 'function') toast(texto);
}

/* ---------- bolsillos: tres casillas rápidas ---------- */
function pintaBolsillos() {
  const caja = el('h-bolsillos'); if (!caja || !RAID.bolsillos) return;
  const clave = RAID.bolsillos.map(o => (o ? o.id + o.n : '-')).join(','); if (HUD.ultimos.bol === clave) return; HUD.ultimos.bol = clave;
  caja.innerHTML = RAID.bolsillos.map((o, i) => '<button type="button" class="bolsillo" data-i="' + i + '">' + (o ? imgObj(o.id) + (o.n > 1 ? '<b>' + o.n + '</b>' : '') : '') + '<kbd>' + (i + 1) + '</kbd></button>').join('');
  caja.querySelectorAll('.bolsillo').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); PULSO.add('b' + (+b.dataset.i + 1)); }));
}

/* ---------- marcas sobre los contenedores cercanos (para que se vean entre la nieve) ---------- */
function marcasContenedores() {
  const cerca = MAPA.contenedores.filter(c => c.tipo !== 'verja' && lejos(JUG.x, JUG.z, c.x, c.z) < 9 && !(c.abierto && c.cosas && !c.cosas.length)).slice(0, 10);
  while (HUD.marcas.length < cerca.length) { const d = document.createElement('i'); d.className = 'marca-c'; el('hud').appendChild(d); HUD.marcas.push(d); }
  HUD.marcas.forEach((d, i) => {
    const c = cerca[i]; d.hidden = !c; if (!c) return;
    const p = sueloAPantalla(c.x, 1.2, c.z); d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
    d.className = 'marca-c' + (c.abierto ? ' visto' : '') + (c === RAID.cerca ? ' cerca' : '') + (c.tipo === 'cadaver' ? ' cuerpo' : '') + (c.tipo === 'grieta' ? ' raro' : '');
  });
}

/* ---------- el plano del mapa (para el minimapa y la ventana del mapa) ---------- */
function planoDelMapa(k) {
  const W = (MAPA.x1 - MAPA.x0) * k, H = (MAPA.z1 - MAPA.z0) * k, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), X = x => (x - MAPA.x0) * k, Z = z => (z - MAPA.z0) * k;
  g.fillStyle = '#c8d0da'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#7a7470'; g.fillRect(0, Z(4), W, 8 * k); g.fillRect(X(-34), Z(-44), 8 * k, 48 * k); g.fillRect(X(-4), Z(12), 8 * k, 44 * k);
  g.fillStyle = '#a8a49e'; g.fillRect(X(-15), Z(-51), 30 * k, 26 * k); g.fillRect(X(-18), Z(-27), 36 * k, 26 * k);
  for (const s of MAPA.solidos) {
    if (s.x0 < MAPA.x0 - 1 || s.x1 > MAPA.x1 + 1 || s.z0 < MAPA.z0 - 1 || s.z1 > MAPA.z1 + 1) continue;
    g.fillStyle = s.tipo === 'edificio' ? '#3a3e48' : s.tipo === 'verja' ? '#c8202c' : s.h > 1.3 ? '#5a5e66' : '#8a8680';
    g.fillRect(X(s.x0), Z(s.z0), Math.max(1, (s.x1 - s.x0) * k), Math.max(1, (s.z1 - s.z0) * k));
  }
  return c;
}
function pintaMinimapa() {
  const cv = el('h-mapa'), g = cv.getContext('2d'), k = 4, W = cv.width, H = cv.height;
  g.fillStyle = '#0b0d12'; g.fillRect(0, 0, W, H);
  const sx = (JUG.x - MAPA.x0) * k - W / 2, sz = (JUG.z - MAPA.z0) * k - H / 2;
  g.drawImage(HUD.mapa, -sx, -sz);
  for (const s of SALIDAS) { if (!RAID.salidas[s.id] || (s.cond === 'horario' && !(RAID.tren && RAID.tren.esta))) continue; const x = (s.x - MAPA.x0) * k - sx, y = (s.z - MAPA.z0) * k - sz; const dentro = x > 4 && y > 4 && x < W - 4 && y < H - 4; const cx = Math.max(4, Math.min(W - 4, x)), cy = Math.max(4, Math.min(H - 4, y)); g.fillStyle = s.pide ? '#ffcb3d' : '#7ee04a'; g.fillRect(cx - (dentro ? 4 : 3), cy - (dentro ? 4 : 3), dentro ? 8 : 6, dentro ? 8 : 6); }
  // con el radar de un terminal: los enemigos, en rojo
  if (RAID.radar > 0) { g.fillStyle = RAID.radar < 5 && Math.sin(HUD.t * 12) > 0 ? '#7a2a30' : '#ff4b5c'; for (const e of ENEMIGOS) if (e.vivo) { const x = (e.x - MAPA.x0) * k - sx, y = (e.z - MAPA.z0) * k - sz; if (x > 2 && y > 2 && x < W - 2 && y < H - 2) g.fillRect(x - 2, y - 2, 4, 4); } }
  // tú, con tu flecha
  g.save(); g.translate(W / 2, H / 2); g.rotate(-JUG.a + Math.PI); g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(0, -6); g.lineTo(4, 4); g.lineTo(-4, 4); g.closePath(); g.fill(); g.restore();
  if (RAID.deDonde) { g.save(); g.translate(W / 2, H / 2); g.rotate(-RAID.deDonde.a + Math.PI); g.fillStyle = 'rgba(255,75,92,' + Math.min(1, RAID.deDonde.t) + ')'; g.fillRect(-10, -H / 2 + 2, 20, 4); g.restore(); }
  g.strokeStyle = '#40525a'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
}

;
// Fans of Ratkov · LA MOCHILA TETRIS EN PANTALLA: pinta cuadrículas (la mochila, la riñonera, un contenedor) y casillas sueltas
// (los bolsillos) y deja arrastrar las piezas con el dedo o el ratón de una a otra. La pieza va un poco por encima del dedo para que se
// vea dónde cae; las casillas se ponen verdes si cabe y rojas si no. Se gira tocando dos veces, con el botón GIRAR mientras arrastras
// o con la tecla R. Tocar una pieza la elige (la ventana enseña qué es y qué puedes hacer con ella).
// Cada ventana describe sus «sitios» y llama a REJ.monta(); cuando algo cambia, REJ avisa con alCambiar() para que la ventana se repinte.
'use strict';
const REJ = { sitios: [], C: 40, arr: null, sel: null, op: {}, toque: { o: null, t: 0 } };
const EL_PIEZA = new WeakMap(); // el elemento de cada pieza en pantalla (fuera del objeto, para que no se guarde en la partida)

/* ---------- lo que se puede hacer con cada sitio ---------- */
// sitio = { id, raiz, lista, dim } (cuadrícula) o { id, raiz, lista, i } (una casilla suelta de la lista, los bolsillos)
const esCasilla = s => s.i != null;
function piezasDe(s) {
  if (esCasilla(s)) { const o = s.lista[s.i]; return o ? [o] : []; }
  return s.lista.filter(o => o && o.gx != null);
}
const posDe = (s, o) => (esCasilla(s) ? [0, 0, 0] : [o.gx, o.gy, o.gr || 0]);
function puedeEn(s, o, rot, x, y) {
  if (s.acepta && !s.acepta(o)) return false;
  if (esCasilla(s)) return x === 0 && y === 0 && celdasDe(o.id) === 1 && (!s.lista[s.i] || s.lista[s.i] === o);
  return cabeEn(s.lista, s.dim, o.id, rot, x, y, o);
}
function quitaDe(s, o) {
  if (esCasilla(s)) { s.lista[s.i] = null; return; }
  const k = s.lista.indexOf(o); if (k >= 0) s.lista.splice(k, 1); if (s.alQuitar) s.alQuitar(o, k);
}
function ponEn(s, o, rot, x, y) {
  if (esCasilla(s)) { sinSitio(o); s.lista[s.i] = o; return; }
  o.gx = x; o.gy = y; o.gr = rot; if (s.alPoner) s.alPoner(o); else s.lista.push(o);
}
const sitioDeId = id => REJ.sitios.find(s => s.id === id);
function sitioDePieza(o) { return REJ.sitios.find(s => piezasDe(s).includes(o)); }

/* ---------- montar y pintar ---------- */
function montaRejillas(sitios, op = {}) {
  REJ.sitios = sitios.filter(s => s.raiz); REJ.op = op; REJ.C = op.C || REJ.C;
  if (REJ.sel && !REJ.sitios.some(s => piezasDe(s).includes(REJ.sel))) REJ.sel = null;
  for (const s of REJ.sitios) {
    const d = esCasilla(s) ? { w: 1, h: 1 } : s.dim, C = REJ.C;
    s.raiz.classList.add('rej'); s.raiz.classList.toggle('bolsillo-rej', esCasilla(s));
    s.raiz.style.width = d.w * C + 'px'; s.raiz.style.height = d.h * C + 'px'; s.raiz.style.setProperty('--c', C + 'px');
    s.raiz.innerHTML = '';
    for (const o of piezasDe(s)) s.raiz.appendChild(elPieza(s, o));
    if (!s.raiz.dataset.rejMontada) { s.raiz.dataset.rejMontada = '1'; enganchaRejilla(s.raiz); }
    s.raiz.dataset.rej = s.id;
  }
}
function elPieza(s, o) {
  const [x, y, rot] = posDe(s, o), f = formaDe(o.id, rot), C = REJ.C, e = document.createElement('div');
  const oculta = s.oculto && s.oculto(o);
  e.className = 'pieza' + (o === REJ.sel ? ' sel' : '') + (oculta ? ' oculta' : '');
  Object.assign(e.style, { left: x * C + 'px', top: y * C + 'px', width: f.w * C + 'px', height: f.h * C + 'px' });
  if (oculta) { for (const [a, b] of f.c) { const q = document.createElement('i'); Object.assign(q.style, { left: a * C + 'px', top: b * C + 'px', width: C + 'px', height: C + 'px' }); e.appendChild(q); } return e; }
  const cv = lienzoPieza(o.id, rot), img = document.createElement('canvas'); img.width = cv.width; img.height = cv.height; img.getContext('2d').drawImage(cv, 0, 0); e.appendChild(img);
  if (o.n > 1) { const n = document.createElement('b'); n.textContent = o.n; e.appendChild(n); }
  else if (ARMAS[o.id]) { const n = document.createElement('b'); n.textContent = (o.bal || 0) + '/' + statsArma(o).carg; e.appendChild(n); }
  if (o.fir) { const m = document.createElement('u'); e.appendChild(m); }
  EL_PIEZA.set(o, e); return e;
}
const repintaRejillas = () => { if (REJ.op.alCambiar) REJ.op.alCambiar(); };

/* ---------- el dedo ---------- */
function celdaBajo(raiz, cx, cy) { const r = raiz.getBoundingClientRect(); return [Math.floor((cx - r.left - 2) / REJ.C), Math.floor((cy - r.top - 2) / REJ.C)]; }
const subeDedo = e => (e.pointerType === 'touch' ? Math.round(REJ.C * 1.1) : 0);
function enganchaRejilla(raiz) {
  raiz.addEventListener('pointerdown', e => {
    const s = sitioDeId(raiz.dataset.rej); if (!s || REJ.arr) return;
    const [x, y] = celdaBajo(raiz, e.clientX, e.clientY);
    const o = esCasilla(s) ? s.lista[s.i] : piezaEn(s.lista, x, y);
    if (!o || (s.oculto && s.oculto(o))) { if (REJ.sel) { REJ.sel = null; if (REJ.op.alElegir) REJ.op.alElegir(null); repintaRejillas(); } return; }
    e.preventDefault(); e.stopPropagation(); raiz.setPointerCapture(e.pointerId);
    const r = EL_PIEZA.get(o).getBoundingClientRect();
    REJ.arr = { o, s, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, va: false, rot: posDe(s, o)[2], destino: null, sube: subeDedo(e), raiz };
  });
  raiz.addEventListener('pointermove', e => {
    const A = REJ.arr; if (!A || e.pointerId !== A.id) return;
    if (!A.va && Math.hypot(e.clientX - A.x0, e.clientY - A.y0) < 8) return;
    if (!A.va) { A.va = true; REJ.sel = A.o; A.el = EL_PIEZA.get(A.o); flota().appendChild(A.el); A.el.classList.add('vuela'); el('b-girar-flota').hidden = false; if (REJ.op.alElegir) REJ.op.alElegir(A.o, A.s); }
    A.ex = e.clientX; A.ey = e.clientY; colocaFlotante();
  });
  const fin = e => { const A = REJ.arr; if (!A || e.pointerId !== A.id) return; sueltaPieza(e.type === 'pointercancel'); };
  raiz.addEventListener('pointerup', fin); raiz.addEventListener('pointercancel', fin);
}
function flota() { let f = el('flota'); if (!f) { f = document.createElement('div'); f.id = 'flota'; document.body.appendChild(f); } return f; }
function colocaFlotante() {
  const A = REJ.arr, C = REJ.C, f = formaDe(A.o.id, A.rot);
  const left = A.ex - A.dx, top = A.ey - A.dy - A.sube;
  Object.assign(A.el.style, { left: left + 'px', top: top + 'px', width: f.w * C + 'px', height: f.h * C + 'px' });
  document.querySelectorAll('.sombra-rej').forEach(n => n.remove()); A.destino = null;
  for (const s of REJ.sitios) {
    const r = s.raiz.getBoundingClientRect(), d = esCasilla(s) ? { w: 1, h: 1 } : s.dim;
    const x = Math.round((left - r.left - 2) / C), y = Math.round((top - r.top - 2) / C);
    if (x + f.w <= 0 || y + f.h <= 0 || x >= d.w || y >= d.h) continue;
    if (esCasilla(s) && (x !== 0 || y !== 0)) continue;
    // soltar encima de un montón igual lo junta
    const otra = esCasilla(s) ? s.lista[s.i] : piezaEn(s.lista, x + f.c[0][0], y + f.c[0][1]);
    const junta = otra && otra !== A.o && apilable(otra) && juntables(otra, A.o) && otra.n < OBJ[otra.id].max;
    const si = junta || puedeEn(s, A.o, A.rot, x, y); A.destino = { s, x, y, si, junta: junta ? otra : null };
    for (const [a, b] of f.c) {
      const gx = x + a, gy = y + b; if (gx < 0 || gy < 0 || gx >= d.w || gy >= d.h) continue;
      const n = document.createElement('i'); n.className = 'sombra-rej ' + (si ? 'si' : 'no');
      Object.assign(n.style, { left: gx * C + 'px', top: gy * C + 'px', width: C + 'px', height: C + 'px' }); s.raiz.appendChild(n);
    }
    break;
  }
}
function sueltaPieza(cancela) {
  const A = REJ.arr; REJ.arr = null; el('b-girar-flota').hidden = true;
  document.querySelectorAll('.sombra-rej').forEach(n => n.remove());
  if (!A.va) {
    // un toque: elige; dos toques seguidos: gira donde está
    const ahora = performance.now();
    if (REJ.toque.o === A.o && ahora - REJ.toque.t < 340) { REJ.toque = { o: null, t: 0 }; giraEnSitio(A.o); return; }
    REJ.toque = { o: A.o, t: ahora }; REJ.sel = A.o; if (REJ.op.alElegir) REJ.op.alElegir(A.o, A.s); repintaRejillas(); return;
  }
  A.el.remove();
  const D = A.destino;
  if (!cancela && D && D.si) {
    if (D.junta) {
      const m = Math.min(OBJ[D.junta.id].max - D.junta.n, A.o.n); D.junta.n += m; A.o.n -= m;
      if (A.o.n <= 0) quitaDe(A.s, A.o);
    } else {
      const [x0, y0, r0] = posDe(A.s, A.o);
      quitaDe(A.s, A.o);
      if (puedeEn(D.s, A.o, A.rot, D.x, D.y)) ponEn(D.s, A.o, A.rot, D.x, D.y); else ponEn(A.s, A.o, r0, x0, y0);
    }
    if (REJ.op.alMover) REJ.op.alMover(A.o, A.s, D.s);
    play('select');
  } else if (D && !D.si) { avisa(tr(pick(NO_CABE)), 'malo'); play('deny'); }
  repintaRejillas();
}
const NO_CABE = ['No cabe. Microblizz recomienda la mochila Premium.', 'No cabe. Prueba a girarlo.', 'Ahí no entra. Ni con calzador.'];
function giraEnSitio(o) {
  const s = sitioDePieza(o); if (!s || esCasilla(s)) return;
  const rot = ((o.gr || 0) + 1) % 4;
  for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1], [-2, 0], [0, -2]]) if (cabeEn(s.lista, s.dim, o.id, rot, o.gx + dx, o.gy + dy, o)) { o.gr = rot; o.gx += dx; o.gy += dy; play('select'); repintaRejillas(); return; }
  avisa(tr('Girado no cabe ahí. Muévelo a un hueco más grande.'), 'malo'); play('deny');
}
function giraVolando() {
  const A = REJ.arr; if (!A || !A.va) return;
  const antes = formaDe(A.o.id, A.rot); A.rot = (A.rot + 1) % 4; const f = formaDe(A.o.id, A.rot), C = REJ.C;
  const fx = A.dx / (antes.w * C), fy = A.dy / (antes.h * C); A.dx = (1 - fy) * f.w * C; A.dy = fx * f.h * C;
  const cv = lienzoPieza(A.o.id, A.rot), c = A.el.querySelector('canvas'); if (c) { c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); }
  colocaFlotante();
}
// el tamaño de casilla que cabe en una ventana de «ancho» píxeles para «columnas» casillas
const casillaPara = (ancho, columnas) => Math.max(26, Math.min(52, Math.floor(ancho / columnas)));

window.addEventListener('keydown', e => {
  if (e.code !== 'KeyR' || !REJ.sitios.length) return;
  if (REJ.arr && REJ.arr.va) { giraVolando(); e.stopImmediatePropagation(); e.preventDefault(); }
  else if (REJ.sel && EL_PIEZA.get(REJ.sel) && document.body.contains(EL_PIEZA.get(REJ.sel))) { giraEnSitio(REJ.sel); e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
(function () {
  const b = document.getElementById('b-girar-flota');
  if (b) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); giraVolando(); });
})();
