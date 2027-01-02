// Fans of Pop · las reglas de las ISLAS ESPEJO (mundo 57) y del TABLERO DE LA SERPIENTE (mundo 58) de la región 6 (tarea 744). Las usa PP_MEC
// (mecanicas.js, que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla. Las dos ponen su propio tablero.
// ESPEJO: dos islas iguales en espejo con un canal en medio. Tu toque se repite en la otra isla (los compañeros y las ayudas, no). Como lo
// reventado se queda reventado, el espejo nunca bloquea. `suelto`: el próximo toque va sin espejo y es gratis (compañero).
// SERPIENTE: da vueltas por un recorrido cerrado (`ruta`), una casilla por toque tuyo, y vuelve a inflar lo reventado que pisa. Si el toque le
// alcanza la cabeza, se para ATURDE toques. Siempre se puede ganar: solo puede volver a inflar `energia` burbujas en todo el nivel y luego se duerme.
'use strict';
const PP_MEC_ES = (() => {
  const ATURDE = 2, NANA = 3, ENERGIA = [10, 24];   // burbujas que puede volver a inflar: primer nivel y los demás
  // la mitad izquierda de cada par de islas (7 columnas); la derecha es su reflejo y en medio quedan 2 columnas de agua
  const ISLAS = [
    ['.......', '..###..', '.#####.', '######.', '#######', '#######', '.######', '..#####', '.######', '#######', '#######', '######.', '.#####.', '..####.', '...##..', '.......'],
    ['.......', '.......', '...###.', '.######', '#######', '#######', '######.', '#####..', '#####..', '######.', '#######', '#######', '.######', '...###.', '.......', '.......'],
    ['...##..', '..####.', '.######', '.######', '..####.', '...##..', '.......', '.#####.', '#######', '#######', '#######', '#######', '.#####.', '..###..', '.......', '.......'],
    ['.......', '.......', '.##.##.', '#######', '#######', '#######', '#######', '#######', '.######', '.######', '..#####', '...####', '....###', '.....##', '.......', '.......'],
  ];
  // los huertos: el tablero (16 filas) y las esquinas del recorrido de la serpiente, que va recta de una a la siguiente y vuelve a la primera
  const fila = (a, b) => '.'.repeat(a) + '#'.repeat(b - a + 1) + '.'.repeat(15 - b);
  const huerto = (tramos, esquinas) => ({ filas: tramos.map(t => (t ? fila(t[0], t[1]) : '.'.repeat(16))), esquinas });
  const V = null;
  const HUERTOS = [
    huerto([V, [3, 12], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12], V],
      [[3, 3], [12, 3], [12, 12], [3, 12]]),
    huerto([V, V, [4, 11], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [4, 11], V, V],
      [[5, 3], [10, 3], [10, 5], [13, 5], [13, 10], [10, 10], [10, 12], [5, 12], [5, 10], [2, 10], [2, 5], [5, 5]]),
    huerto([V, [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12], [3, 12], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], V],
      [[2, 2], [13, 2], [13, 5], [10, 5], [10, 10], [13, 10], [13, 13], [2, 13], [2, 10], [5, 10], [5, 5], [2, 5]]),
    huerto([[4, 11], [3, 12], [2, 13], [1, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 14], [2, 13], [3, 12], [4, 11]],
      [[5, 2], [10, 2], [10, 4], [12, 4], [12, 6], [14, 6], [14, 9], [12, 9], [12, 11], [10, 11], [10, 13], [5, 13], [5, 11], [3, 11], [3, 9], [1, 9], [1, 6], [3, 6], [3, 4], [5, 4]]),
  ];
  // deja el tablero recién armado con esa forma: lo que queda fuera, sin burbuja; lo nuevo, normal
  function tablero(t, filas) {
    for (let i = 0; i < t.n * t.n; i++) {
      const dentro = filas[Math.floor(i / t.n)][i % t.n] === '#';
      if (dentro && t.mk[i]) continue;
      t.mk[i] = dentro ? 1 : 0; t.need[i] = dentro ? 1 : 0; t.esp[i] = 0;
    }
  }
  // las casillas del recorrido, de esquina en esquina
  function camino(n, esquinas) {
    const v = [];
    esquinas.forEach(([x, y], k) => {
      const [a, b] = esquinas[(k + 1) % esquinas.length], pasos = Math.abs(a - x) + Math.abs(b - y);
      for (let p = 0; p < pasos; p++) v.push((y + Math.sign(b - y) * p) * n + x + Math.sign(a - x) * p);
    });
    return v;
  }
  // `semilla`: un número que sale del tablero (mismo tablero, misma forma)
  function ponEspejo(t, semilla) {
    const media = ISLAS[semilla % ISLAS.length];
    tablero(t, media.map(f => f + '..' + [...f].reverse().join('')));
    return { tipo: 'espejo', c: -1 };
  }
  function ponSerpiente(t, semilla) {
    const h = HUERTOS[semilla % HUERTOS.length];
    tablero(t, h.filas);
    return { tipo: 'serpiente', c: -1, ruta: camino(t.n, h.esquinas), energia: ENERGIA[t.l === 1 ? 0 : 1] };
  }
  const reflejo = (n, i) => i - (i % n) + n - 1 - (i % n);
  // lo que golpea un toque en i con el espejo: lo suyo y lo de su reflejo
  function doble(n, mask, esp, i) {
    const m = reflejo(n, i), otro = mask[m] ? ppEfecto(n, mask, esp, m) : [];
    return [...new Set(ppEfecto(n, mask, esp, i).concat(otro))];
  }
  // --- serpiente ---
  const serpiente = mec => ({ ruta: mec.ruta, paso: 4, quieta: 0, energia: mec.energia });   // empieza con sitio para la cola
  const cabeza = e => e.ruta[e.paso];
  // su turno tras un toque tuyo que alcanza `celdas`. Devuelve { golpe } si le ha dado, { infla } si ha avanzado (casilla que vuelve a subir, o -1)
  // y null si no se mueve
  function avanza(e, falta, celdas) {
    if (celdas.includes(cabeza(e))) { e.quieta = Math.max(e.quieta, ATURDE); return { golpe: true }; }   // (sin acortar la nana del compañero)
    if (e.quieta > 0) { e.quieta--; return null; }
    return e.energia > 0 && falta.some(v => v > 0) ? anda(e, falta) : null;   // ganado el nivel o sin fuerzas, no se mueve
  }
  function anda(e, falta) {
    e.paso = (e.paso + 1) % e.ruta.length;
    const c = cabeza(e);
    if (falta[c]) return { infla: -1 };
    falta[c] = 1; e.energia--;
    return { infla: c };
  }
  // el compañero: la duerme NANA toques más. false si ya se ha cansado
  function duerme(e) { if (e.energia <= 0) return false; e.quieta += NANA; return true; }
  return Object.freeze({ ponEspejo, ponSerpiente, tablero, camino, reflejo, doble, serpiente, cabeza, avanza, duerme, ISLAS, HUERTOS, ATURDE, NANA });
})();
