// Fans of Pop · EL CAMINO CON EL AVANCE POR DIFICULTAD (tarea 809, nodo N4, ADR 402): lo que pregunta el camino a PP_AVANCE con el flag `pop-avance-dificultad`.
// · ppAvanceVaPor(m, dif): por qué nivel (desde 0) va ese mundo en esa dificultad; cada una avanza por separado (el camino, la ficha, MI NIVEL, SIGUIENTE).
// · ppAvanceOfrece(m, k): ¿se puede elegir la dificultad k en el mundo m? Ninguna en un mundo cerrado; solo la fácil hasta acabar el tramo de entrada; después, las tres.
//   Con ella, ppDifAbierto y ppPesAbierta (partida.js) deciden si el camino enseña el selector FÁCIL · DIFÍCIL · PESADILLA y qué nivel se puede tocar.
// · ppEsPrimeraVez(g, dif): ¿es la primera vez de ese nivel (amigos atrapados)? Sin flag, el nivel global del camino; con él, el siguiente del fácil de SU mundo.
// · ppAvisoElegirDificultad(): Lola avisa una vez de que ya se puede elegir dificultad (sustituye, con el flag, a los avisos por mundo de modo-nuevo.js).
// · ppNivelPorDefecto(): el nivel al que entra ppEntra() sin elegir (JUGAR, ¡A JUGAR!, banner de amigos); con el flag, el siguiente del fácil del mundo más alto abierto.
// Sin el flag nada de esto se usa: el juego es el de siempre.
'use strict';
const ppAvanceVaPor = (m, dif) => PP_AVANCE.vaPor(ppAvanceEstado(), m, dif === 2 ? 2 : dif ? 1 : 0);   // dif llega como false/true/0/1/2
const ppAvanceOfrece = (m, k) => PP_AVANCE.dificultades(ppAvanceEstado(), ppAvanceCfg(), m).includes(k);
function ppEsPrimeraVez(g, dif) {
  if (!ppAvanceDificultad()) return !dif && g === PP_P.nivel;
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
// la ficha para entrar sin elegir nivel: con el flag, el siguiente del fácil del mundo más alto abierto (en su nivel 1 si
// no hay avance; acabado el mundo, su último); sin él, el nivel global de siempre
function ppNivelPorDefecto() {
  if (!ppAvanceDificultad()) return PP_P.nivel;
  const m = ppMundoAbierto();
  return PP_AVANCE.inicio(ppAvanceCfg(), m) + Math.min(PP_AVANCE.vaPor(ppAvanceEstado(), m, 0), PP_MUNDOS[m].niveles - 1);
}
