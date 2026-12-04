// Fans of Pop · RAID, los OBJETOS (dominio puro, tarea 448, nodo n8; Pepins 28-11-2026; la superbomba, tarea 460, Pepins 29-11-2026): las ayudas
// que valen en la raid y qué casillas alcanza cada cosa que se hace en el tablero. Sin reloj, azar, SAVE ni DOM; las cifras entran por parámetro
// (cfg = PP_CFG.raid.objetos).
// · 'toques3': mete cfg.toques3 toques en el depósito (PP_RAID_DEPOSITO.meter), aunque esté lleno.
// · 'bomba': un pop en cada burbuja de un cuadrado de cfg.bomba de lado centrado en la casilla; no gasta toque.
// · 'martillo': un pop en cada burbuja de una fila de cfg.martillo de ancho centrada en la casilla; no gasta toque. Contra el jefe CEO (sin
//   casilla) le quita cfg.martilloJefe de vida.
// · 'superbomba' (solo raid): un pop en cada burbuja de un CÍRCULO de radio cfg.superbomba alrededor de la casilla (dx² + dy² <= radio²; con
//   radio 10 son 317 casillas); no gasta toque, y da cfg.superbombaPops pops en cada una: las burbujas dobles hacen pop del todo, sin dejar la
//   crema (Pepins, 29-11-2026). Contra el jefe CEO le quita cfg.superbombaJefe de vida.
// · El TOPE: el servidor no sabe cuántos objetos tiene el jugador (el inventario vive en el móvil), así que cada jugador puede usar como mucho
//   un tope de cada tipo por raid: cfg.tope para todos, salvo los que tengan el suyo en cfg.topes (la superbomba). topes(cfg, vistos) da la tabla.
//   ANUNCIOS (tarea 495, Pepins 01-12-2026): cada anuncio visto (vistos = { bomba: n, ... }) sube el tope de ese tipo en huecosDe(cfg, k) (cfg.huecos[k],
//   si no cfg.hueco), hasta cfg.anuncios[k] anuncios por raid, y desde la tarea 532 regala regaloDe(cfg, k) objetos (cfg.regalo; la superbomba, ninguno); anunciosQuedan(cfg, vistos, k) dice cuántos le faltan por ver. Lo que sube es solo el tope: lo usado sigue contándose aparte.
//   Pasarse es un resultado con nombre ('tope_objetos'), no un error, y solo se salta ese objeto (admite).
// · POR LA RED un objeto viaja como lista: ['toques3'], ['bomba', x, y], ['martillo', x, y], ['superbomba', x, y], o ['martillo'] y
//   ['superbomba'] (al jefe).
// Depende de PP_RAID_TABLERO (se carga antes).
'use strict';
const PP_RAID_OBJETOS = (() => {
  const T = PP_RAID_TABLERO;
  const TIPOS = Object.freeze(['toques3', 'bomba', 'martillo', 'superbomba']);
  const AL_JEFE = Object.freeze({ martillo: 'martilloJefe', superbomba: 'superbombaJefe' });   // los que valen contra el jefe y su cifra
  const CRUZ = Object.freeze([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]);   // el toque de siempre: la casilla y sus 4 vecinas
  const dentro = lista => lista.filter(([x, y]) => T.dentro(x, y));
  const desde = (centro, largo) => centro - Math.floor((largo - 1) / 2);

  const cruz = (x, y) => dentro(CRUZ.map(([dx, dy]) => [x + dx, y + dy]));
  function cuadrado(x, y, lado) {
    const lista = [];
    for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) lista.push([desde(x, lado) + i, desde(y, lado) + j]);
    return dentro(lista);
  }
  const fila = (x, y, ancho) => dentro(Array.from({ length: ancho }, (_, i) => [desde(x, ancho) + i, y]));
  function circulo(x, y, radio) {
    const lista = [];
    for (let dy = -radio; dy <= radio; dy++) for (let dx = -radio; dx <= radio; dx++) if (dx * dx + dy * dy <= radio * radio) lista.push([x + dx, y + dy]);
    return dentro(lista);
  }
  // las casillas que alcanza una acción { k: 'toque' | 'bomba' | 'martillo' | 'superbomba', x, y } (las que caen dentro del tablero)
  function celdas(a, cfg) {
    if (!T.dentro(a.x, a.y)) return [];
    if (a.k === 'bomba') return cuadrado(a.x, a.y, cfg.bomba);
    if (a.k === 'martillo') return fila(a.x, a.y, cfg.martillo);
    if (a.k === 'superbomba') return circulo(a.x, a.y, cfg.superbomba);
    return cruz(a.x, a.y);
  }

  // los pops que da una acción: una lista de casillas en la que cada casilla sale tantas veces como pops recibe (PP_RAID_DOBLES.aplica los
  // cuenta). Todo da uno, salvo la superbomba, que da cfg.superbombaPops
  function golpes(a, cfg) {
    const c = celdas(a, cfg), n = a.k === 'superbomba' ? cfg.superbombaPops : 1;
    if (!Number.isInteger(n) || n < 1) throw new Error('superbombaPops tiene que ser un entero de 1 o más');   // fallo de programación (cfg mal hecha)
    return n === 1 ? c : c.flatMap(p => Array(n).fill(p));
  }

  const cero = () => Object.fromEntries(TIPOS.map(k => [k, 0]));
  // cuántos hay de cada tipo en una lista de tipos (lo que no es un objeto no cuenta)
  function cuenta(tipos) {
    const c = cero();
    for (const k of tipos) if (TIPOS.includes(k)) c[k]++;
    return c;
  }
  // la suma tipo a tipo; lo que falte en a o en b cuenta 0 (un estado de un servidor de antes no trae la superbomba)
  const suma = (a, b) => Object.fromEntries(TIPOS.map(k => [k, (a[k] || 0) + (b[k] || 0)]));
  const hay = c => TIPOS.some(k => (c[k] || 0) > 0);
  // el tope de cada tipo: cfg.tope, salvo los que tienen el suyo en cfg.topes
  // más los anuncios vistos (`vistos`, como mucho cfg.anuncios[k] de cada tipo)
  const maxAnuncios = (cfg, k) => (cfg.anuncios || {})[k] || 0;
  // los huecos que da cada anuncio visto de ese tipo: cfg.huecos[k], si no cfg.hueco, si no 1
  const huecosDe = (cfg, k) => (cfg.huecos || {})[k] ?? cfg.hueco ?? 1;
  const topes = (cfg, vistos = {}) => Object.fromEntries(TIPOS.map(k =>
    [k, ((cfg.topes && cfg.topes[k]) ?? cfg.tope) + Math.min((vistos || {})[k] || 0, maxAnuncios(cfg, k)) * huecosDe(cfg, k)]));
  // los objetos de ese tipo que regala cada anuncio (tarea 532, Pepins 03-12-2026): cfg.regalo[k], si no 0 (la superbomba no se regala)
  const regaloDe = (cfg, k) => (cfg.regalo || {})[k] || 0;
  // los anuncios que aún puede ver el jugador para ese tipo
  const anunciosQuedan = (cfg, vistos, k) => Math.max(0, maxAnuncios(cfg, k) - ((vistos || {})[k] || 0));
  // `tope` es la tabla de topes(cfg) o un número que vale para todos
  const topeDe = (tope, k) => (typeof tope === 'number' ? tope : tope[k]);
  // ¿caben `nuevos` encima de los `usados` sin pasar del tope de cada tipo?
  function cabe(usados, nuevos, tope) {
    return TIPOS.every(k => (usados[k] || 0) + (nuevos[k] || 0) <= topeDe(tope, k)) ? { ok: true } : { ok: false, motivo: 'tope_objetos' };
  }
  // qué objetos de la lista entran, en orden, sin pasar del tope de cada tipo encima de los `usados`: { si: [...], no: [[objeto, 'tope_objetos'], ...] }.
  // Lo que no entra se salta solo: el resto de la tanda vale igual (servidor/208, PP_RAID_SERVIDOR_LOCAL)
  function admite(usados, objetos, tope) {
    const c = { ...cero(), ...usados }, si = [], no = [];
    for (const o of objetos) {
      if (c[o[0]] + 1 > topeDe(tope, o[0])) { no.push([o, 'tope_objetos']); continue; }
      c[o[0]]++;
      si.push(o);
    }
    return { si, no };
  }
  // ¿es un objeto bien formado tal y como viaja por la red?
  function valido(o) {
    if (!Array.isArray(o) || !TIPOS.includes(o[0])) return false;
    if (o.length === 1) return o[0] === 'toques3' || o[0] in AL_JEFE;
    return o.length === 3 && o[0] !== 'toques3' && T.dentro(o[1], o[2]);
  }
  const alJefe = o => o.length === 1 && o[0] in AL_JEFE;
  // la vida que quita al jefe un objeto lanzado contra él (0 si no es de los que valen contra el jefe)
  const danoJefe = (o, cfg) => (alJefe(o) ? cfg[AL_JEFE[o[0]]] : 0);

  return Object.freeze({ TIPOS, celdas, golpes, cero, cuenta, suma, hay, topes, huecosDe, regaloDe, anunciosQuedan, cabe, admite, valido, alJefe, danoJefe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_OBJETOS;
