// Fans Of · paquete games/rouflage/paquetes/juego-3.js (construir, ADR 276): 27 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-3.js.lineas.json
// Fans of Rouflage · EL REGISTRO DE MAPAS: cada mapa (la estación de Microblizz, las Backrooms…) se describe en su archivo con
// listas sencillas (salas, pasos, muebles, carteles) y se apunta aquí con defineMapa(). cargaMapa(id) deja ese mapa como el actual:
// rellena las variables que usa todo el juego (SALAS, GRID, MUEBLES, PUERTA…) y calcula la rejilla (dónde se pisa) y las paredes
// de frente. Todo el mundo lee estas variables; solo cargaMapa() las cambia.
'use strict';

const CEL = 20;                           // una casilla de la cuadrícula, en píxeles
const VACIO = 0, SUELO = 1, CARA = 2;     // lo que hay en cada casilla: muro visto desde arriba, suelo o pared vista de frente
const ALTO_CARA = 3;                      // casillas de alto de la pared de frente (60: cabe una alubia entera delante)

const MAPAS = {}, ORDEN_MAPAS = [];
// un mapa: { id, nombre, lema, ancho, alto (en casillas), salas, pasos, muebles, carteles, pegatinas, epitafios, puerta,
//            salidaCamaleones, salidaCazadores, espera (sala donde esperan los cazadores), plaza (sala del paseo del título) }
function defineMapa(d) { MAPAS[d.id] = d; ORDEN_MAPAS.push(d.id); }

// lo que ve todo el juego del mapa actual (lo rellena cargaMapa)
let MAPA_ACT = null;
let MW = 84, MH = 60, ANCHO = MW * CEL, ALTO = MH * CEL;
let BARRERAS = [];      // Mi escenario: los tramos que cierran la sala de los becarios (barreras.js)
let SALAS = [], PASOS = [], ZONAS = [], GRID = new Uint8Array(MW * MH), ZONA_DE = new Int16Array(MW * MH), CARAS = [];
let MUEBLES = [], CARTELES = [], PEGATINAS = [], EPITAFIOS = [];
let SALIDA_CAMALEONES = [[0, 0]], SALIDA_CAZADORES = [[0, 0]];
// la barrera de la sala de espera de los cazadores: cerrada mientras los camaleones se pintan; `abierta` va de 0 a 1 al levantarse
const PUERTA = { x: 0, y: 0, w: 80, h: 80, cerrada: true, abierta: 0 };

const zona = id => ZONAS.find(z => z.id === id);
const salaEspera = () => zona(MAPA_ACT ? MAPA_ACT.espera : '');
const plazaTitulo = () => (!MAPA_ACT ? null : Array.isArray(MAPA_ACT.plaza) ? zonaEn(...MAPA_ACT.plaza) : zona(MAPA_ACT.plaza));   // la sala del paseo del título: por id o por un punto

// de un punto del mundo, qué hay en su casilla
const celdaEn = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? VACIO : GRID[((y / CEL) | 0) * MW + ((x / CEL) | 0)]);
const zonaEn = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? null : ZONAS[ZONA_DE[((y / CEL) | 0) * MW + ((x / CEL) | 0)]] || null);

// deja un mapa como el actual: copia sus listas y calcula la rejilla y las paredes de frente
function cargaDatosMapa(id) {
  const d = MAPAS[id] || MAPAS[ORDEN_MAPAS[0]]; MAPA_ACT = d;
  MW = d.ancho; MH = d.alto; ANCHO = MW * CEL; ALTO = MH * CEL;
  SALAS = d.salas.map(s => ({ ...s })); PASOS = d.pasos.map(p => ({ suelo: 'umbral', pared: 'marco', ...p, paso: true }));
  ZONAS = [...SALAS, ...PASOS];
  for (const z of ZONAS) { z.px = z.x * CEL; z.py = z.y * CEL; z.pw = z.w * CEL; z.ph = z.h * CEL; }
  MUEBLES = d.muebles.map(m => ({ ...m })); CARTELES = d.carteles; PEGATINAS = d.pegatinas || []; EPITAFIOS = d.epitafios || [];
  SALIDA_CAMALEONES = d.salidaCamaleones; SALIDA_CAZADORES = d.salidaCazadores;
  BARRERAS = (d.barreras || []).map(b => ({ ...b }));
  Object.assign(PUERTA, { estilo: 'barrera' }, d.puerta, { cerrada: true, abierta: 0 });
  mapaRejilla();
  mapaTramosDeCara();
}
// la rejilla: qué hay en cada casilla y de qué zona es, con la pared de frente encima de cada suelo
function mapaRejilla() {
  GRID = new Uint8Array(MW * MH); ZONA_DE = new Int16Array(MW * MH).fill(-1);      // (Int16: un escenario dibujado por el jugador puede tener más de 127 trozos)
  ZONAS.forEach((z, i) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) { GRID[y * MW + x] = SUELO; ZONA_DE[y * MW + x] = i; } });
  // encima de cada suelo que acaba por arriba, la pared de frente (hasta 3 casillas de muro)
  for (let y = 1; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (GRID[y * MW + x] !== SUELO || GRID[(y - 1) * MW + x] === SUELO) continue;
    for (let k = 1; k <= ALTO_CARA && y - k >= 0; k++) { const j = (y - k) * MW + x; if (GRID[j] !== VACIO) break; GRID[j] = CARA; ZONA_DE[j] = ZONA_DE[y * MW + x]; }
  }
}
// las paredes de frente, agrupadas en tramos seguidos de la misma zona y altura: { zona, x0, x1, y0, y1 } en píxeles
function mapaTramosDeCara() {
  CARAS = [];
  let tramo = null;
  for (let y = 1; y < MH; y++) {
    for (let x = 0; x <= MW; x++) {
      const base = x < MW && GRID[y * MW + x] === SUELO && GRID[(y - 1) * MW + x] === CARA;
      let alto = 0; if (base) while (alto < ALTO_CARA && GRID[(y - 1 - alto) * MW + x] === CARA) alto++;
      const z = base ? ZONA_DE[y * MW + x] : -1;
      if (tramo && (!base || tramo.zi !== z || tramo.alto !== alto)) { tramo.x1 = x * CEL; CARAS.push(tramo); tramo = null; }
      if (base && !tramo) tramo = { zi: z, zona: ZONAS[z], alto, x0: x * CEL, y0: (y - alto) * CEL, y1: y * CEL };
    }
  }
}

// un mapa dibujado con letras: cada carácter es un cuadrado de `lado` casillas y cada letra dice qué sala es (`letras`: letra → { nombre,
// suelo, pared }); el espacio y # son muro. Sale la lista de salas en rectángulos (el mayor que quepa cada vez), con ids seguidos.
function salasDePlano(plano, letras, lado = 2) {
  const filas = plano.split('\n').filter(f => f.length), H = filas.length, W = Math.max(...filas.map(f => f.length));
  const en = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? '#' : filas[j][i] || '#'), hecho = new Uint8Array(W * H), salas = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const L = en(i, j); if (L === '#' || L === ' ' || hecho[j * W + i] || !letras[L]) continue;
    let w = 1; while (en(i + w, j) === L && !hecho[j * W + i + w]) w++;
    let h = 1; while (j + h < H && [...Array(w).keys()].every(k => en(i + k, j + h) === L && !hecho[(j + h) * W + i + k])) h++;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) hecho[(j + b) * W + i + a] = 1;
    const n = salas.filter(s => s.letra === L).length + 1, d = letras[L];
    salas.push({ id: L + n, letra: L, nombre: d.nombre, x: i * lado, y: j * lado, w: w * lado, h: h * lado, suelo: d.suelo, pared: d.pared });
  }
  return salas;
}

// la lista de muebles de un mapa, escrita cómoda: pon('mesa', x, y, { v: 1 }) con x el centro e y la base (lo más cercano a la cámara)
function listaMuebles(f) { const lista = []; f((t, x, y, extra) => lista.push({ t, x, y, ...extra })); return lista; }

;
// Fans of Rouflage · MAPA 1, LA ESTACIÓN DE MICROBLIZZ: una cuadrícula de 84 × 60 casillas de 20. Aquí están las salas, los pasos
// entre ellas, los muebles y los carteles; de esto salen la rejilla (dónde se pisa) y las paredes que se ven de frente.
// Para cambiar el mapa basta con tocar estas listas: todo lo demás se calcula solo (mapa-datos.js).
'use strict';

defineMapa({
  id: 'estacion', nombre: 'La estación', lema: 'Oficinas, cafetería y almacén: el clásico.', ancho: 84, alto: 60,
  espera: 'rrhh', plaza: 'cafeteria',
  musica: { taller: 'rfTaller', caza: 'rfCaza', recta: 'rfRecta' },      // sus temas (musica.js)

  // salas: x, y, w, h en casillas; `suelo` y `pared` dicen con qué dibujo se pintan (suelos.js y paredes.js)
  salas: [
    { id: 'oficinas', nombre: 'Oficinas', x: 2, y: 5, w: 24, h: 22, suelo: 'moqueta', pared: 'rayas' },
    { id: 'cafeteria', nombre: 'Cafetería', x: 29, y: 5, w: 26, h: 24, suelo: 'damero', pared: 'azulejo' },
    { id: 'nube', nombre: 'La Nube', x: 58, y: 5, w: 24, h: 20, suelo: 'placas', pared: 'racks' },
    { id: 'pasillo', nombre: 'Pasillo', x: 20, y: 35, w: 44, h: 6, suelo: 'flechas', pared: 'ventanas' },
    { id: 'rrhh', nombre: 'Recursos Humanos', x: 2, y: 35, w: 14, h: 22, suelo: 'rombos', pared: 'madera' },
    { id: 'almacen', nombre: 'Almacén', x: 67, y: 31, w: 15, h: 26, suelo: 'hormigon', pared: 'chapa' },
    { id: 'archivo', nombre: 'Juegos cerrados', x: 20, y: 46, w: 44, h: 11, suelo: 'hexagonos', pared: 'piedra' },
  ],
  // pasos entre salas (también en casillas)
  pasos: [
    { id: 'p-of-caf', x: 26, y: 13, w: 3, h: 4 },
    { id: 'p-caf-nube', x: 55, y: 12, w: 3, h: 4 },
    { id: 'p-of-pas', x: 21, y: 27, w: 4, h: 8 },
    { id: 'p-caf-pas', x: 40, y: 29, w: 4, h: 6 },
    { id: 'p-rrhh', x: 16, y: 35, w: 4, h: 4 },
    { id: 'p-pas-alm', x: 64, y: 35, w: 3, h: 4 },
    { id: 'p-nube-alm', x: 72, y: 25, w: 4, h: 6 },
    { id: 'p-pas-arch1', x: 30, y: 41, w: 4, h: 5 },
    { id: 'p-pas-arch2', x: 50, y: 41, w: 4, h: 5 },
  ],
  // la barrera de Recursos Humanos (en píxeles)
  puerta: { x: 320, y: 700, w: 80, h: 80 },

  /* ---------- muebles: tipo, x (centro) e y (la base, lo más cercano a la cámara), en píxeles. Los dibujos y las medidas, en muebles.js ---------- */
  muebles: listaMuebles(pon => {
    // Cafetería (580..1100 × 100..580): máquinas y la barra de Lola pegadas a la pared de arriba, mesas alrededor del emblema
    pon('expendedora', 628, 122, { v: 0 }); pon('expendedora', 676, 122, { v: 1 }); pon('barra', 900, 128); pon('fuente', 1066, 116);
    pon('mesa', 690, 250); pon('mesa', 980, 236); pon('mesa', 680, 436); pon('mesa', 1000, 430); pon('mesa', 840, 204);
    pon('planta', 600, 568); pon('planta', 1080, 568); pon('papelera', 1010, 114); pon('extintor', 760, 108);
    // Oficinas (40..520 × 100..540): dos filas de mesas con su silla, archivadores, fotocopiadora y el cartón del Empleado del Mes
    pon('archivador', 64, 120); pon('archivador', 102, 120); pon('maniqui', 196, 108); pon('fuente', 300, 116); pon('fotocopiadora', 462, 130);
    for (const [x, y] of [[120, 236], [246, 236], [372, 236], [120, 396], [246, 396], [372, 396]]) { pon('escritorio', x, y, { v: (x + y) % 3 }); pon('silla', x + 4, y + 28); }
    pon('planta', 58, 528); pon('papelera', 440, 250); pon('banco', 250, 524); pon('planta', 500, 420);
    // La Nube (1160..1640 × 100..500): torres de servidores en la pared y bloques bajos en dos filas
    for (const x of [1206, 1250, 1294, 1500, 1544, 1588]) pon('rack', x, 122, { v: x % 3 });
    for (const [x, y] of [[1262, 268], [1344, 268], [1462, 268], [1544, 268], [1262, 404], [1344, 404], [1560, 404]]) pon('servidor', x, y, { v: (x >> 3) % 3 });
    pon('bidon', 1612, 486, { v: 1 }); pon('bidon', 1186, 474, { v: 1 }); pon('cono', 1404, 336); pon('extintor', 1340, 108); pon('bidon', 1472, 118, { v: 1 });
    // Pasillo (400..1280 × 700..820)
    pon('banco', 664, 720); pon('planta', 774, 716); pon('extintor', 900, 708); pon('papelera', 1044, 712); pon('expendedora', 1172, 722, { v: 2 }); pon('maniqui', 1236, 708);
    pon('planta', 452, 816); pon('cono', 852, 812); pon('bidon', 1250, 814, { v: 0 });
    // Recursos Humanos (40..320 × 700..1140)
    pon('archivador', 64, 720); pon('archivador', 102, 720); pon('mesajefe', 170, 880); pon('silla', 170, 836);
    pon('banco', 96, 1128); pon('banco', 250, 1128); pon('planta', 300, 1010); pon('planta', 60, 1010); pon('papelera', 250, 884);
    // Almacén (1340..1640 × 620..1140): estanterías, cajas de juegos cancelados, bidones y la carretilla
    pon('estanteria', 1388, 642); pon('caja', 1612, 652, { v: 1 }); pon('bidon', 1564, 640, { v: 2 });
    pon('caja', 1404, 868, { v: 0 }); pon('caja', 1452, 874, { v: 1 }); pon('caja', 1602, 770, { v: 2 }); pon('caja', 1606, 812, { v: 0 }); pon('caja', 1380, 1000, { v: 1 });
    pon('caja', 1430, 1030, { v: 2 }); pon('caja', 1596, 1010, { v: 0 }); pon('caja', 1560, 1108, { v: 1 }); pon('carretilla', 1500, 940);
    pon('bidon', 1618, 900, { v: 0 }); pon('bidon', 1362, 1124, { v: 0 }); pon('bidon', 1392, 1130, { v: 2 }); pon('cono', 1470, 720); pon('cono', 1530, 1050);
    // Juegos cerrados (400..1280 × 920..1140): vitrinas con cartuchos y lápidas de los juegos que cerró Microblizz
    for (const x of [470, 770, 850, 930, 1210]) pon('vitrina', x, 1004, { v: (x >> 4) % 4 });
    [[452, 1104], [530, 1118], [748, 1110], [900, 1122], [1140, 1108], [1226, 1122]].forEach(([x, y], i) => pon('lapida', x, y, { v: i }));
    pon('banco', 630, 1128); pon('planta', 420, 942); pon('planta', 1262, 942); pon('extintor', 560, 928);
  }),

  /* ---------- carteles en las paredes de frente: tipo, x (centro) e y (centro), en píxeles ---------- */
  carteles: [
    // Oficinas (pared 40..100)
    { t: 'poster', x: 256, y: 68, color: '#ffcb3d', l1: 'EMPLEADO DEL MES', l2: 'NADIE' },
    { t: 'reloj', x: 150, y: 64 },
    { t: 'poster', x: 404, y: 68, color: '#7cf0ff', l1: 'TRABAJA MÁS', l2: 'COBRA MENOS' },
    // Cafetería
    { t: 'rotulo', x: 906, y: 56, w: 124, color: '#ff7a1a', l1: 'CAFÉ LOLA' },
    { t: 'poster', x: 760, y: 66, color: '#ff7ad8', l1: 'HOY NO HAY', l2: 'DESCANSO' },
    { t: 'poster', x: 1010, y: 66, color: '#7ee04a', l1: 'SONRÍE', l2: 'TE GRABAMOS' },
    // La Nube
    { t: 'rotulo', x: 1398, y: 62, w: 124, color: '#39d5e8', l1: 'LA NUBE', nube: true },
    // Pasillo (pared 640..700): señales y ventanas al espacio
    { t: 'flecha', x: 554, y: 666, color: '#ff4b5c', l1: 'RR. HH.', izq: true },
    { t: 'ventana', x: 664, y: 668, v: 1 }, { t: 'ventana', x: 980, y: 668, v: 2 },
    { t: 'flecha', x: 1092, y: 666, color: '#f2c230', l1: 'ALMACÉN' },
    // Recursos Humanos
    { t: 'rotulo', x: 218, y: 664, w: 186, color: '#ff4b5c', l1: 'RECURSOS HUMANOS' },
    // Almacén (pared 560..620)
    { t: 'poster', x: 1566, y: 586, color: '#f2c230', l1: 'JUEGOS', l2: 'CANCELADOS' },
    // Juegos cerrados (pared 860..920)
    { t: 'placa', x: 840, y: 886, w: 250, l1: 'AQUÍ YACEN TUS JUEGOS FAVORITOS' },
    { t: 'poster', x: 486, y: 888, color: '#cdb9ea', l1: 'SERVIDORES', l2: 'APAGADOS' },
    { t: 'poster', x: 1190, y: 888, color: '#cdb9ea', l1: 'EL DLC', l2: 'NUNCA LLEGÓ' },
  ],
  // manchas y trastos pintados en el suelo (no se chocan con nada): x, y, tipo
  pegatinas: [
    [706, 300, 'cafe'], [1012, 482, 'cafe'], [938, 150, 'cafe'], [612, 196, 'papel'],
    [182, 300, 'papel'], [312, 452, 'papel'], [420, 180, 'cafe'], [90, 450, 'papel'], [470, 330, 'papel'],
    [640, 770, 'tiza'], [1104, 760, 'papel'], [246, 800, 'papel'], [86, 1060, 'cafe'],
    [690, 1050, 'papel'], [1060, 1016, 'flor'], [1100, 1100, 'flor'], [596, 1010, 'flor'],
  ],
  // lo que pone en las lápidas de los juegos cerrados (dos líneas)
  epitafios: [['AQUÍ YACE', 'UN MMO'], ['CERRADO', 'POR RECORTES'], ['R.I.P.', 'VERSIÓN 1.0'], ['DESCANSE', 'EN PARCHE'], ['FALTABA', 'UN PASE'], ['R.I.P.', 'MODO HISTORIA']],

  // dónde sale cada uno al empezar
  salidaCamaleones: [[840, 348], [786, 372], [896, 372], [812, 316], [868, 316], [840, 400]],
  salidaCazadores: [[130, 960], [220, 960]],
});

;
// Fans of Rouflage (prototipo) · LOS SUELOS: un dibujo geométrico por sala, con «ruido» (baldosas gastadas, manchas, rejillas) para
// que camuflarse tenga gracia. Todo va alineado a la cuadrícula del mundo y usa azar repetible: el mapa se pinta varias veces
// (en pantalla, para leer colores y ampliado al pintarse) y tiene que salir siempre igual. Cada dibujo recibe la zona y el trozo
// que hay que pintar (R), y solo recorre las baldosas de ese trozo.
'use strict';

// de qué baldosa a qué baldosa (de lado T) hay que pintar: [i0, i1, j0, j1]
function rango(z, R, T) {
  return [Math.floor(Math.max(z.px, R.x0) / T), Math.ceil(Math.min(z.px + z.pw, R.x1) / T), Math.floor(Math.max(z.py, R.y0) / T), Math.ceil(Math.min(z.py + z.ph, R.y1) / T)];
}
// franjas de peligro (amarillo y azul oscuro en diagonal) dentro de un rectángulo
function peligro(c, x, y, w, h, paso = 20) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#f2c230'; c.fillRect(x, y, w, h);
  c.fillStyle = '#262b4a';
  const k0 = Math.floor((x - y - h) / paso) - 1, k1 = Math.ceil((x + w - y) / paso) + 1;
  for (let k = k0; k <= k1; k++) if (k & 1) { const b = k * paso; c.beginPath(); c.moveTo(b + y, y); c.lineTo(b + paso + y, y); c.lineTo(b + paso + y + h, y + h); c.lineTo(b + y + h, y + h); c.closePath(); c.fill(); }
  c.restore();
}
// una mancha irregular (aceite, café): varios óvalos pegados
function mancha(c, x, y, r, color, s) {
  c.fillStyle = color;
  for (let k = 0; k < 5; k++) { const a = hash2(k, s, 3) * TAU, d = hash2(k, s, 4) * r * 0.6, q = r * (0.45 + hash2(k, s, 5) * 0.5); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, q, q * 0.7, a, 0, TAU); c.fill(); }
}

const SUELOS = {
  // Cafetería: damero de baldosas de 40 con alguna gastada y el emblema de Microblizz en el centro
  damero(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 11);
      let col = (i + j) & 1 ? '#5fb7a6' : '#f1e6cc';
      if (h < 0.1) col = tono(col, -0.09); else if (h > 0.93) col = tono(col, 0.22);
      c.fillStyle = col; c.fillRect(i * 40, j * 40, 40, 40);
      if (h > 0.4 && h < 0.46) { c.fillStyle = 'rgba(32,16,44,0.16)'; c.fillRect(i * 40 + 6, j * 40 + 6, 9, 9); }      // una esquina desconchada
    }
    c.strokeStyle = 'rgba(32,16,44,0.2)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); }
    for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
    // el emblema: aro, las siglas y cuatro ventanitas
    const ex = z.px + z.pw / 2, ey = z.py + z.ph / 2 + 20;
    forma(c, ovalo(ex, ey, 76, 76), '#2c5f8a', 3);
    forma(c, ovalo(ex, ey, 62, 62), '#f1e6cc', 2.5);
    c.fillStyle = '#3a7de0'; for (const [dx, dy] of [[-26, -26], [2, -26], [-26, 2], [2, 2]]) c.fillRect(ex + dx, ey + dy, 24, 24);
    c.fillStyle = '#1d3f8a'; c.fillRect(ex + 2, ey + 2, 24, 24);
    c.strokeStyle = OL; c.lineWidth = 2.5; for (const [dx, dy] of [[-26, -26], [2, -26], [-26, 2], [2, 2]]) c.strokeRect(ex + dx, ey + dy, 24, 24);
    c.save(); c.translate(ex, ey);
    const letras = 'MICROBLIZZ · MICROBLIZZ · ';
    c.font = '11px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f1e6cc';
    for (let k = 0; k < letras.length; k++) { c.save(); c.rotate((k / letras.length) * TAU); c.fillText(letras[k], 0, -68.5); c.restore(); }
    c.restore();
  },

  // Oficinas: moqueta de rombos (dos azules sobre el fondo) con rayitas claras en diagonal
  moqueta(c, z, R) {
    c.fillStyle = '#4d5f93'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) {
      const x = i * 40 + 20, y = j * 40 + 20, h = hash2(i, j, 21);
      c.fillStyle = (i + j) & 1 ? (h < 0.12 ? '#6f84c2' : '#6176b2') : (h < 0.12 ? '#34416f' : '#3d4b80');
      c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 20, y); c.lineTo(x, y + 20); c.lineTo(x - 20, y); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(200,214,255,0.3)'; c.lineWidth = 1.5; c.beginPath();
    for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) { const x = i * 40, y = j * 40; c.moveTo(x + 10, y + 10); c.lineTo(x + 30, y + 30); c.moveTo(x + 30, y + 10); c.lineTo(x + 10, y + 30); }
    c.stroke();
    c.fillStyle = '#e9c46a'; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) c.fillRect(i * 40 - 2, j * 40 - 2, 4, 4);
  },

  // La Nube: chapa oscura en triángulos de dos tonos (un molinillo), con remaches, tiras de luz, rejillas y dos pasillos de franjas de peligro
  placas(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40), A = '#293152', B = '#3d4975';
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const x = i * 40, y = j * 40, h = hash2(i, j, 31), gira = (i + j) & 1;
      c.fillStyle = A; c.fillRect(x, y, 40, 40);
      c.fillStyle = h < 0.12 ? '#4a5788' : B;
      c.beginPath(); if (gira) { c.moveTo(x, y); c.lineTo(x + 40, y); c.lineTo(x, y + 40); } else { c.moveTo(x, y); c.lineTo(x + 40, y); c.lineTo(x + 40, y + 40); } c.closePath(); c.fill();
      if (h > 0.9) {   // una rejilla
        forma(c, caja(x + 4, y + 6, 32, 28, 3), '#161a30', 2.5);
        c.strokeStyle = '#5a6699'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(x + 9, y + 13 + k * 7); c.lineTo(x + 31, y + 13 + k * 7); } c.stroke();
      } else if (h > 0.5 && h < 0.53) mancha(c, x + 20, y + 22, 20, 'rgba(12,10,28,0.45)', i * 7 + j);
    }
    c.strokeStyle = '#1a1f38'; c.lineWidth = 2; c.beginPath();
    for (let i = i0; i <= i1; i++) if (i % 2 === 0) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); }
    for (let j = j0; j <= j1; j++) if (j % 2 === 0) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
    c.fillStyle = '#5a6699'; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i % 2 === 0 && j % 2 === 0) { c.beginPath(); c.arc(i * 40, j * 40, 2.6, 0, TAU); c.fill(); }
    // tiras de luz cada cuatro baldosas
    for (let j = j0; j <= j1; j++) if (j % 4 === 2) {
      c.fillStyle = '#12162b'; c.fillRect(z.px, j * 40 - 4.5, z.pw, 9);
      c.fillStyle = '#39d5e8'; for (let x = Math.floor(Math.max(z.px, R.x0) / 24) * 24; x < Math.min(z.px + z.pw, R.x1); x += 24) c.fillRect(x + 4, j * 40 - 2, 16, 4);
    }
    // los pasillos marcados: uno a lo ancho y otro a lo alto
    peligro(c, z.px, z.py + 196, z.pw, 24); peligro(c, z.px + 296, z.py, 24, z.ph);
    c.strokeStyle = OL; c.lineWidth = 2; c.strokeRect(z.px - 2, z.py + 196, z.pw + 4, 24); c.strokeRect(z.px + 296, z.py - 2, 24, z.ph + 4);
  },

  // Pasillo: dos carriles de flechas (uno hacia cada lado), raya naranja en medio y bordes oscuros
  flechas(c, z, R) {
    c.fillStyle = '#cfc9e6'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1] = rango(z, R, 40), my = z.py + z.ph / 2, alto = z.ph / 2 - 12;
    for (let i = i0 - 1; i <= i1; i++) {
      const x = i * 40, h = hash2(i, 0, 41);
      c.fillStyle = h < 0.15 ? '#9790bd' : '#aaa3cc';
      // arriba, hacia la derecha; abajo, hacia la izquierda
      c.beginPath(); c.moveTo(x, z.py + 8); c.lineTo(x + 12, z.py + 8); c.lineTo(x + 30, z.py + 8 + alto / 2); c.lineTo(x + 12, z.py + 8 + alto); c.lineTo(x, z.py + 8 + alto); c.lineTo(x + 18, z.py + 8 + alto / 2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + 30, my + 4); c.lineTo(x + 18, my + 4); c.lineTo(x, my + 4 + alto / 2); c.lineTo(x + 18, my + 4 + alto); c.lineTo(x + 30, my + 4 + alto); c.lineTo(x + 12, my + 4 + alto / 2); c.closePath(); c.fill();
    }
    c.fillStyle = '#ff9a3c'; for (let i = i0 - 1; i <= i1; i++) c.fillRect(i * 40 + 6, my - 2.5, 22, 5);
    c.fillStyle = '#8e86b5'; c.fillRect(z.px, z.py, z.pw, 5); c.fillRect(z.px, z.py + z.ph - 5, z.pw, 5);
  },

  // Recursos Humanos: alfombra granate en zigzag de dos tonos, con una raya dorada, y el sello de DESPEDIDO en el suelo
  rombos(c, z, R) {
    c.fillStyle = '#8d3a54'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1] = rango(z, R, 40), j0 = Math.floor(Math.max(z.py, R.y0) / 30) - 1, j1 = Math.ceil(Math.min(z.py + z.ph, R.y1) / 30) + 1;
    for (let j = j0; j <= j1; j++) {
      if (j & 1) continue;
      const y = j * 30;
      c.fillStyle = '#63213a'; c.beginPath(); c.moveTo((i0 - 1) * 40, y);
      for (let i = i0 - 1; i <= i1; i++) { c.lineTo(i * 40 + 20, y + 12); c.lineTo(i * 40 + 40, y); }
      for (let i = i1; i >= i0 - 1; i--) { c.lineTo(i * 40 + 40, y + 30); c.lineTo(i * 40 + 20, y + 42); c.lineTo(i * 40, y + 30); }
      c.closePath(); c.fill();
      if (j % 4 === 0) { c.strokeStyle = '#e3b55a'; c.lineWidth = 2; c.beginPath(); c.moveTo((i0 - 1) * 40, y + 15); for (let i = i0 - 1; i <= i1; i++) { c.lineTo(i * 40 + 20, y + 27); c.lineTo(i * 40 + 40, y + 15); } c.stroke(); }
    }
    // el sello, torcido, en mitad de la sala
    c.save(); c.translate(z.px + z.pw / 2, z.py + z.ph * 0.66); c.rotate(-0.2);
    c.strokeStyle = '#f6d7d0'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 84, 50, 0, 0, TAU); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 74, 41, 0, 0, TAU); c.stroke();
    rotulo(c, tr('DESPEDIDO'), 0, 2, 25, '#f6d7d0');
    c.restore();
  },

  // Almacén: hormigón con losas, motas, rayas amarillas de carga, un paso de cebra y manchas de aceite
  hormigon(c, z, R) {
    c.fillStyle = '#6f6e6a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    // losas de 60 × 40 a matajunta, cada una de un gris (claro, medio u oscuro), con sus motas
    const j0 = Math.floor(Math.max(z.py, R.y0) / 40), j1 = Math.ceil(Math.min(z.py + z.ph, R.y1) / 40);
    for (let j = j0; j < j1; j++) {
      const corre = j & 1 ? 30 : 0, i0 = Math.floor((Math.max(z.px, R.x0) - corre) / 60), i1 = Math.ceil((Math.min(z.px + z.pw, R.x1) - corre) / 60);
      for (let i = i0; i < i1; i++) {
        const x = i * 60 + corre, y = j * 40, h = hash2(i, j, 51);
        c.fillStyle = h < 0.42 ? '#a3a29d' : h < 0.78 ? '#87867f' : '#b9b8b2'; c.fillRect(x + 1, y + 1, 58, 38);
        c.fillStyle = h < 0.42 ? '#8f8e89' : '#9d9c96';
        for (let k = 0; k < 4; k++) c.fillRect(x + 4 + Math.floor(hash2(i * 9 + k, j, 52) * 50), y + 4 + Math.floor(hash2(i * 9 + k, j, 53) * 30), 3, 3);
      }
    }
    // zona de carga: marco amarillo con franjas en dos esquinas y un paso de cebra hacia la puerta
    c.strokeStyle = '#f2c230'; c.lineWidth = 7; c.strokeRect(z.px + 70, z.py + 190, z.pw - 110, z.ph - 290);
    peligro(c, z.px + 150, z.py + 170, 100, 20, 16); peligro(c, z.px + 110, z.py + z.ph - 110, 20, 60, 16);
    c.fillStyle = '#eceae2'; for (let k = 0; k < 4; k++) c.fillRect(z.px + 6, z.py + 86 + k * 18, 52, 9);
    // la flecha grande que señala la salida de arriba
    c.fillStyle = '#f2c230'; c.beginPath(); const ax = z.px + 140, ay = z.py + 60;
    c.moveTo(ax, ay - 34); c.lineTo(ax + 26, ay - 2); c.lineTo(ax + 10, ay - 2); c.lineTo(ax + 10, ay + 34); c.lineTo(ax - 10, ay + 34); c.lineTo(ax - 10, ay - 2); c.lineTo(ax - 26, ay - 2); c.closePath(); c.fill();
    mancha(c, z.px + 210, z.py + 330, 26, 'rgba(40,36,52,0.5)', 5); mancha(c, z.px + 96, z.py + 448, 18, 'rgba(40,36,52,0.42)', 9); mancha(c, z.px + 236, z.py + 106, 15, 'rgba(40,36,52,0.4)', 13);
  },

  // Juegos cerrados: mosaico de hexágonos en tres verdes, con alguno cubierto de musgo o rajado
  hexagonos(c, z, R) {
    c.fillStyle = '#27443a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const RX = 14, DX = RX * Math.sqrt(3), DY = RX * 1.5;
    const j0 = Math.floor(Math.max(z.py, R.y0) / DY) - 1, j1 = Math.ceil(Math.min(z.py + z.ph, R.y1) / DY) + 1;
    const i0 = Math.floor(Math.max(z.px, R.x0) / DX) - 1, i1 = Math.ceil(Math.min(z.px + z.pw, R.x1) / DX) + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i * DX + (j & 1 ? DX / 2 : 0), y = j * DY, h = hash2(i, j, 61);
      c.fillStyle = h < 0.06 ? '#86a95c' : h < 0.1 ? '#2b4a40' : h < 0.42 ? '#3f6f5f' : h < 0.74 ? '#4b8572' : '#356052';
      c.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + Math.PI / 6; c.lineTo(x + Math.cos(a) * (RX - 1.2), y + Math.sin(a) * (RX - 1.2)); }
      c.closePath(); c.fill();
      if (h > 0.1 && h < 0.14) raya(c, [x - 6, y - 5, x - 1, y, x - 4, y + 6], '#27443a', 1.5);   // una raja
    }
  },

  // Pasos entre salas: chapa con remaches y franjas de peligro en las dos bocas
  umbral(c, z) {
    c.fillStyle = '#757b9c'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const horizontal = celdaEn(z.px - 4, z.py + z.ph / 2) === SUELO || celdaEn(z.px + z.pw + 4, z.py + z.ph / 2) === SUELO;
    c.strokeStyle = '#5a6083'; c.lineWidth = 2; c.beginPath();
    if (horizontal) for (let y = z.py + 20; y < z.py + z.ph; y += 20) { c.moveTo(z.px, y); c.lineTo(z.px + z.pw, y); }
    else for (let x = z.px + 20; x < z.px + z.pw; x += 20) { c.moveTo(x, z.py); c.lineTo(x, z.py + z.ph); }
    c.stroke();
    if (horizontal) { peligro(c, z.px, z.py, 10, z.ph, 14); peligro(c, z.px + z.pw - 10, z.py, 10, z.ph, 14); }
    else { peligro(c, z.px, z.py, z.pw, 10, 14); peligro(c, z.px, z.py + z.ph - 10, z.pw, 10, 14); }
  },
};

// manchas y trastos pintados en el suelo (no se chocan con nada): la lista (x, y, tipo) la trae cada mapa (PEGATINAS)
const PEGATINAS_EXTRA = {};   // tipos de pegatina de otros mapas (dibujo-backrooms.js): tipo → f(c, x, y, s)
function pintaPegatina(c, x, y, tipo, s) {
  if (PEGATINAS_EXTRA[tipo]) { PEGATINAS_EXTRA[tipo](c, x, y, s); return; }
  if (tipo === 'cafe') { mancha(c, x, y, 13, 'rgba(92,52,24,0.45)', s); c.strokeStyle = 'rgba(92,52,24,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 14, y - 8, 7, 0, TAU); c.stroke(); }
  else if (tipo === 'papel') {
    c.save(); c.translate(x, y); c.rotate(hash2(s, 1, 71) * 3 - 1.5);
    forma(c, caja(-9, -12, 18, 24, 1), '#f4f1e6', 1.5);
    c.strokeStyle = 'rgba(32,16,44,0.35)'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-6, -7 + k * 4.5); c.lineTo(k === 3 ? 1 : 6, -7 + k * 4.5); } c.stroke();
    c.restore();
  } else if (tipo === 'tiza') {   // la silueta de tiza del último despedido
    c.save(); c.translate(x, y); c.rotate(-0.5);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.5; c.setLineDash([7, 4]); c.beginPath(); trazaAlubia(c); c.stroke(); c.setLineDash([]);
    c.restore();
  } else if (tipo === 'flor') {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; punto(c, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.4, '#f3dfe8'); }
    punto(c, x, y, 2.6, '#f2c230');
  }
}

;
// Fans of Rouflage (prototipo) · LAS PAREDES: el muro visto desde arriba, las paredes que se ven de frente (cada sala con su papel
// pintado: delante de ellas también se puede uno camuflar) y los carteles. Igual que los suelos, todo sale idéntico cada vez.
'use strict';

const COLOR_MURO = '#191430', COLOR_CANTO = '#3d3668';

// el muro: base oscura con chapas y, alrededor de todo lo que no es muro, el canto claro con su contorno
function pintaMuro(c, R) {
  c.fillStyle = MAPA_ACT.muro || COLOR_MURO; c.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
  c.strokeStyle = 'rgba(255,255,255,0.035)'; c.lineWidth = 2; c.beginPath();
  for (let x = Math.floor(R.x0 / 60) * 60; x <= R.x1; x += 60) { c.moveTo(x, R.y0); c.lineTo(x, R.y1); }
  for (let y = Math.floor(R.y0 / 60) * 60; y <= R.y1; y += 60) { c.moveTo(R.x0, y); c.lineTo(R.x1, y); }
  c.stroke();
  const i0 = Math.max(0, Math.floor(R.x0 / CEL) - 1), i1 = Math.min(MW - 1, Math.ceil(R.x1 / CEL)), j0 = Math.max(0, Math.floor(R.y0 / CEL) - 1), j1 = Math.min(MH - 1, Math.ceil(R.y1 / CEL));
  for (const [crece, color] of [[10, OL], [7, MAPA_ACT.canto || COLOR_CANTO]]) {
    c.fillStyle = color;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (GRID[j * MW + i] !== VACIO) c.fillRect(i * CEL - crece, j * CEL - crece, CEL + crece * 2, CEL + crece * 2);
  }
}

// las rayas oscuras donde el suelo toca el muro, y la sombra que la pared de frente echa sobre el suelo
function pintaBordes(c, R) {
  const i0 = Math.max(0, Math.floor(R.x0 / CEL) - 1), i1 = Math.min(MW - 1, Math.ceil(R.x1 / CEL)), j0 = Math.max(0, Math.floor(R.y0 / CEL) - 1), j1 = Math.min(MH - 1, Math.ceil(R.y1 / CEL));
  const en = (i, j) => (i < 0 || j < 0 || i >= MW || j >= MH ? VACIO : GRID[j * MW + i]);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    if (en(i, j) !== SUELO) continue;
    const x = i * CEL, y = j * CEL;
    if (en(i, j - 1) === CARA) { const g = c.createLinearGradient(0, y, 0, y + 12); g.addColorStop(0, 'rgba(24,12,40,0.34)'); g.addColorStop(1, 'rgba(24,12,40,0)'); c.fillStyle = g; c.fillRect(x, y, CEL, 12); }
    c.fillStyle = 'rgba(24,12,40,0.16)';
    if (en(i - 1, j) !== SUELO) c.fillRect(x, y, 5, CEL);
    if (en(i + 1, j) !== SUELO) c.fillRect(x + CEL - 5, y, 5, CEL);
  }
  c.strokeStyle = OL; c.lineWidth = 3; c.lineCap = 'square'; c.beginPath();
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const t = en(i, j); if (t === VACIO) continue;
    const x = i * CEL, y = j * CEL;
    if (en(i - 1, j) === VACIO) { c.moveTo(x, y); c.lineTo(x, y + CEL); }
    if (en(i + 1, j) === VACIO) { c.moveTo(x + CEL, y); c.lineTo(x + CEL, y + CEL); }
    if (en(i, j + 1) === VACIO) { c.moveTo(x, y + CEL); c.lineTo(x + CEL, y + CEL); }
    if (en(i, j - 1) === VACIO) { c.moveTo(x, y); c.lineTo(x + CEL, y); }
    // el costado de una pared de frente que da a un suelo (el marco de una puerta)
    if (t === CARA && en(i - 1, j) === SUELO) { c.moveTo(x, y); c.lineTo(x, y + CEL); }
    if (t === CARA && en(i + 1, j) === SUELO) { c.moveTo(x + CEL, y); c.lineTo(x + CEL, y + CEL); }
  }
  c.stroke(); c.lineCap = 'butt';
}

// el papel de cada pared: recibe el tramo { x0, x1, y0, y1 } ya recortado
const PAPELES = {
  // Oficinas: rayas verticales crema y salmón, con zócalo
  rayas(c, t) {
    for (let x = Math.floor(t.x0 / 20) * 20; x < t.x1; x += 20) { c.fillStyle = (x / 20) & 1 ? '#d9937c' : '#eadfc8'; c.fillRect(x, t.y0, 20, t.y1 - t.y0); }
    c.fillStyle = '#fff6ea'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, 4);
    c.fillStyle = '#7a4b3e'; c.fillRect(t.x0, t.y1 - 9, t.x1 - t.x0, 9); c.fillStyle = '#9a6453'; c.fillRect(t.x0, t.y1 - 9, t.x1 - t.x0, 3);
  },
  // Cafetería: azulejo blanco con una cenefa verde
  azulejo(c, t) {
    c.fillStyle = '#e3f3ec'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.strokeStyle = '#b4d6c9'; c.lineWidth = 1.5; c.beginPath();
    for (let x = Math.floor(t.x0 / 20) * 20; x <= t.x1; x += 20) { c.moveTo(x, t.y0); c.lineTo(x, t.y1); }
    for (let y = t.y1; y >= t.y0; y -= 20) { c.moveTo(t.x0, y); c.lineTo(t.x1, y); }
    c.stroke();
    c.fillStyle = '#5fb7a6'; c.fillRect(t.x0, t.y1 - 31, t.x1 - t.x0, 11);
    c.fillStyle = '#f1e6cc'; for (let x = Math.floor(t.x0 / 20) * 20; x < t.x1; x += 20) { c.beginPath(); c.moveTo(x + 10, t.y1 - 30); c.lineTo(x + 15, t.y1 - 25.5); c.lineTo(x + 10, t.y1 - 21); c.lineTo(x + 5, t.y1 - 25.5); c.closePath(); c.fill(); }
    c.fillStyle = '#3f8d7f'; c.fillRect(t.x0, t.y1 - 7, t.x1 - t.x0, 7);
  },
  // La Nube: panel oscuro lleno de lucecitas
  racks(c, t) {
    c.fillStyle = '#20264a'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let x = Math.floor(t.x0 / 10) * 10; x < t.x1; x += 10) for (let y = t.y0 + 9; y < t.y1 - 12; y += 8) {
      const h = hash2(x, y, 81);
      c.fillStyle = h < 0.16 ? '#59e07a' : h < 0.3 ? '#39d5e8' : h < 0.35 ? '#ff4b5c' : '#2f3766'; c.fillRect(x + 3, y, 4, 3);
    }
    c.fillStyle = '#12162b'; for (let x = Math.ceil(t.x0 / 60) * 60; x < t.x1; x += 60) c.fillRect(x - 1.5, t.y0, 3, t.y1 - t.y0);
    c.fillStyle = '#39d5e8'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 3); c.fillStyle = '#12162b'; c.fillRect(t.x0, t.y1 - 3, t.x1 - t.x0, 3);
  },
  // Pasillo: chapa con remaches (las ventanas al espacio se cuelgan como carteles)
  ventanas(c, t) {
    c.fillStyle = '#5b5f84'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = '#6d7199'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, 6);
    c.fillStyle = '#4c5075'; for (let x = Math.ceil(t.x0 / 80) * 80; x < t.x1; x += 80) c.fillRect(x - 1.5, t.y0, 3, t.y1 - t.y0);
    c.fillStyle = '#8e93bd'; for (let x = Math.floor(t.x0 / 20) * 20 + 10; x < t.x1; x += 20) { c.fillRect(x - 1.5, t.y0 + 10, 3, 3); c.fillRect(x - 1.5, t.y1 - 16, 3, 3); }
    c.fillStyle = '#3d4063'; c.fillRect(t.x0, t.y1 - 8, t.x1 - t.x0, 8);
  },
  // Recursos Humanos: madera a listones, con sus diplomas
  madera(c, t) {
    for (let x = Math.floor(t.x0 / 20) * 20; x < t.x1; x += 20) { c.fillStyle = hash2(x, 1, 101) > 0.5 ? '#8e5d3c' : '#7f5234'; c.fillRect(x, t.y0, 20, t.y1 - t.y0); c.fillStyle = '#5e3b24'; c.fillRect(x, t.y0, 1.5, t.y1 - t.y0); }
    c.fillStyle = '#5e3b24'; c.fillRect(t.x0, t.y1 - 8, t.x1 - t.x0, 8); c.fillStyle = '#a8744d'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, 5);
  },
  // Almacén: chapa ondulada con una franja de peligro abajo
  chapa(c, t) {
    for (let x = Math.floor(t.x0 / 10) * 10; x < t.x1; x += 10) { c.fillStyle = (x / 10) & 1 ? '#77818f' : '#8a94a3'; c.fillRect(x, t.y0, 10, t.y1 - t.y0); }
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, 4);
    peligro(c, t.x0, t.y1 - 11, t.x1 - t.x0, 11, 12);
  },
  // Juegos cerrados: sillares de piedra con musgo abajo
  piedra(c, t) {
    c.fillStyle = '#434a57'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let j = 0, y = t.y1 - 20; y > t.y0 - 20; y -= 20, j++) for (let x = Math.floor(t.x0 / 40) * 40 - (j & 1 ? 20 : 0); x < t.x1; x += 40) {
      const h = hash2(x, y, 111); c.fillStyle = h < 0.33 ? '#666e7c' : h < 0.66 ? '#5b6370' : '#727a88'; c.fillRect(x + 1.5, y + 1.5, 37, 17);
    }
    c.fillStyle = '#4b8572'; for (let x = Math.floor(t.x0 / 12) * 12; x < t.x1; x += 12) if (hash2(x, 3, 112) > 0.45) c.fillRect(x, t.y1 - 3 - hash2(x, 4, 113) * 5, 9, 9);
  },
  // el dintel de un paso entre salas: chapa oscura con una luz
  marco(c, t) {
    c.fillStyle = '#40446a'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = '#2c2f4f'; c.fillRect(t.x0, t.y1 - 12, t.x1 - t.x0, 12);
    peligro(c, t.x0, t.y1 - 22, t.x1 - t.x0, 10, 12);
    const mx = (t.x0 + t.x1) / 2, my = (t.y0 + t.y1) / 2 - 8;
    forma(c, caja(mx - 13, my - 7, 26, 14, 4), '#12162b', 2.5); punto(c, mx, my, 4, '#7ee04a');
  },
};
function pintaCaras(c, R) {
  for (const t of CARAS) {
    if (t.x1 < R.x0 || t.x0 > R.x1 || t.y1 < R.y0 || t.y0 > R.y1) continue;
    c.save(); c.beginPath(); c.rect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0); c.clip();
    PAPELES[t.zona.pared](c, t);
    c.restore();
  }
}

// un texto que se encoge hasta caber en un ancho
function rotuloJusto(c, s, x, y, tam, ancho, color, borde) {
  c.font = tam + 'px ' + LETRA_GORDA; const w = c.measureText(s).width;
  rotulo(c, s, x, y + 1, w > ancho ? tam * ancho / w : tam, color, borde);
}
const CARTELES_EXTRA = {};   // tipos de cartel de otros mapas (dibujo-residencial.js…): tipo → f(c, k)
function pintaCartel(c, k) {
  const { x, y } = k;
  if (CARTELES_EXTRA[k.t]) { CARTELES_EXTRA[k.t](c, k); return; }
  if (k.t === 'poster') {       // un cartel pequeño de dos líneas, con sus trocitos de celo
    forma(c, caja(x - 33, y - 21, 66, 42, 2), '#191430', 2.5);
    c.fillStyle = k.color; c.fillRect(x - 30, y - 18, 60, 4);
    rotuloJusto(c, tr(k.l1), x, y - 5, 10, 56, '#fff6ea'); rotuloJusto(c, tr(k.l2), x, y + 9, 12, 56, k.color);
    c.fillStyle = 'rgba(255,246,234,0.75)'; c.fillRect(x - 37, y - 24, 11, 5); c.fillRect(x + 26, y - 24, 11, 5);
  } else if (k.t === 'rotulo') {   // un letrero ancho con luz
    const w = k.w;
    forma(c, caja(x - w / 2, y - 15, w, 30, 7), '#191430', 3);
    c.strokeStyle = k.color; c.lineWidth = 2; c.beginPath(); rrPathRF(c, x - w / 2 + 4, y - 11, w - 8, 22, 4); c.stroke();
    if (k.nube) {
      for (const [dx, r] of [[-w / 2 + 20, 6], [-w / 2 + 27, 8], [-w / 2 + 35, 6]]) punto(c, x + dx, y - 1 - (r - 6), r, k.color);
      c.fillStyle = k.color; c.fillRect(x - w / 2 + 16, y, 24, 5);
      rotuloJusto(c, tr(k.l1), x + 16, y, 16, w - 58, k.color);
    } else rotuloJusto(c, tr(k.l1), x, y, 16, w - 20, k.color);
  } else if (k.t === 'flecha') {   // una señal con flecha
    const w = 96, d = k.izq ? -1 : 1;
    forma(c, caja(x - w / 2, y - 12, w, 24, 4), '#fff6ea', 2.5);
    forma(c, poli(x + d * (w / 2 - 6), y, x + d * (w / 2 - 20), y - 8, x + d * (w / 2 - 20), y + 8), k.color, 2);
    rotuloJusto(c, tr(k.l1), x - d * 8, y, 12, w - 36, OL);
  } else if (k.t === 'placa') {    // una placa de bronce
    forma(c, caja(x - k.w / 2, y - 13, k.w, 26, 3), '#b58a4c', 3);
    c.strokeStyle = '#8a6532'; c.lineWidth = 1.5; c.strokeRect(x - k.w / 2 + 4, y - 9, k.w - 8, 18);
    rotuloJusto(c, tr(k.l1), x, y, 11, k.w - 22, '#3a2a14');
    for (const dx of [-k.w / 2 + 8, k.w / 2 - 8]) punto(c, x + dx, y, 1.8, '#3a2a14');
  } else if (k.t === 'ventana') {  // una ventana al espacio: estrellas y, a veces, un planeta
    const x0 = x - 48, y0 = y - 17, v = k.v || 0;
    c.save(); c.beginPath(); rrPathRF(c, x0, y0, 96, 34, 10); c.clip();
    c.fillStyle = '#0b0a1f'; c.fillRect(x0, y0, 96, 34);
    for (let s = 0; s < 18; s++) { const r = 0.7 + hash2(s, v, 92) * 1.1; punto(c, x0 + hash2(s, v, 93) * 96, y0 + hash2(s, v, 94) * 34, r, hash2(s, v, 91) > 0.7 ? '#ffe9a8' : '#dfe6ff'); }
    if (v === 1) { punto(c, x0 + 70, y0 + 40, 22, '#3a7de0'); punto(c, x0 + 62, y0 + 34, 8, '#5fb7a6'); }
    if (v === 2) { punto(c, x0 + 24, y0 + 14, 6, '#e9c46a'); c.strokeStyle = '#f1e6cc'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x0 + 24, y0 + 14, 11, 3, -0.4, 0, TAU); c.stroke(); }
    c.restore();
    forma(c, caja(x0, y0, 96, 34, 10), null, 3); c.strokeStyle = '#8e93bd'; c.lineWidth = 2; c.beginPath(); rrPathRF(c, x0 - 3, y0 - 3, 102, 40, 12); c.stroke();
  } else if (k.t === 'reloj') {
    forma(c, ovalo(x, y, 14, 14), '#fff6ea', 3);
    raya(c, [x, y, x, y - 9], OL, 2.2); raya(c, [x, y, x + 6, y + 3], OL, 2.2); punto(c, x, y, 1.8, '#ff4b5c');
  }
}

;
// Fans of Rouflage (prototipo) · LOS MUEBLES: mesas, máquinas, cajas… dibujados con código. Cada tipo dice lo que ocupa en el suelo
// (w de ancho y d de fondo: ahí no se puede pisar) y lo que levanta (h). Se dibujan con el origen en el centro de su base y la altura
// hacia arriba (y negativa). Los que tienen `pared` son altos y van pegados a la pared de arriba, así nadie se esconde entero detrás;
// los demás son bajos a propósito: detrás de ellos siempre asoma media alubia.
'use strict';

// un cajón visto desde arriba y de frente: la tapa (de fondo d) y, debajo, el frente (de alto h)
function cajon(c, w, d, h, tapa, frente, r = 3, x = 0, y = 0) {
  forma(c, caja(x - w / 2, y - h - d, w, d + 3, r), tapa);
  forma(c, caja(x - w / 2, y - h, w, h, r), frente);
}
const LUCES = ['#59e07a', '#39d5e8', '#ff4b5c', '#f2c230'];

const TIPOS_MUEBLE = {
  mesa: { w: 64, d: 34, h: 16, pinta(c) {
    forma(c, ovalo(0, -8, 15, 6), '#3d4a70'); forma(c, caja(-5, -32, 10, 25, 2), '#4f5f86');
    forma(c, ovalo(0, -31, 33, 17), '#4f86a8'); forma(c, ovalo(0, -35, 33, 17), '#8fc6e0');
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -35, 25, 11, 0, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
    forma(c, caja(-21, -43, 19, 11, 2), '#f1e6cc', 2); forma(c, ovalo(11, -34, 5.5, 4.2), '#fff6ea', 2); punto(c, 11, -34.4, 2.8, '#7a4b2a');
  } },
  escritorio: { w: 78, d: 30, h: 22, tope: 62, pinta(c, m) {
    cajon(c, 78, 30, 22, '#d2a676', '#a87a4e');
    forma(c, caja(-33, -17, 26, 12, 2), '#8f6540', 2); forma(c, caja(7, -17, 26, 12, 2), '#8f6540', 2); raya(c, [-24, -11, -16, -11], '#e9c46a', 2.5); raya(c, [16, -11, 24, -11], '#e9c46a', 2.5);
    // el monitor (bajito), el teclado y la taza
    forma(c, caja(-3, -44, 6, 8, 1), '#3d4063', 2); forma(c, caja(-15, -61, 30, 20, 3), '#2a2f55', 2.5);
    const v = m.v || 0;
    c.fillStyle = ['#2e8bff', '#191430', '#2f7a4a'][v]; c.fillRect(-12, -58, 24, 14);
    if (v === 0) { punto(c, -5, -53, 1.6, '#fff'); punto(c, 5, -53, 1.6, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -46, 4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (v === 1) raya(c, [-10, -55, -4, -52, 1, -54, 9, -47], '#ff4b5c', 2);
    else { c.fillStyle = '#fff6ea'; c.fillRect(-9, -56, 5, 7); c.fillRect(-2, -54, 5, 7); c.fillRect(5, -52, 5, 7); }
    forma(c, caja(-14, -34, 22, 7, 1.5), '#e8e6df', 2); forma(c, ovalo(24, -36, 4.5, 3.6), '#ff7a1a', 2);
    forma(c, caja(-36, -41, 13, 16, 1), '#f4f1e6', 1.8);
  } },
  silla: { w: 22, d: 16, h: 18, pinta(c) {
    forma(c, ovalo(0, -5, 10, 4.5), '#2a2f55', 2.5); forma(c, caja(-2.5, -15, 5, 10, 1), '#3d4063', 2);
    forma(c, caja(-11, -22, 22, 9, 4), '#5a6fc0', 2.5); forma(c, caja(-10, -35, 20, 15, 5), '#6f84d6', 2.5);
  } },
  expendedora: { w: 44, d: 22, h: 54, pared: true, pinta(c, m) {
    const col = ['#e0484f', '#3a7de0', '#8b3dff'][m.v || 0];
    cajon(c, 44, 22, 54, tono(col, 0.3), col, 4);
    forma(c, caja(-17, -48, 22, 30, 2), '#12162b', 2.5);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { c.fillStyle = LUCES[(i + j * 2 + (m.v || 0)) % 4]; c.fillRect(-15 + i * 6.6, -45 + j * 9.4, 4.6, 6); }
    forma(c, caja(8, -48, 10, 20, 2), tono(col, -0.3), 2); punto(c, 13, -43, 2, '#f2c230'); c.fillStyle = OL; c.fillRect(10.5, -37, 5, 2); c.fillRect(10.5, -33, 5, 2);
    forma(c, caja(-17, -14, 35, 8, 2), '#12162b', 2.5);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-15, -46, 3, 26);
  } },
  archivador: { w: 36, d: 20, h: 44, pared: true, pinta(c) {
    cajon(c, 36, 20, 44, '#a9b6ae', '#84928b', 3);
    for (let k = 0; k < 3; k++) { forma(c, caja(-14, -41 + k * 13.4, 28, 11, 1.5), '#96a49d', 2); raya(c, [-5, -35.5 + k * 13.4, 5, -35.5 + k * 13.4], OL, 2.5); }
  } },
  estanteria: { w: 90, d: 22, h: 50, pared: true, pinta(c) {
    cajon(c, 90, 22, 50, '#6a7090', '#4a5068', 3);
    for (let k = 0; k < 2; k++) {
      forma(c, caja(-40, -46 + k * 23, 80, 18, 1.5), '#2c3050', 2.5);
      const cosas = [['#dcae68', 15, 13], ['#e0484f', 9, 15], ['#dcae68', 13, 11], ['#3a7de0', 10, 14], ['#7ee04a', 8, 10], ['#dcae68', 12, 13]];
      let x = -37; for (let i = 0; i < 6; i++) { const [col, w, h] = cosas[(i + k * 2) % 6]; forma(c, caja(x, -28 + k * 23 - h, w, h, 1), col, 1.8); x += w + 1.6; if (x > 28) break; }
    }
  } },
  rack: { w: 40, d: 22, h: 54, pared: true, pinta(c, m) {
    cajon(c, 40, 22, 54, '#3a4270', '#232a4c', 3);
    for (let j = 0; j < 5; j++) {
      forma(c, caja(-16, -50 + j * 9.6, 32, 7, 1.5), '#161a30', 1.8);
      for (let i = 0; i < 4; i++) { c.fillStyle = hash2(i, j, 131 + (m.v || 0)) > 0.4 ? LUCES[(i + j + (m.v || 0)) % 3] : '#2f3766'; c.fillRect(-13 + i * 5, -48 + j * 9.6, 3, 3); }
      c.fillStyle = '#4c5887'; c.fillRect(8, -48 + j * 9.6, 6, 3);
    }
    c.strokeStyle = '#4c5887'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-12 + i * 8, -70); c.lineTo(-12 + i * 8, -60); } c.stroke();
  } },
  planta: { w: 22, d: 14, h: 30, pinta(c) {
    for (const [a, l, col] of [[-1.0, 26, '#3c8f3d'], [1.0, 25, '#3c8f3d'], [-0.45, 30, '#4fae4a'], [0.5, 29, '#4fae4a'], [0, 32, '#6cc95a']]) {
      c.save(); c.translate(0, -15); c.rotate(a); forma(c, ovalo(0, -l / 2, 5.5, l / 2), col, 2.5); raya(c, [0, -3, 0, -l + 5], 'rgba(32,16,44,0.3)', 1.2); c.restore();
    }
    forma(c, poli(-10, -16, 10, -16, 7.5, 0, -7.5, 0), '#c96f3b'); forma(c, caja(-11.5, -19, 23, 6, 2), '#e08a52', 2.5);
  } },
  caja: { w: 44, d: 30, h: 22, pinta(c, m) {
    cajon(c, 44, 30, 22, '#dcae68', '#b98743');
    raya(c, [-22, -11, 22, -11], '#8f6530', 2); raya(c, [-8, -22, -8, 0], '#8f6530', 2); raya(c, [8, -22, 8, 0], '#8f6530', 2);
    c.save(); c.translate(0, -37); c.rotate(-0.16);
    c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.strokeRect(-16, -6.5, 32, 13); rotulo(c, ['MMO', 'DLC', '2.0'][(m.v || 0) % 3], 0, 1, 10, '#c0392b');
    c.restore();
  } },
  bidon: { w: 24, d: 16, h: 22, pinta(c, m) {
    const col = ['#3a6fd0', '#39b8c8', '#f2c230'][(m.v || 0) % 3];
    forma(c, c => { c.moveTo(-12, -30); c.lineTo(-12, -7); c.quadraticCurveTo(0, 2, 12, -7); c.lineTo(12, -30); c.closePath(); }, col);
    c.fillStyle = tono(col, -0.28); c.fillRect(-10.5, -22, 21, 4); c.fillRect(-10.5, -12, 21, 4);
    forma(c, ovalo(0, -30, 12, 7), tono(col, 0.28)); punto(c, 4, -31, 2.2, OL);
  } },
  banco: { w: 70, d: 20, h: 14, pinta(c) {
    forma(c, caja(-31, -8, 6, 8, 1), '#3d4063', 2.5); forma(c, caja(25, -8, 6, 8, 1), '#3d4063', 2.5);
    cajon(c, 70, 20, 8, '#a48cdc', '#6f58a8', 4, 0, -6);
    raya(c, [-12, -31, -12, -17], 'rgba(32,16,44,0.3)', 2); raya(c, [12, -31, 12, -17], 'rgba(32,16,44,0.3)', 2);
  } },
  vitrina: { w: 48, d: 26, h: 24, pinta(c, m) {
    cajon(c, 48, 26, 12, '#7d6a55', '#5e4e3f');
    forma(c, caja(-9, -9, 18, 6, 1), '#e3b55a', 1.8);
    forma(c, caja(-18, -50, 36, 28, 4), 'rgba(170,225,245,0.42)', 2.5);
    const col = ['#ff7a1a', '#2e8bff', '#7ee04a', '#d43cff'][(m.v || 0) % 4];
    forma(c, caja(-9, -44, 18, 19, 2), '#3d4063', 2); c.fillStyle = col; c.fillRect(-6.5, -41, 13, 8); c.fillStyle = '#1b1e36'; c.fillRect(-5, -30, 10, 3);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-15, -47, 3, 20);
  } },
  lapida: { w: 30, d: 12, h: 24, pinta(c, m) {
    forma(c, c => { c.moveTo(-14, 0); c.lineTo(-14, -24); c.quadraticCurveTo(-14, -36, 0, -36); c.quadraticCurveTo(14, -36, 14, -24); c.lineTo(14, 0); c.closePath(); }, '#8b93a3');
    c.fillStyle = 'rgba(32,16,44,0.18)'; c.fillRect(8, -28, 5, 27);
    const [l1, l2] = EPITAFIOS[(m.v || 0) % EPITAFIOS.length].map(tr);
    rotuloJusto(c, l1, -1, -24, 6.5, 21, '#2f3444'); rotuloJusto(c, l2, -1, -15, 6.5, 21, '#2f3444');
    punto(c, -9, -2, 2.6, '#f3dfe8'); punto(c, -5, -4, 2.6, '#ff9bb0'); punto(c, 9, -2, 2.4, '#f2c230');
  } },
  fotocopiadora: { w: 42, d: 26, h: 20, pinta(c) {
    forma(c, caja(-33, -14, 14, 4, 1), '#f4f1e6', 2);
    cajon(c, 42, 26, 20, '#e9e3d3', '#c9c2b0');
    forma(c, caja(-17, -43, 34, 16, 2), '#8a8fa6', 2); c.fillStyle = '#7ee04a'; c.fillRect(-13, -15, 16, 3); punto(c, 13, -13, 2.4, '#ff4b5c');
  } },
  // la barra de Lola, la del café
  barra: { w: 120, d: 26, h: 22, pared: true, tope: 64, pinta(c) {
    cajon(c, 120, 26, 22, '#d9a76c', '#8a5a34', 4);
    for (let x = -54; x < 54; x += 18) { c.fillStyle = (x / 18) & 1 ? '#ff7a1a' : '#fff6ea'; c.fillRect(x, -19, 18, 16); }
    c.strokeStyle = OL; c.lineWidth = 2.5; c.strokeRect(-54, -19, 108, 16);
    forma(c, caja(-52, -58, 24, 22, 3), '#3d4063'); forma(c, caja(-48, -54, 16, 8, 1.5), '#12162b', 2); punto(c, -33, -42, 2.2, '#ff4b5c'); forma(c, caja(-45, -42, 8, 5, 1), '#fff6ea', 1.8);
    for (let k = 0; k < 3; k++) forma(c, caja(-6 + k * 2, -42 - k * 5, 12, 6, 1.5), '#fff6ea', 2);
    forma(c, c => { c.moveTo(22, -34); c.lineTo(22, -44); c.quadraticCurveTo(36, -60, 50, -44); c.lineTo(50, -34); c.closePath(); }, 'rgba(170,225,245,0.5)', 2.5);
    forma(c, caja(27, -43, 18, 8, 3), '#e08a52', 2); forma(c, caja(19, -36, 34, 5, 2), '#e9e3d3', 2);
  } },
  extintor: { w: 12, d: 8, h: 18, senuelo: true, pinta(c) {
    forma(c, caja(-5.5, -22, 11, 22, 3.5), '#e0484f', 2.5); forma(c, caja(-3, -27, 6, 6, 1.5), '#2a2f55', 2);
    raya(c, [3, -25, 8, -22, 7, -15], OL, 2.5); c.fillStyle = '#fff6ea'; c.fillRect(-3.5, -15, 7, 5);
  } },
  papelera: { w: 16, d: 12, h: 14, senuelo: true, pinta(c) {
    forma(c, poli(-8, -22, 8, -22, 6, 0, -6, 0), '#8a8fa6', 2.5); forma(c, ovalo(0, -22, 8, 3.6), '#5a5f7a', 2.5);
    forma(c, ovalo(-1, -25, 4.5, 3.5), '#f4f1e6', 2); raya(c, [-3, -16, -2, -3], 'rgba(32,16,44,0.35)', 1.5); raya(c, [3, -16, 2, -3], 'rgba(32,16,44,0.35)', 1.5);
  } },
  carretilla: { w: 50, d: 34, h: 20, pinta(c) {
    forma(c, caja(-25, -8, 50, 8, 1), '#8f6530'); c.fillStyle = OL; c.fillRect(-15, -6, 8, 6); c.fillRect(7, -6, 8, 6);
    forma(c, caja(-25, -40, 50, 34, 2), '#b98743');
    cajon(c, 42, 26, 14, '#e9d7b0', '#c9b382', 2, 0, -8);
    raya(c, [0, -50, 0, -8], '#3a7de0', 4); raya(c, [-21, -15, 21, -15], '#3a7de0', 3);
  } },
  // el cartón del Empleado del Mes: una alubia de mentira (más de un becario le ha disparado)
  maniqui: { w: 30, d: 8, h: 46, pared: true, senuelo: true, pinta(c) {
    forma(c, poli(-12, 0, 12, 0, 6, -10, -6, -10), '#a8905f', 2.5);
    c.save(); c.translate(0, -3); c.scale(0.92, 0.92);
    c.beginPath(); trazaAlubia(c); c.fillStyle = '#dcc79c'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = OL; c.stroke();
    forma(c, caja(-10, -39, 22, 13, 6), '#b9a077', 2.5); punto(c, -3, -33, 2, OL); punto(c, 6, -33, 2, OL);
    c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.arc(1.5, -21, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    forma(c, c => starPath(c, -9, -12, 6, 2.8), '#ffcb3d', 2);
    c.restore();
  } },
  servidor: { w: 44, d: 26, h: 22, pinta(c, m) {
    cajon(c, 44, 26, 22, '#3a4270', '#232a4c');
    for (let j = 0; j < 2; j++) { forma(c, caja(-18, -19 + j * 9, 36, 7, 1.5), '#161a30', 1.8); for (let i = 0; i < 5; i++) { c.fillStyle = hash2(i, j, 141 + (m.v || 0)) > 0.35 ? LUCES[(i + j + (m.v || 0)) % 3] : '#2f3766'; c.fillRect(-15 + i * 5, -17 + j * 9, 3, 3); } }
    c.strokeStyle = '#4c5887'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-14 + i * 7, -43); c.lineTo(-14 + i * 7, -29); } c.stroke();
  } },
  // la mesa del jefe de Recursos Humanos, con el sello
  mesajefe: { w: 100, d: 34, h: 22, pinta(c) {
    cajon(c, 100, 34, 22, '#7a4f33', '#5a3a26', 4);
    forma(c, caja(-22, -16, 44, 11, 2), '#e3b55a', 2); rotulo(c, 'RR. HH.', 0, -9.5, 8, OL);
    forma(c, caja(-42, -50, 20, 24, 1), '#f4f1e6', 2); forma(c, caja(-36, -46, 20, 24, 1), '#f4f1e6', 2);
    c.strokeStyle = 'rgba(32,16,44,0.35)'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-32, -41 + k * 4.4); c.lineTo(-20, -41 + k * 4.4); } c.stroke();
    forma(c, caja(16, -39, 22, 10, 2), '#c0392b', 2.5); forma(c, caja(23, -48, 8, 10, 2), '#3d2a1c', 2);
    forma(c, ovalo(-2, -37, 5, 4), '#fff6ea', 2); punto(c, -2, -37.4, 2.6, '#7a4b2a');
  } },
  cono: { w: 14, d: 10, h: 16, senuelo: true, pinta(c) {
    forma(c, caja(-9, -5, 18, 5, 1.5), '#e8731a', 2.5); forma(c, poli(-6, -5, 6, -5, 1.6, -26, -1.6, -26), '#ff8a2e', 2.5);
    c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(-4.4, -12); c.lineTo(4.4, -12); c.lineTo(3.3, -17); c.lineTo(-3.3, -17); c.closePath(); c.fill();
  } },
  fuente: { w: 20, d: 16, h: 30, pared: true, tope: 64, pinta(c) {
    cajon(c, 20, 16, 30, '#e9e6f2', '#c9c5da', 3);
    forma(c, caja(-6, -22, 12, 8, 1.5), '#12162b', 2); punto(c, -3, -9, 1.8, '#2e8bff'); punto(c, 3, -9, 1.8, '#ff4b5c');
    forma(c, caja(-7.5, -62, 15, 20, 5), 'rgba(90,170,255,0.75)', 2.5); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-4.5, -58, 2.5, 12);
  } },
};
function starPath(c, x, y, r1, r2, n = 5) { c.moveTo(x, y - r1); for (let i = 1; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

// cada mueble recibe sus medidas y su caja de dibujo (en el mundo): lo que tapa y la zona donde no se pisa (al cargar un mapa)
function preparaMuebles() {
  for (const m of MUEBLES) {
    const T = TIPOS_MUEBLE[m.t]; if (!T) throw new Error('Mueble desconocido: ' + m.t);
    m.T = T; m.clave = m.t + ':' + (m.v || 0) + (m.f ? ':f' : '');
    m.pisa = { x0: m.x - T.w / 2, y0: m.y - T.d, x1: m.x + T.w / 2, y1: m.y };            // donde no se puede andar
    m.ox = T.w / 2 + 14; m.oy = (T.tope || T.d + T.h) + 6;                                  // del origen a la esquina de su dibujo
    m.dib = { x0: m.x - m.ox, y0: m.y - m.oy, w: m.ox * 2, h: m.oy + 8 };                   // la caja de su dibujo
  }
}
// la sombra que un mueble deja en el suelo (se pinta con el suelo, no con el mueble)
function sombraMueble(c, m) { c.fillStyle = 'rgba(24,12,40,0.24)'; c.beginPath(); rrPathRF(c, m.pisa.x0 - 3, m.pisa.y0 + 4, m.T.w + 6, m.T.d + 1, 7); c.fill(); }
function pintaMueble(c, m) { c.save(); c.translate(m.x, m.y); if (m.f) c.scale(-1, 1); m.T.pinta(c, m); c.restore(); }

;
// Fans of Rouflage · EL DIBUJO DE LAS BACKROOMS: los suelos (moqueta húmeda amarilla, la piscina, el cumpleaños, el sótano de cables,
// la oficina vacía), los papeles de pared, los muebles nuevos (pilares, fluorescentes caídos, globos, tarta…) y las manchas del suelo.
// Mismas reglas que suelos.js, paredes.js y muebles.js: azar repetible (hash2), alineado a la cuadrícula, contorno grueso de la serie.
// Hay zonas FÁCILES (pasillos de moqueta casi lisa) y DIFÍCILES (piscina, confeti, cables): elegir dónde esconderse ya es parte del juego.
'use strict';

const BK = { amarillo: '#c9a94a', oscuro: '#a3862c', claro: '#e2c86a', zocalo: '#7d5f1e', agua: '#4fc1d8', moradoF: '#5b3f91' };
const CONFETI = ['#ff4b5c', '#f2c230', '#59e07a', '#39d5e8', '#ff7ad8', '#fff6ea'];

// la moqueta amarilla de los pasillos: fibras, costuras cada 120, el reflejo de los fluorescentes del techo y alguna mancha de humedad
function moquetaAmarilla(c, z, R, base, s) {
  c.fillStyle = base; c.fillRect(z.px, z.py, z.pw, z.ph);
  const [i0, i1, j0, j1] = rango(z, R, 20);
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const h = hash2(i, j, s);
    if (h < 0.12) { c.fillStyle = tono(base, -0.03); c.fillRect(i * 20, j * 20, 20, 20); } else if (h > 0.94) { c.fillStyle = tono(base, 0.04); c.fillRect(i * 20, j * 20, 20, 20); }
    // las fibras: una rayita corta, muy suave (la moqueta tiene que ser fácil de copiar con un dedo)
    c.strokeStyle = 'rgba(32,16,44,0.06)'; c.lineWidth = 1; c.beginPath();
    const x = i * 20 + hash2(i, j, s + 1) * 16, y = j * 20 + hash2(i, j, s + 2) * 16; c.moveTo(x, y); c.lineTo(x + 3, y + 3);
    c.stroke();
  }
  // las costuras de la moqueta
  c.strokeStyle = 'rgba(32,16,44,0.14)'; c.lineWidth = 1.5; c.beginPath();
  for (let x = Math.ceil(z.px / 120) * 120; x < z.px + z.pw; x += 120) { c.moveTo(x, z.py); c.lineTo(x, z.py + z.ph); }
  c.stroke();
  // el reflejo de cada fluorescente del techo: un redondel claro y suave, uno cada 240 (solo en tramos de pasillo)
  if (z.ph <= 160 && z.pw >= 160) for (let x = z.px + 120; x < z.px + z.pw - 40; x += 240) {
    const g = c.createRadialGradient(x, z.py + z.ph / 2, 6, x, z.py + z.ph / 2, 50);
    g.addColorStop(0, 'rgba(255,250,200,0.22)'); g.addColorStop(1, 'rgba(255,250,200,0)');
    c.fillStyle = g; c.fillRect(x - 60, z.py, 120, z.ph);
  }
  // la humedad: algún manchón oscuro (pocos: la moqueta es la zona fácil)
  for (let k = 0; k < Math.round(z.pw * z.ph / 160000); k++) mancha(c, z.px + 40 + hash2(k, 1, s + 3) * (z.pw - 80), z.py + 30 + hash2(k, 2, s + 4) * (z.ph - 60), 22 + hash2(k, 3, s + 5) * 26, 'rgba(100,70,10,0.22)', s + k);
}

Object.assign(SUELOS, {
  // Pasillos: moqueta amarilla gastada (FÁCIL: un solo color ya camufla bastante, pero los becarios lo saben)
  moquetaBk(c, z, R) { moquetaAmarilla(c, z, R, BK.amarillo, 301); },
  // El vestíbulo (sala de espera de los becarios): linóleo a cuadros grandes, pálido y rozado
  linoleo(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 321); c.fillStyle = (i + j) & 1 ? '#e6d38e' : '#d3bd6a'; if (h < 0.1) c.fillStyle = '#c8b05a';
      c.fillRect(i * 40, j * 40, 40, 40);
      if (h > 0.86) raya(c, [i * 40 + 6, j * 40 + 30, i * 40 + 30, j * 40 + 10], 'rgba(32,16,44,0.14)', 2);   // un rozón
    }
    c.strokeStyle = 'rgba(32,16,44,0.16)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); }
    for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
  },
  // La piscina: azulejo blanco de 20 y, en medio, el agua (DIFÍCIL: las ondas no se copian con un pincel gordo)
  piscina(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 331); c.fillStyle = h < 0.08 ? '#d9e4e2' : h > 0.94 ? '#fbfefd' : '#eef4f3'; c.fillRect(i * 20, j * 20, 20, 20);
    }
    c.strokeStyle = '#bcd0d0'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 20, j0 * 20); c.lineTo(i * 20, j1 * 20); }
    for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 20, j * 20); c.lineTo(i1 * 20, j * 20); }
    c.stroke();
    // el vaso: 60 de borde alrededor
    const x0 = z.px + 40, y0 = z.py + 40, w = z.pw - 80, h = z.ph - 80;
    forma(c, caja(x0 - 6, y0 - 6, w + 12, h + 12, 10), '#2f89a8', 3);
    c.save(); c.beginPath(); rrPathRF(c, x0, y0, w, h, 6); c.clip();
    c.fillStyle = BK.agua; c.fillRect(x0, y0, w, h);
    const g = c.createLinearGradient(x0, y0, x0 + w, y0 + h); g.addColorStop(0, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(20,60,110,0.22)'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    // las ondas: trocitos de curva clara, cada uno en su casilla, con orientación al azar; y el fondo de baldosas azules que se adivina
    c.strokeStyle = 'rgba(190,235,245,0.35)'; c.lineWidth = 1.2; c.beginPath();
    for (let x = x0; x < x0 + w; x += 40) { c.moveTo(x, y0); c.lineTo(x, y0 + h); } for (let y = y0; y < y0 + h; y += 40) { c.moveTo(x0, y); c.lineTo(x0 + w, y); }
    c.stroke();
    for (let j = Math.floor(y0 / 20); j < Math.ceil((y0 + h) / 20); j++) for (let i = Math.floor(x0 / 20); i < Math.ceil((x0 + w) / 20); i++) {
      const h1 = hash2(i, j, 332); if (h1 < 0.35) continue;
      const cx = i * 20 + 10, cy = j * 20 + 10, r = 7 + h1 * 8, a0 = hash2(i, j, 333) * TAU;
      c.strokeStyle = h1 > 0.82 ? 'rgba(255,246,234,0.9)' : 'rgba(170,235,245,0.75)'; c.lineWidth = h1 > 0.82 ? 1.8 : 1.3; c.beginPath(); c.arc(cx, cy, r, a0, a0 + 0.9 + h1 * 1.1); c.stroke();
    }
    c.restore();
    forma(c, caja(x0, y0, w, h, 6), null, 2.5, '#1d5d78');
  },
  // El cumpleaños: moqueta morada llena de confeti y serpentinas (MUY DIFÍCIL)
  confeti(c, z, R) {
    c.fillStyle = BK.moradoF; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 341); if (h < 0.15) { c.fillStyle = '#4e3580'; c.fillRect(i * 20, j * 20, 20, 20); }
      const n = h > 0.8 ? 2 : h > 0.3 ? 1 : 0;
      for (let k = 0; k < n; k++) {
        const x = i * 20 + hash2(i, j + k, 342) * 18, y = j * 20 + hash2(i + k, j, 343) * 18, col = CONFETI[Math.floor(hash2(i, j, 344 + k) * CONFETI.length)];
        c.save(); c.translate(x, y); c.rotate(hash2(i, j, 345 + k) * TAU); c.fillStyle = col;
        if (hash2(i, j, 346 + k) > 0.5) c.fillRect(-4, -1.5, 8, 3); else { c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); }
        c.restore();
      }
    }
    // serpentinas: tiras onduladas largas, una por cada tramo de 120 de ancho
    for (let s = 0; s < Math.round(z.pw / 120); s++) {
      const x = z.px + 40 + hash2(s, 1, 347) * (z.pw - 80), y = z.py + 30 + hash2(s, 2, 348) * (z.ph - 60), col = CONFETI[s % CONFETI.length], a = hash2(s, 3, 349) * TAU;
      c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y);
      for (let k = 1; k <= 8; k++) c.lineTo(x + Math.cos(a) * k * 12 + Math.cos(k * 1.7) * 6, y + Math.sin(a) * k * 12 + Math.sin(k * 1.7) * 6);
      c.stroke();
    }
  },
  // El sótano de cables: hormigón oscuro con losas, cables negros y de colores serpenteando y rejillas de desagüe (DIFÍCIL)
  cables(c, z, R) {
    c.fillStyle = '#50545f'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 351); if (h < 0.18) { c.fillStyle = '#464a55'; c.fillRect(i * 40, j * 40, 40, 40); } else if (h > 0.92) { c.fillStyle = '#5a5f6b'; c.fillRect(i * 40, j * 40, 40, 40); }
      if (h > 0.4 && h < 0.45) { forma(c, caja(i * 40 + 8, j * 40 + 10, 24, 20, 2), '#2a2d36', 2); c.strokeStyle = '#6a6e7a'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(i * 40 + 12, j * 40 + 15 + k * 5); c.lineTo(i * 40 + 28, j * 40 + 15 + k * 5); } c.stroke(); }
    }
    c.strokeStyle = '#3c3f48'; c.lineWidth = 2; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
    // los cables: curvas largas de lado a lado, cada una con su brillo
    const colores = ['#1b1c22', '#1b1c22', '#f2c230', '#1b1c22', '#ff4b5c', '#1b1c22', '#39d5e8'];
    for (let s = 0; s < 7; s++) {
      const y = z.py + 20 + hash2(s, 1, 352) * (z.ph - 40), col = colores[s];
      c.beginPath(); c.moveTo(z.px, y);
      for (let x = z.px; x < z.px + z.pw; x += 80) c.quadraticCurveTo(x + 40, y + (hash2(s, x, 353) - 0.5) * 70, x + 80, y + (hash2(s, x + 80, 354) - 0.5) * 50);
      c.strokeStyle = OL; c.lineWidth = 7; c.stroke(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.2; c.stroke();
    }
  },
  // La oficina vacía: losetas de moqueta gris con rayitas, café derramado y papeles (media)
  moquetaGris(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 361); c.fillStyle = (i + j) & 1 ? '#8a8f9c' : '#7d8290'; if (h < 0.1) c.fillStyle = '#737886'; c.fillRect(i * 40, j * 40, 40, 40);
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1.5; c.beginPath();
      for (let k = 0; k < 4; k++) { const d = ((i + j) & 1) ? 1 : -1; c.moveTo(i * 40 + 6, j * 40 + 8 + k * 8); c.lineTo(i * 40 + 34, j * 40 + 8 + k * 8 + d * 4); }
      c.stroke();
    }
    c.strokeStyle = 'rgba(32,16,44,0.2)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
  },
});

Object.assign(PAPELES, {
  // el papel amarillo de las Backrooms: motivo de rombitos, cercos de humedad por abajo y zócalo
  amarillo(c, t) {
    c.fillStyle = '#d6b54c'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = '#c9a640';
    for (let y = Math.floor(t.y0 / 20) * 20; y < t.y1; y += 20) for (let x = Math.floor(t.x0 / 20) * 20; x < t.x1; x += 20) {
      const ox = ((y / 20) & 1) ? 10 : 0; c.beginPath(); c.moveTo(x + ox + 10, y + 5); c.lineTo(x + ox + 14, y + 10); c.lineTo(x + ox + 10, y + 15); c.lineTo(x + ox + 6, y + 10); c.closePath(); c.fill();
    }
    const g = c.createLinearGradient(0, t.y1 - 26, 0, t.y1 - 9); g.addColorStop(0, 'rgba(110,80,10,0)'); g.addColorStop(1, 'rgba(110,80,10,0.4)'); c.fillStyle = g; c.fillRect(t.x0, t.y1 - 26, t.x1 - t.x0, 17);
    for (let x = Math.floor(t.x0 / 60) * 60; x < t.x1; x += 60) if (hash2(x, t.y0, 371) > 0.55) mancha(c, x + 30, t.y1 - 16, 9, 'rgba(90,70,20,0.3)', x);
    c.fillStyle = BK.zocalo; c.fillRect(t.x0, t.y1 - 9, t.x1 - t.x0, 9); c.fillStyle = '#9a7a2e'; c.fillRect(t.x0, t.y1 - 9, t.x1 - t.x0, 3);
  },
  // la piscina: azulejo blanco con la cenefa azul doble
  azulejoBlanco(c, t) {
    c.fillStyle = '#eef4f3'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.strokeStyle = '#bcd0d0'; c.lineWidth = 1.5; c.beginPath();
    for (let x = Math.floor(t.x0 / 20) * 20; x <= t.x1; x += 20) { c.moveTo(x, t.y0); c.lineTo(x, t.y1); } for (let y = Math.floor(t.y0 / 20) * 20; y <= t.y1; y += 20) { c.moveTo(t.x0, y); c.lineTo(t.x1, y); }
    c.stroke();
    c.fillStyle = '#2f89a8'; c.fillRect(t.x0, t.y0 + 20, t.x1 - t.x0, 8); c.fillStyle = BK.agua; c.fillRect(t.x0, t.y0 + 31, t.x1 - t.x0, 4);
    c.fillStyle = '#c4d8da'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
  // el cumpleaños: pared morada con banderines de colores colgando y algún globo pegado
  banderines(c, t) {
    c.fillStyle = '#7a56b6'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = '#6a49a4'; for (let x = Math.floor(t.x0 / 40) * 40; x < t.x1; x += 40) c.fillRect(x, t.y0, 20, t.y1 - t.y0);
    c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(t.x0, t.y0 + 10); for (let x = t.x0; x < t.x1; x += 120) c.quadraticCurveTo(x + 60, t.y0 + 26, x + 120, t.y0 + 10); c.stroke();
    for (let x = Math.floor(t.x0 / 20) * 20; x < t.x1; x += 20) {
      const u = ((x - t.x0) % 120) / 120, y = t.y0 + 10 + 16 * 4 * u * (1 - u);
      forma(c, poli(x + 2, y, x + 18, y, x + 10, y + 16), CONFETI[(x / 20) % CONFETI.length], 1.8);
    }
    for (let x = Math.floor(t.x0 / 80) * 80; x < t.x1; x += 80) if (hash2(x, t.y0, 381) > 0.5) { forma(c, ovalo(x + 40, t.y1 - 22, 8, 10), CONFETI[(x / 80) % 5], 2); punto(c, x + 37, t.y1 - 26, 2, 'rgba(255,255,255,0.6)'); }
    c.fillStyle = '#3f2a6a'; c.fillRect(t.x0, t.y1 - 7, t.x1 - t.x0, 7);
  },
  // el sótano: hormigón con dos tuberías, abrazaderas y una válvula roja
  tuberias(c, t) {
    c.fillStyle = '#3b3f49'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 2; c.beginPath(); for (let x = Math.floor(t.x0 / 60) * 60; x < t.x1; x += 60) { c.moveTo(x, t.y0); c.lineTo(x, t.y1); } c.stroke();
    for (const [y, col, r] of [[t.y0 + 14, '#6c7280', 5], [t.y0 + 30, '#8d7146', 4]]) {
      raya(c, [t.x0, y, t.x1, y], OL, r * 2 + 3); raya(c, [t.x0, y, t.x1, y], col, r * 2); raya(c, [t.x0, y - r / 2, t.x1, y - r / 2], 'rgba(255,255,255,0.3)', 1.5);
      for (let x = Math.floor(t.x0 / 80) * 80 + 20; x < t.x1; x += 80) forma(c, caja(x - 4, y - r - 3, 8, r * 2 + 6, 2), '#4a4f5c', 2);
    }
    for (let x = Math.floor(t.x0 / 240) * 240 + 120; x < t.x1; x += 240) { forma(c, ovalo(x, t.y0 + 30, 9, 9), '#ff4b5c', 2.5); raya(c, [x - 6, t.y0 + 30, x + 6, t.y0 + 30], OL, 2); raya(c, [x, t.y0 + 24, x, t.y0 + 36], OL, 2); }
    c.fillStyle = '#2a2d36'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
  // la oficina vacía: paneles de tela gris con juntas de aluminio, papeles clavados y un pósit
  tabique(c, t) {
    c.fillStyle = '#9aa0ad'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let x = Math.floor(t.x0 / 80) * 80; x < t.x1; x += 80) {
      c.fillStyle = ((x / 80) & 1) ? '#9096a3' : '#9aa0ad'; c.fillRect(x, t.y0, 80, t.y1 - t.y0);
      raya(c, [x, t.y0, x, t.y1], '#c8ccd6', 3);
      const h = hash2(x, t.y0, 391);
      if (h > 0.6) { forma(c, caja(x + 22, t.y0 + 14, 22, 28, 1), '#f4f1e6', 1.5); c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(x + 26, t.y0 + 20 + k * 5); c.lineTo(x + 40, t.y0 + 20 + k * 5); } c.stroke(); punto(c, x + 33, t.y0 + 14, 2.2, '#ff4b5c'); }
      else if (h < 0.2) forma(c, caja(x + 48, t.y0 + 22, 18, 18, 1), '#f2dc5a', 1.5);
    }
    c.fillStyle = '#6d7380'; c.fillRect(t.x0, t.y1 - 7, t.x1 - t.x0, 7);
  },
});

/* ---------- muebles nuevos ---------- */
Object.assign(TIPOS_MUEBLE, {
  // un pilar: alto y estrecho (una alubia asoma por los lados)
  pilar: { w: 24, d: 16, h: 70, pinta(c) {
    forma(c, caja(-12, -78, 24, 78, 2), '#e0c766'); c.fillStyle = '#b89a3c'; c.fillRect(4, -76, 7, 74);
    forma(c, caja(-15, -86, 30, 10, 2), '#c9a94a', 2.5); forma(c, caja(-14, -8, 28, 8, 2), BK.zocalo, 2.5);
    c.fillStyle = 'rgba(100,70,10,0.3)'; c.fillRect(-11, -22, 22, 14);
  } },
  // un fluorescente caído del techo: el tubo, los dos casquillos y el cable
  fluorescente: { w: 60, d: 10, h: 6, senuelo: true, pinta(c) {
    raya(c, [-30, -2, -36, -14], OL, 2.5);
    forma(c, caja(-30, -10, 60, 8, 4), '#f4f7ff', 2.5); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-26, -8, 52, 2);
    forma(c, caja(-33, -11, 6, 10, 1), '#8e93a6', 2); forma(c, caja(27, -11, 6, 10, 1), '#8e93a6', 2);
  } },
  // un ramillete de tres globos atado a un peso
  globos: { w: 20, d: 12, h: 52, senuelo: true, pinta(c, m) {
    const v = m.v || 0;
    forma(c, caja(-7, -8, 14, 8, 2), '#8e93a6', 2);
    for (const [dx, dy, col] of [[-10, -40, CONFETI[v % 6]], [10, -44, CONFETI[(v + 2) % 6]], [0, -54, CONFETI[(v + 4) % 6]]]) {
      raya(c, [0, -8, dx, dy + 10], OL, 1.5);
      forma(c, ovalo(dx, dy, 9, 11), col, 2.5); punto(c, dx - 3, dy - 4, 2.2, 'rgba(255,255,255,0.65)');
      forma(c, poli(dx - 2, dy + 10, dx + 2, dy + 10, dx, dy + 13), col, 1.5);
    }
  } },
  // la mesa de la tarta: mantel rosa, tarta de dos pisos y velas
  tarta: { w: 56, d: 30, h: 30, pinta(c) {
    cajon(c, 56, 30, 20, '#ff9bd0', '#e06aa8', 4);
    forma(c, ovalo(0, -40, 17, 7), '#f1e6cc', 2.5); forma(c, caja(-17, -50, 34, 10), '#8f5a2e', 2.5); forma(c, ovalo(0, -50, 17, 7), '#ffd5e8', 2.5);
    forma(c, caja(-10, -60, 20, 10), '#8f5a2e', 2.5); forma(c, ovalo(0, -60, 10, 4.5), '#ffd5e8', 2.5);
    for (const dx of [-5, 0, 5]) { raya(c, [dx, -62, dx, -70], '#fff6ea', 2.2); punto(c, dx, -72, 2.2, '#f2c230'); }
  } },
  // la escalera de la piscina, pegada al borde
  escalera: { w: 24, d: 12, h: 40, pared: true, pinta(c) {
    for (const dx of [-8, 8]) { raya(c, [dx, -2, dx, -40], OL, 6); raya(c, [dx, -2, dx, -40], '#c8ccd6', 3.5); punto(c, dx, -40, 3.5, '#c8ccd6'); }
    for (let y = -10; y > -36; y -= 8) raya(c, [-8, y, 8, y], '#8e93a6', 3);
  } },
  // un flotador olvidado
  flotador: { w: 40, d: 30, h: 10, senuelo: true, pinta(c, m) {
    forma(c, ovalo(0, -15, 20, 13), (m.v || 0) ? '#39d5e8' : '#ff4b5c', 3);
    forma(c, ovalo(0, -17, 20, 13), (m.v || 0) ? '#5fe3f2' : '#ff7a85', 2.5);
    c.fillStyle = '#fff6ea'; for (const a of [0.3, 1.9, 3.4, 5]) { c.beginPath(); c.ellipse(Math.cos(a) * 15, -17 + Math.sin(a) * 9.5, 4, 3.5, a, 0, TAU); c.fill(); }
    forma(c, ovalo(0, -17, 9, 5), '#f1e6cc', 2.5);
  } },
  // una bobina de cable de madera
  bobina: { w: 46, d: 36, h: 28, pinta(c) {
    forma(c, ovalo(0, -8, 23, 10), '#8f5a2e', 2.5); forma(c, caja(-23, -38, 46, 30), '#a87a4e'); forma(c, ovalo(0, -38, 23, 10), '#c89a64', 2.5);
    c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); for (let y = -32; y < -12; y += 5) { c.moveTo(-21, y); c.lineTo(21, y); } c.stroke();
    forma(c, ovalo(0, -38, 5, 2.2), '#6b4320', 2); raya(c, [21, -22, 36, -6], OL, 5); raya(c, [21, -22, 36, -6], '#1b1c22', 3);
  } },
  // un tabique de oficina suelto, con una nota pinchada
  separador: { w: 84, d: 14, h: 38, pinta(c) {
    forma(c, caja(-42, -46, 84, 44, 2), '#9aa0ad', 3); c.fillStyle = '#c8ccd6'; c.fillRect(-42, -46, 84, 4); c.fillRect(-42, -6, 84, 4);
    forma(c, caja(-14, -38, 20, 24, 1), '#f4f1e6', 1.5); c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-10, -32 + k * 5); c.lineTo(2, -32 + k * 5); } c.stroke();
    forma(c, caja(14, -34, 16, 16, 1), '#f2dc5a', 1.5); punto(c, -4, -38, 2.2, '#ff4b5c');
    forma(c, caja(-44, -4, 10, 4, 1), '#6d7380', 2); forma(c, caja(34, -4, 10, 4, 1), '#6d7380', 2);
  } },
});

/* ---------- manchas del suelo propias ---------- */
Object.assign(PEGATINAS_EXTRA, {
  charco(c, x, y, s) { mancha(c, x, y, 18, 'rgba(120,200,230,0.42)', s); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - 6, y - 4, 6, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); },
  moho(c, x, y, s) { mancha(c, x, y, 16, 'rgba(70,90,50,0.45)', s); mancha(c, x + 6, y + 4, 8, 'rgba(50,70,40,0.5)', s + 7); for (let k = 0; k < 5; k++) punto(c, x + (hash2(k, s, 401) - 0.5) * 30, y + (hash2(k, s, 402) - 0.5) * 24, 1.6, 'rgba(120,140,90,0.7)'); },
  huellas(c, x, y, s) { const a = hash2(s, 1, 411) * TAU; c.fillStyle = 'rgba(70,120,150,0.4)'; for (let k = 0; k < 4; k++) { const d = k * 16, lado = (k & 1 ? 6 : -6); c.beginPath(); c.ellipse(x + Math.cos(a) * d - Math.sin(a) * lado, y + Math.sin(a) * d + Math.cos(a) * lado, 4, 7, a + Math.PI / 2, 0, TAU); c.fill(); } },
  vela(c, x, y) { raya(c, [x, y, x, y - 8], '#fff6ea', 2.2); punto(c, x, y - 10, 2.2, '#f2c230'); },
});

;
// Fans of Rouflage · MAPA 2, LAS BACKROOMS: la oficina que Microblizz alquiló y nunca usó. Un laberinto de pasillos amarillos que se
// repiten, moqueta húmeda y fluorescentes que zumban, y en algún rincón algo que no debería estar ahí (una piscina, un cumpleaños sin
// invitados, un sótano de cables). El dibujo está en dibujo-backrooms.js; la cuadrícula y el resto, en mapa-datos.js.
// El plano se escribe con letras: cada carácter son 2 × 2 casillas (40 px). Casi todo es moqueta amarilla (FÁCIL de copiar con un dedo:
// un solo color ya camufla mucho); las zonas DIFÍCILES son pequeñas y están apartadas: la piscina (P), el cumpleaños (F) y los cables (C).
'use strict';

const PLANO_BACKROOMS = `
##########################################
##########################################
##........##..............##............##
##........##..............##............##
##..####..##..####..####..##..#####.....##
##..####..##..####..####..##..#####.....##
##..####........##..##........#####..##.##
##..####........##..##...............##.##
##........##....##..##..PPPPPPP..##..##.##
##........##....##..##..PPPPPPP..##.....##
##..##....##....##......PPPPPPP..##..##.##
##..##....##....##..##..PPPPPPP..##..##.##
##..##..........##..##..PPPPPPP..##..##.##
##..##....##....##..##...........##..##.##
##..##....##....##..##...........##.....##
##........##........##..####..####..##..##
##..####..############..####..####..##..##
##..####.............................##.##
##..####..##..#####..##..FFFFFF..##..##.##
##........##..#####..##..FFFFFF..##.....##
##.........................FFFF..##..##.##
#########..##..####..####...............##
#########..##..####..####..#####..##....##
##VVVVVD...##..####..####..#####..##....##
##VVVVVD...##..................##.......##
##VVVVV#...##..CCCCCCC..OOOOOO.##..####.##
##VVVVV#...##..CCCCCCC..OOOOOO.##..####.##
##VVVVV#.......CCCCCCC..OOOOOO..........##
##VVVVV########CCCCCCC..OOOOOO############
##########################################
`;

defineMapa({
  id: 'backrooms', nombre: 'Las Backrooms', lema: 'Pasillos amarillos que se repiten. No hay salida.', ancho: 84, alto: 60,
  muro: '#3a2f10', canto: '#6b561e',      // los muros vistos desde arriba: madera vieja y oscura, no la chapa de la estación
  espera: 'V1', plaza: [400, 500],
  musica: { taller: 'rfBkTaller', caza: 'rfBkCaza', recta: 'rfBkRecta' },      // sus temas (musica.js)

  salas: salasDePlano(PLANO_BACKROOMS, {
    '.': { nombre: 'Pasillo amarillo', suelo: 'moquetaBk', pared: 'amarillo' },
    P: { nombre: 'La piscina', suelo: 'piscina', pared: 'azulejoBlanco' },
    F: { nombre: 'El cumpleaños', suelo: 'confeti', pared: 'banderines' },
    C: { nombre: 'Sótano de cables', suelo: 'cables', pared: 'tuberias' },
    O: { nombre: 'La oficina vacía', suelo: 'moquetaGris', pared: 'tabique' },
    V: { nombre: 'El vestíbulo', suelo: 'linoleo', pared: 'amarillo' },
  }),
  // el único paso con puerta: la D del plano, la salida del vestíbulo (moqueta, sin el umbral de chapa de la estación)
  pasos: [{ id: 'p-vest', x: 14, y: 44, w: 2, h: 4, suelo: 'moquetaBk', pared: 'amarillo' }],
  puerta: { x: 280, y: 880, w: 40, h: 80, estilo: 'madera' },

  muebles: listaMuebles(pon => {
    // el pasillo de arriba: tres pilares en la parte derecha, un fluorescente caído y poco más
    pon('pilar', 1200, 150); pon('pilar', 1360, 150); pon('pilar', 1520, 150); pon('fluorescente', 200, 150); pon('papelera', 500, 94); pon('cono', 620, 150);
    // el centro del laberinto
    pon('fluorescente', 360, 668); pon('silla', 1300, 540); pon('fluorescente', 1480, 300); pon('cono', 300, 1000); pon('silla', 160, 300); pon('caja', 1520, 1120, { v: 1 });
    // la piscina (960..1240 × 320..520): flotadores y un banco en el borde
    pon('flotador', 1120, 480, { v: 0 }); pon('flotador', 1000, 360, { v: 1 }); pon('cono', 1210, 500);
    // el cumpleaños (1000..1240 × 720..840): la mesa de la tarta y los globos
    pon('tarta', 1120, 790); pon('globos', 1020, 780, { v: 0 }); pon('globos', 1220, 760, { v: 2 }); pon('caja', 1210, 830, { v: 2 });
    // el pasillo largo de abajo
    pon('fluorescente', 700, 876); pon('planta', 1560, 1110); pon('cono', 1000, 880); pon('papelera', 1360, 900);
    // el vestíbulo (80..280 × 880..1120): la sala de espera de los becarios
    pon('expendedora', 100, 902, { v: 1 }); pon('banco', 130, 1110); pon('banco', 230, 1110); pon('planta', 100, 1010);
    // el sótano de cables (600..880 × 1000..1160)
    pon('bobina', 650, 1060); pon('bobina', 840, 1140); pon('caja', 760, 1140, { v: 1 }); pon('cono', 700, 1020); pon('extintor', 620, 1010);
    // la oficina vacía (960..1200 × 1000..1160)
    pon('escritorio', 1060, 1080, { v: 1 }); pon('silla', 1064, 1108); pon('separador', 1120, 1040); pon('papelera', 1180, 1150); pon('fotocopiadora', 1000, 1026);
  }),

  carteles: [
    // el pasillo de arriba (pared 20..80)
    { t: 'poster', x: 240, y: 50, color: '#ff4b5c', l1: 'NO HAY SALIDA', l2: 'EN SERIO' },
    { t: 'flecha', x: 600, y: 50, color: '#59e07a', l1: 'SALIDA', izq: true }, { t: 'flecha', x: 710, y: 50, color: '#59e07a', l1: 'SALIDA' },
    { t: 'placa', x: 900, y: 50, w: 230, l1: 'OFICINA ALQUILADA EN 2019. SIN USAR' },
    { t: 'poster', x: 1260, y: 50, color: '#f2dc5a', l1: 'NIVEL 0', l2: 'DE 999' },
    { t: 'reloj', x: 1540, y: 48 },
    // debajo de los bloques de arriba (pared 180..240)
    { t: 'poster', x: 480, y: 210, color: '#7cf0ff', l1: 'LLEVAS AQUÍ', l2: '3 DÍAS' },
    { t: 'rotulo', x: 1300, y: 250, w: 150, color: '#39d5e8', l1: 'PISCINA' },
    // la pared sobre el pasillo largo del medio (640..680)
    { t: 'poster', x: 600, y: 660, color: '#f2c230', l1: 'ZONA', l2: 'HÚMEDA' },
    { t: 'poster', x: 800, y: 660, color: '#cdb9ea', l1: 'EL SILENCIO', l2: 'TE OYE' },
    { t: 'flecha', x: 1480, y: 660, color: '#59e07a', l1: 'SALIDA', izq: true },
    // el vestíbulo (pared 840..880)
    { t: 'rotulo', x: 200, y: 860, w: 120, color: '#ff4b5c', l1: 'VESTÍBULO' },
  ],
  pegatinas: [
    [300, 300, 'charco'], [900, 420, 'charco'], [1500, 620, 'charco'], [600, 900, 'charco'], [1300, 1000, 'charco'], [400, 700, 'charco'],
    [160, 620, 'moho'], [1000, 180, 'moho'], [1560, 350, 'moho'], [1000, 1000, 'moho'],
    [500, 320, 'huellas'], [1200, 900, 'huellas'], [760, 580, 'huellas'], [1400, 140, 'huellas'],
    [1100, 1080, 'papel'], [700, 460, 'papel'], [150, 1000, 'cafe'], [1060, 760, 'vela'], [1180, 740, 'vela'],
  ],

  salidaCamaleones: [[400, 508], [340, 508], [460, 508], [520, 508], [300, 508], [580, 508]],
  salidaCazadores: [[150, 1040], [220, 1040]],
});

;
// Fans of Rouflage · LOS COCHES APARCADOS (rediseño elegido por Daniel el 26-10-2026): seis modelos modernos INVENTADOS (sin marcas, logotipos ni
// rejillas de ningún fabricante), vistos desde arriba con el morro hacia arriba y centrados en (0, 0), en la misma plaza de siempre. Con el estilo
// del coche del jefe (dibujo-roaster.js): contorno grueso, un lado en sombra y reflejos en el cristal. pintaCoche (dibujo-parking.js) elige
// modelo y color por la variante del mueble (m.v): compacto, berlina eléctrica, todoterreno, pickup, monovolumen y mini eléctrico.
'use strict';
const CB = {};
(() => {
  const N = '#1b1526', G = '#2c2538', CR = '#9fd6e8';
  const rueda = (c, x, y, h = 12) => { forma(c, caja(x - 3.5, y - h / 2, 7, h, 2.5), OL, 0); forma(c, caja(x - 2, y - h / 2 + 2, 4, h - 4, 1.2), '#4a4458', 1); };
  const sombra = () => {};      // la sombra la pone pintaCoche, sin girar
  // el lado en sombra y el brillo, recortados a la carrocería
  const volumen = (c, cuerpo, col) => {
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    c.fillStyle = tono(col, -0.16); c.fillRect(8, -40, 30, 80);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-16, -40, 3, 80);
    c.restore();
  };
  // cristal oscuro con dos reflejos
  const cristal = (c, traza, lw = 2.5) => {
    forma(c, traza, N, lw);
    c.save(); c.beginPath(); traza(c); c.clip();
    c.fillStyle = G; c.fillRect(-30, -40, 24, 80);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(-10, -40); c.lineTo(-5, -40); c.lineTo(-17, 10); c.lineTo(-22, 10); c.closePath(); c.fill();
    c.fillStyle = 'rgba(159,214,232,0.3)'; c.beginPath(); c.moveTo(0, -40); c.lineTo(3, -40); c.lineTo(-9, 10); c.lineTo(-12, 10); c.closePath(); c.fill();
    c.restore();
  };
  const espejos = (c, y, col, w = 19) => { forma(c, poli(-w, y, -w - 5, y + 1, -w - 4.5, y + 4, -w, y + 3.5), col, 1.8); forma(c, poli(w, y, w + 5, y + 1, w + 4.5, y + 4, w, y + 3.5), tono(col, -0.16), 1.8); };

  // 1 · COMPACTO: un utilitario corto y redondito, capó corto y la luna de atrás casi vertical
  CB.compacto = (c, col) => {
    sombra(c, 21, 25);
    for (const [x, y] of [[-17, -13], [17, -13], [-17, 13], [17, 13]]) rueda(c, x, y, 11);
    const cuerpo = cc => rrPathRF(cc, -17, -22, 34, 44, 11);
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    raya(c, [-9, -21, -11, -12], 'rgba(32,16,44,0.3)', 1.2); raya(c, [9, -21, 11, -12], 'rgba(32,16,44,0.3)', 1.2);
    cristal(c, cc => { cc.moveTo(-12, -10); cc.lineTo(12, -10); cc.lineTo(14, -2); cc.lineTo(14, 14); cc.lineTo(11, 17); cc.lineTo(-11, 17); cc.lineTo(-14, 14); cc.lineTo(-14, -2); cc.closePath(); });
    forma(c, caja(-11, -1, 22, 13, 4), tono(col, 0.06), 2);      // el techo, del color
    for (const s of [-1, 1]) { forma(c, poli(s * 15, -19, s * 8, -21.5, s * 8, -19, s * 13, -16.5), '#fff6ea', 1.4); forma(c, poli(s * 15, 19, s * 9, 21.5, s * 9, 19.5, s * 14, 17.5), '#ff4b5c', 1.4); }
    espejos(c, -9, col, 17);
  };
  // 2 · BERLINA ELÉCTRICA: larga y lisa, sin rejilla, techo entero de cristal y una tira de luz de lado a lado delante y detrás
  CB.berlina = (c, col) => {
    sombra(c, 21, 27);
    for (const [x, y] of [[-18, -15], [18, -15], [-18, 15], [18, 15]]) rueda(c, x, y, 12);
    const cuerpo = poli(-12, -25, 12, -25, 18, -19, 19.5, -6, 19.5, 14, 17, 22, 11, 25, -11, 25, -17, 22, -19.5, 14, -19.5, -6, -18, -19);
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    raya(c, [-13, -22, -15, -11], 'rgba(32,16,44,0.28)', 1.2); raya(c, [13, -22, 15, -11], 'rgba(32,16,44,0.28)', 1.2);
    cristal(c, poli(-12, -11, 12, -11, 15.5, -4, 15.5, 13, 12, 19, -12, 19, -15.5, 13, -15.5, -4));
    raya(c, [-14, -1, 14, -1], 'rgba(255,255,255,0.2)', 1); raya(c, [-14.5, 9, 14.5, 9], 'rgba(255,255,255,0.15)', 1);
    forma(c, caja(-14, -24.5, 28, 2.4, 1.2), '#fff6ea', 1.4);      // la tira de luz delantera
    forma(c, caja(-15, 22.3, 30, 2.2, 1.1), '#ff4b5c', 1.4);      // y la de atrás
    for (const s of [-1, 1]) raya(c, [s * 19.6, -2, s * 19.6, 2], OL, 2.2);      // las manetas escondidas
    espejos(c, -10, col, 19.5);
  };
  // 3 · TODOTERRENO (SUV): cuadrado y alto, con los pasos de rueda negros, barras en el techo y un portón con la rueda de repuesto
  CB.suv = (c, col) => {
    sombra(c, 23, 27);
    for (const [x, y] of [[-18.5, -14], [18.5, -14], [-18.5, 14], [18.5, 14]]) rueda(c, x, y, 13);
    for (const [x, y] of [[-19.5, -14], [19.5, -14], [-19.5, 14], [19.5, 14]]) forma(c, caja(x - 2.5, y - 8, 5, 16, 2), G, 1.6);      // los pasos de rueda de plástico
    const cuerpo = cc => rrPathRF(cc, -18, -24, 36, 48, 5);
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    forma(c, caja(-14, -23, 28, 4, 1.5), G, 1.6);      // la parrilla ancha, de plástico negro
    for (const s of [-1, 1]) forma(c, caja(s > 0 ? 6 : -14, -23.5, 8, 2.5, 1), '#fff6ea', 1.2);
    cristal(c, poli(-14, -12, 14, -12, 15, -8, 15, 18, -15, 18, -15, -8));
    forma(c, caja(-13, -7, 26, 23, 3), tono(col, 0.05), 2.2);      // el techo, del color
    for (const x of [-10, 10]) { raya(c, [x, -6, x, 15], OL, 3.4); raya(c, [x, -6, x, 15], '#b8bcc6', 1.6); }      // las barras
    forma(c, caja(-15, 21, 30, 2.5, 1), '#ff4b5c', 1.3);
    forma(c, ovalo(0, 25.5, 6, 2.6), OL, 0); forma(c, ovalo(0, 25.2, 4.5, 1.8), '#4a4458', 0);      // la rueda de repuesto, detrás
    espejos(c, -12, col, 18);
  };
  // 4 · PICKUP: cabina delante y caja abierta detrás, con sus nervios y una caja de herramientas
  CB.pickup = (c, col) => {
    sombra(c, 22, 28);
    for (const [x, y] of [[-18, -15], [18, -15], [-18, 15], [18, 15]]) rueda(c, x, y, 13);
    const cuerpo = cc => rrPathRF(cc, -18, -26, 36, 52, 5);
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    forma(c, caja(-15, -25, 30, 4, 1.5), G, 1.6); for (const x of [-11, -5, 1, 7]) raya(c, [x, -24.5, x + 3, -21.5], '#6d6680', 1);      // la rejilla
    for (const s of [-1, 1]) forma(c, caja(s > 0 ? 9 : -16, -25.5, 7, 3, 1), '#fff6ea', 1.2);
    raya(c, [0, -21, 0, -13], 'rgba(32,16,44,0.3)', 1.2);      // el nervio del capó
    cristal(c, poli(-14, -12, 14, -12, 15, -8, 15, 2, -15, 2, -15, -8));
    forma(c, caja(-13, -6, 26, 7, 2), tono(col, 0.05), 2);
    forma(c, caja(-15, 4, 30, 20, 2), tono(col, -0.3), 2.5);      // la caja, por dentro
    for (const x of [-9, -3, 3, 9]) raya(c, [x, 6, x, 22], 'rgba(255,255,255,0.18)', 1.6);
    forma(c, caja(-12, 6, 13, 7, 1.5), '#ffcb3d', 1.6); raya(c, [-7.5, 6, -7.5, 13], OL, 1.4);      // la caja de herramientas
    for (const s of [-1, 1]) forma(c, caja(s > 0 ? 12 : -17, 24, 5, 2.4, 1), '#ff4b5c', 1.2);
    espejos(c, -11, col, 18);
  };
  // 5 · MONOVOLUMEN: capó cortito y un techo muy largo, con el raíl de la puerta corredera y ventanillas detrás
  CB.mono = (c, col) => {
    sombra(c, 21, 28);
    for (const [x, y] of [[-18, -17], [18, -17], [-18, 16], [18, 16]]) rueda(c, x, y, 12);
    const cuerpo = cc => { cc.moveTo(-10, -27); cc.lineTo(10, -27); cc.quadraticCurveTo(18, -25, 18.5, -16); cc.lineTo(18.5, 22); cc.quadraticCurveTo(18.5, 26, 14, 26); cc.lineTo(-14, 26); cc.quadraticCurveTo(-18.5, 26, -18.5, 22); cc.lineTo(-18.5, -16); cc.quadraticCurveTo(-18, -25, -10, -27); cc.closePath(); };
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    for (const s of [-1, 1]) forma(c, poli(s * 15, -22, s * 8, -26, s * 8, -24, s * 13, -20), '#fff6ea', 1.4);
    cristal(c, poli(-13, -19, 13, -19, 15.5, -13, -15.5, -13));      // el parabrisas, enorme e inclinado
    forma(c, caja(-15, -12, 30, 34, 4), tono(col, 0.05), 2.4);      // el techo largo
    cristal(c, caja(-12, -9, 24, 9, 2), 1.8);      // el techo solar
    for (const s of [-1, 1]) raya(c, [s * 18.6, -2, s * 18.6, 12], OL, 2.6);      // el raíl de la corredera
    forma(c, caja(-15, 23, 30, 2.4, 1.2), '#ff4b5c', 1.3);
    espejos(c, -15, col, 18.5);
  };
  // 6 · MINI ELÉCTRICO: de dos plazas, cortísimo, casi todo burbuja de cristal, con el enchufe en un lado
  CB.mini = (c, col) => {
    sombra(c, 19, 20);
    for (const [x, y] of [[-16, -10], [16, -10], [-16, 10], [16, 10]]) rueda(c, x, y, 10);
    const cuerpo = cc => rrPathRF(cc, -16, -18, 32, 36, 12);
    forma(c, cuerpo, col, 3); volumen(c, cuerpo, col);
    cristal(c, cc => rrPathRF(cc, -12.5, -11, 25, 24, 9));
    forma(c, caja(-9, -4, 18, 11, 4), tono(col, 0.06), 2);      // la franja del techo, del color
    for (const s of [-1, 1]) { forma(c, ovalo(s * 9, -16, 3.6, 1.8), '#fff6ea', 1.3); forma(c, ovalo(s * 9, 16.2, 3.4, 1.6), '#ff4b5c', 1.3); }
    forma(c, ovalo(16.2, 3, 1.8, 2.6), '#7ee04a', 1.4);      // la tapa del enchufe
    espejos(c, -8, col, 16);
  };
})();

;
// Fans of Rouflage · EL DIBUJO DEL PARKING: asfalto (fácil), la rampa de rayas y la zona de aceite (difíciles), el hormigón de las paredes
// con su franja amarilla, los coches aparcados, las columnas numeradas y el EVENTO «faros» (la alarma): un coche con alguien andando a su lado enciende
// los faros (dos conos pequeños) y se queda encendido mientras haya un infiltrado cerca: es una pista. A quien pilla el haz se le ve como si le dieran con una linterna.
'use strict';

const COCHES = ['#e0484f', '#3a7de0', '#f2c230', '#59e07a', '#f1e6cc', '#8b3dff'];

Object.assign(SUELOS, {
  // asfalto: gris oscuro casi liso, con alguna grieta y rodadas suaves (FÁCIL)
  asfalto(c, z, R) {
    c.fillStyle = '#474a55'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 501);
      if (h < 0.1) { c.fillStyle = '#434650'; c.fillRect(i * 20, j * 20, 20, 20); } else if (h > 0.95) { c.fillStyle = '#4c4f5b'; c.fillRect(i * 20, j * 20, 20, 20); }
      if (h > 0.4 && h < 0.42) raya(c, [i * 20 + 3, j * 20 + 4, i * 20 + 10, j * 20 + 12, i * 20 + 8, j * 20 + 18], '#33363f', 1.5);   // una grieta
    }
  },
  // la rampa: franjas amarillas y negras en diagonal, con el canto de hormigón (DIFÍCIL)
  rampa(c, z, R) {
    peligro(c, z.px, z.py, z.pw, z.ph, 26);
    c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = z.py; y < z.py + z.ph; y += 40) c.fillRect(z.px, y, z.pw, 20);
    c.fillStyle = '#80848f'; c.fillRect(z.px, z.py, 10, z.ph); c.fillRect(z.px + z.pw - 10, z.py, 10, z.ph);
    c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(z.px + 10, z.py); c.lineTo(z.px + 10, z.py + z.ph); c.moveTo(z.px + z.pw - 10, z.py); c.lineTo(z.px + z.pw - 10, z.py + z.ph); c.stroke();
  },
  // asfalto con charcos de aceite tornasolados (DIFÍCIL)
  aceite(c, z, R) {
    SUELOS.asfalto(c, z, R);
    for (let k = 0; k < Math.round(z.pw * z.ph / 5500); k++) {
      const x = z.px + 20 + hash2(k, 1, 511) * (z.pw - 40), y = z.py + 16 + hash2(k, 2, 512) * (z.ph - 32), r = 16 + hash2(k, 3, 513) * 22;
      mancha(c, x, y, r, '#1b1a26', k + 40);
      mancha(c, x + 3, y - 2, r * 0.7, 'rgba(120,60,180,0.45)', k + 41); mancha(c, x - 4, y + 3, r * 0.45, 'rgba(40,180,200,0.45)', k + 42); mancha(c, x + 2, y + 1, r * 0.25, 'rgba(240,200,60,0.5)', k + 43);
    }
  },
  // la caseta del vigilante: baldosas blancas pequeñas con alguna rota
  baldosin(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const h = hash2(i, j, 521); c.fillStyle = h < 0.1 ? '#d6d2c4' : '#ebe7da'; c.fillRect(i * 20, j * 20, 20, 20); }
    c.strokeStyle = '#bdb8a8'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 20, j0 * 20); c.lineTo(i * 20, j1 * 20); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 20, j * 20); c.lineTo(i1 * 20, j * 20); }
    c.stroke();
  },
});

Object.assign(PAPELES, {
  // hormigón del parking: gris con la franja amarilla, tuberías arriba y, de vez en cuando, un número de planta pintado con plantilla
  hormigonP(c, t) {
    c.fillStyle = '#80848f'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = '#767a85'; for (let x = Math.floor(t.x0 / 80) * 80; x < t.x1; x += 80) if (hash2(x, t.y0, 531) > 0.5) c.fillRect(x, t.y0, 40, t.y1 - t.y0);
    c.fillStyle = '#f2c230'; c.fillRect(t.x0, t.y1 - 24, t.x1 - t.x0, 9);
    raya(c, [t.x0, t.y0 + 8, t.x1, t.y0 + 8], OL, 7); raya(c, [t.x0, t.y0 + 8, t.x1, t.y0 + 8], '#9aa0ad', 4);
    for (let x = Math.floor(t.x0 / 240) * 240 + 120; x < t.x1; x += 240) if (x > t.x0 + 30) rotulo(c, 'P-2', x, t.y0 + 30, 16, 'rgba(32,16,44,0.45)');
    c.fillStyle = '#5c606b'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
  // la caseta: cristal azulado con marco de aluminio
  cristal(c, t) {
    c.fillStyle = '#9fd6e8'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(t.x0, t.y1); c.lineTo(t.x0 + 30, t.y0); c.lineTo(t.x0 + 50, t.y0); c.lineTo(t.x0 + 20, t.y1); c.closePath(); c.fill();
    c.strokeStyle = '#c8ccd6'; c.lineWidth = 4; c.beginPath(); for (let x = Math.floor(t.x0 / 60) * 60; x <= t.x1; x += 60) { c.moveTo(x, t.y0); c.lineTo(x, t.y1); } c.stroke();
    c.fillStyle = '#6d7380'; c.fillRect(t.x0, t.y1 - 8, t.x1 - t.x0, 8);
  },
});

// el coche visto desde arriba, centrado en (cx, cy) y girado `giro` (0 = mirando hacia arriba); la sombra va aparte, sin girar (sx, sy).
// El modelo y el color salen de la variante (m.v): cada plaza un coche distinto (los dibujos, en coches.js)
const MODELOS_COCHE = ['compacto', 'berlina', 'suv', 'pickup', 'mono', 'mini'];
function pintaCoche(c, m, cx, cy, giro, sx, sy) {
  const v = Math.abs(m.v | 0), col = COCHES[(v * 5 + 2) % COCHES.length], mod = MODELOS_COCHE[v % MODELOS_COCHE.length];
  forma(c, ovalo(sx, sy, giro % Math.PI ? 27 : 25, giro % Math.PI ? 25 : 27), 'rgba(24,12,40,0.28)', 0);
  c.save(); c.translate(cx, cy); c.rotate(giro); c.lineJoin = 'round'; c.lineCap = 'round';
  CB[mod](c, col);
  c.restore();
}

Object.assign(TIPOS_MUEBLE, {
  // un coche aparcado visto desde arriba (como todo el suelo del mapa): ruedas, carrocería, capó, parabrisas, techo y luna trasera.
  // Con `arriba: true` mira hacia arriba (faros arriba); si no, hacia abajo. Ocupa 44 × 46: el hueco de su plaza.
  coche: { w: 44, d: 46, h: 12, pinta(c, m) { pintaCoche(c, m, 0, -23, m.arriba ? 0 : Math.PI, 2, -19); } },
  // el mismo coche aparcado a lo largo de una calle (los de las calles de la urbanización): mira a la izquierda (`izq: true`) o a la derecha. Ocupa 46 × 44.
  cocheH: { w: 46, d: 44, h: 12, pinta(c, m) { pintaCoche(c, m, 0, -22, m.izq ? -Math.PI / 2 : Math.PI / 2, 2, -17); } },
  // una columna de hormigón con su franja y su número
  columna: { w: 28, d: 18, h: 62, pinta(c, m) {
    forma(c, caja(-14, -72, 28, 72, 2), '#8e929d'); c.fillStyle = '#767a85'; c.fillRect(5, -70, 7, 68);
    c.fillStyle = '#f2c230'; c.fillRect(-14, -30, 28, 10); c.strokeStyle = OL; c.lineWidth = 1.5; c.strokeRect(-14, -30, 28, 10);
    rotulo(c, String((m.v || 0) + 1), 0, -50, 15, '#fff6ea', OL);
    forma(c, caja(-16, -80, 32, 10, 2), '#7d818c', 2.5); forma(c, caja(-16, -8, 32, 8, 2), '#5c606b', 2.5);
  } },
  // el parquímetro: un poste con pantalla
  parquimetro: { w: 16, d: 10, h: 40, senuelo: true, pinta(c) {
    raya(c, [0, -2, 0, -24], OL, 7); raya(c, [0, -2, 0, -24], '#6d7380', 4);
    forma(c, caja(-9, -44, 18, 22, 3), '#3a7de0', 2.5); forma(c, caja(-6, -40, 12, 8, 1), '#9fd6e8', 1.5); punto(c, 0, -27, 2, '#f2c230');
  } },
});

Object.assign(PEGATINAS_EXTRA, {
  // las líneas blancas de una plaza (debajo de cada coche)
  plaza(c, x, y) { c.strokeStyle = 'rgba(255,246,234,0.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 30, y - 50); c.lineTo(x - 30, y + 2); c.moveTo(x + 30, y - 50); c.lineTo(x + 30, y + 2); c.stroke(); },
  flechaSuelo(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(s % 2 ? Math.PI : 0); c.fillStyle = 'rgba(255,246,234,0.7)'; c.beginPath(); c.moveTo(-7, 24); c.lineTo(7, 24); c.lineTo(7, -6); c.lineTo(18, -6); c.lineTo(0, -28); c.lineTo(-18, -6); c.lineTo(-7, -6); c.closePath(); c.fill(); c.restore(); },
  rodada(c, x, y, s) { c.strokeStyle = 'rgba(20,18,30,0.35)'; c.lineWidth = 5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x - 50, y); c.quadraticCurveTo(x, y + (hash2(s, 1, 541) - 0.5) * 30, x + 50, y); c.moveTo(x - 50, y + 14); c.quadraticCurveTo(x, y + 14 + (hash2(s, 1, 541) - 0.5) * 30, x + 50, y + 14); c.stroke(); c.setLineDash([]); },
});

/* ---------- el evento: la alarma de los coches ---------- */
// Un coche con alguien andando a su lado salta como una alarma y enciende los faros blancos (dos conos pequeños, uno por faro). Se queda encendido
// mientras haya un infiltrado relativamente cerca (así sirve de pista) y se apaga cuando se marcha. Cada coche tiene su propio estado.
const ALARMA = { cerca: 34, rango: 240, minimo: 1.5 };
EVENTOS.faros = {
  primero: 0, cada: 0, dura: 1e9,      // vigila durante toda la caza
  nuevo() { return { coches: MUEBLES.filter(m => m.t === 'coche' || m.t === 'cocheH').map(m => ({ m, luz: false, t: 0 })) }; },
  empieza() {},
  avanza(est, dt) {
    for (const k of est.coches) {
      const m = k.m;
      if (k.luz) {
        k.t += dt;
        if (k.t > ALARMA.minimo && !infiltradoCerca(m.x, m.y - 23, ALARMA.rango)) k.luz = false;
      } else if (alguienPasa(m.pisa, ALARMA.cerca)) {
        k.luz = true; k.t = 0; play('luces');
        if (J.yo && J.yo.clase === 'camaleon' && Math.hypot(J.yo.x - m.x, J.yo.y - m.y) < 420) avisa(tr('¡Salta la alarma de un coche!'), 'aviso');
      }
    }
  },
  termina() {},
  focos(est) {
    const out = [];
    for (const k of est.coches) {
      if (!k.luz || (k.t < 0.5 && Math.floor(k.t * 20) % 2)) continue;      // al saltar parpadean un instante
      const m = k.m;
      if (m.t === 'cocheH') {      // aparcado a lo largo de la calle: los faros miran a un lado
        const sx = m.izq ? -1 : 1;
        for (const dy of [-14, 14]) out.push({ x: m.x + sx * 21, y: m.y - 22 + dy, dir: m.izq ? Math.PI : 0, ang: 0.17, largo: 240 });
        continue;
      }
      const arr = !!m.arriba, y = arr ? m.y - 44 : m.y - 2;
      for (const dx of [-14, 14]) out.push({ x: m.x + dx, y, dir: arr ? -Math.PI / 2 : Math.PI / 2, ang: 0.17, largo: 240 });      // un cono pequeño por faro
    }
    return out;
  },
  pintaEncima(c, est) {
    for (const f of this.focos(est)) {
      const pts = abanicoFoco(f, []);
      c.fillStyle = 'rgba(255,246,222,0.24)'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]); c.closePath(); c.fill();
      punto(c, f.x, f.y, 5, '#fff6ea');
    }
  },
};

;
// Fans of Rouflage · EL MICROBLIZZ ROASTER, el coche del jefe, aparcado en su plaza del parking: un superdeportivo blanco en cuña, muy bajo, con el techo
// de cristal negro, faros finos, llantas oscuras, alerón y la matrícula «JEFE 1» (una parodia nuestra: sin marcas de verdad). Es un mueble como los demás
// coches (choca y tapa la vista) y lleva el EVENTO «turbo»: cada 12-20 s (sacado de la semilla) avisa 1,2 s antes (faros que parpadean, ronroneo,
// flechas en el suelo) y suelta chorros de aire por los escapes o por las rejillas de los lados que EMPUJAN a quien anda cerca (con choques: nunca
// dentro de una pared ni fuera del mapa). A un colado congelado solo le hace temblar. El horario va con el reloj de la caza (J.reloj, que en el PvP
// manda el anfitrión): en todos los navegadores sopla a la vez; cada uno empuja a lo suyo (eventoLeToca: su personaje y, el anfitrión, la máquina).
'use strict';

/* ---------- el coche ---------- */
const ROASTER = { w: 54, d: 78, aviso: 1.2, sopla: 1.3, fuerza: 470, freno: 4.4, largo: 175, lado: 150, salto: 2.6, alto: 48 };
// muy de vez en cuando (1 de cada ~12 ráfagas) el coche SALTA: los chorros de abajo lo levantan, se queda un instante en el aire y baja frenando con
// chorros hasta caer en su plaza. Los chorros del despegue y del aterrizaje empujan como los demás.
const altoRoaster = t => t < 0.5 ? ROASTER.alto * Math.sin(t / 0.5 * Math.PI / 2) : t < 1.3 ? ROASTER.alto + Math.sin((t - 0.5) * 9) * 2.5 : ROASTER.alto * (1 - (u => u * u * (3 - 2 * u))(Math.min(1, (t - 1.3) / (ROASTER.salto - 1.3))));
const soplaRoaster = p => p.tipo === 'salto' ? ROASTER.salto : ROASTER.sopla;
const chorroSalto = (p, t) => p.tipo !== 'salto' || t < 0.55 || t > 1.75;      // en el salto, soplan al despegar y al frenar la caída

Object.assign(TIPOS_MUEBLE, {
  // visto desde arriba con el morro hacia arriba; ocupa 54 × 78 (una plaza grande)
  roaster: { w: ROASTER.w, d: ROASTER.d, h: 10, pinta(c) {
    const B = '#f6f2ea', S = '#d8d2c8', N = '#1b1526', G = '#2c2538';
    forma(c, c2 => poli(-12, -80, 12, -80, 25, -66, 27, -32, 27, -4, 20, 3, -20, 3, -27, -4, -27, -32, -25, -66)(c2), 'rgba(24,12,40,0.3)', 0);      // la sombra
    // las ruedas: anchas, oscuras, con la llanta de radios asomando
    for (const [x, y, h] of [[-25, -62, 15], [25, -62, 15], [-26, -22, 18], [26, -22, 18]]) {
      forma(c, caja(x - 4.5, y - h / 2, 9, h, 3), OL, 0);
      forma(c, caja(x - 2.5, y - h / 2 + 2.5, 5, h - 5, 1.5), '#4a4458', 1.2);
      raya(c, [x, y - h / 2 + 3, x, y + h / 2 - 3], '#7a7388', 1.2);
    }
    // la carrocería: una cuña de aristas rectas, estrecha en el morro y ancha en las aletas de atrás
    const cuerpo = poli(-9, -82, 9, -82, 20, -73, 23, -60, 20, -48, 25, -38, 26, -10, 22, -1, -22, -1, -26, -10, -25, -38, -20, -48, -23, -60, -20, -73);
    forma(c, cuerpo, B, 3);
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    c.fillStyle = S; c.beginPath(); c.moveTo(8, -82); c.lineTo(30, -82); c.lineTo(30, 4); c.lineTo(14, 4); c.lineTo(17, -40); c.closePath(); c.fill();      // el lado en sombra
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.moveTo(-17, -71); c.lineTo(-11, -79); c.lineTo(-9, -79); c.lineTo(-15, -66); c.closePath(); c.fill();   // brillo del morro
    c.restore();
    // las aristas: del morro a las aletas y la del capó, finas, como chapa doblada
    raya(c, [-9, -81, -14, -56, -20, -48], 'rgba(32,16,44,0.4)', 1.4); raya(c, [9, -81, 14, -56, 20, -48], 'rgba(32,16,44,0.4)', 1.4);
    raya(c, [0, -80, 0, -60], 'rgba(32,16,44,0.28)', 1.2);
    // las tomas del capó: dos rajas oscuras en flecha
    forma(c, poli(-10, -66, -3, -70, -3, -67, -9, -63), N, 1.4); forma(c, poli(10, -66, 3, -70, 3, -67, 9, -63), N, 1.4);
    // los faros: dos rayas finas y afiladas, y la boca del morro
    forma(c, poli(-19, -72, -9, -80, -7, -79, -17, -69), '#fff6ea', 1.6); forma(c, poli(19, -72, 9, -80, 7, -79, 17, -69), '#fff6ea', 1.6);
    forma(c, poli(-6, -81.5, 6, -81.5, 4, -79, -4, -79), N, 1.2);
    // los retrovisores, pequeños y en punta
    forma(c, poli(-20, -52, -27, -50, -26, -47, -20, -48), B, 2); forma(c, poli(20, -52, 27, -50, 26, -47, 20, -48), S, 2);
    // el techo: una burbuja de cristal negro, con su arista y sus reflejos
    const techo = poli(-11, -56, 11, -56, 16, -46, 16, -26, 12, -16, -12, -16, -16, -26, -16, -46);
    forma(c, techo, N, 3);
    c.save(); c.beginPath(); techo(c); c.clip();
    c.fillStyle = G; c.fillRect(-17, -57, 13, 42);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(-9, -55); c.lineTo(-3, -55); c.lineTo(-13, -33); c.lineTo(-16, -33); c.lineTo(-16, -40); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(1, -55); c.lineTo(4, -55); c.lineTo(-8, -24); c.lineTo(-11, -24); c.closePath(); c.fill();
    c.fillStyle = 'rgba(159,214,232,0.35)'; c.beginPath(); c.moveTo(8, -26); c.lineTo(16, -42); c.lineTo(16, -30); c.lineTo(12, -22); c.closePath(); c.fill();
    c.restore();
    raya(c, [-11, -46, 11, -46], 'rgba(255,255,255,0.18)', 1.2);      // la junta del parabrisas
    // las rejillas de los lados (de ahí salen los chorros): triángulos oscuros con lamas
    for (const s of [-1, 1]) {
      forma(c, poli(s * 18, -44, s * 25, -37, s * 25, -24, s * 18, -30), N, 1.8);
      for (const y of [-36, -31.5, -27]) raya(c, [s * 19.5, y - 1.5, s * 23.5, y + 1], '#6d6680', 1.2);
    }
    // la tapa del motor con sus lamas, detrás del techo
    forma(c, poli(-12, -15, 12, -15, 15, -6, -15, -6), S, 2);
    for (const y of [-12.5, -9.5]) raya(c, [-10, y, 10, y], 'rgba(32,16,44,0.55)', 1.6);
    // el alerón negro de punta a punta, con sus aletas
    forma(c, caja(-25, -6, 50, 5, 1.5), G, 2.2); forma(c, caja(-25, -8, 4, 9, 1), G, 1.8); forma(c, caja(21, -8, 4, 9, 1), G, 1.8);
    raya(c, [-21, -4, 21, -4], 'rgba(255,255,255,0.22)', 1);
    // pilotos traseros: dos rayas rojas finas
    forma(c, poli(-22, -1, -11, -1, -12, 1.5, -21, 1.5), '#ff4b5c', 1.4); forma(c, poli(22, -1, 11, -1, 12, 1.5, 21, 1.5), '#ff4b5c', 1.4);
    // la matrícula y los cuatro escapes
    for (const x of [-19.5, -15, 15, 19.5]) { forma(c, ovalo(x, 4.2, 2.3, 2.1), '#b8bcc6', 1.3); forma(c, ovalo(x, 4.4, 1.3, 1.1), OL, 0); }
    forma(c, caja(-11, 0, 22, 7.5, 1.5), '#fff6ea', 1.6); c.fillStyle = '#3a7de0'; c.fillRect(-10.2, 0.8, 2.6, 5.9);
    const mat = tr('JEFE 1'); c.font = '800 6px ' + LETRA_UI; const ancho = c.measureText(mat).width;
    rotulo(c, mat, 1.3, 4, 6 * Math.min(1, 16 / ancho), OL, null, LETRA_UI);
  } },
});

Object.assign(PEGATINAS_EXTRA, {
  // la plaza del jefe: más ancha, con las rayas amarillas y «SOLO JEFE» pintado delante
  plazaJefe(c, x, y) {
    c.strokeStyle = 'rgba(242,194,48,0.85)'; c.lineWidth = 3.5; c.beginPath();
    c.moveTo(x - 40, y - 96); c.lineTo(x - 40, y + 6); c.moveTo(x + 40, y - 96); c.lineTo(x + 40, y + 6); c.stroke();
    c.save(); c.globalAlpha = 0.75; rotulo(c, tr('SOLO JEFE'), x, y - 112, 15, '#f2c230'); c.restore();
  },
});

/* ---------- el sonido ---------- */
Object.assign(SFX, {
  // el aviso: el motor ronronea y dos pitidos cortos (el cierre centralizado)
  turboAviso: (v = 1, out = master) => { tonoEn(out, 52, 78, 1.1, 'sawtooth', 0.07 * v); tonoEn(out, 104, 150, 1.1, 'square', 0.018 * v); tonoEn(out, 1320, 1320, 0.08, 'square', 0.05 * v, 0.08); tonoEn(out, 1320, 1320, 0.08, 'square', 0.05 * v, 0.3); },
  // el chorro: ¡FIUUU! (aire que silba y baja)
  turboSopla: (v = 1, out = master) => { ruidoEn(out, 1.1, 0.2 * v, 2200, 'bandpass'); ruidoEn(out, 0.5, 0.1 * v, 5200, 'highpass'); tonoEn(out, 1500, 420, 0.6, 'sine', 0.05 * v); agachaMusica(0.7); },
});
Object.assign(THROTTLE, { turboAviso: 400, turboSopla: 400 });

/* ---------- el evento ---------- */
// por dónde sopla cada chorro, en el mundo: el origen, la dirección (dx, dy) y lo largo que llega
function chorrosRoaster(m, tipo) {
  if (tipo === 'salto') tipo = 'todo';
  const atras = { x: m.x, y: m.y + 6, dx: 0, dy: 1, largo: ROASTER.largo, ancho: 22 };
  const lados = [-1, 1].map(s => ({ x: m.x + s * 29, y: m.y - 30, dx: s, dy: 0, largo: ROASTER.lado, ancho: 22 }));
  return tipo === 'atras' ? [atras] : tipo === 'lados' ? lados : [atras, ...lados];
}
// ¿le pilla el chorro a alguien con los pies en (x, y)? Devuelve lo metido que está (0 = en la boca, 1 = al final) o -1
function enChorro(ch, x, y) {
  const px = x - ch.x, py = (y - 18) - ch.y;      // el cuerpo, no solo los pies
  const a = px * ch.dx + py * ch.dy, b = Math.abs(px * ch.dy - py * ch.dx);
  if (a < -8 || a > ch.largo) return -1;
  if (b > ch.ancho + 16 + Math.max(0, a) * 0.22) return -1;
  return Math.max(0, a) / ch.largo;
}
EVENTOS.turbo = {
  primero: 0, cada: 0, dura: 1e9,      // vigila toda la caza; el horario lo lleva él con el reloj de la caza
  nuevo(cfg, azar) {
    const m = MUEBLES.find(q => q.t === 'roaster'), plan = [];
    const az = azarDe((azar() * 2147483647) | 0);
    // el horario, en segundos que le quedan al reloj de la caza, de 900 hacia abajo: así vale para cualquier duración y al volver a una partida
    for (let r = 900 - 6; r > 1; r -= 12 + az() * 8) { const k = az(); plan.push({ r: Math.round(r * 10) / 10, tipo: k < 0.08 ? 'salto' : k < 0.42 ? 'atras' : k < 0.76 ? 'lados' : 'todo' }); }
    return { m, plan, top: 0, act: null, fase: '', empujes: new Map(), parts: [], primera: true };
  },
  empieza() {},
  // la ráfaga que toca ahora mismo según el reloj (o null): aviso los 1,2 s de antes y luego sopla
  ahora(est) {
    const r = J.reloj;
    for (const p of est.plan) {
      if (p.r + ROASTER.aviso > est.top - 5) continue;      // ninguna en los primeros segundos de la caza
      if (r <= p.r + ROASTER.aviso && r > p.r - soplaRoaster(p)) return { p, fase: r > p.r ? 'aviso' : 'sopla', t: r > p.r ? p.r + ROASTER.aviso - r : p.r - r };
      if (p.r + ROASTER.aviso < r) break;
    }
    return null;
  },
  avanza(est, dt) {
    if (!est.m) return;
    est.top = Math.max(est.top, J.reloj);
    const a = this.ahora(est), m = est.m, antes = est.fase;
    est.act = a; est.fase = a ? a.fase + a.p.r : '';
    this.suenaCambio(est, a, m, antes);
    this.salto(est, a, m, antes);
    this.chorros(est, a, m, dt);
    this.siguenEmpujes(est, dt);
    this.avanzaPartes(est, dt);
  },
  // el aviso y el soplido: su sonido y su texto, una vez al cambiar de fase
  suenaCambio(est, a, m, antes) {
    if (a && est.fase !== antes) {
      if (a.fase === 'aviso') {
        suenaEn('turboAviso', m.x, m.y - 40);
        if (J.yo && lejos(J.yo.x, J.yo.y, m.x, m.y) < 520) tutoDi('mapa-turbo');
      } else {
        suenaEn('turboSopla', m.x, m.y - 40);
        const ch = chorrosRoaster(m, a.p.tipo)[0];
        if (volumenEn(m.x, m.y) > 0.05) fxTexto(ch.x + ch.dx * 62 + ch.dy * 64, ch.y + ch.dy * 50 - 36, tr('¡FIUUU!'), '#bff3ff', 20);
      }
    }
  },
  // el salto del coche: en el aire, el aviso y el aterrizaje
  salto(est, a, m, antes) {
    // los chorros: empujan a quien pillan (solo a lo que lleva este navegador) y echan aire, vaho y papelitos
    if (m) m.vuela = !!(a && a.fase === 'sopla' && a.p.tipo === 'salto' && altoRoaster(a.t) > 0.5);      // en el aire: dibujo.js no pinta el de la plaza
    if (a && a.fase === 'sopla' && a.p.tipo === 'salto' && est.fase !== antes) { fxTexto(m.x, m.y - 110, tr('¡AL AIRE!'), '#ffcb3d', 22); if (J.yo && lejos(J.yo.x, J.yo.y, m.x, m.y) < 650) misionEvento('coche'); }      // logro secreto (misiones.js)
    if (a && a.fase === 'sopla' && a.p.tipo === 'salto' && a.t > ROASTER.salto - 0.12 && !est.aterriza) { est.aterriza = true; suenaEn('turboSopla', m.x, m.y - 40); if (J.yo && lejos(J.yo.x, J.yo.y, m.x, m.y) < 360) CAM.tiembla = Math.max(CAM.tiembla, 0.25); for (let k = 0; k < 14; k++) { const ang = k / 14 * TAU; est.parts.push({ k: 'vaho', x: m.x + Math.cos(ang) * 30, y: m.y - 38 + Math.sin(ang) * 40, vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 90, t: 0, dur: 0.7, r: 6 }); } }
    if (!(a && a.p.tipo === 'salto')) est.aterriza = false;
  },
  // los chorros: empujan a quien pillan y echan aire, vaho y papelitos
  chorros(est, a, m, dt) {
    if (a && a.fase === 'sopla' && chorroSalto(a.p, a.t)) {
      const chs = chorrosRoaster(m, a.p.tipo), q = [1, 0.6, 0.3][graficosAdornos()] || 0.3;
      for (const ch of chs) { this.empujaEnChorro(est, ch); this.echaAire(est, ch, dt, q); }
    } else if (a && a.fase === 'aviso' && Math.random() < dt * 14) {      // el aviso: un poco de vaho que se escapa por donde va a soplar
      for (const ch of chorrosRoaster(m, a.p.tipo)) est.parts.push({ k: 'vaho', x: ch.x + rand(-6, 6), y: ch.y - 8 + rand(-6, 6), vx: ch.dx * rand(30, 70), vy: ch.dy * rand(30, 70) - 10, t: 0, dur: rand(0.5, 0.8), r: rand(3, 5) });
    }
  },
  // quien pilla el chorro (y las mascotas) sale empujado; los congelados solo tiemblan
  empujaEnChorro(est, ch) {
    for (const e of J.entes) {
      if (!eventoLeToca(e)) continue;
      const d = enChorro(ch, e.x, e.y); if (d < 0 || !seVen(ch.x, ch.y, e.x, e.y - 10)) continue;
      if (e.congelado || (e === J.yo && TALLER.abierto)) { if (e === J.yo) e.tiembla = Math.max(e.tiembla, 0.3); continue; }      // congelado: solo tiembla (no rompe su escondite)
      this.empuja(est, e, ch, d);
    }
    for (const k of MASC.lista) { const d = enChorro(ch, k.x, k.y); if (d >= 0) this.empuja(est, k, ch, d); }      // las mascotas, cada pantalla las suyas
  },
  // las partículas (solo se ven: cada navegador las suyas)
  echaAire(est, ch, dt, q) {
    for (let n = 0; n < 2; n++) if (est.parts.length < 150 && Math.random() < dt * 32 * q) {
      const k = Math.random(), lado = (Math.random() - 0.5) * ch.ancho * 1.4, v = rand(380, 560);
      const p = { x: ch.x + ch.dy * lado, y: ch.y - 8 + ch.dx * lado * 0.6, vx: ch.dx * v + ch.dy * rand(-60, 60), vy: ch.dy * v + ch.dx * rand(-40, 40), t: 0 };
      if (k < 0.5) Object.assign(p, { k: 'raya', dur: rand(0.3, 0.5) });
      else if (k < 0.72) Object.assign(p, { k: 'vaho', dur: rand(0.45, 0.7), r: rand(4, 7) });
      else Object.assign(p, { k: 'papel', dur: rand(0.7, 1.1), rot: rand(0, TAU), vr: rand(-14, 14), col: pick(['#fff6ea', '#fff6ea', '#f2c230', '#c98a3b', '#9fd6e8']),
        x: ch.x + ch.dx * rand(10, 90) + ch.dy * lado, y: ch.y + ch.dy * rand(10, 90) + ch.dx * lado * 0.6, vx: p.vx * 0.8, vy: p.vy * 0.8 - 40 });
      est.parts.push(p);
    }
  },
  siguenEmpujes(est, dt) {
    // los empujones siguen un ratito después de salir del chorro (frenando), con los choques de siempre
    for (const [e, v] of est.empujes) {
      v.t += dt; const f = Math.exp(-ROASTER.freno * v.t), dx = v.vx * f * dt, dy = v.vy * f * dt;
      if (e.fuera || e.congelado || f < 0.05) { est.empujes.delete(e); continue; }
      if (!mueve(e, dx, dy) && v.t > 0.15) est.empujes.delete(e);      // contra una pared o un mueble: se para ahí
      else if (e.clase && Math.abs(dx) > 0.3) e.mira = dx > 0 ? -1 : 1;      // mira hacia el coche mientras sale volando de espaldas
    }
  },
  avanzaPartes(est, dt) {
    for (let i = est.parts.length - 1; i >= 0; i--) {
      const p = est.parts[i]; p.t += dt;
      if (p.t >= p.dur) { est.parts.splice(i, 1); continue; }
      const fr = Math.exp(-(p.k === 'raya' ? 1.2 : 3) * dt); p.vx *= fr; p.vy *= fr; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'papel') { p.rot += p.vr * dt; p.vy += 60 * dt; } else if (p.k === 'vaho') p.r += 16 * dt;
    }
  },
  // un empujón: fuerte en la boca del chorro, más flojo al final; si ya iba volando, solo lo renueva
  empuja(est, e, ch, d) {
    const v = ROASTER.fuerza * (1 - d * 0.45), ya = est.empujes.get(e);
    const vx = ch.dx * v + ch.dy * Math.sign(e.x - ch.x || 1) * v * 0.18, vy = ch.dy * v + ch.dx * Math.sign(e.y - 18 - ch.y || 1) * v * 0.12;
    if (ya && ya.t < 0.35) return;
    est.empujes.set(e, { vx, vy, t: 0 });
    if (e === J.yo && !ya) {
      play('pop'); vibra(40); fxTexto(e.x, e.y - 76, tr('¡Uaaah!'), '#fff6ea');
      if (est.primera) { est.primera = false; SAVE.tuto = SAVE.tuto || {}; if (!SAVE.tuto['turbo-ay']) { SAVE.tuto['turbo-ay'] = 1; guardaPartida(); avisa(tr('El coche del jefe tiene el turbo puesto. Phony lo aparcó así.'), 'aviso'); } }
    }
  },
  // el salto: en el suelo, la sombra que se encoge con la altura; encima de todos, el coche en el aire con sus chorros hacia abajo
  pintaSuelo(c, est) {
    const a = est.act, m = est.m; if (!m || !a || a.fase !== 'sopla' || a.p.tipo !== 'salto') return;
    const h = altoRoaster(a.t), k = 1 - h / (ROASTER.alto * 2.2);
    c.save(); c.globalAlpha = 0.35; forma(c, ovalo(m.x, m.y - 38, 30 * k, 44 * k), 'rgba(24,12,40,1)', 0); c.restore();
  },
  pintaSalto(c, est, reloj) {      // lo llama pintaVelo: por encima de la oscuridad, para que el salto se vea aunque no le dé la linterna
    const a = est.act, m = est.m; if (!m || !a || a.fase !== 'sopla' || a.p.tipo !== 'salto') return;
    const h = altoRoaster(a.t); if (h <= 0.5) return;
    if (chorroSalto(a.p, a.t)) for (const [dx, dy] of [[-18, -66], [18, -66], [-18, -12], [18, -12]]) {      // cuatro chorros de aire bajo el coche hasta el suelo
      const x = m.x + dx, y0 = m.y + dy - h, y1 = m.y + dy, g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, 'rgba(234,246,255,0.85)'); g.addColorStop(1, 'rgba(234,246,255,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, y0); c.lineTo(x + 4, y0); c.lineTo(x + 11 + Math.sin(reloj * 30 + dx) * 2, y1); c.lineTo(x - 11, y1); c.closePath(); c.fill();
    }
    c.save(); c.translate(m.x, m.y - h); c.rotate(Math.sin(a.t * 5) * 0.05); c.scale(1 + h / 320, 1 + h / 320);
    TIPOS_MUEBLE.roaster.pinta(c);
    for (const sx of [-13, 13]) { const g = c.createRadialGradient(sx, -75, 1, sx, -75, 22); g.addColorStop(0, 'rgba(255,250,225,.95)'); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, -75, 22, 0, TAU); c.fill(); }      // con los faros encendidos
    c.restore();
  },
  termina() {},
  focos() { return []; },
  // por encima de todo (también de la oscuridad: el aire se ve aunque no le dé la linterna): faros, flechas, chorros y lo que vuela
  pintaVelo(c, est, t, reloj) {
    if (!est.m || J.fase !== 'caza') return;
    const m = est.m, a = est.act;
    this.pintaSalto(c, est, reloj);
    if (a && a.fase === 'aviso') {
      const on = (a.t * 7) % 1 < 0.55 ? 1 : 0.25;
      for (const s of [-1, 1]) {      // los faros parpadean (y los pilotos)
        const x = m.x + s * 13, y = m.y - 75, g = c.createRadialGradient(x, y, 1, x, y, 26);
        g.addColorStop(0, `rgba(255,250,225,${0.95 * on})`); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill();
        const xr = m.x + s * 16, yr = m.y, gr = c.createRadialGradient(xr, yr, 1, xr, yr, 16);
        gr.addColorStop(0, `rgba(255,75,92,${0.85 * on})`); gr.addColorStop(1, 'rgba(255,75,92,0)'); c.fillStyle = gr; c.beginPath(); c.arc(xr, yr, 16, 0, TAU); c.fill();
      }
      // flechas en el suelo que salen hacia donde va a soplar
      for (const ch of chorrosRoaster(m, a.p.tipo)) for (let k = 0; k < 3; k++) {
        const q = (a.t * 1.6 + k / 3) % 1, d = 26 + q * (ch.largo - 50), al = Math.sin(q * Math.PI) * 0.85;
        c.save(); c.translate(ch.x + ch.dx * d, ch.y - (ch.dy ? 0 : 6) + ch.dy * d); c.rotate(Math.atan2(ch.dy, ch.dx)); c.globalAlpha = al;
        forma(c, poli(-8, -15, 4, 0, -8, 15, -2, 15, 10, 0, -2, -15), '#ffcb3d', 2.6);
        c.restore();
      }
      c.globalAlpha = 1;
    }
    if (a && a.fase === 'sopla' && chorroSalto(a.p, a.t)) {      // las líneas de viento de dibujo animado: rayas onduladas que corren hacia fuera
      const f = a.p.tipo === 'salto' ? 0.85 : Math.min(1, a.t / 0.15) * Math.min(1, (ROASTER.sopla - a.t) / 0.25);
      for (const ch of chorrosRoaster(m, a.p.tipo)) {
        c.save(); c.translate(ch.x, ch.y - (ch.dy ? 0 : 8)); c.rotate(Math.atan2(ch.dy, ch.dx));
        for (let k = 0; k < 4; k++) {
          const q = (reloj * 1.9 + k * 0.29) % 1, off = [-1, 0.35, -0.35, 1][k] * ch.ancho * 0.8, ini = 6 + q * ch.largo * 0.55, l = ch.largo * (0.28 + 0.12 * (k % 2));
          const ond = Math.sin(reloj * 10 + k * 2) * 5;
          c.globalAlpha = 0.9 * f * Math.sin(q * Math.PI);
          c.beginPath(); c.moveTo(ini, off); c.bezierCurveTo(ini + l * 0.33, off - ond, ini + l * 0.66, off + ond, ini + l, off);
          c.lineCap = 'round'; c.lineWidth = 6.5; c.strokeStyle = 'rgba(32,16,44,0.5)'; c.stroke(); c.lineWidth = 3.2; c.strokeStyle = '#eaf6ff'; c.stroke();
        }
        c.restore();
      }
      c.globalAlpha = 1;
    }
    for (const p of est.parts) {
      const q = p.t / p.dur, al = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
      if (p.k === 'raya') { c.globalAlpha = al * 0.8; raya(c, [p.x, p.y, p.x - p.vx * 0.045, p.y - p.vy * 0.045], '#f4fbff', 2.4); }
      else if (p.k === 'vaho') { c.globalAlpha = al * 0.5; forma(c, ovalo(p.x, p.y, p.r, p.r * 0.8), '#eef4ff', 1.8, 'rgba(32,16,44,0.5)'); }
      else { c.globalAlpha = Math.min(1, al * 1.4); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); forma(c, caja(-4, -3, 8, 6, 1), p.col, 1.5); c.restore(); }
    }
    c.globalAlpha = 1;
  },
};

;
// Fans of Rouflage · MAPA 3, EL PARKING: el sótano -2 de Microblizz. Asfalto casi liso (FÁCIL), coches aparcados para esconderse detrás,
// columnas numeradas, la rampa de rayas y la zona de aceite (DIFÍCILES). Los becarios esperan en la caseta del vigilante, tras la barrera.
// Gracia propia (EVENTOS.turbo, en dibujo-roaster.js): el Microblizz Roaster, el coche del jefe, suelta cada rato chorros de aire que empujan a quien pase.
// Además (`siempre: ['faros']`, en dibujo-parking.js) la alarma: un coche con alguien moviéndose a su lado enciende los faros de golpe y alumbra un pasillo entero.
'use strict';

const PLANO_PARKING = `
##########################################
##########################################
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##..................................RRRR##
##......................................##
##......................................##
##......................................##
##......................................##
##......................................##
##......................................##
##..............AAAAAAAA................##
##..............AAAAAAAA................##
########........AAAAAAAA................##
##VVVVV#........AAAAAAAA................##
##VVVVVD........AAAAAAAA................##
##VVVVVD................................##
##VVVVV#................................##
##VVVVV#................................##
##VVVVV#................................##
##########################################
`;

defineMapa({
  id: 'parking', nombre: 'El parking', lema: 'Sótano -2. Escóndete entre los coches.', ancho: 84, alto: 60,
  musica: { taller: 'rfPkTaller', caza: 'rfPkCaza', recta: 'rfPkRecta' },      // sus temas (musica-mapas.js)
  muro: '#2b2d36', canto: '#595d6a',
  espera: 'V1', plaza: [600, 790],
  evento: { tipo: 'turbo' }, siempre: ['faros'],      // el turbo del coche del jefe y, además, la alarma de los coches

  salas: salasDePlano(PLANO_PARKING, {
    '.': { nombre: 'Parking', suelo: 'asfalto', pared: 'hormigonP' },
    R: { nombre: 'La rampa', suelo: 'rampa', pared: 'hormigonP' },
    A: { nombre: 'Zona de aceite', suelo: 'aceite', pared: 'hormigonP' },
    V: { nombre: 'La caseta', suelo: 'baldosin', pared: 'cristal' },
  }),
  pasos: [{ id: 'p-caseta', x: 14, y: 48, w: 2, h: 4, suelo: 'asfalto', pared: 'hormigonP' }],
  puerta: { x: 280, y: 960, w: 40, h: 80, estilo: 'barrera' },

  muebles: listaMuebles(pon => {
    // las columnas: en rejilla, cada 240 × 240
    let n = 0;
    for (const y of [360, 600, 840]) for (const x of [280, 520, 760, 1000, 1240]) pon('columna', x, y, { v: n++ });
    // dos filas de coches mirando a la cámara (arriba) y dos de espaldas (abajo), con hueco para pasar entre ellos
    [[160, 220], [400, 220], [640, 220], [880, 220], [1120, 220], [1360, 220]].forEach(([x, y], i) => pon('coche', x, y, { v: i }));
    [[160, 470], [400, 470], [880, 470], [1120, 470], [1360, 470]].forEach(([x, y], i) => pon('coche', x, y, { v: i + 2, arriba: true }));
    [[640, 720], [880, 720], [1360, 720], [160, 720]].forEach(([x, y], i) => pon('coche', x, y, { v: i + 4 }));
    [[520, 1120], [1000, 1120], [1240, 1120], [1480, 1120]].forEach(([x, y], i) => pon('coche', x, y, { v: i + 1, arriba: true }));
    // el coche del jefe, en su plaza grande (dibujo-roaster.js)
    pon('roaster', 640, 470);
    // trastos
    pon('cono', 420, 330); pon('cono', 1300, 560); pon('cono', 740, 1000); pon('bidon', 1580, 120, { v: 2 }); pon('bidon', 1610, 150, { v: 0 });
    pon('extintor', 300, 96); pon('extintor', 1100, 96); pon('parquimetro', 700, 100); pon('carretilla', 1560, 980); pon('caja', 1600, 1120, { v: 1 });
    // la caseta (80..280 × 920..1160)
    pon('escritorio', 180, 1000, { v: 0 }); pon('silla', 184, 1028); pon('papelera', 90, 1140); pon('expendedora', 110, 942, { v: 1 });
  }),

  carteles: [
    // la pared del fondo (20..80)
    { t: 'rotulo', x: 200, y: 50, w: 150, color: '#f2c230', l1: 'PLANTA -2' },
    { t: 'flecha', x: 500, y: 50, color: '#59e07a', l1: 'SALIDA', izq: true }, { t: 'flecha', x: 610, y: 50, color: '#ff4b5c', l1: 'ENTRADA', izq: true },
    { t: 'placa', x: 900, y: 50, w: 250, l1: 'MICROBLIZZ NO SE HACE RESPONSABLE DE NADA' },
    { t: 'poster', x: 1260, y: 50, color: '#7cf0ff', l1: 'TARIFA', l2: '1 ALMA / HORA' },
    { t: 'poster', x: 1500, y: 50, color: '#ff7ad8', l1: 'APARQUE', l2: 'SU FUTURO' },
    // la caseta (pared 880..920)
    { t: 'rotulo', x: 180, y: 900, w: 130, color: '#ff4b5c', l1: 'VIGILANCIA' },
  ],
  pegatinas: [
    // las líneas de las plazas, debajo de cada coche, y flechas y rodadas por el asfalto
    [160, 220, 'plaza'], [400, 220, 'plaza'], [640, 220, 'plaza'], [880, 220, 'plaza'], [1120, 220, 'plaza'], [1360, 220, 'plaza'],
    [160, 470, 'plaza'], [400, 470, 'plaza'], [640, 470, 'plazaJefe'], [880, 470, 'plaza'], [1120, 470, 'plaza'], [1360, 470, 'plaza'],
    [640, 720, 'plaza'], [880, 720, 'plaza'], [1360, 720, 'plaza'], [160, 720, 'plaza'], [400, 720, 'plaza'], [1120, 720, 'plaza'],
    [520, 1120, 'plaza'], [1000, 1120, 'plaza'], [1240, 1120, 'plaza'], [1480, 1120, 'plaza'], [760, 1120, 'plaza'],
    [640, 580, 'flechaSuelo'], [1240, 300, 'flechaSuelo'], [880, 900, 'flechaSuelo'], [400, 900, 'flechaSuelo'],
    [700, 300, 'rodada'], [1000, 560, 'rodada'], [500, 820, 'rodada'], [1300, 1020, 'rodada'],
    [900, 660, 'papel'], [1500, 340, 'cafe'], [360, 1040, 'papel'],
  ],

  salidaCamaleones: [[600, 790], [560, 814], [640, 814], [580, 762], [620, 762], [600, 838]],
  salidaCazadores: [[140, 1080], [230, 1080]],
});

;
// Fans of Rouflage · EL DIBUJO DE LAS CLOACAS: pasarelas de hormigón (fácil), el agua verde de los canales (muy difícil), las cámaras de
// ladrillo (media), la sala de bombas, las tuberías gordas, las ratas de Ratkov de guiño y el EVENTO «niebla»: cada poco sube una niebla
// que lo tapa todo un momento y acorta las linternas a la mitad: el momento de moverse.
'use strict';

Object.assign(SUELOS, {
  // pasarela: losas de hormigón de 60 con alguna rejilla de desagüe (FÁCIL)
  pasarela(c, z, R) {
    c.fillStyle = '#6a6d78'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 60);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 601); if (h < 0.15) { c.fillStyle = '#646772'; c.fillRect(i * 60, j * 60, 60, 60); } else if (h > 0.92) { c.fillStyle = '#71747f'; c.fillRect(i * 60, j * 60, 60, 60); }
      if (h > 0.5 && h < 0.56) { forma(c, caja(i * 60 + 16, j * 60 + 20, 28, 20, 2), '#2a2d36', 2); c.strokeStyle = '#8e929d'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(i * 60 + 20, j * 60 + 25 + k * 5); c.lineTo(i * 60 + 40, j * 60 + 25 + k * 5); } c.stroke(); }
    }
    c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 2; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 60, j0 * 60); c.lineTo(i * 60, j1 * 60); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 60, j * 60); c.lineTo(i1 * 60, j * 60); }
    c.stroke();
  },
  // el agua del canal: verde oscuro con ondas, espuma y cosas flotando (MUY DIFÍCIL)
  aguaVerde(c, z, R) {
    c.fillStyle = '#2f5f4a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 611), x = i * 20 + 10, y = j * 20 + 10;
      if (h < 0.2) { c.fillStyle = '#2a553f'; c.fillRect(i * 20, j * 20, 20, 20); }
      if (h > 0.45) { c.strokeStyle = h > 0.85 ? 'rgba(200,240,200,0.5)' : 'rgba(120,190,150,0.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 8, y + 2); c.quadraticCurveTo(x - 3, y - 4, x, y + 1); c.quadraticCurveTo(x + 4, y + 5, x + 8, y - 1); c.stroke(); }
      if (h > 0.4 && h < 0.43) punto(c, x, y, 3, '#5c8a3a');       // una hoja o algo peor
      if (h > 0.3 && h < 0.32) forma(c, caja(x - 5, y - 3, 10, 6, 1), '#f1e6cc', 1.5);   // un papel flotando
    }
    c.fillStyle = 'rgba(32,16,44,0.3)'; c.fillRect(z.px, z.py, z.pw, 5); c.fillRect(z.px, z.py, 5, z.ph); c.fillRect(z.px + z.pw - 5, z.py, 5, z.ph); c.fillRect(z.px, z.py + z.ph - 5, z.pw, 5);
  },
  // las cámaras: suelo de ladrillo rojizo con juntas de cemento y musgo (MEDIO)
  ladrilloSuelo(c, z, R) {
    c.fillStyle = '#9a8f82'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 621), ox = (j & 1) ? 10 : 0; c.fillStyle = h < 0.2 ? '#7d4e3c' : h > 0.9 ? '#a0665a' : '#8e5a47';
      c.fillRect(i * 20 + ox + 1, j * 20 + 1, 18, 8); c.fillRect(i * 20 + ox - 9, j * 20 + 11, 18, 8);
      if (h > 0.5 && h < 0.56) mancha(c, i * 20 + 10, j * 20 + 10, 8, 'rgba(70,110,50,0.5)', i + j);
    }
  },
  // la sala de bombas: rejilla metálica (donde esperan los becarios)
  rejilla(c, z, R) {
    c.fillStyle = '#3f434d'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    c.strokeStyle = '#5c606b'; c.lineWidth = 3; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 20, j0 * 20); c.lineTo(i * 20, j1 * 20); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 20, j * 20); c.lineTo(i1 * 20, j * 20); }
    c.stroke();
    c.strokeStyle = '#6d7380'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 20 + 10, j0 * 20); c.lineTo(i * 20 + 10, j1 * 20); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 20, j * 20 + 10); c.lineTo(i1 * 20, j * 20 + 10); }
    c.stroke();
  },
});

Object.assign(PAPELES, {
  // ladrillo viejo con humedad y musgo, y un número de colector pintado
  ladrillo(c, t) {
    c.fillStyle = '#5a3a30'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let y = Math.floor(t.y0 / 12) * 12; y < t.y1; y += 12) for (let x = Math.floor(t.x0 / 30) * 30 - 30; x < t.x1; x += 30) {
      const ox = ((y / 12) & 1) ? 15 : 0, h = hash2(x, y, 631); c.fillStyle = h < 0.15 ? '#6e463a' : h > 0.9 ? '#4d3028' : '#633f33'; c.fillRect(x + ox + 1, y + 1, 28, 10);
    }
    const g = c.createLinearGradient(0, t.y1 - 30, 0, t.y1); g.addColorStop(0, 'rgba(60,90,50,0)'); g.addColorStop(1, 'rgba(60,90,50,0.55)'); c.fillStyle = g; c.fillRect(t.x0, t.y1 - 30, t.x1 - t.x0, 30);
    for (let x = Math.floor(t.x0 / 300) * 300 + 150; x < t.x1; x += 300) if (x > t.x0 + 40) rotulo(c, 'C-' + ((x / 300) | 0), x, t.y0 + 26, 15, 'rgba(255,246,234,0.5)');
    c.fillStyle = '#3a2520'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
});

Object.assign(TIPOS_MUEBLE, {
  // un tubo gordo pegado a la pared, con brida y una fuga
  tubo: { w: 90, d: 20, h: 30, pared: true, pinta(c) {
    forma(c, caja(-45, -34, 90, 24, 12), '#6c7280', 3); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-40, -30, 80, 5);
    for (const dx of [-24, 24]) forma(c, caja(dx - 5, -37, 10, 30, 3), '#4a4f5c', 2.5);
    raya(c, [8, -10, 10, -2], '#9fd6e8', 3); punto(c, 10, -1, 2.5, '#9fd6e8');
  } },
  // la bomba de la sala de bombas: un motor con manómetro
  bomba: { w: 50, d: 26, h: 40, pared: true, pinta(c) {
    cajon(c, 50, 26, 30, '#5c606b', '#4a4f5c', 4); forma(c, ovalo(0, -45, 16, 16), '#8e929d', 3); forma(c, ovalo(0, -45, 10, 10), '#f1e6cc', 2);
    raya(c, [0, -45, 5, -51], '#ff4b5c', 2); forma(c, caja(-22, -22, 12, 10, 2), '#ff4b5c', 2); punto(c, 14, -18, 3, '#7ee04a');
  } },
});

Object.assign(PEGATINAS_EXTRA, {
  // una rata de Ratkov (de guiño): pequeña, gris, con su cola
  rata(c, x, y, s) {
    c.save(); c.translate(x, y); c.rotate(hash2(s, 2, 641) * TAU);
    forma(c, ovalo(0, 0, 9, 5), '#8e929d', 2); forma(c, ovalo(9, -1, 4.5, 3.5), '#8e929d', 2); punto(c, 11, -2, 1, OL); punto(c, 8, -5, 2, '#c8a0a8');
    raya(c, [-9, 0, -18, 3, -24, -2], OL, 1.8); c.restore();
  },
  grieta(c, x, y, s) { raya(c, [x - 20, y, x - 8, y + 4, x + 2, y - 3, x + 16, y + 2, x + 24, y - 4], 'rgba(20,16,30,0.5)', 1.8 + hash2(s, 1, 642)); },
});

/* ---------- el evento: la niebla ---------- */
EVENTOS.niebla = {
  primero: 12, cada: 20, dura: 6,
  nuevo(cfg, azar) { return { nubes: [...Array(14).keys()].map(k => ({ x: azar(), y: azar(), r: 160 + azar() * 160, v: 0.3 + azar() * 0.7 })) }; },
  empieza() { play('luces'); if (J.yo) avisa(tr('Sube la niebla'), 'aviso'); },
  avanza() {},
  // lo lejos que llegan las linternas mientras dura: baja a la mitad y vuelve al final
  visibilidad(est, t) { const k = t < 1 ? t : t > this.dura - 1 ? this.dura - t : 1; return 1 - 0.55 * k; },
  pintaVelo(c, est, t, reloj) {
    if (t < 0) return;
    const k = t < 1 ? t : t > this.dura - 1 ? this.dura - t : 1;
    c.save(); c.globalAlpha = 0.5 * k;
    const g = c.createLinearGradient(0, 0, ANCHO, 0); g.addColorStop(0, '#9aa5a0'); g.addColorStop(1, '#8a9a92'); c.fillStyle = g; c.fillRect(-100, -100, ANCHO + 200, ALTO + 200);
    c.globalAlpha = 0.5 * k;
    for (const n of est.nubes) {      // nubes blandas: un degradado que se deshace por los bordes
      const x = ((n.x * ANCHO + reloj * 30 * n.v) % (ANCHO + 400)) - 200, y = n.y * ALTO + Math.sin(reloj * 0.7 + n.r) * 30;
      c.save(); c.translate(x, y); c.scale(1, 0.55);
      const g = c.createRadialGradient(0, 0, n.r * 0.2, 0, 0, n.r); g.addColorStop(0, 'rgba(210,222,214,0.8)'); g.addColorStop(1, 'rgba(210,222,214,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, n.r, 0, TAU); c.fill(); c.restore();
    }
    c.restore();
  },
};

;
// Fans of Rouflage · MAPA 4, LAS CLOACAS: por debajo de la estación. Pasarelas de hormigón (FÁCIL) a los lados de los canales de agua verde
// (se puede meter uno, pero copiar el agua es MUY DIFÍCIL), cámaras de ladrillo (MEDIO), tuberías gordas y ratas de Ratkov. Los becarios
// esperan en la sala de bombas. Evento: cada poco sube la niebla y acorta las linternas a la mitad.
'use strict';

const PLANO_CLOACAS = `
##########################################
##########################################
##PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP##
##PPWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWPP##
##PPWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWPP##
##PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP##
##PP######PP######PPWWPP######PP######PP##
##PP######PP######PPWWPP######PP######PP##
##PP##TTTTTTTT##PPPPWWPPPP##TTTTTTTT##PP##
##PP##TTTTTTTT##PPPPWWPPPP##TTTTTTTT##PP##
##PP##TTTTTTTT##PP##WW##PP##TTTTTTTT##PP##
##PP##TTTTTTTT##PP##WW##PP##TTTTTTTT##PP##
##PPPPPPPPPPPPPPPP##WW##PPPPPPPPPPPPPPPP##
##PPPPPPPPPPPPPPPP##WW##PPPPPPPPPPPPPPPP##
##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##
##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##
##PPPPPPPPPPPPPPPP##WW##PPPPPPPPPPPPPPPP##
##PPPPPPPPPPPPPPPP##WW##PPPPPPPPPPPPPPPP##
##PP##TTTTTTTT##PP##WW##PP##TTTTTTTT##PP##
##PP##TTTTTTTT##PP##WW##PP##TTTTTTTT##PP##
##PP##TTTTTTTT##PPPPWWPPPP##TTTTTTTT##PP##
##PP##TTTTTTTT##PPPPWWPPPP##TTTTTTTT##PP##
##########PP######PPWWPP######PP######PP##
##########PP######PPWWPP######PP######PP##
##VVVVV#PPPPPPPPPPPPWWPPPPPPPPPPPPPPPPPP##
##VVVVVDPPPPPPPPPPPPWWPPPPPPPPPPPPPPPPPP##
##VVVVVDPPPPPPPPPPPPWWPPPPPPPPPPPPPPPPPP##
##VVVVV#PPPPPPPPPPPPWWPPPPPPPPPPPPPPPPPP##
##VVVVV#PPPPPPPPPPPPWWPPPPPPPPPPPPPPPPPP##
##########################################
`;

defineMapa({
  id: 'cloacas', nombre: 'Las cloacas', lema: 'Canales de agua verde, ratas y niebla. Huele a Ratkov.', ancho: 84, alto: 60,
  musica: { taller: 'rfClTaller', caza: 'rfClCaza', recta: 'rfClRecta' },      // sus temas (musica-mapas.js)
  muro: '#2b2320', canto: '#5a3a30',
  espera: 'V1', plaza: [600, 1000],
  evento: { tipo: 'niebla' },

  salas: salasDePlano(PLANO_CLOACAS, {
    P: { nombre: 'Pasarela', suelo: 'pasarela', pared: 'ladrillo' },
    W: { nombre: 'El canal', suelo: 'aguaVerde', pared: 'ladrillo' },
    T: { nombre: 'Cámara de ladrillo', suelo: 'ladrilloSuelo', pared: 'ladrillo' },
    V: { nombre: 'Sala de bombas', suelo: 'rejilla', pared: 'tuberias' },
  }),
  pasos: [{ id: 'p-bombas', x: 14, y: 50, w: 2, h: 4, suelo: 'pasarela', pared: 'ladrillo' }],
  puerta: { x: 280, y: 1000, w: 40, h: 80, estilo: 'madera' },

  muebles: listaMuebles(pon => {
    // tubos en las paredes de los pasillos de arriba y de abajo
    for (const x of [300, 700, 1100, 1400]) pon('tubo', x, 100);
    for (const x of [500, 900, 1300]) pon('tubo', x, 980);
    // las cámaras de ladrillo: bidones, cajas, una carretilla y tubos
    pon('bidon', 300, 440, { v: 2 }); pon('bidon', 330, 448, { v: 0 }); pon('caja', 460, 460, { v: 1 }); pon('tubo', 380, 340);
    pon('bidon', 1180, 440, { v: 1 }); pon('carretilla', 1300, 460); pon('tubo', 1240, 340);
    pon('caja', 300, 840, { v: 2 }); pon('bidon', 440, 830, { v: 0 }); pon('tubo', 380, 740);
    pon('bidon', 1300, 840, { v: 2 }); pon('caja', 1160, 850, { v: 0 }); pon('tubo', 1260, 740);
    // por las pasarelas
    pon('cono', 100, 560); pon('cono', 1570, 680); pon('extintor', 720, 1000); pon('papelera', 1080, 1130); pon('bidon', 1600, 1120, { v: 1 });
    // la sala de bombas (80..280 × 960..1160)
    pon('bomba', 130, 990); pon('bomba', 230, 990); pon('banco', 180, 1130); pon('bidon', 100, 1100, { v: 2 });
  }),

  carteles: [
    { t: 'placa', x: 500, y: 50, w: 230, l1: 'COLECTOR SUR · MICROBLIZZ' },
    { t: 'poster', x: 1000, y: 50, color: '#7ee04a', l1: 'AGUA', l2: 'NO POTABLE' },
    { t: 'poster', x: 1300, y: 50, color: '#ff4b5c', l1: 'PROHIBIDO', l2: 'BAÑARSE' },
    { t: 'flecha', x: 800, y: 290, color: '#59e07a', l1: 'SUPERFICIE' },
    { t: 'poster', x: 600, y: 290, color: '#f2c230', l1: 'CUIDADO', l2: 'RATAS' },
    { t: 'poster', x: 1100, y: 690, color: '#cdb9ea', l1: 'AQUÍ VIVIÓ', l2: 'UN BECARIO' },
    { t: 'rotulo', x: 180, y: 930, w: 150, color: '#39d5e8', l1: 'BOMBAS' },
  ],
  pegatinas: [
    [200, 250, 'rata'], [1500, 250, 'rata'], [700, 530, 'rata'], [1000, 1060, 'rata'], [400, 1130, 'rata'], [1450, 920, 'rata'],
    [260, 110, 'charco'], [1200, 500, 'charco'], [600, 1050, 'charco'], [1000, 240, 'charco'], [1500, 1090, 'charco'],
    [500, 250, 'moho'], [1350, 530, 'moho'], [800, 1120, 'moho'], [160, 1060, 'moho'],
    [900, 120, 'grieta'], [300, 540, 'grieta'], [1400, 1140, 'grieta'], [1250, 240, 'huellas'], [600, 920, 'huellas'],
  ],

  salidaCamaleones: [[840, 1000], [780, 1020], [900, 1020], [810, 970], [870, 970], [840, 1060]],
  salidaCazadores: [[130, 1100], [220, 1100]],
});

;
// Fans of Rouflage · EL DIBUJO DE LOS JARDINES: césped (fácil), caminos de gravilla (fácil-medio), parterres de flores y el estanque
// (difíciles), los setos que hacen de muro, árboles, farolas, bancos, gnomos y el EVENTO «aspersores»: se enciende el que alguien toca
// o pasa muy cerca, se queda encendido mientras haya un infiltrado relativamente cerca (pista) y lava media pintura a quien pilla debajo: toca pintarse otra vez.
'use strict';

const FLORES = ['#ff4b5c', '#f2c230', '#ff7ad8', '#fff6ea', '#8b3dff', '#ff7a1a'];

Object.assign(SUELOS, {
  // césped: verde con alguna mata y calvas de tierra, muy parejo (FÁCIL)
  cesped(c, z, R) {
    c.fillStyle = '#5aa84a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 701), x = i * 20, y = j * 20;
      if (h < 0.12) { c.fillStyle = '#55a045'; c.fillRect(x, y, 20, 20); } else if (h > 0.95) { c.fillStyle = '#62b351'; c.fillRect(x, y, 20, 20); }
      if (h > 0.5 && h < 0.58) raya(c, [x + 6, y + 14, x + 8, y + 7, x + 10, y + 14, x + 12, y + 6, x + 14, y + 14], '#3f8a35', 1.5);   // una mata
      if (h > 0.2 && h < 0.22) mancha(c, x + 10, y + 10, 7, 'rgba(120,90,40,0.35)', i + j);                                              // una calva
    }
  },
  // gravilla: beige con piedrecitas y el borde de piedra (FÁCIL-MEDIO)
  gravilla(c, z, R) {
    c.fillStyle = '#c9b98a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 711); if (h < 0.15) { c.fillStyle = '#bfae7e'; c.fillRect(i * 20, j * 20, 20, 20); }
      for (let k = 0; k < 2; k++) punto(c, i * 20 + hash2(i + k, j, 712) * 18, j * 20 + hash2(i, j + k, 713) * 18, 1.6, hash2(i, j, 714 + k) > 0.5 ? '#a8966a' : '#e0d2a8');
    }
    c.strokeStyle = '#8f7f55'; c.lineWidth = 3; c.strokeRect(z.px + 1.5, z.py + 1.5, z.pw - 3, z.ph - 3);
  },
  // parterre de flores: tierra oscura con flores de colores por todas partes (DIFÍCIL)
  flores(c, z, R) {
    c.fillStyle = '#5a3d26'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 721), x = i * 20 + 4 + hash2(i, j, 722) * 12, y = j * 20 + 4 + hash2(i, j, 723) * 12;
      if (h < 0.1) { c.fillStyle = '#4e3420'; c.fillRect(i * 20, j * 20, 20, 20); }
      raya(c, [x, y + 6, x, y + 1], '#3f8a35', 2);
      const col = FLORES[Math.floor(hash2(i, j, 724) * FLORES.length)];
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; punto(c, x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, 2.6, col); }
      punto(c, x, y, 2, '#f2c230');
    }
  },
  // el estanque: agua azul verdosa, nenúfares y ondas (DIFÍCIL)
  estanque(c, z, R) {
    c.fillStyle = '#3f8fa6'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 731), x = i * 20 + 10, y = j * 20 + 10;
      if (h < 0.2) { c.fillStyle = '#39869c'; c.fillRect(i * 20, j * 20, 20, 20); }
      if (h > 0.5) { c.strokeStyle = 'rgba(200,240,250,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 6 + h * 5, hash2(i, j, 732) * TAU, hash2(i, j, 732) * TAU + 1.6); c.stroke(); }
      if (h > 0.3 && h < 0.36) { forma(c, g => { g.moveTo(x, y); g.arc(x, y, 8, 0.4, TAU - 0.4); g.closePath(); }, '#4caa52', 2); if (h > 0.34) punto(c, x + 3, y - 5, 2.5, '#ff7ad8'); }   // un nenúfar
    }
    c.strokeStyle = '#8f7f55'; c.lineWidth = 5; c.strokeRect(z.px + 2.5, z.py + 2.5, z.pw - 5, z.ph - 5); forma(c, caja(z.px, z.py, z.pw, z.ph), null, 2.5);
  },
  // la caseta del jardinero: tablas de madera
  tablas(c, z, R) {
    c.fillStyle = '#a87a4e'; c.fillRect(z.px, z.py, z.pw, z.ph);
    for (let y = Math.floor(z.py / 20) * 20; y < z.py + z.ph; y += 20) { c.fillStyle = ((y / 20) & 1) ? '#b0835a' : '#a07046'; c.fillRect(z.px, y, z.pw, 20); raya(c, [z.px, y, z.px + z.pw, y], 'rgba(32,16,44,0.3)', 1.5); }
    for (let x = Math.floor(z.px / 120) * 120; x < z.px + z.pw; x += 120) for (let y = Math.floor(z.py / 20) * 20 + 10; y < z.py + z.ph; y += 20) punto(c, x + 60 + ((y / 20) & 1) * 30, y, 1.6, '#5a3d26');
  },
});

Object.assign(PAPELES, {
  // el seto: hojas verdes a montones, más oscuras abajo, con alguna flor
  seto(c, t) {
    c.fillStyle = '#3f8a35'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let y = Math.floor(t.y0 / 12) * 12; y < t.y1 + 12; y += 12) for (let x = Math.floor(t.x0 / 14) * 14 - 14; x < t.x1 + 14; x += 14) {
      const h = hash2(x, y, 741), k = (y - t.y0) / Math.max(1, t.y1 - t.y0);
      c.fillStyle = h < 0.3 ? '#4f9d3e' : h > 0.85 ? '#67b954' : '#5aa84a'; if (k > 0.75) c.fillStyle = tono(c.fillStyle, -0.18);
      c.beginPath(); c.ellipse(x + ((y / 12) & 1) * 7 + h * 4, y + 6, 8, 6, h * 1.5, 0, TAU); c.fill();
      if (h > 0.96) punto(c, x + 6, y + 4, 2.6, '#ff7ad8');
    }
    c.fillStyle = 'rgba(32,16,44,0.3)'; c.fillRect(t.x0, t.y1 - 5, t.x1 - t.x0, 5);
  },
  // la valla de madera de la caseta
  valla(c, t) {
    c.fillStyle = '#8f6a3a'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let x = Math.floor(t.x0 / 16) * 16; x < t.x1; x += 16) { c.fillStyle = ((x / 16) & 1) ? '#a87a4e' : '#9a6e44'; c.fillRect(x + 1, t.y0, 14, t.y1 - t.y0); forma(c, poli(x + 1, t.y0 + 6, x + 8, t.y0, x + 15, t.y0 + 6), '#a87a4e', 1.5); }
    raya(c, [t.x0, t.y0 + 18, t.x1, t.y0 + 18], '#6e4f28', 4); raya(c, [t.x0, t.y1 - 14, t.x1, t.y1 - 14], '#6e4f28', 4);
    c.fillStyle = '#5a3d26'; c.fillRect(t.x0, t.y1 - 5, t.x1 - t.x0, 5);
  },
});

Object.assign(TIPOS_MUEBLE, {
  // un árbol: tronco estrecho (se asoma uno por los lados) y copa redonda
  arbol: { w: 22, d: 14, h: 74, pinta(c, m) {
    forma(c, caja(-7, -40, 14, 40, 3), '#8f6a3a'); c.fillStyle = '#6e4f28'; c.fillRect(2, -38, 3, 36);
    const v = m.v || 0, col = ['#4f9d3e', '#5aa84a', '#3f8a35'][v % 3];
    for (const [dx, dy, r] of [[-18, -52, 18], [18, -54, 17], [0, -70, 20], [-10, -64, 14], [12, -66, 14]]) forma(c, ovalo(dx, dy, r, r * 0.85), col, 3);
    forma(c, ovalo(0, -62, 24, 18), tono(col, 0.08), 0); punto(c, -8, -72, 3, '#ff4b5c'); punto(c, 14, -58, 3, '#ff4b5c');
  } },
  // una farola de jardín
  farola: { w: 14, d: 10, h: 60, senuelo: true, pinta(c) {
    forma(c, ovalo(0, -3, 9, 4), '#5c606b', 2.5); raya(c, [0, -4, 0, -52], OL, 7); raya(c, [0, -4, 0, -52], '#3d4063', 4);
    forma(c, poli(-9, -52, 9, -52, 6, -68, -6, -68), '#3d4063', 2.5); forma(c, caja(-6, -66, 12, 12, 2), '#ffe9a8', 2); punto(c, 0, -70, 3, '#3d4063');
  } },
  // un aspersor: un piquete con la cabeza giratoria
  aspersor: { w: 10, d: 8, h: 14, pinta(c) {
    raya(c, [0, -1, 0, -10], OL, 5); raya(c, [0, -1, 0, -10], '#5c606b', 2.5); forma(c, ovalo(0, -12, 5, 3.5), '#59e07a', 2); punto(c, 0, -13, 1.5, OL);
  } },
  // la fuente del estanque: un pilón redondo con el chorro
  fuenteJardin: { w: 60, d: 36, h: 28, pinta(c) {
    forma(c, ovalo(0, -8, 30, 15), '#8f7f55', 3); forma(c, ovalo(0, -10, 24, 11), '#3f8fa6', 2.5);
    forma(c, caja(-5, -40, 10, 30, 2), '#9a9074', 2.5); forma(c, ovalo(0, -40, 12, 5), '#8f7f55', 2.5);
    c.strokeStyle = '#9fd6e8'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(-14, -58, -18, -16); c.moveTo(0, -42); c.quadraticCurveTo(14, -58, 18, -16); c.moveTo(0, -42); c.lineTo(0, -56); c.stroke();
    punto(c, 0, -58, 3, '#dff6fb');
  } },
  // un gnomo de jardín (de guiño: lleva el gorro de Microblizz)
  gnomo: { w: 14, d: 10, h: 26, senuelo: true, pinta(c) {
    forma(c, caja(-6, -14, 12, 14, 3), '#3a7de0'); forma(c, ovalo(0, -17, 6, 6), '#f3c9a8', 2); forma(c, ovalo(0, -12, 6, 4), '#f1e6cc', 1.5);
    forma(c, poli(-7, -20, 7, -20, 0, -36), '#ff4b5c', 2); punto(c, -2, -18, 1, OL); punto(c, 2, -18, 1, OL);
  } },
});

Object.assign(PEGATINAS_EXTRA, {
  hojas(c, x, y, s) { for (let k = 0; k < 6; k++) { const a = hash2(k, s, 751) * TAU, d = hash2(k, s, 752) * 22; c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c.rotate(a); c.fillStyle = k & 1 ? '#c98a3a' : '#a8562e'; c.beginPath(); c.ellipse(0, 0, 5, 2.6, 0, 0, TAU); c.fill(); c.restore(); } },
  topo(c, x, y) { forma(c, ovalo(x, y, 12, 7), '#6e4f28', 2); forma(c, ovalo(x, y - 3, 8, 4), '#8f6a3a', 0); },
});

/* ---------- el evento: los aspersores ---------- */
EVENTOS.aspersores = {
  primero: 0, cada: 0, dura: 1e9, radio: 120, toca: 30, rango: 170,      // vigila durante toda la caza
  nuevo() { return { todos: MUEBLES.filter(m => m.t === 'aspersor').map(m => ({ m, on: false, t: 0, lavados: new Set() })) }; },
  empieza() {},
  // un aspersor se enciende si alguien lo toca o pasa muy cerca; mientras haya un infiltrado relativamente cerca se queda encendido (pista) y cuando se marcha se apaga.
  // El agua corre la pintura a quien esté debajo (una vez por cada vez que se enciende).
  avanza(est, dt) {
    for (const a of est.todos) {
      const m = a.m;
      if (a.on) {
        a.t += dt;
        if (a.t > 1.5 && !infiltradoCerca(m.x, m.y - 10, this.rango)) { a.on = false; a.lavados.clear(); continue; }
        if (a.t < 1.2) continue;      // al segundo y pico de encenderse, el agua llega
        for (const e of J.camaleones) {
          if (a.lavados.has(e) || !eventoLeToca(e) || lejos(m.x, m.y - 10, e.x, e.y - 20) >= this.radio) continue;
          a.lavados.add(e); lavaPiel(e, 0.6); eventoMolesta(e, tr('¡El aspersor te ha lavado la pintura! Vuelve a pintarte'));
          fxSalpica(e.x, e.y - 20, '#9fd6e8', 14);
        }
      } else if (alguienPasa({ x0: m.x, y0: m.y - 10, x1: m.x, y1: m.y - 10 }, this.toca)) {
        a.on = true; a.t = 0; a.lavados.clear(); play('luces');
        if (J.yo && J.yo.clase === 'camaleon' && lejos(J.yo.x, J.yo.y, m.x, m.y) < 420) avisa(tr('Se encienden los aspersores'), 'aviso');
      }
    }
  },
  termina() {},
  pintaEncima(c, est, t0, reloj) {
    for (const a of est.todos) {
      if (!a.on) continue;
      const k = Math.min(1, a.t / 0.6), ox = a.m.x, oy = a.m.y - 12, r = this.radio * k;
      c.fillStyle = 'rgba(120,200,240,0.14)'; c.beginPath(); c.ellipse(ox, oy, r, r * 0.6, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(200,240,255,0.8)'; c.lineWidth = 2.5; c.beginPath();
      for (let n = 0; n < 7; n++) { const ang = reloj * 5 + (n / 7) * TAU; c.moveTo(ox, oy); c.quadraticCurveTo(ox + Math.cos(ang) * r * 0.5, oy - 30 + Math.sin(ang) * r * 0.3, ox + Math.cos(ang) * r, oy + Math.sin(ang) * r * 0.6); }
      c.stroke();
      for (let n = 0; n < 12; n++) { const ang = reloj * 5 + n * 0.52, d = r * (0.3 + ((reloj * 3 + n) % 1) * 0.7); punto(c, ox + Math.cos(ang) * d, oy + Math.sin(ang) * d * 0.6, 2, 'rgba(220,245,255,0.9)'); }
    }
  },
};

;
// Fans of Rouflage · MAPA 5, LOS JARDINES: los jardines de la sede de Microblizz, de noche. Setos que hacen de muro, césped (FÁCIL),
// caminos de gravilla, parterres de flores y un estanque con fuente (DIFÍCILES). Los becarios esperan en la caseta del jardinero.
// Gracia propia (EVENTOS.aspersores, en dibujo-jardines.js): un aspersor se enciende si alguien lo toca o pasa muy cerca, se queda encendido mientras haya un infiltrado cerca y lava la pintura a quien pilla.
'use strict';

const PLANO_JARDINES = `
##########################################
##########################################
##GGGGGGGGCCGGGGGGGGGGGGGGCCGGGGGGGGGGGG##
##GGGGGGGGCCGGGGGGGGGGGGGGCCGGGGGGGGGGGG##
##GG####GGCCGG####FFFF####CCGG######GGGG##
##GG####GGCCGG####FFFF####CCGG######GGGG##
##GGGGGGGGCCGGGGGGFFFFGGGGCCGGGGGGGGGGGG##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##GGGGGGGGGGGG####GGGGGGGG####GGGGGGGGGG##
##GG####GGGGGG####GGEEEEGG####GGGG####GG##
##GG####GGCCGGGGGGGGEEEEGGGGGGGGGG####GG##
##GGGGGGGGCCGGGGGGGGEEEEGGGGGGGGGGCCGGGG##
##GGGGGGGGCCGG####GGEEEEGG####GGGGCCGGGG##
##FFFFGGGGCCGG####GGGGGGGG####GGGGCCFFFF##
##FFFFGGGGCCGGGGGGGGGGGGGGGGGGGGGGCCFFFF##
##GGGGGGGGCCCCCCCCCCCCCCCCCCCCCCCCCCGGGG##
##GGGGGGGGCCCCCCCCCCCCCCCCCCCCCCCCCCGGGG##
##GG####GGGGGG####GGGGGGGG####GGGG####GG##
##GG####GGGGGG####GGGGGGGG####GGGG####GG##
##GGGGGGGGGGGGGGGGGGFFFFFFGGGGGGGGGGGGGG##
##GGGGCCCCCCCCCCCCCCFFFFFFCCCCCCCCCCGGGG##
########GGGGGGGGGGGGGGGGGGGGGGGGGGCCGGGG##
##VVVVV#CCGG####GG####GG####GG####CCGGGG##
##VVVVVDCCGG####GG####GG####GG####CCGGGG##
##VVVVVDCCGGGGGGGGGGGGGGGGGGGGGGGGCCGGGG##
##VVVVV#CCGGGGGGGGGGGGGGGGGGGGGGGGCCGGGG##
##VVVVV#CCCCCCCCCCCCCCCCCCCCCCCCCCCCGGGG##
##VVVVV#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG##
##########################################
`;

defineMapa({
  id: 'jardines', nombre: 'Los jardines', lema: 'Setos, césped y aspersores traicioneros.', ancho: 84, alto: 60,
  musica: { taller: 'rfJdTaller', caza: 'rfJdCaza', recta: 'rfJdRecta' },      // sus temas (musica-mapas.js)
  muro: '#2f5a2a', canto: '#4f8a3e',
  espera: 'V1', plaza: [800, 320],
  evento: { tipo: 'aspersores' },

  salas: salasDePlano(PLANO_JARDINES, {
    G: { nombre: 'Césped', suelo: 'cesped', pared: 'seto' },
    C: { nombre: 'Camino', suelo: 'gravilla', pared: 'seto' },
    F: { nombre: 'Parterre', suelo: 'flores', pared: 'seto' },
    E: { nombre: 'El estanque', suelo: 'estanque', pared: 'seto' },
    V: { nombre: 'Caseta del jardinero', suelo: 'tablas', pared: 'valla' },
  }),
  pasos: [{ id: 'p-caseta', x: 14, y: 48, w: 2, h: 4, suelo: 'gravilla', pared: 'valla' }],
  puerta: { x: 280, y: 960, w: 40, h: 80, estilo: 'madera' },

  muebles: listaMuebles(pon => {
    // la fuente en medio del estanque (800..960 × 400..560)
    pon('fuenteJardin', 880, 500);
    // árboles por el césped
    [[150, 150], [1500, 160], [560, 420], [1240, 420], [150, 760], [1520, 780], [700, 1130], [1200, 1130], [1500, 1000]].forEach(([x, y], i) => pon('arbol', x, y, { v: i }));
    // farolas en los cruces de los caminos
    for (const [x, y] of [[360, 290], [1100, 290], [360, 650], [1100, 650], [220, 870], [1420, 870], [700, 1070], [1200, 1070]]) pon('farola', x, y);
    // los aspersores, repartidos por el césped (los enciende el evento)
    for (const [x, y] of [[260, 300], [1340, 300], [640, 380], [1140, 560], [300, 720], [1360, 720], [560, 820], [1100, 820], [880, 1120], [1500, 520]]) pon('aspersor', x, y);
    // bancos, gnomos y trastos
    pon('banco', 620, 180); pon('banco', 1060, 180); pon('banco', 700, 620); pon('banco', 1060, 620); pon('banco', 880, 1150);
    pon('gnomo', 180, 420); pon('gnomo', 1480, 440); pon('gnomo', 1300, 1120); pon('gnomo', 480, 1130); pon('papelera', 340, 330); pon('papelera', 1120, 330); pon('carretilla', 1540, 1130);
    // la caseta del jardinero (80..280 × 920..1160)
    pon('estanteria', 180, 1150); pon('caja', 100, 1120, { v: 1 }); pon('bidon', 250, 1120, { v: 1 }); pon('cono', 120, 1030);
  }),

  carteles: [
    // el seto del fondo (pared 20..80)
    { t: 'placa', x: 300, y: 50, w: 250, l1: 'JARDINES MICROBLIZZ · HORARIO: NUNCA' },
    { t: 'poster', x: 700, y: 50, color: '#59e07a', l1: 'NO PISAR', l2: 'EL CÉSPED' },
    { t: 'flecha', x: 1000, y: 50, color: '#f2c230', l1: 'LABERINTO' },
    { t: 'poster', x: 1340, y: 50, color: '#7cf0ff', l1: 'CUIDADO', l2: 'ASPERSORES' },
    // bajo los setos de la segunda fila (pared 180..240)
    { t: 'poster', x: 240, y: 210, color: '#ff7ad8', l1: 'FLORES', l2: 'DE PLÁSTICO' },
    { t: 'poster', x: 1300, y: 210, color: '#cdb9ea', l1: 'ESTATUA', l2: 'EN OBRAS' },
  ],
  pegatinas: [
    [500, 260, 'hojas'], [1240, 260, 'hojas'], [700, 540, 'hojas'], [1180, 1000, 'hojas'], [420, 1020, 'hojas'], [1500, 640, 'hojas'],
    [240, 560, 'topo'], [1380, 560, 'topo'], [900, 1000, 'topo'],
    [600, 320, 'papel'], [1000, 1100, 'papel'], [160, 1010, 'cafe'],
  ],

  salidaCamaleones: [[800, 320], [740, 340], [860, 340], [770, 290], [830, 290], [800, 360]],
  salidaCazadores: [[140, 1080], [230, 1080]],
});

;
// Fans of Rouflage · EL DIBUJO DE LA ZONA RESIDENCIAL: la calle de los adosados de los jefes de Microblizz, de noche. Aceras y asfalto
// (fáciles), pasos de cebra (medio), jardincitos con valla, la terraza del bar con sus baldosas (difícil), fachadas de colores con puertas de
// garaje lisas (lo más fácil del mapa: una pared de un solo color), buzones, cubos de basura y el EVENTO «vecino»: cada poco se enciende
// una ventana y el vecino se asoma: a quien pilla la luz de la ventana se le ve.
'use strict';

const CASAS = ['#e8c9a0', '#cfe0f0', '#f3d6e2', '#d9e6c4', '#f1e6cc', '#e7d4f2'];
const GARAJES = ['#3a7de0', '#59e07a', '#ff7a1a', '#8b3dff', '#39d5e8', '#ff4b5c'];
const colorCasa = x => CASAS[Math.floor(hash2(Math.floor(x / 120), 7, 801) * CASAS.length)];

Object.assign(SUELOS, {
  // la acera: losas grises de 40 con bordillo (FÁCIL)
  acera(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 811); c.fillStyle = h < 0.12 ? '#8e929d' : h > 0.94 ? '#a0a4ae' : '#979ba6'; c.fillRect(i * 40, j * 40, 40, 40);
      if (h > 0.5 && h < 0.54) raya(c, [i * 40 + 8, j * 40 + 30, i * 40 + 18, j * 40 + 14, i * 40 + 30, j * 40 + 8], 'rgba(32,16,44,0.3)', 1.5);
    }
    c.strokeStyle = 'rgba(32,16,44,0.25)'; c.lineWidth = 2; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
    c.fillStyle = '#b4b8c2'; c.fillRect(z.px, z.py + z.ph - 6, z.pw, 6); c.fillRect(z.px, z.py, z.pw, 6);
  },
  // la calle: asfalto con la raya discontinua del medio (FÁCIL)
  calle(c, z, R) {
    SUELOS.asfalto(c, z, R);
    if (z.ph >= 100) { c.fillStyle = '#f1e6cc'; for (let x = z.px + 10; x < z.px + z.pw; x += 60) c.fillRect(x, z.py + z.ph / 2 - 2, 30, 4); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(z.px, z.py, z.pw, 4); c.fillRect(z.px, z.py + z.ph - 4, z.pw, 4);
  },
  // el paso de cebra: rayas blancas gastadas (MEDIO)
  cebra(c, z, R) {
    SUELOS.asfalto(c, z, R);
    for (let y = z.py + 8; y < z.py + z.ph - 6; y += 24) { c.fillStyle = 'rgba(241,230,204,0.85)'; c.fillRect(z.px + 4, y, z.pw - 8, 14); c.fillStyle = 'rgba(71,74,85,0.5)'; for (let x = z.px + 10; x < z.px + z.pw - 10; x += 26) if (hash2(x, y, 821) > 0.6) c.fillRect(x, y + 3, 9, 8); }
  },
  // la terraza del bar: baldosas hidráulicas de colores (DIFÍCIL)
  terraza(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 40);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const x = i * 40, y = j * 40, h = hash2(i, j, 831);
      c.fillStyle = '#f1e6cc'; c.fillRect(x, y, 40, 40);
      c.fillStyle = (i + j) & 1 ? '#2c5f8a' : '#c8403a'; c.beginPath(); c.moveTo(x + 20, y + 2); c.lineTo(x + 38, y + 20); c.lineTo(x + 20, y + 38); c.lineTo(x + 2, y + 20); c.closePath(); c.fill();
      c.fillStyle = '#f2c230'; c.beginPath(); c.arc(x + 20, y + 20, 7, 0, TAU); c.fill(); punto(c, x + 20, y + 20, 3, (i + j) & 1 ? '#c8403a' : '#2c5f8a');
      for (const [dx, dy] of [[0, 0], [40, 0], [0, 40], [40, 40]]) punto(c, x + dx, y + dy, 5, h > 0.5 ? '#2c5f8a' : '#c8403a');
    }
    c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 40, j0 * 40); c.lineTo(i * 40, j1 * 40); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 40, j * 40); c.lineTo(i1 * 40, j * 40); }
    c.stroke();
  },
});

Object.assign(PAPELES, {
  // la fachada de una casa: estuco de color (cada casa el suyo), zócalo de piedra y canalón; las puertas y ventanas son carteles
  fachada(c, t) {
    for (let x = Math.floor(t.x0 / 120) * 120; x < t.x1; x += 120) {
      const col = colorCasa(x); c.fillStyle = col; c.fillRect(Math.max(x, t.x0), t.y0, Math.min(x + 120, t.x1) - Math.max(x, t.x0), t.y1 - t.y0);
      c.fillStyle = tono(col, -0.06); for (let y = t.y0 + 8; y < t.y1 - 14; y += 16) for (let k = 0; k < 3; k++) { const px = x + 10 + hash2(k, y, 841) * 100; if (px > t.x0 && px < t.x1 - 10) c.fillRect(px, y, 10, 3); }
    }
    raya(c, [t.x0, t.y0 + 5, t.x1, t.y0 + 5], OL, 6); raya(c, [t.x0, t.y0 + 5, t.x1, t.y0 + 5], '#7a7f8c', 3.5);      // el canalón
    c.fillStyle = '#8a7d6a'; c.fillRect(t.x0, t.y1 - 12, t.x1 - t.x0, 12); c.strokeStyle = 'rgba(32,16,44,0.35)'; c.lineWidth = 1.5; c.beginPath();
    for (let x = Math.floor(t.x0 / 24) * 24; x < t.x1; x += 24) { c.moveTo(x, t.y1 - 12); c.lineTo(x, t.y1); } c.stroke();
  },
  // el garaje de los becarios: bloque gris
  bloque(c, t) {
    c.fillStyle = '#767a85'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let y = Math.floor(t.y0 / 14) * 14; y < t.y1; y += 14) for (let x = Math.floor(t.x0 / 36) * 36 - 36; x < t.x1; x += 36) { c.fillStyle = hash2(x, y, 851) > 0.8 ? '#6d7380' : '#80848f'; c.fillRect(x + ((y / 14) & 1) * 18 + 1, y + 1, 34, 12); }
    c.fillStyle = '#5c606b'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
});

Object.assign(CARTELES_EXTRA, {
  // una ventana de casa: marco, cortinas y (si está encendida, `luz`) el vecino asomado
  ventanaCasa(c, k) {
    const { x, y } = k, luz = k.luz || 0;
    forma(c, caja(x - 20, y - 16, 40, 32, 2), luz > 0 ? '#ffe9a8' : '#3a4a70', 3);
    if (luz > 0) { c.fillStyle = '#20102c'; forma(c, ovalo(x, y + 6, 9, 9), '#20102c', 0); forma(c, ovalo(x, y - 2, 6, 6), '#20102c', 0); forma(c, ovalo(x, y + 14, 14, 8), '#20102c', 0); }
    else { c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x - 17, y - 13, 10, 14); }
    c.fillStyle = k.cortina || '#ff7ad8'; c.fillRect(x - 20, y - 16, 7, 32); c.fillRect(x + 13, y - 16, 7, 32);
    raya(c, [x, y - 16, x, y + 16], OL, 2); raya(c, [x - 20, y, x + 20, y], OL, 2);
    forma(c, caja(x - 24, y + 14, 48, 5, 1), '#8a7d6a', 2);
  },
  // la puerta de la casa, con su número
  puertaCasa(c, k) {
    const { x, y } = k; forma(c, caja(x - 14, y - 18, 28, 42, 3), k.color || '#8f6a3a', 3);
    forma(c, caja(x - 9, y - 13, 18, 14, 1), tono(k.color || '#8f6a3a', 0.15), 1.5); punto(c, x + 8, y + 6, 2.2, '#f2c230');
    forma(c, caja(x - 8, y - 29, 16, 9, 1), '#f1e6cc', 1.5); rotulo(c, String(k.n || 7), x, y - 24, 8, OL);
  },
  // la puerta del garaje: una pared lisa de un color, con sus lamas: lo más fácil de copiar del mapa
  garaje(c, k) {
    const { x, y } = k, col = GARAJES[(k.v || 0) % GARAJES.length];
    forma(c, caja(x - 44, y - 24, 88, 52, 3), col, 3);
    c.strokeStyle = 'rgba(32,16,44,0.25)'; c.lineWidth = 1.5; c.beginPath(); for (let yy = y - 14; yy < y + 26; yy += 10) { c.moveTo(x - 42, yy); c.lineTo(x + 42, yy); } c.stroke();
    forma(c, caja(x - 6, y + 14, 12, 5, 1), tono(col, -0.3), 1.5);
  },
});

Object.assign(TIPOS_MUEBLE, {
  buzon: { w: 14, d: 10, h: 34, senuelo: true, pinta(c) {
    raya(c, [0, -2, 0, -18], OL, 6); raya(c, [0, -2, 0, -18], '#6d7380', 3);
    forma(c, caja(-10, -36, 20, 18, 5), '#f2c230', 2.5); forma(c, caja(-7, -31, 10, 4, 1), '#20102c', 0); raya(c, [-10, -24, 10, -24], OL, 1.5);
  } },
  cubo: { w: 22, d: 16, h: 26, senuelo: true, pinta(c, m) {
    const col = (m.v || 0) ? '#59e07a' : '#5c606b';
    forma(c, caja(-10, -26, 20, 26, 3), col, 2.5); forma(c, caja(-12, -30, 24, 6, 2), tono(col, 0.12), 2.5);
    c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 1.5; c.beginPath(); for (const dx of [-5, 0, 5]) { c.moveTo(dx, -22); c.lineTo(dx, -4); } c.stroke();
    forma(c, caja(-4, -33, 8, 4, 1), tono(col, -0.25), 1.5);
  } },
  // la mesa de la terraza, con dos sillas
  mesaBar: { w: 50, d: 30, h: 26, pinta(c) {
    forma(c, caja(-25, -16, 10, 14, 2), '#8f6a3a', 2); forma(c, caja(15, -16, 10, 14, 2), '#8f6a3a', 2);
    forma(c, caja(-3, -30, 6, 28, 1), '#5c606b', 2); forma(c, ovalo(0, -30, 18, 8), '#f1e6cc', 2.5); forma(c, ovalo(0, -33, 18, 8), '#ff4b5c', 2.5);
    forma(c, ovalo(6, -36, 3.5, 2.6), '#f2c230', 1.5); forma(c, caja(-9, -42, 6, 8, 1), '#9fd6e8', 1.5);
  } },
});

/* ---------- el evento: el vecino se asoma ---------- */
EVENTOS.vecino = {
  primero: 10, cada: 16, dura: 5,
  nuevo() { return { ventanas: CARTELES.filter(k => k.t === 'ventanaCasa'), en: null, ultimo: null }; },
  empieza(est, azar) {
    const lista = est.ventanas.filter(v => v !== est.ultimo); est.en = lista[Math.floor(azar() * lista.length)] || est.ventanas[0]; est.ultimo = est.en;
    play('luces'); if (J.yo && J.yo.clase === 'camaleon') avisa(tr('Un vecino se asoma a la ventana'), 'aviso');
  },
  avanza() {},
  termina(est) { est.en = null; },
  focos(est, t) { const v = est.en; return v && t > 0.4 ? [{ x: v.x, y: v.y - 6, dir: Math.PI / 2, ang: 0.62, largo: 280 }] : []; },
  pintaEncima(c, est, t) {
    if (t < 0 || !est.en) return;
    const v = est.en, k = Math.min(1, t / 0.4);
    CARTELES_EXTRA.ventanaCasa(c, { ...v, luz: k });      // la ventana, encendida, con el vecino
    if (t > 0.4) for (const f of this.focos(est, t)) { const pts = abanicoFoco(f, []); c.fillStyle = 'rgba(255,240,180,0.2)'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
  },
};

;
// Fans of Rouflage · MAPA 6, LA ZONA RESIDENCIAL: la calle de los adosados de los jefes de Microblizz, de noche. Aceras y asfalto (FÁCIL),
// pasos de cebra, jardincitos, la terraza del bar con sus baldosas (DIFÍCIL) y, en cada fachada, puertas de garaje lisas (la pared más fácil
// de copiar del juego). Los becarios esperan en un garaje. Gracia propia (EVENTOS.vecino, en dibujo-residencial.js): cada poco se enciende
// una ventana, el vecino se asoma y su luz delata a quien tenga debajo. Además (`siempre: ['faros']`) sus coches aparcados saltan como alarma, igual que en el parking.
'use strict';

const PLANO_RESIDENCIAL = `
##########################################
##########################################
##SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
##SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##CCCCCCCCCCCCCCCCPPPPCCCCCCCCCCCCCCCCCCC#
##CCCCCCCCCCCCCCCCPPPPCCCCCCCCCCCCCCCCCCC#
##CCCCCCCCCCCCCCCCPPPPCCCCCCCCCCCCCCCCCCC#
##CCCCCCCCCCCCCCCCPPPPCCCCCCCCCCCCCCCCCCC#
##SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##SS######JJJTTTTTTJJJ######JJJ######SSSS#
##SS######JJJTTTTTTJJJ######JJJ######SSSS#
##SS######JJJTTTTTTJJJ######JJJ######SSSS#
##SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCPPPPCCCCCCC#
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCPPPPCCCCCCC#
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCPPPPCCCCCCC#
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCPPPPCCCCCCC#
##SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
##SS######JJJ######JJJ######JJJ######SSSS#
########SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#
##VVVVV#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#
##VVVVVDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#
##VVVVVDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#
##VVVVV#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#
##########################################
`;

// una casa de 120 de ancho en una fachada: puerta y ventana (tipo 0) o puerta de garaje (tipo 1); `y` es el centro de la fachada
function casa(lista, x, y, tipo, n) {
  if (tipo === 0) { lista.push({ t: 'puertaCasa', x: x + 28, y: y + 4, n, color: ['#8f6a3a', '#c8403a', '#2c5f8a', '#3f8a35'][n % 4] }, { t: 'ventanaCasa', x: x + 84, y: y - 6, cortina: ['#ff7ad8', '#f2c230', '#59e07a', '#9fd6e8'][n % 4] }); }
  else lista.push({ t: 'garaje', x: x + 60, y: y - 2, v: n });
}
const CARTELES_RES = [
  // la calle de arriba (pared 20..80): carteles entre ventanas de los pisos
  { t: 'placa', x: 300, y: 50, w: 230, l1: 'URBANIZACIÓN LOS JEFES' },
  { t: 'ventanaCasa', x: 520, y: 44, cortina: '#f2c230' }, { t: 'ventanaCasa', x: 680, y: 44, cortina: '#9fd6e8' },
  { t: 'poster', x: 860, y: 50, color: '#ff4b5c', l1: 'SE VENDE', l2: 'TU ALMA' },
  { t: 'ventanaCasa', x: 1040, y: 44, cortina: '#ff7ad8' }, { t: 'flecha', x: 1220, y: 50, color: '#f2c230', l1: 'BAR' },
  { t: 'ventanaCasa', x: 1400, y: 44, cortina: '#59e07a' }, { t: 'poster', x: 1540, y: 50, color: '#7cf0ff', l1: 'VECINOS', l2: 'VIGILANTES' },
];
// las tres filas de adosados: cada bloque de 240 son dos casas
[[210, [160, 520, 880, 1240]], [570, [160, 880, 1240]], [930, [160, 520, 880, 1240]]].forEach(([y, xs], f) => xs.forEach((x, i) => { casa(CARTELES_RES, x, y, (i + f) % 2, f * 4 + i * 2 + 1); casa(CARTELES_RES, x + 120, y, (i + f + 1) % 2, f * 4 + i * 2 + 2); }));

defineMapa({
  id: 'residencial', nombre: 'La urbanización', lema: 'Adosados, coches aparcados y un vecino que lo ve todo.', ancho: 84, alto: 60,
  musica: { taller: 'rfRsTaller', caza: 'rfRsCaza', recta: 'rfRsRecta' },      // sus temas (musica-mapas.js)
  muro: '#4a3a3a', canto: '#8a6a5a',
  espera: 'V1', plaza: [800, 360],
  evento: { tipo: 'vecino' }, siempre: ['faros'],      // además del vecino, los coches aparcados saltan como alarma (los faros)

  salas: salasDePlano(PLANO_RESIDENCIAL, {
    S: { nombre: 'Acera', suelo: 'acera', pared: 'fachada' },
    C: { nombre: 'Calle', suelo: 'calle', pared: 'fachada' },
    P: { nombre: 'Paso de cebra', suelo: 'cebra', pared: 'fachada' },
    J: { nombre: 'Jardincito', suelo: 'cesped', pared: 'fachada' },
    T: { nombre: 'La terraza del bar', suelo: 'terraza', pared: 'fachada' },
    V: { nombre: 'El garaje', suelo: 'hormigon', pared: 'bloque' },
  }),
  pasos: [{ id: 'p-garaje', x: 14, y: 52, w: 2, h: 4, suelo: 'calle', pared: 'bloque' }],
  puerta: { x: 280, y: 1040, w: 40, h: 80, estilo: 'madera' },

  muebles: listaMuebles(pon => {
    // coches aparcados en las tres calles (280..440, 640..800 y 1000..1160)
    [[300, 330], [1300, 330], [560, 430], [1000, 430], [1500, 430]].forEach(([x, y], i) => pon('cocheH', x, y, { v: i, izq: y < 400 }));
    [[200, 690], [1400, 690], [460, 790], [900, 790], [1560, 790]].forEach(([x, y], i) => pon('cocheH', x, y, { v: i + 3, izq: y < 750 }));
    [[700, 1050], [1200, 1050], [500, 1150], [1000, 1150], [1500, 1150]].forEach(([x, y], i) => pon('cocheH', x, y, { v: i + 1, izq: y < 1100 }));
    // farolas, buzones y cubos por las aceras
    for (const x of [120, 760, 1420]) { pon('farola', x, 278); pon('farola', x, 998); }
    for (const x of [420, 1060, 1560]) pon('farola', x, 638);
    pon('buzon', 440, 270); pon('buzon', 1160, 270); pon('buzon', 800, 990); pon('cubo', 1540, 272, { v: 0 }); pon('cubo', 1570, 276, { v: 1 }); pon('cubo', 120, 632, { v: 0 }); pon('cubo', 1540, 992, { v: 1 });
    pon('papelera', 980, 272); pon('papelera', 380, 632); pon('papelera', 1260, 992);
    // los jardincitos: plantas y gnomos
    for (const [x, y] of [[460, 200], [820, 200], [1180, 200], [460, 560], [1180, 560], [820, 920], [1180, 920]]) pon('planta', x, y);
    pon('gnomo', 420, 160); pon('gnomo', 1150, 520); pon('gnomo', 440, 880); pon('arbol', 1560, 180, { v: 1 }); pon('arbol', 1560, 900, { v: 2 });
    // la terraza del bar (520..760 × 480..600)
    pon('mesaBar', 580, 560); pon('mesaBar', 700, 560); pon('planta', 530, 500); pon('planta', 750, 500);
    // el garaje de los becarios (80..280 × 1000..1160)
    pon('caja', 100, 1030, { v: 1 }); pon('bidon', 250, 1030, { v: 2 }); pon('carretilla', 180, 1150); pon('estanteria', 180, 1016);
  }),

  carteles: CARTELES_RES,
  pegatinas: [
    [680, 360, 'rodada'], [1100, 720, 'rodada'], [900, 1100, 'rodada'], [1240, 380, 'charco'], [300, 760, 'charco'], [1400, 1120, 'charco'],
    [600, 260, 'hojas'], [1300, 620, 'hojas'], [700, 980, 'hojas'], [1100, 260, 'papel'], [360, 1000, 'cafe'], [1500, 620, 'papel'],
  ],

  salidaCamaleones: [[800, 360], [740, 380], [860, 380], [770, 330], [830, 330], [800, 400]],
  salidaCazadores: [[140, 1100], [230, 1100]],
});

;
// Fans of Rouflage · EL DIBUJO DEL HOTEL: el hotel de cinco estrellas (de cincuenta) de Microblizz. Habitaciones de moqueta lisa (FÁCIL),
// la alfombra roja (FÁCIL), el mármol del vestíbulo (MEDIO), la moqueta de hexágonos de los pasillos y los baños de azulejo pequeño (DIFÍCILES),
// la piscina, camas, maletas, el mostrador de recepción, el piano y el EVENTO «carrito»: cada poco el carrito de la limpieza recorre un
// pasillo entero con su lucecita; a quien pilla en medio lo empuja (y si estaba congelado, le toca volver a pintarse).
'use strict';

Object.assign(SUELOS, {
  // la moqueta de los pasillos: hexágonos naranjas, rojos y marrones encajados (DIFÍCIL)
  moquetaHotel(c, z, R) {
    c.fillStyle = '#6e2a1e'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const T = 40, [i0, i1, j0, j1] = rango(z, R, T);
    for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) {
      const x = i * T + ((j & 1) ? T / 2 : 0), y = j * T;
      // un hexágono grande naranja con uno rojo dentro y un punto marrón: el dibujo se repite y despista
      c.fillStyle = '#d9792a'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } c.closePath(); c.fill();
      c.fillStyle = '#b8402a'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); } c.closePath(); c.fill();
      punto(c, x, y, 3.5, '#4a1e14');
    }
    c.fillStyle = 'rgba(32,16,44,0.12)'; for (let x = Math.ceil(z.px / 200) * 200; x < z.px + z.pw; x += 200) c.fillRect(x, z.py, 3, z.ph);   // las juntas de la moqueta
  },
  // la moqueta de las habitaciones: beige casi lisa, con alguna pelusa (FÁCIL)
  moquetaHab(c, z, R) {
    c.fillStyle = '#d9c7a4'; c.fillRect(z.px, z.py, z.pw, z.ph);
    const [i0, i1, j0, j1] = rango(z, R, 20);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const h = hash2(i, j, 901);
      if (h < 0.1) { c.fillStyle = '#d3c09c'; c.fillRect(i * 20, j * 20, 20, 20); } else if (h > 0.96) { c.fillStyle = '#ddccaa'; c.fillRect(i * 20, j * 20, 20, 20); }
    }
  },
  // el mármol del vestíbulo: damero blanco y negro de 80, con vetas (MEDIO)
  marmol(c, z, R) {
    const T = 80, [i0, i1, j0, j1] = rango(z, R, T);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const negro = (i + j) & 1, x = i * T, y = j * T;
      c.fillStyle = negro ? '#2f2a3a' : '#eee8dc'; c.fillRect(x, y, T, T);
      c.strokeStyle = negro ? 'rgba(200,190,220,0.25)' : 'rgba(120,110,130,0.3)'; c.lineWidth = 1.5; c.beginPath();
      for (let k = 0; k < 2; k++) { const a = hash2(i, j, 911 + k); c.moveTo(x + a * T, y); c.quadraticCurveTo(x + T * 0.5 + (a - 0.5) * 40, y + T * 0.5, x + (1 - a) * T, y + T); }
      c.stroke();
    }
    c.strokeStyle = 'rgba(32,16,44,0.3)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * T, j0 * T); c.lineTo(i * T, j1 * T); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * T, j * T); c.lineTo(i1 * T, j * T); }
    c.stroke();
  },
  // la alfombra roja de la entrada, con su ribete dorado (FÁCIL)
  alfombraRoja(c, z) {
    c.fillStyle = '#c8303a'; c.fillRect(z.px, z.py, z.pw, z.ph);
    c.fillStyle = '#e0b84a'; c.fillRect(z.px + 4, z.py, 4, z.ph); c.fillRect(z.px + z.pw - 8, z.py, 4, z.ph);
    c.fillStyle = 'rgba(32,16,44,0.1)'; for (let y = z.py; y < z.py + z.ph; y += 40) c.fillRect(z.px + 8, y, z.pw - 16, 2);
  },
  // los baños: azulejo celeste de 10 con alguna pieza oscura (DIFÍCIL)
  banoAzulejo(c, z, R) {
    const [i0, i1, j0, j1] = rango(z, R, 10);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const h = hash2(i, j, 921); c.fillStyle = h < 0.12 ? '#3a7da6' : h > 0.85 ? '#e3f3ec' : '#9fd6e8'; c.fillRect(i * 10, j * 10, 10, 10); }
    c.strokeStyle = 'rgba(32,16,44,0.25)'; c.lineWidth = 1; c.beginPath();
    for (let i = i0; i <= i1; i++) { c.moveTo(i * 10, j0 * 10); c.lineTo(i * 10, j1 * 10); } for (let j = j0; j <= j1; j++) { c.moveTo(i0 * 10, j * 10); c.lineTo(i1 * 10, j * 10); }
    c.stroke();
  },
});

Object.assign(PAPELES, {
  // el papel de los pasillos: burdeos con flores de lis doradas y zócalo de madera
  damasco(c, t) {
    c.fillStyle = '#6a1f2a'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    c.fillStyle = 'rgba(224,184,74,0.55)';
    for (let y = Math.floor(t.y0 / 20) * 20; y < t.y1 - 8; y += 20) for (let x = Math.floor(t.x0 / 24) * 24; x < t.x1; x += 24) {
      const ox = ((y / 20) & 1) ? 12 : 0, cx = x + ox + 6, cy = y + 8;
      c.beginPath(); c.moveTo(cx, cy - 5); c.quadraticCurveTo(cx + 4, cy, cx, cy + 5); c.quadraticCurveTo(cx - 4, cy, cx, cy - 5); c.fill();
    }
    c.fillStyle = '#5a3d26'; c.fillRect(t.x0, t.y1 - 9, t.x1 - t.x0, 9); c.fillStyle = '#e0b84a'; c.fillRect(t.x0, t.y1 - 10, t.x1 - t.x0, 2);
  },
  // las habitaciones: rayas verde menta suaves, con moldura
  rayasHotel(c, t) {
    for (let x = Math.floor(t.x0 / 16) * 16; x < t.x1; x += 16) { c.fillStyle = ((x / 16) & 1) ? '#cfe6d4' : '#bcdcc4'; c.fillRect(x, t.y0, 16, t.y1 - t.y0); }
    c.fillStyle = '#f1e6cc'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, 5); c.fillStyle = '#8a7d6a'; c.fillRect(t.x0, t.y1 - 7, t.x1 - t.x0, 7);
  },
  // el vestíbulo: paneles de madera noble con molduras doradas
  maderaNoble(c, t) {
    c.fillStyle = '#5a3420'; c.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
    for (let x = Math.floor(t.x0 / 60) * 60; x < t.x1; x += 60) { forma(c, caja(x + 6, t.y0 + 4, 48, t.y1 - t.y0 - 14, 2), '#6e4228', 1.5, '#3a2014'); c.strokeStyle = 'rgba(224,184,74,0.6)'; c.lineWidth = 1.2; c.strokeRect(x + 10, t.y0 + 8, 40, t.y1 - t.y0 - 22); }
    c.fillStyle = '#3a2014'; c.fillRect(t.x0, t.y1 - 6, t.x1 - t.x0, 6);
  },
});

Object.assign(CARTELES_EXTRA, {
  // el número de una habitación: placa dorada pequeña
  numHab(c, k) { forma(c, caja(k.x - 16, k.y - 9, 32, 18, 3), '#e0b84a', 2.5); rotulo(c, String(k.n), k.x, k.y + 1, 11, '#3a2014'); },
  // un cuadro con marco dorado: un paisaje o un retrato del jefe
  cuadro(c, k) {
    const { x, y } = k, v = k.v || 0;
    forma(c, caja(x - 24, y - 17, 48, 34, 1), '#e0b84a', 3);
    c.save(); c.beginPath(); c.rect(x - 19, y - 12, 38, 24); c.clip();
    if (v % 3 === 0) { c.fillStyle = '#9fd6e8'; c.fillRect(x - 19, y - 12, 38, 24); c.fillStyle = '#5aa84a'; c.beginPath(); c.moveTo(x - 19, y + 12); c.lineTo(x - 6, y - 4); c.lineTo(x + 4, y + 4); c.lineTo(x + 12, y - 6); c.lineTo(x + 19, y + 12); c.fill(); punto(c, x + 10, y - 6, 3, '#f2c230'); }
    else if (v % 3 === 1) { c.fillStyle = '#3a2a4a'; c.fillRect(x - 19, y - 12, 38, 24); forma(c, ovalo(x, y + 2, 8, 9), '#f3c9a8', 1.5); forma(c, caja(x - 10, y + 9, 20, 6, 2), '#20102c', 0); punto(c, x - 3, y, 1.2, OL); punto(c, x + 3, y, 1.2, OL); raya(c, [x - 6, y - 7, x + 6, y - 7], '#e0b84a', 3); }
    else { c.fillStyle = '#f1e6cc'; c.fillRect(x - 19, y - 12, 38, 24); for (let k2 = 0; k2 < 4; k2++) forma(c, ovalo(x - 12 + k2 * 8, y + (k2 & 1 ? -3 : 3), 4, 4), FLORES[k2], 1.2); }
    c.restore();
  },
  // la puerta de un ascensor, con la flecha y el piso
  ascensor(c, k) {
    const { x, y } = k;
    forma(c, caja(x - 30, y - 18, 60, 38, 2), '#c8ccd6', 3); raya(c, [x, y - 16, x, y + 18], '#8e929d', 2);
    forma(c, caja(x - 14, y - 30, 28, 11, 2), '#191430', 2); rotulo(c, k.piso || '13', x, y - 24, 8, '#ff4b5c');
  },
});

Object.assign(TIPOS_MUEBLE, {
  // una cama de matrimonio: cabecero, almohadas y la colcha (cada una de un color)
  cama: { w: 74, d: 54, h: 18, pinta(c, m) {
    const col = ['#8b3dff', '#3a7de0', '#c8303a', '#3f8a35', '#e0b84a'][(m.v || 0) % 5];
    forma(c, caja(-37, -78, 74, 22, 4), '#6e4228');                                  // el cabecero
    cajon(c, 74, 52, 16, '#f4f1e6', '#d9d2c0', 4);                                   // el colchón
    forma(c, caja(-33, -66, 30, 12, 5), '#fff6ea', 2); forma(c, caja(3, -66, 30, 12, 5), '#fff6ea', 2);   // las almohadas
    forma(c, caja(-37, -50, 74, 34, 4), col); c.fillStyle = tono(col, 0.18); c.fillRect(-33, -46, 66, 5);  // la colcha
    forma(c, caja(-37, -18, 74, 16, 4), tono(col, -0.15));
  } },
  // la mesilla, con su lamparita
  mesilla: { w: 22, d: 18, h: 18, pinta(c) { cajon(c, 22, 18, 18, '#a87a4e', '#8f6a3a', 2); raya(c, [0, -36, 0, -46], OL, 2); forma(c, poli(-8, -44, 8, -44, 5, -54, -5, -54), '#ffe9a8', 2); } },
  // una maleta olvidada (tiene forma de alubia agachada: buen señuelo)
  maleta: { w: 30, d: 14, h: 26, senuelo: true, pinta(c, m) {
    const col = ['#3a7de0', '#c8303a', '#59e07a'][(m.v || 0) % 3];
    forma(c, caja(-15, -30, 30, 28, 5), col); raya(c, [-15, -16, 15, -16], tono(col, -0.3), 2);
    forma(c, caja(-6, -36, 12, 7, 3), null, 2.5); forma(c, caja(-12, -26, 7, 5, 1), '#f1e6cc', 1.5);
  } },
  // el carro de las maletas del botones: barra dorada y dos maletas encima
  carroMaletas: { w: 46, d: 26, h: 24, pinta(c) {
    forma(c, caja(-23, -12, 46, 8, 2), '#e0b84a', 2.5); for (const dx of [-18, 18]) { raya(c, [dx, -12, dx, -56], OL, 5); raya(c, [dx, -12, dx, -56], '#e0b84a', 3); } raya(c, [-20, -56, 20, -56], '#e0b84a', 4);
    forma(c, caja(-16, -34, 18, 22, 4), '#c8303a', 2.5); forma(c, caja(2, -30, 14, 18, 4), '#3a7de0', 2.5);
    for (const dx of [-18, 18]) punto(c, dx, -2, 3.5, OL);
  } },
  // el mostrador de recepción: tablero de madera clara visto desde arriba, frente con paneles dorados y, encima, timbre, libro, flexo y ordenador
  mostrador: { w: 200, d: 34, h: 30, tope: 78, pinta(c) {
    cajon(c, 200, 34, 30, '#c08a56', '#7a4a2c', 4);                                                         // tablero (y -64..-30) y frente (-30..0)
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-96, -61, 192, 4);                                   // el canto con brillo
    for (let x = -88; x <= 56; x += 36) { forma(c, caja(x, -25, 30, 19, 2), '#6a3e24', 1.5); c.strokeStyle = '#e0b84a'; c.lineWidth = 1.5; c.strokeRect(x + 3, -22, 24, 13); }
    // encima del tablero (todo apoyado entre y -60 y -34)
    forma(c, ovalo(-70, -42, 9, 4), '#b8902e', 2); forma(c, g => { g.moveTo(-77, -43); g.quadraticCurveTo(-70, -55, -63, -43); g.closePath(); }, '#e0b84a', 2); punto(c, -70, -53, 2, '#e0b84a');   // el timbre
    forma(c, caja(-40, -54, 36, 16, 2), '#2c5f8a', 2); forma(c, caja(-38, -52, 15, 12, 1), '#f4f1e6', 1); forma(c, caja(-21, -52, 15, 12, 1), '#f4f1e6', 1);   // el libro de firmas abierto
    raya(c, [-30, -48, -26, -48], 'rgba(32,16,44,0.4)', 1); raya(c, [-14, -46, -9, -46], 'rgba(32,16,44,0.4)', 1);
    raya(c, [26, -40, 26, -62, 36, -70], OL, 2.5); forma(c, poli(32, -74, 44, -70, 40, -62), '#3f8a35', 2); forma(c, ovalo(26, -40, 7, 3), '#3f8a35', 2);   // el flexo verde
    forma(c, caja(56, -44, 30, 8, 2), '#c8ccd6', 2); forma(c, caja(64, -50, 14, 7, 1), '#8e929d', 1.5); forma(c, caja(54, -76, 34, 26, 3), '#2a2f55', 2.5); c.fillStyle = '#9fd6e8'; c.fillRect(58, -72, 26, 18);   // el ordenador
  } },
  // un piano de cola: caja negra con la tapa levantada (se le ve el interior dorado), teclado blanco y negro y tres patas
  piano: { w: 80, d: 50, h: 24, tope: 92, pinta(c) {
    for (const [dx, dy] of [[-32, 0], [30, 0], [24, -40]]) forma(c, caja(dx - 3, dy - 18, 6, 18, 1), '#20102c', 1.5);   // las patas
    const cuerpo = g => { g.moveTo(-40, -24); g.lineTo(-40, -66); g.quadraticCurveTo(-40, -78, -26, -78); g.lineTo(8, -78); g.quadraticCurveTo(40, -78, 40, -54); g.quadraticCurveTo(40, -30, 18, -28); g.lineTo(18, -24); g.closePath(); };
    forma(c, cuerpo, '#2a1f3a', 3);
    c.save(); c.beginPath(); cuerpo(c); c.clip(); c.fillStyle = '#c89a3a'; c.beginPath(); c.moveTo(-34, -30); c.lineTo(-34, -64); c.quadraticCurveTo(-34, -72, -24, -72); c.lineTo(6, -72); c.quadraticCurveTo(32, -72, 32, -54); c.quadraticCurveTo(32, -36, 14, -34); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,60,20,0.8)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < 8; k++) { c.moveTo(-30 + k * 7, -34); c.lineTo(-22 + k * 5, -70); } c.stroke(); c.restore();
    forma(c, poli(-40, -66, 30, -94, 36, -86, -36, -60), '#20102c', 2.5);                                     // la tapa levantada
    raya(c, [-2, -76, 6, -88], OL, 2);                                                                          // el palo de la tapa
    forma(c, caja(-40, -30, 60, 10, 2), '#20102c', 2.5); c.fillStyle = '#fff6ea'; c.fillRect(-37, -28, 54, 6);  // el teclado
    c.fillStyle = OL; for (let x = -34; x < 16; x += 5) if ((((x + 34) / 5) % 7) !== 2 && (((x + 34) / 5) % 7) !== 6) c.fillRect(x + 2.5, -28, 2.5, 3.5);
    forma(c, caja(-20, -40, 24, 9, 1), '#20102c', 1.5);                                                         // el atril
  } },
  // el váter del baño (otro señuelo con forma de alubia sentada)
  vater: { w: 22, d: 20, h: 16, senuelo: true, pinta(c) {
    forma(c, caja(-10, -36, 20, 14, 3), '#f4f1e6'); forma(c, ovalo(0, -14, 11, 9), '#f4f1e6'); forma(c, ovalo(0, -15, 7, 5), '#9fd6e8', 2);
  } },
  // un sillón de terciopelo
  sillon: { w: 36, d: 26, h: 20, pinta(c, m) {
    const col = (m.v || 0) ? '#3f8a35' : '#8b3dff';
    forma(c, caja(-18, -44, 36, 24, 8), tono(col, -0.12)); forma(c, caja(-20, -26, 40, 22, 6), col); forma(c, caja(-22, -30, 9, 26, 4), tono(col, -0.12)); forma(c, caja(13, -30, 9, 26, 4), tono(col, -0.12));
  } },
});

Object.assign(PEGATINAS_EXTRA, {
  toalla(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(hash2(s, 1, 931) - 0.5); forma(c, caja(-14, -9, 28, 18, 3), '#fff6ea', 2); c.fillStyle = '#9fd6e8'; c.fillRect(-14, 3, 28, 3); c.restore(); },
  bombon(c, x, y) { forma(c, caja(x - 5, y - 4, 10, 8, 2), '#5a3420', 1.5); c.fillStyle = '#e0b84a'; c.fillRect(x - 5, y - 1, 10, 2); },
});

/* ---------- el evento: el carrito de la limpieza ---------- */
EVENTOS.carrito = {
  primero: 10, cada: 15, dura: 7,
  nuevo(cfg) { return { carriles: cfg.carriles, y: 0, x0: 0, x1: 0, x: 0, dir: 1, empujados: new Set() }; },
  empieza(est, azar) {
    const [y, x0, x1] = est.carriles[Math.floor(azar() * est.carriles.length)];
    est.y = y; est.dir = azar() < 0.5 ? 1 : -1; est.x0 = est.dir > 0 ? x0 : x1; est.x1 = est.dir > 0 ? x1 : x0; est.x = est.x0; est.empujados.clear();
    play('luces'); if (J.yo) avisa(tr('¡Limpieza! El carrito viene por el pasillo'), 'aviso');
  },
  avanza(est, dt, t) {
    est.x = entre(est.x0, est.x1, Math.min(1, t / this.dura));
    for (const e of J.entes) {
      if (!eventoLeToca(e) || est.empujados.has(e) || Math.abs(e.x - est.x) > 30 || Math.abs(e.y - est.y) > 46) continue;
      est.empujados.add(e);
      // lo aparta hacia el lado del pasillo que tenga sitio
      const lado = e.y < est.y ? -1 : 1;
      for (const d of [lado * 56, -lado * 56, lado * 30]) if (cabe(e.x, e.y + d)) { e.y += d; break; }
      if (e.clase === 'camaleon') eventoMolesta(e, tr('¡El carrito de la limpieza te ha arrollado! Vuelve a pintarte'));
      fxTexto(e.x, e.y - 70, tr('¡Ay!'), '#fff6ea'); play('pop');
    }
  },
  termina() {},
  // su lucecita: un haz cortito por delante
  focos(est) { return [{ x: est.x + est.dir * 20, y: est.y - 10, dir: est.dir > 0 ? 0 : Math.PI, ang: 0.5, largo: 150 }]; },
  pintaEncima(c, est, t) {
    if (t < 0) return;
    const x = est.x, y = est.y, d = est.dir;
    c.save(); c.translate(x, y); c.scale(d, 1);
    forma(c, ovalo(0, 2, 30, 7), 'rgba(24,12,40,0.3)', 0);
    forma(c, caja(-28, -40, 46, 34, 4), '#c8ccd6'); forma(c, caja(-24, -36, 18, 26, 2), '#9fd6e8', 2); forma(c, caja(-2, -36, 16, 26, 2), '#fff6ea', 2);   // el carrito con sus cubos
    raya(c, [-28, -38, -40, -48], OL, 4); forma(c, caja(-26, -54, 10, 14, 2), '#f2c230', 2);                                                            // el asa y el bote amarillo
    for (const dx of [-22, 14]) forma(c, ovalo(dx, -4, 5, 5), '#3d4063', 2);
    forma(c, ovalo(22, -24, 4, 4), '#ffe9a8', 2);                                                                                                       // la lucecita
    c.restore();
  },
};

;
// Fans of Rouflage · MAPA 7, EL HOTEL: el hotel de «cinco estrellas (de cincuenta)» de Microblizz. Habitaciones de moqueta lisa y la alfombra
// roja (FÁCILES), el mármol del vestíbulo (MEDIO), la moqueta de hexágonos del pasillo, los baños de azulejo pequeño y la piscina
// (DIFÍCILES). Los becarios esperan en la consigna. Las paredes entre pasillo y habitaciones son de dos filas (se ven de frente enteras).
// Gracia propia (EVENTOS.carrito, en dibujo-hotel.js): cada poco el carrito de la limpieza recorre el pasillo con su lucecita y aparta a
// quien pille en medio.
'use strict';

const PLANO_HOTEL = `
##########################################
##########################################
##HHHHBB##HHHHBB##HHHHBB##HHHHBB##QQQQQQ##
##HHHHBB##HHHHBB##HHHHBB##HHHHBB##QQQQQQ##
##HHHHHH##HHHHHH##HHHHHH##HHHHHH##QQQQQQ##
##HHHHHH##HHHHHH##HHHHHH##HHHHHH##QQQQQQ##
##HHHHHH##HHHHHH##HHHHHH##HHHHHH##QQQQQQ##
###PP######PP######PP######PP#####QQQQQQ##
###PP######PP######PP######PP#####QQQQQQ##
##PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP##
##PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP##
##PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP##
###PP######PP###PP##PP#####PP###PP##PP####
###PP######PP###PP##PP#####PP###PP##PP####
##HHHHHH##HHHHH#PP#HHHHH##HHHHH#PP#HHHHH##
##HHHHHH##HHHHH#PP#HHHHH##HHHHH#PP#HHHHH##
##HHHHHH##HHHHH#PP#HHHHH##HHHHH#PP#HHHHH##
##HHHHBB##HHHBB#PP#HHHBB##HHHBB#PP#HHHBB##
##HHHHBB##HHHBB#PP#HHHBB##HHHBB#PP#HHHBB##
################PP##############PP########
################PP##############PP########
########LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVV#LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVV#LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVV#LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVVDLLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVVDLLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVV#LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##VVVVV#LLLLLLLLLLLLLLLLAALLLLLLLLLLLLLL##
##########################################
`;

// dónde empieza y acaba cada habitación, en píxeles (las de abajo son más estrechas para dejar sitio a los dos pasillos que bajan)
const HAB_ARRIBA = [[80, 320], [400, 640], [720, 960], [1040, 1280]];
const HAB_ABAJO = [[80, 320], [400, 600], [760, 960], [1040, 1240], [1400, 1600]];

defineMapa({
  id: 'hotel', nombre: 'El hotel', lema: 'Cinco estrellas (de cincuenta). Cuidado con el carrito de la limpieza.', ancho: 84, alto: 60,
  musica: { taller: 'rfHtTaller', caza: 'rfHtCaza', recta: 'rfHtRecta' },      // sus temas (musica-mapas.js)
  muro: '#3a1f24', canto: '#7a4a3a',
  espera: 'V1', plaza: [1000, 1060],
  evento: { tipo: 'carrito', carriles: [[420, 100, 1580]] },

  salas: salasDePlano(PLANO_HOTEL, {
    H: { nombre: 'Habitación', suelo: 'moquetaHab', pared: 'rayasHotel' },
    B: { nombre: 'Baño', suelo: 'banoAzulejo', pared: 'azulejo' },
    P: { nombre: 'Pasillo', suelo: 'moquetaHotel', pared: 'damasco' },
    Q: { nombre: 'La piscina', suelo: 'piscina', pared: 'azulejoBlanco' },
    L: { nombre: 'Vestíbulo', suelo: 'marmol', pared: 'maderaNoble' },
    A: { nombre: 'Alfombra roja', suelo: 'alfombraRoja', pared: 'maderaNoble' },
    V: { nombre: 'La consigna', suelo: 'moquetaGris', pared: 'bloque' },
  }),
  pasos: [{ id: 'p-consigna', x: 14, y: 50, w: 2, h: 4, suelo: 'marmol', pared: 'maderaNoble' }],
  puerta: { x: 280, y: 1000, w: 40, h: 80, estilo: 'madera' },

  muebles: listaMuebles(pon => {
    // las habitaciones de arriba (y 80..280): cama contra la pared, mesilla, váter en el baño y algo por el suelo
    HAB_ARRIBA.forEach(([x0], i) => {
      pon('cama', x0 + 70, 200, { v: i }); pon('mesilla', x0 + 126, 150); pon('vater', x0 + 200, 150);
      pon(i % 2 ? 'maleta' : 'sillon', x0 + 200, 268, { v: i });
    });
    // las de abajo (y 560..760): puerta arriba a la izquierda, cama a su derecha, baño abajo a la derecha
    HAB_ABAJO.forEach(([x0, x1], i) => {
      const ancha = x1 - x0 >= 240;
      pon('cama', x0 + (ancha ? 165 : 140), 640, { v: i + 2 }); pon('mesilla', ancha ? x0 + 222 : x1 - 12, 600); pon('vater', x1 - 40, 750);
      pon(i % 2 ? 'sillon' : 'maleta', x0 + 40, 730, { v: i });
    });
    // la piscina (1360..1600 × 80..360): escalera y hamaca
    pon('escalera', 1440, 128); pon('banco', 1480, 356);
    // el pasillo (y 360..480): cosas pegadas a las paredes; el centro es del carrito
    pon('planta', 260, 476); pon('planta', 1000, 476); pon('extintor', 620, 370); pon('papelera', 1300, 376); pon('carroMaletas', 1560, 476); pon('maleta', 900, 476, { v: 1 });
    // el vestíbulo (320..1600 × 840..1160): la recepción al final de la alfombra, piano, sillones y plantas
    pon('mostrador', 1000, 960); pon('piano', 1450, 1100); pon('sillon', 480, 1000, { v: 0 }); pon('sillon', 540, 1000, { v: 1 }); pon('sillon', 1300, 1010, { v: 1 });
    pon('planta', 340, 872); pon('planta', 1580, 872); pon('planta', 340, 1150); pon('planta', 1580, 1150); pon('carroMaletas', 1160, 1140); pon('maleta', 700, 1120, { v: 0 });
    // la consigna (80..280 × 880..1160)
    pon('escritorio', 180, 1010, { v: 0 }); pon('silla', 184, 1038); pon('banco', 180, 1150);
  }),

  carteles: [
    // dentro de las habitaciones: un cuadro en cada una
    ...HAB_ARRIBA.map(([x0], i) => ({ t: 'cuadro', x: x0 + 90, y: 50, v: i })),
    ...HAB_ABAJO.map(([x0, x1], i) => ({ t: 'cuadro', x: x1 - 50, y: 530, v: i + 1 })),
    // el pasillo (pared 300..360): los números de las habitaciones de arriba y cuadros entre puertas
    ...HAB_ARRIBA.map(([x0], i) => ({ t: 'numHab', x: x0 + 150, y: 330, n: 101 + i })),
    { t: 'cuadro', x: 380, y: 330, v: 2 }, { t: 'cuadro', x: 700, y: 330, v: 0 }, { t: 'cuadro', x: 1020, y: 330, v: 1 },
    // la piscina
    { t: 'rotulo', x: 1480, y: 50, w: 150, color: '#39d5e8', l1: 'PISCINA' },
    // el vestíbulo (pared 780..840)
    { t: 'ascensor', x: 420, y: 812, piso: '13' }, { t: 'cuadro', x: 560, y: 808, v: 1 }, { t: 'cuadro', x: 820, y: 808, v: 2 },
    { t: 'rotulo', x: 1000, y: 806, w: 160, color: '#e0b84a', l1: 'RECEPCIÓN' }, { t: 'cuadro', x: 1180, y: 808, v: 0 },
    { t: 'ascensor', x: 1420, y: 812, piso: '-1' }, { t: 'placa', x: 1525, y: 808, w: 140, l1: '5 ESTRELLAS (DE 50)' },
    // la consigna (pared 820..880)
    { t: 'rotulo', x: 180, y: 850, w: 140, color: '#ff4b5c', l1: 'SEGURIDAD' },
  ],
  pegatinas: [
    [300, 120, 'toalla'], [600, 140, 'toalla'], [1420, 340, 'toalla'], [1580, 340, 'charco'], [1590, 200, 'toalla'],
    [500, 420, 'cafe'], [1200, 450, 'papel'], [680, 700, 'papel'], [1320, 760, 'cafe'], [1150, 700, 'toalla'], [460, 700, 'bombon'],
    [1000, 1100, 'papel'], [620, 940, 'bombon'], [1250, 1100, 'cafe'],
  ],

  salidaCamaleones: [[1000, 1060], [940, 1080], [1060, 1080], [970, 1030], [1030, 1030], [1000, 1120]],
  salidaCazadores: [[140, 1080], [230, 1080]],
});

;
// Fans of Rouflage (prototipo) · EL PERSONAJE: la galleta (forma de cortador de galletas, como un monigote de papel). Su silueta
// (lo que se pinta), su «piel» (un lienzo propio donde va la pintura) y cómo se dibuja: sombra, contorno, cara y los adornos de
// cada animal, con movimientos suaves (respira, se contonea al andar, da un saltito al congelarse). Al congelarse vuelve a su
// postura, y todo menos la piel se desvanece (`hielo` va de 0 a 1): solo queda la pintura sobre el suelo. Los adornos también
// se esconden, así nadie tiene ventaja por llevar orejas más pequeñas. (Las funciones se siguen llamando «alubia» por historia.)
'use strict';

const CAJA_W = 48, CAJA_H = 60, PIE_X = 24, PIE_Y = 56;   // la caja donde se pinta una alubia y dónde caen sus pies dentro de ella
const ESC_PIEL = 4;                                       // la piel se guarda a 4 píxeles por unidad: nítida también al ampliar
const BLANCO_PIEL = '#f4f1fa';

/* ---------- la silueta: la galleta (cortador de galletas de jengibre). Origen en los pies; cabe en x -24..24, y -54..0 ---------- */
// piezas redondas: dos piernas, dos brazos (el izquierdo afuera y el derecho saludando), el tronco y la cabeza
const PIEZAS = {
  piernaI: { x: -6, y: -12, largo: 8, ang: Math.PI / 2 + 0.12, r: 5.2 },
  piernaD: { x: 6, y: -12, largo: 8, ang: Math.PI / 2 - 0.12, r: 5.2 },
  brazoI: { x: -10, y: -27, largo: 9, ang: Math.PI - 0.32, r: 4.3 },
  brazoD: { x: 10, y: -28, largo: 9, ang: -0.62, r: 4.3 },
};
const CABEZA = { x: 0, y: -41.5, r: 11.5 };
const POSE_QUIETA = { piernaI: 0, piernaD: 0, brazoI: 0, brazoD: 0, dy: 0 };
// una pieza alargada con las puntas redondas (todas en el mismo sentido de giro, así se suman al rellenar)
function capsula(c, p, giro = 0) {
  const a = p.ang + giro, x2 = p.x + Math.cos(a) * p.largo, y2 = p.y + Math.sin(a) * p.largo;
  c.moveTo(x2 + Math.cos(a - Math.PI / 2) * p.r, y2 + Math.sin(a - Math.PI / 2) * p.r);
  c.arc(x2, y2, p.r, a - Math.PI / 2, a + Math.PI / 2);
  c.arc(p.x, p.y, p.r, a + Math.PI / 2, a + Math.PI * 1.5);
  c.closePath();
}
function trazaTronco(c) {
  c.moveTo(-9, -32); c.bezierCurveTo(-3, -34, 3, -34, 9, -32);
  c.bezierCurveTo(13, -24, 14, -15, 12.5, -10); c.bezierCurveTo(10, -6, -10, -6, -12.5, -10);
  c.bezierCurveTo(-14, -15, -13, -24, -9, -32); c.closePath();
}
function trazaCabeza(c) { c.moveTo(CABEZA.x + CABEZA.r, CABEZA.y); c.arc(CABEZA.x, CABEZA.y, CABEZA.r, 0, Math.PI * 2); c.closePath(); }
// las posturas fijas para congelarse: cuánto gira cada brazo y pierna desde la del cortador y si el
// cuerpo baja. «Firmes» es la de siempre: brazos pegados al cuerpo, menos papel que pintar
const POSTURAS = {
  firmes: { piernaI: -0.1, piernaD: 0.1, brazoI: -1.13, brazoD: 2.07, dy: 0 },
  saludo: { piernaI: 0, piernaD: 0, brazoI: 0, brazoD: 0, dy: 0 },
  estrella: { piernaI: 0.4, piernaD: -0.4, brazoI: 0.75, brazoD: -0.3, dy: 0 },
  bolita: { piernaI: 1.25, piernaD: -1.25, brazoI: -1.95, brazoD: 2.9, dy: 7 },
};
const ORDEN_POSTURAS = ['firmes', 'saludo', 'estrella', 'bolita'];
const posturaDe = e => POSTURAS[(e && e.postura) || 'firmes'];
// la silueta con las piezas sueltas y los brazos y piernas girados (para el contorno grueso y el recorte mientras se mueve)
function trazaPiezas(c, pose = POSE_QUIETA) {
  c.save(); c.translate(0, pose.dy || 0);   // los puntos del camino se colocan al trazarlos: el desplazamiento se queda en él
  for (const k in PIEZAS) capsula(c, PIEZAS[k], pose[k] || 0);
  trazaTronco(c); trazaCabeza(c);
  c.restore();
}
// la silueta entera. Con `pose`: las piezas sueltas. Sin ella: el borde de fuera, de una pieza, de la postura `postura`
// (para rayas discontinuas, recortes y rellenos)
function trazaAlubia(c, pose, postura = 'firmes') {
  if (pose) { trazaPiezas(c, pose); return; }
  const P = FORMAS[postura] ? FORMAS[postura].contorno : contornoDe(POSTURAS[postura]);
  c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.closePath();
}
// el borde de fuera de una postura: se pinta grande y se recorre su orilla punto a punto (método de Moore)
function contornoDe(pose) {
  const S = 6, W = CAJA_W * S + 4, H = CAJA_H * S + 4, [, g] = lienzo(W, H, true);
  g.translate(2 + PIE_X * S, 2 + PIE_Y * S); g.scale(S, S); g.beginPath(); trazaPiezas(g, pose); g.fillStyle = '#000'; g.fill();
  const d = g.getImageData(0, 0, W, H).data, lleno = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 127;
  let x0 = -1, y0 = -1;
  for (let y = 0; y < H && x0 < 0; y++) for (let x = 0; x < W; x++) if (lleno(x, y)) { x0 = x; y0 = y; break; }
  const V = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], orilla = [];
  let x = x0, y = y0, dir = 7;
  for (let n = 0; n < W * H; n++) {
    orilla.push(x, y);
    let k = (dir + 6) % 8, hallado = false;
    for (let m = 0; m < 8; m++, k = (k + 1) % 8) { const nx = x + V[k][0], ny = y + V[k][1]; if (lleno(nx, ny)) { x = nx; y = ny; dir = k; hallado = true; break; } }
    if (!hallado || (x === x0 && y === y0)) break;
  }
  const P = [];
  for (let i = 0; i < orilla.length; i += 2 * 3) P.push((orilla[i] - 2 + 0.5) / S - PIE_X, (orilla[i + 1] - 2 + 0.5) / S - PIE_Y);
  return P;
}
// cada postura, a tamaño real: su borde y su máscara (1 donde hay papel: para medir el camuflaje y saber si un disparo acierta)
const FORMAS = {};
function preparaAlubia() {
  for (const k of ORDEN_POSTURAS) {
    const contorno = contornoDe(POSTURAS[k]), mascara = new Uint8Array(CAJA_W * CAJA_H);
    FORMAS[k] = { contorno, mascara, pixeles: 0 };
    const [, g] = lienzo(CAJA_W, CAJA_H, true);
    g.translate(PIE_X, PIE_Y); g.beginPath(); trazaAlubia(g, null, k); g.fillStyle = '#fff'; g.fill();
    const d = g.getImageData(0, 0, CAJA_W, CAJA_H).data;
    for (let i = 0; i < mascara.length; i++) { mascara[i] = d[i * 4 + 3] > 127 ? 1 : 0; FORMAS[k].pixeles += mascara[i]; }
  }
}
const formaDe = e => FORMAS[(e && e.postura) || 'firmes'];
// una piel nueva, de un solo color, con la forma de una postura
function nuevaPiel(color = BLANCO_PIEL, postura = 'firmes') {
  const [cv, g] = lienzo(CAJA_W * ESC_PIEL, CAJA_H * ESC_PIEL, true);
  g.save(); g.scale(ESC_PIEL, ESC_PIEL); g.translate(PIE_X, PIE_Y); g.beginPath(); trazaAlubia(g, null, postura); g.fillStyle = color; g.fill(); g.restore();
  return [cv, g];
}
// cambiar de postura: la piel toma la forma nueva; lo ya pintado se queda donde coincide y el trozo nuevo sale en blanco
function cambiaPostura(e, postura) {
  if (!POSTURAS[postura] || (e.postura || 'firmes') === postura) return false;
  const [cv, g] = nuevaPiel(BLANCO_PIEL, postura);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.drawImage(e.piel, 0, 0); g.restore();
  e.piel = cv; e.pctx = g; e.postura = postura; if (e.pasos) e.pasos.length = 0;
  return true;
}
// ¿cae este punto del mundo dentro del personaje? (con un margen, para que acertar con el dedo no sea imposible)
function dentroDeAlubia(e, x, y, margen = 0) {
  const bx = x - (Math.round(e.x) - PIE_X), by = y - (Math.round(e.y) - PIE_Y), M = formaDe(e).mascara;
  for (const [dx, dy] of margen ? [[0, 0], [margen, 0], [-margen, 0], [0, margen], [0, -margen], [margen * 0.7, margen * 0.7], [-margen * 0.7, margen * 0.7], [margen * 0.7, -margen * 0.7], [-margen * 0.7, -margen * 0.7]] : [[0, 0]]) {
    const i = Math.round(bx + dx), j = Math.round(by + dy);
    if (i >= 0 && j >= 0 && i < CAJA_W && j < CAJA_H && M[j * CAJA_W + i]) return true;
  }
  return false;
}

/* ---------- adornos de cada personaje (se dibujan mirando a la derecha; `detras` va por debajo del cuerpo) ---------- */
const ADORNOS = {
  // CrazyBunny: orejas (una doblada), corona y capa naranja
  bunny: {
    detras(c) { forma(c, poli(-10, -36, 6, -34, -6, -3, -25, -7), '#ff7a1a'); },
    delante(c) {
      forma(c, ovalo(-7, -57, 5, 13, -0.14), '#f7f3ff'); forma(c, ovalo(-7, -56, 2.2, 9, -0.14), '#ffb3cf', 0);
      forma(c, ovalo(6, -53, 4.8, 9, 0.22), '#f7f3ff'); forma(c, ovalo(13.5, -60, 4.4, 8, 1.15), '#f7f3ff'); forma(c, ovalo(13.5, -60, 1.9, 5.2, 1.15), '#ffb3cf', 0);
      c.save(); c.translate(-1, -49); c.rotate(-0.16);
      forma(c, poli(-7, 2, -7, -5, -3.5, -1.5, 0, -7, 3.5, -1.5, 7, -5, 7, 2), '#ffcb3d', 2); punto(c, 0, -0.5, 1.3, '#ff4b5c');
      c.restore();
    },
  },
  // MadSquirrel: orejitas y cola enorme con su raya
  squirrel: {
    detras(c) {
      forma(c, c => { c.moveTo(-10, -6); c.bezierCurveTo(-34, -2, -40, -30, -28, -44); c.bezierCurveTo(-20, -53, -8, -48, -11, -39); c.bezierCurveTo(-14, -33, -20, -34, -20, -28); c.bezierCurveTo(-20, -20, -12, -16, -10, -6); c.closePath(); }, '#b14d1c');
      c.beginPath(); c.moveTo(-17, -12); c.bezierCurveTo(-30, -16, -32, -32, -24, -40); c.strokeStyle = '#f0a065'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
    },
    delante(c) { forma(c, poli(-13, -44, -15, -57, -5, -49), '#b14d1c'); forma(c, poli(13, -44, 15, -57, 5, -49), '#b14d1c'); forma(c, poli(-12, -47, -13.4, -53, -8, -49), '#ff9bb0', 0); forma(c, poli(12, -47, 13.4, -53, 8, -49), '#ff9bb0', 0); },
  },
  // SlyFox: orejas de punta negra y cola con la punta blanca
  fox: {
    detras(c) {
      forma(c, c => { c.moveTo(-10, -8); c.bezierCurveTo(-28, -2, -40, -12, -38, -26); c.bezierCurveTo(-30, -20, -20, -22, -10, -20); c.closePath(); }, '#e8702a');
      forma(c, c => { c.moveTo(-38, -26); c.bezierCurveTo(-39, -18, -35, -12, -29, -9); c.bezierCurveTo(-31, -15, -32, -20, -30, -22); c.closePath(); }, '#fff4e6', 2);
    },
    delante(c) {
      forma(c, poli(-15, -42, -16, -60, -3, -49), '#e8702a'); forma(c, poli(15, -42, 16, -60, 3, -49), '#e8702a');
      forma(c, poli(-15.4, -52, -16, -60, -10.5, -55.4), '#2b1622', 0); forma(c, poli(15.4, -52, 16, -60, 10.5, -55.4), '#2b1622', 0);
    },
  },
  // MeerCat: orejitas, alas de ángel y la aureola
  meercat: {
    detras(c) {
      forma(c, c => { c.moveTo(-12, -30); c.quadraticCurveTo(-34, -46, -36, -22); c.quadraticCurveTo(-28, -24, -26, -15); c.quadraticCurveTo(-20, -20, -12, -18); c.closePath(); }, '#eef2fa');
      raya(c, [-30, -30, -22, -22], '#c3cbe0', 1.6);
    },
    delante(c) {
      forma(c, ovalo(-12, -47, 4.5, 4.5), '#d9b07a'); forma(c, ovalo(12, -47, 4.5, 4.5), '#d9b07a');
      c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -58, 10, 3.2, 0, 0, TAU); c.stroke();
      c.strokeStyle = '#ffcb3d'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, -58, 10, 3.2, 0, 0, TAU); c.stroke();
    },
  },
  // JunkCoon: orejas grises y cola a rayas
  coon: {
    detras(c) {
      forma(c, c => { c.moveTo(-10, -8); c.bezierCurveTo(-30, -4, -38, -18, -32, -32); c.bezierCurveTo(-26, -26, -18, -22, -10, -20); c.closePath(); }, '#8a8fa6');
      raya(c, [-21, -8, -24, -22], '#3a3d52', 4); raya(c, [-30, -12, -31, -27], '#3a3d52', 4);
    },
    delante(c) { forma(c, ovalo(-12, -49, 5.5, 6), '#8a8fa6'); forma(c, ovalo(12, -49, 5.5, 6), '#8a8fa6'); forma(c, ovalo(-12, -49, 2.4, 3), '#3a3d52', 0); forma(c, ovalo(12, -49, 2.4, 3), '#3a3d52', 0); },
  },
  // el becario vigilante de Microblizz: gorra con la luz de alerta, corbata y acreditación
  becario: {
    detras() {},
    delante(c, e) {
      const x = CABEZA.x, y = CABEZA.y, r = CABEZA.r;
      raya(c, [-1, y - r - 2, -1, y - r - 9], OL, 4); raya(c, [-1, y - r - 2, -1, y - r - 9], '#c3cbe0', 1.8);
      punto(c, -1, y - r - 10, 3.8, OL); punto(c, -1, y - r - 10, 2.3, e && e.alerta > 0.5 ? '#ff4b5c' : e && e.alerta > 0 ? '#ffcb3d' : '#7ee04a');
      forma(c, c => { c.moveTo(x - r, y - 2); c.quadraticCurveTo(x - r, y - r - 2.5, x, y - r - 2.5); c.quadraticCurveTo(x + r, y - r - 2.5, x + r, y - 2); c.lineTo(x + r + 6, y - 1); c.lineTo(x - r, y - 1); c.closePath(); }, '#3a7de0', 2);
      forma(c, poli(-2, -31, 2, -31, 3, -21, 0, -17.5, -3, -21), '#e2403f', 1.6);
      forma(c, c => c.rect(4, -26, 6, 7), '#ffffff', 1.5); c.fillStyle = '#2e8bff'; c.fillRect(5, -24.8, 4, 1.8);
    },
  },
};

/* ---------- cómo se mueve: una postura que se funde poco a poco (nada de saltos bruscos) ---------- */
const QUIETA = { piernaI: 0, piernaD: 0, brazoI: 0, brazoD: 0, dy: 0, salto: 0, inclina: 0, aplasta: 0, cabeza: 0 };
function posturaObjetivo(e, t) {
  const P0 = posturaDe(e), q = t * 2.2 + (e.semilla || 0);
  if (e.fuera) return { ...QUIETA, brazoD: 1.25, brazoI: -0.5, cabeza: 0.8, inclina: 0.08 };   // despedido: los brazos caídos
  const p = { ...QUIETA, ...P0 };
  if (e.hielo > 0) return p;                                                                    // congelado: su postura, quieta
  if (e.moviendo) {
    // andando, siempre de pie: piernas y brazos (pegados al cuerpo) se balancean
    const f = e.anda * 12, F = POSTURAS.firmes;
    p.dy = 0; p.piernaI = F.piernaI + Math.sin(f) * 0.5; p.piernaD = F.piernaD - Math.sin(f) * 0.5;
    p.brazoI = F.brazoI - Math.sin(f) * 0.3; p.brazoD = F.brazoD - Math.sin(f) * 0.3;
    p.salto = -Math.abs(Math.sin(f)) * 2.2; p.inclina = Math.sin(f) * 0.08; p.cabeza = Math.sin(f) * 0.4; p.aplasta = Math.cos(f * 2) * 0.1;
  } else {
    // quieto, en su postura: respira y balancea la cabeza
    p.salto = -Math.abs(Math.sin(q)) * 0.5; p.aplasta = Math.sin(q) * 0.1; p.cabeza = Math.sin(q * 0.6) * 0.5;
    p.brazoD += Math.sin(q * 0.8) * 0.1; p.brazoI += Math.sin(q * 0.8 + 1) * 0.07;
  }
  if (e.clase === 'cazador') p.brazoD = 0.72 + (e.moviendo ? Math.sin(e.anda * 12) * 0.1 : 0);   // el brazo de delante sujeta la linterna
  return p;
}
function postura(e, t) {
  if (!e.pz) { e.pz = { ...QUIETA, ...posturaDe(e) }; e.tPz = t; }
  const dt = Math.min(0.1, Math.max(0, t - e.tPz)); e.tPz = t;
  const obj = posturaObjetivo(e, t), k = 1 - Math.exp(-dt * 14);
  for (const n in obj) e.pz[n] += (obj[n] - e.pz[n]) * k;
  if (e.hielo > 0.5 && !e.fuera) Object.assign(e.pz, QUIETA, posturaDe(e));   // congelado: exactamente la postura en la que está pintado
  const p = { ...e.pz };
  // el saltito al congelarse
  if (e.hielo > 0 && e.hielo < 0.5 && !e.fuera) { const s = Math.sin((e.hielo / 0.5) * Math.PI); p.salto -= s * 3; p.aplasta -= s * 0.45; }
  return p;
}
// la piel con la postura: la piel está pintada en su postura fija; al moverse, cada brazo y pierna lleva su trozo de pintura
function pielConPostura(c, e, p) {
  const P0 = posturaDe(e), d0 = P0.dy || 0;
  if (['piernaI', 'piernaD', 'brazoI', 'brazoD', 'dy'].every(k => Math.abs((p[k] || 0) - (P0[k] || 0)) < 0.002)) { c.drawImage(e.piel, -PIE_X, -PIE_Y, CAJA_W, CAJA_H); return; }
  const T = trozosPiel(e);
  c.save(); c.translate(0, (p.dy || 0) - d0);
  const pon = i => { const r = T.r[i]; c.drawImage(T.cv, r[0], r[1], r[2], r[3], r[4], r[5], r[2] / ESC_PIEL, r[3] / ESC_PIEL); };      // solo el rectángulo del trozo: girar una imagen cuesta según lo que ocupa
  const trozo = k => {
    const q = PIEZAS[k], py = q.y + d0;
    c.save(); c.translate(q.x, py); c.rotate((p[k] || 0) - (P0[k] || 0)); c.translate(-q.x, -py); pon(TROZOS.indexOf(k)); c.restore();
  };
  trozo('piernaI'); trozo('piernaD'); pon(TROZOS.indexOf('cuerpo')); trozo('brazoI'); trozo('brazoD');
  c.restore();
}
// LOS TROZOS DE LA PIEL, ya recortados (piernas, tronco con cabeza y brazos, uno al lado del otro en un lienzo): recortar y girar la piel entera
// cinco veces por personaje y fotograma costaba mucho en el móvil; así se recorta de vez en cuando y al girar solo se dibuja el rectángulo de cada
// trozo. Se rehacen si cambia la piel o la postura y, como la pintura cambia sin avisar (pincel, bots, red…), cada TROZOS_VIDA ms mientras se anda
// (se pinta quieto, y quieto no se usan los trozos).
const TROZOS = ['piernaI', 'piernaD', 'cuerpo', 'brazoI', 'brazoD'], TROZOS_VIDA = 400;
function trozosPiel(e) {
  const P0 = posturaDe(e), ahora = performance.now();
  let T = e.trozos;
  if (T && T.piel === e.piel && T.P0 === P0 && ahora - T.t < TROZOS_VIDA) return T;
  const W = CAJA_W * ESC_PIEL, H = CAJA_H * ESC_PIEL, d0 = P0.dy || 0;
  if (!T || T.cv.width !== W * TROZOS.length || T.cv.height !== H) { const [cv, g] = lienzo(W * TROZOS.length, H); T = { cv, g }; }
  const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, T.cv.width, H);
  T.r = TROZOS.map((k, i) => {
    g.save(); g.setTransform(ESC_PIEL, 0, 0, ESC_PIEL, i * W + PIE_X * ESC_PIEL, PIE_Y * ESC_PIEL + d0 * ESC_PIEL);
    g.beginPath(); if (k === 'cuerpo') { trazaTronco(g); trazaCabeza(g); } else capsula(g, PIEZAS[k], P0[k] || 0); g.clip();
    g.drawImage(e.piel, -PIE_X, -PIE_Y - d0, CAJA_W, CAJA_H); g.restore();
    // el rectángulo que ocupa (en unidades, con los pies en el origen) y su sitio en el lienzo: [sx, sy, sw, sh, x, y]
    let x0, y0, x1, y1;
    if (k === 'cuerpo') { x0 = -15; x1 = 15; y0 = CABEZA.y - CABEZA.r - 1; y1 = -5; }
    else { const q = PIEZAS[k], a = q.ang + (P0[k] || 0), x2 = q.x + Math.cos(a) * q.largo, y2 = q.y + Math.sin(a) * q.largo; x0 = Math.min(q.x, x2) - q.r - 1; x1 = Math.max(q.x, x2) + q.r + 1; y0 = Math.min(q.y, y2) - q.r - 1; y1 = Math.max(q.y, y2) + q.r + 1; }
    x0 = Math.max(-PIE_X, Math.floor(x0)); x1 = Math.min(CAJA_W - PIE_X, Math.ceil(x1)); y0 = Math.max(-PIE_Y, Math.floor(y0 + d0)); y1 = Math.min(CAJA_H - PIE_Y, Math.ceil(y1 + d0));
    return [i * W + (x0 + PIE_X) * ESC_PIEL, (y0 + PIE_Y) * ESC_PIEL, (x1 - x0) * ESC_PIEL, (y1 - y0) * ESC_PIEL, x0, y0];
  });
  Object.assign(T, { piel: e.piel, P0, t: ahora }); e.trozos = T;
  return T;
}
// la cara: ojos con brillo, mofletes y sonrisa (CrazyBunny lleva un ojo en espiral, como en el resto de la serie)
function pintaCara(c, e, t, p) {
  const x = CABEZA.x + 2 + p.cabeza * 1.5 + limita(e.ojoX || 0, -1.6, 1.6) * 0.5, y = CABEZA.y + limita(e.ojoY || 0, -1.2, 1.2) * 0.4;
  const parp = (t * 0.9 + (e.semilla || 0)) % 3.4 < 0.12;
  if (e.fuera || (e.clase === 'cazador' && e.ciego > 0)) pintaOjosX(c, x, y);
  else if (e.ropa && e.ropa.ojos) e.ropa.ojos(c, x, y);   // unos ojos del armario (habitacion.js)
  else pintaOjos(c, e, t, x, y, parp);
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 7.2, y + 3.4, 2, 1.2, 0, 0, TAU); c.fillStyle = 'rgba(255,120,150,0.45)'; c.fill(); }
  pintaBoca(c, e, x, y);
}
// la boca: una del armario, o la de siempre (redonda si hay susto o está fuera)
function pintaBoca(c, e, x, y) {
  if (e.ropa && e.ropa.boca && !e.susto && !e.fuera) { e.ropa.boca(c, x, y); return; }   // una boca del armario
  c.beginPath();
  if (e.susto || e.fuera) c.ellipse(x, y + 4.2, 1.4, 1.7, 0, 0, TAU); else c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25);
  c.lineWidth = 1.3; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke();
}
// los ojos en X de quien está fuera (o el becario cegado)
function pintaOjosX(c, x, y) {
  for (const s of [-1, 1]) { raya(c, [x + s * 4.4 - 1.8, y - 2.3, x + s * 4.4 + 1.8, y + 1.3], OL, 1.8); raya(c, [x + s * 4.4 + 1.8, y - 2.3, x + s * 4.4 - 1.8, y + 1.3], OL, 1.8); }
}
// los ojos de siempre: abiertos (con susto, más pequeños), parpadeando, la espiral del conejo y las cejas del becario alerta
function pintaOjos(c, e, t, x, y, parp) {
  for (const s of [-1, 1]) {
    if (parp) { raya(c, [x + s * 4.4 - 1.8, y - 0.5, x + s * 4.4 + 1.8, y - 0.5], OL, 1.6); continue; }
    if (s < 0 && e.tipo === 'bunny') {
      c.beginPath(); for (let q = 0; q < 3.4 * Math.PI; q += 0.3) { const r = 0.24 * q; c.lineTo(x - 4.4 + Math.cos(q + t * 3) * r, y - 0.5 + Math.sin(q + t * 3) * r); }
      c.strokeStyle = '#8a2bff'; c.lineWidth = 1.3; c.stroke(); continue;
    }
    const rr = e.susto ? 0.65 : 1;
    c.beginPath(); c.ellipse(x + s * 4.4, y - 0.5, 1.9 * rr, 2.5 * rr, 0, 0, TAU); c.fillStyle = OL; c.fill();
    if (!e.susto) punto(c, x + s * 4.4 + 0.7, y - 1.5, 0.7, '#ffffff');
  }
  if (e.clase === 'cazador' && e.alerta > 0.5) { raya(c, [x - 6.5, y - 5.2, x - 2.6, y - 3.8], OL, 1.5); raya(c, [x + 6.5, y - 5.2, x + 2.6, y - 3.8], OL, 1.5); }
}

// dibuja un personaje en el mundo. `t` es el reloj; `velo` < 1 lo deja medio transparente (el calco del taller)
function pintaAlubia(c, e, t, velo = 1) {
  const fundido = e.fuera && e.tFuera > 2.5 ? Math.max(0, (3 - e.tFuera) / 0.5) : 1;   // un despedido se desvanece al cabo de un rato
  const a = (1 - e.hielo) * fundido, p = postura(e, t);
  const x = e.hielo > 0 ? Math.round(e.x) : e.x, y = e.hielo > 0 ? Math.round(e.y) : e.y, ad = ADORNOS[e.tipo];
  c.save(); c.translate(x, y);
  if (e.tiembla > 0) c.translate(Math.sin(t * 70) * 1.1, 0);
  if (a > 0.01 && graficosAdornos() < 2) { c.globalAlpha = a * 0.26; c.fillStyle = OL; c.beginPath(); c.ellipse(0, 0, 16, 4.5, 0, 0, TAU); c.fill(); }
  // todo el cuerpo: bote, balanceo y estirón (desde los pies)
  c.translate(0, p.salto); c.rotate(p.inclina * e.mira); c.scale(1 + p.aplasta * 0.12, 1 - p.aplasta * 0.12);
  // el cuerpo de un camaleón no se da la vuelta (su pintura y su silueta son fijas: así se mide el camuflaje); el del becario sí
  const espejo = e.clase === 'cazador' ? e.mira : 1, giraCara = e.mira * espejo;
  c.scale(espejo, 1);
  if (a > 0.01) {
    c.globalAlpha = a; c.save(); c.translate(0, p.dy || 0); c.scale(giraCara, 1); ad.detras(c, e); c.restore();
    c.beginPath(); trazaAlubia(c, p); c.lineWidth = 6; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
  }
  // la piel: lo único que queda al congelarse
  c.globalAlpha = velo * fundido;
  pielConPostura(c, e, p);
  if (a > 0.01) {
    // un poco de sombra en el lado contrario a la cara
    c.save(); c.beginPath(); trazaAlubia(c, p); c.clip();
    c.globalAlpha = a * 0.13; c.fillStyle = OL; c.beginPath(); c.rect(-30, -60, 60, 70); c.ellipse(4 * giraCara, -30 + (p.dy || 0), 15, 26, 0, 0, TAU); c.fill('evenodd');
    c.restore();
    c.globalAlpha = a;
    c.save(); c.translate(0, p.dy || 0); c.scale(giraCara, 1); pintaCara(c, e, t, p);
    if (e.clase === 'cazador' || e.tipo === 'fan') ad.delante(c, e);   // el fan (habitacion.js) ya está en las medidas de la galleta
    else { c.save(); c.translate(0, CABEZA.y); c.scale(0.8, 0.8); c.translate(0, 33); ad.delante(c, e); c.restore(); }   // los adornos de cabeza estaban hechos para una cabeza más grande
    if (e.clase === 'cazador') {   // la linterna, en la mano de delante
      const q = PIEZAS.brazoD, an = q.ang + p.brazoD, hx = q.x + Math.cos(an) * (q.largo + 2), hy = q.y + Math.sin(an) * (q.largo + 2);
      c.save(); c.translate(hx, hy); c.rotate(an);
      forma(c, caja(-1, -3, 9, 6, 1.5), '#3d4063', 2); forma(c, poli(8, -4.5, 12.5, -6.5, 12.5, 6.5, 8, 4.5), '#ffcb3d', 2);
      c.restore();
    }
    c.restore();
  }
  c.restore();
}

;
// Fans of Rouflage (prototipo) · EL MAPA EN MARCHA: pinta el mundo (entero o un trozo, a cualquier tamaño), guarda el fondo que se ve
// y la «verdad» (el color de cada punto del mundo, para el cuentagotas y para medir el camuflaje), y responde a las preguntas del
// juego: ¿se puede pisar aquí?, ¿hasta dónde llega la luz?, ¿se ven estos dos?, ¿por dónde se va de aquí a allí?
'use strict';

const ESC_FONDO = 2;     // el fondo se guarda al doble de tamaño para que se vea nítido en el móvil
const MAPA = { id: '', fondo: null, px: null, dibujos: {}, libre: new Uint8Array(0), coste: new Uint8Array(0), porY: [] };
const TODO = { x0: 0, y0: 0, x1: 0, y1: 0 };
const cruzan = (a, R) => a.x0 < R.x1 && a.x0 + a.w > R.x0 && a.y0 < R.y1 && a.y0 + a.h > R.y0;

// pinta el suelo, los muros, las paredes y los carteles del trozo R (el lienzo ya está puesto en unidades del mundo)
function pintaMundo(c, R) {
  if (MAPA_ACT && MAPA_ACT.esc) { pintaMundoEsc(c, R); return; }      // un escenario de «Mi escenario» hecho mapa (mapa-escenario.js)
  c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.clip();
  pintaMuro(c, R);
  for (const z of ZONAS) {
    if (z.px > R.x1 || z.px + z.pw < R.x0 || z.py > R.y1 || z.py + z.ph < R.y0) continue;
    c.save(); c.beginPath(); c.rect(z.px, z.py, z.pw, z.ph); c.clip(); SUELOS[z.suelo](c, z, R); pintaPatron(c, z, R); pintaLamparas(c, z); c.restore();
  }
  PEGATINAS.forEach(([x, y, t], i) => { if (x > R.x0 - 40 && x < R.x1 + 40 && y > R.y0 - 40 && y < R.y1 + 40) pintaPegatina(c, x, y, t, i); });
  for (const m of MUEBLES) if (cruzan(m.dib, R)) sombraMueble(c, m);
  pintaBordes(c, R);
  pintaCaras(c, R);
  for (const k of CARTELES) if (k.x > R.x0 - 140 && k.x < R.x1 + 140 && k.y > R.y0 - 40 && k.y < R.y1 + 40) pintaCartel(c, k);
  pintaGrano(c, R);
  c.restore();
}
// LOS PATRONES: los suelos fáciles (pensados para el móvil) llevan además un patrón regular y suave de dos tonos (franjas de cortacésped,
// losetas de moqueta, losas, baldosas): se copia con el cuadrado y un par de colores de la paleta, pero rellenarse con el cubo de un solo
// color ya no basta. Va alineado a la cuadrícula del mundo (dos salas seguidas del mismo suelo casan). `f` es cuánto cambia el tono alterno:
// más oscuro o, con `claro` (en los suelos oscuros, donde lo oscuro casi no se nota), más claro.
const PATRONES = {      // los lados, más pequeños que un colado (48 × 60): siempre pisa los dos tonos
  cesped: { tipo: 'franjas', lado: 24, f: 0.12 }, gravilla: { tipo: 'franjas', lado: 24, f: 0.12 }, alfombraRoja: { tipo: 'franjas', lado: 20, f: 0.12 },
  moquetaBk: { tipo: 'losetas', lado: 30, f: 0.1 }, moquetaGris: { tipo: 'losetas', lado: 30, f: 0.1 }, moquetaHab: { tipo: 'losetas', lado: 24, f: 0.1 },
  pasarela: { tipo: 'losetas', lado: 30, f: 0.1, claro: true }, acera: { tipo: 'losetas', lado: 30, f: 0.12 }, marmol: { tipo: 'losetas', lado: 30, f: 0.1 },
};
function pintaPatron(c, z, R) {
  const P = PATRONES[z.suelo]; if (!P) return;
  const T = P.lado, [i0, i1, j0, j1] = rango(z, R, T);
  c.fillStyle = P.claro ? `rgba(255,255,255,${P.f})` : `rgba(32,16,44,${P.f})`; c.beginPath();
  for (let j = j0; j < j1; j++) {
    if (P.tipo === 'franjas') { if (j & 1) c.rect(i0 * T, j * T, (i1 - i0) * T, T); continue; }      // franjas: una de cada dos filas
    for (let i = i0; i < i1; i++) if ((i + j) & 1) c.rect(i * T, j * T, T, T);      // losetas: al tresbolillo, como un damero
  }
  c.fill();
}
// EL GRANO Y LAS LÁMPARAS: ningún suelo ni pared es de un color plano del todo. Un grano fino (fibras de la moqueta, el poro del asfalto, el
// césped) por encima de todo, y en cada sala las lámparas del techo: charcos de luz tenue y las esquinas algo más oscuras. Así rellenarse de
// un solo color no da el 100 % ni en el suelo más liso: hay que copiar también las luces y las sombras. Todo con azar repetible (hash2).
const GRANO = { amp: 14, lado: 96, lienzo: null };      // amplitud del gris (de 128) y lado del mosaico, en unidades del mundo
function pintaGrano(c, R) {
  if (!GRANO.lienzo) {
    const [cv, g] = lienzo(GRANO.lado, GRANO.lado), d = g.createImageData(GRANO.lado, GRANO.lado);
    for (let j = 0; j < GRANO.lado; j++) for (let i = 0; i < GRANO.lado; i++) {
      const fino = hash2(i, j, 77) - 0.5, grueso = hash2(i >> 2, j >> 2, 78) - 0.5, v = 128 + (fino * 1.4 + grueso * 0.8) * GRANO.amp, k = (j * GRANO.lado + i) * 4;
      d.data[k] = d.data[k + 1] = d.data[k + 2] = limita(Math.round(v), 0, 255); d.data[k + 3] = 255;
    }
    g.putImageData(d, 0, 0); GRANO.lienzo = cv;
  }
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = c.createPattern(GRANO.lienzo, 'repeat');
  c.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.restore();
}
function pintaLamparas(c, z) {
  const PASO = 170, s = (z.px * 7 + z.py * 13) | 0;
  c.save();
  // las esquinas de la sala, algo más oscuras: la luz no llega igual a todas partes
  const r = Math.hypot(z.pw, z.ph) / 2, g = c.createRadialGradient(z.px + z.pw / 2, z.py + z.ph / 2, r * 0.25, z.px + z.pw / 2, z.py + z.ph / 2, r);
  g.addColorStop(0, 'rgba(32,16,44,0)'); g.addColorStop(1, 'rgba(32,16,44,0.12)');
  c.fillStyle = g; c.fillRect(z.px, z.py, z.pw, z.ph);
  // los charcos de luz de las lámparas del techo, en una rejilla con un poco de vaivén
  c.globalCompositeOperation = 'soft-light';
  const nx = Math.max(1, Math.round(z.pw / PASO)), ny = Math.max(1, Math.round(z.ph / PASO));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = z.px + z.pw * (i + 0.5) / nx + (hash2(i, j, s) - 0.5) * 30, y = z.py + z.ph * (j + 0.5) / ny + (hash2(i, j, s + 1) - 0.5) * 30, rad = 70 + hash2(i, j, s + 2) * 40;
    const l = c.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, 'rgba(255,255,255,0.4)'); l.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = l; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  c.restore();
}

// deja un mapa como el actual y lo construye entero. Cambiar de mapa borra lo que se guardaba del anterior (paleta, señuelos, dibujos)
function cargaMapa(id) {
  cargaDatosMapa(id); MAPA.id = MAPA_ACT.id;
  TODO.x1 = ANCHO; TODO.y1 = ALTO;
  MAPA.dibujos = {}; MAPA.libre = new Uint8Array(MW * MH); MAPA.coste = new Uint8Array(MW * MH);
  _g = new Float32Array(MW * MH); _de = new Int32Array(MW * MH); _visto = new Uint8Array(MW * MH);
  COSA_PUERTA.y = PUERTA.y + PUERTA.h - 2;
  preparaMuebles();
  if (typeof olvidaPaleta === 'function') olvidaPaleta();
  if (typeof olvidaSenuelos === 'function') olvidaSenuelos();
  construyeMapa();
}
function construyeMapa() {
  // 1) el fondo que se ve
  let c;
  [MAPA.fondo, c] = lienzo(ANCHO * ESC_FONDO, ALTO * ESC_FONDO);
  c.scale(ESC_FONDO, ESC_FONDO); pintaMundo(c, TODO);
  // 2) un dibujo por cada tipo de mueble, y lo que tapa (su alfa a tamaño real, para saber qué trozo de alubia esconde)
  MAPA.porY = MUEBLES.slice().sort((a, b) => a.y - b.y);
  for (const m of MUEBLES) {
    if (!MAPA.dibujos[m.clave]) {
      const [cv, g] = lienzo(m.dib.w * ESC_FONDO, m.dib.h * ESC_FONDO);
      g.scale(ESC_FONDO, ESC_FONDO); g.translate(m.ox, m.oy); if (m.f) g.scale(-1, 1); m.T.pinta(g, m);      // (m.f: volteado, en Mi escenario)
      const [, g1] = lienzo(m.dib.w, m.dib.h, true);
      g1.translate(m.ox, m.oy); if (m.f) g1.scale(-1, 1); m.T.pinta(g1, m);
      const d = g1.getImageData(0, 0, m.dib.w, m.dib.h).data, alfa = new Uint8Array(m.dib.w * m.dib.h);
      for (let i = 0; i < alfa.length; i++) alfa[i] = d[i * 4 + 3];
      MAPA.dibujos[m.clave] = { cv, alfa };
    }
    m.dibujo = MAPA.dibujos[m.clave];
  }
  // 3) la verdad: el mundo con todos sus muebles, a tamaño real
  const [, g] = lienzo(ANCHO, ALTO, true);
  pintaMundo(g, TODO);
  for (const m of MAPA.porY) pintaMueble(g, m);
  MAPA.px = g.getImageData(0, 0, ANCHO, ALTO).data;
  // 4) por dónde pueden andar los bots: suelo sin muebles; pegado a un obstáculo cuesta más, para que no vayan rozando
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x0 = i * CEL, y0 = j * CEL;
    MAPA.libre[j * MW + i] = GRID[j * MW + i] === SUELO && !MUEBLES.some(m => m.pisa.x0 - 12 < x0 + CEL && m.pisa.x1 + 12 > x0 && m.pisa.y0 - 2 < y0 + CEL && m.pisa.y1 + 10 > y0) ? 1 : 0;
  }
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    let junto = 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= MW || b >= MH || !MAPA.libre[b * MW + a]) junto = 1; }
    MAPA.coste[j * MW + i] = junto ? 14 : 0;
  }
}

/* ---------- leer colores ---------- */
// el color más repetido alrededor de un punto del mundo (así un borde entre dos baldosas no da un color mezclado)
function cuentagotas(x, y) {
  x = limita(Math.round(x), 2, ANCHO - 3); y = limita(Math.round(y), 2, ALTO - 3);
  // el color exacto del punto tocado, si no es una mezcla de borde (tiene al menos dos vecinos de su mismo color): así se pueden coger
  // los detalles finos (rayas, letras, bordes de muebles), que antes perdían la votación contra el color de alrededor
  const k0 = (y * ANCHO + x) * 4, F = MAPA.px; let iguales = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    if (!i && !j) continue;
    const q = ((y + j) * ANCHO + x + i) * 4; if (difColor(F[k0], F[k0 + 1], F[k0 + 2], F[q], F[q + 1], F[q + 2]) < 10) iguales++;
  }
  if (iguales >= 2) return rgbHex(F[k0], F[k0 + 1], F[k0 + 2]);
  const votos = new Map(); let mejor = null, max = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const k = ((y + j) * ANCHO + x + i) * 4, r = MAPA.px[k], g = MAPA.px[k + 1], b = MAPA.px[k + 2], clave = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    const v = votos.get(clave) || { n: 0, r, g, b }; v.n += (i === 0 && j === 0 ? 1.5 : 1); votos.set(clave, v);
    if (v.n > max) { max = v.n; mejor = v; }
  }
  return rgbHex(mejor.r, mejor.g, mejor.b);
}
// ¿hay un mueble por delante (más cerca de la cámara que yPies) que tape este punto?
function tapado(x, y, delante) {
  for (const m of delante) {
    const i = x - m.dib.x0, j = y - m.dib.y0;
    if (i >= 0 && j >= 0 && i < m.dib.w && j < m.dib.h && m.dibujo.alfa[j * m.dib.w + i] > 110) return true;
  }
  return false;
}

/* ---------- pisar ---------- */
const MEDIO_PIE = 13, FONDO_PIE = 10;   // la caja de los pies: lo que choca con muros y muebles
function chocaCaja(x0, y0, x1, y1) {
  const i0 = Math.floor(x0 / CEL), i1 = Math.floor((x1 - 0.01) / CEL), j0 = Math.floor(y0 / CEL), j1 = Math.floor((y1 - 0.01) / CEL);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i < 0 || j < 0 || i >= MW || j >= MH || GRID[j * MW + i] !== SUELO) return true;
  if (PUERTA.cerrada && x0 < PUERTA.x + PUERTA.w && x1 > PUERTA.x && y0 < PUERTA.y + PUERTA.h && y1 > PUERTA.y) return true;
  if (barreraCerrada() && enBarreraCaja(x0, y0, x1, y1)) return true;      // Mi escenario (barreras.js)
  if (portazoCaja(x0, y0, x1, y1)) return true;      // la puerta cerrada de un portazo de fantasma (fantasma-efectos.js)
  for (const m of MUEBLES) if (x0 < m.pisa.x1 && x1 > m.pisa.x0 && y0 < m.pisa.y1 && y1 > m.pisa.y0) return true;
  return false;
}
const cabe = (x, y) => !chocaCaja(x - MEDIO_PIE, y - FONDO_PIE, x + MEDIO_PIE, y);
// mueve a alguien lo que se pueda: primero a lo ancho y luego a lo alto, así resbala por las paredes en vez de pararse
function mueve(e, dx, dy) {
  let movido = false;
  for (let n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6)), k = 0; k < n; k++) {
    if (dx && cabe(e.x + dx / n, e.y)) { e.x += dx / n; movido = true; }
    if (dy && cabe(e.x, e.y + dy / n)) { e.y += dy / n; movido = true; }
  }
  return movido;
}

/* ---------- ver ---------- */
// hasta dónde llega un rayo desde (x, y) en la dirección (dx, dy) antes de dar con algo que no sea suelo (como mucho, max).
// RAYO.cara dice si lo que ha tocado es una pared de frente (a esa la luz sí la ilumina).
const RAYO = { cara: false };
// `hol`: los últimos píxeles del rayo no cuentan para los muebles (quien se esconde pegado a uno no queda tapado por él)
function rayo(x, y, dx, dy, max, hol = 0) {
  const t = rayoMapa(x, y, dx, dy, max), m = rayoMueble(x, y, dx, dy, t);
  if (m < t - hol) { RAYO.cara = false; return m; }
  return t;
}
// los muebles (lo que no se puede cruzar andando) también paran la luz y la vista: el rayo se corta donde entra en la caja de su base.
// Los PEQUEÑOS no (un cono, una papelera, un extintor, una silla…: base de 400 o menos y no muy altos): la linterna pasa por encima y no dejan
// sombras enormes detrás (pedido por Daniel el 26-10-2026). Los altos y finos (farolas, pilares, árboles) sí siguen tapando
const _chico = {};
const muebleChico = t => (t in _chico ? _chico[t] : (_chico[t] = !!(TIPOS_MUEBLE[t] && TIPOS_MUEBLE[t].w * TIPOS_MUEBLE[t].d <= 400 && TIPOS_MUEBLE[t].h < 60)));
function rayoMueble(x, y, dx, dy, max) {
  let mejor = max;
  for (const m of MUEBLES) {
    const q = m.pisa; if (!q || muebleChico(m.t)) continue;
    if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) continue;   // quien está dentro de la caja (pegado al mueble) no se tapa a sí mismo
    let t0 = 0, t1 = mejor;
    if (dx) { const a = (q.x0 - x) / dx, b = (q.x1 - x) / dx; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (x <= q.x0 || x >= q.x1) continue;
    if (dy) { const a = (q.y0 - y) / dy, b = (q.y1 - y) / dy; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (y <= q.y0 || y >= q.y1) continue;
    if (t0 < t1 && t0 < mejor) mejor = t0;
  }
  return mejor;
}
// lo que falta para cruzar la primera línea de casilla (p: posición, c: casilla, d: dirección)
const rayoPrimerCruce = (p, c, d) => (d ? (d > 0 ? (c + 1) * CEL - p : p - c * CEL) / Math.abs(d) : Infinity);
// ¿cierra el paso en esta casilla libre la puerta, una barrera o un portazo?
const rayoCierraCelda = (i, j) => (PUERTA.cerrada && i >= 16 && i < 20 && j >= 35 && j < 39) || (BARRERAS.length && barreraCerrada() && enBarreraCelda(i, j)) || portazoCelda(i, j);
function rayoMapa(x, y, dx, dy, max) {
  let i = Math.floor(x / CEL), j = Math.floor(y / CEL);
  const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, tdx = dx ? Math.abs(CEL / dx) : Infinity, tdy = dy ? Math.abs(CEL / dy) : Infinity;
  let tx = rayoPrimerCruce(x, i, dx), ty = rayoPrimerCruce(y, j, dy);
  RAYO.cara = false;
  for (;;) {
    let t;
    if (tx < ty) { t = tx; tx += tdx; i += si; } else { t = ty; ty += tdy; j += sj; }
    if (t >= max) return max;
    const g = i < 0 || j < 0 || i >= MW || j >= MH ? VACIO : GRID[j * MW + i];
    if (g !== SUELO) { RAYO.cara = g === CARA; return t; }
    if (rayoCierraCelda(i, j)) return t;
  }
}
function seVen(ax, ay, bx, by) {
  const d = lejos(ax, ay, bx, by); if (d < 1) return true;
  return rayo(ax, ay, (bx - ax) / d, (by - ay) / d, d, 10) >= d - 0.5;
}

/* ---------- caminos (A* sobre las casillas libres) ---------- */
const celdaLibre = (i, j) => i >= 0 && j >= 0 && i < MW && j < MH && MAPA.libre[j * MW + i] === 1 && !(PUERTA.cerrada && i >= 16 && i < 20 && j >= 35 && j < 39) && !(BARRERAS.length && barreraCerrada() && enBarreraCelda(i, j)) && !portazoCelda(i, j);
// la casilla libre más cercana a un punto
function casillaCerca(x, y) {
  const i0 = limita(Math.floor(x / CEL), 0, MW - 1), j0 = limita(Math.floor(y / CEL), 0, MH - 1);
  if (celdaLibre(i0, j0)) return [i0, j0];
  for (let r = 1; r < 12; r++) { let mejor = null, md = 1e9;
    for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (celdaLibre(i, j)) { const d = lejos(x, y, i * CEL + 10, j * CEL + 10); if (d < md) { md = d; mejor = [i, j]; } }
    if (mejor) return mejor; }
  return null;
}
// ¿se puede ir andando en línea recta de un punto a otro? (con un par de píxeles de holgura, para no rozar las esquinas)
function pasoLibre(ax, ay, bx, by) {
  const d = lejos(ax, ay, bx, by), n = Math.ceil(d / 4);
  for (let k = 1; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (chocaCaja(x - MEDIO_PIE - 2, y - FONDO_PIE - 2, x + MEDIO_PIE + 2, y + 2)) return false; }
  return true;
}
let _g = new Float32Array(0), _de = new Int32Array(0), _visto = new Uint8Array(0);   // (al tamaño del mapa: los hace cargaMapa)
// A* de casilla `ini` a casilla `b`: deja en _g el coste y en _de de dónde se llegó a cada casilla
function caminoAEstrella(ini, fin, b) {
  _g.fill(Infinity); _visto.fill(0); _g[ini] = 0; _de[ini] = -1;
  const abiertos = [ini], f = new Map([[ini, 0]]);
  while (abiertos.length) {
    let mi = 0; for (let k = 1; k < abiertos.length; k++) if (f.get(abiertos[k]) < f.get(abiertos[mi])) mi = k;
    const n = abiertos[mi]; abiertos[mi] = abiertos[abiertos.length - 1]; abiertos.pop();
    if (n === fin) break;
    if (_visto[n]) continue; _visto[n] = 1;
    caminoVecinas(n, b, f, abiertos);
  }
}
// las ocho casillas de al lado de `n` (sin cortar esquinas): se apunta la que sale ganando
function caminoVecinas(n, b, f, abiertos) {
  const i = n % MW, j = (n / MW) | 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!di && !dj) continue;
    const ni = i + di, nj = j + dj; if (!celdaLibre(ni, nj)) continue;
    if (di && dj && (!celdaLibre(i + di, j) || !celdaLibre(i, j + dj))) continue;   // sin cortar esquinas
    const m = nj * MW + ni, g = _g[n] + (di && dj ? 14 : 10) + MAPA.coste[m];
    if (g < _g[m]) { _g[m] = g; _de[m] = n; f.set(m, g + 10 * Math.max(Math.abs(ni - b[0]), Math.abs(nj - b[1]))); abiertos.push(m); }
  }
}
// los puntos (en píxeles) desde el inicio hasta `fin`, y al final el destino pedido
function caminoPuntos(fin, bx, by) {
  const pts = [[bx, by]];
  for (let n = fin; n !== -1; n = _de[n]) pts.push([(n % MW) * CEL + 10, ((n / MW) | 0) * CEL + 14]);
  return pts.reverse();
}
// se quitan los puntos de en medio cuando se puede ir recto
function caminoAlisa(pts, ax, ay) {
  const camino = []; let desde = [ax, ay], k = 0;
  while (k < pts.length) {
    let lejosK = k;
    for (let q = Math.min(pts.length - 1, k + 14); q > k; q--) if (pasoLibre(desde[0], desde[1], pts[q][0], pts[q][1])) { lejosK = q; break; }
    camino.push(pts[lejosK]); desde = pts[lejosK]; k = lejosK + 1;
  }
  return camino;
}
function buscaCamino(ax, ay, bx, by) {
  const a = casillaCerca(ax, ay), b = casillaCerca(bx, by); if (!a || !b) return null;
  const ini = a[1] * MW + a[0], fin = b[1] * MW + b[0];
  caminoAEstrella(ini, fin, b);
  if (_g[fin] === Infinity) return null;
  return caminoAlisa(caminoPuntos(fin, bx, by), ax, ay);
}

/* ---------- sitios ---------- */
// un punto al azar donde cabe una alubia: dentro de una sala (no en un paso), lejos de los puntos de `lejosDe`
function sitioLibre({ sala = null, lejosDe = [], min = 70, pared = false, intentos = 400 } = {}) {
  for (let n = 0; n < intentos; n++) {
    const z = sala || pick(SALAS);
    let x = Math.round(z.px + 16 + Math.random() * (z.pw - 32)), y = Math.round(z.py + 12 + Math.random() * (z.ph - 14));
    if (pared) y = z.py + FONDO_PIE + 1 + ((Math.random() * 3) | 0);          // pegado a la pared de arriba
    if (!cabe(x, y) || celdaEn(x, y - 5) !== SUELO || !celdaLibre(Math.floor(x / CEL), Math.floor((y - 5) / CEL))) continue;
    if (pared && celdaEn(x, y - FONDO_PIE - 14) !== CARA) continue;
    if (lejosDe.some(p => lejos(p[0], p[1], x, y) < min)) continue;
    // no en la boca de una puerta
    if (PASOS.some(p => x > p.px - 46 && x < p.px + p.pw + 46 && y > p.py - 46 && y < p.py + p.ph + 56)) continue;
    return [x, y];
  }
  return null;
}
const salaDe = (x, y) => { const z = zonaEn(x, y - 5); return z && !z.paso ? z : null; };

;
// Fans of Rouflage (prototipo) · LA PINTURA: los trazos y las figuras (línea, cuadrado, círculo) sobre la piel (nunca se salen de la silueta), el relleno, deshacer,
// y la medida del camuflaje: se compara, punto a punto, la piel con lo que la alubia tiene detrás en el mundo. Esa misma cifra sirve
// de marcador para el jugador y de «ojos» para los becarios que mandan los bots. Cómo se pinta un bot y el cuarteo están en pintura-bot.js.
'use strict';

const PIEL_W = CAJA_W * ESC_PIEL, PIEL_H = CAJA_H * ESC_PIEL;

// un trazo de pincel entre dos puntos de la caja de la alubia (en unidades del mundo, con el origen en la esquina de la caja)
function trazo(e, x0, y0, x1, y1, radio, color, cabezal) {
  const c = e.pctx;
  c.save(); c.globalCompositeOperation = 'source-atop'; c.scale(ESC_PIEL, ESC_PIEL);
  if (cabezal === 'cuadrado') {      // cabezal cuadrado: un cuadrado sin girar que se arrastra de un punto a otro
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(0.4, radio * 0.5)));
    c.fillStyle = color;
    for (let k = 0; k <= n; k++) c.fillRect(x0 + (x1 - x0) * k / n - radio, y0 + (y1 - y0) * k / n - radio, radio * 2, radio * 2);
    c.restore(); return;
  }
  c.strokeStyle = color; c.lineWidth = radio * 2; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1 + 0.01); c.stroke();
  c.restore();
}
// una figura entre dos puntos de la caja: línea (con el grosor del pincel), cuadrado o círculo (rellenos, dentro del rectángulo)
function trazaFigura(c, tipo, x0, y0, x1, y1) {
  c.beginPath();
  if (tipo === 'linea') { c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1 + 0.01); }
  else if (tipo === 'cuadro') c.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
  else c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2 + 0.01, Math.abs(y1 - y0) / 2 + 0.01, 0, 0, TAU);
}
function figura(e, tipo, x0, y0, x1, y1, radio, color, cabezal) {
  const c = e.pctx;
  c.save(); c.globalCompositeOperation = 'source-atop'; c.scale(ESC_PIEL, ESC_PIEL);
  trazaFigura(c, tipo, x0, y0, x1, y1);
  if (tipo === 'linea') { c.strokeStyle = color; c.lineWidth = radio * 2; c.lineCap = cabezal === 'cuadrado' ? 'square' : 'round'; c.stroke(); } else { c.fillStyle = color; c.fill(); }
  c.restore();
}
function rellena(e, color) {
  const c = e.pctx;
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, PIEL_W, PIEL_H); c.restore();
}
// antes de cada trazo se guarda cómo estaba la piel, para poder deshacer (hasta 12 pasos)
function guardaPaso(e) { e.pasos.push(e.pctx.getImageData(0, 0, PIEL_W, PIEL_H)); if (e.pasos.length > 12) e.pasos.shift(); }
function deshace(e) { const d = e.pasos.pop(); if (d) e.pctx.putImageData(d, 0, 0); return !!d; }

// Mide el camuflaje de una alubia donde está ahora. Deja en ella:
//   camo  0 a 100: lo que ve el jugador en su medidor
//   vis   0 a 1: lo que «canta» (0 = no se distingue del fondo, 1 = no se parece en nada)
// Lo que queda tapado por un mueble que está delante no cuenta: no se ve.
// Dos medidas por punto: el COLOR (si se parece al fondo) y la CONTINUIDAD (si el dibujo del fondo sigue por el cuerpo: una raya que
// no sigue por donde debe, o un relleno liso sobre una textura, resta aunque el color medio coincida). Así el 100 % cuesta de verdad.
const VIS_MIN = 0;   // el camuflaje puede llegar al 100 %: solo entonces al cazador le brilla el contorno (ver dibujo.js), a partir del 99 % ya no
const CAMO_PERDON = 10, CAMO_CANTA = 50;        // diferencia de color que no se nota, y a partir de cuánta más canta del todo (dos tonos del mismo color son unos 70)
const BORDE_PERDON = 12, BORDE_CANTA = 48;     // lo mismo para el salto de luz entre un punto y el de al lado (la continuidad)
const _camoLumPiel = new Float32Array(CAJA_W * CAJA_H), _camoLumFondo = new Float32Array(CAJA_W * CAJA_H), _camoVisto = new Uint8Array(CAJA_W * CAJA_H), _camoFallo = new Float32Array(CAJA_W * CAJA_H);
function mideCamuflaje(e) {
  const bx = Math.round(e.x) - PIE_X, by = Math.round(e.y) - PIE_Y, d = e.pctx.getImageData(0, 0, PIEL_W, PIEL_H).data, F = MAPA.px;
  const delante = MUEBLES.filter(m => m.y > e.y && m.dib.x0 < bx + CAJA_W && m.dib.x0 + m.dib.w > bx && m.dib.y0 < by + CAJA_H && m.dib.y0 + m.dib.h > by);
  const { mascara: M, pixeles: N } = formaDe(e);
  let fallo = 0, vistos = 0;
  _camoVisto.fill(0);
  for (let j = 0; j < CAJA_H; j++) for (let i = 0; i < CAJA_W; i++) {
    const u = j * CAJA_W + i; if (!M[u]) continue;
    const wx = bx + i, wy = by + j;
    if (wx < 0 || wy < 0 || wx >= ANCHO || wy >= ALTO || (delante.length && tapado(wx, wy, delante))) continue;
    // el color medio de la piel en este punto (cada punto del mundo son 4 × 4 de piel; basta con mirar cuatro)
    let r = 0, g = 0, b = 0, n = 0;
    for (let q = 0; q < 4; q += 2) for (let p = 0; p < 4; p += 2) { const k = ((j * ESC_PIEL + q + 1) * PIEL_W + i * ESC_PIEL + p + 1) * 4; if (d[k + 3] > 127) { r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; } }
    if (!n) continue;
    vistos++; _camoVisto[u] = 1;
    const k = (wy * ANCHO + wx) * 4, dif = difColor(r / n, g / n, b / n, F[k], F[k + 1], F[k + 2]);
    _camoFallo[u] = limita((dif - CAMO_PERDON) / CAMO_CANTA, 0, 1);
    _camoLumPiel[u] = (r * 0.3 + g * 0.59 + b * 0.11) / n; _camoLumFondo[u] = F[k] * 0.3 + F[k + 1] * 0.59 + F[k + 2] * 0.11;
  }
  // la continuidad: el salto de luz hacia la derecha y hacia abajo debe ser el mismo en la piel que en el fondo
  for (let j = 0; j < CAJA_H; j++) for (let i = 0; i < CAJA_W; i++) {
    const u = j * CAJA_W + i; if (!_camoVisto[u]) continue;
    let salto = 0, pares = 0;
    if (i + 1 < CAJA_W && _camoVisto[u + 1]) { salto += Math.abs((_camoLumPiel[u + 1] - _camoLumPiel[u]) - (_camoLumFondo[u + 1] - _camoLumFondo[u])); pares++; }
    if (j + 1 < CAJA_H && _camoVisto[u + CAJA_W]) { salto += Math.abs((_camoLumPiel[u + CAJA_W] - _camoLumPiel[u]) - (_camoLumFondo[u + CAJA_W] - _camoLumFondo[u])); pares++; }
    const borde = pares ? limita((salto / pares - BORDE_PERDON) / BORDE_CANTA, 0, 1) : 0;
    fallo += Math.min(1, _camoFallo[u] + borde * 0.6);
  }
  e.vis = Math.max(fallo / N, VIS_MIN);
  e.tapada = 1 - vistos / N;
  e.camo = Math.round(100 * (1 - e.vis));
  return e.camo;
}

;
// Fans of Rouflage · LA PINTURA DE LA MÁQUINA Y EL CUARTEO: cómo se pinta un camaleón bot (como una persona: copia el fondo a mano, descuadrado
// 1 o 2 píxeles y por franjas que no clavan el ancho) y cómo
// se cuartea la pintura de todos durante la caza (grietas que bajan el camuflaje poco a poco: quedarse quieto al 100 % no dura para siempre).
'use strict';

// el color del fondo en un punto del mundo
function _colorFondo(x, y) { const F = MAPA.px, k = (limita(Math.round(y), 0, ALTO - 1) * ANCHO + limita(Math.round(x), 0, ANCHO - 1)) * 4; return [F[k], F[k + 1], F[k + 2]]; }
// los colores que «cogería con el cuentagotas» una persona: los n que más suelo cubren detrás de la alubia (agrupados por parecido)
function _paletaBot(e, n) {
  const bx = Math.round(e.x) - PIE_X, by = Math.round(e.y) - PIE_Y, M = formaDe(e).mascara, votos = new Map();
  for (let j = 1; j < CAJA_H; j += 2) for (let i = 1; i < CAJA_W; i += 2) if (M[j * CAJA_W + i]) {
    const [r, g, b] = _colorFondo(bx + i, by + j), clave = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4), v = votos.get(clave) || { n: 0, r: 0, g: 0, b: 0 };
    v.n++; v.r += r; v.g += g; v.b += b; votos.set(clave, v);
  }
  const lista = [...votos.values()].sort((a, b) => b.n - a.n).map(v => ({ n: v.n, r: v.r / v.n, g: v.g / v.n, b: v.b / v.n }));
  const pal = [];
  for (const c of lista) { if (pal.length >= n) break; if (!pal.some(p => difColor(p.r, p.g, p.b, c.r, c.g, c.b) < 18)) pal.push(c); }   // colores casi iguales cuentan como uno
  return pal;
}

// lo que la alubia tiene detrás, a la escala del fondo: el suelo y la pared (MAPA.fondo, que no lleva muebles) y encima los muebles que
// quedan por detrás de ella (los de delante la tapan y no cuentan). Es lo que copian el bot y la pintura rápida: delante de una máquina
// de bebidas, se pinta de máquina de bebidas (como mide el camuflaje, que compara con el mundo con sus muebles: MAPA.px)
let _DETRAS = null;
function detrasDe(e) {
  const M = 8, w = CAJA_W + 2 * M, h = CAJA_H + 2 * M, bx = Math.round(e.x) - PIE_X - M, by = Math.round(e.y) - PIE_Y - M;
  if (!_DETRAS) _DETRAS = lienzo(w * ESC_FONDO, h * ESC_FONDO);
  const [cv, g] = _DETRAS;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(MAPA.fondo, bx * ESC_FONDO, by * ESC_FONDO, w * ESC_FONDO, h * ESC_FONDO, 0, 0, w * ESC_FONDO, h * ESC_FONDO);
  g.scale(ESC_FONDO, ESC_FONDO); g.translate(-bx, -by);
  const R = { x0: bx, y0: by, x1: bx + w, y1: by + h };
  for (const m of MAPA.porY) if (m.y <= e.y && cruzan(m.dib, R)) pintaMueble(g, m);
  return { cv, bx, by };
}

// Un bot se pinta solo, como lo haría una persona con maña de 0 a 1: COPIA el fondo que tiene detrás, pero a mano. La mano se va: todo el cuerpo
// queda descuadrado 1 o 2 píxeles, y va por franjas (como quien pinta de arriba abajo) que cada una se desvía un poco más y sale algo más ancha o más
// estrecha, así las baldosas y las rayas no clavan el ancho. Con poca maña, más descuadre, franjas más torcidas y un tono algo cambiado (pintura de bote).
function pintaBot(e, mana) {
  mana = limita(mana, 0, 1);
  const bx = Math.round(e.x) - PIE_X, by = Math.round(e.y) - PIE_Y, pal = _paletaBot(e, 1), D = detrasDe(e);
  if (!pal.length) return mideCamuflaje(e);
  rellena(e, rgbHex(pal[0].r, pal[0].g, pal[0].b));      // de base el color que más hay (por si alguna franja deja un hueco)
  const vaiven = 0.5 + (1 - mana) * 2.2;                  // cuánto se le va la mano, en píxeles del mundo
  let dx = rand(-vaiven, vaiven), dy = rand(-vaiven, vaiven);
  const c = e.pctx;
  c.save(); c.globalCompositeOperation = 'source-atop'; c.scale(ESC_PIEL, ESC_PIEL); c.imageSmoothingEnabled = false;
  for (let y = 0; y < CAJA_H;) {
    const alto = Math.min(CAJA_H - y, 5 + Math.round(rand(0, 7)));
    dx = limita(dx + rand(-vaiven, vaiven) * 0.6, -vaiven * 2, vaiven * 2); dy = limita(dy + rand(-vaiven, vaiven) * 0.35, -vaiven * 2, vaiven * 2);
    const ancho = 1 + rand(-1, 1) * (1 - mana) * 0.09, altoF = 1 + rand(-1, 1) * (1 - mana) * 0.09;      // esta franja sale algo más ancha o estrecha
    c.drawImage(D.cv, (bx + dx - D.bx) * ESC_FONDO, (by + y + dy - D.by) * ESC_FONDO, CAJA_W / ancho * ESC_FONDO, alto / altoF * ESC_FONDO, 0, y, CAJA_W, alto);
    y += alto;
  }
  const tono = (1 - mana) * 0.05; if (tono > 0.005) { c.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${tono})` : `rgba(32,16,44,${tono})`; c.fillRect(0, 0, CAJA_W, CAJA_H); }
  c.restore();
  return mideCamuflaje(e);
}
// una pasada de pincel fino copiando el fondo tal cual (lo que hace una persona con paciencia y el calco puesto)
function afinaBot(e, parte = 1) {
  const bx = Math.round(e.x) - PIE_X, by = Math.round(e.y) - PIE_Y, F = MAPA.px, M = formaDe(e).mascara, c = e.pctx;
  c.save(); c.globalCompositeOperation = 'source-atop'; c.scale(ESC_PIEL, ESC_PIEL);
  for (let y = 0; y < CAJA_H; y += 2) for (let x = 0; x < CAJA_W; x += 2) {
    if (!(M[y * CAJA_W + x] || M[y * CAJA_W + x + 1] || M[(y + 1) * CAJA_W + x] || M[(y + 1) * CAJA_W + x + 1]) || (parte < 1 && Math.random() > parte)) continue;   // también los bordes de la silueta
    const wx = limita(bx + x + 1, 0, ANCHO - 1), wy = limita(by + y + 1, 0, ALTO - 1), k = (wy * ANCHO + wx) * 4;
    c.fillStyle = rgbHex(F[k], F[k + 1], F[k + 2]); c.fillRect(x, y, 2.4, 2.4);
  }
  c.restore(); mideCamuflaje(e);
}
// La tirada de dados de la máquina: cada vez que va a pintarse saca una meta entre 80 y 97 (nunca 100) y se pinta con la maña que haga falta
// para quedarse por debajo: si le sale mejor, repite con la mano más suelta (más descuadre). Si el fondo es tan difícil que no llega, se queda como le salga.
function pintaBotDados(e) {
  const R = REGLAS, t = R.botPintaMana > 0 && e.bot ? R.botPintaMana * limita(e.bot.mana + rand(-0.1, 0.1), 0, 1) + (1 - R.botPintaMana) * Math.random() : Math.random();
  const meta = R.botPintaMin + Math.floor(t * (R.botPintaMax - R.botPintaMin));
  let mana = 0.95; pintaBot(e, mana);
  for (let n = 0; n < 8 && e.camo > meta && mana > 0.1; n++) { mana -= 0.12; pintaBot(e, mana); }
  return e.camo;
}
// la pintura rápida (el botón del taller): como un bot con maña y, si sale por encima de REGLAS.rapidaMeta, con la mano más suelta
function pintaRapida(e) {
  const meta = REGLAS.rapidaMeta + (e.hab === 'rapida' ? TALENTOS.rapidaMeta : 0);      // con la pintura rápida mejorada (talentos), algo más
  pintaBot(e, 0.8);
  for (let m = 0.68; m > 0.1 && e.camo > meta; m -= 0.12) pintaBot(e, m);
  return tapaHasta(e, meta);
}
// si un camuflaje aún sale mejor de la cuenta: manos de color liso (el del suelo de debajo) por encima, cada vez más tapadoras, como quien pinta deprisa
function tapaHasta(e, meta) {
  if (e.camo <= meta) return e.camo;
  const color = cuentagotas(e.x, e.y - 20), c = e.pctx;
  for (let n = 0; n < 12 && e.camo > meta; n++) {
    c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.15; c.fillStyle = color; c.fillRect(0, 0, PIEL_W, PIEL_H); c.restore();
    mideCamuflaje(e);
  }
  return e.camo;
}

// ---------- EL DESGASTE DE LA PINTURA ----------
// Durante la caza la pintura se seca y se va estropeando, muy poco a poco: cada CUARTEO.cada segundos, a cada colado congelado unos puñados de píxeles
// de su piel le cambian de tono apenas (más claros, más oscuros, un pelín de otro matiz), en manchas suaves. Del 100 % a unos 85 % en dos minutos.
// Moverse a retocarse lo arregla (a riesgo de que te vean). Todo sale de la semilla del ente y del número de paso: en el PvP todos los navegadores
// dibujan lo mismo sin mandar nada por la red.
const CUARTEO = { cada: 2, grietas: 1, desde: 6 };      // cada cuánto, cuántos puñados cada vez, y a partir de qué segundo de caza empieza
// cambia de tono los píxeles de la piel dentro de `manchas` círculos suaves (radio en píxeles de caja); az(k) es el azar de cada decisión
function desgasta(e, az, manchas, radio, fuerza) {
  const c = e.pctx, M = formaDe(e).mascara, W = CAJA_W * ESC_PIEL, H = CAJA_H * ESC_PIEL, im = c.getImageData(0, 0, W, H), d = im.data;
  for (let m = 0; m < manchas; m++) {
    let x = 4 + az(m * 9 + 1) * (CAJA_W - 8), y = 4 + az(m * 9 + 2) * (CAJA_H - 8), t = 0;
    while (!M[Math.floor(y) * CAJA_W + Math.floor(x)] && ++t < 12) { x = 4 + az(m * 9 + 100 + t) * (CAJA_W - 8); y = 4 + az(m * 9 + 200 + t) * (CAJA_H - 8); }
    const r = radio * (0.7 + az(m * 9 + 3) * 0.6) * ESC_PIEL, cx = x * ESC_PIEL, cy = y * ESC_PIEL;
    const luz = (az(m * 9 + 4) - 0.5) * 2 * fuerza, tr_ = (az(m * 9 + 5) - 0.5) * fuerza * 0.4, tg = (az(m * 9 + 6) - 0.5) * fuerza * 0.4, tb = (az(m * 9 + 7) - 0.5) * fuerza * 0.4;
    for (let py = Math.max(0, Math.floor(cy - r)); py < Math.min(H, cy + r); py++) for (let px = Math.max(0, Math.floor(cx - r)); px < Math.min(W, cx + r); px++) {
      const q = (py * W + px) * 4; if (d[q + 3] < 200) continue;
      const dd = Math.hypot(px - cx, py - cy) / r; if (dd >= 1) continue;
      const k = (1 - dd) * (1 - dd) * (0.8 + 0.4 * az(1e4 + py * W + px));      // suave en el borde y con el grano de cada píxel
      d[q] = Math.max(0, Math.min(255, d[q] + (luz + tr_) * k)); d[q + 1] = Math.max(0, Math.min(255, d[q + 1] + (luz + tg) * k)); d[q + 2] = Math.max(0, Math.min(255, d[q + 2] + (luz + tb) * k));
    }
  }
  c.putImageData(im, 0, 0);
}
function cuartea(e) {
  const n = e.grietas = (e.grietas || 0) + 1, sem = e.slot >= 0 ? e.slot + 1 : Math.round(e.semilla * 1000);      // en el PvP la semilla es la plaza
  desgasta(e, k => hash2(sem, n * 7, k), 4 * CUARTEO.grietas, 5, 11);
}
// el agua se lleva la pintura: ablanda los tonos con manchas más grandes y, aquí y allá, arrastra un trocito de piel hacia abajo (un churrete que se va aclarando)
function arrastraAbajo(e, goteos, az) {
  const c = e.pctx, M = formaDe(e).mascara, W = CAJA_W * ESC_PIEL, H = CAJA_H * ESC_PIEL, im = c.getImageData(0, 0, W, H), d = im.data;
  for (let g = 0; g < goteos; g++) {
    const x0 = Math.floor((3 + az(g * 5 + 1) * (CAJA_W - 6)) * ESC_PIEL), y0 = Math.floor((3 + az(g * 5 + 2) * (CAJA_H * 0.6)) * ESC_PIEL);
    const ancho = 2 + Math.floor(az(g * 5 + 3) * 4), largo = Math.floor((4 + az(g * 5 + 4) * 9) * ESC_PIEL / 2);
    for (let px = x0; px < Math.min(W, x0 + ancho); px++) {
      const o = (y0 * W + px) * 4; if (d[o + 3] < 200) continue;
      const r0 = d[o], g0 = d[o + 1], b0 = d[o + 2];
      for (let l = 1; l <= largo; l++) {
        const py = y0 + l; if (py >= H) break;
        const q = (py * W + px) * 4; if (d[q + 3] < 200) break;
        const a = 0.55 * (1 - l / largo);      // el churrete se aclara según baja
        d[q] += (r0 - d[q]) * a; d[q + 1] += (g0 - d[q + 1]) * a; d[q + 2] += (b0 - d[q + 2]) * a;
      }
    }
  }
  c.putImageData(im, 0, 0);
}
// cada fotograma de la caza: a quien lleva este navegador (o a todos, si no hay red) le va saliendo su grieta; en el PvP los remotos también, con la misma semilla
function cuarteoAvanza(dt) {
  if (J.fase !== 'caza') return;
  const t = J.tFase; if (t < CUARTEO.desde) return;
  const n = Math.floor((t - CUARTEO.desde) / CUARTEO.cada) + 1;
  for (const k of J.camaleones) {
    if (k.fuera || !k.congelado || !k.pintado) continue;
    if ((k.grietas || 0) >= n) continue;
    cuartea(k);
    if (k === J.yo || k.bot || !J.pvp || (J.pvp && RFP.soyHost)) mideCamuflaje(k); else k.camo = Math.max(0, k.camo - 1);
    if (k === J.yo) { refrescaHud(); tutoDi('cam-grieta'); }
  }
}

;
// Fans of Rouflage (prototipo) · QUIÉN HAY EN LA PARTIDA: el estado del juego (J), los ajustes de prueba y lo que puede hacer
// cualquier personaje, lo lleve el jugador o un bot: andar, congelarse, silbar y ser despedido.
'use strict';

// Las cifras del prototipo, juntas para poder tocarlas: tiempos en segundos, distancias en píxeles del mundo.
const REGLAS = {
  prep: 90,              // lo que dura pintarse (de camaleón)
  caza: 120,             // lo que dura la caza siendo camaleón
  cazaCazador: 150,      // lo que dura la caza siendo cazador
  cuenta: 3.4,           // la cuenta atrás antes de que salgan los becarios
  silbido: 28,           // cada cuánto silban todos los escondidos, a la fuerza
  primerSilbido: 16,
  rectaFinal: 30,        // los últimos segundos: pistas extra para los cazadores
  velCamaleon: 168, velCazador: 150,
  balas: 5,              // cartas de despido (el máximo): fallar gasta una, acertar la devuelve
  balasIni: 2, balasExtra: 3,   // el cazador sale con balasIni y gana hasta balasExtra más en las prácticas de la sala de espera
  prepCazador: 30,       // la partida en solitario como cazador: lo que duran las prácticas antes de la cuenta atrás
  enfria: 1.5,           // espera entre disparos
  enfriaFallo: 2.6,      // …y tras un despido improcedente
  ciego: 2.4,            // tras fallar, la linterna alumbra la mitad durante este rato
  alcance: 250,          // hasta dónde llega un disparo
  aguante: 7, descanso: 2.5, cansado: 0.62,   // el AGUANTE de los colados: segundos de carrera seguida, segundos parado para recuperarlo entero, y a qué parte de su velocidad van agotados (por debajo del becario)
  pintaRapida: 45,       // la pintura rápida (te pinta como un bot): cada cuánto se puede usar
  rapidaMeta: 65,        // …y el camuflaje más alto que deja (si sale mejor, se repinta con la mano más suelta: pintaRapida en pintura-bot.js). Pintar a mano debe salir mejor
  humoMeta: 68,          // tras la granada, al pararte te camuflas solo hasta este camuflaje (autoCamuflaje en granada.js)
  botPintaMin: 55, botPintaMax: 90, botPintaMana: 1,   // entre qué camuflajes se pintan los colados bot, y cuánto cuenta su maña (0: al azar; 1: solo la maña): los torpes se encuentran, los mañosos cuestan
  luzPaso: 0.35,         // la parte de la luz que atraviesa los muebles (lo que no es pared): sombras suaves
  luzLargo: 250, luzAngulo: 0.62, luzCerca: 58,   // el abanico de la linterna (medio ángulo, en radianes) y el círculo de alrededor
  cazaPvp: 150,          // lo que dura la caza en el PvP (ahí los dos bandos juegan a la vez)
  vistaCerca: 0.42, vistaLejos: 0.85,   // lo que tienes que «cantar» (de 0 a 1) para que un becario bot te distinga pegado a ti y al final de su luz
  oido: 520,             // desde dónde oye un becario bot un silbido
};

const J = {
  modo: 'camaleon', fase: 'titulo', t: 0, reloj: 0, tFase: 0, pausa: false,
  entes: [], camaleones: [], cazadores: [], yo: null,
  pvp: false,   // true en una partida por internet (pvp.js: RFP lleva los detalles)
  silbido: 0, avisado: false, oscuro: 0, pings: 0,
  cuenta: { narices: 0, silbidos: 0, aciertos: 0, fallos: 0, senuelos: 0 },
  resultado: null,
};
const NOMBRES = { bunny: 'CrazyBunny', squirrel: 'MadSquirrel', fox: 'SlyFox', meercat: 'MeerCat', coon: 'JunkCoon' };

let _semilla = 1;
function nuevoEnte(clase, tipo, nombre, x, y) {
  const [piel, pctx] = nuevaPiel(clase === 'cazador' ? '#aab4c4' : BLANCO_PIEL);
  const e = {
    clase, tipo, nombre, x, y, vx: 0, vy: 0, mira: 1, dir: clase === 'cazador' ? 0 : Math.PI / 2, anda: 0, moviendo: false, movido: 0, prisa: 1,
    piel, pctx, pasos: [], congelado: false, hielo: 0, camo: 0, vis: 1, tapada: 0, pintado: false,
    fuera: false, tFuera: 0, bot: null, jugador: false, slot: -1, humano: false, remoto: false, red: null,   // PvP: su plaza en la sala, si lo lleva una persona y si lo mueve la red
    semilla: _semilla++ * 1.37, ojoX: 0, ojoY: 0, susto: false, tiembla: 0,
    balas: clase === 'cazador' ? REGLAS.balasIni : REGLAS.balas, enfria: 0, ciego: 0, apagada: 0, manoFria: 0, vuelta: 0, lento: 0,      // los poderes de un fantasma: linterna apagada, temblona o mirando atrás, y el charco (segundos)
    alerta: 0, marca: '', tMarca: 0, tSilbo: 0, sitio: null,
    granada: clase === 'camaleon' ? 1 : 0, invis: 0, tinta: 100, rapida: 0, aguante: 1, cansado: false,      // tinta para los señuelos
       // la granada cegadora (una por partida) y los segundos que le quedan de invisible
    silbido: REGLAS.primerSilbido, avisado: false,   // su reloj del silbido obligatorio (cada uno el suyo)
    pts: { narices: 0, silbidos: 0, aguante: 0, aciertos: 0, fallos: 0, senuelos: 0 },   // lo que cuenta para la clasificación
  };
  J.entes.push(e); (clase === 'cazador' ? J.cazadores : J.camaleones).push(e);
  return e;
}
const escondidos = () => J.camaleones.filter(k => !k.fuera);
const cazadoresVivos = () => J.cazadores.filter(h => !h.fuera && h.balas > 0);

// cada fotograma: anda hacia donde quiere (vx, vy entre -1 y 1), y el contorno se desvanece o vuelve según esté congelado
function avanzaEnte(e, dt) {
  e.hielo = limita(e.hielo + (e.congelado ? dt : -dt) / 0.5, 0, 1);
  e.enfria = Math.max(0, e.enfria - dt); e.rapida = Math.max(0, e.rapida - dt); e.ciego = Math.max(0, e.ciego - dt); e.apagada = Math.max(0, e.apagada - dt); e.manoFria = Math.max(0, e.manoFria - dt); e.vuelta = Math.max(0, (e.vuelta || 0) - dt); e.lento = Math.max(0, (e.lento || 0) - dt); e.tiembla = Math.max(0, e.tiembla - dt);
  e.movido = Math.max(0, e.movido - dt); e.tMarca = Math.max(0, e.tMarca - dt); e.tSilbo = Math.max(0, e.tSilbo - dt); e.invis = Math.max(0, e.invis - dt);
  if (e.fuera) { e.tFuera += dt; e.moviendo = false; return; }
  if (e.remoto) { avanzaRemoto(e, dt); suenaEnte(e, dt); return; }      // PvP: lo mueve la red (pvp-sync.js)
  const v = Math.hypot(e.vx, e.vy), corre = !e.congelado && v >= 0.05;
  if (e.clase === 'camaleon') aguanta(e, dt, corre);
  if (!corre) { e.moviendo = false; return; }
  const vel = (e.clase === 'cazador' ? REGLAS.velCazador : REGLAS.velCamaleon) * e.prisa * (e.cansado ? REGLAS.cansado : 1) * (e.cafe > 0 ? TALENTOS.cafeVel : 1) * (e.lento > 0 ? FPZ.charcoVel : 1) * dt, ax = e.x, ay = e.y;
  mueve(e, e.vx * vel, e.vy * vel);
  e.moviendo = lejos(ax, ay, e.x, e.y) > vel * 0.2;
  if (Math.abs(e.vx) > 0.2) e.mira = e.vx > 0 ? 1 : -1;
  if (e.moviendo) { e.anda += dt * Math.min(1, v) * e.prisa; e.movido = 0.5; }
  suenaEnte(e, dt);
}
// lo que se oye de un becario: sus pasos y el barrido de la linterna, desde donde está (más flojo cuanto más lejos)
function suenaEnte(e, dt) {
  if (e.clase !== 'cazador' || J.fase !== 'caza') return;
  if (e.moviendo) { e.tPaso = (e.tPaso || 0) - dt * (e.prisa || 1); if (e.tPaso <= 0) { e.tPaso = 0.34; suenaEn('paso', e.x, e.y, e.jugador ? 0.5 : 1); } } else e.tPaso = 0.12;
  const d = e.dir || 0, giro = Math.abs(Math.atan2(Math.sin(d - (e.dirSon == null ? d : e.dirSon)), Math.cos(d - (e.dirSon == null ? d : e.dirSon))));
  e.dirSon = d; e.giroSon = (e.giroSon || 0) * Math.max(0, 1 - dt * 2) + giro;
  if (e.giroSon > 1.1 && e.apagada <= 0) { e.giroSon = 0; suenaEn('linterna', e.x, e.y, e.jugador ? 0.6 : 1); }
}

// congelarse: uno se queda clavado en un punto entero del mundo (así la pintura casa con el suelo) y se mide su camuflaje
function congela(e) {
  if (e.fuera || e.congelado) return;
  e.congelado = true; e.vx = e.vy = 0; e.x = Math.round(e.x); e.y = Math.round(e.y);
  if (e.ropa && J.fase !== 'paseo') { lienzoBlanco(e); fxCongelar(e); }      // el papel del armario se va: a pintarse en blanco (armario.js)      // el efecto del armario (armario-partida.js)
  if (e.trasHumo && e.jugador) autoCamuflaje(e);      // el humo ya se acabó para él: se pintó de cero y no puede
  mideCamuflaje(e);
  if (J.pvp) rfpCongela(e);      // PvP: los demás reciben tu piel
  if (e.jugador) misionEvento('congela', e);      // la postura cuenta para misiones y logros (misiones.js)
}
function descongela(e) { e.congelado = false; misionDescongela(e); }      // (moverse en la caza quita «Estatua de sal», misiones.js)
// el aguante de un colado: corriendo se gasta (REGLAS.aguante segundos seguidos); parado o congelado se recupera (REGLAS.descanso segundos para entero).
// Agotado va a paso de tortuga hasta recuperar la mitad: así una carrera saca de un apuro, pero no se puede cruzar el mapa sin que te pillen
function aguanta(e, dt, corre) {
  if (extraOn('aguante')) { e.aguante = 1; e.cansado = false; return; }      // el extra de la sala: sin cansancio
  if (e.invis > 0 || J.fase !== 'caza') corre = false;      // sin coste con la granada puesta ni antes de soltar a los cazadores (preparar y cuenta atrás)
  const nuevo = RF.Aguante.paso(e, dt, corre, REGLAS);
  e.aguante = nuevo.aguante; e.cansado = nuevo.cansado;
  if (nuevo.seAgota && e.jugador) play('deny');
  if (e.cansado && corre && e.invis <= 0 && Math.random() < dt * 2) fxSudor(e);
}
// lo que «canta» un camaleón ahora mismo, de 0 (no se distingue) a 1 (se le ve entero): sin congelar se le ve el contorno
const loQueCanta = k => (k.hielo < 0.85 ? (k.gato > 0 ? 0.15 : k.moviendo || k.movido > 0 ? 1 : 0.85) : k.vis);      // con pasos de gato (talentos) andar no le delata

// silbar: una onda que se ve y se oye. A los cazadores no les dice el punto exacto, solo la zona.
function silba(e, forzado) {
  if (e.fuera || e.tSilbo > 0 || e.invis > 0) return false;      // invisible no silba: sería decir dónde está
  e.tSilbo = 2.5;
  e.silbido = e.silbato ? SILBATO.cada : REGLAS.silbido; e.avisado = false;   // al silbar (por gusto o por obligación) su reloj vuelve a empezar (con el silbato caliente, cada poco)
  const a = Math.random() * TAU, d = rand(46, 110), x = e.x + Math.cos(a) * d, y = e.y - 22 + Math.sin(a) * d;
  // quien silba ve su propia onda en su sitio; los demás, descolocada
  ondaSilbido(e.jugador ? e.x : x, e.jugador ? e.y - 24 : y, e);
  const oido = REGLAS.oido; if (e.silbato) REGLAS.oido = oido * 2;      // el silbato caliente se oye el doble
  for (const h of J.cazadores) if (h.bot && !h.fuera) oyeSilbido(h, x, y);
  REGLAS.oido = oido;
  if (!forzado) { e.pts.silbidos++; if (e.jugador) fxTexto(e.x, e.y - 70, '+25', '#ffcb3d'); }
  if (J.pvp) rfpSilbo(e, forzado);      // PvP: los demás también lo ven y lo oyen
  misionEvento('silba', e, forzado);      // misiones y logros (misiones.js)
  return true;
}

// despedir a un camaleón: reaparece su contorno, se le planta el sello y sale de la partida
function despide(k, por) {
  if (k.fuera) return;
  if (k.jugador && TALLER.abierto) cierraTaller();      // despedido mientras pintas: se acaba el modo pintar
  k.fuera = true; k.congelado = false; k.vx = k.vy = 0; k.tFuera = 0; k.tDespido = J.reloj;      // (el bufón mira en qué segundo cayó)
  fxSello(k.x, k.y - 26, por && por.ropa && por.ropa.sello); fxSalpica(k.x, k.y - 26, '#ff4b5c', [14, 10, 6][graficosAdornos()]); CAM.tiembla = 0.35;
  suenaEn('sello', k.x, k.y, k.jugador || (por && por.jugador) ? 1.3 : 1);
  if (por) por.pts.aciertos++;
  misionEvento('despide', k, por);      // misiones y logros (misiones.js)
  contagioDespedido(k); chivatoDespido(k, por); idaDespido(k);      // en el modo Contagio pasará al bando de los becarios (modos.js); los fantasmas chivatos miran su apuesta (modos-fantasma.js)
  if (por && por.jugador) { avisa(tr('Has despedido a {b}').replace('{b}', k.nombre), 'bueno'); }
  else if (k.jugador) { if (por) avisa(tr('{a} te ha despedido').replace('{a}', por.nombre), 'malo'); }      // sin culpable (el silbato) ya lo ha contado su propio aviso
  else if (por) avisa(tr('{a} ha despedido a {b}').replace('{a}', por.nombre).replace('{b}', k.nombre), J.modo === 'camaleon' ? 'malo' : 'aviso');
}

;
// Fans of Rouflage (prototipo) · LA GRANADA CEGADORA: una vez por partida, un colado a punto de ser pillado la lanza y desaparece 7 s para los becarios (los suyos lo ven como un
// fantasma) y deja a ciegas un rato a los que tiene cerca. Mientras dura no se le puede despedir. En el PvP, quien la lanza manda `iv` (los segundos que le quedan) en su estado y
// un aviso `gr` con el sitio para que cada navegador deje ciegos a SUS becarios cercanos (los de la máquina, el anfitrión).
'use strict';

const GRANADA = { dura: 7, radio: 230, ciego: 4.5 };
const invisible = e => e.invis > 0;      // no lo ven los becarios ni pueden despedirlo

function lanzaGranada(e) {
  if (!e || e.fuera || !(e.granada > 0) || (J.fase !== 'caza' && J.fase !== 'sala')) return false;      // (sala: la sala viva con amigos)
  e.granada = 0; e.invis = GRANADA.dura; e.trasHumo = !e.bot; e.salioDelHumo = false;      // al volver a pararse se camufla solo (ver autoCamuflaje)
  granadaEstalla(e.x, e.y, e);
  if (J.pvp) rfpManda({ t: 'gr', x: Math.round(e.x), y: Math.round(e.y) });
  misionEvento('granada', e);      // misiones y logros (misiones.js)
  return true;
}
// el fogonazo: a todos los becarios cercanos que lleva este navegador los deja a medio ver unos segundos
function granadaEstalla(x, y, e, colores = e && e.ropa && e.ropa.humo) {      // (colores: los del humo de su armario)
  fxGranada(x, y, GRANADA.dura, colores); fxTexto(x, y - 80, tr('¡FLASH!'), '#fff6ea', 22); play('humo');
  for (const h of J.cazadores) {
    if (h.fuera || lejos(h.x, h.y, x, y) > GRANADA.radio) continue;
    if (!J.pvp || h.jugador || (h.bot && RFP.soyHost)) h.ciego = Math.max(h.ciego, GRANADA.ciego);
  }
  if (e && e.jugador) avisa(tr('Granada cegadora: los becarios no te ven {n} s', { n: GRANADA.dura }), 'bueno');
}
function accionGranada() { const yo = J.yo; if ((J.fase === 'caza' || J.fase === 'sala') && jugando() && yo.clase === 'camaleon' && !TALLER.abierto) { if (!lanzaGranada(yo)) play('deny'); } }

// tras la bomba de humo, el colado que sale corriendo y vuelve a pararse no puede pintarse desde cero: el juego lo camufla al instante (REGLAS.humoMeta; de ahí, a afinar)
function autoCamuflaje(e) {
  e.trasHumo = false; pintaBot(e, 0.95); for (let n = 0; n < 3 && e.camo < REGLAS.humoMeta - 4; n++) afinaBot(e);
  for (let m = 0.8; m > 0.1 && e.camo > REGLAS.humoMeta; m -= 0.15) pintaBot(e, m);      // sin pasarse: si le sale demasiado bien, con la mano más suelta
  tapaHasta(e, REGLAS.humoMeta);
  e.pintado = true; avisa(tr('Te camuflas rápido: un {n} %', { n: e.camo }), 'aviso'); play('pop');
}

// red de seguridad: pase lo que pase al pararte (también en el PvP, donde el hielo puede llegar por otro camino), si saliste corriendo tras el humo y vuelves a estar quieto, te camufla
function humoPaso(e) {
  if (!e || !e.jugador || !e.trasHumo || e.fuera) return;
  if (!e.congelado) { e.salioDelHumo = true; return; }
  if (!e.salioDelHumo) return;
  e.salioDelHumo = false; autoCamuflaje(e); if (J.pvp) rfpMandaPiel(e);
}

;
// Fans of Rouflage (prototipo) · EFECTOS: lo que adorna la partida sin cambiar sus reglas. Ondas de los silbidos, gotas de pintura,
// el fogonazo de un disparo, textos que flotan y lo que se queda en el suelo (el sello de DESPEDIDO y las manchas de los fallos).
'use strict';

const FX = { lista: [], suelo: [] };
const COLORES_MANCHA = ['#ff4b5c', '#ffcb3d', '#39d5e8', '#d43cff', '#7ee04a'];
function limpiaFx() { FX.lista.length = 0; FX.suelo.length = 0; if (typeof limpiaSenuelos === 'function') limpiaSenuelos(); }

// lo fuerte que suena algo según lo lejos que quede del centro de la pantalla
const volumenEn = (x, y) => limita(1.15 - lejos(x, y, CAM.x, CAM.y) / 620, 0, 1);

function ondaSilbido(x, y, e) {
  FX.lista.push({ k: 'onda', x, y, t: 0, dur: 1.6 }); fxRastro(x, y, e);      // (el rastro del armario: armario-partida.js)
  suenaEn('silbido', x, y);
}
function fxTexto(x, y, s, color, tam = 15) { FX.lista.push({ k: 'texto', x, y, s, color, tam, t: 0, dur: 1.5 }); }
function fxGota(x, y, color, vx = rand(-30, 30), vy = rand(-70, -20)) { FX.lista.push({ k: 'gota', x, y, vx, vy, color, r: rand(1.6, 3.4), t: 0, dur: rand(0.45, 0.8) }); }
function fxSalpica(x, y, color, n) { for (let k = 0; k < n; k++) fxGota(x, y, color, rand(-110, 110), rand(-170, -20)); }
function fxSudor(e) { fxGota(e.x + rand(-13, 13), e.y - rand(36, 48), '#bdeeff', rand(-24, 24), -46); }
function fxDisparo(e, x, y) {
  FX.lista.push({ k: 'tiro', x0: e.x + e.mira * 24, y0: e.y - 16, x, y, t: 0, dur: 0.24 });
  suenaEn('disparo', x, y);
}
// tipo: el sello del armario de quien despide (armario-partida.js)
function fxSello(x, y, tipo) { FX.suelo.push({ k: 'sello', x, y, rot: rand(-0.32, 0.32), t: 0, tipo: tipo || null }); if (FX.suelo.length > 26) FX.suelo.shift(); }
function fxMancha(x, y) {
  const color = pick(COLORES_MANCHA);
  FX.suelo.push({ k: 'mancha', x, y, s: (Math.random() * 9999) | 0, color, t: 0 }); if (FX.suelo.length > 26) FX.suelo.shift();
  fxSalpica(x, y, color, 9);
}
// el aro que deja el cuentagotas al coger un color
function fxAro(x, y, color) { FX.lista.push({ k: 'aro', x, y, color, t: 0, dur: 0.45 }); }

function avanzaFx(dt) {
  for (let i = FX.lista.length - 1; i >= 0; i--) {
    const f = FX.lista[i]; f.t += dt;
    if (f.k === 'bocanada') { f.x += f.vx * dt; f.y += f.vy * dt; const fr = Math.max(0, 1 - 2.6 * dt); f.vx *= fr; f.vy *= fr; f.vy -= 14 * dt; }
    if (f.k === 'gota') { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    if (f.t >= f.dur) FX.lista.splice(i, 1);
  }
  for (const s of FX.suelo) s.t += dt;
}

// lo que se queda en el suelo, por debajo de los personajes
function pintaFxSuelo(c) {
  for (const s of FX.suelo) {
    if (s.k === 'mancha') { c.globalAlpha = Math.min(1, s.t / 0.08) * 0.85; mancha(c, s.x, s.y, 13, s.color, s.s); c.globalAlpha = 1; }
    else if (s.tipo && s.tipo !== 'rojo') pintaSelloArmario(c, s);
    else {
      const e = s.t < 0.16 ? 2.3 - (s.t / 0.16) * 1.3 : 1;
      c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.scale(e, e); c.globalAlpha = Math.min(1, s.t / 0.06) * 0.92;
      c.strokeStyle = '#ff4b5c'; c.lineWidth = 3; c.beginPath(); rrPathRF(c, -38, -12, 76, 24, 4); c.stroke();
      c.lineWidth = 1.2; c.beginPath(); rrPathRF(c, -34, -8.5, 68, 17, 2); c.stroke();
      rotuloJusto(c, tr('DESPEDIDO'), 0, 0, 13, 62, '#ff4b5c');
      c.restore();
    }
  }
}
// lo que va por encima de los personajes
function pintaFx(c) {
  for (const f of FX.lista) {
    if (f.k === 'destello' || f.k === 'choque' || f.k === 'bocanada' || f.k === 'nube') { pintaGranadaFx(c, f, J.t); continue; }
    const p = f.t / f.dur;
    if (f.k === 'rastro') { pintaRastroFx(c, f, p); continue; }
    if (f.k === 'congela') { pintaCongelarFx(c, f, p); continue; }
    if (f.k === 'onda') {
      if (extraOn('apagon')) continue;      // Apagón total: solo se oye
      for (let k = 0; k < 3; k++) {
        const q = p * 1.5 - k * 0.24; if (q <= 0 || q >= 1) continue;
        c.globalAlpha = (1 - q) * 0.9; const r = 10 + q * 78;
        c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.lineWidth = 5.5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#ffcb3d'; c.stroke();
      }
      c.globalAlpha = 1;
    } else if (f.k === 'texto') {
      c.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      rotulo(c, f.s, f.x, f.y - suaviza(Math.min(1, p * 1.6)) * 22, f.tam, f.color, OL);
      c.globalAlpha = 1;
    } else if (f.k === 'gota') {
      c.globalAlpha = 1 - p * p; punto(c, f.x, f.y, f.r + 1.1, OL); punto(c, f.x, f.y, f.r, f.color); c.globalAlpha = 1;
    } else if (f.k === 'tiro') {
      const q = Math.min(1, p * 2.4), x = entre(f.x0, f.x, q), y = entre(f.y0, f.y, q);
      c.globalAlpha = 1 - p; raya(c, [f.x0, f.y0, x, y], OL, 6); raya(c, [f.x0, f.y0, x, y], '#fff6ea', 2.6);
      if (q >= 1) { const r = 6 + (p - 0.42) * 46; c.beginPath(); c.arc(f.x, f.y, Math.max(2, r), 0, TAU); c.lineWidth = 4; c.strokeStyle = '#ff4b5c'; c.stroke(); }
      c.globalAlpha = 1;
    } else if (f.k === 'aro') {
      c.globalAlpha = 1 - p; c.beginPath(); c.arc(f.x, f.y, 3 + p * 9, 0, TAU); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = f.color; c.stroke(); c.globalAlpha = 1;
    }
  }
}

;
// Fans of Rouflage (prototipo) · EFECTOS DE LA GRANADA: el estallido (destello, onda de choque, chispas y bocanadas de humo) y la nube que se queda mientras dura la invisibilidad.
// Se apuntan en FX.lista como los demás efectos (efectos.js) y los dibuja pintaGranadaFx, que llama pintaFx para cada uno que no conoce.
'use strict';

// colores: los del humo que llevas del armario (armario.js); sin ellos, el gris de siempre
function fxGranada(x, y, dura, colores) {
  const cy = y - 24;
  FX.lista.push({ k: 'destello', x, y: cy, t: 0, dur: 0.55 });
  FX.lista.push({ k: 'choque', x, y: cy, t: 0, dur: 0.9 });
  FX.lista.push({ k: 'choque', x, y: cy, t: -0.16, dur: 0.9, fino: true });
  for (let i = 0, n = [46, 30, 16][graficosAdornos()]; i < n; i++) fxGota(x, cy, pick(['#ffffff', '#fff2a8', '#ffcb3d', '#ff9a3d', '#ff5a5a']), rand(-260, 260), rand(-300, 40));
  for (let i = 0, n = [26, 20, 12][graficosAdornos()]; i < n; i++) {      // en calidad baja, menos bocanadas (y un poco más gordas: tapa lo mismo)
    const a = rand(0, TAU), v = rand(30, 170);
    FX.lista.push({ k: 'bocanada', x: x + rand(-8, 8), y: cy + rand(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, r: rand(14, 30) * (n < 26 ? 1.15 : 1), t: 0, dur: rand(1.6, 3.2), tono: rand(0, 1), col: colores ? pick(colores) : null });
  }
  FX.lista.push({ k: 'nube', x, y: cy, t: 0, dur: dura, s: Math.random() * 100, colores: colores || null });
  if (typeof CAM !== 'undefined') CAM.tiembla = Math.max(CAM.tiembla || 0, 0.45);
}
// una bocanada de humo: círculo gris violáceo con borde suave
function humo(c, x, y, r, alfa, tono, col) {
  c.globalAlpha = alfa; c.fillStyle = col || (tono > 0.5 ? '#d9d2ea' : '#b7aed0'); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.globalAlpha = alfa * 0.7; c.lineWidth = 2.4; c.strokeStyle = '#7d7399'; c.stroke(); c.globalAlpha = 1;
}
// devuelve true si lo ha dibujado
function pintaGranadaFx(c, f, t) {
  if (f.t < 0) return f.k === 'choque';      // el segundo aro espera un momento
  const p = f.t / f.dur;
  if (f.k === 'destello') {
    const r = 40 + p * 150, g = c.createRadialGradient(f.x, f.y, 4, f.x, f.y, r);
    g.addColorStop(0, `rgba(255,255,255,${1 - p})`); g.addColorStop(0.45, `rgba(255,236,150,${0.8 * (1 - p)})`); g.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.fill();
    c.globalAlpha = 1 - p; c.strokeStyle = '#fff6ea'; c.lineWidth = 3;
    for (let k = 0; k < 14; k++) { const a = k * TAU / 14 + 0.2, r0 = 20 + p * 40, r1 = 70 + p * 170 * (k % 2 ? 0.7 : 1); c.beginPath(); c.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); c.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); c.stroke(); }
    c.globalAlpha = 1; return true;
  }
  if (f.k === 'choque') {
    const r = 10 + suaviza(p) * GRANADA.radio; c.globalAlpha = (1 - p) * 0.95;
    c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.lineWidth = f.fino ? 3 : 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = f.fino ? 1.6 : 5; c.strokeStyle = f.fino ? '#ffffff' : '#ffe07a'; c.stroke();
    c.globalAlpha = 1; return true;
  }
  if (f.k === 'bocanada') { humo(c, f.x, f.y, f.r * (0.6 + p * 0.9), (1 - p) * 0.85, f.tono, f.col); return true; }
  if (f.k === 'nube') {      // la nube que se queda: unas cuantas bocanadas que respiran, y se deshace en los dos últimos segundos
    const resto = f.dur - f.t, alfa = Math.min(1, f.t / 0.5) * Math.min(1, resto / 2) * 0.78;
    for (let k = 0, n = graficosAdornos() === 2 ? 8 : 11; k < n; k++) {      // (en calidad baja, 8)
      const a = k * 2.4 + f.s, d = 18 + (k % 3) * 16 + Math.sin(t * 1.3 + k) * 5, r = 26 + (k % 4) * 6 + Math.sin(t * 2 + k * 1.7) * 2.5;
      humo(c, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 - (k % 2) * 6, r, alfa, (k % 2) * 0.8, f.colores && f.colores[k % f.colores.length]);
    }
    return true;
  }
  return false;
}
