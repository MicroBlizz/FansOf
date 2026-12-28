// Fans of Pop · EFECTOS: lo que hace que el pop se SIENTA. Cada burbuja tiene su propia animación de aplastar y estirar
// (squash & stretch) al cambiar de estado, salen gotitas de gelatina, la pantalla tiembla un pelín, el slime salta fuera
// de su burbuja al liberarlo y el corazón perdido parpadea. Solo estado y avance; el dibujo está en pintar.js.
// Con el estilo de mundos (js/comun/mundos/estilo-mundo.js) cada pop suelta además chispas pastel, la bandeja da un
// botecito y al acabar el nivel llueve confeti: las cuentas están en js/comun/dibujo/chispas.js (PP_CHISPAS).
'use strict';
const PP_FX = { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], entrada: 0, pista: 0, vuelos: [], bola: null, brilla: {}, combo: null, comboCola: [], ondas: [], bote: Infinity };
// si el tablero `T` es de un mundo píxel (región 3): su fondo se pinta en píxeles (js/comun/dibujo/yoshi-nuevo.js)
function ppFxEsPixel(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return !!M && PP_YOSHI.esPixel(M.fondo);
}
function ppFxEntraSala(T) {
  PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_FX.vuelos = []; PP_FX.bola = null; PP_FX.ondas = []; PP_FX.combo = null; PP_FX.comboCola = []; PP_FX.pulsada = -1; PP_FX.entrada = 1; PP_FX.temblor = 0; PP_FX.bote = Infinity;
  PP_FX.pixel = ppFxEsPixel(T);   // en un mundo píxel, las chispas, el confeti y las ondas van en cuadraditos (tarea 618)
  PP_ATAQUE_FX.limpia();   // la estela y los golpes de los ataques de los compañeros (js/comun/ataques/ataques-fx.js)
  for (let i = 0; i < T.up.length; i++) PP_FX.celdas[i] = { t: 9, dir: T.up[i] ? 'sube' : 'pop', demora: (i % T.n + Math.floor(i / T.n)) * 0.045 };
  if (T.pista !== null) { PP_FX.pista = 0.6; play('ppPista'); }
}
function ppFxToque(T, i, r) {
  const n = T.n, estilo = ppEstiloDeTablero(T);
  PP_TUNEL_DIBUJO.toque(T, i, r);   // región 3: el «+1» de la moneda y la flechita del pop que no se ve
  PP_ESPACIO_DIBUJO.toque(T, i, r);   // región 4: el aro del planeta y el destello de los agujeros (js/comun/dibujo/espacio-dibujo.js)
  for (const j of r.pops) { PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: j === i ? 0 : 0.05 }; }
  for (const j of r.subes) { PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 }; }
  ppFxGrietas(T, i, r);
  // sonidos: el pop de la tocada primero, las vecinas un pelín después
  r.pops.forEach((j, k) => setTimeout(() => play('ppPopTablero', j), j === i ? 0 : 45 + k * 20));
  r.subes.forEach((j, k) => setTimeout(() => play('ppUnpop', j), 60 + k * 20));
  ppVibra(r.pops.length > 2 ? 18 : 10);
  PP_FX.temblor = Math.max(PP_FX.temblor, 0.25 + 0.08 * r.pops.length);
  ppFxVida(n, r.pops, estilo);
  if (T.mec) PP_MEC_DIBUJO.toque(T, r);   // la bola que rueda, el carrusel que gira o el chorro de té (mecanicas-dibujo.js)
  PP_GIGANTE_DIBUJO.estalla(T, r.pops);   // región 5: el estallido de la gigante
  // gotitas de gelatina desde cada burbuja reventada
  const g = ppGeom(n);
  for (const j of r.pops) {
    const [cx, cy] = ppCentro(g, j), col = T.slimes[j] ? ppSlimeDe(T.slimes[j]).color : null;   // ppSlimeDe: también los Animales atrapados (tarea #142)
    for (let k = 0; k < 7; k++) { const a = rand(0, Math.PI * 2), v = rand(90, 260); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 7), t: 0, vida: rand(0.35, 0.6), col: col || ppColorBurbuja(j, n, 0) }); }
  }
  if (r.hecho) ppFxTodosSaltan(T, g);
}
function ppFxGrietas(T, i, r) {
  // las dobles que pierden la nata: rebotan (como al subir) y sueltan nata y virutas; en el Mundo de Nieve, un «puf» de nieve (más copos, blancos)
  const gg = ppGeom(T.n), puf = !!ppEstiloDeTablero(T).nevada;
  for (const j of r.grietas || []) {
    PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 };
    const [cx, cy] = ppCentro(gg, j);
    for (let k = 0; k < (puf ? 16 : 9); k++) { const a = rand(0, Math.PI * 2), v = rand(80, 220); PP_FX.parts.push({ x: cx, y: cy - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: rand(3, 6), t: 0, vida: rand(0.4, 0.7), col: puf ? ['#ffffff', '#eaf6ff', '#d6eeff'][k % 3] : ['#ffffff', '#fff3d6', '#ff6ec7', '#5be7ff', '#ffd64a'][k % 5], ...(puf && k % 2 ? { forma: 'copo' } : {}) }); }
    setTimeout(() => play('ppUnpop', j), 30);
  }
}
// nivel superado: los slimes salen de sus burbujas de un salto y salpica el centro del tablero
function ppFxTodosSaltan(T, g) {
  // los slimes salen de sus burbujas de un salto
  for (const j in T.slimes) { const [cx, cy] = ppCentro(g, +j); PP_FX.saltos.push({ id: T.slimes[j], x: cx, y: cy, t: 0 }); }
  for (let k = 0; k < 30; k++) { const a = rand(0, Math.PI * 2), v = rand(120, 380); PP_FX.parts.push({ x: ppSitios(T.n).cx, y: g.y + g.lado / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: rand(4, 9), t: 0, vida: rand(0.6, 1.1), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e'][k % 4] }); }
  ppVibra([20, 30, 20, 30, 40]);
}
// «vida al hacer pop» (tarea #110): chispas pastel en círculo desde cada burbuja que hace pop y el botecito de la bandeja
// `estilo`: el del tablero; si trae `chispas` (el Mundo de Nieve), sus colores y sus formas mandan sobre los del pop puesto
function ppFxVida(n, pops, estilo = null) {
  PP_FX.bote = 0;
  const g = ppGeom(n), suyas = estilo && estilo.chispas;
  const colores = (suyas && PP_POPS_REVENTAR.COLORES[suyas.colores]) || PP_POPS_REVENTAR.colores() || undefined;   // las del pop puesto (js/comun/pops/pops-reventar.js)
  for (const j of pops) { const [cx, cy] = ppCentro(g, j); PP_FX.parts.push(...PP_CHISPAS.chispas(cx, cy, Math.random, colores, suyas ? suyas.formas : null)); }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
}
// cuánto baja el tablero ahora mismo por el botecito (píxeles de diseño; 0 si no toca): lo usa el dibujo de la sala
function ppFxBote() { return PP_CHISPAS.bote(PP_FX.bote); }
// lluvia de confeti al superar todas las burbujas del nivel (T es el tablero; hoy cae a lo ancho de la pantalla)
function ppFxConfeti(T) {
  if (!T) return;
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts.concat(PP_CHISPAS.confeti(ppFxVista().ancho, Math.random)));
}
function ppFxDano() { PP_FX.dano = 1; PP_FX.temblor = Math.max(PP_FX.temblor, 0.6); ppFlota(tr('-1 corazón'), null, 'corazones', '#ff5a5a', false); }
function ppFxCura(n) { const C = ppFxVista().cura; ppFlota('+' + n, null, 'corazones', '#7bff7b', false); for (let k = 0; k < 12; k++) PP_FX.parts.push({ x: rand(C.desde, C.hasta), y: C.y, vx: rand(-30, 30), vy: rand(-120, -40), r: rand(3, 5), t: 0, vida: 0.8, col: '#7bff7b' }); }
// un texto que flota y se va; en los duelos, más grande y más rato (tarea #129, js/comun/dibujo/letras-duelo.js). `grande` false: el de siempre
// (el -1 y el +1 de los corazones, que salen junto a la cabecera y no deben taparla)
// en un duelo sale en bocadillo y uno nuevo quita el anterior (si no, se pisarían: duran de 3 a 7 s; tarea 805)
// `x` null: en el centro de la forma de ahora, y `y` es el nombre de una altura de PP_DISPOSICION.avisos (o ya los píxeles; ver ppFlotaSitio)
function ppFlota(s, x, y, col, grande = ppEnDuelo()) {
  if (x === null) ({ x, y } = ppFlotaSitio(y));
  if (grande) PP_FX.textos = PP_FX.textos.filter(t => !t.grande);
  PP_FX.textos.push({ s, x, y, col, t: 0, ...ppFlotaEstilo(s, grande) });
}
// (`alto` también puede ser [nombre, píxeles de más], para apilar varios)
function ppFlotaSitio(alto) {
  const A = ppFxVista(), [nombre, mas] = Array.isArray(alto) ? alto : [alto, 0];
  return { x: (A.xDe && A.xDe[nombre]) || A.x, y: (typeof nombre === 'number' ? nombre : A.y[nombre]) + mas };
}
// el centro, el ancho y las alturas de la forma de ahora (sin lienzo, como en las pruebas, la vertical). El camino apaisado trae los suyos
const ppFxVista = () => (typeof PP_PANT !== 'undefined' && PP_PANT.actual === 'mapa' && typeof ppCamino === 'function' && ppCamino().avisos)
  || PP_DISPOSICION.avisos(typeof PP_V === 'undefined' ? {} : PP_V);
const ppEnDuelo = () => PP_PANT.actual === 'duelo' || !!(PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim);
// un slime del equipo actúa: su hueco brilla y da un saltito
function ppFxHabilidad(id) { PP_FX.brilla[id] = 1; fire('pp-companero', id); }   // un compañero actúa: brilla su hueco y lo cuenta el medidor de fps (js/comun/partida/rendimiento-partida.js)
// el letrero de COMBO: crece con cada toque bueno seguido
// `i`: la burbuja del toque que lo hace (el letrero sale junto a ella: js/comun/combos/combo-letrero.js); -1, el sitio de siempre
// Si el de ahora apenas se ha visto (los compañeros suben el combo muy seguido), el nuevo espera en fila (PP_FX.comboCola):
// así se ve cada paso, x3, x4, x5… (Pepins, 26-11-2026, tarea 399; cuánto se ve cada uno: PP_COMBO_LETRERO.cede)
// Si el combo se rompió y empieza otra cadena, la fila se vacía y el nuevo sale ya.
function ppFxCombo(n, i = -1) {
  const L = PP_COMBO_LETRERO, cola = PP_FX.comboCola, ultimo = cola.length ? cola[cola.length - 1].n : PP_FX.combo && PP_FX.combo.n;
  const enFila = PP_FX.combo && L.sigue(n, ultimo) && (cola.length > 0 || !L.cede(PP_FX.combo.t, 1));
  if (enFila) { cola.push({ n, i }); return; }
  PP_FX.comboCola = [];
  ppFxMuestraCombo({ n, i });
}
// ¿se sigue jugando el nivel? Si se acaba o sales, lo que esperaba en la fila ya no sale (ni suena)
const ppFxEnNivel = () => typeof PP_P !== 'undefined' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
function ppFxMuestraCombo({ n, i }) { PP_FX.combo = { n, t: 0, i }; ppVibra(8 + n * 4); play('ppCombo', n); }
// un slime vuela desde su hueco del equipo hasta la burbuja i (llega en `dur` segundos)
// (con el flag 'ataques-companeros' abierto, el vuelo lleva el ataque de su habilidad: js/comun/ataques/ataques-fx.js)
function ppFxVuelo(id, k, i, n, dur) {
  const [x0, y0] = ppHuecoEquipo(k, n), [x1, y1] = ppCentro(ppGeom(n), i), v = { id, x0, y0, x1, y1, t: 0, dur };
  PP_ATAQUE_FX.prepara(v, n); PP_FX.vuelos.push(v);
}
// el golpe del slime al llegar: onda, gotitas de colores y temblor (más grande con el CEO)
function ppFxImpacto(T, i, grande) {
  const [cx, cy] = ppCentro(ppGeom(T.n), i);
  PP_FX.ondas.push({ x: cx, y: cy, t: 0, r: grande ? 220 : 120 });
  for (let k = 0; k < (grande ? 40 : 18); k++) { const a = rand(0, Math.PI * 2), v = rand(140, grande ? 520 : 360); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, r: rand(4, grande ? 11 : 8), t: 0, vida: rand(0.5, 0.9), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e', '#fff'][k % 5] }); }
  PP_FX.temblor = Math.max(PP_FX.temblor, grande ? 1.2 : 0.7);
  ppVibra(grande ? [40, 30, 60] : 30);
}
// las partículas caen con la gravedad de siempre (700) salvo las que traen la suya (p.g: chispas y confeti)
function ppFxAvanzaParts(dt) {
  PP_FX.bote += dt;
  for (const p of PP_FX.parts) { p.t += dt; p.vy += (p.g === undefined ? 700 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  PP_FX.parts = PP_FX.parts.filter(p => p.t < p.vida);
}
function ppFxAvanza(dt) {
  for (const k in PP_FX.celdas) PP_FX.celdas[k].t += dt;
  PP_FX.temblor = Math.max(0, PP_FX.temblor - dt * 2.2);
  PP_FX.dano = Math.max(0, PP_FX.dano - dt * 1.6);
  PP_FX.entrada = Math.max(0, PP_FX.entrada - dt * 1.4);
  PP_FX.pista = Math.max(0, PP_FX.pista - dt);
  ppFxAvanzaParts(dt);
  if (PP_FX.bola) PP_BOLA_NIEVE.avanza(dt);
  for (const s of PP_FX.saltos) s.t += dt;
  for (const v of PP_FX.vuelos) v.t += dt;
  PP_ATAQUE_FX.avanza(dt, PP_FX.vuelos);
  PP_FX.vuelos = PP_FX.vuelos.filter(v => v.t < v.dur);
  for (const o of PP_FX.ondas) o.t += dt;
  PP_FX.ondas = PP_FX.ondas.filter(o => o.t < 0.45);
  for (const k in PP_FX.brilla) PP_FX.brilla[k] = Math.max(0, PP_FX.brilla[k] - dt * 1.8);
  if (PP_FX.combo) {
    PP_FX.combo.t += dt;
    if (PP_COMBO_LETRERO.cede(PP_FX.combo.t, PP_FX.comboCola.length)) {   // se acaba (o deja paso al siguiente de la fila)
      PP_FX.combo = null;
      if (!ppFxEnNivel()) PP_FX.comboCola = [];
      if (PP_FX.comboCola.length) ppFxMuestraCombo(PP_FX.comboCola.shift());
    }
  }
  for (const x of PP_FX.textos) x.t += dt;
  PP_FX.textos = PP_FX.textos.filter(x => x.t < x.dura);
}
// aplastar/estirar: devuelve la escala [sx, sy] y la altura (0 = reventada, 1 = arriba) de una burbuja según su animación
function ppAnim(i, up) {
  const a = PP_FX.celdas[i]; if (!a) return [1, 1, up ? 1 : 0];
  const t = Math.max(0, a.t - a.demora);
  if (a.dir === 'pop') {
    // se hunde de golpe, rebota un poco y queda plana
    if (t > 0.42) return [1, 1, 0];
    const h = t < 0.08 ? 1 - t / 0.08 : -Math.sin((t - 0.08) / 0.34 * Math.PI) * 0.18 * (1 - (t - 0.08) / 0.34);
    const sq = t < 0.1 ? 1 + t * 3 : 1 + 0.3 * (1 - (t - 0.1) / 0.32);
    return [sq, 1, Math.max(-0.2, h)];
  }
  // sube: asoma estirada y rebota como gelatina
  if (t > 0.6) return [1, 1, 1];
  const k = t / 0.6, h = 1 - Math.pow(1 - k, 3) * Math.cos(k * 9) ;
  const sy = 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k), sx = 2 - sy;
  return [sx, sy, Math.min(1.25, Math.max(0, h))];
}
