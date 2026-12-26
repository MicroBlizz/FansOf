// Fans of Pop · LAS MANÍAS EN EL DUELO (aplicación; tarea 152, nodo A10b): une el motor con manías (js/comun/nim/duelo-manias.js) al duelo de siempre
// (js/comun/nim/nimnivel.js y duelo-cruz.js). El motor guarda lo que el tablero no dice (golpes de las duras, línea cerrada, brotes, dorada); aquí
// se le pasa cada jugada entera al acabar el turno, se copia lo que devuelve al tablero (las duras que aguantan vuelven, el brote sube) y se
// decide si repite, de quién es el turno y quién gana. El jefazo pelea a dos asaltos: ganado el primero, entra el segundo; perder el segundo
// solo repite el segundo (PP_P.asaltos, se guarda con el camino). Sin manía (d.nim sin `mania`) nada de esto se usa.
'use strict';
// ¿el duelo que se juega ahora lleva manía? (para apagar lo que el motor de la manía no conoce)
const ppDmEnJuego = () => !!(typeof PP_P !== 'undefined' && PP_P && PP_P.T && PP_P.T.d && PP_P.T.d.nim && PP_P.T.d.nim.mania);
const PP_DM = (() => {
  const activo = N => !!(N && N.dm);
  // el estado del motor con el tablero `up` y el turno de quien mueve
  const con = (N, up, turno = N.dm.e.turno) => ({ ...N.dm.e, up: Array.from(up), turno });
  // el motor con la forma que espera el duelo de siempre (todo por `up`): el rival elige con su turno
  function adaptador(N) {
    const m = N.dm.m;
    return Object.freeze({
      legal: (up, celdas) => m.legal(con(N, up), celdas),
      encamino: (up, celdas) => m.encamino(con(N, up), celdas),
      gana: up => m.gana(con(N, up)),
      distancia: up => m.distancia(con(N, up)),
      ganadora: up => m.ganadora(con(N, up)),
      ganadoraCon: (up, celdas) => m.ganadoraCon(con(N, up), celdas),
      elige: (up, vista, azar) => m.elige(con(N, up, 'rival'), vista, azar),
      jugadas: up => m.jugadas(con(N, up)),
    });
  }
  // al empezar el duelo (lo llama ppDcEmpieza): el motor de la manía en lugar del de siempre
  function empieza(T) {
    const x = T.d.nim; if (!x.mania) return;
    const m = PP_DUELO_MANIAS.crea({ regla: x.regla, n: T.n, mask: Array.from(T.mask), diagonal: !!x.diagonal, mania: x.mania, duras: x.duras, dorada: x.dorada, planeta: x.planeta, gemelas: x.gemelas });
    const N = T.nim;
    N.dm = { m, e: m.inicio(Array.from(T.up)), mania: x.mania, diagonal: !!x.diagonal, duras: x.duras || [], planeta: x.planeta, gemelas: x.gemelas, n: T.n, mask: Array.from(T.mask) };
    N.motor = adaptador(N);
  }
  // lo que cae ADEMÁS de `celdas` jugando desde el tablero `up` (planeta y gemelas; [] con las otras manías): para la vista previa y los avisos
  function extras(N, up, celdas) {
    const d = N.dm, esp = ['planeta', 'gemelas', 'planetagemelas'].includes(d.mania);
    if (!esp || typeof PP_DM_EXPANDE === 'undefined') return [];
    return PP_DM_EXPANDE.extras({ n: N.dm.n, mask: N.dm.mask, mania: d.mania, planeta: d.planeta, gemelas: d.gemelas }, celdas, up);
  }
  // si cayó algo extra, lo dice corto: su anillo y/o su gemela
  function avisaExtras(N, celdas, ex) {
    if (!ex.length) return;
    const gem = new Set((N.dm.gemelas || []).flat()), todas = new Set([...celdas, ...ex]);
    const anillo = N.dm.planeta !== undefined && N.dm.planeta !== null && todas.has(N.dm.planeta) ? new Set(PP_DM_EXPANDE.anillo(N.dm.n, N.dm.mask, N.dm.planeta)) : new Set();
    if (ex.some(c => anillo.has(c))) ppFlota(tr('¡Cae también su anillo!'), null, ['medio', 40], '#ff9a3c');
    if (ex.some(c => gem.has(c))) ppFlota(tr('¡Y su gemela!'), null, ['medio', 80], '#ff8fc8');
  }
  // ¿es una dura que aún no se ha tocado? (aguanta el primer pop)
  const duraEntera = (N, i) => N.dm.duras.includes(i) && !N.dm.e.golpes.includes(i);
  // copia al tablero el que devuelve el motor: lo que cae revienta, lo que vuelve (dura que aguanta, brote) sube; las duras tocadas se agrietan
  function copia(T, up, tocadas) {
    const pops = [], subes = [];
    for (let i = 0; i < T.up.length; i++) {
      if (T.up[i] && !up[i]) { pops.push(i); T.pops++; } else if (!T.up[i] && up[i]) subes.push(i);
      T.up[i] = up[i] ? 1 : 0;
    }
    const grietas = tocadas.filter(i => up[i] && !subes.includes(i));
    const i0 = [...pops, ...subes, ...grietas][0];
    if (i0 !== undefined) ppFxToque(T, i0, { pops, grietas, subes, hecho: false });
  }
  const limpiaTurno = N => { N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; };
  // tu jugada entera (al soltar el tramo o al pulsar ¡LISTO!): `N.inicio` o el tablero de ahora es el de antes de jugar
  function juegaYo(T, celdas) {
    const N = T.nim, d = N.dm, antes = con(N, N.inicio || T.up, 'yo');
    if (!d.m.legal(antes, celdas)) { ppFlota(aviso(N, celdas), null, 'medio', '#ff6ec7'); play('ppDano'); return; }
    const gano = d.m.gana(antes), r = d.m.aplica(antes, celdas);
    const malo = r.fin ? r.fin !== 'yo' : r.repite ? !d.m.gana(r.estado) : d.m.gana(r.estado);
    if (gano && malo) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), null, 'medio', '#ff8a2a'); }
    const ex = extras(N, antes.up, celdas);
    d.e = r.estado; copia(T, r.estado.up, celdas); limpiaTurno(N); avisaExtras(N, celdas, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.brote !== null && r.brote !== undefined) ppFlota(tr('¡Le ha brotado una burbuja!'), null, 'medio', '#4fc964');
    if (r.repite) { ppFlota(tr('¡Burbuja dorada! Juegas otra vez'), null, 'medio', '#ffb400'); ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); return; }
    N.turno = 'rival'; ppNimBoton(); ppBarraAyudas();
    setTimeout(() => ppNimRival(T), 700);
  }
  // una burbuja de la jugada del rival: cae (o se agrieta si es una dura entera); con la última se aplica la jugada entera
  function popRival(T, i, ultima) {
    const N = T.nim; if (!PP_P || PP_P.T !== T || N.fin) return;
    if (!duraEntera(N, i)) { T.up[i] = 0; T.pops++; }
    ppFxToque(T, i, { pops: T.up[i] ? [] : [i], grietas: T.up[i] ? [i] : [], subes: [], hecho: false });
    if (ultima) setTimeout(() => terminaRival(T), 300);
  }
  function terminaRival(T) {
    const N = T.nim, d = N.dm; if (!PP_P || PP_P.T !== T || N.fin) return;
    const antes = Array.from(T.up); for (const i of N.rivalEsta || []) antes[i] = 1;
    const r = d.m.aplica(con(N, antes, 'rival'), N.rivalEsta), ex = extras(N, antes, N.rivalEsta);
    d.e = r.estado; copia(T, r.estado.up, []); avisaExtras(N, N.rivalEsta, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.repite) { ppFlota(tr('¡{n} coge la dorada y repite!', { n: tr(ppSlimeDe(N.rival).nombre) }), null, 'medio', '#ffb400'); setTimeout(() => ppNimRival(T), 900); return; }
    setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); } }, 300);
  }
  // por qué no vale lo que llevas: la manía o la regla
  function aviso(N, celdas) {
    if (N.dm.mania === 'tope3' && celdas.length > 3) return tr('¡Como mucho 3 por turno!');
    if (N.dm.mania === 'minimo2') return tr('¡Mínimo dos, si quedan!');
    if (N.dm.mania === 'candado' && N.dm.e.cand) return tr('¡Esa línea está cerrada!');
    if (N.dm.mania === 'dosfilas') return tr('¡Como mucho en dos líneas!');
    return N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : ppDcAvisoRegla(N);
  }
  // DESHACER: la foto guarda también el estado del motor
  const foto = N => (activo(N) ? N.dm.e : null);
  function vuelveA(N, destino) { if (activo(N) && destino.dm) N.dm.e = destino.dm; }
  // ---- el jefazo a dos asaltos ----
  const claveAsalto = d => (d.dif || 0) + ':' + d.g;
  function segundoDe(d) {
    const s = d.nim.segundo, { lado, mask, need, ...resto } = s;
    return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, duras: resto.duras, dorada: resto.dorada, planeta: resto.planeta, gemelas: resto.gemelas, asalto: 2, segundo: null } };
  }
  // al entrar en el jefazo: si ya ganaste el primer asalto, directo al segundo (lo llama ppEntraEn)
  const asaltoDe = d => (d.nim && d.nim.segundo && PP_P && PP_P.asaltos && PP_P.asaltos[claveAsalto(d)] === 2 ? segundoDe(d) : d);
  // al ganar un duelo (lo llama ppNimFin): tras el primer asalto entra el segundo (true); tras el segundo, se borra la marca
  function otroAsalto(T) {
    const d = T.d; if (!d.nim || !d.nim.asalto || !PP_P) return false;
    PP_P.asaltos = PP_P.asaltos || {};
    if (d.nim.asalto === 2 || !d.nim.segundo) { delete PP_P.asaltos[claveAsalto(d)]; ppGuardaCamino(); return false; }
    PP_P.asaltos[claveAsalto(d)] = 2; ppGuardaCamino();
    T.nim.fin = 'gana'; ppNimBoton(); ppBarraAyudas(); play('ppPremio');
    ppFlota(tr('¡Primer asalto ganado! Ahora el segundo'), null, 'medio', '#4fc964');
    setTimeout(() => { if (PP_P && PP_P.T === T) ppEntraEn(segundoDe(d), T.titulo); }, 1600);
    return true;
  }
  // ¿se ganaba desde esa foto de DESHACER? (con lo que guardaba el motor entonces)
  const ganaFoto = (N, foto) => N.dm.m.gana({ ...(foto.dm || N.dm.e), up: Array.from(foto.up), turno: 'yo' });
  return { activo, ganaFoto, extras, empieza, juegaYo, popRival, aviso, foto, vuelveA, asaltoDe, otroAsalto, duraEntera };
})();
