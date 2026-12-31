// Fans of Squish · dominio · MARCA DE HOY (tarea 1068): qué puzle de hoy cuenta para el ranking y la liga. Solo el primero que se acaba, sin pista;
// el reloj se guarda para que salir y volver a entrar no lo ponga a cero.
'use strict';
// lo ya gastado en el puzle de ese día
SQ.relojDeHoy = (g, dia) => (g.reloj && g.reloj.dia === dia ? g.reloj.s : 0);
// ese día ya no cuenta: se pidió pista o ya se acabó una vez
SQ.sinMarca = (g, dia) => g.hoyFuera === dia;
// la marca que se apunta al acabarlo; null si ya no cuenta
SQ.marcaDeHoy = (g, { dia, s, e }) => (SQ.sinMarca(g, dia) ? null : { dia, s, e });
