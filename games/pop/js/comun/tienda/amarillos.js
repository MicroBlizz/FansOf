// Fans of Pop · CORAZONES AMARILLOS en la partida (tarea 699): los «para jugar». Cada nivel del camino gasta uno al entrar (ganes o pierdas);
// los rojos siguen igual (se pierde uno al fallar). Los corazones infinitos cubren los dos. Reglas puras: js/comun/tienda/amarillos-reglas.js.
// Guarda en SAVE.amar (cuántos), SAVE.amarT (desde cuándo corre la recarga) y SAVE.amarRegalo (si Lola ya regaló las 2 h de infinitos).
'use strict';
const ppAmarilloEstado = () => ({ n: SAVE.amar, t: SAVE.amarT });
function ppAmarilloGuarda(e) { SAVE.amar = e.n; SAVE.amarT = e.t; ppGuarda(); }
// los amarillos de siempre, puestos al día y sin contar los infinitos
function ppAmarillosPropios() {
  const e = PP_AMARILLOS.alDia(ppAmarilloEstado(), Date.now());
  if (e.n !== SAVE.amar || e.t !== SAVE.amarT) ppAmarilloGuarda(e);
  return e.n;
}
// los que hay; con corazones infinitos, siempre llenos mientras duran
const ppAmarillos = () => (ppInfinitas() ? PP_AMARILLOS.CFG.max : ppAmarillosPropios());
// milisegundos hasta el siguiente amarillo (0 si están todos)
const ppFaltaAmarillo = () => (ppInfinitas() ? 0 : PP_AMARILLOS.falta(ppAmarilloEstado(), Date.now()));
function ppSumaAmarillos(k) { ppAmarillosPropios(); ppAmarilloGuarda(PP_AMARILLOS.suma(ppAmarilloEstado(), k)); }
function ppLlenaAmarillos() { ppAmarilloGuarda(PP_AMARILLOS.llena(ppAmarilloEstado(), Date.now())); }
// ¿no se puede entrar a jugar? Falta un rojo o falta un amarillo (con infinitos, nunca)
const ppFaltanCorazones = () => !ppHayCorazon() || ppAmarillos() <= 0;   // rojos: los tuyos o el bote de amigos (js/comun/tienda/monedero.js, tarea 756)
// los ms hasta poder jugar otra vez: el del corazón que falta (con los dos a cero, el que llegue antes)
function ppFaltaParaJugar() {
  const r = !ppHayCorazon() ? ppFaltaVida() : Infinity, a = ppAmarillos() <= 0 ? ppFaltaAmarillo() : Infinity;
  return Math.min(r, a);
}
// el anuncio de «+1 corazón»: un amarillo si solo faltan amarillos; si no, un rojo como siempre
function ppSumaCorazonAnuncio() { if (ppVidas() > 0 && ppAmarillosPropios() <= 0) ppSumaAmarillos(1); else ppSumaVida(1); }
// la primera vez (también de partidas que ya existían), Lola regala 2 h de corazones infinitos y explica los amarillos
function ppRegaloAmarillos() {
  if (SAVE.amarRegalo) return;
  SAVE.amarRegalo = true;
  ppDaInfinitas(PP_AMARILLOS.CFG.regaloMin);
  ppTutorial('amarillos');
}
// entrar en el nivel `d` del camino: false si faltan corazones (abre su ventana); si no, gasta un amarillo (salvo con infinitos o en los niveles gratis)
function ppPagaEntrada(d) {
  ppRegaloAmarillos();
  if (ppFaltanCorazones()) { ppVentanaSinCorazones(); return false; }
  if (ppInfinitas() || PP_PRIMEROS.sinCorazon(PP_CFG.primeros, ppPrimeros(), d.g, d.dif)) return true;
  ppAmarilloGuarda(PP_AMARILLOS.gasta(ppAmarilloEstado(), Date.now()).estado);
  return true;
}
