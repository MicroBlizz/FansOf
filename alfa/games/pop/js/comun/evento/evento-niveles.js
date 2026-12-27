// Fans of Pop · NIVELES del Mundo de Nieve (evento de Navidad, tarea 857): 12 niveles FIJOS por datos, fuera de PP_MUNDOS y sin pasar por el generador.
// Cada fila de la tabla trae su forma, sus dobles, el límite de toques y la probabilidad `pasa`; el óptimo se calcula al pedir la ficha (ppOptimo, js/comun/mundos/niveles.js).
// Las burbujas se piden prestadas a la Heladería (mundo 3, índice 2: PP_MUNDOS[2]); el fondo es `fondo-nieve` (Yoshi) y, si falta, el de la Heladería (ppFondoDeNivel); el 12 es el jefe, en tablero normal (sin duelo).
'use strict';
const PP_EVENTO_MUNDO = 2;   // la Heladería: fondo-heladeria y el copo como icono, lo más nevado que hay
// forma (# burbuja, . hueco), dobles (posiciones de las que piden dos golpes), límite y pasa (cuánta gente lo pasa con ese límite; baja al final)
const PP_EVENTO_NIVELES = Object.freeze([
  { forma: ['.##.', '####', '####', '.##.'], dobles: [], limite: 7, pasa: 0.9 },
  { forma: ['####', '####', '####', '####'], dobles: [], limite: 7, pasa: 0.9 },
  { forma: ['#..#', '####', '####', '#..#'], dobles: [], limite: 7, pasa: 0.88 },
  { forma: ['.###.', '#####', '#####', '#####', '.###.'], dobles: [12], limite: 9, pasa: 0.85 },
  { forma: ['..#..', '.###.', '#####', '.###.', '..#..'], dobles: [7, 17], limite: 8, pasa: 0.85 },
  { forma: ['.#.#.', '#####', '#####', '.###.', '..#..'], dobles: [6, 12, 17], limite: 9, pasa: 0.82 },
  { forma: ['..#..', '#####', '.###.', '##.##', '#...#'], dobles: [7, 11], limite: 9, pasa: 0.82 },
  { forma: ['.####.', '######', '######', '######', '######', '.####.'], dobles: [8, 15, 26], limite: 12, pasa: 0.8 },
  { forma: ['..##..', '.####.', '######', '######', '.####.', '..##..'], dobles: [8, 14, 21, 27], limite: 11, pasa: 0.78 },
  { forma: ['##..##', '######', '.####.', '.####.', '######', '##..##'], dobles: [7, 10, 14, 25, 28], limite: 12, pasa: 0.7 },
  { forma: ['.##.##', '######', '######', '.####.', '..##..', '..##..'], dobles: [7, 9, 14, 21, 26], limite: 10, pasa: 0.7 },
  { forma: ['..##..', '######', '.####.', '.####.', '##..##', '#....#'], dobles: [8, 9, 14, 15, 22, 25], limite: 12, pasa: 0.6 }   // el jefe: una estrella
]);
const PP_EVENTO_JEFE = PP_EVENTO_NIVELES.length;   // el último nivel es el jefe
// los tableros del CEO Papá Noel (tarea 1018): las formas de los niveles 4, 8 y 12, uno detrás de otro
const PP_EVENTO_FASES = Object.freeze([4, 8, 12]);
// Difícil: una de cada cuatro burbujas pasa a doble y sobran como mucho 2 toques
function ppEventoReventar(t, mask, need, modo) {
  for (const i of t.dobles) need[i] = 2;
  if (modo) [...mask.keys()].filter(i => mask[i]).forEach((i, k) => { if (k % 4 === 1) need[i] = 2; });
  const n = t.forma.length, opt = ppOptimo(n, mask, need, 80000, null);
  return { need, opt, limite: modo ? opt.length + 2 : t.limite, lo: false };
}
// Pesadilla: la regla de las luces (cada toque cambia también las de al lado); se desordena desde el tablero resuelto, así siempre tiene solución
function ppEventoLuces(t, mask, l) {
  const n = t.forma.length, up = new Array(n * n).fill(0), az = ppAzar(52000 + l * 97);
  const celdas = shuffle([...mask.keys()].filter(i => mask[i]), az);
  const opt = celdas.slice(0, Math.min(Math.floor(celdas.length / 2), 3 + Math.floor(l / 3)));
  for (const c of opt) for (const j of ppAfectaLO(null, n, mask, c)) up[j] ^= 1;
  if (!up.some(v => v)) { const c = celdas[opt.length]; opt.push(c); for (const j of ppAfectaLO(null, n, mask, c)) up[j] ^= 1; }
  return { need: up, opt, limite: opt.length + 2, lo: true };
}
// la ficha `d` del nivel l (1 a 12) con los campos que pide ppNuevoTablero; null si no existe. `modo`: 0 normal, 1 difícil, 2 pesadilla.
// `fases` > 1 (el CEO Papá Noel): `fase` dice qué tablero de los tres es
function ppEventoFicha(l, modo = 0, fase = 0, fases = 1) {
  if (!Number.isInteger(l) || !PP_EVENTO_NIVELES[l - 1]) return null;
  const forma = fases > 1 ? PP_EVENTO_FASES[fase] : l, t = PP_EVENTO_NIVELES[forma - 1];
  const n = t.forma.length, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  t.forma.forEach((fila, y) => [...fila].forEach((c, x) => { if (c === '#') { mask[y * n + x] = 1; need[y * n + x] = 1; } }));
  const r = modo === 2 ? ppEventoLuces(t, mask, forma) : ppEventoReventar(t, mask, need, modo);
  return { evento: true, g: 'e' + l, l, modo, fase, fases, mundo: PP_EVENTO_MUNDO, estilo: 'nieve', fondo: 'fondo-nieve', dif: modo, lado: n, mask, need: r.need, esp: null, opt: r.opt, minimo: r.opt.length, limite: r.limite, pasa: t.pasa,
    jefe: l === PP_EVENTO_JEFE, dificil: false, tutorial: false, amigos: 0, equipo: null, lo: r.lo, reg: null, nim: false };
}
