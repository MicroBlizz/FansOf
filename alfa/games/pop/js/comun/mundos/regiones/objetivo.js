// Fans of Pop · OBJETIVO Y MARGEN de cada nivel (tarea #152, A4): con qué probabilidad debe pasarlo quien lo mide (`ppObjetivo`) y cuántos
// toques de sobra sobre el mínimo (`ppMargen`). Salían de js/comun/mundos/niveles.js, que llegó al tope de tamaño. Con `PP_CFG.dificultadPorRegion`
// apagado (hoy) los jefes, difíciles y márgenes cuentan con el número global del mundo, como siempre; encendido, con su número dentro de
// la región (1 a 10), para que cada región empiece suave y suba igual (ppMundoEnRegion, js/comun/mundos/regiones/trucos.js). Se decide al medir
// la región 2 con el robot (nodo B5): después se borra el interruptor. Lógica pura; usa lo que define js/comun/mundos/niveles.js al llamarse.
'use strict';
// el número de mundo con el que cuentan jefes, difíciles y márgenes
const ppMundoCurva = m => (PP_CFG.dificultadPorRegion ? ppMundoEnRegion(m) : m);
// quién marca los toques de un nivel de pop-it: el mundo 1 (de enganche), la normal; desde el mundo 2, la lista (tarea #353, ADR 214)
const ppQuienMide = g => (ppMundoDe(g)[0] === 0 ? 'normal' : 'lista');
// --- la curva: con qué probabilidad debe pasar el nivel quien lo mide (ppQuienMide) ---
function ppObjetivo(g, dif = false) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], mc = ppMundoCurva(m);
  if (l <= 2 && !dif) return 1;                                // tutorial
  let o;
  if (ppEsJefe(g)) o = Math.max(0.2, 0.35 - 0.03 * mc);
  else if (ppEsDificil(g, dif)) o = Math.max(0.22, 0.4 - 0.035 * mc);
  else if (ppQuienMide(g) === 'lista') {
    // la lista, por región (js/comun/mundos/regiones/curva.js): la 1, del 85 % al 55 % (Pepins, 24-11-2026: «el juego es muy fácil»); las demás, del 80 % al 55 %
    const base = ppCurvaLista(ppNumeroDeRegion(m), ppMundoEnRegion(m), l, M.niveles, PP_CFG.curvaRegion);
    o = ((l - 1) % 5 === 0) ? Math.min(0.95, base + 0.1) : base;   // el de después de un difícil, de respiro
    return dif ? Math.max(0.35, o * 0.7) : o;
  } else {
    const base = Math.max(0.3, 0.88 - 0.3 * (l / M.niveles) - 0.08 * mc);   // baja a lo largo del mundo y de un mundo a otro
    o = ((l - 1) % 5 === 0) ? Math.min(0.95, base + 0.15) : base;   // el de después de un difícil, de respiro
  }
  return dif ? Math.max(0.3, o * 0.65) : o;                   // en difícil, bastante menos margen
}
// cuántos toques de sobra sobre el mínimo, como mucho (además de la curva): el «tipo Candy Crush» de Daniel. Una persona que piensa
// ve la solución de un tablero pequeño enseguida; para que cueste, al avanzar sobran cada vez menos toques. Jefes, y niveles difíciles (no en fácil),
// uno menos; en el modo difícil, ninguno desde el mundo 2.
function ppMargen(g, dif) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], mc = ppMundoCurva(m);
  let k = Math.round(3 - 0.6 * mc - 1.5 * (l / M.niveles));
  if (ppEsDificil(g, dif) || ppEsJefe(g)) k--;
  if (dif) k = mc === 0 ? Math.min(k, 1) : 0;
  return Math.max(0, k);
}
