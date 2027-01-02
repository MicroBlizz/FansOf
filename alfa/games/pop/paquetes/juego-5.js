// Fans Of · paquete games/pop/paquetes/juego-5.js (construir, ADR 276): 94 archivos; la tabla de líneas va en games/pop/paquetes/juego-5.js.lineas.json
// Fans of Pop · SUBES DE NIVEL en la pantalla (adaptador; mundo 56, tarea 744): la ventana para elegir poder. La regla, en
// mundos/mecanicas/charco-horda.js; lo que mira la partida, en partida/mecanicas-partida.js (ppMecResuelve y ppMecToque).
// La ventana sale un momento después de la jugada, nunca sobre un nivel ganado o ya perdido. No tiene X (atrás no la cierra): se elige. Si algo
// la quitara de en medio, el siguiente toque en el tablero la vuelve a abrir. Sin toques, sale antes de dar el nivel por perdido.
'use strict';
const PP_HORDA = (() => {
  const ESPERA = 450;
  const PODER = Object.freeze({
    cruz: { nombre: 'Doble cruz', dibujo: 'f-horda-carta', clase: 'pp-btn', aviso: '¡Toca: llega el doble!' },
    toques: { nombre: '+2 toques', dibujo: 'f-horda-cafe', clase: 'pp-btn2 pp-cobrar', aviso: '¡Dos toques más!' },
    una: { nombre: 'Pop en una', dibujo: 'f-horda-conejo', clase: 'pp-btn2', aviso: '¡Toca la que quieras!' },
    fila: { nombre: 'Barre una fila', dibujo: 'f-horda-corbata', clase: 'pp-btn2 pp-pago', aviso: '¡Toca una fila!' },
  });
  let reloj = null;
  const vigente = T => !!PP_P && PP_P.T === T && !T.hecho && !T.parado && !T.repite;   // (`repite`: el vídeo de la jugada)
  const toca = T => !!(T.mec && T.mec.pendientes && !T.mec.poder);
  const abierta = () => !$pp('#pp-modal').hidden;

  function elige(T, clave) {
    if (!vigente(T) || !PP_MEC_CH.elige(T.mec, clave)) { ppCierra(); return; }
    ppCierra();
    if (clave === 'toques') T.limite += PP_MEC_CH.TOQUES_EXTRA;
    T.jugada = null;   // el vídeo de la mejor jugada no sabe repetir un poder
    T.pista = null; ppManitaSigue(T);
    ppFlota(tr(PODER[clave].aviso), null, 'medio', '#e0458f'); play('ppPremio');
    mira(T); ppMiraSinToques(T);
  }
  function abre(T) {
    if (!vigente(T) || !toca(T) || abierta()) return;
    const t = ppAbre(`<h2>${tr('¡Subes de nivel!')}</h2><p class="pp-sub">${tr('Elige tu poder.')}</p>`);
    t.classList.add('pp-horda');
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    for (const clave of PP_MEC_CH.opciones(T.mec)) {
      const p = PODER[clave], b = ppBoton(tr(p.nombre), p.clase, () => elige(T, clave));
      const img = document.createElement('img'); img.src = ppDibujoRuta(p.dibujo); img.alt = '';
      b.prepend(img); col.appendChild(b);
    }
    play('ppPremio');
  }
  // tras cada jugada: si hay un poder por elegir, la ventana sale cuando se han visto los pops
  function mira(T) {
    if (reloj !== null || !toca(T) || T.hecho || T.repite) return;
    reloj = setTimeout(() => { reloj = null; abre(T); }, ESPERA);
  }
  return Object.freeze({ abre, mira, PODER });
})();

;
// Fans of Pop · INFINITOS DE PROBADOR (dominio; tarea 118, ADR 380, decidido por Arkioner): quien canjea un código regalo con `infinitos_probador` (el que se da
// a quienes prueban la app antes de que salga) tiene corazones infinitos MIENTRAS EL CÓDIGO ESTÉ ENCENDIDO en el servidor. Como el móvil no siempre tiene red,
// el servidor se pregunta al arrancar y lo que contesta vale 48 horas sin conexión (SAVE.infinitasProbador = hasta cuándo, en ms). Van aparte de los infinitos
// comprados, que NO se gastan mientras los de probador valen: al empezar se guarda lo que les quedaba (SAVE.infinitasResto, en ms) y al acabar vuelven a contar.
// Funciones puras: sin SAVE, reloj, red ni dibujo (el ahora lo pasa quien llama). La parte con la partida: js/comun/tienda/probador-juego.js y monedero.js.
// Tests en tests/pop/comun/tienda/probador-reglas.test.mjs.
'use strict';
const PP_PROBADOR = Object.freeze((() => {
  const HORAS_SIN_RED = 48;
  const MS_SIN_RED = HORAS_SIN_RED * 3600000;
  const num = n => (Number.isFinite(n) && n > 0 ? n : 0);
  // ¿alguno de los códigos vivos da infinitos de probador? Si sí, hasta cuándo valen sin red; si no, 0
  function hasta(vivos, ahora) {
    const hay = Array.isArray(vivos) && vivos.some(v => !!v && !!v.premio && v.premio.infinitos_probador === true);
    return hay ? num(ahora) + MS_SIN_RED : 0;
  }
  const activo = (marca, ahora) => num(marca) > num(ahora);
  // estado: { infinitas (fin de los comprados, ms), resto (comprados guardados mientras vale el probador, ms), probador (la marca) } → lo que debe quedar
  // { infinitas, resto, cambia }. Al empezar el probador, lo que quedaba de lo comprado se guarda; al acabar, vuelve a contar desde que acabó el probador.
  function concilia(estado, ahora) {
    const e = estado || {}, t = num(ahora), inf = num(e.infinitas), resto = num(e.resto), marca = num(e.probador);
    if (activo(marca, t) && inf > t) return Object.freeze({ infinitas: 0, resto: resto + (inf - t), cambia: true });
    if (!activo(marca, t) && resto > 0) return Object.freeze({ infinitas: Math.max(marca || t, inf) + resto, resto: 0, cambia: true });
    return Object.freeze({ infinitas: inf, resto, cambia: false });
  }
  // suma `min` minutos de infinitos comprados: con el probador vale, se apuntan al resto (no corren); si no, desde ahora o desde donde acaben los que ya hay
  function suma(estado, min, ahora) {
    const c = concilia(estado, ahora), t = num(ahora), ms = num(min) * 60000;
    if (activo(estado && estado.probador, t)) return Object.freeze({ infinitas: c.infinitas, resto: c.resto + ms });
    return Object.freeze({ infinitas: Math.max(t, c.infinitas) + ms, resto: c.resto });
  }
  // los ms de infinitos comprados que corren ahora (con el probador valiendo, ninguno: están guardados)
  const queda = (estado, ahora) => Math.max(0, concilia(estado, ahora).infinitas - num(ahora));
  return { HORAS_SIN_RED, MS_SIN_RED, hasta, activo, concilia, suma, queda };
})());
if (typeof module !== 'undefined') module.exports = PP_PROBADOR;

;
// Fans of Pop · PERLAS DE REGALO AL GANAR A UN JEFE (dominio puro; tarea 573, diseño en docs/pop/tarea-152/graph.md): cuántas perlas da el jefe
// de un mundo la primera vez que le ganas. Los mundos de siempre dan `cfg.jefe`; en el Valle Arcoíris (mundos 11 a 20) cada jefe da 3 y el
// jefazo, el último, 5. `mundo` cuenta desde 0 (el 11 es el 10). Sin reloj, azar, SAVE ni dibujo; las cifras están en PP_CFG.perlas (js/comun/partida/ajustes.js).
'use strict';
const PP_PERLAS_JEFE = Object.freeze((() => {
  function de(mundo, cfg) {
    const v = cfg.jefeValle;
    if (!v || !Number.isInteger(mundo) || mundo < v.desde || mundo > v.hasta) return cfg.jefe;
    return mundo === v.hasta ? v.jefazo : v.jefe;
  }
  return { de };
})());
if (typeof module !== 'undefined') module.exports = PP_PERLAS_JEFE;

;
// Fans of Pop · MONEDERO (fase 2 de los mundos, 30-10-2026): los CORAZONES que se recargan solos (como Candy Crush: 5, uno
// cada 30 minutos, se pierde uno al fallar un nivel), las MONEDAS (la moneda ganada: solo sale de jugar y nunca se vende,
// ADR 004), los COFRES de premio y lo que se compra con monedas: llenar los corazones y los HUECOS extra del equipo.
// Todo vive en SAVE (no en el camino): empezar de nuevo no devuelve corazones ni quita lo comprado.
'use strict';
// --- corazones ---
// pone al día los corazones según el tiempo que ha pasado (también con el juego cerrado) y dice cuántos hay; con corazones
// infinitos (js/comun/tienda/ofertas.js), siempre llenos mientras duran
function ppVidas() { return ppInfinitas() ? PP_CFG.vida : ppVidasPropias(); }
// los corazones de siempre, sin contar los infinitos (el regalo de Lola los mira con infinitos, tarea 410)
function ppVidasPropias() {
  const ahora = Date.now(), max = PP_CFG.vida, cada = PP_CFG.recarga;
  if (SAVE.vidas >= max) { SAVE.vidaT = ahora; return SAVE.vidas; }
  if (!SAVE.vidaT || SAVE.vidaT > ahora) SAVE.vidaT = ahora;   // reloj cambiado hacia atrás: se cuenta desde ahora
  const n = Math.floor((ahora - SAVE.vidaT) / cada);
  if (n > 0) { SAVE.vidas = Math.min(max, SAVE.vidas + n); SAVE.vidaT = SAVE.vidas >= max ? ahora : SAVE.vidaT + n * cada; ppGuarda(); }
  return SAVE.vidas;
}
// milisegundos hasta el siguiente corazón (0 si están todos)
function ppFaltaVida() { return ppVidas() >= PP_CFG.vida ? 0 : Math.max(0, SAVE.vidaT + PP_CFG.recarga - Date.now()); }
const ppReloj = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// corazones infinitos: los comprados (SAVE.infinitas, hasta cuándo en ms; se compran con perlas o vienen en ofertas y en el pase) y los de probador
// (SAVE.infinitasProbador, mientras su código regalo esté encendido: js/comun/tienda/probador-juego.js). Mientras valen los de probador, los comprados no
// corren: se guardan en SAVE.infinitasResto y vuelven a contar al acabar (reglas en js/comun/tienda/probador-reglas.js)
// pone al día lo comprado con el estado del probador (solo toca SAVE al empezar o acabar el probador; se guarda con el siguiente ppGuarda)
function ppInfinitasConcilia() {
  const c = PP_PROBADOR.concilia({ infinitas: SAVE.infinitas, resto: SAVE.infinitasResto, probador: SAVE.infinitasProbador }, Date.now());
  if (c.cambia) { SAVE.infinitas = c.infinitas; SAVE.infinitasResto = c.resto; }
}
// ¿valen los infinitos de probador? Sin cuenta atrás: duran lo que el código
const ppInfinitasProbador = () => PP_PROBADOR.activo(SAVE.infinitasProbador, Date.now());
function ppInfinitas() { ppInfinitasConcilia(); return ppInfinitasProbador() || (SAVE.infinitas || 0) > Date.now(); }
// los ms que les quedan a los comprados (0 si no hay, y con el de probador valiendo tampoco corren)
function ppInfinitasQueda() { ppInfinitasConcilia(); return Math.max(0, (SAVE.infinitas || 0) - Date.now()); }
// lo que dicen la pastilla y la etiqueta de los corazones infinitos: «hasta el lanzamiento» con el de probador, y si no, el reloj de los comprados
const ppInfinitasReloj = () => (ppInfinitasProbador() ? tr('hasta el lanzamiento') : ppReloj(ppInfinitasQueda()));
function ppDaInfinitas(min) {
  const s = PP_PROBADOR.suma({ infinitas: SAVE.infinitas, resto: SAVE.infinitasResto, probador: SAVE.infinitasProbador }, min, Date.now());
  SAVE.infinitas = s.infinitas; SAVE.infinitasResto = s.resto; ppGuarda();
}
// `guardaRacha`: la racha sigue (Racha a salvo de los compañeros, js/comun/mundos/habilidades-niveles.js)
function ppPierdeVida(guardaRacha = false) {
  if (!guardaRacha) SAVE.racha = PP_PRESION.bajaRacha(SAVE.racha);   // perder un corazón baja la racha un escalón (js/comun/partida/presion.js, tarea #186)
  if (ppInfinitas()) { ppGuarda(); return; }
  ppRetosPierde();   // corta la racha de los retos «sin perder corazón» (js/comun/retos/retos-juego.js); con infinitos no se pierde ninguno
  const lleno = ppVidas() >= PP_CFG.vida, r = PP_BOTE.pierde(SAVE.vidas, ppBote());   // sin corazones propios, del bote de amigos (tarea 756)
  SAVE.vidas = r.vidas;
  if (r.de === 'bote') SAVE.bote = r.bote;
  if (lleno) SAVE.vidaT = Date.now();   // el reloj de la recarga empieza al perder el primero
  ppGuarda();
}
function ppSumaVida(n) { ppVidasPropias(); SAVE.vidas = Math.min(PP_CFG.vida, SAVE.vidas + n); ppGuarda(); }
// --- el bote de corazones de amigos (js/comun/amigos/bote-reglas.js, tarea 756): hasta 20, aparte de los 5; se gasta al no quedar propios ---
// con su interruptor cerrado (ppAmigosBote, js/comun/partida/entorno.js) no cuenta: ni deja jugar ni se gasta, aunque la partida lo guarde
const ppBote = () => (ppAmigosBote() ? PP_BOTE.limpio(SAVE.bote) : 0);
// ¿se puede jugar un nivel? Con corazones propios, infinitos o algo en el bote
const ppHayCorazon = () => PP_BOTE.hayCorazon(ppVidas(), ppBote(), ppInfinitas());
// mete n en el bote y dice cuántos han entrado (los que no caben se quedan fuera)
// lo que dicen las ventanas de perder: cuántos te quedan de los tuyos o, si ya no tienes, del bote
const ppQuedanTexto = () => (ppVidas() > 0 || ppBote() <= 0 ? tr('Pierdes un corazón; te quedan {n}.', { n: ppVidas() }) : tr('Pierdes un corazón del bote; te quedan {n}.', { n: ppBote() }));
function ppSumaBote(n) { const r = PP_BOTE.mete(SAVE.bote, n); SAVE.bote = r.bote; ppGuarda(); return r.entran; }
// los corazones que ya ha dado hoy la Caja de botín (tarea #236): solo da PP_CFG.cofreVidasDia al día; el contador se pone a cero cada día
function ppCofreVidasHoy() { if (SAVE.cofreDia !== ppHoy()) { SAVE.cofreDia = ppHoy(); SAVE.cofreHoy = 0; } return SAVE.cofreHoy; }
// `extra`: corazones de más al día (el Premio doble a 5 estrellas da uno más, tarea #294)
const ppCofreDaVida = (extra = 0) => ppVidas() < PP_CFG.vida && ppCofreVidasHoy() < PP_CFG.cofreVidasDia + extra;
// --- monedas ---
function ppCobra(precio) { if (SAVE.monedas < precio) return false; SAVE.monedas -= precio; ppGuarda(); return true; }
// las veces que se han llenado hoy con monedas (tarea 699): solo PP_CFG.llenarMonedasDia al día; el contador se pone a cero cada día
function ppLlenarHoy() { if (SAVE.llenaDia !== ppHoy()) { SAVE.llenaDia = ppHoy(); SAVE.llenaHoy = 0; } return SAVE.llenaHoy || 0; }
const ppLlenarQuedan = () => Math.max(0, PP_CFG.llenarMonedasDia - ppLlenarHoy());
function ppLlenaVidas() {
  if (ppVidas() >= PP_CFG.vida || ppLlenarQuedan() <= 0 || !ppCobra(PP_CFG.precioVidas)) return false;
  SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); SAVE.llenaHoy++; ppGuarda(); return true;
}
// --- huecos del equipo: 3 de serie y hasta 3 más comprados (nunca más que amigos haya), cada uno más caro ---
const ppHuecos = () => PP_CFG.equipo + (SAVE.huecos || 0);
const ppHuecosMax = () => Math.min(PP_CFG.huecosMax, PP_SLIME_IDS.length);
const ppPrecioHueco = () => (ppHuecos() < ppHuecosMax() ? PP_CFG.precioHueco[SAVE.huecos || 0] : null);
function ppCompraHueco() { const p = ppPrecioHueco(); if (p === null || !ppCobra(p)) return false; SAVE.huecos = (SAVE.huecos || 0) + 1; ppGuarda(); return true; }
// --- el premio de un nivel superado ---
// Monedas solo por lo NUEVO (para que repetir los primeros niveles no dé monedas sin fin): la primera vez que lo pasas y cada
// estrella que mejora tu récord en ese nivel. Cada PP_CFG.cofreCada estrellas de récord, un cofre; cada jefe nuevo, un cofre grande.
// `clave`: el nivel global (y 'd' delante en difícil, que da el doble: `x`).
function ppPremioNivel(clave, estrellas, jefe, x = 1, mundo = -1) {
  const antes = SAVE.mejor[clave] || 0, nuevo = !(clave in SAVE.mejor);
  const p = { monedas: 0, cofre: 0 };
  if (nuevo) p.monedas += (jefe ? PP_CFG.monedas.jefe : PP_CFG.monedas.nivel) * x;
  if (estrellas > antes) { p.monedas += (estrellas - antes) * PP_CFG.monedas.estrella * x; SAVE.mejor[clave] = estrellas; }
  else if (nuevo) SAVE.mejor[clave] = estrellas;
  const total = Object.values(SAVE.mejor).reduce((a, b) => a + b, 0);
  // `p.cofresAbiertos`: cuántos cofres de estrellas se han abierto ahora (cada uno da un compañero: js/comun/coleccion/companeros-vias.js)
  while (Math.floor(total / PP_CFG.cofreCada) > SAVE.cofres) { SAVE.cofres++; p.cofresAbiertos = (p.cofresAbiertos || 0) + 1; p.cofre += PP_CFG.cofre[0] + Math.floor(Math.random() * (PP_CFG.cofre[1] - PP_CFG.cofre[0] + 1)); }
  if (nuevo && jefe) { p.cofre += PP_CFG.cofreJefe * x; p.perlas = PP_PERLAS_JEFE.de(mundo, PP_CFG.perlas); ppPerlas(p.perlas, 'jefe', 'jefe:' + clave); }
  if (p.monedas && typeof ppEnEquipo === 'function' && ppEnEquipo('maneki')) p.monedas = Math.round(p.monedas * (1 + ppFxDe('maneki').monedas));   // el Gatito de la suerte
  SAVE.monedas += p.monedas + p.cofre; ppGuarda();
  return p;
}
// --- salir a media partida cuesta un corazón (si ya has tocado algo), también cerrando el juego: así no se esquiva perder ---
// en los niveles gratis de una partida nueva (1 a 3, js/comun/pantallas/primeros-pasos-juego.js) salir no cuesta, así que tampoco se marca: recargar ahí
// no quita el corazón ni lo avisa (tarea #185)
function ppMarcaDentro(si) { si = si && !ppPrimerosGratis(); if (!!SAVE.dentro === si) return; SAVE.dentro = si; ppGuarda(); }
// al abrir el juego: true si se cerró a media partida y ha costado un corazón (entonces se avisa: tarea #185); con infinitos no cuesta
function ppRevisaDentro() { if (!SAVE.dentro) return false; SAVE.dentro = false; const cuesta = !ppInfinitas(); ppPierdeVida(); return cuesta; }

;
// Fans of Pop · PRECIOS HONESTOS (dominio puro; tarea #177, Pepins 19-11-2026). Sin SAVE, reloj, DOM ni textos: entran los packs,
// las ayudas y las ofertas de PP_CFG (js/comun/partida/ajustes.js) y salen cifras en euros. Dos reglas para no exagerar nunca:
// · «≈ X €» junto a un precio en perlas: la perla al precio del pack MÁS CARO por perla (el de 10), así nunca parece más barato.
// · «Lo que trae vale X €» de una oferta: la perla al precio del pack MÁS BARATO por perla, los corazones infinitos al minuto más
//   barato y el total redondeado hacia abajo a 10 céntimos, así el valor nunca es más alto que lo que costaría por separado.
// Sustituye al precio tachado inventado y al «-80 %» (informe de los probadores, docs/pop/probadores-2026-11-19/5-cobrar.md).
'use strict';
const PP_PRECIOS = (() => {
  // '4,49 €' → 4.49 (null si no se entiende)
  function euros(texto) {
    const n = parseFloat(String(texto).replace(/[^\d,.]/g, '').replace(',', '.'));
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  // lo que cuesta una perla en cada pack de euros, solo los que se entienden
  const porPerla = packs => (packs || []).map(p => euros(p.precio) / p.perlas).filter(x => Number.isFinite(x) && x > 0);
  const perlaCara = packs => { const l = porPerla(packs); return l.length ? Math.max(...l) : null; };
  const perlaBarata = packs => { const l = porPerla(packs); return l.length ? Math.min(...l) : null; };
  // n perlas en euros, a lo más caro (para «≈ X €» junto a un precio); null sin packs
  function enEuros(perlas, packs) {
    const p = perlaCara(packs);
    return p === null ? null : Math.round(perlas * p * 100) / 100;
  }
  // los minutos de corazones infinitos en perlas, al minuto más barato de la tienda
  function infinitasEnPerlas(min, infinitas) {
    const l = (infinitas || []).map(o => o.perlas / o.min).filter(x => Number.isFinite(x) && x > 0);
    return min && l.length ? min * Math.min(...l) : 0;
  }
  // lo que vale en perlas el contenido de una oferta { perlas, ayudas: { k: n }, infinitas: min }
  function ofertaEnPerlas(oferta, cfg) {
    let n = oferta.perlas || 0;
    for (const k in oferta.ayudas || {}) n += oferta.ayudas[k] * ((cfg.ayudas[k] || {}).perlas || 0);
    return n + infinitasEnPerlas(oferta.infinitas, cfg.infinitas);
  }
  // el valor de una oferta en euros, a la baja (múltiplo de 0,10); null si no hay packs o si no vale más que su precio
  function valorOferta(oferta, cfg) {
    const p = perlaBarata(cfg.packs), precio = euros(oferta.precio);
    if (p === null || precio === null) return null;
    const v = Math.floor(ofertaEnPerlas(oferta, cfg) * p * 10 + 1e-9) / 10;
    return v > precio ? v : null;
  }
  // 0.9 → '0,90 €'
  const formato = n => n.toFixed(2).replace('.', ',') + ' €';
  // tarea #187 · el pack de MEJOR VALOR es un dato, no una opinión: el más barato por perla (su id; null sin packs válidos)
  function mejorValor(packs) {
    const b = perlaBarata(packs);
    const p = b === null ? null : (packs || []).find(x => euros(x.precio) / x.perlas === b);
    return p ? p.id : null;
  }
  // un lote de n de la misma cosa al `factor` del precio: lo que cuesta y las perlas que ahorras frente a n sueltas
  function lote(precio, n, factor) {
    const total = Math.round(precio * n * factor);
    return { precio: total, ahorro: precio * n - total };
  }
  // los lotes de una cosa de `precio` (cada uno { n, factor }): cuántas, lo que cuesta, lo que ahorras y el «-N %» de su etiqueta (tarea 461)
  const lotes = (precio, ls) => (ls || []).map(L => Object.assign({ n: L.n, descuento: Math.round((1 - L.factor) * 100) }, lote(precio, L.n, L.factor)));
  // «comprar solo lo que falta»: el pack más pequeño que cubre las perlas que faltan (null si ninguno llega)
  function packQueLlega(faltan, packs) {
    const l = (packs || []).filter(p => p.perlas >= faltan).sort((a, b) => a.perlas - b.perlas);
    return l.length ? l[0] : null;
  }
  // n perlas en euros al pack MÁS BARATO por perla y a la baja (múltiplo de 0,10): lo que valen, nunca más; null sin packs
  function valorPerlas(perlas, packs) {
    const p = perlaBarata(packs);
    return p === null ? null : Math.floor(perlas * p * 10 + 1e-9) / 10;
  }
  // tarea #266 · el «+N %» de un pack: cuántas perlas de más trae por el mismo dinero frente al pack más caro por perla (el de 10),
  // redondeado hacia abajo para no exagerar nunca; 0 si no trae más o no se puede calcular
  function extra(p, packs) {
    const cara = perlaCara(packs), precio = euros(p && p.precio);
    if (cara === null || precio === null) return 0;
    return Math.max(0, Math.floor((p.perlas * cara / precio - 1) * 100 + 1e-9));
  }
  return Object.freeze({ extra, valorPerlas, euros, perlaCara, perlaBarata, enEuros, ofertaEnPerlas, valorOferta, formato, mejorValor, lote, lotes, packQueLlega });
})();

;
// Fans of Pop · el MONTONCITO de dibujos (tarea 532, Pepins 03-12-2026: «x10, ¿de qué?»): cuando algo da varias de una misma cosa, su dibujo
// repetido en un montón que crece con la cantidad, para que se vea de un vistazo qué te llevas y cuánto. Lo usan los botones de comprar una
// ayuda (js/comun/tienda/ayuda-compra.js), las tarjetas x3 y x10 de la tienda (js/comun/tienda/tienda-venta.js) y la ventana de premios
// de la raid (js/modos/raid/adaptadores/ventana.js). css/ayudas.css coloca cada dibujo (.pp-monton).
// · ppMontonDibujos(n): cuántos dibujos lleva el montón de n: 1, 2, 3 (de 3 a 9) o 5 (10 o más).
// · ppMonton(dibujo, n, px): el HTML del montón de n con `dibujo` (el HTML de un icono de px de lado).
'use strict';
const ppMontonDibujos = n => (n >= 10 ? 5 : n >= 3 ? 3 : n === 2 ? 2 : 1);
function ppMonton(dibujo, n, px) {
  const d = ppMontonDibujos(n);
  return `<span class="pp-monton pp-monton-${d}" style="--m:${px}px" aria-hidden="true">${`<span>${dibujo}</span>`.repeat(d)}</span>`;
}
if (typeof module !== 'undefined') module.exports = { ppMonton, ppMontonDibujos };

;
// Fans of Pop · LA EDAD (dominio puro; tarea #254, Pepins 20-11-2026): para no enseñar ofertas con dinero a menores. Sin SAVE, reloj, DOM ni textos.
// · clasifica(año de nacimiento, año de hoy, mayoría de edad): 'adulto' o 'menor'. Solo se pregunta el AÑO, así que ante la duda es menor:
//   adulto solo si, aun habiendo nacido a final de año, ya ha cumplido la mayoría de edad.
// · decide(edad guardada, saltada): 'vende' (adulto), 'cierra' (menor, o quien dijo «Ahora no» en esta sesión) o 'pregunta' (aún no se sabe).
// Lo usa js/comun/pantallas/edad-juego.js; la puerta de adultos (core) sigue pidiendo su multiplicación al pagar, sea cual sea la respuesta.
'use strict';
const PP_EDAD = Object.freeze((() => {
  const ANIOS_MAX = 110;
  function clasifica(anio, actual, mayor = 18) {
    const a = Number(anio);
    if (!/^\s*\d{4}\s*$/.test(String(anio)) || a < actual - ANIOS_MAX || a > actual) return Object.freeze({ ok: false, error: 'anio_invalido' });
    return Object.freeze({ ok: true, edad: actual - a > mayor ? 'adulto' : 'menor' });
  }
  function decide(edad, saltada) {
    if (edad === 'adulto') return 'vende';
    return edad === 'menor' || saltada ? 'cierra' : 'pregunta';
  }
  return { clasifica, decide };
})());

;
// Fans of Pop · LA EDAD en el juego (tarea #254, Pepins 20-11-2026): la pregunta «¿En qué año naciste?» (una sola vez) y la puerta que
// deja o no vender con euros. Las reglas están en js/comun/pantallas/edad.js. En SAVE.edad solo se guarda 'menor' o 'adulto', nunca el año.
// · ppAntesDeVender(siVende, alNo): lo que lleva dinero pasa por aquí (ppCompraEuros y ppCompraPack lo hacen solos). Adulto: sigue; sin saber:
//   pregunta; menor (o «Ahora no» en esta sesión): avisa y no sigue.
// · ppVentaCerrada(): para esconder las ofertas con euros, la hucha de pago, el pase de pago y la pestaña Perlas a quien dijo ser menor.
'use strict';
let PP_EDAD_SALTADA = false;   // «Ahora no»: esta sesión se trata como menor, sin guardar nada (la próxima vez se vuelve a preguntar)
// en la app de Android (NUCLEO.nativa) no se pregunta: ahí protegen Family Link y, más adelante, la API Age Signals de Google (ADR 181)
const ppEdadDecide = () => NUCLEO.nativa ? 'vende' : PP_EDAD.decide(SAVE.edad, PP_EDAD_SALTADA);
const ppVentaCerrada = () => ppEdadDecide() === 'cierra';
function ppAntesDeVender(siVende, alNo) {
  const d = ppEdadDecide();
  if (d === 'vende') { siVende(); return; }
  if (d === 'pregunta') { ppEdadPide(siVende, alNo); return; }
  ppFlota(tr('Las compras no están disponibles para menores'), null, 'bajo', '#ff6ec7');
  if (alNo) alNo();
}
function ppEdadRespuesta(texto, siAdulto, alNo) {
  const r = PP_EDAD.clasifica(texto, new Date().getFullYear(), PP_CFG.edad.mayor);
  if (!r.ok) { const e = $pp('#pp-edad-error'); if (e) e.textContent = tr('Ese año no vale. Escribe el año en que naciste con cuatro cifras, por ejemplo 2012.'); play('deny'); return; }
  SAVE.edad = r.edad; ppGuarda(); ppCierra();
  if (r.edad === 'adulto') siAdulto(); else if (alNo) alNo();
}
function ppEdadPide(siAdulto, alNo) {
  const t = ppAbre(`<h2>${tr('Antes de seguir')}</h2><p class="pp-sub">${tr('¿En qué año naciste?')}</p>
    <input id="pp-edad-anio" class="pp-edad-campo" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" aria-label="${tr('Año de nacimiento')}">
    <p id="pp-edad-error" class="pp-sub pp-edad-error"></p>
    <p class="pp-sub"><small>${tr('Así te enseñamos lo que toca. No guardamos tu año, solo si eres menor.')}</small></p>`);
  const i = $pp('#pp-edad-anio');
  t.appendChild(ppBoton(tr('ACEPTAR'), 'pp-btn', () => ppEdadRespuesta(i.value, siAdulto, alNo)));
  const ahoraNo = () => { PP_EDAD_SALTADA = true; ppCierra(); if (alNo) alNo(); };
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ahoraNo));
  i.onkeydown = e => { if (e.key === 'Enter') ppEdadRespuesta(i.value, siAdulto, alNo); };
  // Esc es «Ahora no» (tarea 481: no la cerraba), toque donde toque; se quita sola en cuanto la ventana deja de estar
  const esc = e => {
    if (!i.isConnected || $pp('#pp-modal').hidden) { document.removeEventListener('keydown', esc, true); return; }
    if (e.key === 'Escape') { e.stopPropagation(); document.removeEventListener('keydown', esc, true); ahoraNo(); }
  };
  document.addEventListener('keydown', esc, true);
}

;
// Fans of Pop · «¿CONTINUAR?» de recreativa (tarea 733): en los mundos del Mundo Píxel (región 3), la ventana de seguir sin toques
// (js/comun/tienda/tienda.js) lleva una cuenta atrás de 9 a 0, como las máquinas de antes. Es de adorno: al llegar a 0 sale GAME OVER y
// nada más (no se cierra sola ni cambia lo que cuesta seguir). Lógica pura: sin pantalla, sin reloj, sin azar y sin guardado.
'use strict';
const PP_RECREATIVA = (() => {
  const REGION = 3, DESDE = 9;
  // ¿este mundo (índice de PP_MUNDOS) es del Mundo Píxel? Fuera de rango o sin región: no.
  const activa = m => Number.isInteger(m) && m >= 0 && Math.floor(m / PP_MUNDOS_POR_REGION) === REGION - 1;
  // lo que se ve al pasar `seg` segundos desde que sale la ventana: el número (9 a 0) y si ya es GAME OVER
  const cuenta = seg => { const s = Math.max(0, Math.floor(Number(seg) || 0)), num = Math.max(0, DESDE - s); return { num, fin: num === 0 }; };
  return { activa, cuenta, DESDE };
})();

;
// Fans of Pop · «¿CONTINUAR?» de recreativa (tarea 733): pinta la cuenta atrás en la ventana de seguir sin toques. Las reglas, en
// js/comun/tienda/recreativa-reglas.js; los colores y la letra, en css/recreativa.css. Lo llama ppOfreceSeguir (js/comun/tienda/tienda.js).
'use strict';
const PP_RECREATIVA_VISTA = (() => {
  // `t`: la ventana ya abierta; `mundo`: índice del mundo del nivel. En otros mundos no hace nada.
  function pon(t, mundo) {
    if (!PP_RECREATIVA.activa(mundo)) return;
    const h = t.querySelector('h2'), num = document.createElement('div');
    if (h) { h.textContent = tr('¿CONTINUAR?'); h.classList.add('pp-rec-titulo'); }
    num.className = 'pp-rec-num'; num.setAttribute('aria-hidden', 'true');
    (h || t).insertAdjacentElement(h ? 'afterend' : 'afterbegin', num);
    let seg = 0;
    const pinta = () => { const c = PP_RECREATIVA.cuenta(seg); num.textContent = c.fin ? tr('GAME OVER') : String(c.num); num.classList.toggle('pp-rec-fin', c.fin); return c.fin; };
    if (pinta()) return;
    const tic = setInterval(() => { seg++; if (!num.isConnected || pinta()) clearInterval(tic); }, 1000);   // se para solo al cambiar de ventana
  }
  return { pon };
})();

;
// Fans of Pop · TIENDA (fase 3, 30-10-2026: «la monetización de Candy Crush»): las PERLAS, la moneda de pago (como sus lingotes
// de oro), y los ANUNCIOS con premio. Todo voluntario y a precio fijo; nada con azar se paga (ADR 004).
// · Sin toques: ver un anuncio (+3 toques, una vez por intento), +5 toques con perlas (cada vez más caro) o rendirse (−1 corazón).
// · Sin corazones: el reloj, llenarlos con monedas (siempre), un anuncio de más (+1 corazón, 3 al día) o llenarlos con perlas; lo demás, plegado en «Más opciones».
// · La tienda de perlas: los paquetes con euros pasan por la ventana de compra de core (MONEDAS.compraReal: Google Play en la app,
//   Paddle en la web cuando se abra; hasta que existan los productos, avisa de que llegarán con la app). Los anuncios los pone la
//   capa común (ANUNCIOS.ver: AdMob, H5 o el nuestro de reserva). Salen en la alfa y en desarrollo (con el de prueba) y, en la app y en la
//   web, cuando se abre el grifo `anuncios` de core en esa plataforma: solo con anuncios de verdad que pagan (ADR 317).
'use strict';
// ¿se ponen anuncios aquí? (la plataforma); los botones de anuncio salen además a quien compró «Sin anuncios» (tarea 415): su clic da el premio
// al momento, también donde no hay anuncios (lo pagó para siempre)
const ppAnunciosAbiertos = () => typeof NUCLEO !== 'undefined' && typeof ANUNCIOS !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo || ANUNCIOS.abierto());
const ppHayAnuncios = () => ppAnunciosAbiertos() || ppTieneSinAnuncios();
const ppHoy = () => new Date().toISOString().slice(0, 10);
function ppAnunciosHoy() { if (SAVE.anuncioDia !== ppHoy()) { SAVE.anuncioDia = ppHoy(); SAVE.anunciosHoy = 0; } return SAVE.anunciosHoy; }
// ver un anuncio y, si se ha visto entero, dar el premio
// Con el derecho «Sin anuncios» (tarea 415, ADR 401; js/comun/tienda/apoyo-juego.js) el premio llega al momento, sin anuncio: los topes del día los lleva quien llama
function ppVerAnuncio(sitio, premio, siNo) {
  if (PP_APOYO_R.directo(ppTieneSinAnuncios())) { premio(); return; }
  ANUNCIOS.ver(sitio, { menor: SAVE.edad === 'menor' }).then(r => { if (r && r.visto) premio(); else if (siNo) siNo(); }).catch(() => { if (siNo) siNo(); });
}
// el texto de un botón de anuncio: «VER ANUNCIO: …» o, con el derecho «Sin anuncios», «GRATIS: …» (cada uno con su inglés en el diccionario)
const ppTextoAnuncio = (conAnuncio, gratis, vars) => tr(PP_APOYO_R.texto(ppTieneSinAnuncios(), conAnuncio, gratis), vars);
const ppPerlasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-perla', px, '#ffd1ec')}${n}</span>`;
// un PRECIO en perlas con sus euros debajo («≈ 0,89 €», tarea #177: las perlas son dinero de verdad). Solo para lo que se paga; los
// saldos y los premios en perlas van con ppPerlasHtml. Los euros, a lo más caro (js/comun/tienda/precios.js)
function ppPerlasPrecioHtml(n, px = 30) {
  const e = ppVentaCerrada() ? null : PP_PRECIOS.enEuros(n, PP_CFG.packs);   // un menor ve solo perlas, sin euros (tarea #254)
  return e === null ? ppPerlasHtml(n, px) : `<span class="pp-precio-e">${ppPerlasHtml(n, px)}<small class="pp-euros">≈ ${PP_PRECIOS.formato(e)}</small></span>`;
}
// un botón que se paga con perlas (si no llegan, ofrece el pack más pequeño que llega y, al comprarlo, paga; tarea #187,
// js/comun/tienda/tienda-venta.js). `vuelta`: la ventana de la que vienes, que se vuelve a abrir al decir «Ahora no» o VOLVER. Sin ella, un
// nivel parado sin toques se quedaba bloqueado. `motivo`: el del servidor para ese gasto (seguir, vidas, hueco; js/comun/tienda/perlas-libro.js).
function ppBotonPerlas(texto, precio, clase, f, vuelta = null, motivo = null) {
  const pagaYa = () => { if (ppPerlas(-precio, motivo)) f(); else ppFaltanPerlas(precio, pagaYa, vuelta); };
  const b = ppBoton('', clase, () => ppConfirmaPerlas(precio, ppEsc(texto), pagaYa, vuelta));   // antes de cobrar se pregunta (tarea 438)
  b.innerHTML = `${texto} · ${ppPerlasPrecioHtml(precio, 28)}`;
  return b;
}
/* ---------- sin toques: seguir ---------- */
// la pregunta con las burbujas que quedan, en singular si es una (tarea #135)
const ppTextoQuedan = n => (n === 1 ? tr('¡Te queda 1 burbuja! ¿Sigues?') : tr('¡Te quedan {n} burbujas! ¿Sigues?', { n }));
// T.parado ya está puesto (partida.js); el corazón aún no se ha perdido.
function ppOfreceSeguir(T) {
  const quedan = T.up.reduce((a, v, i) => a + (T.mask[i] && v > 0 ? 1 : 0), 0);
  const precio = PP_CFG.perlas.seguir;   // fijo: no sube en el mismo intento (tarea #186)
  // con racha, una línea suave con lo que te da (sin avisar de pérdidas, tarea #186): js/comun/victoria/victoria-panel.js
  const racha = (SAVE.racha || 0) > 0 ? ppVicAvisoRacha() : '';
  const t = ppAbre(`<h2>${tr('¡Sin toques!')}</h2><p class="pp-sub">${ppTextoQuedan(quedan)}</p>${racha}<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p>`);
  PP_RECREATIVA_VISTA.pon(t, T.d && T.d.mundo);   // Mundo Píxel: «¿CONTINUAR?» con cuenta atrás de recreativa (tarea 733)
  const sigue = n => { ppCierra(); PP_TRAMOS_PARTIDA.siguio(T); T.limite += n; T.parado = false; ppFlota(tr('+{n} toques', { n }), null, 'medio', '#3a8ee6'); play('ppPremio'); };
  t.appendChild(ppBotonPerlas(tr('+{n} TOQUES', { n: PP_CFG.perlas.toquesSeguir }), precio, 'pp-btn', () => sigue(PP_CFG.perlas.toquesSeguir), () => ppOfreceSeguir(T), 'seguir'));
  ppBotonPackSinToques(t, T, sigue);   // tarea #187: Martillo + Bomba + 3 toques por euros (js/comun/tienda/tienda-venta.js)
  if (ppHayAnuncios() && !T.anuncio) t.appendChild(ppBoton(ppTextoAnuncio('VER ANUNCIO: +{n} TOQUES', 'GRATIS: +{n} TOQUES', { n: PP_CFG.anuncio.toques }), 'pp-btn2 pp-pago', () => { T.anuncio = true; ppVerAnuncio('pop-toques', () => sigue(PP_CFG.anuncio.toques), () => ppOfreceSeguir(T)); }));
  t.appendChild(ppBoton(tr('Rendirse'), 'pp-btn2 pp-azul', () => { ppCierra(); T.hecho = true; ppSinToques(); }));
}
/* ---------- sin corazones (tarea #246, opción B de Pepins: primero lo gratis) ---------- */
// sin corazones (tarea 368, Pepins 12-12-2026): el de monedas va siempre (apagado si no llegan o si ya llenaste hoy, tarea 699), debajo el
// anuncio (verde hoja, si hay y quedan hoy) y el dorado de perlas con sus euros. `alLlenar` se llama al llenar los corazones; `vuelta`, la
// ventana a la que vuelve la compra con perlas
function ppBotonesSinCorazones(t, alLlenar, vuelta = null) {
  const quedan = PP_CFG.anuncio.vidasDia - ppAnunciosHoy(), llenar = ppLlenarQuedan();
  const monedas = ppBotonPrecio(tr('LLENAR'), PP_CFG.precioVidas, 'pp-btn', () => { if (llenar > 0 && ppLlenaVidas()) alLlenar(); });
  if (llenar <= 0) monedas.disabled = true;
  t.appendChild(monedas);
  if (llenar <= 0) {   // ya se llenaron hoy con monedas (tarea 699): lo dice y Lola lo explica la primera vez
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Con monedas, una vez al día. ¡Mañana otra vez!')}</p>`);
    if (SAVE.monedas >= PP_CFG.precioVidas) ppTutorial('llenarDia');   // solo si lo que frena es el día, no que falten monedas
  }
  if (ppHayAnuncios() && quedan > 0) {
    t.appendChild(ppBotonAnuncio(ppTextoAnuncio('VER ANUNCIO: +1 CORAZÓN ({n} hoy)', 'GRATIS: +1 CORAZÓN ({n} hoy)', { n: quedan }), 'pop-vida', () => { SAVE.anunciosHoy++; ppSumaVida(1); alLlenar(); }));
  }
  t.appendChild(ppBotonPerlas(tr('LLENAR'), PP_CFG.perlas.vidas, 'pp-btn2 pp-pago', () => { SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); alLlenar(); }, vuelta, 'vidas'));
}
/* ---------- la tienda (con pestañas, como Candy Crush) ---------- */
// OFERTAS (pack de bienvenida, la de atasco, la hucha y el pase) · PERLAS (los paquetes con euros) · AYUDAS (con perlas, sueltas o
// de 3 en 3 más baratas) · BANDEJAS (las bonitas, con monedas). `vuelta`: la ventana a la que vuelve VOLVER (null: solo se cierra).
let PP_TIENDA_VUELTA = null, PP_TIENDA_PESTANA = 'ofertas';
// la `vuelta` de las ventanas que se abren desde la tienda (Hucha, Pase, packs): la tienda otra vez, con su pestaña y su VOLVER de antes
const ppTiendaDeNuevo = () => ppTienda();
function ppTienda(vuelta, pestana) {
  if (ppEdadDecide() === 'pregunta') { const sigue = () => ppTienda(vuelta, pestana); ppEdadPide(sigue, sigue); return; }   // la primera vez, la edad (tarea #254)
  const bajada = PP_TIENDA_BAJADA = ppTiendaBajada(vuelta, pestana, PP_TIENDA_PESTANA, ppTiendaBajadaAhora());   // antes de cambiar nada (reporte 31)
  ppTutorial('tienda');
  if (vuelta !== undefined) { PP_TIENDA_VUELTA = vuelta; ppTiendaOlvida(); }   // sin decir nada (al cambiar de pestaña o al repintar tras comprar) se mantiene
  if (pestana) PP_TIENDA_PESTANA = pestana;
  if (ppVentaCerrada() && PP_TIENDA_PESTANA === 'perlas') PP_TIENDA_PESTANA = 'ayudas';   // un menor no ve los packs con euros
  const t = ppAbre(`<h2>${tr('Tienda')}</h2><div class="pp-tienda-tienes" role="group">${ppTiendaTienesHtml()}</div>`, true);   // a donde vuela lo comprado (js/comun/tienda/tienda-vuelo.js, tarea #270)
  ppMochilaPon(t, PP_MOCHILA_ABIERTA);   // en una línea hasta que la abres (tarea 1085)
  ppMochilaReloj(t);   // el reloj de los corazones infinitos corre mientras se ve (tarea 788)
  const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
  for (const [k, txt] of [['ofertas', tr('Ofertas')], ['perlas', tr('Perlas')], ['ayudas', tr('Ayudas')], ['bandejas', tr('Bandejas')], ['pops', tr('Pops')]].filter(([k]) => !(k === 'perlas' && ppVentaCerrada()) && (k !== 'pops' || PP_POPS_JUEGO.activo()))) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_TIENDA_PESTANA === k ? ' pp-on' : '') + (k === 'perlas' ? ' pp-tab-perlas' : ''); b.textContent = txt;
    if (k === 'perlas') b.insertAdjacentHTML('afterbegin', ppIcono('i-perla', 20, '#ffd1ec'));   // la que más se compra, en dorado (tarea #187)
    b.onclick = () => { play('select'); ppTienda(undefined, k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs); t.classList.add('pp-tienda');   // el mismo alto en todas las pestañas (css/tienda.css, tarea #185)
  const caja = document.createElement('div'); caja.className = 'pp-packs'; t.appendChild(caja);
  const tarjeta = (html, f, clase = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pack ' + clase; b.innerHTML = html; b.onclick = () => { play('select'); PP_TIENDA_BAJADA = caja.scrollTop; ppTiendaToque(b); f(); }; caja.appendChild(b); return b; };
  (PP_TIENDA_PESTANAS[PP_TIENDA_PESTANA] || ppTiendaOfertas)(tarjeta, caja);   // lo de cada pestaña: js/comun/tienda/tienda-venta.js (tarea #187) y js/comun/tienda/tienda-perlas.js (#266)
  ppBotonVolver(t, () => { const v = PP_TIENDA_VUELTA; PP_TIENDA_VUELTA = null; ppTiendaOlvida(); ppCierra(); if (v) v(); }, { tema: 'tienda' });
  caja.scrollTop = bajada;   // antes del vuelo, que sale de donde está lo comprado (tarea #268)
  ppTiendaVuela(t);   // si vienes de comprar, lo ganado vuela al «Tienes:» (tarea #270)
}
// hasta dónde se deja bajada la lista al pintar la tienda (reporte 31, tarea #268: al comprar la lupa la lista saltaba arriba). Al
// repintarla tras una compra (sin `vuelta`) sigue donde estaba (`bajada`), aunque entre medias se haya abierto otra ventana: «Te
// faltan perlas» con su pack, la compra con euros… Abierta desde fuera (con `vuelta`, aunque sea null) o en otra pestaña, arriba
const ppTiendaBajada = (vuelta, pestana, actual, bajada) => (vuelta !== undefined || (pestana && pestana !== actual) ? 0 : bajada);
// dónde está la lista: la de la tienda en pantalla si está abierta; si otra ventana ocupa su sitio, la que se apuntó al pulsar la tarjeta
let PP_TIENDA_BAJADA = 0;
function ppTiendaBajadaAhora() {
  const lista = $pp('#pp-modal').hidden ? null : $pp('#pp-tarjeta.pp-tienda .pp-packs');
  return lista ? lista.scrollTop : PP_TIENDA_BAJADA;
}
// `alAcabar`: lo que se hace cuando llegan las perlas (por defecto, repintar la tienda; tarea #187: «comprar solo lo que falta»)
function ppCompraPack(p, alAcabar = () => ppTienda()) {
  if (ppEdadDecide() !== 'vende') { ppAntesDeVender(() => ppCompraPack(p, alAcabar)); return; }   // tarea #254: menores, no
  if (ppCompraDePrueba()) { ppPerlas(p.perlas); play('ppPremio'); alAcabar(); return; }   // panel DEV (js/dev/dev.js): sin cobrar
  if (typeof MONEDAS === 'undefined') return;
  MONEDAS.compraReal(tr('{n} perlas', { n: p.perlas }), `<p>${tr('{n} perlas por {p}.', { n: p.perlas, p: p.precio })}</p>`, r => {
    if (r && r.real) { PP_SRV.arranca().then(alAcabar); return; }   // la de verdad la entrega el servidor: se le pide el saldo
    ppPerlas(p.perlas); play('ppPremio'); alAcabar();   // compra de prueba (desarrollo)
  }, p.id);
}

;
// Fans of Pop · TOPE DEL DÍA DE LOS ANUNCIOS EXTRA (dominio puro; tarea 368 del tablero, Pepins 12-12-2026): cuántas veces al día se ha visto
// el anuncio de cada sitio (corazones infinitos, Feria). Sin DOM, SAVE ni reloj: el día llega como texto (AAAA-MM-DD) y el estado se devuelve nuevo.
// Además, `dobla`: lo que da de más el anuncio del regalo diario (monedas y ayudas x2). Se guarda en SAVE.anuncioExtra (js/comun/tienda/anuncio-boton.js); los topes, en PP_CFG.anuncioExtra (js/comun/partida/ajustes-anuncios.js).
'use strict';
const PP_ANUNCIO_DIA = Object.freeze((() => {
  // lo guardado, si es de hoy; si es de otro día (o no hay nada), el día empieza de cero
  const de = (guardado, hoy) => (guardado && guardado.dia === hoy ? { dia: hoy, usos: { ...(guardado.usos || {}) } } : { dia: hoy, usos: {} });
  const quedan = (e, sitio, tope) => Math.max(0, tope - (e.usos[sitio] || 0));
  const usa = (e, sitio) => ({ dia: e.dia, usos: { ...e.usos, [sitio]: (e.usos[sitio] || 0) + 1 } });
  // el anuncio dobla las monedas y las ayudas de un premio (las perlas y los corazones infinitos, no: las perlas son dinero, ADR 004). { extra, total }
  // o null si no hay nada que doblar
  const dobla = p => {
    const ayudas = p.ayudas && Object.keys(p.ayudas).length ? p.ayudas : null;
    if (!p.monedas && !ayudas) return null;
    const veces = o => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, n * 2]));
    return {
      extra: { ...(p.monedas ? { monedas: p.monedas } : {}), ...(ayudas ? { ayudas: { ...ayudas } } : {}) },
      total: { ...p, ...(p.monedas ? { monedas: p.monedas * 2 } : {}), ...(ayudas ? { ayudas: veces(ayudas) } : {}) },
    };
  };
  return { de, quedan, usa, dobla };
})());

;
// Fans of Pop · EL BOTÓN DE ANUNCIO EXTRA (tarea 368 del tablero, Pepins 12-12-2026): el botón verde hoja de «VER ANUNCIO: …» que va DEBAJO del
// de monedas en las ventanas de pago. Nunca lo sustituye. Se apaga al primer toque (un doble toque no abre dos anuncios, ADR 167) y, si el anuncio
// no se ve entero, vuelve a encenderse. Con el derecho «Sin anuncios» el premio llega al momento (ppVerAnuncio, js/comun/tienda/tienda.js).
// · ppBotonAnuncio(texto, sitio, premio, { sub, n, siNo }): el botón; `sub` es una línea pequeña debajo (lo que queda hoy); `n`, cuántos anuncios seguidos (1).
// · ppAnuncioDia(sitio): cuántas veces queda hoy el anuncio de `sitio` y qué hace falta para apuntar una (`apunta()`).
// · ppVerAnuncios(n, sitio, premio, siNo): n anuncios seguidos; el premio, solo si se ven todos.
// Lee de Pop: SAVE, ppGuarda, ppHoy, ppBoton, ppVerAnuncio, PP_CFG, PP_ANUNCIO_DIA.
'use strict';
function ppBotonAnuncio(texto, sitio, premio, op = {}) {
  const b = ppBoton('', 'pp-btn2 pp-anuncio', () => {
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncios(op.n || 1, sitio, premio, () => { b.disabled = false; if (op.siNo) op.siNo(); });
  });
  b.innerHTML = op.sub ? `<span class="pp-compra-dos"><span>${texto}</span><small>${op.sub}</small></span>` : texto;
  return b;
}
function ppAnuncioDia(sitio) {
  const tope = PP_CFG.anuncioExtra[sitio].dia, hoy = () => PP_ANUNCIO_DIA.de(SAVE.anuncioExtra, ppHoy());
  return {
    quedan: () => PP_ANUNCIO_DIA.quedan(hoy(), sitio, tope),
    // «Te queda 1 hoy» / «Te quedan 2 hoy», la línea pequeña del botón
    texto: () => { const n = PP_ANUNCIO_DIA.quedan(hoy(), sitio, tope); return n === 1 ? tr('Te queda 1 hoy') : tr('Te quedan {n} hoy', { n }); },
    apunta: () => { SAVE.anuncioExtra = PP_ANUNCIO_DIA.usa(hoy(), sitio); ppGuarda(); },
  };
}
// n anuncios uno tras otro: si uno falla o se cierra, se para y no hay premio
function ppVerAnuncios(n, sitio, premio, siNo) {
  if (n <= 1) { ppVerAnuncio(sitio, premio, siNo); return; }
  ppVerAnuncio(sitio, () => ppVerAnuncios(n - 1, sitio, premio, siNo), siNo);
}

;
'use strict';
// Fans of Pop · la ventana que pregunta antes de gastar perlas (tarea 438, opción B de Pepins: mínima, sin saldo). Ninguna compra con
// perlas se cobra de un toque: todas pasan por aquí. Si no llegan las perlas no se pregunta: va directo a «Te faltan N perlas»
// (ppFaltanPerlas, js/comun/tienda/tienda-venta.js), que es lo que hace `siSi` al no poder cobrar.
// ppConfirmaPerlas(precio, que, siSi, vuelta): `que` es lo que compras (HTML ya escapado, o un nodo como un canvas); `siSi` cobra y entrega;
// `vuelta` reabre la ventana de la que vienes (sin ella, solo cierra). `op`: { titulo, explica } para lo que hay que explicar antes de comprarlo (las ayudas de
// la tienda, tarea 1005): `titulo` es lo que compras y `explica`, su HTML en vez de `que`; sale aunque falten perlas, para que siempre se sepa qué es.
function ppConfirmaPerlas(precio, que, siSi, vuelta = null, op = {}) {
  const faltan = precio - (SAVE.perlas || 0);
  if (!op.explica && faltan > 0) { siSi(); return; }
  const pregunta = tr('¿Gastar perlas?');
  const t = ppAbre(op.explica ? `<h2>${op.titulo}</h2>${op.explica}${faltan > 0 ? '' : `<p class="pp-sub">${pregunta}</p>`}` : `<h2>${pregunta}</h2><p class="pp-premio"></p>`);
  if (!op.explica) t.querySelector('.pp-premio').append(typeof que === 'string' ? Object.assign(document.createElement('span'), { innerHTML: que }) : que);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  const si = ppBoton('', 'pp-btn2 pp-pago', () => { ppCierra(); siSi(); });
  si.innerHTML = faltan > 0 ? tr('Te faltan {n} perlas', { n: faltan }) : `${tr('SÍ')} · ${ppPerlasPrecioHtml(precio, 28)}`;   // sin perlas, el botón lleva a conseguirlas
  col.appendChild(si);
  col.appendChild(ppBoton(tr(faltan > 0 ? 'Ahora no' : 'NO'), 'pp-btn2 pp-volver', () => { if (vuelta) vuelta(); else ppCierra(); }));
}
// una ayuda con el botón de comprar a la vista: si ya tienes, se usa sin preguntar; si no, se pregunta antes de pagar con perlas
// `op`: { titulo, texto }, si ahí la ayuda hace algo más de lo suyo (deshacer tras perder el duelo)
function ppConfirmaAyuda(k, que, siSi, vuelta = null, op = {}) {
  if (ppTengo(k) > 0 || ppPrestada(k)) siSi(); else ppConfirmaPerlas(PP_CFG.ayudas[k].perlas, que, siSi, vuelta, { titulo: tr(op.titulo || PP_CFG.ayudas[k].nombre), explica: ppAyudaExplicaHtml(k, { yaSeUsa: true, texto: op.texto }) });
}

;
// Fans of Pop · LA PESTAÑA PERLAS DE LA TIENDA (tarea #266, Pepins 20-11-2026, boceto C «Todo junto, por secciones»): «Para ti»
// (el pack de bienvenida o el del mundo 2 mientras duren de verdad; si no, el lote de hoy), los 6 packs de perlas, los lotes
// (perlas + ayudas + corazones infinitos) y «Lo que llevas a medias» (la hucha y el pase con su progreso).
// Todo honesto (tarea #177): nada tachado; el «+N %» y el «Vale X €» se calculan (js/comun/tienda/precios.js). Un menor no llega a esta pestaña
// (ppTienda la quita, tarea #254) y cada compra pasa por la pregunta para adultos de core (MONEDAS.compraReal).
// Se carga antes de js/comun/tienda/tienda-venta.js, que la pone en PP_TIENDA_PESTANAS.
'use strict';
const PP_DIA_MS = 86400000;
const ppDiaDeHoy = () => Math.floor(Date.parse(ppHoy()) / PP_DIA_MS);
// lo que trae una oferta o un lote, para ppPremioCandyHtml y ppDaPremio
const ppLoTrae = o => ({ perlas: o.perlas, ayudas: o.ayudas, infinitas: o.infinitas });
// el título de una sección, a lo ancho de la rejilla
function ppTiendaSeccion(caja, titulo, sub = '') {
  const h = document.createElement('div'); h.className = 'pp-tienda-sec';
  h.innerHTML = `${titulo}${sub ? ` <small>${sub}</small>` : ''}`;
  caja.appendChild(h);
}
// la cinta de un pack: MEJOR VALOR (un dato) gana a RECOMENDADO (una opinión)
function ppCintaPack(p, mejor) {
  if (p.id === mejor) return `<em class="pp-cinta pp-cinta-oro">${tr('MEJOR VALOR')}</em>`;
  return p.recomendado ? `<em class="pp-cinta">${tr('RECOMENDADO')}</em>` : '';
}
/* ---------- Para ti ---------- */
// el pack con reloj que esté abierto (bienvenida antes que el del mundo 2) o null. La bienvenida, solo tras su estreno en una partida
// nueva (como en el lado del camino): si no, su reloj empezaría a contar antes de presentarla
function ppParaTiPack() {
  if (ppBienvenidaVisible() && ppPrimerosVe('oferta')) return { k: 'bienvenida', nombre: tr('Pack de bienvenida'), abre: () => ppVentanaBienvenidaPack(ppTiendaDeNuevo) };
  if (ppPackMundo2Visible()) return { k: 'mundo2', nombre: tr('Pack del mundo 2'), abre: () => ppVentanaPackMundo2(ppTiendaDeNuevo) };
  return null;
}
// la tarjeta ancha de arriba: su cinta, el nombre, lo que trae, lo que vale y su precio
function ppTarjetaParaTi(tarjeta, cinta, nombre, o, alPulsar, nota = '') {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG), vale = v === null ? '' : tr('Lo que trae vale {e}', { e: PP_PRECIOS.formato(v) });
  const pie = [vale, nota].filter(Boolean).join(' · ');
  return tarjeta(`<em class="pp-cinta pp-cinta-oro">${cinta}</em><span>${nombre}</span>${ppPremioCandyHtml(ppLoTrae(o), 30)}${pie ? `<small>${pie}</small>` : ''}<b>${o.precio}</b>`, alPulsar, 'pp-ancho pp-para-ti');
}
// la cinta cuenta hacia atrás mientras se ve: al repintar la tienda o cerrarla, la tarjeta vieja deja de verse y su reloj se para
function ppParaTiReloj(t, k) {
  const em = t && t.querySelector ? t.querySelector('.pp-cinta') : null;
  if (!em) return;
  const tic = setInterval(() => {
    if (!em.isConnected || !em.offsetParent) { clearInterval(tic); return; }
    if (ppOfertaQueda(k) <= 0) { clearInterval(tic); ppTienda(); return; }   // se acabó: la tienda se repinta sin ella
    em.textContent = tr('QUEDAN {t}', { t: ppOfertaReloj(k) });
  }, 1000);
}
// devuelve el id del lote que ya sale arriba (para no repetirlo en «Lotes») o null
function ppTiendaParaTi(tarjeta, caja) {
  const p = ppParaTiPack(), hoy = p ? null : PP_OFERTAS_R.loteDeHoy(PP_CFG.lotes, ppDiaDeHoy());
  if (!p && !hoy) return null;
  ppTiendaSeccion(caja, tr('Para ti'));
  if (p) {
    ppOfertaArranca(p.k);   // salir aquí ya es salir: empieza a contar, como en el lado del camino
    const reloj = ppOfertaReloj(p.k);
    const t = ppTarjetaParaTi(tarjeta, reloj ? tr('QUEDAN {t}', { t: reloj }) : tr('SOLO UNA VEZ'), p.nombre, PP_CFG.ofertas[p.k], p.abre, tr('Cuando se acaba, no vuelve'));
    if (reloj) ppParaTiReloj(t, p.k);
    return null;
  }
  ppTarjetaParaTi(tarjeta, tr('LOTE DE HOY'), tr(hoy.nombre), hoy, () => ppCompraLote(hoy), tr('Mañana sale otro lote'));
  return hoy.id;
}
/* ---------- packs y lotes ---------- */
function ppTiendaPacks(tarjeta, caja) {
  ppTiendaSeccion(caja, tr('Perlas'));
  const mejor = PP_PRECIOS.mejorValor(PP_CFG.packs);
  for (const p of PP_CFG.packs) {
    const destaca = p.id === mejor || p.recomendado, mas = PP_PRECIOS.extra(p, PP_CFG.packs);
    tarjeta(`${ppCintaPack(p, mejor)}${ppPerlasHtml(p.perlas, 30)}${mas > 0 ? `<small>${tr('+{n} % de perlas', { n: mas })}</small>` : ''}<b>${p.precio}</b>`, () => ppCompraPack(p), destaca ? 'pp-pack-destaca' : '');
  }
}
// un lote con euros: lo da al momento en la compra de prueba; la de verdad la entrega el servidor (tareas #242 y #244)
function ppCompraLote(L) {
  const trae = ppLoTrae(L);
  ppCompraEuros(tr(L.nombre), ppPremioCandyHtml(trae, 30) + ppPackExplicaHtml(trae.ayudas), L.id, () => { ppDaPremio(trae); ppGuarda(); ppTienda(); ppPintaLateral(); }, () => ppTienda());
}
function ppTiendaLotes(tarjeta, caja, arriba) {
  const lotes = PP_CFG.lotes.filter(L => L.id !== arriba);
  if (!lotes.length) return;
  ppTiendaSeccion(caja, tr('Lotes'), tr('perlas + ayudas + corazones'));
  for (const L of lotes) {
    const v = PP_PRECIOS.valorOferta(L, PP_CFG);
    tarjeta(`<span>${tr(L.corto)}</span>${ppPremioCandyHtml(ppLoTrae(L), 22)}${v === null ? '' : `<small>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</small>`}<b>${L.precio}</b>`, () => ppCompraLote(L), 'pp-lote' + (lotes.length === 2 ? ' pp-medio' : ''));
  }
}
/* ---------- lo que llevas a medias ---------- */
const ppBarraHtml = (n, max) => `<span class="pp-tienda-barra"><span style="width:${Math.round(100 * Math.min(1, n / Math.max(1, max)))}%"></span></span>`;
function ppTiendaAMedias(tarjeta, caja) {
  ppTiendaSeccion(caja, tr('Lo que llevas a medias'));
  const H = PP_CFG.hucha, n = SAVE.hucha || 0;
  tarjeta(`${ppIcono('i-hucha', 50, '#ffd1ec')}<span>${tr('Hucha')}: ${n}</span>${ppBarraHtml(n, H.max)}<b>${H.precio}</b>`, () => ppVentanaHucha(ppTiendaDeNuevo), 'pp-medio');
  const P = ppPaseAlDia(), e = ppEscalon(), total = PP_PASE_R.CFG.escalones;
  tarjeta(`${ppIcono('i-pase', 50, '#ffd64a')}<span>${tr('Pase · escalón {e}', { e })}</span>${ppBarraHtml(e, total)}<b>${P.premium ? tr('¡Tuyo!') : PP_CFG.pase.precio}</b>`, () => ppVentanaPase(false, ppTiendaDeNuevo), 'pp-medio');
}
// la pestaña entera (`tarjeta` y `caja` los pone ppTienda, js/comun/tienda/tienda.js)
function ppTiendaPerlas(tarjeta, caja) {
  caja.classList.add('pp-packs-perlas');
  const arriba = ppTiendaParaTi(tarjeta, caja);
  ppTiendaPacks(tarjeta, caja);
  ppTiendaLotes(tarjeta, caja, arriba);
  ppTiendaAMedias(tarjeta, caja);
}

;
// Fans of Pop · QUÉ AYUDAS SE VENDEN (dominio puro; tarea 460, Pepins 29-11-2026): en la pestaña Ayudas de la tienda, las que son solo de la raid
// (PP_CFG.ayudas[k].raid, hoy la superbomba) salen únicamente cuando el jugador tiene la raid disponible. Y qué lotes de cada una (tarea 461,
// ADR 250): los de PP_CFG.ayudasLotes (x3 y x10) que no pasen de su `loteMax` (si una lo trae; hoy ninguna: la superbomba también va en x10, Pepins 29-11-2026). Sin DOM, SAVE ni reloj:
// lo pintan js/comun/tienda/tienda-venta.js y js/comun/tienda/ayuda-compra.js, y la condición de «raid disponible» es la del botón del camino (PP_RAID_CAMINO.disponible,
// js/modos/raid/adaptadores/camino.js).
'use strict';
const PP_AYUDAS_VENTA = Object.freeze((() => {
  // ¿sale esta ayuda `A` en la tienda? Las de la raid, solo con la raid disponible; las demás, siempre (sus otros filtros son de la tienda)
  const seVende = (A, raidDisponible) => !A.raid || !!raidDisponible;
  // los lotes `lotes` ({ n, factor }) que se venden de la ayuda `A`, de menor a mayor: los que no pasan de su `loteMax`
  const lotesDe = (A, lotes) => (lotes || []).filter(L => L.n <= (A.loteMax || Infinity)).sort((a, b) => a.n - b.n);
  return { seVende, lotesDe };
})());
if (typeof module !== 'undefined') module.exports = PP_AYUDAS_VENTA;

;
// Fans of Pop · TIENDA QUE VENDE (tarea #187, Pepins 20-11-2026, de las mejoras de la probadora experta en cobrar): lo que hay
// dentro de cada pestaña de la tienda (ppTienda, js/comun/tienda/tienda.js; la de Perlas, en js/comun/tienda/tienda-perlas.js), el pack de «Sin toques» y
// «comprar solo lo que falta».
// Todo honesto (tarea #177): nada tachado ni «-80 %»; MEJOR VALOR es el pack más barato por perla (js/comun/tienda/precios.js) y RECOMENDADO,
// nuestra opinión (PP_CFG.packs[].recomendado); el «Vale X €» de cada pack sale de PP_PRECIOS.valorOferta, siempre a la baja.
'use strict';
/* ---------- las pestañas ---------- */
// `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaOfertas(tarjeta) {
  if (!ppVentaCerrada()) { ppTiendaTarjeta(tarjeta); ppTiendaApoyo(tarjeta); ppTiendaOfertasEuros(tarjeta); }   // un menor no ve nada con euros (tarea #254); arriba, las de apoyo (tarea 415, js/comun/tienda/apoyo-juego.js)
  ppTiendaInfinitas(tarjeta);
}
function ppTiendaOfertasEuros(tarjeta) {
  if (ppBienvenidaVisible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.bienvenida)}${ppIcono('i-perlas', 60, '#ffd1ec')}<span>${tr('Pack de bienvenida')}</span><b>${PP_CFG.ofertas.bienvenida.precio}</b>`, () => ppVentanaBienvenidaPack(ppTiendaDeNuevo), 'pp-ancho');
  if (ppPackMundo2Visible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.mundo2)}${ppIcono('i-regalo', 60, '#ffd1ec')}<span>${tr('Pack del mundo 2')}</span><b>${PP_CFG.ofertas.mundo2.precio}</b>`, () => ppVentanaPackMundo2(ppTiendaDeNuevo), 'pp-ancho');
  tarjeta(`${ppIcono('i-martillo', 60, '#ffd1ec')}<span>${tr('Pack para desatascarte')}</span><b>${PP_CFG.ofertas.atasco.precio}</b>`, () => ppVentanaAtasco(ppTiendaDeNuevo), 'pp-ancho');   // siempre, sin reloj (tarea #186)
  tarjeta(`${ppIcono('i-pase', 56, '#ffd64a')}<span>${tr('Pase de Pop')}</span><b>${ppPaseAlDia().premium ? tr('¡Tuyo!') : PP_CFG.pase.precio}</b>`, () => ppVentanaPase(false, ppTiendaDeNuevo));
  tarjeta(`${ppIcono('i-hucha', 56, '#ffd1ec')}<span>${tr('Hucha')}: ${SAVE.hucha || 0}</span><b>${PP_CFG.hucha.precio}</b>`, () => ppVentanaHucha(ppTiendaDeNuevo));
}
function ppTiendaInfinitas(tarjeta) {
  for (const o of PP_CFG.infinitas) {
    const compraYa = () => {   // si faltan perlas, al comprar el pack se vuelve aquí y se compra (comprar solo lo que falta)
      if (!ppPerlas(-o.perlas, 'infinitas')) { ppFaltanPerlas(o.perlas, compraYa, () => ppTienda()); return; }
      ppDaInfinitas(o.min); play('ppPremio'); ppTienda(); ppPintaLateral();
    };
    const compra = () => ppConfirmaPerlas(o.perlas, ppIcono('i-infinito', 70, '#ff4a6a'), compraYa, () => ppTienda());   // tarea 438
    tarjeta(`${ppIcono('i-infinito', 50, '#ff4a6a')}<span>${o.min >= 60 ? tr('{n} h', { n: o.min / 60 }) : tr('{n} min', { n: o.min })}</span>${ppPerlasPrecioHtml(o.perlas, 26)}`, compra);
  }
}
// la etiqueta de la esquina de una tarjeta de ayuda: «Solo raid» en las de la raid (tarea 460, cálida para que llame la atención) o, si no, `otra` (el «-20 %» del x3 o el «-35 %» del x10)
const ppEtiquetaAyuda = (A, otra = '') => (A.raid ? `<i class="pp-solo-raid">${tr('Solo raid')}</i>` : otra ? `<i>${otra}</i>` : '');
// el tope semanal de una ayuda en la raid (superbomba 5, tarea 470; +3 toques 20, bomba y martillo 15, tarea 495), tras su texto; nada si no es de la raid
const ppMaximoRaid = k => { const o = PP_CFG.raid.objetos, n = (o.topes || {})[k] ?? (['toques3', 'bomba', 'martillo'].includes(k) ? o.tope : undefined); return n ? ' ' + tr('Máximo {n} por semana en la raid.', { n }) : ''; };
// en filas de 3, cada ayuda en la suya: suelta, x3 y x10 (Pepins, 29-11-2026, tarea 461); la primera de cada ayuda empieza fila (css/tienda-venta.css)
// el «?» de la tarjeta suelta: la ficha de lo que hace, sin comprar (tarea 1005, js/comun/tienda/ayuda-ficha.js). Va dentro del botón de comprar, así que su toque no sube
function ppBotonFicha(tarjeta, k) {
  const q = document.createElement('span'), abre = e => { e.stopPropagation(); e.preventDefault(); play('select'); PP_TIENDA_BAJADA = ppTiendaBajadaAhora(); ppVentanaFichaAyuda(k, () => ppTienda()); };
  q.className = 'pp-que-hace'; q.textContent = '?'; q.tabIndex = 0; q.setAttribute('role', 'button'); q.setAttribute('aria-label', tr('Qué hace'));
  q.onclick = abre; q.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') abre(e); };
  tarjeta.appendChild(q);
}
function ppTiendaAyudas(tarjeta, caja) {
  if (caja) caja.classList.add('pp-packs-ayudas');
  for (const k in PP_CFG.ayudas) {
    if (!PP_AYUDAS_VENTA.seVende(PP_CFG.ayudas[k], !!PP_MODOS.pide('raid', 'disponible'))) continue;   // la superbomba, solo con la raid abierta (tarea 460)
    const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
    const compraYa = (n, precio) => {
      if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compraYa(n, precio), () => ppTienda()); return; }
      ppDaAyuda(k, n); play('ppPremio'); ppTienda(); ppBarraAyudas();
    };
    const compra = (n, precio) => ppConfirmaPerlas(precio, '', () => compraYa(n, precio), () => ppTienda(), { titulo: tr(A.nombre) + (n > 1 ? ` x${n}` : ''), explica: ppAyudaExplicaHtml(k) });   // tarea 438; antes de pagar, qué hace y cómo se usa (tarea 1005)
    tarjeta(`${ppEtiquetaAyuda(A)}${ppIconoAyuda(k, 50)}<span>${tr(A.nombre)} · ${tr('tienes {n}', { n: ppTengo(k) })}</span><small>${tr(A.texto)}${ppMaximoRaid(k)}</small>${ppPerlasPrecioHtml(A.perlas, 24)}`, () => compra(1, A.perlas), 'pp-ayuda-fila');
    if (caja) ppBotonFicha(caja.lastElementChild, k);
    for (const L of lotes) tarjeta(`${ppEtiquetaAyuda(A, `-${L.descuento} %`)}${ppMonton(ppIconoAyuda(k, 34), L.n, 34)}<span>${tr(A.nombre)} x${L.n}</span><small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>${ppPerlasPrecioHtml(L.precio, 24)}`, () => compra(L.n, L.precio));
  }
}
// la bandeja Fundador sin tenerla: con candado y «Del Pack Fundador» (abre su ventana) mientras el pack sale; si no sale (flag cerrado, menor, ya pasó la fecha), no sale
function ppTarjetaBandejaFundador(tarjeta, B) {
  if (!ppFundadorVisible()) return;
  tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('Del Pack Fundador')}</small><span class="pp-candado"><i></i></span>`, () => ppVentanaFundador(ppTiendaDeNuevo), 'pp-bloqueada');
}
function ppTarjetaBandeja(tarjeta, B) {
  const tiene = ppTieneBandeja(B.id), puesta = ppBandejaActual().id === B.id;
  if (B.temporada && !tiene) return;   // las de temporada del pase solo salen si ya la tienes (tarea #165)
  if (ppEsBandejaLujo(B) && !tiene && ppVentaCerrada()) return;   // se paga con euros (tarea #254)
  if (ppEsBandejaLujo(B) && !tiene) { tarjeta(ppTarjetaBandejaLujoHtml(B), () => ppCompraBandejaLujo(B, () => ppTienda()), 'pp-pack-destaca'); return; }
  if (B.precio === null && !tiene) { tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('Solo con el pase')}</small>`, () => ppVentanaPase(false, ppTiendaDeNuevo)); return; }
  tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><b>${puesta ? tr('Puesta') : tiene ? tr('Ponerla') : ''}</b>${!tiene ? ppMonedasHtml(B.precio, 24) : ''}`, () => {
    if (!tiene) { if (!ppCobra(B.precio)) { ppFlota(tr('Te faltan monedas'), null, 'bajo', '#ff6ec7'); return; } SAVE.bandejas = Object.assign(SAVE.bandejas || {}, { [B.id]: true }); play('ppPremio'); }
    SAVE.bandeja = B.id; ppGuarda(); ppTienda();
  }, puesta ? 'pp-puesta' : '');
}
// la bandeja Fundador sin tenerla tiene su propia tarjeta (tarea 415); el resto, la de siempre
function ppTiendaBandejas(tarjeta) {
  for (const B of PP_BANDEJAS) { if (B.soloFundador && !ppTieneBandeja(B.id)) ppTarjetaBandejaFundador(tarjeta, B); else ppTarjetaBandeja(tarjeta, B); }
}
const PP_TIENDA_PESTANAS = { ofertas: ppTiendaOfertas, perlas: ppTiendaPerlas, ayudas: ppTiendaAyudas, bandejas: ppTiendaBandejas, pops: (tarjeta, caja) => PP_POPS_VISTA.tienda(tarjeta, caja) };   // pops: la biblioteca (js/comun/pops/pops-vista.js, tarea 708)
/* ---------- comprar solo lo que falta ---------- */
// no llegan las perlas para algo concreto: el pack más pequeño que llega y, al comprarlo, se hace lo que pediste (`reintenta`).
// `vuelta`: lo que se abre al decir «Ahora no» (null: solo se cierra). Sin pack que llegue, a la pestaña Perlas.
function ppFaltanPerlas(precio, reintenta, vuelta = null) {
  const faltan = precio - (SAVE.perlas || 0), p = PP_PRECIOS.packQueLlega(faltan, PP_CFG.packs);
  if (ppVentaCerrada()) { ppFaltanPerlasSinPack(faltan, vuelta); return; }   // menor: sin packs (tarea #254)
  if (!p) { ppTienda(vuelta, 'perlas'); return; }
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Con este pack te llega y se hace al momento:')}</p>`);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraPack(p, () => { if ((SAVE.perlas || 0) >= precio) reintenta(); else ppFaltanPerlas(precio, reintenta, vuelta); }));
  b.innerHTML = `${ppPerlasHtml(p.perlas, 28)} · ${p.precio}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('VER TODOS LOS PACKS'), 'pp-btn2 pp-sec', () => ppTienda(vuelta, 'perlas')));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}
/* ---------- el pack de «Sin toques» ---------- */
// una vez por intento, debajo de +5 toques: el Martillo y la Bomba van a la barra y los 3 toques se suman ya (`sigue`)
function ppBotonPackSinToques(t, T, sigue) {
  const o = PP_CFG.ofertas.sinToques;
  if (!o || T.packSinToques || ppVentaCerrada()) return;
  const v = PP_PRECIOS.valorOferta(o, PP_CFG), resto = Object.assign({}, o.ayudas); delete resto.toques3;
  const b = ppBoton('', 'pp-btn2 pp-pago pp-pack-sin', () => ppCompraEuros(tr('Pack sin atascos'), ppPremioCandyHtml({ ayudas: o.ayudas }, 30) + ppPackExplicaHtml(o.ayudas), o.id, () => {
    T.packSinToques = true; ppDaPremio({ ayudas: resto }); ppBarraAyudas(); sigue(3);   // la ayuda «+3 toques», gastada ya
  }, () => { T.packSinToques = true; ppBarraAyudas(); ppOfreceSeguir(T); }));
  b.innerHTML = `${tr('PACK SIN ATASCOS')}<br>${o.precio}<span class="pp-pack-sin-trae">${ppIcono('i-martillo', 24, '#ffd1ec')}${ppIcono('i-bomba', 24, '#bfe9ff')}${ppIcono('i-toques3', 24, '#ffd1ec')}${v === null ? '' : `<small>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</small>`}</span>`;
  t.appendChild(b);
}
// un menor no puede comprar perlas: se le dice cuántas le faltan y cómo ganarlas jugando
function ppFaltanPerlasSinPack(faltan, vuelta) {
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Las perlas también se ganan jugando: con el regalo diario y los premios del pase.')}</p>`);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}

;
// Fans of Pop · REGLAS DE «LO QUE COMPRAS VUELA» (tarea #270, Pepins 21-11-2026, boceto B): qué tenías al pulsar una tarjeta de la
// tienda (la foto), qué has ganado al volver a pintarla y cuántos iconos vuelan de cada cosa. Sin pantalla, reloj ni partida: quien
// llama pasa la partida y la hora. La pantalla está en js/comun/tienda/tienda-vuelo.js.
'use strict';
const PP_VUELO_R = (() => {
  const VALE_MS = 3 * 60 * 1000;   // una foto más vieja ya no vale: lo ganado después no viene de esa compra
  const TOPE = Object.freeze({ perlas: 8, monedas: 8, ayuda: 6, infinitas: 4 });
  // lo que se cuenta: perlas, monedas, cada ayuda y hasta cuándo duran los corazones infinitos (hora de fin, en ms)
  function foto(save, ahora, ayudas) {
    const a = {};
    for (const k of ayudas) a[k] = (save.ayudas && save.ayudas[k]) || 0;
    return Object.freeze({ t: ahora, perlas: save.perlas || 0, monedas: save.monedas || 0, infinitas: Math.max(ahora, save.infinitas || 0), ayudas: Object.freeze(a) });
  }
  // solo lo que ha SUBIDO (lo gastado no vuela), en este orden: perlas, monedas, ayudas, corazones. Con la foto caducada, nada
  function ganado(antes, despues) {
    if (!antes || !despues || despues.t - antes.t > VALE_MS || despues.t < antes.t) return [];
    const res = [];
    for (const k of ['perlas', 'monedas']) if (despues[k] > antes[k]) res.push({ k, tipo: k, antes: antes[k], despues: despues[k] });
    for (const k in despues.ayudas) {
      const a = antes.ayudas[k] || 0, d = despues.ayudas[k];
      if (d > a) res.push({ k, tipo: 'ayuda', antes: a, despues: d });
    }
    // sin corazones infinitos, su «fin» es la hora de la foto: se compara con la hora de ahora para que el tiempo que pasa no cuente como ganado
    const min = Math.round((despues.infinitas - Math.max(antes.infinitas, despues.t)) / 60000);
    if (min > 0) res.push({ k: 'infinitas', tipo: 'infinitas', antes: 0, despues: min });
    return res;
  }
  // cuántos iconos vuelan: una ayuda, uno por unidad (hasta 6); perlas y monedas, uno por cada 15 (de 3 a 8); los corazones, 4
  function iconos(g) {
    const n = g.despues - g.antes;
    if (g.tipo === 'ayuda') return Math.min(TOPE.ayuda, n);
    if (g.tipo === 'infinitas') return TOPE.infinitas;
    return Math.min(TOPE[g.tipo], Math.max(3, Math.ceil(n / 15)));
  }
  // lo que marca el contador cuando han llegado `llegados` de `total` iconos: sube a trozos y el último deja la cifra exacta
  const cuenta = (g, llegados, total) => (llegados >= total ? g.despues : g.antes + Math.floor((g.despues - g.antes) * llegados / total));
  return Object.freeze({ foto, ganado, iconos, cuenta, VALE_MS });
})();

;
// Fans of Pop · LO QUE COMPRAS VUELA Y LA HUCHA SE ROMPE (tarea #270, Pepins 21-11-2026; boceto B «estallido y vuelo» y hucha 2
// «martillazo»): al pulsar una tarjeta de la tienda se hace una foto de lo que tienes (PP_VUELO_R, js/comun/tienda/tienda-vuelo-reglas.js); cuando
// la tienda se vuelve a pintar con la compra hecha (también la de euros, que entrega el servidor), lo ganado sale en abanico de la
// tarjeta, flota un momento y vuela a «TU MOCHILA» de arriba, que cuenta hacia arriba al llegar cada icono. El vuelo es el de las
// monedas de la victoria (ppVicVuelaNodo, js/comun/victoria/victoria-panel.js). Solo transform y opacity: va a 60 fps en el móvil. Con «reducir
// movimiento» en el móvil no vuela nada: la cifra ya sale bien.
'use strict';
const PP_VUELO = Object.freeze({ abre: 300, flota: 650, entre: 40, tipos: 140, golpe: 650, caida: 900 });   // ms
let PP_VUELO_ANTES = null;   // { foto, x, y, lado }: lo que tenías y dónde pulsaste
const ppVueloFoto = () => PP_VUELO_R.foto(SAVE, Date.now(), Object.keys(PP_CFG.ayudas));
const ppVueloQuieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ppVueloIco = g => (g.tipo === 'perlas' ? 'i-perla' : g.tipo === 'monedas' ? 'i-moneda' : g.tipo === 'infinitas' ? 'i-infinito' : (PP_CFG.ayudas[g.k] && PP_CFG.ayudas[g.k].icono) || 'i-' + g.k);
const ppVueloColor = g => (g.tipo === 'infinitas' ? '#ff4a6a' : g.tipo === 'monedas' ? '#ffd64a' : '#ffd1ec');
const ppVueloTexto = (g, n) => (g.tipo === 'infinitas' ? ppInfinitasReloj() : String(n));
// el centro y el lado de un elemento en pantalla
function ppVueloPunto(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lado: Math.max(24, Math.min(r.width, r.height)) }; }
/* ---------- la tienda ---------- */
// la tarjeta pulsada (la pone ppTienda en cada tarjeta): de su dibujo salen luego los iconos
function ppTiendaToque(tarjeta) { PP_VUELO_ANTES = Object.assign({ foto: ppVueloFoto() }, ppVueloPunto(tarjeta.querySelector('.pp-ico') || tarjeta)); }
// al cerrar la tienda o abrirla de nuevo desde fuera, la foto deja de valer
function ppTiendaOlvida() { PP_VUELO_ANTES = null; }
// una cosa de «Tienes:», con su sitio para que le lleguen los iconos
// (su `tipo` da el color de la pastilla en la mochila: css/tienda-vuelo.css)
const ppTienesHtml = (k, ico, col, n, tipo = '') => `<span class="pp-precio pp-tienes${tipo ? ' pp-tienes-' + tipo : ''}" data-k="${k}">${ppIcono(ico, 28, col)}<span class="pp-tienes-n">${n}</span></span>`;
// el «Tienes:» de arriba de la tienda, en todas las pestañas y con TODO aunque esté a 0, para comparar y ver qué falta (Pepins
// 10-12-2026): perlas, monedas, cada ayuda y los corazones infinitos (su reloj, o 0 si no tienes). Va dentro de TU MOCHILA (opción B del
// boceto de Pepins, 10-12-2026, tarea 788): un recuadro kawaii con su etiqueta y cada cosa en una pastilla. Cerrada (tarea 1085) es una
// línea con las perlas, las monedas y su botón; la etiqueta la abre y la cierra
function ppTiendaTienesHtml() {
  const cosas = [{ k: 'perlas', tipo: 'perlas' }, { k: 'monedas', tipo: 'monedas' }, ...Object.keys(PP_CFG.ayudas).map(k => ({ k, tipo: 'ayuda' })), { k: 'infinitas', tipo: 'infinitas' }];
  const n = g => (g.tipo === 'ayuda' ? (SAVE.ayudas && SAVE.ayudas[g.k]) || 0 : g.tipo === 'infinitas' ? (ppInfinitas() ? ppInfinitasReloj() : 0) : SAVE[g.k] || 0);
  return `<button type="button" class="pp-mochila-tit">${tr('TU MOCHILA')}</button>${cosas.map(g => ppTienesHtml(g.k, ppVueloIco(g), ppVueloColor(g), n(g), g.tipo)).join('')}`;
}
// abre o cierra la mochila de la ventana `t`; se queda como la dejaste mientras dure la partida
let PP_MOCHILA_ABIERTA = false;
function ppMochilaPon(t, abierta) {
  const fila = t.querySelector('.pp-tienda-tienes'), b = fila && fila.querySelector('.pp-mochila-tit'); if (!b) return;
  PP_MOCHILA_ABIERTA = abierta;
  fila.classList.toggle('pp-mochila-cerrada', !abierta); b.setAttribute('aria-expanded', String(abierta));
  b.onclick = () => { play('select'); ppMochilaPon(t, !PP_MOCHILA_ABIERTA); };
}
// el reloj de los corazones infinitos de la mochila baja cada segundo mientras se ve (Pepins 11-12-2026, tarea 788: antes se quedaba
// quieto hasta salir y entrar), como la ventanita de js/comun/mundos/infinitas.js. Al acabarse pasa a 0; con los de probador no cambia.
// Al repintar la tienda o cerrarla, la mochila vieja deja de verse y su reloj se para
function ppMochilaReloj(t) {
  const cifra = ppInfinitas() && t && t.querySelector ? t.querySelector('.pp-tienes[data-k="infinitas"] .pp-tienes-n') : null;
  if (!cifra || ppInfinitasProbador()) return;
  const tic = setInterval(() => {
    if (!cifra.isConnected || $pp('#pp-modal').hidden) { clearInterval(tic); return; }
    if (!ppInfinitas()) { clearInterval(tic); cifra.textContent = '0'; return; }
    cifra.textContent = ppInfinitasReloj();
  }, 1000);
}
// la tienda ya está pintada con la compra hecha: si hay algo ganado desde la foto, vuela
function ppTiendaVuela(t) {
  const antes = PP_VUELO_ANTES, fila = t.querySelector('.pp-tienda-tienes');
  const lista = antes && fila ? PP_VUELO_R.ganado(antes.foto, ppVueloFoto()) : [];
  if (!lista.length) return;
  PP_VUELO_ANTES = null;
  if (lista.some(g => g.k !== 'perlas' && g.k !== 'monedas')) ppMochilaPon(t, true);   // que se vea lo ganado
  if (ppVueloQuieto()) return;
  lista.forEach((g, i) => setTimeout(() => { if (fila.isConnected) ppVueloHacia(ppVueloSitio(fila, g), g, antes); }, i * PP_VUELO.tipos));
}
// el sitio de una cosa en «Tienes:» (ya están todas; si faltara alguna, entra con un saltito)
function ppVueloSitio(fila, g) {
  const ya = fila.querySelector(`.pp-tienes[data-k="${g.k}"]`);
  if (ya) return ya;
  const h = document.createElement('span'); h.innerHTML = ppTienesHtml(g.k, ppVueloIco(g), ppVueloColor(g), '');
  const s = h.firstElementChild; s.classList.add('pp-tienes-entra');
  fila.append(s);
  return s;
}
// los iconos de `g` salen de `o` y vuelan a `sitio`, que marca la cifra de antes y cuenta al llegar cada uno; al llegar el último, `fin`
function ppVueloHacia(sitio, g, o, fin = () => {}) {
  const num = sitio.querySelector('.pp-tienes-n'), n = PP_VUELO_R.iconos(g);
  let llegados = 0;
  num.textContent = ppVueloTexto(g, g.antes);
  const llega = () => {
    llegados++; num.textContent = ppVueloTexto(g, PP_VUELO_R.cuenta(g, llegados, n));
    sitio.classList.remove('pp-tienes-brilla'); void sitio.offsetWidth; sitio.classList.add('pp-tienes-brilla');
    play('ppPop', llegados);
    if (llegados === n) fin();
  };
  ppVueloAbanico(ppVueloIco(g), ppVueloColor(g), o, n, sitio.querySelector('.pp-ico'), llega);
}
// `n` iconos saltan en abanico hacia arriba desde `o` y flotan; al rato, cada uno vuela a `meta` con el vuelo de la victoria. Si la
// ventana se ha cerrado antes de despegar, se quitan sin volar (y `llega` se llama igual, para no dejar nada esperando)
function ppVueloAbanico(ico, col, o, n, meta, llega) {
  const ics = [];
  for (let j = 0; j < n; j++) {
    const i = ppVueloNodo(ico, col, o), ang = -Math.PI / 2 + (j - (n - 1) / 2) * 0.55, d = o.lado * (1.3 + (j % 2) * 0.4);
    i.animate([{ transform: 'translate(0, 0) scale(0.3)' }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px) scale(1.1)` }],
      { duration: PP_VUELO.abre, easing: 'cubic-bezier(.2, 1.6, .4, 1)', fill: 'forwards' });
    ics.push(i);
  }
  setTimeout(() => ics.forEach((i, j) => {
    const r = i.getBoundingClientRect();
    i.getAnimations().forEach(a => a.cancel()); i.remove();
    if (meta && meta.isConnected) ppVicVuelaNodo(i, r, meta.getBoundingClientRect(), j * PP_VUELO.entre, llega); else llega();
  }), PP_VUELO.flota);
}
// un icono suelto, del tamaño `o.lado` y centrado en (o.x, o.y), por encima de todo
function ppVueloNodo(ico, col, o) {
  const h = document.createElement('div'); h.innerHTML = ppIcono(ico, Math.round(o.lado), col);
  const i = h.firstElementChild; i.classList.add('pp-vic-vuela');
  Object.assign(i.style, { left: (o.x - o.lado / 2) + 'px', top: (o.y - o.lado / 2) + 'px', margin: '0' });
  document.body.appendChild(i);
  return i;
}
/* ---------- la hucha: el martillazo ---------- */
// en la ventana de la hucha (`t`): baja un martillo, le da un golpe, la hucha se parte en dos mitades que caen y sus `n` perlas
// saltan y vuelan al «Tienes:» de la ventana. `antes`: las perlas que tenías. Al acabar, `fin` (cerrar la ventana)
function ppHuchaRompe(t, n, antes, fin) {
  const hucha = t.querySelector('.pp-cofre .pp-ico'), sitio = t.querySelector('.pp-tienes[data-k="perlas"]');
  if (!hucha || !sitio || ppVueloQuieto()) { fin(); return; }
  t.querySelectorAll('button').forEach(b => { b.disabled = true; });
  const o = ppVueloPunto(hucha), m = ppVueloNodo('i-martillo', '#ffd1ec', { x: o.x + o.lado * 0.35, y: o.y - o.lado * 0.9, lado: o.lado * 0.75 });
  m.style.transformOrigin = '80% 80%';
  const golpe = m.animate([{ transform: 'rotate(0) translateY(-40px)', opacity: 0 }, { transform: 'rotate(40deg) translateY(0)', opacity: 1, offset: 0.4 },
    { transform: 'rotate(-35deg) translate(-25px, 45px)', opacity: 1 }], { duration: PP_VUELO.golpe, easing: 'cubic-bezier(.6, 0, .9, .5)', fill: 'forwards' });
  golpe.onfinish = () => {
    m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => m.remove();
    t.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 4px)' }, { transform: 'translate(6px, -3px)' }, { transform: 'translate(0, 0)' }], { duration: 200 });
    ppVibra(40); play('ppPop', 1);
    ppHuchaMitades(hucha);
    const premio = t.querySelector('.pp-hucha-dentro');
    if (premio) premio.textContent = '0';
    ppVueloHacia(sitio, { k: 'perlas', tipo: 'perlas', antes, despues: antes + n }, o, () => setTimeout(fin, 350));
  };
}
// la hucha se esconde y en su sitio caen sus dos mitades (la misma imagen recortada), una a cada lado
function ppHuchaMitades(hucha) {
  const o = hucha.getBoundingClientRect(), cortes = [['polygon(0 0, 52% 0, 44% 35%, 56% 60%, 46% 100%, 0 100%)', -1], ['polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 56% 60%, 44% 35%)', 1]];
  hucha.style.visibility = 'hidden';
  for (const [corte, lado] of cortes) {
    const h = hucha.cloneNode(true); h.classList.add('pp-vic-vuela');
    Object.assign(h.style, { visibility: 'visible', left: o.left + 'px', top: o.top + 'px', width: o.width + 'px', height: o.height + 'px', margin: '0', clipPath: corte });
    document.body.appendChild(h);
    h.animate([{ transform: 'translate(0, 0) rotate(0)', opacity: 1 }, { transform: `translate(${lado * o.width * 0.45}px, ${o.height * 1.1}px) rotate(${lado * 50}deg)`, opacity: 0 }],
      { duration: PP_VUELO.caida, easing: 'cubic-bezier(.3, 0, .8, .6)', fill: 'forwards' }).onfinish = () => h.remove();
  }
}

;
// Fans of Pop · DESHACER TRAS PERDER UN DUELO (dominio; tarea #95, Pepins 18-11-2026): «Deshacer y seguir» devolvía al principio de tu
// último turno, y si allí ya ibas perdiendo pagabas para volver a perder. Ahora vuelve al ÚLTIMO turno tuyo desde el que aún se podía ganar.
// Siempre hay uno: o empezabas tú con la posición ganadora, o empezó el rival desde una perdedora, y cualquier jugada suya desde ahí te deja
// una ganadora. Funciones puras: sin SAVE, reloj, azar ni dibujo. `gana(filas)` es la regla del Nim que usa el duelo (ppNimGana, js/comun/nim/nimnivel.js).
'use strict';
const PP_DESHACER = Object.freeze((() => {
  // cuántas burbujas arriba hay en cada fila de una foto del tablero (`up` y `mask` en orden de filas, `n` por fila)
  // (`grupo`, si lo hay: la fila de cada celda tras un Cañonazo, js/comun/nim/duelo-mesa.js; cada trozo cuenta como una fila)
  function filas(up, mask, n, grupo) {
    const f = new Array(grupo ? Math.max(0, ...grupo) + 1 : n).fill(0);
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) f[grupo ? grupo[i] : Math.floor(i / n)]++;
    return f;
  }
  // el índice de la última foto desde la que se gana, o -1 si no hay ninguna (no debería pasar, ver arriba)
  function buena(fotos, mask, n, gana) {
    for (let k = (fotos || []).length - 1; k >= 0; k--) if (gana(filas(fotos[k].up, mask, n, fotos[k].grupo))) return k;
    return -1;
  }
  return { filas, buena };
})());
if (typeof module !== 'undefined') module.exports = PP_DESHACER;

;
// Fans of Pop · POTENCIADORES («copiarnos de Candy Crush», Daniel, 30-10-2026): las AYUDAS que se usan en un nivel. Se ganan
// jugando (regalo diario, pase, ofertas) y se guardan en SAVE.ayudas; si no te quedan, el botón de la barra enseña un «+» y abre
// la ventanita de comprarla con perlas a precio fijo (PP_CFG.ayudas; js/comun/tienda/ayuda-compra.js, tarea 437). Nunca azar (ADR 004).
// · Niveles normales: MARTILLO (revienta del todo la burbuja que toques), BOMBA (un golpe a un cuadrado de 3x3) y +3 TOQUES.
//   Ni el martillo ni la bomba gastan toque. Tras fallar un nivel, al volver a entrar se ofrece +3 toques antes de empezar.
// · Duelos (js/comun/nim/nimnivel.js): DESHACER (vuelve al principio de tu turno anterior, antes de la respuesta del rival) y la PISTA DE
//   LOLA (marca la jugada que gana). Al perder un duelo se ofrece deshacer y recuperar el corazón.
// La barra de ayudas es HTML (#pp-ayudas), debajo del tablero; en los duelos, igual, con ¡LISTO! en medio (tarea 343).
'use strict';
const PP_AYUDA = { modo: null };   // 'martillo' | 'bomba' | 'mistico' mientras se elige la burbuja
const ppTengo = k => (SAVE.ayudas && SAVE.ayudas[k]) || 0;
// en la práctica guiada de una ayuda (js/comun/practicas/practicas-ayudas.js, tarea 1005) esa ayuda va prestada: ni se gasta ni se compra
const ppPrestada = k => { const d = PP_P && PP_P.T && PP_P.T.d; return !!d && !!d.practica && d.ayuda === k; };
function ppDaAyuda(k, n) { SAVE.ayudas = SAVE.ayudas || {}; SAVE.ayudas[k] = ppTengo(k) + n; ppGuarda(); }
// gastar una: la tuya si tienes; si no, se compra con perlas; sin perlas, abre la tienda (y vuelve a donde estabas)
function ppGastaAyuda(k, vuelta = null) {
  if (ppPrestada(k)) return true;
  if (ppTengo(k) > 0) { SAVE.ayudas[k]--; ppGuarda(); ppRetosAyuda(); return true; }   // ppRetosAyuda: el reto «sin usar ayudas» (js/comun/retos/retos-juego.js)
  const precio = PP_CFG.ayudas[k].perlas;
  if (ppPerlas(-precio, 'ayuda')) { ppRetosAyuda(); return true; }
  ppFaltanPerlas(precio, () => { ppCierra(); if (vuelta) vuelta(); ppBarraAyudas(); }, vuelta);   // «Te faltan N perlas» con el pack que llega (js/comun/tienda/tienda-venta.js, tarea #185); luego se vuelve a tocar la ayuda
  return false;
}
/* ---------- la barra ---------- */
// ¿este nivel tiene barra de ayudas? No en el tutorial del primer mundo, ni en una partida nueva antes del nivel 4 (tarea #140).
// No mira la cortinilla: así «Tu equipo» sabe desde el principio si va debajo de las ayudas (js/comun/partida/marcador.js, tarea #269)
const ppAyudasEnNivel = T => (T.d && T.d.practica ? !!T.d.ayuda : ppAyudasDelNivel(T));   // en una práctica guiada, solo si enseña una ayuda
const ppAyudasDelNivel = T => !(T.d && ((T.d.tutorial && T.d.mundo === 0) || T.d.guiado)) && ppPrimerosAyudas(T);   // tampoco en el jefe tutorial del duelo
// ¿hay fila bajo el tablero (y «Tu equipo» va debajo de ella)? Con ayudas o en un duelo, donde ¡LISTO! va en esa fila (tarea 343)
const ppFilaBajoTablero = T => !!T && (!!T.nim || ppAyudasEnNivel(T));
function ppBarraAyudas() {
  const b = $pp('#pp-ayudas'), T = PP_P && PP_P.T, eq = $pp('#pp-ayudas-equipo');
  if (!b) return;
  if (eq) eq.hidden = true;
  // con la cortinilla del duelo puesta no salen: taparían su tarjeta «Así se gana» (tarea #129); vuelven al pulsar ¡A JUGAR!
  const ver = PP_PANT.actual === 'sala' && T && !T.hecho && ppAyudasEnNivel(T) && !ppCortActiva();
  b.hidden = !ver; if (!ver) return;
  const duelo = !!T.nim, lista = T.d.practica ? [T.d.ayuda] : duelo ? ['deshacer', 'pista'] : ['martillo', 'bomba', 'toques3'];
  const ico = 62;   // en los duelos, del mismo tamaño que en los niveles (tarea 343)
  b.classList.toggle('pp-duelo', duelo);
  for (const k of ['deshacer', 'pista']) b.classList.toggle('pp-sola-' + k, !!T.d.practica && T.d.ayuda === k);   // en su práctica, sola y en su sitio de siempre: ¡LISTO! va en medio
  ppTutorial(duelo ? 'ayudasDuelo' : 'ayudas');
  b.innerHTML = '';
  for (const k of lista) {
    const n = ppPrestada(k) ? 1 : ppTengo(k), bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pp-ayuda' + (PP_AYUDA.modo === k ? ' pp-activa' : '') + (PP_PRACTICA.senala(T, k) ? ' pp-senala' : '');
    const gratis = duelo && ppAyudaGratis(k, T.nim);   // la lupa de Lola o los compañeros de duelo
    const nombre = `<i>${tr(PP_CFG.ayudas[k].nombre)}</i>`;   // con su nombre debajo (tarea #269; en los duelos también, tarea 343)
    // en la partida, nunca un precio: su número, GRATIS o, a 0, un «+» que abre la ventanita de compra (tarea 437, js/comun/tienda/ayuda-boton.js)
    const m = PP_AYUDA_BOTON.marca({ gratis, tengo: n });
    const marca = m.marca === 'gratis' ? `<b>${tr('GRATIS')}</b>` : m.marca === 'numero' ? `<b>${m.n}</b>` : '<b class="pp-ayuda-mas">+</b>';
    bt.innerHTML = `${ppIcono('i-' + k, ico, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}${nombre}`;
    bt.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
    bt.onclick = () => { play('select'); ppPulsaAyuda(k); };
    b.appendChild(bt);
  }
  if (duelo) ppBarraEquipoDuelo(eq || b, T);   // los compañeros de Duelos con botón, en su fila (tarea 723)
  else if (eq && typeof PP_MIS_JUEGO !== 'undefined') ppBarraEquipoMisticos(eq, T);   // los místicos y el mítico, encima de su hueco de «Tu equipo» (tarea 835)
  ppHabBotones(b, T);   // los compañeros de Pesadilla con botón (js/comun/mundos/habilidades-pesadilla.js)
}
// en un duelo, los botones de los compañeros de Duelos (regiones 2 y 3) van en su propia fila abajo (#pp-ayudas-equipo): junto a ¡LISTO! solo caben
// Deshacer y la Pista, y con ellos al lado se salían de la pantalla (tarea 723)
function ppBarraEquipoDuelo(fila, T) {
  if (fila.id === 'pp-ayudas-equipo') fila.innerHTML = '';
  PP_HAB_D2.botones(fila, T);   // js/comun/nim/habilidades-duelo.js
  PP_HAB_D3.botones(fila, T);   // y los de la región 3 (js/comun/nim/habilidades-duelo-r3.js)
  if (fila.id === 'pp-ayudas-equipo') ppColocaEnEquipo(fila, T);
}
// los místicos y el mítico del equipo (js/comun/misticos/misticos-juego.js), con su barra de carga, encima de su hueco, como en el boceto aprobado
// por Pepins (tarea 835): en la barra de ayudas no cabían con su nombre
function ppBarraEquipoMisticos(fila, T) {
  fila.innerHTML = '';
  if (ppHayPanelEquipo(PP_P, false)) PP_MIS_JUEGO.botones(fila, T);   // sin el panel «Tu equipo» (antes de abrirse el equipo) no salen
  ppColocaEnEquipo(fila, T);
}
// cada botón de la fila, encima de su hueco de «Tu equipo» (ppHuecoEquipo, js/comun/partida/marcador.js); la fila se esconde si no hay ninguno
function ppColocaEnEquipo(fila, T) {
  fila.hidden = !fila.children.length;
  const eq = ppEquipoNivel(T.d);
  for (const bt of fila.children) {
    const [x, y] = ppHuecoEquipo(Math.max(0, eq.indexOf(bt.dataset.id)), T.n);
    bt.style.left = (x - 42) + 'px'; bt.style.top = (y - 48) + 'px';
  }
}
function ppPulsaAyuda(k) {
  const T = PP_P && PP_P.T; if (!T || T.hecho || ppCortActiva()) return;   // con la cortinilla del jefe puesta, las ayudas esperan
  if (PP_PRACTICA.bloqueaBoton(T, k)) return;   // en su práctica guiada, solo cuando la manita lo señala
  // en un nivel, a 0 se compra en la ventanita, nunca de un toque (tarea 437); parado sin toques no, que ya sale «¡Sin toques!».
  // En los duelos la ventanita sale donde antes se cobraba (ppPagaDeshacer y ppPagaPista), tras sus comprobaciones de siempre
  if (!T.nim && PP_AYUDA_BOTON.alPulsar({ gratis: ppPrestada(k), tengo: ppTengo(k) }) === 'comprar') { if (!T.parado) ppVentanaComprarAyuda(k); return; }
  if (k === 'martillo' || k === 'bomba') {
    if (T.parado) return;
    PP_AYUDA.modo = PP_AYUDA.modo === k ? null : k; T.habModo = null;   // se elige la burbuja con el siguiente toque (otra pulsación, cancela)
    if (PP_AYUDA.modo) ppFlota(k === 'martillo' ? tr('Toca la burbuja en la que quieras hacer pop') : tr('Toca dónde quieres la bomba'), null, 'medio', '#ff8a2a');
    PP_PRACTICA.pulsado(T); ppBarraAyudas(); return;
  }
  if (k === 'toques3') { ppConfirmaAyuda(k, ppIcono('i-toques3', 70, '#3a8ee6'), () => { if (ppGastaAyuda(k)) { T.limite += 3; T.parado = false; PP_PRACTICA.pulsado(T); ppFlota(tr('+{n} toques', { n: 3 }), null, 'medio', '#3a8ee6'); play('ppPremio'); } ppBarraAyudas(); }, ppCierra); return; }   // tarea 438
  if (k === 'deshacer') { ppNimDeshacer(false); return; }
  if (k === 'pista') ppNimPista();
}
// las casillas que alcanza la bomba puesta en i: el cuadrado de 3x3 a su alrededor que tenga burbuja
function ppAlcanceBomba(T, i) {
  const n = T.n, x0 = i % n, y0 = Math.floor(i / n), v = [];
  for (let y = Math.max(0, y0 - 1); y <= Math.min(n - 1, y0 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(n - 1, x0 + 1); x++) if (T.mask[y * n + x]) v.push(y * n + x);
  return v;
}
// el toque que sigue a pulsar martillo o bomba
function ppAplicaAyuda(i) {
  const T = PP_P.T, k = PP_AYUDA.modo;
  if (i < 0 || !T.mask[i]) return;
  if (k === 'mistico') { PP_MIS_JUEGO.aplica(i); return; }   // el toque de un místico elegido (js/comun/misticos/misticos-juego.js)
  if (k === 'martillo' && (!T.up[i] || (T.mec && ppMecAvisa(T, i)))) return;
  if (!ppGastaAyuda(k)) { PP_AYUDA.modo = null; ppBarraAyudas(); return; }
  PP_AYUDA.modo = null;
  // en PESADILLA hundir una sola burbuja podría dejar el tablero sin solución: el martillo es un toque gratis donde lo pongas y la
  // bomba hace gratis dos toques de la solución (como el salto de un amigo)
  if (T.lo) {
    const objetivos = k === 'martillo' ? [i] : [...T.sol].slice(0, 2);
    if (k === 'bomba') ppFxImpacto(T, i, true);
    play(k === 'bomba' ? 'ppSalto' : 'ppPremio'); ppMarcaDentro(true);
    for (const j of objetivos) { const r = ppToca(T, j, true); if (!r) break; ppFxToque(T, j, r); ppTrasToque(T, j, r); if (T.hecho) break; }
    ppBarraAyudas(); return;
  }
  let golpeadas = k === 'martillo' ? [i] : ppAlcanceBomba(T, i);
  if (T.mec) golpeadas = PP_MEC.alcanza(T.mec, T.up, golpeadas);   // las cerradas de la región 6 no reciben golpes
  const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, golpeadas, k === 'martillo');   // (mundos/regiones/gigante.js)
  if (k === 'bomba') ppFxImpacto(T, i, true);
  T.pops += pops.length; ppMarcaDentro(!T.d.practica);
  T.hecho = ppResuelto(T);
  if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : T.lo ? (ppResuelveLO(T.n, T.mask, T.up, T.reg) || []) : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
  const r = { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length };
  ppFxToque(T, i, r); play(k === 'bomba' ? 'ppSalto' : 'ppPremio');
  PP_PRACTICA.pulsado(T);
  ppTrasToque(T, i, r);
  ppBarraAyudas();
}
/* ---------- en los duelos ---------- */
// la foto del tablero al empezar cada turno tuyo (ppNimEmpieza y al volverte el turno la guarda nimnivel.js)
function ppNimFoto(T) { const N = T.nim; N.fotos = N.fotos || []; N.fotos.push({ up: Array.from(T.up), errores: N.errores, grupo: PP_HAB_D2.fotoGrupo(N), dm: PP_DM.foto(N) }); }
function ppNimDeshacer(trasPerder) {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N) return;
  if (!trasPerder && (N.turno !== 'yo' || N.fin)) return;
  // en tu turno: la foto de ahora es la del turno en curso; se vuelve a la anterior. Tras perder, al último turno tuyo desde el que aún
  // se podía ganar (js/comun/partida/deshacer-nim.js), y Lola marca gratis la jugada buena: pagar sirve de verdad (Pepins, 18-11-2026)
  const fotos = N.fotos || [], k = trasPerder ? ppNimVuelta(T) : fotos.length - 2, destino = fotos[k];
  if (!destino) { ppFlota(tr('Aún no hay nada que deshacer'), null, 'medio', '#ff6ec7'); return; }
  if (!ppPagaDeshacer(T, trasPerder)) return;
  fotos.length = k + 1;
  ppNimVuelveA(T, destino);
  if (trasPerder) { ppCierra(); PP_TRAMOS_PARTIDA.sigue(T); ppSumaVida(1); ppFxCura(1); ppMarcaDentro(true); }
  ppFlota(tr('¡Deshecho!'), null, 'medio', '#4fc964'); play('ppCura');
  if (trasPerder) ppNimMarcaGanadora(T);
  PP_PRACTICA.pulsado(T);
  ppNimBoton(); ppBarraAyudas();
}
// el duelo, como en la foto `destino`: tu turno, sin nada a medias
function ppNimVuelveA(T, destino) {
  const N = T.nim;
  T.up = Uint8Array.from(destino.up); N.errores = destino.errores; N.fin = null; N.turno = 'yo'; N.fila = null; N.esta = []; N.pistaNim = null;
  N.inicio = null; N.arrastre = null; if (N.barra) N.barra = PP_DUELO_ESTRELLAS.quita(N.barra, destino.errores);   // el tiempo gastado no vuelve (js/comun/nim/duelo-cruz.js)
  PP_HAB_D2.vuelveA(N, destino);   // las filas partidas, como en la foto (js/comun/nim/habilidades-duelo.js)
  PP_HAB_D3.vuelveA(N);   // nada a medias de la región 3 (js/comun/nim/habilidades-duelo-r3.js)
  PP_DM.vuelveA(N, destino);   // con manía, lo que guarda su motor (js/comun/nim/duelo-manias-juego.js)
  T.hecho = false;
  PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };   // cada burbuja sube o baja a su sitio
}
// pagar el deshacer: gratis una vez por duelo (dos a 5 estrellas) con Otra vez del equipo de Duelos (en tu turno, no tras perder: js/comun/nim/habilidades-duelo.js)
function ppPagaDeshacer(T, trasPerder) {
  if (ppPrestada('deshacer')) return true;
  if (!trasPerder && ppHabDDeshazGratis(T.nim)) { T.nim.deshacesGratis = (T.nim.deshacesGratis || 0) + 1; return true; }
  if (!trasPerder && !ppTengo('deshacer')) { ppVentanaComprarAyuda('deshacer'); return false; }   // en el duelo, a 0: la ventanita (tarea 437)
  return ppGastaAyuda('deshacer', trasPerder ? () => ppNimFin(T, false, true) : null);
}
// tras perder: la última foto desde la que se gana (o la última, si no hubiera ninguna)
function ppNimVuelta(T) {
  if (T.nim.motor) return ppDcVuelta(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const fotos = T.nim.fotos || [], k = PP_DESHACER.buena(fotos, T.mask, T.n, ppNimGana);
  return k >= 0 ? k : fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppNimMarcaGanadora(T) {
  if (T.nim.motor) return ppDcMarcaGanadora(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) return false;
  const [y, k] = j, sitios = ppNimSitios(T, y, k);
  T.nim.pistaNim = sitios; ppNimPistaLuce(T.nim); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 de esta fila»') : tr('Lola: «Haz pop en {n} de esta fila»', { n: k }), null, 'medio', '#3a8ee6');
  return true;
}
// la jugada que gana desde aquí (fila y cuántas), o null si no hay ninguna (vas perdiendo)
function ppNimGanadora(filas) {
  for (let y = 0; y < filas.length; y++) for (let k = 1; k <= filas[y]; k++) {
    const g = filas.slice(); g[y] -= k;
    if (g.some(v => v) && !ppNimGana(g)) return [y, k];
  }
  return null;
}
// Lola en el equipo da UNA lupa gratis en cada duelo (Daniel, 31-10-2026: «los duelos se me hacen muy difíciles»)
// (en vez de Lola, la Lupa del equipo de Duelos: js/comun/nim/habilidades-duelo.js; dos a 5 estrellas).
// N.pistasGratis: las gratis que ya se han gastado en este duelo
const ppPistaGratis = N => PP_HAB.queda(Math.max(ppEnEquipo('lola') ? 1 : 0, ppHabDUsos('dPista')), N.pistasGratis);
const ppAyudaGratis = (k, N) => (k === 'pista' ? ppPistaGratis(N) : k === 'deshacer' && ppHabDDeshazGratis(N));
// N.pistaDe: quién luce con la pista que se acaba de pagar (ppHabDQuienPista); lo gasta ppNimPistaLuce
function ppPagaPista(N) { if (ppPrestada('pista')) return true; if (ppPistaGratis(N)) { N.pistasGratis = (N.pistasGratis || 0) + 1; N.pistaDe = ppHabDQuienPista(true); return true; } if (!ppTengo('pista')) { ppVentanaComprarAyuda('pista'); return false; } const ok = ppGastaAyuda('pista'); if (ok) N.pistaDe = ppHabDQuienPista(false); return ok; }   // a 0: la ventanita (tarea 437)
// el brillo de la pista de un duelo: quien dejó dicho ppPagaPista, o Lola (tras perder, sin cobrar)
function ppNimPistaLuce(N) {
  const id = N.pistaDe || 'lola'; N.pistaDe = null;
  ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'pista');
}
function ppNimPista() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.turno !== 'yo' || N.fin) return;
  if (N.motor) { ppDcPista(T); return; }   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  if (N.esta.length) { ppNimPistaFila(T, N); return; }   // a mitad de turno
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) { ppFlota(tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), null, 'medio', '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  ppNimMarcaGanadora(T); PP_PRACTICA.pulsado(T);
  ppBarraAyudas();
}
// la Pista a mitad de turno (ya has reventado en una fila): cuántas MÁS de esa fila, o pulsar ¡LISTO! ya, o que con esa fila ya no se gana
function ppNimPistaFila(T, N) {
  const f = ppFilasDuelo(T), y = N.fila;
  if (f.some(v => v) && !ppNimGana(f)) { if (!ppPagaPista(N)) return; N.pistaNim = []; ppNimPistaLuce(N); play('ppPista'); ppFlota(tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'), null, 'medio', '#3a8ee6'); ppBarraAyudas(); return; }
  const k = ppNimCuantasMas(f, y);
  if (!k) { ppFlota(tr('Lola: «Con esta fila ya no se puede ganar. Prueba Deshacer.»'), null, 'medio', '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  const sitios = ppNimSitios(T, y, k);
  N.pistaNim = sitios; ppNimPistaLuce(N); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 más de esta fila»') : tr('Lola: «Haz pop en {n} más de esta fila»', { n: k }), null, 'medio', '#3a8ee6');
  ppBarraAyudas();
}
// cuántas más de la fila y hay que reventar para dejar al rival perdiendo (0: ninguna vale)
function ppNimCuantasMas(f, y) {
  for (let c = 1; c <= f[y]; c++) { const g = f.slice(); g[y] -= c; if (g.some(v => v) && !ppNimGana(g)) return c; }
  return 0;
}
/* ---------- antes de empezar (tras fallar ese nivel) ---------- */
function ppAntesDeEmpezar(T) {
  const fallos = (SAVE.fallos || {})[ppClaveNivel(T.d)] || 0;
  if (!fallos || T.nim || T.d.tutorial) return;
  const t = ppAbre(`<h2>${tr('¿Una ayudita?')}</h2><p class="pp-sub">${tr('Este nivel se te resiste. Empieza con 3 toques más.')}</p>`);
  const n = ppTengo('toques3');
  const da = () => { if (ppGastaAyuda('toques3', () => ppAntesDeEmpezar(T))) { ppCierra(); T.limite += 3; ppFlota(tr('+{n} toques', { n: 3 }), null, 'medio', '#3a8ee6'); play('ppPremio'); ppBarraAyudas(); } };
  const b = ppBoton('', 'pp-btn', () => ppConfirmaAyuda('toques3', ppEsc(tr('+3 TOQUES')), da, () => ppAntesDeEmpezar(T)));   // tarea 438
  b.innerHTML = `${tr('+3 TOQUES')} · ${n ? tr('tienes {n}', { n }) : ppPerlasPrecioHtml(PP_CFG.ayudas.toques3.perlas, 26)}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Jugar sin ayuda'), 'pp-btn2 pp-azul', ppCierra));
}
const ppClaveNivel = d => ppPrefijo(d.dif) + d.g;
// cuenta los fallos de un nivel (para la ayuda de antes de empezar y la oferta de atasco); ganar los borra
function ppApuntaFallo(d) { SAVE.fallos = SAVE.fallos || {}; const k = ppClaveNivel(d); SAVE.fallos[k] = (SAVE.fallos[k] || 0) + 1; ppGuarda(); ppMiraAtasco(SAVE.fallos[k]); }
function ppBorraFallos(d) { if (SAVE.fallos && SAVE.fallos[ppClaveNivel(d)]) { delete SAVE.fallos[ppClaveNivel(d)]; ppGuarda(); } }

;
// Fans of Pop · qué enseña un botón de la barra de ayudas de la partida y qué hace al tocarlo (tarea 437, Pepins): en la partida no
// se ve ningún precio. Con alguna, su número; a 0, un «+», y al tocarlo se para la partida y sale la ventanita de comprar esa ayuda
// (js/comun/tienda/ayuda-compra.js), con el precio. Gratis (la lupa de Lola, los compañeros de duelo), GRATIS y se usa. Sin DOM ni SAVE.
'use strict';
const PP_AYUDA_BOTON = {
  // { gratis, tengo } → { marca: 'gratis' | 'mas' | 'numero', n } — lo que lleva la pastilla del botón
  marca({ gratis = false, tengo = 0 } = {}) {
    if (gratis) return { marca: 'gratis', n: 0 };
    return tengo > 0 ? { marca: 'numero', n: tengo } : { marca: 'mas', n: 0 };
  },
  // { gratis, tengo } → 'usar' | 'comprar' — qué hace al tocarlo
  alPulsar({ gratis = false, tengo = 0 } = {}) {
    return gratis || tengo > 0 ? 'usar' : 'comprar';
  },
};

;
// Fans of Pop · AYUDAS DEL DÍA SIN PERLAS (dominio puro; tarea 648, Pepins 06-12-2026): en la ventanita de comprar una ayuda
// (js/comun/tienda/ayuda-compra.js), además de las perlas, VER ANUNCIO: +1 (PP_CFG.ayudasDia.anuncios al día entre todas las ayudas) y
// 1 con monedas (PP_CFG.ayudasDia.monedas al día por ayuda, a perlas × monedasPorPerla). Solo las ayudas de siempre: ni las de la raid
// (superbomba) ni las de una ventana concreta (la red). Sin DOM, SAVE ni reloj: el día llega como texto (AAAA-MM-DD) y el estado se devuelve nuevo.
'use strict';
const PP_AYUDAS_DIA = Object.freeze((() => {
  const vacio = hoy => ({ dia: hoy, anuncios: 0, monedas: {} });
  // lo guardado, si es de hoy; si es de otro día (o no hay nada), el día empieza de cero
  const de = (guardado, hoy) => (guardado && guardado.dia === hoy
    ? { dia: hoy, anuncios: Math.max(0, guardado.anuncios | 0), monedas: { ...(guardado.monedas || {}) } }
    : vacio(hoy));
  // precio en monedas de la ayuda `A`, o null si no se vende con monedas
  const precio = (A, cfg) => (A && A.perlas > 0 && !A.raid && !A.esc ? A.perlas * cfg.monedasPorPerla : null);
  const quedanAnuncios = (e, cfg) => Math.max(0, cfg.anuncios - e.anuncios);
  const quedanMonedas = (e, k, cfg) => Math.max(0, cfg.monedas - (e.monedas[k] || 0));
  const conAnuncio = e => ({ dia: e.dia, anuncios: e.anuncios + 1, monedas: { ...e.monedas } });
  const conMonedas = (e, k) => ({ dia: e.dia, anuncios: e.anuncios, monedas: { ...e.monedas, [k]: (e.monedas[k] || 0) + 1 } });
  return { de, precio, quedanAnuncios, quedanMonedas, conAnuncio, conMonedas };
})());

;
// Fans of Pop · LA FICHA DE UNA AYUDA (tarea 1005): una animación corta en bucle de lo que hace cada ayuda (martillo, bomba, +3 toques, deshacer, pista,
// superbomba y red), para repasarla cuando quieras. Sale en la ventanita de comprar (js/comun/tienda/ayuda-compra.js) y, en la tienda, al tocar el «?» de su tarjeta
// (js/comun/tienda/tienda-venta.js). PP_AYUDA_FICHA son las escenas (dominio puro); el dibujo es HTML y css/ayuda-ficha.css.
'use strict';
const PP_AYUDA_FICHA = (() => {
  const f = Object.freeze, todas = n => Array.from({ length: n }, (_, i) => i);
  // el círculo de la superbomba: las casillas a menos de `r` del centro
  const disco = (lado, r) => todas(lado * lado).filter(i => Math.hypot(i % lado - (lado - 1) / 2, Math.floor(i / lado) - (lado - 1) / 2) <= r);
  const escena = (lado, cambia, hace, golpe, op = {}) => f({ lado, cambia: f(cambia), hace, golpe, hay: f(op.hay || todas(lado * lado)), mas: op.mas || '' });
  // hace: lo que les pasa a las casillas de `cambia` cuando cae el dibujo de la ayuda en `golpe`: 'cae' (hacen pop), 'sube' (vuelven a subir) 'marca' (Lola las señala) o 'captura' (la burbuja arcoíris, con su aro)
  const ESCENAS = f({
    martillo: escena(3, [4], 'cae', 4),
    bomba: escena(5, [6, 7, 8, 11, 12, 13, 16, 17, 18], 'cae', 12),
    toques3: escena(3, [], 'cae', 4, { mas: '+3' }),
    deshacer: escena(3, [3, 4], 'sube', 4),
    pista: escena(3, [0, 1], 'marca', 4, { hay: [0, 1, 3, 4, 5, 7] }),
    superbomba: escena(7, disco(7, 3.2), 'cae', 24),
    red: escena(1, [0], 'captura', 0),
  });
  // cómo se usa, en una frase muy corta
  const USOS = f({ martillo: 'Púlsalo y toca la burbuja.', bomba: 'Púlsala y toca el centro.', toques3: 'Púlsalo antes de quedarte sin toques.', deshacer: 'Púlsalo en tu turno.',
    pista: 'Púlsala en tu turno.', superbomba: 'Púlsala y toca el centro.', red: 'Púlsala cuando te salga uno repetido.' });
  const uso = k => USOS[k] || '';
  const de = k => ESCENAS[k] || null;
  // las casillas de la escena, en orden: { hay, hace } (hace: null si no le pasa nada)
  const casillas = e => todas(e.lado * e.lado).map(i => f({ hay: e.hay.includes(i), hace: e.cambia.includes(i) ? e.hace : null }));
  return f({ de, casillas, uso });
})();
// el dibujo de la ficha de `k` (cadena vacía si no tiene escena)
function ppAyudaFichaHtml(k) {
  const e = PP_AYUDA_FICHA.de(k); if (!e) return '';
  const pop = PP_AYUDA_FICHA.casillas(e).map(c => `<i class="${c.hay ? 'pp-f-hay' : ''}${c.hace ? ' pp-f-' + c.hace : ''}"></i>`).join('');
  const x = ((e.golpe % e.lado) + 0.5) / e.lado * 100, y = (Math.floor(e.golpe / e.lado) + 0.5) / e.lado * 100;
  return `<div class="pp-ficha-ayuda" aria-hidden="true" style="--lado:${e.lado}">${pop}<span class="pp-f-ico" style="left:${x}%;top:${y}%">${ppIconoAyuda(k, 56)}</span>${e.mas ? `<b class="pp-f-mas">${e.mas}</b>` : ''}</div>`;
}
// lo que hace `k` y cómo se usa, muy corto: la animación, su frase y la de uso. Sale en la ficha y en las dos ventanas de comprar
// `op`: { yaSeUsa: true } al pagar se usa en el momento (sin la frase de uso); { texto } otra frase de lo que hace ahí
function ppAyudaExplicaHtml(k, op = {}) {
  return `${ppAyudaFichaHtml(k)}<p class="pp-sub">${tr(op.texto || PP_CFG.ayudas[k].texto)}</p>${!op.yaSeUsa ? `<p class="pp-sub pp-ayuda-uso">${tr(PP_AYUDA_FICHA.uso(k))}</p>` : ''}`;
}
// lo que hace cada ayuda de un pack con euros (`ayudas`: { clave: cuántas }), una fila por ayuda
const ppPackExplicaHtml = ayudas => `<div class="pp-pack-explica">${Object.keys(ayudas || {}).map(k => `<p>${ppIconoAyuda(k, 38)}<span><b>${tr(PP_CFG.ayudas[k].nombre)}</b> ${tr(PP_CFG.ayudas[k].texto)}</span></p>`).join('')}</div>`;
// la ventana de la ficha, desde la tienda; al cerrarla, `vuelta`
function ppVentanaFichaAyuda(k, vuelta) {
  const t = ppAbre(`<h2>${tr(PP_CFG.ayudas[k].nombre)}</h2>${ppAyudaExplicaHtml(k)}`);
  t.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn', vuelta));
}

;
// Fans of Pop · la ventanita de comprar una ayuda en plena partida (tarea 437, boceto de Pepins): se abre al tocar una ayuda a 0
// (PP_AYUDA_BOTON, js/comun/tienda/ayuda-boton.js) y para la partida. Trae la ayuda, para qué sirve, tus perlas y un botón por cantidad (1, x3 y x10, tarea 461), con su
// precio en perlas y euros (ppPerlasPrecioHtml: un menor ve solo perlas, tarea 254). Si faltan perlas, «Te faltan N perlas» de
// siempre (ppFaltanPerlas, js/comun/tienda/tienda-venta.js) y, al comprarlas, se hace la compra. Al comprar o con «Ahora no», vuelta a la partida.
// La RAID la usa también al quedarte sin un objeto (tarea 532, Pepins 03-12-2026) con `op`: { titulo (en vez del nombre), arriba (botones que van
// antes de los de comprar: el del anuncio), alComprar(n) (en vez de repintar la barra de ayudas del nivel), pausa: false (la raid no se para) }.
// Sin perlas (tarea 648, ADR 318): VER ANUNCIO: +1 GRATIS (si hay anuncios y la raid no trae ya el suyo en `arriba`) y 1 con monedas, con los
// topes del día de PP_AYUDAS_DIA (js/comun/tienda/ayudas-dia-reglas.js), guardados en SAVE.ayudasDia. Lo de perlas va en tarjetas en fila.
'use strict';
// el montoncito de cada botón (js/comun/dibujo/monton.js): 1 dibujo, 3 juntos en x3 y 5 apilados en x10
const ppMontonAyuda = (k, n) => ppMonton(ppIcono(PP_CFG.ayudas[k].icono || 'i-' + k, 34, '#ffd1ec'), n, 34);
function ppVentanaComprarAyuda(k, op = {}) {
  const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
  const alComprar = op.alComprar || (() => ppBarraAyudas());
  if (op.pausa !== false) PP_PANT.pausa = true;   // la partida espera; ppCierra la suelta
  const da = n => { ppDaAyuda(k, n); play('ppPremio'); ppCierra(); alComprar(n); };
  const sin = ppAyudaSinPerlas(k, !(op.arriba || []).length, da);
  const t = ppAbre(`<h2>${op.titulo || tr(A.nombre)}</h2>${ppAyudaExplicaHtml(k)}`
    + `<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 24)}${sin.monedas ? ' ' + ppMonedasHtml(SAVE.monedas || 0, 24) : ''}</p>`);
  t.classList.add('pp-compra-ayuda');
  const compraYa = (n, precio) => {
    if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compraYa(n, precio), () => ppVentanaComprarAyuda(k, op)); return; }
    da(n);
  };
  const compra = (n, precio) => ppConfirmaPerlas(precio, ppMontonAyuda(k, n), () => compraYa(n, precio), () => ppVentanaComprarAyuda(k, op));   // tarea 438
  const uno = ppBoton('', 'pp-btn2 pp-azul', () => compra(1, A.perlas));
  uno.innerHTML = `${ppMontonAyuda(k, 1)}<span class="pp-compra-n">1</span>${ppPerlasPrecioHtml(A.perlas, 22)}`;   // apilado: cuántas, el precio y sus euros debajo
  const fila = document.createElement('div'); fila.className = 'pp-compra-ayuda-op'; fila.append(uno);
  for (const L of lotes) {
    const b = ppBoton('', 'pp-btn2 pp-pago' + (L === lotes[lotes.length - 1] ? ' pp-compra-gordo' : ''), () => compra(L.n, L.precio));   // el lote más grande destaca (tarea 648)
    b.innerHTML = `${ppMontonAyuda(k, L.n)}<span class="pp-compra-n">x${L.n}</span>${ppPerlasPrecioHtml(L.precio, 22)}<small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>`;
    fila.append(b);
  }
  t.append(...(op.arriba || []), ...sin.botones, fila, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
}
// los botones sin perlas de la ayuda `k` que quedan hoy: { botones, monedas (si va el de monedas) }. El anuncio, solo si `conAnuncio`. `da(n)` entrega y cierra.
function ppAyudaSinPerlas(k, conAnuncio, da) {
  const cfg = PP_CFG.ayudasDia, R = PP_AYUDAS_DIA, hoy = () => R.de(SAVE.ayudasDia, ppHoy());
  const apunta = e => { SAVE.ayudasDia = e; ppGuarda(); };
  const dos = (arriba, abajo) => `<span class="pp-compra-dos"><span>${arriba}</span><small>${abajo}</small></span>`;
  const quedan = n => (n === 1 ? tr('Te queda 1 hoy') : tr('Te quedan {n} hoy', { n }));
  const out = [], e = hoy();
  let monedas = false;
  if (conAnuncio && ppHayAnuncios() && R.quedanAnuncios(e, cfg) > 0) {
    const b = ppBoton('', 'pp-btn2 pp-verde pp-compra-anuncio', () => {
      if (b.disabled) return;
      b.disabled = true;   // un doble toque no abre dos anuncios
      ppVerAnuncio('pop-ayuda', () => { apunta(R.conAnuncio(hoy())); da(1); }, () => { b.disabled = false; });
    });
    b.innerHTML = dos(ppTextoAnuncio('VER ANUNCIO: +1 GRATIS', 'GRATIS: +1'), quedan(R.quedanAnuncios(e, cfg)));
    out.push(b);
  }
  const precio = R.precio(PP_CFG.ayudas[k], cfg);
  if (precio && R.quedanMonedas(e, k, cfg) > 0) {
    const falta = precio - (SAVE.monedas || 0);
    const b = ppBoton('', 'pp-btn2 pp-pago pp-compra-monedas', () => {
      if (R.quedanMonedas(hoy(), k, cfg) <= 0 || !ppCobra(precio)) return;
      apunta(R.conMonedas(hoy(), k)); da(1);
    });
    b.innerHTML = dos(`${tr('1 con monedas:')} ${ppMonedasHtml(precio, 24)}`, falta > 0 ? tr('Te faltan {n} monedas', { n: falta }) : quedan(R.quedanMonedas(e, k, cfg)));
    if (falta > 0) b.disabled = true;
    out.push(b); monedas = true;
  }
  return { botones: out, monedas };
}

;
// Fans of Pop · REGLAS DE LAS OFERTAS CON RELOJ (dominio puro; tarea #187). Sin SAVE, reloj, azar, DOM ni textos: entran la oferta
// de PP_CFG.ofertas (js/comun/partida/ajustes.js), la marca guardada de su primera aparición (`marca`, en ms), si ya se compró y la hora (`ahora`,
// en ms), y salen cifras y sí o no. Reglas:
// · Una oferta con `horas` dura eso desde la primera vez que sale y después ya no se ve nunca más. Sin `horas` no caduca.
// · Lo que ya se compró no se ve.
// · El segundo pack (con `mundo`, índice desde 0) sale cuando el camino llega a ese mundo.
// · El lote de hoy (tarea #266) va por turnos, uno cada día.
// Lo que guarda y pinta está en js/comun/tienda/ofertas.js.
'use strict';
const PP_OFERTAS_R = (() => {
  const MS_HORA = 3600000;
  const hayMarca = marca => Number.isFinite(marca);
  // cuándo empieza a contar: la marca guardada o, si aún no ha salido nunca, ahora
  const desde = (marca, ahora) => (hayMarca(marca) ? marca : ahora);
  // lo que dura en ms (Infinity si no caduca)
  const duracion = oferta => (oferta && oferta.horas > 0 ? oferta.horas * MS_HORA : Infinity);
  // los ms que le quedan: Infinity si no caduca, toda su duración si aún no ha salido y nunca más que su duración (reloj atrasado)
  function queda(oferta, marca, ahora) {
    const d = duracion(oferta);
    if (d === Infinity || !hayMarca(marca)) return d;
    return Math.min(d, Math.max(0, marca + d - ahora));
  }
  // si se ve: sin comprar y con tiempo (una que aún no ha salido se ve, y al salir empieza a contar)
  const visible = ({ oferta, marca, comprada, ahora }) => !comprada && queda(oferta, marca, ahora) > 0;
  // si el camino (índice del mundo en que está, desde 0) ya ha llegado al mundo de la oferta
  const llegaMundo = (oferta, mundo) => Boolean(oferta) && Number.isInteger(oferta.mundo) && mundo >= oferta.mundo;
  // la oferta de un mundo: se ve si el camino ya llegó a él y además se ve por lo demás
  const visibleMundo = e => llegaMundo(e.oferta, e.mundo) && visible(e);
  // tarea #266 · el LOTE DE HOY: cada día (`dia`, número de días desde 1970) toca el siguiente de la lista, el mismo para todos ese
  // día y sin azar; null sin lotes. No es más barato: solo se enseña primero
  function loteDeHoy(lotes, dia) {
    const n = (lotes || []).length;
    if (!n || !Number.isInteger(dia)) return null;
    return lotes[((dia % n) + n) % n];
  }
  return Object.freeze({ desde, duracion, queda, visible, llegaMundo, visibleMundo, loteDeHoy });
})();

;
// Fans of Pop · OFERTAS («copiarnos de Candy Crush», Daniel, 30-10-2026). Todo a precio fijo, nada de azar (ADR 004):
// · PACK DE BIENVENIDA: una sola vez (perlas, ayudas y una hora de corazones infinitos). Sale solo una vez al llegar al nivel
//   PP_CFG.ofertas.bienvenida.desdeNivel y dura sus `horas` desde que sale (con reloj); luego desaparece (tarea #187).
// · PACK DEL MUNDO 2: igual, al llegar el camino al mundo 2 (PP_CFG.ofertas.mundo2). Las reglas, en js/comun/tienda/ofertas-reglas.js.
// · OFERTA DE ATASCO: al fallar el mismo nivel varias veces se abre durante media hora un pack de ayudas rebajado (con reloj).
// · CORAZONES INFINITOS por tiempo, con perlas (PP_CFG.infinitas).
// · HUCHA: cada nivel nuevo mete perlas; desde un mínimo se rompe pagando y te las quedas todas.
// Lo que se paga con euros pasa por MONEDAS.compraReal de core (Play en la app; en desarrollo, compra de prueba; en la web aún no).
// Aquí también el reparto de premios común (ppDaPremio) que usan el regalo diario y el pase.
'use strict';
/* ---------- premios ---------- */
// un premio es { monedas, perlas, ayudas: { martillo: 2 }, infinitas: minutos, bandeja: id }. `origen` = { motivo, clave } dice al servidor de dónde
// salen sus perlas (el regalo diario y el pase; js/comun/tienda/perlas-libro.js); sin él son de una compra de prueba y no van al servidor
function ppDaPremio(p, origen = null) {
  if (p.monedas) SAVE.monedas += p.monedas;
  if (p.perlas) ppPerlas(p.perlas, origen && origen.motivo, origen && origen.clave);
  for (const k in p.ayudas || {}) ppDaAyuda(k, p.ayudas[k]);
  if (p.infinitas) ppDaInfinitas(p.infinitas);
  if (p.bandeja) { SAVE.bandejas = SAVE.bandejas || {}; SAVE.bandejas[p.bandeja] = true; }
  if (p.companero) ppViaGana(p.companero);   // llega con el pase y la Feria (js/comun/coleccion/companeros-vias.js)
  ppGuarda();
}
// el icono de una ayuda: el suyo (i-<ayuda>) o, si aún no lo tiene, el que diga PP_CFG.ayudas[k].icono (la superbomba usa el de la bomba)
const ppIconoAyuda = (k, px, col = '#ffd1ec') => ppIcono((PP_CFG.ayudas[k] && PP_CFG.ayudas[k].icono) || 'i-' + k, px, col);
// el premio en HTML (iconos de Yoshi y cantidades)
function ppPremioCandyHtml(p, px = 30) {
  const h = [];
  if (p.perlas) h.push(ppPerlasHtml(p.perlas, px));
  if (p.monedas) h.push(ppMonedasHtml(p.monedas, px));
  for (const k in p.ayudas || {}) h.push(`<span class="pp-precio">${ppIconoAyuda(k, px)}x${p.ayudas[k]}</span>`);
  if (p.infinitas) h.push(`<span class="pp-precio">${ppIcono('i-infinito', px, '#ff4a6a')}${p.infinitas >= 60 ? tr('{n} h', { n: p.infinitas / 60 }) : tr('{n} min', { n: p.infinitas })}</span>`);
  if (p.bandeja) h.push(`<span class="pp-precio">${ppBandejaMuestra(p.bandeja, px)}${tr(ppBandejaDe(p.bandeja).nombre)}</span>`);
  if (p.companero) h.push(ppViaPremioHtml(p.companero, px));
  return `<span class="pp-premios">${h.join(' ')}</span>`;
}
/* ---------- compras con euros ---------- */
// `alVolver` (opcional): lo que se abre cuando acaba la compra de verdad, que entrega el servidor (p. ej. la ventana de perder)
function ppCompraEuros(titulo, html, producto, alComprar, alVolver) {
  if (ppEdadDecide() !== 'vende') { ppAntesDeVender(() => ppCompraEuros(titulo, html, producto, alComprar, alVolver)); return; }   // tarea #254: menores, no
  if (ppCompraDePrueba(producto)) { alComprar(); play('ppPremio'); ppFlota(tr('Compra de prueba'), null, 'bajo', '#4fc964'); return; }   // panel DEV (js/dev/dev.js): sin cobrar
  if (typeof MONEDAS === 'undefined') return;
  MONEDAS.compraReal(titulo, html, r => {
    if (r && r.real) { ppRecogeCompras().then(() => { ppGuarda(); if (alVolver) alVolver(); }); return; }   // la de verdad la entrega el servidor: se recoge (js/comun/tienda/compras-juego.js)
    alComprar(); play('ppPremio');
  }, producto);
}
/* ---------- lo que vale una oferta (tarea #177) ---------- */
// en vez de un precio tachado que nunca se cobró: lo que vale lo que trae (js/comun/tienda/precios.js, siempre a la baja) y su precio
function ppValorHtml(o) {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG);
  return (v === null ? '' : `<p class="pp-sub pp-valor">${tr('Lo que trae vale {e}', { e: PP_PRECIOS.formato(v) })}</p>`) + `<p class="pp-sub"><b class="pp-oferta">${o.precio}</b></p>`;
}
// la etiqueta de la tarjeta de la tienda («Vale 6,50 €»); nada si no se puede calcular
function ppValorEtiqueta(o) {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG);
  return v === null ? '' : `<i>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</i>`;
}
/* ---------- packs con reloj: el de bienvenida y el del mundo 2 (tarea #187, reglas en js/comun/tienda/ofertas-reglas.js) ---------- */
// SAVE.ofertasDesde[k] = la hora (ms) de la primera vez que salió la oferta k; SAVE.compras[k] = ya comprada
const ppOfertaMarca = k => (SAVE.ofertasDesde || {})[k];
const ppOfertaComprada = k => Boolean(SAVE.compras && SAVE.compras[k]);
const ppOfertaQueda = k => PP_OFERTAS_R.queda(PP_CFG.ofertas[k], ppOfertaMarca(k), Date.now());
const ppOfertaEstado = k => ({ oferta: PP_CFG.ofertas[k], marca: ppOfertaMarca(k), comprada: ppOfertaComprada(k), ahora: Date.now() });
// la primera vez que sale se apunta la hora (las partidas viejas que ya la habían visto empiezan a contar ahora)
function ppOfertaArranca(k) {
  SAVE.ofertasDesde = SAVE.ofertasDesde || {};
  if (Number.isFinite(SAVE.ofertasDesde[k])) return;
  SAVE.ofertasDesde[k] = PP_OFERTAS_R.desde(SAVE.ofertasDesde[k], Date.now()); ppGuarda();
}
// el texto del reloj (sin horas no caduca y no lleva reloj)
const ppOfertaReloj = k => { const q = ppOfertaQueda(k); return q === Infinity ? '' : ppReloj(q); };
const ppBienvenidaVisible = () => PP_OFERTAS_R.visible(ppOfertaEstado('bienvenida'));
// el segundo pack: cuando el camino llega al mundo 2 (la tienda pone su tarjeta si esto dice que sí)
const ppPackMundo2Visible = () => Boolean(PP_P) && PP_OFERTAS_R.visibleMundo(Object.assign(ppOfertaEstado('mundo2'), { mundo: ppMundoActual() }));
// «Se acaba en …» en la ventana abierta; al caducar se cierra (y se abre `vuelta`, si la hay) y el botón del lado desaparece
function ppOfertaTic(k, vuelta = null) {
  // atado a SU texto: si la ventana se cierra (ppCierra solo la esconde) o la sustituye otra, el reloj se para y no toca la nueva
  const el = $pp('#pp-reloj-pack'), modal = $pp('#pp-modal');
  const pinta = () => {
    if (!el || !el.isConnected || (modal && modal.hidden)) { clearInterval(tic); return; }
    const q = ppOfertaQueda(k);
    if (q <= 0) { clearInterval(tic); ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); return; }
    el.textContent = q === Infinity ? '' : tr('Se acaba en {t}', { t: ppReloj(q) });
  };
  const tic = setInterval(pinta, 1000); pinta();
  return tic;
}
// la ventana de un pack con reloj: `k` en PP_CFG.ofertas, su título, la frase de debajo y el nombre de la compra. `vuelta`: la ventana
// de la que se viene (la tienda), que se vuelve a abrir al comprar, decir «Ahora no» o caducar; sin ella, solo se cierra
function ppVentanaPackReloj(k, titulo, sub, nombre, vuelta = null) {
  ppOfertaArranca(k);
  const o = PP_CFG.ofertas[k], premio = { perlas: o.perlas, ayudas: o.ayudas, infinitas: o.infinitas };
  const t = ppAbre(`<h2>${titulo}</h2><p class="pp-sub">${sub}</p><p class="pp-sub" id="pp-reloj-pack"></p>${ppPremioCandyHtml(premio, 40)}
    ${ppPackExplicaHtml(o.ayudas)}${ppValorHtml(o)}`, true);
  const tic = ppOfertaTic(k, vuelta);
  const sale = () => { clearInterval(tic); ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };   // también tras una compra de verdad (la entrega el servidor)
  t.appendChild(ppBoton(tr('¡LO QUIERO!'), 'pp-btn', () => ppCompraEuros(nombre, ppPremioCandyHtml(premio, 30), o.id, () => {
    ppDaPremio(premio); SAVE.compras = Object.assign(SAVE.compras || {}, { [k]: true }); ppGuarda(); sale();
  }, sale)));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', sale));
}
/* ---------- pack de bienvenida ---------- */
const ppVentanaBienvenidaPack = (vuelta = null) => ppVentanaPackReloj('bienvenida', tr('¡Pack de bienvenida!'), tr('Solo una vez, para empezar a lo grande:'), tr('Pack de bienvenida'), vuelta);
// sale sola una vez, al volver al camino desde el nivel en que toca
function ppMiraBienvenida() {
  if (!PP_P || !ppBienvenidaVisible() || !ppPrimerosVe('oferta') || SAVE.vistoBienvenida || PP_P.nivel < PP_CFG.ofertas.bienvenida.desdeNivel) return false;
  if (ppVentaCerrada()) return false;
  SAVE.vistoBienvenida = true; ppGuarda(); ppAntesDeVender(ppVentanaBienvenidaPack, ppPintaLateral); return true;
}
/* ---------- segundo pack, al llegar al mundo 2 ---------- */
const ppVentanaPackMundo2 = (vuelta = null) => ppVentanaPackReloj('mundo2', tr('¡Pack del mundo 2!'), tr('Oferta para el nuevo mundo, solo una vez:'), tr('Pack del mundo 2'), vuelta);
// sale sola una vez, al volver al camino cuando ya se ha llegado al mundo 2
function ppMiraPackMundo2() {
  if (!ppPackMundo2Visible() || SAVE.vistoMundo2) return false;
  if (ppVentaCerrada()) return false;
  SAVE.vistoMundo2 = true; ppGuarda(); ppAntesDeVender(ppVentanaPackMundo2, ppPintaLateral); return true;
}
/* ---------- oferta de atasco ---------- */
// tarea #186: la oferta ya no salta sola ni lleva reloj. Tras varios fallos seguidos en un nivel, Lola REGALA una ayuda (una vez al día);
// el pack de euros se queda siempre en Tienda > Ofertas, sin presión.
function ppMiraAtasco(fallos) {
  const o = PP_CFG.ofertas.atasco;
  if (!PP_PRESION.regalaAtasco(fallos, o.fallos, SAVE.atascoDia, ppHoy())) return;
  SAVE.atascoDia = ppHoy();
  ppDaPremio({ ayudas: o.regalo.ayudas });   // se da ya (ppDaPremio guarda), para que no se pierda si cierras el juego
  // Lola dice qué es y para qué sirve; al pulsar ¡VALE!, el «+1» con su dibujo sube en medio de la pantalla (js/comun/pantallas/primeros-pasos-juego.js)
  const dice = ppLolaDice(tr(o.regalo.texto)), ayuda = Object.keys(o.regalo.ayudas)[0];
  ppPrimerosTrasVale(dice, () => { play('ppPremio'); ppPrimerosMasUno(ppPrimerosRect(PP_DISPOSICION.avisos(PP_V).x, PP_V.H / 2, 80), ayuda); });
}
// `vuelta`: la ventana de la que se viene (la tienda). Al comprar o decir «Ahora no» se vuelve a ella. Sin vuelta, se cierra.
function ppVentanaAtasco(vuelta) {
  const sigue = typeof vuelta === 'function' ? vuelta : ppCierra;
  const o = PP_CFG.ofertas.atasco, premio = { perlas: o.perlas, ayudas: o.ayudas };
  const t = ppAbre(`<h2>${tr('Pack para desatascarte')}</h2>${ppPremioCandyHtml(premio, 40)}
    ${ppPackExplicaHtml(o.ayudas)}${ppValorHtml(o)}`, true);
  t.appendChild(ppBoton(tr('¡LO QUIERO!'), 'pp-btn', () => ppCompraEuros(tr('Pack para desatascarte'), ppPremioCandyHtml(premio, 30), o.id, () => {
    ppDaPremio(premio); ppGuarda(); ppCierra(); ppBarraAyudas(); ppPintaLateral(); sigue();
  }), sigue));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => { ppCierra(); sigue(); }));
}
/* ---------- corazones infinitos ---------- */
function ppBotonInfinitas(t, alComprar) {
  const fila = document.createElement('div'); fila.className = 'pp-fila';
  for (const o of PP_CFG.infinitas) {
    const compraYa = () => { if (!ppPerlas(-o.perlas, 'infinitas')) { ppFaltanPerlas(o.perlas, compraYa, () => ppVentanaSinCorazones()); return; } ppDaInfinitas(o.min); play('ppPremio'); alComprar(); };   // sin perlas: el pack que llega (tarea #185)
    const compra = () => ppConfirmaPerlas(o.perlas, ppIcono('i-infinito', 70, '#ff4a6a'), compraYa, () => ppVentanaSinCorazones());   // tarea 438
    const b = ppBoton('', 'pp-btn2 pp-pago', compra);   // dorado: se paga con perlas (tarea #246)
    b.innerHTML = `${ppIcono('i-infinito', 26, '#ff4a6a')}${o.min >= 60 ? tr('{n} h', { n: o.min / 60 }) : tr('{n} min', { n: o.min })} · ${ppPerlasPrecioHtml(o.perlas, 22)}`;
    fila.appendChild(b);
  }
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Corazones infinitos:')}</p>`);
  t.appendChild(fila);
  ppBotonInfinitasAnuncio(t, alComprar);
}
// el anuncio de más (tarea 368, Pepins 12-12-2026): VER 2 ANUNCIOS y 10 minutos de infinitos, 2 veces al día; no sustituye a las perlas
function ppBotonInfinitasAnuncio(t, alComprar) {
  if (!ppHayAnuncios()) return;
  const C = PP_CFG.anuncioExtra.infinitas, dia = ppAnuncioDia('infinitas');
  if (dia.quedan() <= 0) return;
  const premio = () => { dia.apunta(); ppDaInfinitas(C.min); play('ppPremio'); alComprar(); };
  t.appendChild(ppBotonAnuncio(ppTextoAnuncio('VER {a} ANUNCIOS: {m} MIN', 'GRATIS: {m} MIN', { a: C.anuncios, m: C.min }), 'pop-infinitas', premio,
    { n: C.anuncios, sub: dia.texto() }));
}
/* ---------- la hucha ---------- */
function ppMeteHucha(jefe) { const H = PP_CFG.hucha; SAVE.hucha = Math.min(H.max, (SAVE.hucha || 0) + (jefe ? H.porJefe : H.porNivel)); ppGuarda(); }
// «las perlas que hay dentro valen X €» (a la baja, js/comun/tienda/precios.js); nada si no se puede calcular
function ppHuchaValor(n) {
  const v = PP_PRECIOS.valorPerlas(n, PP_CFG.packs);
  return v === null || v <= 0 ? '' : ` ${tr('Las {n} perlas de dentro valen {e} en la tienda.', { n, e: PP_PRECIOS.formato(v) })}`;
}
// `vuelta`: la ventana de la que se viene (la tienda), que se vuelve a abrir al cerrar o al romperla; sin ella, solo se cierra
function ppVentanaHucha(vuelta = null) {
  ppTutorial('hucha');
  const H = PP_CFG.hucha, n = SAVE.hucha || 0, puede = n >= H.minimo;
  const t = ppAbre(`<h2>${tr('Hucha de perlas')}</h2><p class="pp-sub">${tr('Tienes:')} ${ppTienesHtml('perlas', 'i-perla', '#ffd1ec', SAVE.perlas || 0)}</p>
    <div class="pp-cofre">${ppIcono('i-hucha', 110, '#ffd1ec')}</div>
    <p class="pp-premio"><span class="pp-precio">${ppIcono('i-perla', 36, '#ffd1ec')}<span class="pp-hucha-dentro">${n}</span></span> <small>/ ${H.max}</small></p>
    <p class="pp-sub">${tr('Cada nivel nuevo que pasas mete perlas en la hucha. Rómpela y quédatelas todas.')}</p>
    <p class="pp-sub"><b>${tr('Se abre pagando {p}.', { p: H.precio })}</b>${ppHuchaValor(n)}</p>
    ${puede ? '' : `<p class="pp-sub">${tr('Se puede romper desde {n} perlas.', { n: H.minimo })}</p>`}`);
  const sale = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };   // también tras una compra de verdad (la entrega el servidor)
  if (puede) t.appendChild(ppBoton(tr('ROMPER LA HUCHA · {p}', { p: H.precio }), 'pp-btn', () => ppCompraEuros(tr('Hucha de perlas'), `<p>${tr('{n} perlas por {p}.', { n, p: H.precio })}</p>`, H.id, () => {
    const dentro = SAVE.hucha || 0, antes = SAVE.perlas || 0;
    ppPerlas(dentro); SAVE.hucha = 0; ppGuarda();
    ppHuchaRompe(t, dentro, antes, () => { ppTiendaOlvida(); sale(); });   // el martillazo y las perlas volando (js/comun/tienda/tienda-vuelo.js, tarea #270); ya han volado: la tienda no las repite
  }, sale)));
  ppBotonVolver(t, sale, { tema: 'ofertas' });
}
/* ---------- los botones del lado del camino ---------- */
// el botón de un pack con reloj: salir en el lado ya es salir, así que aquí empieza a contar
function ppBotonPackReloj(boton, k, ico, abre) {
  const b = boton(ico, '#ffd1ec', ppOfertaReloj(k) || tr('Oferta'), () => ppAntesDeVender(abre, ppPintaLateral), true);   // sin saber la edad, primero se pregunta (tarea #254)
  b.ppAlVerse = () => ppOfertaArranca(k);   // lo llama PP_LATERAL.pliega: metido en «Más» sin abrir, aún no cuenta (tarea 1085)
}
// HTML (#pp-lateral), a la derecha del camino: la raid arriba del todo (tarea 739), regalo diario, pase, feria, carrera, hucha y las ofertas
// que estén abiertas. Lo menos usado y lo que no cabe va a «Más» y su globo (js/comun/tienda/lateral-globo.js)
function ppPintaLateral() {
  const L = $pp('#pp-lateral'); if (!L) return;
  L.hidden = PP_PANT.actual !== 'mapa';
  if (!L.hidden) ppPintaLateralBotones(L);
  L.querySelectorAll(':scope > [hidden]').forEach(b => b.remove());   // lo cerrado que aún no toca enseñar (tarea 686, ppPrimerosLado)
  PP_LATERAL.pliega(L);
}
function ppPintaLateralBotones(L) {
  L.innerHTML = '';
  const boton = (ico, col, texto, f, aviso) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-lado' + (aviso ? ' pp-aviso' : '');
    b.innerHTML = `${ppIcono(ico, 58, col)}<b>${texto}</b>`; b.onclick = () => { play('select'); f(); }; L.appendChild(b);
    return b;
  };
  PP_MODOS.pide('raid', 'botonLateral', L);   // la raid entre todos, la primera (js/modos/raid/adaptadores/camino.js, tarea 448; arriba del todo, tarea 739)
  // partida nueva (tarea #140): lo que aún no toca sale apagado, con candado y su nivel (js/comun/pantallas/primeros-pasos-juego.js)
  const regalo = boton('i-regalo', '#9cf0a0', tr('Regalo'), ppVentanaRegalo, !ppRegaloCogido() && ppPrimerosVe('regalo'));
  regalo.classList.add('pp-lado-regalo'); ppPrimerosLado(regalo, 'regalo');
  ppPrimerosLado(ppPaseLado(boton('i-pase', '#ffd64a', tr('Pase'), ppVentanaPase, ppPaseHayPremio() && ppPrimerosVe('pase'))), 'pase');   // anillo y escalón (js/comun/pase/pase-pantalla.js)
  ppFeriaBotonLateral(L);   // la Feria del finde, con su reloj (js/comun/feria/feria-pantalla.js)
  ppPrimerosLado(L.lastChild, 'feria');
  ppEventoBotonLateral(L);   // el Mundo de Nieve (evento de Navidad, solo en la alfa), debajo de la Feria (js/comun/evento/evento-pantalla.js, tarea 857)
  PP_CARRERA_VISTA.botonLateral(L);   // la carrera de globos, en desarrollo (js/comun/carrera/carrera-vista.js, tarea 125)
  if (ppVentaCerrada()) { if (ppInfinitas()) boton('i-infinito', '#ff4a6a', ppInfinitasReloj(), PP_INFINITAS.ventana, false); return; }   // menor: ni hucha ni ofertas con euros (tarea #254)
  ppPrimerosLado(boton('i-hucha', '#ffd1ec', String(SAVE.hucha || 0), ppVentanaHucha, (SAVE.hucha || 0) >= PP_CFG.hucha.minimo && ppPrimerosVe('hucha')), 'hucha');
  if (ppBienvenidaVisible() && ppPrimerosVe('oferta')) ppBotonPackReloj(boton, 'bienvenida', 'i-perlas', ppVentanaBienvenidaPack);
  if (ppPackMundo2Visible()) ppBotonPackReloj(boton, 'mundo2', 'i-regalo', ppVentanaPackMundo2);
  if (ppInfinitas()) boton('i-infinito', '#ff4a6a', ppInfinitasReloj(), PP_INFINITAS.ventana, false);
}

;
// Fans of Pop · LAS OFERTAS DE APOYO EN LA TIENDA (aplicación; tarea 415, ADR 401): lee la partida y dice cuándo sale cada una (las reglas, en
// js/comun/tienda/apoyo-reglas.js) y pone sus tarjetas arriba de la pestaña Ofertas (js/comun/tienda/tienda-venta.js): el Pack Fundador, ancho y dorado;
// debajo, en fila, «Sin anuncios» (azul cielo) e «Invita a un café» (rosa). Sus ventanas y la compra, en js/comun/tienda/apoyo-ventanas.js.
// · ppOfertasApoyo (js/comun/partida/entorno.js): el flag `pop-ofertas-apoyo`. Un menor (ppVentaCerrada) no ve ninguna.
// · ppTieneSinAnuncios(): el derecho 'sin-anuncios' de la cuenta (reclamos de 'pop', js/comun/tienda/perlas-servidor.js); lo lee ppVerAnuncio (js/comun/tienda/tienda.js).
// Los datos están en PP_CFG.apoyo (js/comun/partida/ajustes-apoyo.js).
'use strict';
const ppTieneSinAnuncios = () => PP_SRV.comprados().includes(PP_CFG.apoyo.sinAnuncios.derecho);
// el Pack Fundador ya es tuyo: tienes su bandeja o la compra recogida lo dice (SAVE.compras.fundador)
const ppFundadorComprado = () => ppTieneBandeja(PP_CFG.apoyo.fundador.bandeja) || ppOfertaComprada(PP_CFG.apoyo.fundador.oferta);
const ppApoyoBase = () => ({ abierto: ppOfertasApoyo(), menor: ppVentaCerrada() });
const ppFundadorVisible = () => PP_APOYO_R.fundadorVisible({ ...ppApoyoBase(), tiene: ppFundadorComprado(), hasta: PP_CFG.apoyo.fundadorHasta, hoy: ppHoy() });
const ppSinAnunciosVisible = () => PP_APOYO_R.sinAnunciosVisible({ ...ppApoyoBase(), tiene: ppTieneSinAnuncios(), hayAnuncios: ppAnunciosAbiertos() });
const ppCafeVisible = () => PP_APOYO_R.cafeVisible(ppApoyoBase());
// la fila de lo que trae el Pack Fundador en su tarjeta: icono pequeño y una palabra debajo
function ppFundadorTrae() {
  const F = PP_CFG.apoyo.fundador, c = (ico, txt) => `<span class="pp-apoyo-trae-c">${ico}<small>${txt}</small></span>`;
  return `<span class="pp-apoyo-trae">${c(ppIcono('i-perla', 34, '#ffd1ec'), F.perlas)}${c(ppBandejaMuestra(F.bandeja, 30), tr('única'))}`
    + `${c(ppApoyoIcono('of-fundador', 34), tr('insignia'))}${c(ppIcono('i-infinito', 34, '#ff4a6a'), tr('{n} h', { n: F.infinitas / 60 }))}</span>`;
}
// las tarjetas de arriba de Ofertas; `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaApoyo(tarjeta) {
  const A = PP_CFG.apoyo, vuelta = ppTiendaDeNuevo;
  if (ppFundadorVisible()) {
    tarjeta(`<em class="pp-cinta pp-cinta-oro">${tr('SOLO EN EL LANZAMIENTO')}</em>${ppApoyoIcono('of-fundador', 60)}<span>${tr('Pack Fundador')}</span>${ppFundadorTrae()}<b>${A.fundador.precio}</b>`,
      () => ppVentanaFundador(vuelta), 'pp-ancho pp-apoyo-fundador');
  }
  const sin = ppSinAnunciosVisible(), cafe = ppCafeVisible();
  if (sin) {
    tarjeta(`<em class="pp-cinta">${tr('PARA SIEMPRE')}</em>${ppApoyoIcono('of-sin-anuncios', 56)}<span>${tr('Sin anuncios')}</span><small>${tr('Premios al momento')}</small><b>${A.sinAnuncios.precio}</b>`,
      () => ppVentanaSinAnuncios(vuelta), 'pp-apoyo-sin' + (cafe ? '' : ' pp-apoyo-solo'));
  }
  if (cafe) {
    tarjeta(`${ppApoyoIcono('of-cafe', 56)}<span>${tr('Invita a un café')}</span><small>${tr('al equipo de Pop')}</small><b>${A.cafe.precio}</b>`,
      () => ppVentanaCafe(vuelta), 'pp-apoyo-cafe' + (sin ? '' : ' pp-apoyo-solo'));
  }
}

;
// Fans of Pop · LAS VENTANAS DE LAS OFERTAS DE APOYO (aplicación; tarea 415, ADR 401): el Pack Fundador, «Sin anuncios» e «Invita a un café», y su compra.
// Toda compra va por el camino de siempre: ppCompraEuros (js/comun/tienda/ofertas.js) → MONEDAS.compraReal, y lo que no son perlas lo recoge ppRecogeCompras
// (js/comun/tienda/compras-juego.js) con lo que dice el servidor (servidor/305). Con la compra de prueba del panel DEV se da aquí mismo.
// `vuelta` es la ventana de la que se viene (la tienda): se abre al comprar o al decir «Ahora no»; sin ella solo se cierra.
// Los textos del café y la fecha del Fundador salen de PP_CFG.apoyo y de PP_APOYO_R (js/comun/tienda/apoyo-reglas.js).
'use strict';
const PP_APOYO_MESES = Object.freeze(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']);
// al acabar: cierra, repinta el lateral y abre la vuelta; si hay `gracias`, Lola las da. `espera`: antes se pide el estado a la cuenta (el derecho o la pegatina recién comprados)
function ppApoyoVuelve(vuelta, gracias = null, espera = false) {
  const f = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); if (gracias) ppLolaDice(gracias); };
  if (espera) PP_SRV.arranca().then(f); else f();
}
// «Solo mientras dure el lanzamiento» o «Hasta el D de MES»
function ppFundadorAviso() {
  const a = PP_APOYO_R.aviso(PP_CFG.apoyo.fundadorHasta);
  return a.tipo === 'hasta' ? tr('Hasta el {d} de {m}', { d: a.dia, m: tr(PP_APOYO_MESES[a.mes]) }) : tr('Solo mientras dure el lanzamiento');
}
const ppCasilla = (ico, txt, pie = '') => `<span class="pp-apoyo-casilla">${ico}<b>${txt}</b>${pie ? `<small>${pie}</small>` : ''}</span>`;
// lo que se da con una compra de prueba (la de verdad la suma el servidor y la recoge ppRecogeCompras)
function ppFundadorDa() {
  const F = PP_CFG.apoyo.fundador;
  ppDaPremio({ perlas: F.perlas, infinitas: F.infinitas, bandeja: F.bandeja });
  SAVE.compras = Object.assign(SAVE.compras || {}, { [F.oferta]: true }); SAVE.bandeja = F.bandeja; ppGuarda();
}
function ppVentanaFundador(vuelta = null) {
  const F = PP_CFG.apoyo.fundador, sale = () => ppApoyoVuelve(vuelta);
  const t = ppAbre(`<h2>${tr('Pack Fundador')}</h2><div class="pp-cofre">${ppApoyoIcono('of-fundador', 110)}</div>
    <div class="pp-apoyo-casillas">${ppCasilla(ppIcono('i-perla', 40, '#ffd1ec'), tr('{n} perlas', { n: F.perlas }))}
    ${ppCasilla(ppIcono('i-infinito', 40, '#ff4a6a'), tr('{n} h infinitos', { n: F.infinitas / 60 }))}
    ${ppCasilla(ppBandejaMuestra(F.bandeja, 38), tr('Bandeja Fundador'), tr('solo fundadores'))}
    ${ppCasilla(ppApoyoIcono('of-fundador', 40), tr('Insignia «Fundador»'), tr('junto a tu nombre'))}</div>
    <p class="pp-sub">${ppFundadorAviso()}</p>`, true);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraEuros(tr('Pack Fundador'), `<p>${tr('{n} perlas', { n: F.perlas })} · ${tr('{n} h infinitos', { n: F.infinitas / 60 })} · ${tr('Bandeja Fundador')}</p>`, F.id, () => { ppFundadorDa(); sale(); }, sale));
  b.textContent = F.precio;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', sale));
}
function ppVentanaSinAnuncios(vuelta = null) {
  const S = PP_CFG.apoyo.sinAnuncios, sale = () => ppApoyoVuelve(vuelta, null, true);
  const t = ppAbre(`<h2>${tr('Sin anuncios')}</h2><div class="pp-cofre">${ppApoyoIcono('of-sin-anuncios', 110)}</div>
    <p class="pp-sub">${tr('Para siempre: los botones de anuncio te dan el premio al momento, con los mismos límites del día.')}</p>`);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraEuros(tr('Sin anuncios'), `<p>${tr('Para siempre')}</p>`, S.id, () => { PP_SRV.apuntaPrueba(S.derecho); sale(); }, sale));
  b.textContent = S.precio;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => ppApoyoVuelve(vuelta)));
}
// los dos cafés: cada uno con su pegatina del perfil, su precio y el texto con que se dan las gracias (PP_CFG.apoyo.gracias)
const ppCafes = () => [
  { k: 'cafe', nombre: 'Café', ico: 'of-cafe', P: PP_CFG.apoyo.cafe },
  { k: 'churros', nombre: 'Café y churros', ico: 'of-churros', P: PP_CFG.apoyo.cafeChurros },
];
function ppVentanaCafe(vuelta = null) {
  const cafes = ppCafes();
  let elegido = cafes[0];
  const t = ppAbre(`<h2>${tr('Invita a un café')}</h2><div class="pp-cofre">${ppApoyoIcono('of-cafe', 96)}</div><div class="pp-apoyo-casillas pp-apoyo-cafes"></div>
    <p class="pp-sub pp-apoyo-gracias"></p>`);
  const fila = t.querySelector('.pp-apoyo-cafes'), texto = t.querySelector('.pp-apoyo-gracias');
  const b = ppBoton('', 'pp-btn pp-pago', () => compra());
  const marca = () => { for (const c of fila.children) c.classList.toggle('pp-on', c.dataset.k === elegido.k); texto.textContent = tr(PP_CFG.apoyo.gracias[elegido.k]); b.textContent = elegido.P.precio; };
  for (const c of cafes) {
    const casilla = document.createElement('button'); casilla.type = 'button'; casilla.className = 'pp-apoyo-casilla'; casilla.dataset.k = c.k;
    casilla.innerHTML = `${ppApoyoIcono(c.ico, 44)}<b>${tr(c.nombre)}</b><small>${c.P.precio}</small>`;
    casilla.onclick = () => { play('select'); elegido = c; marca(); };
    fila.appendChild(casilla);
  }
  function compra() {
    const C = elegido, gracias = tr(PP_CFG.apoyo.gracias[C.k]), sale = () => ppApoyoVuelve(vuelta, gracias, true);
    ppCompraEuros(tr(C.nombre), `<p>${tr(C.nombre)} · ${C.P.precio}</p>`, C.P.id, () => { PP_SRV.apuntaPrueba(PP_PERFIL.reclamo('pegatina', C.P.pegatina)); sale(); }, sale);
  }
  marca();
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => ppApoyoVuelve(vuelta)));
}

;
// Fans of Pop · LA TARJETA DE 30 DÍAS (aplicación; tarea 971, ADR 458): pide su estado al servidor, pone su tarjeta arriba de la
// pestaña Ofertas, la compra y la ventana diaria para recoger. Las reglas, en js/comun/tienda/tarjeta-reglas.js; css/tarjeta.css.
// · ppTarjetaMira(): pregunta al servidor (al arrancar y tras cada compra). Sin cuenta, sin red o sin respuesta no enseña nada nuevo.
// · ppTarjetaPonAlDia(alSaber): vuelve a preguntar al abrir la tienda o llegar al camino si es otro día, otra cuenta o falló antes.
// · ppTarjetaRecoge(): cobra lo pendiente.
'use strict';
let ppTarjetaSabe = null;   // { usuario, hoy, tarjeta }: la última respuesta, de esa cuenta y ese día
const ppTarjetaUsuario = () => (typeof CUENTA !== 'undefined' && CUENTA.activa && CUENTA.usuario ? CUENTA.usuario : null);   // CUENTA.usuario ya es el id
const ppTarjetaEstado = () => (ppTarjetaSabe && ppTarjetaSabe.usuario === ppTarjetaUsuario() ? ppTarjetaSabe : null);
function ppTarjetaPide(cobrar) {
  const usuario = ppTarjetaUsuario();
  if (!ppTarjetaAbierta() || !usuario || navigator.onLine === false) return Promise.resolve(null);
  return CUENTA.rpc('pop_tarjeta', { p_cobrar: cobrar })
    .then(r => { ppTarjetaSabe = { usuario, hoy: ppHoy(), tarjeta: PP_TARJETA_R.lee(r && r.tarjeta) }; return r; })
    .catch(e => { console.warn('Pop: no se ha podido mirar la tarjeta de 30 días', e); return null; });
}
const ppTarjetaMira = () => ppTarjetaPide(false);
function ppTarjetaPonAlDia(alSaber) {
  if (!PP_TARJETA_R.vieja(ppTarjetaSabe, ppTarjetaUsuario(), ppHoy())) return;
  ppTarjetaPide(false).then(r => { if (r) alSaber(); });
}
function ppTarjetaRecoge() {
  return ppTarjetaPide(true).then(r => {
    if (!r) { ppFlota(tr('Sin conexión'), null, 'bajo', '#e8432f'); return 0; }
    if (r.cobradas > 0) play('ppPremio');
    return PP_SRV.arranca().then(() => r.cobradas);
  });
}
const ppTarjetaEnTienda = () => {
  const s = ppTarjetaEstado();
  return PP_TARJETA_R.enTienda({ abierta: ppTarjetaAbierta(), menor: ppVentaCerrada(), conCuenta: !!ppTarjetaUsuario(), sabido: !!s, tarjeta: s && s.tarjeta });
};
const PP_TARJETA_CLASE = Object.freeze({ cobrado: 'pp-si', perdido: 'pp-no', '': '' });
function ppTarjetaCalendario(t) {
  return `<span class="pp-tarjeta-dias">${Array.from({ length: PP_CFG.tarjeta.dias }, (_, i) => `<var class="${PP_TARJETA_CLASE[PP_TARJETA_R.casilla(t, i + 1)]}">${i + 1}</var>`).join('')}</span>`;
}
// lo que dice la tienda de la tarjeta que ya tienes; acabada y con perlas por recoger, el día en que se quedó
function ppTarjetaTuya(t) {
  const n = PP_TARJETA_R.quedan(t);
  if (!n) return tr('Día {d} de {n}', { d: t.dia, n: t.dias });
  return n === 1 ? tr('Ya la tienes, te queda 1 día') : tr('Ya la tienes, te quedan {n} días', { n });
}
// la tarjeta de la tienda; `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaTarjeta(tarjeta) {
  ppTarjetaPonAlDia(() => { if ($pp('#pp-tarjeta.pp-tienda') && !$pp('#pp-modal').hidden) ppTienda(); });
  const modo = ppTarjetaEnTienda();
  if (!modo) return;
  const C = PP_CFG.tarjeta, t = modo === 'activa' ? ppTarjetaEstado().tarjeta : null;
  const perla = ppIcono('i-perla', 40, '#ffd1ec');
  const medio = t
    ? `<span class="pp-tarjeta-da">${ppTarjetaTuya(t)}</span>`
    : `<span class="pp-tarjeta-da"><span>${perla}${tr('{n} hoy', { n: C.perlas })}</span><em>+</em><span>${perla}${tr('{n} al día', { n: C.alDia })}</span></span>`;
  const pie = !t ? C.precio : t.pendientes > 0 ? tr('RECOGER {n}', { n: t.pendientes }) : tr('Mañana más');
  tarjeta(`<em class="pp-cinta">${tr('CADA DÍA, PERLAS')}</em><span>${tr('Tarjeta de 30 días')}</span>${medio}${ppTarjetaCalendario(t)}<b>${pie}</b>`,
    () => (t ? ppVentanaTarjeta(ppTiendaDeNuevo) : ppCompraTarjeta(ppTiendaDeNuevo)), 'pp-ancho pp-tarjeta30');
}
function ppCompraTarjeta(vuelta) {
  const C = PP_CFG.tarjeta, sale = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };
  const trasComprar = () => ppTarjetaMira().then(() => { const s = ppTarjetaEstado(); if (s && s.tarjeta && s.tarjeta.pendientes > 0) ppVentanaTarjeta(vuelta); else sale(); });
  ppCompraEuros(tr('Tarjeta de 30 días'), `<p>${tr('{n} perlas al comprar y {d} cada día durante 30 días. En total, {t}. No se renueva sola.', { n: C.perlas, d: C.alDia, t: PP_TARJETA_R.total(C) })}</p>`,
    C.id, () => { ppPerlas(C.perlas); sale(); }, trasComprar);   // el primero: solo la compra de prueba del panel DEV
}
function ppVentanaTarjeta(vuelta = null) {
  const s = ppTarjetaEstado(), t = s && s.tarjeta;
  if (!t) return;
  const sale = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };
  const v = ppAbre(`<h2>${tr('Tu tarjeta de hoy')}</h2><p class="pp-sub">${tr('Día {d} de {n}', { d: t.dia, n: t.dias })}</p>
    <div class="pp-cofre"><img class="pp-tarjeta-arte" src="${ppDibujoRuta('ic-tarjeta')}" alt=""></div><p class="pp-tarjeta-gana">${t.pendientes > 0 ? '+' + t.pendientes : tr('Mañana más')}</p>${ppTarjetaCalendario(t)}`);
  if (t.pendientes > 0) {
    const b = ppBoton(tr('RECOGER'), 'pp-btn pp-pago', () => { b.disabled = true; ppTarjetaRecoge().then(sale); });
    v.appendChild(b);
  } else v.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn2 pp-azul', sale));
}
// al llegar al camino, una vez al día (ppAlLlegarAlCamino, js/comun/pase/pase.js)
function ppTarjetaAlLlegar() {
  ppTarjetaPonAlDia(() => { if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppTarjetaAlLlegar(); });   // si la respuesta llega tarde, sale entonces
  const s = ppTarjetaEstado(), hoy = ppHoy();
  if (!s || !PP_TARJETA_R.avisa(s.tarjeta, SAVE.tarjetaVista, hoy)) return false;
  SAVE.tarjetaVista = hoy; ppGuarda();
  ppVentanaTarjeta();
  return true;
}
if (typeof hook === 'function') hook('compra', () => { ppTarjetaMira(); });

;
// Fans of Pop · CUÁNTOS BOTONES CABEN en el lateral derecho del camino (tarea 739, opción B «globo» que eligió Pepins el 09-12-2026).
// Lo puro: cuáles se quedan siempre y, con dónde acaba cada botón (de arriba abajo) y el sitio que hay hasta la barra de corazones, cuántos se quedan en la columna;
// los demás van al globo que abre la flechita (js/comun/tienda/lateral-globo.js). Sin DOM ni SAVE.
'use strict';
const PP_LATERAL_R = Object.freeze({
  // lo que se queda siempre a la vista: raid, regalo, pase y el evento; lo demás va a «Más» (boceto de Pepins, 31-12-2026, tarea 1085).
  // `clases`: las del botón
  fijo: clases => ['raid', 'regalo', 'pase', 'evento'].some(k => String(clases).split(' ').includes('pp-lado-' + k)),
  // finales: el borde de abajo de cada botón, medido desde arriba de la columna; sitio: hasta dónde se puede bajar;
  // flecha: lo que ocupa la flechita con su hueco. Devuelve cuántos botones se quedan (todos si caben; si no, al menos el primero, la raid).
  // `hayMas`: la flechita sale seguro, porque hay botones que van siempre a «Más»
  caben(finales, sitio, flecha, hayMas = false) {
    const n = finales.length;
    if (!n || !(sitio > 0) || finales[n - 1] + (hayMas ? flecha : 0) <= sitio) return n;
    let ver = 0;
    while (ver < n && finales[ver] + flecha <= sitio) ver++;
    return Math.max(1, Math.min(ver, hayMas ? n : n - 1));
  },
});

;
// Fans of Pop · «MÁS» Y EL GLOBO del lateral derecho del camino (tarea 739, opción B que eligió Pepins el 09-12-2026; tarea 1085, su boceto
// del 31-12-2026): en la columna (#pp-lateral, ppPintaLateral en js/comun/tienda/ofertas.js) se quedan la raid, el regalo, el pase y el
// evento; lo demás, y lo que no quepa sobre la barra de corazones, sale al tocar el botón naranja «Más» en un globito blanco a su izquierda,
// que se cierra tocando fuera o al elegir uno. Qué se queda y cuántos caben lo dice PP_LATERAL_R (lateral-reglas.js); dónde empieza la barra
// lo avisa el camino en cada fotograma (fijaTope, desde ppPintaMapa en js/comun/camino/mapa.js). Estilo: css/lateral.css.
'use strict';
const PP_LATERAL = (() => {
  const FLECHA = 76, MARGEN = 8;   // lo que ocupa la flechita con su hueco, y el aire que queda sobre la barra de corazones
  let abierto = false, tope = NaN;   // tope: dónde empieza la barra de corazones, en las medidas de #pp-ui (las del lienzo)
  const quitaGlobo = () => { const g = $pp('#pp-lateral-globo'); if (g) g.remove(); };
  function cierra() { if (!abierto) return; abierto = false; quitaGlobo(); }
  // tocar fuera del globo y de la flechita lo cierra
  document.addEventListener('pointerdown', e => { if (abierto && !e.target.closest('#pp-lateral-globo, .pp-lado-flecha')) cierra(); }, true);
  // `sobran`: los botones del globo; si alguno avisa o es un estreno, «Más» lleva su punto rojo o su manita
  function flechita(sobran) {
    const b = document.createElement('button'), lleva = c => (sobran.some(x => x.classList.contains(c)) ? ' ' + c : '');
    b.type = 'button'; b.className = 'pp-lado pp-lado-flecha' + (abierto ? ' pp-abierta' : lleva('pp-nuevo')) + lleva('pp-aviso');
    b.innerHTML = `<i><u></u><u></u><u></u><u></u></i><b>${tr('Más')}</b>`;
    b.onclick = () => { play('select'); abierto = !abierto; ppPintaLateral(); };
    return b;
  }
  function globo(L, sobran, fl) {
    const g = document.createElement('div'); g.id = 'pp-lateral-globo';
    sobran.forEach(b => g.appendChild(b));
    g.addEventListener('click', () => setTimeout(cierra, 0));   // elegir uno lo cierra (después de su propio toque)
    L.parentNode.appendChild(g);
    const abajo = L.offsetTop + fl.offsetTop + fl.offsetHeight;
    g.style.top = Math.max(L.offsetTop, abajo - g.offsetHeight) + 'px';
  }
  // un botón que está a la vista: los packs con reloj empiezan a contar entonces (ppBotonPackReloj)
  const seVe = b => { if (b.ppAlVerse) b.ppAlVerse(); };
  // se llama al final de cada repintado del lateral (cada segundo en el camino)
  function pliega(L) {
    quitaGlobo();
    if (L.hidden) { abierto = false; return; }
    const todos = [...L.children], fijos = todos.filter(b => PP_LATERAL_R.fijo(b.className)), mas = todos.filter(b => !fijos.includes(b));
    const pliegan = mas.length > 1 ? mas : [];   // uno solo se queda en la columna: «Más» ocuparía lo mismo
    pliegan.forEach(b => b.remove());
    const hijos = [...L.children], sitio = tope - MARGEN - L.offsetTop;
    const ver = PP_LATERAL_R.caben(hijos.map(h => h.offsetTop + h.offsetHeight), sitio, FLECHA, pliegan.length > 0);
    const sobran = [...hijos.slice(ver), ...pliegan];
    hijos.slice(0, ver).forEach(seVe);
    if (!sobran.length) { abierto = false; return; }
    if (abierto) sobran.forEach(seVe);
    sobran.forEach(b => b.remove());
    const fl = flechita(sobran); L.appendChild(fl);
    if (abierto) globo(L, sobran, fl);
  }
  const fijaTope = y => { tope = y; };
  return Object.freeze({ pliega, cierra, fijaTope });
})();

;
// Fans of Pop · REGLAS DEL PASE (dominio puro; tareas #166 y #165, ADR 165). Sin SAVE, reloj, azar ni DOM: el pase, los puntos y el
// tema entran como datos y sale el resultado. El pase es { premium, gratis: { k: true }, prem: { k: true } } (js/comun/pase/pase.js, ppPaseAlDia).
'use strict';
const PP_PASE_R = (() => {
  const f = Object.freeze;
  // Pepins, 19-11-2026 (tarjetas sobre el boceto): puntos por todo el juego, Dorado+ salta 10 escalones y, tras el último, escalones extra
  // fijos (sin azar, ADR 004). Al verlo en el navegador («se puede cumplir en 2 días si juegas mucho») eligió las tres cosas juntas:
  // pase más largo (60 escalones), un escalón cada 25 puntos y un tope de 60 puntos al día jugando (las misiones y la compra, aparte)
  const CFG = f({
    escalones: 60, porEscalon: 25, saltoPlus: 10, puntosViejos: 3, topeDia: 60,
    puntos: f({ nuevo: 2, tresEstrellas: 1, repetido: 1, duelo: 2, ticket: 1, mision: 5 }),
    extra: f({ monedas: 25, perlas: 2 }),
  });
  // los premios listos hasta el escalón `escalon`, en orden: [{ k, premium }] (de cada escalón, el gratis antes que el dorado).
  // El dorado solo con el pase comprado; lo ya cogido no sale
  function listos(pase, escalon) {
    const r = [];
    for (let k = 1; k <= escalon; k++) {
      if (!pase.gratis[k]) r.push(f({ k, premium: false }));
      if (pase.premium && !pase.prem[k]) r.push(f({ k, premium: true }));
    }
    return f(r);
  }
  // la clave con que se apunta cada premio (el servidor no cobra dos veces la misma: js/comun/tienda/perlas-libro.js)
  const clave = (temporada, premium, k) => `pase:${temporada}:${premium ? 'p' : 'g'}:${k}`;
  const claveExtra = (temporada, n) => `pase:${temporada}:x:${n}`;
  // escalón alcanzado (0 a 30), escalones extra pasados del 30 y puntos que faltan para el siguiente
  const escalon = puntos => Math.min(CFG.escalones, Math.floor(puntos / CFG.porEscalon));
  const extras = puntos => Math.max(0, Math.floor(puntos / CFG.porEscalon) - CFG.escalones);
  const falta = puntos => CFG.porEscalon - (puntos % CFG.porEscalon);
  // los puntos que faltan para el próximo premio (cada escalón da uno), para el botón del lado del camino; null si ya no queda ninguno.
  // `ultimo`: el último escalón con premio (en el pase nuevo no hay: tras el 60 siguen los extra). Vale para el pase de siempre
  // pasándole sus cifras (un escalón cada 3 puntos, 30 escalones)
  function faltaPremio(puntos, porEscalon = CFG.porEscalon, ultimo = Infinity) {
    const p = Math.max(0, Math.floor(puntos || 0)), paso = Math.max(1, Math.floor(porEscalon || 1));
    return Math.floor(p / paso) >= ultimo ? null : paso - (p % paso);
  }
  // los puntos de ganar un nivel: nuevo 2 (+1 con tres estrellas) o repetido 1, más 1 por cada ticket de la Feria que dio
  const deNivel = (nuevo, estrellas, tickets = 0) => (nuevo ? CFG.puntos.nuevo + (estrellas === 3 ? CFG.puntos.tresEstrellas : 0) : CFG.puntos.repetido)
    + Math.max(0, tickets || 0) * CFG.puntos.ticket;
  // suma n puntos (los negativos o los que no son número no cuentan): { puntos, sube } (sube: escalones nuevos, contando los extra)
  function suma(puntos, n) {
    const m = n > 0 ? Math.floor(n) : 0, despues = puntos + m;
    return f({ puntos: despues, sube: Math.floor(despues / CFG.porEscalon) - Math.floor(puntos / CFG.porEscalon) });
  }
  // de n puntos ganados jugando, los que caben hoy (`hoy`: los ya ganados jugando hoy); las misiones y la compra no tienen tope
  const conTope = (hoy, n) => Math.max(0, Math.min(n > 0 ? Math.floor(n) : 0, CFG.topeDia - Math.max(0, hoy || 0)));
  // los puntos que da comprar el pase: el Dorado+ salta 10 escalones al momento; el normal, ninguno
  const deCompra = plus => (plus ? CFG.saltoPlus * CFG.porEscalon : 0);
  // escalones extra por recoger (`cogidos`: los ya recogidos) y lo que da cada uno (25 monedas; 2 perlas más con el Dorado)
  const extrasListos = (puntos, cogidos = 0) => Math.max(0, extras(puntos) - cogidos);
  const premioExtra = premium => (premium ? f({ monedas: CFG.extra.monedas, perlas: CFG.extra.perlas }) : f({ monedas: CFG.extra.monedas }));
  // los puntos del pase viejo (un escalón cada 3) en la escala nueva, sin perder escalón. Se guardan aparte: así el pase de siempre
  // (flag cerrado) sigue con los suyos
  function desdeViejos(viejos) {
    const v = CFG.puntosViejos, p = Math.max(0, viejos || 0);
    return Math.floor(p / v) * CFG.porEscalon + Math.floor((p % v) * CFG.porEscalon / v);
  }
  // los premios de cada escalón con el tema del mes (js/comun/pase/pase-temas.js). Gratis: monedas y una ayuda cada 5.
  // Dorado: la bandeja (40) y el compañero (60) de la temporada, exclusivos de ese mes; en el 30, un puñado de perlas; además perlas,
  // ayudas e infinitos
  const AYUDAS_G = f(['martillo', 'bomba', 'toques3', 'pista', 'deshacer', 'martillo']);
  const BANDEJA = 40, MITAD = 30;
  function gratis(k) {
    if (k % 5 === 0) return f({ ayudas: f({ [AYUDAS_G[(k / 5 - 1) % AYUDAS_G.length]]: 1 }) });
    return f({ monedas: 20 + 5 * Math.floor(k / 6) });
  }
  function doradoBase(k, tema) {
    if (k === CFG.escalones) return f({ perlas: 5, companero: tema.companero });
    if (k === BANDEJA) return f({ bandeja: tema.bandeja });
    if (k === MITAD) return f({ perlas: 10 });
    if (k % 10 === 0) return f({ infinitas: 60 });
    if (k % 3 === 0) return f({ ayudas: f({ [k % 2 ? 'martillo' : 'bomba']: 2 }) });
    if (k % 4 === 0) return f({ infinitas: 30 });
    return f({ perlas: 3 });
  }
  // la SUPERBOMBA del Pase dorado (tarea 460, Pepins 29-11-2026): una en los escalones 20 y 40, sumada a lo que ya traiga ese escalón. Solo vale en la raid.
  // El Pase de siempre (30 escalones) pasa los suyos en `en`: el 20 y el último (Pepins, 29-11-2026)
  const SUPERBOMBA_EN = f([20, 40]);
  const conSuperbomba = (k, premio, en = SUPERBOMBA_EN) => (en.includes(k) ? f({ ...premio, ayudas: f({ ...premio.ayudas, superbomba: 1 }) }) : premio);
  // `conRaid`: el jugador ya tiene la raid (PP_RAID_CAMINO.disponible); si no, el escalón trae lo de siempre, como la tienda, que no se la vende
  const dorado = (k, tema, conRaid = false) => conSuperbomba(k, doradoBase(k, tema), conRaid ? SUPERBOMBA_EN : []);
  // cuánto falta (ms) para que cambien las misiones del día: la medianoche del móvil, como RETOSL (tarea 375)
  const hastaMisiones = ahora => new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1) - ahora;
  // los dorados que solo salen ese mes (la etiqueta SOLO ESTE MES)
  const exclusivo = (k, premium) => premium && (k === BANDEJA || k === CFG.escalones);
  return f({ CFG, listos, clave, claveExtra, escalon, extras, falta, faltaPremio, deNivel, suma, conTope, deCompra, extrasListos, premioExtra, desdeViejos, gratis, dorado, conSuperbomba, SUPERBOMBA_EN, exclusivo, hastaMisiones });
})();

;
// Fans of Pop · TEMAS DEL PASE (tarea #165, ADR 165; Pepins, 19-11-2026: «un tema al mes»). Cada mes el pase cambia de nombre y
// colores y trae su bandeja y su compañero exclusivos (dorado 40 y 60). Datos puros: el mes entra como número (1 a 12).
// La bandeja de cada tema está en PP_BANDEJAS (js/comun/dibujo/bandeja.js, `temporada: true`). Los compañeros, de momento, los dos que solo da el
// pase dorado (js/comun/coleccion/companeros-datos.js); los exclusivos nuevos de cada mes, con su dibujo de Yoshi, llegarán por tandas.
'use strict';
const PP_PASE_TEMAS = (() => {
  const f = Object.freeze;
  const t = (nombre, color, color2, bandeja, companero) => f({ nombre, color, color2, bandeja, companero });
  const MESES = f([
    t('Invierno de gelatina', '#9fd8ff', '#3a8ee6', 'escarcha', 'caballito'),
    t('Corazones de azúcar', '#ff9cc4', '#e2559c', 'corazones', 'luciernaga'),
    t('Primavera de chuche', '#9cf0a0', '#3fc277', 'brote', 'caballito'),
    t('Lluvia de colores', '#a8e4ff', '#2f8fd0', 'charco', 'luciernaga'),
    t('Jardín en flor', '#ffd1ec', '#ff6ec7', 'petalo', 'caballito'),
    t('Verano de helado', '#fff0a0', '#ffb020', 'helado', 'luciernaga'),
    t('Playa de gelatina', '#9ff0e8', '#1fb8a8', 'ola', 'caballito'),
    t('Feria de verano', '#ffd27a', '#ff7a1a', 'farolillo', 'luciernaga'),
    t('Vuelta al cole', '#ffe680', '#e0a000', 'pupitre', 'caballito'),
    t('Otoño de gelatina', '#ffb878', '#d86a1a', 'hojas', 'luciernaga'),
    t('Calabazas dulces', '#ffa860', '#e0601a', 'calabaza', 'caballito'),
    t('Navidad de gelatina', '#ff8a8a', '#d83a3a', 'nieve', 'luciernaga'),
  ]);
  // el tema de una temporada «AAAA-MM»
  const de = temporada => MESES[(Number(String(temporada).slice(5, 7)) || 1) - 1];
  return f({ MESES, de });
})();

;
// Fans Of · RETOS PARA JUEGOS LIGEROS: misiones diarias, semanales y logros sin oro, gemas ni pase de core.
// El SISTEMA es común (qué misiones salen cada día, cómo se cuentan los avisos, qué está listo para cobrar);
// el juego pone sus DATOS y sus FIRMAS (dónde guarda, cómo paga, qué día es). Las pantallas son del juego.
// Uso:  const RETOS_X = RETOSL.crear({ save: () => SAVE, guardar, pagar, diarias, semanales, logros, nDiarias: 3, nSemanales: 2 });
//   save()          el objeto de la partida del juego (se guarda tal cual en la nube); aquí se usa su campo `retos`
//   guardar()       guarda la partida (y avisa a la cuenta) tras cada cambio
//   pagar(r, tipo)  entrega el premio r (el juego sabe en qué moneda); tipo: 'diaria' | 'semanal' | 'logro'
//   diarias, semanales   [{ id, txt, goal, ev, r }]: cada día/semana salen n de la lista, las mismas para todo el mundo
//   logros               [{ id, txt, goal, ev, r }]: se miden contra el total de toda la vida de ese evento
// El juego avisa de lo que pasa con evento(ev, n) (suma) o maximo(ev, n) (se queda con el mayor). Para el resto de reglas del
// proyecto (textos en español con tr(), monedas ganada/comprada) ver docs/guia/core/retos.md.
// Nota: retos.js (el de Rumble, TD y Survivors) no usa esto todavía; su migración está en docs/decisiones/023.
'use strict';
const RETOSL = (() => {
  const dosCifras = n => String(n).padStart(2, '0');
  const diaDe = d => d.getFullYear() + '-' + dosCifras(d.getMonth() + 1) + '-' + dosCifras(d.getDate());
  function lunesDe(d) { const atras = (d.getDay() + 6) % 7; return diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - atras)); }
  function semillaDe(texto) { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // n misiones de la lista, siempre las mismas para la misma clave (el día o la semana)
  function sortea(lista, n, clave) {
    const R = azar(semillaDe(clave)), resto = lista.slice(), salen = [];
    while (salen.length < n && resto.length) salen.push(resto.splice(Math.floor(R() * resto.length), 1)[0]);
    return salen.map(m => ({ id: m.id, prog: 0, cobrada: false }));
  }

  function crear(cfg) {
    const nD = cfg.nDiarias || 3, nS = cfg.nSemanales || 2;
    const hoy = cfg.hoy || (() => new Date());
    function datos() {
      const s = cfg.save(); if (!s.retos) s.retos = { dia: null, semana: null, total: {}, logros: {} };
      return s.retos;
    }
    // renueva las listas cuando cambia el día o la semana (o si la lista de datos cambió)
    function repasa() {
      const r = datos(), ahora = hoy(), dia = diaDe(ahora), sem = lunesDe(ahora);
      const cambioD = !r.dia || r.dia.clave !== dia || r.dia.lista.length !== Math.min(nD, cfg.diarias.length) || r.dia.lista.some(m => !cfg.diarias.some(x => x.id === m.id));
      const cambioS = !r.semana || r.semana.clave !== sem || r.semana.lista.length !== Math.min(nS, cfg.semanales.length) || r.semana.lista.some(m => !cfg.semanales.some(x => x.id === m.id));
      if (cambioD) r.dia = { clave: dia, lista: sortea(cfg.diarias, nD, 'd' + dia) };
      if (cambioS) r.semana = { clave: sem, lista: sortea(cfg.semanales, nS, 'w' + sem) };
      if (cambioD || cambioS) cfg.guardar();
      return r;
    }
    const defDe = (p, id) => (p === 'l' ? cfg.logros : p === 'd' ? cfg.diarias : cfg.semanales).find(x => x.id === id);

    // el juego avisa de lo que pasa: suma n a las misiones de ese evento y al total de toda la vida
    function evento(ev, n) {
      n = n === undefined ? 1 : n; if (!(n > 0)) return;
      const r = repasa();
      for (const lista of [r.dia.lista, r.semana.lista]) {
        const p = lista === r.dia.lista ? 'd' : 's';
        for (const m of lista) { const d = defDe(p, m.id); if (d && d.ev === ev && !m.cobrada) m.prog = Math.min(d.goal, m.prog + n); }
      }
      r.total[ev] = (r.total[ev] || 0) + n; cfg.guardar();
    }
    // como evento, pero para lo que se mide por el mejor valor (el rango más alto alcanzado)
    function maximo(ev, n) {
      const r = repasa(); if (!(n > (r.total[ev] || 0))) return;
      r.total[ev] = n; cfg.guardar();
    }

    // lo que enseña la pantalla: [{ id, txt, goal, prog, r, listo, cobrada }]
    function lista(p) {
      const r = repasa();
      if (p === 'l') return cfg.logros.map(d => { const prog = Math.min(d.goal, r.total[d.ev] || 0); return { id: d.id, txt: d.txt, goal: d.goal, prog, r: d.r, listo: prog >= d.goal, cobrada: !!r.logros[d.id] }; });
      const mias = p === 'd' ? r.dia.lista : r.semana.lista;
      return mias.map(m => { const d = defDe(p, m.id); return { id: m.id, txt: d.txt, goal: d.goal, prog: m.prog, r: d.r, listo: m.prog >= d.goal, cobrada: m.cobrada }; });
    }
    function cobrar(p, id) {
      const r = repasa(), d = defDe(p, id); if (!d) return false;
      if (p === 'l') { if (r.logros[id] || (r.total[d.ev] || 0) < d.goal) return false; r.logros[id] = 1; }
      else { const m = (p === 'd' ? r.dia.lista : r.semana.lista).find(x => x.id === id); if (!m || m.cobrada || m.prog < d.goal) return false; m.cobrada = true; }
      cfg.pagar(d.r, p === 'l' ? 'logro' : p === 'd' ? 'diaria' : 'semanal'); cfg.guardar(); return true;
    }
    // cuántos premios esperan en cada lista (para el globo del botón)
    function listos(p) { return lista(p).filter(x => x.listo && !x.cobrada).length; }
    function listosTodos() { return listos('d') + listos('s') + listos('l'); }
    return { evento, maximo, lista, cobrar, listos, listosTodos };
  }
  return { crear };
})();

;
// Fans of Pop · LOS COMBOS, LAS REGLAS (dominio; tarea 396, ADR 234). Un COMBO xN es el N-ésimo toque seguido que revienta 3 burbujas o
// más (js/comun/partida/tablero.js). Desde x3 cada paso da puntos para el ranking de la semana (x3 = 1, x4 = 2, x5 = 3…; en Pesadilla, el doble) y las
// mismas monedas, con un tope al día (PP_CFG.combos.topeDia). Funciones puras sobre lo que se les pasa (el día 'AAAA-MM-DD' de España y lo
// guardado): sin reloj, azar, SAVE ni dibujo. Lo usa js/comun/combos/combos.js.
// Lo guardado: { dia, monedas (las dadas hoy por combos), lunes (el lunes de la semana del ranking), puntos (los de esa semana),
// subido (los que ya tiene el servidor), record (el mayor combo de siempre), previa ({ lunes, puntos } de la semana anterior que aún no
// tiene el servidor, o null: al cambiar de semana sin red no se pierden) }.
'use strict';
const PP_COMBOS_R = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const TOPE_SEMANA = 50000;   // los puntos de una semana, como mucho (el mismo tope que pop_combo_marca, servidor/200)
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d + 'T00:00:00Z').toISOString().startsWith(d);

  // los puntos (y monedas) de un paso de combo: nada hasta x3; en Pesadilla (`lo`), el doble
  const puntos = (n, lo) => (entero(n) >= 3 ? (entero(n) - 2) * (lo ? 2 : 1) : 0);
  // el combo tras el salto de un compañero (Pepins, 26-11-2026): si revienta 3 o más, sube uno, como un toque tuyo; si revienta menos,
  // no lo rompe
  const deAmigo = (combo, golpes) => entero(combo) + (entero(golpes) >= 3 ? 1 : 0);

  // el lunes de la semana de un día (la semana del ranking va de lunes a domingo); `atras` semanas antes
  function lunes(dia, atras = 0) {
    const d = new Date(dia + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - 7 * atras);
    return d.toISOString().slice(0, 10);
  }

  // lo de la semana pasada que el servidor aún no tiene: solo vale la semana justo anterior (el servidor no admite más atrás)
  function previaDe(s, l) {
    const ant = lunes(l, 1);
    if (s.lunes === ant && entero(s.puntos) > entero(s.subido)) return Object.freeze({ lunes: ant, puntos: entero(s.puntos) });
    const p = s.previa;
    return p && p.lunes === ant && entero(p.puntos) > 0 ? Object.freeze({ lunes: ant, puntos: entero(p.puntos) }) : null;
  }
  // lo guardado, al día de hoy: otro día pone a cero las monedas de hoy; otra semana, los puntos (lo que quedó sin subir pasa a `previa`).
  // El récord no se pierde nunca
  function deHoy(g, dia) {
    const s = g && typeof g === 'object' ? g : {}, l = lunes(dia);
    const mismaSemana = s.lunes === l;
    return Object.freeze({
      dia, monedas: s.dia === dia ? entero(s.monedas) : 0, lunes: l,
      puntos: mismaSemana ? entero(s.puntos) : 0, subido: mismaSemana ? entero(s.subido) : 0, record: entero(s.record),
      previa: mismaSemana ? (s.previa && s.previa.lunes === lunes(l, 1) ? s.previa : null) : previaDe(s, l),
    });
  }

  // un paso de combo xN: { estado, puntos, monedas (las que caben bajo el tope de hoy), record (¿bate un récord que ya había?) }
  function paso(g, dia, n, lo, topeDia) {
    const e = deHoy(g, dia), p = puntos(n, lo), m = Math.min(p, Math.max(0, entero(topeDia) - e.monedas));
    const supera = entero(n) > e.record;
    const estado = Object.freeze({ ...e, monedas: e.monedas + m, puntos: Math.min(TOPE_SEMANA, e.puntos + p), record: supera ? entero(n) : e.record });
    return Object.freeze({ estado, puntos: p, monedas: m, record: supera && e.record > 0 });
  }

  // lo que falta subir, en orden: la semana anterior (si quedó algo) y la de ahora → [{ lunes, puntos }]
  function pendientes(e) {
    if (!e) return [];
    const r = [];
    if (e.previa) r.push(Object.freeze({ lunes: e.previa.lunes, puntos: e.previa.puntos }));
    if (e.puntos > e.subido) r.push(Object.freeze({ lunes: e.lunes, puntos: e.puntos }));
    return r;
  }
  // tras subir `p` puntos de la semana `l`: se apuntan como subidos (si mientras tanto llegaron más, siguen pendientes)
  function trasSubir(e, l, p) {
    if (l === e.lunes) return Object.freeze({ ...e, subido: Math.max(e.subido, entero(p)) });
    if (e.previa && l === e.previa.lunes && entero(p) >= e.previa.puntos) return Object.freeze({ ...e, previa: null });
    return e;
  }

  return Object.freeze({ TOPE_SEMANA, diaValido, puntos, deAmigo, lunes, deHoy, paso, pendientes, trasSubir });
})();

;
// Fans of Pop · LOS COMBOS, EL SERVIDOR (tarea 396, ADR 234; servidor/200-pop-combos-semana.sql). Por puertos, sin globales ni DOM:
// · sube(lunes, puntos): tus puntos de combo de esa semana (pop_combo_marca; el servidor se queda con los mayores) → { ok, puesto, total }.
// · ranking(lunes): el ranking de esa semana (pop_combo_ranking) → { ok, lista: [los 50 primeros], yo, total }.
// Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?). Los fallos son resultados con nombre: sin_cuenta, sin_red y
// no_vale (el servidor no la quiere: semana fuera de plazo o puntos imposibles; no se reintenta).
'use strict';
const PP_COMBO_SERVIDOR = Object.freeze({
  crea({ rpc, hay }) {
    const error = motivo => Object.freeze({ ok: false, error: motivo });
    const motivo = e => { const m = String(e && (e.message || e)); return /puntos_imposibles|semana_no_vale/.test(m) ? 'no_vale' : /sin_sesion/.test(m) ? 'sin_cuenta' : 'sin_red'; };
    async function sube(lunes, puntos) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_combo_marca', { p_lunes: lunes, p_puntos: puntos })) || {};
        return Object.freeze({ ok: true, puesto: d.puesto || 0, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    async function ranking(lunes) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_combo_ranking', { p_lunes: lunes })) || {};
        return Object.freeze({ ok: true, lista: d.lista || [], yo: d.yo || null, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    return Object.freeze({ sube, ranking });
  },
});

;
// Fans of Pop · LOS COMBOS (tarea 396, ADR 234; reglas en js/comun/combos/combo-reglas.js, servidor en js/comun/combos/combo-servidor.js). Pepins, 26-11-2026: sacar
// partido a los combos de los niveles. Todo en PP_COMBO (sin flag desde el 26-11-2026: van siempre):
// · toque(T, bueno): tras cada toque tuyo (js/comun/partida/partida.js). Desde COMBO x3 da monedas (con tope al día) y puntos para el ranking de la
//   semana, en Pesadilla el doble; apunta tu mejor combo del nivel (T.comboMax) y si has batido tu récord (T.comboRecord); cuenta para
//   las misiones del Pase (js/comun/pase/pase-nuevo.js) y para los logros de combo de aquí (LOGROS).
// · amigo(T, golpes): tras el salto de un compañero (js/comun/partida/partida.js): con 3 o más sube el combo; con menos, no lo rompe.
// · sube(): sube tus puntos si el servidor aún no los tiene (también lo que quedó de la semana anterior): sola, 4 s tras el último combo, y
//   desde ppSubeMarcas (js/comun/amigos/ranking.js); sin red, quedan para luego.
// · ranking(lunes): el de esa semana tras subir lo tuyo, para la pestaña «Combos» (js/comun/amigos/ranking.js). lunes(): el lunes de esta semana.
// · logros(): la lista de logros para la ventana del Pase (js/comun/combos/combos-vista.js) y cobrar(id); titulos(): los logros ya conseguidos, que
//   dan los títulos de perfil que no se compran (js/comun/coleccion/perfil-catalogo.js, `logro`).
// El día es el de España con el reloj de confianza (HORA). Lo de la semana se guarda en SAVE.combo; los logros, en SAVE.comboLogros.
'use strict';
const PP_COMBO = (() => {
  const srv = PP_COMBO_SERVIDOR.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => ppHayRanking() });
  let subida = null, espera = 0;   // la subida en marcha (una a la vez) y el reloj de la próxima
  const ESPERA_SUBIR = 4000;   // ms tras el último combo antes de subir los puntos
  const dia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const lunes = () => PP_COMBOS_R.lunes(dia());
  // los logros, para siempre (RETOSL de core: se miden contra el total o el máximo de toda la vida)
  const DEF_LOGROS = Object.freeze([
    { id: 'x5', txt: 'Haz un COMBO x5', goal: 5, ev: 'comboMax', r: { monedas: 50 } },
    { id: 'cien', txt: 'Haz 100 combos', goal: 100, ev: 'combos', r: { monedas: 100 } },
    { id: 'x8', txt: 'Haz un COMBO x8', goal: 8, ev: 'comboMax', r: { titulo: 'Combo infinito' } },
    { id: 'p5', txt: 'Haz un COMBO x5 en Pesadilla', goal: 5, ev: 'comboMaxP', r: { titulo: 'Pesadilla en cadena' } },
  ]);
  const LOGROS = RETOSL.crear({
    save: () => { SAVE.comboLogros = SAVE.comboLogros || {}; return SAVE.comboLogros; },
    guardar: () => ppGuarda(),
    pagar: r => { if (r.monedas) SAVE.monedas += r.monedas; },
    diarias: [], semanales: [], nDiarias: 0, nSemanales: 0,
    logros: DEF_LOGROS,
  });

  // lo que cuenta un paso de combo para misiones y logros: un combo «cuenta» al llegar a x3
  function cuenta(n, lo) {
    if (n === 3) { LOGROS.evento('combos', 1); ppPaseMision('combo3'); ppRetosCombo3(); }
    if (n === 4) ppPaseMision('combo4');
    LOGROS.maximo('comboMax', n);
    if (lo) LOGROS.maximo('comboMaxP', n);
  }
  function toque(T, bueno) {
    if (T.nim || !bueno || (T.d && T.d.practica)) return;   // en la práctica de combos (js/comun/practicas/practica-juego.js), nada de premios
    T.comboMax = Math.max(T.comboMax || 0, T.combo);
    if (T.combo < 3) return;
    const r = PP_COMBOS_R.paso(SAVE.combo, dia(), T.combo, T.lo, PP_CFG.combos.topeDia);
    SAVE.combo = r.estado; SAVE.monedas += r.monedas;
    if (r.record) T.comboRecord = true;
    if (r.monedas) ppFlota('+' + r.monedas, null, 'monedas', '#ffb000');
    cuenta(T.combo, T.lo);
    ppGuarda();
    clearTimeout(espera); espera = setTimeout(sube, ESPERA_SUBIR);   // los puntos suben solos al poco del último combo
  }
  // el salto de un compañero (js/comun/partida/partida.js, una vez por salto): si revienta 3 o más, sube tu combo (con sus monedas, puntos, misiones y logros, como un toque
  // tuyo); si revienta menos, no lo rompe. Devuelve si ha subido. En Pesadilla y en los duelos no saltan
  function amigo(T, golpes) {
    if (T.nim || T.lo || !(golpes >= 3)) return false;
    T.combo = PP_COMBOS_R.deAmigo(T.combo, golpes);
    toque(T, true);
    return true;
  }

  // sube lo pendiente, de uno en uno: primero lo que quedó de la semana anterior y luego lo de esta. Sin red, se queda para luego;
  // lo que el servidor no quiere (no_vale) se da por subido para no repetirlo siempre
  function sube() {
    if (subida) return subida.then(() => sube());   // tras la que está en marcha, por si ya hay más puntos
    const [p] = PP_COMBOS_R.pendientes(PP_COMBOS_R.deHoy(SAVE.combo, dia()));
    if (!p) return Promise.resolve(null);
    subida = srv.sube(p.lunes, p.puntos).then(r => {
      if (r.ok || r.error === 'no_vale') { SAVE.combo = PP_COMBOS_R.trasSubir(PP_COMBOS_R.deHoy(SAVE.combo, dia()), p.lunes, p.puntos); ppGuarda(); }
      if (r.ok) PP_RANK.datos = {};
      return r;
    }).finally(() => { subida = null; });
    return subida.then(r => (r.ok || r.error === 'no_vale' ? sube().then(() => r) : r));
  }
  // el ranking de una semana, después de subir lo tuyo (así te ves con tus puntos de ahora)
  const ranking = semana => sube().then(() => srv.ranking(semana));

  const logros = () => LOGROS.lista('l');
  const cobrar = id => LOGROS.cobrar('l', id);
  // los logros ya conseguidos, para los títulos del perfil: se leen del total guardado, sin tocar nada (lo llama el dibujo del perfil)
  function titulos() {
    const total = (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.total) || {};
    return Object.fromEntries(DEF_LOGROS.filter(l => (total[l.ev] || 0) >= l.goal).map(l => [l.id, true]));
  }
  return Object.freeze({ lunes, toque, amigo, sube, ranking, logros, cobrar, titulos });
})();

;
// Fans of Pop · PASE, RACHA y REGALO DIARIO («copiarnos de Candy Crush», Daniel, 30-10-2026). Todo fijo, sin azar (ADR 004).
// · PASE DE TEMPORADA (un mes natural): el pase completo (puntos por todo, tema del mes, misiones, Dorado+ y escalones extra) vive
//   en js/comun/pase/pase-nuevo.js y js/comun/pase/pase-pantalla.js; aquí, el pase de la temporada, sus premios por recoger y el vuelo de iconos. Cada
//   escalón tiene un premio GRATIS y uno PREMIUM; los premios se recogen a mano (el botón del pase brilla cuando hay alguno).
// · RACHA: cada nivel nuevo seguido sin perder un corazón suma 1 (hasta PP_CFG.racha.max) y da esos toques de más al empezar
//   los niveles normales (partida.js); perder un corazón la corta (monedero.js).
// · REGALO DIARIO: uno al día, el mismo para cada día de la semana (el domingo, el gordo). Como la ruleta de Candy Crush, pero sin
//   azar.
'use strict';
/* ---------- tras ganar un nivel nuevo ---------- */
function ppPremiosCandy(d, estrellas) {
  SAVE.racha = Math.min(PP_CFG.racha.max, (SAVE.racha || 0) + 1); ppTutorial('racha');
  ppMeteHucha(d.jefe);
  const P = ppPaseAlDia(); P.puntos += 1 + (estrellas === 3 ? 1 : 0);   // los puntos de antes del pase completo: solo pasan a la escala nueva la primera vez (ppPasePuntos)
  ppGuarda();
}
/* ---------- el pase ---------- */
const ppTemporada = () => ppHoy().slice(0, 7);   // «2026-10»
// el pase de esta temporada (si cambia el mes, empieza uno nuevo)
function ppPaseAlDia() {
  if (!SAVE.pase || SAVE.pase.t !== ppTemporada()) SAVE.pase = { t: ppTemporada(), puntos: 0, premium: false, gratis: {}, prem: {} };
  return SAVE.pase;
}
// el escalón: de los puntos del pase (js/comun/pase/pase-nuevo.js)
const ppEscalon = () => PP_PASE_R.escalon(ppPasePuntos());
// los premios por recoger (reglas en js/comun/pase/pase-reglas.js), también los escalones extra ({ extra: true })
const ppPaseListos = () => [...PP_PASE_R.listos(ppPaseAlDia(), ppEscalon()), ...ppPaseExtrasListos()];
const ppPaseHayPremio = () => ppPaseListos().length > 0;
// entrega un premio del pase (con su clave, para que el servidor no cobre dos veces sus perlas) y lo marca cogido
function ppPaseEntrega(k, premium, extra) {
  if (extra) { ppPaseEntregaExtra(); return; }   // un escalón extra (js/comun/pase/pase-nuevo.js)
  const P = ppPaseAlDia();
  ppDaPremio(ppPremioPaseNuevo(k, premium), { motivo: 'pase', clave: PP_PASE_R.clave(P.t, premium, k) });
  (premium ? P.prem : P.gratis)[k] = true;
}
// vuelve a pintar la ventana sin mover la lista
function ppPaseRepinta() {
  ppPintaLateral();
  if ($pp('#pp-modal').hidden || !$pp('#pp-tarjeta.pp-pase-ventana')) return;   // la cerraste mientras volaban: no se vuelve a abrir
  const LISTA = '.pp-pase, .pp-pase-carril', t = $pp('#pp-tarjeta'), l = $pp(LISTA);
  const y = { t: t.scrollTop, top: l ? l.scrollTop : 0, left: l ? l.scrollLeft : 0 };   // la lista (o el carril del pase nuevo) y la ventana
  ppVentanaPase(true); const l2 = $pp(LISTA); if (l2) { l2.scrollTop = y.top; l2.scrollLeft = y.left; } t.scrollTop = y.t; ppPintaLateral();
}
// la caja de un premio (gratis o dorado) del escalón k (`px`: el tamaño de sus iconos)
function ppPaseCaja(P, e, k, premium, px = 24) {
  const caja = document.createElement('button'); caja.type = 'button';
  const cogido = premium ? P.prem[k] : P.gratis[k], puede = k <= e && !cogido && (!premium || P.premium);
  caja.className = 'pp-pase-premio' + (premium ? ' pp-premium' : '') + (cogido ? ' pp-cogido' : '') + (puede ? ' pp-listo' : '');
  caja.dataset.k = k; caja.dataset.p = premium ? 'p' : 'g';
  caja.innerHTML = ppPremioCandyHtml(ppPremioPaseNuevo(k, premium), px) + (premium && !P.premium ? '<s></s>' : '');
  caja.onclick = () => ppPaseRecoge([{ k, premium }]);
  return caja;
}
/* ---------- recoger (uno o todos, tarea #166) ---------- */
// entrega los premios `lista` ([{ k, premium }]) y los hace volar a la barra de arriba; los números suben al llegar
function ppPaseRecoge(lista) {
  const listos = ppPaseListos().filter(p => lista.some(q => q.k === p.k && q.premium === p.premium && !q.extra === !p.extra));
  if (!listos.length) return;
  const antes = { monedas: SAVE.monedas, perlas: SAVE.perlas || 0 };
  const sel = p => (p.extra ? '.pp-pase-extra .pp-ico' : `.pp-pase-premio[data-k="${p.k}"][data-p="${p.premium ? 'p' : 'g'}"] .pp-ico`);
  const iconos = [...new Set(listos.flatMap(p => [...document.querySelectorAll(sel(p))]))].filter(ppPaseSeVe);
  for (const p of listos) ppPaseEntrega(p.k, p.premium, p.extra);
  ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
  document.querySelectorAll('.pp-pase-todo, .pp-pase-premio.pp-listo, .pp-pase-extra.pp-listo').forEach(b => { b.disabled = true; b.classList.remove('pp-listo'); });
  ppPaseVuela(iconos, antes, ppPaseRepinta);
}
// solo vuelan los iconos que se ven en la lista o en el carril (los de fuera saldrían de debajo de la ventana)
function ppPaseSeVe(i) {
  const l = i.closest('.pp-pase, .pp-pase-carril'), a = i.getBoundingClientRect(), b = l ? l.getBoundingClientRect() : a;
  return a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right;
}
// cada icono vuela a su sitio de la barra (monedas, perlas o, lo demás, al centro); al final, `fin()`
function ppPaseVuela(iconos, antes, fin) {
  const barra = $pp('#pp-modal .pp-vic-arriba'), vuelan = iconos.slice(0, PP_PASE_VUELO.max);
  if (!barra || !vuelan.length) { fin(); return; }
  const destino = i => barra.querySelector(i.dataset.i === 'i-moneda' ? '.pp-vic-caja-mon .pp-ico' : i.dataset.i === 'i-perla' ? '.pp-vic-caja-per .pp-ico' : '.pp-vic-vidas') || barra;
  let llegadas = 0;
  const llega = () => {
    llegadas++; play('ppPop', llegadas);
    if (llegadas === 1) ppPaseCuentas(antes, vuelan.length);
    if (llegadas === vuelan.length) setTimeout(fin, 350);
  };
  vuelan.forEach((i, n) => ppVicVuelaNodo(i, i.getBoundingClientRect(), destino(i).getBoundingClientRect(), n * PP_PASE_VUELO.cada, llega));
}
const PP_PASE_VUELO = Object.freeze({ max: 16, cada: 70 });   // cuántos iconos vuelan como mucho y cada cuántos ms sale uno
// los números de la barra suben de lo que había a lo que hay mientras llegan los iconos
function ppPaseCuentas(antes, n) {
  const seg = (n * PP_PASE_VUELO.cada + 300) / 1000;
  ppVicCuenta($pp('#pp-modal .pp-vic-mon'), antes.monedas, SAVE.monedas, seg, 0);
  ppVicCuenta($pp('#pp-modal .pp-vic-per'), antes.perlas, SAVE.perlas || 0, seg, 0);
  document.querySelectorAll('#pp-modal .pp-vic-caja').forEach(c => { c.classList.remove('pp-brilla'); void c.offsetWidth; c.classList.add('pp-brilla'); });
}
// al llegar al camino: el regalo del día si no se ha abierto (una vez por sesión) o el pack de bienvenida cuando toca
function ppAlLlegarAlCamino() {
  const ficha = PP_FICHA.toma();   // tras ¡SIGUIENTE!, la ficha del nivel que toca, si nada de lo de antes sale; se gasta siempre (js/comun/mundos/ficha-nivel.js, tarea 447)
  if (PP_PANT.actual !== 'mapa' || !$pp('#pp-modal').hidden) return;   // solo si sigues en el camino (no al entrar en un nivel)
  if (ppLlegadaAlLlegar()) return;   // los compañeros del jefe del Jardín y Lola explica el equipo (js/comun/coleccion/llegada-juego.js, tarea 1046)
  if (ppMiraPresentacion()) return;   // un mundo nuevo: primero su presentación; al cerrarla se vuelve aquí (js/comun/mundos/mundo-presenta-juego.js, tarea #272)
  if (ppPrimerosEstreno()) { ppCuentaAlEstrenar(); return; }   // Lola estrena algo: la invitación a crear cuenta espera a que acabe (js/comun/amigos/cuenta-invitacion-juego.js, tarea #155)
  if (ppCuentaAlLlegar()) return;   // la invitación a crear cuenta, si toca (tarea #155)
  if (ppTarjetaAlLlegar()) return;   // las perlas de hoy de la tarjeta de 30 días (js/comun/tienda/tarjeta-juego.js, tarea 971)
  if (ppMiraBienvenida()) return;
  if (ppMiraPackMundo2()) return;   // el segundo pack, al llegar al mundo 2 (js/comun/tienda/ofertas.js, tarea #187)
  if (ppPrimerosVe('feria') && ppFeriaAlLlegar()) return;   // premios de la feria entregados solos o su bienvenida (js/comun/feria/feria-pantalla.js)
  if (ppPrimerosVe('feria') && ppEventoAlLlegar()) return;   // el Mundo de Nieve: premios entregados solos o Lola enseñando el copo (js/comun/evento/evento-entrega.js, tarea 857)
  if (ppRetosAlLlegar()) return;   // un sello nuevo se estampa en el pasaporte (js/comun/retos/retos-vista.js)
  if (ppLogrosAlLlegar()) return;   // una medalla nueva de los logros (js/comun/logros/logros-vista.js, tarea #1013)
  if (PP_POPS_VENTANAS.alLlegar()) return;   // ¡Pop nuevo!, ¡Tu pop brilla! o el cofre de pops (js/comun/pops/pops-ventanas.js, tarea 708)
  if (ppAvisoElegirDificultad()) return;   // Lola avisa una vez de que ya se puede elegir dificultad (js/comun/partida/avance-camino.js)
  if (ficha && PP_FICHA.abreSiguiente()) return;
  if (!ppRegaloCogido() && !PP_PASE_VISTO.regalo && ppPrimerosVe('regalo')) { PP_PASE_VISTO.regalo = true; ppVentanaRegalo(); }
}
const PP_PASE_VISTO = { regalo: false };

;
// Fans of Pop · DÍAS SEGUIDOS, reglas (dominio; tarea #383, ADR 221): el Regalo diario como un camino de 7 días (y un contador con metas) que avanza cada día que
// entras, con UN DÍA DE PERDÓN (faltar un día no corta la cuenta; faltar dos, o faltar otra vez sin perdón, vuelve al día 1). El perdón
// vuelve al completar un camino de 7 y al volver al día 1. Ojo: en Pop «racha» es otra cosa (niveles seguidos sin perder corazón, js/comun/pase/pase.js).
// Funciones puras: sin reloj, azar, SAVE ni dibujo; el día llega de fuera como 'AAAA-MM-DD'. Los fallos de reglas son resultados con nombre.
'use strict';
const PP_DIAS_SEGUIDOS = Object.freeze((() => {
  const LARGO = 7;
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const MS = 86400000;
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = (n, min, max) => (Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : min);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d));
  const NUEVO = Object.freeze({ ultimo: '', paso: -1, total: 0, perdon: true });
  // lo guardado, limpio: `ultimo` el día del último regalo abierto, `paso` el día del camino que se abrió (0 a 6; -1 sin empezar),
  // `total` los días seguidos que llevas y `perdon` si te queda el día de perdón
  function estado(x) {
    if (!x || typeof x !== 'object' || !diaValido(x.ultimo)) return NUEVO;
    return Object.freeze({ ultimo: x.ultimo, paso: entero(x.paso, 0, LARGO - 1), total: entero(x.total, 1, 99999), perdon: x.perdon !== false });
  }
  const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS);
  // qué pasaría si se abre hoy: 'primero', 'sigue', 'perdon' (faltó un día y lo cubre el perdón), 'reinicia' o 'abierto' (ya está cogido;
  // también si el día va hacia atrás, para que cambiar la fecha no dé otro regalo)
  function caso(e, hoy) {
    if (!e.ultimo) return 'primero';
    const d = diasEntre(e.ultimo, hoy);
    if (d <= 0) return 'abierto';
    if (d === 1) return 'sigue';
    return d === 2 && e.perdon ? 'perdon' : 'reinicia';
  }
  const avanza = c => c === 'sigue' || c === 'perdon';
  // lo que enseña la ventana hoy: `paso` es el día del camino de hoy (0 a 6), abierto o por abrir
  function mira(guardado, hoy) {
    if (!diaValido(hoy)) return error('dia');
    const e = estado(guardado), c = caso(e, hoy), abierto = c === 'abierto';
    const paso = abierto ? e.paso : avanza(c) ? (e.paso + 1) % LARGO : 0;
    const total = abierto ? e.total : avanza(c) ? e.total + 1 : 1;
    return ok({ caso: c, abierto, paso, total, perdon: abierto ? e.perdon : c === 'sigue' ? e.perdon : c !== 'perdon' });
  }
  // METAS del contador (paso 2; Pepins, 25-11-2026): a los 3, 7, 14 y 30 días seguidos. Van por vueltas de 30: tras el día 30 vuelven a
  // salir (33, 37, 44 y 60…), y al empezar de cero también, porque se cuentan sobre los días seguidos que llevas. Como cada día suma uno,
  // cada meta se cobra una sola vez por vuelta sin tener que apuntarla.
  const METAS = Object.freeze([3, 7, 14, 30]);
  const VUELTA = 30;
  const enVuelta = total => (total < 1 ? 0 : ((total - 1) % VUELTA) + 1);
  // la meta que se alcanza justo al llegar a `total` días seguidos (su número en METAS), o -1
  const metaDe = total => METAS.indexOf(enVuelta(entero(total, 0, Infinity)));
  // el contador con `hechos` días seguidos ya abiertos: la meta siguiente, cuántos días faltan y lo que se ha avanzado hacia ella (0 a 1)
  function contador(hechos) {
    const n = entero(hechos, 0, Infinity), v = enVuelta(n) % VUELTA;
    const meta = METAS.findIndex(d => d > v), desde = meta > 0 ? METAS[meta - 1] : 0;
    return Object.freeze({ hechos: n, meta, dias: METAS[meta], faltan: METAS[meta] - v, progreso: (v - desde) / (METAS[meta] - desde) });
  }
  // abrir el regalo de hoy: da el estado nuevo para guardar, el día del camino que toca y la meta que se alcanza hoy (-1 si ninguna)
  function abre(guardado, hoy) {
    const m = mira(guardado, hoy);
    if (!m.ok) return m;
    if (m.abierto) return error('abierto');
    const completo = m.paso === LARGO - 1;
    const nuevo = Object.freeze({ ultimo: hoy, paso: m.paso, total: m.total, perdon: completo ? true : m.perdon });
    return ok({ estado: nuevo, paso: m.paso, total: m.total, caso: m.caso, completo, meta: metaDe(m.total) });
  }
  return { LARGO, METAS, VUELTA, estado, mira, abre, metaDe, contador };
})());

;
// Fans of Pop · REGALO DIARIO (tarea #262, Pepins 20-11-2026: «se ve pobre y desfasado»; boceto B: el regalo de hoy grande). El día 7, el más gordo.
// La ventana enseña la caja y lo que toca hoy, y el calendario de los 7 días (mezcla de los bocetos A y B).
// Se abre desde el botón lateral (js/comun/tienda/ofertas.js) y sola al llegar al camino (ppAlLlegarAlCamino, js/comun/pase/pase.js). Estilo: css/regalo.css.
// DÍAS SEGUIDOS (tarea #383, ADR 221; para todos desde el 05-12-2026, tarea 624): el regalo no va por día de la semana, sino por tu día del
// camino de 7, con un día de perdón, y debajo un contador con metas (3, 7, 14 y 30 días). Las reglas, en js/comun/pase/dias-seguidos.js; aquí solo
// se guarda (SAVE.diasSeguidos), se dan los premios y se pinta.
'use strict';
const PP_REGALOS = [{ monedas: 30 }, { ayudas: { martillo: 1 } }, { monedas: 50 }, { ayudas: { toques3: 1 } }, { perlas: 2 }, { ayudas: { bomba: 1 } },
  { perlas: 5, ayudas: { martillo: 1, bomba: 1 }, infinitas: 30 }];
// los premios de las metas de días seguidos, en el orden de PP_DIAS_SEGUIDOS.METAS (3, 7, 14 y 30 días; «Moderados», Pepins 25-11-2026)
const PP_METAS_SEGUIDOS = [{ monedas: 50 }, { perlas: 3 }, { perlas: 5, ayudas: { martillo: 1, bomba: 1, toques3: 1 } }, { perlas: 10, infinitas: 30 }];
// cómo está cada día respecto a hoy: 'pasado', 'hoy' o 'futuro' (el regalo no se reinicia al faltar: un día pasado solo ya pasó)
function ppRegaloEstados(hoy) { return PP_REGALOS.map((_, k) => (k < hoy ? 'pasado' : k === hoy ? 'hoy' : 'futuro')); }
// el icono pequeño de un día: el cofre el día 7; si no, perlas, monedas o la primera ayuda
function ppRegaloIcono(p, px) {
  if (p.infinitas) return ppIcono('i-cofre', px + 8, '#ff9ccf');
  if (p.perlas) return ppIcono('i-perla', px, '#bfeaff');
  if (p.monedas) return ppIcono('i-moneda', px);
  return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
}
// la cifra de un día bajo su icono: lo que da (el día 7, varias cosas: «+»)
function ppRegaloCifra(p) { return p.infinitas ? tr('Todo') : p.monedas || p.perlas || `x${Object.values(p.ayudas)[0]}`; }
// el día de hoy para los días seguidos: día de España con el reloj de confianza (HORA), no el del aparato, para que cambiar la fecha no dé regalos
const ppRegaloDia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const ppRegaloMira = () => PP_DIAS_SEGUIDOS.mira(SAVE.diasSeguidos, ppRegaloDia());
// ¿está abierto ya el regalo de hoy? (lo preguntan el botón lateral y la llegada al camino)
// (al estrenar los días seguidos, quien ya abrió hoy el regalo de antes no abre otro)
function ppRegaloCogido() {
  const viejo = SAVE.regaloDia === ppHoy();
  return ppRegaloMira().abierto || (!SAVE.diasSeguidos && viejo);
}
// cuántos días seguidos llevas: con el de hoy ya abierto, los que llevas; sin abrir, los que harás al abrirlo
function ppRegaloLlevas(m) {
  if (m.abierto) return m.total === 1 ? tr('Llevas 1 día seguido') : tr('Llevas {n} días seguidos', { n: m.total });
  return m.total === 1 ? tr('Hoy es tu primer día seguido') : tr('Con el de hoy, {n} días seguidos', { n: m.total });
}
// las frases de los días seguidos bajo el premio: cuántos llevas y cómo está tu día de perdón
function ppRegaloSeguidosTexto(m) { return [ppRegaloLlevas(m), m.perdon ? tr('Te queda un día de perdón') : tr('Ya has gastado tu día de perdón')]; }
// el contador bajo el camino: la barra hacia la meta siguiente y su premio. Cuenta los días ya abiertos (sin abrir el de hoy, uno menos)
function ppRegaloMetaTexto(c, abierto) {
  const n = c.hechos + c.faltan;
  if (!abierto && c.faltan === 1) return tr('¡Ábrelo y llegas a los {n} días!', { n });
  return c.faltan === 1 ? tr('A los {n} días · falta 1', { n }) : tr('A los {n} días · faltan {f}', { n, f: c.faltan });
}
function ppRegaloContador(m) {
  const c = PP_DIAS_SEGUIDOS.contador(m.abierto ? m.total : m.total - 1);
  return `<div class="pp-rg-cuenta"><div class="pp-rg-barra"><i style="width:${Math.round(c.progreso * 100)}%"></i></div>
    <div class="pp-rg-meta"><span>${ppRegaloMetaTexto(c, m.abierto)}</span>${ppPremioCandyHtml(PP_METAS_SEGUIDOS[c.meta], 24)}</div></div>`;
}
function ppRegaloTira(hoy) {
  const dias = PP_REGALOS.map((_, k) => tr('Día {n}', { n: k + 1 })), est = ppRegaloEstados(hoy);
  return `<div class="pp-rg-tira">${PP_REGALOS.map((p, k) => `<div class="pp-rg-dia pp-rg-${est[k]}${k === 6 ? ' pp-rg-gordo' : ''}"><span>${ppRegaloIcono(p, k === 6 ? 46 : 40)}</span><em>${ppRegaloCifra(p)}</em><b>${dias[k]}</b></div>`).join('')}</div>`;
}
function ppVentanaRegalo() {
  ppTutorial('regaloSeguidos');
  const m = ppRegaloMira(), hoy = m.paso, cogido = ppRegaloCogido();
  const sub = cogido ? tr('Ya has abierto el de hoy. ¡Vuelve mañana!') : tr('Día {n} de 7: el día 7, el más gordo', { n: hoy + 1 });
  const seguidos = `<p class="pp-rg-seguidos"><b>${ppRegaloSeguidosTexto(m).join('</b><span>')}</span></p>`;
  const t = ppAbre(`<h2>${tr('Regalo diario')}</h2><p class="pp-sub">${sub}</p>
    <div class="pp-rg-halo${cogido ? ' pp-rg-quieto' : ''}">${ppIcono('i-regalo', 130, '#9cf0a0')}</div>
    <div class="pp-rg-premio">${ppPremioCandyHtml(PP_REGALOS[hoy], 40)}</div>${seguidos}${ppRegaloTira(hoy)}${ppRegaloContador(m)}`, true);
  if (!cogido) t.appendChild(ppBoton(tr('¡ABRIR!'), 'pp-btn', () => ppRegaloAbre(hoy)));
  const doble = !cogido && ppHayAnuncios() ? PP_ANUNCIO_DIA.dobla(PP_REGALOS[hoy]) : null;   // el anuncio de más, debajo (tarea 368, Pepins 12-12-2026)
  if (doble) {
    const m = doble.extra.monedas;
    t.appendChild(ppBotonAnuncio(m ? ppTextoAnuncio('VER ANUNCIO: x2 (+{n})', 'GRATIS: x2 (+{n})', { n: m }) : ppTextoAnuncio('VER ANUNCIO: x2', 'GRATIS: x2'), 'pop-regalo', () => ppRegaloAbre(hoy, true)));
  }
  ppBotonVolver(t, ppCierra, { tema: 'regalo' });
}
// días seguidos: apunta el regalo de hoy en SAVE.diasSeguidos y dice qué día del camino toca y la frase de lo que ha pasado
// (null si ya estaba abierto: no se da dos veces)
function ppRegaloFrase(r) {
  if (r.completo) return tr('¡Camino completo! Recuperas tu día de perdón');
  if (r.caso === 'perdon') return tr('¡Uf! Has gastado tu día de perdón');
  return r.caso === 'reinicia' ? tr('Camino nuevo: vuelves al día 1') : '';
}
function ppRegaloApunta() {
  const r = PP_DIAS_SEGUIDOS.abre(SAVE.diasSeguidos, ppRegaloDia());
  if (!r.ok) return null;
  SAVE.diasSeguidos = { ...r.estado };
  return { paso: r.paso, clave: r.estado.ultimo, frase: ppRegaloFrase(r), meta: r.meta, total: r.total };
}
// para el panel DEV: como si hubieran pasado `n` días desde el último regalo (mueve atrás el día apuntado). Sin ningún día apuntado
// (una partida que aún no ha abierto ninguno de días seguidos), como si el primero se hubiera abierto hace `n` días: antes no hacía
// nada y no avisaba (Pepins, 25-11-2026, tarea 383)
const PP_REGALO_DEV_PRIMERO = Object.freeze({ paso: 0, total: 1, perdon: true });
function ppRegaloDevPasan(n) {
  const e = PP_DIAS_SEGUIDOS.estado(SAVE.diasSeguidos);
  SAVE.diasSeguidos = { ...(e.ultimo ? e : PP_REGALO_DEV_PRIMERO), ultimo: new Date(Date.parse(ppRegaloDia()) - n * 86400000).toISOString().slice(0, 10) };
  SAVE.regaloDia = '';
}
// si hoy se llega a una meta de días seguidos, se da su premio (perlas con su motivo del servidor, 'seguidos', y una clave por día para
// no cobrarlo dos veces) y se enseña debajo del regalo
function ppRegaloMetaCobra(a) {
  if (!(a.meta >= 0)) return '';
  const p = PP_METAS_SEGUIDOS[a.meta];
  ppDaPremio(p, { motivo: 'seguidos', clave: 'seguidos:' + a.clave });
  return `<div class="pp-rg-cuenta pp-rg-logro"><b>${tr('¡Meta de {n} días seguidos!', { n: a.total })}</b>${ppPremioCandyHtml(p, 32)}</div>`;
}
// abrir el de hoy: se da el premio, se guarda el día y sale lo que ha tocado (con los días seguidos, con su animación: js/comun/pase/regalo-anima.js)
function ppRegaloAbre(hoy, conAnuncio = false) {   // `conAnuncio`: se vio el anuncio del x2 (tarea 368)
  const a = ppRegaloApunta();
  if (!a) { ppVentanaRegalo(); return; }
  hoy = a.paso;
  const doble = conAnuncio ? PP_ANUNCIO_DIA.dobla(PP_REGALOS[hoy]) : null;   // lo de más y el premio doblado, del día que de verdad se abre
  const antes = { monedas: SAVE.monedas, perlas: SAVE.perlas || 0 };
  ppDaPremio(PP_REGALOS[hoy], { motivo: 'regalo', clave: 'regalo:' + a.clave }); SAVE.regaloDia = ppHoy(); ppGuarda();
  if (doble) ppDaPremio(doble.extra);   // lo de más es solo de monedas y ayudas: va en local, sin clave de servidor
  const frase = a.frase ? `<p class="pp-rg-seguidos"><b>${a.frase}</b></p>` : '';
  const logro = ppRegaloMetaCobra(a);   // la meta de hoy, si la hay, se cobra aquí y se enseña bajo el regalo
  // la caja estalla y sale el premio, grande y sin caja (js/comun/pase/regalo-anima.js)
  ppRegaloAnimaAbre(ppRegaloTomaHtml(ppPremioCandyHtml(doble ? doble.total : PP_REGALOS[hoy], 64), frase + logro), antes);
}

;
// Fans of Pop · ABRIR EL REGALO DIARIO, la animación (tarea 383, segundo boceto de Pepins, 27-11-2026: «el protagonista es lo que sale
// de la caja»): al pulsar ¡ABRIR! la caja tiembla, estalla y desaparece; de donde estaba sale lo que ha tocado, grande, con chispas y
// rayos de luz (y debajo el premio de la meta de días seguidos, si la hay) y, al pulsar ¡GENIAL!, sus iconos vuelan a la barra de
// arriba (corazones, monedas y perlas), cuyas cifras cuentan hacia arriba. El vuelo es el del pase (ppPaseVuela, js/comun/pase/pase.js) y la
// barra, la de la victoria (ppVicBarra, js/comun/victoria/victoria-panel.js). Es la de los días seguidos (js/comun/pase/regalo.js). Con «reducir movimiento» en el móvil no tiembla ni vuela: sale el premio y se cierra. Estilo: css/regalo.css.
'use strict';
// cuánto dura cada parte (ms; `mira`, lo que se queda abierta al llegar el último icono, para ver la cifra ya contada), cuántas copias
// de cada moneda o perla salen volando (un chorro, como en el boceto) y las chispas del estallido (cuántas y sus colores)
const PP_RG_ANIMA = Object.freeze({ tiembla: 650, estalla: 280, mira: 700, copias: 5, chispas: 14, colores: Object.freeze(['#ffc93c', '#ff5fa8', '#7fe0b0', '#9fdcff']) });
const ppRegaloQuieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// los iconos que vuelan: de monedas y perlas, `copias` cada uno; lo demás (ayudas, corazones infinitos), una vez
function ppRegaloVuelan(iconos, copias = PP_RG_ANIMA.copias) {
  return iconos.flatMap(i => (i.dataset.i === 'i-moneda' || i.dataset.i === 'i-perla' ? Array(copias).fill(i) : [i]));
}
// las chispas del estallido: salen del centro en círculo, a tres distancias (css/regalo.css las mueve con --dx y --dy)
function ppRegaloChispasHtml(n = PP_RG_ANIMA.chispas) {
  return Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, r = 90 + (i % 3) * 26, c = PP_RG_ANIMA.colores[i % PP_RG_ANIMA.colores.length];
    return `<i class="pp-rg-chispa" style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;background:${c}"></i>`;
  }).join('');
}
// la ventana de lo que ha tocado: sin caja (ya ha estallado), el premio `premioHtml` grande en el centro con chispas y rayos, y debajo
// `extra` (la frase de los días seguidos y la meta)
function ppRegaloTomaHtml(premioHtml, extra) {
  return `<h2>${tr('¡Toma!')}</h2><div class="pp-rg-halo">${ppRegaloChispasHtml()}<div class="pp-rg-premio pp-rg-grande">${premioHtml}</div></div>${extra}`;
}
// la caja de la ventana del regalo tiembla y estalla; después sale lo que ha tocado. `html` es esa ventana, `antes` lo que tenías
// (monedas y perlas) antes de recibirlo, para que la barra de arriba cuente desde ahí
function ppRegaloAnimaAbre(html, antes) {
  const halo = $pp('#pp-tarjeta .pp-rg-halo'), abrir = $pp('#pp-tarjeta > .pp-btn');
  if (abrir) abrir.disabled = true;
  if (!halo || ppRegaloQuieto()) { ppRegaloToma(html, antes); return; }
  halo.classList.add('pp-rg-tiembla');
  setTimeout(() => { halo.classList.add('pp-rg-estalla'); play('ppPop'); }, PP_RG_ANIMA.tiembla);
  setTimeout(() => ppRegaloToma(html, antes, halo), PP_RG_ANIMA.tiembla + PP_RG_ANIMA.estalla);
}
// la ventana de lo que ha tocado, con la barra de arriba. Si mientras temblaba la cerraste o abriste otra (ya no está la caja que
// temblaba, `halo`), no se vuelve a abrir ni tapa la otra: el premio ya es tuyo
function ppRegaloToma(html, antes, halo) {
  ppPintaLateral();
  if ($pp('#pp-modal').hidden || (halo && !halo.isConnected)) return;
  play('ppVictoria'); ppVibra([20, 30, 20]);
  ppVicBarra(antes.monedas);
  const t = ppAbre(html);
  t.classList.add('pp-rg-toma');
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => ppRegaloVuela(t, antes)));
}
// ¡GENIAL!: los iconos del premio y de la meta vuelan a la barra y, al llegar el último, se cierra
function ppRegaloVuela(t, antes) {
  const boton = t.querySelector('.pp-btn');
  if (boton) boton.disabled = true;
  if (ppRegaloQuieto()) { ppCierra(); return; }
  const iconos = [...t.querySelectorAll('.pp-rg-premio .pp-ico, .pp-rg-logro .pp-ico')];
  ppPaseVuela(ppRegaloVuelan(iconos), antes, () => setTimeout(ppCierra, PP_RG_ANIMA.mira));   // copia los iconos antes de que se apaguen los de la ventana
  t.querySelectorAll('.pp-rg-premio, .pp-rg-logro .pp-premios').forEach(e => e.classList.add('pp-rg-se-va'));
}

;
// Fans of Pop · PASE NUEVO, lo del juego (tarea #165, ADR 165): siempre activo (su flag se retiró el 01-12-2026). Puntos por todo
// el juego (niveles nuevos y repetidos, duelos, tickets de la Feria y 3 misiones diarias con RETOSL de core), tema del mes, Pase dorado y
// Dorado+, y escalones extra tras el 60. Las reglas son PP_PASE_R (js/comun/pase/pase-reglas.js) y los temas PP_PASE_TEMAS (js/comun/pase/pase-temas.js);
// la pantalla, js/comun/pase/pase-pantalla.js. Los puntos nuevos van en SAVE.pase.p2 (los de antes, SAVE.pase.puntos, solo se pasan a la escala nueva la primera vez).
'use strict';
// los puntos nuevos de esta temporada (la primera vez, los del pase de siempre pasados a la escala nueva, sin perder escalón)
function ppPasePuntos() {
  const P = ppPaseAlDia();
  if (typeof P.p2 !== 'number') { P.p2 = PP_PASE_R.desdeViejos(P.puntos); P.extra = 0; }
  return P.p2;
}
const ppPaseTema = () => PP_PASE_TEMAS.de(ppPaseAlDia().t);
// los puntos ganados jugando hoy (para el tope diario)
function ppPaseHoy() {
  const P = ppPaseAlDia();
  if (!P.hoy || P.hoy.dia !== ppHoy()) P.hoy = { dia: ppHoy(), n: 0 };
  return P.hoy;
}
// suma n puntos ganados jugando (con el tope del día: PP_PASE_R.conTope); devuelve { n, sube, escalon, tope }
function ppPaseSumaJugando(n) {
  const H = ppPaseHoy(), m = PP_PASE_R.conTope(H.n, n);
  H.n += m;
  return { ...ppPaseSuma(m), tope: m < n };
}
// suma n puntos; devuelve { n, sube, escalon } (sube: escalones nuevos, también los extra)
function ppPaseSuma(n) {
  const P = ppPaseAlDia(), r = PP_PASE_R.suma(ppPasePuntos(), n);
  P.p2 = r.puntos; ppGuarda();
  return { n, sube: r.sube, escalon: PP_PASE_R.escalon(r.puntos) + PP_PASE_R.extras(r.puntos) };
}
// el premio de un escalón con el tema del mes; el compañero (la Suricata y la Luciérnaga en el 15, el del mes en el 60) (js/comun/coleccion/coleccion-juego.js)
function ppPremioPaseNuevo(k, premium) {
  const base = premium ? PP_PASE_R.dorado(k, ppPaseTema(), !!PP_MODOS.pide('raid', 'disponible')) : PP_PASE_R.gratis(k);
  const comp = base.companero || (k === 15 ? PP_COLE.delPase(k, premium) : null);
  const { companero, ...resto } = base;
  return comp ? { ...resto, companero: comp } : resto;
}
/* ---------- escalones extra (tras el 60) ---------- */
function ppPaseExtrasListos() {
  const n = PP_PASE_R.extrasListos(ppPasePuntos(), ppPaseAlDia().extra || 0);
  return Array.from({ length: n }, () => ({ extra: true }));
}
function ppPaseEntregaExtra() {
  const P = ppPaseAlDia(); P.extra = (P.extra || 0) + 1;
  ppDaPremio(PP_PASE_R.premioExtra(P.premium), { motivo: 'pase', clave: PP_PASE_R.claveExtra(P.t, P.extra) });
}
/* ---------- de dónde salen los puntos ---------- */
// una victoria en un nivel (nueva o repetida) y sus tickets de la Feria (js/comun/partida/partida.js, ppSalaHecha).
function ppPaseGana(nuevo, estrellas, tickets) {
  ppPaseMision('nivel'); if (!nuevo) ppPaseMision('repetido'); if (estrellas === 3) ppPaseMision('tres');
  return ppPaseSumaJugando(PP_PASE_R.deNivel(nuevo, estrellas, tickets));
}
// un duelo ganado (contra el CEO o contra gente; js/modos/duelo/duelo.js)
function ppPaseDuelo() {
  ppPaseMision('duelo'); ppPaseSumaJugando(PP_PASE_R.CFG.puntos.duelo);
}
// misiones diarias: 3 al día de esta lista (las mismas para todo el mundo); cada una da 5 puntos al cobrarla. Se renuevan a medianoche
// del móvil (RETOSL). Pepins (tarea 375, 25-11-2026): metas pequeñas para lo que dan, sin «Gana 5» ni «3 estrellas en 2 niveles»
const PP_PASE_MIS_BASE = Object.freeze([
  { id: 'gana2', txt: 'Gana 2 niveles', goal: 2, ev: 'nivel', r: { puntos: 5 } },
  { id: 'gana3', txt: 'Gana 3 niveles', goal: 3, ev: 'nivel', r: { puntos: 5 } },
  { id: 'tres1', txt: 'Consigue 3 estrellas en un nivel', goal: 1, ev: 'tres', r: { puntos: 5 } },
  { id: 'duelo1', txt: 'Gana un duelo', goal: 1, ev: 'duelo', r: { puntos: 5 } },
  { id: 'repe1', txt: 'Vuelve a ganar un nivel que ya pasaste', goal: 1, ev: 'repetido', r: { puntos: 5 } },
]);
const PP_PASE_MIS_COMBO = Object.freeze([
  { id: 'combo4', txt: 'Haz un COMBO x4', goal: 1, ev: 'combo4', r: { puntos: 5 } },
  { id: 'combo3x3', txt: 'Haz 3 combos x3', goal: 3, ev: 'combo3', r: { puntos: 5 } },
]);
const PP_PASE_MIS = RETOSL.crear({
  save: () => { SAVE.paseMis = SAVE.paseMis || {}; return SAVE.paseMis; },
  guardar: () => ppGuarda(),
  pagar: r => ppPaseSuma(r.puntos),
  diarias: [...PP_PASE_MIS_BASE, ...PP_PASE_MIS_COMBO],   // con las dos de combos (js/comun/combos/combos.js, tarea 396)
  semanales: [], logros: [], nDiarias: 3, nSemanales: 0,
});
const ppPaseMision = ev => PP_PASE_MIS.evento(ev, 1);
/* ---------- comprar ---------- */
// el Pase dorado (4,99 €) o el Dorado+ (9,99 €, salta 10 escalones). La compra de verdad la entrega el servidor (ADR 362)
function ppPaseCompra(plus) {
  const C = PP_CFG.pase, nombre = plus ? tr('Pase dorado+') : tr('Pase dorado');
  const html = `<p>${plus ? tr('Todos los premios dorados y 10 escalones de golpe.') : tr('Todos los premios dorados de este mes.')}</p>`;
  ppCompraEuros(nombre, html, plus ? C.plus.id : C.id, () => { ppPaseDaCompra(plus); ppVentanaPaseOtraVez(); ppPintaLateral(); }, () => { ppVentanaPaseOtraVez(); ppPintaLateral(); });
}
// lo que da el pase comprado: el de prueba aquí y el de verdad al recogerlo del servidor (js/comun/tienda/compras-juego.js, ADR 362)
function ppPaseDaCompra(plus) {
  const P = ppPaseAlDia();
  if (P.premium && (P.plus || !plus)) return;   // ya lo tenía (dos ventanas de compra a la vez): no salta otra vez
  P.premium = true; P.plus = !!plus;
  ppPaseSuma(PP_PASE_R.deCompra(plus)); ppGuarda();
}
// la línea del pase en la ventana de victoria
function ppPaseLinea(T) {
  if (!T || !T.pase) return '';
  if (!T.pase.n && T.pase.tope) return `<div class="pp-gana-tk">${ppIcono('i-pase', 26, '#ffd64a')} ${tr('Pase: tope de hoy alcanzado. ¡Mañana más!')}</div>`;
  const sube = T.pase.sube > 0 ? ` · <b>${tr('¡Escalón {e}!', { e: T.pase.escalon })}</b>` : '';
  return `<div class="pp-gana-tk">${ppIcono('i-pase', 26, '#ffd64a')} ${tr('+{n} para el Pase de Pop', { n: T.pase.n })}${sube}</div>`;
}

;
// Fans of Pop · COMPRAS RECOGIDAS (dominio; tareas 242 y 244, ADR 362): qué cambia en la partida con lo que devuelve `pop_recoger`
// (servidor/270). Las perlas no van aquí: el servidor ya las ha sumado al monedero y llegan con el saldo.
// · junta(entregas, temporada, tengo): de la lista [{ compra, tipo: 'dar'|'quitar', premio }] saca un solo cambio, sin las que la partida
//   ya tiene (`tengo`, claves 'compra:tipo'): { n, ids, premio: { ayudas, infinitas }, ofertas, bandejas, pase: null|'oro'|'plus', hucha,
//   quita: { pase: null|'todo'|'plus', bandejas } }. `ids` son las claves nuevas, para apuntarlas en la partida.
//   El pase solo cuenta si es el de esta temporada: el de otro mes ya caducó (darlo regalaría el de este mes) y no está en la partida.
// · clave(entrega): 'compra:tipo'.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que llega mal escrito se ignora.
'use strict';
const PP_COMPRAS_R = Object.freeze((() => {
  const entero = n => (Number.isInteger(n) && n > 0 ? n : 0);
  const texto = t => (typeof t === 'string' && /^[a-z0-9_]{1,30}$/.test(t) ? t : '');
  const VACIO = () => ({ n: 0, ids: [], premio: { ayudas: {}, infinitas: 0 }, ofertas: [], bandejas: [], pase: null, hucha: false, quita: { pase: null, bandejas: [] } });
  function suma(c, p, temporada) {
    for (const k in (p.ayudas && typeof p.ayudas === 'object') ? p.ayudas : {}) {
      if (texto(k) && entero(p.ayudas[k])) c.premio.ayudas[k] = (c.premio.ayudas[k] || 0) + p.ayudas[k];
    }
    c.premio.infinitas += entero(p.infinitas);
    if (texto(p.oferta)) c.ofertas.push(p.oferta);
    if (texto(p.bandeja)) c.bandejas.push(p.bandeja);
    if (p.t === temporada && (p.pase === 'plus' || (p.pase === 'oro' && c.pase !== 'plus'))) c.pase = p.pase;
    if (p.hucha) c.hucha = true;
  }
  function resta(c, p, temporada) {
    if ((p.pase === 'oro' || p.pase === 'plus') && p.t === temporada) c.quita.pase = p.queda === 'oro' && c.quita.pase !== 'todo' ? 'plus' : 'todo';
    if (texto(p.bandeja)) c.quita.bandejas.push(p.bandeja);
  }
  const clave = e => `${e.compra}:${e.tipo}`;
  function junta(entregas, temporada, tengo = []) {
    const c = VACIO(), ya = new Set(Array.isArray(tengo) ? tengo : []);
    for (const e of Array.isArray(entregas) ? entregas : []) {
      const p = e && e.premio && typeof e.premio === 'object' ? e.premio : null;
      if (!p || (e.tipo !== 'dar' && e.tipo !== 'quitar') || typeof e.compra !== 'string' || ya.has(clave(e))) continue;
      if (e.tipo === 'dar') suma(c, p, temporada); else resta(c, p, temporada);
      c.n++; c.ids.push(clave(e)); ya.add(clave(e));
    }
    return c;
  }
  return { junta, clave };
})());
if (typeof module !== 'undefined') module.exports = PP_COMPRAS_R;

;
// Fans of Pop · RECOGER LO COMPRADO (aplicación; tareas 242 y 244, ADR 362): lo comprado con dinero real que no son perlas (ayudas,
// corazones infinitos, ofertas, bandejas, el pase y la hucha) lo deja el servidor por recoger (servidor/270) y aquí pasa a la partida.
// · ppRecogeCompras(): pide `pop_recoger` (con la hucha de este móvil y las entregas que la partida ya tiene, SAVE.comprasRecogidas) y
//   aplica lo que llega con las reglas de PP_COMPRAS_R (js/comun/tienda/compras-reglas.js). Si la partida se cambia por la de la nube y
//   pierde algo, la siguiente vez se vuelve a recoger. Sin cuenta o sin red no hace nada. Devuelve una promesa; una llamada mientras otra
//   está en marcha espera a esa y pide otra vez (por si llegó una compra nueva entretanto).
// · Se llama al volver de cada compra de verdad (gancho 'compra' de core, también la del probador y la que se entrega al abrir la app)
//   y al arrancar el juego, por si algo quedó a medias.
'use strict';
let ppRecogiendo = null, ppRecogeOtra = null;
function ppRecogeCompras() {
  if (ppRecogiendo) return ppRecogeOtra || (ppRecogeOtra = ppRecogiendo.then(() => { ppRecogeOtra = null; return ppRecogeCompras(); }));
  if (typeof CUENTA === 'undefined' || !CUENTA.activa || !CUENTA.usuario || navigator.onLine === false) return Promise.resolve(false);
  const tengo = Array.isArray(SAVE.comprasRecogidas) ? SAVE.comprasRecogidas : [];
  ppRecogiendo = CUENTA.rpc('pop_recoger', { p_hucha: Math.max(0, Math.floor(SAVE.hucha || 0)), p_tengo: tengo })
    .then(r => { ppAplicaCompras(r); return true; })
    .catch(e => { console.warn('Pop: no se han podido recoger las compras', e); return false; })
    .finally(() => { ppRecogiendo = null; });
  return ppRecogiendo;
}
function ppAplicaCompras(r) {
  const c = PP_COMPRAS_R.junta(r && r.entregas, ppTemporada(), SAVE.comprasRecogidas);
  if (c.n) {
    ppDaPremio(c.premio);   // sin perlas: las suma el servidor y llegan con el saldo
    if (c.ofertas.length) SAVE.compras = Object.assign(SAVE.compras || {}, ...c.ofertas.map(k => ({ [k]: true })));
    if (c.bandejas.length) { SAVE.bandejas = Object.assign(SAVE.bandejas || {}, ...c.bandejas.map(b => ({ [b]: true }))); SAVE.bandeja = c.bandejas[c.bandejas.length - 1]; }
    if (c.pase) ppPaseDaCompra(c.pase === 'plus');
    if (c.hucha) SAVE.hucha = 0;
    ppQuitaDevuelto(c.quita);
    SAVE.comprasRecogidas = [...(Array.isArray(SAVE.comprasRecogidas) ? SAVE.comprasRecogidas : []), ...c.ids];
    ppGuarda();
    if (typeof ppRefrescaTodo === 'function') ppRefrescaTodo();
  }
  PP_SRV.arranca();   // el saldo de perlas al día (las de la compra y, si hubo devolución, la deuda)
}
// lo devuelto a Google que ya se había recogido: el pase de este mes (o solo el +, si el dorado sigue pagado) y las bandejas (ADR 362)
function ppQuitaDevuelto(q) {
  if (q.pase) { const P = ppPaseAlDia(); P.plus = false; if (q.pase === 'todo') P.premium = false; }
  for (const b of q.bandejas) {
    if (SAVE.bandejas) delete SAVE.bandejas[b];
    if (SAVE.bandeja === b) delete SAVE.bandeja;   // vuelve la de serie (ppBandejaActual)
  }
}
if (typeof hook === 'function') hook('compra', () => { ppRecogeCompras(); });

;
// Fans of Pop · INFINITOS DE PROBADOR en la partida (aplicación; tarea 118, ADR 380): las reglas, en js/comun/tienda/probador-reglas.js (PP_PROBADOR); la lista de
// códigos que la cuenta canjeó y siguen encendidos, de core (CODIGOS.consulta, core/js/sistema/codigos.js).
// · ppProbadorRevisa(): pregunta al servidor y guarda SAVE.infinitasProbador (hasta cuándo valen). SOLO si el servidor contestó: sin cuenta, de invitado o sin red
//   no se toca la marca, y así los infinitos siguen valiendo sin conexión hasta que se acaban sus 48 horas. Devuelve una promesa de true si se guardó.
//   Se llama al arrancar el juego (js/principal.js) y tras canjear un código (js/comun/tienda/codigos-pantalla.js); una llamada mientras otra está en marcha la espera y pregunta otra vez.
// · Si la marca cambia, se concilia lo comprado (monedero.js, ppInfinitasConcilia) y se repinta lo que muestre los corazones.
'use strict';
let ppProbadorEnMarcha = null, ppProbadorOtra = null;
function ppProbadorRevisa() {
  // con una pregunta en marcha, se espera y se pregunta otra vez: su respuesta puede ser de antes de canjear el código
  if (ppProbadorEnMarcha) return ppProbadorOtra || (ppProbadorOtra = ppProbadorEnMarcha.then(() => { ppProbadorOtra = null; return ppProbadorRevisa(); }));
  ppProbadorEnMarcha = CODIGOS.consulta('pop')
    .then(r => {
      if (!r.ok) return false;
      SAVE.infinitasProbador = PP_PROBADOR.hasta(r.lista, Date.now());
      ppInfinitasConcilia(); ppGuarda();
      if (typeof ppRefrescaTodo === 'function') ppRefrescaTodo();
      return true;
    })
    .catch(e => { console.warn('Pop: no se han podido revisar los infinitos de probador', e); return false; })
    .finally(() => { ppProbadorEnMarcha = null; });
  return ppProbadorEnMarcha;
}

;
// Fans of Pop · CÓDIGO REGALO: la ventana (tarea 118, ADR 380). Se abre desde OPCIONES → CUENTA → CÓDIGO REGALO (js/comun/pantallas/opciones-pantalla.js).
// El canje lo hace core (CODIGOS.canjear, core/js/sistema/codigos.js) y lo da el servidor (servidor/291 y 292); aquí solo se pinta:
// · un campo para el código (se limpia mientras se escribe), CANJEAR y un aviso con el error en español (CODIGOS.textoError, traducido con tr());
// · un invitado no canjea: se le explica y se le lleva a crear la cuenta con la ventana de core (window.pedirCuenta); al volver con la cuenta lista
//   se abre otra vez esta ventana (hook 'cuenta-vuelta');
// · al canjear bien: lo recibido con los iconos de Pop (perlas, regalo del perfil, infinitos de probador), el sonido y el texto flotante de premio de siempre,
//   el saldo de perlas al día (PP_SRV.arranca) y, si hay infinitos de probador, su revisión (ppProbadorRevisa, js/comun/tienda/probador-juego.js).
// (un error del servidor deja el aviso en rojo; un campo sin escribir no llama al servidor: CODIGOS.canjear contesta «vacio».)
// Tests en tests/pop/comun/tienda/codigos-pantalla.test.mjs.
'use strict';
const PP_CODIGO_JUEGO = 'pop';
// lo recibido, en HTML: `r` es el resultado de CODIGOS.canjear ({ premio, dado })
function ppCodigoDadoHtml(r) {
  const dado = r.dado || {}, premio = r.premio || {}, h = [];
  if (dado.gemas > 0) h.push(`<p class="pp-premio">${ppPerlasHtml(dado.gemas, 36)}</p>`);
  const nuevos = Array.isArray(dado.articulos) ? dado.articulos.length : 0, repetidos = Array.isArray(dado.repetidos) ? dado.repetidos.length : 0;
  if (nuevos) h.push(`<p class="pp-sub"><b>${nuevos > 1 ? tr('{n} regalos para tu perfil', { n: nuevos }) : tr('Regalo para tu perfil')}</b></p>`);
  if (repetidos) h.push(`<p class="pp-sub">${tr('Ya tenías este regalo.')}</p>`);
  if (premio.infinitos_probador === true) h.push(`<div class="pp-cofre">${ppIcono('i-infinito', 72, '#ff4a6a')}</div><p class="pp-sub"><b>${tr('Corazones infinitos hasta el lanzamiento')}</b></p>`);
  return `<div class="pp-cod-dado">${h.join('')}</div>`;
}
// un invitado: explicación y el camino a crear la cuenta
function ppCodigoInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CODIGOS.textoError('invitado')); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CODIGOS.textoError('invitado'), 'pop-codigo'); }));
}
const ppCodigoEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
let ppCodigoOcupado = false;
// lo que pasa al contestar el servidor: error al aviso, o lo recibido en la ventana
function ppCodigoResultado(t, r, aviso, campo, caja) {
  if (!r.ok) {
    play('deny');
    if (r.error === 'invitado') { t.innerHTML = `<h2>${tr('Código regalo')}</h2>`; ppBotonVolver(t, ppOpciones, { tema: 'opciones' }); ppCodigoInvitado(t); return; }
    if (r.error === 'ya_usado') ppProbadorRevisa();   // por si el canje de antes sí llegó al servidor y la respuesta se perdió
    aviso.textContent = tr(CODIGOS.textoError(r.error)); aviso.classList.add('malo'); return;
  }
  play('ppPremio'); ppFlota(tr('¡Código canjeado!'), null, 'bajo', '#4fc964');
  campo.value = ''; aviso.textContent = ''; aviso.classList.remove('malo');
  caja.innerHTML = ppCodigoDadoHtml(r);
  PP_SRV.arranca();   // el saldo de perlas (y lo del perfil) al día
  if (r.premio && r.premio.infinitos_probador === true) ppProbadorRevisa();   // enciende los infinitos y repinta los corazones
}
async function ppCodigoCanjea(t, campo, aviso, boton, caja) {
  if (ppCodigoOcupado) return;
  ppCodigoOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…'); caja.innerHTML = '';
  try { ppCodigoResultado(t, await CODIGOS.canjear(PP_CODIGO_JUEGO, campo.value), aviso, campo, caja); }
  finally { ppCodigoOcupado = false; boton.disabled = false; }
}
// abre la ventana; `texto`: un código ya escrito (al volver de crear la cuenta no hace falta)
function ppCodigoAbre(texto = '') {
  const t = ppAbre(`<h2>${tr('Código regalo')}</h2>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
  if (ppCodigoEsInvitado()) { ppCodigoInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub'; sub.textContent = tr('Escribe aquí el código que has visto en nuestras redes.'); t.appendChild(sub);
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-codigo'; campo.maxLength = CODIGOS.MAX; campo.value = CODIGOS.limpio(texto);
  campo.autocomplete = 'off'; campo.spellcheck = false; campo.setAttribute('autocapitalize', 'characters'); campo.setAttribute('aria-label', tr('Código regalo'));
  const aviso = document.createElement('p'); aviso.className = 'pp-cod-aviso'; aviso.setAttribute('role', 'status');
  const caja = document.createElement('div');   // lo recibido
  const boton = ppBoton(tr('CANJEAR'), 'pp-btn', () => ppCodigoCanjea(t, campo, aviso, boton, caja));
  campo.oninput = () => { const v = CODIGOS.limpio(campo.value); if (v !== campo.value) campo.value = v; if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(campo, aviso, caja, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
hook('cuenta-vuelta', d => { if (d === 'pop-codigo') setTimeout(() => ppCodigoAbre(), 1500); });

;
// Fans of Pop · LOS RETOS DEL MUNDO (dominio puro; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026). Cada mundo trae 3 retos
// (js/comun/retos/retos-datos.js); al cumplir los 3, su sello va al pasaporte. Aquí solo se cuenta: sin SAVE, reloj, azar ni DOM.
// Un reto es { tipo, n, ... } y su avance { v, act, ls }: `v` lo logrado (cuenta o récord), `act` la racha que va, `ls` los niveles ya contados.
// Los sucesos (los manda js/comun/retos/retos-juego.js): toque { pops, grietas, tunel } (los tipos especiales de lo reventado y lo resquebrajado;
// `tunel` = { fila, columna }, cuántos pops han cruzado el túnel de la región 3 por una fila o por una columna; `agujero`, cuántos han salido
// por el agujero gemelo de la región 4),
// combo3, pierde (un corazón perdido) y gana { dif, l, jefe, estrellas, sobra, ayudas, intento, tipos }.
'use strict';
const PP_RETOS_R = (() => {
  const f = Object.freeze;
  const cuenta = (p, k = 1) => f({ ...p, v: p.v + k });
  const nivelNuevo = (p, l) => (p.ls.includes(l) ? p : f({ ...p, v: p.v + 1, ls: f([...p.ls, l]) }));
  const marca = p => f({ ...p, v: 1 });
  const deTipo = (lista, esp) => lista.filter(t => esp.includes(t)).length;
  // los pops que han cruzado el túnel en un toque: los de su `via` ('fila' o 'columna') o, sin ella, todos
  const cruces = (t, via) => (!t ? 0 : via ? t[via] || 0 : (t.fila || 0) + (t.columna || 0));
  const normal = e => e.dif === 0;
  // lo que hace cada tipo de reto con cada suceso; si no le toca, devuelve el avance tal cual
  const TIPOS = f({
    estrellas: (p, e) => (e.k === 'gana' && normal(e) && !e.jefe && e.estrellas === 3 ? nivelNuevo(p, e.l) : p),
    seguidos: (p, e, r) => {
      if (e.k === 'pierde') return f({ ...p, act: 0 });
      if (e.k !== 'gana') return p;
      const act = p.act + 1;
      return f({ ...p, act, v: Math.min(r.n, Math.max(p.v, act)) });
    },
    sobra: (p, e, r) => (e.k === 'gana' && !e.jefe && e.sobra >= r.sobra ? marca(p) : p),
    sinAyudas: (p, e) => (e.k === 'gana' && !e.jefe && !e.ayudas ? cuenta(p) : p),
    combos: (p, e) => (e.k === 'combo3' ? cuenta(p) : p),
    pop: (p, e, r) => (e.k === 'toque' ? cuenta(p, deTipo(e.pops, r.esp)) : p),
    nata: (p, e) => (e.k === 'toque' ? cuenta(p, e.grietas.length) : p),
    tunel: (p, e, r) => (e.k === 'toque' && cruces(e.tunel, r.via) > 0 ? cuenta(p, cruces(e.tunel, r.via)) : p),
    agujero: (p, e) => (e.k === 'toque' && e.agujero > 0 ? cuenta(p, e.agujero) : p),
    distintos: (p, e, r) => (e.k === 'gana' && e.tipos.length >= r.n ? f({ ...p, v: r.n }) : p),
    dificiles: (p, e) => (e.k === 'gana' && e.dif === 1 ? nivelNuevo(p, e.l) : p),
    pesadilla: (p, e) => (e.k === 'gana' && e.dif === 2 ? nivelNuevo(p, e.l) : p),
    difNivel: (p, e, r) => (e.k === 'gana' && e.dif === 1 && e.l === r.l ? marca(p) : p),
    jefe3: (p, e) => (e.k === 'gana' && normal(e) && e.jefe && e.estrellas === 3 ? marca(p) : p),
    jefePrimera: (p, e) => (e.k === 'gana' && normal(e) && e.jefe && e.intento === 1 ? marca(p) : p),
  });
  const TIPOS_SI_NO = f(['sobra', 'difNivel', 'jefe3', 'jefePrimera']);
  // cuánto pide un reto: los de sí o no, 1
  const meta = r => (TIPOS_SI_NO.includes(r.tipo) ? 1 : r.n);
  const vacio = () => f({ v: 0, act: 0, ls: f([]) });
  const hecho = (r, p) => !!p && p.v >= meta(r);
  // ¿el reto existe y está bien escrito? (los datos se comprueban con esto en los tests)
  const valido = r => !!r && typeof TIPOS[r.tipo] === 'function' && (TIPOS_SI_NO.includes(r.tipo) || (Number.isInteger(r.n) && r.n > 0))
    && (r.via === undefined || r.via === 'fila' || r.via === 'columna');
  // un suceso sobre los 3 retos de un mundo: el avance nuevo y los índices de los que se acaban de cumplir
  function aplica(retos, avance, e) {
    const nuevo = [], cumplidos = [];
    retos.forEach((r, k) => {
      const antes = avance[k] || vacio();
      const p = hecho(r, antes) ? antes : TIPOS[r.tipo](antes, e, r);
      if (!hecho(r, antes) && hecho(r, p)) cumplidos.push(k);
      nuevo.push(p);
    });
    return f({ avance: f(nuevo), cumplidos: f(cumplidos) });
  }
  // el sello: los 3 retos cumplidos
  const sello = (retos, avance) => retos.length > 0 && retos.every((r, k) => hecho(r, avance[k]));
  // cuánto lleva un reto, para la barra: { v, meta } con v sin pasarse de la meta
  const barra = (r, p) => f({ v: Math.min(meta(r), p ? p.v : 0), meta: meta(r) });
  // los sellos de una región (sus mundos, por índice) y si está completa
  const pasaporte = (mundos, sellos) => f({ llevas: mundos.filter(m => sellos[m]).length, total: mundos.length, completo: mundos.length > 0 && mundos.every(m => sellos[m]) });
  return f({ TIPOS: f(Object.keys(TIPOS)), aplica, hecho, meta, sello, barra, valido, vacio, pasaporte });
})();
if (typeof module !== 'undefined') module.exports = PP_RETOS_R;

;
// Fans of Pop · LOS 3 RETOS DE CADA MUNDO Y SU SELLO (solo datos; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En cada mundo, uno fácil del camino normal, uno del truco o la burbuja de ese mundo y
// uno duro (difícil, pesadilla o el jefe). Los tipos y lo que cuentan, en js/comun/retos/retos-reglas.js. `txt` va con {n} y pasa por tr().
// Sello: el dibujo de su mundo que Yoshi ya hizo (una cosita que flota en la región 1, un adorno del camino en la 2) y el color de su aro.
// Premio del pasaporte (los 10 sellos de una región): un marco y un fondo del perfil que no se venden (js/comun/coleccion/perfil-catalogo.js).
'use strict';
const PP_RETOS_DATOS = (() => {
  const f = Object.freeze;
  const r = (tipo, n, txt, mas) => f({ tipo, n, txt, ...mas });
  const est = n => r('estrellas', n, '3 estrellas en {n} niveles');
  const seg = n => r('seguidos', n, '{n} niveles seguidos sin perder corazón');
  const sobra = n => r('sobra', 1, 'Pasa un nivel con {n} toques de sobra', { sobra: n, cifra: n });
  const sinA = n => r('sinAyudas', n, '{n} niveles sin usar ayudas');
  const combos = n => r('combos', n, 'Haz {n} combos x3');
  const pop = (n, esp, txt) => r('pop', n, txt, { esp: f(esp) });
  const dif = n => r('dificiles', n, 'Gana {n} niveles difíciles del mundo');
  const pes = n => r('pesadilla', n, 'Completa {n} niveles de pesadilla');
  const difN = l => r('difNivel', 1, 'Gana el difícil del nivel {n}', { l, cifra: l });
  const jefe3 = () => r('jefe3', 1, 'Gana al jefe con 3 estrellas');
  const jefe1 = txt => r('jefePrimera', 1, txt || 'Gana al jefe a la primera');
  // región 3: los pops que cruzan el túnel (`via`: solo los de las filas o solo los de las columnas; sin ella, todos)
  const tunel = (n, txt, via) => r('tunel', n, txt || 'Haz pop en {n} burbujas al otro lado del túnel', via ? { via } : {});
  // región 4: los pops que salen por el otro agujero gemelo (la cruz que entra por uno y sale por el otro)
  const agujero = n => r('agujero', n, 'Haz pop en {n} burbujas al otro lado de un agujero');
  const planetas = n => r('pop', n, 'Haz pop en {n} planetas', { esp: f([13]) });
  // región 5: las burbujas gigantes reventadas
  const gigantes = n => r('pop', n, 'Haz pop en {n} burbujas gigantes', { esp: f([16]) });
  // los tipos de burbuja especial (PP_ESP, js/comun/mundos/niveles.js): 1 hielo, 2 concha, 3 cohete, 4 burbujeante, 5 pétalo, 6 a 11 aspas, 12 moneda,
  // 13 planeta
  const ASPAS = [6, 7, 8, 9, 10, 11];
  const MUNDOS = f([
    // región 1, Dulce Hogar
    { sello: 'f-mariposa-y', color: '#f2a41f', retos: [est(5), combos(2), dif(2)] },
    { sello: 'f-cupcake', color: '#ef6f9a', retos: [seg(4), r('nata', 20, 'Quita la nata a {n} burbujas'), jefe3()] },
    { sello: 'f-helado', color: '#45a9f0', retos: [sobra(2), pop(15, [1], 'Haz pop en {n} burbujas de hielo'), difN(10)] },
    { sello: 'f-estrellamar', color: '#ff9f45', retos: [sinA(4), pop(15, [2], 'Haz pop en {n} conchas'), pes(2)] },
    { sello: 'f-algodon', color: '#e2394f', retos: [est(8), r('nata', 30, 'Da {n} golpes a burbujas con nata o cereza'), jefe1()] },
    { sello: 'f-unicornio', color: '#2fa7c9', retos: [seg(5), r('nata', 40, 'Da {n} golpes a burbujas con nata o cereza'), pes(3)] },
    { sello: 'f-seta', color: '#3fb57a', retos: [sobra(2), pop(10, [3], 'Haz pop en {n} cohetes'), difN(15)] },
    { sello: 'f-tortuga', color: '#1f86c9', retos: [sinA(5), pop(10, [4], 'Haz pop en {n} burbujeantes'), jefe3()] },
    { sello: 'f-farolillo', color: '#ef4f7b', retos: [est(10), pop(10, [5], 'Haz pop en {n} pétalos'), pes(4)] },
    { sello: 'f-planeta', color: '#5a6fd6', retos: [seg(6), r('distintos', 3, 'Usa {n} especiales distintos en un mismo nivel'), jefe1('Gana al CEO a la primera')] },
    // región 2, Valle Arcoíris
    { sello: 'cm-prado-adorno-1', color: '#f2a41f', retos: [est(8), pop(12, [6], 'Haz pop en {n} aspas'), dif(3)] },
    { sello: 'cm-molinos-adorno-1', color: '#e0533f', retos: [seg(5), pop(10, [6], 'Rompe {n} aspas dobles'), jefe3()] },
    { sello: 'cm-lago-adorno-1', color: '#3fb57a', retos: [sobra(2), pop(8, [7], 'Descongela {n} aspas de hielo'), pes(3)] },
    { sello: 'cm-huerto-adorno-1', color: '#e2394f', retos: [sinA(4), pop(10, [8], 'Haz pop en {n} aspas grandes'), difN(10)] },
    { sello: 'cm-girasoles-adorno-1', color: '#f0a400', retos: [est(10), pop(8, [9], 'Haz pop en {n} aspas largas'), jefe1()] },
    { sello: 'cm-colmena-adorno-1', color: '#d88a00', retos: [combos(3), pop(8, [10, 11], 'Haz pop en {n} camaleonas'), pes(4)] },
    { sello: 'cm-puente-adorno-1', color: '#b07a4a', retos: [sobra(3), pop(15, [4], 'Haz pop en {n} burbujeantes'), difN(15)] },
    { sello: 'cm-mirador-adorno-1', color: '#ef6f9a', retos: [sinA(5), pop(10, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'cm-lavanda-adorno-1', color: '#8a5cd6', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'cm-cascada-adorno-1', color: '#2fa7c9', retos: [seg(6), pop(20, ASPAS, 'Haz pop en {n} aspas de cualquier tipo'), jefe1('Gana al jefazo sin perder un asalto')] },
    // región 3, Mundo Píxel (tarea 717; boceto aprobado por Pepins el 08-12-2026). El reto del medio es del túnel o de lo nuevo de su mundo.
    // El Castillo no tiene monedas: su reto del medio es del túnel (el boceto pedía 10 monedas, que allí no salen)
    { sello: 'f-gema', color: '#2fa7c9', retos: [est(8), tunel(20), dif(3)] },
    { sello: 'f-tucan', color: '#3fb57a', retos: [seg(5), tunel(30), jefe3()] },
    { sello: 'f-cactus', color: '#f0a400', retos: [sobra(2), tunel(30, 'Haz pop en {n} burbujas por el túnel de arriba abajo', 'columna'), pes(3)] },
    { sello: 'f-dino', color: '#e0533f', retos: [sinA(4), tunel(40), difN(10)] },
    { sello: 'f-muneco', color: '#45a9f0', retos: [est(10), pop(5, [12], 'Coge {n} monedas píxel'), jefe1()] },
    { sello: 'f-loro', color: '#ff9f45', retos: [combos(3), pop(8, [12], 'Coge {n} monedas del tesoro'), pes(4)] },
    { sello: 'f-ositojuguete', color: '#ef6f9a', retos: [sobra(3), pop(10, [6], 'Haz pop en {n} aspas'), difN(15)] },
    { sello: 'f-libro', color: '#b07a4a', retos: [sinA(5), pop(12, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'f-joystick', color: '#e2394f', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-dragoncito', color: '#1f86c9', retos: [seg(6), tunel(50), jefe1('Gana al CEO rey sin perder un asalto')] },
    // región 4, Espacio Profundo (tarea 753; boceto aprobado por Pepins el 10-12-2026, «Todo como recomiendo»: retos de planetas y agujeros,
    // sello de una cosita de su camino y marco de estrellas). Planetas desde el 31; agujeros desde el 34; del 38 al 40, todo mezclado.
    { sello: 'f-nebulosa-planetita', color: '#ff8fc8', retos: [est(8), planetas(10), dif(3)] },
    { sello: 'f-anillos-planeta', color: '#ffb347', retos: [seg(5), planetas(20), jefe3()] },
    { sello: 'f-meteoritos-meteorito', color: '#e0533f', retos: [sobra(2), planetas(25), pes(3)] },
    { sello: 'f-estacion-astronauta', color: '#45a9f0', retos: [sinA(4), agujero(15), difN(10)] },
    { sello: 'f-cometa-cometa', color: '#7ec8ff', retos: [est(10), agujero(25), jefe1()] },
    { sello: 'f-asteroides-asteroide', color: '#ef6f9a', retos: [combos(3), agujero(30), pes(4)] },
    { sello: 'f-agujero-gemelas', color: '#3fcf98', retos: [sobra(3), agujero(40), difN(15)] },
    { sello: 'f-galaxia-espiral', color: '#ff6fae', retos: [sinA(5), pop(12, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'f-jardin-estrellas-florestrella', color: '#5fbf7a', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-portal-constelacion', color: '#f0a400', retos: [seg(6), agujero(50), jefe1('Gana al CEO del espacio sin perder un asalto')] },
    // región 5, Pueblo de las Estaciones (tarea 951): retos de la burbuja gigante
    { sello: 'f-nevada-guante', color: '#7ec8ff', retos: [est(8), gigantes(5), dif(3)] },
    { sello: 'f-chocolate-malvavisco', color: '#c98a5a', retos: [seg(5), gigantes(8), jefe3()] },
    { sello: 'f-relojes-pajaro', color: '#f2a41f', retos: [sobra(2), gigantes(10), pes(3)] },
    { sello: 'f-carrusel-caballo', color: '#ff6fae', retos: [sinA(4), gigantes(12), difN(10)] },
    { sello: 'f-te-tetera', color: '#5fbf7a', retos: [est(10), gigantes(14), jefe1()] },
    { sello: 'f-granja-gallina', color: '#e0533f', retos: [combos(3), gigantes(16), pes(4)] },
    { sello: 'f-otono-calabaza', color: '#ff9f45', retos: [sobra(3), gigantes(18), difN(15)] },
    { sello: 'f-luna-farol', color: '#5a6fd6', retos: [sinA(5), gigantes(20), jefe3()] },
    { sello: 'f-cometas-cometa', color: '#45a9f0', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-arbol-columpio', color: '#3fb57a', retos: [seg(6), gigantes(30), jefe1('Gana al CEO del árbol sin perder un asalto')] },
    // región 6, Mundo Fans Of (tarea 744): retos de siempre (sus mecánicas no tienen suceso propio); hielo y conchas, que salen en sus tableros
    { sello: 'f-colados-linterna', color: '#7ec8ff', retos: [est(8), combos(2), dif(3)] },
    { sello: 'f-archivo-sello', color: '#c98a5a', retos: [seg(5), pop(15, [1], 'Haz pop en {n} burbujas de hielo'), jefe3()] },
    { sello: 'f-chatarra-nave', color: '#8a5cd6', retos: [sobra(2), pop(15, [2], 'Haz pop en {n} conchas'), pes(3)] },
    { sello: 'f-altar-runa', color: '#ff9f45', retos: [sinA(4), pop(20, [1], 'Haz pop en {n} burbujas de hielo'), difN(10)] },
    { sello: 'f-circuito-kart', color: '#e0533f', retos: [est(10), combos(3), jefe1()] },
    { sello: 'f-horda-conejo', color: '#5fbf7a', retos: [seg(6), pop(20, [2], 'Haz pop en {n} conchas'), pes(4)] },
    { sello: 'f-cielo-isla', color: '#45a9f0', retos: [sobra(3), combos(4), difN(15)] },
    { sello: 'f-serpiente-manzana', color: '#3fb57a', retos: [sinA(5), pop(25, [1], 'Haz pop en {n} burbujas de hielo'), jefe3()] },
    { sello: 'f-laberinto-torre', color: '#5a6fd6', retos: [est(12), pop(25, [2], 'Haz pop en {n} conchas'), pes(5)] },
    { sello: 'f-jefazo-corona', color: '#f0a400', retos: [seg(6), combos(5), jefe1('Gana al CEO coronado sin perder un asalto')] },
  ]);
  // el premio de cada región completa: el id del logro (lo que mira el perfil) y lo que da
  const PREMIOS = f({
    1: f({ logro: 'pasaporte-r1', marco: 'dulce-hogar', fondo: 'postal-dulce-hogar' }),
    2: f({ logro: 'pasaporte-r2', marco: 'valle', fondo: 'postal-valle' }),
    3: f({ logro: 'pasaporte-r3', marco: 'pixel', fondo: 'postal-pixel' }),
    4: f({ logro: 'pasaporte-r4', marco: 'espacio-profundo', fondo: 'postal-espacio-profundo' }),
    5: f({ logro: 'pasaporte-r5', marco: 'estaciones', fondo: 'postal-estaciones' }),
    6: f({ logro: 'pasaporte-r6', marco: 'mundo-fans', fondo: 'postal-mundo-fans' }),
  });
  // los premios de cada reto y del sello (página de dinero y premios, elegida por Pepins el 25-11-2026)
  const PAGA = f({ reto: f({ monedas: 30, pase: 5 }), sello: f({ monedas: 60, repetido: 1 }) });
  return f({ MUNDOS, PREMIOS, PAGA });
})();

;
// Fans of Pop · LOS RETOS DEL MUNDO EN EL JUEGO (aplicación; tarea #152, nodo A12). Recoge los sucesos de la partida (toques, combos x3,
// corazones perdidos, victorias y ayudas), los pasa a las reglas (js/comun/retos/retos-reglas.js) con los 3 retos de su mundo
// (js/comun/retos/retos-datos.js), paga lo cumplido y, al cumplir los 3, pone el sello en el pasaporte. Lo guardado:
// SAVE.retos = { p: { mundo: [avance de cada reto] }, sellos: { mundo: true }, nuevo: mundo del último sello aún sin enseñar o null }.
// Abiertos para todos desde el 05-12-2026 (tarea 624). La vista, en js/comun/retos/retos-vista.js.
'use strict';
function ppRetosSave() {
  if (!SAVE.retos || typeof SAVE.retos !== 'object') SAVE.retos = { p: {}, sellos: {}, nuevo: null };
  return SAVE.retos;
}
// los datos del mundo m (índice de PP_MUNDOS) o null si no tiene retos
const ppRetosDe = m => (PP_MUNDOS[m] && PP_RETOS_DATOS.MUNDOS[m]) || null;
const ppRetosAvance = m => ppRetosSave().p[m] || [];
// el texto de un reto, ya traducido
const ppRetoTexto = r => tr(r.txt, { n: r.cifra || r.n });
// un suceso para el mundo m: cuenta, paga lo cumplido y mira el sello. `guarda` = false cuando quien llama guarda al final (varios mundos)
function ppRetosSuceso(m, e, guarda = true) {
  const D = ppRetosDe(m);
  if (!D) return;
  const S = ppRetosSave(), r = PP_RETOS_R.aplica(D.retos, ppRetosAvance(m), e);
  S.p[m] = r.avance;
  r.cumplidos.forEach(() => ppRetoPaga());
  if (!S.sellos[m] && PP_RETOS_R.sello(D.retos, r.avance)) ppRetosSello(m);
  if (guarda) ppGuarda();
}
// los puntos del pase van aparte del tope diario, como las misiones (página de premios del 25-11-2026)
function ppRetoPaga() {
  const P = PP_RETOS_DATOS.PAGA.reto;
  SAVE.monedas += P.monedas; ppPaseSuma(P.pase);
  ppRetosAviso(tr('¡Reto cumplido!') + ' · ' + tr('+{m} monedas', { m: P.monedas }), 'i-estrella');   // corto: el aviso va en una línea (el reto se ve en su ventana)
}
// el sello: monedas, un repetido de la página del álbum de su región (nunca uno nuevo) y queda para enseñarlo al volver al camino
function ppRetosSello(m) {
  const S = ppRetosSave(), P = PP_RETOS_DATOS.PAGA.sello, ids = ppRetosRepetibles(ppNumeroDeRegion(m));
  S.sellos[m] = true; S.nuevo = m;
  SAVE.monedas += P.monedas;
  if (ids.length) ppViaGana(ids[Math.floor(Math.random() * ids.length)]);
  else SAVE.monedas += PP_RETOS_DATOS.PAGA.reto.monedas;   // sin ninguno de esa página aún: unas monedas en su lugar
  ppRetosAviso(tr('¡Sello del mundo {n}!', { n: m + 1 }) + ' · ' + tr('+{m} monedas', { m: P.monedas }), PP_RETOS_DATOS.MUNDOS[m].sello);
}
// los compañeros que ya tienes de la página del álbum de la región (la 1, «Los de siempre»; la 2, «Valle Arcoíris»; la 3, «Mundo Píxel»;
// la 4, «Espacio Profundo»; la 5, «Pueblo de las Estaciones»; la 6, «Mundo Fans Of»)
const PP_RETOS_PAGINA = Object.freeze({ 1: 'siempre', 2: 'valle', 3: 'pixel', 4: 'espacio', 5: 'pueblo', 6: 'fans' });
function ppRetosRepetibles(region) {
  const pag = PP_RETOS_PAGINA[region], tiene = ppCole().tiene;
  return Object.keys(tiene).filter(id => PP_COMP.INFO[id] && PP_COMP.INFO[id].pag === pag);
}
// la ruta de un dibujo de img-liso/ (los sellos no van en la carga de dibujos: se piden al enseñarlos)
const ppRetosImg = k => ppDibujoRuta(k);
// el aviso flotante de lo cumplido (el mismo de los compañeros, css/companeros.css)
function ppRetosAviso(texto, img) {
  let caja = $pp('#pp-via-avisos');
  if (!caja) { caja = document.createElement('div'); caja.id = 'pp-via-avisos'; $pp('#pp-ui').appendChild(caja); }
  const el = document.createElement('div');
  el.className = 'pp-via-aviso pp-via-nuevo';
  el.innerHTML = `${img.startsWith('i-') ? ppIcono(img, 44) : `<img src="${ppRetosImg(img)}" width="44" height="44" alt="">`}<b>${ppEsc(texto)}</b>`;   // los sellos, con su dibujo de img-liso (no van en la carga)
  caja.appendChild(el);
  play('ppPremio');
  setTimeout(() => el.remove(), 3400);
}
/* ---------- los sucesos de la partida ---------- */
// un toque (ppTrasToque, js/comun/partida/toque.js): los tipos especiales reventados y los golpes a nata o cereza (las burbujas sin tipo
// especial que se resquebrajan: hielo, conchas y aspas dobles no cuentan); los tipos se apuntan en el nivel
function ppRetosToque(T, r, i = -1) {
  if (!T.d || T.d.mundo === undefined || T.d.practica) return;   // las prácticas guiadas no cuentan para los retos (js/comun/practicas/)
  const tipo = j => (T.esp && T.esp[j]) || 0, tipos = r.pops.map(tipo).filter(Boolean), grietas = r.grietas.filter(j => !tipo(j));
  T.retosTipos = T.retosTipos || new Set();
  tipos.forEach(t => T.retosTipos.add(t));
  if (r.hecho) T.retosSobra = Math.max(0, T.limite - T.toques) + (T.gratis || 0);   // antes de la fiesta de toques sobrantes, que los gasta
  const tunel = ppRetosCruces(T, i, r.pops), agujero = ppRetosAgujero(T, i, r.pops);
  if (tipos.length || grietas.length || tunel.fila || tunel.columna || agujero) ppRetosSuceso(T.d.mundo, { k: 'toque', pops: tipos, grietas, tunel, agujero });
}
// región 4 (tarea 753): cuántas burbujas han hecho pop al salir la cruz de `i` por el agujero gemelo (ppSoloPorAgujero, js/comun/mundos/regiones/espacio.js)
function ppRetosAgujero(T, i, pops) {
  if (i < 0 || !T.esp || !T.mask || typeof ppSoloPorAgujero !== 'function') return 0;
  return ppSoloPorAgujero(T.n, T.mask, T.esp, i).filter(o => pops.includes(o)).length;
}
// región 3 (tarea 717): cuántas burbujas han hecho pop al otro lado del túnel al tocar `i`, por fila y por columna (las otras puntas del túnel
// de i, ppVecinasTunel de js/comun/mundos/regiones/tunel.js, que están entre lo reventado)
function ppRetosCruces(T, i, pops) {
  const t = { fila: 0, columna: 0 };
  if (!T.mask || !(T.mask[i] & (PP_TUNEL.fila | PP_TUNEL.columna))) return t;
  for (const o of ppVecinasTunel(T.n, T.mask, i)) if (pops.includes(o)) t[Math.floor(o / T.n) === Math.floor(i / T.n) ? 'fila' : 'columna']++;
  return t;
}
// una victoria (ppSalaHecha, js/comun/partida/partida.js); T.intento ya está puesto
function ppRetosAlGanar(T) {
  const d = T.d;
  if (!d || d.mundo === undefined) return;
  ppRetosSuceso(d.mundo, { k: 'gana', dif: d.dif || 0, l: d.l, jefe: !!d.jefe, estrellas: T.estrellas, sobra: T.retosSobra || 0,
    ayudas: !!T.retosAyuda, intento: T.intento || 1, tipos: [...(T.retosTipos || [])] });
}
// un combo x3 (js/comun/combos/combos.js)
function ppRetosCombo3() { if (PP_P && PP_P.T && PP_P.T.d) ppRetosSuceso(PP_P.T.d.mundo, { k: 'combo3' }); }
// una ayuda gastada en el nivel que se juega (js/comun/tienda/potenciadores.js)
function ppRetosAyuda() { if (PP_P && PP_P.T) PP_P.T.retosAyuda = true; }
// un corazón perdido (js/comun/tienda/monedero.js): corta las rachas de todos los mundos
function ppRetosPierde() {
  for (const m of Object.keys(ppRetosSave().p)) ppRetosSuceso(Number(m), { k: 'pierde' }, false);
  ppGuarda();
}
/* ---------- pasaporte ---------- */
// los mundos (índices) de la región n
const ppRetosMundosRegion = n => PP_MUNDOS.map((M, m) => m).filter(m => ppRetosDe(m) && ppNumeroDeRegion(m) === n);
const ppRetosPasaporte = n => PP_RETOS_R.pasaporte(ppRetosMundosRegion(n), ppRetosSave().sellos);
// los logros del pasaporte para el perfil (js/comun/coleccion/perfil-juego.js): { 'pasaporte-r1': true } con la región entera
function ppRetosLogros() {
  const out = {};
  for (const n of Object.keys(PP_RETOS_DATOS.PREMIOS)) if (PP_REGIONES[n - 1] && PP_REGIONES[n - 1].mundos.length && ppRetosPasaporte(Number(n)).completo) out[PP_RETOS_DATOS.PREMIOS[n].logro] = true;
  return out;
}

;
// Fans of Pop · LOS LOGROS, reglas (dominio puro; tarea #1013, ADR 474 y siguientes). 20 logros con medalla de bronce, plata y oro.
// Sin SAVE, DOM, reloj ni azar. El estado es { max: { id: valor }, cob: { id: n }, vis: { id: n } }: lo más alto que se ha visto (una medalla
// no se pierde aunque el valor baje), las medallas ya cobradas y las ya enseñadas en el aviso (las dos como bits: bronce 1, plata 2, oro 4).
'use strict';
const PP_LOGROS_R = (() => {
  const f = Object.freeze;
  const PREMIOS = f([50, 150, 300]);   // monedas de la medalla de bronce, plata y oro (Pepins, 27-12-2026: sin perlas)
  const L = (id, cat, nombre, texto, metas, img) => f({ id, cat, nombre, texto, metas: f(metas), img });
  const CATEGORIAS = f([f({ id: 'camino', nombre: 'Camino' }), f({ id: 'amigos', nombre: 'Amigos' }), f({ id: 'pops', nombre: 'Pops' }), f({ id: 'retos', nombre: 'Retos' })]);
  const LISTA = f([
    L('nivel', 'camino', 'Trotamundos', 'Llega al nivel {n}', [50, 200, 500], 'f-mariposa-y'),
    L('estrellas', 'camino', 'Lluvia de estrellas', 'Consigue {n} estrellas', [100, 500, 1500], 'f-cupcake'),
    L('jefes', 'camino', 'Terror de jefes', 'Gana a {n} jefes', [3, 15, 40], 'f-helado'),
    L('dificil', 'camino', 'Sin miedo', 'Gana {n} niveles en difícil', [10, 50, 200], 'f-seta'),
    L('pesadilla', 'camino', 'Dulces sueños', 'Gana {n} niveles en pesadilla', [5, 25, 100], 'f-planeta'),
    L('amigos', 'amigos', 'Coleccionista', 'Ten {n} compañeros', [10, 30, 60], 'f-tortuga'),
    L('mejoras', 'amigos', 'Todo un equipo', 'Sube {n} estrellas a tus compañeros', [5, 25, 60], 'f-unicornio'),
    L('paginas', 'amigos', 'Álbum de fotos', 'Completa {n} páginas del álbum', [2, 4, 6], 'f-farolillo'),
    L('casita', 'amigos', 'Hogar dulce hogar', 'Pon {n} muebles en la casita', [2, 4, 6], 'f-cupcake'),
    L('gorros', 'amigos', 'Con estilo', 'Pon gorro a {n} compañeros', [2, 5, 8], 'f-algodon'),
    L('combo', 'pops', 'Combo estrella', 'Haz un COMBO x{n}', [5, 8, 10], 'f-estrellamar'),
    L('combos', 'pops', 'Sin parar', 'Haz {n} combos', [100, 300, 1000], 'f-algodon'),
    L('combopes', 'pops', 'Combo de miedo', 'Haz un COMBO x{n} en pesadilla', [3, 5, 8], 'f-planeta'),
    L('pops', 'pops', 'Arcoíris de pops', 'Ten {n} pops distintos', [3, 12, 30], 'f-gema'),
    L('brillo', 'pops', 'Todo brilla', 'Haz brillar {n} pops', [3, 10, 20], 'f-gema'),
    L('sellos', 'retos', 'Alma viajera', 'Consigue {n} sellos del pasaporte', [3, 10, 30], 'f-tucan'),
    L('duelos', 'retos', 'Corona del duelo', 'Gana {n} duelos', [5, 25, 100], 'f-estrellamar'),
    L('dias', 'retos', 'Cada día un pop', 'Juega {n} días seguidos', [3, 14, 60], 'f-mariposa-y'),
    L('memoria', 'retos', 'Buena memoria', 'Llega a la ronda {n} en Memoria', [5, 10, 20], 'f-seta'),
    L('victorias', 'retos', 'No me rindo', 'Gana {n} partidas', [50, 300, 1000], 'f-unicornio'),
  ]);
  const num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const BITS = m => (1 << m) - 1;   // las m primeras medallas, como bits
  const cuantas = bits => [1, 2, 4].filter(b => bits & b).length;
  const ganadasDe = (l, v) => l.metas.filter(m => v >= m).length;
  const mapa = o => (o && typeof o === 'object' ? o : {});
  function normaliza(e) {
    const g = mapa(e), limpia = (o, tope) => Object.fromEntries(LISTA.map(l => [l.id, Math.min(tope, num(mapa(o)[l.id]))]).filter(x => x[1]));
    return { max: limpia(g.max, 1e9), cob: limpia(g.cob, 7), vis: limpia(g.vis, 7) };
  }
  // apunta los valores de ahora: cada uno se queda con el más alto
  function sube(estado, valores) {
    const e = normaliza(estado);
    for (const l of LISTA) { const v = Math.max(e.max[l.id] || 0, num(valores[l.id])); if (v) e.max[l.id] = v; }
    return e;
  }
  // lo que enseña la pantalla
  function fila(l, e) {
    const v = e.max[l.id] || 0, ganadas = ganadasDe(l, v), cob = e.cob[l.id] || 0, pendientes = [0, 1, 2].filter(i => i < ganadas && !(cob & (1 << i)));
    const meta = l.metas[Math.min(ganadas, 2)];
    // la meta que se enseña es la de la medalla que toca; con medallas por cobrar, la última ganada
    const objetivo = pendientes.length ? l.metas[ganadas - 1] : meta;
    return { ...l, v: Math.min(v, objetivo), meta: objetivo, ganadas, cobradas: cuantas(cob), listo: pendientes.length > 0, monedas: pendientes.reduce((s, i) => s + PREMIOS[i], 0), premio: PREMIOS[Math.min(ganadas, 2)], hecho: ganadas === 3 && !pendientes.length };
  }
  const lista = estado => { const e = normaliza(estado); return LISTA.map(l => fila(l, e)); };
  // cobra todas las medallas pendientes de un logro
  function cobra(estado, id) {
    const e = normaliza(estado), l = LISTA.find(x => x.id === id);
    if (!l) return { ok: false, error: 'no_existe' };
    const r = fila(l, e);
    if (!r.listo) return { ok: false, error: 'nada_que_cobrar' };
    e.cob[id] = (e.cob[id] || 0) | BITS(r.ganadas);
    return { ok: true, estado: e, monedas: r.monedas };
  }
  // marca como ya cobradas las medallas que se pagaron antes en otro sitio (los logros de combo del Pase)
  function yaCobradas(estado, id, medallas) {
    const e = normaliza(estado);
    e.cob[id] = (e.cob[id] || 0) | BITS(medallas);
    return e;
  }
  // las medallas ganadas que aún no se han enseñado, de la mejor a la peor
  function nuevas(estado) {
    const e = normaliza(estado);
    return LISTA.flatMap(l => [0, 1, 2].filter(i => i < ganadasDe(l, e.max[l.id] || 0) && !((e.vis[l.id] || 0) & (1 << i))).map(i => ({ id: l.id, medalla: i, nombre: l.nombre, img: l.img, monedas: PREMIOS[i] }))).sort((a, b) => b.medalla - a.medalla);
  }
  function vistas(estado) {
    const e = normaliza(estado);
    for (const l of LISTA) { const n = ganadasDe(l, e.max[l.id] || 0); if (n) e.vis[l.id] = BITS(n); }
    return e;
  }
  const medallas = estado => lista(estado).reduce((s, r) => s + r.ganadas, 0);
  const TOTAL = LISTA.length * 3;
  // los premios de perfil: el título de cada logro con oro que lo tiene y el marco de las 60 medallas
  function perfil(estado) {
    const out = {};
    for (const r of lista(estado)) if (r.ganadas === 3) out['medalla-' + r.id] = true;
    if (medallas(estado) === TOTAL) out['medalla-todas'] = true;
    return out;
  }
  return f({ PREMIOS, CATEGORIAS, LISTA, TOTAL, normaliza, sube, lista, cobra, yaCobradas, nuevas, vistas, medallas, perfil });
})();

;
// Fans of Pop · LOS LOGROS en la partida (tarea #1013): lee de SAVE lo que cuenta cada uno (casi todo ya estaba guardado, así que lo jugado
// antes también vale), guarda en SAVE.logros y paga en monedas. Las reglas, en js/comun/logros/logros-reglas.js. Solo en la alfa y en desarrollo.
'use strict';
const PP_LOGROS = (() => {
  const R = PP_LOGROS_R;
  const activo = () => ppEsPruebas();
  const claves = o => Object.keys(o || {});
  const cuentaSi = o => claves(o).filter(k => o[k]).length;
  const comboTotal = () => (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.total) || {};
  function valores() {
    const mejor = Object.entries(SAVE.mejor || {}), cole = ppCole(), pops = SAVE.pops || {}, combo = comboTotal();
    const normales = mejor.filter(([k]) => /^\d+$/.test(k)), con = letra => mejor.filter(([k, v]) => k[0] === letra && v > 0).length;
    return {
      nivel: Math.max(0, ...normales.map(([k]) => Number(k) + 1)), estrellas: normales.reduce((s, x) => s + (x[1] || 0), 0),
      jefes: (cole.cont && cole.cont.jefes) || 0, dificil: con('d'), pesadilla: con('p'),
      amigos: claves(cole.tiene).length, mejoras: Object.values(cole.tiene).reduce((s, x) => s + Math.max(0, (x.est || 1) - 1), 0),
      paginas: cuentaSi(cole.pags), casita: cuentaSi(SAVE.casita && SAVE.casita.puesto), gorros: cuentaSi(SAVE.traje && SAVE.traje.puesto),
      combo: combo.comboMax || 0, combos: combo.combos || 0, combopes: combo.comboMaxP || 0,
      pops: cuentaSi(pops.tiene), brillo: cuentaSi(pops.brillo),
      sellos: cuentaSi(SAVE.retos && SAVE.retos.sellos),
      duelos: ((SAVE.duelo && SAVE.duelo.gan) || 0) + ((SAVE.pvp && SAVE.pvp.gan) || 0) + (SAVE.dueloNivel || 0),
      dias: (SAVE.diasSeguidos && SAVE.diasSeguidos.total) || 0,
      memoria: (SAVE.memoria && SAVE.memoria.record) || 0, victorias: SAVE.victorias || 0,
    };
  }
  // los logros de combo que ya se cobraron en la ventana del Pase no se pagan otra vez
  const COMBO_VIEJOS = Object.freeze({ x5: ['combo', 1], x8: ['combo', 2], cien: ['combos', 1], p5: ['combopes', 2] });
  function estado() {
    let e = R.sube(SAVE.logros, valores());
    const cobrados = (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.logros) || {};
    for (const [viejo, [id, n]] of Object.entries(COMBO_VIEJOS)) if (cobrados[viejo]) e = R.yaCobradas(e, id, n);
    SAVE.logros = e;
    return e;
  }
  const lista = () => R.lista(estado());
  const porCobrar = () => (activo() ? lista().filter(x => x.listo).length : 0);
  // cobra un logro, o todos los pendientes sin `id`; devuelve las monedas
  function cobra(id) {
    let total = 0;
    for (const x of lista()) {
      if (!x.listo || (id && x.id !== id)) continue;
      const r = R.cobra(SAVE.logros, x.id);
      if (r.ok) { SAVE.logros = r.estado; total += r.monedas; }
    }
    if (total) { SAVE.monedas += total; ppGuarda(); }
    return total;
  }
  const medallas = () => R.medallas(estado());
  const nuevas = () => R.nuevas(estado());
  function vistas() { SAVE.logros = R.vistas(estado()); ppGuarda(); }
  const perfil = () => (activo() ? R.perfil(estado()) : {});
  return Object.freeze({ activo, lista, porCobrar, cobra, medallas, nuevas, vistas, perfil });
})();

;
// Fans of Pop · PANTALLA DEL PASE NUEVO (tarea #165, ADR 165; rehecha con el boceto C «Escaparate y carril» que eligió Pepins el
// 20-11-2026, reporte 32). De arriba abajo: el ESCAPARATE del tema del mes (lo que solo da este mes, a lo grande, y los botones del Pase
// dorado y del Dorado+), la barra del escalón, el CARRIL de escalones en horizontal (gratis arriba, dorado abajo, se desliza con el dedo),
// el CAJÓN «MISIONES Y LOGROS» (las 3 misiones del día con su reloj y los logros de combo; sube y baja al tocarlo: js/comun/pase/pase-cajon.js,
// tarea 375) y, fijo abajo, RECOGER TODO. Recoger y volar a la barra lo hace js/comun/pase/pase.js
// (ppPaseRecoge); lo del juego, js/comun/pase/pase-nuevo.js; las reglas, js/comun/pase/pase-reglas.js.
'use strict';
const ppPaseDias = () => {
  const finMes = new Date(); finMes.setMonth(finMes.getMonth() + 1, 1); finMes.setHours(0, 0, 0, 0);
  return Math.ceil((finMes - Date.now()) / 86400000);
};
// «queda 1 día» o «quedan N días» (tarea 481: decía «quedan 1 días»)
const ppPaseDiasTexto = d => (d === 1 ? tr('queda 1 día') : tr('quedan {d} días', { d }));
const ppPaseAvance = pts => Math.round(100 * (PP_PASE_R.CFG.porEscalon - PP_PASE_R.falta(pts)) / PP_PASE_R.CFG.porEscalon);
// los escalones con premio dorado que solo sale este mes (el compañero del 60 y la bandeja del 40), del más gordo al más pequeño
const ppPaseExclusivos = () => Array.from({ length: PP_PASE_R.CFG.escalones }, (_, i) => i + 1).filter(k => PP_PASE_R.exclusivo(k, true)).reverse();
const ppPaseSoloHtml = () => `<em class="pp-pase-solo">${tr('SOLO ESTE MES')}</em>`;
/* ---------- el escaparate ---------- */
function ppPaseEscaparate(P, tema) {
  const d = document.createElement('div'); d.className = 'pp-pase-hero';
  const vitrina = k => {
    const p = ppPremioPaseNuevo(k, true);   // el del 60 lleva el compañero del mes
    return p.bandeja || p.companero ? `<div class="pp-pase-vitrina">${ppPremioCandyHtml(p, 58)}</div>` : '';
  };
  // un solo «SOLO ESTE MES» bajo las dos cajas, que van a la misma altura y no caben dos letreros (tarea 484)
  const vitrinas = ppPaseExclusivos().map(vitrina).join('');
  d.innerHTML = `<div class="pp-pase-hero-txt"><p class="pp-pase-tema">${tr('Pase de Pop')}</p><h2>${tr(tema.nombre)}</h2>
    <span class="pp-pase-dias">${ppPaseDiasTexto(ppPaseDias())}</span></div>
    <div class="pp-pase-vitrinas">${vitrinas}${vitrinas ? ppPaseSoloHtml() : ''}</div>`;
  d.appendChild(ppPaseCompraZona(P));
  return d;
}
// comprar el Pase dorado (4,99 €) o el Dorado+ (9,99 €, 10 escalones ya); si ya lo tienes o eres menor (tarea #254), solo un aviso sin euros
function ppPaseCompraZona(P) {
  const z = document.createElement('div'); z.className = 'pp-pase-compra';
  if (P.premium || ppVentaCerrada()) {
    z.innerHTML = `<p class="pp-pase-aviso">${P.premium ? tr('¡Tienes el Pase dorado!') : tr('No disponible para menores')}</p>`;
    return z;
  }
  const oro = ppBoton('', 'pp-btn2 pp-oro pp-pase-oro', () => ppPaseCompra(false));
  oro.innerHTML = `${tr('PASE DORADO')}<small>${PP_CFG.pase.precio}</small>`;
  const plus = ppBoton('', 'pp-btn2 pp-pase-plus', () => ppPaseCompra(true));
  plus.innerHTML = `${tr('Dorado+ {p}', { p: PP_CFG.pase.plus.precio })}<small>${tr('y 10 escalones ya')}</small>`;
  z.append(oro, plus);
  return z;
}
/* ---------- la barra del escalón ---------- */
function ppPaseEje(e, pts) {
  const C = PP_PASE_R.CFG, d = document.createElement('div'); d.className = 'pp-pase-eje';
  const completo = e >= C.escalones ? `<small class="pp-pase-completo">${tr('¡Pase completo! Sigue jugando: escalones extra')}</small>` : '';
  d.innerHTML = `<b>${tr('Escalón {e} de {t}', { e, t: C.escalones })}</b><span class="pp-pase-barra"><span style="width:${ppPaseAvance(pts)}%"></span>`
    + `<i>${C.porEscalon - PP_PASE_R.falta(pts)}/${C.porEscalon}</i></span>${completo}
    <small>${tr('Hoy, jugando: {n} de {t} puntos (las misiones, aparte)', { n: ppPaseHoy().n, t: C.topeDia })}</small>`;
  return d;
}
/* ---------- el carril de escalones ---------- */
// una columna: el premio gratis arriba, el número en el raíl y el dorado abajo
function ppPaseColumna(P, e, k) {
  const col = document.createElement('div');
  col.className = 'pp-pase-col' + (k <= e ? ' pp-hecho' : '') + (k === e + 1 ? ' pp-aqui' : '');
  col.appendChild(ppPaseCaja(P, e, k, false, 36));
  col.insertAdjacentHTML('beforeend', `<i class="pp-pase-n">${k}</i>`);
  const dorado = ppPaseCaja(P, e, k, true, 36);
  if (PP_PASE_R.exclusivo(k, true)) dorado.insertAdjacentHTML('beforeend', ppPaseSoloHtml());
  col.appendChild(dorado);
  return col;
}
// tras el último escalón, la columna de los escalones extra: lo que da cada uno y cuántos esperan
function ppPaseColumnaExtra(P, pts) {
  const n = PP_PASE_R.extrasListos(pts, P.extra || 0), b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-pase-extra' + (n ? ' pp-listo' : '');
  b.innerHTML = `<b>${tr('Escalones extra')}</b>${ppPremioCandyHtml(PP_PASE_R.premioExtra(P.premium), 30)}<small>${n ? tr('{n} por recoger', { n }) : tr('Cada {n} puntos después del último', { n: PP_PASE_R.CFG.porEscalon })}</small>`;
  b.onclick = () => ppPaseRecoge(ppPaseExtrasListos());
  return b;
}
function ppPaseCarril(P, e, pts) {
  const carril = document.createElement('div'); carril.className = 'pp-pase-carril';
  carril.innerHTML = `<div class="pp-pase-col pp-pase-etiquetas"><b class="pp-pase-et-g">${tr('GRATIS')}</b><b class="pp-pase-et-d">${tr('DORADO')}</b></div>`;
  for (let k = 1; k <= PP_PASE_R.CFG.escalones; k++) carril.appendChild(ppPaseColumna(P, e, k));
  carril.appendChild(ppPaseColumnaExtra(P, pts));
  return carril;
}
// al abrir, el carril se coloca en el primer premio que se puede recoger, en el escalón al que vas o, completo, en los escalones extra
function ppPaseCentraCarril() {
  const c = $pp('.pp-pase-carril'), f = c && (c.querySelector('.pp-listo') || c.querySelector('.pp-aqui') || c.querySelector('.pp-pase-extra'));
  const col = f && f.closest('.pp-pase-col, .pp-pase-extra'), et = c && c.querySelector('.pp-pase-etiquetas');
  if (col) c.scrollLeft = col.offsetLeft - (et ? et.offsetWidth : 0) - 8;
}
/* ---------- las misiones del día ---------- */
// una fila fina por misión: texto, barrita y «1/2 · +5», o COBRAR, o Hecha (Pepins, tarea 375: las cajas eran grandes para lo que dan)
function ppPaseTarjetaMision(m) {
  const t = document.createElement('div'), pct = Math.round(100 * Math.min(1, m.prog / m.goal));
  t.className = 'pp-pase-mision' + (m.cobrada ? ' pp-cogido' : m.listo ? ' pp-listo' : '');
  t.innerHTML = `<span>${tr(m.txt)}</span><b class="pp-pase-mis-barra"><b style="width:${pct}%"></b></b>`;
  if (!m.listo) t.insertAdjacentHTML('beforeend', `<i>${m.prog}/${m.goal} · +${m.r.puntos}</i>`);
  if (m.listo && !m.cobrada) t.appendChild(ppBoton(tr('COBRAR'), 'pp-btn2 pp-cobrar', () => { PP_PASE_MIS.cobrar('d', m.id); play('ppPremio'); ppPaseRepinta(); }));
  else if (m.cobrada) t.insertAdjacentHTML('beforeend', `<em>${tr('Hecha')}</em>`);
  return t;
}
function ppPaseMisiones() {
  const caja = document.createElement('div'); caja.className = 'pp-pase-mis';
  caja.innerHTML = `<p class="pp-pase-mis-tit">${tr('Misiones de hoy')} <small class="pp-pase-mis-reloj"></small></p>`;
  const fila = document.createElement('div'); fila.className = 'pp-pase-mis-fila';
  for (const m of PP_PASE_MIS.lista('d')) fila.appendChild(ppPaseTarjetaMision(m));
  caja.appendChild(fila);
  ppPaseMisReloj(caja.querySelector('.pp-pase-mis-reloj'));
  return caja;
}
// «Nuevas en 5:32:10» bajando cada segundo; al cambiar el día (aunque el móvil se bloquee y el reloj se salte la medianoche) la
// ventana se repinta con las misiones nuevas. Se para solo si la ventana se cierra o se repinta (su texto ya no está), como el reloj
// de las ofertas (js/comun/tienda/ofertas.js)
function ppPaseMisReloj(el) {
  const modal = $pp('#pp-modal'), fin = Date.now() + PP_PASE_R.hastaMisiones(new Date());
  const texto = () => { el.textContent = tr('Nuevas en {t}', { t: ppReloj(Math.max(1000, fin - Date.now())) }); };
  texto();   // la primera vez la caja aún no está en la ventana
  const tic = setInterval(() => {
    if (!el.isConnected || (modal && modal.hidden)) { clearInterval(tic); return; }
    if (Date.now() >= fin) { clearInterval(tic); ppPaseRepinta(); return; }
    texto();
  }, 1000);
}
/* ---------- la ventana ---------- */
function ppPasePie() {
  const pie = document.createElement('div'); pie.className = 'pp-pase-pie';
  const n = ppPaseListos().length, todo = ppBoton(n ? tr('RECOGER TODO ({n})', { n }) : tr('Nada que recoger'), 'pp-btn2 pp-cobrar pp-pase-todo', () => ppPaseRecoge(ppPaseListos()));
  todo.disabled = !n;
  pie.append(todo);   // volver va arriba a la izquierda, como en todas (tarea 346)
  return pie;
}
// `vuelta`: la ventana de la que se viene (la tienda), que VOLVER abre otra vez; al repintar (`repinta`) se mantiene la de antes
let PP_PASE_VUELTA = null;
// la ventana otra vez, con la misma vuelta (tras comprar el pase: js/comun/pase/pase-nuevo.js)
const ppVentanaPaseOtraVez = () => ppVentanaPase(false, PP_PASE_VUELTA);
function ppVentanaPase(repinta = false, vuelta = null) {
  if (!repinta) { ppTutorial('pase'); PP_PASE_VUELTA = vuelta; }
  const P = ppPaseAlDia(), e = ppEscalon(), pts = ppPasePuntos(), tema = ppPaseTema();
  const t = ppAbre('', true);
  t.classList.add('pp-pase-ventana', 'pp-pase-nuevo');
  t.style.setProperty('--tema1', tema.color); t.style.setProperty('--tema2', tema.color2);
  ppVicBarra(SAVE.monedas);   // la barra de arriba de la victoria (js/comun/victoria/victoria-panel.js)
  const cobrar = PP_PASE_CAJON.porCobrar([PP_PASE_MIS.lista('d'), PP_LOGROS.activo() ? [] : PP_COMBO.logros()]);
  const cajon = PP_PASE_CAJON.crea(t, repinta, PP_LOGROS.activo() ? [ppPaseMisiones()] : [ppPaseMisiones(), ppComboLogros()], cobrar, ppPasePie());   // logros de combo: js/comun/combos/combos-vista.js
  t.append(ppPaseEscaparate(P, tema), ppPaseEje(e, pts), ppPaseCarril(P, e, pts), cajon);
  ppBotonVolver(t, () => { const v = PP_PASE_VUELTA; PP_PASE_VUELTA = null; ppCierra(); if (v) v(); }, { titulo: tr('Pase de Pop'), tema: 'pase' });
  if (!repinta) setTimeout(ppPaseCentraCarril, 0);
}
// el botón del lado del camino: escalón, anillo con lo que falta y cuántos premios esperan (js/comun/tienda/ofertas.js, ppPintaLateral)
// Debajo, cuántos puntos faltan para el próximo premio (tarea #187)
function ppPaseLado(b) {
  if (!b) return b;
  const falta = ppPaseFaltaPremio();
  if (falta !== null) b.insertAdjacentHTML('beforeend', `<small class="pp-lado-falta">${tr('a {n} pts', { n: falta })}</small>`);
  const n = ppPaseListos().length;
  b.classList.add('pp-lado-pase');
  b.style.setProperty('--av', ppPaseAvance(ppPasePuntos()) + '%');
  b.querySelector('b').textContent = tr('Esc. {e}', { e: ppEscalon() });
  if (n) b.dataset.n = n;
  return b;
}
// los puntos que faltan para el próximo premio
const ppPaseFaltaPremio = () => PP_PASE_R.faltaPremio(ppPasePuntos());

;
// Fans of Pop · LOS COMBOS, LO QUE SE VE (tarea 396, ADR 234; las cuentas en js/comun/combos/combos.js):
// · ppComboLinea(T): la línea de la victoria con tu mejor combo del nivel y, si lo has batido, «¡Récord nuevo!» (js/comun/victoria/pantalla-victoria.js).
// · ppComboLogros(): la caja «Logros de combo» de la ventana del Pase, debajo de las misiones (js/comun/pase/pase-pantalla.js): una fila por logro con
//   su barrita, COBRAR cuando está listo y Hecho al cobrarlo. Los de título dan uno de perfil que no se compra (Perfil → Título).
'use strict';
function ppComboLinea(T) {
  if (!T || !(T.comboMax >= 3)) return '';
  const record = T.comboRecord ? ` · <b>${tr('¡Récord nuevo!')}</b>` : '';
  return `<div class="pp-gana-tk">${tr('Mejor combo: x{n}', { n: T.comboMax })}${record}</div>`;
}
const ppComboPremio = r => (r.monedas ? tr('+{n} monedas', { n: r.monedas }) : tr('Título «{t}»', { t: tr(r.titulo) }));
function ppComboFila(l) {
  const t = document.createElement('div'), pct = Math.round(100 * Math.min(1, l.prog / l.goal));
  t.className = 'pp-pase-mision' + (l.cobrada ? ' pp-cogido' : l.listo ? ' pp-listo' : '');
  t.innerHTML = `<span>${tr(l.txt)}<br><small>${ppComboPremio(l.r)}</small></span><b class="pp-pase-mis-barra"><b style="width:${pct}%"></b></b>`;
  if (!l.listo) t.insertAdjacentHTML('beforeend', `<i>${l.prog}/${l.goal}</i>`);
  if (l.listo && !l.cobrada) t.appendChild(ppBoton(tr('COBRAR'), 'pp-btn2 pp-cobrar', () => { PP_COMBO.cobrar(l.id); play('ppPremio'); ppPaseRepinta(); }));
  else if (l.cobrada) t.insertAdjacentHTML('beforeend', `<em>${tr('Hecho')}</em>`);
  return t;
}
function ppComboLogros() {
  const caja = document.createElement('div'); caja.className = 'pp-pase-mis';
  caja.innerHTML = `<p class="pp-pase-mis-tit">${tr('Logros de combo')}</p>`;
  const fila = document.createElement('div'); fila.className = 'pp-pase-mis-fila';
  for (const l of PP_COMBO.logros()) fila.appendChild(ppComboFila(l));
  caja.appendChild(fila);
  return caja;
}

;
// Fans of Pop · EL CAJÓN DE MISIONES DEL PASE (tarea 375; boceto D elegido por Pepins el 26-11-2026: en el móvil el Pase no cabía y lo
// aplastaba todo, y no quería una barra de deslizar). Abajo de la ventana del Pase asoma un cajón rosa, «MISIONES Y LOGROS», con un
// globito de cuántas hay para cobrar. Al tocarlo sube y tapa el escaparate, la barra y el carril; al tocarlo otra vez, baja. RECOGER TODO
// (los premios de los escalones) se queda siempre abajo. Lo pinta ppVentanaPase (js/comun/pase/pase-pantalla.js); el estilo, css/pase.css.
// · crea(t, repinta, partes, n, pie): el cajón para la ventana `t` con `partes` dentro (las misiones y los logros), `n` en el globito y
//   `pie` (RECOGER TODO) debajo del asa, pegados los dos al fondo de la ventana aunque esta se deslice en un móvil pequeño. Al
//   abrir el Pase sale cerrado; al repintar (tras cobrar) se queda como estaba.
// · porCobrar(listas): cuántas misiones o logros están listos y sin cobrar.
'use strict';
const PP_PASE_CAJON = (() => {
  let abierto = false;
  const porCobrar = listas => listas.reduce((n, l) => n + l.filter(m => m.listo && !m.cobrada).length, 0);
  function crea(t, repinta, partes, n, pie) {
    if (!repinta) abierto = false;
    const cajon = document.createElement('div'), dentro = document.createElement('div');
    cajon.className = 'pp-pase-cajon'; dentro.className = 'pp-pase-cajon-dentro';
    const pon = () => { t.classList.toggle('pp-cajon-abierto', abierto); asa.setAttribute('aria-expanded', String(abierto)); };
    const asa = ppBoton('', 'pp-pase-asa', () => { abierto = !abierto; pon(); });
    asa.innerHTML = `<span>${tr('MISIONES Y LOGROS')}</span>${n > 0 ? `<b class="pp-pase-globo">${n}</b>` : ''}<svg class="pp-pase-flecha" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    dentro.append(...partes);
    cajon.append(asa, dentro, pie);
    pon();
    return cajon;
  }
  return Object.freeze({ crea, porCobrar, get abierto() { return abierto; } });
})();

;
// Fans of Pop · EL LETRERO KAWAII DE LOS COMBOS, LAS CUENTAS (dominio; tarea 396, boceto elegido por Pepins el 26-11-2026). Qué dibujo
// sale en cada paso (gomita, nube y pegatina por turnos), su color, su tamaño (crece hasta x8), cómo entra y se apaga, y DÓNDE sale: junto
// a la burbuja del toque que lo hace, sin salirse de la pantalla (en los niveles, chico y al lado del dedo: alLado). Funciones puras sobre lo que se les pasa: sin reloj, azar, SAVE ni
// dibujo. Lo dibuja js/comun/combos/combo-letrero.js.
'use strict';
const PP_COMBO_LETRERO = (() => {
  const ESTILOS = Object.freeze(['gomita', 'nube', 'pegatina']);
  const COLORES = Object.freeze(['#5be7ff', '#7fe0a8', '#ffd64a', '#ffab5e', '#ff7eb6', '#ff6ec7', '#ff5fa0']);   // x2 … x8 y más
  const ARCOIRIS = 5;   // desde este combo, la nube lleva arcoíris detrás
  const paso = n => Math.max(0, Math.floor(Number.isFinite(n) ? n : 2) - 2);
  const estilo = n => ESTILOS[paso(n) % ESTILOS.length];
  const color = n => COLORES[Math.min(COLORES.length - 1, paso(n))];
  const tamano = n => 0.95 + 0.07 * Math.min(6, paso(n));   // crece hasta x8
  // entra de golpe (pasa de largo un poco y vuelve) y crece con el combo
  function escala(n, t) {
    const e = t < 0.14 ? (t / 0.14) * 1.25 : t < 0.26 ? 1.25 - ((t - 0.14) / 0.12) * 0.33 : 0.92 + Math.min(0.08, (t - 0.26) * 0.4);
    return e * tamano(n);
  }
  const DURA = 1.1, APAGA = 0.3;   // lo que dura el letrero (js/comun/dibujo/efectos.js) y su apagado final
  const alfa = t => (t > DURA - APAGA ? Math.max(0, 1 - (t - (DURA - APAGA)) / APAGA) : 1);
  // EN FILA (Pepins, 26-11-2026, tarea 399: el combo saltaba de x3 a x5 o x8 porque los compañeros lo suben muy seguido y cada letrero
  // tapaba al anterior): ¿el letrero que lleva `t` s deja paso? Con otros esperando (`enCola`), al haberse visto un rato, más corto cuanto
  // más larga es la fila (para no ir muy por detrás del combo de verdad); si no, al acabar
  const VISTO = 0.4, VISTO_MIN = 0.15;
  const visto = enCola => Math.max(VISTO_MIN, VISTO - 0.08 * (enCola - 1));
  const cede = (t, enCola) => (enCola > 0 ? t >= visto(enCola) : t > DURA);
  // ¿el paso `n` sigue la fila (va después del último, `ultimo`) o es de otra cadena (el combo se rompió y empieza otra vez)?
  const sigue = (n, ultimo) => Number.isFinite(ultimo) && n > ultimo;
  // lo más arriba que puede ir el centro, desde la fila de arriba del tablero: más abajo cuanto más grande, para que la palabra COMBO
  // no tape los corazones de arriba
  const bajada = n => 30 + 7 * Math.min(6, paso(n));
  // el radio que se guarda contra los bordes: el del dibujo (y el arcoíris de la nube, que no crece); las partículas que vuelan sí pueden salir
  const radio = n => Math.max(112 * tamano(n), estilo(n) === 'nube' && n >= ARCOIRIS ? 162 : 0);
  // DÓNDE SALE (Pepins, 26-11-2026: «junto al toque»): encima de la burbuja tocada (cx, cy), sin salirse por los lados (ancho), sin subir
  // más de lo que deja `bajada` sobre la fila de arriba (arriba) ni bajar de `abajo` (para no tapar el equipo). Sin burbuja (cx o cy no
  // numéricos), centrado arriba, el sitio de siempre
  function sitio(cx, cy, n, { arriba, abajo = Infinity, ancho = 540 }) {
    const r = radio(n), alto = arriba + bajada(n);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return [ancho / 2, alto];
    return [Math.min(ancho - r, Math.max(r, cx)), Math.max(alto, Math.min(abajo, cy - 70))];
  }
  // AL LADO DEL DEDO (Pepins, 10-12-2026, tarea 800, opción C del boceto: el letrero tapaba el dedo): en los niveles sale a la mitad de
  // tamaño (CHICO), al lado de la burbuja tocada, hacia el centro de la pantalla, sube despacio como un globo (SUBE px por segundo) y se
  // tambalea (giro en radianes). No sale de la pantalla por los lados, ni sube más de lo que deja `bajada`, ni baja de `abajo`.
  // Devuelve [x, y, giro] del centro con `t` s puesto. Sin burbuja, centrado arriba
  const CHICO = 0.48, SUBE = 70, APARTE = 30, TAMBALEO = 0.12;
  const giro = t => Math.sin(t * 7) * TAMBALEO;
  function alLado(cx, cy, n, t, { arriba, abajo = Infinity, ancho = 540 }) {
    const r = radio(n) * CHICO, alto = arriba + bajada(n) * CHICO;
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return [ancho / 2, alto, giro(t)];
    const lado = cx > ancho / 2 ? -1 : 1;
    const x = Math.min(ancho - r, Math.max(r, cx + lado * (r + APARTE)));
    return [x, Math.max(alto, Math.min(abajo, cy - 20 - SUBE * t)), giro(t)];
  }
  return Object.freeze({ ESTILOS, ARCOIRIS, VISTO, VISTO_MIN, DURA, CHICO, TAMBALEO, estilo, color, escala, alfa, visto, cede, sigue, bajada, sitio, alLado });
})();

;
// Fans of Pop · EL SONIDO DEL COMBO, uno por dibujo del letrero (tarea 428; Pepins eligió las tres versiones el 04-12-2026,
// hechas por código porque Yoshi no estaba): gomita = «gominola que rebota», nube = «nube de algodón», pegatina = «pegatina pegada».
// Qué dibujo toca lo dice PP_COMBO_LETRERO.estilo (js/comun/combos/combo-letrero-reglas.js) y todos suben de tono con el combo, como
// el arpegio de antes. Usa las piezas kawaii de js/comun/dibujo/sonidos.js (ppCampana, PP_NOTAS) y suena con SFX.ppCombo.
'use strict';
const PP_COMBO_SONIDO = (() => {
  // la nota de salida sube con el combo hasta x7 (la misma cuenta que el arpegio de antes)
  const nota = (n, mas = 0) => PP_NOTAS[Math.min(PP_NOTAS.length - 1, Math.min(6, Math.max(1, n - 1)) + mas)];
  // un tono suave que se desliza por `curva` ([segundos, Hz]...)
  function tono(curva, vol, dur, cuando = 0) {
    if (!AC || sonidoApagado()) return;
    const t = AC.currentTime + 0.01 + cuando, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(curva[0][1], t);
    for (const [dt, f] of curva.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t + dt);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  // un soplo de aire muy bajito: ruido filtrado que sube de f0 a f1
  function soplo(dur, vol, f0, f1) {
    if (!AC || sonidoApagado() || !noiseBuf) return;
    const t = AC.currentTime + 0.01, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 2.5;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.03);
  }
  const POR_DIBUJO = Object.freeze({
    // dos botes blanditos que suben (el segundo más agudo) y un ding
    gomita: n => {
      const f = nota(n) / 2;
      [[0, 1], [0.11, 1.5]].forEach(([c, m]) => tono([[0, f * m * 0.6], [0.05, f * m * 1.35], [0.1, f * m]], 0.13, 0.16, c));
      ppCampana(nota(n, 3), 0.2, 0.06, 0.25);
    },
    // un soplo de aire y tres notas que flotan con su eco
    nube: n => {
      soplo(0.45, 0.05, 800, 2400);
      [0, 2, 4].forEach((s, k) => { ppCampana(nota(n, s), 0.04 + k * 0.08, 0.07, 0.55); ppCampana(nota(n, s), 0.2 + k * 0.08, 0.025, 0.5); });
    },
    // un «pap» de pegar y un destello de cuatro campanitas rápidas
    pegatina: n => {
      const f = nota(n) * 0.75;
      tono([[0, f * 0.55], [0.05, f * 1.7]], 0.12, 0.1);
      [3, 4, 5, 6].forEach((s, k) => ppCampana(nota(n, s), 0.07 + k * 0.03, 0.05, 0.22));
    },
  });
  const suena = (n = 2) => POR_DIBUJO[PP_COMBO_LETRERO.estilo(n)](n);
  return Object.freeze({ nota, suena, dibujos: Object.keys(POR_DIBUJO) });
})();
Object.assign(SFX, { ppCombo: PP_COMBO_SONIDO.suena });

;
// Fans of Pop · EL LETRERO KAWAII DE LOS COMBOS, EL DIBUJO (tarea 396; boceto elegido por Pepins el 26-11-2026). Siempre,
// cada paso de combo sale con uno de tres dibujos, por turnos: GOMITA (burbuja blandita que se aplasta y suelta corazones), NUBE
// (nubecita con estrellitas alrededor y, desde x5, un arcoíris detrás) y PEGATINA (chapa festoneada que gira, con una estrellita por paso y
// confeti). Todos con carita y mofletes, y más grandes cuanto más largo es el combo. El número lleva borde blanco y otro oscuro para que se
// lea sobre cualquier color. Sale junto a la burbuja del toque que lo hace (tuyo o del salto de un compañero), así que cambia de sitio en
// cada paso; en los niveles, chico, al lado del dedo y subiendo como un globo (tarea 800). Las cuentas (qué dibujo, color, tamaño y sitio) están en js/comun/combos/combo-letrero-reglas.js. Lo pinta ppPintaEfectos (js/comun/dibujo/pintar.js)
// con ppComboKawaii; con el flag cerrado sale el letrero de siempre.
'use strict';
const PP_TINTA_COMBO = '#6b2c4a';
// el número (o la palabra COMBO): borde blanco por fuera y tinta oscura dentro del borde, para que se lea sobre cualquier color
function ppComboNum(c, s, x, y, tam, relleno) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = tam * 0.34; c.strokeStyle = '#fff'; c.strokeText(s, x, y);
  c.lineWidth = tam * 0.18; c.strokeStyle = PP_TINTA_COMBO; c.strokeText(s, x, y);
  c.fillStyle = relleno; c.fillText(s, x, y);
}
function ppComboCara(c, x, y, r) {
  c.fillStyle = PP_TINTA_COMBO; c.beginPath(); c.arc(x - r * 0.35, y, r * 0.11, 0, 7); c.arc(x + r * 0.35, y, r * 0.11, 0, 7); c.fill();
  c.strokeStyle = PP_TINTA_COMBO; c.lineWidth = Math.max(1.5, r * 0.08); c.beginPath(); c.arc(x, y + r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(255,120,160,.6)'; c.beginPath(); c.ellipse(x - r * 0.62, y + r * 0.2, r * 0.17, r * 0.1, 0, 0, 7); c.ellipse(x + r * 0.62, y + r * 0.2, r * 0.17, r * 0.1, 0, 0, 7); c.fill();
}
function ppComboCorazon(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(0, 4);
  c.bezierCurveTo(-8, -3, -4, -9, 0, -4); c.bezierCurveTo(4, -9, 8, -3, 0, 4); c.fill(); c.restore();
}
function ppComboEstrella(c, x, y, r, col, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.fill(); c.restore();
}
// GOMITA: corazones que salen volando y una burbuja que se aplasta y rebota
function ppComboGomita(c, n, t, col, e) {
  for (let i = 0; i < 4 + n; i++) {
    const a = (i / (4 + n)) * 7 + n, d = 65 + t * 130 * (0.6 + (i % 3) * 0.2);
    c.globalAlpha = Math.max(0, 1 - t * 1.1); ppComboCorazon(c, Math.cos(a) * d, Math.sin(a) * d * 0.7, 1.3 + (i % 2) * 0.7, i % 2 ? '#ff8fc0' : col);
  }
  c.globalAlpha = 1;
  const w = Math.sin(Math.min(1, t / 0.5) * Math.PI * 3) * Math.max(0, 0.5 - t) * 0.5;
  c.save(); c.scale(e * (1 + w), e * (1 - w));
  c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 8, 80, 75, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-31, -34, 18, 10, -0.6, 0, 7); c.fill();
  ppComboNum(c, 'x' + n, 0, -8, 70, '#fff'); ppComboCara(c, 0, 47, 31); c.restore();
}
// NUBE: estrellitas que giran alrededor y, desde x5, un arcoíris detrás
function ppComboNube(c, n, t, col, e) {
  if (n >= PP_COMBO_LETRERO.ARCOIRIS) {
    c.save(); c.globalAlpha = 0.6;
    ['#ff9ec7', '#ffd64a', '#9de6a8', '#8fd3ff'].forEach((k, i) => { c.strokeStyle = k; c.lineWidth = 10; c.beginPath(); c.arc(0, 32, 153 - i * 12, Math.PI, 0); c.stroke(); });
    c.restore();
  }
  for (let i = 0; i < n + 3; i++) {
    const a = (i / (n + 3)) * Math.PI * 2 + t * 1.5, d = 120 + Math.sin(t * 8 + i) * 8;
    ppComboEstrella(c, Math.cos(a) * d, Math.sin(a) * d * 0.75, 7 + (i % 3) * 3, i % 2 ? '#ffd64a' : '#fff', t * 4 + i);
  }
  c.save(); c.translate(0, Math.sin(t * 6) * 4); c.scale(e, e);
  const r = 70, bolas = [[-1, 0.1, 0.55], [-0.45, -0.35, 0.65], [0.25, -0.4, 0.7], [0.9, 0, 0.6], [0.3, 0.3, 0.6], [-0.4, 0.3, 0.6]];
  for (const [relleno, borde] of [[col, 12], ['#fff', 0]]) {
    c.fillStyle = relleno; c.beginPath();
    for (const [x, y, k] of bolas) { c.moveTo(x * r + k * r + borde / 2, y * r); c.arc(x * r, y * r, k * r + borde / 2, 0, 7); }
    c.fill();
  }
  ppComboNum(c, 'x' + n, 0, -13, 65, col); ppComboCara(c, 0, 34, 29); c.restore();
}
// PEGATINA: confeti de burbujitas y una chapa festoneada que gira, con una estrellita por paso (hasta 8)
function ppComboPegatina(c, n, t, col, e) {
  const confeti = ['#8fd3ff', '#ff9ec7', '#ffd64a', '#9de6a8'];
  for (let i = 0; i < 10 + n * 2; i++) {
    const a = i * 2.4 + n, d = t * 180 * (0.5 + (i % 4) * 0.18);
    c.globalAlpha = Math.max(0, 1 - t * 1.1); c.fillStyle = confeti[i % 4]; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 4 + (i % 3) * 1.5, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  c.save(); c.scale(e, e); c.rotate(t * 1.2);
  for (const [relleno, fuera, dentro] of [['#fff', 91, 83], [col, 81, 74]]) {
    c.fillStyle = relleno; c.beginPath();
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, rr = i % 2 ? dentro : fuera; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.fill();
  }
  const k = Math.min(8, n);
  for (let i = 0; i < k; i++) ppComboEstrella(c, Math.cos((i / k) * 7) * 61, Math.sin((i / k) * 7) * 61, 8, '#fff', 0);
  c.rotate(-t * 1.2); ppComboNum(c, 'x' + n, 0, -8, 65, '#fff'); ppComboCara(c, 0, 36, 29); c.restore();
}
const PP_COMBO_DIBUJOS = Object.freeze({ gomita: ppComboGomita, nube: ppComboNube, pegatina: ppComboPegatina });
// el letrero del paso n (lleva t s puesto) junto al punto (cx, cy) de la pantalla, dentro de `caja` = { arriba, abajo }: chico, al lado
// del dedo, subiendo y tambaleándose, como en los niveles (PP_COMBO_LETRERO.alLado; tarea 800). Lo usan los niveles (ppComboKawaii) y los
// hitos de la racha de la raid (js/modos/raid/adaptadores/efectos.js, tarea 448)
function ppComboJunto(c, n, t, cx, cy, caja) {
  const L = PP_COMBO_LETRERO, [x, y, giro] = L.alLado(cx, cy, n, t, caja);
  c.save(); c.translate(x, y); c.rotate(giro); ppComboEn(c, n, t, 0, 0, L.CHICO); c.restore();
}
// el letrero del paso n con su centro justo en (x, y), a escala `s` (1 = el de los niveles; la racha de la raid lo pone chico en una esquina)
function ppComboEn(c, n, t, x, y, s = 1) {
  const L = PP_COMBO_LETRERO;
  if (L.alfa(t) <= 0) return;
  const col = L.color(n), e = L.escala(n, t);
  c.save(); c.globalAlpha = L.alfa(t); c.translate(x, y); c.scale(s, s);
  PP_COMBO_DIBUJOS[L.estilo(n)](c, n, t, col, e);
  c.globalAlpha = L.alfa(t); const p = Math.min(1.25, e + 0.1);
  c.translate(0, -Math.min(105 * e, 110)); c.scale(p, p); ppComboNum(c, tr('COMBO'), 0, 0, 40, col);
  c.restore();
}
// el letrero entero, junto a la burbuja del toque (combo.i) del tablero de geometría g (ppGeom, js/comun/dibujo/pintar.js)
// (chico, al lado del dedo, subiendo y tambaleándose: PP_COMBO_LETRERO.alLado; tarea 800)
function ppComboKawaii(c, combo, g) {
  const { n, t, i } = combo;
  const [cx, cy] = i >= 0 && i < g.n * g.n ? ppCentro(g, i) : [NaN, NaN];
  // sin lienzo (pruebas), los de la regla. techo: solo en apaisado, donde el tablero llega casi al borde de arriba; abajo: sin bajar hasta el equipo
  const { ancho, techo = -Infinity } = typeof PP_V === 'undefined' ? {} : PP_DISPOSICION.avisos(PP_V);
  ppComboJunto(c, n, t, cx, cy, { arriba: Math.max(g.y - 22, techo), abajo: g.y + g.lado - 90, ancho });
}

;
// Fans of Pop · LAS PRÁCTICAS GUIADAS, LAS REGLAS (dominio puro; tarea 809, ADR 402). Una práctica guiada es un tablero pequeño con la manita de Lola:
// la primera vez que entras en un nivel donde aparece una mecánica nueva, Lola te la enseña en 3 o 4 toques y luego entras en el nivel de verdad.
// Aquí solo están las cuentas: cuándo sale una práctica (por los récords que ya tienes, sin guardar nada más que cuántas veces se vio), la
// forma del nivel de práctica y el avance toque a toque. Sin reloj, azar, SAVE ni dibujo. La tabla de prácticas es de js/comun/practicas/practicas-datos.js
// y quien las lanza en el juego, js/comun/practicas/practica-juego.js. Forma de una práctica (ver el documento de la Guía de Pop):
//   { id, pagina, titulo, enlaces: [{ mundo, l, difs }], desde?: { mundo, l, difs }, unaVez?, tipos?, tablero, pasos: [{ casilla, frase }], final }
// · enlaces: los niveles de la mecánica (mundo desde 0, nivel desde 1, dificultades 0 fácil, 1 difícil, 2 pesadilla). Sale mientras no hayas ganado ninguno.
// · desde + unaVez: la regla especial de la práctica de combos: en cualquier nivel normal desde ese punto y solo la primera vez.
// · tipos: los tipos de nivel en que puede salir (por defecto, solo 'normal': ni jefe, ni duelo, ni Nim, ni tutorial). Las de la tabla final del ADR 402 piden
//   también 'tutorial': el generador marca como tutorial el nivel 1 fácil de cada mundo (js/comun/mundos/regiones/limite.js) y justo ahí aparece la mecánica.
'use strict';
const PP_PRACTICAS_R = (() => {
  const PREFIJO = Object.freeze(['', 'd', 'p']);   // como ppPrefijo (js/comun/mundos/niveles.js): la clave de SAVE.mejor
  const SIN = Object.freeze({ sale: false, saltar: false });
  const TIPOS = Object.freeze(['normal']);
  const tipoDe = d => (d.nim ? 'nim' : d.jefe ? 'jefe' : d.tutorial || d.practica ? 'tutorial' : 'normal');
  const difDe = d => (d.lo || d.dif === 2 ? 2 : d.dif ? 1 : 0);
  // el nivel que se va a abrir, como lo lee la práctica: { mundo, l, dif, tipo }; null si no hay nivel
  const entradaDe = d => (d ? Object.freeze({ mundo: d.mundo, l: d.l, dif: difDe(d), tipo: tipoDe(d) }) : null);
  const desdeAlcanza = (a, e) => a.difs.includes(e.dif) && (e.mundo > a.mundo || (e.mundo === a.mundo && e.l >= a.l));
  const enlazado = (p, e) => (p.desde ? desdeAlcanza(p.desde, e) : p.enlaces.some(n => n.mundo === e.mundo && n.l === e.l && n.difs.includes(e.dif)));
  // ¿has ganado algún nivel enlazado, en cualquier dificultad? Lo dicen los récords (`mejor`, clave de ppClaveNivel) y `inicio(mundo)`, el primer nivel global del mundo
  const ganado = (p, ctx) => p.enlaces.some(n => n.difs.some(df => (ctx.mejor || {})[PREFIJO[df] + (ctx.inicio(n.mundo) + n.l - 1)] > 0));
  // ¿sale la práctica `p` al entrar en `e`? ctx: { mejor, vistas, consejos, inicio }. `saltar`: desde la segunda vez se puede saltar
  function sale(p, e, ctx) {
    if (!e || !(p.tipos || TIPOS).includes(e.tipo) || !ctx.consejos || !enlazado(p, e)) return SIN;
    if (p.unaVez ? ctx.vistas >= 1 : ganado(p, ctx)) return SIN;
    return Object.freeze({ sale: true, saltar: ctx.vistas >= 1 });
  }
  // el primer nivel de la práctica (para abrirla a mano desde el panel DEV)
  function primerNivel(p) {
    const n = p.desde || p.enlaces[0];
    return Object.freeze({ mundo: n.mundo, l: n.l, dif: n.difs[0] });
  }
  // el nivel de la práctica: el tablero literal, sin amigos atrapados y con toques de sobra (no se puede perder). g 0 y mundo 0: no cuesta corazón ni enseña las ayudas.
  // `fondo`: el dibujo de fondo del mundo del nivel al que lleva (tarea 902; ppFondoDeNivel lo pinta en vez del Jardín); sin él, el del mundo 0
  function nivelDe(p, fondo = null) {
    const t = p.tablero;
    const lo = t.lo ? { dif: 2, lo: true, reg: t.reg || null } : {};   // pesadilla: el «Lights Out» del motor (ppTocaLO), con la regla de su mundo; su `opt` son los toques de la práctica
    return { g: 0, mundo: 0, l: 0, lado: t.lado, mask: Uint8Array.from(t.mask), need: [...t.need], esp: t.esp ? Uint8Array.from(t.esp) : null, opt: t.lo ? p.pasos.map(s => s.casilla) : [],
      limite: t.limite, amigos: 0, tutorial: true, practica: true, ...(p.ayuda ? { ayuda: p.ayuda } : {}), ...(t.nim ? { nim: { rival: 'ceo', fallo: 0, ...(t.regla ? { regla: t.regla, vista: Infinity } : {}) } } : {}), ...(fondo ? { fondo } : {}), ...lo };
  }
  // si el nivel al que lleva se juega deslizando ('tramo'), la práctica también: la misma (id), con su tablero, pasos y frases de `tramo`
  const variante = (p, regla) => (regla === 'tramo' && p.tramo ? Object.freeze({ ...p, ...p.tramo }) : p);
  // las burbujas por las que hay que deslizar tras `hechos` pasos (null: este paso no es de deslizar)
  const desliza = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].desliza ?? null : null);
  // ¿vale soltar estas? Justo las del paso, ni más ni menos
  const vale = (pasos, hechos, celdas) => { const d = desliza(pasos, hechos); return !!d && d.length === celdas.length && d.every(i => celdas.includes(i)); };
  // la casilla que marca la manita tras `hechos` pasos (null: ya se han hecho todos, o toca pulsar un botón)
  const marca = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].casilla ?? desliza(pasos, hechos)?.[0] ?? null : null);
  // el botón que toca pulsar (las prácticas de las ayudas, practicas-ayudas.js), o null
  const boton = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].boton ?? null : null);
  // solo vale tocar la casilla de la manita (o las del paso de deslizar; así los pasos, el combo y lo que dice Lola no se descuadran); acabados los pasos, ya no vale ninguna
  const bloquea = (pasos, hechos, i) => (desliza(pasos, hechos) ? !desliza(pasos, hechos).includes(i) : marca(pasos, hechos) === null || i !== marca(pasos, hechos));
  // las monedas de un paso: solo las prácticas que lo dicen (`monedas`, la de combos) pagan algo
  const monedasDe = (p, combo) => (p.monedas ? p.monedas(combo) : 0);
  return Object.freeze({ PREFIJO, entradaDe, sale, primerNivel, nivelDe, variante, desliza, vale, marca, boton, bloquea, monedasDe });
})();

;
// Fans of Pop · LA PRÁCTICA DE COMBOS, SUS DATOS Y SU REGLA ESPECIAL (tarea 396, Pepins 26-11-2026: «un nivel del principio en el que Lola explique
// los combos con ejemplos prácticos», guiado con la manita y en el nivel 6). Desde la tarea 809 es una entrada más de la tabla de prácticas guiadas
// (js/comun/practicas/practicas-datos.js, reglas en practicas-reglas.js): aquí quedan solo lo suyo, que no tienen las demás: su tablero de 5x5 lleno
// con 4 toques que hacen pop en 3 o más cada uno, seguidos (COMBO x2, x3 y x4), sus monedas de x3 y x4 y su regla de salir UNA sola vez, en cualquier
// nivel normal fácil desde el 6 del Jardín (o, para quien ya pasó de ahí, de su próximo nivel normal). Funciones puras: sin reloj, azar, SAVE ni dibujo.
'use strict';
const PP_COMBO_GUIA_R = (() => {
  const LADO = 5, DESDE = 6;   // el tablero de práctica y el primer nivel del Jardín en el que sale (el 4 ya explica las ayudas y el 5 es un duelo)
  // los toques guiados (celda del 5x5 y lo que dice Lola al marcarla). Con el tablero lleno, cada uno hace pop en 3 o más:
  // 6 (5 burbujas) → 18 (5, COMBO x2) → 16 (3, x3) → 9 (4, x4)
  const PASOS = Object.freeze([
    Object.freeze({ celda: 6, t: '¡Practica los combos! Toca la manita: pop en 3 o más.' }),
    Object.freeze({ celda: 18, t: '¡Otra vez, seguido! Así se hace un COMBO.' }),
    Object.freeze({ celda: 16, t: '¡Muy bien! Desde COMBO x3 ganas monedas.' }),
    Object.freeze({ celda: 9, t: 'Más combo, más monedas. ¡Una más!' }),
  ]);
  const FINAL = '¡Genial! Ahora encadena combos en el nivel.';
  // las monedas de un paso de la práctica: como en el juego, desde x3 (x3 = 1, x4 = 2)
  const monedas = combo => (Number.isFinite(combo) && combo >= 3 ? Math.floor(combo) - 2 : 0);
  // su entrada de la tabla de prácticas: 5x5 lleno, con toques de sobra (no se puede perder)
  const ENTRADA = Object.freeze({
    id: 'combos', pagina: 'combos', titulo: 'Práctica de combos', unaVez: true, vistaClave: 'comboGuia', marcas: Object.freeze(['comboGuia', 'combo']),
    saltarLola: true, enlaces: Object.freeze([]), desde: Object.freeze({ mundo: 0, l: DESDE, difs: Object.freeze([0]) }),
    tablero: Object.freeze({ lado: LADO, mask: Object.freeze(new Array(LADO * LADO).fill(1)), need: Object.freeze(new Array(LADO * LADO).fill(1)), esp: null, limite: 30 }),
    pasos: Object.freeze(PASOS.map(p => Object.freeze({ casilla: p.celda, frase: p.t }))), final: FINAL, monedas,
  });
  const R = PP_PRACTICAS_R;
  // ¿sale la práctica antes del nivel d? Solo si aún no la viste y con los consejos de Lola encendidos (`callada`: los apagaste), en un nivel normal
  // fácil del camino (ni difícil, ni pesadilla, ni duelo, ni jefe) desde el nivel DESDE del Jardín
  const sale = (d, vista, callada = false) => R.sale(ENTRADA, R.entradaDe(d), { vistas: vista ? 1 : 0, consejos: !callada }).sale;
  const nivel = () => R.nivelDe(ENTRADA);
  const marca = hechos => R.marca(ENTRADA.pasos, hechos);
  const bloquea = (hechos, i) => R.bloquea(ENTRADA.pasos, hechos, i);
  return Object.freeze({ LADO, DESDE, PASOS, FINAL, ENTRADA, sale, nivel, marca, monedas, bloquea });
})();

;
// Fans of Pop · LAS PRÁCTICAS GUIADAS, LA TABLA (solo datos; tarea 809, ADR 402). Una entrada por práctica; añadir una es añadir su entrada aquí,
// su inglés en idioma/en-practicas.js y su guion de prueba en tests/pop/comun/practicas/ (cómo: docs/guia/juegos/pop/practicas-guiadas.md).
// Cada entrada (la forma, en practicas-reglas.js):
// · id: su nombre en SAVE.tuto.practicas (cuántas veces se vio). pagina: la página de la agenda de Lola que queda sabida al verla (js/comun/agenda/agenda-datos.js), o null si su mundo no tiene página propia.
// · titulo: lo que se lee en la cabecera del tablero.
// · tipos: los tipos de nivel en que sale (por defecto, solo normal); el nivel 1 fácil de cada mundo es de tipo tutorial, así que las de la tabla final lo piden.
// · enlaces: los niveles de la mecánica: mundo (desde 0), l (desde 1) y dificultades (0 fácil, 1 difícil, 2 pesadilla).
// · tablero: lado, mask (1 = casilla; admite los bits de túnel), need (golpes que aguanta cada una), esp (tipos de PP_ESP, o null) y limite (toques de sobra). Las de pesadilla añaden lo: true y reg (la regla de PP_PES_REGLA, null = cruz), y su need es 1 en las levantadas.
// · pasos: los toques guiados: la casilla de la manita y lo que dice Lola al marcarla (una frase corta por toque). final: lo que dice al acabar.
// Los textos van en español y pasan por tr() al mostrarse. Se carga tras js/comun/combos/combo-guia-reglas.js, que lleva la entrada de combos.
'use strict';
const PP_PRACTICAS_DATOS = (() => {
  const f = Object.freeze;
  const paso = (casilla, frase) => f({ casilla, frase });
  const enlace = (mundo, l, difs) => f({ mundo, l, difs: f(difs) });
  // un tablero a mano sin repetir 25 cifras: `rejilla(lado, [[valor, [casillas]], ...], base)` (base: lo que vale el resto). Los tipos de burbuja van en número porque esta
  // tabla se carga sin los mundos: PP_ESP = hielo 1, concha 2, cohete 3, burbujeante 4, pétalo 5, aspa 6, aspa de hielo 7, grande 8, larga 9, camaleón 10, moneda 12, planeta 13, agujeros 14 y 15
  const rejilla = (lado, partes, base = 0) => f(partes.reduce((a, [v, cs]) => { for (const c of cs) a[c] = v; return a; }, Array(lado * lado).fill(base)));
  // una práctica de las de la tabla final del ADR 402: en el nivel 1 de su mundo (mundo desde 1 en la tabla; aquí, `mundo - 1`), fácil y difícil
  const practica = (id, pagina, titulo, mundo, tablero, pasos, final) => f({
    id, pagina, titulo, marcas: f([]), tipos: f(['normal', 'tutorial']), enlaces: f([enlace(mundo - 1, 1, [0, 1])]),
    tablero: f({ ...tablero, limite: 12 }), pasos: f(pasos.map(([c, fr]) => paso(c, fr))), final,
  });
  // una práctica de la PESADILLA (tabla final del ADR 402): el nivel 1 del primer mundo con esa regla, solo en pesadilla (dificultad 2). El nivel de pesadilla no es «tutorial» (tipo normal) y
  // su tablero es el «Lights Out» del motor: `need` 1 = burbuja levantada y tocar da la vuelta a ella y a sus vecinas según `reg` (null = la cruz; 'aspa', 'grande', 'larga', 'damero', 'ocho': PP_PES_REGLA)
  const pesadilla = (id, pagina, titulo, mundo, reg, tablero, pasos, final) => f({
    ...practica(id, pagina, titulo, mundo, { ...tablero, lo: true, reg }, pasos, final), tipos: f(['normal']), enlaces: f([enlace(mundo - 1, 1, [2])]),
  });
  // la nata (mundo índice 1, la Pastelería): un tablero de 3x3 con una normal suelta y una de nata en la esquina de enfrente. La nata pide dos golpes
  const NATA = f({
    id: 'nata', pagina: 'w2n1', titulo: 'Práctica: la nata', marcas: f([]), tipos: f(['normal', 'tutorial']),   // el nivel 1 fácil de cada mundo es «tutorial» para el generador
    enlaces: f([enlace(1, 1, [0, 1])]),
    tablero: f({ lado: 3, mask: f([1, 1, 1, 1, 1, 1, 1, 1, 1]), need: f([1, 0, 0, 0, 0, 0, 0, 0, 2]), esp: null, limite: 12 }),
    pasos: f([
      paso(0, '¡Practica! Toca la manita: las normales hacen pop.'),
      paso(8, 'Esta es de nata: el primer golpe solo la agrieta.'),
      paso(8, '¡Otro golpe y pop! La nata necesita dos.'),
    ]),
    final: '¡Muy bien! Ahora, a por la nata del nivel.',
  });
  // --- Dulce Hogar y Valle Arcoíris (mundos 3 a 16; tarea 809, nodo N9). Cada tablero es una solución mínima: sus pasos son los toques del resolvedor ---
  const HIELO = practica('hielo', 'w3n1', 'Práctica: el hielo', 3,   // el hielo solo se rompe tocándolo: la cruz de la de al lado no le llega
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 2, 4, 8]]]), esp: rejilla(3, [[1, [4]]]) }, [
      [1, 'Toca esta: caen las de al lado, pero el hielo no.'],
      [4, 'El hielo sigue ahí: solo se rompe tocándolo a él.'],
      [8, 'Las normales, como siempre: un toque y pop.'],
    ], '¡Muy bien! Ahora, a por el hielo del nivel.');
  const CONCHA = practica('concha', 'w4n1', 'Práctica: la concha', 4,   // tocar una concha revienta solo ella (las conchas del ejemplo no tienen una normal pegada)
    { lado: 3, mask: rejilla(3, [[1, [0, 1, 6, 7, 8]]]), need: rejilla(3, [[1, [0, 1, 6, 7, 8]]]), esp: rejilla(3, [[2, [0, 1]]]) }, [
      [0, 'Toca la concha: hace pop ella solita, sin sus vecinas.'],
      [1, 'La de al lado sigue ahí. ¡Toca esta concha también!'],
      [7, 'Una normal sí se lleva por delante a sus vecinas.'],
    ], '¡Muy bien! Ahora, a por las conchas del nivel.');
  const CEREZA = practica('cereza', 'w5n1', 'Práctica: la cereza', 5,   // la cereza (en el centro, con una normal en cada lado) pide tres golpes
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [1, 3, 5, 7]], [3, [4]]]), esp: null }, [
      [4, 'Primer golpe: caen las de al lado y la cereza aguanta.'],
      [4, 'Segundo golpe: sigue ahí. ¡Ya solo le queda uno!'],
      [4, '¡Tercer golpe y pop! La cereza necesita tres.'],
    ], '¡Muy bien! Ahora, a por la cereza del nivel.');
  const COHETE = practica('cohete', 'w7n1', 'Práctica: el cohete', 7,   // al reventar, el cohete levanta las de su fila que ya estaban reventadas (aquí, las dos de la derecha)
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 4, 5, 8]]]), esp: rejilla(3, [[3, [0]]]) }, [
      [5, 'Toca esta: un pop normal, con las de su cruz.'],
      [0, 'Ahora el cohete: al hacer pop levanta las de su fila.'],
      [1, '¡Han vuelto a subir! Tócalas otra vez y listo.'],
    ], '¡Muy bien! Ahora, a por el cohete del nivel.');
  const BURBUJEANTE = practica('burbujeante', 'w8n1', 'Práctica: la burbujeante', 8,   // la burbujeante revienta un cuadrado de 3x3 (el 4x4 deja dos esquinas fuera)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 15]]]), esp: rejilla(4, [[4, [5]]]) }, [
      [5, 'La burbujeante hace pop en un cuadrado de 3x3 de golpe.'],
      [3, 'Las de fuera del cuadrado se quedan: toca esta.'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la burbujeante del nivel.');
  const PETALO = practica('petalo', 'w9n1', 'Práctica: el pétalo', 9,   // el pétalo revienta su columna entera (dos pétalos, una columna cada uno, y una normal suelta)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 3, 4, 6, 7, 8, 11, 12, 15]]]), esp: rejilla(4, [[5, [4, 7]]]) }, [
      [4, 'El pétalo hace pop en su columna entera, de arriba abajo.'],
      [7, 'Otro pétalo: otra columna entera de un solo toque.'],
      [6, 'Y la que queda, con un toque normal.'],
    ], '¡Muy bien! Ahora, a por los pétalos del nivel.');
  const ASPA = practica('aspa', 'pocas_aspa', 'Práctica: el aspa', 11,   // el aspa revienta sus 4 esquinas, no las de los lados (el mundo 11 no tiene página propia en la agenda: la de «Las aspas»)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 5, 7, 8, 10, 13]]]), esp: rejilla(4, [[6, [5]]]) }, [
      [5, 'El aspa hace pop en sus cuatro esquinas, no al lado.'],
      [7, 'Las que no están en una esquina, con toques normales.'],
      [13, 'Y la última, otro toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas del nivel.');
  const ASPA_HIELO = practica('aspaHielo', 'w13n1', 'Práctica: el aspa de hielo', 13,   // el aspa de hielo solo se rompe tocándola (como el hielo): la cruz de la de arriba no le llega
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 5, 8, 10, 15]]]), esp: rejilla(4, [[7, [5]]]) }, [
      [1, 'Toca esta: el aspa de hielo no se rompe de rebote.'],
      [5, 'Tócala a ella: ¡pop en sus esquinas, como un aspa!'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas de hielo.');
  const ASPA_GRANDE = practica('aspaGrande', 'pocas_aspaGrande', 'Práctica: el aspa grande', 14,   // sus esquinas a 1 casilla (0, 2, 8, 10) y a 2 (15)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 3, 5, 8, 10, 12, 15]]]), esp: rejilla(4, [[8, [5]]]) }, [
      [5, 'El aspa grande llega a las esquinas a una y dos casillas.'],
      [3, 'La que queda fuera de su alcance, con un toque normal.'],
      [12, 'Y esta otra también. ¡Tres toques en total!'],
    ], '¡Muy bien! Ahora, a por las aspas grandes.');
  const ASPA_LARGA = practica('aspaLarga', 'w15n1', 'Práctica: el aspa larga', 15,   // el aspa larga en (1,1) de un 5x5 llega hasta la esquina de enfrente (24), que la grande deja
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 2, 4, 6, 10, 12, 18, 20, 24]]]), esp: rejilla(5, [[9, [6]]]) }, [
      [6, 'El aspa larga hace pop en sus dos diagonales enteras.'],
      [4, 'Las que se quedan fuera, con toques normales.'],
      [20, 'Y la última, otro toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas largas.');
  const CAMALEON = practica('camaleon', 'w16n1', 'Práctica: el camaleón', 16,   // el camaleón empieza de aspa y cada toque suyo lo cambia a cruz y vuelta; aguanta dos golpes para verle las dos caras
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 4, 6, 8, 9, 10, 15]], [2, [5]]]), esp: rejilla(4, [[10, [5]]]) }, [
      [5, 'El camaleón empieza de aspa: pop en las esquinas.'],
      [5, 'Cada toque lo cambia: ahora es cruz. ¡Pop a sus vecinas!'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por el camaleón del nivel.');
  // --- Mundo Píxel y Espacio Profundo (mundos 21 a 34; tarea 809, nodo N10) ---
  const TUNEL_FILAS = practica('tunelFilas', 'w21n1', 'Práctica: el túnel de filas', 21,   // máscara 3 = burbuja + túnel de fila (PP_TUNEL.fila = 2): solo hay las dos puntas de cada fila, así que se alcanzan entre sí
    { lado: 5, mask: rejilla(5, [[3, [0, 4, 10, 14, 20, 24]]]), need: rejilla(5, [[1, [0, 4, 10, 14, 20, 24]]]), esp: null }, [
      [0, 'Toca esta: lo que sale por un lado entra por el otro.'],
      [10, 'Otra fila con túnel: sus dos puntas caen a la vez.'],
      [20, '¡Y la última fila! Un toque, dos burbujas.'],
    ], '¡Muy bien! Ahora, a por los túneles del nivel.');
  const TUNEL_COLUMNAS = practica('tunelColumnas', 'w23n1', 'Práctica: el túnel de columnas', 23,   // máscara 5 = burbuja + túnel de columna (PP_TUNEL.columna = 4): lo mismo, de arriba abajo
    { lado: 5, mask: rejilla(5, [[5, [0, 2, 4, 20, 22, 24]]]), need: rejilla(5, [[1, [0, 2, 4, 20, 22, 24]]]), esp: null }, [
      [0, 'Toca esta: lo que sale por arriba entra por abajo.'],
      [2, 'Otra columna con túnel: sus dos puntas caen a la vez.'],
      [4, '¡Y la última columna! Un toque, dos burbujas.'],
    ], '¡Muy bien! Ahora, a por los túneles del nivel.');
  const MONEDA = practica('moneda', 'w25n1', 'Práctica: la moneda', 25,   // la moneda hace pop como una normal y al reventar del todo regala un toque (el límite de la práctica ya sobra)
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 3, 5, 6, 8]]]), esp: rejilla(3, [[12, [5]]]) }, [
      [5, 'Toca la moneda: al hacer pop te regala un toque más.'],
      [0, 'Mira arriba: el contador de toques ganó uno.'],
      [6, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las monedas del nivel.');
  const TESORO = practica('tesoro', 'w26n1', 'Práctica: el tesoro', 26,   // moneda escondida: aguanta el primer golpe y sale con el segundo
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[2, [0]], [1, [5, 7, 8]]]), esp: rejilla(3, [[12, [0]]]) }, [
      [0, 'Esta esconde una moneda: el primer golpe no la saca.'],
      [0, '¡Segundo golpe! Sale la moneda y te regala un toque.'],
      [8, 'Y las normales, de un toque. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por los tesoros del nivel.');
  const PLANETA = practica('planeta', 'w31n1', 'Práctica: el planeta', 31,   // el planeta (centro de un 5x5) hace pop en su anillo, las de a dos casillas; las dos pegadas a él se quedan
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 4, 7, 12, 17, 20, 24]]]), esp: rejilla(5, [[13, [12]]]) }, [
      [12, 'El planeta hace pop en su anillo, a dos casillas.'],
      [7, 'Las pegadas al planeta no entran en su anillo: toca esta.'],
      [17, 'Y esta otra, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por los planetas del nivel.');
  const AGUJEROS = practica('agujeros', 'w34n1', 'Práctica: los agujeros gemelos', 34,   // los agujeros (casillas sin burbuja, 5 y 10) llevan la cruz de un toque al otro lado de su gemelo: 4 y 11, 1 y 14, 6 y 9
    { lado: 4, mask: rejilla(4, [[0, [5, 10]]], 1), need: rejilla(4, [[1, [1, 4, 6, 9, 11, 14]]]), esp: rejilla(4, [[14, [5]], [15, [10]]]) }, [
      [4, 'Toca junto al agujero: la cruz sale por su gemelo.'],
      [1, 'Otra vez: entra por un agujero y sale por el otro.'],
      [6, '¡Otro salto! Un toque, dos burbujas, sin tocarse.'],
    ], '¡Muy bien! Ahora, a por los agujeros del nivel.');
  // --- La Pesadilla (tarea 809, nodo N8): tocar da la vuelta a la burbuja y a sus vecinas; las hundidas vuelven a subir. Los pasos son una solución mínima (PP_PES_REGLA.minimo) ---
  const PES_CRUZ = pesadilla('pesCruz', 'modoPesadilla', 'Práctica: la primera pesadilla', 1, null,   // 3x3 con todas levantadas menos la 7: la 6 la levanta y la 8 la vuelve a hundir
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 2, 3, 4, 5, 6, 8]]]), esp: null }, [
      [1, 'Toca esta: se hunden ella y sus vecinas en cruz.'],
      [6, 'Ojo: tocar también levanta las que estaban hundidas.'],
      [8, 'Esta vuelve a hundir la de al lado. ¡Todas abajo!'],
    ], '¡Muy bien! Ahora, a por la pesadilla del nivel.');
  const PES_ASPA = pesadilla('pesAspa', 'pes_aspa', 'Práctica: pesadilla en aspa', 11, 'aspa',   // 4x4: la 6 (con 4 esquinas), la 2 (sube la 5) y la 0 (la hunde otra vez)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 3, 6, 7, 9, 11]]]), esp: null }, [
      [6, 'El aspa da la vuelta a ella y a sus cuatro esquinas.'],
      [2, 'Los lados no cambian. ¡Y la del centro vuelve a subir!'],
      [0, 'Esta la hunde otra vez. ¡Todas abajo!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa.');
  const PES_GRANDE = pesadilla('pesAspaGrande', 'pes_grande', 'Práctica: pesadilla en aspa grande', 14, 'grande',   // 4x4: esquinas a una y dos casillas; la 2 sube la 5 y la 0 la vuelve a hundir
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 6, 7, 8, 9, 10, 12]]]), esp: null }, [
      [2, 'El aspa grande llega a las esquinas a una y dos casillas.'],
      [0, 'Esta hunde la del centro, que había subido. ¡Cuidado!'],
      [12, 'Y la última lo deja todo hundido. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa grande.');
  const PES_LARGA = pesadilla('pesAspaLarga', 'pes_larga', 'Práctica: pesadilla en aspa larga', 15, 'larga',   // 5x5: dos diagonales enteras que se cruzan en el centro (sube y vuelve a bajar) y la tercera
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 1, 4, 5, 6, 7, 8, 13, 16, 18, 19, 20, 24]]]), esp: null }, [
      [0, 'El aspa larga da la vuelta a su diagonal entera.'],
      [4, 'Otra diagonal entera: se cruzan en el centro.'],
      [1, 'Y esta deja todo hundido. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa larga.');
  const PES_DAMERO = pesadilla('pesDamero', 'pes_damero', 'Práctica: pesadilla en damero', 16, 'damero',   // 4x4: casillas de aspa (x+y par) y de cruz (impar): la 0 y la 7 son aspa, la 12 es cruz
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 5, 7, 8, 10, 12, 13]]]), esp: null }, [
      [0, 'En el damero, esta casilla es de aspa: ella y su esquina.'],
      [12, 'Esta otra es de cruz: se da la vuelta con sus vecinas.'],
      [7, 'Casilla de aspa, casilla de cruz: así va el damero.'],
    ], '¡Muy bien! Ahora, a por la pesadilla en damero.');
  const PES_OCHO = pesadilla('pesOcho', 'pes_ocho', 'Práctica: pesadilla en ocho', 17, 'ocho',   // 4x4: cruz y aspa a la vez; la 6 (interior: sus ocho vecinas), y las esquinas 0 y 15
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 3, 4, 6, 7, 9, 14, 15]]]), esp: null }, [
      [6, 'El ocho es cruz y aspa a la vez: sus ocho vecinas.'],
      [0, 'En una esquina caben menos vecinas: solo tres.'],
      [15, 'Y la otra esquina lo deja todo hundido.'],
    ], '¡Muy bien! Ahora, a por la pesadilla en ocho.');
  const lista = f([PP_COMBO_GUIA_R.ENTRADA, NATA, HIELO, CONCHA, CEREZA, COHETE, BURBUJEANTE, PETALO, ASPA, ASPA_HIELO, ASPA_GRANDE, ASPA_LARGA, CAMALEON,
    TUNEL_FILAS, TUNEL_COLUMNAS, MONEDA, TESORO, PLANETA, AGUJEROS, PES_CRUZ, PES_ASPA, PES_GRANDE, PES_LARGA, PES_DAMERO, PES_OCHO]);
  const porId = id => lista.find(p => p.id === id) || null;
  return f({ lista, porId });
})();

;
// Fans of Pop · LAS PRÁCTICAS DE LAS AYUDAS (datos y reglas puras; tarea 1005): martillo, bomba, +3 toques, pista de Lola y deshacer. Son prácticas guiadas como las de
// practicas-datos.js, pero enseñan un BOTÓN: la ayuda va prestada, un paso puede pedir pulsar su botón y al acabarla por primera vez Lola regala una.
// Las abre js/comun/practicas/practica-juego.js. Sin reloj, azar, SAVE ni dibujo.
// · ayuda: su clave en PP_CFG.ayudas. desde: { mundo, l } el primer nivel del camino en que sale; tipos: 'normal' o 'nim' (los duelos); difs: las dificultades.
// · pasos: { casilla, frase } (la manita en una burbuja) o { boton, frase } (la manita en el botón: la clave de una ayuda, o 'listo' en un duelo).
// · tablero: como en practicas-datos.js; con nim: true es un duelo por filas contra un rival que no falla.
// Cuándo sale (toca): desde su nivel, una sola vez (hasta acabarla o saltarla) y solo una por nivel, para que a quien ya jugaba no le salgan las cinco seguidas.
'use strict';
const PP_PRACTICAS_AYUDAS = (() => {
  const f = Object.freeze;
  const LLENO = lado => f(Array(lado * lado).fill(1));
  const con = (lado, casillas) => f(Array.from({ length: lado * lado }, (_, i) => (casillas.includes(i) ? 1 : 0)));
  const toca = (casilla, frase) => f({ casilla, frase });
  const pulsa = (boton, frase) => f({ boton, frase });
  const desliza = (casillas, frase) => f({ desliza: f(casillas), frase });
  const JEFE_2 = f({ mundo: 1, l: 20 });   // en fácil solo los jefes son duelo, y el del Jardín es su tutorial: las ayudas del duelo, desde el del mundo 2
  const ayuda = (id, titulo, l, tablero, pasos, final, tramo = null) => {
    const nim = !!tablero.nim;
    return f({ id, ayuda: id, titulo, pagina: nim ? 'ayudasDuelo' : 'ayudas', marcas: f([]), desde: f({ mundo: 0, l }), tipos: f([nim ? 'nim' : 'normal']), difs: f(nim ? [0, 1, 2] : [0, 1]),
      ...(nim ? { desdeFacil: JEFE_2 } : {}),
      tablero: f({ esp: null, limite: 12, ...tablero }), pasos: f(pasos), final,
      // la misma, deslizando (sin ¡LISTO!), cuando su nivel se juega así (jefes y sus reglas: js/comun/nim/duelo-cruz.js)
      ...(tramo ? { tramo: f({ tablero: f({ esp: null, limite: 12, ...tablero, regla: 'tramo' }), pasos: f(tramo) }) } : {}) });
  };
  const lista = f([
    ayuda('martillo', 'Práctica: el martillo', 4, { lado: 3, mask: LLENO(3), need: con(3, [1, 3, 4, 5, 7, 8]) }, [
      toca(4, 'Toca la manita: caen las de al lado.'),
      pulsa('martillo', 'Queda una suelta. ¡Pulsa el martillo!'),
      toca(8, 'Ahora toca la burbuja. ¡El martillo no gasta toque!'),
    ], '¡Muy bien! Toma un martillo de regalo.'),
    ayuda('bomba', 'Práctica: la bomba', 6, { lado: 4, mask: LLENO(4), need: con(4, [0, 1, 2, 4, 5, 6, 8, 9, 10, 15]) }, [
      pulsa('bomba', '¡Cuántas juntas! Pulsa la bomba.'),
      toca(5, 'Toca el centro: hace pop en todo el cuadrado.'),
      toca(15, 'Y no ha gastado toque. Acaba con esta.'),
    ], '¡Muy bien! Toma una bomba de regalo.'),
    ayuda('toques3', 'Práctica: +3 toques', 7, { lado: 4, mask: LLENO(4), need: con(4, [0, 3, 15]), limite: 2 }, [
      toca(0, 'Tienes 2 toques y hay 3 burbujas. Toca esta.'),
      pulsa('toques3', 'Queda 1 toque y faltan 2. ¡Pulsa +3 toques!'),
      toca(3, '¡Tres toques más! Sigue con esta.'),
      toca(15, 'Y la última. ¡Te han sobrado toques!'),
    ], '¡Muy bien! Toma +3 toques de regalo.'),
    ayuda('pista', 'Práctica: la pista de Lola', 10, { lado: 3, mask: con(3, [0, 1, 3]), need: con(3, [0, 1, 3]), nim: true }, [
      pulsa('pista', 'Pierde quien toca la última. ¡Pulsa la pista!'),
      toca(0, 'Te marco la jugada buena: toca esta…'),
      toca(1, '…y esta, de la misma fila.'),
      pulsa('listo', 'Pulsa ¡LISTO!: al rival solo le queda la última.'),
    ], '¡Muy bien! Toma una pista de regalo.', [
      pulsa('pista', 'Pierde quien toca la última. ¡Pulsa la pista!'),
      desliza([0, 1], 'Te marco la jugada buena: ¡desliza por estas!'),
    ]),
    ayuda('deshacer', 'Práctica: deshacer', 10, { lado: 3, mask: con(3, [0, 1, 3, 4, 6]), need: con(3, [0, 1, 3, 4, 6]), nim: true }, [
      toca(0, 'Vamos a fallar adrede. Toca esta.'),
      pulsa('listo', 'Ahora pulsa ¡LISTO! y juega el rival.'),
      pulsa('deshacer', '¡Uy, así pierdes! Pulsa Deshacer en tu turno.'),
      toca(6, 'Has vuelto atrás. Esta es la jugada buena.'),
    ], '¡Muy bien! Toma un Deshacer de regalo.', [
      desliza([0, 1], 'Vamos a fallar adrede. Desliza por estas.'),
      pulsa('deshacer', '¡Uy, así pierdes! Pulsa Deshacer en tu turno.'),
      desliza([6], 'Has vuelto atrás. Esta es la jugada buena.'),
    ]),
  ]);
  const porId = id => lista.find(p => p.id === id) || null;
  // desde qué nivel sale en esa dificultad (0 fácil)
  const desdeDe = (p, dif) => (dif === 0 && p.desdeFacil ? p.desdeFacil : p.desde);
  const alcanza = (p, e) => { const d = desdeDe(p, e.dif); return e.mundo > d.mundo || (e.mundo === d.mundo && e.l >= d.l); };
  // ¿qué práctica sale al entrar en `e` (PP_PRACTICAS_R.entradaDe)? ctx: { consejos, hechas: { id: true }, vistas: { id: n }, clave (la del nivel), ultima (la del nivel de la
  // última que salió), pasado(desde) (¿ya ganaste su primer nivel?) }. Devuelve { p, saltar } o null; `saltar`: a quien ya jugaba, o desde la segunda vez
  function tocaEn(e, ctx) {
    if (!e || !ctx.consejos) return null;
    const p = lista.find(x => !ctx.hechas[x.id] && x.tipos.includes(e.tipo) && x.difs.includes(e.dif) && alcanza(x, e));
    if (!p || (ctx.ultima === ctx.clave && !ctx.vistas[p.id])) return null;
    return f({ p, saltar: (ctx.vistas[p.id] || 0) >= 1 || ctx.pasado(desdeDe(p, e.dif)) });
  }
  return f({ lista, porId, desdeDe, toca: tocaEn });
})();

;
// Fans of Pop · LAS PRÁCTICAS GUIADAS EN EL JUEGO (aplicación; tarea 809, ADR 402; antes, solo la de combos, tarea 396: js/comun/combos/combo-guia.js).
// Antes de entrar en un nivel (ppEntra, js/comun/partida/partida.js) pregunta a las reglas (practicas-reglas.js) si toca una práctica de la tabla
// (practicas-datos.js): si toca, apunta la vista al empezar (SAVE.tuto.practicas[id], cuántas veces; la de combos sigue en SAVE.tuto.comboGuia, una sola
// vez), arma el tablero literal, pone la manita y las frases de Lola, y al acabar entra solo en el nivel de verdad. Desde la segunda vez sale un botón
// «Saltar» que entra directo. En la práctica solo vale tocar la burbuja de la manita, no cuesta corazones, no da estrellas ni monedas de nivel ni ranking
// (PP_COMBO.toque la ignora), el equipo no actúa (ppEquipoNivel) y solo paga monedas la que lo dice (la de combos, en sus pasos x3 y x4). Las prácticas
// Con los consejos apagados no sale ninguna.
// · antes(d, seguir): si toca práctica la abre y devuelve true; `seguir()` entra luego en el nivel.
// · bloquea(T, i): ¿se ignora ese toque? · tras(T): tras cada toque bueno, la manita y Lola pasan al siguiente paso y, al acabar, al nivel.
// · resuelto(T): si el tablero de la práctica se resuelve con el último toque: tampoco se gana, se pasa al nivel.
// · Las de las AYUDAS (practicas-ayudas.js, tarea 1005) piden además pulsar un botón: bloqueaBoton(T, k) dice si se ignora, pulsado(T) pasa al siguiente paso y
//   senala(T, k) si la manita va en él. Se apunta la acabada o saltada en SAVE.tuto.ayudasHechas y, al acabarla la primera vez, Lola regala una.
// · abre(id): la abre a mano (panel DEV, js/dev/dev.js) y al acabar entra en su primer nivel enlazado.
'use strict';
const PP_PRACTICA = (() => {
  const R = PP_PRACTICAS_R, A = PP_PRACTICAS_AYUDAS, ESPERA = 1400, REINTENTO = 400;   // ms tras el último paso (para ver el letrero) y entre miradas si hay pausa
  const DIF = Object.freeze([false, true, 2]);   // la dificultad de las reglas (0, 1, 2) como la pide ppNivel
  let seguirCon = null, activa = null, boton = null, cuenta = false;   // cuenta: la de verdad (no la del panel DEV): se apunta y regala
  const vistasDe = p => (p.vistaClave ? (SAVE.tuto[p.vistaClave] ? 1 : 0) : ((SAVE.tuto.practicas || {})[p.id] || 0));
  const contexto = p => ({ mejor: SAVE.mejor || {}, vistas: vistasDe(p), consejos: !SAVE.sinConsejos, inicio: m => ppInicioMundo(m) });
  // la práctica que toca en el nivel `d` (la primera de la tabla) y si se puede saltar; null si ninguna
  function toca(d) {
    const e = R.entradaDe(d);
    for (const p of PP_PRACTICAS_DATOS.lista) {
      const r = R.sale(p, e, contexto(p));
      if (r.sale) return { p, saltar: r.saltar };
    }
    return A.toca(e, contextoAyudas(d));
  }
  const contextoAyudas = d => ({ consejos: !SAVE.sinConsejos, hechas: SAVE.tuto.ayudasHechas || {}, vistas: SAVE.tuto.practicas || {}, clave: ppClaveNivel(d), ultima: SAVE.tuto.ayudaEn,
    pasado: n => (SAVE.mejor || {})[R.PREFIJO[0] + (ppInicioMundo(n.mundo) + n.l - 1)] > 0 });
  // la práctica de una ayuda, acabada o saltada: no vuelve a salir
  function cierraAyuda(p) { if (cuenta && p.ayuda) { SAVE.tuto.ayudasHechas = { ...(SAVE.tuto.ayudasHechas || {}), [p.id]: true }; ppGuarda(); } }
  // el regalo de Lola al acabarla, ya en el nivel
  function regala(p) {
    if (!cuenta || !p.ayuda) return;
    ppDaAyuda(p.ayuda, 1); ppBarraAyudas(); play('ppPremio');
    ppFlota('+1 ' + tr(PP_CFG.ayudas[p.ayuda].nombre), null, 'medio', '#4fc964');
  }
  // la vista se apunta al empezar: si sales a medias, la de combos no vuelve y las demás cuentan una vez más (el botón «Saltar»)
  function registra(p, d) {
    if (p.ayuda) SAVE.tuto.ayudaEn = ppClaveNivel(d);
    for (const k of [p.pagina, ...p.marcas]) if (k) SAVE.tuto[k] = true;   // la página de la agenda queda sabida (si tiene), y Lola no repite lo de ese nivel
    if (p.vistaClave) SAVE.tuto[p.vistaClave] = true;
    else SAVE.tuto.practicas = { ...(SAVE.tuto.practicas || {}), [p.id]: vistasDe(p) + 1 };
    ppGuarda();
  }
  const fondoDe = d => (PP_MUNDOS[d.mundo] || PP_MUNDOS[0]).fondo;   // el fondo del mundo del nivel (sin el fondo propio de un nivel: la práctica es del mundo)
  const frase = (p, t) => (p.saltarLola ? { t, toque: true } : { t: tr(t), ya: true, toque: true });   // la de combos, como siempre; las demás sin el «Saltar» de Lola (que apagaría los consejos)
  // `fondo`: el del mundo del nivel al que lleva (tarea 902); si aún no ha bajado, se espera con el aviso de siempre y se vuelve a empezar.
  // `apunta`: el nivel de verdad al que lleva (null desde el panel DEV); la vista se apunta solo cuando de verdad empieza (si sales con el aviso puesto o la carga falla, no cuenta)
  function inicia(p, seguir, saltar, fondo, apunta) {
    if (PP_CARGA.espera(PP_CARGA.deFondos([fondo]), () => inicia(p, seguir, saltar, fondo, apunta))) return;
    if (apunta) registra(p, apunta);
    cuenta = !!apunta;
    seguirCon = seguir; activa = p;
    // las frases van antes de entrar: así Lola está ocupada y los demás consejos del nivel esperan (no se pierden)
    ppLolaDejaCamino();   // y lo del camino se calla, o la guía esperaría detrás (tarea 1085)
    PP_LOLA.cola.push(...p.pasos.map(s => frase(p, s.frase)));
    ppEntraEn(R.nivelDe(p, fondo), tr(p.titulo));
    const T = PP_P.T; T.mano = true; T.hechos = 0; T.guia = p; senalaPaso(T);
    if (p.ayuda) pintaBotones();   // con la manita en su botón, si empieza por él
    muestraSaltar(saltar);
  }
  // la manita del paso: en una casilla o deslizando por varias
  function senalaPaso(T) { T.pista = R.marca(T.guia.pasos, T.hechos); T.desliza = R.desliza(T.guia.pasos, T.hechos); }
  // deslizando como el nivel al que lleva
  const comoSuNivel = (p, d) => R.variante(p, d.nim && d.nim.regla);
  function antes(d, seguir) {
    const t = toca(d); if (!t) return false;
    inicia(comoSuNivel(t.p, d), seguir, t.saltar, fondoDe(d), d);
    return true;
  }
  // el botón «Saltar» (desde la segunda vez): entra directo en el nivel. Se esconde al salir de la sala
  function muestraSaltar(si) {
    if (!si && !boton) return;
    if (!boton) {
      boton = Object.assign(document.createElement('button'), { type: 'button', className: 'pp-practica-saltar', onclick: saltar });
      $pp('#pp-ui').append(boton); hook('pp-pantalla', pantalla => { if (pantalla !== 'sala') muestraSaltar(false); });
    }
    boton.textContent = tr('Saltar'); boton.hidden = !si;
  }
  function saltar() {
    if (!seguirCon || !PP_P || !PP_P.T || PP_P.T.guia !== activa) return;
    const seguir = seguirCon; seguirCon = null; cierraAyuda(activa);
    muestraSaltar(false); ppMarcaDentro(false); ppLolaCierra(); seguir();
  }
  const bloquea = (T, i) => !!T.d.practica && !!T.guia && R.bloquea(T.guia.pasos, T.hechos, i);
  // al nivel, cuando se vea el tablero (con la pausa o una ventana abierta, se espera a que se cierren)
  function pasaAlNivel(T, espera) {
    muestraSaltar(false);   // ya acabada: saltarla ahora perdería el regalo
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || !seguirCon) return;   // saliste de la práctica
      if (PP_PANT.actual !== 'sala' || PP_PANT.pausa || !$pp('#pp-modal').hidden) { pasaAlNivel(T, REINTENTO); return; }
      const seguir = seguirCon; seguirCon = null;
      muestraSaltar(false); ppMarcaDentro(false); ppLolaCierra(); PP_LOLA.cola.push({ t: T.guia.final }); cierraAyuda(T.guia);
      seguir(); regala(T.guia);
    }, espera);
  }
  function tras(T) {
    if (!T.d.practica || T.hecho) return;
    T.hechos++;
    const m = R.monedasDe(T.guia, T.combo);   // lo que promete Lola (la de combos: «desde x3 ganas monedas»), de verdad y solo esta vez
    if (m) { SAVE.monedas += m; ppGuarda(); ppFlota('+' + m, null, 'monedas', '#ffb000'); }
    senalaPaso(T);
    if (T.guia.ayuda) pintaBotones();
    if (T.hechos >= T.guia.pasos.length) { T.mano = false; pasaAlNivel(T, ESPERA); }
  }
  /* las de las ayudas: los botones */
  const enAyuda = T => !!T && !!T.d.practica && !!T.guia;
  const senala = (T, k) => enAyuda(T) && R.boton(T.guia.pasos, T.hechos) === k;
  const bloqueaBoton = (T, k) => enAyuda(T) && !senala(T, k) && !(k === 'listo' && T.nim && T.nim.regla === 'tramo');   // deslizando no hay ¡LISTO!
  const vale = (T, celdas) => !T.guia || R.vale(T.guia.pasos, T.hechos, celdas);
  function pulsado(T) { if (enAyuda(T)) { ppLolaToque(); tras(T); } }   // Lola pasa a su frase siguiente, como al tocar una burbuja
  function pintaBotones() { ppBarraAyudas(); ppNimBoton(); }
  function resuelto(T) { if (!T.d.practica) return false; pasaAlNivel(T, ESPERA); return true; }
  // la abre a mano (panel DEV): al acabar entra en su primer nivel enlazado
  function abre(id) {
    const p = PP_PRACTICAS_DATOS.porId(id) || A.porId(id), n = p.ayuda ? { ...A.desdeDe(p, 0), dif: 0 } : R.primerNivel(p), g = ppInicioMundo(n.mundo) + n.l - 1, dif = DIF[n.dif], d = ppNivel(g, dif);
    inicia(comoSuNivel(p, d), () => ppEntraEn(d, ppTituloNivel(d, g, dif)), false, fondoDe(d), null);
  }
  return Object.freeze({ antes, bloquea, tras, resuelto, abre, senala, bloqueaBoton, pulsado, vale });
})();

;
// Fans of Pop · FERIA DEL FINDE (dominio; tarea #97, ADR 151): evento en solitario de viernes 00:00 a domingo 23:59 (hora local del móvil).
// Cada nivel ganado da tickets; los tickets alcanzan tramos con premio que se recogen a mano; lo que no se recoge se entrega solo después.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo; la hora (un Date) y el azar (una función en [0, 1)) llegan por parámetro.
// Los errores son resultados con nombre: tickets, no_existe, no_alcanzado, ya_cogido. Abrir un cofre lo hace la pantalla con abreCofre.
'use strict';
const PP_FERIA = Object.freeze((() => {
  const TICKETS = Object.freeze({ nivel: 1, tresEstrellas: 2, jefe: 3 });
  const tr = (tk, premio) => Object.freeze({ tk, premio: Object.freeze(premio) });
  const TRAMOS = Object.freeze([
    tr(3, { monedas: 30 }),
    tr(6, { ayudas: Object.freeze({ martillo: 1 }) }),
    tr(10, { monedas: 50 }),
    tr(14, { infinitas: 30 }),
    tr(19, { cofre: 'pequeno' }),
    tr(24, { ayudas: Object.freeze({ bomba: 1, toques3: 1 }) }),
    tr(30, { monedas: 80 }),
    tr(36, { infinitas: 60 }),
    tr(43, { ayudas: Object.freeze({ pista: 1, deshacer: 1 }) }),
    tr(50, { cofre: 'gordo' })
  ]);
  const COFRES = Object.freeze({
    pequeno: Object.freeze({ monedas: Object.freeze([40, 80]), ayudas: 1, infinitas: 0 }),
    gordo: Object.freeze({ monedas: Object.freeze([100, 200]), ayudas: 3, infinitas: 60 })
  });
  const AYUDAS_COFRE = Object.freeze(['martillo', 'bomba', 'toques3', 'pista', 'deshacer']);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const DIA = 3;   // días de la feria abierta (viernes, sábado y domingo)
  const pad = n => String(n).padStart(2, '0');
  const idDe = f => `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`;
  // Fecha local a medianoche, a `dias` del viernes de referencia (constructor con argumentos: aguanta los cambios de hora)
  const medianoche = (ahora, dias) => new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias);
  // ventana de la feria para una hora: abierta de viernes 00:00 a domingo 23:59:59.999 locales
  function ventana(ahora) {
    const desdeViernes = (ahora.getDay() + 2) % 7;   // viernes 0, sábado 1, domingo 2, lunes 3 … jueves 6
    const viernes = medianoche(ahora, -desdeViernes);
    const abierta = desdeViernes < DIA;
    const cierra = medianoche(ahora, DIA - desdeViernes) - ahora;
    const abre = medianoche(ahora, 7 - desdeViernes) - ahora;
    return Object.freeze({ abierta, id: idDe(viernes), cierraEn: abierta ? cierra : 0, abreEn: abierta ? 0 : abre });
  }
  function tickets(estrellas, jefe) {
    if (jefe) return TICKETS.jefe;
    return estrellas === 3 ? TICKETS.tresEstrellas : TICKETS.nivel;
  }
  const nueva = id => Object.freeze({ id, tickets: 0, cogidos: Object.freeze([]) });
  const tramo = tk => TRAMOS.filter(t => tk >= t.tk).length;
  function siguiente(tk) {
    const k = tramo(tk);
    return k >= TRAMOS.length ? null : Object.freeze({ k, faltan: TRAMOS[k].tk - tk });
  }
  function pendientes(estado) {
    const alcanzados = tramo(estado.tickets);
    const idx = [];
    for (let k = 0; k < alcanzados; k++) if (!estado.cogidos.includes(k)) idx.push(k);
    return Object.freeze(idx);
  }
  function suma(estado, n) {
    if (!Number.isInteger(n) || n <= 0) return error('tickets');
    const nuevo = Object.freeze({ ...estado, tickets: estado.tickets + n, cogidos: Object.freeze([...estado.cogidos]) });
    return ok({ estado: nuevo, subio: tramo(nuevo.tickets) - tramo(estado.tickets) });
  }
  function coge(estado, k) {
    if (!Number.isInteger(k) || k < 0 || k >= TRAMOS.length) return error('no_existe');
    if (k >= tramo(estado.tickets)) return error('no_alcanzado');
    if (estado.cogidos.includes(k)) return error('ya_cogido');
    const cogidos = Object.freeze([...estado.cogidos, k].sort((a, b) => a - b));
    return ok({ estado: Object.freeze({ ...estado, cogidos }), premio: TRAMOS[k].premio });
  }
  const validoEstado = e => !!e && typeof e === 'object' && typeof e.id === 'string' && Number.isInteger(e.tickets) && e.tickets >= 0 && Array.isArray(e.cogidos);
  // lo que se entrega solo de un finde ya pasado: los premios pendientes, con todos los alcanzados ya cogidos
  function liquida(estado) {
    const premios = pendientes(estado).map(k => TRAMOS[k].premio);
    const cogidos = Object.freeze(Array.from({ length: tramo(estado.tickets) }, (_, k) => k));
    return { premios, estado: Object.freeze({ ...estado, cogidos }) };
  }
  // qué hacer con lo guardado al abrir el juego: { estado, entregar } (entregar = premios que el juego da solo)
  function alDia(estado, v) {
    const fuera = Object.freeze({ estado: v.abierta ? nueva(v.id) : null, entregar: Object.freeze([]) });
    if (!validoEstado(estado)) return fuera;
    if (estado.id === v.id && v.abierta) return Object.freeze({ estado, entregar: Object.freeze([]) });
    const l = liquida(estado);
    if (estado.id === v.id) return Object.freeze({ estado: l.estado, entregar: Object.freeze(l.premios) });
    return Object.freeze({ estado: fuera.estado, entregar: Object.freeze(l.premios) });
  }
  // `extra`: ayudas que también pueden salir (la red, solo con los compañeros abiertos: tarea #329)
  function abreCofre(cual, azar, extra = []) {
    const lista = AYUDAS_COFRE.concat(extra);
    const c = Object.prototype.hasOwnProperty.call(COFRES, cual) ? COFRES[cual] : null;
    if (!c) return error('no_existe');
    const [min, max] = c.monedas;
    const premio = { monedas: min + Math.floor(azar() * (max - min + 1)), ayudas: {} };
    for (let i = 0; i < c.ayudas; i++) {
      const a = lista[Math.floor(azar() * lista.length)];
      premio.ayudas[a] = (premio.ayudas[a] || 0) + 1;
    }
    if (c.infinitas > 0) premio.infinitas = c.infinitas;
    Object.freeze(premio.ayudas);
    return ok({ premio: Object.freeze(premio) });
  }
  return Object.freeze({ TICKETS, TRAMOS, COFRES, AYUDAS_COFRE, ventana, tickets, nueva, tramo, siguiente, pendientes, suma, coge, alDia, abreCofre });
})());

;
// Fans of Pop · MUNDOS EVENTO (dominio; tarea 857 del tablero): un mundo temporal (p. ej. el Mundo de Nieve) abierto entre dos días locales.
// Cada victoria da copos; los copos alcanzan tramos con premio que se recogen a mano; al cerrar el evento lo ganado NO se pierde: se entrega solo.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo; la hora (un Date) llega por parámetro.
// Errores como resultados con nombre: copos, no_existe, no_alcanzado, ya_cogido. El cofre 'pequeno' es el de PP_FERIA.COFRES: abrirlo es PP_FERIA.abreCofre (si carga antes) o lo hace la pantalla.
'use strict';
const PP_EVENTO = Object.freeze((() => {
  const COPOS = Object.freeze({ nivel: 1, tresEstrellas: 2, jefe: 3 });
  // días locales inclusivos [año, mes, día]: abierto de las 00:00 del desde a las 23:59:59.999 del hasta
  const EVENTOS = Object.freeze([
    Object.freeze({ id: 'nieve-2026', nombre: 'Mundo de Nieve', desde: Object.freeze([2026, 12, 14]), hasta: Object.freeze([2027, 1, 17]) })
  ]);
  const tr = (copos, premio) => Object.freeze({ copos, premio: Object.freeze(premio) });
  const exclusivo = (tipo, id) => Object.freeze({ tipo, id });
  const TRAMOS = Object.freeze([
    tr(3, { monedas: 30 }),
    tr(6, { ayudas: Object.freeze({ martillo: 1 }) }),
    tr(10, { exclusivo: exclusivo('avatar', 'duende') }),
    tr(14, { monedas: 50 }),
    tr(19, { cofre: 'pequeno' }),
    tr(24, { exclusivo: exclusivo('skin', 'bola-navidad') }),
    tr(30, { ayudas: Object.freeze({ bomba: 1, toques3: 1 }) }),
    tr(36, { exclusivo: exclusivo('marco', 'acebo') }),
    tr(43, { infinitas: 60 }),
    tr(50, { exclusivo: exclusivo('companero', 'copito') })
  ]);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const vacia = Object.freeze([]);
  const evento = id => EVENTOS.find(e => e.id === id) || null;
  // Fecha local a medianoche del día [a, m, d] (constructor con argumentos: aguanta los cambios de hora)
  const dia = (f, mas = 0) => new Date(f[0], f[1] - 1, f[2] + mas);
  // ventana de un evento para una hora: abierta de 00:00 del desde a 23:59:59.999 del hasta (locales)
  function ventana(ahora, id) {
    const e = evento(id);
    if (!e) return error('no_existe');
    const abre = dia(e.desde) - ahora;
    const cierra = dia(e.hasta, 1) - ahora;
    const abierta = abre <= 0 && cierra > 0;
    return Object.freeze({ abierta, id: e.id, cierraEn: abierta ? cierra : 0, abreEn: Math.max(0, abre) });
  }
  function copos(estrellas, jefe) {
    if (jefe) return COPOS.jefe;
    return estrellas === 3 ? COPOS.tresEstrellas : COPOS.nivel;
  }
  const nueva = id => Object.freeze({ id, copos: 0, cogidos: vacia });
  const tramo = n => TRAMOS.filter(t => n >= t.copos).length;
  function siguiente(n) {
    const k = tramo(n);
    return k >= TRAMOS.length ? null : Object.freeze({ k, faltan: TRAMOS[k].copos - n });
  }
  function pendientes(estado) {
    const idx = [];
    for (let k = 0; k < tramo(estado.copos); k++) if (!estado.cogidos.includes(k)) idx.push(k);
    return Object.freeze(idx);
  }
  function suma(estado, n) {
    if (!Number.isInteger(n) || n <= 0) return error('copos');
    const nuevo = Object.freeze({ ...estado, copos: estado.copos + n, cogidos: Object.freeze([...estado.cogidos]) });
    return ok({ estado: nuevo, subio: tramo(nuevo.copos) - tramo(estado.copos) });
  }
  function coge(estado, k) {
    if (!Number.isInteger(k) || k < 0 || k >= TRAMOS.length) return error('no_existe');
    if (k >= tramo(estado.copos)) return error('no_alcanzado');
    if (estado.cogidos.includes(k)) return error('ya_cogido');
    const cogidos = Object.freeze([...estado.cogidos, k].sort((a, b) => a - b));
    return ok({ estado: Object.freeze({ ...estado, cogidos }), premio: TRAMOS[k].premio });
  }
  const validoEstado = e => !!e && typeof e === 'object' && typeof e.id === 'string' && Number.isInteger(e.copos) && e.copos >= 0 && Array.isArray(e.cogidos);
  // lo que se entrega solo: los premios pendientes, con todos los alcanzados ya cogidos (los exclusivos entregados quedan en cogidos)
  function liquida(estado) {
    const premios = pendientes(estado).map(k => TRAMOS[k].premio);
    const cogidos = Object.freeze(Array.from({ length: tramo(estado.copos) }, (_, k) => k));
    return { premios: Object.freeze(premios), estado: Object.freeze({ ...estado, cogidos }) };
  }
  // qué hacer con lo guardado al abrir el juego: { estado, entregar } (entregar = premios que el juego da solo; nada se pierde)
  function alDia(estado, v) {
    const abierta = !!v && v.abierta === true;
    const fuera = abierta ? nueva(v.id) : null;
    if (!validoEstado(estado)) return Object.freeze({ estado: fuera, entregar: vacia });
    if (abierta && estado.id === v.id) return Object.freeze({ estado, entregar: vacia });
    const l = liquida(estado);
    if (v && estado.id === v.id) return Object.freeze({ estado: l.estado, entregar: l.premios });
    return Object.freeze({ estado: fuera, entregar: l.premios });
  }
  // pasados los 50 copos (el último tramo), cada 5 copos más dan un repetido del compañero del evento (Pepins, 16-12-2026: así se puede subir a
  // 5 estrellas jugando). `estado.extras`: los ya dados. daExtras devuelve { estado (con extras al día), n: los que toca dar ahora }
  const EXTRA = Object.freeze({ cada: 5, companero: 'muneco' });
  const extras = n => Math.max(0, Math.floor((n - TRAMOS[TRAMOS.length - 1].copos) / EXTRA.cada));
  function daExtras(estado) {
    const ya = Number.isInteger(estado.extras) ? estado.extras : 0, total = extras(estado.copos);
    return Object.freeze({ estado: Object.freeze({ ...estado, extras: Math.max(ya, total) }), n: Math.max(0, total - ya) });
  }
  // la sorpresa de Nochebuena y Navidad (Pepins, 16-12-2026): el 24 y el 25 de diciembre, con el evento abierto, un cofre al abrir su
  // ventana, una vez cada día. `ahora` es la hora (local) y `dadas`, los días ya dados. Devuelve { dia, premio } o null
  const SORPRESAS = Object.freeze({ 24: Object.freeze({ cofre: 'pequeno' }), 25: Object.freeze({ cofre: 'pequeno' }) });
  function sorpresa(ahora, v, dadas = vacia) {
    const f = new Date(ahora), d = f.getMonth() === 11 ? f.getDate() : 0;
    if (!v || v.abierta !== true || !SORPRESAS[d] || dadas.includes(d)) return null;
    return Object.freeze({ dia: d, premio: SORPRESAS[d] });
  }
  return Object.freeze({ COPOS, EVENTOS, TRAMOS, SORPRESAS, EXTRA, ventana, copos, nueva, tramo, siguiente, pendientes, suma, coge, alDia, sorpresa, extras, daExtras });
})());

;
// Fans of Pop · NIVELES del Mundo de Nieve (evento de Navidad, tarea 857): 12 niveles FIJOS por datos, fuera de PP_MUNDOS y sin pasar por el generador.
// Cada fila de la tabla trae su forma, sus dobles, el límite de toques y la probabilidad `pasa`; el óptimo se calcula al pedir la ficha (ppOptimo, js/comun/mundos/niveles.js).
// Las burbujas se piden prestadas a la Heladería (mundo 3, índice 2: PP_MUNDOS[2]); el fondo es `fondo-nieve` (Yoshi) y, si falta, el de la Heladería (ppFondoDeNivel); el 12 es el jefe, en tablero normal (sin duelo).
'use strict';
const PP_EVENTO_MUNDO = 2;   // la Heladería: fondo-heladeria y el copo como icono, lo más nevado que hay
// forma (# burbuja, . hueco), dobles (posiciones de las que piden dos golpes), límite y pasa (cuánta gente lo pasa con ese límite; baja al final)
const PP_EVENTO_NIVELES = Object.freeze([
  { forma: ['.##.', '####', '####', '.##.'], dobles: [], limite: 7, pasa: 0.9 },
  { forma: ['####', '####', '####', '####'], dobles: [], limite: 7, pasa: 0.9 },
  { forma: ['#..#', '####', '####', '#..#'], dobles: [], limite: 7, pasa: 0.88 },
  { forma: ['.###.', '#####', '#####', '#####', '.###.'], dobles: [12], limite: 9, pasa: 0.85 },
  { forma: ['..#..', '.###.', '#####', '.###.', '..#..'], dobles: [7, 17], limite: 8, pasa: 0.85 },
  { forma: ['.#.#.', '#####', '#####', '.###.', '..#..'], dobles: [6, 12, 17], limite: 9, pasa: 0.82 },
  { forma: ['..#..', '#####', '.###.', '##.##', '#...#'], dobles: [7, 11], limite: 9, pasa: 0.82 },
  { forma: ['.####.', '######', '######', '######', '######', '.####.'], dobles: [8, 15, 26], limite: 12, pasa: 0.8 },
  { forma: ['..##..', '.####.', '######', '######', '.####.', '..##..'], dobles: [8, 14, 21, 27], limite: 11, pasa: 0.78 },
  { forma: ['##..##', '######', '.####.', '.####.', '######', '##..##'], dobles: [7, 10, 14, 25, 28], limite: 12, pasa: 0.7 },
  { forma: ['.##.##', '######', '######', '.####.', '..##..', '..##..'], dobles: [7, 9, 14, 21, 26], limite: 10, pasa: 0.7 },
  { forma: ['..##..', '######', '.####.', '.####.', '##..##', '#....#'], dobles: [8, 9, 14, 15, 22, 25], limite: 12, pasa: 0.6 }   // el jefe: una estrella
]);
const PP_EVENTO_JEFE = PP_EVENTO_NIVELES.length;   // el último nivel es el jefe
// los tableros del CEO Papá Noel (tarea 1018): las formas de los niveles 4, 8 y 12, uno detrás de otro
const PP_EVENTO_FASES = Object.freeze([4, 8, 12]);
// Difícil: una de cada cuatro burbujas pasa a doble y sobran como mucho 2 toques
function ppEventoReventar(t, mask, need, modo) {
  for (const i of t.dobles) need[i] = 2;
  if (modo) [...mask.keys()].filter(i => mask[i]).forEach((i, k) => { if (k % 4 === 1) need[i] = 2; });
  const n = t.forma.length, opt = ppOptimo(n, mask, need, 80000, null);
  return { need, opt, limite: modo ? opt.length + 2 : t.limite, lo: false };
}
// Pesadilla: la regla de las luces (cada toque cambia también las de al lado); se desordena desde el tablero resuelto, así siempre tiene solución
function ppEventoLuces(t, mask, l) {
  const n = t.forma.length, up = new Array(n * n).fill(0), az = ppAzar(52000 + l * 97);
  const celdas = shuffle([...mask.keys()].filter(i => mask[i]), az);
  const opt = celdas.slice(0, Math.min(Math.floor(celdas.length / 2), 3 + Math.floor(l / 3)));
  for (const c of opt) for (const j of ppAfectaLO(null, n, mask, c)) up[j] ^= 1;
  if (!up.some(v => v)) { const c = celdas[opt.length]; opt.push(c); for (const j of ppAfectaLO(null, n, mask, c)) up[j] ^= 1; }
  return { need: up, opt, limite: opt.length + 2, lo: true };
}
// la ficha `d` del nivel l (1 a 12) con los campos que pide ppNuevoTablero; null si no existe. `modo`: 0 normal, 1 difícil, 2 pesadilla.
// `fases` > 1 (el CEO Papá Noel): `fase` dice qué tablero de los tres es
function ppEventoFicha(l, modo = 0, fase = 0, fases = 1) {
  if (!Number.isInteger(l) || !PP_EVENTO_NIVELES[l - 1]) return null;
  const forma = fases > 1 ? PP_EVENTO_FASES[fase] : l, t = PP_EVENTO_NIVELES[forma - 1];
  const n = t.forma.length, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  t.forma.forEach((fila, y) => [...fila].forEach((c, x) => { if (c === '#') { mask[y * n + x] = 1; need[y * n + x] = 1; } }));
  const r = modo === 2 ? ppEventoLuces(t, mask, forma) : ppEventoReventar(t, mask, need, modo);
  return { evento: true, g: 'e' + l, l, modo, fase, fases, mundo: PP_EVENTO_MUNDO, estilo: 'nieve', fondo: 'fondo-nieve', dif: modo, lado: n, mask, need: r.need, esp: null, opt: r.opt, minimo: r.opt.length, limite: r.limite, pasa: t.pasa,
    jefe: l === PP_EVENTO_JEFE, dificil: false, tutorial: false, amigos: 0, equipo: null, lo: r.lo, reg: null, nim: false };
}

;
// Fans of Pop · MUNDO DE NIEVE, los modos (tarea 1018): Normal, Difícil y Pesadilla sobre los mismos 12 niveles, y los tres regalos de Difícil y de Pesadilla.
// Dominio puro: sin reloj, azar, SAVE ni DOM. Las estrellas se guardan por clave: 1..12 (normal), 'd1'..'d12' (difícil) y 'p1'..'p12' (pesadilla).
// Los regalos cuentan niveles ganados de ese modo (con 4, 8 y 12); los recogidos se apuntan como 'modo:k'. `munecos`: Muñecos de Nieve repetidos;
// entre los seis suman 16 de los 18 que piden las 5 estrellas (Pepins, 27-12-2026: «casi 5 estrellas»).
'use strict';
const PP_EVENTO_MODOS = Object.freeze((() => {
  const NOMBRES = Object.freeze(['Normal', 'Difícil', 'Pesadilla']);
  const PREFIJO = Object.freeze(['', 'd', 'p']);
  const FASES_JEFE = 3;   // los tableros seguidos que aguanta el CEO Papá Noel
  const regalo = (niveles, premio) => Object.freeze({ niveles, premio: Object.freeze(premio) });
  const REGALOS = Object.freeze({
    1: Object.freeze([regalo(4, { monedas: 60, munecos: 2 }), regalo(8, { ayudas: Object.freeze({ martillo: 1, bomba: 1 }), munecos: 2 }), regalo(12, { cofre: 'pequeno', munecos: 3 })]),
    2: Object.freeze([regalo(4, { monedas: 120, munecos: 2 }), regalo(8, { ayudas: Object.freeze({ martillo: 2, toques3: 2 }), munecos: 3 }),
      regalo(12, { cofre: 'gordo', munecos: 4, exclusivo: Object.freeze({ tipo: 'avatar', id: 'ceonavidad' }) })])
  });
  const clave = (modo, l) => (modo ? PREFIJO[modo] + l : l);
  // las estrellas de un modo como { nivel: n }
  function estrellas(todas, modo) {
    const r = {};
    for (let l = 1; l <= 12; l++) { const n = (todas || {})[clave(modo, l)]; if (n) r[l] = n; }
    return r;
  }
  const ganados = (todas, modo) => Object.keys(estrellas(todas, modo)).length;
  // cada regalo del modo con su estado: 'cogido', 'listo' o 'cerrado'
  function regalos(todas, cogidos, modo) {
    const n = ganados(todas, modo);
    return (REGALOS[modo] || []).map((r, k) => Object.freeze({
      k, niveles: r.niveles, premio: r.premio, exclusivo: r.premio.exclusivo || null,
      estado: (cogidos || []).includes(modo + ':' + k) ? 'cogido' : n >= r.niveles ? 'listo' : 'cerrado'
    }));
  }
  // recoger el regalo k: { ok, premio, cogidos } o { ok: false, error: 'no_existe' | 'no_alcanzado' | 'ya_cogido' }
  function coge(todas, cogidos, modo, k) {
    const r = regalos(todas, cogidos, modo)[k];
    if (!r) return Object.freeze({ ok: false, error: 'no_existe' });
    if (r.estado !== 'listo') return Object.freeze({ ok: false, error: r.estado === 'cogido' ? 'ya_cogido' : 'no_alcanzado' });
    return Object.freeze({ ok: true, premio: r.premio, cogidos: Object.freeze([...(cogidos || []), modo + ':' + k]) });
  }
  // lo alcanzado y sin recoger de los dos modos (al cerrar el evento se entrega solo)
  function liquida(todas, cogidos) {
    let lista = [...(cogidos || [])];
    const premios = [];
    for (const modo of [1, 2]) {
      for (const r of regalos(todas, lista, modo)) if (r.estado === 'listo') { premios.push(r.premio); lista.push(modo + ':' + r.k); }
    }
    return Object.freeze({ premios: Object.freeze(premios), cogidos: Object.freeze(lista) });
  }
  return Object.freeze({ NOMBRES, FASES_JEFE, REGALOS, clave, estrellas, ganados, regalos, coge, liquida });
})());

;
// Fans of Pop · MUNDOS EVENTO en el juego (tarea 857): SAVE.evento al día con la hora, copos y estrellas por victoria y la entrada a un nivel del Mundo de Nieve.
// Las reglas están en js/comun/evento/evento.js (PP_EVENTO) y los niveles en evento-niveles.js; aquí solo la partida guardada y la hora (ppFeriaAhora, la de la Feria).
// Abierto a todos (Pepins, 23-12-2026). Las estrellas del evento van aparte: no tocan SAVE.mejor ni el camino.
'use strict';
const PP_EVENTO_ID = PP_EVENTO.EVENTOS[0].id;
// pone SAVE.evento al día: { estado (de PP_EVENTO), estrellas: { nivel: n }, pendientes: premios de un evento ya cerrado por entregar }. Devuelve la ventana
function ppEventoAlDia() {
  const v = PP_EVENTO.ventana(ppFeriaAhora(), PP_EVENTO_ID);
  const E = SAVE.evento || {};
  const r = PP_EVENTO.alDia(E.estado, v);
  // con el evento cerrado, los regalos de Difícil y Pesadilla alcanzados y sin recoger también se entregan solos
  const m = v.abierta ? { premios: [], cogidos: E.regalosModo || [] } : PP_EVENTO_MODOS.liquida(E.estrellas, E.regalosModo);
  const entregar = [...r.entregar, ...m.premios];
  SAVE.evento = { ...E, estado: r.estado, estrellas: E.estrellas || {}, regalosModo: [...m.cogidos], pendientes: [...(E.pendientes || []), ...entregar] };   // ...E: guarda también lo de la pantalla (exclusivos, entregados, bienvenida, estreno)
  if (entregar.length) ppGuarda();
  return v;
}
// una victoria del nivel l: suma los copos si el evento está abierto y guarda sus estrellas. Devuelve { n, subio } o null (cerrado)
function ppEventoGana(estrellas, jefe, l, modo = 0) {
  const v = ppEventoAlDia();
  if (!v.abierta) return null;
  const n = PP_EVENTO.copos(estrellas, jefe), r = PP_EVENTO.suma(SAVE.evento.estado, n);
  if (!r.ok) return null;
  const x = PP_EVENTO.daExtras(r.estado);   // pasados los 50 copos, un Muñeco de Nieve repetido cada 5
  SAVE.evento.estado = x.estado;
  for (let k = 0; k < x.n; k++) ppViaGana(PP_EVENTO.EXTRA.companero);
  const k = PP_EVENTO_MODOS.clave(modo, l);
  SAVE.evento.estrellas[k] = Math.max(SAVE.evento.estrellas[k] || 0, estrellas);
  ppGuarda();
  return { n, subio: r.subio, extras: x.n };
}
// el final de un nivel del evento (lo llama ppSalaHecha): solo copos, sin premio de camino, tickets ni pase
function ppEventoHecha(T) {
  const d = T.d;
  if (d.fases > 1) {   // el CEO Papá Noel: tres tableros seguidos; cuentan las estrellas del peor
    PP_P.evPeor = d.fase ? Math.min(PP_P.evPeor, T.estrellas) : T.estrellas;
    if (d.fase + 1 < d.fases) { ppEventoSiguienteFase(T); return; }
    T.estrellas = PP_P.evPeor;
  }
  T.premio = { monedas: 0, cofre: 0 };
  T.evento = ppEventoGana(T.estrellas, d.jefe, d.l, d.modo);
  ppBarraAyudas();
  ppVentanaSalaHecha();
}
// el CEO aguanta otro tablero: se avisa y entra el siguiente. Entre tablero y tablero no se pierde corazón por salir
function ppEventoSiguienteFase(T) {
  const d = T.d, quedan = d.fases - d.fase - 1;
  ppMarcaDentro(false);
  ppFlota(quedan === 1 ? tr('¡Un tablero más!') : tr('¡Quedan {n} tableros!', { n: quedan }), null, 'medio', '#ff4f5e');
  setTimeout(() => {
    if (!PP_P || PP_P.T !== T || PP_PANT.actual !== 'sala') return;
    if (ppEventoAlDia().abierta) ppEventoEntra(d.l, d.modo, d.fase + 1); else ppIrA('mapa');   // cerrado entre dos tableros: al camino
  }, 1100);
}
// entra en el nivel l del Mundo de Nieve en ese modo; no hace nada con el evento cerrado.
function ppEventoEntra(l, modo = 0, fase = 0) {
  if (!ppEventoAlDia().abierta) return;
  const fases = l === PP_EVENTO_JEFE ? PP_EVENTO_MODOS.FASES_JEFE : 1;
  const d = ppEventoFicha(l, modo, fase, fases);
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();   // sin ruta en marcha (nadie ha pulsado JUGAR aún), la de siempre
  if (!d) return;
  const nombre = fases > 1 ? tr('CEO Papá Noel') : tr('Mundo de Nieve') + ' · ' + l;
  ppEntraEn(d, d.modo ? nombre + ' · ' + tr(PP_EVENTO_MODOS.NOMBRES[d.modo]) : nombre);
}

;
// Fans of Pop · MUNDO DE NIEVE, lo que se ve (tarea 857): qué estado tiene cada nodo del camino y cada tramo de la barra de copos, la línea de la victoria,
// a dónde va SIGUIENTE, cómo se separa un premio con exclusivo y los copos que caen de adorno. Dominio puro: sin DOM, reloj, azar propio (llega por parámetro) ni SAVE.
// Los datos del evento (tramos, copos) son de PP_EVENTO (js/comun/evento/evento.js); el dibujo, de evento-dibujos.js y evento-pantalla.js.
'use strict';
const PP_EVENTO_VISTA = Object.freeze((() => {
  // nombre (en español, pasa por tr() al enseñarlo) de cada exclusivo: «tipo:id»; si falta, se dice el id. El catálogo real lo hará otro nodo (ppEventoEntregaExclusivo)
  const NOMBRES = Object.freeze({ 'avatar:duende': 'Duende', 'skin:bola-navidad': 'Bola de Navidad', 'marco:acebo': 'Marco de acebo', 'companero:copito': 'Muñeco de Nieve', 'avatar:ceonavidad': 'CEO Papá Noel' });
  // cada tramo con su estado: 'cogido', 'listo' (alcanzado y sin recoger) o 'cerrado' (aún no se llega)
  function tramos(estado) {
    const alcanzados = PP_EVENTO.tramo(estado.copos);
    return PP_EVENTO.TRAMOS.map((t, k) => Object.freeze({
      k, copos: t.copos, premio: t.premio, exclusivo: t.premio.exclusivo || null,
      estado: estado.cogidos.includes(k) ? 'cogido' : (k < alcanzados ? 'listo' : 'cerrado')
    }));
  }
  // los `total` niveles del camino: ganado (con sus estrellas), siguiente (el primero sin ganar) o pendiente
  function nodos(estrellas, total) {
    const e = estrellas || {}, lista = [];
    let sig = 0;
    for (let l = 1; l <= total; l++) {
      const n = Math.min(3, e[l] | 0);
      if (!n && !sig) sig = l;
      lista.push(Object.freeze({ l, estrellas: n, jefe: l === total, estado: n ? 'ganado' : (l === sig ? 'siguiente' : 'pendiente') }));
    }
    return Object.freeze(lista);
  }
  // el regalo flocado de un tramo (clave de img-liso/): abierto si ya está cogido, dorado si es exclusivo, cofre si el premio es un cofre y, si no, rojo, verde o azul por turnos;
  // null si Yoshi aún no ha dado esa imagen (`tieneImg(clave)`): entonces va la cajita de código
  function regalo(T, tieneImg) {
    const clave = T.estado === 'cogido' ? 'ev-regalo-abierto' : T.exclusivo ? 'ev-regalo-oro' : T.premio.cofre ? 'ev-cofre' : ['ev-regalo-rojo', 'ev-regalo-verde', 'ev-regalo-azul'][T.k % 3];
    return tieneImg(clave) ? clave : null;
  }
  // los copos de lo que acaba de pasar en el nivel (T.evento de ppEventoHecha: { n, subio } o null)
  function linea(ev) {
    if (!ev || !(ev.n > 0)) return null;
    return Object.freeze({ n: ev.n, uno: ev.n === 1, nuevo: ev.subio > 0, extras: ev.extras > 0 ? ev.extras : 0 });
  }
  // lo que hace SIGUIENTE tras ganar el nivel l de `total`: el siguiente nivel o, tras el último, volver a la ventana del evento
  function siguiente(l, total) {
    return l < total ? Object.freeze({ tipo: 'nivel', l: l + 1 }) : Object.freeze({ tipo: 'ventana' });
  }
  // un premio de tramo partido en lo que entrega ppDaPremio (`base`) y su exclusivo (o null)
  function separa(premio) {
    const { exclusivo, ...base } = premio;
    return Object.freeze({ base: Object.freeze(base), exclusivo: exclusivo || null });
  }
  // qué pasa al entregar un exclusivo: su tipo, su id y su nombre (el de NOMBRES o, si falta, el id)
  function exclusivo(ex) {
    const clave = ex.tipo + ':' + ex.id;
    return Object.freeze({ tipo: ex.tipo, id: ex.id, nombre: Object.hasOwn(NOMBRES, clave) ? NOMBRES[clave] : ex.id });
  }
  // ¿ya está apuntado ese exclusivo en la lista guardada?
  const tiene = (lista, ex) => (lista || []).some(x => x.tipo === ex.tipo && x.id === ex.id);
  // los copos que caen de adorno: izq (%), tam (px), dur y retraso (s); `azar` devuelve un número de 0 a 1
  function copitos(n, azar) {
    return Array.from({ length: n }, () => Object.freeze({ izq: Math.round(azar() * 96), tam: 10 + Math.round(azar() * 14), dur: 7 + Math.round(azar() * 70) / 10, retraso: -Math.round(azar() * 90) / 10 }));
  }
  // el relleno de la barra de copos, en % (de 0 a 100) sobre el último tramo
  function relleno(copos) {
    const tope = PP_EVENTO.TRAMOS[PP_EVENTO.TRAMOS.length - 1].copos;
    return Math.max(0, Math.min(100, Math.round(copos * 100 / tope)));
  }
  return Object.freeze({ NOMBRES, tramos, nodos, linea, siguiente, separa, exclusivo, tiene, copitos, relleno, regalo });
})());

;
// Fans of Pop · MUNDO DE NIEVE, dibujos de código (tarea 857): el copo kawaii (azul hielo con borde dorado), las estrellas, el gorro del jefe, el marco navideño (guirnalda, acebo, paisaje) y el dibujo de cada premio.
// El arte de Yoshi ya está (ev-copo, ev-gorro); estos son el repuesto si una imagen falta. Para otra pieza basta con subir la imagen `img-liso/ev-<clave>.png` (ev-copo, ev-gorro, ev-<tipo>-<id>) y sale ella en vez de este dibujo.
// Aquí solo se arman textos HTML y SVG; nada de partida guardada ni reloj. Los estilos, en css/evento.css.
'use strict';
const PP_EVENTO_DIBUJO = Object.freeze((() => {
  const svg = (cuerpo, vista = 64) => `<svg viewBox="0 0 ${vista} ${vista}" aria-hidden="true">${cuerpo}</svg>`;
  // la imagen de Yoshi si ya está (ppTieneImg), o lo de código
  const arte = (clave, px, codigo) => (ppTieneImg(clave) ? `<img class="pp-ev-arte" src="${ppDibujoRuta(clave)}" alt="" style="width:${px}px;height:${px}px">` : codigo);
  // los tres brazos del copo (cada uno cruza el centro), con sus ramitas
  const brazos = [0, 60, 120].map(a => `<path d="M32 7V57M25.5 14l6.5 6.5 6.5-6.5M25.5 50l6.5-6.5 6.5 6.5" transform="rotate(${a} 32 32)"/>`).join('');
  const COPO = svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#3d8fd1" stroke-width="8.5">${brazos}</g><g stroke="#fff" stroke-width="4.5">${brazos}</g></g>`
    + '<circle cx="32" cy="32" r="9.5" fill="#fff" stroke="#3d8fd1" stroke-width="2"/><circle cx="28.4" cy="31" r="1.5" fill="#1f6fb8"/><circle cx="35.6" cy="31" r="1.5" fill="#1f6fb8"/>'
    + '<path d="M29.6 34.4q2.4 2.2 4.8 0" fill="none" stroke="#1f6fb8" stroke-width="1.5" stroke-linecap="round"/><circle cx="26.3" cy="34.2" r="2.6" fill="#ff6fb5"/><circle cx="37.7" cy="34.2" r="2.6" fill="#ff6fb5"/>');
  // el copo suelto (para contadores y líneas): sin fondo
  const copoMini = px => arte('ev-copo', px, `<i class="pp-ev-mini" style="width:${px}px;height:${px}px">${COPO}</i>`);
  // el copo grande del botón y los títulos: círculo azul hielo con borde dorado y brillo
  const copo = px => arte('ev-copo', px, `<span class="pp-ev-copo" style="width:${px}px;height:${px}px">${COPO}</span>`);
  const estrella = llena => svg(`<path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.6 5.7 21.3l1.5-7.1L1.8 9.4 9 8.6z" fill="${llena ? '#ffd64a' : '#ffffff'}" fill-opacity="${llena ? 1 : 0.4}" stroke="${llena ? '#c27a00' : '#ffffff'}" stroke-width="1.6" stroke-linejoin="round"/>`, 24);
  const estrellas = n => `<span class="pp-ev-est">${[1, 2, 3].map(k => estrella(k <= n)).join('')}</span>`;
  // el gorro de Papá Noel (del jefe y del título): rojo con ribete y borla blancos
  const GORRO = svg('<path d="M9 46C9 22 26 8 44 12c8 2 10 12 9 34z" fill="#e8344f" stroke="#a3182f" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M20 22q8-8 18-6" fill="none" stroke="#ff8aa0" stroke-width="3" stroke-linecap="round"/><rect x="5" y="40" width="54" height="15" rx="7.5" fill="#fff" stroke="#ffb3d6" stroke-width="2.5"/>'
    + '<circle cx="52" cy="12" r="7.5" fill="#fff" stroke="#ffb3d6" stroke-width="2.5"/>', 64);
  const gorro = px => arte('ev-gorro', px, GORRO);
  const gorroSuelto = () => GORRO;   // solo el de código (el de Yoshi es una bola con gorro): el que se pone Lola
  // el acebo: dos hojas verdes con sus puntas y tres bayas rojas
  const acebo = () => svg('<path d="M6 30C14 8 30 8 40 20 32 26 20 38 6 30z" fill="#3ba95a" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 42C26 20 38 8 56 12 56 26 50 40 34 42z" fill="#2fa24f" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<circle cx="34" cy="30" r="6" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/><circle cx="43" cy="36" r="5.4" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/><circle cx="28" cy="38" r="5" fill="#ff3a5a" stroke="#b3122f" stroke-width="2"/>'
    + '<circle cx="32" cy="28" r="1.6" fill="#fff"/><circle cx="41" cy="34" r="1.5" fill="#fff"/>', 64);
  // la guirnalda de arriba: cuatro cuelgues con lucecitas de colores (se ajusta al ancho; las bombillas siguen redondas)
  const LUCES = ['#ff3b5c', '#ffd64a', '#3ec86a', '#4aa8e8', '#ff7ec0'];
  const guirnalda = () => {
    if (ppTieneImg('ev-guirnalda')) return `<img class="pp-ev-guirn" src="${ppDibujoRuta('ev-guirnalda')}" alt="">`;   // la flocada de Yoshi; sin ella, la de código
    let luces = '', k = 0;
    for (let s = 0; s < 4; s++) for (const t of [0.12, 0.37, 0.63, 0.88]) {
      const x = (s + t) * 100, y = 4 + 52 * t * (1 - t), c = LUCES[k++ % LUCES.length];
      luces += `<path d="M${x} ${y}v4" stroke="#1b6e34" stroke-width="1.5"/><ellipse cx="${x}" cy="${y + 8}" rx="4" ry="5.2" fill="${c}" stroke="#fff" stroke-width="1.4"/><ellipse cx="${x - 1.3}" cy="${y + 6}" rx="1.1" ry="1.6" fill="#fff"/>`;
    }
    return `<svg viewBox="0 0 400 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 4Q50 30 100 4T200 4T300 4T400 4" fill="none" stroke="#2fa24f" stroke-width="3" stroke-linecap="round"/>${luces}</svg>`;
  };
  // un abeto kawaii con carita, nieve y estrella
  const abeto = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-5" y="40" width="10" height="12" rx="3" fill="#c27a3a"/>`
    + '<path d="M0-44L24-8H-24z" fill="#3ba95a" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/><path d="M0-24L32 24H-32z" fill="#2fa24f" stroke="#1b6e34" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<path d="M-9-33Q0-27 9-33L5-39H-5z" fill="#fff"/><path d="M-30 22Q-20 14-12 22T5 22 20 22 30 22L32 24H-32z" fill="#fff"/>'
    + '<path d="M0-52l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd64a" stroke="#c27a00" stroke-width="1.5" stroke-linejoin="round"/>'
    + '<circle cx="-7" cy="6" r="2.6" fill="#1f3a5a"/><circle cx="7" cy="6" r="2.6" fill="#1f3a5a"/><path d="M-3 11q3 3 6 0" fill="none" stroke="#1f3a5a" stroke-width="2" stroke-linecap="round"/>'
    + '<circle cx="-13" cy="11" r="3.4" fill="#ff7ec0"/><circle cx="13" cy="11" r="3.4" fill="#ff7ec0"/><circle cx="-14" cy="-6" r="3" fill="#ff3b5c"/><circle cx="12" cy="-12" r="3" fill="#ffd64a"/></g>';
  // el fondo de abajo: montañas de nieve, suelo rosa claro y dos abetos
  const paisaje = () => ppTieneImg('ev-fondo-flocado') ? '' : '<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 120L70 56l50 50 60-74 70 84 60-50 90 74v60H0z" fill="#e3f4ff"/>'
    + '<path d="M62 66l8-10 9 9-8 4zM172 44l8-12 10 14-9 4z" fill="#fff"/><path d="M0 150Q80 120 170 146T400 138v52H0z" fill="#fff"/><path d="M0 170Q100 150 220 168T400 160v30H0z" fill="#ffeaf3"/>'
    + abeto(42, 136, 0.95) + abeto(356, 142, 0.8) + '</svg>';
  // los exclusivos de Navidad, cada uno su dibujo (el catálogo real los sustituirá)
  const EXCLUSIVOS = {
    'avatar:duende': svg('<circle cx="32" cy="38" r="17" fill="#ffe2c4" stroke="#c27a00" stroke-width="2.5"/><path d="M13 32L32 4l19 28z" fill="#3ba95a" stroke="#26924a" stroke-width="2.5" stroke-linejoin="round"/>'
      + '<circle cx="32" cy="5" r="4" fill="#fff"/><circle cx="26" cy="39" r="2" fill="#1f6fb8"/><circle cx="38" cy="39" r="2" fill="#1f6fb8"/><path d="M28 45q4 3 8 0" fill="none" stroke="#c43a84" stroke-width="2" stroke-linecap="round"/>'),
    'skin:bola-navidad': svg('<rect x="27" y="4" width="10" height="8" rx="2" fill="#ffd64a" stroke="#c27a00" stroke-width="2"/><circle cx="32" cy="37" r="22" fill="#ff4a6a" stroke="#c43a4a" stroke-width="2.5"/>'
      + '<path d="M13 33q19 12 38 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="26" rx="4" ry="6" fill="#fff" opacity=".6" transform="rotate(30 24 26)"/>'),
    'marco:acebo': svg('<circle cx="32" cy="32" r="22" fill="#fff" stroke="#ffd64a" stroke-width="7"/><circle cx="32" cy="32" r="22" fill="none" stroke="#c27a00" stroke-width="1.6"/>'
      + '<path d="M44 8q10 2 8 11-9-1-8-11zM54 18q2 10-7 10 0-9 7-10z" fill="#3ba95a" stroke="#26924a" stroke-width="1.6"/><circle cx="48" cy="17" r="3.4" fill="#ff3a5a"/><circle cx="52" cy="22" r="3" fill="#ff3a5a"/>'),
    'companero:copito': svg('<ellipse cx="32" cy="40" rx="20" ry="17" fill="#fff" stroke="#3d8fd1" stroke-width="2.5"/><circle cx="25" cy="36" r="2.4" fill="#1f6fb8"/><circle cx="39" cy="36" r="2.4" fill="#1f6fb8"/>'
      + '<path d="M28 42q4 3.4 8 0" fill="none" stroke="#1f6fb8" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="42" r="2.6" fill="#ff9ccf"/><circle cx="43" cy="42" r="2.6" fill="#ff9ccf"/><path d="M16 52q16 6 32 0" fill="none" stroke="#ff4a6a" stroke-width="5" stroke-linecap="round"/>')
  };
  const REGALO = svg('<rect x="10" y="26" width="44" height="30" rx="4" fill="#ff8fc8" stroke="#c43a84" stroke-width="2.5"/><rect x="29" y="26" width="6" height="30" fill="#ffd64a"/><path d="M32 26c-12-14-18 2 0 0zM32 26c12-14 18 2 0 0z" fill="none" stroke="#c27a00" stroke-width="3"/>');
  const exclusivo = (tipo, id, px) => arte(id === 'ceonavidad' ? 'pg-ceonavidad' : `ev-${tipo}-${id}`, px, `<i class="pp-ev-excl-ico" style="width:${px}px;height:${px}px">${EXCLUSIVOS[tipo + ':' + id] || REGALO}</i>`);
  // el dibujo de un premio de tramo: su exclusivo o, si no, el cofre, la moneda, el infinito o la primera ayuda (los iconos de Pop)
  function premio(p, px) {
    if (p.exclusivo) return exclusivo(p.exclusivo.tipo, p.exclusivo.id, px + 6);
    if (p.cofre) return ppIcono('i-cofre', px + 6, '#ff9ccf');
    if (p.monedas) return ppIcono('i-moneda', px);
    if (p.infinitas) return ppIcono('i-infinito', px, '#ff4a6a');
    return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
  }
  return Object.freeze({ copo, copoMini, estrella, estrellas, gorro, gorroSuelto, acebo, guirnalda, paisaje, exclusivo, premio });
})());

;
// Fans of Pop · MUNDO DE NIEVE, el catálogo de los exclusivos (tarea 857): dónde vive de verdad cada exclusivo del evento (js/comun/evento/evento.js). Lo apunta ppEventoEntregaExclusivo
// (evento-entrega.js) en SAVE.evento.exclusivos y de ahí sale lo que se tiene:
// · 'marco:acebo' es el marco `acebo` del perfil y 'avatar:duende', la pegatina `duende` (el avatar premiable más sencillo: el personaje del perfil es un amigo del álbum con sus cifras de
//   juego); ambos del catálogo del perfil (js/comun/coleccion/perfil-catalogo.js, `evento: true`), tuyos mientras estén apuntados (ppEventoPerfil, que lee perfil-juego.js; sin `logro`: el servidor aún no los conoce).
// · 'companero:copito' es el compañero `muneco` (js/comun/coleccion/companeros-evento.js; Copito ya es un amigo del Jardín), que se entrega con ppViaGana.
// · 'skin:bola-navidad' es el pop `navidad` de la biblioteca de pops (js/comun/pops/, tarea 708); entra con PP_POPS_JUEGO.da. Abierto a todos desde el 23-12-2026.
'use strict';
// el pop de la biblioteca de cada exclusivo 'skin'
const PP_EVENTO_POP = Object.freeze({ 'bola-navidad': 'navidad' });
// los exclusivos que el juego ya sabe dar de verdad: el avatar y el marco siempre (están en el perfil), el compañero si PP_COMP_EV está cargado y la skin si lo está la biblioteca de pops (solo en pruebas)
function ppEventoCatalogoHay(tipo) {
  if (tipo === 'companero') return typeof PP_COMP_EV !== 'undefined' && !!PP_COMP_EV;
  if (tipo === 'skin') return typeof PP_POPS_JUEGO !== 'undefined' && !!PP_POPS_JUEGO;
  return tipo === 'avatar' || tipo === 'marco';
}
// el id del compañero de un exclusivo 'companero' (null si no hay)
const ppEventoCompaneroId = ex => (typeof PP_COMP_EV !== 'undefined' && PP_COMP_EV && PP_COMP_EV.DE_EXCLUSIVO[ex.id]) || null;
// la cosa del catálogo de verdad de un exclusivo: { tipo, id } del perfil o del álbum; null si no existe
function ppEventoCosa(ex) {
  if (ex.tipo === 'marco') return { tipo: 'marco', id: ex.id };
  if (ex.tipo === 'avatar') return { tipo: 'pegatina', id: ex.id };
  if (ex.tipo === 'skin') return PP_EVENTO_POP[ex.id] && ppEventoCatalogoHay('skin') ? { tipo: 'skin', id: PP_EVENTO_POP[ex.id] } : null;
  const id = ex.tipo === 'companero' ? ppEventoCompaneroId(ex) : null;
  return id ? { tipo: 'companero', id } : null;
}
// el nombre del exclusivo salido de su catálogo (`falso`, el de PP_EVENTO_VISTA.NOMBRES, si no está)
function ppEventoNombre(ex, falso) {
  const c = ppEventoCosa(ex);
  if (!c) return falso;
  if (c.tipo === 'skin') return falso;   // su nombre ya es el de NOMBRES (el de la biblioteca de pops es el mismo)
  const cat = c.tipo === 'companero' ? (typeof PP_COMP !== 'undefined' ? PP_COMP.NUEVOS : {}) : (typeof PP_PERFIL_CAT !== 'undefined' ? Object.fromEntries((PP_PERFIL_CAT[c.tipo] || []).map(x => [x.id, x])) : {});
  const d = cat[c.id];
  return (d && d.nombre) || falso;
}
// lo que el evento da de verdad al entregar un exclusivo NUEVO: el compañero entra en la colección (el marco y el avatar ya son tuyos al apuntarse)
function ppEventoCatalogoDa(ex) {
  const c = ppEventoCosa(ex);
  if (c && c.tipo === 'companero') ppViaGana(c.id);
  if (c && c.tipo === 'skin') PP_POPS_JUEGO.da(c.id);
}
// ¿el exclusivo es un pop y la biblioteca de pops aún está cerrada para este jugador? Entonces se apunta y se guarda para cuando se abra (Pepins, 23-12-2026)
const ppEventoPopCerrado = ex => ex.tipo === 'skin' && !(typeof PP_POPS_JUEGO !== 'undefined' && PP_POPS_JUEGO && PP_POPS_JUEGO.activo());
// los pops apuntados por el evento: la biblioteca los da al abrirse (PP_POPS_JUEGO.alDia)
function ppEventoPopsGuardados() {
  const lista = (typeof SAVE !== 'undefined' && SAVE.evento && SAVE.evento.exclusivos) || [];
  return lista.filter(x => x.tipo === 'skin' && PP_EVENTO_POP[x.id]).map(x => PP_EVENTO_POP[x.id]);
}
// lo del perfil que dan los exclusivos apuntados: { 'marco:acebo': true, 'pegatina:duende': true } (yo.evento en js/comun/coleccion/perfil-juego.js; el avatar es una pegatina)
function ppEventoPerfil() {
  const lista = (typeof SAVE !== 'undefined' && SAVE.evento && SAVE.evento.exclusivos) || [];
  const r = {};
  for (const x of lista) { const c = ppEventoCosa(x); if (c && c.tipo !== 'companero' && c.tipo !== 'skin') r[c.tipo + ':' + c.id] = true; }
  return r;
}

;
// Fans of Pop · MUNDO DE NIEVE, entrega de premios (tarea 857): da lo recogido (monedas, ayudas, infinitas, el cofre pequeño y los exclusivos de Navidad), la línea «+N copos»
// de las victorias, a dónde lleva SIGUIENTE y lo que se entrega solo al cerrar el evento (SAVE.evento.pendientes). Las reglas, en evento-vista-reglas.js (PP_EVENTO_VISTA).
// SAVE.evento (además de lo de evento-juego.js): exclusivos [{ tipo, id }], entregados [{ dado, exclusivo }] (ya dados, por contar), bienvenida (id del evento) y estreno (1 sin tocar, 2 visto).
'use strict';
/* ---------- los exclusivos: UN solo punto de enganche ---------- */
// ¿hay catálogo real de este tipo (avatar, marco, compañero, skin)? Lo dice evento-catalogo.js (ppEventoCatalogoHay); la skin es un pop de la biblioteca (tarea 708, PP_POPS_JUEGO.da)
// entrega un exclusivo { tipo, id }: lo apunta en SAVE.evento.exclusivos y, la primera vez, lo da de verdad (ppEventoCatalogoDa: el compañero a la colección; el marco y el avatar
// son tuyos al apuntarse) y la skin entra en la biblioteca de pops. Devuelve { tipo, id, nombre (el de su catálogo) }
function ppEventoEntregaExclusivo(ex) {
  const v = PP_EVENTO_VISTA.exclusivo(ex), r = Object.freeze({ ...v, nombre: ppEventoNombre(ex, v.nombre) });
  SAVE.evento = SAVE.evento || {};
  const lista = SAVE.evento.exclusivos = SAVE.evento.exclusivos || [];
  if (!PP_EVENTO_VISTA.tiene(lista, ex)) { lista.push({ tipo: ex.tipo, id: ex.id }); ppEventoCatalogoDa(ex); }
  return r;
}
// da un premio de un tramo (el cofre se abre aquí, con azar: solo se gana jugando, ADR 004). Devuelve { dado, exclusivo } con lo que se ha dado (o null en exclusivo)
function ppEventoDa(premio) {
  const { base: todo, exclusivo } = PP_EVENTO_VISTA.separa(premio);
  const { munecos = 0, ...propio } = todo;
  // la Bola de Navidad con los pops cerrados: cofre pequeño ahora y la bola guardada
  const base = exclusivo && ppEventoPopCerrado(exclusivo) ? { ...propio, cofre: 'pequeno' } : propio;
  const dado = base.cofre ? PP_FERIA.abreCofre(base.cofre, Math.random, ['red']).premio : base;
  if (Object.keys(dado).length) ppDaPremio(dado);
  const ex = exclusivo ? ppEventoEntregaExclusivo(exclusivo) : null;
  for (let k = 0; k < munecos; k++) ppColeGana(PP_EVENTO.EXTRA.companero);   // sin un aviso por muñeco: salen juntos en la ventana del premio
  ppGuarda();
  return { dado, exclusivo: ex, munecos };
}
/* ---------- la victoria (js/comun/victoria/pantalla-victoria.js) ---------- */
// la línea «+N copos del Mundo de Nieve» de la ventana de victoria; nada si el nivel no es del evento
function ppEventoLinea(T) {
  const l = PP_EVENTO_VISTA.linea(T && T.evento);
  if (!l) return '';
  const sube = l.nuevo ? `<p class="pp-sub"><b>${tr('¡Nuevo premio en el Mundo de Nieve!')}</b></p>` : ''
    + (l.extras ? `<p class="pp-sub"><b>${tr('+{n} Muñeco de Nieve repetido', { n: l.extras })}</b></p>` : '');
  const texto = l.uno ? tr('+1 copo del Mundo de Nieve') : tr('+{n} copos del Mundo de Nieve', { n: l.n });
  return `<div class="pp-gana-ev">${PP_EVENTO_DIBUJO.copoMini(26)} ${texto}</div>${sube}`;
}
// el botón SIGUIENTE de la victoria de un nivel del evento (js/comun/pantallas/pantallas.js): el nivel siguiente y, tras el último, la ventana del evento
function ppEventoSiguiente() {
  const d = PP_P && PP_P.T && PP_P.T.d;
  const s = PP_EVENTO_VISTA.siguiente(d ? d.l : PP_EVENTO_JEFE, PP_EVENTO_JEFE);
  ppCierra();
  const modo = (d && d.modo) || 0;
  if (s.tipo === 'nivel') { ppEventoEntra(s.l, modo); return; }
  ppIrA('mapa'); ppVentanaEvento(modo);
}
/* ---------- lo que se entrega solo al cerrar el evento ---------- */
// da los premios que PP_EVENTO.alDia dejó en `pendientes` y los apunta en `entregados` (guardado) para contarlos al llegar al camino, aunque se cierre el juego antes
function ppEventoEntregaSola() {
  const E = SAVE.evento;
  E.entregados = E.entregados || [];
  while (E.pendientes.length) {   // de uno en uno: lo dado se apunta y se guarda antes de pasar al siguiente, y nada se pierde si se corta
    E.entregados.push(ppEventoDa(E.pendientes[0]));
    E.pendientes.shift();
    ppGuarda();
  }
}
function ppVentanaEventoEntregada() {
  const lista = SAVE.evento.entregados.splice(0).map(ppEventoPremioHtml).join(''); ppGuarda();
  const t = ppAbre(`<h2>${tr('Mundo de Nieve')}</h2><p class="pp-sub">${tr('Te quedaban premios sin recoger: ya están en tu cuenta.')}</p>${lista}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); ppPintaLateral(); }));
}
const ppEventoMunecoHtml = px => `<img src="${ppDibujoRuta('sl-muneco')}" alt="" style="width:${px}px;height:${px}px;object-fit:contain;flex:none;max-width:none;vertical-align:middle">`;
// lo dado en HTML: lo de siempre con sus iconos y, si hay exclusivo, «¡Nuevo! <nombre>» con su dibujo
function ppEventoPremioHtml(r) {
  const nuevo = r.exclusivo ? `<p class="pp-ev-nuevo">${PP_EVENTO_DIBUJO.exclusivo(r.exclusivo.tipo, r.exclusivo.id, 56)}<b>${tr('¡Nuevo! {n}', { n: tr(r.exclusivo.nombre) })}</b></p>` : '';
  const sueltas = Object.keys(r.dado).length ? ppPremioCandyHtml(r.dado, 30) : '';
  const luego = r.exclusivo && ppEventoPopCerrado(r.exclusivo) ? `<p class="pp-sub">${tr('Te aparecerá cuando lleguen los pops nuevos.')}</p>` : '';
  const munecos = r.munecos ? `<p class="pp-ev-nuevo">${ppEventoMunecoHtml(44)}<b>${tr('+{n} Muñeco de Nieve repetido', { n: r.munecos })}</b></p>` : '';
  return nuevo + luego + munecos + sueltas;
}
// al llegar al camino (js/comun/pase/pase.js): lo entregado solo y, la primera vez, Lola enseñando el botón nuevo. true si ha salido algo
function ppEventoAlLlegar() {
  const v = ppEventoAlDia(), E = SAVE.evento;
  if (E.pendientes.length) ppEventoEntregaSola();
  if ((E.entregados || []).length) { ppVentanaEventoEntregada(); return true; }
  if (!v.abierta || E.bienvenida === v.id) return false;
  E.bienvenida = v.id; E.estreno = 1; ppGuarda();
  ppPintaLateral();   // el botón sale con la manita (css/primeros.css, .pp-lado.pp-nuevo)
  ppLolaDice(tr('¡Ha llegado la nieve! Toca el copo.'));
  return true;
}

;
// Fans of Pop · MUNDO DE NIEVE, pantalla (tarea 857): el botón del copo en el lateral del camino (con su reloj y su punto rojo), la ventana con el cielo nevado, el camino de
// 12 nodos y la barra de copos con sus 10 premios (los exclusivos, con marco dorado y «SOLO NAVIDAD»). Se copia de la Feria (js/comun/feria/feria-pantalla.js).
// Las reglas, en evento-vista-reglas.js; los dibujos, en evento-dibujos.js; la entrega, en evento-entrega.js; los estilos, en css/evento.css.
'use strict';
// las paradas del camino (en % de la caja), de abajo arriba y en serpiente: el nivel 1 abajo a la izquierda y el jefe arriba a la izquierda
const PP_EVENTO_PUNTOS = [[18, 88], [50, 88], [82, 88], [82, 63], [50, 63], [18, 63], [18, 38], [50, 38], [82, 38], [82, 13], [50, 13], [18, 13]];
const PP_EVENTO_COPITOS = 22;   // los copos que caen de adorno
// el arte del mundo entero flocado (Pepins, 16-12-2026, «todo flocado»; preparar_evento_mundo.py): sin todo, la ventana va como antes
const PP_EVENTO_ENTERO = ['ev-nodo-rojo', 'ev-nodo-verde', 'ev-nodo-oro', 'ev-nodo-rosa', 'ev-nodo-jefe', 'ev-jefe-pinguino', 'ev-barra-marco', 'ev-barra-relleno', 'ev-borde'];

/* ---------- el botón del lateral (js/comun/tienda/ofertas.js) ---------- */
function ppEventoBotonLateral(L) {
  if (!ppPrimerosVe('feria')) return;
  const v = ppEventoAlDia();
  if (!v.abierta) return;
  const E = SAVE.evento, aviso = PP_EVENTO.pendientes(E.estado).length > 0
    || [1, 2].some(m => PP_EVENTO_MODOS.regalos(E.estrellas, E.regalosModo, m).some(r => r.estado === 'listo'));
  const b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-lado pp-lado-evento' + (aviso ? ' pp-aviso' : '') + (E.estreno === 1 ? ' pp-nuevo' : '');
  b.innerHTML = `${PP_EVENTO_DIBUJO.copo(54)}<b>${ppFeriaRelojCorto(v.cierraEn)}</b>`;
  b.onclick = () => { play('select'); if (E.estreno === 1) { E.estreno = 2; ppGuarda(); } b.classList.remove('pp-nuevo'); ppVentanaEvento(); };
  L.appendChild(b);
}

/* ---------- la ventana ---------- */
// el fondo: copos y estrellitas de colores que caen (blanco, celeste, rosa, dorado), el paisaje de abajo y el marco de arriba (guirnalda y acebo)
const ppEventoCopitosHtml = () => `<div class="pp-ev-cielo" aria-hidden="true">${PP_EVENTO_VISTA.copitos(PP_EVENTO_COPITOS, Math.random).map((c, i) => `<span class="pp-ev-k${i % 4}" style="left:${c.izq}%;width:${c.tam}px;height:${c.tam}px;`
  + `animation-duration:${c.dur}s;animation-delay:${c.retraso}s"></span>`).join('')}<div class="pp-ev-paisaje">${PP_EVENTO_DIBUJO.paisaje()}</div></div>`
  + `<div class="pp-ev-marco" aria-hidden="true">${PP_EVENTO_DIBUJO.guirnalda()}${['a1', 'a2', 'a3', 'a4'].map(c => `<i class="pp-ev-aceb ${c}">${PP_EVENTO_DIBUJO.acebo()}</i>`).join('')}</div>`;
let PP_EVENTO_MODO = 0;   // la pestaña abierta: 0 normal, 1 difícil, 2 pesadilla
function ppVentanaEvento(modo = PP_EVENTO_MODO) {
  PP_EVENTO_MODO = modo;
  const v = ppEventoAlDia();
  if (!v.abierta) { ppCierra(); ppPintaLateral(); return; }
  const E = SAVE.evento;
  if (ppEventoSorpresa(v, E)) return;
  const t = ppAbre(`${ppEventoCopitosHtml()}<h2><span class="pp-ev-tit">${tr('Mundo de Nieve')}<i class="pp-ev-gorro-tit">${PP_EVENTO_DIBUJO.gorro(38)}</i></span></h2><span class="pp-ev-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`, true);
  t.classList.add('pp-ventana-evento');
  if (PP_EVENTO_ENTERO.every(ppTieneImg)) t.classList.add('pp-ev-entero');   // el mundo entero flocado de Yoshi (casillas, borde y barra; css/evento.css)
  t.appendChild(ppEventoPestanas(PP_EVENTO_MODO));
  t.appendChild(ppEventoCamino(E, PP_EVENTO_MODO));
  t.appendChild(PP_EVENTO_MODO ? ppEventoRegalosModo(E, PP_EVENTO_MODO) : ppEventoBarra(E));
  ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
}

// Lola con gorro de Papá Noel mientras dura el evento (Pepins, 16-12-2026): el gorro de código encima de su cara (lo llama ppLolaSiguiente, css/evento.css)
function ppEventoGorroLola(cara) {
  if (!PP_EVENTO.ventana(ppFeriaAhora(), PP_EVENTO_ID).abierta) return;
  cara.insertAdjacentHTML('beforeend', `<span class="pp-lola-gorro">${PP_EVENTO_DIBUJO.gorroSuelto()}</span>`);
}

/* ---------- las pestañas y los regalos de Difícil y Pesadilla (tarea 1018) ---------- */
function ppEventoPestanas(modo) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-modos';
  PP_EVENTO_MODOS.NOMBRES.forEach((n, m) => {
    const b = ppBoton(tr(n), `pp-ev-modo pp-ev-modo${m}` + (m === modo ? ' pp-ev-puesto' : ''), () => ppVentanaEvento(m));
    caja.appendChild(b);
  });
  return caja;
}
function ppEventoRegalosModo(E, modo) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-barra';
  const n = PP_EVENTO_MODOS.ganados(E.estrellas, modo);
  caja.innerHTML = `<p class="pp-ev-extra">${tr(modo === 1 ? 'Regalos de Difícil' : 'Regalos de Pesadilla')} · ${n} / ${PP_EVENTO_JEFE}</p>`;
  const rejilla = document.createElement('div'); rejilla.className = 'pp-ev-premios pp-ev-premios-modo';
  PP_EVENTO_MODOS.regalos(E.estrellas, E.regalosModo, modo).forEach(r => {
    const p = ppEventoTramo({ ...r, copos: 0 }, `${r.niveles}/${PP_EVENTO_JEFE} · ${ppEventoMunecoHtml(22)}x${r.premio.munecos}`);
    if (r.estado === 'listo') p.onclick = () => ppEventoRecogeModo(modo, r.k);
    rejilla.appendChild(p);
  });
  caja.appendChild(rejilla);
  return caja;
}
function ppEventoRecogeModo(modo, k) {
  const r = PP_EVENTO_MODOS.coge(SAVE.evento.estrellas, SAVE.evento.regalosModo, modo, k);
  if (!r.ok) return;
  SAVE.evento.regalosModo = [...r.cogidos];
  ppEventoEnsena(r.premio, ppEventoDa(r.premio));
}

/* ---------- el camino de 12 niveles ---------- */
function ppEventoCamino(E, modo) {
  const estrellas = PP_EVENTO_MODOS.estrellas(E.estrellas, modo);
  const caja = document.createElement('div'); caja.className = 'pp-ev-camino';
  const d = PP_EVENTO_PUNTOS.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
  caja.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="pp-ev-via"/><path d="${d}" class="pp-ev-cuerda"/>${[0, 1, 2, 3].map(k => `<path d="${d}" class="pp-ev-luz pp-ev-luz${k}"/>`).join('')}</svg>`;
  if (['ev-guirnalda2', 'ev-guirnalda3', 'ev-plato'].every(ppTieneImg)) ppEventoCaminoFlocado(caja);
  PP_EVENTO_VISTA.nodos(estrellas, PP_EVENTO_JEFE).forEach(n => caja.appendChild(ppEventoNodo(n, modo)));
  // el jefe del evento, junto a su nivel (solo se ve con el arte entero); ganado el nivel 12, se enfada y echa humo (Pepins, 16-12-2026)
  const enfadado = estrellas[PP_EVENTO_JEFE] > 0 ? ' pp-ev-enfadado' : '';
  caja.insertAdjacentHTML('beforeend', `<span class="pp-ev-pinguino${enfadado}"><img src="${ppDibujoRuta('ev-jefe-pinguino')}" alt=""></span>`);
  return caja;
}
// el camino con el arte flocado de Yoshi (Pepins, 15-12-2026, «solo con lo que ya hay»): una guirnalda entre cada dos niveles (las dos de Yoshi, por turnos;
// las de los lados, de pie) y cada bola sobre su plato de nieve. Las medidas, en % del camino (ancho) y del alto del camino (PP_EVENTO_ALTO px)
const PP_EVENTO_ALTO = 340;
function ppEventoCaminoFlocado(caja) {
  caja.classList.add('pp-ev-flocado');
  const img = (clase, src, estilo) => `<img class="${clase}" src="${ppDibujoRuta(src)}" alt="" style="${estilo}">`;
  let html = '';
  for (let k = 1; k < PP_EVENTO_PUNTOS.length; k++) {
    const [x1, y1] = PP_EVENTO_PUNTOS[k - 1], [x2, y2] = PP_EVENTO_PUNTOS[k];
    const src = k % 2 ? 'ev-guirnalda2' : 'ev-guirnalda3';
    html += y1 === y2
      ? img('pp-ev-guir', src, `left:${Math.min(x1, x2)}%;top:${y1}%;width:${Math.abs(x2 - x1)}%`)
      : img('pp-ev-guir pp-ev-guir-v', src, `left:${x1}%;top:${(y1 + y2) / 2}%;width:${Math.abs(y2 - y1) * PP_EVENTO_ALTO / 100}px`);
  }
  PP_EVENTO_PUNTOS.forEach(([x, y]) => { html += img('pp-ev-cojin', 'ev-plato', `left:${x}%;top:${y}%`); });
  caja.insertAdjacentHTML('beforeend', html);
}
function ppEventoNodo(n, modo) {
  const b = document.createElement('button'); b.type = 'button';
  b.className = `pp-ev-nodo pp-ev-${n.estado} pp-ev-c${(n.l - 1) % 4}` + (n.jefe ? ' pp-ev-jefe' : '');
  b.style.left = PP_EVENTO_PUNTOS[n.l - 1][0] + '%'; b.style.top = PP_EVENTO_PUNTOS[n.l - 1][1] + '%';
  b.innerHTML = `${n.jefe ? `<span class="pp-ev-corona">${PP_EVENTO_DIBUJO.gorro(40)}</span>` : ''}<b>${n.l}</b>${n.estado === 'ganado' ? PP_EVENTO_DIBUJO.estrellas(n.estrellas) : ''}`;
  b.onclick = () => { play('select'); ppCierra(); ppEventoEntra(n.l, modo); };
  return b;
}

/* ---------- la barra de copos ---------- */
function ppEventoBarra(E) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-barra';
  const alcanza = PP_EVENTO.TRAMOS[PP_EVENTO.TRAMOS.length - 1].copos;
  caja.innerHTML = `<div class="pp-ev-progreso"><i style="width:${PP_EVENTO_VISTA.relleno(E.estado.copos)}%"></i><span>${PP_EVENTO_DIBUJO.copoMini(24)} ${E.estado.copos} / ${alcanza}</span></div>`;
  const rejilla = document.createElement('div'); rejilla.className = 'pp-ev-premios';
  PP_EVENTO_VISTA.tramos(E.estado).forEach(T => rejilla.appendChild(ppEventoTramo(T)));
  caja.appendChild(rejilla);
  // con la barra llena, lo que sigue dando jugar: un Muñeco de Nieve repetido cada 5 copos (PP_EVENTO.daExtras)
  if (E.estado.copos >= alcanza) caja.insertAdjacentHTML('beforeend', `<p class="pp-ev-extra">${tr('Cada {n} copos más: un Muñeco de Nieve repetido', { n: PP_EVENTO.EXTRA.cada })}</p>`);
  return caja;
}
function ppEventoTramo(T, pie = null) {
  const p = document.createElement('div');
  p.className = `pp-ev-tramo pp-ev-t-${T.estado}` + (T.exclusivo ? ' pp-ev-excl' : '');
  const regalo = PP_EVENTO_VISTA.regalo(T, ppTieneImg);   // su regalo flocado (o null: la cajita de código)
  p.innerHTML = `${T.exclusivo ? `<em>${tr('SOLO NAVIDAD')}</em>` : ''}<span class="pp-ev-bola pp-ev-r${T.k % 3}${regalo ? ' pp-ev-flocada' : ''}">${regalo ? `<img class="pp-ev-regalo" src="${ppDibujoRuta(regalo)}" alt="">` : ''}<i class="pp-ev-plato">${PP_EVENTO_DIBUJO.premio(T.premio, 34)}</i></span>`
    + `<small>${pie || PP_EVENTO_DIBUJO.copoMini(16) + T.copos}</small>${T.estado === 'listo' ? `<b class="pp-ev-recoge">${tr('¡Recoge!')}</b>` : ''}`;
  if (T.estado === 'listo' && !pie) p.onclick = () => ppEventoRecoge(T.k);
  return p;
}
// recoger el tramo k: el premio va a la cuenta al momento; un cofre o un exclusivo se enseñan en su ventana, lo demás repinta la ventana
function ppEventoRecoge(k) {
  const r = PP_EVENTO.coge(SAVE.evento.estado, k);
  if (!r.ok) return;
  SAVE.evento.estado = r.estado;
  ppEventoEnsena(r.premio, ppEventoDa(r.premio));
}
// lo recién recogido: un cofre o un exclusivo, en su ventana; lo demás repinta la del evento
function ppEventoEnsena(premio, dado) {
  play('ppPremio'); ppPintaLateral(); ppBarraAyudas();
  if (premio.cofre || dado.exclusivo || dado.munecos) ppVentanaEventoPremio(premio, dado); else ppVentanaEvento();
}
// la sorpresa del 24 y el 25 (PP_EVENTO.sorpresa): se da al abrir la ventana del evento y se enseña antes que ella. true si la ha dado
function ppEventoSorpresa(v, E) {
  const s = PP_EVENTO.sorpresa(ppFeriaAhora(), v, E.sorpresas || []);
  if (!s) return false;
  E.sorpresas = [...(E.sorpresas || []), s.dia];
  const dado = ppEventoDa(s.premio);
  ppPintaLateral(); ppBarraAyudas();
  ppVentanaEventoPremio(s.premio, dado, tr('¡Sorpresa de Navidad!'));
  return true;
}
function ppVentanaEventoPremio(premio, dado, titulo = null) {
  const cofre = !!premio.cofre;
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(`<h2>${titulo || (cofre ? tr('¡Cofre!') : tr('¡Premio de Navidad!'))}</h2>${cofre ? `<div class="pp-cofre">${ppIcono('i-cofre', 92, '#ff9ccf')}</div><p class="pp-sub">${tr('Ha salido:')}</p>` : ''}${ppEventoPremioHtml(dado)}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => ppVentanaEvento()));
}

;
// Fans of Pop · MUNDO DE NIEVE, el CEO Papá Noel en su nivel (tarea 1018): su dibujo asomado sobre el tablero y su barra de vida en la cabecera,
// que baja con cada burbuja. Solo pinta; los tres tableros los llevan evento-juego.js y evento-niveles.js.
'use strict';
// la vida que le queda, de 0 a 1: los tableros que faltan más lo que queda levantado de este
function ppEventoVida(T) {
  const total = T.d.need.reduce((a, b) => a + b, 0), quedan = T.up.reduce((a, b) => a + b, 0);
  return (T.d.fases - T.d.fase - 1 + Math.min(1, quedan / total)) / T.d.fases;
}
function ppEventoPintaVida(c, T, aviso) {
  const w = aviso.ancho, h = 20, x = aviso.x - w / 2, y = aviso.y - h / 2;
  c.save();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  const v = ppEventoVida(T);
  if (v > 0) { c.fillStyle = '#e8434f'; c.beginPath(); c.roundRect(x + 3, y + 3, Math.max(h - 6, (w - 6) * v), h - 6, (h - 6) / 2); c.fill(); }
  c.restore();
}
// asomado por encima del tablero, sin tapar burbujas; tiembla más cuando le queda poco
function ppEventoPintaJefe(c, T, t) {
  if (!T.d || !(T.d.fases > 1)) return;
  const im = PP_IMG['ev-ceo-navidad']; if (!im) return;
  const g = ppGeom(T.n), alto = 124, ancho = alto * im.width / im.height;
  const tiembla = ppEventoVida(T) < 0.34 ? Math.sin(t * 40) * 2 : Math.sin(t * 2) * 2;
  c.drawImage(im, g.x + (g.lado - ancho) / 2 + tiembla, g.y - alto + 8, ancho, alto);
}

;
// Fans of Pop · BOLA DE NIEVE del Muñeco de Nieve (dominio, tarea 1024; Pepins, 27-12-2026): qué burbujas revienta, lo que canta y los
// momentos de su animación. Funciones puras: sin SAVE, reloj, azar ni dibujo (lo suena bola-nieve-canto.js y lo pinta bola-nieve.js).
'use strict';
const PP_BOLA_REGLAS = (() => {
  const f = o => Object.freeze(o);
  // las `k` burbujas de `sol` (las levantadas) más juntas (`centro(i)` da su [x, y])
  function bloque(sol, k, centro) {
    if (sol.length <= k) return sol.slice(0, k);
    let mejor = null, menos = Infinity;
    for (const a of sol) {
      const [ax, ay] = centro(a);
      const cerca = sol.map(i => { const [x, y] = centro(i); return { i, d: Math.hypot(x - ax, y - ay) }; }).sort((p, q) => p.d - q.d).slice(0, k);
      const suma = cerca.reduce((s, p) => s + p.d, 0);
      if (suma < menos - 0.001) { menos = suma; mejor = cerca.map(p => p.i); }
    }
    return mejor;
  }
  // el motivo de «Shchedryk» (Leontóvich, 1916; el de «Carol of the Bells», sin la letra ni el arreglo de 1936, que tienen derechos),
  // pasado a MAYOR y más deprisa para que suene alegre (Pepins, 27-12-2026: en menor sonaba «un poco siniestra»): si, la, si, sol en 3/4.
  // Cada nota: [Hz, en qué tiempo entra, cuántos tiempos dura, vocal]. Canta «la, la»
  const SI = 493.88, LA = 440, SOL = 392, PULSO = 60 / 190, COMPASES = 6;
  const OSTINATO = f([f([SI, 0, 1, 'a']), f([LA, 1, 0.5, 'a']), f([SI, 1.5, 0.5, 'a']), f([SOL, 2, 1, 'a'])]);
  // la segunda voz, desde el tercer compás (sol, fa sostenido, mi, re), y el bajo saltarín de cada compás: abajo en el 1, acorde en el 2 y el 3
  const BAJA = f([392, 369.99, 329.63, 293.66]);
  const BAJOS = f([196, 146.83, 196, 146.83, 130.81, 146.83]);
  const ACORDES = f([f([493.88, 587.33]), f([440, 587.33]), f([493.88, 587.33]), f([440, 587.33]), f([523.25, 659.25]), f([440, 587.33])]);
  const ENTRA = 0.25;   // segundos antes de la primera nota
  const enTiempo = t => ENTRA + t * PULSO;
  const notas = f(Array.from({ length: COMPASES }, (_, c) => OSTINATO.map(([hz, t, d, vocal]) => f({ hz, t: enTiempo(c * 3 + t), dur: d * PULSO, vocal }))).flat());
  const coro = f(BAJA.map((hz, c) => f({ hz, t: enTiempo((c + 2) * 3), dur: 3 * PULSO, vocal: 'o' })));
  const FIN_CANTO = enTiempo(COMPASES * 3);
  // una bola de nieve pequeña en cada tiempo de la canción: sale del muñeco, por un lado y por otro, y se estampa en un sitio del tablero
  // (x, y de 0 a 1). Solo adorno: no revienta nada
  const VUELA = 0.34;
  const bolitas = f(Array.from({ length: COMPASES * 3 }, (_, k) => f({ t: enTiempo(k), lado: k % 2 ? 1 : -1,
    x: k % 2 ? 0.55 + 0.4 * ((k * 0.618) % 1) : 0.05 + 0.4 * ((k * 0.618) % 1), y: 0.15 + 0.75 * ((k * 0.414) % 1) })));
  // la animación (segundos): sube a escena, hace la bola, la lanza, cae (revienta), y al acabar de cantar vuelve a su hueco
  const T = f({ sube: 0.45, lanza: 1.25, llega: 1.7, vuelve: FIN_CANTO, fin: FIN_CANTO + 0.45 });
  // de 0 a 1 entre a y b
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // el golpe de la nota que suena a los t segundos: 1 al entrar y baja (para el bote del muñeco y el vaivén de las campanas)
  function pulso(t) {
    let n = null, k = -1;
    for (let j = 0; j < notas.length && notas[j].t <= t; j++) { n = notas[j]; k = j; }
    return n ? f({ fuerza: Math.max(0, 1 - (t - n.t) / 0.25), lado: k % 2 ? 1 : -1 }) : f({ fuerza: 0, lado: 1 });
  }
  return f({ bloque, notas, coro, bolitas, VUELA, BAJOS, ACORDES, ENTRA, PULSO, FIN_CANTO, T, tramo, pulso });
})();

;
// Fans of Pop · BOLA DE NIEVE, el CANTO (tarea 1024): el Muñeco de Nieve canta «Carol of the Bells» hecho por código, como los demás
// sonidos de Pop, y alegre: voces que cantan «la, la» con un carillón encima, un bajo saltarín, cascabeles en cada medio tiempo y un «tachán».
// Las notas salen de bola-nieve-reglas.js. Mientras canta, la música del nivel baja.
'use strict';
const PP_BOLA_CANTO = (() => {
  // dónde resuena cada vocal (Hz): sus dos formantes
  const VOCALES = Object.freeze({ i: [320, 2300], a: [800, 1250], o: [480, 920] });
  let libre = 0;   // hasta cuándo está cantando: otra bola mientras tanto no lo empieza de nuevo
  // la onda de una voz que canta `vocal` en la nota hz: armónicos que caen, más fuertes junto a los formantes
  function onda(hz, vocal) {
    const [f1, f2] = VOCALES[vocal], n = 24, re = new Float32Array(n), im = new Float32Array(n);
    const res = (h, f, ancho) => 1 / (1 + ((h - f) / ancho) ** 2);
    for (let k = 1; k < n; k++) { const h = hz * k; im[k] = (0.12 + res(h, f1, 130) + 0.6 * res(h, f2, 220)) / k ** 0.7; }
    return AC.createPeriodicWave(re, im);
  }
  function voz(out, n, t0, vol, cents) {
    const t = t0 + n.t, fin = t + n.dur, o = AC.createOscillator(), g = AC.createGain(), v = AC.createOscillator(), gv = AC.createGain();
    o.setPeriodicWave(onda(n.hz, n.vocal)); o.frequency.value = n.hz; o.detune.value = cents;
    v.frequency.value = 5.6; gv.gain.value = 14; v.connect(gv); gv.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.035);
    g.gain.setValueAtTime(vol, Math.max(t + 0.04, fin - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.07);
    o.connect(g); g.connect(out); o.start(t); v.start(t); o.stop(fin + 0.1); v.stop(fin + 0.1);
  }
  // un cascabel: tres pitiditos agudos muy cortos y flojos
  function cascabel(cuando, vol) { [5274, 6272, 7040].forEach((hz, k) => ppCampana(hz, cuando + k * 0.008, vol, 0.09)); }
  // agenda la canción desde dentro de `cuando` segundos, con las voces hacia `out`
  function agenda(out, cuando = 0.02) {
    const R = PP_BOLA_REGLAS, t0 = AC.currentTime + cuando;
    for (const n of R.notas) {
      const corta = { ...n, dur: n.dur * 0.72 };   // picadas: saltan
      for (const c of [-5, 5]) voz(out, corta, t0, 0.075, c);
      ppCampana(n.hz * 4, cuando + n.t, 0.035, 0.22);   // el carillón
    }
    for (const n of R.coro) voz(out, n, t0, 0.045, 0);
    R.BAJOS.forEach((hz, c) => {
      const t = cuando + R.ENTRA + c * 3 * R.PULSO;
      ppCampana(hz, t, 0.12, 0.28);
      for (const k of [1, 2]) for (const a of R.ACORDES[c]) ppCampana(a, t + k * R.PULSO, 0.035, 0.16);
    });
    for (let k = 0; k < R.bolitas.length * 2; k++) cascabel(cuando + R.ENTRA + k * R.PULSO / 2, k % 2 ? 0.008 : 0.016);
    [783.99, 987.77, 1174.66, 1567.98].forEach((hz, k) => ppCampana(hz, cuando + R.FIN_CANTO + k * 0.07, 0.11, 0.9));
    cascabel(cuando + R.FIN_CANTO + 0.28, 0.03);
  }
  function canta() {
    if (!AC || sonidoApagado() || AC.currentTime < libre) return;
    const t0 = AC.currentTime + 0.02;
    libre = t0 + PP_BOLA_REGLAS.FIN_CANTO;
    agenda(ppSalida(1));
    if (M.bus) { M.bus.gain.setTargetAtTime(volMusica() * 0.15, t0, 0.1); M.bus.gain.setTargetAtTime(volMusica(), libre + 0.4, 0.35); }
  }
  return Object.freeze({ VOCALES, agenda, canta });
})();

;
// Fans of Pop · BOLA DE NIEVE, la ANIMACIÓN (tarea 1024; Pepins, «una animación única espectacular navideña»): el Muñeco de Nieve salta
// encima del tablero entre campanas, canta, hace rodar una bola enorme y la lanza; al caer revienta las burbujas que ha elegido entre copos
// y estrellas. No para el juego: solo se pinta. Los momentos, en bola-nieve-reglas.js; el canto, en bola-nieve-canto.js.
'use strict';
const PP_BOLA_NIEVE = (() => {
  const R = PP_BOLA_REGLAS, TAU = Math.PI * 2, suave = k => k * k * (3 - 2 * k);
  // empieza: el muñeco `id` del hueco k lanza a las burbujas `objetivos` de un tablero de n. Da los segundos que tarda en caer
  function lanza(id, k, objetivos, n) {
    const g = ppGeom(n), cs = objetivos.map(i => ppCentro(g, i));
    const x = cs.reduce((s, c) => s + c[0], 0) / cs.length, y = cs.reduce((s, c) => s + c[1], 0) / cs.length;
    PP_FX.bola = { t: 0, id, k, n, x, y, cs, lado: g.celda, caida: false };
    PP_BOLA_CANTO.canta();
    return R.T.llega;
  }
  // el estallido: copos y estrellas, dos ondas y el temblor
  function estalla(b) {
    for (let j = 0; j < 70; j++) {
      const a = rand(0, TAU), v = rand(120, 620);
      PP_FX.parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: rand(4, 10), t: 0, vida: rand(0.7, 1.3),
        col: ['#ffffff', '#d6eeff', '#ffffff', '#ffd64a', '#ff5a6e', '#7fe08a'][j % 6], forma: j % 3 ? 'copo' : 'estrella' });
    }
    PP_FX.ondas.push({ x: b.x, y: b.y, t: 0, r: 260 }, { x: b.x, y: b.y, t: 0, r: 150 });
    PP_FX.temblor = Math.max(PP_FX.temblor, 1.3);
    ppVibra([40, 30, 80]);
  }
  function avanza(dt) {
    const b = PP_FX.bola; if (!b) return;
    b.t += dt;
    if (!b.caida && b.t >= R.T.llega) { b.caida = true; estalla(b); }
    if (b.t >= R.T.fin) PP_FX.bola = null;
  }
  // dónde está el muñeco: de su hueco a la escena (encima del tablero), y de vuelta
  function sitio(b) {
    const g = ppGeom(b.n), [x0, y0] = ppHuecoEquipo(b.k, b.n), x1 = PP_V.W / 2, y1 = g.y + 6;
    const k = suave(R.tramo(b.t, 0, R.T.sube) - R.tramo(b.t, R.T.vuelve, R.T.fin));
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 90, k };
  }
  function campana(c, x, y, r, giro) {
    c.save(); c.translate(x, y - r); c.rotate(giro); c.translate(0, r);
    c.lineWidth = 3; c.strokeStyle = '#a86a00'; c.fillStyle = '#ffcf3f';
    c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 0.55, r * 0.4, -r * 0.55, -r * 0.2);
    c.bezierCurveTo(-r * 0.55, -r, r * 0.55, -r, r * 0.55, -r * 0.2); c.quadraticCurveTo(r * 0.55, r * 0.4, r, r * 0.55); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, r * 0.75, r * 0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.globalAlpha *= 0.7; c.beginPath(); c.ellipse(-r * 0.22, -r * 0.3, r * 0.1, r * 0.28, 0.3, 0, TAU); c.fill(); c.globalAlpha /= 0.7;
    c.fillStyle = '#e8364f';   // el lazo
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.82); c.lineTo(s * r * 0.62, -r * 1.12); c.lineTo(s * r * 0.55, -r * 0.62); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, -r * 0.82, r * 0.16, 0, TAU); c.fill(); c.restore();
  }
  // las notas de música que suben del muñeco mientras canta
  function notas(c, x, y, t) {
    for (let j = 0; j < R.notas.length; j++) {
      const e = t - R.notas[j].t; if (e < 0 || e > 1) continue;
      const lado = j % 2 ? 1 : -1, nx = x + lado * (56 + e * 80) + Math.sin(e * 7) * 8, ny = y - 6 - e * 90;
      c.save(); c.globalAlpha = 1 - e; c.translate(nx, ny); c.rotate(lado * 0.2);
      c.fillStyle = c.strokeStyle = ['#ffffff', '#ffd64a', '#ff8fa3'][j % 3]; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, 0, 8, 6, -0.4, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(7, -1); c.lineTo(7, -26); c.quadraticCurveTo(17, -22, 16, -13); c.stroke(); c.restore();
    }
  }
  function bolaDeNieve(c, x, y, r, giro) {
    c.save(); c.translate(x, y); c.rotate(giro);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9defa');
    c.fillStyle = g; c.strokeStyle = '#6fa9d8'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff';
    for (let j = 0; j < 5; j++) { const a = j * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.13, 0, TAU); c.fill(); }
    c.restore();
  }
  // las bolitas de cada tiempo: vuelan en arco desde el muñeco y se estampan en el tablero
  function bolitas(c, b, s) {
    const g = ppGeom(b.n);
    for (const q of R.bolitas) {
      const e = b.t - q.t; if (e < 0 || e > R.VUELA + 0.3) continue;
      const x1 = g.x + q.x * g.lado, y1 = g.y + q.y * g.lado, k = Math.min(1, e / R.VUELA), x0 = s.x + q.lado * 40;
      if (k < 1) { bolaDeNieve(c, x0 + (x1 - x0) * k, s.y + (y1 - s.y) * k - Math.sin(k * Math.PI) * 120, 23 + Math.sin(k * Math.PI) * 11, e * 14 * q.lado); continue; }
      const p = (e - R.VUELA) / 0.3;   // el «plof»
      c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - p)})`; c.beginPath(); c.arc(x1, y1, 26 + p * 30, 0, TAU); c.fill();
      c.strokeStyle = `rgba(111, 169, 216, ${1 - p})`; c.lineWidth = 6 * (1 - p); c.beginPath(); c.arc(x1, y1, 30 + p * 48, 0, TAU); c.stroke();
      for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + q.lado; c.beginPath(); c.arc(x1 + Math.cos(a) * (28 + p * 66), y1 + Math.sin(a) * (28 + p * 66) + p * p * 30, 10 * (1 - p), 0, TAU); c.fill(); }
      PP_NAVIDAD_FX.forma(c, { x: x1, y: y1, t: e, forma: 'estrella', col: `rgba(255, 214, 74, ${1 - p})` }, 15);
    }
  }
  function pinta(c, t) {
    const b = PP_FX.bola; if (!b) return;
    const s = sitio(b), p = R.pulso(b.t), T = R.T;
    c.save();
    // la noche de nieve: el tablero se oscurece un momento (hasta que cae la bola) y nieva fuerte mientras canta
    const noche = R.tramo(b.t, 0, 0.3) - R.tramo(b.t, T.llega, T.llega + 0.35);
    if (noche > 0) { c.fillStyle = `rgba(16, 36, 92, ${0.42 * noche})`; c.fillRect(0, 0, PP_V.W, PP_V.H); }
    const nieve = R.tramo(b.t, 0, 0.4) - R.tramo(b.t, T.vuelve, T.fin);
    c.fillStyle = `rgba(255, 255, 255, ${0.9 * nieve})`;
    for (const q of PP_NAVIDAD_FX.copos(b.t * 3.5 + 9, PP_V.H, PP_V.W)) { c.beginPath(); c.arc(q.x, q.y, q.r * 1.3, 0, TAU); c.fill(); }
    // la escarcha donde ha caído
    const hielo = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 1.4) : 0;
    if (hielo > 0) for (const [x, y] of b.cs) {
      c.fillStyle = `rgba(214, 240, 255, ${0.65 * hielo})`; c.beginPath(); c.arc(x, y, b.lado * 0.52, 0, TAU); c.fill();
      PP_NAVIDAD_FX.forma(c, { x, y, t: b.t * 0.3, forma: 'copo', col: `rgba(255, 255, 255, ${hielo})` }, b.lado * 0.2);
    }
    // el muñeco: un foco detrás, las campanas a los lados y él, que bota con cada nota
    if (s.k > 0.05) {
      const luz = c.createRadialGradient(s.x, s.y, 10, s.x, s.y, 130);
      luz.addColorStop(0, `rgba(255, 240, 170, ${0.55 * s.k})`); luz.addColorStop(1, 'rgba(255, 240, 170, 0)');
      c.fillStyle = luz; c.beginPath(); c.arc(s.x, s.y, 130, 0, TAU); c.fill();
      for (const lado of [-1, 1]) campana(c, s.x + lado * 112 * s.k, s.y - 4, 30 * s.k, lado * 0.15 + p.fuerza * p.lado * 0.55);
    }
    ppSlimeRepuestoOImagen(c, b.id, s.x, s.y - p.fuerza * 9 * s.k, 34 + 32 * s.k + p.fuerza * 3, t, 1);
    notas(c, s.x, s.y, b.t);
    bolitas(c, b, s);
    // la bola: crece sobre su cabeza y vuela dando vueltas hasta las burbujas
    if (b.t > T.sube && b.t < T.llega) {
      const hace = R.tramo(b.t, T.sube, T.lanza), v = R.tramo(b.t, T.lanza, T.llega), x0 = s.x, y0 = s.y - 100;
      for (let e = 5; e >= 0; e--) {
        const k = Math.max(0, v - e * 0.07), x = x0 + (b.x - x0) * k, y = y0 + (b.y - y0) * k - Math.sin(k * Math.PI) * 130;
        const r = 14 + 30 * suave(hace) + Math.sin(k * Math.PI) * 12;
        if (!e) bolaDeNieve(c, x, y, r, b.t * 9);
        else if (v > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.55 - e * 0.09})`; c.beginPath(); c.arc(x, y, r * (1 - e * 0.13), 0, TAU); c.fill(); }
      }
    }
    // el fogonazo al caer
    const flash = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 0.3) : 0;
    if (flash > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.6 * flash})`; c.beginPath(); c.arc(b.x, b.y, b.lado * (1.2 + (1 - flash) * 1.6), 0, TAU); c.fill(); }
    c.restore();
  }
  // hace pop en las casillas donde cae, sin salpicar a sus vecinas; da lo mismo que un toque (lo usa también el vídeo de la jugada)
  function golpea(T, celdas) {
    const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, celdas);
    T.pops += pops.length;
    T.hecho = ppResuelto(T);
    return { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length, slime: true };
  }
  // la habilidad: el muñeco `id` del hueco k revienta `cuantas` burbujas juntas (solo esas, sin salpicar a sus vecinas; como la bomba de
  // las ayudas, pero más pequeña). Se apunta a las levantadas; si al caer ya no queda alguna, se vuelve a mirar cuáles son
  function suelta(id, k, cuantas) {
    const T = PP_P.T, elige = () => { const g = ppGeom(T.n); return R.bloque([...T.up.keys()].filter(i => T.mask[i] && T.up[i] && !(T.mec && PP_MEC.detras(T.mec, T.up).includes(i))), cuantas, i => ppCentro(g, i)); };
    const apunta = elige(); if (!apunta.length) return;
    ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);
    const cae = lanza(id, k, apunta, T.n);
    T.bolas = (T.bolas || 0) + 1;
    setTimeout(() => {
      T.bolas--;
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      const celdas = apunta.every(i => T.up[i]) ? apunta : elige(); if (!celdas.length) return ppMiraSinToques(T);
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.mira(T);
      const r = golpea(T, celdas);
      if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
      const i = celdas[0];
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.salto(T, i, r, { id, hueco: k, dur: cae, celdas });
      ppFxToque(T, i, r); PP_ATAQUE_FX.golpe(T, i, id);
      ppManitaSigue(T);
      ppComboAmigo(T, r, i);
      ppTrasToque(T, i, r);
      if (!T.hecho) ppMiraSinToques(T);   // si era el último toque, ahora se ofrece seguir
    }, cae * 1000);
  }
  return Object.freeze({ lanza, golpea, suelta, avanza, pinta });
})();

;
// Fans of Pop · LA FIESTA DE LA VENTANA DE LA FERIA (tarea 485): dominio puro, sin pantalla, sin reloj y sin azar propio (entra por
// parámetro). Dice de qué color es el globo de cada parada, cómo sale el confeti al tocar (un estallido desde el dedo que cae con la
// gravedad) y los globitos de adorno que suben al cielo por detrás del camino. Lo pinta js/comun/feria/feria-fiesta-lienzo.js.
'use strict';
const PP_FERIA_FIESTA = (() => {
  const GLOBOS = Object.freeze(['rosa', 'menta', 'amarillo', 'celeste', 'naranja']);   // img-liso/fe-globo-<color>.png
  const COLORES = Object.freeze(['#ff6eb5', '#ffd64a', '#6ad1ff', '#7be08a', '#ffa64d', '#ffffff']);
  const GRAVEDAD = 900;      // px/s², la del confeti
  const DESVANECE = 0.7;     // desde aquí de su vida se va apagando
  const TOPE = 160;          // trocitos vivos a la vez, como mucho (el móvil no da tirones)
  const mezcla = (a, b, u) => a + u * (b - a);
  // el globo de la parada k: los cinco colores, en rueda
  const globo = k => GLOBOS[Number.isInteger(k) && k >= 0 ? k % GLOBOS.length : 0];
  // n trocitos que salen de (x, y) hacia arriba y a los lados, cada uno con su velocidad, giro, color, tamaño y vida (s)
  function estallido(n, x, y, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(x) || !Number.isFinite(y) || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const ang = mezcla(-Math.PI * 0.95, -Math.PI * 0.05, azar()), v = mezcla(220, 520, azar());
      lista.push(Object.freeze({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, giro: mezcla(0, 6.3, azar()), vgiro: mezcla(-12, 12, azar()),
        color: COLORES[k % COLORES.length], tam: mezcla(6, 12, azar()), dura: mezcla(0.9, 1.5, azar()) }));
    }
    return Object.freeze(lista);
  }
  // dónde está un trocito a los t segundos de salir; null si aún no ha salido o ya acabó
  function en(p, t) {
    if (!(t >= 0) || t >= p.dura) return null;
    const vida = t / p.dura, alfa = vida <= DESVANECE ? 1 : 1 - (vida - DESVANECE) / (1 - DESVANECE);
    return { x: p.x + p.vx * t, y: p.y + p.vy * t + GRAVEDAD * t * t / 2, giro: p.giro + p.vgiro * t, alfa };
  }
  // lo vivo tras sumar una tanda: si pasa del tope, se van los más viejos
  function suma(vivos, nuevos) {
    const todos = vivos.concat(nuevos);
    return todos.length > TOPE ? todos.slice(todos.length - TOPE) : todos;
  }
  // los globitos de adorno que suben por detrás: dónde salen (% del ancho), su color, tamaño (px), cuánto tardan en subir (s) y su retraso
  function globitos(n, azar) {
    if (!Number.isInteger(n) || n <= 0 || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const franja = 100 / n;   // repartidos a lo ancho, cada uno en su franja
      lista.push(Object.freeze({ izq: k * franja + mezcla(0.15, 0.85, azar()) * franja, color: GLOBOS[(k * 2 + 1) % GLOBOS.length],
        tam: Math.round(mezcla(22, 34, azar())), sube: mezcla(9, 14, azar()), retraso: -mezcla(0, 14, azar()) }));
    }
    return Object.freeze(lista);
  }
  return Object.freeze({ GLOBOS, COLORES, GRAVEDAD, TOPE, globo, estallido, en, suma, globitos });
})();

;
// Fans of Pop · EL CONFETI DE LA VENTANA DE LA FERIA EN UN LIENZO (tarea 485): un <canvas> encima del camino que, al tocar en
// cualquier sitio, suelta un estallido de confeti desde el dedo (más grande al recoger una parada). Las cuentas están en
// js/comun/feria/feria-fiesta.js; el bucle solo corre mientras hay confeti vivo y se para solo al cerrar la ventana.
'use strict';
const PP_FERIA_LIENZO = (() => {
  let est = null;   // { caja, lienzo, ctx, vivos, t0, corre }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.caja.clientWidth, h = e.caja.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d) {
    ctx.save();
    ctx.globalAlpha = d.alfa;
    ctx.translate(d.x, d.y); ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.tam / 2, -p.tam * 0.3, p.tam, p.tam * 0.6);
    ctx.restore();
  }
  function cuadro(e) {
    if (est !== e || !e.caja.isConnected) { if (est === e) est = null; return; }
    const ahora = (performance.now() - e.t0) / 1000, { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    e.vivos = e.vivos.filter(v => {
      const d = PP_FERIA_FIESTA.en(v.p, ahora - v.desde);
      if (d) trozo(e.ctx, v.p, d);
      return !!d;
    });
    e.corre = e.vivos.length > 0;
    if (e.corre) requestAnimationFrame(() => cuadro(e));
  }
  // suelta n trocitos desde (x, y), en px dentro de la caja
  function estalla(x, y, n = 14) {
    const e = est;
    if (!e || !e.caja.isConnected || sinMovimiento()) return;
    const desde = (performance.now() - e.t0) / 1000;
    e.vivos = PP_FERIA_FIESTA.suma(e.vivos, PP_FERIA_FIESTA.estallido(n, x, y, Math.random).map(p => ({ p, desde })));   // el azar es solo adorno
    if (!e.corre) { e.corre = true; requestAnimationFrame(() => cuadro(e)); }
  }
  // estalla desde el centro de un elemento de dentro de la caja (la parada que se recoge)
  function estallaEn(el, n) {
    if (!est || !el) return;
    const c = est.caja.getBoundingClientRect(), r = el.getBoundingClientRect();
    estalla(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, n);
  }
  // pone el lienzo en la caja del camino: cada toque, un estallido
  function pon(caja) {
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-feria-confeti';
    caja.appendChild(lienzo);
    est = { caja, lienzo, ctx: lienzo.getContext('2d'), vivos: [], t0: performance.now(), corre: false };
    caja.addEventListener('pointerdown', ev => {
      const c = caja.getBoundingClientRect();
      estalla(ev.clientX - c.left, ev.clientY - c.top);
    });
  }
  return Object.freeze({ pon, estalla, estallaEn });
})();

;
// Fans of Pop · FERIA DEL FINDE (pantalla; tarea #97, ADR 151): el botón del lateral con su reloj, la ventana «camino de feria» con
// sus 10 paradas y Lola marcando por dónde vas, la bienvenida de Lola el viernes, los cofres, la línea «+N tickets de la Feria»
// de las victorias y la entrega sola de lo no recogido. Las reglas están en el dominio (js/comun/feria/feria.js, PP_FERIA); aquí solo se lee la
// hora del móvil (ppFeriaAhora, que el panel DEV puede adelantar), el azar de los cofres (Math.random) y la partida guardada (SAVE.feria).
'use strict';
// la hora del móvil; en la alfa o en localhost, el panel DEV la puede mover (SAVE.devFeria, en ms) sin tocar el dominio
const ppFeriaAhora = () => new Date(Date.now() + (ppEsPruebas() ? SAVE.devFeria || 0 : 0));
// las paradas del camino de feria (en % de la caja), de abajo arriba
const PP_FERIA_SUBE_MS = 1100;   // lo que tarda el globo recogido en irse al cielo (css/feria.css, pp-sube)
const PP_FERIA_PUNTOS = [[20, 92], [50, 88], [80, 80], [70, 64], [40, 58], [18, 46], [42, 34], [74, 28], [58, 13], [26, 6]];
// el ticket: el de Yoshi (fe-ticket, tarea 485) o, sin él, el vale dorado de código (css/feria.css)
const ppTicketHtml = (grande = false) => (ppTieneImg('fe-ticket') ? `<img class="pp-tk pp-tk-arte${grande ? ' pp-tk-grande' : ''}" src="${ppDibujoRuta('fe-ticket')}" alt="">`
  : `<span class="pp-tk${grande ? ' pp-tk-grande' : ''}"></span>`);

/* ---------- el estado al día ---------- */
// pone SAVE.feria al día con la hora de ahora y entrega solo lo que quedara sin recoger de un finde que ya acabó. Primero el estado
// nuevo y luego los premios, que se apuntan en `entregados` (guardado) para contarlos al llegar al camino aunque se cierre el juego antes
function ppFeriaAlDia() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const F = SAVE.feria || {};
  const r = PP_FERIA.alDia(F.estado, v);
  SAVE.feria = { estado: r.estado, bienvenida: F.bienvenida || '', entregados: F.entregados || [] };
  for (const p of r.entregar) SAVE.feria.entregados.push(ppFeriaDa(p));
  if (r.entregar.length) ppGuarda();
  return v;
}
// da un premio de un tramo (un cofre se abre aquí, con azar: solo se gana jugando, ADR 004) y devuelve lo que se dio
function ppFeriaDa(premio) {
  const base = premio.cofre ? PP_FERIA.abreCofre(premio.cofre, Math.random, ['red']).premio : premio, id = ppFeriaCompanero(premio);
  const p = id ? { ...base, companero: id } : base;
  ppDaPremio(p);
  return p;
}
// el compañero que da además un tramo (la Mariquita y la Mariposa; js/comun/coleccion/companeros-datos.js, VIAS); si no, null.
// `premio` es el objeto del propio tramo (PP_FERIA.coge y alDia devuelven los de PP_FERIA.TRAMOS), y por él se sabe qué tramo es
function ppFeriaCompanero(premio) {
  return PP_COLE.deFeria(PP_FERIA.TRAMOS.findIndex(t => t.premio === premio));
}

/* ---------- tras ganar un nivel (js/comun/partida/partida.js) ---------- */
// toda victoria, nueva o repetida, da tickets mientras la feria está abierta. Devuelve { n, subio } o null
// `extra`: tickets de más (el Feriante de los compañeros, js/comun/mundos/habilidades-niveles.js)
function ppFeriaGana(estrellas, jefe, extra = 0) {
  return ppFeriaSuma(PP_FERIA.tickets(estrellas, jefe) + extra);
}
// suma n tickets si la feria está abierta (las victorias y los cofres de la raid entre todos, js/modos/raid/adaptadores/sucesos.js). { n, subio } o null
function ppFeriaSuma(n) {
  const v = ppFeriaAlDia();
  if (!v.abierta) return null;
  const r = PP_FERIA.suma(SAVE.feria.estado, n);
  if (!r.ok) return null;
  SAVE.feria.estado = r.estado; ppGuarda();
  return { n, subio: r.subio };
}
// la línea de tickets de las ventanas de victoria (js/comun/pantallas/pantallas.js)
function ppFeriaLinea(T) {
  if (!T || !T.feria) return '';
  const sube = T.feria.subio > 0 ? `<p class="pp-sub"><b>${tr('¡Nuevo premio en la feria!')}</b></p>` : '';
  return `<div class="pp-gana-tk">${ppTicketHtml()} ${(T.feria.n === 1 ? tr('+1 ticket de la Feria') : tr('+{n} tickets de la Feria', { n: T.feria.n }))}</div>${sube}`;
}

/* ---------- el botón del lateral (js/comun/tienda/ofertas.js) ---------- */
// «2d 14h», «5h 3m» o «12m»
function ppFeriaRelojCorto(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  if (d) return tr('{d}d {h}h', { d, h });
  return h ? tr('{h}h {m}m', { h, m }) : tr('{m}m', { m });
}
// el icono del botón: la carpa de feria (tarea 463, Pepins 30-11-2026; antes un ticket que, cerrada, salía gris). Con el dibujo
// de Yoshi cargado (i-feria), ese; si no, la carpa de código (css/feria.css)
const ppFeriaCarpaHtml = () => (PP_IMG['i-feria'] ? ppIcono('i-feria', 58) : '<span class="pp-feria-carpa"></span>');
function ppFeriaBotonLateral(L) {
  const v = ppFeriaAlDia(), E = SAVE.feria.estado;
  const aviso = v.abierta && PP_FERIA.pendientes(E).length > 0;
  const b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-lado pp-lado-feria' + (v.abierta ? '' : ' pp-apagado') + (aviso ? ' pp-aviso' : '');
  b.innerHTML = `${ppFeriaCarpaHtml()}<b>${v.abierta ? ppFeriaRelojCorto(v.cierraEn) : tr('Vie')}</b>`;
  b.onclick = () => { play('select'); if (v.abierta) ppVentanaFeria(); else ppVentanaFeriaCerrada(); };
  L.appendChild(b);
}

/* ---------- la ventana: camino de feria ---------- */
function ppVentanaFeria() {
  const v = ppFeriaAlDia();
  if (!v.abierta) { ppVentanaFeriaCerrada(); return; }
  const E = SAVE.feria.estado, ultima = v.cierraEn < 3 * 3600000;
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2>
    <span class="pp-feria-reloj">${ultima ? tr('¡Última hora! Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) }) : tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>
    <p class="pp-sub">${tr('Tickets {tk}: 1 por nivel, 2 con 3 estrellas, 3 por jefe.', { tk: ppTicketHtml() })}</p>`, true);
  t.classList.add('pp-ventana-feria');   // la ventana entera con cielo de feria (tarea 485, css/feria.css)
  const camino = ppFeriaCamino(E);
  t.appendChild(camino);
  PP_FERIA_LIENZO.pon(camino);   // confeti al tocar (js/comun/feria/feria-fiesta-lienzo.js)
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppFeriaFaltan(E)}</p>`);
  ppFeriaBotonAnuncio(t);
  ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); }, { tema: 'feria' });
}
// el anuncio de más (tarea 368, Pepins 12-12-2026): VER ANUNCIO y +1 ticket, 1 al día; no hay comprar tickets con monedas
function ppFeriaBotonAnuncio(t) {
  if (!ppHayAnuncios()) return;
  const C = PP_CFG.anuncioExtra.feria, dia = ppAnuncioDia('feria');
  if (dia.quedan() <= 0) return;
  t.appendChild(ppBotonAnuncio(ppTextoAnuncio('VER ANUNCIO: +{n} TICKET', 'GRATIS: +{n} TICKET', { n: C.tickets }), 'pop-feria', () => {
    if (ppFeriaSuma(C.tickets)) { dia.apunta(); play('ppPremio'); }   // sin ticket (la Feria acaba de cerrar o ya está completa), no se gasta el del día
    ppVentanaFeria();   // la ventana se pinta otra vez con el ticket y, si toca, sus globos (o la de cerrada)
  }, { sub: dia.texto() }));
}
// qué falta para el siguiente premio (y si hay paradas por recoger)
function ppFeriaFaltan(E) {
  const sig = PP_FERIA.siguiente(E.tickets);
  const txt = sig ? tr('Tienes {n} {tk}. Faltan {f} para el siguiente premio.', { n: E.tickets, tk: ppTicketHtml(), f: sig.faltan }) : tr('¡Feria completa!');
  return txt + (PP_FERIA.pendientes(E).length ? ` <b>${tr('Toca los globos que brillan para recoger.')}</b>` : '');
}
// el icono de una parada: el cofre, la moneda, el infinito o la primera ayuda
function ppFeriaIcono(p, px) {
  const id = ppFeriaCompanero(p);
  if (id) return ppViaDibujoHtml(id, px + 10);   // el tramo con compañero lo enseña a él
  if (p.cofre) return ppIcono('i-cofre', px + 10, '#ff9ccf');
  if (p.monedas) return ppIcono('i-moneda', px);
  if (p.infinitas) return ppIcono('i-infinito', px, '#ff4a6a');
  return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
}
// un globo de color (fe-globo-<color>, de Yoshi) o, sin el dibujo, el de código (css/feria.css)
const ppFeriaGloboHtml = color => (ppTieneImg('fe-globo-' + color) ? `<img class="pp-globo" src="${ppDibujoRuta('fe-globo-' + color)}" alt="">`
  : `<i class="pp-globo pp-globo-${color}"></i>`);
// los globitos de adorno que suben al cielo por detrás del camino (tarea 485); el azar es solo adorno
const ppFeriaGlobitosHtml = () => `<div class="pp-feria-cielo" aria-hidden="true">${PP_FERIA_FIESTA.globitos(5, Math.random).map(g => `<span class="pp-feria-globito" `
  + `style="left:${g.izq}%;width:${g.tam}px;animation-duration:${g.sube}s;animation-delay:${g.retraso}s">${ppFeriaGloboHtml(g.color)}</span>`).join('')}</div>`;
function ppFeriaCamino(E) {
  const caja = document.createElement('div'); caja.className = 'pp-feria';
  const d = PP_FERIA_PUNTOS.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
  const alcanzados = PP_FERIA.tramo(E.tickets);
  caja.innerHTML = `${ppFeriaGlobitosHtml()}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="pp-feria-via"/><path d="${d}" class="pp-feria-raya"/>${ppFeriaHecho(E, alcanzados)}</svg>`;
  PP_FERIA.TRAMOS.forEach((T, k) => caja.appendChild(ppFeriaParada(E, T, k, alcanzados)));
  caja.appendChild(ppFeriaLola(E, alcanzados));
  return caja;
}
function ppFeriaParada(E, T, k, alcanzados) {
  const cogido = E.cogidos.includes(k), listo = k < alcanzados && !cogido;
  const p = document.createElement('div');
  p.className = 'pp-parada' + (T.premio.cofre ? ' pp-parada-cofre' : '') + (k < alcanzados ? ' pp-alcanzado' : '') + (listo ? ' pp-listo' : '') + (cogido ? ' pp-cogido' : '');
  p.style.left = PP_FERIA_PUNTOS[k][0] + '%'; p.style.top = `calc(${PP_FERIA_PUNTOS[k][1]}% - 22px)`;
  // cada parada cuelga de un globo de color (tarea 485); el de la recogida ya subió al cielo y deja su ficha dorada
  const globo = cogido ? '' : ppFeriaGloboHtml(PP_FERIA_FIESTA.globo(k));
  p.innerHTML = `${listo ? `<b class="pp-parada-recoge">${tr('¡Recoge!')}</b>` : ''}<div class="pp-bola">${globo}<span class="pp-premio-ico">${ppFeriaIcono(T.premio, 30)}</span></div><small>${T.tk}</small>`;
  if (listo) p.onclick = () => ppFeriaRecoge(k, p);
  return p;
}
// dónde va Lola (en % de la caja): entre la última parada alcanzada (`n` alcanzadas) y la siguiente, según los tickets
function ppFeriaPuntoLola(E, n) {
  const P = PP_FERIA_PUNTOS, T = PP_FERIA.TRAMOS, a = n ? P[n - 1] : [8, 100], b = P[Math.min(n, P.length - 1)];
  const de = n ? T[n - 1].tk : 0, hasta = n < T.length ? T[n].tk : de, r = hasta > de ? (E.tickets - de) / (hasta - de) : 0;
  return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
}
// el camino ya andado, pintado de rosa fuerte desde la primera parada hasta Lola (tarea 463); sin paradas alcanzadas, nada
function ppFeriaHecho(E, n) {
  if (!n) return '';
  const puntos = [...PP_FERIA_PUNTOS.slice(0, n), ppFeriaPuntoLola(E, n)];
  return `<path d="${puntos.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ')}" class="pp-feria-hecho"/>`;
}
// Lola, marcando por dónde vas
function ppFeriaLola(E, n) {
  const [x, y] = ppFeriaPuntoLola(E, n);
  const yo = document.createElement('div'); yo.className = 'pp-feria-yo';
  yo.appendChild(ppMiniatura('sl-lola', 46));
  yo.style.left = x + '%'; yo.style.top = y + '%';
  return yo;
}
// recoger la parada k: el premio va a la cuenta al momento; si se tocó en la ventana (`el`), su globo sube al cielo con un
// estallido de confeti y, al rato, se sigue (el cofre, o el camino de nuevo), salvo que ya se haya cerrado la ventana
function ppFeriaRecoge(k, el) {
  const r = PP_FERIA.coge(SAVE.feria.estado, k);
  if (!r.ok) return;
  SAVE.feria.estado = r.estado;
  const dado = ppFeriaDa(r.premio);
  play('ppPremio'); ppPintaLateral(); ppBarraAyudas();
  const sigue = () => (r.premio.cofre ? ppVentanaFeriaCofre(r.premio.cofre, dado) : ppVentanaFeria());
  if (!el) { sigue(); return; }
  el.classList.add('pp-suelta');
  el.parentNode.querySelectorAll('.pp-listo').forEach(x => { x.onclick = null; });   // mientras sube, nada más se recoge (si no, se perdía un cofre)
  PP_FERIA_LIENZO.estallaEn(el, 40);
  setTimeout(() => { if (el.isConnected) sigue(); }, PP_FERIA_SUBE_MS);
}
function ppVentanaFeriaCofre(cual, dado) {
  const gordo = cual === 'gordo';
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(`<h2>${gordo ? tr('¡Cofre gordo!') : tr('¡Cofre!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', gordo ? 120 : 92, '#ff9ccf')}</div>
    <p class="pp-sub">${tr('Ha salido:')}</p>${ppPremioCandyHtml(dado, 34)}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppVentanaFeria));
}

/* ---------- cerrada, bienvenida y entrega ---------- */
function ppVentanaFeriaCerrada() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const t = ppAbre(`<h2>${tr('La feria vuelve el viernes')}</h2><p class="pp-sub">${tr('La Feria abre el viernes y cierra el domingo.')}</p>
    <span class="pp-feria-reloj">${tr('Abre en {t}', { t: ppFeriaRelojCorto(v.abreEn) })}</span>`);
  ppBotonVolver(t, ppCierra, { tema: 'feria' });
}
function ppVentanaFeriaBienvenida(v) {
  const t = ppAbre(`<div class="pp-feria-lola"></div><h2>${tr('¡Ha llegado la Feria del finde!')}</h2>
    <p class="pp-sub">${tr('Cada nivel ganado te da tickets {tk}. Júntalos y gana premios.', { tk: ppTicketHtml() })}</p>
    <span class="pp-feria-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`);
  $pp('.pp-feria-lola').appendChild(ppMiniatura('sl-lola', 90));
  t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn', ppCierra));
  t.appendChild(ppBoton(tr('VER PREMIOS'), 'pp-btn2 pp-oro', ppVentanaFeria));
}
function ppVentanaFeriaEntregada() {
  const lista = SAVE.feria.entregados.splice(0).map(p => ppPremioCandyHtml(p, 30)).join(''); ppGuarda();
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2><p class="pp-sub">${tr('Te quedaban premios sin recoger: ya están en tu cuenta.')}</p>${lista}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); ppPintaLateral(); }));
}
// al llegar al camino (js/comun/pase/pase.js): lo entregado solo y, el primer rato de cada finde, la bienvenida. true si abrió una ventana
function ppFeriaAlLlegar() {
  const v = ppFeriaAlDia();
  if (SAVE.feria.entregados.length) { ppVentanaFeriaEntregada(); return true; }
  if (!v.abierta || SAVE.feria.bienvenida === v.id) return false;
  SAVE.feria.bienvenida = v.id; ppGuarda(); ppVentanaFeriaBienvenida(v);
  return true;
}

;
// Fans of Pop · CARRERA DE GLOBOS (datos; tarea 125, ADR 309): los empleados del CEO que corren contra ti, sus excusas graciosas
// cuando se paran y lo que narra Lola. Solo datos: las reglas están en carrera-reglas.js y carrera-rivales.js; el inglés, en idioma/en-carrera.js.
'use strict';
const PP_CARRERA_DATOS = Object.freeze((() => {
  const f = Object.freeze;
  // id, nombre y dibujo (img-liso/sl-<dibujo>.png). Todos trabajan para el CEO: salen con la chapa «CEO»
  const e = (id, nombre, dibujo) => f({ id, nombre, dibujo });
  const EMPLEADOS = f([
    e('becario', 'El Becario', 'becario'),
    e('slimebote', 'Slimebote', 'slimebote'),
    e('capi', 'Capi del Café', 'capibara'),
    e('grapas', 'Sra. Grapas', 'pinguino'),
    e('excelito', 'Excelito', 'mapache'),
    e('fax', 'Don Fax', 'pato'),
    e('ventas', 'Zorro de Ventas', 'zorro'),
    e('rrhh', 'Osito de RRHH', 'osito'),
    e('medusa', 'Medusa Becaria', 'medusa'),
    e('contable', 'Castor Contable', 'castor'),
    e('recepcion', 'Suri de Recepción', 'suricata'),
    e('informatico', 'Erizo Informático', 'erizo'),
  ]);
  // lo que dice un empleado cuando se para en una vuelta (frases cortas, sin nombre: el globo ya dice quién es)
  const EXCUSAS = f([
    '¡Se me escapa el café!',
    'Tengo reunión. Otra vez.',
    'Estoy haciendo una foto.',
    'Se ha atascado la impresora.',
    'Contestando un correo del CEO.',
    'He perdido la grapadora.',
    'Pausa para el bocadillo.',
    'Reiniciando el ordenador.',
    'Firmando papeles.',
    'Buscando mis gafas.',
    'Me he dormido en la silla.',
    'Atendiendo el teléfono.',
  ]);
  return f({ EMPLEADOS, EXCUSAS });
})());

;
// Fans of Pop · CARRERA DE GLOBOS (reglas; tarea 125): una carrera de 10 globos (tú y 9 rivales) hasta la meta; los 5 primeros en llegar
// cobran premio y hay un tope de premios al día. Dominio puro: sin reloj, Math.random, SAVE, localStorage ni DOM (el azar llega como azar() en [0,1)).
// Estado: { numero, ids (los 9 rivales), puntos, contados (niveles ya contados), llegada (ids por orden de llegada) }. Todo va congelado y nunca se muta.
// Los rivales de relleno son de carrera-rivales.js y sus datos de carrera-datos.js. Errores de reglas: { ok:false, error:'nombre' }.
'use strict';
const PP_CARRERA = (() => {
  const f = Object.freeze;
  const REGLAS = f({ jugadores: 10, meta: 15, premiados: 5, topeDia: 3 });
  const PREMIOS = f([f({ monedas: 100, ayudas: 2 }), f({ monedas: 60, ayudas: 1 }), f({ monedas: 40, ayudas: 1 }), f({ monedas: 25, ayudas: 0 }), f({ monedas: 15, ayudas: 0 })]);
  const AYUDAS = f(['martillo', 'bomba', 'toques3', 'pista', 'deshacer']);
  const ok = r => f({ ok: true, ...r });
  const error = e => f({ ok: false, error: e });
  const cadena = x => typeof x === 'string' && x !== '';
  const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const entero = x => Number.isInteger(x) && x >= 0;
  const rivalesValidos = ids => Array.isArray(ids) && ids.length === REGLAS.jugadores - 1 && ids.every(cadena) && !ids.includes('tu') && new Set(ids).size === ids.length;

  const nueva = (numero, ids) => {
    if (!rivalesValidos(ids)) return error('rivales');
    const puntos = { tu: 0 };
    ids.forEach(id => { puntos[id] = 0; });
    return ok({ estado: f({ numero, ids: f([...ids]), puntos: f(puntos), contados: f([]), llegada: f([]) }) });
  };
  const terminada = e => e.llegada.includes('tu') || e.llegada.length >= REGLAS.premiados;
  const puestoFinal = e => (e.llegada.includes('tu') ? e.llegada.indexOf('tu') + 1 : null);

  // sube los puntos de un jugador (con tope en la meta) y, si llega, lo apunta en la llegada
  const sube = (e, id, pasos) => {
    const antes = e.puntos[id], despues = Math.min(REGLAS.meta, antes + pasos), llego = despues >= REGLAS.meta && antes < REGLAS.meta;
    const estado = f({ ...e, puntos: f({ ...e.puntos, [id]: despues }), llegada: llego ? f([...e.llegada, id]) : e.llegada });
    return { estado, pasos: despues - antes, llego };
  };

  const clasificacion = e => {
    const pos = id => (id === 'tu' ? -1 : e.ids.indexOf(id));
    const resto = ['tu', ...e.ids].filter(id => !e.llegada.includes(id)).sort((a, b) => e.puntos[b] - e.puntos[a] || pos(a) - pos(b));
    return f([...e.llegada, ...resto].map((id, i) => f({ id, puntos: e.puntos[id], puesto: i + 1 })));
  };
  const puestoDe = (clasif, id) => clasif.find(c => c.id === id).puesto;

  const anota = (e, clave, doble) => {
    if (!cadena(clave)) return error('clave');
    if (terminada(e)) return error('terminada');
    if (e.contados.includes(clave)) return error('ya_contado');
    const antes = clasificacion(e), mio = puestoDe(antes, 'tu');
    const r = sube({ ...e, contados: f([...e.contados, clave]) }, 'tu', doble ? 2 : 1);
    const despues = clasificacion(r.estado), ahora = puestoDe(despues, 'tu');
    const adelantados = antes.filter(c => c.id !== 'tu' && c.puesto < mio && puestoDe(despues, c.id) > ahora).map(c => c.id);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego, adelantados: f(adelantados) });
  };

  const avanza = (e, id, pasos) => {
    if (id === 'tu' || !e.ids.includes(id)) return error('no_existe');
    if (terminada(e)) return error('terminada');
    if (e.llegada.includes(id)) return ok({ estado: e, pasos: 0, llego: false });
    const r = sube(e, id, pasos);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego });
  };

  const premio = (puesto, azar) => {
    const p = PREMIOS[puesto - 1];
    if (!p) return null;
    const ayudas = {};
    for (let i = 0; i < p.ayudas; i++) {
      const a = AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar() * AYUDAS.length))];
      ayudas[a] = (ayudas[a] || 0) + 1;
    }
    return f({ monedas: p.monedas, ayudas: f(ayudas) });
  };

  // la ventana de n jugadores con tú en medio; en los bordes se desplaza para que salgan siempre n
  const vecinos = (clasif, n = 5) => {
    const yo = clasif.findIndex(c => c.id === 'tu');
    const ini = Math.max(0, Math.min(yo - Math.floor(n / 2), clasif.length - n));
    return f(clasif.slice(ini, ini + n).map(c => c.id));
  };

  // tope de premios al día
  const topeVacio = () => f({ dia: '', cobradas: 0 });
  const diaValido = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const normalizaTope = raro => {
    if (!esObjeto(raro) || !diaValido(raro.dia) || !entero(raro.cobradas)) return topeVacio();
    return f({ dia: raro.dia, cobradas: Math.min(raro.cobradas, REGLAS.topeDia) });
  };
  const hoy = (tope, dia) => { const t = normalizaTope(tope); return t.dia === dia ? t.cobradas : 0; };
  const puedeCobrar = (tope, dia) => diaValido(dia) && hoy(tope, dia) < REGLAS.topeDia;
  const cobra = (tope, dia) => (puedeCobrar(tope, dia) ? ok({ tope: f({ dia, cobradas: hoy(tope, dia) + 1 }) }) : error('tope'));

  // estado guardado roto o viejo: null si no sirve
  const puntosValidos = (p, todos) => esObjeto(p) && todos.every(id => entero(p[id]) && p[id] <= REGLAS.meta);
  const listasValidas = (r, todos) => Array.isArray(r.contados) && r.contados.every(cadena) && Array.isArray(r.llegada)
    && r.llegada.every(id => todos.includes(id) && r.puntos[id] === REGLAS.meta) && new Set(r.llegada).size === r.llegada.length
    && r.llegada.length === todos.filter(id => r.puntos[id] === REGLAS.meta).length;
  const normaliza = r => {
    if (!esObjeto(r) || !entero(r.numero) || !rivalesValidos(r.ids)) return null;
    const todos = ['tu', ...r.ids];
    if (!puntosValidos(r.puntos, todos) || !listasValidas(r, todos)) return null;
    const puntos = Object.fromEntries(todos.map(id => [id, r.puntos[id]]));
    return f({ numero: r.numero, ids: f([...r.ids]), puntos: f(puntos), contados: f([...new Set(r.contados)]), llegada: f([...r.llegada]) });
  };

  return f({ REGLAS, PREMIOS, AYUDAS, nueva, anota, avanza, clasificacion, terminada, puestoFinal, premio, vecinos, topeVacio, normalizaTope, puedeCobrar, cobra, normaliza });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA;

;
// Fans of Pop · CARRERA DE GLOBOS (rivales de relleno; tarea 125): los empleados del CEO que corren contra ti sin servidor. Cada uno tiene un
// ritmo (pasos medios por cada nivel que cuenta el jugador) y a veces se para con una excusa. Dominio puro: el azar llega como azar() en [0,1).
// Garantías de cada vuelta: nunca se paran todos los que siguen en carrera y nunca pasan a ir todos por delante de ti. Depende de PP_CARRERA
// (carrera-reglas.js) y PP_CARRERA_DATOS (carrera-datos.js), que se cargan antes. Todo va congelado.
'use strict';
const PP_CARRERA_RIVALES = (() => {
  const f = Object.freeze;
  const RITMOS = f([1.5, 1.35, 1.25, 1.1, 1.0, 0.9, 0.8, 0.65, 0.5]);
  const PAUSA = 0.15;
  const R = PP_CARRERA, D = PP_CARRERA_DATOS;

  const mezcla = (lista, azar) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(azar() * (i + 1)));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const redondea = x => Math.round(x * 100) / 100;

  // 9 empleados distintos con un ritmo cada uno (los ritmos repartidos al azar, con hasta 0.1 de ruido)
  const elige = azar => {
    const ids = mezcla(D.EMPLEADOS.map(e => e.id), azar).slice(0, R.REGLAS.jugadores - 1);
    const ritmos = mezcla(RITMOS, azar);
    return f(ids.map((id, i) => f({ id, ritmo: redondea(ritmos[i] + (azar() * 2 - 1) * 0.1) })));
  };

  // lo que hace un rival en esta vuelta: se para con una excusa o avanza lo que dé su ritmo
  const decide = (r, azar) => (azar() < PAUSA
    ? { id: r.id, ritmo: r.ritmo, pasos: 0, excusa: Math.floor(azar() * D.EXCUSAS.length) }
    : { id: r.id, ritmo: r.ritmo, pasos: Math.floor(r.ritmo + azar()), excusa: null });

  // si todos se paran, el de mayor ritmo (salvo `excluido`) avanza 1 y pierde la excusa
  const refuerzo = (decs, excluido) => {
    if (!decs.every(d => d.pasos === 0)) return decs;
    const mejor = decs.filter(d => d.id !== excluido).reduce((m, d) => (d.ritmo > m.ritmo ? d : m), { id: null, ritmo: -1 });
    return decs.map(d => (d.id === mejor.id ? { ...d, pasos: 1, excusa: null } : d));
  };

  // si tras la vuelta todos irían delante de ti y antes no, el que menos puntos tiene se queda quieto (y otro cubre la pausa)
  const noTodosDelante = (e, decs) => {
    const paso = Object.fromEntries(decs.map(d => [d.id, d.pasos])), tu = e.puntos.tu;
    const despues = id => Math.min(R.REGLAS.meta, e.puntos[id] + (paso[id] || 0));
    if (e.ids.every(id => e.puntos[id] > tu) || !e.ids.every(id => despues(id) > tu)) return decs;
    const quieto = e.ids.reduce((m, id) => (e.puntos[id] < e.puntos[m] ? id : m));
    return refuerzo(decs.map(d => (d.id === quieto ? { ...d, pasos: 0, excusa: null } : d)), quieto);
  };

  // aplica los pasos con las reglas; si la carrera termina a mitad de vuelta, los que quedan no se mueven
  const aplica = (estado, decs) => decs.reduce((acc, d) => {
    const r = R.avanza(acc.estado, d.id, d.pasos);
    return r.ok
      ? { estado: r.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: r.pasos, excusa: d.excusa, llego: r.llego })] }
      : { estado: acc.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: 0, excusa: null, llego: false })] };
  }, { estado, sucesos: [] });

  // una vuelta: el jugador ha ganado un nivel que cuenta y cada rival en carrera juega la suya
  const vuelta = (estado, rivales, azar) => {
    if (R.terminada(estado)) return f({ ok: false, error: 'terminada' });
    const enCarrera = rivales.filter(r => estado.puntos[r.id] < R.REGLAS.meta);
    const decs = noTodosDelante(estado, refuerzo(enCarrera.map(r => decide(r, azar)), null));
    const r = aplica(estado, decs);
    return f({ ok: true, estado: r.estado, sucesos: f(r.sucesos) });
  };

  return f({ RITMOS, PAUSA, elige, vuelta });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_RIVALES;

;
// Fans of Pop · CARRERA DE GLOBOS (Lola narra; tarea 125): la frase corta que dice Lola en la ventana de la carrera según cómo va.
// Puro: recibe la clasificación (PP_CARRERA.clasificacion), lo que pasó en la última vuelta, el final y el nombre de cada rival, y devuelve
// { t, v }: el texto en español con sus huecos {x} y los valores (la ventana lo pasa por tr). Sin SAVE, reloj, azar ni DOM.
'use strict';
const PP_CARRERA_NARRA = (() => {
  const f = Object.freeze;
  const frase = (t, v = {}) => f({ t, v: f(v) });
  // la carrera acabó: llegaste con premio, sin premio por el tope o no llegaste entre los 5
  const final = fin => {
    if (!fin.puesto) return frase('¡Cinco globos ya meriendan! Empieza otra carrera.');
    if (fin.tope) return frase('¡Llegaste {p}.º! Hoy ya no quedan premios, pero ¡qué carrerón!', { p: fin.puesto });
    return frase('¡Llegaste {p}.º! Toma tu cesta de merienda.', { p: fin.puesto });
  };
  // lo más gracioso de la última vuelta: alguien que llegó o una excusa
  const suceso = (ultimos, nombre, excusas) => {
    const llego = ultimos.find(s => s.llego);
    if (llego) return frase('¡{nombre} ya está merendando!', { nombre: nombre(llego.id) });
    const parado = ultimos.find(s => Number.isInteger(s.excusa) && excusas[s.excusa]);
    return parado ? frase('{nombre}: «{excusa}»', { nombre: nombre(parado.id), excusa: excusas[parado.excusa] }) : null;
  };
  // cómo vas tú
  const como = (clasif, nombre) => {
    const tu = clasif.find(x => x.id === 'tu'), lider = clasif[0];
    if (tu.puntos === 0) return frase('¡Gana niveles y tu globo sube! Difíciles y jefes, el doble.');
    if (tu.puesto === 1) return frase('¡Vas primero! Que no te alcancen.');
    if (lider.puntos - tu.puntos >= 4) return frase('¡{nombre} va como un cohete!', { nombre: nombre(lider.id) });
    if (tu.puesto <= 5) return frase('Vas {p}.º. ¡Estás en premio!', { p: tu.puesto });
    return frase('Vas {p}.º. ¡Los 5 primeros ganan premio!', { p: tu.puesto });
  };
  // `excusas`: la lista de PP_CARRERA_DATOS.EXCUSAS; `nombre(id)`: el nombre del rival
  const dice = ({ clasif, ultimos = [], fin, nombre, excusas = [] }) =>
    (fin ? final(fin) : suceso(ultimos, nombre, excusas) || como(clasif, nombre));
  return f({ dice });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_NARRA;

;
// Fans of Pop · CARRERA DE GLOBOS (aplicación; tarea 125, ADR 309): guarda la carrera en SAVE.carrera, la avanza al ganar un nivel, empieza
// la siguiente al recoger y cobra el premio con el tope del día. Aquí entran el reloj (el día), el azar y SAVE; las reglas son de
// carrera-reglas.js y los empleados del CEO, de carrera-rivales.js. Sin servidor: los rivales son siempre empleados del CEO (la 586 trae gente).
// Abierta para todos (web, alfa y app) desde el nivel NIVEL ganado.
// SAVE.carrera: { estado, rivales, tope, fin: { puesto, premio } al acabar, ultimos: lo que pasó en la última vuelta, visto: { puesto, puntos } (para animar la subida de tu globo) }.
'use strict';
const PP_CARRERA_JUEGO = (() => {
  const R = PP_CARRERA, RIV = PP_CARRERA_RIVALES;
  const NIVEL = 12;   // se abre al ganar el nivel 12 (la Feria del finde se abre en el 11)
  const pad = n => String(n).padStart(2, '0');
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const abierta = () => !!PP_P && PP_P.nivel >= NIVEL;

  // una carrera nueva con 9 empleados del CEO al azar
  function empieza(numero) {
    const rivales = RIV.elige(Math.random);
    const r = R.nueva(numero, rivales.map(x => x.id));
    return { estado: r.estado, rivales, fin: null, ultimos: [], visto: null };
  }
  // los rivales guardados si son uno por cada id de la carrera, con su ritmo; si no, null
  const rivalesDe = (lista, ids) => (Array.isArray(lista) && lista.length === ids.length
    && ids.every(id => lista.some(x => x && x.id === id && typeof x.ritmo === 'number')) ? lista : null);
  // la carrera guardada, válida; si falta o está rota, una nueva (conserva el tope del día)
  function alDia() {
    const C = SAVE.carrera || {};
    const estado = R.normaliza(C.estado);
    const rivales = estado && rivalesDe(C.rivales, estado.ids);
    const tope = R.normalizaTope(C.tope);
    if (estado && rivales) SAVE.carrera = { ...C, estado, rivales, tope };
    else { SAVE.carrera = { ...empieza(1), tope }; ppGuarda(); }
    return SAVE.carrera;
  }
  // el final de la carrera: tu puesto y el premio ganado (si llegaste entre los 5); el tope del día se mira al recoger
  function cierra(C) {
    const puesto = R.puestoFinal(C.estado);
    C.fin = { puesto, premio: puesto ? R.premio(puesto, Math.random) : null };
  }
  // el final tal como se enseña hoy: `tope` si hay premio pero hoy ya no quedan, y entonces sin premio
  function fin() {
    const F = alDia().fin;
    if (!F) return null;
    const tope = !!F.premio && !R.puedeCobrar(SAVE.carrera.tope, hoy());
    return { puesto: F.puesto, premio: tope ? null : F.premio, tope };
  }
  // tras ganar un nivel (js/comun/partida/partida.js): cuenta si la carrera está abierta. Devuelve { pasos, puesto, llego },
  // { pendiente: true } si la carrera ya acabó y falta recoger (la victoria lo recuerda) o null
  function gana(d) {
    if (!abierta() || !d) return null;
    const C = alDia();
    if (C.fin) return { pendiente: true };
    const r = R.anota(C.estado, ppPrefijo(d.dif) + d.g, !!(d.jefe || d.dificil || d.dif));
    if (!r.ok) return null;
    const v = RIV.vuelta(r.estado, C.rivales, Math.random);
    C.estado = v.ok ? v.estado : r.estado;
    C.ultimos = v.ok ? v.sucesos.filter(s => s.pasos || s.excusa !== null || s.llego) : [];
    if (R.terminada(C.estado)) cierra(C);
    ppGuarda();
    return { pasos: r.pasos, puesto: R.clasificacion(C.estado).find(x => x.id === 'tu').puesto, llego: r.llego };
  }
  // ¿este nivel contaría para la carrera en marcha si lo ganas ahora? (abierta, sin acabar y sin haberlo contado ya; lo mismo que mira `gana`). Los místicos lo usan para negar el mítico
  function cuenta(d) {
    if (!abierta() || !d) return false;
    const C = alDia();
    return !C.fin && !R.terminada(C.estado) && !C.estado.contados.includes(ppPrefijo(d.dif) + d.g);
  }
  // recoger al acabar: da el premio (cuenta para el tope del día) y empieza la siguiente carrera
  function recoge() {
    const C = alDia();
    if (!C.fin) return null;
    const t = C.fin.premio ? R.cobra(C.tope, hoy()) : null;
    if (t && t.ok) ppDaPremio(C.fin.premio);
    SAVE.carrera = { ...empieza(C.estado.numero + 1), tope: t && t.ok ? t.tope : C.tope };
    ppGuarda();
    return t && t.ok ? C.fin.premio : null;
  }
  // lo que la ventana ya enseñó (para el saltito con confeti al adelantar)
  function vio(puesto, puntos) { alDia().visto = { puesto, puntos }; ppGuarda(); }
  const empleado = id => PP_CARRERA_DATOS.EMPLEADOS.find(e => e.id === id) || null;
  // la línea de la carrera en la ventana de victoria (js/comun/victoria/pantalla-victoria.js)
  function linea(T) {
    const c = T && T.carrera;
    if (!c) return '';
    const txt = c.pendiente ? tr('¡Carrera acabada! Recoge tu cesta en el globo del lateral.')
      : c.llego ? tr('¡Tu globo ha llegado a la merienda!') : tr('+{n} en la carrera de globos · vas {p}.º', { n: c.pasos, p: c.puesto });
    return `<div class="pp-gana-carrera">${txt}</div>`;
  }
  const cobradasHoy = () => { const C = alDia(); return C.tope.dia === hoy() ? C.tope.cobradas : 0; };
  return Object.freeze({ NIVEL, abierta, alDia, fin, gana, cuenta, recoge, vio, empleado, cobradasHoy, linea });
})();

;
// Fans of Pop · SALTAR AL JEFE (dominio; tarea #95, ADR 152): cuando te atascas en el jefe de un mundo, abres el mundo siguiente
// pagando perlas y el jefe se queda PENDIENTE, esperándote. Las reglas, en funciones puras y datos congelados (sin reloj, azar, SAVE,
// red ni dibujo): cuándo se ofrece y si llegan las perlas. Qué pasa al saltar y al ganarle después lo decide PP_AVANCE (avance-reglas.js);
// los pendientes son la lista de mundos con el jefe saltado (PP_P.pendientes). El precio y los fallos están en PP_CFG.saltarJefe (js/comun/partida/ajustes.js). Los errores son resultados con nombre:
// no_es_jefe, modo, no_toca, ultimo_mundo, pocos_fallos, ya_pendiente, no_pendiente y faltan_perlas.
'use strict';
const PP_SALTO = Object.freeze((() => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = (e, mas = {}) => Object.freeze({ ok: false, error: e, ...mas });
  const natural = n => Number.isInteger(n) && n >= 0;
  // la lista tal como se guarda: mundos (enteros desde 0), sin repetir y en orden; lo que no vale se descarta
  const limpia = lista => Object.freeze([...new Set((Array.isArray(lista) ? lista : []).filter(natural))].sort((a, b) => a - b));
  const esPendiente = (lista, mundo) => limpia(lista).includes(mundo);
  // lo que cuesta saltar el jefe de `mundo`: el de siempre, o el propio del jefazo si `cfg.jefazos` lo trae (tarea 573: el del mundo 20, 60)
  const precio = (mundo, cfg) => (cfg.jefazos && Number.isInteger(cfg.jefazos[mundo]) ? cfg.jefazos[mundo] : cfg.perlas);
  // ¿sale el botón? Solo en el jefe fácil que toca (`toca`: lo dice PP_AVANCE.ofrecible, ya calculado), nunca en el último mundo, y desde
  // `cfg.fallos` fallos en ese jefe (contando el que se acaba de perder). `mundos`: cuántos mundos hay.
  function ofrece({ jefe, dif, toca, mundo, fallos, mundos }, cfg) {
    if (!jefe) return error('no_es_jefe');
    if (dif) return error('modo');
    if (!toca) return error('no_toca');
    if (mundo + 1 >= mundos) return error('ultimo_mundo');
    if (!(fallos >= cfg.fallos)) return error('pocos_fallos');
    return ok({ siguiente: mundo + 1, perlas: precio(mundo, cfg) });
  }
  // ¿llegan las perlas? Si no, cuántas faltan (para «Te faltan N perlas»)
  function paga(perlas, precio) {
    const tengo = natural(perlas) ? perlas : 0;
    return tengo >= precio ? ok({ quedan: tengo - precio }) : error('faltan_perlas', { faltan: precio - tengo });
  }
  return { limpia, esPendiente, precio, ofrece, paga };
})());
if (typeof module !== 'undefined') module.exports = PP_SALTO;

;
// Fans of Pop · PRIMEROS PASOS (dominio; tarea #140): los primeros minutos de una partida NUEVA. Cada cosa (Duelos, Memoria, el Pase,
// la hucha…) se abre al GANAR su nivel y Lola la estrena una sola vez; los niveles 1 a 3 van seguidos y sin perder corazones (la primera vez); la
// barra de ayudas sale desde el 4 y algunas explicaciones de Lola esperan a su nivel. En los niveles 1 y 2, la victoria corta (tarea 684). Una partida VIEJA (de antes de esto) lo ve todo
// como siempre. Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.primeros (js/comun/partida/ajustes.js).
// `p` es la situación de la partida: { nueva: si va con los primeros pasos, nivel: cuántos niveles del camino lleva ganados (PP_P.nivel), jefeJardin: si ya ha pasado al jefe del Jardín }.
// Los niveles de la tabla cuentan desde 1 («se abre al ganar el nivel 3»); `g` es el nivel global desde 0, como en js/comun/mundos/niveles.js.
'use strict';
const PP_PRIMEROS = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const ganados = p => (natural(p && p.nivel) ? p.nivel : 0);
  const conPasos = p => !!(p && p.nueva);
  // el nivel al ganar el cual se abre `cosa` (0 si no está en la tabla: abierta siempre)
  const nivelDe = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.nivel) || 0; };
  // las que no van por nivel dicen en `tras` qué hecho de la partida (`p`) las abre
  const condicion = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.tras) || null; };
  // ¿se ve ya `cosa`? En una partida vieja, todo
  const abierto = (cfg, cosa, p) => {
    const tras = condicion(cfg, cosa);
    return !conPasos(p) || (tras ? !!p[tras] : ganados(p) >= nivelDe(cfg, cosa));
  };
  // la primera cosa ya abierta que aún no se ha estrenado (en orden de nivel), o null. `vistos`: { cosa: true } de las ya estrenadas;
  // `hay(cosa)`: si existe en esta copia del juego (el Perfil y los corazones entre amigos van con su propio flag)
  function estreno(cfg, p, vistos = {}, hay = () => true) {
    if (!conPasos(p)) return null;
    const lista = Object.keys(cfg.cosas).filter(k => abierto(cfg, k, p) && !(vistos && vistos[k]) && hay(k));
    lista.sort((a, b) => nivelDe(cfg, a) - nivelDe(cfg, b));
    return lista.length ? lista[0] : null;
  }
  // lo que Lola dice y regala al estrenar `cosa` (null si se estrena sola, con su ventana o con el primer rescate)
  function regalito(cfg, cosa) {
    const c = cfg.cosas[cosa];
    if (!c || !c.texto) return null;
    return Object.freeze({ texto: c.texto, premio: Object.freeze({ ...(c.regalo || {}) }) });
  }
  // ¿sale ya el botón de `cosa` en el lateral del camino? Abierta (o ya estrenada), sí; cerrada, solo la que se abre la siguiente, con su
  // candado (las del mismo nivel, juntas), para que el camino no llegue cargado de candados (tarea 686, opción A de Arkioner, 13-12-2026).
  // Cuentan las del lateral que salen cerradas (`candado: false`: la que no se enseña hasta abrirse) y existen aquí (`hay`). Lo que no es
  // del lateral, como siempre
  const enLateral = (cfg, k) => cfg.cosas[k].lugar === 'lateral' && cfg.cosas[k].candado !== false;
  function asoma(cfg, p, cosa, vistos = {}, hay = () => true) {
    if (abierto(cfg, cosa, p) || (vistos && vistos[cosa]) || !cfg.cosas[cosa] || !enLateral(cfg, cosa)) return true;
    const cerradas = Object.keys(cfg.cosas).filter(k => enLateral(cfg, k) && hay(k) && !abierto(cfg, k, p) && !(vistos && vistos[k]));
    return nivelDe(cfg, cosa) <= Math.min(...cerradas.map(k => nivelDe(cfg, k)));
  }
  const camino = (p, g, dif) => conPasos(p) && !dif && natural(g);
  // JUGAR en una partida nueva sin estrenar entra directo en el nivel 1
  const directo = p => conPasos(p) && ganados(p) === 0;
  // tras ganar el nivel g, SIGUIENTE entra directo en el siguiente (solo dentro de los `seguidos` primeros y solo si era la primera vez:
  // al ganarlo, el camino ya va por g + 1; si va más allá, repetías un nivel ya pasado y SIGUIENTE vuelve al camino; tarea 104)
  const seguido = (cfg, p, g, dif) => camino(p, g, dif) && g + 1 < cfg.seguidos && ganados(p) <= g + 1;
  // quedarse sin toques (o salir a medias) en el nivel g no cuesta corazón. Solo la primera vez: repetir uno ya ganado es como un
  // nivel normal, para que no se pueda sacar nada gratis de ellos (Pepins, tarea 406)
  const sinCorazon = (cfg, p, g, dif) => camino(p, g, dif) && g < cfg.sinCorazon && g >= ganados(p);
  // la barra de ayudas en el nivel g (los duelos la tienen siempre)
  const verAyudas = (cfg, p, g, nim) => !camino(p, g, 0) || !!nim || g + 1 >= cfg.ayudasDesde;
  // ¿la explicación `k` de Lola espera a un nivel más adelante? (fuera de un nivel del camino, nunca)
  const tutoEspera = (cfg, p, k, g) => camino(p, g, 0) && natural(cfg.tutos[k]) && g + 1 < cfg.tutos[k];
  // ¿el consejo `k` de Lola espera a que lleves más niveles ganados? (tarea 684: un solo globo por nivel en los niveles 1 a 3)
  const despues = (cfg, p, k) => conPasos(p) && natural(cfg.despues[k]) && ganados(p) < cfg.despues[k];
  // ¿la victoria del nivel g es la corta (estrellas, monedas y SIGUIENTE)? En los primeros y solo la primera vez (`nuevo`: esta victoria
  // ha hecho avanzar el camino); repetir uno ya ganado da la completa, con su «A por 3 estrellas» (tarea 684)
  const victoriaCorta = (cfg, p, g, dif, nuevo) => camino(p, g, dif) && g < cfg.victoriaCorta && !!nuevo;
  return { nivelDe, condicion, abierto, asoma, estreno, regalito, directo, seguido, sinCorazon, verAyudas, tutoEspera, despues, victoriaCorta };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMEROS;

;
// Fans of Pop · INVITAR A CREAR CUENTA (dominio; tarea #155): Pop se juega sin cuenta. Al ganar el nivel 5 Lola invita, con cariño, a guardar el
// progreso; si el jugador dice «más tarde» vuelve a invitar una sola vez en el nivel 10. La cuenta solo es obligatoria para comprar con dinero real.
// Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.cuenta (js/comun/partida/ajustes.js).
// `e` es la situación: { activo: si el flag está abierto y la cuenta funciona, invitado: sin email ni Google, nivel: niveles ganados,
// visto: 0 aún no se invitó, 1 se invitó una vez, 2 ya se recordó }.
'use strict';
const PP_CUENTA = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const nivel = e => (natural(e && e.nivel) ? e.nivel : 0);
  const visto = e => (natural(e && e.visto) ? e.visto : 0);
  const sinCuenta = e => !!(e && e.activo && e.invitado);
  // qué invitación toca ahora: 'primera', 'recuerdo' o null (nada). Nunca a quien ya tiene cuenta
  function invita(cfg, e) {
    if (!sinCuenta(e)) return null;
    if (visto(e) === 0 && nivel(e) >= cfg.primera) return 'primera';
    if (visto(e) === 1 && nivel(e) >= cfg.recuerdo) return 'recuerdo';
    return null;
  }
  // cómo queda `visto` tras enseñar la invitación `motivo`: se enseña una sola vez cada una, diga lo que diga el jugador
  const trasVer = motivo => (motivo === 'primera' ? 1 : 2);
  // comprar con dinero real exige cuenta: a un invitado se le pide antes de nada
  const exigeParaComprar = sinCuenta;
  return { invita, trasVer, exigeParaComprar };
})());
if (typeof module !== 'undefined') module.exports = PP_CUENTA;

;
// Fans of Pop · EL CAMINO CON EL AVANCE POR DIFICULTAD (tarea 809, nodo N4, ADR 402): lo que pregunta el camino a PP_AVANCE.
// · ppAvanceVaPor(m, dif): por qué nivel (desde 0) va ese mundo en esa dificultad; cada una avanza por separado (el camino, la ficha, MI NIVEL, SIGUIENTE).
// · ppAvanceOfrece(m, k): ¿se puede elegir la dificultad k en el mundo m? Ninguna en un mundo cerrado; solo la fácil hasta acabar el tramo de entrada; después, las tres.
//   Con ella, ppDifAbierto y ppPesAbierta (partida.js) deciden si el camino enseña el selector FÁCIL · DIFÍCIL · PESADILLA y qué nivel se puede tocar.
// · ppEsPrimeraVez(g, dif): ¿es la primera vez de ese nivel (amigos atrapados)? El siguiente del fácil de SU mundo.
// · ppAvisoElegirDificultad(): Lola avisa una vez de que ya se puede elegir dificultad (sustituye a los avisos por mundo de antes).
// · ppNivelPorDefecto(): el nivel al que entra ppEntra() sin elegir (JUGAR, ¡A JUGAR!, banner de amigos); el siguiente del fácil del mundo más alto abierto.
'use strict';
const ppAvanceVaPor = (m, dif) => PP_AVANCE.vaPor(ppAvanceEstado(), m, dif === 2 ? 2 : dif ? 1 : 0);   // dif llega como false/true/0/1/2
const ppAvanceOfrece = (m, k) => PP_AVANCE.dificultades(ppAvanceEstado(), ppAvanceCfg(), m).includes(k);
function ppEsPrimeraVez(g, dif) {
  const [m, l] = ppMundoDe(g);
  return PP_AVANCE.primeraVez(ppAvanceEstado(), m, dif || 0, l);
}
// la ventana de Lola: una sola vez, en cuanto el tramo está hecho (ya jugado antes de la 809, al llegar al camino). Devuelve true si ha salido
function ppAvisoElegirDificultad() {
  const avisados = SAVE.modosAvisados || {};
  if (avisados.dificultades || !PP_P || !ppAvanceOfrece(0, 1)) return false;
  SAVE.modosAvisados = { ...avisados, dificultades: 1 };
  ppGuarda();
  const t = ppAbre(`<h2>${tr('¡Ya puedes elegir dificultad!')}</h2>`);
  t.appendChild(ppCompMini('lola', 110));
  const p = document.createElement('p');
  p.className = 'pp-sub';
  p.textContent = tr('En cada mundo abierto puedes jugar FÁCIL, DIFÍCIL o PESADILLA. Cada una lleva su propio camino, y ganar al jefe de cualquiera abre el mundo siguiente.');
  t.appendChild(p);
  t.appendChild(ppBoton(tr('¡ENTENDIDO!'), 'pp-btn', ppCierra));
  return true;
}
// la ficha para entrar sin elegir nivel: el siguiente del fácil del mundo más alto abierto (en su nivel 1 si
// no hay avance; acabado el mundo, su último)
function ppNivelPorDefecto() {
  const m = ppMundoAbierto();
  return PP_AVANCE.inicio(ppAvanceCfg(), m) + Math.min(PP_AVANCE.vaPor(ppAvanceEstado(), m, 0), PP_MUNDOS[m].niveles - 1);
}

;
// Fans of Pop · SALTOS DE LOS AMIGOS (dominio, tarea 494 del tablero): la barra rosa de los amigos que saltan al tablero
// (`fx.salta`: cada cuántos pops saltan). Se llena con cada burbuja reventada y, al llegar, el amigo salta y la barra baja.
// Cada nivel empieza con la barra vacía (Pepins, 01-12-2026, reporte 108: «no puede ser que esté cargada entre niveles»).
// En los tableros grandes de las regiones 2 y 3 hacen falta más pops para saltar (tarea 699, Pepins 09-12-2026, ADR 368): `cada` estira `salta`
// en proporción a los pops que pide el nivel frente a uno medio de la región 1 (`referencia`), para que salten más o menos las mismas veces
// que allí. La región 1 no cambia (sus niveles están fijados y ya cuadran con la curva): `factorDe` da 1 antes de `desdeMundo`.
// Funciones puras: sin SAVE, reloj, azar ni dibujo; la partida (js/comun/partida/partida.js) guarda lo que devuelven.
'use strict';
const PP_SALTOS = Object.freeze({
  referencia: 32,   // los pops (la suma de `need`) de un nivel medio de pop-it de la región 1 (mundos 2 a 10)
  desdeMundo: 10,   // el primer mundo (desde 0) donde se estira: el 11, el primero de la región 2
  // cuánto se estira la barra en un nivel que pide `need` (los golpes de cada burbuja): 1 hasta la referencia; más, en proporción
  factor: need => Math.max(1, (need || []).reduce((a, b) => a + (b > 0 ? b : 0), 0) / PP_SALTOS.referencia),
  // el del nivel `d` (de ppNivel o del generador, con su `mundo` desde 0): 1 en la región 1 o sin mundo
  factorDe: d => (d && d.mundo >= PP_SALTOS.desdeMundo ? PP_SALTOS.factor(d.need) : 1),
  // cada cuántos pops salta en ese nivel uno que salta cada `salta` (entero; con factor 1, el mismo)
  cada: (salta, factor = 1) => Math.round(salta * Math.max(1, factor || 1)),
  // la carga al empezar un nivel: todos a 0, también los que venían a medias del nivel anterior
  alEmpezar: () => ({}),
  // suma `pops` burbujas a la barra de un amigo que salta cada `salta`: la carga nueva y si salta ahora (como mucho una vez por toque)
  suma(carga, pops, salta) {
    const llena = (carga || 0) + pops;
    return llena >= salta ? { carga: llena - salta, salta: true } : { carga: llena, salta: false };
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (dominio, tarea 494 del tablero; Pepins, opción A del boceto de compañeros):
// con la nueva dificultad los amigos ya no actúan solos, se tocan. Cada uno tiene un estado: 'carga' (su barra se llena),
// 'listo' (brilla en dorado y espera tu toque), 'armado' (el Cofre, tras tocarlo, espera tu siguiente toque grande) o 'usado' (ya no
// le queda nada en este nivel). Funciones puras: sin SAVE, reloj, azar ni dibujo; js/comun/partida/pulsar.js guarda lo que devuelven.
'use strict';
const PP_PULSAR = Object.freeze({
  // el estado de todos al empezar un nivel: ninguno guardado (cada uno parte de `nuevo`)
  alEmpezar: () => ({}),
  // qué clase de compañero es según lo que hace (`fx`): 'salta', 'pista' (Lola), 'gratis' (El Becario), 'extra' (Nubecita),
  // 'premio' (el Cofre) o null si no se activa al tocarlo (los de los flags nuevos que no saltan se quedan como están)
  tipoDe(fx) {
    const f = fx || {};
    if (f.salta) return 'salta';
    if (f.combo && f.pista) return 'pista';
    if (f.combo && f.gratis) return 'gratis';
    if (f.extra) return 'extra';
    return f.premio ? 'premio' : null;
  },
  // su estado al empezar el nivel: Nubecita y el Cofre ya vienen listos (una vez por nivel); los demás, a cargar desde 0
  nuevo(fx) {
    const tipo = PP_PULSAR.tipoDe(fx);
    if (!tipo) return null;
    return Object.freeze({ tipo, estado: tipo === 'extra' || tipo === 'premio' ? 'listo' : 'carga', carga: 0 });
  },
  // el que salta suma `pops` burbujas a su barra (`salta`: las que pide); al llenarla queda listo y, mientras lo está, no sigue cargando
  suma(e, salta, pops) {
    if (!e || e.estado !== 'carga') return e;
    const llena = e.carga + pops;
    return llena >= salta ? Object.freeze({ ...e, estado: 'listo', carga: salta }) : Object.freeze({ ...e, carga: llena });
  },
  // Lola y El Becario miran tu combo: con COMBO x`fx.combo` (y cada vez que se repite) quedan listos
  sube(e, fx, combo) {
    if (!e || e.estado !== 'carga' || !(combo > 0) || combo % fx.combo !== 0) return e;
    return Object.freeze({ ...e, estado: 'listo' });
  },
  // tocar su hueco: si está listo, `{ estado, tipo }` con lo que pasa después (los que cargan, vuelven a 0; Nubecita, usada; el Cofre, armado); si no, null
  toca(e) {
    if (!e || e.estado !== 'listo') return null;
    const sigue = e.tipo === 'extra' ? 'usado' : e.tipo === 'premio' ? 'armado' : 'carga';
    return Object.freeze({ tipo: e.tipo, estado: Object.freeze({ ...e, estado: sigue, carga: 0 }) });
  },
  // el Cofre armado y un toque que da premio (`da`: 'vida', 'toque' o null, de PP_HAB.premio): el nuevo estado, usado; si no, null
  premio(e, da) {
    if (!e || e.estado !== 'armado' || !da) return null;
    return Object.freeze({ ...e, estado: 'usado' });
  },
  // ¿Se puede usar solo cuando te quedas sin toques para que no se pierda? Nubecita y El Becario, si están listos
  salva: e => !!e && e.estado === 'listo' && (e.tipo === 'extra' || e.tipo === 'gratis'),
  // lo que se llena la barra (de 0 a 1) o null si no tiene: el que salta, por pops; Lola y El Becario, por combo (null si no hay nivel)
  parte(fx, carga, combo) {
    if (fx.salta) return (carga || 0) / fx.salta;
    return fx.combo && combo !== null && combo !== undefined ? (combo % fx.combo) / fx.combo : null;
  },
  // el rótulo corto del hueco: { texto (clave de tr), armado } o null
  rotulo(e) {
    if (!e) return null;
    if (e.estado === 'listo') return Object.freeze({ texto: '¡TÓCAME!', armado: false });
    return e.estado === 'armado' ? Object.freeze({ texto: '¡ARMADO!', armado: true }) : null;
  },
  // la frase de «cuándo actúa» del bocadillo del equipo: { texto (clave de tr), datos, barra: 'rosa' | 'azul' | null }
  ayuda(e, fx, toque) {
    const f = fx || {}, sin = (texto, datos = {}) => ({ texto, datos, barra: null });
    if (!e) return sin('Sin barra: actúa solo cuando le toca.');
    if (e.estado === 'usado') return sin('Ya lo has usado en este nivel.');
    if (e.estado === 'armado') return sin('Armado: tu siguiente toque de {n} pops o más da +1 corazón.', { n: toque });
    if (e.estado === 'listo') return sin('¡Listo! Tócalo para que actúe.');
    if (e.tipo === 'salta') return { texto: 'La barra rosa se llena con cada pop. Cuando brille, tócalo.', datos: {}, barra: 'rosa' };
    return { texto: 'La barra azul sube con 3 pops o más. Con COMBO x{n} brilla: tócalo.', datos: { n: f.combo }, barra: 'azul' };
  },
  // lo que hace el compañero al tocarlo, para el bocadillo; null si basta lo que ya dice su ficha: { texto (clave de tr), datos }
  hace(tipo, fx) {
    if (tipo === 'pista') return { texto: 'Al tocarla, te marca una burbuja buena.', datos: {} };
    if (tipo === 'gratis') return { texto: 'Al tocarlo, tu siguiente toque no cuenta.', datos: {} };
    return tipo === 'extra' ? { texto: 'Al tocarla, +{n} toque extra. Una vez por nivel.', datos: { n: (fx || {}).extra } } : null;
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (aplicación, tarea 494 del tablero; la nueva dificultad, js/comun/partida/dificultad.js): guarda el estado de
// cada amigo en el nivel (PP_P.pulsar), lo carga con los pops y los combos, y hace lo suyo al tocar su hueco de «Tu equipo». Las reglas
// son de js/comun/partida/pulsar-reglas.js; lo llaman partida.js (ppTrasToque, ppCombosEquipo, ppPremioGordo, ppMiraSinToques), marcador.js (el hueco)
// y equipo-explica.js (el toque del hueco). En pesadilla y duelos nada de esto actúa y todo queda como siempre.
'use strict';
// ¿actúan así en el nivel `d`? Niveles normales y difíciles de pop-it; no en pesadilla, duelos ni la práctica de combos
const ppPulsarActivo = d => !!d && !d.nim && !d.lo && !d.practica;
// el estado de un amigo ahora (si no se ha movido, el de partida de su clase); null si no se activa al tocarlo
const ppPulsarDe = id => (PP_P && PP_P.pulsar && PP_P.pulsar[id]) || PP_PULSAR.nuevo(ppFxDe(id));
function ppPulsarPon(id, e) { PP_P.pulsar = PP_P.pulsar || {}; PP_P.pulsar[id] = e; }
// el aviso de que uno está listo: suena y su hueco empieza a brillar (lo pinta marcador.js)
function ppPulsarAvisa(antes, e) { if (antes && e && antes.estado !== 'listo' && e.estado === 'listo') play('ppPista'); }
// un toque reventó `pops` burbujas: el que salta carga su barra (con el flag cerrado, lo de siempre en js/comun/partida/partida.js)
function ppPulsarCarga(id, pops, fx) {
  const T = PP_P && PP_P.T, mis = typeof PP_MIS_JUEGO !== 'undefined' ? PP_MIS_JUEGO.pasiva(T, id) : null;   // los místicos (tarea 839): js/comun/misticos/misticos-juego.js
  if (mis === 'no') return;
  const antes = ppPulsarDe(id), e = PP_PULSAR.suma(antes, fx.salta, pops);
  ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
  if (e && e.estado === 'listo' && mis === 'solo') PP_MIS_JUEGO.saltaSolo(T, id, k => ppPulsarToca(id, k));   // saltan SOLOS: encima de su hueco va su botón
}
// en un tablero grande los que saltan piden más pops (PP_SALTOS.cada): Lola lo explica la primera vez (tarea 699)
function ppPulsarGrande(d) {
  if (ppPulsarActivo(d) && PP_SALTOS.factorDe(d) >= 1.5 && ppEquipoNivel(d).some(id => ppFxDe(id).salta)) ppTutorial('saltosGrande');
}
// tu combo ha subido: Lola y El Becario pueden quedar listos
function ppPulsarCombo(T) {
  for (const id of ppEquipoNivel(T.d)) {
    const fx = ppFxDe(id); if (!fx.combo) continue;
    const antes = ppPulsarDe(id), e = PP_PULSAR.sube(antes, fx, T.combo);
    ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
  }
}
// lo que hace cada uno al tocarlo (`k`: su hueco, de donde salta el que salta)
const PP_PULSAR_HACE = Object.freeze({
  salta: (T, id, k, fx) => ppSaltaSlime(id, k, fx.golpes),
  pista: (T, id) => { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPista'); } },
  gratis: (T, id, k, fx) => { T.gratis += fx.gratis; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('Siguiente toque gratis'), null, 'abajo', '#3a8ee6'); play('ppPista'); },
  extra: (T, id, k, fx) => { T.limite += fx.extra; ppFxHabilidad(id); ppFlota(tr('+{n} toques extra', { n: fx.extra }), null, 'medio', '#ff8a2a'); play('ppPista'); },
  premio: (T, id) => { ppFxHabilidad(id); ppFlota(tr('¡Premio armado!'), null, 'abajo', '#ff8a2a'); play('ppPista'); },
});
// tocar el hueco `k` (el compañero `id`): si estaba listo, hace lo suyo y devuelve true; si no, false y el toque abre su explicación
function ppPulsarToca(id, k) {
  const T = PP_P && PP_P.T, e = ppPulsarDe(id), r = PP_PULSAR.toca(e);
  if (!T || T.hecho || T.parado || !ppPulsarActivo(T.d) || !r) return false;
  if (r.tipo === 'pista' && T.pista !== null) { PP_FX.pista = 0.6; return true; }   // ya hay una marcada: se enseña y no se gasta
  ppPulsarPon(id, r.estado);
  PP_PULSAR_HACE[r.tipo](T, id, k, ppFxDe(id));
  return true;
}
// el premio del Cofre: si estaba armado y este toque lo da, se gasta y vale (true); si no, nada
function ppPulsarPremio(id, da) {
  const e = PP_PULSAR.premio(ppPulsarDe(id), da);
  if (e) ppPulsarPon(id, e);
  return !!e;
}
// te quedas sin toques con Nubecita o El Becario listos: se usan solos para que no se pierdan (true si uno te ha salvado)
function ppPulsarSalva(T) {
  if (!ppPulsarActivo(T.d)) return false;
  const eq = ppEquipoNivel(T.d), k = eq.findIndex(id => id && PP_PULSAR.salva(ppPulsarDe(id)));
  return k >= 0 && ppPulsarToca(eq[k], k);
}
// lo que se llena la barra del hueco de `id` (marcador.js): la de los pops de siempre o, con el flag, la del estado de ahora
function ppPulsarParte(P, id, fx) {
  if (P.T && P.T.lo) return null;
  const e = ppPulsarActivo(P.T && P.T.d) ? ppPulsarDe(id) : null;
  return PP_PULSAR.parte(fx, e ? e.carga : P.carga[id], P.T ? P.T.combo : null);
}
// el latido del que está listo (0 a 1): su hueco brilla en dorado y bota
const ppPulsarLatido = (id, t) => {
  const e = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? ppPulsarDe(id) : null;
  return e && e.estado === 'listo' ? Math.abs(Math.sin(t * 5)) : 0;
};
// el rótulo corto en el hueco (en el lugar de la barra); true si se ha pintado
function ppPulsarRotulo(c, id, x, y) {
  const r = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? PP_PULSAR.rotulo(ppPulsarDe(id)) : null;
  if (!r) return false;
  c.fillStyle = r.armado ? '#ff8a2a' : '#ffd64a'; c.beginPath(); c.roundRect(x - 40, y + 28, 80, 20, 10); c.fill();
  c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
  ppTextoCabe(c, tr(r.texto), x, y + 39, 15, 72, '#3a2400', r.armado ? '#ff8a2a' : '#ffd64a');
  return true;
}
// la frase del bocadillo de equipo-explica.js con el flag: { texto, datos, barra, hace } o null si no vale en este nivel
function ppPulsarAyuda(id, T) {
  if (!ppPulsarActivo(T.d)) return null;
  const e = ppPulsarDe(id), fx = ppFxNivel(id);
  return { ...PP_PULSAR.ayuda(e, fx, Math.max(PP_CFG.cofrePops.toque, PP_CFG.cofrePops.vida - (fx.premioAntes || 0))), hace: e ? PP_PULSAR.hace(e.tipo, fx) : null };
}

;
// Fans of Pop · TRAMOS, las reglas (dominio puro, tarea 545, ADR 289): qué tramo es un nivel del camino, cuánto margen (y cuántos toques) sobró al ganarlo, cuántas burbujas quedaban al perderlo, qué medidas
// se mandan y cuándo algo es «raro». Sin SAVE, reloj, azar, flag ni DOM: lo que devuelve lo manda js/comun/partida/tramos-juego.js a TRAMOS (core/js/sistema/tramos.js).
// El tramo es el número del nivel como lo ve el jugador (desde 1): `n<N>` normal, `d<N>` difícil y `p<N>` pesadilla (SAVE.mejor usa las mismas letras, pero desde 0).
// El duelo por un compañero escondido va aparte, por la rareza del compañero (que es lo que fija su dificultad): `ayudante-comun`, `-raro`, `-epico`, `-legendario`,
// con el nivel donde salió como medida `nivel` (Arkioner, 8-12: «hay que ver los niveles de ayudantes separados de su nivel»).
'use strict';
const PP_TRAMOS_R = Object.freeze((() => {
  const finito = n => typeof n === 'number' && isFinite(n);
  const PREFIJO = Object.freeze(['n', 'd', 'p']);   // por dificultad: 0 normal, 1 difícil, 2 pesadilla
  const RAREZA = Object.freeze({ c: 'comun', r: 'raro', e: 'epico', l: 'legendario' });   // las de PP_COMP.RAREZAS, sin tildes (el tramo es ^[a-z0-9_.-]+$)
  const delCamino = d => Number.isInteger(d.g) && d.g >= 0;
  // el tramo de un nivel `d`, o null si no cuenta (la práctica de combos `practica`, un nivel sin número o un duelo sorpresa sin rareza conocida)
  function tramoDe(d) {
    if (!d || d.practica || !delCamino(d)) return null;
    if (d.esc) return RAREZA[d.esc.rar] ? 'ayudante-' + RAREZA[d.esc.rar] : null;   // el duelo sorpresa: aparte de su nivel
    return PREFIJO[d.dif || 0] + (d.g + 1);   // contado desde 1, como lo ve el jugador (en SAVE.mejor la clave va desde 0)
  }
  // lo que un duelo sorpresa manda además: el nivel donde salió y si era por un repetido
  const extraDe = d => (d && d.esc && delCamino(d) ? { nivel: d.g + 1, repetido: d.esc.repetido ? 1 : 0 } : {});
  // la clave del nivel en SAVE.mejor: el número desde 0, con 'd' delante en difícil y 'p' en pesadilla (la normal va sin letra)
  const claveMejor = d => ['', 'd', 'p'][d.dif || 0] + d.g;
  // si el nivel ya estaba ganado antes de empezar este intento (un duelo sorpresa nunca: es otro tramo)
  const yaGanado = (d, mejor) => !!d && !d.esc && !!mejor && typeof mejor === 'object' && claveMejor(d) in mejor;
  // los toques que sobraron entre los del nivel (0..1, con tres decimales); null si no hay cuenta que hacer (duelos por turnos: sin límite de toques)
  function margen(limite, toques) {
    if (!finito(limite) || !finito(toques) || limite <= 0) return null;
    const m = (limite - toques) / limite;
    return Math.round(Math.max(0, Math.min(1, m)) * 1000) / 1000;
  }
  // los toques que sobraron al ganar, en número (los que sale a pagar la fiesta de toques); null sin cuenta que hacer
  const sobran = (limite, toques) => (finito(limite) && finito(toques) && limite > 0 ? Math.max(0, Math.floor(limite - toques)) : null);
  // las burbujas que quedaban por reventar (levantadas y dentro del tablero) al perder; null sin tablero
  function quedan(up, mask) {
    if (!up || !mask || typeof up.length !== 'number') return null;
    let q = 0; for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) q++;
    return q;
  }
  const entero = n => Number.isInteger(n) && n >= 0;
  // las medidas de un intento: solo lo que vale y con nombres del contrato (`^[a-z_]{1,24}$`, números)
  function medidas(dato) {
    const o = dato || {}, m = {};
    if (finito(o.estrellas) && o.estrellas >= 0) m.estrellas = o.estrellas;
    if (o.saltoJefe) m.salto_jefe = 1;
    if (o.siguio) m.siguio = 1;
    if (o.repite) m.repite = 1;   // el nivel ya estaba ganado: el intento no cuenta como primero
    if (Number.isInteger(o.nivel) && o.nivel > 0) m.nivel = o.nivel;   // duelo sorpresa: el nivel donde salió
    if (o.repetido) m.repetido = 1;
    if (entero(o.sobran)) m.sobran = o.sobran;   // al ganar: toques que sobraron (Arkioner, 8-12)
    if (entero(o.quedan)) m.quedan = o.quedan;   // al perder: burbujas que quedaban por reventar
    return m;
  }
  // lo que nunca debería pasar al ganar: más toques gastados que los del nivel (el nombre que se manda, o null)
  const raroAlGanar = (limite, toques) => (finito(limite) && finito(toques) && toques > limite ? 'toques_pasados' : null);
  return { tramoDe, extraDe, claveMejor, yaGanado, margen, sobran, quedan, medidas, raroAlGanar };
})());

;
// Fans of Pop · TRAMOS, el enganche (aplicación, tarea 545, ADR 289; grifo `pop-tramos`): manda a TRAMOS (core/js/sistema/tramos.js) cómo acaba cada intento de
// un nivel del camino, para el tablero de monitorización. Las reglas (qué tramo, qué margen, qué medidas) son de js/comun/partida/tramos-reglas.js.
// Lo llaman partida.js (ppEntraEn: empieza; ppSalaHecha: gana; ppTrasToque, ppSinToques y ppSalNivel: pierde y abandona), nimnivel.js (ppNimFin: pierde)
// potenciadores.js (ppNimDeshacer: sigue) y escondidos-duelo.js (el duelo sorpresa: descarta el nivel al ir al duelo; gana y pierde el duelo, su propio tramo). Con el grifo cerrado no hace nada. Un intento se manda UNA sola vez: lo que llega después de su fin se ignora.
// «Seguir» (anuncio o perlas al quedarte sin toques) no cierra el intento: sigue abierto y, si ganas, se manda ganado con `siguio: 1`; perdido solo sale cuando
// de verdad terminas (Rendirse, sin corazones). Excepción: en un duelo por turnos perder es inmediato y DESHACER Y SEGUIR abre un intento nuevo (con `siguio: 1`).
// Si un intento queda abierto y entras en otro nivel por un camino que no avisó (panel DEV, atrás del navegador), el viejo se manda como abandonado.
'use strict';
const PP_TRAMOS_PARTIDA = (() => {
  const FLAG = 'pop-tramos', DESCRIPCION = 'Mandar cómo acaba cada nivel para el tablero de monitorización';
  let configurado = false, abierto = null;   // abierto: el intento de la partida en curso, si aún no ha acabado
  const activo = () => typeof NUCLEO !== 'undefined' && NUCLEO.grifo(FLAG, 'Pop: ' + DESCRIPCION, true);
  function prepara() {
    if (!configurado) { TRAMOS.configurar({ juego: 'pop', grifo: FLAG, abiertoSinFila: true, descripcion: 'Pop: ' + DESCRIPCION }); configurado = true; }
  }
  function abre(T, tramo, siguio, repite) {
    prepara();
    const intento = { tramo, h: TRAMOS.empieza(tramo), fin: false, siguio: siguio ? 1 : 0, repite: repite ? 1 : 0, extra: (T.d && PP_TRAMOS_R.extraDe(T.d)) || {} };
    T.tramo = abierto = intento;
  }
  // el cierre único: manda `resultado` si el intento sigue abierto; devuelve si lo mandó
  function cierra(T, resultado, margen, extra) {
    const i = T && T.tramo;
    if (!i || i.fin) return false;
    i.fin = true; if (abierto === i) abierto = null;
    TRAMOS.fin(i.h, resultado, { margen, medidas: PP_TRAMOS_R.medidas(Object.assign({ siguio: i.siguio, repite: i.repite }, i.extra, extra)) });
    return true;
  }
  // al entrar en un nivel (ppEntraEn, js/comun/partida/partida.js): abre el intento de su tramo (null si no es del camino o el grifo está cerrado)
  function empieza(T) {
    if (abierto && !abierto.fin) cierra({ tramo: abierto }, 'abandonado', null);   // el anterior se dejó sin avisar
    const tramo = activo() ? PP_TRAMOS_R.tramoDe(T.d) : null;
    T.tramo = null;
    if (tramo) abre(T, tramo, false, typeof SAVE !== 'undefined' && PP_TRAMOS_R.yaGanado(T.d, SAVE.mejor));   // repite: el nivel ya estaba ganado, no es un primer intento
  }
  // nivel limpiado (ppSalaHecha): ganado con el margen que sobró; `saltado`: era un jefe pendiente que se había saltado con perlas
  function gana(T, saltado) {
    const i = T.tramo; if (!i || i.fin) return;
    const raro = PP_TRAMOS_R.raroAlGanar(T.limite, T.toques);
    if (raro) TRAMOS.raro(raro, 'tramo ' + i.tramo + ': ' + T.toques + ' de ' + T.limite);
    cierra(T, 'ganado', T.nim ? null : PP_TRAMOS_R.margen(T.limite, T.toques), { estrellas: T.estrellas, saltoJefe: saltado, sobran: T.nim ? null : PP_TRAMOS_R.sobran(T.limite, T.toques) });
  }
  // sin toques de verdad, sin corazones o duelo perdido; con las burbujas que quedaban por reventar (no en un duelo por turnos)
  const pierde = T => cierra(T, 'perdido', null, { quedan: T && !T.nim ? PP_TRAMOS_R.quedan(T.up, T.mask) : null });
  const abandona = T => cierra(T, 'abandonado', null);   // salir a medias
  // el intento se cierra sin mandar nada ni subir el contador (el jugador no llegó a tocar nada)
  function descarta(T) { const i = T && T.tramo; if (i && !i.fin) { i.fin = true; if (abierto === i) abierto = null; TRAMOS.descarta(i.h); } }
  // salir del nivel (ppSalNivel): abandonado solo si el jugador estaba dentro (SAVE.dentro); si no tocó nada, el intento se descarta
  const sal = T => (typeof SAVE !== 'undefined' && SAVE.dentro ? abandona(T) : descarta(T));
  // seguir tras perder en un duelo por turnos (DESHACER Y SEGUIR): un intento nuevo del mismo tramo
  function sigue(T) { if (T && T.tramo && T.tramo.fin) abre(T, T.tramo.tramo, true, T.tramo.repite); }
  // el intento ha pedido seguir con toques de más (anuncio o perlas): sigue abierto y se apunta
  function siguio(T) { if (T && T.tramo && !T.tramo.fin) T.tramo.siguio = 1; }
  return Object.freeze({ empieza, gana, pierde, abandona, descarta, sal, sigue, siguio });
})();
