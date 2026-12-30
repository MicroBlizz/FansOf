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
