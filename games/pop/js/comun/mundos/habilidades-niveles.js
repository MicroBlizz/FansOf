// Fans of Pop · HABILIDADES DE NIVELES (aplicación; tarea #142, ADR 157, nodo n3): lo que hacen en los niveles de pop-it los compañeros
// nuevos del equipo de Niveles: Imán de estrellas (estrella), Feriante (ticket), Buen comienzo (primero), Al rescate (rescate), Racha a
// salvo (racha), Limpieza (limpia) y la marca de más del Chivatazo a 5 estrellas (tarea #294); y lo común a los tres modos (el equipo
// del nivel que se juega, sus huecos en el panel y si en Pesadilla los amigos descansan). 
// cuentas están en js/comun/coleccion/habilidades.js; las 11 habilidades de siempre, en js/comun/partida/partida.js.
'use strict';
// el equipo que ayuda en el nivel `d`: el de su modo, y nadie en una práctica guiada (ppEquipoNivel, js/comun/partida/partida.js; tarea 1005)
const ppHabEquipo = d => ppEquipoNivel(d);
const ppHabSuma = (d, k) => PP_HAB.suma(ppHabEquipo(d), ppFxDe, k);
// el primero del equipo del nivel con esa habilidad (para que brille al actuar)
const ppHabQuien = (d, k) => PP_HAB.conHab(ppHabEquipo(d), ppFxDe, k)[0] || null;
// las veces que ayuda una habilidad de «una vez» en el equipo del nivel (1; 2 a las 5 estrellas)
const ppHabUsos = (d, k) => PP_HAB.usos(ppHabEquipo(d), ppFxDe, k);
// los huecos del panel «Tu equipo» en el nivel que se juega
function ppHuecosNivel() {
  const T = PP_P && PP_P.T;
  return ppCole().cas[ppModoDeNivel(T && T.d)];
}
// ¿en Pesadilla los amigos descansan? Solo si no hay equipo de Pesadilla
function ppHabDescansan() {
  return !ppEquipoDe('P').length && ppEquipoDe('N').length > 0;
}
// al entrar en un nivel: lo de Niveles aquí; lo de Pesadilla en js/comun/mundos/habilidades-pesadilla.js; lo de los duelos, al empezar el duelo
function ppHabEntraNivel(T, d) {
  if (d.tutorial) return;
  if (d.nim) return;
  if (d.lo) { ppHabEntraPesadilla(T, d); return; }
  T.iman = ppHabSuma(d, 'estrella');
  T.rescate = ppHabSuma(d, 'rescate');
  const lola = ppHabQuien(d, 'pista');   // el Chivatazo a 5 estrellas: una marca de más cuando ya no queda la del principio
  T.marcas = lola ? { id: lola, n: PP_HAB.extra(ppHabUsos(d, 'pista')) } : null;
}
// Lola explica, la primera vez, lo que hace cada escondido de la región 3 que llevas en el equipo de este nivel (Duelos o Pesadilla; PP_TUTO.r3_<habilidad>,
// js/comun/pantallas/lola.js; tarea 723). Lo llama ppTutorialesNivel (js/comun/partida/partida.js), tras la cortinilla
function ppTutorialesEquipoR3(d) {
  for (const id of ppHabEquipo(d)) if (PP_COMP.R3.includes(id) && PP_COMP.INFO[id].via.t === 'escondido') ppTutorial('r3_' + PP_COMP.INFO[id].hab);
  ppTutorialesPocas(d); ppTutorialesCompanerosR4(d); ppTutorialesCompanerosR5(d);
}
// y la primera vez que llevas a un compañero de la región 4 en un nivel que tiene lo suyo: de planetas o de agujeros (PP_TUTO.r4_planeta y r4_agujero; tarea 747)
function ppTutorialesCompanerosR4(d) {
  if (d.nim || !d.esp) return;
  const hay = tipos => Array.prototype.some.call(d.esp, e => tipos.includes(e));
  for (const id of ppEquipoNivel(d)) {
    if (!PP_COMP.R4.includes(id)) continue;
    const p = ppFxDe(id).prefiere;
    if (p === 'agujero' && hay([PP_ESP.agujeroRosa, PP_ESP.agujeroMenta])) ppTutorial('r4_agujero');
    else if ((p === PP_ESP.planeta || (Array.isArray(p) && p.includes(PP_ESP.planeta))) && hay([PP_ESP.planeta])) ppTutorial('r4_planeta');
  }
}
// y la primera vez que llevas a un compañero de la región 5 de los de la gigante en un nivel que la tiene (PP_TUTO.r5_gigante; tarea 951)
function ppTutorialesCompanerosR5(d) {
  if (d.nim || !d.esp || !Array.prototype.includes.call(d.esp, PP_ESP.gigante)) return;
  if (ppEquipoNivel(d).some(id => PP_COMP.R5.includes(id) && [].concat(ppFxDe(id).prefiere).includes(PP_ESP.gigante))) ppTutorial('r5_gigante');
}
// y la primera vez que salen las piezas contadas de un mundo (su `pocas`, tarea 730: las de los compañeros antes de su mundo; PP_TUTO.pocas_<tipo>)
function ppTutorialesPocas(d) { if (!d.nim) for (const tipo of ppPocasEn(PP_MUNDOS[d.mundo], d.esp)) ppTutorial('pocas_' + tipo); }
// después de cada toque tuyo: Buen comienzo y las marcas de más (Chivatazo en Niveles, Linterna en Pesadilla)
function ppHabTrasToque(T) {
  if (T.habP) { PP_PES_APP.trasToque(T); PP_PES_R3_APP.trasToque(T); }   // Pesadilla de la región 2: Tirita y mejor intento (js/comun/mundos/pesadilla-companeros.js); de la 3, Caliente o frío
  ppHabPrimerToque(T);
  if (T.pista !== null) return;
  if (T.habP) ppHabRemarcaLO(T); else ppHabRemarca(T);
}
// el Chivatazo a 5 estrellas: si ya no hay burbuja marcada, Lola marca otra (una vez por nivel)
function ppHabRemarca(T) {
  const m = T.marcas; if (!m || !m.n) return;
  ppPista(T); if (T.pista === null) return;
  m.n--; PP_FX.pista = 0.6; ppFxHabilidad(m.id); PP_ATAQUE_FX.luce(m.id); play('ppPista');
}
// Buen comienzo: con tu primer toque del nivel, salta y hace pop gratis en una de la solución
function ppHabPrimerToque(T) {
  if (T.habPrimero) return;
  T.habPrimero = true;
  ppHabEquipo(T.d).forEach((id, k) => { const n = ppFxDe(id).primero; if (n) ppSaltaSlime(id, k, n); });
}
// Al rescate: al quedarte sin toques, una vez por nivel, toques de más. true si los ha dado (o si el Guardar partida te ha devuelto atrás)
function ppHabRescata(T) {
  if (T.habP && PP_PES_R3_APP.alSinToques(T)) return true;   // antes, el Guardar partida de la región 3 te devuelve a lo guardado (js/comun/mundos/pesadilla-companeros-r3.js)
  const n = PP_HAB.rescate(T.rescate || 0, T.rescateUsado);
  if (!n) return false;
  T.rescateUsado = true; T.limite += n;
  const id = ppHabQuien(T.d, 'rescate'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Al rescate! +{n} toques', { n }), null, 'medio', '#3a8ee6'); play('ppPremio');
  return true;
}
// Racha a salvo: una vez al día (dos a las 5 estrellas; en hora local), perder un nivel no rompe la racha. true si la salva (y apunta
// en SAVE el día y las veces)
function ppHabSalvaRacha() {
  const T = PP_P && PP_P.T;
  if (!T || ppModoDeNivel(T.d) !== 'N') return false;
  const r = PP_HAB.racha(ppHabUsos(T.d, 'racha'), SAVE.racha, SAVE.rachaSalva, PP_HAB.diaLocal(new Date()));
  if (!r.salva) return false;
  SAVE.rachaSalva = r.usado;
  const id = ppHabQuien(T.d, 'racha'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Victorias seguidas a salvo!'), null, 'abajo', '#ff8a2a');
  return true;
}
// el Feriante: tickets de la Feria de más al ganar con 3 estrellas
const ppHabTickets = T => PP_HAB.ticketsExtra(T.estrellas, ppHabSuma(T.d, 'ticket'));
// al ganar: la Limpieza (monedas por cada toque que sobra) y, en un nivel con duelo, la Hucha de Duelos. Se suman al premio del nivel
function ppHabAlGanar(T) {
  if (T.habP) PP_PES_APP.gana(T);
  const d = T.d, extra = ppHabSuma(d, 'dMonedas') + (T.nim ? 0 : PP_HAB.limpia(T.limite, T.toques, ppHabSuma(d, 'limpia')));
  if (!extra) return;
  SAVE.monedas += extra; T.premio.monedas += extra; ppGuarda();
}
