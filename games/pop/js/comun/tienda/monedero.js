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
  if ((ppVidas() >= PP_CFG.vida && ppAmarillos() >= PP_AMARILLOS.CFG.max) || ppLlenarQuedan() <= 0 || !ppCobra(PP_CFG.precioVidas)) return false;
  SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); SAVE.llenaHoy++; ppLlenaAmarillos(); ppGuarda(); return true;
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
