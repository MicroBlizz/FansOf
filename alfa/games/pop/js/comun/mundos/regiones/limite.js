// Fans of Pop · MEDIR un tablero armado (tarea 614, nodo N7): el óptimo, las partidas simuladas y el límite de toques. Es la segunda mitad del generador:
// la primera (ppArma, js/comun/mundos/niveles.js) pone la forma, las burbujas especiales y el truco; esta mide ese tablero. Se separaron para que la región 3
// pueda saltarse esta parte (la lenta) con su tabla de medidas (regiones/r03-medidas.js y r04-medidas.js): ppNivelMedido arma el tablero elegido y pone el mínimo y el límite ya medidos.
// Lógica pura: el azar (`t.az`) y los datos del tablero llegan en `t`; no lee reloj, guardado ni pantalla.
'use strict';
// de los límites posibles (los toques de cada partida simulada), el que deja pasar a quien juega normal con la probabilidad más
// cercana a la curva `obj`; en un empate, el más generoso
function ppLimiteCercano(tiradas, obj, pasaCon) {
  let mejor = tiradas[0];
  for (const lim of new Set(tiradas)) {
    const d = Math.abs(pasaCon(lim) - obj), dm = Math.abs(pasaCon(mejor) - obj);
    if (d < dm || (d === dm && lim > mejor)) mejor = lim;
  }
  return mejor;
}
// quién mide el nivel (la lista desde el mundo 2) y con qué equipo: con `conEquipo` (la nueva dificultad, js/comun/partida/dificultad.js), salvo en los dos de entrada,
// el equipo típico del mundo y la racha al máximo (tarea 494, ADR 269)
function ppQuienEs(t, conEquipo) {
  const lista = ppQuienMide(t.g) === 'lista', tuto = t.l <= 2 && !t.dif;
  return { lista, tuto, equipo: conEquipo && lista && !tuto ? PP_CFG.equipoTipico[t.m] : null };
}
// las partidas simuladas de quien juega normal: sus toques (con equipo, los netos: los pagados menos los de más que dan racha y equipo, y una moneda resta un toque)
function ppTiradas(t, q, costo, monedas) {
  const { n, mk, need, esp, az } = t, G = PP_CFG.generador, tiradas = [];
  if (q.equipo) for (let k = 0; k < G.tiradasEquipo; k++) tiradas.push(PP_LISTA_EQUIPO.toquesNetos(n, mk, need, esp, q.equipo, PP_CFG.racha.max, az, t.m) - monedas);
  else if (q.lista) for (let k = 0; k < G.tiradasLista; k++) tiradas.push(costo(ppVorazLista(n, mk, need, az, esp).toques));
  else for (let k = 0; k < G.tiradas; k++) tiradas.push(costo(ppVoraz(n, mk, need, az, 0.25, esp).toques));
  return tiradas;
}
// quien no se despista nunca tiene que poder: tantos toques como su mejor partida (tarea #196); con equipo, la mejor de las partidas de la lista con equipo
function ppMejorPartida(t, q, tiradas, costo) {
  let mejor = q.equipo ? Math.min(...tiradas) : Infinity;
  if (!q.equipo) for (let k = 0; k < PP_CFG.generador.listas; k++) mejor = Math.min(mejor, costo(ppVoraz(t.n, t.mk, t.need, t.az, 0, t.esp).toques));
  return mejor;
}
// el límite: el que deja pasar a quien juega normal con la probabilidad más cercana a la curva (tarea #196)…
function ppLimiteDe(t, q, tiradas, costo, optL) {
  const { g, dif, m } = t, lista = q.lista, tuto = q.tuto;
  const base = ppBaseTope(m, optL, tiradas, lista && !q.equipo);   // desde dónde se cuenta el tope (js/comun/mundos/regiones/curva.js)
  const pasaCon = lim => tiradas.filter(x => x <= lim).length / tiradas.length;
  let limite = ppLimiteCercano(tiradas, ppObjetivo(g, dif), pasaCon);
  // …y nunca con más margen sobre el mínimo del que marca ppMargen, salvo en los dos de entrada de cada mundo, que son de bienvenida. Con equipo el límite
  // puede bajar del mínimo perfecto pero no de la mejor partida de la lista con equipo
  if (!tuto) limite = Math.min(limite, base + ppMargen(g, dif));
  if (!q.equipo) limite = Math.max(limite, optL + (tuto ? 2 : 0));
  // pero sin muros: si casi nadie lo pasaría, un toque más hasta llegar al suelo (más bajo en los difíciles y los jefes; la lista, sin muros por debajo del 35 %)…
  const suelo = lista ? 0.35 : ppEsDificil(g) || ppEsJefe(g) || dif ? 0.15 : 0.25;
  while (pasaCon(limite) < suelo && limite < base + 4) limite++;
  limite = Math.max(limite, ppMejorPartida(t, q, tiradas, costo), 1);   // con equipo, los toques netos pueden salir a 0 en un tablero muy pequeño: nunca menos de 1
  if (t.entrada) limite = optL + PP_CFG.primeros.sobra;   // los de entrada, con toques de sobra: no se pueden perder (tarea 684)
  return { limite, pasa: pasaCon(limite) };
}
// la ficha de un nivel de pop-it (lo que devuelve ppNivel)
function ppFicha(t, opt, limite, pasa, equipo) {
  const { g, dif, m, l } = t;
  return { g, dif, mundo: m, l, lado: t.n, mask: t.mk, need: t.need, esp: t.esp, opt, limite, pasa, amigos: !dif && PP_MUNDOS[m].amigos.includes(l) ? 1 : 0,
    equipo, jefe: ppEsJefe(g), dificil: ppEsDificil(g), tutorial: !dif && ((m === 0 && l <= 2) || (m > 0 && l === 1)) };
}
// mide el tablero armado `t` (ppArma): el óptimo (exacto desde la región 2), las tiradas y el límite
function ppMide(t, conEquipo) {
  const { n, mk, need, esp } = t;
  const opt = ppOptimo(n, mk, need, 80000, esp, t.m >= PP_MUNDOS_POR_REGION);
  // con monedas (región 3) una tirada vale su presupuesto inicial, no su longitud (regiones/moneda.js); sin ellas, su longitud
  const monedas = ppContarMonedas(esp), costo = monedas ? x => ppPresupuesto(n, mk, need, esp, x) : x => x.length;
  const q = ppQuienEs(t, conEquipo), tiradas = ppTiradas(t, q, costo, monedas);
  const { limite, pasa } = ppLimiteDe(t, q, tiradas, costo, costo(opt));
  return ppFicha(t, opt, limite, pasa, q.equipo);
}
// el nivel que dice la tabla de medidas (regiones/elecciones.js, ppMedida): el tablero elegido, sin medir. La solución `opt` es la del calculador rápido (sin
// búsqueda exacta): solo sirve a la pista y la manita; el mínimo de las estrellas (`minimo`), el límite y `pasa` son los de la tabla
function ppNivelMedido(g, dif, conEquipo, med) {
  const [m, l] = ppMundoDe(g), forma = med.forma ? ppFormasNuevo(m, ppLadoDe(PP_MUNDOS[m], l, dif))[med.k] : null;
  const t = ppArma(g, med.k, dif, forma), d = ppFicha(t, ppOptimo(t.n, t.mk, t.need, 80000, t.esp), med.limite, med.pasa, ppQuienEs(t, conEquipo).equipo);
  d.minimo = med.minimo;
  return d;
}
