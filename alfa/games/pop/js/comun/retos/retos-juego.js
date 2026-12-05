// Fans of Pop · LOS RETOS DEL MUNDO EN EL JUEGO (aplicación; tarea #152, nodo A12). Recoge los sucesos de la partida (toques, combos x3,
// corazones perdidos, victorias y ayudas), los pasa a las reglas (js/comun/retos/retos-reglas.js) con los 3 retos de su mundo
// (js/comun/retos/retos-datos.js), paga lo cumplido y, al cumplir los 3, pone el sello en el pasaporte. Lo guardado:
// SAVE.retos = { p: { mundo: [avance de cada reto] }, sellos: { mundo: true }, nuevo: mundo del último sello aún sin enseñar o null }.
// Solo en la alfa y en desarrollo, como las regiones, hasta que Pepins diga que se abre a todos. La vista, en js/comun/retos/retos-vista.js.
'use strict';
const ppRetosActivo = () => typeof NUCLEO !== 'undefined' && NUCLEO.flag('retos-mundo', 'Pop: retos de cada mundo y pasaporte (tareas 570 y 624)', true);   // abierto para todos desde el 05-12-2026; el flag lo cierra de golpe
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
  if (!ppRetosActivo() || !D) return;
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
// los compañeros que ya tienes de la página del álbum de la región (la 1, «Los de siempre»; la 2, «Valle Arcoíris»)
function ppRetosRepetibles(region) {
  const pag = region === 1 ? 'siempre' : 'valle', tiene = ppCole().tiene;
  return Object.keys(tiene).filter(id => PP_COMP.INFO[id] && PP_COMP.INFO[id].pag === pag);
}
// la ruta de un dibujo de img-liso/ (los sellos no van en la carga de dibujos: se piden al enseñarlos)
const ppRetosImg = k => new URL('img-liso/' + k + '.png', document.baseURI).href;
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
// un toque (ppTrasToque, js/comun/partida/partida.js): los tipos especiales reventados y los golpes a nata o cereza (las burbujas sin tipo
// especial que se resquebrajan: hielo, conchas y aspas dobles no cuentan); los tipos se apuntan en el nivel
function ppRetosToque(T, r) {
  if (!ppRetosActivo() || !T.d || T.d.mundo === undefined) return;
  const tipo = j => (T.esp && T.esp[j]) || 0, tipos = r.pops.map(tipo).filter(Boolean), grietas = r.grietas.filter(j => !tipo(j));
  T.retosTipos = T.retosTipos || new Set();
  tipos.forEach(t => T.retosTipos.add(t));
  if (r.hecho) T.retosSobra = Math.max(0, T.limite - T.toques) + (T.gratis || 0);   // antes de la fiesta de toques sobrantes, que los gasta
  if (tipos.length || grietas.length) ppRetosSuceso(T.d.mundo, { k: 'toque', pops: tipos, grietas });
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
  if (!ppRetosActivo()) return;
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
  if (!ppRetosActivo()) return out;
  for (const n of Object.keys(PP_RETOS_DATOS.PREMIOS)) if (PP_REGIONES[n - 1] && PP_REGIONES[n - 1].mundos.length && ppRetosPasaporte(Number(n)).completo) out[PP_RETOS_DATOS.PREMIOS[n].logro] = true;
  return out;
}
