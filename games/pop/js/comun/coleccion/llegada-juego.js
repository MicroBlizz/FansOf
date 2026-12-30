// Fans of Pop · LA LLEGADA DEL EQUIPO en el juego (aplicación y pantalla; tarea 1046): al ganar al jefe del Jardín (en cualquier dificultad) o
// al saltarlo con perlas llegan Becario, CrazyBunny y Cofre (los que falten; reglas en llegada-reglas.js) y se abre el equipo. Se entregan al
// ganar (ppViasAlGanar) o, saltando o en una partida que ya lo había pasado, al llegar al camino (ppAlLlegarAlCamino). La ventana con la
// explicación de Lola sale en el camino; con los consejos apagados solo quedan los avisos de compañero nuevo. Lo pendiente de ver: SAVE.llegada.
'use strict';
PP_TUTO.llegada = [{ t: '¡Ya tienes equipo! Toca MI EQUIPO.', encima: true }];
PP_TUTO.llegadaEquipo = [{ t: 'Aquí está tu equipo. ¡Te ayuda en los niveles!', encima: true }];
// entrega lo que falte, si ya toca; solo la primera vez deja algo que enseñar
function ppLlegada() {
  if (!ppAvanceJardin(PP_P)) return;
  const r = PP_LLEGADA.entrega(ppCole()), abre = !(SAVE.estrenos || {}).equipo;
  if (!abre && !r.llegan.length) return;
  SAVE.estrenos = { ...SAVE.estrenos, equipo: 2 };   // abierto para siempre, aunque se empiece el camino de nuevo
  for (const id of r.llegan) SAVE.vistos[id] = true;
  if (r.llegan.length) SAVE.llegada = [...r.llegan];
  else if (SAVE.primeros === 'nueva') SAVE.llegada = [...PP_LLEGADA.IDS];   // se abre el equipo y ya los tenía: se le enseñan igual
  // en una partida nueva, lo ganado antes esperaba en el álbum: ahora entra en su equipo (Niveles, Duelos o Pesadilla) si hay sitio
  const antes = abre && SAVE.primeros === 'nueva' ? Object.keys(r.estado.tiene).filter(id => !r.llegan.includes(id)) : [];
  ppColeGuarda(antes.reduce(ppColeMete, r.estado));
}
// al llegar al camino. true si ha abierto su ventana (no debe salir otra)
function ppLlegadaAlLlegar() {
  ppLlegada();
  const ids = SAVE.llegada;
  if (!ids) return false;
  SAVE.llegada = null; ppGuarda();
  if (SAVE.sinConsejos) {
    for (const id of ids) ppViaAviso(id, { nuevo: true, sobra: 0 });
    ppTutorial('llegada');   // callada: la agenda lo apunta como página nueva
    return false;
  }
  ppVentanaLlegada(ids);
  return true;
}
function ppVentanaLlegada(ids) {
  const t = ppAbre(`<h2>${tr(ids.length > 1 ? '¡Llegan compañeros!' : '¡Llega un compañero!')}</h2>`, true);
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const id of ids) fila.appendChild(ppFichaSlime(id, true));
  t.appendChild(fila);
  t.appendChild(ppBoton(tr('MI EQUIPO'), 'pp-btn', () => { ppAlCamino(); PP_ALB.modo = 'N'; PP_ALB.alCerrar = ppAlLlegarAlCamino; ppTutorial('llegadaEquipo'); ppVentanaCompaneros('equipo'); }));   // Lola antes: que no se le adelanten los gorros
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
  play('ppRescate');
  ppTutorial('llegada');
}
