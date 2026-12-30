// Fans of Pop · COLECCIÓN EN EL JUEGO (aplicación; tarea #142, ADR 157): une las reglas de js/comun/coleccion/coleccion.js con la partida guardada
// (SAVE.cole). La colección vive en SAVE (no se pierde al empezar de nuevo el camino) y cada modo tiene su
// equipo. La primera vez que se abre, lo de antes (amigos vistos, equipo del camino y huecos comprados) pasa a la colección.
'use strict';
// la colección de ahora (la crea desde lo de antes si aún no existe)
// Se valida una sola vez por cada SAVE.cole distinto (se llama en cada toque): las reglas nunca cambian el estado que reciben, y
// ppColeGuarda pone uno nuevo, así que mientras SAVE.cole sea el mismo objeto la lectura sirve
const PP_COLE_LEIDA = { de: null, e: null };
function ppCole() {
  if (!SAVE.cole) { SAVE.cole = PP_COLE.desdeViejo(SAVE.vistos, SAVE.run && SAVE.run.equipo, SAVE.huecos); ppGuarda(); }
  if (PP_COLE_LEIDA.de !== SAVE.cole) { PP_COLE_LEIDA.de = SAVE.cole; PP_COLE_LEIDA.e = PP_COLE.lee(SAVE.cole); }
  return PP_COLE_LEIDA.e;
}
function ppColeGuarda(e) { SAVE.cole = e; ppGuarda(); }
// el dibujo y los datos de un compañero (los 13 de siempre en PP_SLIMES; los nuevos en PP_COMP.NUEVOS) o de un jefe disfrazado (PP_JEFES), con las
// cifras y el texto de la nueva dificultad (js/comun/partida/dificultad.js)
const ppSlimeDe = id => PP_DIFICIL.datosDe(id, PP_SLIMES[id] || PP_COMP.NUEVOS[id] || PP_JEFES.de(id));
// la habilidad de un compañero (PP_COMP.HAB) con su texto de ahora
const ppHabDe = id => {
  const clave = PP_COMP.INFO[id].hab, h = PP_COMP.HAB[clave];
  return PP_DIFICIL.habilidad(clave, h);
};
// el modo en el que se juega un nivel: Pesadilla (d.lo), Duelos (d.nim: jefes y, en difícil, niveles difíciles) o Niveles
const ppModoDeNivel = d => (d && d.lo ? 'P' : d && d.nim ? 'D' : 'N');
// el equipo que ayuda en un modo
function ppEquipoDe(modo) {
  return ppCole().eq[modo] || [];
}
// el equipo y los huecos que enseña el mapa bajo la barra: el de Niveles (fácil y difícil) o el de Pesadilla (dif 2)
function ppEquipoMapa(dif) {
  const modo = dif === 2 ? 'P' : 'N';
  return { eq: ppEquipoDe(modo), huecos: ppCole().cas[modo] };
}
// lo que hace un compañero ahora (con sus estrellas)
function ppFxDe(id) {
  const r = PP_COLE.fxDe(ppCole(), id, PP_DIFICIL.fxDe(id));
  return r.ok ? r.fx : {};
}
// lo que hace en el nivel que se juega: el que salta pide más pops en un tablero grande (PP_SALTOS.cada, tarea 699)
function ppFxNivel(id) {
  const fx = ppFxDe(id), x = PP_P && PP_P.T ? PP_P.T.saltaX : 1;
  return fx.salta ? { ...fx, salta: PP_SALTOS.cada(fx.salta, x) } : fx;
}
// conseguir un compañero (`rescate`: solo la primera vez). Devuelve el resultado de la regla; un repetido que sobra da sus monedas
function ppColeGana(id, rescate = false) {
  const r = (rescate ? PP_COLE.rescata : PP_COLE.gana)(ppCole(), id);
  if (!r.ok) return r;
  if (r.sobra) SAVE.monedas += r.sobra;
  ppColeGuarda(r.nuevo ? ppColeMete(r.estado, id) : r.estado);
  return r;
}
// uno nuevo: se apunta como visto (el perfil lo da de personaje) y entra solo en su equipo si hay sitio (como el rescate de antes)
function ppColeMete(e, id) {
  SAVE.vistos[id] = true;
  const puesto = ppPrimerosVe('equipo') ? PP_COLE.pon(e, PP_COLE.modoDe(id), id) : null;   // con el equipo cerrado, solo al álbum
  return puesto && puesto.ok ? puesto.estado : e;
}
