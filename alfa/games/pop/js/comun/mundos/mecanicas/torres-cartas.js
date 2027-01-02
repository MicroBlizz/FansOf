// Fans of Pop · las reglas del LABERINTO DE LAS TORRES (mundo 59) y de la TORRE DEL JEFAZO (mundo 60) de la región 6 (tarea 744). Las usa PP_MEC
// (mecanicas.js, que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla.
// TORRE: antes de nada colocas tu torre (`torre`: -1 sin colocar, -2 sin torre, para medir): su burbuja revienta y no gasta toque. Cada CADA toques
// tuyos dispara a lo que tiene a RADIO casillas (un golpe; el hielo no). La casilla se sigue pudiendo tocar y la torre solo quita golpes, así que
// no hay bloqueo: lo que se gana sin torre se gana con ella puesta donde sea.
// CARTAS: `cartas` = { casilla: 'regalo' | 'trampa' }, fijas para cada tablero; bajo una carta no hay burbuja. Girarla no gasta toque: el regalo da
// REGALO toques (los suma quien lleva la partida) y la trampa infla un golpe las 8 vecinas. Nunca hace falta girarlas para ganar.
'use strict';
const PP_MEC_TC = (() => {
  const RADIO = 2, CADA = 3, REGALO = 2, TOPE_GOLPES = 3, SEPARA = 5;
  const CARTAS = [3, 5];   // primer nivel y los demás
  const lejos = (n, a, b) => Math.max(Math.abs(a % n - b % n), Math.abs(Math.floor(a / n) - Math.floor(b / n)));
  const alrededor = (n, mask, c, radio) => [...Array(n * n).keys()].filter(j => mask[j] && lejos(n, c, j) <= radio);
  // lo que alcanza un disparo de la torre puesta en c
  const area = (n, mask, esp, c) => alrededor(n, mask, c, RADIO).filter(j => !(esp && ppEsHielo(esp[j])));
  // dónde ponerla: con `az`, cualquiera (quien juega sin pensarlo); sin él, la que más golpes tiene a tiro
  function sitio(n, mask, esp, falta, az) {
    const v = [...Array(n * n).keys()].filter(i => mask[i] && falta[i] > 0);
    if (az) return v[Math.floor(az() * v.length)];
    const nota = c => area(n, mask, esp, c).reduce((a, j) => a + falta[j], 0);
    return v.reduce((a, b) => (nota(b) > nota(a) ? b : a));
  }
  function ponTorre() { return { tipo: 'torre', c: -1 }; }
  // las casillas de las cartas (`orden`: las del tablero barajadas): en burbujas normales y separadas. Alternan regalo y trampa (la primera, regalo)
  function ponCartas(t, orden) {
    const cuantas = CARTAS[t.l === 1 ? 0 : 1], v = [];
    for (let d = SEPARA; d > 0 && v.length < cuantas; d--)
      for (const i of orden) if (v.length < cuantas && !(t.esp && t.esp[i]) && !v.includes(i) && v.every(j => lejos(t.n, i, j) >= d)) v.push(i);
    const cartas = {};
    v.forEach((i, k) => { cartas[i] = k % 2 ? 'trampa' : 'regalo'; t.need[i] = 0; });
    return { tipo: 'cartas', c: -1, cartas };
  }
  function estado(mec) {
    if (mec.tipo === 'torre') return { torre: -1, cuenta: 0 };
    return mec.tipo === 'cartas' ? { cartas: { ...mec.cartas }, vistas: [] } : {};
  }
  function coloca(falta, e, r, i) {
    if (!(falta[i] > 0)) return null;
    falta[i] = 0; e.torre = i;
    r.pops = [i]; r.gasta = false; r.tc = { colocada: i };
    return r;
  }
  // la torre dispara: un golpe a todo lo que siga arriba en su área
  function dispara(n, mask, esp, falta, e, r) {
    const celdas = area(n, mask, esp, e.torre).filter(j => falta[j] > 0);
    if (!celdas.length) return r;
    const hecho = PP_COHETES.aplica(n, mask, esp, falta, celdas);
    r.pops = r.pops.concat(hecho.pops); r.grietas = r.grietas.concat(hecho.grietas);
    r.tc = { ...r.tc, disparo: celdas };
    return r;
  }
  // un toque tuyo más: al tercero, dispara
  function turno(n, mask, esp, falta, e, r) {
    e.cuenta = (e.cuenta + 1) % CADA;
    if (!e.cuenta) dispara(n, mask, esp, falta, e, r);
  }
  function voltea(n, mask, falta, e, r, i) {
    const que = e.cartas[i], quedan = { ...e.cartas };
    delete quedan[i];
    e.cartas = quedan;
    if (que === 'trampa') {
      r.subes = alrededor(n, mask, i, 1).filter(j => j !== i && !quedan[j] && falta[j] < TOPE_GOLPES);
      for (const j of r.subes) falta[j]++;
    }
    r.gasta = false; r.tc = { carta: { i, que } };
    return r;
  }
  // lo que un toque tuyo en i hace en vez de reventar: girar una carta o colocar la torre. undefined si es un toque normal
  function previa(n, mask, falta, e, r, i) {
    if (e.cartas && e.cartas[i]) return voltea(n, mask, falta, e, r, i);
    return e.torre === -1 ? coloca(falta, e, r, i) : undefined;
  }
  // el compañero mira una carta que no haya visto. Devuelve su casilla o -1
  function mira(e) {
    const c = Object.keys(e.cartas || {}).map(Number).find(i => !e.vistas.includes(i));
    if (c === undefined) return -1;
    e.vistas = e.vistas.concat(c);
    return c;
  }
  return Object.freeze({ area, sitio, ponTorre, ponCartas, estado, previa, turno, dispara, mira, CADA, REGALO });
})();
