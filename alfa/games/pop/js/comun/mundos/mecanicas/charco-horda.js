// Fans of Pop · las reglas del CHARCO DE ACEITE (mundo 55) y de SUBES DE NIVEL (mundo 56) de la región 6 (tarea 744). Las usa PP_MEC (mecanicas.js,
// que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla.
// CHARCO: `charcos` = { casilla del charco: casilla a la que resbala } (la de al lado que señala la flecha). Mientras la burbuja del charco sigue
// arriba, tocarla es tocar la de la flecha; ya reventada, el charco se va. El destino nunca es otro charco ni una especial, así que su cruz
// siempre alcanza al charco: ninguna burbuja se queda sin forma de reventarla. Los toques de los compañeros no resbalan.
// HORDA: cada HORDA_CADA burbujas reventadas queda un poder por elegir (`pendientes`); el elegido se arma (`poder`) y el siguiente toque lo usa
// sin gastar toque. «+2 toques» no se arma: lo suma quien lleva la partida.
'use strict';
const PP_MEC_CH = (() => {
  const CHARCOS = [0.04, 0.09];   // parte del tablero con charco: primer nivel y los demás
  const HORDA_CADA = 25, PODERES = Object.freeze(['cruz', 'toques', 'una', 'fila']), TOQUES_EXTRA = 2;
  const DIRECCIONES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const lejania = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
  const llana = (t, i) => !!t.mk[i] && !(t.esp && t.esp[i]);
  // la casilla a la que resbala i en la primera dirección que vale (empezando por una que sale de la casilla), o -1
  function haciaDonde(t, i, charcos) {
    const x = i % t.n, y = (i - x) / t.n;
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = DIRECCIONES[(i * 7 + y + k) % 4], a = x + dx, b = y + dy, j = b * t.n + a;
      if (a >= 0 && b >= 0 && a < t.n && b < t.n && llana(t, j) && charcos[j] === undefined) return j;
    }
    return -1;
  }
  // dónde salen los charcos (`orden`: las casillas del tablero barajadas): primero separados y, si faltan, donde quepan
  function charcos(t, orden) {
    const cuantos = Math.max(3, Math.round(orden.length * CHARCOS[t.l === 1 ? 0 : 1])), v = {}, destinos = new Set();
    for (const sueltos of [true, false]) {
      for (const i of orden) {
        if (Object.keys(v).length >= cuantos) return v;
        if (!llana(t, i) || v[i] !== undefined || destinos.has(i) || (sueltos && Object.keys(v).some(c => lejania(t.n, i, +c) < 3))) continue;
        const j = haciaDonde(t, i, v);
        if (j >= 0) { v[i] = j; destinos.add(j); }
      }
    }
    return v;
  }
  // la casilla que de verdad recibe el toque en i
  const destino = (e, falta, i) => (e.charcos && e.charcos[i] !== undefined && falta[i] > 0 ? e.charcos[i] : i);
  // quita el primer charco que quede con su burbuja arriba (compañero). Devuelve su casilla o -1
  function limpia(e, falta) {
    const c = Object.keys(e.charcos || {}).map(Number).find(i => falta[i] > 0);
    if (c === undefined) return -1;
    e.charcos = { ...e.charcos };
    delete e.charcos[c];
    return c;
  }
  // --- horda ---
  const horda = () => ({ xp: 0, pendientes: 0, poder: null, cuatro: false });
  function suma(e, pops) {
    e.xp += pops;
    while (e.xp >= HORDA_CADA) { e.xp -= HORDA_CADA; e.pendientes++; }
  }
  const opciones = e => (e.cuatro ? PODERES.slice() : PODERES.slice(0, 3));
  // gasta un poder por elegir: false si no hay, si aún hay uno armado o si ese no se ofrece
  function elige(e, poder) {
    if (!e.pendientes || e.poder || !opciones(e).includes(poder)) return false;
    e.pendientes--; e.cuatro = false;
    if (poder !== 'toques') e.poder = poder;
    return true;
  }
  // el compañero: la próxima vez se ofrecen 4. false si ya estaba
  function cuatro(e) { if (e.cuatro) return false; e.cuatro = true; return true; }
  // las casillas que golpea el poder armado al tocar i: la doble cruz llega a 2 casillas, la fila entera o solo ella
  function alcance(n, mask, esp, poder, i) {
    const x = i % n, y = (i - x) / n;
    const entra = j => {
      const a = j % n, b = (j - a) / n;
      if (poder === 'fila') return b === y;
      return (b === y && Math.abs(a - x) <= 2) || (a === x && Math.abs(b - y) <= 2);
    };
    return [...Array(n * n).keys()].filter(j => mask[j] && (poder === 'una' ? j === i : entra(j) && (j === i || !(esp && ppEsHielo(esp[j])))));
  }
  return Object.freeze({ charcos, destino, limpia, horda, suma, opciones, elige, cuatro, alcance, HORDA_CADA, TOQUES_EXTRA, PODERES });
})();
